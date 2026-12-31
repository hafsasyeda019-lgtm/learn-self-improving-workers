// Builds and starts the real connector, host and portal on this computer, with a throwaway sign-in
// database, made-up people and a pretend model. Neon is the real step-09 branch. Every run of the
// suite uses new people, so nothing has to be deleted there.
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { appendFileSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readFiles } from "../../agent/src/files.ts";
import { hostClient } from "../../agent/src/host.ts";
import { applyPlan, makePlan } from "../../agent/src/lock.ts";

const step = join(import.meta.dirname, "..", "..");
export const URLS = { connector: "http://localhost:8837", host: "http://localhost:8838", portal: "http://localhost:8839" };
const D1 = "00000000-0000-4000-8000-000000000001";
const vars = (file: string) => Object.fromEntries([...readFileSync(file, "utf8").matchAll(/^(\w+)=(.*)$/gm)].map((m) => [m[1]!, m[2]!.trim()]));

// Answers as Groq does: read one page, then label every paper a match. Our code corrects the labels.
export async function pretendModel() {
  const asked: string[] = [];
  const gate = { hold: undefined as Promise<void> | undefined };
  // For the outer loop: "careless" answers wrong first and right after feedback, "hopeless" never does.
  const mood = { now: "good" as "good" | "careless" | "hopeless" };
  const server = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    asked.push(body);
    await gate.hold;
    const messages: { role: string; content: string }[] = JSON.parse(body).messages;
    const last = messages.at(-1)!;
    // A correction names several places to read. Each task starts clean, so only one is in the messages.
    const task = messages.findLast((m) => m.role === "user")!.content;
    const reads = [...task.matchAll(/after (null|"[^"]+") and limit (\d+)/g)];
    const use = (name: string, args: unknown, i = 0) => ({ id: `call_${asked.length}_${i}`, type: "function", function: { name, arguments: JSON.stringify(args) } });
    let message: Record<string, unknown> = { content: "done" };
    if (last.role === "user" && reads.length) message = { content: null, tool_calls: reads.map((r, i) => use("list_open_invoices", { after: JSON.parse(r[1]!), limit: Number(r[2]) }, i)) };
    else if (last.role === "tool") {
      const wrong = mood.now === "hopeless" || (mood.now === "careless" && !task.includes("Decide these papers again"));
      const papers = messages.filter((m) => m.role === "tool").flatMap((m) => JSON.parse(m.content).items ?? []);
      const results = papers.map((p) => ({
        verdict: "match", reason_code: "agrees", invoice: p.number, purchase_order: p.purchase_order, amount: p.total, reason: "<img src=x onerror=alert(1)> all agrees",
        lines: p.lines.map(({ name_incomplete: _n, ...line }: Record<string, unknown>) => line),
      }));
      message = { content: null, tool_calls: [use("submit_triage", { results: wrong ? [] : results })] };
    }
    response.writeHead(200, { "content-type": "application/json", "x-request-id": `req_${asked.length}` });
    response.end(JSON.stringify({ id: "x", choices: [{ finish_reason: "stop", message }], usage: { prompt_tokens: 100, completion_tokens: 10 } }));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { asked, gate, mood, url: `http://127.0.0.1:${(server.address() as { port: number }).port}/`, close: () => server.close() };
}

export async function startStack(modelUrl: string) {
  const state = mkdtempSync(join(tmpdir(), "lsiw-matrix-"));
  const tag = `m${Date.now().toString(36)}-`;
  const env = { ...process.env, LSIW_STATE: state, LSIW_MODEL_URL: modelUrl, LSIW_LOCK: join(state, "lock.json"), LSIW_PEOPLE_FILE: join(state, "people.env"), LSIW_PEOPLE_TAG: tag };
  const running: ChildProcess[] = [];
  const logs: string[] = [];
  const stop = () => {
    // Only the programs started here, and what they started.
    for (const child of running) {
      if (process.platform === "win32") spawnSync("taskkill", ["/T", "/F", "/PID", String(child.pid)]);
      else child.kill();
    }
  };
  const node = (part: string, args: string[]) =>
    new Promise<void>((resolve, reject) => {
      const child = spawn(process.execPath, args, { cwd: join(step, part), env });
      let out = "";
      for (const stream of [child.stdout, child.stderr]) stream.on("data", (d) => (out += d));
      child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`${part}: ${args.join(" ").slice(0, 80)} failed\n${out.slice(-1500)}`))));
    });
  const vite = join("node_modules", "vite", "bin", "vite.js");
  const build = (part: string) => node(part, [vite, "build", "--mode", "laptop"]);
  const serve = async (part: keyof typeof URLS) => {
    const child = spawn(process.execPath, [vite, "preview", "--mode", "laptop", "--port", new URL(URLS[part]).port, "--strictPort"], { cwd: join(step, part), env });
    running.push(child);
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (d) => {
      logs.push(`${part}: ${d}`);
      if (process.env.LSIW_LOG) appendFileSync(process.env.LSIW_LOG, `${new Date().toISOString().slice(14, 23)} ${part}: ${d}`);
    });
    for (let i = 0; i < 120; i++) {
      if (child.exitCode !== null) throw new Error(`${part} stopped at once. Is its port in use?\n${logs.join("").slice(-1500)}`);
      if (await fetch(URLS[part]).then((r) => r.status < 500, () => false)) return;
      await new Promise((r) => setTimeout(r, 250));
    }
    throw new Error(`${part} did not start.\n${logs.join("").slice(-1500)}`);
  };
  try {
    await node("connector", ["scripts/build-widgets.ts"]);
    await Promise.all([build("connector"), build("host"), node("connector", [join("node_modules", "cf", "bin", "cf"), "d1", "migrations", "apply", D1, "--dir", "migrations", "--local", "--persist-to", state])]);
    await Promise.all([serve("connector"), serve("host")]);
    await node("connector", ["scripts/portal-identity.ts", "--local"]);
    const secrets = { host: vars(join(step, "host", ".dev.vars")), connector: vars(join(step, "connector", ".dev.vars")), portal: vars(join(step, "portal", ".dev.vars")) };
    const wanted = await readFiles(true);
    const client = hostClient({ HOST_URL: URLS.host, HOST_API_KEY: secrets.host.HOST_API_KEY });
    const plan = await makePlan(wanted, undefined, client);
    if ("refused" in plan) throw new Error(plan.refused.join("\n"));
    await applyPlan(plan.changes, wanted, undefined, client, async (lock) => writeFileSync(env.LSIW_LOCK, JSON.stringify(lock)));
    await build("portal");
    await serve("portal");
    const passwords = vars(env.LSIW_PEOPLE_FILE);
    const people = Object.entries(passwords).map(([name, password]) => {
      const id = name.replace("_PASSWORD", "").replace("_", "-").toLowerCase();
      return { id: `${tag}${id}`, short: id, email: `${tag}${id}@example.com`, password, company: id.startsWith("kf") ? "karachi-foods" : "lahore-traders" };
    });
    // One statement in the throwaway sign-in database, as an administrator of Stockroom would do it.
    const signInDb = (sql: string, params: string[] = []) => node("connector", [join("node_modules", "cf", "bin", "cf"), "d1", "raw", D1, "--sql", sql, ...params.map((p) => `--params=${p}`), "--local", `--persist-to=${state}`]);
    return { people, secrets, client, logs, stop, signInDb };
  } catch (error) {
    stop();
    console.error(logs.join("").split("\n").filter((l) => !/explorer/i.test(l)).join("\n").slice(-3000));
    throw error;
  }
}
export type Stack = Awaited<ReturnType<typeof startStack>>;
export type Someone = Stack["people"][number];

// A browser: its own cookies for each address, and redirects followed by hand.
export class Browser {
  #jar = new Map<string, Map<string, string>>();
  async fetch(url: string, body?: unknown, headers: Record<string, string> = {}): Promise<Response> {
    const { origin } = new URL(url);
    const jar = this.#jar.get(origin) ?? new Map<string, string>();
    this.#jar.set(origin, jar);
    for (let attempt = 0; ; attempt++) {
      const response = await fetch(url, {
        method: body === undefined ? "GET" : "POST", redirect: "manual",
        headers: { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; "), origin, ...(body === undefined ? {} : { "content-type": "application/json" }), ...headers },
        body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
      });
      // The sign-in pages slow down many tries in a row. That is their job, so wait.
      if (response.status === 429 && attempt < 5) {
        await new Promise((r) => setTimeout(r, 1000 * (Number(response.headers.get("x-retry-after") ?? 3) + 1)));
        continue;
      }
      for (const cookie of response.headers.getSetCookie()) {
        const pair = cookie.split(";")[0]!;
        jar.set(pair.slice(0, pair.indexOf("=")), pair.slice(pair.indexOf("=") + 1));
      }
      return response;
    }
  }
  get = (path: string) => this.fetch(`${URLS.portal}${path}`);
  post = (path: string, body: unknown, headers?: Record<string, string>) => this.fetch(`${URLS.portal}${path}`, body, headers);

  // Signs in at the connector after the portal sent the browser there, and allows access. Returns the address to go back to.
  async allow(authorizeUrl: string, who: Someone): Promise<string> {
    const signed = (url: string) => {
      const params = new URL(url, URLS.connector).searchParams;
      const names = new Set(params.getAll("ba_param"));
      return new URLSearchParams([...params].filter(([k]) => k === "sig" || k === "ba_param" || names.has(k))).toString();
    };
    const json = async (path: string, body: unknown) => {
      const response = await this.fetch(`${URLS.connector}/api/auth${path}`, body);
      const text = await response.text();
      if (!response.ok) throw new Error(`${path}: ${response.status} ${text.slice(0, 200)}`);
      return JSON.parse(text) as { url: string };
    };
    const first = await this.fetch(authorizeUrl);
    const page = first.headers.get("location") ?? ((await first.json()) as { url: string }).url;
    if (!new URL(page, URLS.connector).pathname.startsWith("/sign-in")) throw new Error(`No fresh sign-in was asked for: ${new URL(page, URLS.connector).pathname}`);
    let next = (await json("/sign-in/email", { email: who.email, password: who.password, oauth_query: signed(page) })).url;
    if (new URL(next, URLS.connector).pathname === "/consent") next = (await json("/oauth2/consent", { accept: true, oauth_query: signed(next) })).url;
    return next;
  }
}
