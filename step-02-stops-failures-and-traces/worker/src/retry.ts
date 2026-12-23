import type { LimitHit, RunBudget } from "./budget.ts";
import { ModelCallError, type ModelReply } from "./model.ts";

export type Sleep = (seconds: number) => Promise<void>;
const realSleep: Sleep = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

// Sends one call, and sends it again only after a temporary fault. The budget is checked
// before every attempt, because a retry is a model call too.
export async function callWithRetry(options: {
  attempt: (timeoutMs: number, number: number) => Promise<ModelReply>;
  budget: RunBudget;
  waits: readonly number[];
  deadlineSeconds: number;
  onRetry?: (error: ModelCallError, waitSeconds: number) => void;
  sleep?: Sleep;
}): Promise<{ reply: ModelReply } | { limit: LimitHit }> {
  const { attempt, budget, waits, deadlineSeconds, onRetry, sleep = realSleep } = options;
  for (let number = 0; ; number++) {
    const limit = budget.limitHit();
    if (limit) return { limit };
    try {
      return { reply: await attempt(Math.min(deadlineSeconds, budget.secondsLeft) * 1000, number + 1) };
    } catch (error) {
      const planned = waits[number];
      if (!(error instanceof ModelCallError) || !error.temporary || planned === undefined) throw error;
      // The service knows best when it will be ready. Our own waits are for when it doesn't say.
      const wait = error.retryAfterSeconds ?? planned;
      // Don't sit through a wait that would end after the time limit.
      if (wait >= budget.secondsLeft) return { limit: "time_limit" };
      onRetry?.(error, wait);
      await sleep(wait);
    }
  }
}
