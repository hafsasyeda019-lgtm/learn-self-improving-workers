import type { Order, Paper } from "./evidence.ts";
import type { CitedLine, Row } from "./results.ts";

const FIELDS = ["quantity", "unit_price", "order_price", "received", "billed_before"] as const;

// The lines a true answer cites: what was billed, from the paper, next to what was ordered and received,
// from the order that our own code read through the connector.
export const evidenceFor = (paper: Paper, order: Order | undefined): CitedLine[] =>
  paper.lines.map(({ sku, quantity, unit_price, billed_before }) => {
    const ordered = order?.lines.find((l) => l.sku === sku);
    return { sku, quantity, unit_price, billed_before, order_price: ordered?.unit_price ?? null, received: ordered?.quantity_received ?? null };
  });

// Every order, line and number that the worker cites has to be in the records of this company. A right
// verdict with a false citation is sent back too: nobody could check it later.
export function citationProblems(row: Row, paper: Paper, order: Order | undefined): string[] {
  const problems: string[] = [];
  if (row.purchase_order !== paper.purchase_order) {
    problems.push(`you cite order ${row.purchase_order ?? "null"}, but this paper's order in the records is ${paper.purchase_order ?? "null"}`);
  }
  const left = evidenceFor(paper, order);
  for (const cited of row.lines) {
    // A bill can have the same item twice, so take the line that fits best.
    const same = left.filter((l) => l.sku === cited.sku);
    const wrong = (l: CitedLine) => FIELDS.filter((f) => l[f] !== cited[f]);
    const real = same.sort((a, b) => wrong(a).length - wrong(b).length)[0];
    if (!real) {
      problems.push(`you cite a line for ${cited.sku}, but this paper has no such line`);
      continue;
    }
    left.splice(left.indexOf(real), 1);
    const fields = wrong(real);
    if (fields.length) problems.push(`the line you cite for ${cited.sku} is not what the records say: ${fields.map((f) => `${f} is ${real[f] ?? "null"}, not ${cited[f] ?? "null"}`).join(", ")}`);
  }
  if (left.length) problems.push(`you did not cite the line for ${left.map((l) => l.sku).join(", ")}`);
  return problems;
}
