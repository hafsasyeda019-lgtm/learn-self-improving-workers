import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { PAGE_SIZE } from "../../agent/src/triage/names.ts";
import { ReasonCode, Verdict } from "../../agent/src/triage/results.ts";

export const evalsFolder = join(import.meta.dirname, "..");
// A trial with a pretend model keeps its answers somewhere else, so they are never taken for real ones.
export const answersFolder = process.env.LSIW_ANSWERS ?? join(evalsFolder, "answers");
export const COMPANIES = ["karachi-foods", "lahore-traders"] as const;
export type Company = (typeof COMPANIES)[number];

interface Line { sku: string; qty: number; unit_price: number }
// The papers in the shape that the connector's seed program takes.
export interface ApData {
  suppliers: { id: string; name: string }[];
  orders: { po: string; supplier_id: string; lines: Line[] }[];
  receipts: { po: string; received_on: string; lines: { sku: string; qty_received: number }[] }[];
  invoices: { invoice: string; supplier_id: string; date: string; status: "open" | "paid"; po: string | null; lines: Line[]; total: number; form_text?: string; credit_amount?: number }[];
}

// The answer a person checked.
export const Expected = z.strictObject({ decision: Verdict, reason_code: ReasonCode, amount: z.number().nullable() });
export type Expected = z.infer<typeof Expected>;
const Case = z.object({ id: z.string(), paper: z.string(), high_risk: z.boolean(), expected: Expected, note: z.string() });
export type Case = z.infer<typeof Case>;

// One page of papers is one task for the worker, just as in a real run of the portal.
export interface CaseSet {
  company: Company;
  data: ApData;
  cases: Case[];
}
const json = (path: string): any => JSON.parse(readFileSync(path, "utf8"));

export function goldenSet(company: Company): CaseSet {
  const folder = join(evalsFolder, "golden", company);
  const read = (file: string) => json(join(folder, `${file}.json`));
  const listed = read("cases");
  return {
    company,
    data: { suppliers: read("suppliers"), orders: read("purchase-orders"), receipts: read("goods-receipts"), invoices: read("invoices") },
    cases: z.array(Case).parse(listed.cases ?? listed),
  };
}

// The connector lists open papers in this order, so this is also how they fall into pages.
export function pagesOf(set: CaseSet): Case[][] {
  const sorted = [...set.cases].sort((a, b) => (a.paper < b.paper ? -1 : 1));
  const pages: Case[][] = [];
  for (let i = 0; i < sorted.length; i += PAGE_SIZE) pages.push(sorted.slice(i, i + PAGE_SIZE));
  return pages;
}
