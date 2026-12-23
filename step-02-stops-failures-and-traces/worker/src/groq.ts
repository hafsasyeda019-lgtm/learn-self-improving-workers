import { z } from "zod";
import { MAX_TOKENS, MODEL } from "./config.ts";
import { type Block, type CallModel, ModelCallError, type ModelReply, type ModelRequest } from "./model.ts";

// Groq speaks OpenAI's format, and the loop speaks Claude's. This file only translates.
const URL = "https://api.groq.com/openai/v1/chat/completions";

// A rate limit that asks for a longer wait than this is the daily limit, not a temporary one.
const LONGEST_TEMPORARY_WAIT_SECONDS = 90;

const GroqReply = z.object({
  id: z.string(),
  choices: z
    .array(
      z.object({
        finish_reason: z.string(),
        message: z.object({
          content: z.string().nullish(),
          tool_calls: z
            .array(z.object({ id: z.string(), function: z.object({ name: z.string(), arguments: z.string() }) }))
            .nullish(),
        }),
      }),
    )
    .min(1),
  usage: z.object({
    prompt_tokens: z.number(),
    completion_tokens: z.number(),
    prompt_tokens_details: z.object({ cached_tokens: z.number().nullish() }).nullish(),
  }),
});

export function toGroqBody(request: ModelRequest) {
  const messages: object[] = [{ role: "system", content: request.system }];
  for (const message of request.messages) {
    if (typeof message.content === "string") {
      messages.push({ role: message.role, content: message.content });
      continue;
    }
    if (message.role === "assistant") {
      const text = message.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n");
      const calls = message.content.flatMap((b) =>
        b.type === "tool_use"
          ? [{ id: b.id, type: "function", function: { name: b.name, arguments: JSON.stringify(b.input) } }]
          : [],
      );
      messages.push({ role: "assistant", content: text || null, ...(calls.length ? { tool_calls: calls } : {}) });
      continue;
    }
    // Claude takes all results in one user message. OpenAI's format wants one message each,
    // and has no is_error field, so an error is marked in the text.
    for (const b of message.content) {
      if (b.type !== "tool_result") continue;
      const text = typeof b.content === "string" ? b.content : JSON.stringify(b.content ?? "");
      messages.push({ role: "tool", tool_call_id: b.tool_use_id, content: b.is_error ? `ERROR: ${text}` : text });
    }
  }
  return {
    model: MODEL,
    messages,
    tools: request.tools.map((t) => ({
      type: "function",
      function: { name: t.name, description: t.description, parameters: t.input_schema },
    })),
    max_completion_tokens: MAX_TOKENS,
    temperature: 0,
    reasoning_effort: "medium",
    include_reasoning: false,
  };
}

export function fromGroqReply(json: unknown, headerId?: string | null): ModelReply {
  const reply = GroqReply.parse(json);
  const choice = reply.choices[0]!;
  const content: Block[] = [];
  if (choice.message.content) content.push({ type: "text", text: choice.message.content });

  let stopReason = toStopReason(choice.finish_reason);
  for (const call of choice.message.tool_calls ?? []) {
    let input: unknown = {};
    try {
      input = JSON.parse(call.function.arguments);
    } catch {
      // Broken JSON is an invalid reply, so its tool calls must not run.
      if (stopReason === "tool_use") stopReason = "schema_enforcement_failed";
    }
    content.push({ type: "tool_use", id: call.id, name: call.function.name, input });
  }
  const cached = reply.usage.prompt_tokens_details?.cached_tokens ?? 0;
  return {
    requestId: headerId ?? reply.id,
    stopReason,
    content,
    // Groq counts cached tokens inside prompt_tokens. Claude's shape keeps them apart.
    inputTokens: reply.usage.prompt_tokens - cached,
    cacheReadTokens: cached,
    outputTokens: reply.usage.completion_tokens,
  };
}

function toStopReason(finishReason: string): ModelReply["stopReason"] {
  switch (finishReason) {
    case "stop":
      return "end_turn";
    case "tool_calls":
      return "tool_use";
    case "length":
      return "max_tokens";
    case "content_filter":
      return "refusal";
    default:
      throw new Error(`Groq sent an unknown finish_reason: ${finishReason}`);
  }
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
      `Groq returned ${response.status}${wait ? ` and asked for a wait of ${wait}s` : ""}: ${explain(body)}`,
      { temporary: isTemporary(response.status, wait), status: response.status, requestId, retryAfterSeconds: wait || undefined },
    );
  };
}

// Whose fault is it? A timeout, a rate limit or a server error is the service's and may pass.
// Anything else (a bad request, a wrong key, no credit) is ours, and would only fail again.
function isTemporary(status: number, waitSeconds: number): boolean {
  if (status === 429) return waitSeconds <= LONGEST_TEMPORARY_WAIT_SECONDS;
  return status === 408 || status >= 500;
}

// Errors go to the screen, the trace and run.md, so the account's own id is taken out.
function explain(body: string): string {
  let message = body;
  try {
    message = z.object({ error: z.object({ message: z.string() }) }).parse(JSON.parse(body)).error.message;
  } catch {
    // Not Groq's usual error shape, so show the text as it came.
  }
  return message.replace(/org_\w+/g, "[account]").replace(/ Need more tokens\?.*$/s, "").slice(0, 300);
}
