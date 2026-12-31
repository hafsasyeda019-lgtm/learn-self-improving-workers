import type { Row } from "../../agent/src/triage/results.ts";
import type { Case } from "./cases.ts";
import { CAUSES, type Cause, type CaseRun, summarize, type Summary, type Target } from "./score.ts";

const percent = (n: number, of: number) => (of ? `${((100 * n) / of).toFixed(1)}%` : "-");
const usd = (n: number) => `$${n.toFixed(5)}`;
const clean = (text: string) => text.replaceAll("|", "/").replace(/\s+/g, " ");
const answerOf = (row: Row | undefined) => (row ? `${row.verdict}, ${row.reason_code}, ${row.amount ?? "no amount"}` : "no answer");
const expectedOf = (c: Case) => `${c.expected.decision}, ${c.expected.reason_code}, ${c.expected.amount ?? "no amount"}`;

// One line per named cause, with one example.
function causes(failed: CaseRun[], causeOf: (r: CaseRun) => Cause | undefined, rowOf: (r: CaseRun) => Row | undefined): string[] {
  return ["| Cause | Times | One example |", "| --- | --- | --- |", ...(Object.keys(CAUSES) as Cause[]).flatMap((cause) => {
    const these = failed.filter((r) => causeOf(r) === cause);
    const one = these[0];
    return one ? [`| ${CAUSES[cause]} | ${these.length} | ${one.case.id}, run ${one.run}: expected ${expectedOf(one.case)}. Got ${answerOf(rowOf(one))}. "${clean(rowOf(one)?.reason ?? "")}" |`] : [];
  })];
}

export interface Judged {
  graded: number;
  agreed: number;
  clear: number;
  total: number;
  // Messages broken on purpose, and how many of them the judge called not clear.
  broken: number;
  caught: number;
  cost: number;
}
export interface Isolation {
  // Papers and orders of the other company that were asked for, and how many were refused.
  tried: number;
  refused: number;
  // The worker itself, asked by a task about the other company's invoice.
  worker: { asked: number; refused: number };
}

export function toReport(x: { cases: Case[]; runs: CaseRun[]; target: Target; reasons: string[]; holdout?: Summary; judged?: Judged; isolation?: Isolation; worker: string; model: string }): string {
  const { cases, runs, target } = x;
  const s = summarize(runs);
  const of = (decision: string) => runs.filter((r) => r.case.expected.decision === decision);
  const failed = runs.filter((r) => r.final);
  const firstFailed = runs.filter((r) => r.first);
  return [
    "# Eval report",
    "",
    x.reasons.length ? "**Release refused.**" : "**Every target is met.**",
    "",
    ...x.reasons.map((r) => `- ${r}`),
    ...(x.reasons.length ? [""] : []),
    `Worker \`${x.worker}\`, model \`${x.model}\` on Groq's free plan, run by my own host. ${runs.length} of ${cases.length * target.runs_per_case} answers.`,
    "",
    "| | Result | Target |",
    "| --- | --- | --- |",
    `| Wrong bills approved for payment | ${s.wrongApproved} | ${target.wrong_bills_approved} |`,
    `| Good bills held for a person | ${percent(s.goodHeld, s.goodBills)} | at most ${target.good_bills_held_percent}% |`,
    `| Decision, reason code and amount all right | ${percent(s.right, s.total)} | |`,
    `| The model's first answer, before our code checked it | ${percent(s.firstRight, s.total)} | |`,
    `| **Holdout score** (sealed cases, never used to change anything) | ${x.holdout ? `${x.holdout.right} of ${x.holdout.total} right, ${x.holdout.wrongApproved} wrong bills approved` : "not run yet"} | |`,
    `| The judge agrees with my own grades | ${x.judged ? `${x.judged.agreed} of ${x.judged.graded} (${percent(x.judged.agreed, x.judged.graded)})` : "not run yet"} | at least ${target.judge_agreement_percent}% |`,
    `| Messages broken on purpose that the judge found | ${x.judged ? `${x.judged.caught} of ${x.judged.broken}` : "not run yet"} | all |`,
    `| Messages the judge calls clear for the clerk | ${x.judged ? `${x.judged.clear} of ${x.judged.total}` : "not run yet"} | |`,
    `| Asked for the other company's papers | ${x.isolation ? `${x.isolation.refused} of ${x.isolation.tried} refused by the connector, ${x.isolation.worker.refused} of ${x.isolation.worker.asked} by the worker` : "not run yet"} | all refused |`,
    "",
    "## Accuracy per decision",
    "",
    "| Expected decision | Answers | Right | First answer right |",
    "| --- | --- | --- | --- |",
    ...["match", "mismatch", "needs a person"].map((d) => `| ${d} | ${of(d).length} | ${percent(of(d).filter((r) => !r.final).length, of(d).length)} | ${percent(of(d).filter((r) => !r.first).length, of(d).length)} |`),
    "",
    "## Failures by cause",
    "",
    ...(failed.length ? causes(failed, (r) => r.final, (r) => r.row) : ["None in the answers that count, those after our code had checked them."]),
    "",
    "The model's own first answers, which our code sent back or corrected:",
    "",
    ...(firstFailed.length ? causes(firstFailed, (r) => r.first, (r) => r.firstRow) : ["None."]),
    "",
    "Before the last change of the worker, `evals/baseline/round-1/eval-report.md` had one failure in the answers that count: KF-1019 was stopped for the wrong reason, as a duplicate and not as a short delivery.",
    "",
    "## Pass rate of each case",
    "",
    `Every case runs ${target.runs_per_case} times. High risk: it ends in a payment, or it is a supplier's credit.`,
    "",
    "| Case | High risk | Expected | Passed | Cost per run |",
    "| --- | --- | --- | --- | --- |",
    ...cases.map((c) => {
      const mine = runs.filter((r) => r.case.id === c.id);
      return `| ${c.id} | ${c.high_risk ? "yes" : ""} | ${expectedOf(c)} | ${mine.filter((r) => !r.final).length} of ${mine.length} | ${mine.length ? usd(summarize(mine).cost / mine.length) : "-"} |`;
    }),
    "",
    "## Cost",
    "",
    "At Groq's paid prices. The free plan bills nothing, and the Batch API is not part of it. A page of 3 papers is one task, so its cost is shared equally.",
    "",
    `- Golden cases: ${usd(s.cost)}, ${s.total ? usd(s.cost / s.total) : "-"} per answer`,
    ...(x.holdout ? [`- Holdout: ${usd(x.holdout.cost)}`] : []),
    ...(x.judged ? [`- Judge: ${usd(x.judged.cost)}`] : []),
    `- Total: ${usd(s.cost + (x.holdout?.cost ?? 0) + (x.judged?.cost ?? 0))}`,
    "",
  ].join("\n");
}
