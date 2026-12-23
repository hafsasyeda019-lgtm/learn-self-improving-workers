import { z } from "zod";
import { MAX_TOKENS, MODEL } from "./config.ts";
import { type CallModel, ModelCallError, type ModelReply, type ModelRequest } from "./model.ts";

// Groq's Responses API, with the connector given as a remote MCP server. It does the job of
// Claude's MCP connector on the zero-cost route: the service calls the server, not this program.
const URL = "https://api.groq.com/openai/v1/responses";

// A rate limit that asks for a longer wait than this is the daily limit, not a temporary one.
const LONGEST_TEMPORARY_WAIT_SECONDS = 90;

const Item = z.discriminatedUnion("type", [
  z.object({ type: z.literal("message"), content: z.array(z.object({ type: z.string(), text: z.string().nullish(), refusal: z.string().nullish() })) }),
  z.object({ type: z.literal("mcp_call"), name: z.string(), arguments: z.string().nullish(), output: z.string().nullish(), error: z.unknown().optional() }),
  z.object({ type: z.literal("mcp_list_tools"), tools: z.array(z.object({ name: z.string() })) }),
]);
const Reply = z.object({
  id: z.string(),
  status: z.string().nullish(),
  incomplete_details: z.object({ reason: z.string().nullish() }).nullish(),
  output: z.array(z.looseObject({ type: z.string() })),
  usage: z.object({
    input_tokens: z.number(),
    output_tokens: z.number(),
    input_tokens_details: z.object({ cached_tokens: z.number().nullish() }).nullish(),
  }),
});

export function toGroqBody(request: ModelRequest) {
  return {
    model: MODEL,
    instructions: request.system,
    input: request.task,
    tools: [
      {
        type: "mcp",
        server_label: "stockroom",
        server_description: "Read-only accounts payable records of one company.",
        server_url: request.connector.url,
        // A header, never the prompt: the model must not see the token.
        headers: { Authorization: `Bearer ${request.connector.token}` },
        allowed_tools: [...request.connector.tools],
        require_approval: "never",
      },
    ],
    max_output_tokens: MAX_TOKENS,
    temperature: 0,
    reasoning: { effort: "low" },
  };
}

export function fromGroqReply(json: unknown, headerId?: string | null): ModelReply {
  const reply = Reply.parse(json);
  const toolCalls: ModelReply["toolCalls"] = [];
  const toolsSeen: string[] = [];
  const texts: string[] = [];
  let refused = false;
  for (const raw of reply.output) {
    const item = Item.safeParse(raw);
    if (!item.success) continue; // reasoning, or a kind we don't use
    if (item.data.type === "mcp_list_tools") toolsSeen.push(...item.data.tools.map((t) => t.name));
    else if (item.data.type === "mcp_call") {
      let input: unknown = {};
      try {
        input = JSON.parse(item.data.arguments || "{}");
      } catch {
        input = undefined;
      }
      toolCalls.push({ name: item.data.name, input, output: item.data.output ?? "", failed: Boolean(item.data.error) || !item.data.output });
    } else {
      for (const part of item.data.content) {
        if (part.refusal || part.type === "refusal") refused = true;
        else if (part.text) texts.push(part.text);
      }
    }
  }
  const cached = reply.usage.input_tokens_details?.cached_tokens ?? 0;
  return {
    requestId: headerId ?? reply.id,
    stopReason: refused ? "refusal" : reply.status === "incomplete" ? "max_tokens" : "end_turn",
    text: texts.join("\n"),
    toolCalls,
    toolsSeen,
    // Groq counts cached tokens inside input_tokens. We keep them apart.
    inputTokens: reply.usage.input_tokens - cached,
    cacheReadTokens: cached,
    outputTokens: reply.usage.output_tokens,
  };
}

// One attempt, no retries: the loop's own retry policy decides what happens after a failure.
export function groqClient(apiKey: string): CallModel {
  return async (request, { timeoutMs }) => {
    let response: Response;
    let body: string;
    try {
      response = await fetch(URL, {
        method: "POST",
        headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: JSON.stringify(toGroqBody(request)),
        signal: AbortSignal.timeout(timeoutMs),
      });
      body = await response.text();
    } catch (error) {
      // No whole answer came back: the deadline passed or the connection broke.
      const why = error instanceof Error && error.name === "TimeoutError" ? "took too long" : "could not be reached";
      throw new ModelCallError(`Groq ${why}.`, { temporary: true });
    }
    const requestId = response.headers.get("x-request-id") ?? undefined;
    if (response.ok) return fromGroqReply(JSON.parse(body), requestId);

    const wait = Number(response.headers.get("retry-after") ?? "0") || 0;
    throw new ModelCallError(
      `Groq returned ${response.status}${wait ? ` and asked for a wait of ${wait}s` : ""}: ${explain(body, request.connector.token)}`,
      { temporary: isTemporary(response.status, wait), status: response.status, requestId, retryAfterSeconds: wait || undefined },
    );
  };
}

// Whose fault is it? A timeout, a rate limit or a server error is the service's and may pass.
// Anything else (a bad request, a wrong key, no credit) is ours, and would only fail again.
// 424 means the service could not reach the connector, which may be starting up.
function isTemporary(status: number, waitSeconds: number): boolean {
  if (status === 429) return waitSeconds <= LONGEST_TEMPORARY_WAIT_SECONDS;
  return status === 408 || status === 424 || status >= 500;
}

// Errors go to the screen, the trace and run.md, so the account's own id and the token are taken out.
export function explain(body: string, token: string): string {
  let message = body;
  try {
    message = z.object({ error: z.object({ message: z.string() }) }).parse(JSON.parse(body)).error.message;
  } catch {
    // Not Groq's usual error shape, so show the text as it came.
  }
  return message.replaceAll(token, "[token]").replace(/org_\w+/g, "[account]").replace(/ Need more tokens\?.*$/s, "").slice(0, 300);
}
