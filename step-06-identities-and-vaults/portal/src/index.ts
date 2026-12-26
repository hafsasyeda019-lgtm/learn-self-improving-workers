import { z } from "zod";
import { getAuth, type Person, personFrom } from "./auth.ts";
import { asset, SECURITY_HEADERS } from "./pages.ts";
import { runs, ServiceError } from "./services.ts";

export { Keeper } from "./keeper.ts";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { ...SECURITY_HEADERS, "Cache-Control": "no-store" } });
const problem = (status: number, message: string) => json({ error: message }, status);
const back = (path: string) => new Response(null, { status: 303, headers: { Location: path, ...SECURITY_HEADERS } });

// The only sign-in routes a browser may use. Everything else Better Auth offers stays shut.
const AUTH_PATHS = ["/api/auth/sign-in/email", "/api/auth/sign-out"];
// Starting a run takes no input at all. A company, a person or a vault in the request is refused.
const Nothing = z.strictObject({});

// The keeper is picked by the sign-in. There is no other way to one.
const keeperOf = (ctx: ExecutionContext, p: Person) => ctx.exports.Keeper.getByName(JSON.stringify([p.orgId, p.userId]));

async function api(request: Request, env: Env, ctx: ExecutionContext, url: URL): Promise<Response> {
  if (AUTH_PATHS.includes(url.pathname) && request.method === "POST") return getAuth().handler(request);
  const person = await personFrom(request);
  if (!person) return problem(401, "Sign in first.");
  if (url.search) return problem(400, "This address takes no parameters.");
  if (request.method === "GET" && url.pathname === "/api/me") return json({ name: person.name, company: person.company, role: person.role === "admin" ? "AP manager" : "AP clerk" });
  if (request.method === "GET" && url.pathname === "/api/runs") return json(await runs.list(person.sessionToken));
  if (request.method === "POST" && url.pathname === "/api/runs") {
    // A page on another site can't start a run with this person's cookie.
    if (request.headers.get("Origin") !== env.PORTAL_URL) return problem(403, "Start runs from the portal's own page.");
    const text = await request.text();
    let body: unknown;
    try {
      body = JSON.parse(text || "{}");
    } catch {
      return problem(400, "That is not JSON.");
    }
    if (!Nothing.safeParse(body).success) return problem(400, "A run takes no input. The company comes from your sign-in.");
    const ready = await keeperOf(ctx, person).prepare();
    return "url" in ready ? json(ready, 201) : problem(409, ready.problem);
  }
  const runId = /^\/api\/runs\/([0-9a-f-]{36})$/.exec(url.pathname)?.[1];
  if (request.method === "GET" && runId) {
    // The connector answers only for this person's own run at this company.
    const run = z.looseObject({}).parse(await runs.get(person.sessionToken, runId));
    return json({ ...run, pending: await keeperOf(ctx, person).pending(runId) });
  }
  return problem(404, "Not found.");
}

async function callback(request: Request, ctx: ExecutionContext, url: URL): Promise<Response> {
  const person = await personFrom(request);
  if (!person) return back("/");
  const [state, code] = [url.searchParams.get("state"), url.searchParams.get("code")];
  const say = (text: string) => back(`/?problem=${encodeURIComponent(text)}`);
  if (!state || !code) return say("You did not allow access, so no run was started.");
  const result = await keeperOf(ctx, person).signedIn({ userId: person.userId, orgId: person.orgId }, person.sessionToken, state, code);
  return "runId" in result ? back(`/runs/${result.runId}`) : say(result.problem);
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith("/api/")) return await api(request, env, ctx, url);
      if (url.pathname === "/connect/callback" && request.method === "GET") return await callback(request, ctx, url);
      return (request.method === "GET" && asset(url.pathname)) || problem(404, "Not found.");
    } catch (error) {
      if (error instanceof ServiceError && error.status === 404) return problem(404, "Not found.");
      console.error(JSON.stringify({ path: url.pathname, problem: error instanceof Error ? error.message : "unknown" }));
      const message = "Something behind the portal did not answer. Please try again in a moment.";
      return url.pathname === "/connect/callback" ? back(`/?problem=${encodeURIComponent(message)}`) : problem(502, message);
    }
  },
};
