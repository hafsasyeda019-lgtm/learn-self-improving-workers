import { type Context, SpanStatusCode, type Tracer } from "@opentelemetry/api";
import type { LimitHit, RunBudget } from "./budget.ts";
import { checkMatch } from "./check-match.ts";
import { ALLOWED_TOOLS, BAD_PAGES_IN_A_ROW, MODEL, PAGE_SIZE } from "./config.ts";
import { readEvidence } from "./evidence.ts";
import { type CallModel, Decisions, ModelCallError, type ModelReply } from "./model.ts";
import type { ResultStore, Row } from "./results.ts";
import { callWithRetry, type Sleep } from "./retry.ts";
import { describeInput } from "./trace.ts";

// Every run ends with exactly one of these. Only "finished" means the connector had no more papers.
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
  turns: Turn[];
  // Every attempt, failed ones included, in order.
  requestIds: string[];
  errors: string[];
  // What the connector said on its last page. undefined if no page was ever read.
  openInTotal: number | undefined;
}

// The task for one page. The cursor is data the connector gave us, never the model's own words.
export const pageTask = (after: string | null): string =>
  `Call list_open_invoices once, with after ${after === null ? "null" : `"${after}"`} and limit ${PAGE_SIZE}. Decide every paper it returns.`;

// One turn is one model call, and one model call handles one page. In step 02 this loop ran every
// tool itself. Now the AI service calls the connector inside the model call, so the loop only sees
// the calls and their results afterwards, in the reply.
export async function runLoop(options: {
  callModel: CallModel;
  connector: () => Promise<{ url: string; token: string }>;
  system: string;
  store: ResultStore;
  decided: Map<string, Row>;
  // Where to start: the last paper that already has a decision, or null for the beginning.
  startAfter: string | null;
  budget: RunBudget;
  retryWaits: readonly number[];
  deadlineSeconds: number;
  tracer: Tracer;
  parent: Context;
  sleep?: Sleep;
  onTurn?: (turn: Turn) => void;
  onRetry?: (error: ModelCallError, waitSeconds: number) => void;
}): Promise<LoopResult> {
  const { callModel, connector, system, store, decided, budget, tracer, parent, onTurn, onRetry } = options;
  const turns: Turn[] = [];
  const requestIds: string[] = [];
  const errors: string[] = [];
  let after = options.startAfter;
  let openInTotal: number | undefined;
  let badPages = 0;
  const end = (stop: RunStop, detail: string): LoopResult => ({ stop, detail, turns, requestIds, errors, openInTotal });

  // One attempt at one model call, with its own span, so a retry shows up in the trace.
  const attempt = async (timeoutMs: number, number: number): Promise<ModelReply> => {
    const span = tracer.startSpan(
      `chat ${MODEL}`,
      { attributes: { "gen_ai.operation.name": "chat", "gen_ai.provider.name": "groq", "gen_ai.request.model": MODEL, "lsiw.attempt": number } },
      parent,
    );
    try {
      const reply = await callModel({ system, task: pageTask(after), connector: { ...(await connector()), tools: ALLOWED_TOOLS } }, { timeoutMs });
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
        ...(reply.toolsSeen.length ? { "lsiw.tools_offered": [...new Set(reply.toolsSeen)] } : {}),
      });
      // The calls the service made for us. The reply doesn't say when each one ran, so these spans
      // have no real length. They show which calls were made, in order, and which failed.
      for (const call of reply.toolCalls) {
        const child = tracer.startSpan(
          `execute_tool ${call.name}`,
          { attributes: { "gen_ai.operation.name": "execute_tool", "gen_ai.tool.name": call.name, "lsiw.tool.ran_by": "ai service", "lsiw.tool.input_summary": describeInput(call.input), "lsiw.tool.output_characters": call.output.length } },
          parent,
        );
        if (call.failed) child.setStatus({ code: SpanStatusCode.ERROR, message: "the connector call failed" });
        child.end();
      }
      turns.push({
        number: turns.length + 1, requestId: reply.requestId, stopReason: reply.stopReason,
        toolCalls: reply.toolCalls.map(({ name, input, failed }) => ({ name, input, failed })),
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
    // 1. CHECK THE BUDGET, then CALL for one page. callWithRetry does both.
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
    onTurn?.(turns.at(-1)!);
    // A refusal is an answer. Sending the same request again won't change it.
    if (reply.stopReason === "refusal") return end("model_declined", "The model declined.");

    // 2. READ what the connector said, then what the model decided about it.
    const { page, orders } = readEvidence(reply.toolCalls, after);
    if (page) openInTotal = page.open_in_total;
    if (page && page.items.length === 0) return end("finished", "The connector has no more open papers.");
    const answer = page && reply.stopReason === "end_turn" ? readDecisions(reply.text) : undefined;

    // 3. SAVE each decision at once, in the list's order, and stop at the first paper without one,
    // so everything before the cursor is always decided.
    let saved = 0;
    for (const paper of page?.items ?? []) {
      const row = decided.get(paper.number) ?? answer?.find((d) => d.invoice === paper.number);
      if (!row) break;
      if (!decided.has(paper.number)) {
        const checked = checkMatch(row, paper, paper.purchase_order ? orders.get(paper.purchase_order) : undefined);
        await store.save(checked);
        decided.set(paper.number, checked);
      }
      after = paper.number;
      saved++;
    }

    if (page && saved === page.items.length) {
      badPages = 0;
      if (page.next_after === null) return end("finished", "The connector has no more open papers.");
      continue;
    }
    // 4. A page that can't be used is asked for again, but not for ever.
    errors.push(!page ? "The model did not read the page it was asked for." : reply.stopReason === "max_tokens" ? "The model's reply was cut short." : "The model's answer had no usable decision for every paper.");
    badPages = saved > 0 ? 0 : badPages + 1;
    if (badPages >= BAD_PAGES_IN_A_ROW) return end("failed", errors.at(-1)!);
  }
}

// The model is asked for JSON only, but it is checked here, never trusted.
export function readDecisions(text: string): Row[] | undefined {
  const start = text.indexOf("[");
  const finish = text.lastIndexOf("]");
  if (start < 0 || finish < start) return undefined;
  try {
    const parsed = Decisions.safeParse(JSON.parse(text.slice(start, finish + 1)));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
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
