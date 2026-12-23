// The one place where the model is pinned. Change it here and nowhere else.
export const MODEL = "openai/gpt-oss-120b";

// The most the model may write in one reply. Too low, and replies are cut off.
export const MAX_TOKENS = 4096;

// A plain safety stop, so a confused model can't loop all day. Step 2 adds real limits.
export const MAX_TURNS = 60;

// The only companies the worker knows. A name outside this list is refused.
export const COMPANIES = ["karachi-foods", "lahore-traders"] as const;
export type Company = (typeof COMPANIES)[number];
