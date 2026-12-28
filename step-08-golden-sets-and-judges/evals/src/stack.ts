// The real connector and the real host on this computer, for the length of one eval. The sign-in
// database is a throwaway one. The business data is in the Neon branch that is passed in.
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { readFiles } from "../../agent/src/files.ts";
import { hostClient } from "../../agent/src/host.ts";
import type { ApData } from "./cases.ts";
import { seedAp, withTenantTx, workerIdentityRows } from "./connector-code.ts";
import type { Database } from "./neon.ts";

const step = join(import.meta.dirname, "..", "..");
const URLS = { connector: "http://localhost:8827", host: "http://localhost:8828" };
const D1 = "00000000-0000-4000-8000-000000000001";
const PERSON = "eval";

export interface Company {
  // A new, made-up company id for each eval.
  orgId: string;
  clientId: string;
  secret: string;
}

export async function startStack(database: Database, modelUrl?: string) {
  const env = {
    ...process.env, LSIW_STATE: mkdtempSync(join(tmpdir(), "lsiw-eval-")), CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE: database.app,
    ...(modelUrl ? { LSIW_MODEL_URL: modelUrl } : {}),
  };
  const tag = `ev${Date.now().toString(36)}`;
  const running: ChildProcess[] = [];
  const stop = () => {
    // Only the programs started here, and what they started.
    for (const child of running) {
      if (process.platform === "win32") spawnSync("taskkill", ["/T", "/F", "/PID", String(child.pid)]);
      else child.kill();
    }
  };
  const node = (part: string, args: string[]) =>
    new Promise<void>((resolve, reject) => {
      const child = spawn(process.execPath, args, { cwd: join(step, part), env });
      let out = "";
      for (const stream of [child.stdout, child.stderr]) stream.on("data", (d) => (out += d));
      child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`${part}: ${args[0]} failed\n${out.slice(-800)}`))));
    });
  const vite = join("node_modules", "vite", "bin", "vite.js");
  const serve = async (part: keyof typeof URLS) => {
    if (await fetch(URLS[part]).then(() => true, () => false)) throw new Error(`Something already runs at ${URLS[part]}. Stop it first.`);
    const child = spawn(process.execPath, [vite, "preview", "--mode", "laptop", "--port", new URL(URLS[part]).port, "--strictPort"], { cwd: join(step, part), env, stdio: "ignore" });
    running.push(child);
    for (let i = 0; i < 240; i++) {
      if (child.exitCode !== null) throw new Error(`The ${part} stopped at once.`);
      if (await fetch(URLS[part]).then((r) => r.status < 500, () => false)) return;
      await new Promise((r) => setTimeout(r, 250));
    }
    throw new Error(`The ${part} did not start.`);
  };
  const cf = join("node_modules", "cf", "bin", "cf");
  const d1 = (sql: string, params: (string | number)[]) => node("connector", [cf, "d1", "raw", D1, "--sql", sql, ...params.map((p) => `--params=${p}`), "--local", `--persist-to=${env.LSIW_STATE}`]);

  try {
    await node("connector", ["scripts/build-widgets.ts"]);
    await Promise.all([node("connector", [vite, "build", "--mode", "laptop"]), node("host", [vite, "build", "--mode", "laptop"]), node("connector", [cf, "d1", "migrations", "apply", D1, "--dir", "migrations", "--local", "--persist-to", env.LSIW_STATE])]);
    await Promise.all([serve("connector"), serve("host")]);
    // The connector adds its own /mcp resource on its first sign-in request, and a client must link to it.
    await fetch(`${URLS.connector}/.well-known/oauth-protected-resource/mcp`);
    await fetch(`${URLS.connector}/api/auth/oauth2/token`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=client_credentials&client_id=none&client_secret=none" });

    const hostKey = /^HOST_API_KEY=(.*)$/m.exec(readFileSync(join(step, "host/.dev.vars"), "utf8"))?.[1]?.trim();
    const send = async (method: string, path: string, body: unknown): Promise<{ id: string }> => {
      const response = await fetch(`${URLS.host}${path}`, { method, headers: { authorization: `Bearer ${hostKey}`, "content-type": "application/json" }, body: JSON.stringify(body) });
      const reply = await response.json();
      if (!response.ok) throw new Error(`The host refused ${path.split("/")[1]} (${response.status}): ${z.object({ error: z.string() }).safeParse(reply).data?.error ?? ""}`);
      return z.object({ id: z.string().default("") }).parse(reply);
    };
    // The reviewed files, exactly as they would be deployed. Only the connector's address is another one.
    const { limits, resources } = await readFiles(true);
    const agent = await send("POST", "/agents", { config: resources.agent.config });
    const environment = await send("POST", "/environments", { config: resources.environment.config });

    return {
      stop,
      client: hostClient({ HOST_URL: URLS.host, HOST_API_KEY: hostKey }),
      model: String(resources.agent.config.model),
      // Puts one set of papers into a new company, and gives the worker its sign-in for that company only.
      async addCompany(label: string, data: ApData): Promise<Company> {
        const orgId = `${tag}-${label}`;
        await withTenantTx(database.owner, orgId, (tx) => seedAp(tx, orgId, data));
        const company = { orgId, clientId: `ap-worker-${orgId}`, secret: randomBytes(32).toString("base64url") };
        await d1("INSERT INTO organization (id, name, slug, createdAt) VALUES (?, ?, ?, ?)", [orgId, orgId, orgId, new Date().toISOString()]);
        for (const row of await workerIdentityRows({ clientId: company.clientId, secret: company.secret, orgId, resource: `${URLS.connector}/mcp` })) await d1(row.sql, row.params);
        return company;
      },
      async token(company: Company): Promise<{ url: string; token: string; expiresAt: number }> {
        const url = `${URLS.connector}/mcp`;
        const response = await fetch(`${URLS.connector}/api/auth/oauth2/token`, {
          method: "POST",
          headers: { "content-type": "application/x-www-form-urlencoded", authorization: `Basic ${btoa(`${company.clientId}:${company.secret}`)}` },
          body: new URLSearchParams({ grant_type: "client_credentials", scope: "ap:read", resource: url }),
        });
        if (!response.ok) throw new Error(`The connector refused to sign the worker in (${response.status}).`);
        const reply = z.object({ access_token: z.string(), expires_in: z.number() }).parse(await response.json());
        const { org_id } = z.object({ org_id: z.string() }).parse(JSON.parse(Buffer.from(reply.access_token.split(".")[1] ?? "", "base64url").toString("utf8")));
        if (org_id !== company.orgId) throw new Error("The token is for another company, so the eval was stopped.");
        return { url, token: reply.access_token, expiresAt: Date.now() + reply.expires_in * 1000 };
      },
      // One session for one company, with a vault of its own, as the portal does it.
      async startSession(company: Company, access: { url: string; token: string; expiresAt: number }, messages: string[]): Promise<string> {
        const vault = await send("POST", "/vaults", { company: company.orgId, person: PERSON });
        // The worker's own sign-in has no refresh token: a page is done long before the token ends.
        await send("PUT", `/vaults/${vault.id}/credential`, {
          url: access.url, access_token: access.token, expires_at: access.expiresAt, refresh_token: "none", token_endpoint: `${URLS.connector}/api/auth/oauth2/token`, client_id: company.clientId, client_secret: company.secret,
        });
        return (await send("POST", "/sessions", { agent: agent.id, environment: environment.id, company: company.orgId, person: PERSON, limits, vault_ids: [vault.id], messages })).id;
      },
    };
  } catch (error) {
    stop();
    throw error;
  }
}
export type Stack = Awaited<ReturnType<typeof startStack>>;
