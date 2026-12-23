// The one place where the model is pinned. Change it here and nowhere else.
export const MODEL = "openai/gpt-oss-120b";

// The most the model may write in one reply. Too low, and replies are cut off.
export const MAX_TOKENS = 4096;

// The learner's own design call, from the Decisions table in NOTES.md.
// To change a number, add a dated row there first, then change it here.
export const LIMITS = { turns: 40, usd: 0.05, seconds: 5 * 60 };
// At most this many retries. These waits are used when the service doesn't say how long to wait.
export const RETRY_WAITS_SECONDS = [2, 5, 10];

// One attempt at one model call may take this long. It is a deadline, not a budget.
export const REQUEST_DEADLINE_SECONDS = 60;

// How many invoices the model is handed at a time, so 600 of them never fill one request.
export const PAGE_SIZE = 10;

// The only companies the worker knows. A name outside this list is refused.
export const COMPANIES = ["karachi-foods", "lahore-traders"] as const;
export type Company = (typeof COMPANIES)[number];
