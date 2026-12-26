import { createRequire } from "node:module";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { senderKey, sign } from "../src/webhook.ts";
import { Browser, pretendModel, type Someone, type Stack, startStack, URLS } from "./stack.ts";

// Work that starts with nobody there, on the real connector, host and portal, with a pretend model.
const { Client } = createRequire(join(import.meta.dirname, "..", "..", "connector", "package.json"))("pg") as { Client: new (o: object) => { connect(): Promise<void>; end(): Promise<void>; query(sql: string, params?: unknown[]): Promise<{ rows: any[] }> } };
let model: Awaited<ReturnType<typeof pretendModel>>;
let stack: Stack;
let neon: InstanceType<typeof Client>;
const browsers = new Map<string, Browser>();
const who = (short: string): Someone => stack.people.find((p) => p.short === short)!;
const at = (short: string) => browsers.get(short)!;
// An invoice of this test alone, so the 30-day memory of an earlier test run can't be in the way.
const NUMBER = `INV-KF-${Date.now()}`;

interface Run {
  run_id: string; session_id: string | null; status: string; started_by: string; total: number; checked: number; note: string;
  attempts: { attempt: number; passed: boolean; problems: string[] }[]; papers: { invoice: string }[];
}
const list = async (short: string) => ((await (await at(short).get("/api/runs")).json()) as { runs: Run[] }).runs;
const rowsOf = async (short: string) => (await neon.query("SELECT run_id::text, session_id, status, started_by, note, turns FROM runs WHERE user_id = $1 ORDER BY started_at", [who(short).id])).rows;
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function finished(short: string, count: number): Promise<Run> {
  for (let i = 0; i < 160; i++) {
    const runs = await list(short);
    if (runs.length > count) throw new Error(`${short} has ${runs.length} runs, not ${count}.`);
    if (runs.length === count && runs[0]!.status !== "running") return (await (await at(short).get(`/api/runs/${runs[0]!.run_id}`)).json()) as Run;
    await pause(1000);
  }
  throw new Error(`${short}'s run number ${count} did not finish.\n${stack.logs.join("").slice(-2500)}`);
}
async function turnOn(short: string): Promise<string | null> {
  const start = await at(short).post("/api/automatic/on", {});
  expect(start.status).toBe(201);
  return (await at(short).fetch(await at(short).allow(((await start.json()) as { url: string }).url, who(short)))).headers.get("location");
}
const automatic = async (short: string) => (await (await at(short).get("/api/automatic")).json()) as { state: string; by: string | null; mine: boolean };
async function webhook(o: { id: string; invoice?: string; company?: string; sender?: string; signature?: string }) {
  const sender = o.sender ?? "karachi-foods-suppliers";
  const body = JSON.stringify({ id: o.id, company: o.company ?? "karachi-foods", invoice: o.invoice ?? NUMBER });
  const stamp = String(Math.floor(Date.now() / 1000));
  const signature = o.signature ?? (await sign(await senderKey(stack.secrets.portal.WEBHOOK_SIGNING_SECRET!, sender), stamp, body));
  const response = await fetch(`${URLS.portal}/webhooks/invoice`, { method: "POST", body, headers: { "x-stockroom-sender": sender, "x-stockroom-timestamp": stamp, "x-stockroom-signature": signature } });
  return { status: response.status, ...((await response.json()) as { result?: string; error?: string }) };
}
// The clock rings. `time` is the moment it says it is.
const ring = async (time: number) => expect((await fetch(`${URLS.portal}/cdn-cgi/local/scheduled?time=${time}&cron=*/15+*+*+*+*`)).status).toBe(200);
const total = (n: number) => neon.query("UPDATE supplier_invoices SET total = $1 WHERE org_id = 'karachi-foods' AND invoice_number = $2", [n, NUMBER]);

beforeAll(async () => {
  model = await pretendModel();
  stack = await startStack(model.url);
  neon = new Client({ connectionString: stack.secrets.connector.DATABASE_URL });
  await neon.connect();
  await neon.query(`INSERT INTO supplier_invoices (org_id, supplier_id, invoice_number, invoice_date, total)
    SELECT 'karachi-foods', min(supplier_id), $1, '2026-12-20', 50000 FROM suppliers WHERE org_id = 'karachi-foods'`, [NUMBER]);
  for (const short of ["kf-clerk", "kf-manager", "lt-clerk"]) {
    const browser = new Browser();
    expect((await browser.post("/api/auth/sign-in/email", { email: who(short).email, password: who(short).password })).status).toBe(200);
    browsers.set(short, browser);
  }
});
afterAll(async () => {
  // Only what this test made.
  await neon?.query("DELETE FROM invoice_events WHERE org_id = 'karachi-foods' AND invoice = $1", [NUMBER]);
  await neon?.query("DELETE FROM supplier_invoices WHERE org_id = 'karachi-foods' AND invoice_number = $1", [NUMBER]);
  await neon?.end();
  stack?.stop();
  model?.close();
});

describe("a webhook", () => {
  it("starts nothing before a person has turned automatic runs on", async () => {
    expect(await webhook({ id: "early" })).toEqual({ status: 202, result: "not_started" });
    expect((await automatic("kf-clerk")).state).toBe("off");
  });
  it("is refused with a bad signature, or when it names a company the sender doesn't belong to", async () => {
    expect(await turnOn("kf-clerk")).toBe("/");
    expect(await turnOn("lt-clerk")).toBe("/");
    expect(await automatic("kf-manager")).toMatchObject({ state: "on", mine: false });
    expect(await turnOn("kf-manager")).toMatch(/^\/\?problem=A%20colleague/);

    expect((await webhook({ id: "bad", signature: "0".repeat(64) })).status).toBe(401);
    expect((await webhook({ id: "cross", company: "lahore-traders" })).status).toBe(403);
    expect((await webhook({ id: "cross", sender: "lahore-traders-suppliers" })).status).toBe(403);
    // Its own company, but the other company's invoice.
    expect((await webhook({ id: "cross", company: "lahore-traders", sender: "lahore-traders-suppliers" })).status).toBe(404);
    await pause(4000);
    for (const short of ["kf-clerk", "lt-clerk"]) expect(await list(short)).toEqual([]);
    expect(model.asked).toEqual([]);
  });
  it("starts one run for that one invoice, and a duplicate starts none", async () => {
    expect(await webhook({ id: "m1" })).toEqual({ status: 202, result: "queued" });
    expect(await webhook({ id: "m1" })).toEqual({ status: 200, result: "duplicate" });
    expect(await webhook({ id: "m2" })).toEqual({ status: 200, result: "duplicate" });
    const run = await finished("kf-clerk", 1);
    expect(run).toMatchObject({ status: "passed", started_by: "webhook", total: 1, checked: 1, attempts: [{ attempt: 1, passed: true, problems: [] }] });
    expect(run.papers.map((p) => p.invoice)).toEqual([NUMBER]);
    const { session, events } = await stack.client.read(run.session_id!);
    expect(session).toMatchObject({ company: "karachi-foods", person: who("kf-clerk").id, closed: true });
    expect(events[0]).toMatchObject({ type: "session.created" });
    expect(JSON.stringify(run)).not.toContain("vlt_");
  });
});

describe("the outer loop", () => {
  it("sends back what was wrong, and passes when the correction is right", async () => {
    model.mood.now = "careless";
    await total(45_000); // the supplier corrected it, under the old id
    expect((await webhook({ id: "m1" })).result).toBe("queued");
    const run = await finished("kf-clerk", 2);
    expect(run.status).toBe("passed");
    expect(run.attempts).toMatchObject([{ attempt: 1, passed: false, problems: [`${NUMBER}: it is open, but it has no decision`] }, { attempt: 2, passed: true, problems: [] }]);
    // The feedback went to the same session, and named the paper and the fault.
    const { events } = await stack.client.read(run.session_id!);
    expect(events.filter((e) => e.type === "user.message").map((e) => String(e.text)).join("\n")).toContain(`- ${NUMBER}: it is open, but it has no decision`);
  });
  it("stops by itself after my 2 corrections, as failed, with the reason", async () => {
    model.mood.now = "hopeless";
    await total(44_000);
    expect((await webhook({ id: "m3" })).result).toBe("queued");
    const run = await finished("kf-clerk", 3);
    model.mood.now = "good";
    expect(run.status).toBe("failed");
    expect(run.attempts.map((a) => [a.attempt, a.passed])).toEqual([[1, false], [2, false], [3, false]]);
    expect(run.note).toMatch(/did not pass the check.*A person has to look/);
  });
});

describe("a night for both companies", () => {
  const day = Date.UTC(2027, 0, 5);
  it("gives each company one triage in its own morning, and none before it", async () => {
    // Lahore Traders' office is put in London for this test.
    await stack.signInDb("UPDATE company_schedule SET time_zone = 'Europe/London' WHERE org_id = 'lahore-traders'");
    await ring(day + 1.75 * 3_600_000); // 06:45 in Karachi
    await pause(3000);
    expect(await list("kf-clerk")).toHaveLength(3);
    for (const hours of [2, 2.25]) await ring(day + hours * 3_600_000); // 07:00 and 07:15 in Karachi, night in London
    const karachi = await finished("kf-clerk", 4);
    expect(karachi).toMatchObject({ status: "passed", started_by: "schedule" });
    expect(karachi.checked).toBe(karachi.total);
    expect(karachi.total).toBeGreaterThan(5);
    expect(await list("lt-clerk")).toEqual([]);
  }, 180_000);
  it("comes later for the company in London, and leaves the permission for the next morning", async () => {
    await ring(day + 7 * 3_600_000); // 07:00 in London, noon in Karachi
    const lahore = await finished("lt-clerk", 1);
    expect(lahore).toMatchObject({ status: "passed", started_by: "schedule" });
    expect(lahore.papers.every((p) => p.invoice.startsWith("INV-LT-"))).toBe(true);
    expect(await list("kf-clerk")).toHaveLength(4);
    // The standing permission is still there for the next morning, and a person's own run has its own vault.
    expect((await automatic("lt-clerk")).state).toBe("on");
  }, 180_000);
});

describe("when access ends", () => {
  it("refuses the removed clerk's next run before any tool call, says why, and asks them to sign in again", async () => {
    const asked = model.asked.length;
    await stack.signInDb("DELETE FROM member WHERE userId = ?", [who("lt-clerk").id]);
    await ring(Date.UTC(2027, 0, 6, 7, 0));
    let rows: Awaited<ReturnType<typeof rowsOf>> = [];
    for (let i = 0; i < 30 && rows.length < 2; i++) (await pause(1000), (rows = await rowsOf("lt-clerk")));
    // No session was made, so there was no model call and no tool call.
    expect(rows[1]).toMatchObject({ status: "failed", started_by: "schedule", session_id: null, turns: 0, note: expect.stringMatching(/refused to renew it\. Sign in again/) });
    expect(model.asked.length).toBe(asked);

    const me = await at("lt-clerk").get("/api/me");
    expect(me.status).toBe(401);
    expect(await me.json()).toMatchObject({ signInAgain: true, error: expect.stringContaining("Sign in again") });
    // Nothing more starts in their name.
    expect(await webhook({ id: "late", company: "lahore-traders", sender: "lahore-traders-suppliers", invoice: "INV-LT-1014" })).toEqual({ status: 202, result: "not_started" });
    await ring(Date.UTC(2027, 0, 7, 7, 0));
    await pause(4000);
    expect(await rowsOf("lt-clerk")).toHaveLength(2);
  });
  it("ends at once when the clerk turns it off, also in the middle of a run", async () => {
    await total(43_000);
    let open = () => {};
    model.gate.hold = new Promise((resolve) => (open = resolve));
    const asked = model.asked.length;
    expect((await webhook({ id: "m4" })).result).toBe("queued");
    while (model.asked.length === asked) await pause(100);
    expect((await at("kf-clerk").post("/api/automatic/off", {})).status).toBe(200);
    model.gate.hold = undefined;
    open();
    const run = await finished("kf-clerk", 5);
    expect(run).toMatchObject({ status: "failed", note: "Automatic runs were turned off, so the run was stopped." });
    expect((await automatic("kf-clerk")).state).toBe("off");
    expect(await webhook({ id: "m5" })).toEqual({ status: 202, result: "not_started" });
  });
});
