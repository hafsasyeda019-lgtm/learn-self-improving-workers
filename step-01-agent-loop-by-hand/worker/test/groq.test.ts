import { afterEach, expect, test, vi } from "vitest";
import { fromGroqReply, groqClient, toGroqBody } from "../src/groq.ts";
import { call, text } from "./fake.ts";

const groqReply = (finish_reason: string, message: object) => ({
  id: "chatcmpl-1",
  choices: [{ finish_reason, message }],
  usage: { prompt_tokens: 10, completion_tokens: 5 },
});
const toolCall = (args: string) => ({ tool_calls: [{ id: "a", function: { name: "one", arguments: args } }] });

afterEach(() => vi.unstubAllGlobals());

test("Claude's shapes become Groq's, with ids kept and errors marked", () => {
  const body = toGroqBody({
    system: "s",
    tools: [],
    messages: [
      { role: "user", content: "t" },
      { role: "assistant", content: [text("hi"), call("a", "one", { x: 1 }), call("b", "two")] },
      {
        role: "user",
        content: [
          { type: "tool_result", tool_use_id: "a", content: "ok" },
          { type: "tool_result", tool_use_id: "b", content: "bad", is_error: true },
        ],
      },
    ],
  });
  expect(body.messages.slice(2)).toEqual([
    {
      role: "assistant",
      content: "hi",
      tool_calls: [
        { id: "a", type: "function", function: { name: "one", arguments: '{"x":1}' } },
        { id: "b", type: "function", function: { name: "two", arguments: "{}" } },
      ],
    },
    { role: "tool", tool_call_id: "a", content: "ok" },
    { role: "tool", tool_call_id: "b", content: "ERROR: bad" },
  ]);
});

test("Groq's finish reasons become Claude's stop reasons", () => {
  expect(fromGroqReply(groqReply("stop", { content: "x" })).stopReason).toBe("end_turn");
  expect(fromGroqReply(groqReply("length", { content: "x" })).stopReason).toBe("max_tokens");
  const reply = fromGroqReply(groqReply("tool_calls", toolCall('{"x":1}')));
  expect(reply.stopReason).toBe("tool_use");
  expect(reply.content).toEqual([call("a", "one", { x: 1 })]);
});

test("a tool call with broken JSON is an invalid reply", () => {
  expect(fromGroqReply(groqReply("tool_calls", toolCall('{"x":'))).stopReason).toBe("schema_enforcement_failed");
});

test("a short rate limit is waited out, and a daily one stops the run", async () => {
  const limited = (seconds: string) => new Response("limit", { status: 429, headers: { "retry-after": seconds } });
  const fetch = vi.fn().mockResolvedValueOnce(limited("0")).mockResolvedValueOnce(Response.json(groqReply("stop", { content: "x" })));
  vi.stubGlobal("fetch", fetch);
  vi.spyOn(console, "error").mockImplementation(() => {});
  const request = { system: "s", messages: [], tools: [] };
  expect((await groqClient("test")(request)).stopReason).toBe("end_turn");
  fetch.mockResolvedValueOnce(limited("7200"));
  await expect(groqClient("test")(request)).rejects.toThrow("429");
});
