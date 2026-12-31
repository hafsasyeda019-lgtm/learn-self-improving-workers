// Part II, step 06: a person's run from the portal, and the record of it. Two companies, two
// people in the first one, and everybody tries to reach everybody else's runs.
import { exports } from "cloudflare:workers";
import { beforeAll, describe, expect, it } from "vitest";
import { AP_TOOL_NAMES } from "../../src/ap";
import { addMember, authDb, BASE, connectUser, mcpRequest, portalBasic, rpcAs, type Connected } from "../helpers";

const KEY = "test-only-portal-key-not-used-anywhere-else";
const claims = (token: string) => JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
const refresh = (token: string, secret?: string) =>
  exports.default.fetch(new Request(`${BASE}/api/auth/oauth2/token`, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", ...portalBasic(secret) },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: token, resource: `${BASE}/mcp` }),
  }));
const api = (method: string, path: string, o: { session?: string; ticket?: string; key?: string; body?: unknown } = {}) =>
  exports.default.fetch(new Request(`${BASE}/portal/runs${path}`, {
    method,
    headers: { Authorization: `Bearer ${o.key ?? KEY}`, ...(o.session ? { "X-Portal-Session": o.session } : {}), ...(o.ticket ? { "X-Run-Ticket": o.ticket } : {}) },
    ...(o.body ? { body: JSON.stringify(o.body) } : {}),
  }));
const newRun = () => ({ run_id: crypto.randomUUID(), session_id: `sesn_${crypto.randomUUID().replaceAll("-", "")}`, total: 14 });
const change = { attempts: [], status: "passed", checked: 14, turns: 30, cost_usd: 0.02, note: "done", papers: [{ verdict: "match", reason_code: "agrees", invoice: "INV-1", purchase_order: "PO-KF-101", lines: [{ sku: "SALT-1KG", quantity: 2, unit_price: 60, order_price: 60, received: 2, billed_before: 0 }], reason: "ok", amount: 120, proposed: true }] };

interface Person extends Connected { session: string }
// A portal sign-in: a row in the shared sign-in database with one active company.
async function signIn(c: Connected, orgId = c.orgId, expiresAt = new Date(Date.now() + 3_600_000)): Promise<string> {
  const token = crypto.randomUUID();
  const now = new Date().toISOString();
  await authDb().prepare(`INSERT INTO session (id, expiresAt, token, createdAt, updatedAt, userId, activeOrganizationId) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .bind(crypto.randomUUID(), expiresAt.toISOString(), token, now, now, c.userId, orgId).run();
  return token;
}
let ana: Person, bilal: Person, luis: Person;
beforeAll(async () => {
  const [a, b, l] = [await connectUser({ name: "Ana", portal: true }), await connectUser({ name: "Bilal", portal: true }), await connectUser({ name: "Luis", portal: true })];
  await addMember(a.orgId, b.userId, "admin");
  ana = { ...a, session: await signIn(a) };
  bilal = { ...b, orgId: a.orgId, session: await signIn(b, a.orgId) };
  luis = { ...l, session: await signIn(l) };
});

describe("the person's own token", () => {
  it("names the person and one company, opens ap:read only, and lives 10 minutes", () => {
    const c = claims(ana.token);
    expect(c).toMatchObject({ sub: ana.userId, org_id: ana.orgId });
    expect(c.scope.split(" ").sort()).toEqual(["ap:read", "offline_access", "openid"]);
    expect(c.exp - c.iat).toBe(600);
  });
  it("sees the four read-only tools and nothing else", async () => {
    const { tools } = (await rpcAs(ana.token, "tools/list")).result;
    expect(tools.map((t: any) => t.name).sort()).toEqual([...AP_TOOL_NAMES].sort());
  });
  it("renews with the portal's secret, for the same person and company, and not without it", async () => {
    const own = await connectUser({ portal: true });
    expect((await refresh(own.refreshToken!, "wrong")).status).toBe(401);
    const next = await (await refresh(own.refreshToken!)).json<any>();
    expect(claims(next.access_token)).toMatchObject({ sub: own.userId, org_id: own.orgId });
    expect(next.refresh_token).not.toBe(own.refreshToken);
    // A used refresh token is dead.
    expect((await refresh(own.refreshToken!)).status).toBe(400);
  });
  it("stops at once when the person leaves the company", async () => {
    const gone = await connectUser({ portal: true });
    await authDb().prepare("DELETE FROM member WHERE userId = ?").bind(gone.userId).run();
    expect((await exports.default.fetch(mcpRequest(gone.token, "tools/list"))).status).toBe(403);
  });
});

describe("the record of a run", () => {
  it("needs the portal's key and a signed-in person, both", async () => {
    expect((await api("GET", "", { key: "wrong", session: ana.session })).status).toBe(401);
    expect((await api("GET", "")).status).toBe(403);
    expect((await api("GET", "", { session: "made-up" })).status).toBe(403);
    expect((await api("GET", "", { session: await signIn(ana, ana.orgId, new Date(Date.now() - 1000)) })).status).toBe(403);
    // A sign-in whose active company is one the person is not in.
    expect((await api("GET", "", { session: await signIn(luis, ana.orgId) })).status).toBe(403);
  });
  it("belongs to the person who started it: not to a colleague, not to another company", async () => {
    const run = newRun();
    expect((await api("POST", "", { session: ana.session, body: run })).status).toBe(201);
    expect((await api("POST", "", { session: ana.session, body: newRun() })).status).toBe(409); // one open run
    for (const [who, status, count] of [[ana, 200, 1], [bilal, 404, 0], [luis, 404, 0]] as const) {
      expect((await api("GET", `/${run.run_id}`, { session: who.session })).status).toBe(status);
      expect((await (await api("GET", "", { session: who.session })).json<any>()).runs).toHaveLength(count);
    }
  });
  it("refuses a company, a person or a vault in the request", async () => {
    for (const extra of [{ org_id: ana.orgId }, { user_id: ana.userId }, { vault_id: "vlt_x" }]) {
      expect((await api("POST", "", { session: luis.session, body: { ...newRun(), ...extra } })).status).toBe(400);
    }
  });
  it("is updated only with its own sealed ticket, and never after it has ended", async () => {
    const [mine, theirs] = [newRun(), newRun()];
    const { ticket } = await (await api("POST", "", { session: bilal.session, body: mine })).json<any>();
    const other = await (await api("POST", "", { session: luis.session, body: theirs })).json<any>();
    expect((await api("PATCH", `/${mine.run_id}`, { body: change, session: bilal.session })).status).toBe(403);
    expect((await api("PATCH", `/${mine.run_id}`, { body: change, ticket: other.ticket })).status).toBe(403);
    const forged = `${btoa(JSON.stringify([mine.run_id, luis.orgId, luis.userId]))}.${ticket.split(".")[1]}`;
    expect((await api("PATCH", `/${mine.run_id}`, { body: change, ticket: forged })).status).toBe(403);
    // Only a decision that fits the shared schema is stored.
    const [paper] = change.papers;
    for (const bad of [{ ...paper, reason_code: "duplicate" }, { ...paper, reason_code: "fine" }, { ...paper, amount: null }, { ...paper, lines: undefined }, { ...paper, note: "x" }]) {
      expect((await api("PATCH", `/${mine.run_id}`, { body: { ...change, papers: [bad] }, ticket })).status).toBe(400);
    }
    expect(await (await api("PATCH", `/${mine.run_id}`, { body: change, ticket })).json()).toEqual({ ok: true, member: true });
    expect((await api("PATCH", `/${mine.run_id}`, { body: change, ticket })).status).toBe(409);
    expect(await (await api("GET", `/${mine.run_id}`, { session: bilal.session })).json()).toMatchObject({ status: "passed", checked: 14, papers: change.papers });
  });
});
