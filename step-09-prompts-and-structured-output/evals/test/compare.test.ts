import { describe, expect, it } from "vitest";
import type { Case } from "../src/cases.ts";
import { compareRuns, conclusion, toCompareReport } from "../src/compare-score.ts";
import type { CaseRun, Cause } from "../src/score.ts";

const cases = ["A", "B", "C"].map((id): Case => ({ id, paper: `INV-${id}`, high_risk: false, expected: { decision: "mismatch", reason_code: "short_delivery", amount: 5 }, note: "" }));
// What went wrong in the first and in the final answer of each case. undefined is right.
const runs = (...wrong: ([Cause?, Cause?] | undefined)[]): CaseRun[] => cases.flatMap((c, i) => (wrong[i] ? [{ case: c, run: 1, cost: 0.001, first: wrong[i][0], final: wrong[i][1], row: undefined }] : []));
const compare = (a: CaseRun[], b: CaseRun[]) => compareRuns(cases, a, b, 1);

describe("two prompt versions", () => {
  it("are kept apart case by case, so one that broke isn't hidden by two that got better", () => {
    const change = compare(runs(["no_answer", "no_answer"], ["wrong_amount"], []), runs([], [], ["problem_misnamed", "problem_misnamed"]));
    expect(change.better.map((c) => c.id)).toEqual(["A", "B"]);
    expect(change.worse.map((c) => c.id)).toEqual(["C"]);
    expect(conclusion(change)).toMatch(/Discard/);
  });
  it("keep a change only when something got better and nothing got worse", () => {
    expect(conclusion(compare(runs(["wrong_amount"], [], []), runs([], [], [])))).toMatch(/^Keep/);
    expect(conclusion(compare(runs([], [], []), runs([], [], [])))).toMatch(/nothing got better/);
  });
  it("see a first answer that got worse, though our code's check repaired it", () => {
    expect(compare(runs([], [], []), runs(["wrong_bill_approved"], [], [])).worse).toHaveLength(1);
  });
  it("give no conclusion while answers are missing", () => {
    const [a, b] = [runs(["wrong_amount"], [], []), runs([], [], undefined)];
    expect(conclusion(compare(a, b))).toMatch(/Not finished/);
    expect(toCompareReport({ before: { name: "1", worker: "x" }, after: { name: "2", worker: "y" }, runs: 1, cases, a, b, change: compare(a, b) })).toContain("2 of 3");
  });
});
