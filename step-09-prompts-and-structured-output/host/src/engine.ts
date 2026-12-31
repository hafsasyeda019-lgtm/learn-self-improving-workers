import type { Connector, ToolResult } from "./connector.ts";
import { type CallModel, costUsd, type Message, ModelCallError, type ToolCall, type ToolDefinition, type Usage } from "./groq.ts";
import type { AgentConfig, EnvironmentConfig, NewSession, Tool, UserEvent } from "./schema.ts";

// The session's diary. Everything a person later says about a run is read from here.
export interface SessionEvent {
  id: string;
  type: string;
  at: string;
  [field: string]: unknown;
}
export type StopReason = "end_turn" | "requires_action" | "budget_reached" | "turn_limit" | "time_limit" | "credential_ended" | "error";

export interface SessionState {
  id: string;
  company: string;
  person: string;
  vault: string;
  closed: boolean;
  agent: { id: string; version: number; config: AgentConfig };
  environment: { id: string; version: number; config: EnvironmentConfig };
  limits: NewSession["limits"];
  status: "running" | "idle";
  stop: StopReason | null;
  // Tasks that wait their turn. They are done one after the other.
  queue: string[];
  // True while a task has been started and has no final answer yet.
  working: boolean;
  messages: Message[];
  tools: ToolDefinition[] | null;
  // Proposals that wait for a person, by the id of their event.
  waiting: string[];
  turns: number;
  usd: number;
  activeMs: number;
  failedAttempts: number;
  // Answers in a row that did not end in the normal way.
  brokenAnswers: number;
  usage: Usage;
}

export interface Deps {
  callModel: CallModel;
  // Renews the token when it is nearly over. Says why when there is none left.
  credential: () => Promise<{ renewed: boolean } | { ended: string }>;
  connector: () => Promise<Connector>;
  fetchPage: (url: string) => Promise<ToolResult>;
  now: () => number;
  newId: () => string;
}
// What to do after one step: go on at once, go on later, or stop.
export type Next = { inMs: number } | "idle";

// The learner's own retry choice from step 02: at most 3, and wait as long as the service asks.
const RETRY_WAITS_SECONDS = [2, 5, 10];
const COMPLETE = ["stop", "tool_calls"];
const HANDED_IN = "Handed in. Code checks it now.";
const SAVED_FOR_PERSON = "Saved. A person will answer this later. Don't wait and don't propose it again. Go on with the rest of the task.";

export function newState(id: string, input: NewSession, agent: SessionState["agent"], environment: SessionState["environment"]): SessionState {
  return {
    id, company: input.company, person: input.person, vault: input.vault_ids[0]!, closed: false, agent, environment, limits: input.limits, status: "running", stop: null,
    queue: [...input.messages], working: false, messages: [], tools: null, waiting: [],
    turns: 0, usd: 0, activeMs: 0, failedAttempts: 0, brokenAnswers: 0, usage: { input_tokens: 0, cached_tokens: 0, output_tokens: 0 },
  };
}

// One step is one model call and the tools it asked for. The state is saved after every step, so
// a restart loses at most one step.
export async function step(s: SessionState, deps: Deps, record: (event: SessionEvent) => void): Promise<Next> {
  const startedAt = deps.now();
  const emit = (type: string, fields: Record<string, unknown> = {}, at = deps.now()): string => {
    const id = deps.newId();
    record({ id, type, at: new Date(at).toISOString(), ...fields });
    return id;
  };
  const idle = (stop: StopReason, fields: Record<string, unknown> = {}): Next => {
    s.activeMs += deps.now() - startedAt;
    s.status = "idle";
    s.stop = stop;
    emit("session.usage", { usage: s.usage, turns: s.turns, cost_usd: s.usd, budget_usd: s.limits.usd, active_seconds: s.activeMs / 1000 });
    emit("session.status_idle", { stop_reason: stop, waiting_for_person: [...s.waiting], tasks_left: s.queue.length + (s.working ? 1 : 0), ...fields });
    return "idle";
  };

  if (!s.working) {
    const task = s.queue[0];
    if (task === undefined) return idle(s.waiting.length ? "requires_action" : "end_turn");
    const limit = limitHit(s);
    if (limit) return idle(limit);
    s.queue.shift();
    s.messages.push({ role: "user", content: task });
    s.working = true;
    emit("user.message", { text: task });
  }
  // Asked before every model call. A call already under way is still paid for, so the cost can
  // end a little above the budget.
  const limit = limitHit(s);
  if (limit) return idle(limit);

  // Before the model is asked, so a run that can't read any more stops here and costs nothing. The
  // task stays as it is, and user.resume goes on from this very place.
  if (s.agent.config.mcp_servers.length) {
    const credential = await deps.credential();
    if ("ended" in credential) return idle("credential_ended", { message: credential.ended });
    if (credential.renewed) emit("session.credential_renewed");
  }

  let connector: Connector | undefined;
  let pause = 0;
  const open = async () => (connector ??= await deps.connector());
  try {
    if (!s.tools) {
      const offered = s.agent.config.mcp_servers.length ? await (await open()).list() : [];
      s.tools = toolsFor(s.agent.config.tools, offered);
      emit("session.tools", { offered_by_connector: offered.map((t) => t.name), given_to_model: s.tools.map((t) => t.name) });
    }

    const callStarted = deps.now();
    emit("span.model_request_start", { model: s.agent.config.model, attempt: s.failedAttempts + 1 });
    let reply;
    try {
      reply = await deps.callModel({ model: s.agent.config.model, messages: currentTask(s), tools: s.tools });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const wait = error instanceof ModelCallError && error.temporary ? (error.waitSeconds ?? RETRY_WAITS_SECONDS[s.failedAttempts]) : undefined;
      emit("span.model_request_end", { is_error: true, message, seconds: (deps.now() - callStarted) / 1000 });
      if (wait === undefined || s.failedAttempts >= RETRY_WAITS_SECONDS.length) {
        emit("session.error", { message });
        return idle("error", { message });
      }
      s.failedAttempts++;
      emit("session.status_rescheduled", { wait_seconds: wait });
      s.activeMs += deps.now() - startedAt;
      return { inMs: wait * 1000 };
    }
    s.failedAttempts = 0;
    pause = reply.waitBeforeNextSeconds;
    s.turns++;
    const usd = costUsd(s.agent.config.model, reply.usage);
    s.usd += usd;
    for (const key of Object.keys(s.usage) as (keyof Usage)[]) s.usage[key] += reply.usage[key];
    emit("span.model_request_end", { is_error: false, request_id: reply.requestId, finish: reply.finish, usage: reply.usage, cost_usd: usd, seconds: (deps.now() - callStarted) / 1000 });

    // Read before the answer itself. One that was cut off or refused is thrown away, and none of its
    // tool calls run. The model is asked once more, and after that a person has to look.
    if (!COMPLETE.includes(reply.finish)) {
      const message = `The model's answer was not complete (${reply.finish}).`;
      emit("agent.answer_thrown_away", { finish: reply.finish });
      if (++s.brokenAnswers > 1) {
        emit("session.error", { message });
        return idle("error", { message });
      }
      s.activeMs += deps.now() - startedAt;
      return { inMs: pause * 1000 };
    }
    s.brokenAnswers = 0;

    s.messages.push({ role: "assistant", content: reply.text || null, ...(reply.toolCalls.length ? { tool_calls: reply.toolCalls } : {}) });
    if (reply.text) emit("agent.message", { text: reply.text, finish: reply.finish });
    if (reply.toolCalls.length === 0) s.working = false;
    // Side by side, but written down in the order the model asked for them.
    const results = await Promise.all(reply.toolCalls.map(async (call) => ({ call, at: deps.now(), ...(await runTool(s, call, deps, open)), done: deps.now() })));
    for (const { call, at, done, permission, kind, input, text, failed } of results) {
      const id = emit(kind, { name: call.function.name, input, evaluated_permission: permission }, at);
      if (permission === "ask") {
        s.waiting.push(id);
        emit("session.approval_saved", { tool_use_id: id });
      } else emit("agent.tool_result", { tool_use_id: id, is_error: failed, text, seconds: (done - at) / 1000 }, done);
      s.messages.push({ role: "tool", tool_call_id: call.id, content: failed ? `ERROR: ${text}` : text });
    }
    if (results.some((r) => r.ends)) s.working = false;
  } catch (error) {
    // The connector could not be opened, or a reply had a shape nobody expected.
    const message = error instanceof Error ? error.message.slice(0, 300) : "unknown error";
    emit("session.error", { message });
    return idle("error", { message });
  } finally {
    await connector?.close().catch(() => undefined);
  }
  s.activeMs += deps.now() - startedAt;
  if (pause > 0) emit("session.status_paced", { wait_seconds: pause });
  return { inMs: pause * 1000 };
}

function limitHit(s: SessionState): StopReason | undefined {
  if (s.usd >= s.limits.usd) return "budget_reached";
  if (s.turns >= s.limits.turns) return "turn_limit";
  if (s.activeMs >= s.limits.seconds * 1000) return "time_limit";
  return undefined;
}

const nameOf = (tool: Tool): string => (tool.type === "web_fetch" ? "web_fetch" : tool.name);

// Only the tools the agent's file lists, and only if the connector really has them.
function toolsFor(listed: Tool[], offered: ToolDefinition[]): ToolDefinition[] {
  return listed.map((tool) => {
    if (tool.type === "custom") return { name: tool.name, description: tool.description, input_schema: tool.input_schema, ...(tool.strict ? { strict: true } : {}) };
    if (tool.type === "web_fetch") {
      return { name: "web_fetch", description: "Fetches one web page and returns its text.", input_schema: { type: "object", properties: { url: { type: "string" } }, required: ["url"], additionalProperties: false } };
    }
    const found = offered.find((t) => t.name === tool.name);
    if (!found) throw new Error(`The connector does not offer ${tool.name}.`);
    return found;
  });
}

type Ran = ToolResult & { permission: "allow" | "ask" | "deny"; kind: string; input: unknown; ends?: boolean };
async function runTool(s: SessionState, call: ToolCall, deps: Deps, open: () => Promise<Connector>): Promise<Ran> {
  const name = call.function.name;
  const tool = s.agent.config.tools.find((t) => nameOf(t) === name);
  const kind = tool?.type === "mcp" ? "agent.mcp_tool_use" : tool?.type === "custom" ? "agent.custom_tool_use" : "agent.tool_use";
  let input: unknown;
  try {
    input = JSON.parse(call.function.arguments || "{}");
  } catch {
    input = undefined;
  }
  const said = (permission: Ran["permission"], text: string, failed: boolean): Ran => ({ permission, kind, input, text, failed });
  if (!tool) return said("deny", `There is no tool called ${name}.`, true);
  if (typeof input !== "object" || input === null || Array.isArray(input)) return said("deny", "The arguments were not a JSON object.", true);
  // The policy decides before anything runs. "ask" never runs here at all.
  if (tool.policy === "ask") return said("ask", SAVED_FOR_PERSON, false);
  // The host only writes it down. The outer loop reads it, and checks its shape and every number.
  if (tool.type === "custom" && tool.ends_task) return { ...said("allow", HANDED_IN, false), ends: true };
  if (tool.type === "custom") return said("deny", `${name} has no program behind it here.`, true);
  try {
    const result = tool.type === "mcp" ? await (await open()).call(name, input as Record<string, unknown>) : await deps.fetchPage(String((input as { url?: unknown }).url));
    return said("allow", result.text, result.failed);
  } catch (error) {
    return said("allow", error instanceof Error ? error.message.slice(0, 300) : "The tool failed.", true);
  }
}

// Each task starts clean: the model sees its instructions and the current task, not the tasks before
// it. Old tasks would only cost tokens, the free plan has a limit on tokens a minute, and text in one
// supplier's paper can't follow the worker into the next task. The events still hold everything.
function currentTask(s: SessionState): Message[] {
  return [{ role: "system", content: s.agent.config.system }, ...s.messages.slice(s.messages.findLastIndex((m) => m.role === "user"))];
}

// A message or an answer from outside. Returns why it was refused, or undefined.
export function accept(s: SessionState, event: UserEvent, deps: Pick<Deps, "now" | "newId">, record: (event: SessionEvent) => void): string | undefined {
  const at = new Date(deps.now()).toISOString();
  // Its credential is gone, so there is no new work. A person can still answer a saved proposal.
  if (s.closed && event.type !== "user.tool_confirmation") return "The session is closed.";
  if (event.type === "user.close") {
    if (s.status === "running") return "The session is still working.";
    s.closed = true;
    record({ id: deps.newId(), at, type: "session.closed" });
    return undefined;
  }
  if (event.type === "user.resume") {
    if (s.stop !== "credential_ended") return "The session is not waiting for a sign-in.";
    s.status = "running";
    s.stop = null;
    record({ id: deps.newId(), at, type: "session.resumed" });
    return undefined;
  }
  if (event.type === "user.message") {
    const limit = limitHit(s);
    if (limit) return `The session stopped at a limit (${limit}), so it takes no new work.`;
    // Sent while the session runs, it waits its turn like the first tasks.
    s.queue.push(event.text);
    s.status = "running";
    s.stop = null;
    return undefined;
  }
  // One answer for each proposal, and only for one that is really waiting.
  if (!s.waiting.includes(event.tool_use_id)) return "No proposal with that id is waiting for an answer.";
  s.waiting = s.waiting.filter((id) => id !== event.tool_use_id);
  record({ id: deps.newId(), at, ...event });
  if (s.status === "idle" && s.stop === "requires_action" && s.waiting.length === 0) {
    s.stop = "end_turn";
    record({ id: deps.newId(), at, type: "session.status_idle", stop_reason: "end_turn", waiting_for_person: [], tasks_left: 0 });
  }
  return undefined;
}
