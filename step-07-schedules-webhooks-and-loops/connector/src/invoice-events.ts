// Has this invoice message been here before? The learner's design call (NOTES.md, Decisions): the
// same content is a duplicate, whatever its id says, and changed content is new, whatever its id
// says. Both are remembered for 30 days.
import { z } from "zod";
import { getSupplierPaper } from "./ap";
import type { Tx } from "./db";
import { sha256url } from "./portal-identity";

export const REMEMBER_DAYS = 30;
export const InvoiceEvent = z.strictObject({
  request_id: z.uuid(),
  event_id: z.string().min(1).max(100),
  invoice: z.string().regex(/^[A-Z0-9][A-Z0-9-]{1,39}$/),
});
export type InvoiceEvent = z.infer<typeof InvoiceEvent>;
export type EventResult = "new" | "duplicate" | "not_open" | "unknown";

// The message only says that something happened. What the invoice says is read from our own records.
export async function recordEvent(tx: Tx, orgId: string, event: InvoiceEvent): Promise<EventResult> {
  const paper = await getSupplierPaper(tx, orgId, event.invoice);
  if (!paper) return "unknown";
  if (paper.status !== "open") return "not_open";
  const hash = await sha256url(JSON.stringify(paper));

  // Two copies that arrive in the same moment wait for each other here.
  await tx.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [JSON.stringify([orgId, event.invoice])]);
  await tx.query("DELETE FROM invoice_events WHERE org_id = $1 AND received_at < now() - make_interval(days => $2)", [orgId, REMEMBER_DAYS]);
  // Compared with the last run's content only: a total that is changed and later changed back is new again.
  const [last] = await tx.query<{ content_hash: string }>(
    "SELECT content_hash FROM invoice_events WHERE org_id = $1 AND invoice = $2 AND outcome = 'new' ORDER BY received_at DESC LIMIT 1",
    [orgId, event.invoice],
  );
  const result = last?.content_hash === hash ? "duplicate" : "new";
  await tx.query(
    "INSERT INTO invoice_events (org_id, request_id, event_id, invoice, content_hash, outcome, received_at) VALUES ($1, $2, $3, $4, $5, $6, clock_timestamp())",
    [orgId, event.request_id, event.event_id, event.invoice, hash, result],
  );
  return result;
}

// The inbox did not take it, so the sender's next try must not look like a duplicate.
export const forgetEvent = (tx: Tx, orgId: string, requestId: string) =>
  tx.query("UPDATE invoice_events SET outcome = 'not_queued' WHERE org_id = $1 AND request_id = $2 AND outcome = 'new'", [orgId, requestId]);
