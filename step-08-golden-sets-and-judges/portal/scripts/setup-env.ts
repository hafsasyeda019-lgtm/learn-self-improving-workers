// npm run setup:env writes portal/.dev.vars: a fresh sign-in secret, and the two keys the portal
// shares with the connector and the host. Nothing is printed. Lines that are already there stay.
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const folder = join(import.meta.dirname, "..");
const file = join(folder, ".dev.vars");
const find = (path: string, name: string) => (existsSync(path) ? readFileSync(path, "utf8").match(new RegExp(`^${name}=(.+)$`, "m"))?.[1]?.trim() : undefined);
const shared = (part: string, name: string) => {
  const value = find(join(folder, "..", part, ".dev.vars"), name);
  if (!value) throw new Error(`${name} is missing in ${part}/.dev.vars.`);
  return value;
};
const values = {
  BETTER_AUTH_SECRET: find(file, "BETTER_AUTH_SECRET") ?? randomBytes(32).toString("base64url"),
  HOST_API_KEY: shared("host", "HOST_API_KEY"),
  PORTAL_API_KEY: shared("connector", "PORTAL_API_KEY"),
  WEBHOOK_SIGNING_SECRET: find(file, "WEBHOOK_SIGNING_SECRET") ?? randomBytes(32).toString("base64url"),
  PORTAL_CLIENT_SECRET: find(file, "PORTAL_CLIENT_SECRET") ?? randomBytes(32).toString("base64url"),
};
writeFileSync(file, `${Object.entries(values).map(([name, value]) => `${name}=${value}`).join("\n")}\n`);
console.log(`portal/.dev.vars has ${Object.keys(values).join(", ")}.`);
