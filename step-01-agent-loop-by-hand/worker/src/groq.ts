import { z } from "zod";
import { MAX_TOKENS, MODEL } from "./config.ts";
import type { Block, CallModel, ModelReply, ModelRequest } from "./model.ts";

// Groq speaks OpenAI's format, and the loop speaks Claude's. This file only translates.
const URL = "https://api.groq.com/openai/v1/chat/completions";
const MAX_RATE_LIMIT_WAITS = 5;
const LONGEST_WAIT_SECONDS = 90;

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
  usage: z.object({ prompt_tokens: z.number(), completion_tokens: z.number() }),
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

export function fromGroqReply(json: unknown): ModelReply {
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
  return {
    requestId: reply.id,
    stopReason,
    content,
    inputTokens: reply.usage.prompt_tokens,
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

export function groqClient(apiKey: string): CallModel {
  return async (request) => {
    for (let waits = 0; ; waits++) {
      const response = await fetch(URL, {
        method: "POST",
        headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: JSON.stringify(toGroqBody(request)),
        signal: AbortSignal.timeout(120_000),
      });
      if (response.ok) return fromGroqReply(await response.json());

      // 429 means the free plan's limit was reached. A short wait is the per-minute limit.
      // A long one is the daily limit, so stop and say so.
      const seconds = Number(response.headers.get("retry-after") ?? "NaN");
      if (response.status === 429 && waits < MAX_RATE_LIMIT_WAITS && seconds <= LONGEST_WAIT_SECONDS) {
        console.error(`  (free-plan limit reached, waiting ${Math.ceil(seconds) + 1}s)`);
        await new Promise((resolve) => setTimeout(resolve, (Math.ceil(seconds) + 1) * 1000));
        continue;
      }
      throw new Error(`Groq returned ${response.status}: ${(await response.text()).slice(0, 500)}`);
    }
  };
}
