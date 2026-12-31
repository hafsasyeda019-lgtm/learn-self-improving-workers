import { describe, expect, it } from "vitest";
import type { Connector } from "../src/connector.ts";
import { accept, type Deps, newState, type SessionEvent, type SessionState, step } from "../src/engine.ts";
import { type CallModel, ModelCallError, type ModelReply, type ToolCall, waitFor } from "../src/groq.ts";
import { sandboxFetch } from "../src/network.ts";
import type { AgentConfig, NewSession } from "../src/schema.ts";

const MODEL = "openai/gpt-oss-120b";
const agent: AgentConfig = {
  name: "test", model: MODEL, system: "rules", mcp_servers: [{ name: "stockroom", url: "https://connector.test/mcp" }],
  tools: [
    { type: "mcp", name: "get_invoice", policy: "allow" },
    { type: "custom", name: "propose_ready_to_pay", description: "d", input_schema: { type: "object" }, policy: "ask" },
    { type: "custom", name: "submit_triage", description: "d", input_schema: { type: "object" }, policy: "allow", strict: true, ends_task: true },
    { type: "web_fetch", policy: "allow" },
  ],
};
const limits = { usd: 0.05, turns: 40, seconds: 300 };
const input = (messages: string[], more: Partial<NewSession["limits"]> = {}): NewSession => ({ agent: "a", environment: "e", company: "karachi-foods", person: "ana", limits: { ...limits, ...more }, vault_ids: ["vlt_1"], messages });
const call = (name: string, args: unknown, id = name): ToolCall => ({ id, type: "function", function: { name, arguments: typeof args === "string" ? args : JSON.stringify(args) } });
const reply = (text: string, ...toolCalls: ToolCall[]): ModelReply => ({ requestId: "req", finish: toolCalls.length ? "tool_calls" : "stop", text, toolCalls, usage: { input_tokens: 1000, cached_tokens: 0, output_tokens: 100 }, waitBeforeNextSeconds: 0 });

function setup(replies: (ModelReply | Error)[], messages = ["task one"], more: Partial<NewSession["limits"]> = {}) {
  const events: SessionEvent[] = [];
  const asked: Parameters<CallModel>[0][] = [];
  const called: string[] = [];
  const credentials: Awaited<ReturnType<Deps["credential"]>>[] = [];
  let n = 0;
  let clock = 0;
  const connector: Connector = {
    list: async () => ["get_invoice", "delete_everything"].map((name) => ({ name, description: "", input_schema: {} })),
    call: async (name) => (called.push(name), { text: `result of ${name}`, failed: false }),
    close: async () => undefined,
  };
  const deps: Deps = {
    callModel: async (request) => {
      asked.push(structuredClone(request));
      clock += 1000;
      const next = replies.shift() ?? reply("done");
      if (next instanceof Error) throw next;
      return next;
    },
    credential: async () => credentials.shift() ?? { renewed: false },
    connector: async () => connector,
    fetchPage: async (url) => {
      await sandboxFetch(["connector.test"], async () => new Response("page"))(url);
      return { text: "page", failed: false };
    },
    now: () => clock,
    newId: () => `evt_${++n}`,
  };
  const s: SessionState = newState("sesn_1", input(messages, more), { id: "a", version: 1, config: agent }, { id: "e", version: 1, config: { name: "env", allowed_hosts: ["connector.test"] } });
  const waits: number[] = [];
  const run = async () => {
    for (let i = 0; i < 50; i++) {
      const next = await step(s, deps, (e) => void events.push(e));
      if (next === "idle") return events.at(-1)!;
      waits.push(next.inMs);
    }
    throw new Error("the session never stopped");
  };
  return { s, deps, events, asked, called, waits, credentials, run };
}
const of = (events: SessionEvent[], type: string) => events.filter((e) => e.type === type);

describe("a session", () => {
  it("does its tasks in order and ends with end_turn", async () => {
    const t = setup([reply("", call("get_invoice", { number: "1" })), reply("one"), reply("two")], ["task one", "task two"]);
    expect(await t.run()).toMatchObject({ type: "session.status_idle", stop_reason: "end_turn", tasks_left: 0 });
    expect(of(t.events, "agent.message").map((e) => e.text)).toEqual(["one", "two"]);
    expect(t.called).toEqual(["get_invoice"]);
  });

  it("offers the model only the listed tools, whatever else the connector has", async () => {
    const t = setup([reply("done")]);
    await t.run();
    expect(t.asked[0]!.tools.map((x) => x.name)).toEqual(["get_invoice", "propose_ready_to_pay", "submit_triage", "web_fetch"]);
  });

  it("never runs a tool that is not listed", async () => {
    const t = setup([reply("", call("delete_everything", {})), reply("done")]);
    await t.run();
    expect(t.called).toEqual([]);
    expect(of(t.events, "agent.tool_use")[0]).toMatchObject({ evaluated_permission: "deny" });
  });

  it("does not run a tool whose arguments are broken", async () => {
    const t = setup([reply("", call("get_invoice", "{oops")), reply("done")]);
    await t.run();
    expect(t.called).toEqual([]);
  });

  it("starts each task clean, without the one before it", async () => {
    const t = setup([reply("", call("get_invoice", {})), reply("one"), reply("two")], ["task one", "task two"]);
    await t.run();
    expect(JSON.stringify(t.asked[1])).toContain("result of get_invoice");
    expect(t.asked[2]!.messages.map((m) => m.content)).toEqual(["rules", "task two"]);
  });
});

describe("a proposal", () => {
  const proposing = () => setup([reply("", call("propose_ready_to_pay", { invoice: "INV-1" })), reply("one"), reply("two")], ["task one", "task two"]);

  it("is saved for a person while the other work goes on", async () => {
    const t = proposing();
    expect(await t.run()).toMatchObject({ stop_reason: "requires_action", tasks_left: 0 });
    expect(of(t.events, "agent.message").map((e) => e.text)).toEqual(["one", "two"]);
    expect(t.s.waiting).toHaveLength(1);
    expect(of(t.events, "agent.custom_tool_use")[0]).toMatchObject({ evaluated_permission: "ask" });
    expect(of(t.events, "agent.tool_result")).toEqual([]);
  });

  it("takes one answer, and only for a proposal that is waiting", async () => {
    const t = proposing();
    await t.run();
    const record = (e: SessionEvent) => void t.events.push(e);
    const answer = (id: string) => accept(t.s, { type: "user.tool_confirmation", tool_use_id: id, result: "allow" }, t.deps, record);
    const id = t.s.waiting[0]!;
    expect(answer("evt_other")).toMatch(/No proposal/);
    expect(answer(id)).toBeUndefined();
    expect(answer(id)).toMatch(/No proposal/);
    expect(t.events.at(-1)).toMatchObject({ type: "session.status_idle", stop_reason: "end_turn" });
  });
});

describe("the limits", () => {
  it("stops at the budget, says so, and takes no new work", async () => {
    const t = setup([reply("", call("get_invoice", {}))], ["task one", "task two"], { usd: 0.0003 });
    expect(await t.run()).toMatchObject({ stop_reason: "budget_reached", tasks_left: 2 });
    expect(t.asked).toHaveLength(1);
    expect(t.events.at(-2)).toMatchObject({ type: "session.usage", budget_usd: 0.0003 });
    expect(accept(t.s, { type: "user.message", text: "more" }, t.deps, () => undefined)).toMatch(/budget_reached/);
  });

  it("stops at the turn limit and at the time limit", async () => {
    const again = () => Array.from({ length: 10 }, () => reply("", call("get_invoice", {})));
    expect(await setup(again(), ["t"], { turns: 3 }).run()).toMatchObject({ stop_reason: "turn_limit" });
    expect(await setup(again(), ["t"], { seconds: 2 }).run()).toMatchObject({ stop_reason: "time_limit" });
  });
});

describe("a failed model call", () => {
  it("is tried again after the wait the service asked for, and the wait is not working time", async () => {
    const t = setup([new ModelCallError("busy", true, 26), reply("done")]);
    expect(await t.run()).toMatchObject({ stop_reason: "end_turn" });
    expect(t.waits).toContain(26_000);
    expect(t.s.activeMs).toBe(2000);
  });
  it("ends the session after 3 retries, or at once when it can't pass", async () => {
    const busy = () => new ModelCallError("busy", true);
    const t = setup([busy(), busy(), busy(), busy()]);
    expect(await t.run()).toMatchObject({ stop_reason: "error" });
    expect(t.asked).toHaveLength(4);
    const u = setup([new ModelCallError("bad request", false)]);
    expect(await u.run()).toMatchObject({ stop_reason: "error" });
    expect(u.asked).toHaveLength(1);
  });
});

describe("the open door", () => {
  const door = (answer = () => new Response("ok")) => sandboxFetch(["connector.test"], async () => answer());
  it("refuses a host that is not on the list, and the event shows it", async () => {
    const t = setup([reply("", call("web_fetch", { url: "https://example.com/" })), reply("refused")]);
    await t.run();
    expect(of(t.events, "agent.tool_result")[0]).toMatchObject({ is_error: true, text: expect.stringContaining("host_not_allowed: example.com") });
  });
  it.each(["https://connector.test.evil.com/", "https://evil.com/connector.test", "https://connector.test@evil.com/", "http://connector.test/", "https://sub.connector.test/"])("refuses %s", async (url) => {
    await expect(door()(url)).rejects.toThrow(/host_not_allowed/);
  });
  it("lets the listed host through, but not a redirect from it", async () => {
    expect(await (await door()("https://connector.test/mcp")).text()).toBe("ok");
    await expect(door(() => new Response(null, { status: 302, headers: { location: "https://evil.com" } }))("https://connector.test/")).rejects.toThrow(/redirect/);
  });
});

describe("the pace", () => {
  const headers = (left: number) => new Headers({ "x-ratelimit-limit-tokens": "8000", "x-ratelimit-remaining-tokens": String(left) });
  it("waits until the next call fits in the minute, and on the free plan always a little (10 requests a minute)", () => {
    expect(waitFor(headers(6000), 2000)).toBe(5);
    expect(waitFor(new Headers({ "x-ratelimit-limit-tokens": "250000", "x-ratelimit-remaining-tokens": "249000" }), 2000)).toBe(0);
    expect(waitFor(headers(1200), 2000)).toBe(15);
    expect(waitFor(new Headers(), 2000)).toBe(0);
  });
});

describe("a credential that ends in the middle of a run", () => {
  it("pauses with the finished work kept, and goes on from the same place after a sign-in", async () => {
    const t = setup([reply("", call("get_invoice", { number: "1" })), reply("one"), reply("", call("get_invoice", { number: "2" })), reply("two")], ["task one", "task two"]);
    t.credentials.push({ renewed: false }, { renewed: true }, { renewed: false }, { ended: "refused" });
    expect(await t.run()).toMatchObject({ stop_reason: "credential_ended", tasks_left: 1, message: "refused" });
    expect(of(t.events, "agent.message").map((e) => e.text)).toEqual(["one"]);
    expect(of(t.events, "session.credential_renewed")).toHaveLength(1);
    const asked = t.asked.length;
    expect(accept(t.s, { type: "user.resume" }, t.deps, (e) => void t.events.push(e))).toBeUndefined();
    expect(await t.run()).toMatchObject({ stop_reason: "end_turn", tasks_left: 0 });
    // Nothing that was done before is asked again.
    expect(t.asked.length).toBe(asked + 1);
    expect(of(t.events, "agent.message").map((e) => e.text)).toEqual(["one", "two"]);
  });

  it("resumes only a session that waits for a sign-in, and does nothing after it is closed", async () => {
    const t = setup([reply("one")]);
    await t.run();
    const send = (type: "user.resume" | "user.close") => accept(t.s, { type }, t.deps, (e) => void t.events.push(e));
    expect(send("user.resume")).toMatch(/not waiting/);
    expect(send("user.close")).toBeUndefined();
    expect(accept(t.s, { type: "user.message", text: "more" }, t.deps, () => undefined)).toMatch(/closed/);
  });

  it("still takes a person's answer to a saved proposal after it is closed", async () => {
    const t = setup([reply("", call("propose_ready_to_pay", { invoice: "INV-1", reason: "ok" })), reply("done")]);
    await t.run();
    const id = t.s.waiting[0]!;
    const send = (event: Parameters<typeof accept>[1]) => accept(t.s, event, t.deps, (e) => void t.events.push(e));
    expect(send({ type: "user.close" })).toBeUndefined();
    expect(send({ type: "user.tool_confirmation", tool_use_id: id, result: "allow" })).toBeUndefined();
    expect(t.s).toMatchObject({ waiting: [], status: "idle", closed: true });
  });
});

describe("the answer of a task", () => {
  const answer = () => reply("", call("propose_ready_to_pay", { invoice: "A", reason: "r" }), call("submit_triage", { results: [] }));
  it("ends the task without another model call, and the next task starts", async () => {
    const t = setup([answer(), answer()], ["one", "two"]);
    expect(await t.run()).toMatchObject({ stop_reason: "requires_action", tasks_left: 0 });
    expect(t.asked).toHaveLength(2);
    expect(t.asked[0]!.tools.find((x) => x.name === "submit_triage")).toMatchObject({ strict: true });
    expect(t.events.filter((e) => e.type === "agent.custom_tool_use" && e.name === "submit_triage")[0]).toMatchObject({ input: { results: [] }, evaluated_permission: "allow" });
  });
  it("goes on when the arguments were broken", async () => {
    const t = setup([reply("", call("submit_triage", '{"results": [')), answer()]);
    await t.run();
    expect(t.asked).toHaveLength(2);
  });
  it("is thrown away when it was cut off: no tool runs, and the model is asked once more", async () => {
    const cut = { ...reply("", call("get_invoice", { number: "A" })), finish: "length" };
    const once = setup([cut, reply("done")]);
    expect(await once.run()).toMatchObject({ stop_reason: "end_turn" });
    expect(once.called).toEqual([]);
    expect(once.s.usd).toBeGreaterThan(0);
    const twice = setup([cut, cut, reply("done")]);
    expect(await twice.run()).toMatchObject({ stop_reason: "error" });
    expect(twice.called).toEqual([]);
  });
});
