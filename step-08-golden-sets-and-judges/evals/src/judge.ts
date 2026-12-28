import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import type { Row } from "../../agent/src/triage/results.ts";
import { readAnswer } from "./answers.ts";
import { COMPANIES, evalsFolder, goldenSet, pagesOf } from "./cases.ts";
import type { Judged } from "./report.ts";

// The judge is another model than the worker's, so it doesn't mark its own work. It gives one mark that
// code can't: is the message clear for the clerk? Its mark never lets a bill through.
export const JUDGE_MODEL = "qwen/qwen3.8-27b";
// Dollars per million tokens, checked on 26 December 2026: console.groq.com/docs/model/qwen/qwen3.8-27b
export const JUDGE_PRICE = { input: 0.8, output: 4 };
export const judgeFile = (name: string) => join(evalsFolder, "judge", name);
export const rubric = () => readFileSync(judgeFile("rubric.md"), "utf8").replaceAll("\r\n", "\n");
export const hash = (text: string) => createHash("sha256").update(text).digest("hex").slice(0, 16);

export interface Message {
  id: string;
  decision: string;
  amount: number | null;
  message: string;
}
export const toMessage = (id: string, row: Row): Message => ({ id, decision: row.verdict, amount: row.amount, message: row.reason });
// The message of each case, as the clerk sees it after the first run.
export const messages = (): Message[] =>
  COMPANIES.flatMap((company) => {
    const set = goldenSet(company);
    return pagesOf(set).flatMap((cases, i) => cases.flatMap((c) => {
      const row = readAnswer(company, i + 1, 1)?.final.find((r) => r.invoice === c.paper);
      return row ? [toMessage(c.id, row)] : [];
    }));
  });
// A mark belongs to this message and this decision, and to nothing else.
export const keyOf = (m: Message) => hash(JSON.stringify([m.decision, m.amount, m.message]));

export const prompt = (m: Message) => `Decision: ${m.decision}
${m.decision === "match" ? "Rupees to pay" : m.decision === "mismatch" ? "Rupees billed too much" : "Amount"}: ${m.amount ?? "none"}
Message to the clerk: <message>${m.message}</message>

Reply with only this JSON: {"explanation": "<one sentence: which question decided it>", "verdict": "clear" or "not clear" or "unknown"}`;

const Verdict = z.strictObject({ explanation: z.string().max(1000), verdict: z.enum(["clear", "not clear", "unknown"]) });
export type Verdict = z.infer<typeof Verdict>;
// Anything that is not exactly this shape is an "unknown", and an unknown never counts as clear.
export function readVerdict(text: string): Verdict {
  try {
    return Verdict.parse(JSON.parse(text));
  } catch {
    return { explanation: "The judge's answer could not be read.", verdict: "unknown" };
  }
}

const Mark = z.strictObject({ key: z.string(), rubric: z.string(), id: z.string(), verdict: z.enum(["clear", "not clear", "unknown"]), explanation: z.string(), request_id: z.string(), cost_usd: z.number() });
export type Mark = z.infer<typeof Mark>;
const Grade = z.object({ key: z.string(), id: z.string(), decision: z.string(), amount: z.number().nullable(), message: z.string(), clear: z.boolean(), why: z.string().optional() });
export type Grade = z.infer<typeof Grade>;
const read = (name: string): unknown => (existsSync(judgeFile(name)) ? JSON.parse(readFileSync(judgeFile(name), "utf8")) : []);
export const readMarks = (): Mark[] => z.array(Mark).parse(read("marks.json"));
export const readGrades = (): Grade[] => z.array(Grade).parse(read("my-grades.json"));

// Messages that were broken on purpose. I called every real message clear, so my grades alone can't
// show that the judge finds a bad one. These do.
const Broken = z.array(z.strictObject({ id: z.string(), decision: z.string(), amount: z.number().nullable(), message: z.string() }));
export const readBroken = (): Message[] => Broken.parse(read("broken.json"));

export function compare(grades: Grade[], marks: Mark[], shown: Message[], broken: Message[] = []): Judged {
  const mark = new Map(marks.map((m) => [m.key, m]));
  const both = grades.filter((g) => mark.has(g.key));
  const seen = shown.flatMap((m) => mark.get(keyOf(m)) ?? []);
  return {
    graded: both.length, agreed: both.filter((g) => mark.get(g.key)!.verdict === (g.clear ? "clear" : "not clear")).length,
    clear: seen.filter((m) => m.verdict === "clear").length, total: seen.length,
    broken: broken.length, caught: broken.filter((m) => mark.get(keyOf(m))?.verdict === "not clear").length, cost: marks.reduce((sum, m) => sum + m.cost_usd, 0),
  };
}
// Only marks given with the rubric as it is now.
export function readJudged(): Judged | undefined {
  const now = hash(rubric());
  const marks = readMarks().filter((m) => m.rubric === now);
  return marks.length ? compare(readGrades(), marks, messages(), readBroken()) : undefined;
}
