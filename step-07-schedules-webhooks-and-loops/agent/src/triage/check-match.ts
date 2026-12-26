import type { Order, Paper } from "./evidence.ts";
import { MAX_EXTRA_RUPEES, MAX_PRICE_RISE_PERCENT } from "./match-rule.ts";
import type { Row } from "./results.ts";

// What the numbers say about one paper under the match rule, worked out in code from what the
// connector returned.
export interface Findings {
  // Why it can only go to a person. undefined when the numbers can be compared.
  person: string | undefined;
  shortage: string | undefined;
  price: string | undefined;
  // The numbers that show the price problem. A reason for it has to give one of these sets.
  priceNumbers: number[][];
  // The supplier's own adding up is wrong. That is the supplier's mistake, not the triage's.
  wrongTotal: string | undefined;
}

export function findingsFor(paper: Paper, order: Order | undefined): Findings {
  const found: Findings = { person: undefined, shortage: undefined, price: undefined, priceNumbers: [], wrongTotal: undefined };
  const sum = paper.lines.reduce((total, line) => total + line.quantity * line.unit_price, 0);
  // A credit on a supplier's own form has no lines to add up.
  if (paper.lines.length && sum !== paper.total) {
    found.wrongTotal = `the lines add up to Rs ${sum}, the supplier wrote Rs ${paper.total}, a difference of Rs ${Math.abs(paper.total - sum)}`;
  }
  const person = (why: string): Findings => ({ ...found, person: why });

  if (paper.kind === "credit") return person("this is a credit, not an invoice");
  if (!paper.purchase_order) return person("no purchase order");
  if (!order) return person("the worker never looked at the purchase order");
  if (!order.receipt_recorded) return person("no goods receipt");
  // The database lets a copy in when it has a new number (the learner's choice), so the worker must catch it.
  const first = paper.same_order.find((o) => o.total === paper.total && (o.date < paper.date || (o.date === paper.date && o.number < paper.number)));
  if (first) return person(`looks like a second copy of ${first.number}`);

  let extra = 0;
  for (const line of paper.lines) {
    const ordered = order.lines.find((l) => l.sku === line.sku);
    if (!ordered) return person(`${line.sku} is not on the purchase order`);
    const received = ordered.quantity_received ?? 0;
    if (line.quantity > received) found.shortage ??= `missing carton: ${line.sku} billed ${line.quantity}, received ${received}`;
    const rise = line.unit_price - ordered.unit_price;
    extra += rise * line.quantity;
    if (rise * 100 > ordered.unit_price * MAX_PRICE_RISE_PERCENT) {
      found.price ??= `${line.sku} price ${line.unit_price} is more than ${MAX_PRICE_RISE_PERCENT}% above ${ordered.unit_price}`;
      found.priceNumbers.push([line.unit_price, ordered.unit_price]);
    }
  }
  if (extra > MAX_EXTRA_RUPEES) {
    found.price ??= `total extra Rs ${extra} is over the Rs ${MAX_EXTRA_RUPEES} limit`;
    found.priceNumbers.push([extra]);
  }
  return found;
}

// The prompt asks the model to follow the match rule, but a prompt can be ignored. In step 01's
// first real run the model called a bill that was Rs 20,000 too high a match. So the limits are
// checked again here, on what the connector returned. This check can only turn a match down.
// It never creates one.
export function checkMatch(row: Row, paper: Paper, order: Order | undefined): Row {
  const { person, shortage, price, wrongTotal } = findingsFor(paper, order);
  const checked = ((): Row => {
    if (row.verdict === "match") {
      if (person) return { ...row, verdict: "needs a person", reason: `code check: ${person}` };
      const problem = shortage ?? price;
      if (problem) return { ...row, verdict: "mismatch", reason: `code check: ${problem}` };
      // Rule 6: anything else is for a person.
      if (wrongTotal) return { ...row, verdict: "needs a person", reason: "code check: the total is wrong" };
    }
    if (row.verdict === "mismatch" && !person) {
      // The rule says a short delivery is always reported in these words.
      if (shortage) return { ...row, reason: shortage };
      // And only a short delivery is. In the first real Lahore run the model wrote them about a price.
      if (price && /missing carton/i.test(row.reason)) return { ...row, reason: price };
    }
    return row;
  })();
  // The difference is always on record, whatever the label is.
  return wrongTotal && !checked.reason.includes(wrongTotal) ? { ...checked, reason: `${checked.reason}. Code check: ${wrongTotal}` } : checked;
}
