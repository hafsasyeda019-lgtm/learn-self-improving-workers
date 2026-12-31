// The portal's one page and its script. Everything that comes from a run is another person's words
// (a supplier's, or the model's), so it is only ever put on the page with textContent. The content
// policy blocks any script that is not /app.js.
export const SECURITY_HEADERS = {
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

const PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Stockroom portal</title><link rel="stylesheet" href="/app.css"></head>
<body><header><a href="/" class="brand">Stockroom</a><span id="who"></span><button id="sign-out" class="quiet" hidden>Sign out</button></header>
<main id="main"><p>Loading...</p></main><p id="problem" role="alert"></p><script src="/app.js"></script></body></html>`;

const STYLE = `
:root { color-scheme: light dark; --line: #8884; --soft: #8882; --main: #1f6f4a; }
* { box-sizing: border-box; }
body { font: 16px/1.5 system-ui, sans-serif; margin: 0; }
header { display: flex; gap: 1rem; align-items: center; padding: .8rem 1.2rem; border-bottom: 1px solid var(--line); flex-wrap: wrap; }
.brand { font-weight: 700; color: inherit; text-decoration: none; } #who { flex: 1; font-size: .9rem; opacity: .8; }
main { max-width: 56rem; margin: 0 auto; padding: 1.2rem; } #problem { max-width: 56rem; margin: 0 auto; padding: 0 1.2rem; color: #c0392b; }
form { max-width: 22rem; } label { display: block; margin: .8rem 0; } input { display: block; width: 100%; padding: .55rem; font: inherit; }
button { font: inherit; padding: .55rem 1.1rem; border: 0; border-radius: .4rem; background: var(--main); color: #fff; cursor: pointer; }
button:disabled { opacity: .5; cursor: default; } button.quiet { background: var(--soft); color: inherit; padding: .3rem .8rem; }
.scroll { overflow-x: auto; } table { border-collapse: collapse; width: 100%; margin: 1rem 0; } th, td { text-align: left; padding: .5rem .6rem; border-bottom: 1px solid var(--line); vertical-align: top; }
.tag { padding: .1rem .55rem; border-radius: 1rem; background: var(--soft); white-space: nowrap; font-size: .85rem; } .note { padding: .7rem .9rem; background: var(--soft); border-radius: .4rem; }
`;

const SCRIPT = `"use strict";
const main = document.getElementById("main");
const say = (text) => { document.getElementById("problem").textContent = text || ""; };
// Text only. There is no way from here to HTML.
function el(tag, text, props, ...children) {
  const node = Object.assign(document.createElement(tag), props || {});
  if (text !== undefined && text !== null) node.textContent = String(text);
  node.append(...children);
  return node;
}
async function call(method, path, body) {
  const response = await fetch(path, { method, headers: body ? { "Content-Type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error || data.message || "Something went wrong."), { status: response.status, signInAgain: data.signInAgain });
  return data;
}
const NAMES = { running: "Working", paused: "Paused", passed: "Passed", failed: "Failed", accepted: "Done", needs_review: "Needs review" };
const STARTED = { person: "You", schedule: "Morning schedule", webhook: "New invoice" };
const when = (t) => t ? new Date(t).toLocaleString() : "";
const table = (heads, rows) => el("div", null, { className: "scroll" }, el("table", null, {}, el("thead", null, {}, el("tr", null, {}, ...heads.map((h) => el("th", h)))), el("tbody", null, {}, ...rows.map((r) => el("tr", null, {}, ...r.map((c) => c instanceof Node ? el("td", null, {}, c) : el("td", c)))))));

function startButton(label) {
  const button = el("button", label);
  button.addEventListener("click", async () => {
    button.disabled = true; say("");
    try { location.assign((await call("POST", "/api/runs", {})).url); } catch (e) { say(e.message); button.disabled = false; }
  });
  return button;
}
async function automaticPart() {
  const a = await call("GET", "/api/automatic");
  const act = (label, path, then) => { const b = el("button", label, { className: path.endsWith("off") ? "quiet" : "" }); b.addEventListener("click", async () => { b.disabled = true; say(""); try { then(await call("POST", path, {})); } catch (e) { say(e.message); b.disabled = false; } }); return b; };
  const on = (label) => act(label, "/api/automatic/on", (r) => location.assign(r.url));
  const off = act("Turn off", "/api/automatic/off", () => location.reload());
  const box = el("section", null, {}, el("h2", "Automatic runs"));
  if (a.state === "on") box.append(el("p", "On, with the access of " + a.by + ". Every morning from " + a.morning_hour + ":00 (" + a.time_zone + "), and when a new invoice arrives."), off);
  else if (a.state === "needs_sign_in") box.append(el("p", "Stopped, because the access of " + a.by + " has ended. Sign in again to turn them back on.", { className: "note" }), on("Sign in again"));
  else box.append(el("p", "Off. When you turn them on, the worker checks new invoices with your access when nobody is here, until you turn them off."), on("Turn on"));
  return box;
}
function signIn(note) {
  const form = el("form", null, {}, el("h1", "Sign in"), el("label", "Email", {}, el("input", null, { name: "email", type: "email", required: true, autocomplete: "email" })), el("label", "Password", {}, el("input", null, { name: "password", type: "password", required: true, autocomplete: "current-password" })), el("button", "Sign in"));
  form.addEventListener("submit", async (event) => {
    event.preventDefault(); say("");
    try { await call("POST", "/api/auth/sign-in/email", Object.fromEntries(new FormData(form))); location.reload(); } catch (e) { say(e.message); }
  });
  main.replaceChildren(...(note ? [el("p", note, { className: "note" })] : []), form);
}
async function list() {
  const { runs } = await call("GET", "/api/runs");
  const open = runs.find((r) => r.started_by === "person" && (r.status === "running" || r.status === "paused"));
  main.replaceChildren(el("h1", "Your runs"), el("p", "The worker checks your company's open supplier invoices. It pays nothing. You sign in again for each run."),
    open ? el("a", "Go to your open run", { href: "/runs/" + open.run_id }) : startButton("Start a triage"),
    runs.length ? table(["Started", "Started by", "Status", "Checked", "Run"], runs.map((r) => [when(r.started_at), STARTED[r.started_by], el("span", NAMES[r.status], { className: "tag" }), r.checked + " of " + r.total, el("a", "Open", { href: "/runs/" + r.run_id })])) : el("p", "You have no runs yet."), await automaticPart());
}
async function detail(id) {
  const r = await call("GET", "/api/runs/" + id);
  const parts = [el("p", null, {}, el("a", "All your runs", { href: "/" })), el("h1", "Run of " + when(r.started_at)), el("p", null, {}, el("span", NAMES[r.status], { className: "tag" }), " " + r.checked + " of " + r.total + " invoices checked")];
  if (r.note) parts.push(el("p", r.note, { className: "note" }));
  if (r.status === "paused") parts.push(startButton("Sign in and continue"));
  const papers = r.papers.map((p) => [p.invoice, el("span", p.verdict, { className: "tag" }), p.reason_code, p.amount == null ? "" : String(p.amount), p.question ? p.reason + " " + p.question : p.reason, p.proposed ? "Waits for a person" : ""]);
  for (const number of r.pending) papers.push([number, el("span", "pending", { className: "tag" }), "", "", "", ""]);
  if (papers.length) parts.push(table(["Invoice", "Label", "Code", "Rupees", "Message", "Ready to pay"], papers));
  if (r.attempts.length) parts.push(el("h2", "Checks by code"), table(["Try", "Result", "What was sent back"], r.attempts.map((a) => [a.attempt, el("span", a.passed ? "passed" : "failed", { className: "tag" }), a.problems.join("; ")])));
  parts.push(el("p", "Started by: " + STARTED[r.started_by] + ". " + (r.session_id ? "Session " + r.session_id : "No session was started") + ". " + r.turns + " turns, $" + Number(r.cost_usd).toFixed(4) + "."));
  main.replaceChildren(...parts);
  if (r.status === "running") setTimeout(() => detail(id).catch((e) => say(e.message)), 4000);
}
(async () => {
  let me;
  try { me = await call("GET", "/api/me"); } catch (e) { return e.status === 401 ? signIn(e.signInAgain && e.message) : say(e.message); }
  document.getElementById("who").textContent = me.name + ", " + me.role + ", " + me.company;
  const out = document.getElementById("sign-out"); out.hidden = false;
  out.addEventListener("click", async () => { await call("POST", "/api/auth/sign-out", {}).catch(() => {}); location.assign("/"); });
  const run = /^\\/runs\\/([0-9a-f-]{36})$/.exec(location.pathname);
  if (run) await detail(run[1]); else await list();
  say(new URLSearchParams(location.search).get("problem"));
})().catch((e) => { main.replaceChildren(el("p", null, {}, el("a", "All your runs", { href: "/" }))); say(e.message); });
`;

const text = (body: string, type: string) => new Response(body, { headers: { "Content-Type": `${type}; charset=utf-8`, "Cache-Control": "no-store", ...SECURITY_HEADERS } });
export function asset(path: string): Response | undefined {
  if (path === "/" || /^\/runs\/[0-9a-f-]{36}$/.test(path)) return text(PAGE, "text/html");
  if (path === "/app.js") return text(SCRIPT, "text/javascript");
  if (path === "/app.css") return text(STYLE, "text/css");
  return undefined;
}
