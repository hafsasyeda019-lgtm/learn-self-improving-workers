import { PAGE_SIZE } from "./names.ts";
import { findingsFor } from "./check-match.ts";
import type { Seen } from "./evidence.ts";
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
export function acceptanceFailures(open: ReadonlyMap<string, Seen>, rows: readonly Row[]): Failure[] {
  const failures: Failure[] = [];
  for (const [invoice, { paper, order }] of open) {
    const mine = rows.filter((row) => row.invoice === invoice);
    const fail = (problem: string) => void failures.push({ invoice, problem, status: mine.length ? "completed" : "pending" });
    const row = mine[0];
    if (!row) {
      fail("it is open, but it has no decision");
      continue;
    }
    if (mine.length > 1) {
      fail(`it is listed ${mine.length} times`);
      continue;
    }
    if (!row.reason.trim()) fail("it has no reason");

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
export const correctionTasks = (failures: Failure[], round: number): string[] => {
  const invoices = [...new Set(failures.map((f) => f.invoice))];
  const tasks: string[] = [];
  for (let i = 0; i < invoices.length; i += PAGE_SIZE) {
    const now = invoices.slice(i, i + PAGE_SIZE);
    tasks.push(`${SENT_BACK} Correction ${round}. Decide these papers again:
${failures.filter((f) => now.includes(f.invoice)).map((f) => `- ${f.invoice}: ${f.problem}`).join("\n")}

Read each paper again with get_invoice, and its order with get_purchase_order. Trust the numbers above. Follow the match rule.
Then propose the matches, and reply with only the JSON array: one decision for each paper above, and no others.`);
  }
  return tasks;
};
export const roundOf = (text: string): number => (text.startsWith(SENT_BACK) ? Number(/Correction (\d+)\./.exec(text)?.[1] ?? 0) : 0);
