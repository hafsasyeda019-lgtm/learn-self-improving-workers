import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Browser, pretendModel, type Someone, type Stack, startStack, URLS } from "./stack.ts";

// The session matrix (book lesson 23.11): every person against every company and every session.
let model: Awaited<ReturnType<typeof pretendModel>>;
let stack: Stack;
const browsers = new Map<string, Browser>();
const runIds = new Map<string, string>();
const who = (short: string): Someone => stack.people.find((p) => p.short === short)!;
const at = (short: string) => browsers.get(short)!;
const SHORTS = ["kf-clerk", "kf-manager", "lt-clerk", "lt-manager"];

interface Run {
  run_id: string; session_id: string; status: string; total: number; checked: number; note: string; pending: string[];
  papers: { invoice: string; verdict: string; reason: string; proposed: boolean }[];
}
const read = async (short: string): Promise<Run> => (await at(short).get(`/api/runs/${runIds.get(short)}`)).json() as Promise<Run>;
async function until(short: string, status: string): Promise<Run> {
  for (let i = 0; i < 40; i++) {
    const run = await read(short);
    if (run.status === status) return run;
    if (!["running", "paused"].includes(run.status)) throw new Error(`${short}'s run ended as ${run.status}: ${run.note}\n${stack.logs.join("").slice(-2000)}`);
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`${short}'s run never became ${status}.\n${stack.logs.join("").slice(-2000)}`);
}
async function signInAndStart(short: string): Promise<Response> {
  const start = await at(short).post("/api/runs", {});
  expect(start.status).toBe(201);
  const link = await at(short).allow(((await start.json()) as { url: string }).url, who(short));
  // Sent twice, as a second click does (it happened in the first live run): one run, one answer.
  const [back, twice] = await Promise.all([at(short).fetch(link), at(short).fetch(link)]);
  expect(twice.headers.get("location")).toBe(back.headers.get("location"));
  return back;
}

beforeAll(async () => {
  model = await pretendModel();
  stack = await startStack(model.url);
  for (const short of SHORTS) {
    const browser = new Browser();
    expect((await browser.post("/api/auth/sign-in/email", { email: who(short).email, password: who(short).password })).status).toBe(200);
    browsers.set(short, browser);
  }
});
afterAll(() => {
  stack?.stop();
  model?.close();
});

describe("before anything runs", () => {
  it("lets nobody in without a sign-in, and has no sign-up", async () => {
    const stranger = new Browser();
    for (const path of ["/api/me", "/api/runs", `/api/runs/${crypto.randomUUID()}`]) expect((await stranger.get(path)).status).toBe(401);
    expect((await stranger.post("/api/runs", {})).status).toBe(401);
    for (const path of ["/api/auth/sign-up/email", "/api/auth/organization/create", "/api/auth/organization/set-active"]) expect((await at("kf-clerk").post(path, { organizationId: "lahore-traders", name: "x", email: "x@example.com", password: "0123456789ab" })).status).toBe(404);
  });

  it("refuses a company, a vault, a person or anything else in the request", async () => {
    for (const body of [{ company: "lahore-traders" }, { org_id: "lahore-traders" }, { vault_id: `vlt_${"0".repeat(32)}` }, { vault_ids: [] }, { user_id: "x" }, [], "text"]) {
      expect((await at("kf-clerk").post("/api/runs", JSON.stringify(body))).status, JSON.stringify(body)).toBe(400);
    }
    expect((await at("kf-clerk").post("/api/runs?company=lahore-traders", {})).status).toBe(400);
    expect((await at("kf-clerk").post("/api/runs", {}, { origin: "https://evil.example" })).status).toBe(403);
  });

  it("starts nothing when the person signs in as somebody else, or comes back with another's code", async () => {
    // A colleague at the same company, and a person of another company.
    for (const other of ["kf-manager", "lt-clerk"]) {
      const start = (await (await at("kf-clerk").post("/api/runs", {})).json()) as { url: string };
      const back = await at("kf-clerk").fetch(await new Browser().allow(start.url, who(other)));
      expect(back.headers.get("location")).toMatch(/^\/\?problem=.*somebody%20else/);
    }
    // The clerk's own code, opened in another person's browser.
    const mine = (await (await at("kf-clerk").post("/api/runs", {})).json()) as { url: string };
    const link = await at("kf-clerk").allow(mine.url, who("kf-clerk"));
    expect((await at("lt-clerk").fetch(link)).headers.get("location")).toMatch(/^\/\?problem=/);
    for (const short of SHORTS) expect(await (await at(short).get("/api/runs")).json()).toEqual({ runs: [] });
    expect(model.asked).toEqual([]);
  });
});

describe("the matrix", () => {
  it("gives each person a run for their own company, with one vault of their own", async () => {
    // The sign-ins go one after the other, because two local servers share one database file here.
    // The four runs then work at the same time.
    for (const short of SHORTS) {
      const location = (await signInAndStart(short)).headers.get("location") ?? "";
      expect(location, stack.logs.join("").slice(-1500)).toMatch(/^\/runs\/[0-9a-f-]{36}$/);
      runIds.set(short, location.slice(6));
    }
    const vaults = new Set<string>();
    for (const short of SHORTS) {
      const run = await until(short, "accepted");
      expect(run.checked).toBe(run.total);
      expect(run.papers.every((p) => p.invoice.startsWith(short.startsWith("kf") ? "INV-KF-" : "INV-LT-"))).toBe(true);
      const { session, events } = await stack.client.read(run.session_id);
      expect(session).toMatchObject({ company: who(short).company, person: who(short).id, closed: true });
      expect(events[0]).toMatchObject({ type: "session.created", company: who(short).company, person: who(short).id });
      vaults.add(String(events[0]!.vault));
    }
    expect(vaults.size).toBe(4);
  });

  it("opens each run for its owner only: 4 people against 4 runs", async () => {
    const status = (short: string, owner: string) => at(short).get(`/api/runs/${runIds.get(owner)}`).then((r) => r.status);
    const seen = Object.fromEntries(await Promise.all(SHORTS.map(async (short) => [short, await Promise.all(SHORTS.map((owner) => status(short, owner)))] as const)));
    await Promise.all(SHORTS.map(async (short) => {
      const { runs } = (await (await at(short).get("/api/runs")).json()) as { runs: Run[] };
      expect(runs.map((r) => r.run_id)).toEqual([runIds.get(short)]);
    }));
    expect(seen).toEqual({ "kf-clerk": [200, 404, 404, 404], "kf-manager": [404, 200, 404, 404], "lt-clerk": [404, 404, 200, 404], "lt-manager": [404, 404, 404, 200] });
  });

  it("starts no session with a vault of another person or company, even with the host's key", async () => {
    const lock = await stack.client.read((await read("kf-clerk")).session_id);
    const created = lock.events[0]!;
    const start = (body: object) => fetch(`${URLS.host}/sessions`, { method: "POST", headers: { authorization: `Bearer ${stack.secrets.host.HOST_API_KEY}`, "content-type": "application/json" }, body: JSON.stringify({ agent: created.agent, environment: created.environment, limits: created.limits, messages: ["hi"], ...body }) });
    for (const short of SHORTS.slice(1)) {
      expect((await start({ company: who(short).company, person: who(short).id, vault_ids: [created.vault] })).status, short).toBe(400);
    }
    // The owner's own vault is empty now, because the run is over.
    expect((await start({ company: "karachi-foods", person: who("kf-clerk").id, vault_ids: [created.vault] })).status).toBe(400);
  });

  it("shows no token or key to the model, in an event, on a page or in a log", async () => {
    const pages: string[] = [];
    for (const short of SHORTS) {
      const run = await read(short);
      pages.push(JSON.stringify(run), JSON.stringify((await stack.client.read(run.session_id)).events));
      // The vault's id is the server's own business.
      expect(JSON.stringify(run)).not.toContain("vlt_");
    }
    const everything = [...model.asked, ...pages, ...stack.logs].join("\n");
    expect(model.asked.length).toBeGreaterThan(20);
    // Every access token is a JWT, and every JWT starts like this.
    expect(everything).not.toMatch(/eyJ[\w-]{10,}\./);
    expect(everything).not.toMatch(/refresh_token|client_secret/);
    for (const [part, secrets] of Object.entries(stack.secrets)) for (const [name, value] of Object.entries(secrets)) {
      if (/SECRET|KEY|PASSWORD/.test(name) && value.length >= 16) expect(everything.includes(value), `${part} ${name}`).toBe(false);
    }
  });

  it("never sends a run's text as a page", async () => {
    const run = await read("kf-clerk");
    expect(JSON.stringify(run.papers)).toContain("INV-KF-");
    const page = await at("kf-clerk").get(`/runs/${run.run_id}`);
    expect(await page.text()).not.toContain("INV-");
    expect(page.headers.get("content-security-policy")).toContain("script-src 'self'");
    const script = await (await at("kf-clerk").get("/app.js")).text();
    expect(script).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(/);
  });
});

describe("my design call: a credential that ends in the middle of a run", () => {
  it("pauses with the finished invoices kept, and goes on after a fresh sign-in", async () => {
    let open = () => {};
    const askedBefore = model.asked.length;
    const back = await signInAndStart("kf-clerk");
    runIds.set("kf-clerk", back.headers.get("location")!.slice(6));
    while (model.asked.length < askedBefore + 5) await new Promise((r) => setTimeout(r, 20));
    model.gate.hold = new Promise((resolve) => (open = resolve));
    const started = await read("kf-clerk");
    const vault = String((await stack.client.read(started.session_id)).events[0]!.vault);
    // While one run is open there can't be a second.
    expect((await at("kf-clerk").post("/api/runs", {})).status).toBe(409);
    expect((await fetch(`${URLS.host}/vaults/${vault}/credential`, { method: "DELETE", headers: { authorization: `Bearer ${stack.secrets.host.HOST_API_KEY}` } })).status).toBe(200);
    model.gate.hold = undefined;
    open();

    const paused = await until("kf-clerk", "paused");
    expect(paused.note).toMatch(new RegExp(`^Run paused: ${paused.checked}/${paused.total} invoices checked`));
    expect(paused.checked).toBeGreaterThan(0);
    expect(paused.papers).toHaveLength(paused.checked);
    expect(paused.pending).toHaveLength(paused.total - paused.checked);

    const again = await signInAndStart("kf-clerk");
    expect(again.headers.get("location")).toBe(`/runs/${paused.run_id}`);
    const done = await until("kf-clerk", "accepted");
    expect(done).toMatchObject({ session_id: paused.session_id, checked: paused.total, pending: [] });
    // Each page of papers was asked for once, so nothing was checked twice.
    const { events } = await stack.client.read(done.session_id);
    const pages = events.filter((e) => e.type === "agent.mcp_tool_use" || e.type === "agent.tool_use").map((e) => JSON.stringify(e.input));
    expect(new Set(pages).size).toBe(pages.length);
  });
});
