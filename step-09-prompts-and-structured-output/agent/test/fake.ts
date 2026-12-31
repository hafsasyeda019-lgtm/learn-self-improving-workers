import { readFileSync } from "node:fs";
import { join } from "node:path";
import { checkMatch } from "../src/triage/check-match.ts";
import { evidenceFor } from "../src/triage/citations.ts";
import type { Company } from "../src/config.ts";
import { readEvidence } from "../src/triage/evidence.ts";
import type { Seen } from "../src/triage/evidence.ts";
import type { HostEvent } from "../src/triage/events.ts";
import { type Row, toDecision } from "../src/triage/results.ts";

// What readFacts gives back, from the connector's own seed files and the same parser.
export function seedFacts(company: Company): Map<string, Seen> {
  const read = (file: string) => JSON.parse(readFileSync(join(import.meta.dirname, "../../connector/db/ap-data", company, `${file}.json`), "utf8"));
  const invoices: any[] = read("invoices").filter((i: any) => i.status === "open");
  const [orders, receipts]: any[][] = [read("purchase-orders"), read("goods-receipts")];
  const lines = (list: any[]) => list.map((l) => ({ sku: l.sku, quantity: l.qty, unit_price: l.unit_price }));
  // As the connector does it: each billed line next to its order, its delivery and the earlier bills.
  const every: any[] = read("invoices");
  const withOrder = (i: any) => {
    const order = orders!.find((x) => x.po === i.po);
    const receipt = receipts!.find((r) => r.po === i.po);
    return {
      receipt_recorded: i.po ? Boolean(receipt) : null,
      lines: lines(i.lines).map((l) => ({
        ...l, order_price: order?.lines.find((x: any) => x.sku === l.sku)?.unit_price ?? null, received: receipt?.lines.find((x: any) => x.sku === l.sku)?.qty_received ?? null,
        billed_before: every.filter((o) => i.po && o.po === i.po && `${o.date} ${o.invoice}` < `${i.date} ${i.invoice}`).flatMap((o) => o.lines).filter((x) => x.sku === l.sku).reduce((n, x) => n + x.qty, 0), name_incomplete: false,
      })),
    };
  };
  const tool = (name: string, output: unknown) => readEvidence([{ id: "", name, input: { after: null }, output: JSON.stringify(output), failed: false }], null);
  const items = invoices.map((i) => ({
    number: i.invoice, kind: i.form_text ? "credit" : "invoice", supplier: i.supplier_id, date: i.date, purchase_order: i.po, total: i.total, ...withOrder(i),
    same_order: invoices.filter((o) => i.po && o.po === i.po && o !== i).map((o) => ({ number: o.invoice, date: o.date, total: o.total })),
  }));
  return new Map(tool("list_open_invoices", { items, next_after: null, open_in_total: items.length }).page!.items.map((paper) => {
    const o = orders!.find((x) => x.po === paper.purchase_order);
    const receipt = receipts!.find((r) => r.po === paper.purchase_order);
    const order = o && tool("get_purchase_order", { purchase_order: o.po, receipt_recorded: Boolean(receipt), lines: lines(o.lines).map((l) => ({ ...l, quantity_received: receipt?.lines.find((x: any) => x.sku === l.sku)?.qty_received ?? null })) }).orders.get(o.po);
    return [paper.number, { paper, order }];
  }));
}
export const rightRows = (open: Map<string, Seen>): Row[] => [...open].map(([invoice, { paper, order }]) => checkMatch({ invoice, verdict: "match", reason_code: "agrees", purchase_order: paper.purchase_order, lines: evidenceFor(paper, order), amount: 0, reason: "all agrees", question: null }, paper, order));

// A pretend host session: it answers each message as `model` says, in the events the real host writes.
export function fakeSession(model: (text: string) => { rows?: Row[]; propose?: string[]; submit?: unknown }, stop = "end_turn") {
  const stored: HostEvent[] = [];
  const add = (type: string, fields: object = {}) => {
    const n = stored.length + 1;
    stored.push({ n, id: `evt_${n}`, type, at: new Date(Date.UTC(2026, 11, 24, 0, 0, n)).toISOString(), ...fields });
    return `evt_${n}`;
  };
  const waiting: string[] = [];
  const run = (text: string) => {
    add("user.message", { text });
    const { rows, propose = [], submit = rows && { results: rows.map(toDecision) } } = model(text);
    add("span.model_request_start", { model: "openai/gpt-oss-120b", attempt: 1 });
    add("span.model_request_end", { is_error: false, request_id: `req_${stored.length}`, finish: "stop", usage: { input_tokens: 10, cached_tokens: 5, output_tokens: 1 }, cost_usd: 0.001, seconds: 1 });
    for (const invoice of propose) waiting.push(add("agent.custom_tool_use", { name: "propose_ready_to_pay", input: { invoice, reason: "all agrees" }, evaluated_permission: "ask" }));
    if (submit) add("agent.custom_tool_use", { name: "submit_triage", input: submit, evaluated_permission: "allow" });
    add("session.usage", { usage: { input_tokens: 10, cached_tokens: 5, output_tokens: 1 }, turns: 1, cost_usd: 0.001, budget_usd: 0.05, active_seconds: 1 });
    add("session.status_idle", { stop_reason: stop === "end_turn" && waiting.length ? "requires_action" : stop, waiting_for_person: [...waiting], tasks_left: 0 });
  };
  add("session.created", { company: "karachi-foods", person: "ana", agent: "agent_1", agent_version: 1, environment: "env_1", environment_version: 1 });
  const sent: any[] = [];
  return {
    stored, sent, run,
    host: {
      read: async (_id: string, after = 0) => ({ session: { id: "sesn_ab", company: "karachi-foods", person: "ana", closed: false, status: "idle" as const, stop: null, turns: 0, usd: 0, waiting: [] }, events: stored.filter((e) => e.n > after) }),
      sendEvent: async (_id: string, event: any) => {
        sent.push(event);
        if (event.type === "user.message") run(event.text);
        else {
          waiting.splice(waiting.indexOf(event.tool_use_id), 1);
          add("user.tool_confirmation", event);
        }
      },
    },
  };
}
