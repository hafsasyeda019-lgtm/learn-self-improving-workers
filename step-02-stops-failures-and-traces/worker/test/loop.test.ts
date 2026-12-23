import { ROOT_CONTEXT } from "@opentelemetry/api";
import { afterAll, expect, test, vi } from "vitest";
import { RunBudget } from "../src/budget.ts";
import { RETRY_WAITS_SECONDS } from "../src/config.ts";
import { runLoop, type RunTool } from "../src/loop.ts";
import { type CallModel, ModelCallError, type ModelReply } from "../src/model.ts";
import { startRecorder } from "../src/trace.ts";
import { allStops, call, fakeClock, fakeModel, type Step, text } from "./fake.ts";

const seen = new Set<string>();
const price = { input: 1, cached_input: 0.5, output: 1 };

async function run(
  model: { callModel: CallModel },
  options: { runTool?: RunTool; limits?: Partial<{ turns: number; usd: number; seconds: number }>; clock?: ReturnType<typeof fakeClock> } = {},
) {
  const clock = options.clock ?? fakeClock();
  const budget = new RunBudget({ turns: 10, usd: 1, seconds: 300, ...options.limits }, price, clock.now);
  const result = await runLoop({
    callModel: model.callModel,
    runTool: options.runTool ?? (async (name) => `result of ${name}`),
    tools: [], system: "s", task: "t", budget,
    retryWaits: RETRY_WAITS_SECONDS, deadlineSeconds: 60,
    tracer: startRecorder().tracer, parent: ROOT_CONTEXT, sleep: clock.sleep,
  });
  seen.add(result.stop);
  return { result, budget, clock };
}
const askForever = (usage = {}) =>
  fakeModel(Array.from({ length: 50 }, (_, i): Step => ["tool_use", [call(`c${i}`, "one")], usage]));
const busy = (status: number, requestId: string) => new ModelCallError(`busy ${status}`, { temporary: true, status, requestId });

// --- The conversation, as in step 1 ---

test("every tool_use gets exactly one tool_result with the same id, in one user message", async () => {
  const model = fakeModel([["tool_use", [text("Let me look."), call("a", "one"), call("b", "two")]], ["end_turn", [text("done")]]]);
  await run(model);
  expect(model.requests[1]!.messages.slice(2)).toEqual([
    { role: "user", content: [
      { type: "tool_result", tool_use_id: "a", content: "result of one" },
      { type: "tool_result", tool_use_id: "b", content: "result of two" },
    ] },
  ]);
});

test("the model's content is kept unchanged, and the whole array is sent each time", async () => {
  const first = [text("Let me look."), call("a", "one", { po_number: "PO-KF-101" })];
  const model = fakeModel([["tool_use", first], ["end_turn", [text("done")]]]);
  await run(model);
  expect(model.requests[1]!.messages.slice(0, 2)).toEqual([{ role: "user", content: "t" }, { role: "assistant", content: first }]);
});

test("a failing tool comes back as is_error, is listed, and the run carries on", async () => {
  const model = fakeModel([["tool_use", [call("a", "one"), call("b", "two")]], ["end_turn", [text("done")]]]);
  const { result } = await run(model, { runTool: async (name) => {
    if (name === "one") throw new Error("No such order");
    return "ok";
  } });
  expect(model.requests[1]!.messages[2]!.content).toEqual([
    { type: "tool_result", tool_use_id: "a", content: "No such order", is_error: true },
    { type: "tool_result", tool_use_id: "b", content: "ok" },
  ]);
  expect(result).toMatchObject({ stop: "finished", errors: ["one: No such order"] });
});

test("pause_turn sends the array back and continues", async () => {
  const model = fakeModel([["pause_turn", [text("working")]], ["end_turn", [text("done")]]]);
  expect((await run(model)).result.stop).toBe("finished");
  expect(model.requests[1]!.messages).toHaveLength(2);
});

// --- One test for each way a run can end ---

test("finished: the model said it was done", async () => {
  const model = fakeModel([["end_turn", [text("done")]]]);
  expect((await run(model)).result).toMatchObject({ stop: "finished", text: "done", requestIds: ["req-1"] });
  expect(model.requests).toHaveLength(1);
});

test("turn_limit: the call after the last allowed turn is never sent", async () => {
  const model = askForever();
  expect((await run(model, { limits: { turns: 3 } })).result.stop).toBe("turn_limit");
  expect(model.requests).toHaveLength(3);
});

test("cost_cap: the call that crosses the cap is paid for, and no other call is sent", async () => {
  const model = askForever({ inputTokens: 30_000, outputTokens: 0 });
  const { result, budget } = await run(model, { limits: { usd: 0.05 } });
  expect(result.stop).toBe("cost_cap");
  expect(model.requests).toHaveLength(2);
  expect(budget.usd).toBeCloseTo(0.06);
});

test("time_limit: checked before the next call", async () => {
  const clock = fakeClock();
  const model = askForever();
  const { result } = await run(model, { clock, limits: { seconds: 100 }, runTool: async () => (clock.pass(60), "slow") });
  expect(result.stop).toBe("time_limit");
  expect(model.requests).toHaveLength(2);
});

test("model_declined: a refusal is shown, never retried, and its tool calls never run", async () => {
  const runTool = vi.fn(async () => "x");
  const model = fakeModel([["refusal", [text("I can't help with that."), call("a", "one")]]]);
  const { result, clock } = await run(model, { runTool });
  expect(result).toMatchObject({ stop: "model_declined", detail: "I can't help with that." });
  expect(runTool).not.toHaveBeenCalled();
  expect(clock.waited).toEqual([]);
});

test.each<ModelReply["stopReason"]>(["max_tokens", "model_context_window_exceeded", "schema_enforcement_failed"])(
  "failed: %s is not an answer, and its tool calls never run",
  async (stopReason) => {
    const runTool = vi.fn(async () => "x");
    expect((await run(fakeModel([[stopReason, [call("a", "one")]]]), { runTool })).result.stop).toBe("failed");
    expect(runTool).not.toHaveBeenCalled();
  },
);

// --- Retries, as the design call set them ---

test("a retry that succeeds on the third attempt, after waits of 2 and 5 seconds", async () => {
  const model = fakeModel([busy(503, "bad-1"), busy(429, "bad-2"), ["end_turn", [text("done")]]]);
  const { result, clock, budget } = await run(model);
  expect(result.stop).toBe("finished");
  expect(clock.waited).toEqual([2, 5]);
  expect(result.requestIds).toEqual(["bad-1", "bad-2", "req-3"]);
  // A failed attempt used no tokens, so it isn't a turn.
  expect(budget.turns).toBe(1);
});

test("failed: after 3 retries the run gives up, and keeps every request id", async () => {
  const model = fakeModel([1, 2, 3, 4, 5].map((n) => busy(500, `bad-${n}`)));
  const { result, clock } = await run(model);
  expect(result.stop).toBe("failed");
  expect(clock.waited).toEqual([2, 5, 10]);
  expect(result.requestIds).toEqual(["bad-1", "bad-2", "bad-3", "bad-4"]);
});

test("the service's own wait wins over ours, and still counts as one of the 3 retries", async () => {
  const asks = (seconds: number) => new ModelCallError("busy", { temporary: true, status: 429, retryAfterSeconds: seconds });
  const ok = await run(fakeModel([asks(26), busy(503, "b"), ["end_turn", [text("done")]]]));
  expect(ok.result.stop).toBe("finished");
  expect(ok.clock.waited).toEqual([26, 5]);
  const gaveUp = await run(fakeModel([asks(20), asks(20), asks(20), asks(20)]));
  expect(gaveUp.result.stop).toBe("failed");
  expect(gaveUp.clock.waited).toEqual([20, 20, 20]);
});

test("failed: our own mistake is never retried", async () => {
  const model = fakeModel([new ModelCallError("bad request", { temporary: false, status: 400, requestId: "bad-1" })]);
  const { result, clock } = await run(model);
  expect(result).toMatchObject({ stop: "failed", detail: "bad request", requestIds: ["bad-1"] });
  expect(clock.waited).toEqual([]);
});

test("a retry never waits past the time limit", async () => {
  const { result, clock } = await run(fakeModel([busy(503, "a"), busy(503, "b"), busy(503, "c")]), { limits: { seconds: 6 } });
  expect(result.stop).toBe("time_limit");
  expect(clock.waited).toEqual([2]);
});

test("one attempt may never take longer than the time that is left", async () => {
  const deadlines: number[] = [];
  const clock = fakeClock();
  const model = fakeModel([["tool_use", [call("a", "one")]], ["end_turn", [text("done")]]]);
  const callModel: CallModel = (request, options) => (deadlines.push(options.timeoutMs), model.callModel(request, options));
  await run({ callModel }, { clock, limits: { seconds: 100 }, runTool: async () => (clock.pass(80), "slow") });
  expect(deadlines).toEqual([60_000, 20_000]);
});

afterAll(() => {
  // If a stop reason is added later without a test, this fails.
  expect([...seen].sort()).toEqual([...allStops].sort());
});
