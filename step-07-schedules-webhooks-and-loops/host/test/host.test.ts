import { exports } from "cloudflare:workers";
import { runDurableObjectAlarm, runInDurableObject } from "cloudflare:test";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Vault } from "../src/vault.ts";

const send = (method: string, path: string, body?: unknown, key = "test-only-host-key") =>
  (exports as unknown as { default: { fetch: typeof fetch } }).default.fetch(`https://host.test${path}`, { method, headers: { authorization: `Bearer ${key}` }, ...(body ? { body: JSON.stringify(body) } : {}) });
const agent = { name: "a", model: "openai/gpt-oss-120b", system: "s", mcp_servers: [{ name: "c", url: "https://connector.test/mcp" }], tools: [] };
const make = async (kind: string, config: unknown) => (await (await send("POST", `/${kind}`, { config })).json()) as { id: string; version: number };
const vault = async (person = "ana", company = "karachi-foods", more?: object) => {
  const { id } = (await (await send("POST", "/vaults", { company, person })).json()) as { id: string };
  if (more) expect((await send("PUT", `/vaults/${id}/credential`, { ...credential, ...more })).status).toBe(200);
  return id;
};
const URL_ = "https://connector.test/mcp";
const credential = {
  url: URL_, access_token: "ACCESS-1", expires_at: Date.now() + 600_000, refresh_token: "REFRESH-1",
  token_endpoint: "https://connector.test/api/auth/oauth2/token", client_id: "stockroom-portal", client_secret: "CLIENT-SECRET",
};
const session = (agentId: string, environment: string, vaultId: string, more = {}) => ({ agent: agentId, environment, company: "karachi-foods", person: "ana", limits: { usd: 0.05, turns: 40, seconds: 300 }, vault_ids: [vaultId], messages: ["hi"], ...more });

describe("the host", () => {
  it("answers nobody without the key", async () => {
    expect((await send("GET", "/agents/x", undefined, "wrong")).status).toBe(401);
  });

  it("keeps versions, and refuses a change based on an old one", async () => {
    const a = await make("agents", agent);
    expect(a.version).toBe(1);
    expect(await (await send("PUT", `/agents/${a.id}`, { version: 1, config: { ...agent, system: "new" } })).json()).toMatchObject({ version: 2, config: { system: "new" } });
    expect((await send("PUT", `/agents/${a.id}`, { version: 1, config: agent })).status).toBe(409);
  });

  it("refuses a session without a budget, with a shut door, or with a model without a price", async () => {
    const a = await make("agents", agent);
    const free = await make("agents", { ...agent, model: "free/unknown" });
    const open = await make("environments", { name: "e", allowed_hosts: ["connector.test"] });
    const shut = await make("environments", { name: "e", allowed_hosts: [] });
    const v = await vault("ana", "karachi-foods", {});
    const status = async (body: unknown) => (await send("POST", "/sessions", body)).status;
    expect(await status(session(a.id, open.id, v, { limits: { turns: 40, seconds: 300 } }))).toBe(400);
    expect(await status(session(a.id, shut.id, v))).toBe(400);
    expect(await status(session(free.id, open.id, v))).toBe(400);
  });

  it("takes exactly one vault, which is this person's at this company and is not empty", async () => {
    const a = await make("agents", agent);
    const open = await make("environments", { name: "e", allowed_hosts: ["connector.test"] });
    const status = async (more: object, v: string) => (await send("POST", "/sessions", session(a.id, open.id, v, more))).status;
    const mine = await vault("ana", "karachi-foods", {});
    for (const bad of [await vault("bilal", "karachi-foods", {}), await vault("ana", "lahore-traders", {}), await vault(), `vlt_${"0".repeat(32)}`]) expect(await status({}, bad)).toBe(400);
    expect(await status({ vault_ids: [] }, mine)).toBe(400);
    expect(await status({ vault_ids: [mine, mine] }, mine)).toBe(400);
    expect(await status({ token: "x" }, mine)).toBe(400);
  });

  it("gives nothing for a session that does not exist", async () => {
    expect((await send("GET", "/sessions/sesn_none/events")).status).toBe(404);
  });
});

describe("a vault", () => {
  const stub = (id: string) => (exports as unknown as { Vault: DurableObjectNamespace<Vault> }).Vault.getByName(id);
  const ana = { company: "karachi-foods", person: "ana" };
  const calls: { url: string; body: string }[] = [];
  const server = (answer: () => Response) =>
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      calls.push({ url: String(input), body: String(init?.body) });
      return String(input).endsWith("/revoke") ? new Response(null) : answer();
    });
  const renewed = () => Response.json({ access_token: "ACCESS-2", refresh_token: "REFRESH-2", expires_in: 600 });
  afterEach(() => { vi.restoreAllMocks(); calls.length = 0; });

  it("never answers with a secret, and keeps none of it readable in its storage", async () => {
    const id = await vault("ana", "karachi-foods", {});
    const about = await (await send("GET", `/vaults/${id}`)).text();
    expect(about).toContain("connector.test");
    const kept = await runInDurableObject(stub(id), (_v, ctx) => new TextDecoder("latin1").decode((ctx.storage.kv.get("credential") as { sealed: ArrayBuffer }).sealed) + JSON.stringify([...ctx.storage.kv.list()]));
    for (const secret of ["ACCESS-1", "REFRESH-1", "CLIENT-SECRET"]) expect(about + kept).not.toContain(secret);
    const refused = await (await send("PUT", `/vaults/${id}/credential`, { ...credential, url: 5 })).text();
    expect(refused).not.toContain("REFRESH-1");
  });

  it("gives its token only for its own person, company and connector", async () => {
    const v = stub(await vault("ana", "karachi-foods", {}));
    expect(await v.tokenFor(ana, URL_)).toEqual({ token: "ACCESS-1", renewed: false });
    expect(await v.tokenFor({ ...ana, person: "bilal" }, URL_)).toHaveProperty("ended");
    expect(await v.tokenFor({ ...ana, company: "lahore-traders" }, URL_)).toHaveProperty("ended");
    expect(await v.tokenFor(ana, "https://elsewhere.test/mcp")).toHaveProperty("ended");
  });

  it("renews once for two calls at the same time, and keeps the new refresh token", async () => {
    const v = stub(await vault("ana", "karachi-foods", { expires_at: Date.now() + 60_000 }));
    server(renewed);
    expect(await Promise.all([v.tokenFor(ana, URL_), v.tokenFor(ana, URL_)])).toEqual([{ token: "ACCESS-2", renewed: true }, { token: "ACCESS-2", renewed: true }]);
    expect(calls).toHaveLength(1);
    await runInDurableObject(v, async (vault) => vault.remove());
    expect(calls.at(-1)).toMatchObject({ url: "https://connector.test/api/auth/oauth2/revoke", body: expect.stringContaining("REFRESH-2") });
  });

  it("is empty after a refused renewal, after the run, and at its end date", async () => {
    const refusedOne = stub(await vault("ana", "karachi-foods", { expires_at: Date.now() - 1 }));
    server(() => Response.json({ error: "invalid_grant" }, { status: 400 }));
    expect(await refusedOne.tokenFor(ana, URL_)).toHaveProperty("ended");
    expect((await refusedOne.describe())?.credential).toBeNull();

    const id = await vault("ana", "karachi-foods", {});
    expect((await send("DELETE", `/vaults/${id}/credential`)).status).toBe(200);
    expect(await stub(id).tokenFor(ana, URL_)).toHaveProperty("ended");

    const late = stub(await vault("ana", "karachi-foods", {}));
    expect(await runDurableObjectAlarm(late)).toBe(true);
    expect((await late.describe())?.credential).toBeNull();
  });

  it("keeps a standing credential after a run, until the sign-in server refuses it", async () => {
    const id = await vault("ana", "karachi-foods", { standing: true });
    const v = stub(id);
    expect((await v.describe())?.credential?.ends_at).toBeNull();
    await runInDurableObject(v, async (vault) => vault.runEnded());
    expect(await v.tokenFor(ana, URL_)).toEqual({ token: "ACCESS-1", renewed: false });
    // An hour later there is still something to renew with.
    expect(await runDurableObjectAlarm(v)).toBe(false);

    const renew = async () => ((await (await send("POST", `/vaults/${id}/renew`)).json()) as { result: string }).result;
    server(renewed);
    expect(await renew()).toBe("renewed");
    // Trouble at the sign-in server is not a refusal.
    server(() => new Response(null, { status: 503 }));
    expect(await renew()).toBe("unreachable");
    expect((await v.describe())?.credential).not.toBeNull();
    server(() => Response.json({ error: "invalid_grant" }, { status: 400 }));
    expect(await renew()).toBe("refused");
    expect((await v.describe())?.credential).toBeNull();
    expect(await renew()).toBe("refused");
  });
  it("empties an ordinary vault when the run ends", async () => {
    const v = stub(await vault("ana", "karachi-foods", {}));
    server(renewed);
    await runInDurableObject(v, async (vault) => vault.runEnded());
    expect((await v.describe())?.credential).toBeNull();
  });
});
