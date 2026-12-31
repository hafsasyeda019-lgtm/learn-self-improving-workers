import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { findingsFor } from "./check-match.ts";
import type { Seen } from "./facts.ts";
import type { Row } from "./results.ts";

// The learner's own design call, from the Decisions table in NOTES.md: what counts as done.
// To change it, add a dated row there first, then change it here.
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

    const { person, shortage, price, priceNumbers, wrongTotal } = findingsFor(paper, order);
    const problem = person ?? shortage ?? price ?? wrongTotal;
    if (row.verdict === "match" && problem) fail(`it is called a match, but ${problem}`);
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

export const correctionTask = (failures: Failure[]): string =>
  `Your triage was checked by code and sent back. Decide these papers again:
${failures.map((f) => `- ${f.invoice}: ${f.problem}`).join("\n")}

Read each paper again with get_invoice, and its order with get_purchase_order. Follow the match rule.
Answer with one decision for each paper above, and no others.`;

// What a person finds in the morning, whichever way the check ended.
export interface TriageRecord {
  company: string;
  status: "accepted" | "needs_review";
  why: string;
  corrections_tried: number;
  failed_invoices: Failure[];
  completed: number;
  pending: number | undefined;
  labels: Record<string, number>;
  decisions: Row[];
  run_id: string;
  time: string;
}

export const recordsFolder = join(import.meta.dirname, "..", "triages");

export async function saveRecord(record: TriageRecord, folder = recordsFolder): Promise<string> {
  await mkdir(folder, { recursive: true });
  const file = join(folder, `${record.company}-${record.run_id}.json`);
  await writeFile(file, `${JSON.stringify(record, null, 2)}\n`);
  return file;
}
