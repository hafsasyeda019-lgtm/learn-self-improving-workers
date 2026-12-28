import { context, SpanStatusCode, trace, type Tracer } from "@opentelemetry/api";
import { describeInput } from "./trace.ts";
import { type HostEvent, isToolUse, readEvents, Usage } from "./triage/events.ts";
import type { Row } from "./triage/results.ts";

// The events as an OpenTelemetry trace, with the times the host wrote down.
export function toTrace(events: HostEvent[], tracer: Tracer): string {
  const time = (e: HostEvent) => new Date(e.at);
  const { created, totals, idle } = readEvents(events);
  const root = tracer.startSpan("invoke_agent ap-desk-worker", {
    startTime: time(events[0]!),
    attributes: {
      "gen_ai.operation.name": "invoke_agent", "gen_ai.agent.name": "ap-desk-worker", "gen_ai.agent.id": created.agent, "lsiw.company": created.company,
      "lsiw.trigger": "portal", "lsiw.stop_reason": idle?.stop_reason ?? "running",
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
// What started the run. The runs table knows it; the session itself only knows whose access it used.
export const TRIGGERS = {
  button: "started from the portal by a signed-in person",
  webhook: "a signed webhook about one new invoice, with nobody there. It used the standing permission given by",
  schedule: "the morning schedule, with nobody there. It used the standing permission given by",
};
export function toMarkdown(sessionId: string, events: HostEvent[], extra: { traceId: string; model: string; status?: string; rows?: Row[]; trigger?: string }): string {
  const r = readEvents(events);
  const counts = new Map<string, number>();
  for (const call of r.calls) counts.set(`\`${call.name}\` (${call.evaluated_permission})`, (counts.get(`\`${call.name}\` (${call.evaluated_permission})`) ?? 0) + 1);
  const refused = r.results.filter((x) => x.is_error);
  const u = r.totals?.usage;
  const rows = extra.rows ?? r.rows;
  return [
    `- Trigger: ${extra.trigger ?? `${TRIGGERS.button},`} \`${r.created.person}\``,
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
    ...(rows.length ? ["", "| Paper | Label | Code | Amount (Rs) | Reason |", "| --- | --- | --- | --- | --- |", ...rows.map((row) => `| ${row.invoice} | ${row.verdict} | ${row.reason_code} | ${row.amount ?? "-"} | ${clean(row.reason)} |`)] : []),
    "",
    "Request ids:",
    "",
    "```text",
    ...r.requestIds,
    "```",
    "",
  ].join("\n");
}
