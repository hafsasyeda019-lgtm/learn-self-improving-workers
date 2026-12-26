import { z } from "zod";

export const Verdict = z.enum(["match", "mismatch", "needs a person"]);
export type Verdict = z.infer<typeof Verdict>;
export interface Row {
  invoice: string;
  verdict: Verdict;
  reason: string;
}
export const Decision = z.strictObject({ invoice: z.string().max(40), verdict: Verdict, reason: z.string().max(400) });
