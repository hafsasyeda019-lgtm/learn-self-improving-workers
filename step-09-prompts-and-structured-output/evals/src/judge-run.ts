import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { compare, hash, JUDGE_MODEL, JUDGE_PRICE, judgeFile, keyOf, type Mark, type Message, messages, prompt, readBroken, readGrades, readMarks, readVerdict, rubric } from "./judge.ts";

// npm run judge -- --form   writes judge/grade.html with 20 messages, for my own grades
// npm run judge             lets the judge mark every message that has no mark yet
const SHOWN = 20;

// Messages of every kind of decision, spread evenly, most of them about problems: those have to be acted on.
export function pick(all: Message[]): Message[] {
  const some = (list: Message[], n: number) => list.filter((_, i) => Math.floor((i * n) / list.length) !== Math.floor(((i - 1) * n) / list.length)).slice(0, n);
  const good = all.filter((m) => m.decision === "match");
  const problems = all.filter((m) => m.decision !== "match");
  return [...some(problems, SHOWN - 6), ...some(good, 6)];
}

const Reply = z.object({ choices: z.array(z.object({ message: z.object({ content: z.string().nullish() }) })).min(1), usage: z.object({ prompt_tokens: z.number(), completion_tokens: z.number() }) });
async function mark(m: Message, rules: string, key: string): Promise<Mark> {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST", headers: { authorization: `Bearer ${key}`, "content-type": "application/json" }, signal: AbortSignal.timeout(60_000),
      body: JSON.stringify({ model: JUDGE_MODEL, temperature: 0, max_completion_tokens: 400, reasoning_effort: "none", response_format: { type: "json_object" }, messages: [{ role: "system", content: rules }, { role: "user", content: prompt(m) }] }),
    });
    const wait = Number(response.headers.get("retry-after") ?? 5);
    if ((response.status === 429 || response.status >= 500) && attempt < 3 && wait <= 90) {
      await new Promise((r) => setTimeout(r, wait * 1000));
      continue;
    }
    if (!response.ok) throw new Error(`Groq returned ${response.status}. The marks so far are saved.`);
    const { choices, usage } = Reply.parse(await response.json());
    return { key: keyOf(m), rubric: hash(rules), id: m.id, ...readVerdict(choices[0]!.message.content ?? ""), request_id: response.headers.get("x-request-id") ?? "", cost_usd: (usage.prompt_tokens * JUDGE_PRICE.input + usage.completion_tokens * JUDGE_PRICE.output) / 1e6 };
  }
}

async function main(): Promise<void> {
  const all = messages();
  if (all.length === 0) throw new Error('There are no messages yet. Run "npm run eval" first.');
  if (process.argv.includes("--form")) {
    const items = JSON.stringify(pick(all).map((m) => ({ ...m, key: keyOf(m) }))).replaceAll("<", "\\u003c");
    writeFileSync(judgeFile("grade.html"), readFileSync(judgeFile("form.html"), "utf8").replace("/*MESSAGES*/[]", () => items));
    return console.log(`Open ${judgeFile("grade.html")}`);
  }
  const key = /^GROQ_API_KEY=(.*)$/m.exec(readFileSync(join(import.meta.dirname, "../../host/.dev.vars"), "utf8"))?.[1]?.trim();
  if (!key) throw new Error("GROQ_API_KEY is missing in host/.dev.vars.");
  const rules = rubric();
  const marks = readMarks();
  // The judge's model also allows 10 requests a minute.
  // Also the messages I graded, when a later run has replaced them.
  for (const m of [...readGrades(), ...readBroken(), ...all]) {
    if (marks.some((x) => x.key === keyOf(m) && x.rubric === hash(rules))) continue;
    marks.push(await mark(m, rules, key));
    writeFileSync(judgeFile("marks.json"), `${JSON.stringify(marks, null, 2)}\n`);
  }
  const now = marks.filter((m) => m.rubric === hash(rules));
  const j = compare(readGrades(), now, all, readBroken());
  console.log(`${j.clear} of ${j.total} messages are clear. The judge agrees with ${j.agreed} of my ${j.graded} grades, and found ${j.caught} of ${j.broken} broken messages.`);
  for (const g of readGrades()) {
    const m = now.find((x) => x.key === g.key);
    if (m && m.verdict !== (g.clear ? "clear" : "not clear")) console.log(`- ${g.id}: I said ${g.clear ? "clear" : "not clear"}, the judge said ${m.verdict}. ${m.explanation}\n    ${g.message}`);
  }
}

if (import.meta.main) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
