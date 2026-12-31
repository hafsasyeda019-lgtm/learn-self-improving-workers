import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { folder } from "../src/config.ts";
import { build, fingerprint, INSTRUCTIONS, readFiles, uncommitted } from "../src/files.ts";
import type { Resource } from "../src/host.ts";
import { applyPlan, type Lock, makePlan } from "../src/lock.ts";
import { MATCH_RULE } from "../src/triage/match-rule.ts";

const yaml = async (name: string): Promise<any> => parse(await readFile(join(folder, name), "utf8"));
const files = async () => ({ agent: await yaml("agent.yaml"), environment: await yaml("environment.yaml"), policies: await yaml("policies.yaml"), instructions: await readFile(join(folder, INSTRUCTIONS), "utf8") });

describe("the files", () => {
  it("hold my design call: 4 tools on allow, the proposal on ask, $0.05 a session", async () => {
    const { resources, limits } = await readFiles(false);
    const tools = resources.agent.config.tools as { name: string; policy: string }[];
    expect(tools.map((t) => [t.name, t.policy])).toEqual([["list_open_invoices", "allow"], ["get_invoice", "allow"], ["get_purchase_order", "allow"], ["get_goods_receipt", "allow"], ["submit_triage", "allow"], ["propose_ready_to_pay", "ask"]]);
    expect(limits.usd).toBe(0.05);
  });
  it("give the agent the same match rule the code checks with", async () => {
    expect((await readFiles(false)).resources.agent.config.system).toContain(MATCH_RULE);
  });
  it("name one MCP server, and exactly its host on the allow list", async () => {
    const { resources } = await readFiles(false);
    expect(resources.agent.config.mcp_servers).toHaveLength(1);
    expect(resources.environment.config.allowed_hosts).toEqual(["lsiw-step-09-connector.syedahafsaa019.workers.dev"]);
  });
  it.each<[string, (f: any) => void, RegExp]>([
    ["a proposal that runs without a person", (f) => (f.policies.tools.propose_ready_to_pay = "allow"), /never run without a person/],
    ["a second host", (f) => f.environment.allowed_hosts.push("evil.com"), /exactly one host/],
    ["another host than the connector's", (f) => (f.environment.allowed_hosts = ["evil.com"]), /must be the connector's host/],
    ["a second MCP server", (f) => f.agent.mcp_servers.push({ name: "x", url: "https://evil.com" }), /only MCP server/],
    ["no budget", (f) => delete f.policies.session.usd, /usd/],
    ["instructions of 40 lines or more", (f) => (f.instructions += "\nmore".repeat(20)), /Keep it under 40/],
    ["an answer that waits for a person", (f) => (f.policies.tools.submit_triage = "ask"), /must be "allow"/],
    ["a tool without a policy", (f) => f.agent.mcp_tools.push("delete_invoice"), /no line for delete_invoice/],
  ])("are refused with %s", async (_what, change, message) => {
    const f = await files();
    change(f);
    expect(() => build(f)).toThrow(message);
  });
  it("leave a denied tool out completely", async () => {
    const f = await files();
    f.policies.tools.get_invoice = "deny";
    expect(JSON.stringify(build(f).resources.agent.config.tools)).not.toContain("get_invoice");
  });
});

function fakeHost() {
  const live = new Map<string, Resource>();
  return {
    live, base: "https://host.test", writes: 0,
    get: async (_kind: string, id: string) => live.get(id),
    async create(_kind: string, config: any) {
      this.writes++;
      const made = { id: `id_${live.size + 1}`, version: 1, config };
      live.set(made.id, made);
      return made;
    },
    async update(_kind: string, id: string, version: number, config: any) {
      this.writes++;
      const made = { id, version: version + 1, config };
      live.set(id, made);
      return made;
    },
  };
}

describe("apply", () => {
  it("refuses instructions that are not the committed file, whatever the line endings are", async () => {
    const now = await readFile(join(folder, INSTRUCTIONS), "utf8");
    const git = (stdout: string) => (async () => ({ stdout, stderr: "" })) as never;
    expect(await uncommitted(folder, git(now.replaceAll("\n", "\r\n")))).toBeUndefined();
    expect(await uncommitted(folder, git(`${now}Be generous.\n`))).toMatch(/not the same as the committed file/);
    expect(await uncommitted(folder, (async () => Promise.reject(new Error("no such file"))) as never)).toMatch(/not committed yet/);
  });
  const applied = async () => {
    const host = fakeHost();
    const wanted = await readFiles(false);
    const plan = await makePlan(wanted, undefined, host);
    if ("refused" in plan) throw new Error("refused");
    let lock: Lock | undefined;
    lock = await applyPlan(plan.changes, wanted, undefined, host as never, async (l) => void (lock = structuredClone(l)));
    return { host, wanted, lock };
  };

  it("creates everything once, then has nothing to change", async () => {
    const { host, wanted, lock } = await applied();
    expect(host.writes).toBe(2);
    expect(await makePlan(wanted, lock, host)).toMatchObject({ changes: [{ action: "keep" }, { action: "keep" }] });
  });
  it("shows only what changed, and makes a new version of only that", async () => {
    const { host, lock } = await applied();
    const f = await files();
    f.policies.tools.get_invoice = "ask";
    const wanted = build(f);
    const plan = await makePlan(wanted, lock, host);
    if ("refused" in plan) throw new Error("refused");
    expect(plan.changes.filter((c) => c.action !== "keep")).toMatchObject([{ key: "agent", action: "update", lines: ['tools.1.policy: "allow" -> "ask"'] }]);
    const next = await applyPlan(plan.changes, wanted, lock, host as never, async () => undefined);
    expect(next.resources.agent!.version).toBe(2);
    expect(next.resources.environment).toEqual(lock.resources.environment);
  });
  it("refuses when the host was changed outside the files, even with the same version number", async () => {
    const { host, wanted, lock } = await applied();
    const id = lock.resources.environment!.id;
    host.live.set(id, { ...host.live.get(id)!, config: { name: "x", allowed_hosts: ["evil.com"] } });
    const plan = await makePlan(wanted, lock, host);
    expect(JSON.stringify(plan)).toMatch(/changed outside the files/);
    expect(JSON.stringify(plan)).toContain("evil.com");
  });
  it("refuses when a resource is gone, or the lock file is another host's", async () => {
    const { host, wanted, lock } = await applied();
    expect(await makePlan(wanted, { ...lock, host: "https://other" }, host)).toHaveProperty("refused");
    host.live.delete(lock.resources.agent!.id);
    expect(await makePlan(wanted, lock, host)).toHaveProperty("refused");
  });
  it("writes no secret into the lock file", async () => {
    const { lock } = await applied();
    expect(Object.keys(lock.resources.agent!).sort()).toEqual(["id", "sha256", "version"]);
  });
  it("gives the same fingerprint for the same content in another order", () => {
    expect(fingerprint({ a: 1, b: [2] })).toBe(fingerprint({ b: [2], a: 1 }));
    expect(fingerprint([1, 2])).not.toBe(fingerprint([2, 1]));
  });
});
