// Makes the AP worker's identity for each company, in the sign-in database (D1):
//   npm run worker:identity             the deployed connector
//   npm run worker:identity -- --local  the local D1
// For each company: the company itself (an organization row), an OAuth client
// that may only ask for ap:read, and the row that ties the two together.
//
// Each secret goes straight into ../agent/.env, or .env.laptop with --local (both git-ignored), and is never
// printed. D1 keeps only its hash. Run it again to replace the secrets: the
// old ones stop working at once.
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { AP_COMPANIES } from "../db/seed-ap.ts";
import { workerIdentityRows } from "../src/worker-identity.ts";
import { authDbId } from "./cf.ts";

const root = path.join(import.meta.dirname, "..");
const local = process.argv.includes("--local");
const config = readFileSync(path.join(root, "cloudflare.config.ts"), "utf8");
const base = local ? "http://localhost:8797" : config.match(/url:\s*"(https:[^"]+)"/)![1]!;

function d1(sql: string, params: (string | number)[]): void {
  // On this computer the CLI offers only "raw", which does the same job. It takes one statement and its parameters, so no value is ever pasted into SQL.
  const args = [path.join(root, "node_modules", "cf", "bin", "cf"), "d1", local ? "raw" : "query", authDbId(), "--sql", sql, ...params.map((p) => `--params=${p}`), ...(local ? ["--local"] : [])];
  const r = spawnSync(process.execPath, args, { cwd: root, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`D1 refused a statement: ${(r.stderr || r.stdout).slice(0, 400)}`);
}

// The server adds its own /mcp resource on its first sign-in request, and the client must link to it.
await fetch(`${base}/.well-known/oauth-protected-resource/mcp`);
await fetch(`${base}/api/auth/oauth2/token`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=client_credentials&client_id=none&client_secret=none" });

const envFile = path.join(root, "..", "agent", local ? ".env.laptop" : ".env");
let env = existsSync(envFile) ? readFileSync(envFile, "utf8") : "";
const setLine = (name: string, value: string) => {
  const line = new RegExp(`^${name}=.*$`, "m");
  env = line.test(env) ? env.replace(line, `${name}=${value}`) : `${env.trimEnd()}\n${name}=${value}\n`;
};
setLine("CONNECTOR_URL", base);
for (const [company, name] of Object.entries(AP_COMPANIES)) {
  const secret = randomBytes(32).toString("base64url");
  const clientId = `ap-worker-${company}`;
  d1("INSERT OR IGNORE INTO organization (id, name, slug, createdAt) VALUES (?, ?, ?, ?)", [company, name, company, new Date().toISOString()]);
  // worker_identity and the resource link go with the client (ON DELETE CASCADE).
  d1(`DELETE FROM "oauthClient" WHERE "clientId" = ?`, [clientId]);
  for (const row of await workerIdentityRows({ clientId, secret, orgId: company, resource: `${base}/mcp` })) d1(row.sql, row.params);
  setLine(`AP_WORKER_SECRET_${company.toUpperCase().replace("-", "_")}`, secret);
  console.log(`${name}: ${clientId} is ready.`);
}
writeFileSync(envFile, env.trimStart());
console.log(`The secrets are in agent/${path.basename(envFile)}. They were not printed.`);
