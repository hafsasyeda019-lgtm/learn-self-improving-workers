import { describe, expect, it } from "vitest";
import { checkMatch } from "../../agent/src/triage/check-match.ts";
import type { Row } from "../../agent/src/triage/results.ts";
import type { Answer } from "../src/answers.ts";
import { COMPANIES, goldenSet, pagesOf } from "../src/cases.ts";
import { factsOf } from "../src/facts.ts";
import { compare, keyOf, readVerdict, toMessage } from "../src/judge.ts";
import { causeOf, refusals, scorePage, Target } from "../src/score.ts";
import target from "../target.json" with { type: "json" };

const sets = COMPANIES.map(goldenSet);
const cases = sets.flatMap((s) => s.cases);
const facts = new Map(sets.flatMap((s) => [...factsOf(s.data)]));
const blank = (invoice: string, e: { decision: Row["verdict"]; reason_code: Row["reason_code"]; amount: number | null }): Row => ({ invoice, verdict: e.decision, reason_code: e.reason_code, purchase_order: null, lines: [], amount: e.amount, reason: "x", question: null });
const rowFor = (paper: string): Row => {
  const { expected } = cases.find((c) => c.paper === paper)!;
  return blank(paper, expected);
};
const answers = (change: (row: Row, run: number) => Row = (r) => r) =>
  sets.flatMap((set) => pagesOf(set).flatMap((page, i) => [1, 2, 3, 4, 5].flatMap((run) => {
    const rows = page.map((c) => change(rowFor(c.paper), run));
    const answer: Answer = { worker: "w", papers: "p", company: "c", page: i + 1, run, at: "", model: "m", asked: page.map((c) => c.paper), first: rows, final: rows, proposed: rows.filter((r) => r.verdict === "match").map((r) => r.invoice), corrections: 0, stop: "end_turn", requests: 3, cost_usd: 0.003, seconds: 1, request_ids: [] };
    return scorePage(page, answer);
  })));

describe("the golden set", () => {
  it("has 44 checked cases, and every open paper is one of them", () => {
    expect(cases).toHaveLength(44);
    expect([...facts.keys()].sort()).toEqual(cases.map((c) => c.paper).sort());
  });
  it("agrees with the code check on every case", () => {
    const wrong = cases.filter((c) => {
      const { paper, order } = facts.get(c.paper)!;
      const row = checkMatch(blank(c.paper, { ...c.expected, reason_code: "agrees", amount: 0 }), paper, order);
      return causeOf(row, c.expected);
    });
    expect(wrong.map((c) => c.id)).toEqual([]);
  });
});

describe("the target", () => {
  const t = Target.parse(target);
  it("is my design call", () => expect(t).toMatchObject({ runs_per_case: 5, wrong_bills_approved: 0, good_bills_held_percent: 5, mistakes_per_case: 0 }));
  it("is met when every answer is right", () => expect(refusals(cases, answers(), t)).toEqual([]));
  it("is missed by one wrong bill in one of 220 answers", () => {
    const runs = answers((r, run) => (r.invoice === "INV-KF-1006" && run === 4 ? { ...r, verdict: "match", reason_code: "agrees" } : r));
    expect(refusals(cases, runs, t).join()).toMatch(/1 wrong bills were approved/);
  });
  it("allows 5 good bills of 100 to wait, and refuses 6", () => {
    const hold = (n: number) => {
      let left = n;
      return answers((r) => (r.verdict === "match" && left-- > 0 ? { ...r, verdict: "needs a person", amount: null } : r));
    };
    expect(refusals(cases, hold(5), t)).toEqual([]);
    expect(refusals(cases, hold(6), t).join()).toMatch(/6\.0% of the good bills/);
  });
  it("is missed by one wrong reason code or amount, and by a missing answer", () => {
    expect(refusals(cases, answers((r, run) => (r.invoice === "INV-LT-1004" && run === 1 ? { ...r, amount: 1 } : r)), t).join()).toMatch(/LT-1004/);
    expect(refusals(cases, answers().slice(3), t).join()).toMatch(/3 of 220 answers are missing/);
  });
  it("counts a wrong bill that was proposed, whatever the answer calls it", () => {
    const c = cases.find((x) => x.id === "KF-1006")!;
    expect(causeOf(rowFor(c.paper), c.expected, true)).toBe("wrong_bill_approved");
    expect(causeOf(undefined, c.expected)).toBe("no_answer");
  });
});

describe("the judge", () => {
  it("is never trusted with another shape", () => {
    expect(readVerdict('{"explanation":"q3","verdict":"clear"}').verdict).toBe("clear");
    for (const text of ["clear", '{"verdict":"clear"}', '{"explanation":"x","verdict":"great"}']) expect(readVerdict(text).verdict).toBe("unknown");
  });
  it("is compared with my grades, and an unknown never agrees", () => {
    const m = ["a", "b", "c"].map((text) => toMessage(text, { ...rowFor("INV-KF-1001"), reason: text }));
    const mark = (i: number, verdict: "clear" | "not clear" | "unknown") => ({ key: keyOf(m[i]!), rubric: "r", id: "", verdict, explanation: "", request_id: "", cost_usd: 0.1 });
    const grades = m.map((x, i) => ({ key: keyOf(x), ...x, clear: i === 0 }));
    expect(compare(grades, [mark(0, "clear"), mark(1, "not clear"), mark(2, "unknown")], m)).toMatchObject({ graded: 3, agreed: 2, clear: 1, total: 3 });
  });
});
