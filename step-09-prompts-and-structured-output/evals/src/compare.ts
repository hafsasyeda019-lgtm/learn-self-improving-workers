import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import { z } from "zod";
import { Answer } from "./answers.ts";
import { COMPANIES, evalsFolder, goldenSet, pagesOf } from "./cases.ts";
import { type Change, compareRuns, toCompareReport } from "./compare-score.ts";
import { papersFingerprint, workerFingerprint } from "./fingerprint.ts";
import { type CaseRun, scorePage } from "./score.ts";

// npm run eval:compare -- --before ../agent/prompts/versions/01.md --after ../agent/prompts/instructions.md
//   runs the golden set on both prompt versions and writes compare-report.md, case by case.
//   --runs 1        how often each case runs with each version
//   --requests 45   stops before it has used more model requests than this. Run it again to go on
//   --score         only compares the saved answers and asks nobody
// The sealed cases are never used here: a prompt that is changed until they pass proves nothing.
interface Version {
  name: string;
  file: string;
  worker: string;
  // Each version keeps its own answers, by what the worker was when it gave them.
  folder: string;
}
async function versionOf(path: string): Promise<Version> {
  const file = resolve(path);
  if (!existsSync(file)) throw new Error(`There is no prompt file ${path}.`);
  const worker = await workerFingerprint(file);
  return { name: relative(join(evalsFolder, ".."), file).replaceAll("\\", "/"), file, worker, folder: join(evalsFolder, "answers", "compare", worker) };
}

function savedRuns({ worker, folder }: Version, runs: number): { scored: CaseRun[]; requests: number } {
  const scored: CaseRun[] = [];
  let requests = 0;
  for (const set of COMPANIES.map(goldenSet)) {
    for (const [i, cases] of pagesOf(set).entries()) {
      for (let run = 1; run <= runs; run++) {
        const file = join(folder, `run-${run}`, `${set.company}-${i + 1}.json`);
        if (!existsSync(file)) continue;
        const answer = Answer.parse(JSON.parse(readFileSync(file, "utf8")));
        if (answer.worker !== worker || answer.papers !== papersFingerprint(set)) continue;
        scored.push(...scorePage(cases, answer));
        requests += answer.requests;
      }
    }
  }
  return { scored, requests };
}

async function main(): Promise<void> {
  const { values } = parseArgs({ options: { before: { type: "string" }, after: { type: "string" }, runs: { type: "string", default: "1" }, requests: { type: "string", default: "1000" }, score: { type: "boolean" }, pretend: { type: "string" } } });
  if (!values.before || !values.after) throw new Error("Use --before and --after, each with a prompt file.");
  const runs = z.coerce.number().int().min(1).max(5).parse(values.runs);
  let left = z.coerce.number().int().min(1).parse(values.requests);
  const [before, after] = [await versionOf(values.before), await versionOf(values.after)];
  if (before.worker === after.worker) throw new Error("The two prompt files say the same.");
  const cases = COMPANIES.flatMap((c) => goldenSet(c).cases);

  if (!values.score) {
    for (const version of [before, after]) {
      const had = savedRuns(version, runs);
      if (had.scored.length === cases.length * runs) continue;
      console.log(`\n== ${version.name}`);
      // The same program as npm run eval, with another prompt and a folder of its own.
      spawnSync(process.execPath, ["src/run.ts", "--runs", String(runs), "--requests", String(left), "--no-sealed", ...(values.pretend ? ["--pretend", values.pretend] : [])], {
        cwd: evalsFolder, stdio: "inherit", env: { ...process.env, LSIW_PROMPT: version.file, LSIW_ANSWERS: version.folder },
      });
      const has = savedRuns(version, runs);
      left -= has.requests - had.requests;
      if (has.scored.length < cases.length * runs || left < 1) break;
    }
  }
  const [a, b] = [savedRuns(before, runs).scored, savedRuns(after, runs).scored];
  const change: Change = compareRuns(cases, a, b, runs);
  const report = toCompareReport({ before, after, runs, cases, a, b, change });
  // A trial with a pretend model must never look like a real comparison.
  if (values.pretend) return console.log(report);
  writeFileSync(join(evalsFolder, "..", "compare-report.md"), report);
  console.log(`\n${report.split("\n").slice(2, 3).join("")}\nWritten: compare-report.md`);
}

if (import.meta.main) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
