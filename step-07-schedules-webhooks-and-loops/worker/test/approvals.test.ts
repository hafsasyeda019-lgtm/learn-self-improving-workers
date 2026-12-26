import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test } from "vitest";
import { approvalGates, approvalList } from "../src/approvals.ts";
import { LIMITS } from "../src/config.ts";
import type { Row } from "../src/results.ts";
import { triage } from "../src/triage.ts";
import { fakeClock, memoryStore, type Model, pagesOf } from "./fake.ts";
import { setup, tempFolder } from "./setup.ts";

const match = () => ({ verdict: "match" as const, reason: "ok" });
const MATCHES = ["1001", "1002", "1004", "1005", "1007", "1008", "1011", "1014"].map((n) => `INV-KF-${n}`);
const rows = async (file: string) => (await readFile(file, "utf8").catch(() => "")).trim().split("\n").slice(1);

test("allow and approve: every full match pauses, and a yes writes one row", async () => {
  const run = setup(pagesOf("karachi-foods", match), { answer: () => "approve" });
  const { handBack } = await triage(run.options);
  expect(run.shown).toEqual(MATCHES);
  expect(handBack.proposals).toEqual({ end: "done", approved: MATCHES, rejected: [], unanswered: [] });
  expect(await rows(run.file)).toHaveLength(8);
  expect((await readFile(run.file, "utf8")).split("\n")[0]).toBe("invoice,company,reason,run_id,time");
  // For each one: the hook paused it first, and only then did the callback allow it.
  expect(run.decisions.slice(0, 2)).toMatchObject([{ by: "hook", said: "defer" }, { by: "callback", said: "allow" }]);
});

test("deny: the callback refuses anything that isn't a full match, and no person is asked", async () => {
  const wrong = ["INV-KF-1003", "INV-KF-1006", "INV-KF-1009", "INV-KF-1010", "INV-KF-1015", "INV-LT-1001", "INV-KF-9999"];
  const run = setup(pagesOf("karachi-foods", match, wrong), { answer: () => "approve" });
  const { handBack } = await triage(run.options);
  expect(run.shown).toEqual([]);
  // Twice each: the run reminds the model once, and this one tries the same seven again.
  expect(run.decisions).toHaveLength(wrong.length * 2);
  for (const decision of run.decisions) expect(decision).toMatchObject({ by: "callback", said: "deny" });
  expect(run.decisions[0]!.why).toContain("not a full match (mismatch)");
  expect(run.decisions[5]!.why).toContain("no saved decision for this company");
  expect(await rows(run.file)).toEqual([]);
  // The real matches were never proposed, and the run says so after one reminder.
  expect(handBack.proposals).toMatchObject({ end: "not_all_proposed", unanswered: MATCHES });
});

test("reject: a no writes nothing, and the run goes on with the next one", async () => {
  const run = setup(pagesOf("karachi-foods", match), { answer: (n) => (n === "INV-KF-1002" ? "reject" : "approve") });
  const { handBack } = await triage(run.options);
  expect(handBack.proposals).toMatchObject({ end: "done", rejected: ["INV-KF-1002"] });
  expect(run.shown).toEqual(MATCHES);
  expect((await rows(run.file)).join()).not.toContain("INV-KF-1002");
  expect(run.recorder.spans().filter((s) => s.name.startsWith("approval")).map((s) => s.attributes["lsiw.approval.answer"]).slice(0, 2)).toEqual(["approve", "reject"]);
});

test("no answer: the run stops there, nothing is approved, and the next run asks again", async () => {
  const store = memoryStore();
  const run = setup(pagesOf("karachi-foods", match), { store });
  expect((await triage(run.options)).handBack.proposals).toEqual({ end: "nobody_answered", approved: [], rejected: [], unanswered: MATCHES });
  expect(await rows(run.file)).toEqual([]);
  const next = setup(pagesOf("karachi-foods", match), { store, file: run.file, answer: () => "approve" });
  expect((await triage(next.options)).handBack.proposals).toMatchObject({ approved: MATCHES });
});

test("an invoice that is already on the list is not proposed or written twice", async () => {
  const store = memoryStore();
  const first = setup(pagesOf("karachi-foods", match), { store, answer: () => "approve" });
  await triage(first.options);
  const again = setup(pagesOf("karachi-foods", match), { store, file: first.file, answer: () => "approve" });
  expect((await triage(again.options)).handBack.proposals).toMatchObject({ end: "done", approved: [] });
  expect(again.shown).toEqual([]);
  expect(await again.list.add({ invoice: "INV-KF-1001", reason: "x" }, "run-2")).toBe(false);
  expect(await rows(first.file)).toHaveLength(8);
});

test("a model that says done without proposing is reminded once, and then not believed", async () => {
  const pages = pagesOf("karachi-foods", match);
  const lazy: Model = (task, options, n) => (task.startsWith("Call list") ? pages(task, options, n) : {});
  const run = setup(lazy, { answer: () => "approve" });
  expect((await triage(run.options)).handBack.proposals).toMatchObject({ end: "not_all_proposed", approved: [], unanswered: MATCHES });
  expect(run.asks.filter((a) => a.task?.startsWith("You have not proposed"))).toHaveLength(1);
});

test("the time a person takes is not the worker's time", async () => {
  const clock = fakeClock();
  const run = setup(pagesOf("karachi-foods", match), { answer: () => (clock.pass(LIMITS.seconds * 10), "approve") });
  const { handBack } = await triage({ ...run.options, now: clock.now });
  expect(handBack.proposals).toMatchObject({ end: "done", approved: MATCHES });
  expect(handBack.usage.seconds).toBe(0);
});

test("a yes counts only for the exact call the person saw", async () => {
  const decided = new Map<string, Row>([["INV-KF-1001", { invoice: "INV-KF-1001", ...match() }]]);
  const gates = approvalGates({ company: "karachi-foods", runId: "run-1", decided, list: approvalList("karachi-foods", join(tempFolder(), "a.csv")) });
  const seen = { invoice: "INV-KF-1001", reason: "all agrees" };
  const ask = (id: string, input: Record<string, unknown>) => gates.options.canUseTool("mcp__approvals__propose_ready_to_pay", input, { toolUseID: id } as never);
  expect(await ask("call-1", seen)).toMatchObject({ behavior: "deny", message: "No person has approved this proposal." });
  gates.recordAnswer("call-1", seen, "approve");
  expect(await ask("call-1", seen)).toMatchObject({ behavior: "allow" });
  expect(await ask("call-2", seen)).toMatchObject({ behavior: "deny" });
  expect(await ask("call-1", { ...seen, reason: "something else" })).toMatchObject({ behavior: "deny" });
  // A company the model adds is refused, not used.
  expect(await ask("call-1", { ...seen, company: "lahore-traders" })).toMatchObject({ behavior: "deny" });
});

test("the list keeps each company apart, and a reason can't add a row or a formula", async () => {
  const file = join(tempFolder(), "a.csv");
  await approvalList("karachi-foods", file).add({ invoice: "INV-1", reason: '=1+1\n"INV-2","karachi-foods","x"' }, "run-1");
  expect(await rows(file)).toHaveLength(1);
  expect((await rows(file))[0]).toContain(`"'=1+1 ""INV-2""`);
  expect(await approvalList("karachi-foods", file).has("INV-1")).toBe(true);
  expect(await approvalList("karachi-foods", file).has("INV-2")).toBe(false);
  expect(await approvalList("lahore-traders", file).has("INV-1")).toBe(false);
});

test("the real tool program offers one tool, and writes the company it was started with", async () => {
  const file = join(tempFolder(), "a.csv");
  const child = spawn(process.execPath, [join(import.meta.dirname, "../src/approvals-server.ts"), "lahore-traders", "run-7", file]);
  const send = (message: object) => child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);
  let text = "";
  const reply = (id: number) => new Promise<any>((resolve) => child.stdout.on("data", (chunk) => {
    text += chunk;
    const line = text.split("\n").find((l) => l.includes(`"id":${id}`) && l.endsWith("}"));
    if (line) resolve(JSON.parse(line).result);
  }));
  try {
    send({ id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } } });
    await reply(1);
    send({ method: "notifications/initialized" });
    send({ id: 2, method: "tools/list" });
    expect((await reply(2)).tools.map((t: any) => [t.name, Object.keys(t.inputSchema.properties)])).toEqual([["propose_ready_to_pay", ["invoice", "reason"]]]);
    send({ id: 3, method: "tools/call", params: { name: "propose_ready_to_pay", arguments: { invoice: "INV-LT-1001", reason: "ok" } } });
    await reply(3);
    expect((await rows(file))[0]).toMatch(/^"INV-LT-1001","lahore-traders","ok","run-7"/);
  } finally {
    child.kill();
  }
}, 15_000);
