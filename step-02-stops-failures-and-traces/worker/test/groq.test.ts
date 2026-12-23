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

test("cached tokens are taken out of the input tokens, so they are priced once", () => {
  const json = { ...groqReply("stop", { content: "x" }), usage: { prompt_tokens: 100, completion_tokens: 5, prompt_tokens_details: { cached_tokens: 80 } } };
  expect(fromGroqReply(json)).toMatchObject({ inputTokens: 20, cacheReadTokens: 80, outputTokens: 5 });
});

const send = () => groqClient("test-key")({ system: "s", messages: [], tools: [] }, { timeoutMs: 1000 });

test.each([
  [429, "7", true],
  [429, "7200", false],
  [500, null, true],
  [503, null, true],
  [408, null, true],
  [400, null, false],
  [401, null, false],
  [413, null, false],
])("status %i with retry-after %s: temporary is %s, and the request id is kept", async (status, wait, temporary) => {
  const headers = { "x-request-id": "req_1", ...(wait ? { "retry-after": wait } : {}) };
  const fetch = vi.fn(async () => new Response("why", { status, headers }));
  vi.stubGlobal("fetch", fetch);
  await expect(send()).rejects.toMatchObject({ temporary, status, requestId: "req_1", retryAfterSeconds: wait ? Number(wait) : undefined });
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("a call that takes too long, or never connects, is temporary", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => { throw new DOMException("late", "TimeoutError"); }));
  await expect(send()).rejects.toMatchObject({ temporary: true, message: "Groq took too long." });
  vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("fetch failed"); }));
  await expect(send()).rejects.toMatchObject({ temporary: true, message: "Groq could not be reached." });
});

test("an error keeps its reason but never the account's id", async () => {
  const body = { error: { message: "Rate limit reached in organization `org_abc123` on tokens. Try again in 7s. Need more tokens? Upgrade" } };
  vi.stubGlobal("fetch", vi.fn(async () => Response.json(body, { status: 429, headers: { "retry-after": "7" } })));
  await expect(send()).rejects.toThrow("Groq returned 429 and asked for a wait of 7s: Rate limit reached in organization `[account]` on tokens. Try again in 7s.");
});
