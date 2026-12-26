// Makes the portal an app of the sign-in server, and seeds two people per company, a clerk and an
// AP manager, in the sign-in database (D1):
//   npm run portal:identity             the deployed connector
//   npm run portal:identity -- --local  the local D1
// The portal's client secret goes into portal/.dev.vars (or .dev.vars.production), and the people's
// passwords into portal/.env.people (or .env.people.laptop). All are git-ignored and nothing is
// printed. Run it again to replace the secrets and the passwords.
// LSIW_STATE, LSIW_PEOPLE_FILE and LSIW_PEOPLE_TAG are for the session matrix: its own sign-in
// database, and people of its own. On this computer the secret in portal/.dev.vars is kept.
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { hashPassword } from "better-auth/crypto";
import { AP_COMPANIES } from "../db/seed-ap.ts";
import { portalClientRows } from "../src/portal-identity.ts";
import { authDbId } from "./cf.ts";

const root = path.join(import.meta.dirname, "..");
const portal = path.join(root, "..", "portal");
const local = process.argv.includes("--local");
const urlIn = (file: string, pattern: RegExp) => readFileSync(file, "utf8").match(pattern)![1]!;
const base = local ? "http://localhost:8817" : urlIn(path.join(root, "cloudflare.config.ts"), /url:\s*"(https:[^"]+)"/);
const portalUrl = local ? "http://localhost:8819" : urlIn(path.join(portal, "cloudflare.config.ts"), /portal:\s*"(https:[^"]+)"/);
const stateFlags = process.env.LSIW_STATE ? [`--persist-to=${process.env.LSIW_STATE}`] : [];

function d1(sql: string, params: (string | number)[]): void {
  const args = [path.join(root, "node_modules", "cf", "bin", "cf"), "d1", local ? "raw" : "query", authDbId(), "--sql", sql, ...params.map((p) => `--params=${p}`), ...(local ? ["--local", ...stateFlags] : [])];
  const r = spawnSync(process.execPath, args, { cwd: root, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`D1 refused a statement: ${(r.stderr || r.stdout).slice(0, 400)}`);
}

const vars = path.join(portal, local ? ".dev.vars" : ".dev.vars.production");
const kept = existsSync(vars) ? readFileSync(vars, "utf8") : "";
const secret = (local && kept.match(/^PORTAL_CLIENT_SECRET=(\S{40,})$/m)?.[1]) || randomBytes(32).toString("base64url");
const rows = await portalClientRows({ secret, redirectUri: `${portalUrl}/connect/callback`, resource: `${base}/mcp` });
// The server adds its own /mcp resource around its first sign-in request, and the client must link
// to it, so ask and try again until the resource is there.
for (let attempt = 1; ; attempt++) {
  await fetch(`${base}/.well-known/oauth-protected-resource/mcp`);
  await fetch(`${base}/api/auth/oauth2/token`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=client_credentials&client_id=none&client_secret=none" });
  try {
    for (const row of rows) d1(row.sql, row.params);
    break;
  } catch (error) {
    if (attempt === 3) throw error;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
}
const line = `PORTAL_CLIENT_SECRET=${secret}`;
writeFileSync(vars, /^PORTAL_CLIENT_SECRET=.*$/m.test(kept) ? kept.replace(/^PORTAL_CLIENT_SECRET=.*$/m, line) : `${kept.trimEnd()}\n${line}\n`.trimStart());
console.log("The portal is a known app now.");

const tag = (local && process.env.LSIW_PEOPLE_TAG) || "";
const people = [
  { id: "kf-clerk", name: "Ana (clerk)", company: "karachi-foods", role: "member" },
  { id: "kf-manager", name: "Bilal (AP manager)", company: "karachi-foods", role: "admin" },
  { id: "lt-clerk", name: "Luis (clerk)", company: "lahore-traders", role: "member" },
  { id: "lt-manager", name: "Maryam (AP manager)", company: "lahore-traders", role: "admin" },
] as const;
const list = ["# The made-up people who can sign in to the portal. Git-ignored. Never share."];
const now = new Date().toISOString();
for (const { id, ...rest } of people) {
  const p = { id: `${tag}${id}`, ...rest };
  const email = `${p.id}@example.com`;
  const password = randomBytes(12).toString("base64url");
  d1("INSERT OR IGNORE INTO organization (id, name, slug, createdAt) VALUES (?, ?, ?, ?)", [p.company, AP_COMPANIES[p.company], p.company, now]);
  d1(`INSERT INTO "user" (id, name, email, emailVerified, createdAt, updatedAt) VALUES (?, ?, ?, 1, ?, ?) ON CONFLICT (id) DO NOTHING`, [p.id, p.name, email, now, now]);
  d1("INSERT INTO member (id, organizationId, userId, role, createdAt) VALUES (?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING", [`member-${p.id}`, p.company, p.id, p.role, now]);
  d1(`INSERT INTO account (id, accountId, providerId, userId, password, createdAt, updatedAt) VALUES (?, ?, 'credential', ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET password = excluded.password`, [`account-${p.id}`, p.id, p.id, await hashPassword(password), now, now]);
  list.push(`# ${p.name}, ${AP_COMPANIES[p.company]}: ${email}`, `${id.replace("-", "_").toUpperCase()}_PASSWORD=${password}`);
  console.log(`${p.name} at ${AP_COMPANIES[p.company]}: ${email}`);
}
// Part II, step 07: each company's own clock, and the system that may tell us about its new invoices.
for (const company of new Set(people.map((p) => p.company))) {
  d1("INSERT OR IGNORE INTO company_schedule (org_id, time_zone) VALUES (?, ?)", [company, "Asia/Karachi"]);
  d1("INSERT OR IGNORE INTO webhook_senders (sender_id, org_id) VALUES (?, ?)", [`${company}-suppliers`, company]);
}
const file = (local && process.env.LSIW_PEOPLE_FILE) || path.join(portal, local ? ".env.people.laptop" : ".env.people");
writeFileSync(file, `${list.join("\n")}\n`);
console.log(`Their passwords are in ${path.basename(file)}. They were not printed.`);
