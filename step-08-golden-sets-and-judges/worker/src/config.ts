// The one place where the model is pinned. Change it here and nowhere else.
export const MODEL = "claude-haiku-5-5";

// The learner's own design call from step 02, in the Decisions table of its NOTES.md.
// To change a number, add a dated row first, then change it here.
export const LIMITS = { turns: 40, usd: 0.05, seconds: 5 * 60 };

// The SDK retries a failed model request by itself, 10 times unless we say otherwise.
// Three is the same design call. The SDK chooses the waits.
export const MAX_RETRIES = 3;
// One model request, or one connector call, may take this long.
export const REQUEST_DEADLINE_SECONDS = 60;
// The most the model may write in one reply.
export const MAX_OUTPUT_TOKENS = 8000;

// How many papers one page has. Decisions are saved after each page, so a stopped run loses at
// most this many.
export const PAGE_SIZE = 5;

// The name the SDK gives the connector's tools: mcp__stockroom__<tool>.
export const CONNECTOR = "stockroom";
// All the worker may read with. These run without asking anyone, so a tool that has an effect
// must never be on this list.
export const READ_TOOLS = ["list_open_invoices", "get_invoice", "get_purchase_order", "get_goods_receipt"] as const;

// A page that comes back unusable is asked for once more. After that the run stops.
export const BAD_PAGES_IN_A_ROW = 2;

// The only companies the worker knows. A name outside this list is refused.
export const COMPANIES = ["karachi-foods", "lahore-traders"] as const;
export type Company = (typeof COMPANIES)[number];
