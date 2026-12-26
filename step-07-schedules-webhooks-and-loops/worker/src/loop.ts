import type { AgentReply, AgentSession } from "./agent.ts";
import type { LimitHit, RunBudget } from "./budget.ts";
import { checkMatch } from "./check-match.ts";
import { BAD_PAGES_IN_A_ROW, PAGE_SIZE } from "./config.ts";
import { readEvidence } from "./evidence.ts";
import { PageAnswer } from "./model.ts";
import type { ResultStore, Row } from "./results.ts";

// Every run ends with exactly one of these. Only "finished" means the connector had no more papers.
export type RunStop = "finished" | LimitHit | "model_declined" | "failed";

export interface LoopResult {
  stop: RunStop;
  detail: string;
  requestIds: string[];
  errors: string[];
  // What the connector said on its last page. undefined if no page was ever read.
  openInTotal: number | undefined;
}

// The task for one page. The cursor is data the connector gave us, never the model's own words.
export const pageTask = (after: string | null): string =>
  `Call list_open_invoices once, with after ${after === null ? "null" : `"${after}"`} and limit ${PAGE_SIZE}. Decide every paper it returns.`;

// The SDK runs the loop inside a page: model, tools, model, until there is an answer. This loop is
// what is left for us: which page comes next, whether its answer can be used, and saving it.
export async function runLoop(options: {
  session: AgentSession;
  store: ResultStore;
  decided: Map<string, Row>;
  // Where to start: the last paper that already has a decision, or null for the beginning.
  startAfter: string | null;
  budget: RunBudget;
  onPage?: (reply: AgentReply) => void;
}): Promise<LoopResult> {
  const { session, store, decided, budget, onPage } = options;
  const requestIds: string[] = [];
  const errors: string[] = [];
  let after = options.startAfter;
  let openInTotal: number | undefined;
  let badPages = 0;
  const end = (stop: RunStop, detail: string): LoopResult => ({ stop, detail, requestIds, errors, openInTotal });

  for (;;) {
    const limit = budget.limitHit();
    if (limit) return end(limit, `The run reached its limit: ${budget.limits.turns} turns, $${budget.limits.usd} or ${budget.limits.seconds} seconds.`);

    const reply = await session.ask(pageTask(after));
    requestIds.push(...reply.requestIds);
    onPage?.(reply);
    if (reply.end !== "done") {
      errors.push(reply.detail);
      // There is no tool here that could wait for a person, so that would be a fault.
      return end(reply.end === "needs_approval" ? "failed" : reply.end, reply.detail);
    }

    // What the connector said, then what the model decided about it.
    const { page, orders } = readEvidence(reply.toolCalls, after);
    if (page) openInTotal = page.open_in_total;
    if (page && page.items.length === 0) return end("finished", "The connector has no more open papers.");
    const answer = PageAnswer.safeParse(reply.structured);

    // Save each decision at once, in the list's order, and stop at the first paper without one,
    // so everything before the cursor is always decided.
    let saved = 0;
    for (const paper of page?.items ?? []) {
      const order = paper.purchase_order ? orders.get(paper.purchase_order) : undefined;
      const row = decided.get(paper.number) ?? onlyOne(answer.data?.decisions.filter((d) => d.invoice === paper.number));
      if (!row) break;
      if (!decided.has(paper.number)) {
        const checked = checkMatch(row, paper, order);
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
    // A page that can't be used is asked for again, but not for ever.
    errors.push(page ? "The model's answer had no usable decision for every paper." : "The model did not read the page it was asked for.");
    badPages = saved > 0 ? 0 : badPages + 1;
    if (badPages >= BAD_PAGES_IN_A_ROW) return end("failed", errors.at(-1)!);
  }
}

// A paper that got two decisions has none that can be trusted.
export const onlyOne = <T>(found: T[] | undefined): T | undefined => (found?.length === 1 ? found[0] : undefined);
