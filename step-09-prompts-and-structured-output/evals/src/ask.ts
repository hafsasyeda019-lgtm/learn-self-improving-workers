import type { HostEvent } from "../../agent/src/triage/events.ts";
import { readEvents, readSubmitted } from "../../agent/src/triage/events.ts";
import type { Seen } from "../../agent/src/triage/evidence.ts";
import { SUBMIT } from "../../agent/src/triage/names.ts";
import type { Row } from "../../agent/src/triage/results.ts";
import { review } from "../../agent/src/triage/review.ts";
import type { Company, Stack } from "./stack.ts";

// The free plan's daily limit, or a service that is away. It says nothing about the worker, so the
// page is not counted and is asked again another day.
export class NotNow extends Error {}

export interface Asked {
  first: Row[];
  final: Row[];
  proposed: string[];
  corrections: number;
  stop: string;
  requests: number;
  cost_usd: number;
  seconds: number;
  request_ids: string[];
  events: HostEvent[];
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const requestsIn = (events: HostEvent[]) => events.filter((e) => e.type === "span.model_request_end").length;

// Follows one session to its end, with the same outer loop as the portal.
export async function askPage(stack: Stack, company: Company, open: Map<string, Seen>, task: string): Promise<Asked> {
  const id = await stack.startSession(company, await stack.token(company), [task]);
  const deadline = Date.now() + 15 * 60_000;
  while (Date.now() < deadline) {
    await wait(1500);
    const { session, events } = await stack.client.read(id);
    if (session.status === "running") continue;
    const why = String(readEvents(events).idle?.message ?? "");
    // Any other error is the worker's own, and counts as a page without an answer.
    if (session.stop === "credential_ended" || (session.stop === "error" && /returned (401|403|408|413|429|5\d\d)|could not be reached|fetch failed/.test(why))) throw new NotNow(why);
    const move = review(open, events);
    if ("send" in move) {
      for (const event of move.send) await stack.client.sendEvent(id, event);
      continue;
    }
    if (!("done" in move)) throw new NotNow("The session was paused.");
    await stack.client.sendEvent(id, { type: "user.close" });
    const report = readEvents(events);
    // Its answer to the first task only, before any correction.
    const second = events.findIndex((e, i) => e.type === "user.message" && events.slice(0, i).some((x) => x.type === "user.message"));
    return {
      first: (second < 0 ? events : events.slice(0, second)).filter((e) => e.type === "agent.custom_tool_use" && e.name === SUBMIT).flatMap((e) => readSubmitted(e.input).rows),
      final: move.done.rows, proposed: report.proposals.filter((p) => p.answer !== "deny").map((p) => p.invoice), corrections: report.corrections, stop: report.idle?.stop_reason ?? "unknown",
      requests: requestsIn(events), cost_usd: report.totals?.cost_usd ?? 0, seconds: report.totals?.active_seconds ?? 0, request_ids: report.requestIds, events,
    };
  }
  throw new NotNow("The session did not end within 15 minutes.");
}
