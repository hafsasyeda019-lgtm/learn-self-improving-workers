import { type CitedLine, Decision, type ReasonCode, type Verdict } from "../../../shared/triage-result.ts";

export { type CitedLine, Decision, ReasonCode, TriageResult, Verdict } from "../../../shared/triage-result.ts";

// One decision while our code works on it. It is flat, so a check can turn a verdict down. question is
// null unless a person is needed.
export interface Row {
  invoice: string;
  verdict: Verdict;
  reason_code: ReasonCode;
  purchase_order: string | null;
  lines: CitedLine[];
  // Rupees. A match: what is paid. A mismatch: how much too much was billed. For a person: null.
  amount: number | null;
  reason: string;
  question: string | null;
}
export const toRow = (d: Decision): Row => ({ ...d, question: d.verdict === "needs a person" ? d.question : null });
// Back to the one shape before anything is saved. It throws when a check left a decision that doesn't fit.
export function toDecision({ question, ...row }: Row): Decision {
  const kept = { ...row, reason: row.reason.slice(0, 600) };
  return Decision.parse(row.verdict === "needs a person" ? { ...kept, question } : kept);
}
