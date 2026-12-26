// The record of each run (the `runs` table). Every query runs in forTenant()'s transaction, so
// row-level security applies, and org_id and user_id are in every WHERE as a second guard: a
// person sees the runs they started, not a colleague's.
import { z } from "zod";
import type { Tx } from "./db";

export const Paper = z.strictObject({ invoice: z.string().max(40), verdict: z.enum(["match", "mismatch", "needs a person"]), reason: z.string().max(600), proposed: z.boolean() });
export const NewRun = z.strictObject({ run_id: z.uuid(), session_id: z.string().regex(/^sesn_[a-f0-9]+$/), total: z.number().int().min(0).max(1000) });
export const RunChange = z.strictObject({
  status: z.enum(["running", "paused", "accepted", "needs_review", "failed"]),
  checked: z.number().int().min(0),
  turns: z.number().int().min(0),
  cost_usd: z.number().min(0),
  note: z.string().max(500),
  papers: z.array(Paper).max(1000),
});
export type NewRun = z.infer<typeof NewRun>;
export type RunChange = z.infer<typeof RunChange>;
export interface Owner {
  orgId: string;
  userId: string;
}

const SUMMARY = `run_id::text, session_id, status, total, checked, turns, cost_usd::float8 AS cost_usd, note, request_id::text, started_at, ended_at`;

// false when this person already has an open run at this company.
export async function insertRun(tx: Tx, who: Owner, run: NewRun, requestId: string): Promise<boolean> {
  const rows = await tx.query(
    `INSERT INTO runs (org_id, user_id, run_id, session_id, total, request_id) VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT DO NOTHING RETURNING run_id`,
    [who.orgId, who.userId, run.run_id, run.session_id, run.total, requestId],
  );
  return rows.length === 1;
}

export const listRuns = (tx: Tx, who: Owner) =>
  tx.query(`SELECT ${SUMMARY} FROM runs WHERE org_id = $1 AND user_id = $2 ORDER BY started_at DESC LIMIT 50`, [who.orgId, who.userId]);

export const getRun = async (tx: Tx, who: Owner, runId: string) =>
  (await tx.query(`SELECT ${SUMMARY}, papers FROM runs WHERE org_id = $1 AND user_id = $2 AND run_id = $3`, [who.orgId, who.userId, runId]))[0];

// A finished run is history: only an open one can still change.
export async function changeRun(tx: Tx, who: Owner, runId: string, c: RunChange): Promise<boolean> {
  const rows = await tx.query(
    `UPDATE runs SET status = $4, checked = $5, turns = $6, cost_usd = $7, note = $8, papers = $9::jsonb,
            ended_at = CASE WHEN $4 IN ('running', 'paused') THEN NULL ELSE now() END
     WHERE org_id = $1 AND user_id = $2 AND run_id = $3 AND status IN ('running', 'paused') RETURNING run_id`,
    [who.orgId, who.userId, runId, c.status, c.checked, c.turns, c.cost_usd, c.note, JSON.stringify(c.papers)],
  );
  return rows.length === 1;
}
