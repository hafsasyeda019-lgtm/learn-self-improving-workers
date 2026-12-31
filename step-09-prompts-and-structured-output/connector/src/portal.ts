// What the portal may ask of the connector about runs (ARCHITECTURE.md, rule 1: only the
// connector calls the database). Two proofs, never one:
//
//   the product   the portal's own key. Alone it opens nothing.
//   the person    their portal sign-in (X-Portal-Session). It says who they are and which company
//                 is active, and their membership is read fresh every time.
//
// Work that goes on after the person has left carries a ticket instead: it was sealed here when
// the person started the run, it is for that one run, and it can only update it.
//
// Work with nobody there (step 07) carries a standing ticket: sealed here when the person turned
// automatic runs on, for that one person and company. It counts only while the company's row in
// automatic_runs still names that person, and only while they are a member. Both are read each time.
import { env } from "cloudflare:workers";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { forTenant } from "./db";
import { sha256url } from "./portal-identity";
import { forgetEvent, InvoiceEvent, recordEvent } from "./invoice-events";
import { AutomaticRun, changeRun, getRun, insertAutomaticRun, insertRun, listRuns, NewRun, openPapers, RunChange, type Owner } from "./runs";
import { recheckEnvelope, toRole, backgroundTenant, type TenantContext, type Tier } from "./tenant";

const PREFIX = "/portal/runs";
const AUTOMATIC = "/portal/automatic";
// In the place of a run's id, so a standing ticket and a run's ticket can never stand in for each other.
const STANDING = "automatic";
const PORTAL = "portal";
const problem = (status: number, error: string) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
const bytes = (text: string) => new TextEncoder().encode(text);

async function isPortal(request: Request): Promise<boolean> {
  const key = env.PORTAL_API_KEY;
  if (!key || key.length < 32) return false;
  const [sent, wanted] = await Promise.all([sha256url(request.headers.get("Authorization") ?? ""), sha256url(`Bearer ${key}`)]);
  return timingSafeEqual(bytes(sent), bytes(wanted));
}

// The person and company behind a portal sign-in, or undefined. The company must still have them.
async function personOf(sessionToken: string | null): Promise<TenantContext | undefined> {
  if (!sessionToken) return undefined;
  const row = await env.AUTH_DB.prepare(
    `SELECT s.userId, m.organizationId AS orgId, m.role, s.expiresAt, t.tier, t.db_binding AS dbBinding
     FROM session s JOIN member m ON m.userId = s.userId AND m.organizationId = s.activeOrganizationId
     LEFT JOIN tenant t ON t.org_id = m.organizationId WHERE s.token = ? LIMIT 1`,
  ).bind(sessionToken).first<{ userId: string; orgId: string; role: string; expiresAt: string | number; tier: string | null; dbBinding: string | null }>();
  if (!row || !(new Date(row.expiresAt).getTime() > Date.now())) return undefined;
  const tier: Tier = row.tier === "enterprise" ? "enterprise" : "shared";
  return { orgId: row.orgId, userId: row.userId, role: toRole(row.role), tier, dbBinding: tier === "enterprise" ? row.dbBinding : null, clientId: PORTAL, requestId: crypto.randomUUID() };
}

// A ticket is [run, company, person] with a seal that only this Worker can make.
const Ticket = z.tuple([z.string(), z.string(), z.string()]);
async function seal(body: string, key: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", bytes(`run-ticket:${key}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", k, bytes(body)))));
}
async function makeTicket(runId: string, who: Owner, key: string): Promise<string> {
  const body = btoa(JSON.stringify([runId, who.orgId, who.userId]));
  return `${body}.${await seal(body, key)}`;
}
async function openTicket(ticket: string | null, runId: string, key: string): Promise<Owner | undefined> {
  const [body = "", sent = ""] = (ticket ?? "").split(".");
  const wanted = await seal(body, key);
  if (sent.length !== wanted.length || !timingSafeEqual(bytes(sent), bytes(wanted))) return undefined;
  const [run, orgId, userId] = Ticket.parse(JSON.parse(atob(body)));
  return run === runId ? { orgId, userId } : undefined;
}

async function serveAutomatic(request: Request, path: string, sealKey: string): Promise<Response> {
  const route = `${request.method} ${path.slice(AUTOMATIC.length)}`;
  const body = async () => request.json().catch(() => undefined);
  if (route === "POST /ticket") {
    const person = await personOf(request.headers.get("X-Portal-Session"));
    return person ? Response.json({ ticket: await makeTicket(STANDING, person, sealKey) }, { status: 201 }) : problem(403, "Sign in to the portal first.");
  }

  const who = await openTicket(request.headers.get("X-Run-Ticket"), STANDING, sealKey);
  if (!who) return problem(403, "This is not a standing ticket.");
  const requestId = z.uuid().safeParse(request.headers.get("X-Request-Id")).data ?? crypto.randomUUID();
  const envelope = { ...who, requestId };
  const check = await recheckEnvelope(env.AUTH_DB, envelope);
  if (!check.company) return problem(404, "Not found.");
  const on = await env.AUTH_DB.prepare("SELECT 1 FROM automatic_runs WHERE org_id = ? AND user_id = ? AND status = 'on'").bind(who.orgId, who.userId).first();
  const tenant = backgroundTenant(envelope, { ...check, company: check.company }, PORTAL);
  const allowed = check.role !== null && on !== null;
  console.log(JSON.stringify({ org: who.orgId, user: who.userId, requestId, method: `automatic ${route}`, allowed }));

  if (route === "POST /runs") {
    const run = AutomaticRun.safeParse(await body());
    if (!run.success) return problem(400, z.prettifyError(run.error));
    // A refusal is still written down for the company, also when the person has gone.
    if (!allowed && !("refused" in run.data)) return problem(403, "This person's automatic runs have ended.");
    const made = await forTenant(env, tenant, (tx) => insertAutomaticRun(tx, who, run.data, requestId));
    return made === "made" ? Response.json({ ticket: await makeTicket(run.data.run_id, who, sealKey) }, { status: 201 }) : problem(409, made);
  }
  if (!allowed) return problem(403, "This person's automatic runs have ended.");
  if (route === "GET /papers") return Response.json({ papers: await forTenant(env, tenant, (tx) => openPapers(tx, who.orgId)) });
  if (route === "POST /events") {
    const event = InvoiceEvent.safeParse(await body());
    if (!event.success) return problem(400, z.prettifyError(event.error));
    return Response.json({ result: await forTenant(env, tenant, (tx) => recordEvent(tx, who.orgId, event.data)) });
  }
  if (route === "POST /events/forget") {
    await forTenant(env, tenant, (tx) => forgetEvent(tx, who.orgId, requestId));
    return Response.json({ ok: true });
  }
  return problem(404, "Not found.");
}

// Returns undefined for any other path. `sealKey` seals the tickets (index.ts reads the secret).
export async function servePortal(request: Request, sealKey: string): Promise<Response | undefined> {
  const path = new URL(request.url).pathname;
  const automatic = path.startsWith(`${AUTOMATIC}/`);
  if (path !== PREFIX && !path.startsWith(`${PREFIX}/`) && !automatic) return undefined;
  if (!(await isPortal(request))) return problem(401, "Send the portal's key.");
  if (automatic) return serveAutomatic(request, path, sealKey);
  const runId = path.slice(PREFIX.length + 1);
  if (runId && !z.uuid().safeParse(runId).success) return problem(404, "Not found.");
  const body = async () => request.json().catch(() => undefined);

  if (request.method === "PATCH" && runId) {
    const who = await openTicket(request.headers.get("X-Run-Ticket"), runId, sealKey);
    if (!who) return problem(403, "This ticket is not for this run.");
    const change = RunChange.safeParse(await body());
    if (!change.success) return problem(400, z.prettifyError(change.error));
    // The person may have been removed since. Their finished work is still written down for the
    // company, but nothing goes on in their name: the portal stops the run on `member: false`.
    const envelope = { ...who, requestId: crypto.randomUUID() };
    const check = await recheckEnvelope(env.AUTH_DB, envelope);
    if (!check.company) return problem(404, "Not found.");
    const saved = await forTenant(env, backgroundTenant(envelope, { ...check, company: check.company }, PORTAL), (tx) => changeRun(tx, who, runId, change.data));
    return saved ? Response.json({ ok: true, member: check.role !== null }) : problem(409, "This run is finished.");
  }

  const person = await personOf(request.headers.get("X-Portal-Session"));
  if (!person) return problem(403, "Sign in to the portal first.");
  console.log(JSON.stringify({ org: person.orgId, user: person.userId, requestId: person.requestId, method: `runs ${request.method}` }));
  if (request.method === "GET" && !runId) return Response.json({ runs: await forTenant(env, person, (tx) => listRuns(tx, person)) });
  if (request.method === "GET") {
    const run = await forTenant(env, person, (tx) => getRun(tx, person, runId));
    return run ? Response.json(run) : problem(404, "Not found.");
  }
  if (request.method === "POST" && !runId) {
    const run = NewRun.safeParse(await body());
    if (!run.success) return problem(400, z.prettifyError(run.error));
    const made = await forTenant(env, person, (tx) => insertRun(tx, person, run.data, person.requestId));
    return made ? Response.json({ ticket: await makeTicket(run.data.run_id, person, sealKey) }, { status: 201 }) : problem(409, "You already have an open run.");
  }
  return problem(405, "Not allowed.");
}
