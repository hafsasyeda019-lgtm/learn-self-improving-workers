import type { Usage } from "./model.ts";
import { costUsd, type Price } from "./prices.ts";

export interface Limits {
  turns: number;
  usd: number;
  seconds: number;
}
export type LimitHit = "turn_limit" | "cost_cap" | "time_limit";

// The model never stops for cost, so the program asks this before every model call.
// A call already under way is still paid for, so a run can end slightly over the dollar cap.
export class RunBudget {
  turns = 0;
  usd = 0;
  usage: Usage = { inputTokens: 0, cacheReadTokens: 0, outputTokens: 0 };
  readonly limits: Limits;
  readonly #price: Price;
  readonly #now: () => number;
  readonly #startedAt: number;

  constructor(limits: Limits, price: Price, now: () => number = () => performance.now()) {
    this.limits = limits;
    this.#price = price;
    this.#now = now;
    this.#startedAt = now();
  }

  get seconds(): number {
    return (this.#now() - this.#startedAt) / 1000;
  }
  get secondsLeft(): number {
    return this.limits.seconds - this.seconds;
  }

  limitHit(): LimitHit | undefined {
    if (this.turns >= this.limits.turns) return "turn_limit";
    if (this.usd >= this.limits.usd) return "cost_cap";
    if (this.secondsLeft <= 0) return "time_limit";
    return undefined;
  }

  // Returns what this one call cost.
  add(usage: Usage): number {
    const cost = costUsd(usage, this.#price);
    this.turns += 1;
    this.usd += cost;
    this.usage.inputTokens += usage.inputTokens;
    this.usage.cacheReadTokens += usage.cacheReadTokens;
    this.usage.outputTokens += usage.outputTokens;
    return cost;
  }
}
