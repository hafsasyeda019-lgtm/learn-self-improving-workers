import { z } from "zod";

export const Verdict = z.enum(["match", "mismatch", "needs a person"]);
export type Verdict = z.infer<typeof Verdict>;
export const ReasonCode = z.enum(["agrees", "within_limits", "short_delivery", "price_over_limit", "extra_over_limit", "supplier_form", "no_order", "no_receipt", "duplicate", "not_on_order", "wrong_total"]);
export type ReasonCode = z.infer<typeof ReasonCode>;
export interface Row {
  invoice: string;
  verdict: Verdict;
  reason_code: ReasonCode;
  // Rupees. A match: what is paid. A mismatch: how much too much was billed. For a person: null.
  amount: number | null;
  reason: string;
}
export const Decision = z.strictObject({ invoice: z.string().max(40), verdict: Verdict, reason_code: ReasonCode, amount: z.number().nullable(), reason: z.string().max(400) });
