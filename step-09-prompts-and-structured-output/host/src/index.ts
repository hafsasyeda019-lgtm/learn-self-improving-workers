import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { priceOf } from "./groq.ts";
import { type AgentConfig, type EnvironmentConfig, type Kind, kinds, Credential, NewSession, NewVault, UserEvent } from "./schema.ts";

export { Registry } from "./registry.ts";
export { Session } from "./session.ts";
export { Vault } from "./vault.ts";

const json = (body: unknown, status = 200) => Response.json(body, { status });
const problem = (status: number, message: string) => json({ error: message }, status);

async function hasKey(request: Request, key: string): Promise<boolean> {
  const digest = async (text: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  return Boolean(key) && timingSafeEqual(await digest(request.headers.get("authorization") ?? ""), await digest(`Bearer ${key}`));
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    if (!(await hasKey(request, env.HOST_API_KEY))) return problem(401, "Send the host's key.");
    const url = new URL(request.url);
    const [kind = "", id, rest, ...more] = url.pathname.split("/").filter(Boolean);
    if (more.length) return problem(404, "Not found.");
    const registry = ctx.exports.Registry.getByName("registry");
    const body = async () => (request.method === "GET" ? undefined : await request.json().catch(() => undefined));

    if (kind in kinds && !rest) {
      const k = kind as Kind;
      if (request.method === "GET" && id) {
        const found = await registry.get(k, id);
        return found ? json(found) : problem(404, "Not found.");
      }
      const sent = (await body()) as { config?: unknown; version?: unknown } | undefined;
      const config = kinds[k].safeParse(sent?.config);
      if (!config.success) return problem(400, z.prettifyError(config.error));
      if (request.method === "POST" && !id) return json(await registry.create(k, config.data), 201);
      if (request.method === "PUT" && id) {
        const updated = await registry.update(k, id, Number(sent?.version), config.data);
        if (updated === "missing") return problem(404, "Not found.");
        if (updated === "conflict") return problem(409, "Somebody changed this since you last read it.");
        return json(updated);
      }
    }

    if (kind === "vaults") {
      if (request.method === "POST" && !id) {
        const input = NewVault.safeParse(await body());
        if (!input.success) return problem(400, z.prettifyError(input.error));
        const vaultId = `vlt_${crypto.randomUUID().replaceAll("-", "")}`;
        await ctx.exports.Vault.getByName(vaultId).create({ id: vaultId, ...input.data });
        return json({ id: vaultId }, 201);
      }
      if (id && /^vlt_[a-f0-9]{32}$/.test(id)) {
        const vault = ctx.exports.Vault.getByName(id);
        if (request.method === "GET" && !rest) {
          const found = await vault.describe();
          return found ? json(found) : problem(404, "Not found.");
        }
        if (request.method === "PUT" && rest === "credential") {
          const input = Credential.safeParse(await body());
          // The message names the field and never repeats what was sent.
          if (!input.success) return problem(400, `The credential was not complete: ${input.error.issues.map((i) => i.path.join(".")).join(", ")}`);
          return (await vault.put(input.data)) ? json({ ok: true }) : problem(404, "Not found.");
        }
        // Asks the sign-in server for a new token now. The answer says only whether it agreed.
        if (request.method === "POST" && rest === "renew") return json({ result: await vault.renew() });
        if (request.method === "DELETE" && rest === "credential") {
          await vault.remove();
          return json({ ok: true });
        }
      }
    }

    if (kind === "sessions") {
      if (request.method === "POST" && !id) {
        const input = NewSession.safeParse(await body());
        if (!input.success) return problem(400, z.prettifyError(input.error));
        const agent = await registry.get("agents", input.data.agent);
        const environment = await registry.get("environments", input.data.environment);
        if (!agent || !environment) return problem(400, "Unknown agent or environment.");
        const agentConfig = agent.config as AgentConfig;
        const environmentConfig = environment.config as EnvironmentConfig;
        const shut = agentConfig.mcp_servers.find((s) => !environmentConfig.allowed_hosts.includes(new URL(s.url).hostname));
        if (shut) return problem(400, `The connector ${shut.name} is not on the environment's allow list.`);
        const vault = await ctx.exports.Vault.getByName(input.data.vault_ids[0]!).describe();
        if (!vault || vault.company !== input.data.company || vault.person !== input.data.person) return problem(400, "The vault is not for this person at this company.");
        if (agentConfig.mcp_servers.length && !vault.credential) return problem(400, "The vault is empty. The person has to sign in first.");
        try {
          priceOf(agentConfig.model);
        } catch (error) {
          return problem(400, (error as Error).message);
        }
        const sessionId = `sesn_${crypto.randomUUID().replaceAll("-", "")}`;
        await ctx.exports.Session.getByName(sessionId).start(sessionId, input.data, { id: agent.id, version: agent.version, config: agentConfig }, { id: environment.id, version: environment.version, config: environmentConfig });
        return json({ id: sessionId }, 201);
      }
      if (id && rest === "events") {
        const session = ctx.exports.Session.getByName(id);
        if (request.method === "GET") {
          const found = await session.read(Number(url.searchParams.get("after") ?? 0) || 0);
          return found ? json(found) : problem(404, "Not found.");
        }
        if (request.method === "POST") {
          const event = UserEvent.safeParse(await body());
          if (!event.success) return problem(400, z.prettifyError(event.error));
          const sent = await session.send(event.data);
          if (!sent) return problem(404, "Not found.");
          return sent.refused ? problem(400, sent.refused) : json({ ok: true });
        }
      }
    }
    return problem(404, "Not found.");
  },
};
