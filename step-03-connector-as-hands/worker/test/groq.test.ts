import { afterEach, expect, test, vi } from "vitest";
import { getToken } from "../src/connector.ts";
import { fromGroqReply, groqClient, toGroqBody } from "../src/groq.ts";

const request = { system: "s", task: "t", connector: { url: "https://connector.test/mcp", token: "tok-123", tools: ["get_invoice"] } };
const usage = { input_tokens: 100, output_tokens: 5, input_tokens_details: { cached_tokens: 80 } };
const say = (text: string) => ({ type: "message", role: "assistant", content: [{ type: "output_text", text }] });

afterEach(() => vi.unstubAllGlobals());

test("the connector goes in as an MCP server, with the token in a header and nowhere else", () => {
  const body = toGroqBody(request);
  expect(body.tools).toEqual([expect.objectContaining({ type: "mcp", server_url: "https://connector.test/mcp", headers: { Authorization: "Bearer tok-123" }, allowed_tools: ["get_invoice"], require_approval: "never" })]);
  expect(JSON.stringify({ ...body, tools: [] })).not.toContain("tok-123");
});

test("the calls the service made come back with their results, and unknown items are skipped", () => {
  const reply = fromGroqReply({
    id: "resp_1", status: "completed", usage,
    output: [
      { type: "mcp_list_tools", server_label: "stockroom", tools: [{ name: "get_invoice" }] },
      { type: "reasoning", content: [] },
      { type: "mcp_call", name: "get_invoice", arguments: '{"number":"INV-KF-1001"}', output: "{}" },
      { type: "mcp_call", name: "get_invoice", arguments: '{"number":' },
      say("[]"),
    ],
  });
  expect(reply).toMatchObject({ requestId: "resp_1", stopReason: "end_turn", text: "[]", toolsSeen: ["get_invoice"], inputTokens: 20, cacheReadTokens: 80, outputTokens: 5 });
  expect(reply.toolCalls).toEqual([
    { name: "get_invoice", input: { number: "INV-KF-1001" }, output: "{}", failed: false },
    { name: "get_invoice", input: undefined, output: "", failed: true },
  ]);
});

test("a cut or refused reply is never taken for an answer", () => {
  expect(fromGroqReply({ id: "r", status: "incomplete", usage, output: [say("[")] }).stopReason).toBe("max_tokens");
  expect(fromGroqReply({ id: "r", status: "completed", usage, output: [{ type: "message", content: [{ type: "refusal", refusal: "no" }] }] }).stopReason).toBe("refusal");
});

const send = () => groqClient("test-key")(request, { timeoutMs: 1000 });

test.each([
  [429, "7", true],
  [429, "7200", false],
  [424, null, true],
  [500, null, true],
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

test("an error keeps its reason but never the account's id or the token", async () => {
  const body = { error: { message: "org_abc123: header Bearer tok-123 was refused" } };
  vi.stubGlobal("fetch", vi.fn(async () => Response.json(body, { status: 400 })));
  await expect(send()).rejects.toThrow("[account]: header Bearer [token] was refused");
});

const jwt = (claims: object) => `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.s`;
const env = { CONNECTOR_URL: "https://connector.test", AP_WORKER_SECRET_KARACHI_FOODS: "s3" };
const tokenServer = (claims: object, scope = "ap:read") =>
  vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => Response.json({ access_token: jwt(claims), token_type: "Bearer", expires_in: 3600, scope }));

test("the worker signs in as itself, for one company, and asks only to read", async () => {
  const server = tokenServer({ org_id: "karachi-foods" });
  expect(await getToken("karachi-foods", env, server)).toMatchObject({ url: "https://connector.test/mcp" });
  const init = server.mock.calls[0]![1]!;
  expect(Object.fromEntries(init.body as URLSearchParams)).toEqual({ grant_type: "client_credentials", scope: "ap:read", resource: "https://connector.test/mcp" });
  expect((init.headers as Record<string, string>).authorization).toBe(`Basic ${btoa("ap-worker-karachi-foods:s3")}`);
});

test("a token for the other company, or with more rights, stops the run before any model call", async () => {
  await expect(getToken("karachi-foods", env, tokenServer({ org_id: "lahore-traders" }))).rejects.toThrow("not a read-only token for karachi-foods");
  await expect(getToken("karachi-foods", env, tokenServer({ org_id: "karachi-foods" }, "ap:read inventory:write"))).rejects.toThrow("not a read-only token");
  await expect(getToken("lahore-traders", env, tokenServer({ org_id: "lahore-traders" }))).rejects.toThrow("AP_WORKER_SECRET_LAHORE_TRADERS");
});
