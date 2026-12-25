import { context, SpanStatusCode, trace, type Tracer } from "@opentelemetry/api";
import { z } from "zod";
import { roundOf } from "./acceptance.ts";
import { PROPOSE } from "./files.ts";
import type { HostEvent } from "./host.ts";
import { Decision, type Row } from "./results.ts";
import { describeInput } from "./trace.ts";

// Everything here is read from the session's events and from nothing else.
const Usage = z.object({ input_tokens: z.number(), cached_tokens: z.number(), output_tokens: z.number() });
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
  const created = z.object({ company: z.string(), agent: z.string(), agent_version: z.number(), environment: z.string(), environment_version: z.number() }).parse(events.find((e) => e.type === "session.created"));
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
    rows: decisionsIn(events),
    proposals: proposalsIn(events),
    corrections: Math.max(0, ...events.map((e) => (e.type === "user.message" ? roundOf(String(e.text)) : 0))),
  };
}
export type Report = ReturnType<typeof readEvents>;

// Every decision the model gave. A paper that comes twice stays in twice, so the acceptance check
// sees it. Only an answer to a correction takes the place of an earlier one.
function decisionsIn(events: HostEvent[]): Row[] {
  let rows: Row[] = [];
  let correcting = false;
  for (const event of events) {
    if (event.type === "user.message") correcting = roundOf(String(event.text)) > 0;
    if (event.type !== "agent.message") continue;
    const found = readDecisions(String(event.text));
    if (correcting) rows = rows.filter((row) => !found.some((f) => f.invoice === row.invoice));
    rows.push(...found);
  }
  return rows;
}

// The model is asked for JSON only, but it is checked here, never trusted.
export function readDecisions(text: string): Row[] {
  // One decision at a time, so one that was written badly doesn't take the good ones with it. The
  // acceptance check finds the paper it belonged to and sends it back.
  return [...text.matchAll(/\{[^{}]*\}/g)].flatMap(([one]) => {
    try {
      return Decision.safeParse(JSON.parse(one)).data ?? [];
    } catch {
      return [];
    }
  });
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

// The events as an OpenTelemetry trace, with the times the host wrote down.
export function toTrace(events: HostEvent[], tracer: Tracer): string {
  const time = (e: HostEvent) => new Date(e.at);
  const { created, totals, idle } = readEvents(events);
  const root = tracer.startSpan("invoke_agent ap-desk-worker", {
    startTime: time(events[0]!),
    attributes: {
      "gen_ai.operation.name": "invoke_agent", "gen_ai.agent.name": "ap-desk-worker", "gen_ai.agent.id": created.agent, "lsiw.company": created.company,
      "lsiw.trigger": "command line", "lsiw.stop_reason": idle?.stop_reason ?? "running",
      ...(totals ? { "lsiw.turns": totals.turns, "lsiw.cost_usd": totals.cost_usd, "gen_ai.usage.input_tokens": totals.usage.input_tokens + totals.usage.cached_tokens, "gen_ai.usage.output_tokens": totals.usage.output_tokens } : {}),
    },
  });
  const parent = trace.setSpan(context.active(), root);
  let started: HostEvent | undefined;
  for (const e of events) {
    if (e.type === "span.model_request_start") started = e;
    if (e.type === "span.model_request_end" && started) {
      const usage = Usage.safeParse(e.usage).data;
      const span = tracer.startSpan(`chat ${started.model}`, {
        startTime: time(started),
        attributes: {
          "gen_ai.operation.name": "chat", "gen_ai.provider.name": "groq", "gen_ai.request.model": String(started.model), "lsiw.attempt": Number(started.attempt),
          ...(usage ? { "gen_ai.usage.input_tokens": usage.input_tokens + usage.cached_tokens, "gen_ai.usage.cache_read.input_tokens": usage.cached_tokens, "gen_ai.usage.output_tokens": usage.output_tokens, "lsiw.request_id": String(e.request_id), "lsiw.cost_usd": Number(e.cost_usd) } : {}),
        },
      }, parent);
      if (e.is_error) span.setStatus({ code: SpanStatusCode.ERROR, message: String(e.message).slice(0, 200) });
      span.end(time(e));
    }
    if (isToolUse(e)) {
      const result = events.find((r) => r.type === "agent.tool_result" && r.tool_use_id === e.id);
      const span = tracer.startSpan(`execute_tool ${e.name}`, { startTime: time(e), attributes: { "gen_ai.operation.name": "execute_tool", "gen_ai.tool.name": String(e.name), "lsiw.tool.permission": String(e.evaluated_permission), "lsiw.tool.input_summary": describeInput(e.input) } }, parent);
      if (result?.is_error) span.setStatus({ code: SpanStatusCode.ERROR, message: "the tool call failed or was refused" });
      span.end(time(result ?? e));
    }
    if (e.type === "user.tool_confirmation") tracer.startSpan(`approval ${e.result}`, { startTime: time(e), attributes: { "lsiw.approval.answer": String(e.result) } }, parent).end(time(e));
  }
  root.end(time(events.at(-1)!));
  return root.spanContext().traceId;
}

const clean = (text: string) => text.replaceAll("|", "/").replace(/\s+/g, " ");
export function toMarkdown(sessionId: string, events: HostEvent[], extra: { traceId: string; model: string; status?: string; rows?: Row[] }): string {
  const r = readEvents(events);
  const counts = new Map<string, number>();
  for (const call of r.calls) counts.set(`\`${call.name}\` (${call.evaluated_permission})`, (counts.get(`\`${call.name}\` (${call.evaluated_permission})`) ?? 0) + 1);
  const refused = r.results.filter((x) => x.is_error);
  const u = r.totals?.usage;
  const rows = extra.rows ?? r.rows;
  return [
    `- Trigger: typed by hand, \`npm run session\``,
    `- Company: ${r.created.company}`,
    `- When: ${events[0]!.at} to ${events.at(-1)!.at} (UTC)`,
    `- Model: \`${extra.model}\` on Groq's free plan, run by my own host, not by Claude Managed Agents`,
    `- Stop reason: \`${r.idle?.stop_reason ?? "running"}\`${r.idle?.message ? ` (${clean(r.idle.message)})` : ""}. Tasks left: ${r.idle?.tasks_left ?? "not known"}`,
    ...(extra.status ? [`- Acceptance check: ${extra.status}, after ${r.corrections} corrections`] : []),
    `- Tools called: ${[...counts].map(([name, n]) => `${name} ${n} times`).join(", ") || "none"}`,
    ...refused.map((x) => `- Refused or failed: ${clean(x.text)}`),
    ...(r.totals && u ? [
      `- Size: ${r.totals.turns} turns, ${r.totals.active_seconds.toFixed(0)} working seconds, ${u.input_tokens + u.cached_tokens} input tokens (${u.cached_tokens} from the cache), ${u.output_tokens} output tokens, ${r.retries} retries`,
      `- Cost: $${r.totals.cost_usd.toFixed(5)} of a budget of $${r.totals.budget_usd}, at Groq's paid prices. The free plan bills nothing`,
    ] : []),
    `- Proposals: ${r.proposals.length}, of which ${r.proposals.filter((p) => p.answer === "allow").length} approved, ${r.proposals.filter((p) => p.answer === "deny").length} rejected and ${r.proposals.filter((p) => !p.answer).length} waiting`,
    `- Session: \`${sessionId}\``,
    `- Agent: \`${r.created.agent}\`, version ${r.created.agent_version}. Environment: \`${r.created.environment}\`, version ${r.created.environment_version}`,
    `- Trace: \`${extra.traceId}\``,
    ...(rows.length ? ["", "| Paper | Label | Reason |", "| --- | --- | --- |", ...rows.map((row) => `| ${row.invoice} | ${row.verdict} | ${clean(row.reason)} |`)] : []),
    "",
    "Request ids:",
    "",
    "```text",
    ...r.requestIds,
    "```",
    "",
  ].join("\n");
}
