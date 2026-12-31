import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { answerProposals } from "../src/approvals.ts";
import { approvalList, type SessionRecord } from "../src/record.ts";
import { toMarkdown, toTrace } from "../src/report.ts";
import { type HostEvent, readEvents, readSubmitted } from "../src/triage/events.ts";
import { type Finished, review } from "../src/triage/review.ts";
import { oneTask, pageTasks } from "../src/triage/tasks.ts";
import { checkMatch, findingsFor } from "../src/triage/check-match.ts";
import { type Row, toDecision } from "../src/triage/results.ts";
import { ReasonCode, toolSchema, TriageResult } from "../../shared/triage-result.ts";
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
    const { s, record } = await runToEnd(() => ({ rows: right.map((r) => ({ ...r, verdict: "match" as const, reason_code: "agrees" as const, amount: 1, reason: "all agrees", question: null })), propose: [...matches, "INV-KF-1013"] }));
    expect(record.rows.find((r) => r.invoice === "INV-KF-1013")!.verdict).toBe("mismatch");
    expect(s.sent).toMatchObject([{ type: "user.tool_confirmation", result: "deny" }]);
  });
  it("sends a skipped paper back, and takes the correction", async () => {
    const { s, record } = await runToEnd((text) => (text.startsWith("Your triage") ? { rows: [right[4]!] } : { rows: right.filter((_, i) => i !== 4), propose: matches }));
    expect(s.sent[0].text).toContain(right[4]!.invoice);
    expect(record.status).toBe("accepted");
  });
  it("reads the right paper again in a run about one invoice", () => {
    const number = [...open.keys()][5]!;
    const one = new Map([[number, open.get(number)!]]);
    const s = fakeSession(() => ({}));
    s.run(oneTask(open, number));
    const move = review(one, s.stored);
    expect(JSON.stringify(move)).toContain(`list_open_invoices with after \\"${[...open.keys()][4]}\\" and limit 1`);
  });
  it("gives up after 2 corrections, saves it as needs_review and refuses every proposal", async () => {
    const { s, record } = await runToEnd((text) => (text.startsWith("Your triage") ? {} : { rows: right.slice(1), propose: matches }));
    expect(record).toMatchObject({ status: "needs_review", failures: [{ invoice: right[0]!.invoice, status: "pending" }] });
    expect(s.sent.filter((e) => e.type === "user.message")).toHaveLength(2);
    expect(s.sent.filter((e) => e.result === "deny")).toHaveLength(matches.length);
  });
  it("sends back a paper that went to a person for a reason the numbers don't show", async () => {
    const wrong = right.map((r) => (r.invoice === "INV-KF-1006" ? { ...r, verdict: "needs a person" as const, reason_code: "duplicate" as const, amount: null, reason: "a copy", question: "Is it a copy?" } : r));
    const { s, record } = await runToEnd((text) => (text.startsWith("Your triage") ? { rows: right.filter((r) => r.invoice === "INV-KF-1006") } : { rows: wrong, propose: matches }));
    expect(s.sent[0].text).toMatch(/INV-KF-1006: it is sent to a person as duplicate, but the numbers don't show that/);
    expect(record.status).toBe("accepted");
  });
  it("sees a paper that was listed twice, and one of another company", async () => {
    expect((await runToEnd(() => ({ rows: [...right, right[0]!], propose: matches }))).s.sent[0].text).toContain("listed 2 times");
    expect((await runToEnd(() => ({ rows: [...right, { ...right[0]!, invoice: "INV-LT-2001" }], propose: matches }))).record.status).toBe("needs_review");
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
  it("takes no decision from plain text, only from submit_triage", () => {
    const s = fakeSession(() => ({}));
    s.stored.push({ n: 99, id: "evt_99", type: "agent.message", at: "", text: JSON.stringify(right.map(toDecision)) });
    expect(readEvents(s.stored).rows).toEqual([]);
  });
});

describe("the form", () => {
  const good = toDecision(right.find((r) => r.invoice === "INV-KF-1001")!);
  const person = toDecision(right.find((r) => r.verdict === "needs a person")!);
  it("gives the tool the same shape as the check, with no field left open", () => {
    const schema = JSON.stringify(toolSchema(TriageResult));
    for (const code of ReasonCode.options) expect(schema).toContain(`"${code}"`);
    expect(ReasonCode.options).toHaveLength(12);
    expect(schema).not.toMatch(/maxLength|minItems|oneOf|"additionalProperties":true/);
    const objects = (v: any): any[] => (v && typeof v === "object" ? [...(v.type === "object" ? [v] : []), ...Object.values(v).flatMap(objects)] : []);
    for (const o of objects(toolSchema(TriageResult))) {
      expect(o.additionalProperties).toBe(false);
      expect([...o.required].sort()).toEqual(Object.keys(o.properties).sort());
    }
  });
  it.each<[string, object]>([
    ["a code that is not on the list", { ...good, reason_code: "looks_fine" }],
    ["a code of another verdict", { ...good, reason_code: "duplicate" }],
    ["a missing amount", { ...good, amount: undefined }],
    ["an amount as text", { ...good, amount: "208000" }],
    ["an extra field", { ...good, approved_by: "the manager" }],
    ["needs a person without a question", { ...person, question: undefined }],
  ])("refuses %s, and keeps the good decision beside it", (_what, bad) => {
    const other = { ...good, invoice: "INV-KF-1002" };
    const read = readSubmitted({ results: [bad, other] });
    expect(read.rows.map((r) => r.invoice)).toEqual(["INV-KF-1002"]);
    expect([...read.unreadable.keys()]).toEqual([(bad as { invoice: string }).invoice]);
  });
  it("reads nothing from something that is no form at all", () => {
    for (const input of [undefined, "pay it", {}, { results: "x" }, { results: [] }]) expect(readSubmitted(input).rows).toEqual([]);
  });
  it("sends a malformed decision back and names the field", async () => {
    const all = right.map(toDecision);
    const { s, record } = await runToEnd((text) => (text.startsWith("Your triage") ? { rows: right.slice(0, 1) } : { submit: { results: [{ ...all[0]!, reason_code: "fine" }, ...all.slice(1)] }, propose: matches }));
    expect(s.sent[0].text).toMatch(new RegExp(`${right[0]!.invoice}: your decision did not fit the form: reason_code`));
    expect(record.status).toBe("accepted");
  });
});

describe("the evidence", () => {
  const at = right.findIndex((r) => r.invoice === "INV-KF-1001");
  const cite = (change: (r: Row) => Row) => runToEnd((text) => (text.startsWith("Your triage") ? { rows: [right[at]!] } : { rows: right.map((r, i) => (i === at ? change(r) : r)), propose: matches }));
  it.each<[string, (r: Row) => Row, RegExp]>([
    ["a false quantity received", (r) => ({ ...r, lines: r.lines.map((l) => ({ ...l, received: 999 })) }), /received is \d+, not 999/],
    ["a false price on the order", (r) => ({ ...r, lines: r.lines.map((l) => ({ ...l, order_price: 1 })) }), /order_price is \d+, not 1/],
    ["a line the bill doesn't have", (r) => ({ ...r, lines: [...r.lines, { ...r.lines[0]!, sku: "GOLD-1KG" }] }), /no such line/],
    ["the same line twice", (r) => ({ ...r, lines: [r.lines[0]!, ...r.lines] }), /no such line/],
    ["no line at all", (r) => ({ ...r, lines: [] }), /did not cite the line/],
    ["another order of the same company", (r) => ({ ...r, purchase_order: "PO-KF-102" }), /you cite order PO-KF-102/],
  ])("refuses %s, though the verdict is right", async (_what, change, message) => {
    const { s, record } = await cite(change);
    expect(s.sent[0].text).toMatch(message);
    expect(s.sent[0].text).toContain("limit 1");
    expect(record.status).toBe("accepted");
  });
  it("refuses a line of another company's order, and says nothing about that order", async () => {
    const theirs = rightRows(seedFacts("lahore-traders")).find((r) => r.verdict === "match")!;
    const { s } = await cite((r) => ({ ...r, purchase_order: theirs.purchase_order, lines: theirs.lines }));
    expect(s.sent[0].text).toMatch(/you cite order PO-LT-\d+, but this paper's order in the records is PO-KF-/);
    const never = await runToEnd((text) => (text.startsWith("Your triage") ? {} : { rows: right.map((r, i) => (i === at ? { ...r, purchase_order: theirs.purchase_order, lines: theirs.lines } : r)), propose: matches }));
    expect(never.record.status).toBe("needs_review");
    expect(never.s.sent.filter((e) => e.result === "deny")).toHaveLength(matches.length);
  });
});

describe("unclear_item", () => {
  const [number, seen] = [...open].find(([n]) => n === "INV-KF-1001")!;
  const verdictFor = (sku: string, name_incomplete: boolean) => findingsFor({ ...seen.paper, lines: seen.paper.lines.map((l) => ({ ...l, sku, order_price: null, received: null, name_incomplete })) }, seen.order);
  it("is for a name that is only the beginning of an item's name", () => {
    expect(verdictFor("RICE", true)).toMatchObject({ verdict: "needs a person", code: "unclear_item", amount: null });
  });
  it("is not for a full name that was never ordered", () => {
    expect(verdictFor("TEA-1KG", false)).toMatchObject({ verdict: "needs a person", code: "not_on_order" });
  });
  it("turns a guess of the model down, with a question for the clerk", () => {
    const paper = { ...seen.paper, lines: seen.paper.lines.map((l) => ({ ...l, sku: "RICE", name_incomplete: true })) };
    const row = checkMatch(right.find((r) => r.invoice === number)!, paper, seen.order);
    expect(row).toMatchObject({ verdict: "needs a person", reason_code: "unclear_item", amount: null });
    expect(toDecision(row)).toHaveProperty("question", expect.stringContaining("RICE"));
    // The right label with a code that is close: the clerk must not read about the wrong problem.
    const near = checkMatch({ ...row, reason_code: "not_on_order", reason: "the item is not on the order", question: "Is it on another order?" }, paper, seen.order);
    expect(near.reason_code).toBe("unclear_item");
    expect(near.question).toContain("only a part of an item's name");
    expect(near.reason).not.toContain("not on the order");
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
