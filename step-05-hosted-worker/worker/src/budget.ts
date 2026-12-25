export interface Limits {
  turns: number;
  usd: number;
  seconds: number;
}
export type LimitHit = "turn_limit" | "cost_cap" | "time_limit";

export interface Usage {
  // inputTokens leaves out the tokens that were written to or read from the cache.
  inputTokens: number;
  cacheWriteTokens: number;
  cacheReadTokens: number;
  outputTokens: number;
}

// The SDK's own turn and dollar limits start again on every call to it, and one run makes several
// calls. So the run's totals are counted here, and each call is given only what is left.
export class RunBudget {
  turns = 0;
  usd = 0;
  usage: Usage = { inputTokens: 0, cacheWriteTokens: 0, cacheReadTokens: 0, outputTokens: 0 };
  readonly limits: Limits;
  readonly #now: () => number;
  readonly #startedAt: number;
  #pausedMs = 0;

  constructor(limits: Limits, now: () => number = () => performance.now()) {
    this.limits = limits;
    this.#now = now;
    this.#startedAt = now();
  }

  // The time a person takes to answer is not the worker's time.
  async whilePaused<T>(wait: () => Promise<T>): Promise<T> {
    const from = this.#now();
    try {
      return await wait();
    } finally {
      this.#pausedMs += this.#now() - from;
    }
  }

  get seconds(): number {
    return (this.#now() - this.#startedAt - this.#pausedMs) / 1000;
  }
  get secondsLeft(): number {
    return this.limits.seconds - this.seconds;
  }
  get turnsLeft(): number {
    return this.limits.turns - this.turns;
  }
  get usdLeft(): number {
    return this.limits.usd - this.usd;
  }

  limitHit(): LimitHit | undefined {
    if (this.turnsLeft <= 0) return "turn_limit";
    if (this.usdLeft <= 0) return "cost_cap";
    if (this.secondsLeft <= 0) return "time_limit";
    return undefined;
  }

  add(call: { turns: number; usd: number; usage: Usage }): void {
    this.turns += call.turns;
    this.usd += call.usd;
    for (const key of Object.keys(this.usage) as (keyof Usage)[]) this.usage[key] += call.usage[key];
  }
}
