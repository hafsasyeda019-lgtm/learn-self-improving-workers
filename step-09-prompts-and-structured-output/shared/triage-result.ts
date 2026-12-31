import { z } from "zod";

// The one shape of a triage result. The submit_triage tool, the outer loop's check, the runs table and
// the eval all use it. It fixes the shape of an answer and never proves that the answer is true: the
// checks in agent/src/triage do that.

// The learner's design call (NOTES.md, Decisions): 12 codes, each under exactly one verdict. To change
// one, add a dated row there first.
export const MATCH_CODES = ["agrees", "within_limits"] as const;
export const MISMATCH_CODES = ["short_delivery", "price_over_limit", "extra_over_limit"] as const;
export const PERSON_CODES = ["supplier_form", "no_order", "no_receipt", "duplicate", "not_on_order", "unclear_item", "wrong_total"] as const;

export const Verdict = z.enum(["match", "mismatch", "needs a person"]);
export type Verdict = z.infer<typeof Verdict>;
export const ReasonCode = z.enum([...MATCH_CODES, ...MISMATCH_CODES, ...PERSON_CODES]);
export type ReasonCode = z.infer<typeof ReasonCode>;

// One billed line, next to the order and receipt line it was compared with. Our code looks up every
// number again.
export const CitedLine = z.strictObject({
  sku: z.string().max(40),
  quantity: z.number().describe("Quantity billed"),
  unit_price: z.number().describe("Unit price billed"),
  order_price: z.number().nullable().describe("The purchase order's unit price. null: not on the order"),
  received: z.number().nullable().describe("Quantity received. null: no delivery recorded, or not on the order"),
  billed_before: z.number().describe("Quantity that earlier bills on the same order asked for"),
});
export type CitedLine = z.infer<typeof CitedLine>;

const common = {
  invoice: z.string().max(40).describe("The number exactly as the list shows it"),
  purchase_order: z.string().max(40).nullable().describe("The order it was compared with, or null"),
  lines: z.array(CitedLine).max(100).describe("Every billed line, copied from the list. Empty for a credit"),
  reason: z.string().min(1).max(600).describe("The message to the clerk: the numbers compared, under 200 characters"),
};
const Match = z.strictObject({ verdict: z.literal("match"), reason_code: z.enum(MATCH_CODES), ...common, amount: z.number().describe("Rupees to pay: the bill's total") });
const Mismatch = z.strictObject({ verdict: z.literal("mismatch"), reason_code: z.enum(MISMATCH_CODES), ...common, amount: z.number().describe("Rupees billed too much") });
const NeedsPerson = z.strictObject({ verdict: z.literal("needs a person"), reason_code: z.enum(PERSON_CODES), ...common, amount: z.null(), question: z.string().min(1).max(300).describe("The one question the clerk has to answer") });

export const Decision = z.discriminatedUnion("verdict", [Match, Mismatch, NeedsPerson]);
export type Decision = z.infer<typeof Decision>;
// What the worker hands in for one page of papers.
export const TriageResult = z.strictObject({ results: z.array(Decision).min(1).max(20) });
export type TriageResult = z.infer<typeof TriageResult>;

// What the runs table keeps for each paper: the checked decision, and whether it waits for a person's yes.
const proposed = { proposed: z.boolean() };
export const SavedDecision = z.discriminatedUnion("verdict", [Match.extend(proposed), Mismatch.extend(proposed), NeedsPerson.extend(proposed)]);
export type SavedDecision = z.infer<typeof SavedDecision>;

// Strict tools take only a part of JSON Schema: no lengths and no limits. Zod still checks those when
// the answer arrives.
const NOT_IN_STRICT_TOOLS = new Set(["$schema", "minLength", "maxLength", "minItems", "maxItems", "minimum", "maximum", "pattern"]);
export function toolSchema(schema: z.ZodType): Record<string, unknown> {
  const strip = (value: unknown, names = false): unknown => {
    if (Array.isArray(value)) return value.map((v) => strip(v));
    if (!value || typeof value !== "object") return value;
    // Inside "properties" the keys are our own field names, so they all stay.
    return Object.fromEntries(Object.entries(value).filter(([k]) => names || !NOT_IN_STRICT_TOOLS.has(k)).map(([k, v]) => [k === "oneOf" && !names ? "anyOf" : k, strip(v, k === "properties" && !names)]));
  };
  return strip(z.toJSONSchema(schema)) as Record<string, unknown>;
}
