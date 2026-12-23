import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { CallModel, ModelReply, ModelRequest, ServerToolCall, Usage } from "../src/model.ts";
import type { ResultStore, Row } from "../src/results.ts";

export type Step = ((request: ModelRequest) => Partial<ModelReply>) | Error;

// A pretend model: it plays back the replies it was given and remembers what it was sent.
// An Error in the list is thrown, as a failed call would be.
export function fakeModel(steps: Step[] | ((request: ModelRequest) => Partial<ModelReply>)) {
  const requests: ModelRequest[] = [];
  const callModel: CallModel = async (request) => {
    requests.push(structuredClone(request));
    const step = typeof steps === "function" ? steps : steps[requests.length - 1];
    if (!step) throw new Error("The loop called the model more often than the test expected.");
    if (step instanceof Error) throw step;
    const usage: Usage = { inputTokens: 1, cacheReadTokens: 0, outputTokens: 1 };
    return { requestId: `req-${requests.length}`, stopReason: "end_turn", text: "", toolCalls: [], toolsSeen: [], ...usage, ...step(request) };
  };
  return { callModel, requests };
}

// A clock that only moves when a test moves it. Sleeping moves it too, so no test really waits.
export function fakeClock() {
  let ms = 0;
  const waited: number[] = [];
  return {
    now: () => ms,
    pass: (seconds: number) => void (ms += seconds * 1000),
    sleep: async (seconds: number) => {
      waited.push(seconds);
      ms += seconds * 1000;
    },
    waited,
  };
}

export function memoryStore(rows: Row[] = []): ResultStore & { rows: Row[] } {
  return { rows, load: async () => [...rows], save: async (row) => void rows.push(row) };
}

// A pretend connector over the connector's own seed files. It answers in the shape src/ap.ts does;
// the connector's tests hold the real one to that shape.
export function fakeConnector(company: "karachi-foods" | "lahore-traders") {
  const read = (file: string) => JSON.parse(readFileSync(join(import.meta.dirname, "../../connector/db/ap-data", company, `${file}.json`), "utf8"));
  const invoices: any[] = read("invoices").filter((i: any) => i.status === "open");
  const orders: any[] = read("purchase-orders");
  const receipts: any[] = read("goods-receipts");
  const lines = (list: any[]) => list.map((l) => ({ sku: l.sku, quantity: l.qty, unit_price: l.unit_price }));
  const paper = (i: any) => ({
    number: i.invoice, kind: i.form_text ? "credit" : "invoice", supplier: i.supplier_id, date: i.date, purchase_order: i.po, total: i.total, lines: lines(i.lines),
    same_order: invoices.filter((o) => i.po && o.po === i.po && o !== i).map((o) => ({ number: o.invoice, date: o.date, total: o.total })),
  });
  return {
    list(after: string | null, limit: number): ServerToolCall {
      const rest = invoices.filter((i) => after === null || i.invoice > after);
      const items = rest.slice(0, limit).map(paper);
      return { name: "list_open_invoices", input: { after, limit }, failed: false, output: JSON.stringify({ items, next_after: rest.length > limit ? items.at(-1)!.number : null, open_in_total: invoices.length }) };
    },
    order(purchase_order: string): ServerToolCall {
      const o = orders.find((x) => x.po === purchase_order);
      const receipt = receipts.find((r) => r.po === purchase_order);
      const received = (sku: string) => receipt?.lines.find((l: any) => l.sku === sku)?.qty_received ?? null;
      return { name: "get_purchase_order", input: { purchase_order }, failed: false, output: JSON.stringify({ purchase_order, receipt_recorded: Boolean(receipt), lines: lines(o.lines).map((l) => ({ ...l, quantity_received: received(l.sku) })) }) };
    },
  };
}

// A whole page answered the way a good model would: list, look up each order, then decide.
export function answerPage(company: "karachi-foods" | "lahore-traders", decide: (invoice: string) => Omit<Row, "invoice">) {
  const connector = fakeConnector(company);
  return (request: ModelRequest): Partial<ModelReply> => {
    const [, cursor, limit] = /after (null|"[^"]+") and limit (\d+)/.exec(request.task)!;
    const list = connector.list(JSON.parse(cursor!), Number(limit));
    const { items } = JSON.parse(list.output);
    return {
      toolCalls: [list, ...items.flatMap((i: any) => (i.purchase_order ? [connector.order(i.purchase_order)] : []))],
      text: JSON.stringify(items.map((i: any) => ({ invoice: i.number, ...decide(i.number) }))),
    };
  };
}
