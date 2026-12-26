import { parseArgs } from "node:util";
import { COMPANIES } from "./config.ts";
import { getToken } from "./connector.ts";
import { readFacts } from "./triage/facts.ts";
import { hostClient } from "./host.ts";
import { type SessionRecord, saveSession } from "./record.ts";
import { toMarkdown, toTrace } from "./report.ts";
import { startRecorder } from "./trace.ts";
import { type HostEvent, readEvents } from "./triage/events.ts";
import { review } from "./triage/review.ts";

// npm run export -- --session <id>: writes the trace, the events and the run's page of a run that a
// person started from the portal. The check runs again here, as the worker itself (ap:read only).
export async function writeRun(record: SessionRecord, events: HostEvent[], model: string): Promise<void> {
  const recorder = startRecorder();
  const traceId = toTrace(events, recorder.tracer);
  const traceFile = await recorder.save();
  const file = await saveSession(record, toMarkdown(record.session, events, { traceId, model, status: record.status, rows: record.rows }), events);
  console.log(`\nCheck: ${record.status}. ${record.why}`);
  for (const row of record.rows) console.log(`  ${row.invoice} | ${row.verdict} | ${row.reason}`);
  for (const f of record.failures) console.log(`  PROBLEM ${f.invoice}: ${f.problem}`);
  const waiting = readEvents(events).proposals.filter((p) => !p.answer).length;
  if (waiting) console.log(`\n${waiting} proposals wait for you. Answer them with:\n  npm run approvals -- --session ${record.session}`);
  console.log(`\nRun record: ${file}\nTrace: ${traceFile}`);
}

async function main(): Promise<void> {
  const { values } = parseArgs({ options: { session: { type: "string" } } });
  if (!values.session) throw new Error("Use --session with a session id. The portal shows it on the run's page.");
  const { session, events } = await hostClient(process.env).read(values.session);
  const company = COMPANIES.find((c) => c === session.company);
  if (!company) throw new Error("This session is for a company this worker does not know.");
  const move = review(await readFacts(await getToken(company, process.env)), events);
  if (!("done" in move)) throw new Error("This run is not finished yet.");
  const model = String(events.find((e) => e.type === "span.model_request_start")?.model ?? "unknown");
  await writeRun({ session: session.id, company, ...move.done }, events, model);
}

if (import.meta.main) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
