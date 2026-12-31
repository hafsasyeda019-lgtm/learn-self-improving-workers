import { z } from "zod";

// What the host accepts. Everything that arrives is checked against these shapes.
const Policy = z.enum(["allow", "ask"]);
export const Tool = z.discriminatedUnion("type", [
  // One tool of the connector. A tool that is not listed is never offered to the model.
  z.strictObject({ type: z.literal("mcp"), name: z.string(), policy: Policy }),
  // A tool that your own program carries out. The host only passes the request on.
  z.strictObject({ type: z.literal("custom"), name: z.string(), description: z.string(), input_schema: z.record(z.string(), z.unknown()), policy: Policy,
    // strict: the model is held to the schema. ends_task: the call is the answer, so the model isn't asked again.
    strict: z.boolean().optional(), ends_task: z.boolean().optional() }),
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

// Who a vault, and a session, is for. The portal's server says it, from the person's sign-in.
export const NewVault = z.strictObject({ company: z.string().min(1).max(100), person: z.string().min(1).max(100) });
export const Credential = z.strictObject({
  // The one connector address this credential is for.
  url: z.url(),
  access_token: z.string().min(1),
  // Milliseconds since 1970.
  expires_at: z.number().int().positive(),
  refresh_token: z.string().min(1),
  token_endpoint: z.url(),
  client_id: z.string().min(1),
  client_secret: z.string().min(1),
  // A permission that stays after a run, for runs that start with nobody there (step 07).
  standing: z.boolean().optional(),
});
export type Credential = z.infer<typeof Credential>;

export const NewSession = z.strictObject({
  agent: z.string(),
  environment: z.string(),
  company: z.string().min(1),
  person: z.string().min(1),
  // Not optional: a session without a budget can't be made.
  limits: z.strictObject({ usd: z.number().positive().max(1), turns: z.number().int().positive().max(200), seconds: z.number().positive().max(3600) }),
  // Exactly one vault. With two, it would not be clear whose rights a call carries. A session holds
  // the vault's id and never a token.
  vault_ids: z.array(z.string().regex(/^vlt_[a-f0-9]{32}$/)).length(1, "A session has exactly one vault."),
  messages: z.array(z.string().min(1).max(8000)).min(1).max(50),
});
export type NewSession = z.infer<typeof NewSession>;

export const UserEvent = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("user.message"), text: z.string().min(1).max(8000) }),
  z.strictObject({ type: z.literal("user.tool_confirmation"), tool_use_id: z.string(), result: z.enum(["allow", "deny"]), reason: z.string().max(300).optional() }),
  // The person signed in again, so a paused session goes on where it stopped.
  z.strictObject({ type: z.literal("user.resume") }),
  // The run is over: the credential is removed and the session takes no more work.
  z.strictObject({ type: z.literal("user.close") }),
]);
export type UserEvent = z.infer<typeof UserEvent>;
