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

// How many papers one model call handles. The AI service calls the connector by itself inside that
// call, and sends the growing conversation again after every tool call. A small page keeps that
// inside the free plan's tokens a minute, and a stopped run loses at most this many decisions.
export const PAGE_SIZE = 2;

// All the worker may use. The connector offers this worker nothing else either, so this is a second lock.
export const ALLOWED_TOOLS = ["list_open_invoices", "get_invoice", "get_purchase_order", "get_goods_receipt"] as const;

// A page that comes back unusable is asked for once more. After that the run stops.
export const BAD_PAGES_IN_A_ROW = 2;

// The only companies the worker knows. A name outside this list is refused.
export const COMPANIES = ["karachi-foods", "lahore-traders"] as const;
export type Company = (typeof COMPANIES)[number];
