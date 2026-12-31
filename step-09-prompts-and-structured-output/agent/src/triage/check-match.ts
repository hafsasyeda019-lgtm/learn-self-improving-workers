import type { Order, Paper } from "./evidence.ts";
import { MAX_EXTRA_RUPEES, MAX_PRICE_RISE_PERCENT } from "./match-rule.ts";
import type { ReasonCode, Row, Verdict } from "./results.ts";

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
  // The answer these numbers lead to.
  verdict: Verdict;
  code: ReasonCode;
  amount: number | null;
}

export function findingsFor(paper: Paper, order: Order | undefined): Findings {
  const found: Findings = { person: undefined, shortage: undefined, price: undefined, priceNumbers: [], wrongTotal: undefined, verdict: "match", code: "agrees", amount: paper.total };
  const sum = paper.lines.reduce((total, line) => total + line.quantity * line.unit_price, 0);
  // A credit on a supplier's own form has no lines to add up.
  if (paper.lines.length && sum !== paper.total) {
    found.wrongTotal = `the lines add up to Rs ${sum}, the supplier wrote Rs ${paper.total}, a difference of Rs ${Math.abs(paper.total - sum)}`;
  }
  const person = (why: string, code: ReasonCode): Findings => ({ ...found, person: why, verdict: "needs a person", code, amount: null });

  if (paper.kind === "credit") return person("this is a credit, not an invoice", "supplier_form");
  if (!paper.purchase_order) return person("no purchase order", "no_order");
  if (!order) return person("the worker never looked at the purchase order", "no_order");
  if (!order.receipt_recorded) return person("no goods receipt", "no_receipt");
  // The database lets a copy in when it has a new number (the learner's choice), so the worker must catch it.
  const first = paper.same_order.find((o) => o.total === paper.total && (o.date < paper.date || (o.date === paper.date && o.number < paper.number)));
  if (first) return person(`looks like a second copy of ${first.number}`, "duplicate");

  let extra = 0;
  let fair = 0;
  let dearer = false;
  let priceCode: ReasonCode | undefined;
  for (const line of paper.lines) {
    const ordered = order.lines.find((l) => l.sku === line.sku);
    if (!ordered) return line.name_incomplete ? person(`"${line.sku}" is only a part of an item's name`, "unclear_item") : person(`${line.sku} is not on the purchase order`, "not_on_order");
    const received = ordered.quantity_received ?? 0;
    // Only what the earlier bills on this order have not used up yet can still be billed.
    const left = Math.max(received - line.billed_before, 0);
    if (line.quantity > left) found.shortage ??= `missing carton: ${line.sku} billed ${line.quantity}${line.billed_before ? ` and ${line.billed_before} before on the same order` : ""}, received ${received}`;
    const rise = line.unit_price - ordered.unit_price;
    extra += rise * line.quantity;
    fair += Math.min(line.quantity, left) * ordered.unit_price;
    dearer ||= rise > 0;
    if (rise * 100 > ordered.unit_price * MAX_PRICE_RISE_PERCENT) {
      found.price ??= `${line.sku} price ${line.unit_price} is more than ${MAX_PRICE_RISE_PERCENT}% above ${ordered.unit_price}`;
      found.priceNumbers.push([line.unit_price, ordered.unit_price]);
      priceCode = "price_over_limit";
    }
  }
  if (extra > MAX_EXTRA_RUPEES) {
    found.price ??= `total extra Rs ${extra} is over the Rs ${MAX_EXTRA_RUPEES} limit`;
    found.priceNumbers.push([extra]);
    priceCode ??= "extra_over_limit";
  }
  if (found.shortage || priceCode) return { ...found, verdict: "mismatch", code: found.shortage ? "short_delivery" : priceCode!, amount: Math.round((paper.total - fair) * 100) / 100 };
  if (found.wrongTotal) return { ...found, verdict: "needs a person", code: "wrong_total", amount: null };
  return dearer ? { ...found, code: "within_limits" } : found;
}

// The prompt asks the model to follow the match rule, but a prompt can be ignored. In step 01's
// first real run the model called a bill that was Rs 20,000 too high a match. So the limits are
// checked again here, on what the connector returned. This check can only turn a match down.
// It never creates one.
export function checkMatch(row: Row, paper: Paper, order: Order | undefined): Row {
  const { person, shortage, price, wrongTotal, verdict, code, amount } = findingsFor(paper, order);
  const forPerson = (why: string): Row => ({ ...row, verdict: "needs a person", reason: `code check: ${why}`, question: `Please check this paper: ${why}. What should we do with it?` });
  const labelled = ((): Row => {
    if (row.verdict === "match") {
      if (person) return forPerson(person);
      const problem = shortage ?? price;
      if (problem) return { ...row, verdict: "mismatch", reason: `code check: ${problem}` };
      // Rule 6: anything else is for a person.
      if (wrongTotal) return forPerson("the total is wrong");
    }
    // The right label with the wrong code: a message about another problem would send the clerk the wrong way.
    // In step 09's first real run the model asked for a missing order line, and the item's name was the problem.
    if (row.verdict === "needs a person" && verdict === "needs a person" && row.reason_code !== code) return forPerson(person ?? "the total is wrong");
    if (row.verdict === "mismatch" && !person) {
      // The rule says a short delivery is always reported in these words.
      if (shortage) return { ...row, reason: shortage };
      // And only a short delivery is. In the first real Lahore run the model wrote them about a price.
      if (price && /missing carton/i.test(row.reason)) return { ...row, reason: price };
    }
    return row;
  })();
  // The label and the numbers behind it never disagree. When the worker sends a good bill to a person,
  // its own code stays, so we can see why.
  const checked: Row = labelled.verdict === verdict ? { ...labelled, reason_code: code, amount } : labelled.verdict === "needs a person" ? { ...labelled, amount: null } : labelled;
  // The difference is always on record, whatever the label is.
  return wrongTotal && !checked.reason.includes(wrongTotal) ? { ...checked, reason: `${checked.reason}. Code check: ${wrongTotal}` } : checked;
}
