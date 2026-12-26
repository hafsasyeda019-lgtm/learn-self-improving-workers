import { DurableObject } from "cloudflare:workers";
import { openConnector } from "./connector.ts";
import { accept, type Deps, newState, type SessionEvent, type SessionState, step } from "./engine.ts";
import { groqClient } from "./groq.ts";
import { sandboxFetch } from "./network.ts";
import type { NewSession, UserEvent } from "./schema.ts";

const newId = () => `evt_${crypto.randomUUID().replaceAll("-", "")}`;
const PAGE_CHARACTERS = 5000;

// One session: one company, one budget, one diary, in storage that no other session can read.
export class Session extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS events (n INTEGER PRIMARY KEY AUTOINCREMENT, body TEXT)");
  }

  async start(id: string, input: NewSession, agent: SessionState["agent"], environment: SessionState["environment"]): Promise<void> {
    const state = newState(id, input, agent, environment);
    this.ctx.storage.kv.put("state", state);
    this.#record({
      id: newId(), type: "session.created", at: new Date().toISOString(), company: input.company, person: input.person, vault: input.vault_ids[0],
      agent: agent.id, agent_version: agent.version, environment: environment.id, environment_version: environment.version, limits: input.limits,
    });
    await this.ctx.storage.setAlarm(Date.now());
  }

  read(after: number): { session: Record<string, unknown>; events: (SessionEvent & { n: number })[] } | null {
    const s = this.#state();
    if (!s) return null;
    const events = this.ctx.storage.sql.exec<{ n: number; body: string }>("SELECT n, body FROM events WHERE n > ? ORDER BY n", after).toArray();
    const { id, company, person, status, stop, turns, usd, limits, waiting, closed } = s;
    return { session: { id, company, person, status, stop, turns, usd, limits, waiting, closed }, events: events.map((e) => ({ ...JSON.parse(e.body), n: e.n })) };
  }

  async send(event: UserEvent): Promise<{ refused?: string } | null> {
    const s = this.#state();
    if (!s) return null;
    const refused = accept(s, event, { now: Date.now, newId }, (e) => this.#record(e));
    if (refused) return { refused };
    this.ctx.storage.kv.put("state", s);
    if (s.closed) await this.ctx.exports.Vault.getByName(s.vault).runEnded();
    if (s.status === "running") await this.ctx.storage.setAlarm(Date.now());
    return {};
  }

  // Cloudflare calls this when the alarm rings. Each ring does one step and sets the next one,
  // so the session goes on with nobody connected.
  override async alarm(): Promise<void> {
    const s = this.#state();
    if (!s || s.status !== "running") return;
    const door = sandboxFetch(s.environment.config.allowed_hosts);
    // Asked again in every step, and never kept: not in the state, not in an event.
    let token = "";
    const url = s.agent.config.mcp_servers[0]?.url ?? "";
    const deps: Deps = {
      credential: async () => {
        const answer = await this.ctx.exports.Vault.getByName(s.vault).tokenFor({ company: s.company, person: s.person }, url);
        if ("ended" in answer) return answer;
        token = answer.token;
        return { renewed: answer.renewed };
      },
      callModel: groqClient(this.env.MODEL_URL, this.env.GROQ_API_KEY),
      connector: () => openConnector(url, token, door),
      fetchPage: async (url) => {
        const response = await door(url);
        return { text: (await response.text()).slice(0, PAGE_CHARACTERS), failed: !response.ok };
      },
      now: Date.now,
      newId,
    };
    const events: SessionEvent[] = [];
    const next = await step(s, deps, (event) => void events.push(event));
    this.ctx.storage.transactionSync(() => {
      for (const event of events) this.#record(event);
      this.ctx.storage.kv.put("state", s);
    });
    if (next !== "idle") await this.ctx.storage.setAlarm(Date.now() + next.inMs);
  }

  #state(): SessionState | undefined {
    return this.ctx.storage.kv.get<SessionState>("state");
  }
  #record(event: SessionEvent): void {
    this.ctx.storage.sql.exec("INSERT INTO events (body) VALUES (?)", JSON.stringify(event));
  }
}
