import { z } from "zod";
import type { AutomaticRow, Clock } from "./automatic.ts";

// What goes on the inbox queue: the tenant envelope (company, person, request id) and what woke the
// worker. The request id becomes the run's id, so a message that is delivered twice makes one run.
const Envelope = { orgId: z.string().min(1).max(100), userId: z.string().min(1).max(100), requestId: z.uuid() };
export const InboxEvent = z.discriminatedUnion("startedBy", [
  z.strictObject({ ...Envelope, startedBy: z.literal("schedule"), day: z.iso.date() }),
  z.strictObject({ ...Envelope, startedBy: z.literal("webhook"), eventId: z.string().min(1).max(100), invoice: z.string().max(40) }),
]);
export type InboxEvent = z.infer<typeof InboxEvent>;
export const isDeadLetter = (queue: string) => queue.endsWith("-dlq");

const log = (what: string, fields: Record<string, unknown>) => console.log(JSON.stringify({ inbox: what, ...fields }));
const text = (error: unknown) => (error instanceof Error ? error.message : "unknown");

// The date and hour on a company's own wall.
export function localTime(now: number, timeZone: string): { day: string; hour: number } {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(now).map((p) => [p.type, p.value]));
  return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}
// From the company's morning hour until noon, so a morning that was missed by a fault is still caught.
export const isMorning = (hour: number, morningHour: number) => hour >= morningHour && hour < 12;

export interface TickDeps {
  clocks: () => Promise<Clock[]>;
  claimDay: (orgId: string, day: string) => Promise<boolean>;
  giveDayBack: (clock: Clock, day: string) => Promise<unknown>;
  send: (event: InboxEvent) => Promise<unknown>;
}
// Every 15 minutes: whose morning has come, and has had no triage today?
export async function tick(now: number, deps: TickDeps): Promise<void> {
  for (const clock of await deps.clocks()) {
    try {
      const { day, hour } = localTime(now, clock.time_zone);
      if (!isMorning(hour, clock.morning_hour) || !(await deps.claimDay(clock.org_id, day))) continue;
      const event: InboxEvent = { orgId: clock.org_id, userId: clock.user_id, requestId: crypto.randomUUID(), startedBy: "schedule", day };
      try {
        await deps.send(event);
      } catch (error) {
        await deps.giveDayBack(clock, day);
        throw error;
      }
      log("morning", { org: clock.org_id, requestId: event.requestId, day });
    } catch (error) {
      // One company's fault must not cost the others their morning.
      console.error(JSON.stringify({ inbox: "tick failed", org: clock.org_id, problem: text(error) }));
    }
  }
}

export interface ConsumeDeps {
  automaticOf: (orgId: string) => Promise<AutomaticRow | null>;
  // Hands the event to the one keeper of this person's automatic runs, which starts one session for it.
  take: (event: InboxEvent) => Promise<unknown>;
  giveUp: (event: InboxEvent) => Promise<unknown>;
}
type InboxMessage = Pick<Message, "body" | "ack" | "retry" | "id">;
export async function consume(message: InboxMessage, dead: boolean, deps: ConsumeDeps): Promise<void> {
  const read = InboxEvent.safeParse(message.body);
  if (!read.success) {
    // It will not get better by trying again.
    console.error(JSON.stringify({ inbox: "unreadable", id: message.id }));
    return message.ack();
  }
  const event = read.data;
  const about = { org: event.orgId, user: event.userId, requestId: event.requestId, startedBy: event.startedBy };
  try {
    // The envelope is checked again now: automatic runs may have been turned off, or handed to
    // somebody else, while the message waited. Whether the person is still in the company is asked of
    // the sign-in server at the start of the run, so that a refusal is written in the runs table.
    const row = await deps.automaticOf(event.orgId);
    if (!row || row.user_id !== event.userId || row.status !== "on") {
      log("dropped", { ...about, why: "no permission for automatic runs" });
      return message.ack();
    }
    if (dead) {
      console.error(JSON.stringify({ inbox: "gave up", ...about }));
      await deps.giveUp(event);
    } else await deps.take(event);
    message.ack();
  } catch (error) {
    console.error(JSON.stringify({ inbox: "try again", ...about, problem: text(error) }));
    message.retry({ delaySeconds: 30 });
  }
}
