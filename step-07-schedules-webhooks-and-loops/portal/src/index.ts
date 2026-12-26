import { z } from "zod";
import { getAuth, hasSession, type Person, personFrom } from "./auth.ts";
import { asset, SECURITY_HEADERS } from "./pages.ts";
import { runs, ServiceError } from "./services.ts";
import { automaticOf, claimDay, clocks, companyOfSender, describeAutomatic, giveDayBack } from "./automatic.ts";
import { consume, type InboxEvent, isDeadLetter, tick } from "./inbox.ts";
import { AUTOMATIC_STATE } from "./keeper.ts";
import { checkWebhook } from "./webhook.ts";

export { Keeper } from "./keeper.ts";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { ...SECURITY_HEADERS, "Cache-Control": "no-store" } });
const problem = (status: number, message: string) => json({ error: message }, status);
const back = (path: string) => new Response(null, { status: 303, headers: { Location: path, ...SECURITY_HEADERS } });

// The only sign-in routes a browser may use. Everything else Better Auth offers stays shut.
const AUTH_PATHS = ["/api/auth/sign-in/email", "/api/auth/sign-out"];
// Starting a run takes no input at all. A company, a person or a vault in the request is refused.
const Nothing = z.strictObject({});

// The keeper is picked by the sign-in. There is no other way to one.
const keeperOf = (ctx: ExecutionContext, p: Pick<Person, "orgId" | "userId">) => ctx.exports.Keeper.getByName(JSON.stringify([p.orgId, p.userId]));
// The keeper of a person's automatic runs. For a webhook or a schedule, the company and the person come
// from the checked sender or from our own table.
const automaticKeeperOf = (ctx: ExecutionContext, p: Pick<Person, "orgId" | "userId">) => ctx.exports.Keeper.getByName(JSON.stringify([p.orgId, p.userId, "automatic"]));

// Only a request from the portal's own page, with nothing in it. Returns what is wrong, if anything.
async function notFromPage(request: Request, env: Env): Promise<Response | undefined> {
  // A page on another site can't start anything with this person's cookie.
  if (request.headers.get("Origin") !== env.PORTAL_URL) return problem(403, "Use the portal's own page for this.");
  let body: unknown;
  try {
    body = JSON.parse((await request.text()) || "{}");
  } catch {
    return problem(400, "That is not JSON.");
  }
  return Nothing.safeParse(body).success ? undefined : problem(400, "This takes no input. The company comes from your sign-in.");
}

async function api(request: Request, env: Env, ctx: ExecutionContext, url: URL): Promise<Response> {
  if (AUTH_PATHS.includes(url.pathname) && request.method === "POST") return getAuth().handler(request);
  const person = await personFrom(request);
  // Signed in, but no longer in the company: say what to do, not that something broke.
  if (!person) return (await hasSession(request)) ? json({ error: "Your access to the company has ended, so your runs were stopped. Sign in again, or ask your AP manager.", signInAgain: true }, 401) : problem(401, "Sign in first.");
  if (url.search) return problem(400, "This address takes no parameters.");
  if (request.method === "GET" && url.pathname === "/api/me") return json({ name: person.name, company: person.company, role: person.role === "admin" ? "AP manager" : "AP clerk" });
  if (request.method === "GET" && url.pathname === "/api/runs") return json(await runs.list(person.sessionToken));
  if (request.method === "POST" && url.pathname === "/api/runs") {
    const wrong = await notFromPage(request, env);
    if (wrong) return wrong;
    const ready = await keeperOf(ctx, person).prepare();
    return "url" in ready ? json(ready, 201) : problem(409, ready.problem);
  }
  if (request.method === "GET" && url.pathname === "/api/automatic") return json(await describeAutomatic(person.orgId, person.userId));
  if (request.method === "POST" && url.pathname === "/api/automatic/on") {
    const wrong = await notFromPage(request, env);
    if (wrong) return wrong;
    const ready = await automaticKeeperOf(ctx, person).prepare(true);
    return "url" in ready ? json(ready, 201) : problem(409, ready.problem);
  }
  if (request.method === "POST" && url.pathname === "/api/automatic/off") {
    const wrong = await notFromPage(request, env);
    if (wrong) return wrong;
    const row = await automaticOf(person.orgId);
    if (!row) return json({ ok: true });
    // The person themself, or their AP manager.
    if (row.user_id !== person.userId && person.role !== "admin") return problem(403, "Only the person who turned it on, or an AP manager, can turn it off.");
    await automaticKeeperOf(ctx, { orgId: person.orgId, userId: row.user_id }).turnOff();
    return json({ ok: true });
  }
  const runId = /^\/api\/runs\/([0-9a-f-]{36})$/.exec(url.pathname)?.[1];
  if (request.method === "GET" && runId) {
    // The connector answers only for this person's own run at this company.
    const run = z.looseObject({ started_by: z.string() }).parse(await runs.get(person.sessionToken, runId));
    return json({ ...run, pending: await (run.started_by === "person" ? keeperOf : automaticKeeperOf)(ctx, person).pending(runId) });
  }
  return problem(404, "Not found.");
}

async function callback(request: Request, ctx: ExecutionContext, url: URL): Promise<Response> {
  const person = await personFrom(request);
  if (!person) return back("/");
  const [state, code] = [url.searchParams.get("state"), url.searchParams.get("code")];
  const say = (text: string) => back(`/?problem=${encodeURIComponent(text)}`);
  if (!state || !code) return say("You did not allow access, so no run was started.");
  const result = await (state.startsWith(AUTOMATIC_STATE) ? automaticKeeperOf : keeperOf)(ctx, person).signedIn({ userId: person.userId, orgId: person.orgId }, person.sessionToken, state, code);
  if ("automatic" in result) return back("/");
  return "runId" in result ? back(`/runs/${result.runId}`) : say(result.problem);
}

// A supplier's system says there is a new invoice. The company comes from who signed it.
async function webhook(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const checked = await checkWebhook(request.headers, await request.text(), env.WEBHOOK_SIGNING_SECRET, Date.now());
  if ("status" in checked) return problem(checked.status, checked.problem);
  const { senderId, message } = checked;
  const orgId = await companyOfSender(senderId);
  if (!orgId || message.company !== orgId) {
    console.error(JSON.stringify({ webhook: "refused", sender: senderId, why: "not this sender's company" }));
    return problem(403, "This sender does not speak for that company.");
  }
  const row = await automaticOf(orgId);
  // Nobody's permission to work with. The first morning after it is back covers this invoice too.
  if (row?.status !== "on") return json({ result: "not_started" }, 202);
  const result = await automaticKeeperOf(ctx, { orgId, userId: row.user_id }).webhook(message.id, message.invoice);
  console.log(JSON.stringify({ webhook: result, org: orgId, sender: senderId, event: message.id, invoice: message.invoice }));
  return result === "unknown" ? problem(404, "There is no such invoice.") : json({ result }, result === "queued" ? 202 : 200);
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith("/api/")) return await api(request, env, ctx, url);
      if (url.pathname === "/webhooks/invoice" && request.method === "POST") return await webhook(request, env, ctx);
      if (url.pathname === "/connect/callback" && request.method === "GET") return await callback(request, ctx, url);
      return (request.method === "GET" && asset(url.pathname)) || problem(404, "Not found.");
    } catch (error) {
      if (error instanceof ServiceError && error.status === 404) return problem(404, "Not found.");
      console.error(JSON.stringify({ path: url.pathname, problem: error instanceof Error ? error.message : "unknown" }));
      const message = "Something behind the portal did not answer. Please try again in a moment.";
      return url.pathname === "/connect/callback" ? back(`/?problem=${encodeURIComponent(message)}`) : problem(502, message);
    }
  },

  async scheduled(controller: ScheduledController, env: Env): Promise<void> {
    await tick(controller.scheduledTime, { clocks, claimDay, giveDayBack, send: (event) => env.INBOX.send(event) });
  },

  async queue(batch: MessageBatch<InboxEvent>, _env: Env, ctx: ExecutionContext): Promise<void> {
    for (const message of batch.messages) {
      await consume(message, isDeadLetter(batch.queue), { automaticOf, take: (e) => automaticKeeperOf(ctx, e).take(e), giveUp: (e) => automaticKeeperOf(ctx, e).giveUp(e) });
    }
  },
};
