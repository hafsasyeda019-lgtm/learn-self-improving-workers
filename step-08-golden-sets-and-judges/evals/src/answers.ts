import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { z } from "zod";
import { ReasonCode, Verdict } from "../../agent/src/triage/results.ts";
import { answersFolder, type Company } from "./cases.ts";

const Row = z.strictObject({ invoice: z.string(), verdict: Verdict, reason_code: ReasonCode, amount: z.number().nullable(), reason: z.string() });

// What the worker answered for one page of papers, in one run. These files are committed, so CI can
// score them without asking the model again.
export const Answer = z.strictObject({
  worker: z.string(), papers: z.string(), company: z.string(), page: z.number(), run: z.number(), at: z.string(), model: z.string(),
  asked: z.array(z.string()),
  // The model's own first answer, and what was left after our code had checked it.
  first: z.array(Row), final: z.array(Row),
  // Proposals that would wait for a person's yes.
  proposed: z.array(z.string()),
  corrections: z.number(), stop: z.string(), requests: z.number(), cost_usd: z.number(), seconds: z.number(),
  request_ids: z.array(z.string()),
});
export type Answer = z.infer<typeof Answer>;

const fileOf = (company: Company, page: number, run: number) => join(answersFolder, `run-${run}`, `${company}-${page}.json`);
export function readAnswer(company: Company, page: number, run: number): Answer | undefined {
  const file = fileOf(company, page, run);
  return existsSync(file) ? Answer.parse(JSON.parse(readFileSync(file, "utf8"))) : undefined;
}
export function saveAnswer(company: Company, answer: Answer): void {
  const file = fileOf(company, answer.page, answer.run);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(answer, null, 2)}\n`);
}
