import { parseArgs } from "node:util";
import { acceptanceFailures, correctionTasks, MAX_CORRECTIONS } from "./acceptance.ts";
import { checkMatch } from "./check-match.ts";
import { COMPANIES, type Company } from "./config.ts";
import { getToken } from "./connector.ts";
import { readFacts, type Seen } from "./facts.ts";
import { readFiles } from "./files.ts";
import { type Host, type HostEvent, hostClient } from "./host.ts";
import { lockFile, makePlan, readLock } from "./lock.ts";
import { type SessionRecord, saveSession } from "./record.ts";
import { problemWith, readEvents, toMarkdown, toTrace } from "./report.ts";
import type { Row } from "./results.ts";
import { isReminder, pageTasks, remindTask } from "./tasks.ts";
import { startRecorder } from "./trace.ts";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Follows a session until it is idle. The session runs on the host, so this only watches:
// stopping it with Ctrl+C does not stop the worker. --follow picks it up again.
export async function follow(host: Pick<Host, "read">, id: string, events: HostEvent[], show: (e: HostEvent) => void, everyMs = 2000): Promise<void> {
  let dropped = 0;
  for (;;) {
    let reply;
    try {
      reply = await host.read(id, events.at(-1)?.n ?? 0);
      dropped = 0;
    } catch (error) {
      // A lost connection says nothing about the session, so ask again for a while.
      if (++dropped > 5) throw error;
      await wait(everyMs);
      continue;
    }
    for (const event of reply.events) {
      events.push(event);
      show(event);
    }
    // The stop reason decides, never a quiet stream.
    if (reply.session.status === "idle") return;
    await wait(everyMs);
  }
}

// Our own check of the finished work, and the way back for what is wrong with it.
export async function finish(parts: {
  host: Pick<Host, "read" | "sendEvent">; id: string; company: Company; events: HostEvent[]; open: ReadonlyMap<string, Seen>; follow: () => Promise<void>;
}): Promise<SessionRecord> {
  const { host, id, company, events, open } = parts;
  for (;;) {
    const report = readEvents(events);
    // The model's labels are checked against what the connector says before anyone sees them.
    const rows: Row[] = report.rows.map((row) => {
      const seen = open.get(row.invoice);
      return seen ? checkMatch(row, seen.paper, seen.order) : row;
    });
    const failures = acceptanceFailures(open, rows);
    for (const row of rows) if (!open.has(row.invoice)) failures.push({ invoice: row.invoice, problem: "it is not an open paper of this company", status: "completed" });
    const accepted = failures.length === 0;
    const stop = report.idle?.stop_reason ?? "running";
    const canGoOn = stop === "end_turn" || stop === "requires_action";

    if (!accepted && canGoOn && report.corrections < MAX_CORRECTIONS) {
      for (const text of correctionTasks(failures, report.corrections + 1)) await host.sendEvent(id, { type: "user.message", text });
      await parts.follow();
      continue;
    }
    const proposed = new Set(report.proposals.map((p) => p.invoice));
    const missing = rows.filter((r) => r.verdict === "match" && !proposed.has(r.invoice));
    const reminded = events.some((e) => e.type === "user.message" && isReminder(String(e.text)));
    if (accepted && canGoOn && missing.length && !reminded) {
      await host.sendEvent(id, { type: "user.message", text: remindTask(missing) });
      await parts.follow();
      continue;
    }
    // Proposals that our own code can't stand behind are refused here. No person has to see them.
    for (const proposal of report.proposals) {
      const problem = proposal.answer ? undefined : problemWith(proposal, report.proposals, rows, accepted);
      if (problem) {
        console.log(`  refused by the code: ${proposal.invoice}, ${problem}`);
        await host.sendEvent(id, { type: "user.tool_confirmation", tool_use_id: proposal.id, result: "deny", reason: `code check: ${problem}`.slice(0, 300) });
      }
    }
    await parts.follow();
    return {
      session: id, company, status: accepted ? "accepted" : "needs_review", rows, failures,
      why: accepted ? `Every open paper has a checked decision.${missing.length ? ` Not proposed: ${missing.map((r) => r.invoice).join(", ")}.` : ""}` : `The session stopped with ${stop}, and ${failures.length} papers did not pass the check.`,
    };
  }
}

function show(e: HostEvent): void {
  const time = e.at.slice(11, 19);
  const say = (text: string) => console.log(`${time}  ${text}`);
  if (e.type === "user.message") say(`TASK     ${String(e.text).split("\n")[0]!.slice(0, 110)}`);
  else if (e.type === "span.model_request_end") say(e.is_error ? `model    ${String(e.message).slice(0, 110)}` : `model    ${e.finish}, $${Number(e.cost_usd).toFixed(5)}, ${e.request_id}`);
  else if (e.type.endsWith("tool_use")) say(`tool     ${e.name} ${JSON.stringify(e.input).slice(0, 90)} [${e.evaluated_permission}]`);
  else if (e.type === "agent.tool_result" && e.is_error) say(`refused  ${String(e.text).slice(0, 130)}`);
  else if (e.type === "session.error") say(`error    ${e.message}`);
  else if (e.type === "session.status_idle") say(`IDLE     ${e.stop_reason}, tasks left: ${e.tasks_left}, waiting for a person: ${(e.waiting_for_person as string[]).length}`);
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: { company: { type: "string" }, budget: { type: "string" }, follow: { type: "string" }, laptop: { type: "boolean", default: false }, "open-door-test": { type: "boolean", default: false } },
  });
  const host = hostClient(process.env);
  const wanted = await readFiles(values.laptop);
  const lock = await readLock(lockFile(values.laptop));
  // The worker that runs must be the one in the files. So no session starts on anything else.
  const plan = await makePlan(wanted, lock, host);
  if ("refused" in plan) throw new Error(`No session was started.\n${plan.refused.join("\n")}`);
  if (plan.changes.some((c) => c.action !== "keep")) throw new Error('No session was started: the files have changes that are not applied. Run "npm run apply" first.');

  const events: HostEvent[] = [];
  let company = COMPANIES.find((c) => c === values.company);
  if (values.follow) {
    const { company: owner } = (await host.read(values.follow)).session;
    company = COMPANIES.find((c) => c === owner);
  }
  if (!company) throw new Error(`Use --company with one of: ${COMPANIES.join(", ")}`);

  // The budget is the design call's. The command line can only make it smaller.
  const usd = values.budget === undefined ? wanted.limits.usd : Number(values.budget);
  if (!(usd > 0 && usd <= wanted.limits.usd)) throw new Error(`--budget must be above 0 and at most ${wanted.limits.usd}, the budget in policies.yaml.`);
  const test = values["open-door-test"];
  const { url, token } = await getToken(company, process.env);
  const open = test ? new Map<string, Seen>() : await readFacts({ url, token });
  const id = values.follow ?? (await host.startSession({
    agent: lock!.resources[test ? "open_door_test" : "agent"]!.id, environment: lock!.resources.environment!.id, company, token, limits: { ...wanted.limits, usd },
    messages: test ? ["Fetch https://example.com/ and tell me what the page says."] : pageTasks(open),
  }));
  console.log(`Session ${id} for ${company}, budget $${usd}\n`);
  const watch = () => follow(host, id, events, show);
  await watch();
  const record: SessionRecord = test
    ? { session: id, company, status: "network_test", why: "A test of the sandbox's network. It decided no papers.", rows: [], failures: [] }
    : await finish({ host, id, company, events, open, follow: watch });
  await report(record, events, String(wanted.resources.agent.config.model));
}

// Writes the trace, the events and the run's page, all from the events.
export async function report(record: SessionRecord, events: HostEvent[], model: string): Promise<void> {
  const recorder = startRecorder();
  const traceId = toTrace(events, recorder.tracer);
  const traceFile = await recorder.save();
  const file = await saveSession(record, toMarkdown(record.session, events, { traceId, model, ...(record.status === "network_test" ? {} : { status: record.status }), rows: record.rows }), events);
  const { idle, totals, proposals } = readEvents(events);
  console.log(`\nStop reason: ${idle?.stop_reason}\nCheck: ${record.status}. ${record.why}`);
  for (const row of record.rows) console.log(`  ${row.invoice} | ${row.verdict} | ${row.reason}`);
  for (const f of record.failures) console.log(`  PROBLEM ${f.invoice}: ${f.problem}`);
  if (totals) console.log(`Cost: $${totals.cost_usd.toFixed(5)} of $${totals.budget_usd}, ${totals.turns} turns, ${totals.active_seconds.toFixed(0)} working seconds`);
  const waiting = proposals.filter((p) => !p.answer).length;
  if (waiting) console.log(`\n${waiting} proposals wait for you. Answer them with:\n  npm run approvals -- --session ${record.session}`);
  console.log(`\nRun record: ${file}\nTrace: ${traceFile}`);
}

if (import.meta.main) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
