import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { toMarkdown, toTrace } from "../../agent/src/report.ts";
import { startRecorder } from "../../agent/src/trace.ts";
import type { HostEvent } from "../../agent/src/triage/events.ts";
import { toHtml } from "../../agent/src/view-trace.ts";
import { readAnswer } from "./answers.ts";
import { COMPANIES, evalsFolder, goldenSet, pagesOf } from "./cases.ts";
import { hash, keyOf, messages, readMarks, rubric } from "./judge.ts";
import { scorePage } from "./score.ts";

// node src/evidence.ts --paper INV-KF-1019 --run 3: writes ../run.md and a page with the trace, for one
// golden case. It reads the saved diary and answer, and asks no model.
const { values } = parseArgs({ options: { paper: { type: "string" }, run: { type: "string", default: "1" } } });
const run = Number(values.run);
const company = COMPANIES.find((c) => goldenSet(c).cases.some((x) => x.paper === values.paper));
if (!company) throw new Error("Use --paper with the number of a golden paper.");
const pages = pagesOf(goldenSet(company));
const page = pages.findIndex((p) => p.some((c) => c.paper === values.paper)) + 1;
const cases = pages[page - 1]!;
const answer = readAnswer(company, page, run);
if (!answer) throw new Error("That run is not saved yet.");
const events: HostEvent[] = JSON.parse(readFileSync(join(evalsFolder, "diaries", `run-${run}-${company}-${page}.json`), "utf8"));

const recorder = startRecorder();
const traceId = toTrace(events, recorder.tracer);
const folder = mkdtempSync(join(tmpdir(), "lsiw-trace-"));
const html = join(folder, "trace.html");
writeFileSync(html, toHtml(JSON.parse(readFileSync(await recorder.save(folder), "utf8"))));

const one = scorePage(cases, answer).find((s) => s.case.paper === values.paper)!;
const golden = one.case.expected;
const got = answer.final.find((r) => r.invoice === values.paper)!;
const message = messages().find((m) => m.id.includes(one.case.id) && m.message === got.reason);
const mark = message && readMarks().find((m) => m.key === keyOf(message) && m.rubric === hash(rubric()));
const amount = (n: number | null) => (n === null ? "no amount" : `Rs ${n}`);
const body = toMarkdown(`run-${run}-${company}-${page} (the eval stops its host after every part)`, events, { traceId, model: answer.model, rows: answer.final, trigger: "the eval, as" });
writeFileSync(join(evalsFolder, "..", "run.md"), [
  `# One eval case, end to end: ${one.case.id}`, "",
  `The eval sent this case to the real worker with two other papers of ${company}, because a page of 3 papers is one task. This is run ${run} of 5. The papers are made up. Nobody answers the proposals in an eval, and nothing is paid.`, "",
  `1. **The case.** \`${one.case.paper}\`. ${one.case.note}`,
  `2. **The answer I confirmed.** ${golden.decision}, \`${golden.reason_code}\`, ${amount(golden.amount)}.`,
  `3. **The worker's answer.** ${got.verdict}, \`${got.reason_code}\`, ${amount(got.amount)}: "${got.reason}"`,
  `4. **The code check.** ${answer.corrections} corrections were asked for.`,
  `5. **The score.** ${one.final ?? "right"}. The first answer: ${one.first ?? "right"}.`,
  ...(mark ? [`6. **The judge, on the message.** ${mark.verdict}: ${mark.explanation}`] : []),
  "", "The trace is in `trace.png`.", "", "## The run", "", body,
].join("\n"));
console.log(html);
