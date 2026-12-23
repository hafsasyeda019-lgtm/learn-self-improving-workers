import type { LoopResult } from "./loop.ts";

export type Verdict = "match" | "mismatch" | "needs a person";
export interface Row {
  invoice: string;
  verdict: Verdict;
  reason: string;
}

const LINE = /^\W*(INV-[A-Z]{2}-\d+)\W*\|\W*(match|mismatch|needs a person)\W*\|\s*(.*?)\s*\|?\s*$/i;

// The model's answer is only text, so check it. An invoice with no clear answer,
// or with two different ones, goes to a person. The worker never guesses.
export function readReport(result: LoopResult, openInvoices: string[]): Row[] {
  const rows = new Map<string, Row[]>();
  if (result.outcome === "finished") {
    for (const line of result.text.split("\n")) {
      const found = LINE.exec(line);
      if (!found) continue;
      const invoice = found[1]!.toUpperCase();
      const row: Row = { invoice, verdict: found[2]!.toLowerCase() as Verdict, reason: found[3]! };
      rows.set(invoice, [...(rows.get(invoice) ?? []), row]);
    }
  }
  return openInvoices.map((invoice) => {
    const found = rows.get(invoice) ?? [];
    const first = found[0];
    if (first && found.every((row) => row.verdict === first.verdict)) return first;
    const reason =
      result.outcome !== "finished"
        ? `The run ended early (${result.outcome}).`
        : first
          ? "The worker gave two different answers."
          : "The worker gave no clear answer.";
    return { invoice, verdict: "needs a person", reason };
  });
}
