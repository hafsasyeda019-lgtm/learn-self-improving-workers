import { env } from "cloudflare:workers";

// Which person's permission a company's automatic runs use, and each company's own clock. All of it is
// in the sign-in database (D1). No business data and no token is here.
export interface AutomaticRow {
  user_id: string;
  vault_id: string;
  status: "on" | "needs_sign_in";
}
export const automaticOf = (orgId: string) =>
  env.AUTH_DB.prepare("SELECT user_id, vault_id, status FROM automatic_runs WHERE org_id = ?").bind(orgId).first<AutomaticRow>();

// What the page shows. The person's name, and never the vault.
export async function describeAutomatic(orgId: string, userId: string) {
  const row = await env.AUTH_DB.prepare(
    `SELECT s.time_zone, s.morning_hour, a.status, a.user_id, u.name FROM company_schedule s
     LEFT JOIN automatic_runs a ON a.org_id = s.org_id LEFT JOIN "user" u ON u.id = a.user_id WHERE s.org_id = ?`,
  ).bind(orgId).first<{ time_zone: string; morning_hour: number; status: string | null; user_id: string | null; name: string | null }>();
  return { state: row?.status ?? "off", by: row?.name ?? null, mine: row?.user_id === userId, time_zone: row?.time_zone ?? null, morning_hour: row?.morning_hour ?? null };
}

// One person for each company. Another person can take over only when the first one's access is gone.
export async function turnOn(orgId: string, userId: string, vaultId: string): Promise<boolean> {
  const done = await env.AUTH_DB.prepare(
    `INSERT INTO automatic_runs (org_id, user_id, vault_id) VALUES (?, ?, ?)
     ON CONFLICT (org_id) DO UPDATE SET user_id = excluded.user_id, vault_id = excluded.vault_id, status = 'on'
     WHERE automatic_runs.user_id = excluded.user_id OR automatic_runs.status = 'needs_sign_in'
        OR NOT EXISTS (SELECT 1 FROM member m WHERE m.organizationId = automatic_runs.org_id AND m.userId = automatic_runs.user_id)`,
  ).bind(orgId, userId, vaultId).run();
  return done.meta.changes > 0;
}
export const turnOff = (orgId: string, userId: string) => env.AUTH_DB.prepare("DELETE FROM automatic_runs WHERE org_id = ? AND user_id = ?").bind(orgId, userId).run();
export const needsSignIn = (orgId: string, userId: string) =>
  env.AUTH_DB.prepare("UPDATE automatic_runs SET status = 'needs_sign_in' WHERE org_id = ? AND user_id = ?").bind(orgId, userId).run();

// The company a webhook sender speaks for. It comes from this table, never from the message.
export const companyOfSender = async (senderId: string) =>
  (await env.AUTH_DB.prepare("SELECT org_id FROM webhook_senders WHERE sender_id = ? AND disabled = 0").bind(senderId).first<{ org_id: string }>())?.org_id;

// ---- The morning.
export interface Clock {
  org_id: string;
  user_id: string;
  time_zone: string;
  morning_hour: number;
  last_day: string | null;
}
export const clocks = async () =>
  (await env.AUTH_DB.prepare(
    `SELECT s.org_id, a.user_id, s.time_zone, s.morning_hour, s.last_day FROM company_schedule s JOIN automatic_runs a ON a.org_id = s.org_id WHERE a.status = 'on'`,
  ).all<Clock>()).results;
// true for the first caller of that day only, also when two ticks run at once.
export const claimDay = async (orgId: string, day: string) =>
  (await env.AUTH_DB.prepare("UPDATE company_schedule SET last_day = ?1 WHERE org_id = ?2 AND (last_day IS NULL OR last_day < ?1)").bind(day, orgId).run()).meta.changes > 0;
export const giveDayBack = (c: Clock, day: string) =>
  env.AUTH_DB.prepare("UPDATE company_schedule SET last_day = ? WHERE org_id = ? AND last_day = ?").bind(c.last_day, c.org_id, day).run();
