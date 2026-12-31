import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { parse } from "yaml";
import { z } from "zod";
import { folder } from "./config.ts";
import { TriageResult, toolSchema } from "../../shared/triage-result.ts";
import { PROPOSE, SUBMIT } from "./triage/names.ts";

export const INSTRUCTIONS = "prompts/instructions.md";
export const MAX_INSTRUCTION_LINES = 40;

// Reads the reviewed files and turns them into what the host stores. The rails are checked here, so
// a file that breaks one never reaches the host.
const Custom = z.strictObject({ name: z.string(), description: z.string(), input_schema: z.record(z.string(), z.unknown()) });
// Its input is the shared TriageResult, so the tool and our check can never have two different shapes.
const Submit = z.strictObject({ name: z.literal(SUBMIT), description: z.string() });
const AgentFile = z.strictObject({
  name: z.string(),
  model: z.string(),
  // The instructions are a file of their own, so a change shows in a diff and in the changelog.
  instructions: z.literal(INSTRUCTIONS),
  mcp_servers: z.array(z.strictObject({ name: z.string(), url: z.url() })).length(1, "The connector must be the only MCP server."),
  mcp_tools: z.array(z.string()).min(1),
  submit_tool: Submit,
  custom_tools: z.array(Custom),
});
const EnvironmentFile = z.strictObject({ name: z.string(), allowed_hosts: z.array(z.string()).length(1, "The allow list must hold exactly one host: the connector's.") });
const PoliciesFile = z.strictObject({
  tools: z.record(z.string(), z.enum(["allow", "ask", "deny"])),
  session: z.strictObject({ usd: z.number().positive(), turns: z.number().int().positive(), seconds: z.number().positive() }),
});

export type Limits = z.infer<typeof PoliciesFile>["session"];
export type Key = "environment" | "agent";
export interface Wanted {
  resources: Record<Key, { kind: "agents" | "environments"; config: Record<string, unknown> }>;
  limits: Limits;
}

// The same files on this computer: only the connector's address is another one.
export const LAPTOP_CONNECTOR = "http://localhost:8837/mcp";

export function build(files: { agent: unknown; environment: unknown; policies: unknown; instructions: string }, laptop = false): Wanted {
  const agent = AgentFile.parse(files.agent);
  const environment = EnvironmentFile.parse(files.environment);
  const policies = PoliciesFile.parse(files.policies);

  const system = files.instructions.replaceAll("\r\n", "\n").trim();
  if (!system) throw new Error(`${INSTRUCTIONS} is empty.`);
  const length = system.split("\n").length;
  if (length >= MAX_INSTRUCTION_LINES) throw new Error(`${INSTRUCTIONS} has ${length} lines. Keep it under ${MAX_INSTRUCTION_LINES}.`);

  const names = [SUBMIT, ...agent.mcp_tools, ...agent.custom_tools.map((t) => t.name)];
  for (const name of names) if (!policies.tools[name]) throw new Error(`policies.yaml has no line for ${name}.`);
  for (const name of Object.keys(policies.tools)) if (!names.includes(name)) throw new Error(`policies.yaml names ${name}, which agent.yaml does not have.`);
  if (policies.tools[PROPOSE] === "allow") throw new Error(`${PROPOSE} must never run without a person, so it can't be "allow".`);
  if (policies.tools[SUBMIT] !== "allow") throw new Error(`${SUBMIT} only hands in the decisions, so it must be "allow".`);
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
          name: agent.name, model: agent.model, system, mcp_servers: [{ name: server.name, url }],
          tools: [
            ...agent.mcp_tools.filter(kept).map((name) => ({ type: "mcp", name, policy: policies.tools[name] })),
            { type: "custom", ...agent.submit_tool, input_schema: toolSchema(TriageResult), policy: "allow", strict: true, ends_task: true },
            ...agent.custom_tools.filter((t) => kept(t.name)).map((t) => ({ type: "custom", ...t, policy: policies.tools[t.name] })),
          ],
        },
      },
    },
  };
}

// `instructions` is another version of the prompt, for eval:compare only.
export async function readFiles(laptop: boolean, from = folder, instructions = join(from, INSTRUCTIONS)): Promise<Wanted> {
  const yaml = async (name: string) => parse(await readFile(join(from, name), "utf8")) as unknown;
  return build({ agent: await yaml("agent.yaml"), environment: await yaml("environment.yaml"), policies: await yaml("policies.yaml"), instructions: await readFile(instructions, "utf8") }, laptop);
}

// What is live must be what was reviewed: apply refuses instructions that are not the committed ones.
export async function uncommitted(from = folder, git = promisify(execFile)): Promise<string | undefined> {
  const plain = (text: string) => text.replaceAll("\r\n", "\n");
  const committed = await git("git", ["show", `HEAD:./${INSTRUCTIONS}`], { cwd: from }).then((r) => plain(r.stdout), () => undefined);
  if (committed === undefined) return `${INSTRUCTIONS} is not committed yet. Commit it first, then apply.`;
  return plain(await readFile(join(from, INSTRUCTIONS), "utf8")) === committed ? undefined : `${INSTRUCTIONS} is not the same as the committed file. Commit the change, or undo it, then apply.`;
}

// The same content always gives the same fingerprint, whatever order its fields are in.
export function fingerprint(value: unknown): string {
  const sorted = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, sorted(x)])) : v;
  return createHash("sha256").update(JSON.stringify(sorted(value))).digest("hex");
}
