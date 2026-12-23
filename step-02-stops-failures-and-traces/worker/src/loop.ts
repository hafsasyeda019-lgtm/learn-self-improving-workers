import { type Context, type Span, SpanStatusCode, type Tracer } from "@opentelemetry/api";
import type { LimitHit, RunBudget } from "./budget.ts";
import { MODEL } from "./config.ts";
import { type Block, type CallModel, type Message, ModelCallError, type ModelReply, type Tool, type ToolResult } from "./model.ts";
import { callWithRetry, type Sleep } from "./retry.ts";
import { describeInput } from "./trace.ts";

export type RunTool = (name: string, input: unknown) => Promise<string>;

// Every run ends with exactly one of these. Only "finished" means the model said it was done.
export type RunStop = "finished" | LimitHit | "model_declined" | "failed";

export interface Turn {
  number: number;
  requestId: string;
  stopReason: string;
  toolCalls: { name: string; input: unknown; failed: boolean }[];
  inputTokens: number;
  cacheReadTokens: number;
  outputTokens: number;
  usd: number;
}

export interface LoopResult {
  stop: RunStop;
  detail: string;
  text: string;
  messages: Message[];
  turns: Turn[];
  // Every attempt, failed ones included, in order.
  requestIds: string[];
  errors: string[];
}

export async function runLoop(options: {
  callModel: CallModel;
  runTool: RunTool;
  tools: Tool[];
  system: string;
  task: string;
  budget: RunBudget;
  retryWaits: readonly number[];
  deadlineSeconds: number;
  tracer: Tracer;
  parent: Context;
  sleep?: Sleep;
  onTurn?: (turn: Turn) => void;
  onRetry?: (error: ModelCallError, waitSeconds: number) => void;
}): Promise<LoopResult> {
  const { callModel, runTool, tools, system, task, budget, tracer, parent, onTurn, onRetry } = options;

  // The model remembers nothing between calls. This array is the whole memory.
  const messages: Message[] = [{ role: "user", content: task }];
  const turns: Turn[] = [];
  const requestIds: string[] = [];
  const errors: string[] = [];
  const end = (stop: RunStop, detail: string, text = ""): LoopResult => ({
    stop, detail, text, messages, turns, requestIds, errors,
  });

  // One attempt at one model call, with its own span, so a retry shows up in the trace.
  const attempt = async (timeoutMs: number, number: number): Promise<ModelReply> => {
    const span = tracer.startSpan(
      `chat ${MODEL}`,
      { attributes: { "gen_ai.operation.name": "chat", "gen_ai.provider.name": "groq", "gen_ai.request.model": MODEL, "lsiw.attempt": number } },
      parent,
    );
    try {
      const reply = await callModel({ system, messages, tools }, { timeoutMs });
      requestIds.push(reply.requestId);
      const usd = budget.add(reply);
      span.setAttributes({
        // The convention counts cached tokens inside the input tokens.
        "gen_ai.usage.input_tokens": reply.inputTokens + reply.cacheReadTokens,
        "gen_ai.usage.cache_read.input_tokens": reply.cacheReadTokens,
        "gen_ai.usage.output_tokens": reply.outputTokens,
        "gen_ai.response.finish_reasons": [reply.stopReason],
        "lsiw.request_id": reply.requestId,
        "lsiw.cost_usd": usd,
      });
      turns.push({
        number: turns.length + 1, requestId: reply.requestId, stopReason: reply.stopReason, toolCalls: [],
        inputTokens: reply.inputTokens, cacheReadTokens: reply.cacheReadTokens, outputTokens: reply.outputTokens, usd,
      });
      return reply;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      errors.push(message);
      if (error instanceof ModelCallError) {
        if (error.requestId) requestIds.push(error.requestId);
        span.setAttributes({
          "error.type": String(error.status ?? "no_response"),
          ...(error.requestId ? { "lsiw.request_id": error.requestId } : {}),
        });
      }
      span.setStatus({ code: SpanStatusCode.ERROR, message: message.slice(0, 200) });
      throw error;
    } finally {
      span.end();
    }
  };

  for (;;) {
    // 1. CHECK THE BUDGET, then CALL with the whole conversation. callWithRetry does both.
    let reply: ModelReply;
    try {
      const sent = await callWithRetry({
        attempt, budget, waits: options.retryWaits, deadlineSeconds: options.deadlineSeconds,
        ...(onRetry ? { onRetry } : {}), ...(options.sleep ? { sleep: options.sleep } : {}),
      });
      if ("limit" in sent) return end(sent.limit, describeLimit(sent.limit, budget));
      reply = sent.reply;
    } catch (error) {
      return end("failed", error instanceof Error ? error.message : String(error));
    }
    const turn = turns.at(-1)!;

    // An invalid reply is thrown away: it is not kept, and its tool calls never run.
    if (reply.stopReason === "schema_enforcement_failed") {
      onTurn?.(turn);
      return end("failed", "The model sent a tool call that could not be read.");
    }

    // 2. KEEP: add the reply unchanged, tool_use blocks included.
    messages.push({ role: "assistant", content: reply.content });
    const text = textOf(reply.content);

    // 3. The stop reason decides what happens next, never the text.
    switch (reply.stopReason) {
      case "end_turn":
      case "stop_sequence":
        onTurn?.(turn);
        return end("finished", "The model said it was done.", text);

      case "max_tokens":
      case "model_context_window_exceeded":
        // The reply was cut short, so it must not pass as an answer.
        onTurn?.(turn);
        return end("failed", `The model's reply was cut short (${reply.stopReason}).`, text);

      case "refusal":
        // A refusal is an answer. Sending the same request again won't change it.
        onTurn?.(turn);
        return end("model_declined", text || "The model declined and gave no reason.", text);

      case "pause_turn":
        // The API paused a long turn. Sending the array back continues it.
        onTurn?.(turn);
        continue;

      case "tool_use": {
        // 4. RUN every tool the model asked for, then 5. RETURN all the results
        // together in one user message.
        const results: ToolResult[] = [];
        for (const block of reply.content) {
          if (block.type !== "tool_use") continue;
          const span = tracer.startSpan(
            `execute_tool ${block.name}`,
            { attributes: {
              "gen_ai.operation.name": "execute_tool", "gen_ai.tool.name": block.name,
              "gen_ai.tool.call.id": block.id, "lsiw.tool.input_summary": describeInput(block.input),
            } },
            parent,
          );
          const result = await runOneTool(runTool, block.id, block.name, block.input, span);
          turn.toolCalls.push({ name: block.name, input: block.input, failed: result.is_error === true });
          if (result.is_error) errors.push(`${block.name}: ${String(result.content)}`);
          results.push(result);
        }
        onTurn?.(turn);
        if (results.length === 0) return end("failed", "The model asked for a tool but named none.");
        messages.push({ role: "user", content: results });
        continue;
      }

      default: {
        // If a new stop reason is ever added, TypeScript reports an error here.
        const unknown: never = reply.stopReason;
        throw new Error(`Unknown stop reason: ${String(unknown)}`);
      }
    }
  }
}

function describeLimit(limit: LimitHit, budget: RunBudget): string {
  switch (limit) {
    case "turn_limit":
      return `The run used all ${budget.limits.turns} turns.`;
    case "cost_cap":
      return `The run cost $${budget.usd.toFixed(4)}, and its cap is $${budget.limits.usd}.`;
    case "time_limit":
      return `The run reached its limit of ${budget.limits.seconds} seconds.`;
  }
}

// A failing tool must not crash the run. The model is told what went wrong instead.
async function runOneTool(runTool: RunTool, id: string, name: string, input: unknown, span: Span): Promise<ToolResult> {
  try {
    return { type: "tool_result", tool_use_id: id, content: await runTool(name, input) };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    span.setStatus({ code: SpanStatusCode.ERROR, message: message.slice(0, 200) });
    return { type: "tool_result", tool_use_id: id, content: message, is_error: true };
  } finally {
    span.end();
  }
}

function textOf(content: Block[]): string {
  return content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("\n");
}
