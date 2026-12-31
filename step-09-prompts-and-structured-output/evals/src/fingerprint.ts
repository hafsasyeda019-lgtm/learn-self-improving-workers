import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fingerprint, readFiles } from "../../agent/src/files.ts";
import type { CaseSet } from "./cases.ts";

const step = join(import.meta.dirname, "..", "..");
// Line endings differ between Windows and CI, so they don't count.
const text = (path: string) => readFileSync(join(step, path), "utf8").replaceAll("\r\n", "\n");

// The reviewed files, or the same with another prompt: LSIW_PROMPT is set by eval:compare only.
export const workerFiles = (prompt = process.env.LSIW_PROMPT) => readFiles(true, undefined, prompt);

// Everything that decides how the worker answers: its files (prompt, model, tools, limits), the
// connector's tools, the loop that asks the model, and our own checks. When any of it changes, the
// saved answers are about another worker, and they stop counting.
export async function workerFingerprint(prompt?: string): Promise<string> {
  const triage = readdirSync(join(step, "agent/src/triage")).filter((f) => f.endsWith(".ts")).sort().map((f) => `agent/src/triage/${f}`);
  const files = ["shared/triage-result.ts", "connector/src/ap.ts", "host/src/engine.ts", "host/src/groq.ts", "host/src/connector.ts", ...triage];
  return createHash("sha256").update(fingerprint(await workerFiles(prompt))).update(files.map((f) => `${f}\n${text(f)}`).join("\n")).digest("hex").slice(0, 16);
}
// And the papers: a corrected case needs a new answer.
export const papersFingerprint = (set: CaseSet): string => fingerprint(set.data).slice(0, 16);
