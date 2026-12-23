import type { CompanyData } from "./data.ts";
import { MAX_EXTRA_RUPEES, MAX_PRICE_RISE_PERCENT } from "./match-rule.ts";
import type { Row } from "./results.ts";

// The prompt asks the model to follow the match rule, but a prompt can be ignored. In the
// first real run the model called a bill that was Rs 20,000 too high a match. So the limits
// are checked again here. This check can only turn a match down. It never creates one.
export function checkMatch(row: Row, data: CompanyData): Row {
  const invoice = data.invoices.find((i) => i.invoice === row.invoice);
  const order = data.purchaseOrders.find((p) => p.po === invoice?.po);
  const receipt = data.goodsReceipts.find((r) => r.po === invoice?.po);
  if (!invoice || !order || !receipt) {
    return row.verdict === "match"
      ? { ...row, verdict: "needs a person", reason: "code check: no purchase order or goods receipt" }
      : row;
  }

  let extra = 0;
  let shortage = "";
  let price = "";
  for (const line of invoice.lines) {
    const ordered = order.lines.find((l) => l.sku === line.sku);
    if (!ordered) {
      return row.verdict === "match"
        ? { ...row, verdict: "needs a person", reason: `code check: ${line.sku} is not on the purchase order` }
        : row;
    }
    const received = receipt.lines.find((l) => l.sku === line.sku)?.qty_received ?? 0;
    if (line.qty > received) shortage ||= `missing carton: ${line.sku} billed ${line.qty}, received ${received}`;
    const rise = line.unit_price - ordered.unit_price;
    extra += rise * line.qty;
    if (rise * 100 > ordered.unit_price * MAX_PRICE_RISE_PERCENT) {
      price ||= `${line.sku} price ${line.unit_price} is more than ${MAX_PRICE_RISE_PERCENT}% above ${ordered.unit_price}`;
    }
  }
  if (extra > MAX_EXTRA_RUPEES) price ||= `total extra Rs ${extra} is over the Rs ${MAX_EXTRA_RUPEES} limit`;

  const problem = shortage || price;
  if (problem && row.verdict === "match") return { ...row, verdict: "mismatch", reason: `code check: ${problem}` };
  // The rule says a short delivery is always reported in these words.
  if (shortage && row.verdict === "mismatch") return { ...row, reason: shortage };
  return row;
}
