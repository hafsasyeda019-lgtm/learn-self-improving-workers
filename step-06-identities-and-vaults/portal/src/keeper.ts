import { DurableObject } from "cloudflare:workers";
import { readFacts } from "../../agent/src/triage/facts.ts";
import type { HostEvent } from "../../agent/src/triage/events.ts";
import { readEvents } from "../../agent/src/triage/events.ts";
import type { Seen } from "../../agent/src/triage/evidence.ts";
import { checkedRows, review } from "../../agent/src/triage/review.ts";
import type { Row } from "../../agent/src/triage/results.ts";
import { pageTasks } from "../../agent/src/triage/tasks.ts";
import { exchangeCode, host, runs, ServiceError, signInUrl } from "./services.ts";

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
}
export type Connected = { runId: string } | { problem: string };

const EVERY_MS = 3000;
const SIGN_IN_MS = 10 * 60_000;
const url64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
const random = () => url64(crypto.getRandomValues(new Uint8Array(32)));

// One keeper for one person at one company. index.ts picks it from the sign-in, so nobody can reach
// another person's. It starts the run, watches it when the browser is closed, checks the finished
// work, and has the run's credential removed at the end. It never stores a token.
export class Keeper extends DurableObject<Env> {
  // Step 1: where the browser goes to sign in. The same button starts a run or continues a paused one.
  async prepare(): Promise<{ url: string } | { problem: string }> {
    const now = this.#current();
    if (now?.status === "running") return { problem: "You already have a run that is still working." };
    const pending: Pending = { nonce: random(), verifier: random(), runId: now?.runId ?? crypto.randomUUID(), endsAt: Date.now() + SIGN_IN_MS };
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
    this.#save({ runId: pending.runId, session, vault, ticket, status: "running", open: [...open], checked: 0, turns: 0, usd: 0, rows: [], problems: 0, removed: false });
    await this.ctx.storage.setAlarm(Date.now() + EVERY_MS);
    return { runId: pending.runId };
  }

  // What the page adds to the record while a run is open: the papers that still wait.
  pending(runId: string): string[] {
    const c = this.#current();
    return c?.runId === runId ? c.open.map(([number]) => number).filter((n) => !c.rows.some((r) => r.invoice === n)) : [];
  }

  override async alarm(): Promise<void> {
    const c = this.#current();
    if (!c || c.status !== "running") return;
    try {
      const next = await this.#look(c);
      if (next !== undefined) await this.ctx.storage.setAlarm(Date.now() + next);
    } catch (error) {
      // A lost connection says nothing about the run, so ask again, a little later each time.
      console.error(JSON.stringify({ run: c.runId, problem: error instanceof Error ? error.message : "unknown" }));
      this.#save({ ...c, problems: c.problems + 1 });
      if (c.problems < 40) return void (await this.ctx.storage.setAlarm(Date.now() + EVERY_MS * Math.min(1 + c.problems, 10)));
      await host.removeCredential(c.vault).catch(() => undefined);
      await this.#write(c, "failed", "The run could not be followed to its end.").catch(() => undefined);
      this.ctx.storage.kv.delete("current");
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
    if (c.removed) return this.#end(c, "failed", "You are no longer a member of this company, so the run was stopped.");
    const move = review(open, events);
    if ("send" in move) {
      for (const event of move.send) await host.send(c.session, event);
      return EVERY_MS;
    }
    if ("paused" in move) {
      if (!(await this.#write(c, "paused", `Run paused: ${c.checked}/${open.size} invoices checked. Sign in again to continue.`))) return this.#end(c, "failed", "You are no longer a member of this company, so the run was stopped.");
      this.#save({ ...c, status: "paused" });
      return undefined;
    }
    const { status, why, rows: final } = move.done;
    const proposed = new Set(readEvents(events).proposals.filter((p) => p.answer !== "deny").map((p) => p.invoice));
    return this.#end({ ...c, rows: final.filter((r) => open.has(r.invoice)) }, status, why, proposed);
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
      });
      if (!member && !c.removed) {
        await host.removeCredential(c.vault);
        this.#save({ ...c, removed: true });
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
