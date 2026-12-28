import { type CanUseTool, type Options, query, type SDKMessage } from "@anthropic-ai/claude-agent-sdk";
import { type Context, SpanStatusCode, type Tracer } from "@opentelemetry/api";
import { z } from "zod";
import type { LimitHit, RunBudget, Usage } from "./budget.ts";
import { CONNECTOR, MAX_OUTPUT_TOKENS, MAX_RETRIES, MODEL, READ_TOOLS, REQUEST_DEADLINE_SECONDS } from "./config.ts";
import { describeInput } from "./trace.ts";

// The SDK's own function, or a pretend one in tests.
export type AskSdk = (params: { prompt: string | AsyncIterable<never>; options: Options }) => AsyncIterable<SDKMessage>;
export const realSdk: AskSdk = (params) => query(params);

export interface ToolCall {
  id: string;
  name: string;
  input: unknown;
  output: string;
  failed: boolean;
}

// How one call to the SDK ended. The SDK spreads this over several fields, so it is read once, here.
// "needs_approval": a tool call waits for a person, and the SDK's process has ended.
export type CallEnd = "done" | "needs_approval" | LimitHit | "model_declined" | "failed";

export interface AgentReply {
  end: CallEnd;
  detail: string;
  // The answer in the shape we asked for. Still unchecked: Zod checks it where it is used.
  structured: unknown;
  toolCalls: ToolCall[];
  // The call that waits for a person, when end is "needs_approval".
  waiting: { id: string; name: string; input: unknown } | undefined;
  requestIds: string[];
  turns: number;
  usd: number;
  usage: Usage;
}

// The worker's process gets these variables and no others, so it never sees the connector's
// secrets or another service's key. With no ANTHROPIC_API_KEY it uses the plan sign-in saved
// under the user's own folder.
const PASSED_ON = ["PATH", "SYSTEMROOT", "COMSPEC", "TEMP", "TMP", "USERPROFILE", "HOME", "HOMEDRIVE", "HOMEPATH", "APPDATA", "LOCALAPPDATA"];

export function workerEnv(env: Record<string, string | undefined>): Record<string, string> {
  const kept: Record<string, string> = {};
  for (const [name, value] of Object.entries(env)) if (value !== undefined && PASSED_ON.includes(name.toUpperCase())) kept[name] = value;
  return {
    ...kept,
    CLAUDE_CODE_MAX_RETRIES: String(MAX_RETRIES),
    CLAUDE_CODE_MAX_OUTPUT_TOKENS: String(MAX_OUTPUT_TOKENS),
    API_TIMEOUT_MS: String(REQUEST_DEADLINE_SECONDS * 1000),
    MCP_TOOL_TIMEOUT: String(REQUEST_DEADLINE_SECONDS * 1000),
    // Wait for the tool servers before going on, or a call that waited for a person finds its tool missing.
    MCP_CONNECTION_NONBLOCKING: "0",
    // Notes that Claude Code saved on this computer are not the worker's.
    CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1",
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
  };
}

const toolName = (name: string) => `mcp__${CONNECTOR}__${name}`;
const shortName = (name: string) => name.replace(/^mcp__[^_]+(?:_[^_]+)*__/, "");

// Every default from the table in NOTES.md that we change is changed here.
export function baseOptions(request: { system: string; connector: { url: string; token: string }; answer: z.ZodType }): Options {
  return {
    model: MODEL,
    systemPrompt: request.system,
    // No built-in tool at all: no Bash, no files, no web.
    tools: [],
    skills: [],
    // Nothing from this computer's settings files, CLAUDE.md or .mcp.json, and none of the
    // person's own claude.ai connectors.
    settingSources: [],
    strictMcpConfig: true,
    // alwaysLoad: with four small tools there is nothing to search for.
    mcpServers: { [CONNECTOR]: { type: "http", url: request.connector.url, headers: { Authorization: `Bearer ${request.connector.token}` }, alwaysLoad: true } },
    allowedTools: READ_TOOLS.map(toolName),
    permissionMode: "default",
    outputFormat: { type: "json_schema", schema: z.toJSONSchema(request.answer, { target: "draft-7" }) as Record<string, unknown> },
    env: workerEnv(process.env),
  };
}

// Anything that is not on the allow list comes here, and the answer is no.
export const denyTheRest: CanUseTool = async (name) => ({ behavior: "deny", message: `${name} is not one of this worker's tools.` });

// One session with the worker, for one run and one company. ask() sends a task and waits until
// the SDK's loop has ended. The next ask() goes on in the same session.
export class AgentSession {
  sessionId: string | undefined;
  toolsOffered: string[] = [];
  readonly #sdk: AskSdk;
  readonly #options: Options;
  readonly #budget: RunBudget;
  readonly #tracer: Tracer;
  readonly #parent: Context;
  #usdSoFar = 0;
  #waiting: AgentReply["waiting"];

  constructor(parts: { sdk: AskSdk; options: Options; budget: RunBudget; tracer: Tracer; parent: Context }) {
    this.#sdk = parts.sdk;
    this.#options = parts.options;
    this.#budget = parts.budget;
    this.#tracer = parts.tracer;
    this.#parent = parts.parent;
  }

  // Goes on after a person has answered. The session already holds the call, so nothing is said.
  carryOn(more: Partial<Options>): Promise<AgentReply> {
    return this.ask(nothing(), more);
  }

  async ask(prompt: string | AsyncIterable<never>, more: Partial<Options> = {}): Promise<AgentReply> {
    const budget = this.#budget;
    const abort = new AbortController();
    // The SDK has no time limit for a whole call, so this is ours.
    const timer = setTimeout(() => abort.abort(), Math.max(budget.secondsLeft, 0) * 1000);
    const reply: AgentReply = {
      end: "failed", detail: "The SDK ended without a result.", structured: undefined, toolCalls: [], waiting: undefined, requestIds: [], turns: 0, usd: 0,
      usage: { inputTokens: 0, cacheWriteTokens: 0, cacheReadTokens: 0, outputTokens: 0 },
    };
    const watch = new Watcher(this.#tracer, this.#parent, reply, this.#waiting);
    const options: Options = { canUseTool: denyTheRest, ...this.#options, ...more, mcpServers: { ...this.#options.mcpServers, ...more.mcpServers } };
    let finished = false;
    try {
      const messages = this.#sdk({
        prompt,
        options: {
          ...options,
          abortController: abort,
          maxTurns: budget.turnsLeft,
          maxBudgetUsd: budget.usdLeft,
          ...(this.sessionId ? { resume: this.sessionId } : {}),
        },
      });
      for await (const message of messages) {
        if (message.type === "system" && message.subtype === "init") {
          this.sessionId = message.session_id;
          this.toolsOffered = message.tools;
          const extra = message.tools.filter((name) => !mayBeOffered(name, options));
          if (extra.length) throw new Error(`The SDK offered tools this worker must not have: ${extra.join(", ")}.`);
        } else if (message.type === "assistant") watch.assistant(message);
        else if (message.type === "user") watch.user(message);
        else if (message.type === "result") {
          finished = true;
          this.#finish(message, reply);
        }
      }
    } catch (error) {
      // After a result with an error in it, the SDK also throws. The result says more, so it wins.
      if (!finished) reply.detail = error instanceof Error ? error.message : String(error);
    } finally {
      clearTimeout(timer);
      if (abort.signal.aborted && !finished) {
        reply.end = "time_limit";
        reply.detail = `The run reached its limit of ${budget.limits.seconds} seconds.`;
      }
      watch.close(reply);
      this.#waiting = reply.waiting;
      budget.add(reply);
    }
    return reply;
  }

  #finish(result: Extract<SDKMessage, { type: "result" }>, reply: AgentReply): void {
    const limits = this.#budget.limits;
    // In a resumed session the SDK's cost includes the earlier calls.
    reply.usd = Math.max(result.total_cost_usd - this.#usdSoFar, 0);
    this.#usdSoFar = Math.max(result.total_cost_usd, this.#usdSoFar);
    reply.usage = {
      inputTokens: result.usage.input_tokens, cacheWriteTokens: result.usage.cache_creation_input_tokens,
      cacheReadTokens: result.usage.cache_read_input_tokens, outputTokens: result.usage.output_tokens,
    };
    // A polite last message proves nothing. Only these fields say how the call ended.
    if (result.subtype === "error_max_turns") [reply.end, reply.detail] = ["turn_limit", `The run used all ${limits.turns} turns.`];
    else if (result.subtype === "error_max_budget_usd") [reply.end, reply.detail] = ["cost_cap", `The run reached its cap of $${limits.usd}.`];
    else if (result.subtype !== "success") [reply.end, reply.detail] = ["failed", `${result.subtype}: ${result.errors.join("; ").slice(0, 300)}`];
    else if (result.stop_reason === "refusal") [reply.end, reply.detail] = ["model_declined", "The model declined."];
    else if (result.is_error) [reply.end, reply.detail] = ["failed", `The model service failed: ${result.result.slice(0, 300)}`];
    else if (result.deferred_tool_use) {
      const { id, name, input } = result.deferred_tool_use;
      if (result.stop_reason === "tool_deferred") {
        [reply.end, reply.detail] = ["needs_approval", ""];
        reply.waiting = { id, name: shortName(name), input };
      } else reply.detail = `The waiting call could not go on: ${result.stop_reason}.`;
    } else {
      [reply.end, reply.detail] = ["done", ""];
      reply.structured = result.structured_output;
    }
  }
}

async function* nothing(): AsyncGenerator<never> {}

function mayBeOffered(name: string, options: Options): boolean {
  // StructuredOutput is how the SDK hands back an answer in our shape. It has no effect.
  return name === "StructuredOutput" || Object.keys(options.mcpServers ?? {}).some((server) => name.startsWith(`mcp__${server}__`));
}

type Assistant = Extract<SDKMessage, { type: "assistant" }>;
type User = Extract<SDKMessage, { type: "user" }>;

// Turns the SDK's messages into our own spans, and collects what each tool really returned.
class Watcher {
  readonly #tracer: Tracer;
  readonly #parent: Context;
  readonly #reply: AgentReply;
  #since = Date.now();
  // The SDK can send one model reply as several messages, one for each part of it.
  #chat: { id: string; from: number; to: number; last: Assistant } | undefined;
  readonly #open = new Map<string, { name: string; input: unknown; from: number }>();

  constructor(tracer: Tracer, parent: Context, reply: AgentReply, waiting: AgentReply["waiting"]) {
    this.#tracer = tracer;
    this.#parent = parent;
    this.#reply = reply;
    // The call that waited for a person gets its result in this part of the run.
    if (waiting) this.#open.set(waiting.id, { name: waiting.name, input: waiting.input, from: Date.now() });
  }

  assistant(message: Assistant): void {
    const now = Date.now();
    if (this.#chat?.id !== message.message.id) {
      this.#endChat();
      this.#chat = { id: message.message.id, from: this.#since, to: now, last: message };
      // One turn is one model reply. The SDK's maxTurns counts the same way, but the num_turns in its
      // result does not: it was 8 for a page with 3 model replies.
      this.#reply.turns++;
      if (message.request_id) this.#reply.requestIds.push(message.request_id);
    }
    this.#chat.to = now;
    this.#chat.last = message;
    for (const part of message.message.content) if (part.type === "tool_use") this.#open.set(part.id, { name: shortName(part.name), input: part.input, from: now });
  }

  user(message: User): void {
    const content = message.message.content;
    if (typeof content === "string") return;
    for (const part of content) {
      if (part.type !== "tool_result") continue;
      const call = this.#open.get(part.tool_use_id);
      if (!call) continue;
      this.#open.delete(part.tool_use_id);
      const output = typeof part.content === "string" ? part.content : (part.content ?? []).map((p) => (p.type === "text" ? p.text : "")).join("");
      this.#endTool(call, output, part.is_error ? "the tool call failed or was refused" : undefined);
      this.#reply.toolCalls.push({ id: part.tool_use_id, name: call.name, input: call.input, output, failed: Boolean(part.is_error) });
    }
    this.#since = Date.now();
  }

  close(reply: AgentReply): void {
    this.#endChat();
    // The waiting call is not over yet. Its span is written when it is.
    if (reply.waiting) this.#open.delete(reply.waiting.id);
    for (const call of this.#open.values()) this.#endTool(call, "", `no result: the call to the SDK ended first (${reply.end})`);
  }

  #endTool(call: { name: string; input: unknown; from: number }, output: string, problem: string | undefined): void {
    const span = this.#tracer.startSpan(
      `execute_tool ${call.name}`,
      { startTime: call.from, attributes: { "gen_ai.operation.name": "execute_tool", "gen_ai.tool.name": call.name, "lsiw.tool.input_summary": describeInput(call.input), "lsiw.tool.output_characters": output.length } },
      this.#parent,
    );
    if (problem) span.setStatus({ code: SpanStatusCode.ERROR, message: problem });
    span.end();
  }

  #endChat(): void {
    if (!this.#chat) return;
    const { from, to, last } = this.#chat;
    const { usage } = last.message;
    const cached = usage.cache_read_input_tokens ?? 0;
    const span = this.#tracer.startSpan(
      `chat ${MODEL}`,
      {
        startTime: from,
        attributes: {
          "gen_ai.operation.name": "chat", "gen_ai.provider.name": "anthropic", "gen_ai.request.model": MODEL,
          // The convention counts cached tokens inside the input tokens.
          "gen_ai.usage.input_tokens": usage.input_tokens + cached + (usage.cache_creation_input_tokens ?? 0),
          "gen_ai.usage.cache_read.input_tokens": cached,
          // No output tokens here: the SDK sends this message before the reply is complete, so its
          // count is far too low. The run's own span has the true total, from the result.
          "lsiw.session_id": last.session_id,
          ...(last.request_id ? { "lsiw.request_id": last.request_id } : {}),
        },
      },
      this.#parent,
    );
    if (last.error) span.setStatus({ code: SpanStatusCode.ERROR, message: last.error });
    span.end(to);
    this.#chat = undefined;
  }
}
