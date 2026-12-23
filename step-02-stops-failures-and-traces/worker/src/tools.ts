import { z } from "zod";
import { checkMatch } from "./check-match.ts";
import { PAGE_SIZE } from "./config.ts";
import type { CompanyData } from "./data.ts";
import type { RunTool } from "./loop.ts";
import type { Tool } from "./model.ts";
import { type ResultStore, type Row, Verdict } from "./results.ts";

// strictObject refuses extra fields. No tool takes a company: the program chose it already.
const NoInput = z.strictObject({});
const PoInput = z.strictObject({
  po_number: z.string().regex(/^PO-[A-Z]{2}-\d{3}$/).describe("The purchase order number, exactly as the invoice shows it"),
});
const DecisionInput = z.strictObject({
  invoice: z.string().regex(/^INV-[A-Z]{2}-\d+$/).describe("The invoice number, exactly as listed"),
  verdict: Verdict.describe("The label from the match rule"),
  reason: z.string().min(1).max(300).describe("A short reason with the numbers you compared"),
});

function define(name: string, description: string, input: z.ZodType): Tool {
  const { $schema: _ignored, ...schema } = z.toJSONSchema(input);
  return { name, description, strict: true, input_schema: schema as Tool["input_schema"] };
}

export const tools: Tool[] = [
  define(
    "list_open_invoices",
    `Lists up to ${PAGE_SIZE} open supplier invoices that have no decision yet, with supplier, purchase order number, lines and total. ` +
      "still_waiting says how many more there are after these. same_purchase_order shows other open invoices on the same " +
      "purchase orders, only so you can spot a second copy: don't decide those now. " +
      "Call it first, and again after you have recorded a decision for every invoice it gave you.",
    NoInput,
  ),
  define(
    "get_order_and_receipt",
    "Gets one purchase order (the quantities and unit prices the company agreed to) together with its goods receipt " +
      "(the quantities that actually arrived). A receipt of null means nothing is recorded as received.",
    PoInput,
  ),
  define(
    "record_decision",
    "Saves your decision for one invoice. Call it once per invoice, as soon as you have decided. " +
      "The program checks the decision against the limits and returns the label it saved, which can differ from yours.",
    DecisionInput,
  ),
];

export interface Desk {
  runTool: RunTool;
  completed: () => Row[];
  pending: () => string[];
}

// The tools only see the data they are given here, which is one company's.
export async function openDesk(data: CompanyData, store: ResultStore): Promise<Desk> {
  const open = data.invoices.filter((i) => i.status === "open");
  const isOpen = new Set(open.map((i) => i.invoice));
  const decided = new Map((await store.load()).filter((row) => isOpen.has(row.invoice)).map((row) => [row.invoice, row]));
  const waiting = () => open.filter((i) => !decided.has(i.invoice));
  const supplierName = (id: string) => data.suppliers.find((s) => s.id === id)?.name ?? `unknown supplier ${id}`;
  // The field is called po_number, exactly like the tool's input. When it was called po, the model once
  // sent "po" to the tool, and the whole run failed.
  const show = ({ supplier_id, status: _status, po, ...rest }: (typeof open)[number]) => ({
    ...rest, po_number: po, supplier: supplierName(supplier_id),
  });

  const runTool: RunTool = async (name, input) => {
    switch (name) {
      case "list_open_invoices": {
        NoInput.parse(input);
        const page = waiting().slice(0, PAGE_SIZE);
        const orders = new Set(page.flatMap((i) => (i.po ? [i.po] : [])));
        return JSON.stringify({
          invoices: page.map(show),
          still_waiting: waiting().length - page.length,
          same_purchase_order: open.filter((i) => i.po && orders.has(i.po) && !page.includes(i)).map(show),
        });
      }
      case "get_order_and_receipt": {
        const { po_number } = PoInput.parse(input);
        const order = data.purchaseOrders.find((p) => p.po === po_number);
        if (!order) throw new Error(`No purchase order ${po_number}. Check the number on the invoice.`);
        const receipt = data.goodsReceipts.find((r) => r.po === po_number) ?? null;
        return JSON.stringify({ po_number: order.po, supplier: supplierName(order.supplier_id), lines: order.lines, receipt: receipt && { received_on: receipt.received_on, lines: receipt.lines } });
      }
      case "record_decision": {
        const row = DecisionInput.parse(input);
        if (!isOpen.has(row.invoice)) throw new Error(`${row.invoice} is not an open invoice of this company.`);
        if (decided.has(row.invoice)) throw new Error(`${row.invoice} already has a decision. Go on to the next invoice.`);
        const checked = checkMatch(row, data);
        // Save first. If the program stops right after this line, the decision is still there.
        await store.save(checked);
        decided.set(row.invoice, checked);
        return JSON.stringify({ saved: checked.invoice, verdict: checked.verdict, left_to_decide: waiting().length });
      }
      default:
        throw new Error(`There is no tool called ${name}.`);
    }
  };
  return {
    runTool,
    completed: () => open.flatMap((i) => decided.get(i.invoice) ?? []),
    pending: () => waiting().map((i) => i.invoice),
  };
}
