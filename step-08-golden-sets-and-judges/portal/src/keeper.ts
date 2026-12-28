import { DurableObject } from "cloudflare:workers";
import { readFacts } from "../../agent/src/triage/facts.ts";
import type { HostEvent } from "../../agent/src/triage/events.ts";
import { readEvents } from "../../agent/src/triage/events.ts";
import type { Seen } from "../../agent/src/triage/evidence.ts";
import { type Attempt, checkedRows, review } from "../../agent/src/triage/review.ts";
import type { Row } from "../../agent/src/triage/results.ts";
import { oneTask, pageTasks } from "../../agent/src/triage/tasks.ts";
import { automaticOf, needsSignIn, turnOff, turnOn } from "./automatic.ts";
import type { InboxEvent } from "./inbox.ts";
import { automatic, exchangeCode, host, runs, ServiceError, signInUrl } from "./services.ts";

export interface Who {
  userId: string;
  orgId: string;
}
interface Pending {
  nonce: string;
  verifier: string;
  runId: string;
  endsAt: number;
}
interface Current {
  runId: string;
  session: string;
  vault: string;
  ticket: string;
  status: "running" | "paused";
  open: [string, Seen][];
  checked: number;
  turns: number;
  usd: number;
  rows: Row[];
  problems: number;
  // The person left the company while this ran.
  removed: boolean;
  startedBy: "person" | InboxEvent["startedBy"];
  // Each check of this run's work by our own code: the outer loop's own record.
  attempts: (Attempt & { at: string })[];
}
// The standing permission: only in the keeper of a person's automatic runs.
interface Standing {
  who: Who;
  vault: string;
  ticket: string;
}
// An event whose session has started, kept until its run is written down.
interface Starting {
  event: InboxEvent;
  session: string;
  open: [string, Seen][];
}
export type Connected = { runId: string } | { automatic: true } | { problem: string };

const EVERY_MS = 3000;
const START_TRIES = 6;
const GONE = "Access has ended: the sign-in server refused to renew it. Sign in again to turn automatic runs back on.";
const LEFT = "You are no longer a member of this company, so the run was stopped.";
const SIGN_IN_MS = 10 * 60_000;
const url64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
const random = () => url64(crypto.getRandomValues(new Uint8Array(32)));

// One keeper for one person at one company. index.ts picks it from the sign-in, so nobody can reach
// another person's. It starts the run, watches it when the browser is closed, checks the finished
// work, and has the run's credential removed at the end. It never stores a token.
//
// A person's automatic runs have a keeper of their own, with a vault of its own. It takes the events
// from the inbox and starts one session for each, one after the other.
// How the sign-in's way back finds the right keeper (index.ts).
export const AUTOMATIC_STATE = "auto.";
export class Keeper extends DurableObject<Env> {
  // Step 1: where the browser goes to sign in. The same button starts a run or continues a paused one.
  async prepare(forAutomatic = false): Promise<{ url: string } | { problem: string }> {
    const now = this.#current();
    if (now?.status === "running" && !forAutomatic) return { problem: "You already have a run that is still working." };
    const pending: Pending = { nonce: `${forAutomatic ? AUTOMATIC_STATE : ""}${random()}`, verifier: random(), runId: now?.runId ?? crypto.randomUUID(), endsAt: Date.now() + SIGN_IN_MS };
    this.ctx.storage.kv.put("pending", pending);
    const challenge = url64(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pending.verifier))));
    return { url: signInUrl(pending.nonce, challenge) };
  }

  // Step 2: the browser is back with a one-time code. `who` is the portal's own sign-in.
  // A browser may send the same address twice (a second click, a reload). Both get the one answer.
  #last: { state: string; answer: Promise<Connected> } | undefined;
  signedIn(who: Who, sessionToken: string, state: string, code: string): Promise<Connected> {
    if (this.#last?.state !== state) this.#last = { state, answer: this.#signedIn(who, sessionToken, state, code) };
    return this.#last.answer;
  }

  async #signedIn(who: Who, sessionToken: string, state: string, code: string): Promise<Connected> {
    const pending = this.ctx.storage.kv.get<Pending>("pending");
    this.ctx.storage.kv.delete("pending");
    if (!pending || pending.nonce !== state || pending.endsAt < Date.now()) return { problem: "That sign-in is too old, or was not started here. Please start again." };
    const { credential, userId, orgId } = await exchangeCode(code, pending.verifier);
    // The token must be this same person's, for this same company, or the vault stays shut.
    if (userId !== who.userId || orgId !== who.orgId) return { problem: "You signed in as somebody else. Use the same account as in the portal." };

    if (state.startsWith(AUTOMATIC_STATE)) return this.#turnOn(who, sessionToken, credential);

    const paused = this.#current();
    const vault = await this.#vaultOf(who);
    if (paused?.status === "paused" && paused.runId === pending.runId) {
      await host.putCredential(vault, credential);
      await host.send(paused.session, { type: "user.resume" });
      this.#save({ ...paused, status: "running" });
      await this.#write(paused, "running", "");
      await this.ctx.storage.setAlarm(Date.now() + EVERY_MS);
      return { runId: paused.runId };
    }
    if (paused) return { problem: "You already have an open run." };

    // The list of papers is read with the person's own token, so the tasks cover what they may see.
    const open = await readFacts({ url: credential.url, token: credential.access_token });
    if (open.size === 0) return { problem: "Your company has no open invoices." };
    await host.putCredential(vault, credential);
    let session: string;
    try {
      session = await host.startSession({ agent: this.env.AGENT_ID, environment: this.env.ENVIRONMENT_ID, company: who.orgId, person: who.userId, vault_ids: [vault], limits: JSON.parse(this.env.LIMITS), messages: pageTasks(open) });
    } catch (error) {
      await host.removeCredential(vault);
      throw error;
    }
    let ticket: string;
    try {
      ticket = await runs.create(sessionToken, { run_id: pending.runId, session_id: session, total: open.size });
    } catch (error) {
      // No record, no run: without its credential the session stops at its next step.
      await host.removeCredential(vault);
      throw error;
    }
    this.#save({ runId: pending.runId, session, vault, ticket, status: "running", open: [...open], checked: 0, turns: 0, usd: 0, rows: [], problems: 0, removed: false, startedBy: "person", attempts: [] });
    await this.ctx.storage.setAlarm(Date.now() + EVERY_MS);
    return { runId: pending.runId };
  }

  // What the page adds to the record while a run is open: the papers that still wait.
  pending(runId: string): string[] {
    const c = this.#current();
    return c?.runId === runId ? c.open.map(([number]) => number).filter((n) => !c.rows.some((r) => r.invoice === n)) : [];
  }

  // ---- Automatic runs.

  // The person allowed it once. From here the vault renews the short-lived token until they turn it
  // off or lose their access (the learner's decision, NOTES.md).
  async #turnOn(who: Who, sessionToken: string, credential: Record<string, unknown>): Promise<Connected> {
    const before = await automaticOf(who.orgId);
    const vault = this.ctx.storage.kv.get<Standing>("standing")?.vault ?? (await host.createVault(who.orgId, who.userId));
    const ticket = await automatic.ticket(sessionToken);
    await host.putCredential(vault, { ...credential, standing: true });
    if (!(await turnOn(who.orgId, who.userId, vault))) {
      await host.removeCredential(vault);
      return { problem: "A colleague has already turned on automatic runs for your company." };
    }
    if (before && before.vault_id !== vault) await host.removeCredential(before.vault_id);
    this.ctx.storage.kv.put("standing", { who, vault, ticket } satisfies Standing);
    return { automatic: true };
  }

  // Off means off now: the token is revoked, and a run that is still working stops at its next step.
  async turnOff(): Promise<void> {
    const standing = this.ctx.storage.kv.get<Standing>("standing");
    if (!standing) return;
    await turnOff(standing.who.orgId, standing.who.userId);
    this.ctx.storage.kv.put("inbox", []);
    await host.removeCredential(standing.vault);
  }

  // A checked webhook. The connector reads the real invoice and says whether this is news.
  async webhook(eventId: string, invoice: string): Promise<"queued" | "duplicate" | "not_open" | "unknown"> {
    const { who, ticket } = this.#standing();
    const requestId = crypto.randomUUID();
    const result = await automatic.event(ticket, { request_id: requestId, event_id: eventId, invoice });
    if (result !== "new") return result;
    try {
      await this.env.INBOX.send({ ...who, requestId, startedBy: "webhook", eventId, invoice });
    } catch (error) {
      // Not in the inbox, so the sender's next try must count as new.
      await automatic.forget(ticket, requestId);
      throw error;
    }
    return "queued";
  }

  // From the inbox. The same message twice is taken once.
  async take(event: InboxEvent): Promise<void> {
    const seen = this.ctx.storage.kv.get<string[]>("seen") ?? [];
    if (seen.includes(event.requestId)) return;
    this.ctx.storage.kv.put("seen", [...seen, event.requestId].slice(-200));
    this.ctx.storage.kv.put("inbox", [...this.#inbox(), event]);
    if (this.#current()?.status !== "running" && (await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now());
  }
  async giveUp(event: InboxEvent): Promise<void> {
    await this.#refused(event, "The inbox could not start this run.");
  }

  // Starts the first event that waits. Returns when to come back, or undefined when nothing waits.
  async #startNext(): Promise<number | undefined> {
    const event = this.#inbox()[0];
    if (!event) return undefined;
    const done = () => {
      this.ctx.storage.kv.put("inbox", this.#inbox().filter((e) => e.requestId !== event.requestId));
      this.ctx.storage.kv.delete("tries");
      this.ctx.storage.kv.delete("starting");
      return this.#inbox().length ? 0 : undefined;
    };
    try {
      return (await this.#start(event)) ? (done(), EVERY_MS) : done();
    } catch (error) {
      const tries = (this.ctx.storage.kv.get<number>("tries") ?? 0) + 1;
      console.error(JSON.stringify({ requestId: event.requestId, tries, problem: error instanceof Error ? error.message : "unknown" }));
      this.ctx.storage.kv.put("tries", tries);
      if (tries < START_TRIES) return 10_000 * tries;
      const starting = this.ctx.storage.kv.get<Starting>("starting");
      await this.#refused(event, "The run could not be started: a service behind the portal did not answer.").catch(() => undefined);
      if (starting?.event.requestId === event.requestId) await host.send(starting.session, { type: "user.close" }).catch(() => undefined);
      return done();
    }
  }

  // One session for one event. Returns false when there is nothing to run.
  async #start(event: InboxEvent): Promise<boolean> {
    const { who, vault, ticket } = this.#standing();
    const row = await automaticOf(who.orgId);
    if (event.orgId !== who.orgId || event.userId !== who.userId || row?.user_id !== who.userId || row.status !== "on") {
      console.log(JSON.stringify({ inbox: "dropped", requestId: event.requestId, why: "no permission for automatic runs" }));
      return false;
    }
    let starting = this.ctx.storage.kv.get<Starting>("starting");
    if (starting?.event.requestId !== event.requestId) {
      // Asked before anything is read: does the sign-in server still agree?
      const permission = await host.renew(vault);
      if (permission === "refused") return (await this.#refused(event, GONE), await needsSignIn(who.orgId, who.userId), false);
      if (permission === "unreachable") throw new Error("The sign-in server did not answer.");

      const all = await automatic.papers(ticket, event.requestId);
      const one = event.startedBy === "webhook" ? all.get(event.invoice) : undefined;
      const open = event.startedBy === "webhook" ? new Map(one ? [[event.invoice, one]] : []) : all;
      if (open.size === 0) {
        console.log(JSON.stringify({ inbox: "nothing to do", requestId: event.requestId }));
        return false;
      }
      const messages = event.startedBy === "webhook" ? [oneTask(all, event.invoice)] : pageTasks(open);
      const session = await host.startSession({ agent: this.env.AGENT_ID, environment: this.env.ENVIRONMENT_ID, company: who.orgId, person: who.userId, vault_ids: [vault], limits: JSON.parse(this.env.LIMITS), messages });
      starting = { event, session, open: [...open] };
      this.ctx.storage.kv.put("starting", starting);
    }
    const { session, open } = starting;
    const runTicket = await automatic.createRun(ticket, { run_id: event.requestId, started_by: event.startedBy, session_id: session, total: open.length });
    this.#save({ runId: event.requestId, session, vault, ticket: runTicket, status: "running", open, checked: 0, turns: 0, usd: 0, rows: [], problems: 0, removed: false, startedBy: event.startedBy, attempts: [] });
    return true;
  }

  // A run that ended before it began is in the record too, with the reason.
  async #refused(event: InboxEvent, why: string): Promise<void> {
    try {
      await automatic.createRun(this.#standing().ticket, { run_id: event.requestId, started_by: event.startedBy, refused: why });
    } catch (error) {
      if (!(error instanceof ServiceError && error.status === 409)) throw error;
    }
  }
  #standing(): Standing {
    const standing = this.ctx.storage.kv.get<Standing>("standing");
    if (!standing) throw new Error("Automatic runs were never turned on here.");
    return standing;
  }
  #inbox(): InboxEvent[] {
    return this.ctx.storage.kv.get<InboxEvent[]>("inbox") ?? [];
  }

  // ---- Following a run to its end.

  override async alarm(): Promise<void> {
    const c = this.#current();
    if (!c || c.status !== "running") {
      const next = await this.#startNext();
      if (next !== undefined) await this.ctx.storage.setAlarm(Date.now() + next);
      return;
    }
    try {
      const next = await this.#look(c);
      if (next !== undefined) await this.ctx.storage.setAlarm(Date.now() + next);
      else if (this.#inbox().length) await this.ctx.storage.setAlarm(Date.now());
    } catch (error) {
      // A lost connection says nothing about the run, so ask again, a little later each time.
      console.error(JSON.stringify({ run: c.runId, problem: error instanceof Error ? error.message : "unknown" }));
      this.#save({ ...c, problems: c.problems + 1 });
      if (c.problems < 40) return void (await this.ctx.storage.setAlarm(Date.now() + EVERY_MS * Math.min(1 + c.problems, 10)));
      if (c.startedBy === "person") await host.removeCredential(c.vault).catch(() => undefined);
      await this.#write(c, "failed", "The run could not be followed to its end.").catch(() => undefined);
      this.ctx.storage.kv.delete("current");
      if (this.#inbox().length) await this.ctx.storage.setAlarm(Date.now());
    }
  }

  // One look at the session. Returns when to look again, or undefined when there is nothing to wait for.
  async #look(before: Current): Promise<number | undefined> {
    const { session, events } = await host.read(before.session);
    const open = new Map(before.open);
    const rows = this.#latest(events, open);
    const c: Current = { ...before, rows, checked: rows.length, turns: session.turns, usd: session.usd, problems: 0 };
    this.#save(c);

    if (session.status === "running") {
      if (c.checked !== before.checked || c.turns >= before.turns + 5) await this.#write(c, "running", "");
      return EVERY_MS;
    }
    if (c.removed) return this.#end(c, "failed", LEFT);
    // The connector refuses a person who has left at once. Ask, so the record gives the real reason.
    if (session.stop === "error" && !(await this.#write(c, "running", ""))) return this.#end(c, "failed", LEFT);
    const move = review(open, events);
    if ("attempt" in move && move.attempt && !c.attempts.some((a) => a.attempt === move.attempt!.attempt)) {
      const { attempt, passed, problems } = move.attempt;
      c.attempts = [...c.attempts, { attempt, passed, problems: problems.slice(0, 50).map((p) => p.slice(0, 700)), at: new Date().toISOString() }];
      this.#save(c);
      await this.#write(c, "running", "");
    }
    if ("send" in move) {
      for (const event of move.send) await host.send(c.session, event);
      return EVERY_MS;
    }
    if ("paused" in move && c.startedBy !== "person") {
      // Nobody is there to sign in. A sign-in server that is only away gets some more time.
      if (await host.holds(c.vault)) {
        if (before.problems >= 10) return this.#end(c, "failed", "The sign-in server did not answer, so the run was stopped.");
        this.#save({ ...c, problems: before.problems + 1 });
        await host.send(c.session, { type: "user.resume" });
        return EVERY_MS * 5;
      }
      const row = await automaticOf(this.#standing().who.orgId);
      if (row?.vault_id !== c.vault) return this.#end(c, "failed", "Automatic runs were turned off, so the run was stopped.");
      await needsSignIn(this.#standing().who.orgId, this.#standing().who.userId);
      return this.#end(c, "failed", GONE);
    }
    if ("paused" in move) {
      if (!(await this.#write(c, "paused", `Run paused: ${c.checked}/${open.size} invoices checked. Sign in again to continue.`))) return this.#end(c, "failed", LEFT);
      this.#save({ ...c, status: "paused" });
      return undefined;
    }
    const { status, why, rows: final } = move.done;
    const proposed = new Set(readEvents(events).proposals.filter((p) => p.answer !== "deny").map((p) => p.invoice));
    return this.#end({ ...c, rows: final.filter((r) => open.has(r.invoice)) }, status === "accepted" ? "passed" : "failed", status === "accepted" ? why : `${why} A person has to look at them.`, proposed);
  }

  // The run is over: write it down, then have its credential removed.
  async #end(c: Current, status: string, note: string, proposed?: Set<string>): Promise<undefined> {
    await this.#write(c, status, note, proposed);
    await host.send(c.session, { type: "user.close" });
    this.ctx.storage.kv.delete("current");
    return undefined;
  }

  // Returns whether the person is still in the company. If not, the credential goes at once.
  async #write(c: Current, status: string, note: string, proposed = new Set<string>()): Promise<boolean> {
    try {
      const member = await runs.change(c.ticket, c.runId, {
        status, checked: c.checked, turns: c.turns, cost_usd: c.usd, note: note.slice(0, 500),
        papers: c.rows.map((r) => ({ invoice: r.invoice, verdict: r.verdict, reason: r.reason.slice(0, 600), proposed: proposed.has(r.invoice) })),
        attempts: c.attempts,
      });
      if (!member && !c.removed) {
        await host.removeCredential(c.vault);
        this.#save({ ...c, removed: true });
        if (c.startedBy !== "person") await needsSignIn(this.#standing().who.orgId, this.#standing().who.userId);
      }
      return member;
    } catch (error) {
      // Already finished in the record: an earlier try got through, so go on.
      if (error instanceof ServiceError && error.status === 409) return true;
      throw error;
    }
  }

  // One row for each open paper that has a decision.
  #latest(events: HostEvent[], open: ReadonlyMap<string, Seen>): Row[] {
    return [...new Map(checkedRows(events, open).filter((r) => open.has(r.invoice)).map((r) => [r.invoice, r])).values()];
  }

  // The one vault of this person at this company. Its id stays on the server.
  async #vaultOf(who: Who): Promise<string> {
    const find = () => this.env.AUTH_DB.prepare("SELECT vault_id FROM agent_vaults WHERE org_id = ? AND user_id = ?").bind(who.orgId, who.userId).first<{ vault_id: string }>();
    const known = await find();
    if (known) return known.vault_id;
    await this.env.AUTH_DB.prepare("INSERT OR IGNORE INTO agent_vaults (org_id, user_id, vault_id) VALUES (?, ?, ?)").bind(who.orgId, who.userId, await host.createVault(who.orgId, who.userId)).run();
    return (await find())!.vault_id;
  }

  #current(): Current | undefined {
    return this.ctx.storage.kv.get<Current>("current");
  }
  #save(c: Current): void {
    this.ctx.storage.kv.put("current", c);
  }
}
