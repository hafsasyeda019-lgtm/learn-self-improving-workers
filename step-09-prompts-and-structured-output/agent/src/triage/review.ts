import { acceptanceFailures, correctionTasks, type Failure, MAX_CORRECTIONS } from "./acceptance.ts";
import { checkMatch } from "./check-match.ts";
import { type HostEvent, problemWith, readEvents } from "./events.ts";
import type { Seen } from "./evidence.ts";
import type { Row } from "./results.ts";
import { isReminder, remindTask, startOf } from "./tasks.ts";

export interface Finished {
  status: "accepted" | "needs_review";
  why: string;
  rows: Row[];
  failures: Failure[];
}
// One round of the outer loop: our own code looked at the work and it passed or not.
export interface Attempt {
  attempt: number;
  passed: boolean;
  problems: string[];
}
export type Move = { send: Record<string, unknown>[]; attempt?: Attempt } | { paused: string } | { done: Finished; attempt: Attempt };

// The model's labels, checked against what the connector says before anyone sees them.
export const checkedRows = (events: HostEvent[], open: ReadonlyMap<string, Seen>): Row[] =>
  readEvents(events).rows.map((row) => {
    const seen = open.get(row.invoice);
    return seen ? checkMatch(row, seen.paper, seen.order) : row;
  });

// Our own check of a session that stands still: send work back, wait for a sign-in, or finish.
// It only reads the events, so asking again after a restart gives the same answer.
export function review(open: ReadonlyMap<string, Seen>, events: HostEvent[]): Move {
  const report = readEvents(events);
  const stop = report.idle?.stop_reason ?? "error";
  if (stop === "credential_ended") return { paused: report.idle?.message ?? "" };

  const rows = checkedRows(events, open);
  const failures = acceptanceFailures(open, rows, report.unreadable);
  for (const row of rows) if (!open.has(row.invoice)) failures.push({ invoice: row.invoice, problem: "it is not an open paper of this company", status: "completed" });
  const accepted = failures.length === 0;
  const attempt: Attempt = { attempt: report.corrections + 1, passed: accepted, problems: failures.map((f) => `${f.invoice ?? "the triage"}: ${f.problem}`) };
  const canGoOn = stop === "end_turn" || stop === "requires_action";
  if (!accepted && canGoOn && report.corrections < MAX_CORRECTIONS) {
    return { send: correctionTasks(failures, report.corrections + 1, open, startOf(events)).map((text) => ({ type: "user.message", text })), attempt };
  }
  const proposed = new Set(report.proposals.map((p) => p.invoice));
  const missing = rows.filter((r) => r.verdict === "match" && !proposed.has(r.invoice));
  const reminded = events.some((e) => e.type === "user.message" && isReminder(String(e.text)));
  if (accepted && canGoOn && missing.length && !reminded) return { send: [{ type: "user.message", text: remindTask(missing) }] };

  // Proposals that our own code can't stand behind are refused here. No person has to see them.
  const refused = report.proposals.flatMap((p) => {
    const problem = p.answer ? undefined : problemWith(p, report.proposals, rows, accepted);
    return problem ? [{ type: "user.tool_confirmation", tool_use_id: p.id, result: "deny", reason: `code check: ${problem}`.slice(0, 300) }] : [];
  });
  if (refused.length) return { send: refused };
  return {
    attempt,
    done: {
      status: accepted ? "accepted" : "needs_review", rows, failures,
      why: accepted ? `Every open paper has a checked decision.${missing.length ? ` Not proposed: ${missing.map((r) => r.invoice).join(", ")}.` : ""}`
        : `The session stopped with ${stop}, and ${new Set(failures.map((f) => f.invoice)).size} papers did not pass the check.`,
    },
  };
}
