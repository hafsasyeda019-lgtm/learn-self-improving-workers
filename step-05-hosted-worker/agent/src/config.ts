import { join } from "node:path";

export const folder = join(import.meta.dirname, "..");
export const REQUEST_DEADLINE_SECONDS = 60;
// How many papers one task has. Small, because the free plan allows 8,000 tokens a minute.
export const PAGE_SIZE = 3;

// The only companies the worker knows. A name outside this list is refused.
export const COMPANIES = ["karachi-foods", "lahore-traders"] as const;
export type Company = (typeof COMPANIES)[number];
