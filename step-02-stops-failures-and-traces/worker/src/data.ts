import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import type { Company } from "./config.ts";

const Line = z.object({ sku: z.string(), qty: z.number(), unit_price: z.number() });

const Supplier = z.object({ id: z.string(), name: z.string() });
const PurchaseOrder = z.object({ po: z.string(), supplier_id: z.string(), lines: z.array(Line) });
const GoodsReceipt = z.object({
  po: z.string(),
  received_on: z.string(),
  lines: z.array(z.object({ sku: z.string(), qty_received: z.number() })),
});
const Invoice = z.object({
  invoice: z.string(),
  supplier_id: z.string(),
  date: z.string(),
  status: z.enum(["open", "paid"]),
  po: z.string().nullable(),
  lines: z.array(Line),
  total: z.number(),
  // Set when the supplier used its own form, so the fields above could not be filled in.
  form_text: z.string().optional(),
});

export interface CompanyData {
  suppliers: z.infer<typeof Supplier>[];
  purchaseOrders: z.infer<typeof PurchaseOrder>[];
  goodsReceipts: z.infer<typeof GoodsReceipt>[];
  invoices: z.infer<typeof Invoice>[];
}

export type ReadText = (path: string) => Promise<string>;
const dataFolder = join(import.meta.dirname, "..", "data");

// Reads one company's folder and nothing else. Company is a fixed list, not free text.
export async function loadCompany(
  company: Company,
  readText: ReadText = (path) => readFile(path, "utf8"),
): Promise<CompanyData> {
  const read = async <T>(file: string, schema: z.ZodType<T>): Promise<T[]> =>
    z.array(schema).parse(JSON.parse(await readText(join(dataFolder, company, file))));
  return {
    suppliers: await read("suppliers.json", Supplier),
    purchaseOrders: await read("purchase-orders.json", PurchaseOrder),
    goodsReceipts: await read("goods-receipts.json", GoodsReceipt),
    invoices: await read("invoices.json", Invoice),
  };
}
