// The record of each run (the `runs` table). Every query runs in forTenant()'s transaction, so
// row-level security applies, and org_id and user_id are in every WHERE as a second guard: a
// person sees the runs they started, not a colleague's.
import { z } from "zod";
import { getOrderForAp, listOpenPapers, type OpenPaper } from "./ap";
import type { Tx } from "./db";
import { SavedDecision } from "../../shared/triage-result.ts";

// One checked decision, in the same shape the worker had to hand in. Anything else is refused.
export { SavedDecision as Paper } from "../../shared/triage-result.ts";
export const NewRun = z.strictObject({ run_id: z.uuid(), session_id: z.string().regex(/^sesn_[a-f0-9]+$/), total: z.number().int().min(0).max(1000) });
// A run that nobody started by hand. Its id is the id of the message that asked for it, so a message
// that is delivered twice can't make two. `refused` is a run that ended before it began.
export const StartedBy = z.enum(["schedule", "webhook"]);
export const AutomaticRun = z.union([
  NewRun.extend({ started_by: StartedBy }),
  z.strictObject({ run_id: z.uuid(), started_by: StartedBy, refused: z.string().min(1).max(500) }),
]);
export type AutomaticRun = z.infer<typeof AutomaticRun>;
export const Attempt = z.strictObject({ attempt: z.number().int().min(1).max(10), at: z.iso.datetime(), passed: z.boolean(), problems: z.array(z.string().max(700)).max(50) });
export const RunChange = z.strictObject({
  status: z.enum(["running", "paused", "passed", "failed"]),
  checked: z.number().int().min(0),
  turns: z.number().int().min(0),
  cost_usd: z.number().min(0),
  note: z.string().max(500),
  papers: z.array(SavedDecision).max(1000),
  attempts: z.array(Attempt).max(10),
});
export type NewRun = z.infer<typeof NewRun>;
export type RunChange = z.infer<typeof RunChange>;
export interface Owner {
  orgId: string;
  userId: string;
}

const SUMMARY = `run_id::text, session_id, status, total, checked, turns, cost_usd::float8 AS cost_usd, note, started_by, request_id::text, started_at, ended_at`;

// false when this person already has an open run at this company.
export async function insertRun(tx: Tx, who: Owner, run: NewRun, requestId: string): Promise<boolean> {
  const rows = await tx.query(
    `INSERT INTO runs (org_id, user_id, run_id, session_id, total, request_id) VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT DO NOTHING RETURNING run_id`,
    [who.orgId, who.userId, run.run_id, run.session_id, run.total, requestId],
  );
  return rows.length === 1;
}

// "exists": this message already made its run. "busy": another automatic run of this company is open.
export async function insertAutomaticRun(tx: Tx, who: Owner, run: AutomaticRun, requestId: string): Promise<"made" | "exists" | "busy"> {
  const refused = "refused" in run;
  // A run whose end was never written down must not keep the company's next mornings shut.
  await tx.query(
    `UPDATE runs SET status = 'failed', note = 'The end of this run was never recorded.', ended_at = now()
     WHERE org_id = $1 AND user_id = $2 AND started_by <> 'person' AND status IN ('running', 'paused') AND started_at < now() - interval '2 hours'`,
    [who.orgId, who.userId],
  );
  const rows = await tx.query(
    `INSERT INTO runs (org_id, user_id, run_id, session_id, total, request_id, started_by, status, note, ended_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CASE WHEN $8 = 'failed' THEN now() END) ON CONFLICT DO NOTHING RETURNING run_id`,
    [who.orgId, who.userId, run.run_id, refused ? null : run.session_id, refused ? 0 : run.total, requestId, run.started_by, refused ? "failed" : "running", refused ? run.refused : ""],
  );
  if (rows.length) return "made";
  const [same] = await tx.query<{ session_id: string | null }>("SELECT session_id FROM runs WHERE org_id = $1 AND user_id = $2 AND run_id = $3", [who.orgId, who.userId, run.run_id]);
  if (!same) return "busy";
  // The same run asked for again, because the first answer was lost on the way.
  return !refused && same.session_id === run.session_id ? "made" : "exists";
}

// Every open paper with its order, for our own check of a run. No model reads this.
export async function openPapers(tx: Tx, orgId: string): Promise<{ paper: OpenPaper; order: Awaited<ReturnType<typeof getOrderForAp>> | null }[]> {
  const { items } = await listOpenPapers(tx, orgId, null, 1000);
  const orders = new Map<string, Awaited<ReturnType<typeof getOrderForAp>>>();
  for (const { purchase_order: number } of items) if (number && !orders.has(number)) orders.set(number, await getOrderForAp(tx, orgId, number));
  return items.map((paper) => ({ paper, order: (paper.purchase_order && orders.get(paper.purchase_order)) || null }));
}

export const listRuns = (tx: Tx, who: Owner) =>
  tx.query(`SELECT ${SUMMARY} FROM runs WHERE org_id = $1 AND user_id = $2 ORDER BY started_at DESC LIMIT 50`, [who.orgId, who.userId]);

export const getRun = async (tx: Tx, who: Owner, runId: string) =>
  (await tx.query(`SELECT ${SUMMARY}, papers, attempts FROM runs WHERE org_id = $1 AND user_id = $2 AND run_id = $3`, [who.orgId, who.userId, runId]))[0];

// A finished run is history: only an open one can still change.
export async function changeRun(tx: Tx, who: Owner, runId: string, c: RunChange): Promise<boolean> {
  const rows = await tx.query(
    `UPDATE runs SET status = $4, checked = $5, turns = $6, cost_usd = $7, note = $8, papers = $9::jsonb, attempts = $10::jsonb,
            ended_at = CASE WHEN $4 IN ('running', 'paused') THEN NULL ELSE now() END
     WHERE org_id = $1 AND user_id = $2 AND run_id = $3 AND status IN ('running', 'paused') RETURNING run_id`,
    [who.orgId, who.userId, runId, c.status, c.checked, c.turns, c.cost_usd, c.note, JSON.stringify(c.papers), JSON.stringify(c.attempts)],
  );
  return rows.length === 1;
}
