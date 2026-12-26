import { createInterface } from "node:readline/promises";
import { parseArgs } from "node:util";
import { getToken } from "./connector.ts";
import { readFacts } from "./triage/facts.ts";
import type { Seen } from "./triage/evidence.ts";
import { type Host, hostClient } from "./host.ts";
import { readFiles } from "./files.ts";
import { type ApprovalList, approvalList, readSession, type SessionRecord } from "./record.ts";
import { writeRun } from "./export-run.ts";
import { type HostEvent, problemWith, type Proposal, readEvents } from "./triage/events.ts";

export type Ask = (proposal: Proposal, facts: Seen | undefined) => Promise<"allow" | "deny" | undefined>;

// In the morning: each saved proposal is shown to a person, one at a time. No answer changes nothing.
export async function answerProposals(parts: { host: Pick<Host, "sendEvent">; record: SessionRecord; proposals: Proposal[]; open: ReadonlyMap<string, Seen>; list: ApprovalList; ask: Ask }) {
  const { host, record, proposals, open, list, ask } = parts;
  const done = { approved: [] as string[], rejected: [] as string[] };
  for (const proposal of proposals.filter((p) => !p.answer)) {
    // Checked again now, against today's records: the night may be long ago.
    const problem = problemWith(proposal, proposals, record.rows, record.status === "accepted")
      ?? (open.has(proposal.invoice) ? undefined : "it is no longer an open paper") ?? ((await list.has(proposal.invoice)) ? "it was already approved before" : undefined);
    const answer = problem ? "deny" : await ask(proposal, open.get(proposal.invoice));
    if (!answer) break;
    await host.sendEvent(record.session, { type: "user.tool_confirmation", tool_use_id: proposal.id, result: answer, ...(problem ? { reason: `code check: ${problem}` } : {}) });
    if (problem) console.log(`  ${proposal.invoice} was refused by the code: ${problem}`);
    // The row comes after the host has the answer, so there is no row without an approval on record.
    if (answer === "allow") await list.add(proposal, record.session);
    done[answer === "allow" ? "approved" : "rejected"].push(proposal.invoice);
  }
  return done;
}

async function main(): Promise<void> {
  const { values } = parseArgs({ options: { session: { type: "string" }, laptop: { type: "boolean", default: false } } });
  if (!values.session) throw new Error("Use --session with a session id.");
  const host = hostClient(process.env);
  const record = await readSession(values.session);
  const events = async (): Promise<HostEvent[]> => (await host.read(record.session)).events;
  const { proposals } = readEvents(await events());
  if (!proposals.some((p) => !p.answer)) return void console.log("No proposal is waiting.");

  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  const ask: Ask = async (proposal, seen) => {
    console.log(`\n${proposal.invoice}, total Rs ${seen?.paper.total}`);
    for (const line of seen?.paper.lines ?? []) {
      const ordered = seen?.order?.lines.find((l) => l.sku === line.sku);
      console.log(`  ${line.sku}: billed ${line.quantity} at ${line.unit_price}, ordered at ${ordered?.unit_price}, received ${ordered?.quantity_received}`);
    }
    console.log(`  The worker says: ${proposal.reason}`);
    const text = await Promise.race([terminal.question("Ready to pay? y or n: "), new Promise<string>((resolve) => terminal.once("close", () => resolve("")))]);
    const answer = text.trim().toLowerCase();
    return answer === "y" ? "allow" : answer === "n" ? "deny" : undefined;
  };
  const open = await readFacts(await getToken(record.company, process.env));
  const done = await answerProposals({ host, record, proposals, open, list: approvalList(record.company), ask });
  terminal.close();
  console.log(`\nApproved: ${done.approved.join(", ") || "none"}\nRejected: ${done.rejected.join(", ") || "none"}\nNothing was paid. Approved invoices are in agent/approvals.csv.`);
  await writeRun(record, await events(), String((await readFiles(values.laptop)).resources.agent.config.model));
}

if (import.meta.main) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
