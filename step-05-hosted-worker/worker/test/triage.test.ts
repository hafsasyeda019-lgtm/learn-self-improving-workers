import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test } from "vitest";
import { workerEnv } from "../src/agent.ts";
import { LIMITS, MAX_RETRIES, READ_TOOLS } from "../src/config.ts";
import { MATCH_RULE } from "../src/match-rule.ts";
import { fileStore } from "../src/results.ts";
import { systemPrompt, triage } from "../src/triage.ts";
import { toHtml } from "../src/view-trace.ts";
import { fakeClock, fakeConnector, memoryStore, type Model, type Page, pagesOf } from "./fake.ts";
import { setup, tempFolder, TOKEN } from "./setup.ts";

const allMatch = pagesOf("karachi-foods", () => ({ verdict: "match", reason: "SECRET SUPPLIER TEXT" }));
const verdicts = (rows: { invoice: string; verdict: string }[]) => Object.fromEntries(rows.map((r) => [r.invoice.slice(-4), r.verdict]));

test("the limits are the ones in the design call", () => {
  expect(LIMITS).toEqual({ turns: 40, usd: 0.05, seconds: 300 });
  expect(MAX_RETRIES).toBe(3);
});

test("a careless model that calls everything a match is corrected by the code check, for both companies", async () => {
  const kf = await triage(setup(allMatch).options);
  expect(kf.handBack).toMatchObject({ stop: "finished", status: "accepted", corrections: 0, failures: [], pending: 0 });
  expect(verdicts(kf.handBack.completed)).toEqual({
    "1001": "match", "1002": "match", "1003": "mismatch", "1004": "match", "1005": "match",
    "1006": "mismatch", "1007": "match", "1008": "match", "1009": "needs a person", "1010": "needs a person",
    "1011": "match", "1013": "mismatch", "1014": "match", "1015": "needs a person",
  });
  expect(kf.handBack.completed.find((r) => r.invoice === "INV-KF-1006")!.reason).toContain("missing carton: OIL-16L billed 20, received 17");
  expect(kf.handBack.completed.find((r) => r.invoice === "INV-KF-1013")!.reason).toContain("Rs 20000");

  const lt = await triage(setup(pagesOf("lahore-traders", () => ({ verdict: "match", reason: "ok" })), { company: "lahore-traders" }).options);
  expect(verdicts(lt.handBack.completed)).toEqual({
    "1001": "match", "1002": "mismatch", "1003": "match", "1004": "mismatch", "1005": "match", "1006": "needs a person",
    "1007": "match", "1008": "match", "1010": "match", "1011": "needs a person", "1012": "mismatch", "1013": "match",
    "1014": "match", "1015": "needs a person",
  });
});

test("a price problem is not reported as a missing carton, as the model did in step 03's Lahore run", async () => {
  const real = pagesOf("lahore-traders", () => ({ verdict: "mismatch", reason: "missing carton: billed unit 1980 > PO 1800" }));
  const { handBack } = await triage(setup(real, { company: "lahore-traders" }).options);
  const reason = (n: string) => handBack.completed.find((r) => r.invoice === n)!.reason;
  expect(reason("INV-LT-1004")).toMatch(/price 1980 is more than 0.5% above 1800/);
  expect(reason("INV-LT-1002")).toMatch(/^missing carton: PAPER-REAM/);
});

test("the code check never turns a doubt into a match", async () => {
  const { handBack } = await triage(setup(pagesOf("karachi-foods", () => ({ verdict: "needs a person", reason: "unsure" }))).options);
  expect(new Set(handBack.completed.map((r) => r.verdict))).toEqual(new Set(["needs a person"]));
});

test("a match the model never looked up is not accepted", async () => {
  const noLookup: Model = async (...asked) => {
    const page = await allMatch(...asked);
    return { ...page, calls: page.calls!.slice(0, 1) };
  };
  const { handBack } = await triage(setup(noLookup).options);
  expect(handBack.completed.some((r) => r.verdict === "match")).toBe(false);
});

test("a run that hits a limit hands back what is done, and the next run resumes after it", async () => {
  const store = memoryStore();
  const turnsUsed: Model = (task, options, n) => (n === 1 ? allMatch(task, options, n) : { result: { subtype: "error_max_turns" } });
  const { handBack } = await triage(setup(turnsUsed, { store }).options);
  expect(handBack).toMatchObject({ stop: "turn_limit", status: "needs_review", corrections: 0, decidedThisRun: 5, pending: 9, resumeAfter: "INV-KF-1005", proposals: undefined });
  expect(handBack.why).toContain("used all 40 turns");

  const second = setup(allMatch, { store });
  const next = await triage(second.options);
  expect(second.asks[0]!.task).toContain('after "INV-KF-1005"');
  expect(next.handBack).toMatchObject({ status: "accepted", decidedThisRun: 9 });
  expect(store.rows).toHaveLength(14);
  expect(new Set(store.rows.map((r) => r.invoice)).size).toBe(14);
});

test("nothing is decided twice", async () => {
  const store = memoryStore();
  await triage(setup(allMatch, { store }).options);
  const again = await triage(setup(allMatch, { store }).options);
  expect(again.handBack).toMatchObject({ status: "accepted", decidedThisRun: 0 });
  expect(store.rows).toHaveLength(14);
});

const kf = fakeConnector("karachi-foods");
test.each<[string, Page]>([
  ["no tool was called, only talk", { answer: { decisions: [{ invoice: "INV-KF-1001", verdict: "match", reason: "trust me" }] } }],
  ["the wrong page was read", { calls: [kf.list("INV-KF-1010", 5)], answer: { decisions: [] } }],
  ["the connector call failed", { calls: [{ ...kf.list(null, 5), failed: true }], answer: { decisions: [] } }],
  ["there is no answer in our shape", { calls: [kf.list(null, 5)] }],
  ["one paper got two decisions", { calls: [kf.list(null, 5)], answer: { decisions: ["match", "mismatch"].map((verdict) => ({ invoice: "INV-KF-1001", verdict, reason: "x" })) } }],
  ["the verdict is not one of ours", { calls: [kf.list(null, 5)], answer: { decisions: [{ invoice: "INV-KF-1001", verdict: "pay it", reason: "x" }] } }],
])("nothing is saved when %s, and the run stops after two tries", async (_why, page) => {
  const { asks, store, options } = setup(() => page);
  expect((await triage(options)).handBack).toMatchObject({ stop: "failed", status: "needs_review" });
  expect(store.rows).toEqual([]);
  expect(asks).toHaveLength(2);
});

test("a paper the model skipped stays pending and is asked for again", async () => {
  const skipping: Model = async (task, options, n) => {
    const page = await allMatch(task, options, n);
    return n === 1 ? { ...page, answer: { decisions: [{ invoice: "INV-KF-1001", verdict: "match", reason: "ok" }] } } : page;
  };
  const { asks, options } = setup(skipping);
  const { handBack } = await triage(options);
  expect(asks[1]!.task).toContain('after "INV-KF-1001"');
  expect(handBack.completed).toHaveLength(14);
});

test("a decision about a paper that isn't on the page is ignored", async () => {
  const extra: Model = async (...asked) => {
    const page = await allMatch(...asked);
    if (page.answer) (page.answer as any).decisions.push({ invoice: "INV-LT-1001", verdict: "match", reason: "x" });
    return page;
  };
  const { store, options } = setup(extra);
  await triage(options);
  expect(store.rows.filter((r) => !r.invoice.startsWith("INV-KF-"))).toEqual([]);
});

test.each<[string, Page, string]>([
  ["the dollar cap", { result: { subtype: "error_max_budget_usd" } }, "cost_cap"],
  ["a refusal", { result: { stop_reason: "refusal" } }, "model_declined"],
  ["an error behind a polite 'success'", { result: { is_error: true, result: "API Error: 529" } }, "failed"],
  ["an SDK that breaks before any result", { throws: "process exited" }, "failed"],
])("%s ends the run, and nothing is proposed", async (_what, page, stop) => {
  const { shown, options } = setup(() => page);
  expect((await triage(options)).handBack).toMatchObject({ stop, status: "needs_review", proposals: undefined });
  expect(shown).toEqual([]);
});

test("each call to the SDK gets only what is left of the run's limits", async () => {
  const { asks, options } = setup(allMatch);
  const { handBack } = await triage(options);
  // The pages: 5 papers with 5 orders, so 7 replies, then 5 papers with 5.
  expect(asks.slice(0, 2).map((a) => a.options.maxTurns)).toEqual([40, 40 - 7]);
  expect(asks[1]!.options.maxBudgetUsd).toBeCloseTo(LIMITS.usd - 0.001, 6);
  expect(handBack.usage.usd).toBeCloseTo(asks.length * 0.001, 6);
  // The SDK's own num_turns, 99 here, is not what we count.
  expect(handBack.usage.turns).toBe(handBack.requestIds.length);
});

test("our own time limit stops a run before the next page", async () => {
  const clock = fakeClock();
  const slow: Model = (...asked) => (clock.pass(200), allMatch(...asked));
  expect((await triage({ ...setup(slow).options, now: clock.now })).handBack).toMatchObject({ stop: "time_limit", decidedThisRun: 10 });
});

test("our own time limit stops a call that hangs", async () => {
  const { options } = setup((_task, asked) => new Promise((_resolve, reject) => asked.abortController!.signal.addEventListener("abort", () => reject(new Error("aborted")))));
  expect((await triage({ ...options, limits: { ...LIMITS, seconds: 0.05 } })).handBack).toMatchObject({ stop: "time_limit" });
});

test("every unsafe default is off, and the model sees no token and no company", async () => {
  const { asks, options } = setup(allMatch);
  await triage(options);
  for (const { task, options: sent } of asks) {
    expect(sent).toMatchObject({ tools: [], skills: [], settingSources: [], strictMcpConfig: true, permissionMode: "default", model: "claude-haiku-5-5" });
    // The proposal tool must never run unasked, so it is not on this list.
    expect(sent.allowedTools).toEqual(READ_TOOLS.map((t) => `mcp__stockroom__${t}`));
    expect(sent.systemPrompt).toBe(systemPrompt(MATCH_RULE));
    expect(`${sent.systemPrompt}${task}`).not.toMatch(/karachi|lahore|the-worker-token/i);
  }
  // During the triage there is nothing to propose with.
  expect(Object.keys(asks[0]!.options.mcpServers!)).toEqual(["stockroom"]);
  expect(asks[1]!.options.resume).toBe("session-1");
});

test("a tool that isn't on the allow list is refused, whatever it is", async () => {
  const { asks, options } = setup(allMatch);
  await triage(options);
  for (const ask of asks) expect(await ask.options.canUseTool!("Bash", {}, {} as never)).toMatchObject({ behavior: "deny" });
});

test("a run that is offered a tool it must not have stops at once", async () => {
  const { store, options } = setup(async (...asked) => ({ ...(await allMatch(...asked)), tools: ["mcp__stockroom__get_invoice", "Bash"] }));
  const { handBack } = await triage(options);
  expect(handBack).toMatchObject({ stop: "failed" });
  expect(handBack.why).toContain("Bash");
  expect(store.rows).toEqual([]);
});

test("the worker's process gets no secrets", () => {
  const env = workerEnv({ Path: "C:/bin", USERPROFILE: "C:/me", GROQ_API_KEY: "x", ANTHROPIC_API_KEY: "x", AP_WORKER_SECRET_KARACHI_FOODS: "x", CLAUDE_CODE_SESSION_ID: "x" });
  expect(env).toMatchObject({ Path: "C:/bin", USERPROFILE: "C:/me", CLAUDE_CODE_MAX_RETRIES: "3", CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1" });
  expect(Object.values(env)).not.toContain("x");
});

test("one trace per run, with the session and request ids, and no supplier text or token", async () => {
  const { recorder, options } = setup(allMatch);
  const { handBack } = await triage(options);
  const spans = recorder.spans();
  expect(new Set(spans.map((s) => s.spanContext().traceId))).toEqual(new Set([handBack.traceId]));
  expect(spans[0]).toMatchObject({ name: "execute_tool list_open_invoices" });
  expect(spans.find((s) => s.name === "execute_tool get_purchase_order")!.attributes).toMatchObject({ "lsiw.tool.input_summary": "purchase_order=PO-KF-101" });
  expect(spans.find((s) => s.name.startsWith("chat"))!.attributes).toMatchObject({ "lsiw.request_id": "req-1", "lsiw.session_id": "session-1" });
  expect(spans.at(-1)!.attributes).toMatchObject({ "lsiw.stop_reason": "finished", "lsiw.acceptance": "accepted", "gen_ai.usage.output_tokens": handBack.usage.outputTokens, "lsiw.company": "karachi-foods", "lsiw.session_id": "session-1" });

  const saved = await readFile(await recorder.save(tempFolder()), "utf8");
  expect(saved).not.toContain("SECRET SUPPLIER TEXT");
  expect(saved).not.toContain(TOKEN);
  expect(toHtml(JSON.parse(saved))).toContain("req-1");
});

test("results survive a stop in the middle of a write, stay in one company, and can start fresh", async () => {
  const folder = tempFolder();
  const store = fileStore("karachi-foods", folder);
  expect(await store.load()).toEqual([]);
  const row = { invoice: "INV-KF-1001", verdict: "match" as const, reason: "ok" };
  await store.save(row);
  const file = join(folder, "karachi-foods.jsonl");
  await writeFile(file, `${await readFile(file, "utf8")}{"company":"karachi-fo`);
  await store.save({ ...row, invoice: "INV-KF-1002" });
  expect((await store.load()).map((r) => r.invoice)).toEqual(["INV-KF-1001", "INV-KF-1002"]);
  await writeFile(join(folder, "lahore-traders.jsonl"), await readFile(file, "utf8"));
  // A correction takes the place of a decision, and a plain second line does not.
  await store.correct({ ...row, verdict: "needs a person", reason: "corrected" });
  expect((await store.load()).filter((r) => r.invoice === "INV-KF-1001")).toEqual([{ ...row, verdict: "needs a person", reason: "corrected" }]);
  await store.save({ ...row, invoice: "INV-KF-1002" });
  expect(await store.load()).toHaveLength(3);
  await expect(fileStore("lahore-traders", folder).load()).rejects.toThrow("another company");
  await store.startFresh();
  expect(await store.load()).toEqual([]);
});
