import { env } from "cloudflare:workers";
import { z } from "zod";
import type { Seen } from "../../agent/src/triage/evidence.ts";
import { Order, Paper } from "../../agent/src/triage/evidence.ts";
import { HostEvent } from "../../agent/src/triage/events.ts";

// The two services behind the portal. Each gets the product's own key for it, and nothing here
// returns or logs a secret.
export class ServiceError extends Error {
  readonly status: number;
  constructor(service: string, status: number, reason: string) {
    super(`${service} answered ${status}: ${reason}`);
    this.status = status;
  }
}
async function call(service: string, url: string, init: RequestInit): Promise<unknown> {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(30_000) });
  const json = await response.json().catch(() => undefined);
  if (!response.ok) throw new ServiceError(service, response.status, z.object({ error: z.string() }).safeParse(json).data?.error?.slice(0, 200) ?? "no reason given");
  return json;
}

// ---- The host: vaults and sessions.
const Id = z.object({ id: z.string() });
const SessionReply = z.object({ session: z.object({ status: z.enum(["running", "idle"]), stop: z.string().nullable(), turns: z.number(), usd: z.number() }), events: z.array(HostEvent) });
const toHost = (method: string, path: string, body?: unknown) =>
  call("The host", `${env.HOST_URL}${path}`, { method, headers: { authorization: `Bearer ${env.HOST_API_KEY}`, "content-type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) });
export const host = {
  createVault: async (company: string, person: string) => Id.parse(await toHost("POST", "/vaults", { company, person })).id,
  putCredential: (vault: string, credential: Record<string, unknown>) => toHost("PUT", `/vaults/${vault}/credential`, credential),
  removeCredential: (vault: string) => toHost("DELETE", `/vaults/${vault}/credential`),
  // Asks the sign-in server for a new token now. Only "refused" is for good.
  renew: async (vault: string) => z.object({ result: z.enum(["renewed", "refused", "unreachable"]) }).parse(await toHost("POST", `/vaults/${vault}/renew`)).result,
  holds: async (vault: string) => z.object({ credential: z.unknown() }).parse(await toHost("GET", `/vaults/${vault}`)).credential !== null,
  startSession: async (body: Record<string, unknown>) => Id.parse(await toHost("POST", "/sessions", body)).id,
  read: async (session: string) => SessionReply.parse(await toHost("GET", `/sessions/${session}/events`)),
  send: (session: string, event: Record<string, unknown>) => toHost("POST", `/sessions/${session}/events`, event),
};

// ---- The connector: the record of runs, and each person's token.
const toRuns = (method: string, path: string, proof: Record<string, string>, body?: unknown) =>
  call("The connector", `${env.CONNECTOR_URL}/portal/runs${path}`, { method, headers: { authorization: `Bearer ${env.PORTAL_API_KEY}`, ...proof, "content-type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) });
export const runs = {
  list: (sessionToken: string) => toRuns("GET", "", { "x-portal-session": sessionToken }),
  get: (sessionToken: string, runId: string) => toRuns("GET", `/${runId}`, { "x-portal-session": sessionToken }),
  create: async (sessionToken: string, run: unknown) => z.object({ ticket: z.string() }).parse(await toRuns("POST", "", { "x-portal-session": sessionToken }, run)).ticket,
  change: async (ticket: string, runId: string, change: unknown) => z.object({ member: z.boolean() }).parse(await toRuns("PATCH", `/${runId}`, { "x-run-ticket": ticket }, change)).member,
};

// Work with nobody there. The standing ticket was sealed when the person turned automatic runs on.
const toAutomatic = (method: string, path: string, ticket: string, requestId: string, body?: unknown) =>
  call("The connector", `${env.CONNECTOR_URL}/portal/automatic${path}`, { method, headers: { authorization: `Bearer ${env.PORTAL_API_KEY}`, "x-run-ticket": ticket, "x-request-id": requestId, "content-type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) });
export const automatic = {
  ticket: async (sessionToken: string) =>
    z.object({ ticket: z.string() }).parse(await call("The connector", `${env.CONNECTOR_URL}/portal/automatic/ticket`, { method: "POST", headers: { authorization: `Bearer ${env.PORTAL_API_KEY}`, "x-portal-session": sessionToken } })).ticket,
  papers: async (ticket: string, requestId: string): Promise<Map<string, Seen>> =>
    new Map(z.object({ papers: z.array(z.object({ paper: Paper, order: Order.nullable() })) }).parse(await toAutomatic("GET", "/papers", ticket, requestId)).papers.map(({ paper, order }) => [paper.number, { paper, order: order ?? undefined }])),
  event: async (ticket: string, event: { request_id: string; event_id: string; invoice: string }) =>
    z.object({ result: z.enum(["new", "duplicate", "not_open", "unknown"]) }).parse(await toAutomatic("POST", "/events", ticket, event.request_id, event)).result,
  forget: (ticket: string, requestId: string) => toAutomatic("POST", "/events/forget", ticket, requestId),
  createRun: async (ticket: string, run: { run_id: string } & Record<string, unknown>) => z.object({ ticket: z.string() }).parse(await toAutomatic("POST", "/runs", ticket, run.run_id, run)).ticket,
};

const CLIENT_ID = "stockroom-portal";
export const mcpUrl = () => `${env.CONNECTOR_URL}/mcp`;
const redirectUri = () => `${env.PORTAL_URL}/connect/callback`;
const tokenEndpoint = () => `${env.CONNECTOR_URL}/api/auth/oauth2/token`;

// prompt=login: each run starts with a fresh sign-in, which is part of the learner's design call.
export function signInUrl(state: string, challenge: string): string {
  const url = new URL(`${env.CONNECTOR_URL}/api/auth/oauth2/authorize`);
  for (const [k, v] of Object.entries({ response_type: "code", client_id: CLIENT_ID, redirect_uri: redirectUri(), scope: "openid offline_access ap:read", state, code_challenge: challenge, code_challenge_method: "S256", resource: mcpUrl(), prompt: "login" })) url.searchParams.set(k, v);
  return url.href;
}

const Tokens = z.object({ access_token: z.string(), refresh_token: z.string(), expires_in: z.number() });
const Claims = z.object({ sub: z.string(), org_id: z.string() });
// The credential in the shape a vault takes, and whose it is.
export async function exchangeCode(code: string, verifier: string): Promise<{ credential: { url: string; access_token: string; expires_at: number } & Record<string, unknown>; userId: string; orgId: string }> {
  const reply = Tokens.parse(await call("The sign-in server", tokenEndpoint(), {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", authorization: `Basic ${btoa(`${CLIENT_ID}:${env.PORTAL_CLIENT_SECRET}`)}` },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirectUri(), code_verifier: verifier, resource: mcpUrl() }),
  }));
  // Straight from the sign-in server, so its text can be read here. The connector checks its signature on every call.
  const claims = Claims.parse(JSON.parse(atob((reply.access_token.split(".")[1] ?? "").replaceAll("-", "+").replaceAll("_", "/"))));
  return {
    userId: claims.sub, orgId: claims.org_id,
    credential: {
      url: mcpUrl(), access_token: reply.access_token, expires_at: Date.now() + reply.expires_in * 1000, refresh_token: reply.refresh_token,
      token_endpoint: tokenEndpoint(), client_id: CLIENT_ID, client_secret: env.PORTAL_CLIENT_SECRET,
    },
  };
}
