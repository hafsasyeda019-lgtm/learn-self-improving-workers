import { type Order, Order as OrderShape, Paper, type Seen } from "../../agent/src/triage/evidence.ts";
import type { ApData } from "./cases.ts";

// What the connector would say about these papers, worked out without a database. The tests use it.
export function factsOf(data: ApData): Map<string, Seen> {
  const open = data.invoices.filter((i) => i.status === "open").sort((a, b) => (a.invoice < b.invoice ? -1 : 1));
  const lines = (list: { sku: string; qty: number; unit_price: number }[]) => list.map((l) => ({ sku: l.sku, quantity: l.qty, unit_price: l.unit_price }));
  // What the seed program puts in the company's list of items: everything it ever ordered.
  const items = new Set(data.orders.flatMap((o) => o.lines.map((l) => l.sku)));
  const besideOrder = (i: ApData["invoices"][number], sku: string) => {
    const receipt = data.receipts.find((r) => r.po === i.po);
    const earlier = data.invoices.filter((o) => i.po && o.po === i.po && `${o.date} ${o.invoice}` < `${i.date} ${i.invoice}`).flatMap((o) => o.lines);
    return {
      order_price: data.orders.find((o) => o.po === i.po)?.lines.find((l) => l.sku === sku)?.unit_price ?? null,
      received: receipt ? (receipt.lines.find((r) => r.sku === sku)?.qty_received ?? 0) : null,
      billed_before: earlier.filter((l) => l.sku === sku).reduce((sum, l) => sum + l.qty, 0),
      name_incomplete: !items.has(sku) && [...items].some((name) => name.startsWith(sku)),
    };
  };
  return new Map(open.map((i) => {
    const paper = Paper.parse({
      number: i.invoice, kind: i.form_text ? "credit" : "invoice", supplier: i.supplier_id, date: i.date, purchase_order: i.po, total: i.form_text ? (i.credit_amount ?? 0) : i.total, receipt_recorded: i.po ? Boolean(data.receipts.find((r) => r.po === i.po)) : null, lines: lines(i.lines).map((l) => ({ ...l, ...besideOrder(i, l.sku) })),
      same_order: open.filter((o) => i.po && o.po === i.po && o !== i).map((o) => ({ number: o.invoice, date: o.date, total: o.total })),
    });
    const o = data.orders.find((x) => x.po === i.po);
    const receipt = data.receipts.find((r) => r.po === i.po);
    const order: Order | undefined = o && OrderShape.parse({ purchase_order: o.po, receipt_recorded: Boolean(receipt), lines: lines(o.lines).map((l) => ({ ...l, quantity_received: receipt ? (receipt.lines.find((r) => r.sku === l.sku)?.qty_received ?? 0) : null })) });
    return [i.invoice, { paper, order }];
  }));
}
