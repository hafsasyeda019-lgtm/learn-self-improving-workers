import { z } from "zod";
import { roundOf } from "./acceptance.ts";
import { PROPOSE, SUBMIT } from "./names.ts";
import { Decision, type Row, toRow, TriageResult } from "./results.ts";

// One line of a session's diary, as the host gives it.
export const HostEvent = z.looseObject({ n: z.number(), id: z.string(), type: z.string(), at: z.string() });
export type HostEvent = z.infer<typeof HostEvent>;

// Everything here is read from the session's events and from nothing else.
export const Usage = z.object({ input_tokens: z.number(), cached_tokens: z.number(), output_tokens: z.number() });
const Totals = z.object({ usage: Usage, turns: z.number(), cost_usd: z.number(), budget_usd: z.number(), active_seconds: z.number() });
const Idle = z.object({ stop_reason: z.string(), waiting_for_person: z.array(z.string()), tasks_left: z.number(), message: z.string().optional() });
const ToolUse = z.object({ id: z.string(), name: z.string(), input: z.unknown(), evaluated_permission: z.enum(["allow", "ask", "deny"]) });
const ToolResult = z.object({ tool_use_id: z.string(), is_error: z.boolean(), text: z.string(), seconds: z.number() });
const ProposalInput = z.strictObject({ invoice: z.string().max(40), reason: z.string().min(1).max(400) });

export interface Proposal {
  id: string;
  invoice: string;
  reason: string;
  // What a person, or our own check, answered. undefined while it waits.
  answer: "allow" | "deny" | undefined;
}

export const isToolUse = (e: HostEvent) => ["agent.mcp_tool_use", "agent.custom_tool_use", "agent.tool_use"].includes(e.type);

export function readEvents(events: HostEvent[]) {
  const last = (type: string) => events.findLast((e) => e.type === type);
  const created = z.object({ company: z.string(), person: z.string(), agent: z.string(), agent_version: z.number(), environment: z.string(), environment_version: z.number() }).parse(events.find((e) => e.type === "session.created"));
  // A budget stop is still the reason after a person has answered the proposals.
  const idles = events.filter((e) => e.type === "session.status_idle").map((e) => Idle.parse(e));
  return {
    created,
    totals: last("session.usage") ? Totals.parse(last("session.usage")) : undefined,
    idle: idles.at(-1),
    calls: events.filter(isToolUse).map((e) => ToolUse.parse(e)),
    results: events.filter((e) => e.type === "agent.tool_result").map((e) => ToolResult.parse(e)),
    requestIds: events.flatMap((e) => (e.type === "span.model_request_end" && typeof e.request_id === "string" ? [e.request_id] : [])),
    retries: events.filter((e) => e.type === "session.status_rescheduled").length,
    ...decisionsIn(events),
    proposals: proposalsIn(events),
    corrections: Math.max(0, ...events.map((e) => (e.type === "user.message" ? roundOf(String(e.text)) : 0))),
  };
}
export type Report = ReturnType<typeof readEvents>;

// Every decision the worker handed in. A paper that comes twice stays in twice, so the acceptance check
// sees it. Only an answer to a correction takes the place of an earlier one.
function decisionsIn(events: HostEvent[]): Submitted {
  let rows: Row[] = [];
  let unreadable = new Map<string, string>();
  let correcting = false;
  for (const event of events) {
    if (event.type === "user.message") correcting = roundOf(String(event.text)) > 0;
    if (event.type !== "agent.custom_tool_use" || event.name !== SUBMIT) continue;
    const found = readSubmitted(event.input);
    if (correcting) {
      const again = new Set([...found.rows.map((r) => r.invoice), ...found.unreadable.keys()]);
      rows = rows.filter((row) => !again.has(row.invoice));
      unreadable = new Map([...unreadable].filter(([invoice]) => !again.has(invoice)));
    }
    rows.push(...found.rows);
    unreadable = new Map([...unreadable, ...found.unreadable]);
  }
  return { rows, unreadable };
}

export interface Submitted {
  rows: Row[];
  unreadable: Map<string, string>;
}
// The tool is strict, but the shape is checked here with the same schema, never trusted. One decision
// at a time, so one that doesn't fit is not used and doesn't take the good ones with it.
export function readSubmitted(input: unknown): Submitted {
  const whole = TriageResult.safeParse(input);
  if (whole.success) return { rows: whole.data.results.map(toRow), unreadable: new Map() };
  const rows: Row[] = [];
  const unreadable = new Map<string, string>();
  for (const one of z.object({ results: z.array(z.unknown()) }).safeParse(input).data?.results ?? []) {
    const read = Decision.safeParse(one);
    if (read.success) rows.push(toRow(read.data));
    else {
      const invoice = z.object({ invoice: z.string().max(40) }).safeParse(one).data?.invoice;
      if (invoice) unreadable.set(invoice, read.error.issues.slice(0, 3).map((i) => `${i.path.join(".") || "the decision"}: ${i.message}`).join("; ").slice(0, 300));
    }
  }
  return { rows, unreadable };
}

function proposalsIn(events: HostEvent[]): Proposal[] {
  const answers = new Map(events.flatMap((e) => (e.type === "user.tool_confirmation" ? [[String(e.tool_use_id), e.result as "allow" | "deny"] as const] : [])));
  return events.flatMap((e) => {
    if (e.type !== "agent.custom_tool_use" || e.name !== PROPOSE || e.evaluated_permission !== "ask") return [];
    const input = ProposalInput.safeParse(e.input).data ?? { invoice: "(unreadable)", reason: "(unreadable)" };
    return [{ id: e.id, ...input, answer: answers.get(e.id) }];
  });
}

// The first gate in front of a person: only a paper that our own code also calls a match, from a
// triage that passed, and each paper once. undefined means a person may see it.
export function problemWith(proposal: Proposal, all: Proposal[], rows: Row[], accepted: boolean): string | undefined {
  if (!accepted) return "the triage did not pass the acceptance check";
  const row = rows.find((r) => r.invoice === proposal.invoice);
  if (!row) return "there is no decision for this invoice in this company's triage";
  if (row.verdict !== "match") return `it is not a full match (${row.verdict})`;
  if (all.find((p) => p.invoice === proposal.invoice && p.answer !== "deny")?.id !== proposal.id) return "it was proposed twice";
  return undefined;
}
