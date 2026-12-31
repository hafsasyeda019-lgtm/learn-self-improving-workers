import { PAGE_SIZE, SUBMIT } from "./names.ts";
import { findingsFor } from "./check-match.ts";
import type { Seen } from "./evidence.ts";
import { citationProblems } from "./citations.ts";
import type { Row } from "./results.ts";

// The learner's own design call from step 04: what counts as done.
// To change it, add a dated row to the Decisions table first, then change it here.
export const MAX_CORRECTIONS = 2;

export interface Failure {
  // null when the problem is not about one paper.
  invoice: string | null;
  problem: string;
  // Open papers without a decision are pending. A decision that failed the check is completed.
  status: "pending" | "completed";
}

// Is this triage good enough to hand over? The open papers come from the connector, asked by our own
// code, so a paper the model never mentioned can't go unnoticed. `rows` is every saved decision
// before any are merged, so a paper that was listed twice shows up twice.
//
// It checks the triage and not the supplier: a bill that is wrong passes when the triage says so.
// `unreadable` says what was wrong with a decision that did not fit the schema, by its invoice.
export function acceptanceFailures(open: ReadonlyMap<string, Seen>, rows: readonly Row[], unreadable: ReadonlyMap<string, string> = new Map()): Failure[] {
  const failures: Failure[] = [];
  for (const [invoice, { paper, order }] of open) {
    const mine = rows.filter((row) => row.invoice === invoice);
    const fail = (problem: string) => void failures.push({ invoice, problem, status: mine.length ? "completed" : "pending" });
    const row = mine[0];
    if (!row) {
      fail(unreadable.has(invoice) ? `your decision did not fit the form: ${unreadable.get(invoice)}` : "it is open, but it has no decision");
      continue;
    }
    if (mine.length > 1) {
      fail(`it is listed ${mine.length} times`);
      continue;
    }
    if (!row.reason.trim()) fail("it has no reason");
    for (const problem of citationProblems(row, paper, order)) fail(problem);

    const { person, shortage, price, priceNumbers, wrongTotal, verdict } = findingsFor(paper, order);
    const problem = person ?? shortage ?? price ?? wrongTotal;
    if (row.verdict === "match" && problem) fail(`it is called a match, but ${problem}`);
    // Each of these codes names a fact that the numbers show or don't show. In step 08's first full round
    // the model sent a short delivery to a person as a "duplicate", which it was not.
    if (row.verdict === "needs a person" && verdict !== "needs a person") fail(`it is sent to a person as ${row.reason_code}, but the numbers don't show that`);
    if (row.verdict === "mismatch") {
      if (person) fail(`it is called a mismatch, but it should go to a person: ${person}`);
      else if (!shortage && !price) fail("it is called a mismatch, but the numbers show none under the match rule");
      else if (!explains(row.reason, shortage, priceNumbers)) {
        fail(shortage ? 'the reason must start with "missing carton" and give the item, the quantity billed and the quantity received'
          : "the reason must give the billed price and the ordered price, or the total extra in rupees");
      }
    }
    if (wrongTotal && !row.reason.includes(wrongTotal)) fail(`the reason must record that ${wrongTotal}`);
  }
  return failures;
}

// A reason is right when it holds the numbers that prove it. Code can't judge the rest of the wording.
function explains(reason: string, shortage: string | undefined, priceNumbers: number[][]): boolean {
  if (shortage) return reason.includes(shortage);
  const given = new Set((reason.replace(/(\d),(?=\d)/g, "$1").match(/\d+(\.\d+)?/g) ?? []).map(Number));
  return priceNumbers.some((numbers) => numbers.every((n) => given.has(n)));
}

export const SENT_BACK = "Your triage was checked by code and sent back.";
// A few papers in each task, because a long list is where the model's answers went wrong.
// Each task starts clean, so it says how to read those papers again. `start` is where the run's own list
// began: null, or for a run about one invoice the paper before it.
export const correctionTasks = (failures: Failure[], round: number, open: ReadonlyMap<string, Seen>, start: string): string[] => {
  const numbers = [...open.keys()];
  const invoices = [...new Set(failures.map((f) => f.invoice))];
  const tasks: string[] = [];
  for (let i = 0; i < invoices.length; i += PAGE_SIZE) {
    const now = invoices.slice(i, i + PAGE_SIZE);
    tasks.push(`${SENT_BACK} Correction ${round}. Decide these papers again:
${failures.filter((f) => now.includes(f.invoice)).map((f) => `- ${f.invoice}: ${f.problem}`).join("\n")}

Read them again first:
${now.flatMap((invoice) => {
  const at = numbers.indexOf(invoice ?? "");
  return at < 0 ? [] : [`- ${invoice}: list_open_invoices with after ${at === 0 ? start : `"${numbers[at - 1]}"`} and limit 1`];
}).join("\n")}
Trust the numbers above. Follow the match rule. Then propose the matches and call ${SUBMIT}, in the same turn: one decision for each open paper above, and no others.`);
  }
  return tasks;
};
export const roundOf = (text: string): number => (text.startsWith(SENT_BACK) ? Number(/Correction (\d+)\./.exec(text)?.[1] ?? 0) : 0);
