import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

const send = (method: string, path: string, body?: unknown, key = "test-only-host-key") =>
  (exports as unknown as { default: { fetch: typeof fetch } }).default.fetch(`https://host.test${path}`, { method, headers: { authorization: `Bearer ${key}` }, ...(body ? { body: JSON.stringify(body) } : {}) });
const agent = { name: "a", model: "openai/gpt-oss-120b", system: "s", mcp_servers: [{ name: "c", url: "https://connector.test/mcp" }], tools: [] };
const tokenFor = (company: string) => `x.${btoa(JSON.stringify({ org_id: company })).replace(/=+$/, "")}.y`;
const make = async (kind: string, config: unknown) => (await (await send("POST", `/${kind}`, { config })).json()) as { id: string; version: number };
const session = (agentId: string, environment: string, more = {}) => ({ agent: agentId, environment, company: "karachi-foods", limits: { usd: 0.05, turns: 40, seconds: 300 }, token: tokenFor("karachi-foods"), messages: ["hi"], ...more });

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

  it("refuses a session without a budget, with a shut door, or with another company's token", async () => {
    const a = await make("agents", agent);
    const open = await make("environments", { name: "e", allowed_hosts: ["connector.test"] });
    const shut = await make("environments", { name: "e", allowed_hosts: [] });
    const status = async (body: unknown) => (await send("POST", "/sessions", body)).status;
    expect(await status(session(a.id, open.id, { limits: { turns: 40, seconds: 300 } }))).toBe(400);
    expect(await status(session(a.id, shut.id))).toBe(400);
    expect(await status(session(a.id, open.id, { token: tokenFor("lahore-traders") }))).toBe(400);
  });

  it("refuses a model without a price, because its budget could not work", async () => {
    const a = await make("agents", { ...agent, model: "free/unknown" });
    const e = await make("environments", { name: "e", allowed_hosts: ["connector.test"] });
    expect((await send("POST", "/sessions", session(a.id, e.id))).status).toBe(400);
  });

  it("gives nothing for a session that does not exist", async () => {
    expect((await send("GET", "/sessions/sesn_none/events")).status).toBe(404);
  });
});
