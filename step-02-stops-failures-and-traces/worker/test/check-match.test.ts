import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test } from "vitest";
import { checkMatch } from "../src/check-match.ts";
import { loadCompany } from "../src/data.ts";
import { openDesk } from "../src/tools.ts";
import { memoryStore } from "./fake.ts";

test("the real answer from run 1 is replayed, and only its wrong match is turned down", async () => {
  const recorded = await readFile(join(import.meta.dirname, "fixtures", "karachi-run-1.txt"), "utf8");
  expect(recorded).toContain("INV-KF-1013 | match");
  const desk = await openDesk(await loadCompany("karachi-foods"), memoryStore());
  for (const line of recorded.trim().split("\n")) {
    const [invoice, verdict, reason] = line.split("|").map((part) => part.trim());
    await desk.runTool("record_decision", { invoice, verdict, reason });
  }
  const rows = desk.completed();
  expect(Object.fromEntries(rows.map((r) => [r.invoice.slice(-4), r.verdict]))).toEqual({
    "1001": "match", "1002": "match", "1003": "mismatch", "1004": "match", "1005": "match",
    "1006": "mismatch", "1007": "match", "1008": "match", "1009": "needs a person", "1010": "needs a person",
    "1011": "match", "1013": "mismatch", "1014": "match", "1015": "needs a person",
  });
  expect(rows.find((r) => r.invoice === "INV-KF-1013")!.reason).toContain("Rs 20000");
  expect(rows.find((r) => r.invoice === "INV-KF-1006")!.reason).toMatch(/^missing carton/);
});

test.each([
  ["INV-LT-1002", "mismatch"],
  ["INV-LT-1004", "mismatch"],
  ["INV-LT-1007", "match"],
  ["INV-LT-1011", "needs a person"],
  ["INV-LT-1012", "mismatch"],
  ["INV-LT-1015", "needs a person"],
])("if the model called everything a match, %s would become %s", async (invoice, verdict) => {
  const data = await loadCompany("lahore-traders");
  expect(checkMatch({ invoice, verdict: "match", reason: "ok" }, data).verdict).toBe(verdict);
});

test("the code check never turns a doubt into a match", async () => {
  const row = { invoice: "INV-KF-1001", verdict: "needs a person" as const, reason: "unsure" };
  expect(checkMatch(row, await loadCompany("karachi-foods"))).toEqual(row);
});
