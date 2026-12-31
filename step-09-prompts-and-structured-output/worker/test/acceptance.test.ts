import { readFile } from "node:fs/promises";
import { expect, test } from "vitest";
import { acceptanceFailures, saveRecord } from "../src/acceptance.ts";
import { checkMatch } from "../src/check-match.ts";
import type { Seen } from "../src/facts.ts";
import type { Row } from "../src/results.ts";
import { recordOf, triage } from "../src/triage.ts";
import { fakeConnector, memoryStore, type Model, pagesOf } from "./fake.ts";
import { setup, tempFolder } from "./setup.ts";

const facts = fakeConnector("karachi-foods").facts();
// What a careful worker hands in: every label right, every reason with its numbers.
const good = (): Row[] => [...facts].map(([invoice, { paper, order }]) => checkMatch({ invoice, verdict: "match", reason: "all agrees" }, paper, order));
const change = (invoice: string, more: Partial<Row>) => good().map((row) => (row.invoice === invoice ? { ...row, ...more } : row));
const problems = (rows: Row[], open: ReadonlyMap<string, Seen> = facts) => acceptanceFailures(open, rows).map((f) => `${f.invoice}: ${f.problem}`);

test("a right triage passes, for both companies", () => {
  expect(problems(good())).toEqual([]);
  const lahore = fakeConnector("lahore-traders").facts();
  expect(problems([...lahore].map(([invoice, { paper, order }]) => checkMatch({ invoice, verdict: "match", reason: "ok" }, paper, order)), lahore)).toEqual([]);
});

test("a skipped open invoice is refused, and it is pending", () => {
  expect(acceptanceFailures(facts, good().filter((r) => r.invoice !== "INV-KF-1007"))).toEqual([
    { invoice: "INV-KF-1007", problem: "it is open, but it has no decision", status: "pending" },
  ]);
});

test("an invoice listed twice is refused, even when both lines say the same", () => {
  expect(problems([...good(), good()[0]!])).toEqual(["INV-KF-1001: it is listed 2 times"]);
});

test.each<[string, string, Partial<Row>, string | undefined]>([
  ["a match that the numbers don't support", "INV-KF-1003", { verdict: "match" }, "it is called a match, but"],
  ["a mismatch that the numbers don't show", "INV-KF-1001", { verdict: "mismatch", reason: "price 5200 against 5200" }, "the numbers show none"],
  ["a mismatch that should go to a person", "INV-KF-1010", { verdict: "mismatch", reason: "no receipt" }, "should go to a person: no goods receipt"],
  ["an empty phrase as a reason", "INV-KF-1003", { reason: "price issue" }, "must give the billed price"],
  ["a reason with wrong numbers", "INV-KF-1003", { reason: "price 972 against 950" }, "must give the billed price"],
  ["a blank reason", "INV-KF-1001", { reason: "  " }, "it has no reason"],
  ["a short delivery told as a price", "INV-KF-1006", { reason: "price 7500 is too high" }, 'must start with "missing carton"'],
  ["the model's own true words about a price", "INV-KF-1003", { reason: "Price 972 vs PO 900 is 8% above" }, undefined],
  ["a true total extra, with a comma in it", "INV-KF-1013", { reason: "25 x 800 = Rs 20,000 extra" }, undefined],
  ["a doubt, which is always allowed", "INV-KF-1001", { verdict: "needs a person", reason: "not sure" }, undefined],
])("%s", (_what, invoice, more, expected) => {
  const found = problems(change(invoice, more));
  if (!expected) return expect(found).toEqual([]);
  expect(found).toHaveLength(1);
  expect(found[0]).toContain(expected);
});

test("a supplier's wrong total is accepted when the triage records the difference", () => {
  // The learner's own example: lines worth Rs 90,000 under a total of Rs 100,000.
  const { paper, order } = facts.get("INV-KF-1011")!;
  const wrong = { paper: { ...paper, total: 100_000 }, order };
  const open = new Map([[paper.number, wrong]]);
  const row = checkMatch({ invoice: paper.number, verdict: "match", reason: "ok" }, wrong.paper, order);
  expect(row).toMatchObject({ verdict: "needs a person", reason: expect.stringContaining("the lines add up to Rs 90000, the supplier wrote Rs 100000, a difference of Rs 10000") });
  expect(problems([row], open)).toEqual([]);
  expect(problems([{ ...row, reason: "the total looks wrong" }], open)[0]).toContain("must record");
});

// A model that calls INV-KF-1001 a mismatch until it has been corrected `times` times.
function wrongUntil(times: number): Model {
  const ok = pagesOf("karachi-foods", () => ({ verdict: "match", reason: "all agrees" }));
  const bad = pagesOf("karachi-foods", (n) => (n === "INV-KF-1001" ? { verdict: "mismatch", reason: "price issue" } : { verdict: "match", reason: "all agrees" }));
  let sentBack = 0;
  return (task, options, n) => {
    if (task.startsWith("Your triage")) sentBack++;
    return (sentBack >= times && sentBack > 0 ? ok : bad)(task, options, n);
  };
}

test("a triage that fails is sent back with the reason, and accepted once it is right", async () => {
  const run = setup(wrongUntil(1), { answer: () => "approve" });
  const { handBack } = await triage(run.options);
  expect(handBack).toMatchObject({ status: "accepted", corrections: 1, failures: [] });
  const task = run.asks.find((a) => a.task?.startsWith("Your triage"))!.task!;
  expect(task).toContain("- INV-KF-1001: it is called a mismatch");
  expect(task).not.toContain("INV-KF-1002");
  expect(run.store.rows).toHaveLength(14);
  expect(run.shown).toContain("INV-KF-1001");
});

test("2 a.m.: after 2 corrections it is saved as needs_review, and nothing is proposed", async () => {
  const run = setup(wrongUntil(99), { answer: () => "approve" });
  const { handBack } = await triage(run.options);
  expect(handBack).toMatchObject({ stop: "finished", status: "needs_review", corrections: 2, pending: 0, proposals: undefined });
  expect(run.asks.filter((a) => a.task?.startsWith("Your triage"))).toHaveLength(2);
  expect(run.shown).toEqual([]);

  const saved = JSON.parse(await readFile(await saveRecord(recordOf(handBack), tempFolder()), "utf8"));
  expect(saved).toMatchObject({
    company: "karachi-foods", status: "needs_review", corrections_tried: 2, completed: 14, pending: 0,
    failed_invoices: [{ invoice: "INV-KF-1001", status: "completed", problem: expect.stringContaining("mismatch") }],
    labels: { match: 7, mismatch: 4, "needs a person": 3 },
  });
});

test("an invoice that was listed twice in the file is corrected to one", async () => {
  const run = setup(pagesOf("karachi-foods", () => ({ verdict: "match", reason: "all agrees" })), { store: memoryStore([...good(), good()[0]!]) });
  expect((await triage(run.options)).handBack).toMatchObject({ status: "accepted", corrections: 1 });
  expect(run.store.rows).toHaveLength(14);
});

test("an invoice that arrives during the run is noticed, although the model never saw it", async () => {
  const run = setup(pagesOf("karachi-foods", () => ({ verdict: "match", reason: "all agrees" })));
  const late = { ...facts.get("INV-KF-1001")! };
  late.paper = { ...late.paper, number: "INV-KF-1099" };
  const { handBack } = await triage({ ...run.options, facts: async () => new Map([...facts, ["INV-KF-1099", late]]) });
  expect(handBack).toMatchObject({ status: "accepted", corrections: 1 });
  expect(handBack.completed.map((r) => r.invoice)).toContain("INV-KF-1099");
});

test("an invoice that is no longer open is not proposed", async () => {
  const run = setup(pagesOf("karachi-foods", () => ({ verdict: "match", reason: "all agrees" })), { answer: () => "approve" });
  await triage({ ...run.options, facts: async () => new Map([...facts].filter(([n]) => n !== "INV-KF-1001")) });
  expect(run.shown).not.toContain("INV-KF-1001");
  expect(run.shown).toHaveLength(7);
});

test("when the check itself can't be made, the triage is not handed over", async () => {
  const run = setup(pagesOf("karachi-foods", () => ({ verdict: "match", reason: "all agrees" })), { answer: () => "approve" });
  const { handBack } = await triage({ ...run.options, facts: async () => { throw new Error("connector is down"); } });
  expect(handBack).toMatchObject({ status: "needs_review", failures: [{ invoice: null, problem: expect.stringContaining("connector is down") }], proposals: undefined });
  expect(run.shown).toEqual([]);
});
