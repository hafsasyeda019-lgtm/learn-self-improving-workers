import { expect, test, vi } from "vitest";
import { runLoop } from "../src/loop.ts";
import type { ModelReply } from "../src/model.ts";
import { call, fakeModel, text } from "./fake.ts";

const run = (model: ReturnType<typeof fakeModel>, runTool = async (name: string) => `result of ${name}`, maxTurns = 5) =>
  runLoop({ callModel: model.callModel, runTool, tools: [], system: "s", task: "t", maxTurns });

test("every tool_use gets exactly one tool_result with the same id, in one user message", async () => {
  const model = fakeModel([
    ["tool_use", [text("Let me look."), call("a", "one"), call("b", "two")]],
    ["end_turn", [text("done")]],
  ]);
  await run(model);
  expect(model.requests[1]!.messages.slice(2)).toEqual([
    {
      role: "user",
      content: [
        { type: "tool_result", tool_use_id: "a", content: "result of one" },
        { type: "tool_result", tool_use_id: "b", content: "result of two" },
      ],
    },
  ]);
});

test("the model's content is kept unchanged, and the whole array is sent each time", async () => {
  const first = [text("Let me look."), call("a", "one", { po_number: "PO-KF-101" })];
  const model = fakeModel([["tool_use", first], ["end_turn", [text("done")]]]);
  await run(model);
  expect(model.requests[1]!.messages[0]).toEqual({ role: "user", content: "t" });
  expect(model.requests[1]!.messages[1]).toEqual({ role: "assistant", content: first });
});

test("a failing tool comes back as is_error, and the run carries on", async () => {
  const model = fakeModel([["tool_use", [call("a", "one"), call("b", "two")]], ["end_turn", [text("done")]]]);
  const result = await run(model, async (name) => {
    if (name === "one") throw new Error("No such order");
    return "ok";
  });
  expect(model.requests[1]!.messages[2]!.content).toEqual([
    { type: "tool_result", tool_use_id: "a", content: "No such order", is_error: true },
    { type: "tool_result", tool_use_id: "b", content: "ok" },
  ]);
  expect(result.outcome).toBe("finished");
});

test("the loop stops on end_turn", async () => {
  const model = fakeModel([["end_turn", [text("done")]]]);
  const result = await run(model);
  expect(result).toMatchObject({ outcome: "finished", text: "done" });
  expect(model.requests).toHaveLength(1);
});

test.each<[ModelReply["stopReason"], string]>([
  ["stop_sequence", "finished"],
  ["max_tokens", "cut_off"],
  ["model_context_window_exceeded", "cut_off"],
  ["refusal", "refused"],
  ["schema_enforcement_failed", "invalid_reply"],
])("%s ends the run as %s, and its tool calls never run", async (stopReason, outcome) => {
  const runTool = vi.fn(async () => "x");
  const result = await run(fakeModel([[stopReason, [call("a", "one")]]]), runTool);
  expect(result.outcome).toBe(outcome);
  expect(runTool).not.toHaveBeenCalled();
});

test("pause_turn sends the array back and continues", async () => {
  const model = fakeModel([["pause_turn", [text("working")]], ["end_turn", [text("done")]]]);
  expect((await run(model)).outcome).toBe("finished");
  expect(model.requests[1]!.messages).toHaveLength(2);
});

test("a model that never stops asking is stopped by the turn limit", async () => {
  const model = fakeModel(Array.from({ length: 5 }, (_, i) => ["tool_use", [call(`c${i}`, "one")]]));
  expect((await run(model, undefined, 3)).outcome).toBe("too_many_turns");
  expect(model.requests).toHaveLength(3);
});
