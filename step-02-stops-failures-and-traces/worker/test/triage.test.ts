import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { expect, test } from "vitest";
import { COMPANIES, LIMITS, RETRY_WAITS_SECONDS } from "../src/config.ts";
import { loadCompany, type CompanyData } from "../src/data.ts";
import { MATCH_RULE } from "../src/match-rule.ts";
import { fileStore } from "../src/results.ts";
import { openDesk, tools } from "../src/tools.ts";
import { startRecorder } from "../src/trace.ts";
import { triage } from "../src/triage.ts";
import { toHtml } from "../src/view-trace.ts";
import { call, fakeModel, memoryStore, type Step, text } from "./fake.ts";

const decide = (invoice: string, verdict = "match"): Step => ["tool_use", [call(invoice, "record_decision", { invoice, verdict, reason: "SECRET SUPPLIER TEXT" })]];
const done: Step = ["end_turn", [text("Done")]];
const base = (steps: Step[], store = memoryStore()) => {
  const recorder = startRecorder();
  const model = fakeModel(steps);
  return { recorder, model, store, options: { company: "karachi-foods" as const, callModel: model.callModel, rule: MATCH_RULE, store, tracer: recorder.tracer } };
};

test("the limits and waits are the ones in the design call", () => {
  expect(LIMITS).toEqual({ turns: 40, usd: 0.05, seconds: 300 });
  expect(RETRY_WAITS_SECONDS).toEqual([2, 5, 10]);
});

test("a run that hits a limit hands back what is done and what is pending, and the next run resumes", async () => {
  const store = memoryStore();
  const first = base([decide("INV-KF-1001"), decide("INV-KF-1002"), done], store);
  const { handBack } = await triage({ ...first.options, limits: { ...LIMITS, turns: 2 } });
  expect(handBack).toMatchObject({ stop: "turn_limit", complete: false, decidedThisRun: 2, usage: { turns: 2 }, requestIds: ["req-1", "req-2"] });
  expect(handBack.completed.map((r) => r.invoice)).toEqual(["INV-KF-1001", "INV-KF-1002"]);
  expect(handBack.pending).toHaveLength(12);
  expect(handBack.why).toContain("used all 2 turns");

  const second = base([["tool_use", [call("l", "list_open_invoices")]], decide("INV-KF-1001", "mismatch"), decide("INV-KF-1003", "mismatch"), done], store);
  const next = await triage(second.options);
  const listed = JSON.stringify(second.model.requests[1]!.messages.at(-1));
  expect(listed).toContain("INV-KF-1003");
  expect(listed).not.toContain("INV-KF-1001");
  // An invoice that is already decided is refused, so nothing is processed twice.
  expect(next.handBack.errors).toEqual(["record_decision: INV-KF-1001 already has a decision. Go on to the next invoice."]);
  expect(store.rows.map((r) => r.invoice)).toEqual(["INV-KF-1001", "INV-KF-1002", "INV-KF-1003"]);
});

test("a model that says it is done too early is not believed", async () => {
  const { handBack } = await triage(base([done]).options);
  expect(handBack).toMatchObject({ stop: "finished", complete: false });
  expect(handBack.pending).toHaveLength(14);
});

test("600 invoices never go to the model at once", async () => {
  const data = await loadCompany("karachi-foods");
  const one = data.invoices[0]!;
  const many: CompanyData = { ...data, invoices: Array.from({ length: 600 }, (_, i) => ({ ...one, po: null, invoice: `INV-KF-${2001 + i}` })) };
  const listed = JSON.parse(await (await openDesk(many, memoryStore())).runTool("list_open_invoices", {}));
  expect(listed.invoices).toHaveLength(10);
  expect(listed.still_waiting).toBe(590);
});

test("a second copy can still be spotted when the first copy was decided earlier", async () => {
  const desk = await openDesk(await loadCompany("karachi-foods"), memoryStore([{ invoice: "INV-KF-1008", verdict: "match", reason: "ok" }]));
  const listed = JSON.parse(await desk.runTool("list_open_invoices", {}));
  expect(listed.same_purchase_order.map((i: { invoice: string }) => i.invoice)).toEqual(["INV-KF-1008"]);
});

test("results survive a stop in the middle of a write, stay in one company, and can start fresh", async () => {
  const folder = await mkdtemp(join(tmpdir(), "lsiw-"));
  try {
    const store = fileStore("karachi-foods", folder);
    expect(await store.load()).toEqual([]);
    const row = { invoice: "INV-KF-1001", verdict: "match" as const, reason: "ok" };
    await store.save(row);
    const file = join(folder, "karachi-foods.jsonl");
    await writeFile(file, `${await readFile(file, "utf8")}{"company":"karachi-fo`);
    await store.save({ ...row, invoice: "INV-KF-1002" });
    expect((await store.load()).map((r) => r.invoice)).toEqual(["INV-KF-1001", "INV-KF-1002"]);
    expect(await fileStore("lahore-traders", folder).load()).toEqual([]);
    await writeFile(join(folder, "lahore-traders.jsonl"), await readFile(file, "utf8"));
    await expect(fileStore("lahore-traders", folder).load()).rejects.toThrow("another company");
    await store.startFresh();
    expect(await store.load()).toEqual([]);
  } finally {
    await rm(folder, { recursive: true });
  }
});

test("one trace per run: every call has a span with its cost and request id, and no supplier text", async () => {
  const { recorder, options } = base([decide("INV-KF-1013"), done]);
  const { handBack } = await triage(options);
  const spans = recorder.spans();
  expect(spans.map((s) => s.name)).toEqual(["chat openai/gpt-oss-120b", "execute_tool record_decision", "chat openai/gpt-oss-120b", "invoke_agent ap-desk-worker"]);
  expect(new Set(spans.map((s) => s.spanContext().traceId))).toEqual(new Set([handBack.traceId]));
  expect(spans[0]!.attributes).toMatchObject({ "lsiw.request_id": "req-1", "gen_ai.usage.output_tokens": 1, "gen_ai.response.finish_reasons": ["tool_use"] });
  expect(spans[0]!.attributes["lsiw.cost_usd"]).toBeGreaterThan(0);
  expect(spans[1]!.attributes["lsiw.tool.input_summary"]).toBe("invoice=INV-KF-1013 verdict=match");
  expect(spans[3]!.attributes).toMatchObject({ "lsiw.stop_reason": "finished", "lsiw.company": "karachi-foods" });

  const folder = await mkdtemp(join(tmpdir(), "lsiw-"));
  try {
    const saved = await readFile(await recorder.save(folder), "utf8");
    expect(saved).not.toContain("SECRET SUPPLIER TEXT");
    expect(toHtml(JSON.parse(saved))).toContain("req-1");
  } finally {
    await rm(folder, { recursive: true });
  }
});

test.each(COMPANIES)("the triage for %s never reads the other company's files", async (company) => {
  const folders = new Set<string>();
  const { model, options } = base([["tool_use", [call("a", "list_open_invoices")]], done]);
  await triage({ ...options, company, readText: (path) => {
    folders.add(basename(dirname(path)));
    return readFile(path, "utf8");
  } });
  expect([...folders]).toEqual([company]);
  expect(JSON.stringify(model.requests)).not.toContain(company === "karachi-foods" ? "-LT-" : "-KF-");
});

test("a tool can't reach the other company, and refuses extra or badly formed input", async () => {
  const { runTool } = await openDesk(await loadCompany("karachi-foods"), memoryStore());
  await expect(runTool("get_order_and_receipt", { po_number: "PO-LT-101" })).rejects.toThrow("No purchase order");
  await expect(runTool("get_order_and_receipt", { po_number: "PO-KF-101", company: "lahore-traders" })).rejects.toThrow();
  await expect(runTool("get_order_and_receipt", { po_number: "../lahore-traders" })).rejects.toThrow();
  await expect(runTool("record_decision", { invoice: "INV-LT-1001", verdict: "match", reason: "x" })).rejects.toThrow("not an open invoice");
  await expect(runTool("record_decision", { invoice: "INV-KF-1012", verdict: "match", reason: "paid" })).rejects.toThrow("not an open invoice");
  await expect(runTool("record_decision", { invoice: "INV-KF-1001", verdict: "pay it", reason: "x" })).rejects.toThrow();
  await expect(runTool("delete_everything", {})).rejects.toThrow("no tool called");
});

test("the purchase order number has the same name in the list and in the tool that needs it", async () => {
  const { runTool } = await openDesk(await loadCompany("karachi-foods"), memoryStore());
  const { po_number } = JSON.parse(await runTool("list_open_invoices", {})).invoices[0];
  expect(JSON.parse(await runTool("get_order_and_receipt", { po_number })).po_number).toBe("PO-KF-101");
});

test("every tool schema is strict and closed", () => {
  for (const tool of tools) {
    expect(tool.strict).toBe(true);
    expect(tool.input_schema).toMatchObject({ type: "object", additionalProperties: false });
  }
});
