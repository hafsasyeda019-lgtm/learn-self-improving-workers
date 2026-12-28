import { describe, expect, it, vi } from "vitest";
import type { Clock } from "../src/automatic.ts";
import { consume, type InboxEvent, isMorning, localTime, tick } from "../src/inbox.ts";
import { checkWebhook, senderKey, sign } from "../src/webhook.ts";

const SECRET = "a-test-secret-that-is-long-enough-0001";
const NOW = Date.UTC(2026, 11, 27, 2, 5);

describe("the morning", () => {
  it("reads the clock on each company's own wall", () => {
    // 02:05 in London is 07:05 in Karachi, and still the evening before in New York.
    expect(localTime(NOW, "Asia/Karachi")).toEqual({ day: "2026-12-27", hour: 7 });
    expect(localTime(NOW, "Europe/London")).toEqual({ day: "2026-12-27", hour: 2 });
    expect(localTime(NOW, "America/New_York")).toEqual({ day: "2026-12-26", hour: 21 });
    expect(localTime(Date.UTC(2026, 11, 27, 0, 0), "Europe/London").hour).toBe(0);
  });
  it("comes at the same local hour in winter and in summer", () => {
    expect(isMorning(localTime(Date.UTC(2026, 0, 15, 7, 0), "Europe/London").hour, 7)).toBe(true);
    expect(isMorning(localTime(Date.UTC(2026, 6, 15, 6, 0), "Europe/London").hour, 7)).toBe(true);
    expect(isMorning(localTime(Date.UTC(2026, 6, 15, 5, 45), "Europe/London").hour, 7)).toBe(false);
  });

  const world = (zones: Record<string, string>) => {
    const all: Clock[] = Object.entries(zones).map(([org_id, time_zone]) => ({ org_id, user_id: `${org_id}-clerk`, time_zone, morning_hour: 7, last_day: null }));
    const sent: InboxEvent[] = [];
    return {
      sent, all,
      deps: {
        clocks: async () => all,
        claimDay: async (org: string, day: string) => {
          const c = all.find((x) => x.org_id === org)!;
          return c.last_day === null || c.last_day < day ? ((c.last_day = day), true) : false;
        },
        giveDayBack: async (c: Clock) => void (all.find((x) => x.org_id === c.org_id)!.last_day = null),
        send: async (e: InboxEvent) => void sent.push(e),
      },
    };
  };
  it("queues one triage for each company and day, with the tenant envelope", async () => {
    const w = world({ karachi: "Asia/Karachi", london: "Europe/London" });
    for (let quarter = 0; quarter < 96; quarter++) await tick(NOW + quarter * 15 * 60_000, w.deps);
    expect(w.sent.map((e) => [e.orgId, e.userId, e.startedBy === "schedule" && e.day])).toEqual([["karachi", "karachi-clerk", "2026-12-27"], ["london", "london-clerk", "2026-12-27"]]);
    expect(new Set(w.sent.map((e) => e.requestId)).size).toBe(2);
  });
  it("goes on to the next company after a fault, and tries that one again later", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const w = world({ broken: "Not/AZone", karachi: "Asia/Karachi" });
    let fail = true;
    const deps = { ...w.deps, send: async (e: InboxEvent) => (fail ? Promise.reject(new Error("queue away")) : void w.sent.push(e)) };
    await tick(NOW, deps);
    expect(w.sent).toEqual([]);
    fail = false;
    await tick(NOW + 15 * 60_000, deps);
    expect(w.sent.map((e) => e.orgId)).toEqual(["karachi"]);
  });
});

describe("a webhook's signature", () => {
  const body = JSON.stringify({ id: "m1", company: "karachi-foods", invoice: "INV-KF-1001" });
  const stamp = String(Math.floor(NOW / 1000));
  const headers = async (o: { sender?: string; signer?: string; stamp?: string; body?: string; signature?: string } = {}) => {
    const sender = o.sender ?? "kf-suppliers";
    return new Headers({ "x-stockroom-sender": sender, "x-stockroom-timestamp": o.stamp ?? stamp, "x-stockroom-signature": o.signature ?? (await sign(await senderKey(SECRET, o.signer ?? sender), o.stamp ?? stamp, o.body ?? body)) });
  };
  it("lets a good one through", async () => {
    expect(await checkWebhook(await headers(), body, SECRET, NOW)).toEqual({ senderId: "kf-suppliers", message: JSON.parse(body) });
  });
  it("refuses a wrong, missing, old or borrowed one", async () => {
    const refused = async (h: Headers, sent = body, secret = SECRET, now = NOW) => expect(await checkWebhook(h, sent, secret, now)).toMatchObject({ status: 401 });
    await refused(await headers({ signature: "0".repeat(64) }));
    await refused(new Headers());
    await refused(await headers(), body.replace("1001", "1002"));
    await refused(await headers(), body, SECRET, NOW + 6 * 60_000);
    // Another company's sender signs with its own key.
    await refused(await headers({ signer: "lt-suppliers" }));
    await refused(await headers(), body, "");
  });
  it("refuses a signed message with anything extra in it", async () => {
    const more = JSON.stringify({ ...JSON.parse(body), total: 5 });
    expect(await checkWebhook(await headers({ body: more }), more, SECRET, NOW)).toMatchObject({ status: 400 });
  });
});

describe("the consumer", () => {
  const event: InboxEvent = { orgId: "karachi-foods", userId: "ana", requestId: crypto.randomUUID(), startedBy: "webhook", eventId: "m1", invoice: "INV-KF-1001" };
  const run = async (body: unknown, row: { user_id: string; status: "on" | "needs_sign_in" } | null, dead = false, take = vi.fn(async () => {})) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "log").mockImplementation(() => {});
    const [message, giveUp] = [{ id: "1", body: body as InboxEvent, ack: vi.fn(), retry: vi.fn() }, vi.fn(async () => {})];
    await consume(message, dead, { automaticOf: async () => row && { ...row, vault_id: "v" }, take, giveUp });
    return { take: take.mock.calls.length, giveUp: giveUp.mock.calls.length, ack: message.ack.mock.calls.length, retry: message.retry.mock.calls.length };
  };
  it("starts work only when the envelope still holds", async () => {
    expect(await run(event, { user_id: "ana", status: "on" })).toEqual({ take: 1, giveUp: 0, ack: 1, retry: 0 });
    const dropped = { take: 0, giveUp: 0, ack: 1, retry: 0 };
    expect(await run(event, null)).toEqual(dropped);
    expect(await run(event, { user_id: "bilal", status: "on" })).toEqual(dropped);
    expect(await run(event, { user_id: "ana", status: "needs_sign_in" })).toEqual(dropped);
    for (const bad of [{ ...event, orgId: undefined }, { ...event, userId: "" }, { ...event, extra: 1 }, "text"]) expect(await run(bad, { user_id: "ana", status: "on" })).toEqual(dropped);
  });
  it("tries again after a fault, and gives up from the dead-letter queue", async () => {
    expect(await run(event, { user_id: "ana", status: "on" }, false, vi.fn(async () => Promise.reject(new Error("away"))))).toMatchObject({ ack: 0, retry: 1 });
    expect(await run(event, { user_id: "ana", status: "on" }, true)).toEqual({ take: 0, giveUp: 1, ack: 1, retry: 0 });
  });
});
