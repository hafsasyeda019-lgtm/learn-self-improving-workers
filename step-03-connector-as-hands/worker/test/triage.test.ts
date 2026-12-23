import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { ALLOWED_TOOLS, LIMITS, RETRY_WAITS_SECONDS } from "../src/config.ts";
import { MATCH_RULE } from "../src/match-rule.ts";
import { ModelCallError } from "../src/model.ts";
import { fileStore } from "../src/results.ts";
import { startRecorder } from "../src/trace.ts";
import { systemPrompt, triage } from "../src/triage.ts";
import { toHtml } from "../src/view-trace.ts";
import { answerPage, fakeClock, fakeConnector, fakeModel, memoryStore, type Step } from "./fake.ts";

const allMatch = answerPage("karachi-foods", () => ({ verdict: "match", reason: "SECRET SUPPLIER TEXT" }));
const TOKEN = "the-worker-token";
const base = (steps: Step[] | typeof allMatch, store = memoryStore()) => {
  const recorder = startRecorder();
  const model = fakeModel(steps);
  const connector = async () => ({ url: "https://connector.test/mcp", token: TOKEN });
  return { recorder, model, store, options: { company: "karachi-foods" as const, callModel: model.callModel, connector, rule: MATCH_RULE, store, tracer: recorder.tracer } };
};
const verdicts = (rows: { invoice: string; verdict: string }[]) => Object.fromEntries(rows.map((r) => [r.invoice.slice(-4), r.verdict]));

test("the limits and waits are the ones in the design call", () => {
  expect(LIMITS).toEqual({ turns: 40, usd: 0.05, seconds: 300 });
  expect(RETRY_WAITS_SECONDS).toEqual([2, 5, 10]);
});

test("a careless model that calls everything a match is corrected by the code check, for both companies", async () => {
  const kf = await triage(base(allMatch).options);
  expect(kf.handBack).toMatchObject({ stop: "finished", complete: true, pending: 0, usage: { turns: 7 } });
  expect(verdicts(kf.handBack.completed)).toEqual({
    "1001": "match", "1002": "match", "1003": "mismatch", "1004": "match", "1005": "match",
    "1006": "mismatch", "1007": "match", "1008": "match", "1009": "needs a person", "1010": "needs a person",
    "1011": "match", "1013": "mismatch", "1014": "match", "1015": "needs a person",
  });
  expect(kf.handBack.completed.find((r) => r.invoice === "INV-KF-1006")!.reason).toContain("missing carton: OIL-16L billed 20, received 17");
  expect(kf.handBack.completed.find((r) => r.invoice === "INV-KF-1013")!.reason).toContain("Rs 20000");

  const lt = await triage({ ...base(answerPage("lahore-traders", () => ({ verdict: "match", reason: "ok" }))).options, company: "lahore-traders" });
  expect(verdicts(lt.handBack.completed)).toEqual({
    "1001": "match", "1002": "mismatch", "1003": "match", "1004": "mismatch", "1005": "match", "1006": "needs a person",
    "1007": "match", "1008": "match", "1010": "match", "1011": "needs a person", "1012": "mismatch", "1013": "match",
    "1014": "match", "1015": "needs a person",
  });
});

test("a price problem is not reported as a missing carton, as the model did in the first real Lahore run", async () => {
  const real = answerPage("lahore-traders", () => ({ verdict: "mismatch", reason: "missing carton: billed unit 1980 > PO 1800" }));
  const { handBack } = await triage({ ...base(real).options, company: "lahore-traders" });
  const reason = (n: string) => handBack.completed.find((r) => r.invoice === n)!.reason;
  expect(reason("INV-LT-1004")).toMatch(/price 1980 is more than 0.5% above 1800/);
  expect(reason("INV-LT-1002")).toMatch(/^missing carton: PAPER-REAM/);
});

test("the code check never turns a doubt into a match", async () => {
  const { handBack } = await triage(base(answerPage("karachi-foods", () => ({ verdict: "needs a person", reason: "unsure" }))).options);
  expect(new Set(handBack.completed.map((r) => r.verdict))).toEqual(new Set(["needs a person"]));
});

test("a match the model never looked up is not accepted", async () => {
  const noLookup: typeof allMatch = (request) => {
    const page = allMatch(request);
    return { ...page, toolCalls: page.toolCalls!.slice(0, 1) };
  };
  const { handBack } = await triage(base(noLookup).options);
  expect(handBack.completed.some((r) => r.verdict === "match")).toBe(false);
});

test("a run that hits a limit hands back what is done, and the next run resumes after it", async () => {
  const store = memoryStore();
  const { handBack } = await triage({ ...base(allMatch, store).options, limits: { ...LIMITS, turns: 2 } });
  expect(handBack).toMatchObject({ stop: "turn_limit", complete: false, decidedThisRun: 4, pending: 10, resumeAfter: "INV-KF-1004", requestIds: ["req-1", "req-2"] });
  expect(handBack.why).toContain("used all 2 turns");

  const second = base(allMatch, store);
  const next = await triage(second.options);
  expect(second.model.requests[0]!.task).toContain('after "INV-KF-1004"');
  expect(next.handBack).toMatchObject({ complete: true, decidedThisRun: 10 });
  expect(new Set(store.rows.map((r) => r.invoice)).size).toBe(14);
  expect(store.rows).toHaveLength(14);
});

test("a finished company costs one small call, and nothing is decided twice", async () => {
  const store = memoryStore();
  await triage(base(allMatch, store).options);
  const again = await triage(base(allMatch, store).options);
  expect(again.handBack).toMatchObject({ complete: true, decidedThisRun: 0, usage: { turns: 1 } });
  expect(store.rows).toHaveLength(14);
});

test.each<[string, Step]>([
  ["no tool was called, only talk", () => ({ text: '[{"invoice":"INV-KF-1001","verdict":"match","reason":"trust me"}]' })],
  ["the wrong page was read", () => ({ toolCalls: [fakeConnector("karachi-foods").list("INV-KF-1010", 2)], text: "[]" })],
  ["the connector call failed", () => ({ toolCalls: [{ ...fakeConnector("karachi-foods").list(null, 2), failed: true }], text: "[]" })],
  ["the answer is not JSON", (r) => ({ ...allMatch(r), text: "All good!" })],
  ["the verdict is not one of ours", (r) => ({ ...allMatch(r), text: '[{"invoice":"INV-KF-1001","verdict":"pay it","reason":"x"}]' })],
  ["the reply was cut short", (r) => ({ ...allMatch(r), stopReason: "max_tokens" })],
])("nothing is saved when %s, and the run stops after two tries", async (_why, step) => {
  const { store, options } = base([step, step]);
  const { handBack } = await triage(options);
  expect(handBack).toMatchObject({ stop: "failed", complete: false });
  expect(store.rows).toEqual([]);
});

test("a paper the model skipped stays pending and is asked for again", async () => {
  const skipSecond: Step = (r) => ({ ...allMatch(r), text: '[{"invoice":"INV-KF-1001","verdict":"match","reason":"ok"}]' });
  const { model, options } = base([skipSecond, ...Array.from({ length: 8 }, () => allMatch)]);
  const { handBack } = await triage(options);
  expect(model.requests[1]!.task).toContain('after "INV-KF-1001"');
  expect(handBack).toMatchObject({ complete: true });
  expect(handBack.completed).toHaveLength(14);
});

test("a decision about a paper that isn't on the page is ignored", async () => {
  const extra: Step = (r) => ({ ...allMatch(r), text: allMatch(r).text!.replace("]", ',{"invoice":"INV-LT-1001","verdict":"match","reason":"x"}]') });
  const { store, options } = base([extra]);
  await triage({ ...options, limits: { ...LIMITS, turns: 1 } });
  expect(store.rows.map((r) => r.invoice)).toEqual(["INV-KF-1001", "INV-KF-1002"]);
});

test("temporary faults are retried with the design call's waits, and ours are not", async () => {
  const busy = new ModelCallError("busy", { temporary: true, status: 503 });
  const clock = fakeClock();
  const four = await triage({ ...base([busy, busy, busy, busy]).options, now: clock.now, sleep: clock.sleep });
  expect(clock.waited).toEqual([2, 5, 10]);
  expect(four.handBack).toMatchObject({ stop: "failed", pending: undefined });

  const asked = fakeClock();
  await triage({ ...base([new ModelCallError("slow down", { temporary: true, status: 429, retryAfterSeconds: 17 }), allMatch]).options, limits: { ...LIMITS, turns: 1 }, now: asked.now, sleep: asked.sleep });
  expect(asked.waited).toEqual([17]);

  const ours = base([new ModelCallError("bad request", { temporary: false, status: 400 })]);
  expect((await triage(ours.options)).handBack.stop).toBe("failed");
  expect(ours.model.requests).toHaveLength(1);
});

test("the time and dollar limits stop a run before the next call", async () => {
  const clock = fakeClock();
  const slow: typeof allMatch = (r) => (clock.pass(200), allMatch(r));
  expect((await triage({ ...base(slow).options, now: clock.now })).handBack).toMatchObject({ stop: "time_limit", decidedThisRun: 4 });
  const dear: typeof allMatch = (r) => ({ ...allMatch(r), outputTokens: 50_000 });
  expect((await triage(base(dear).options)).handBack).toMatchObject({ stop: "cost_cap", decidedThisRun: 4 });
});

test("a refusal ends the run", async () => {
  const { handBack } = await triage(base([() => ({ stopReason: "refusal" })]).options);
  expect(handBack.stop).toBe("model_declined");
});

test("the model gets only the four tools, and never sees the token or a company", async () => {
  const { model, options } = base(allMatch);
  await triage(options);
  for (const request of model.requests) {
    expect(request.connector.tools).toEqual(ALLOWED_TOOLS);
    expect(request.connector.tools).toHaveLength(4);
    expect(request.system).toBe(systemPrompt(MATCH_RULE));
    expect(request.system + request.task).not.toMatch(/karachi|lahore|the-worker-token/i);
  }
});

test("one trace per run: each server-side call has a span, and no supplier text or token", async () => {
  const { recorder, options } = base(allMatch);
  const { handBack } = await triage({ ...options, limits: { ...LIMITS, turns: 1 } });
  const spans = recorder.spans();
  expect(spans.map((s) => s.name)).toEqual(["execute_tool list_open_invoices", "execute_tool get_purchase_order", "execute_tool get_purchase_order", "chat openai/gpt-oss-120b", "invoke_agent ap-desk-worker"]);
  expect(new Set(spans.map((s) => s.spanContext().traceId))).toEqual(new Set([handBack.traceId]));
  expect(spans[1]!.attributes).toMatchObject({ "lsiw.tool.ran_by": "ai service", "lsiw.tool.input_summary": "purchase_order=PO-KF-101" });
  expect(spans[3]!.attributes).toMatchObject({ "lsiw.request_id": "req-1", "gen_ai.usage.output_tokens": 1 });
  expect(spans[4]!.attributes).toMatchObject({ "lsiw.stop_reason": "turn_limit", "lsiw.company": "karachi-foods", "lsiw.pending": 12 });

  const folder = await mkdtemp(join(tmpdir(), "lsiw-"));
  try {
    const saved = await readFile(await recorder.save(folder), "utf8");
    expect(saved).not.toContain("SECRET SUPPLIER TEXT");
    expect(saved).not.toContain(TOKEN);
    expect(toHtml(JSON.parse(saved))).toContain("req-1");
  } finally {
    await rm(folder, { recursive: true });
  }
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
    await writeFile(join(folder, "lahore-traders.jsonl"), await readFile(file, "utf8"));
    await expect(fileStore("lahore-traders", folder).load()).rejects.toThrow("another company");
    await store.startFresh();
    expect(await store.load()).toEqual([]);
  } finally {
    await rm(folder, { recursive: true });
  }
});
