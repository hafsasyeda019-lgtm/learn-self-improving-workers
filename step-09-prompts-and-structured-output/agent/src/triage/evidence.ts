import { z } from "zod";

export interface ToolCall {
  id: string;
  name: string;
  input: unknown;
  output: string;
  failed: boolean;
}

// What the connector really said, taken from the tool results and not from the
// model's own words. The code check and the list of papers use only this.
const Line = z.object({ sku: z.string(), quantity: z.number(), unit_price: z.number() });
export const Paper = z.object({
  number: z.string(),
  kind: z.enum(["invoice", "credit"]),
  supplier: z.string(),
  date: z.string(),
  purchase_order: z.string().nullable(),
  total: z.number(),
  // order_price null: never ordered. received null: no delivery recorded. billed_before: what the
  // earlier bills on the same order already asked money for. name_incomplete: only the beginning of the
  // name of something this company buys, such as SALT for SALT-1KG.
  receipt_recorded: z.boolean().nullable(),
  lines: z.array(Line.extend({ order_price: z.number().nullable(), received: z.number().nullable(), billed_before: z.number(), name_incomplete: z.boolean() })),
  same_order: z.array(z.object({ number: z.string(), date: z.string(), total: z.number() })),
});
const Page = z.object({ items: z.array(Paper), next_after: z.string().nullable(), open_in_total: z.number() });
export const Order = z.object({
  purchase_order: z.string(),
  receipt_recorded: z.boolean(),
  lines: z.array(Line.extend({ quantity_received: z.number().nullable() })),
});
export type Paper = z.infer<typeof Paper>;
export type Order = z.infer<typeof Order>;
export type Page = z.infer<typeof Page>;

// What the connector really says about one paper.
export interface Seen {
  paper: Paper;
  order: Order | undefined;
}

export interface Evidence {
  page: Page | undefined;
  orders: Map<string, Order>;
}

// The page must be the one we asked for: a model that starts at another place would skip papers.
export function readEvidence(calls: ToolCall[], after: string | null): Evidence {
  const orders = new Map<string, Order>();
  let page: Page | undefined;
  for (const call of calls) {
    if (call.failed) continue;
    const json = parse(call.output);
    if (call.name === "list_open_invoices") {
      const asked = z.object({ after: z.string().nullable().default(null) }).safeParse(call.input ?? {});
      const found = Page.safeParse(json);
      if (asked.success && asked.data.after === after && found.success) page ??= found.data;
    } else if (call.name === "get_purchase_order") {
      const found = Order.safeParse(json);
      if (found.success) orders.set(found.data.purchase_order, found.data);
    }
  }
  return { page, orders };
}

function parse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
