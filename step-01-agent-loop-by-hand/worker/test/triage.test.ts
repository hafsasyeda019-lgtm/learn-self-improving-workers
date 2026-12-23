import { readFile } from "node:fs/promises";
import { basename, dirname } from "node:path";
import { expect, test } from "vitest";
import { COMPANIES } from "../src/config.ts";
import { loadCompany } from "../src/data.ts";
import { makeRunTool, tools } from "../src/tools.ts";
import { triage } from "../src/triage.ts";
import { call, fakeModel, text } from "./fake.ts";

test.each(COMPANIES)("the triage for %s never reads the other company's files", async (company) => {
  const folders = new Set<string>();
  const model = fakeModel([["tool_use", [call("a", "list_open_invoices")]], ["end_turn", [text("done")]]]);
  await triage({
    company,
    callModel: model.callModel,
    rule: "test rule",
    readText: (path) => {
      folders.add(basename(dirname(path)));
      return readFile(path, "utf8");
    },
  });
  expect([...folders]).toEqual([company]);
  const other = company === "karachi-foods" ? "-LT-" : "-KF-";
  expect(JSON.stringify(model.requests)).not.toContain(other);
});

test("a tool can't reach the other company's order, and refuses extra or badly formed input", async () => {
  const runTool = makeRunTool(await loadCompany("karachi-foods"));
  await expect(runTool("get_purchase_order", { po_number: "PO-LT-101" })).rejects.toThrow("No purchase order");
  await expect(runTool("get_purchase_order", { po_number: "PO-KF-101", company: "lahore-traders" })).rejects.toThrow();
  await expect(runTool("get_goods_receipt", { po_number: "../lahore-traders" })).rejects.toThrow();
  await expect(runTool("delete_everything", {})).rejects.toThrow("no tool called");
});

test("every tool schema is strict and closed", () => {
  for (const tool of tools) {
    expect(tool.strict).toBe(true);
    expect(tool.input_schema).toMatchObject({ type: "object", additionalProperties: false });
  }
});

test("paid invoices are not listed", async () => {
  const listed = await makeRunTool(await loadCompany("karachi-foods"))("list_open_invoices", {});
  expect(JSON.parse(listed)).toHaveLength(14);
  expect(listed).not.toContain("INV-KF-1012");
});

test("an invoice with no answer, or two different answers, goes to a person", async () => {
  const report = "INV-KF-1001 | match | all agree\nINV-KF-1002 | match | ok\nINV-KF-1002 | mismatch | price";
  const model = fakeModel([["end_turn", [text(report)]]]);
  const { rows } = await triage({ company: "karachi-foods", callModel: model.callModel, rule: "test rule" });
  expect(rows).toHaveLength(14);
  expect(rows[0]).toEqual({ invoice: "INV-KF-1001", verdict: "match", reason: "all agree" });
  expect(rows[1]!.verdict).toBe("needs a person");
  expect(rows[2]!.verdict).toBe("needs a person");
});

test("a cut-off run never reports a match", async () => {
  const model = fakeModel([["max_tokens", [text("INV-KF-1001 | match | all agree")]]]);
  const { rows } = await triage({ company: "karachi-foods", callModel: model.callModel, rule: "test rule" });
  expect(rows.every((row) => row.verdict === "needs a person")).toBe(true);
});
