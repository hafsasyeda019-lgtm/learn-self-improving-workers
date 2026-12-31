import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { checkMatch } from "../../agent/src/triage/check-match.ts";
import { COMPANIES } from "../src/cases.ts";
import { factsOf } from "../src/facts.ts";
import { holdoutSet, readSealed } from "../src/holdout.ts";
import { causeOf } from "../src/score.ts";

const step = join(import.meta.dirname, "../..");
const SKIP = ["node_modules", "dist", ".cloudflare", ".wrangler", "answers", "diaries"];
const filesIn = (folder: string): string[] =>
  readdirSync(folder).filter((n) => !SKIP.includes(n)).flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? filesIn(path) : /\.(ts|mts|js|mjs|sh|yaml|yml)$|^package\.json$/.test(name) ? [path] : [];
  });

// These tests never print a sealed case: a failure shows a number and nothing else.
describe("the sealed cases", () => {
  it("are at least 12, for both companies", () => {
    expect(readSealed().length >= 12).toBe(true);
    expect(COMPANIES.every((c) => holdoutSet(c).cases.length > 0)).toBe(true);
  });
  it("become papers that lead to the answers I gave", () => {
    const wrong = COMPANIES.map((c) => holdoutSet(c)).flatMap((set) => {
      const facts = factsOf(set.data);
      return set.cases.filter((c) => {
        const { paper, order } = facts.get(c.paper)!;
        return causeOf(checkMatch({ invoice: c.paper, verdict: c.expected.decision, reason_code: "agrees", purchase_order: null, lines: [], amount: 0, reason: "x", question: null }, paper, order), c.expected);
      });
    });
    expect(wrong.length).toBe(0);
  });
  it("are read by the eval alone: nothing that makes the worker's prompt, tools or memory names that folder", () => {
    const named = filesIn(step).filter((f) => /holdout/i.test(readFileSync(f, "utf8"))).map((f) => relative(step, f).replaceAll("\\", "/"));
    expect(named.filter((f) => !f.startsWith("evals/"))).toEqual([]);
    expect(named.sort()).toEqual(["evals/src/holdout.ts", "evals/src/report.ts", "evals/src/run.ts", "evals/src/sealed-results.ts", "evals/test/holdout.test.ts"]);
  });
});
