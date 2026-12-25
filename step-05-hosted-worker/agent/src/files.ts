import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parse } from "yaml";
import { z } from "zod";
import { folder } from "./config.ts";

// Reads the reviewed files and turns them into what the host stores. The rails are checked here, so
// a file that breaks one never reaches the host.
const Custom = z.strictObject({ name: z.string(), description: z.string(), input_schema: z.record(z.string(), z.unknown()) });
const AgentFile = z.strictObject({
  name: z.string(),
  model: z.string(),
  system: z.string(),
  mcp_servers: z.array(z.strictObject({ name: z.string(), url: z.url() })).length(1, "The connector must be the only MCP server."),
  mcp_tools: z.array(z.string()).min(1),
  custom_tools: z.array(Custom),
});
const EnvironmentFile = z.strictObject({ name: z.string(), allowed_hosts: z.array(z.string()).length(1, "The allow list must hold exactly one host: the connector's.") });
const PoliciesFile = z.strictObject({
  tools: z.record(z.string(), z.enum(["allow", "ask", "deny"])),
  session: z.strictObject({ usd: z.number().positive(), turns: z.number().int().positive(), seconds: z.number().positive() }),
});
const TestAgentFile = z.strictObject({ name: z.string(), model: z.string(), system: z.string() });

export type Limits = z.infer<typeof PoliciesFile>["session"];
export type Key = "environment" | "agent" | "open_door_test";
export interface Wanted {
  resources: Record<Key, { kind: "agents" | "environments"; config: Record<string, unknown> }>;
  limits: Limits;
}

export const PROPOSE = "propose_ready_to_pay";
// The same files on this computer: only the connector's address is another one.
export const LAPTOP_CONNECTOR = "http://localhost:8797/mcp";

export function build(files: { agent: unknown; environment: unknown; policies: unknown; openDoorTest: unknown }, laptop = false): Wanted {
  const agent = AgentFile.parse(files.agent);
  const environment = EnvironmentFile.parse(files.environment);
  const policies = PoliciesFile.parse(files.policies);
  const test = TestAgentFile.parse(files.openDoorTest);

  const names = [...agent.mcp_tools, ...agent.custom_tools.map((t) => t.name)];
  for (const name of names) if (!policies.tools[name]) throw new Error(`policies.yaml has no line for ${name}.`);
  for (const name of Object.keys(policies.tools)) if (!names.includes(name)) throw new Error(`policies.yaml names ${name}, which agent.yaml does not have.`);
  if (policies.tools[PROPOSE] === "allow") throw new Error(`${PROPOSE} must never run without a person, so it can't be "allow".`);
  const server = agent.mcp_servers[0]!;
  if (new URL(server.url).hostname !== environment.allowed_hosts[0]) throw new Error("The one allowed host must be the connector's host.");

  const url = laptop ? LAPTOP_CONNECTOR : server.url;
  const kept = (name: string) => policies.tools[name] !== "deny";
  return {
    limits: policies.session,
    resources: {
      environment: { kind: "environments", config: { name: environment.name, allowed_hosts: [new URL(url).hostname] } },
      agent: {
        kind: "agents",
        config: {
          name: agent.name, model: agent.model, system: agent.system, mcp_servers: [{ name: server.name, url }],
          tools: [
            ...agent.mcp_tools.filter(kept).map((name) => ({ type: "mcp", name, policy: policies.tools[name] })),
            ...agent.custom_tools.filter((t) => kept(t.name)).map((t) => ({ type: "custom", ...t, policy: policies.tools[t.name] })),
          ],
        },
      },
      open_door_test: { kind: "agents", config: { ...test, mcp_servers: [], tools: [{ type: "web_fetch", policy: "allow" }] } },
    },
  };
}

export async function readFiles(laptop: boolean, from = folder): Promise<Wanted> {
  const yaml = async (name: string) => parse(await readFile(join(from, name), "utf8")) as unknown;
  return build({ agent: await yaml("agent.yaml"), environment: await yaml("environment.yaml"), policies: await yaml("policies.yaml"), openDoorTest: await yaml("open-door-test.yaml") }, laptop);
}

// The same content always gives the same fingerprint, whatever order its fields are in.
export function fingerprint(value: unknown): string {
  const sorted = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, sorted(x)])) : v;
  return createHash("sha256").update(JSON.stringify(sorted(value))).digest("hex");
}
