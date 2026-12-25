import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { HookCallback, Options, SDKMessage } from "@anthropic-ai/claude-agent-sdk";
import type { AskSdk } from "../src/agent.ts";
import { readEvidence } from "../src/evidence.ts";
import type { Seen } from "../src/facts.ts";
import type { ResultStore, Row } from "../src/results.ts";

type Company = "karachi-foods" | "lahore-traders";
export interface Call {
  name: string;
  input: Record<string, unknown>;
  output?: string;
  failed?: boolean;
}
// What the pretend model does with one task: its tool calls, then its answer.
export interface Page {
  calls?: Call[];
  answer?: unknown;
  result?: Record<string, unknown>;
  throws?: string;
  tools?: string[];
}
export type Model = (task: string, options: Options, askNumber: number) => Page | Promise<Page>;

const PROPOSE = "mcp__approvals__propose_ready_to_pay";

// A pretend SDK. It sends messages in the shape the real one does, and it runs the worker's real
// hook and permission callback for each proposal, in the real order: hook first, then callback.
// `runTool` stands for the local tool behind them.
export function fakeSdk(model: Model, runTool: (invoice: string, reason: string) => Promise<unknown> = async () => {}) {
  const asks: { task: string | undefined; options: Options }[] = [];
  const decisions: { invoice: unknown; by: "hook" | "callback"; said: string; why: string }[] = [];
  let waiting: { id: string; input: Record<string, unknown>; rest: Call[] } | undefined;
  let total = 0;
  let requests = 0;

  const sdk: AskSdk = ({ prompt, options }) =>
    (async function* (): AsyncGenerator<SDKMessage> {
      const task = typeof prompt === "string" ? prompt : undefined;
      asks.push({ task, options });
      const page: Page = task === undefined ? { calls: waiting!.rest } : await model(task, options, asks.length);
      const session_id = options.resume ?? "session-1";
      const message = (m: object) => ({ uuid: randomUUID(), session_id, parent_tool_use_id: null, ...m }) as unknown as SDKMessage;
      const tools = page.tools ?? Object.keys(options.mcpServers ?? {}).map((server) => `mcp__${server}__some_tool`);
      yield message({ type: "system", subtype: "init", tools });
      if (page.throws) throw new Error(page.throws);

      const result = (more: object) => {
        total += 0.001;
        const usage = { input_tokens: 1, cache_creation_input_tokens: 1, cache_read_input_tokens: 1, output_tokens: 1 };
        return message({ type: "result", subtype: "success", is_error: false, stop_reason: "end_turn", result: "", errors: [], num_turns: 99, total_cost_usd: total, usage, ...more });
      };
      const says = (content: object[]) => {
        requests++;
        return message({ type: "assistant", request_id: `req-${requests}`, message: { id: `msg-${requests}`, content, usage: { input_tokens: 1, output_tokens: 1 } } });
      };
      const returns = (id: string, output: string, failed: boolean) =>
        message({ type: "user", message: { role: "user", content: [{ type: "tool_result", tool_use_id: id, content: [{ type: "text", text: output }], is_error: failed }] } });

      // The real order of the gates for one proposal.
      const gate = async (id: string, input: Record<string, unknown>): Promise<"defer" | { output: string; failed: boolean }> => {
        const hook = options.hooks!.PreToolUse![0]!.hooks[0] as HookCallback;
        const signal = new AbortController().signal;
        const said: any = await hook({ hook_event_name: "PreToolUse", tool_name: PROPOSE, tool_input: input, tool_use_id: id } as never, id, { signal });
        const decision = said.hookSpecificOutput;
        if (decision) {
          decisions.push({ invoice: input.invoice, by: "hook", said: decision.permissionDecision, why: decision.permissionDecisionReason });
          return decision.permissionDecision === "defer" ? "defer" : { output: decision.permissionDecisionReason, failed: true };
        }
        const answer = (await options.canUseTool!(PROPOSE, input, { signal, toolUseID: id } as never))!;
        decisions.push({ invoice: input.invoice, by: "callback", said: answer.behavior, why: answer.behavior === "deny" ? answer.message : "" });
        if (answer.behavior === "deny") return { output: answer.message, failed: true };
        await runTool(String(input.invoice), String(input.reason));
        return { output: "on the list", failed: false };
      };

      const calls = page.calls ?? [];
      if (task === undefined) {
        const { id, input } = waiting!;
        const outcome = await gate(id, input);
        if (outcome === "defer") return void (yield result({ stop_reason: "tool_deferred", deferred_tool_use: { id, name: PROPOSE, input } }));
        waiting = undefined;
        yield returns(id, outcome.output, outcome.failed);
      }
      for (const [i, call] of calls.entries()) {
        const id = `tool-${randomUUID()}`;
        const proposal = call.name === "propose_ready_to_pay";
        yield says([{ type: "tool_use", id, name: proposal ? PROPOSE : `mcp__stockroom__${call.name}`, input: call.input }]);
        const outcome = proposal ? await gate(id, call.input) : { output: call.output ?? "", failed: call.failed ?? false };
        if (outcome === "defer") {
          waiting = { id, input: call.input, rest: calls.slice(i + 1) };
          return void (yield result({ stop_reason: "tool_deferred", deferred_tool_use: { id, name: PROPOSE, input: call.input } }));
        }
        yield returns(id, outcome.output, outcome.failed);
      }
      if (!calls.length || page.answer !== undefined) yield says([{ type: "text", text: "done" }]);
      yield result({ structured_output: page.answer, ...page.result });
    })();
  return { sdk, asks, decisions };
}

// A clock that only moves when a test moves it.
export function fakeClock() {
  let ms = 0;
  return { now: () => ms, pass: (seconds: number) => void (ms += seconds * 1000) };
}

export function memoryStore(rows: Row[] = []): ResultStore & { rows: Row[] } {
  const correct = async (row: Row) => {
    for (let i = rows.length - 1; i >= 0; i--) if (rows[i]!.invoice === row.invoice) rows.splice(i, 1);
    rows.push(row);
  };
  return { rows, load: async () => [...rows], save: async (row) => void rows.push(row), correct };
}

// A pretend connector over the connector's own seed files. It answers in the shape src/ap.ts does;
// the connector's tests hold the real one to that shape.
export function fakeConnector(company: Company) {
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
    // What readFacts gives back, from the same seed files and the same parser.
    facts(): Map<string, Seen> {
      const read = (call: Call, after: string | null = null) => readEvidence([{ id: "", failed: false, output: "", ...call }], after);
      return new Map(read(this.list(null, 100)).page!.items.map((paper) => {
        const po = paper.purchase_order;
        return [paper.number, { paper, order: po ? read(this.order(po)).orders.get(po) : undefined }];
      }));
    },
    list(after: string | null, limit: number): Call {
      const rest = invoices.filter((i) => after === null || i.invoice > after);
      const items = rest.slice(0, limit).map(paper);
      return { name: "list_open_invoices", input: { after, limit }, output: JSON.stringify({ items, next_after: rest.length > limit ? items.at(-1)!.number : null, open_in_total: invoices.length }) };
    },
    order(purchase_order: string): Call {
      const o = orders.find((x) => x.po === purchase_order);
      const receipt = receipts.find((r) => r.po === purchase_order);
      const received = (sku: string) => receipt?.lines.find((l: any) => l.sku === sku)?.qty_received ?? null;
      return { name: "get_purchase_order", input: { purchase_order }, output: JSON.stringify({ purchase_order, receipt_recorded: Boolean(receipt), lines: lines(o.lines).map((l) => ({ ...l, quantity_received: received(l.sku) })) }) };
    },
  };
}

// A model that reads a page the right way, then decides as the test says. For the last task it
// proposes the invoices the test names, or every match it was told about.
export function pagesOf(company: Company, decide: (invoice: string) => Omit<Row, "invoice">, propose?: string[]): Model {
  const connector = fakeConnector(company);
  return (task) => {
    const page = /after (null|"[^"]+") and limit (\d+)/.exec(task);
    if (task.startsWith("Your triage was checked")) {
      const numbers = new Set([...task.matchAll(/^- (\S+):/gm)].map((m) => m[1]!));
      return { answer: { decisions: [...numbers].map((invoice) => ({ invoice, ...decide(invoice) })) } };
    }
    if (!page) {
      const matches = [...task.matchAll(/^- (\S+): match/gm)].map((m) => m[1]!);
      return { calls: (propose ?? matches).map((invoice) => ({ name: "propose_ready_to_pay", input: { invoice, reason: "all agrees" } })) };
    }
    const list = connector.list(JSON.parse(page[1]!), Number(page[2]));
    const { items } = JSON.parse(list.output!);
    return {
      calls: [list, ...items.flatMap((i: any) => (i.purchase_order ? [connector.order(i.purchase_order)] : []))],
      answer: { decisions: items.map((i: any) => ({ invoice: i.number, ...decide(i.number) })) },
    };
  };
}
