import { z } from "zod";

// What the host accepts. Everything that arrives is checked against these shapes.
const Policy = z.enum(["allow", "ask"]);
export const Tool = z.discriminatedUnion("type", [
  // One tool of the connector. A tool that is not listed is never offered to the model.
  z.strictObject({ type: z.literal("mcp"), name: z.string(), policy: Policy }),
  // A tool that your own program carries out. The host only passes the request on.
  z.strictObject({ type: z.literal("custom"), name: z.string(), description: z.string(), input_schema: z.record(z.string(), z.unknown()), policy: Policy }),
  // Fetches a page from inside the sandbox, through the same network check as everything else.
  z.strictObject({ type: z.literal("web_fetch"), policy: Policy }),
]);
export type Tool = z.infer<typeof Tool>;

export const AgentConfig = z.strictObject({
  name: z.string().min(1).max(100),
  model: z.string(),
  system: z.string().min(1),
  mcp_servers: z.array(z.strictObject({ name: z.string(), url: z.url() })).max(1),
  tools: z.array(Tool),
});
export type AgentConfig = z.infer<typeof AgentConfig>;

export const EnvironmentConfig = z.strictObject({
  name: z.string().min(1).max(100),
  // Exact host names. No wildcards, and an empty list means no host at all.
  allowed_hosts: z.array(z.string().regex(/^[a-z0-9.-]+$/)),
});
export type EnvironmentConfig = z.infer<typeof EnvironmentConfig>;

export const kinds = { agents: AgentConfig, environments: EnvironmentConfig } as const;
export type Kind = keyof typeof kinds;
export interface Resource {
  id: string;
  version: number;
  config: AgentConfig | EnvironmentConfig;
}

export const NewSession = z.strictObject({
  agent: z.string(),
  environment: z.string(),
  company: z.string().min(1),
  // Not optional: a session without a budget can't be made.
  limits: z.strictObject({ usd: z.number().positive().max(1), turns: z.number().int().positive().max(200), seconds: z.number().positive().max(3600) }),
  // The company's own token. It goes to the connector only, never to the model or into an event.
  token: z.string().min(1),
  messages: z.array(z.string().min(1).max(8000)).min(1).max(50),
});
export type NewSession = z.infer<typeof NewSession>;

export const UserEvent = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("user.message"), text: z.string().min(1).max(8000) }),
  z.strictObject({ type: z.literal("user.tool_confirmation"), tool_use_id: z.string(), result: z.enum(["allow", "deny"]), reason: z.string().max(300).optional() }),
]);
export type UserEvent = z.infer<typeof UserEvent>;
