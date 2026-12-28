import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { z } from "zod";
import type { Failure } from "./triage/acceptance.ts";
import { COMPANIES, type Company, folder } from "./config.ts";
import { ReasonCode, type Row, Verdict } from "./triage/results.ts";

// What a person finds in the morning. It waits here, one file for each session.
const Record_ = z.object({
  session: z.string(), company: z.enum(COMPANIES), status: z.enum(["accepted", "needs_review"]), why: z.string(),
  rows: z.array(z.object({ invoice: z.string(), verdict: Verdict, reason_code: ReasonCode, amount: z.number().nullable(), reason: z.string() })),
  failures: z.array(z.object({ invoice: z.string().nullable(), problem: z.string(), status: z.enum(["pending", "completed"]) })),
});
export type SessionRecord = { session: string; company: Company; status: "accepted" | "needs_review"; why: string; rows: Row[]; failures: Failure[] };
export const sessionsFolder = join(folder, "sessions");

const SAFE_ID = /^sesn_[a-f0-9]+$/;
const file = (id: string, ending: string, at: string) => {
  if (!SAFE_ID.test(id)) throw new Error("That is not a session id.");
  return join(at, `${id}.${ending}`);
};
export async function saveSession(record: SessionRecord, markdown: string, events: unknown, at = sessionsFolder): Promise<string> {
  await mkdir(at, { recursive: true });
  await writeFile(file(record.session, "json", at), `${JSON.stringify(record, null, 2)}\n`);
  await writeFile(file(record.session, "events.json", at), `${JSON.stringify(events, null, 2)}\n`);
  await writeFile(file(record.session, "md", at), markdown);
  return file(record.session, "md", at);
}
export const readSession = async (id: string, at = sessionsFolder): Promise<SessionRecord> => Record_.parse(JSON.parse(await readFile(file(id, "json", at), "utf8")));

const COLUMNS = "invoice,company,reason,session,time";
// The reason is the model's text and may quote a supplier. In quotes it can't add a row, and with
// a ' in front a spreadsheet won't run it as a formula.
const cell = (text: string) => `"${text.replace(/^[=+\-@\t]/, "'$&").replace(/[\r\n]+/g, " ").replaceAll('"', '""')}"`;

// The local list of proposals a person approved. Nothing here can pay. One invoice, one row.
export function approvalList(company: Company, path = join(folder, "approvals.csv")) {
  const read = async () => readFile(path, "utf8").catch((error: NodeJS.ErrnoException) => (error.code === "ENOENT" ? "" : Promise.reject(error)));
  const has = async (invoice: string) => (await read()).split("\n").some((line) => line.startsWith(`${cell(invoice)},${cell(company)},`));
  return {
    has,
    async add(proposal: { invoice: string; reason: string }, session: string): Promise<boolean> {
      if (await has(proposal.invoice)) return false;
      await mkdir(dirname(path), { recursive: true });
      await appendFile(path, `${(await read()) ? "" : `${COLUMNS}\n`}${[proposal.invoice, company, proposal.reason, session, new Date().toISOString()].map(cell).join(",")}\n`);
      return true;
    },
  };
}
export type ApprovalList = ReturnType<typeof approvalList>;
