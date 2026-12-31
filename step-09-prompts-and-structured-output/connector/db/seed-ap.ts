// Loads step 01's made-up AP papers into one company. The caller has already
// set the company on the transaction (scripts/pg-tx.ts, or the tests).
import type { Tx } from "../src/db.ts";

export const AP_COMPANIES = { "karachi-foods": "Karachi Foods", "lahore-traders": "Lahore Traders" } as const;
export type ApCompany = keyof typeof AP_COMPANIES;

interface Line { sku: string; qty: number; unit_price: number }
export interface ApData {
  suppliers: { id: string; name: string }[];
  orders: { po: string; supplier_id: string; lines: Line[] }[];
  receipts: { po: string; received_on: string; lines: { sku: string; qty_received: number }[] }[];
  invoices: { invoice: string; supplier_id: string; date: string; status: "open" | "paid"; po: string | null; lines: Line[]; total: number; form_text?: string; credit_amount?: number }[];
}

// The supplier's own form is free text. A person reads the amount from it when
// the paper arrives; these are the two in the seed data.
const CREDIT_AMOUNTS: Record<string, number> = { "INV-KF-1015": 6000, "INV-LT-1015": 8750 };

export async function seedAp(tx: Tx, orgId: string, data: ApData) {
  const [{ n }] = await tx.query<{ n: number }>("SELECT count(*)::int AS n FROM supplier_invoices WHERE org_id = $1", [orgId]);
  if (n > 0) throw new Error(`This company already has ${n} supplier invoices. Nothing was changed.`);

  const suppliers = new Map<string, number>();
  for (const s of data.suppliers) {
    const [row] = await tx.query<{ supplier_id: number }>("INSERT INTO suppliers (org_id, name) VALUES ($1, $2) RETURNING supplier_id", [orgId, s.name]);
    suppliers.set(s.id, row.supplier_id);
  }
  const products = new Map<string, number>();
  for (const { sku, unit_price } of data.orders.flatMap((o) => o.lines)) {
    if (products.has(sku)) continue;
    const [row] = await tx.query<{ product_id: number }>("INSERT INTO products (org_id, sku, name, unit_cost) VALUES ($1, $2, $2, $3) RETURNING product_id", [orgId, sku, unit_price]);
    products.set(sku, row.product_id);
  }
  const orders = new Map<string, string>();
  for (const [i, o] of data.orders.entries()) {
    const receipt = data.receipts.find((r) => r.po === o.po);
    const poId = crypto.randomUUID();
    orders.set(o.po, poId);
    await tx.query(
      `INSERT INTO purchase_orders (org_id, po_id, po_number, order_ref, supplier_id, status, created_by) VALUES ($1, $2, $3, $4, $5, $6, 'seed')`,
      [orgId, poId, i + 1, o.po, suppliers.get(o.supplier_id), receipt ? "received" : "sent"],
    );
    for (const [j, l] of o.lines.entries()) {
      // No receipt means we don't know what came, which is not a shortage.
      const received = receipt ? (receipt.lines.find((r) => r.sku === l.sku)?.qty_received ?? 0) : l.qty;
      await tx.query(
        "INSERT INTO purchase_order_lines (org_id, po_id, line_no, product_id, quantity, unit_cost, qty_short) VALUES ($1, $2, $3, $4, $5, $6, $7)",
        [orgId, poId, j + 1, products.get(l.sku), l.qty, l.unit_price, l.qty - received],
      );
    }
    if (receipt) await tx.query("INSERT INTO goods_receipts (org_id, po_id, received_on) VALUES ($1, $2, $3)", [orgId, poId, receipt.received_on]);
  }
  let credits = 0;
  for (const inv of data.invoices) {
    const supplier = suppliers.get(inv.supplier_id);
    if (inv.form_text) {
      const amount = inv.credit_amount ?? CREDIT_AMOUNTS[inv.invoice];
      if (!amount) throw new Error(`No amount is set for the credit ${inv.invoice}.`);
      await tx.query("INSERT INTO supplier_credits (org_id, supplier_id, credit_number, credit_date, amount, supplier_text) VALUES ($1, $2, $3, $4, $5, $6)", [orgId, supplier, inv.invoice, inv.date, amount, inv.form_text]);
      credits++;
      continue;
    }
    const [row] = await tx.query<{ invoice_id: number }>(
      "INSERT INTO supplier_invoices (org_id, supplier_id, invoice_number, invoice_date, status, po_id, total) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING invoice_id",
      [orgId, supplier, inv.invoice, inv.date, inv.status, inv.po ? orders.get(inv.po) : null, inv.total],
    );
    for (const [j, l] of inv.lines.entries()) {
      await tx.query("INSERT INTO supplier_invoice_lines (org_id, invoice_id, line_no, sku, quantity, unit_price) VALUES ($1, $2, $3, $4, $5, $6)", [orgId, row.invoice_id, j + 1, l.sku, l.qty, l.unit_price]);
    }
  }
  return { suppliers: suppliers.size, orders: orders.size, receipts: data.receipts.length, invoices: data.invoices.length - credits, credits };
}
