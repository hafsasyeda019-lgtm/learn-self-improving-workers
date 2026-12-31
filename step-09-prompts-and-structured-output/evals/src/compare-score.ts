import type { Case } from "./cases.ts";
import { type CaseRun, type Cause, CAUSES, summarize } from "./score.ts";

export interface CaseChange {
  id: string;
  // How many runs were right: the final answer after our code's check, and the model's own first one.
  final: [before: number, after: number];
  first: [before: number, after: number];
  // Why the first wrong answer was wrong.
  causes: [before: Cause | undefined, after: Cause | undefined];
}
export interface Change {
  complete: boolean;
  better: CaseChange[];
  worse: CaseChange[];
  same: number;
}

// Case by case, because a total hides a case that broke while two others got better. The first answers
// count too: our code's check hides most of a prompt's mistakes from the final ones.
export function compareRuns(cases: Case[], before: CaseRun[], after: CaseRun[], runs: number): Change {
  const result: Change = { complete: before.length === cases.length * runs && after.length === cases.length * runs, better: [], worse: [], same: 0 };
  for (const c of cases) {
    const [a, b] = [before, after].map((all) => all.filter((r) => r.case.id === c.id)) as [CaseRun[], CaseRun[]];
    // Only a case that both versions have answered as often can be compared.
    if (!a.length || a.length !== b.length) continue;
    const right = (all: CaseRun[], which: "final" | "first") => all.filter((r) => !r[which]).length;
    const cause = (all: CaseRun[]) => all.find((r) => r.final)?.final ?? all.find((r) => r.first)?.first;
    const change: CaseChange = { id: c.id, final: [right(a, "final"), right(b, "final")], first: [right(a, "first"), right(b, "first")], causes: [cause(a), cause(b)] };
    const steps = [change.final[1] - change.final[0], change.first[1] - change.first[0]];
    if (steps.some((s) => s < 0)) result.worse.push(change);
    else if (steps.some((s) => s > 0)) result.better.push(change);
    else result.same++;
  }
  return result;
}
export const conclusion = (c: Change): string =>
  !c.complete ? "Not finished: some answers are still missing."
    : c.worse.length ? `Discard the change: ${c.worse.length} cases got worse.`
      : c.better.length ? `Keep the change: ${c.better.length} cases got better and none got worse.` : "Discard the change: nothing got better.";

export function toCompareReport(x: { before: { name: string; worker: string }; after: { name: string; worker: string }; runs: number; cases: Case[]; a: CaseRun[]; b: CaseRun[]; change: Change }): string {
  const { change } = x;
  const [a, b] = [summarize(x.a), summarize(x.b)];
  const row = (what: string, pick: (s: typeof a) => string | number) => `| ${what} | ${pick(a)} | ${pick(b)} |`;
  const table = (list: CaseChange[]) => list.length === 0 ? ["None."] : [
    "| Case | Final answer right | First answer right | What went wrong before | What went wrong after |", "| --- | --- | --- | --- | --- |",
    ...list.map((c) => `| ${c.id} | ${c.final[0]} to ${c.final[1]} of ${x.runs} | ${c.first[0]} to ${c.first[1]} of ${x.runs} | ${c.causes[0] ? CAUSES[c.causes[0]] : "-"} | ${c.causes[1] ? CAUSES[c.causes[1]] : "-"} |`),
  ];
  return [
    "# Two prompt versions, case by case", "",
    `**${conclusion(change)}**`, "",
    `Each case ran ${x.runs} time${x.runs === 1 ? "" : "s"} with each version. The sealed cases were not used.`, "",
    `| | Before: \`${x.before.name}\` | After: \`${x.after.name}\` |`, "| --- | --- | --- |",
    `| Worker | \`${x.before.worker}\` | \`${x.after.worker}\` |`,
    row("Answers", (s) => `${s.total} of ${x.cases.length * x.runs}`),
    row("Right after our code's check", (s) => s.right),
    row("Right in the model's first answer", (s) => s.firstRight),
    row("Wrong bills approved for payment", (s) => s.wrongApproved),
    row("Good bills held for a person", (s) => s.goodHeld),
    row("Cost", (s) => `$${s.cost.toFixed(4)}`), "",
    "## What got better", "", ...table(change.better), "",
    "## What got worse", "", ...table(change.worse), "",
    `## No difference`, "", `${change.same} cases.`, "",
  ].join("\n");
}
