import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { answerProposals } from "../src/approvals.ts";
import { approvalList, type SessionRecord } from "../src/record.ts";
import { toMarkdown, toTrace } from "../src/report.ts";
import { type HostEvent, readDecisions, readEvents } from "../src/triage/events.ts";
import { type Finished, review } from "../src/triage/review.ts";
import { pageTasks } from "../src/triage/tasks.ts";
import { startRecorder } from "../src/trace.ts";
import { fakeSession, rightRows, seedFacts } from "./fake.ts";

const open = seedFacts("karachi-foods");
const right = rightRows(open);
const matches = right.filter((r) => r.verdict === "match").map((r) => r.invoice);
async function runToEnd(model: Parameters<typeof fakeSession>[0], stop?: string) {
  const s = fakeSession(model, stop);
  s.run("the pages");
  const events: HostEvent[] = s.stored;
  // What the portal does each time the session stands still.
  for (let i = 0; i < 10; i++) {
    const move = review(open, events);
    if ("done" in move) return { s, events, record: { session: "sesn_ab", company: "karachi-foods" as const, ...(move.done as Finished) } };
    if ("paused" in move) throw new Error("paused");
    for (const event of move.send) await s.host.sendEvent("sesn_ab", event);
  }
  throw new Error("the review never ended");
}

describe("the tasks", () => {
  it("cover every open paper once, each page starting where the last one ended", () => {
    const tasks = pageTasks(open);
    const numbers = [...open.keys()];
    expect(tasks).toHaveLength(Math.ceil(numbers.length / 3));
    expect(tasks[0]).toContain("after null");
    expect(tasks[1]).toContain(`after "${numbers[2]}"`);
  });
});

describe("the check of a finished session", () => {
  it("accepts a right triage and leaves the matches for a person", async () => {
    const { s, record } = await runToEnd(() => ({ rows: right, propose: matches }));
    expect(record).toMatchObject({ status: "accepted", failures: [] });
    expect(s.sent).toEqual([]);
  });
  it("turns down a match the numbers don't support, and refuses its proposal without asking anyone", async () => {
    const { s, record } = await runToEnd(() => ({ rows: right.map((r) => ({ ...r, verdict: "match" as const, reason: "all agrees" })), propose: [...matches, "INV-KF-1013"] }));
    expect(record.rows.find((r) => r.invoice === "INV-KF-1013")!.verdict).toBe("mismatch");
    expect(s.sent).toMatchObject([{ type: "user.tool_confirmation", result: "deny" }]);
  });
  it("sends a skipped paper back, and takes the correction", async () => {
    const { s, record } = await runToEnd((text) => (text.startsWith("Your triage") ? { rows: [right[4]!] } : { rows: right.filter((_, i) => i !== 4), propose: matches }));
    expect(s.sent[0].text).toContain(right[4]!.invoice);
    expect(record.status).toBe("accepted");
  });
  it("gives up after 2 corrections, saves it as needs_review and refuses every proposal", async () => {
    const { s, record } = await runToEnd((text) => (text.startsWith("Your triage") ? {} : { rows: right.slice(1), propose: matches }));
    expect(record).toMatchObject({ status: "needs_review", failures: [{ invoice: right[0]!.invoice, status: "pending" }] });
    expect(s.sent.filter((e) => e.type === "user.message")).toHaveLength(2);
    expect(s.sent.filter((e) => e.result === "deny")).toHaveLength(matches.length);
  });
  it("sends back a paper that went to a person for a reason the numbers don't show", async () => {
    const wrong = right.map((r) => (r.invoice === "INV-KF-1006" ? { ...r, verdict: "needs a person" as const, reason_code: "duplicate" as const, amount: null, reason: "a copy" } : r));
    const { s, record } = await runToEnd((text) => (text.startsWith("Your triage") ? { rows: right.filter((r) => r.invoice === "INV-KF-1006") } : { rows: wrong, propose: matches }));
    expect(s.sent[0].text).toMatch(/INV-KF-1006: it is sent to a person as duplicate, but the numbers don't show that/);
    expect(record.status).toBe("accepted");
  });
  it("sees a paper that was listed twice, and one of another company", async () => {
    expect((await runToEnd(() => ({ rows: [...right, right[0]!], propose: matches }))).s.sent[0].text).toContain("listed 2 times");
    expect((await runToEnd(() => ({ rows: [...right, { invoice: "INV-LT-2001", verdict: "match", reason_code: "agrees", amount: 1, reason: "x" }], propose: matches }))).record.status).toBe("needs_review");
  });
  it("reminds once about matches that were not proposed", async () => {
    const { s, record } = await runToEnd((text) => (text.startsWith("These papers") ? { propose: matches.slice(1) } : { rows: right, propose: matches.slice(0, 1) }));
    expect(s.sent).toHaveLength(1);
    expect(record.why).not.toContain("Not proposed");
  });
  it("sends no new work to a session that stopped at its budget", async () => {
    const { s, record } = await runToEnd(() => ({ rows: right.slice(0, 3) }), "budget_reached");
    expect(s.sent).toEqual([]);
    expect(record.status).toBe("needs_review");
    expect(record.why).toContain("budget_reached");
  });
  it("waits for a sign-in, and judges nothing, when the credential ended", () => {
    const s = fakeSession(() => ({ rows: right.slice(0, 8) }), "credential_ended");
    s.run("the pages");
    expect(review(open, s.stored)).toHaveProperty("paused");
  });
  it("does not trust text that is not the agreed JSON", () => {
    expect(readDecisions('Sure! [{"invoice":"A","verdict":"pay it","reason":"x"}]')).toEqual([]);
    expect(readDecisions("no json")).toEqual([]);
    // From a real run: one good decision, one the model broke off.
    expect(readDecisions('[{"invoice":"A","verdict":"match","reason_code":"agrees","amount":5,"reason":"x"} ,{"invoice","verdict":"needs ..."}]')).toEqual([{ invoice: "A", verdict: "match", reason_code: "agrees", amount: 5, reason: "x" }]);
  });
});

describe("the morning", () => {
  const morning = async () => {
    const { s, events, record } = await runToEnd(() => ({ rows: right, propose: matches }));
    const file = join(await mkdtemp(join(tmpdir(), "lsiw-")), "approvals.csv");
    return { s, record, file, list: approvalList("karachi-foods", file), proposals: readEvents(events).proposals };
  };
  it("writes a row only for a yes, and tells the host each answer", async () => {
    const m = await morning();
    const done = await answerProposals({ ...m, host: m.s.host, open, ask: async (p) => (p.invoice === matches[0] ? "allow" : "deny") });
    expect(done).toEqual({ approved: [matches[0]], rejected: matches.slice(1) });
    expect((await readFile(m.file, "utf8")).trim().split("\n")).toHaveLength(2);
    expect(m.s.sent).toHaveLength(matches.length);
  });
  it("changes nothing when nobody answers", async () => {
    const m = await morning();
    expect(await answerProposals({ ...m, host: m.s.host, open, ask: async () => undefined })).toEqual({ approved: [], rejected: [] });
    expect(m.s.sent).toEqual([]);
  });
  it("asks nobody about a triage that did not pass, or an invoice approved before", async () => {
    const m = await morning();
    const ask = async () => { throw new Error("a person was asked"); };
    const record: SessionRecord = { ...m.record, status: "needs_review" };
    expect((await answerProposals({ ...m, record, host: m.s.host, open, ask })).approved).toEqual([]);
    const n = await morning();
    await n.list.add({ invoice: matches[0]!, reason: "x" }, "sesn_before");
    await answerProposals({ ...n, host: n.s.host, open, proposals: n.proposals.slice(0, 1), ask });
    expect(n.s.sent[0]).toMatchObject({ result: "deny" });
  });
});

describe("the run record", () => {
  it("is written from the events alone, with no supplier text in the trace", async () => {
    const { events, record } = await runToEnd(() => ({ rows: right, propose: matches }));
    const recorder = startRecorder();
    const traceId = toTrace(events, recorder.tracer);
    const page = toMarkdown("sesn_ab", events, { traceId, model: "m", status: record.status, rows: record.rows });
    expect(page).toContain("Company: karachi-foods");
    expect(page).toContain("`requires_action`");
    expect(page).toContain("of a budget of $0.05");
    expect(recorder.spans().map((s) => s.name)).toContain("execute_tool propose_ready_to_pay");
    expect(JSON.stringify(recorder.spans().map((s) => s.attributes))).not.toContain("all agrees");
  });
});
