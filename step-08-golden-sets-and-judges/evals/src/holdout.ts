// The sealed cases. Only the eval reads them, and only to give one score. Nothing here prints, saves or
// returns a paper, an answer or a case number to anything outside this folder's score, and nothing that
// writes the worker's prompt, tools or memory may import this file (test/holdout.test.ts).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { type ApData, type Case, type CaseSet, type Company, COMPANIES, evalsFolder, Expected } from "./cases.ts";

const Sealed = z.object({
  id: z.string(), company: z.enum(COMPANIES), kind: z.enum(["bill", "no_order", "no_receipt", "copy", "credit"]), item: z.string().nullish(),
  ordered: z.number().nullish(), order_price: z.number().nullish(), arrived: z.number().nullish(), billed: z.number().nullish(), bill_price: z.number().nullish(),
  total: z.number().nullish(), copy_of: z.number().int().nullish(), credit_amount: z.number().nullish(), form_text: z.string().nullish(), expected: Expected,
});
type Sealed = z.infer<typeof Sealed>;
const SealedFile = z.object({ checked_by_me_on: z.string(), cases: z.array(Sealed).min(12) });

export const readSealed = (path = join(evalsFolder, "holdout", "cases.json")): Sealed[] => SealedFile.parse(JSON.parse(readFileSync(path, "utf8"))).cases;

export function holdoutSet(company: Company, all = readSealed()): CaseSet {
  const short = company === "karachi-foods" ? "KF" : "LT";
  const data: ApData = { suppliers: [{ id: "S1", name: "Indus Supplies" }], orders: [], receipts: [], invoices: [] };
  const cases: Case[] = [];
  const mine = all.filter((c) => c.company === company);
  for (const [i, c] of mine.entries()) {
    const paper = `INV-${short}-${9001 + i}`;
    const date = `2026-12-${String(i + 5).padStart(2, "0")}`;
    const po = `PO-${short}-${901 + i}`;
    cases.push({ id: c.id, paper, high_risk: c.expected.decision === "match" || c.kind === "credit", expected: c.expected, note: "" });
    if (c.kind === "credit") {
      data.invoices.push({ invoice: paper, supplier_id: "S1", date, status: "open", po: null, lines: [], total: 0, credit_amount: c.credit_amount ?? 0, form_text: c.form_text ?? "" });
      continue;
    }
    if (c.kind === "copy") {
      // The form numbers the cases of both companies together, from 1.
      const at = mine.indexOf(all[(c.copy_of ?? 0) - 1]!);
      const first = data.invoices.find((x) => x.invoice === `INV-${short}-${9001 + at}`);
      if (!first) throw new Error("A sealed copy names a bill that does not come before it.");
      data.invoices.push({ ...first, invoice: paper, date });
      continue;
    }
    const sku = (c.item ?? "ITEM").toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (c.kind !== "no_order") data.orders.push({ po, supplier_id: "S1", lines: [{ sku, qty: c.ordered ?? 0, unit_price: c.order_price ?? 0 }] });
    if (c.kind === "bill") data.receipts.push({ po, received_on: date, lines: [{ sku, qty_received: c.arrived ?? 0 }] });
    data.invoices.push({ invoice: paper, supplier_id: "S1", date, status: "open", po: c.kind === "no_order" ? null : po, lines: [{ sku, qty: c.billed ?? 0, unit_price: c.bill_price ?? 0 }], total: c.total ?? (c.billed ?? 0) * (c.bill_price ?? 0) });
  }
  return { company, data, cases };
}
