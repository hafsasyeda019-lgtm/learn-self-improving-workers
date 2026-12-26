import type { Seen } from "./evidence.ts";
import { PAGE_SIZE } from "./names.ts";
import { PROPOSE } from "./names.ts";
import type { Row } from "./results.ts";

const REMINDER = "These papers are matches, and you have not proposed them yet:";

// All the tasks of one run, written before it starts, so the host needs nothing more from this
// computer. Our own code reads the list, and each task starts where the one before it ends.
export function pageTasks(open: ReadonlyMap<string, Seen>): string[] {
  const numbers = [...open.keys()];
  const tasks: string[] = [];
  for (let i = 0; i < numbers.length; i += PAGE_SIZE) {
    tasks.push(`Call list_open_invoices once, with after ${i === 0 ? "null" : `"${numbers[i - 1]}"`} and limit ${PAGE_SIZE}. Decide every paper it returns, and propose the matches.`);
  }
  return tasks;
}
export const remindTask = (missing: Row[]): string => `${REMINDER}\n${missing.map((r) => `- ${r.invoice}: ${r.reason}`).join("\n")}\nCall ${PROPOSE} for each of them, all in the same turn. Then reply with only: done.`;
export const isReminder = (text: string) => text.startsWith(REMINDER);
