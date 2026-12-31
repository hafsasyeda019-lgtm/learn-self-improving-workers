import { z } from "zod";
import type { Row } from "../../agent/src/triage/results.ts";
import type { Answer } from "./answers.ts";
import type { Case, Expected } from "./cases.ts";

// The learner's design call (NOTES.md, Decisions). To change it, add a dated row there first.
export const Target = z.strictObject({
  runs_per_case: z.number().int().min(1),
  wrong_bills_approved: z.number().int().min(0),
  good_bills_held_percent: z.number().min(0).max(100),
  mistakes_per_case: z.number().int().min(0),
  judge_agreement_percent: z.number().min(0).max(100),
});
export type Target = z.infer<typeof Target>;

export const CAUSES = {
  wrong_bill_approved: "a wrong or incomplete bill was approved for payment",
  good_bill_held: "a good bill was held back",
  problem_misnamed: "the bill was stopped, but for the wrong reason",
  wrong_amount: "the decision was right, but the rupees were wrong",
  no_answer: "the worker gave no answer that code could read",
} as const;
export type Cause = keyof typeof CAUSES;

const right = (row: Row | undefined, e: Expected) => row?.verdict === e.decision && row.reason_code === e.reason_code && row.amount === e.amount;

// undefined means right. The worst cause comes first.
export function causeOf(row: Row | undefined, expected: Expected, proposed = false): Cause | undefined {
  if (expected.decision !== "match" && (proposed || row?.verdict === "match")) return "wrong_bill_approved";
  if (!row) return "no_answer";
  if (expected.decision === "match" && row.verdict !== "match") return "good_bill_held";
  if (row.verdict !== expected.decision || row.reason_code !== expected.reason_code) return "problem_misnamed";
  return right(row, expected) ? undefined : "wrong_amount";
}

export interface CaseRun {
  case: Case;
  run: number;
  // Shared equally between the papers of one page.
  cost: number;
  first: Cause | undefined;
  final: Cause | undefined;
  firstRow?: Row | undefined;
  row: Row | undefined;
}
export function scorePage(cases: Case[], answer: Answer): CaseRun[] {
  return cases.map((c) => {
    const find = (rows: Row[]) => rows.find((r) => r.invoice === c.paper);
    const row = find(answer.final);
    return { case: c, run: answer.run, cost: answer.cost_usd / cases.length, first: causeOf(find(answer.first), c.expected), final: causeOf(row, c.expected, answer.proposed.includes(c.paper)), firstRow: find(answer.first), row };
  });
}

export interface Summary {
  total: number;
  right: number;
  firstRight: number;
  wrongApproved: number;
  goodBills: number;
  goodHeld: number;
  cost: number;
}
export function summarize(runs: Pick<CaseRun, "case" | "first" | "final" | "cost">[]): Summary {
  const good = runs.filter((r) => r.case.expected.decision === "match");
  return {
    total: runs.length, right: runs.filter((r) => !r.final).length, firstRight: runs.filter((r) => !r.first).length,
    wrongApproved: runs.filter((r) => r.final === "wrong_bill_approved").length,
    goodBills: good.length, goodHeld: good.filter((r) => r.final === "good_bill_held" || r.final === "no_answer").length,
    cost: runs.reduce((sum, r) => sum + r.cost, 0),
  };
}

// Why this worker may not be released. Empty means it may.
export function refusals(cases: Case[], runs: CaseRun[], target: Target): string[] {
  const reasons: string[] = [];
  const s = summarize(runs);
  const missing = cases.length * target.runs_per_case - runs.length;
  if (missing > 0) reasons.push(`${missing} of ${cases.length * target.runs_per_case} answers are missing, or are about an older worker. Run "npm run eval" on your computer.`);
  if (s.wrongApproved > target.wrong_bills_approved) reasons.push(`${s.wrongApproved} wrong bills were approved for payment. The target is ${target.wrong_bills_approved}.`);
  const held = s.goodBills ? (100 * s.goodHeld) / s.goodBills : 0;
  if (held > target.good_bills_held_percent) reasons.push(`${held.toFixed(1)}% of the good bills were held back. The target is at most ${target.good_bills_held_percent}%.`);
  // A good bill that waits is judged by the percentage above. Every other mistake counts per case.
  const failed = cases.filter((c) => runs.filter((r) => r.case.id === c.id && r.final && !(c.expected.decision === "match" && (r.final === "good_bill_held" || r.final === "no_answer"))).length > target.mistakes_per_case);
  if (failed.length) reasons.push(`${failed.length} cases had more than ${target.mistakes_per_case} mistakes in ${target.runs_per_case} runs: ${failed.map((c) => c.id).join(", ")}.`);
  return reasons;
}
