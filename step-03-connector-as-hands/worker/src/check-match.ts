import type { Order, Paper } from "./evidence.ts";
import { MAX_EXTRA_RUPEES, MAX_PRICE_RISE_PERCENT } from "./match-rule.ts";
import type { Row } from "./results.ts";

// The prompt asks the model to follow the match rule, but a prompt can be ignored. In step 01's
// first real run the model called a bill that was Rs 20,000 too high a match. So the limits are
// checked again here, on what the connector returned. This check can only turn a match down.
// It never creates one.
export function checkMatch(row: Row, paper: Paper, order: Order | undefined): Row {
  const turnDown = (reason: string): Row => (row.verdict === "match" ? { ...row, verdict: "needs a person", reason: `code check: ${reason}` } : row);

  if (paper.kind === "credit") return turnDown("this is a credit, not an invoice");
  if (!paper.purchase_order) return turnDown("no purchase order");
  if (!order) return turnDown("the worker never looked at the purchase order");
  if (!order.receipt_recorded) return turnDown("no goods receipt");
  // The database lets a copy in when it has a new number (the learner's choice), so the worker must catch it.
  const first = paper.same_order.find((o) => o.total === paper.total && (o.date < paper.date || (o.date === paper.date && o.number < paper.number)));
  if (first) return turnDown(`looks like a second copy of ${first.number}`);

  let extra = 0;
  let shortage = "";
  let price = "";
  for (const line of paper.lines) {
    const ordered = order.lines.find((l) => l.sku === line.sku);
    if (!ordered) return turnDown(`${line.sku} is not on the purchase order`);
    const received = ordered.quantity_received ?? 0;
    if (line.quantity > received) shortage ||= `missing carton: ${line.sku} billed ${line.quantity}, received ${received}`;
    const rise = line.unit_price - ordered.unit_price;
    extra += rise * line.quantity;
    if (rise * 100 > ordered.unit_price * MAX_PRICE_RISE_PERCENT) {
      price ||= `${line.sku} price ${line.unit_price} is more than ${MAX_PRICE_RISE_PERCENT}% above ${ordered.unit_price}`;
    }
  }
  if (extra > MAX_EXTRA_RUPEES) price ||= `total extra Rs ${extra} is over the Rs ${MAX_EXTRA_RUPEES} limit`;

  const problem = shortage || price;
  if (problem && row.verdict === "match") return { ...row, verdict: "mismatch", reason: `code check: ${problem}` };
  // The rule says a short delivery is always reported in these words.
  if (shortage && row.verdict === "mismatch") return { ...row, reason: shortage };
  // And only a short delivery is. In the first real Lahore run the model wrote them about a price.
  if (price && row.verdict === "mismatch" && /missing carton/i.test(row.reason)) return { ...row, reason: price };
  return row;
}
