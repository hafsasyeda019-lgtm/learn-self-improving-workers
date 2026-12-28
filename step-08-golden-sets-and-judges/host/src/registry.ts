import { DurableObject } from "cloudflare:workers";
import type { AgentConfig, EnvironmentConfig, Kind, Resource } from "./schema.ts";

// The agents and environments, each with every version it ever had. There is one Registry.
export class Registry extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS versions (id TEXT, kind TEXT, version INTEGER, config TEXT, made_at TEXT, PRIMARY KEY (id, version))");
  }

  create(kind: Kind, config: AgentConfig | EnvironmentConfig): Resource {
    const id = `${kind === "agents" ? "agent" : "env"}_${crypto.randomUUID().replaceAll("-", "")}`;
    return this.#add(kind, id, 1, config);
  }

  get(kind: Kind, id: string): Resource | null {
    const row = this.ctx.storage.sql.exec<{ version: number; config: string }>("SELECT version, config FROM versions WHERE id = ? AND kind = ? ORDER BY version DESC LIMIT 1", id, kind).toArray()[0];
    return row ? { id, version: row.version, config: JSON.parse(row.config) } : null;
  }

  // The caller names the version it saw. If somebody changed it since, nothing is written.
  update(kind: Kind, id: string, seen: number, config: AgentConfig | EnvironmentConfig): Resource | "missing" | "conflict" {
    const live = this.get(kind, id);
    if (!live) return "missing";
    if (live.version !== seen) return "conflict";
    return this.#add(kind, id, seen + 1, config);
  }

  #add(kind: Kind, id: string, version: number, config: AgentConfig | EnvironmentConfig): Resource {
    this.ctx.storage.sql.exec("INSERT INTO versions VALUES (?, ?, ?, ?, ?)", id, kind, version, JSON.stringify(config), new Date().toISOString());
    return { id, version, config };
  }
}
