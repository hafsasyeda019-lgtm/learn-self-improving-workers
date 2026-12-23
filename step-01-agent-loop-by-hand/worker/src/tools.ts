import { z } from "zod";
import type { CompanyData } from "./data.ts";
import type { RunTool } from "./loop.ts";
import type { Tool } from "./model.ts";

// strictObject refuses extra fields. No tool takes a company: the program chose it already.
const NoInput = z.strictObject({});
const PoInput = z.strictObject({
  po_number: z.string().regex(/^PO-[A-Z]{2}-\d{3}$/).describe("The purchase order number, exactly as the invoice shows it"),
});

function define(name: string, description: string, input: z.ZodType): Tool {
  const { $schema: _ignored, ...schema } = z.toJSONSchema(input);
  return { name, description, strict: true, input_schema: schema as Tool["input_schema"] };
}

export const tools: Tool[] = [
  define(
    "list_open_invoices",
    "Lists every open supplier invoice of the company, with supplier, purchase order number, lines and total. " +
      "Call it once, first. Paid invoices are not included. An invoice with form_text came on the supplier's own form.",
    NoInput,
  ),
  define(
    "get_purchase_order",
    "Gets one purchase order: the quantities and unit prices the company agreed to. " +
      "Use it to check an invoice's prices. It does not say what arrived: use get_goods_receipt for that.",
    PoInput,
  ),
  define(
    "get_goods_receipt",
    "Gets the goods receipt for one purchase order: the quantities that actually arrived. " +
      "Use it to check an invoice's quantities. It has no prices: use get_purchase_order for those. " +
      "Returns an error if nothing has been received.",
    PoInput,
  ),
];

// The tools only see the data they are given here, which is one company's.
export function makeRunTool(data: CompanyData): RunTool {
  const supplierName = (id: string) => data.suppliers.find((s) => s.id === id)?.name ?? `unknown supplier ${id}`;

  return async (name, input) => {
    switch (name) {
      case "list_open_invoices": {
        NoInput.parse(input);
        const open = data.invoices.filter((i) => i.status === "open");
        return JSON.stringify(
          open.map(({ supplier_id, status: _status, ...rest }) => ({ ...rest, supplier: supplierName(supplier_id) })),
        );
      }
      case "get_purchase_order": {
        const { po_number } = PoInput.parse(input);
        const order = data.purchaseOrders.find((p) => p.po === po_number);
        if (!order) throw new Error(`No purchase order ${po_number}. Check the number on the invoice.`);
        return JSON.stringify({ po: order.po, supplier: supplierName(order.supplier_id), lines: order.lines });
      }
      case "get_goods_receipt": {
        const { po_number } = PoInput.parse(input);
        const receipt = data.goodsReceipts.find((r) => r.po === po_number);
        if (!receipt) throw new Error(`No goods receipt for ${po_number}. Nothing is recorded as received.`);
        return JSON.stringify(receipt);
      }
      default:
        throw new Error(`There is no tool called ${name}.`);
    }
  };
}
