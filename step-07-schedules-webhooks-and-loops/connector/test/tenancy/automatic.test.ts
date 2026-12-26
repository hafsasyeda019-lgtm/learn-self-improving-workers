// Part II, step 07: work with nobody there. The standing ticket, the memory for repeated webhooks,
// and what happens to all of it when the person leaves.
import { exports } from "cloudflare:workers";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addMember, authDb, BASE, connectUser, mcpRequest, ownerTx, portalBasic, type Connected } from "../helpers";

const KEY = "test-only-portal-key-not-used-anywhere-else";
const owner = (sql: string, params: unknown[]) => ownerTx(String(params[0]), (tx) => tx.query<any>(sql, params));
const api = (method: string, path: string, o: { session?: string; ticket?: string; request?: string; body?: unknown; key?: string } = {}) =>
  exports.default.fetch(new Request(`${BASE}/portal/${path}`, {
    method,
    headers: { Authorization: `Bearer ${o.key ?? KEY}`, ...(o.session ? { "X-Portal-Session": o.session } : {}), ...(o.ticket ? { "X-Run-Ticket": o.ticket } : {}), ...(o.request ? { "X-Request-Id": o.request } : {}) },
    ...(o.body ? { body: JSON.stringify(o.body) } : {}),
  }));
async function signIn(c: Connected): Promise<string> {
  const [token, now] = [crypto.randomUUID(), new Date().toISOString()];
  await authDb().prepare("INSERT INTO session (id, expiresAt, token, createdAt, updatedAt, userId, activeOrganizationId) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(crypto.randomUUID(), new Date(Date.now() + 3_600_000).toISOString(), token, now, now, c.userId, c.orgId).run();
  return token;
}
interface Person extends Connected { session: string; ticket: string }
const turnOn = (c: Connected) => authDb().prepare("INSERT OR REPLACE INTO automatic_runs (org_id, user_id, vault_id) VALUES (?, ?, 'vlt_test')").bind(c.orgId, c.userId).run();
async function person(name: string): Promise<Person> {
  const c = await connectUser({ name, portal: true });
  const session = await signIn(c);
  await turnOn(c);
  return { ...c, session, ticket: (await (await api("POST", "automatic/ticket", { session })).json<any>()).ticket };
}
// One open invoice, with no order, for a company of this test only.
async function invoice(orgId: string, number: string, total: number) {
  const [s] = await owner("INSERT INTO suppliers (org_id, name) VALUES ($1, $2) RETURNING supplier_id", [orgId, `Supplier ${number}`]);
  await owner("INSERT INTO supplier_invoices (org_id, supplier_id, invoice_number, invoice_date, total) VALUES ($1, $2, $3, '2026-12-20', $4)", [orgId, s.supplier_id, number, total]);
}
const event = async (p: Person, id: string, number: string) =>
  (await (await api("POST", "automatic/events", { ticket: p.ticket, body: { request_id: crypto.randomUUID(), event_id: id, invoice: number } })).json<any>()).result;

let ana: Person, luis: Person;
beforeAll(async () => {
  [ana, luis] = [await person("Ana"), await person("Luis")];
  await invoice(ana.orgId, "INV-AA-900", 50_000);
  await invoice(luis.orgId, "INV-LL-900", 50_000);
});
afterAll(async () => {
  for (const org of [ana?.orgId, luis?.orgId]) if (org) for (const table of ["invoice_events", "supplier_invoices", "suppliers"]) await owner(`DELETE FROM ${table} WHERE org_id = $1`, [org]);
});

describe("my design call: which messages are the same", () => {
  it("drops the same content, whatever the id says, and takes a corrected total, whatever the id says", async () => {
    expect(await event(ana, "msg-1", "INV-AA-900")).toBe("new");
    expect(await event(ana, "msg-1", "INV-AA-900")).toBe("duplicate"); // sent twice
    expect(await event(ana, "msg-2", "INV-AA-900")).toBe("duplicate"); // a new id, nothing changed
    const total = (n: number) => owner("UPDATE supplier_invoices SET total = $2 WHERE org_id = $1", [ana.orgId, n]);
    await total(45_000);
    expect(await event(ana, "msg-1", "INV-AA-900")).toBe("new"); // the old id, a corrected total
    await total(44_000);
    expect(await event(ana, "msg-3", "INV-AA-900")).toBe("new");
    // Changed and changed back: the last check was of 44,000, so this is news too.
    await total(45_000);
    expect(await event(ana, "msg-4", "INV-AA-900")).toBe("new");
  });
  it("takes one of two copies that arrive in the same moment", async () => {
    expect((await Promise.all([event(luis, "a", "INV-LL-900"), event(luis, "b", "INV-LL-900")])).sort()).toEqual(["duplicate", "new"]);
  });
  it("remembers for 30 days, and not longer", async () => {
    const age = (days: number) => owner("UPDATE invoice_events SET received_at = now() - make_interval(days => $2) WHERE org_id = $1", [luis.orgId, days]);
    await age(29);
    expect(await event(luis, "c", "INV-LL-900")).toBe("duplicate");
    await age(31);
    expect(await event(luis, "d", "INV-LL-900")).toBe("new");
    expect(await owner("SELECT event_id FROM invoice_events WHERE org_id = $1", [luis.orgId])).toEqual([{ event_id: "d" }]);
  });
  it("counts a message the inbox never got as not seen", async () => {
    await owner("DELETE FROM invoice_events WHERE org_id = $1", [luis.orgId]);
    const request = crypto.randomUUID();
    await api("POST", "automatic/events", { ticket: luis.ticket, body: { request_id: request, event_id: "e", invoice: "INV-LL-900" } });
    expect((await api("POST", "automatic/events/forget", { ticket: luis.ticket, request })).status).toBe(200);
    expect(await event(luis, "e", "INV-LL-900")).toBe("new");
  });
  it("finds only the company's own invoices", async () => {
    expect(await event(luis, "x", "INV-AA-900")).toBe("unknown");
    const { papers } = await (await api("GET", "automatic/papers", { ticket: luis.ticket })).json<any>();
    expect(papers.map((p: any) => p.paper.number)).toEqual(["INV-LL-900"]);
  });
});

describe("the standing ticket", () => {
  const run = (more = {}) => ({ run_id: crypto.randomUUID(), started_by: "webhook", session_id: `sesn_${crypto.randomUUID().replaceAll("-", "")}`, total: 1, ...more });
  it("needs the portal's key, and is neither a run's ticket nor a sign-in", async () => {
    expect((await api("GET", "automatic/papers", { ticket: ana.ticket, key: "wrong" })).status).toBe(401);
    expect((await api("GET", "automatic/papers", { session: ana.session })).status).toBe(403);
    const mine = run();
    const { ticket } = await (await api("POST", "automatic/runs", { ticket: ana.ticket, body: mine })).json<any>();
    expect((await api("GET", "automatic/papers", { ticket })).status).toBe(403);
    const change = { status: "passed", checked: 1, turns: 2, cost_usd: 0.001, note: "ok", papers: [], attempts: [{ attempt: 1, at: new Date().toISOString(), passed: false, problems: ["INV-AA-900: it is open, but it has no decision"] }] };
    expect((await api("PATCH", `runs/${mine.run_id}`, { ticket: ana.ticket, body: change })).status).toBe(403);
    expect((await api("PATCH", `runs/${mine.run_id}`, { ticket, body: change })).status).toBe(200);
    expect(await (await api("GET", `runs/${mine.run_id}`, { session: ana.session })).json()).toMatchObject({ status: "passed", started_by: "webhook", attempts: change.attempts });
  });
  it("makes one run for one message, and one open automatic run beside the person's own", async () => {
    const mine = run();
    expect((await api("POST", "automatic/runs", { ticket: ana.ticket, body: mine })).status).toBe(201);
    expect((await api("POST", "automatic/runs", { ticket: ana.ticket, body: mine })).status).toBe(201); // the lost answer, asked again
    expect((await api("POST", "automatic/runs", { ticket: ana.ticket, body: { ...run(), run_id: mine.run_id } })).status).toBe(409);
    expect((await api("POST", "automatic/runs", { ticket: ana.ticket, body: run() })).status).toBe(409);
    expect((await api("POST", "runs", { session: ana.session, body: { run_id: crypto.randomUUID(), session_id: mine.session_id, total: 1 } })).status).toBe(201);
    // A run that was lost for hours doesn't keep the next one out.
    await owner("UPDATE runs SET started_at = now() - interval '3 hours' WHERE org_id = $1 AND run_id = $2", [ana.orgId, mine.run_id]);
    expect((await api("POST", "automatic/runs", { ticket: ana.ticket, body: run() })).status).toBe(201);
  });
  it("opens nothing after automatic runs are off, or handed to a colleague", async () => {
    const p = await person("Omar");
    expect((await api("GET", "automatic/papers", { ticket: p.ticket })).status).toBe(200);
    const colleague = await connectUser({ name: "Zara", portal: true });
    await addMember(p.orgId, colleague.userId, "member");
    await turnOn({ ...colleague, orgId: p.orgId });
    expect((await api("GET", "automatic/papers", { ticket: p.ticket })).status).toBe(403);
    await authDb().prepare("DELETE FROM automatic_runs WHERE org_id = ?").bind(p.orgId).run();
    expect((await api("POST", "automatic/runs", { ticket: p.ticket, body: run() })).status).toBe(403);
  });
});

describe("a person who leaves the company", () => {
  it("gets no new token, can't use the old one, and only the refusal is written down", async () => {
    const gone = await person("Gina");
    await authDb().prepare("DELETE FROM member WHERE userId = ?").bind(gone.userId).run();
    const refresh = await exports.default.fetch(new Request(`${BASE}/api/auth/oauth2/token`, {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", ...portalBasic() },
      body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: gone.refreshToken!, resource: `${BASE}/mcp` }),
    }));
    expect(refresh.status).toBe(400);
    expect(JSON.stringify(await refresh.json())).not.toContain("access_token");
    expect((await exports.default.fetch(mcpRequest(gone.token, "tools/list"))).status).toBe(403);
    expect((await api("GET", "automatic/papers", { ticket: gone.ticket })).status).toBe(403);
    expect((await api("POST", "automatic/events", { ticket: gone.ticket, body: { request_id: crypto.randomUUID(), event_id: "z", invoice: "INV-AA-900" } })).status).toBe(403);
    const id = crypto.randomUUID();
    expect((await api("POST", "automatic/runs", { ticket: gone.ticket, body: { run_id: id, started_by: "schedule", refused: "Access has ended." } })).status).toBe(201);
    expect(await owner("SELECT status, session_id, note FROM runs WHERE run_id = $1", [id])).toEqual([{ status: "failed", session_id: null, note: "Access has ended." }]);
  });
});
