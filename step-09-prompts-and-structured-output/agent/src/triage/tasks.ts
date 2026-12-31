import type { Seen } from "./evidence.ts";
import { PAGE_SIZE } from "./names.ts";
import { PROPOSE, SUBMIT } from "./names.ts";
import type { Row } from "./results.ts";

const REMINDER = "These papers are matches, and you have not proposed them yet:";

// All the tasks of one run, written before it starts, so the host needs nothing more from this
// computer. Our own code reads the list, and each task starts where the one before it ends.
export function pageTasks(open: ReadonlyMap<string, Seen>): string[] {
  const numbers = [...open.keys()];
  const tasks: string[] = [];
  for (let i = 0; i < numbers.length; i += PAGE_SIZE) {
    tasks.push(`Call list_open_invoices once, with after ${i === 0 ? "null" : `"${numbers[i - 1]}"`} and limit ${PAGE_SIZE}. Decide every paper it returns. Then propose the matches and call ${SUBMIT} with every decision, in the same turn.`);
  }
  return tasks;
}
// One paper only, for a run that a webhook started. It is the next one after the paper before it.
export function oneTask(open: ReadonlyMap<string, Seen>, number: string): string {
  const before = [...open.keys()][[...open.keys()].indexOf(number) - 1];
  return `Call list_open_invoices once, with after ${before ? `"${before}"` : "null"} and limit 1. Decide the paper it returns. Then propose it if it is a match and call ${SUBMIT} with your decision, in the same turn.`;
}
// Where the first task began to read, as its own words say it.
export function startOf(events: { type: string; text?: unknown }[]): string {
  const first = events.find((e) => e.type === "user.message");
  return /with after (null|"[A-Z0-9-]+") and limit/.exec(String(first?.text))?.[1] ?? "null";
}
export const remindTask = (missing: Row[]): string => `${REMINDER}\n${missing.map((r) => `- ${r.invoice}: ${r.reason}`).join("\n")}\nCall ${PROPOSE} for each of them, all in the same turn. Then reply with only: done.`;
export const isReminder = (text: string) => text.startsWith(REMINDER);
