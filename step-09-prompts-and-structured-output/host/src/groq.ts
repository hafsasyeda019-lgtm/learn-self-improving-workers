import { z } from "zod";
import prices from "./prices.json";

const DEADLINE_MS = 60_000;
const MAX_TOKENS = 3000;
// A wait longer than this means the daily limit, not a busy minute.
const LONGEST_TEMPORARY_WAIT_SECONDS = 90;

export interface ToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}
export type Message =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: ToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };
export interface ToolDefinition {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
  strict?: boolean;
}
export interface Usage {
  // Without the tokens that were read from the cache.
  input_tokens: number;
  cached_tokens: number;
  output_tokens: number;
}
export interface ModelReply {
  requestId: string;
  finish: string;
  text: string;
  toolCalls: ToolCall[];
  usage: Usage;
  // How long to wait before the next call, so it fits in the tokens a minute the plan allows.
  waitBeforeNextSeconds: number;
}
export type CallModel = (request: { model: string; messages: Message[]; tools: ToolDefinition[] }) => Promise<ModelReply>;

export class ModelCallError extends Error {
  readonly temporary: boolean;
  readonly waitSeconds: number | undefined;
  constructor(message: string, temporary: boolean, waitSeconds?: number) {
    super(message);
    this.name = "ModelCallError";
    this.temporary = temporary;
    this.waitSeconds = waitSeconds;
  }
}

// A budget in dollars means nothing for a model without a price, so such a model may not run.
export function priceOf(model: string): { input: number; cached_input: number; output: number } {
  const price = (prices.models as Record<string, { input: number; cached_input: number; output: number }>)[model];
  if (!price) throw new Error(`There is no price for ${model}, so the budget can't work.`);
  return price;
}
export function costUsd(model: string, u: Usage): number {
  const p = priceOf(model);
  return (u.input_tokens * p.input + u.cached_tokens * p.cached_input + u.output_tokens * p.output) / 1e6;
}

const Reply = z.object({
  id: z.string(),
  choices: z.array(z.object({
    finish_reason: z.string(),
    message: z.object({
      content: z.string().nullish(),
      tool_calls: z.array(z.object({ id: z.string(), function: z.object({ name: z.string(), arguments: z.string() }) })).nullish(),
    }),
  })).min(1),
  usage: z.object({
    prompt_tokens: z.number(),
    completion_tokens: z.number(),
    prompt_tokens_details: z.object({ cached_tokens: z.number().nullish() }).nullish(),
  }),
});

// Groq says after each call how many tokens this minute still has, and they come back evenly. The
// next call is a little bigger than this one, so wait until that much is there. Waiting first is not
// a retry: it keeps the 3 retries for real problems.
const ROOM_FOR_TOOL_RESULTS = 1200;
// The free plan also allows only 10 requests a minute, and says so in no header. In step 08's first
// real eval run 10 of 43 requests were refused for it. A call takes a second or more by itself.
const FREE_PLAN_TOKENS = 8000;
const FREE_PLAN_PAUSE_SECONDS = 5;
export function waitFor(headers: Headers, tokensUsed: number): number {
  const limit = Number(headers.get("x-ratelimit-limit-tokens"));
  const left = headers.get("x-ratelimit-remaining-tokens");
  if (!limit || left === null) return 0;
  const missing = Math.min(tokensUsed + ROOM_FOR_TOOL_RESULTS, limit) - Number(left);
  const pause = limit <= FREE_PLAN_TOKENS ? FREE_PLAN_PAUSE_SECONDS : 0;
  return Math.max(missing > 0 ? Math.min(Math.ceil((missing * 60) / limit), 60) : 0, pause);
}

// One attempt. The session decides whether and when to try again.
export function groqClient(url: string, apiKey: string, fetcher: typeof fetch = (input, init) => fetch(input, init)): CallModel {
  return async ({ model, messages, tools }) => {
    let response: Response;
    let body: string;
    try {
      response = await fetcher(url, {
        method: "POST",
        headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: JSON.stringify({
          model, messages,
          ...(tools.length ? { tools: tools.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.input_schema, ...(t.strict ? { strict: true } : {}) } })) } : {}),
          max_completion_tokens: MAX_TOKENS, temperature: 0, reasoning_effort: "medium", include_reasoning: false,
        }),
        signal: AbortSignal.timeout(DEADLINE_MS),
      });
      body = await response.text();
    } catch {
      throw new ModelCallError("Groq could not be reached, or took too long.", true);
    }
    const requestId = response.headers.get("x-request-id");
    if (!response.ok) {
      const wait = Number(response.headers.get("retry-after") ?? "0") || undefined;
      const { message, code } = readError(body);
      const temporary = response.status === 429 ? (wait ?? 0) <= LONGEST_TEMPORARY_WAIT_SECONDS
        // The model wrote a tool call that doesn't fit the tool. Groq says to ask again.
        : response.status === 408 || response.status >= 500 || code === "tool_use_failed";
      throw new ModelCallError(`Groq returned ${response.status}: ${message}`, temporary, wait);
    }
    const reply = Reply.parse(JSON.parse(body));
    const choice = reply.choices[0]!;
    const cached = reply.usage.prompt_tokens_details?.cached_tokens ?? 0;
    return {
      requestId: requestId ?? reply.id,
      finish: choice.finish_reason,
      text: choice.message.content ?? "",
      toolCalls: (choice.message.tool_calls ?? []).map((c) => ({ id: c.id, type: "function" as const, function: c.function })),
      usage: { input_tokens: reply.usage.prompt_tokens - cached, cached_tokens: cached, output_tokens: reply.usage.completion_tokens },
      waitBeforeNextSeconds: waitFor(response.headers, reply.usage.prompt_tokens + reply.usage.completion_tokens),
    };
  };
}

// Errors end up in events and run.md, so the account's own id is taken out.
function readError(body: string): { message: string; code: string | undefined } {
  let message = body;
  let code: string | undefined;
  try {
    const found = z.object({ error: z.object({ message: z.string(), code: z.string().nullish() }) }).parse(JSON.parse(body)).error;
    message = found.message;
    code = found.code ?? undefined;
  } catch {
    // Not Groq's usual shape, so show the text as it came.
  }
  return { message: message.replace(/org_\w+/g, "[account]").replace(/ Need more tokens\?.*$/s, "").slice(0, 300), code };
}
