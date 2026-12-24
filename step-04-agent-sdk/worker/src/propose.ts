import { type Context, type Tracer } from "@opentelemetry/api";
import type { AgentReply, AgentSession, CallEnd } from "./agent.ts";
import { type ApprovalList, approvalGates, type PersonsAnswer, type Proposal, proposeTask, remindTask } from "./approvals.ts";
import type { RunBudget } from "./budget.ts";
import type { Company } from "./config.ts";
import type { Seen } from "./facts.ts";
import type { Row } from "./results.ts";

export interface ProposalsResult {
  // "done" means every match got an answer from a person. The code counts them. It does not take
  // the model's word for it.
  end: CallEnd | "nobody_answered" | "not_all_proposed";
  approved: string[];
  rejected: string[];
  // Matches that no person has answered yet.
  unanswered: string[];
}

// Shows one proposal to a person and waits. undefined means nobody answered. The facts come from
// the connector, so the person doesn't have to trust the model's words.
export type AskPerson = (proposal: Proposal, facts: Seen | undefined) => Promise<PersonsAnswer | undefined>;

// The second half of a run: the model proposes, the gates check, and a person answers each one.
export async function proposeMatches(parts: {
  session: AgentSession;
  company: Company;
  runId: string;
  decided: ReadonlyMap<string, Row>;
  seen: ReadonlyMap<string, Seen>;
  list: ApprovalList;
  askPerson: AskPerson;
  budget: RunBudget;
  tracer: Tracer;
  parent: Context;
  onReply?: (reply: AgentReply) => void;
}): Promise<ProposalsResult & { requestIds: string[] }> {
  const { session, company, runId, decided, seen, list, askPerson, budget, tracer, parent, onReply } = parts;
  const result = { end: "done" as ProposalsResult["end"], approved: [] as string[], rejected: [] as string[], unanswered: [] as string[], requestIds: [] as string[] };

  const open: Row[] = [];
  for (const row of decided.values()) if (row.verdict === "match" && !(await list.has(row.invoice))) open.push(row);
  if (open.length === 0) return result;
  const unanswered = () => open.map((row) => row.invoice).filter((n) => !result.approved.includes(n) && !result.rejected.includes(n));
  const stop = (end: ProposalsResult["end"]) => ({ ...result, end, unanswered: unanswered() });

  const gates = approvalGates({ company, runId, decided, list });
  // Not an answer in the triage's shape this time, only tool calls.
  const more = { ...gates.options, outputFormat: undefined };
  let reply = await session.ask(proposeTask([...decided.values()].filter((row) => row.verdict !== "match" || open.includes(row))), more);
  let reminded = false;
  for (;;) {
    result.requestIds.push(...reply.requestIds);
    onReply?.(reply);
    if (reply.end === "done") {
      const missing = unanswered();
      if (missing.length === 0) return stop("done");
      if (reminded || budget.limitHit()) return stop("not_all_proposed");
      reminded = true;
      reply = await session.ask(remindTask(missing), more);
      continue;
    }
    if (reply.end !== "needs_approval" || !reply.waiting) return stop(reply.end);

    // The SDK's process has ended. Nothing runs and nothing is spent while the person thinks.
    const waiting = reply.waiting;
    const proposal = gates.readProposal(waiting.input);
    const span = tracer.startSpan(`approval ${proposal.invoice}`, { attributes: { "lsiw.approval.invoice": proposal.invoice } }, parent);
    let answer: PersonsAnswer | undefined;
    try {
      answer = await budget.whilePaused(() => askPerson(proposal, seen.get(proposal.invoice)));
    } finally {
      span.setAttribute("lsiw.approval.answer", answer ?? "none").end();
    }
    if (!answer) return stop("nobody_answered");
    gates.recordAnswer(waiting.id, proposal, answer);

    const limit = budget.limitHit();
    if (limit) return stop(limit);
    reply = await session.carryOn(more);
    // Approved counts only when the tool really ran and wrote the row.
    if (answer === "reject") result.rejected.push(proposal.invoice);
    else if (await list.has(proposal.invoice)) result.approved.push(proposal.invoice);
  }
}
