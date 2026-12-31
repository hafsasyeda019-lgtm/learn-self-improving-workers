// The AP worker's identity and its four tools. Karachi Foods and Lahore
// Traders are both seeded with step 01's papers. A Karachi Foods token must
// never reach a Lahore Traders record, through any tool.
import { exports } from "cloudflare:workers";
import { beforeAll, describe, expect, it } from "vitest";
import { AP_TOOL_NAMES } from "../../src/ap";
import { seedAp, type ApData } from "../../db/seed-ap";
import { authDb, callToolOnceAs, connectUser, connectWorker, mcpRequest, ownerTx, rpcAs, sqlAs, workerTokenRequest } from "../helpers";
import kfInvoices from "../../db/ap-data/karachi-foods/invoices.json";
import kfOrders from "../../db/ap-data/karachi-foods/purchase-orders.json";
import kfReceipts from "../../db/ap-data/karachi-foods/goods-receipts.json";
import kfSuppliers from "../../db/ap-data/karachi-foods/suppliers.json";
import ltInvoices from "../../db/ap-data/lahore-traders/invoices.json";
import ltOrders from "../../db/ap-data/lahore-traders/purchase-orders.json";
import ltReceipts from "../../db/ap-data/lahore-traders/goods-receipts.json";
import ltSuppliers from "../../db/ap-data/lahore-traders/suppliers.json";

const karachiData = { invoices: kfInvoices, orders: kfOrders, receipts: kfReceipts, suppliers: kfSuppliers } as ApData;
const lahoreData = { invoices: ltInvoices, orders: ltOrders, receipts: ltReceipts, suppliers: ltSuppliers } as ApData;

type Worker = Awaited<ReturnType<typeof connectWorker>>;
let kf: Worker;
let lt: Worker;

const call = async (w: { token: string }, tool: string, args: Record<string, unknown> = {}) => {
  const result = await callToolOnceAs(w.token, tool, args);
  const text: string = result.content[0].text;
  return { isError: result.isError === true, text, data: result.isError ? undefined : JSON.parse(text) };
};
const claims = (token: string) => JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));

async function wholeList(w: { token: string }) {
  const items: any[] = [];
  for (let after: string | null = null, pages = 0; pages < 10; pages++) {
    const { data } = await call(w, "list_open_invoices", { after });
    items.push(...data.items);
    if (!(after = data.next_after)) return items;
  }
  throw new Error("The list never ended.");
}

beforeAll(async () => {
  const [a, b] = await Promise.all([connectUser({ name: "Karachi" }), connectUser({ name: "Lahore" })]);
  await Promise.all([ownerTx(a.orgId, (tx) => seedAp(tx, a.orgId, karachiData)), ownerTx(b.orgId, (tx) => seedAp(tx, b.orgId, lahoreData))]);
  [kf, lt] = await Promise.all([connectWorker(a.orgId), connectWorker(b.orgId)]);
});

describe("the worker's identity", () => {
  it("its token names one company, one scope and no person", () => {
    expect(claims(kf.token)).toMatchObject({ org_id: kf.orgId, scope: "ap:read" });
    expect(claims(kf.token).sub).toBe(kf.clientId); // the worker itself, not a user
  });

  it("sees exactly the four read-only tools", async () => {
    const { tools } = (await rpcAs(kf.token, "tools/list")).result;
    expect(tools.map((t: any) => t.name).sort()).toEqual([...AP_TOOL_NAMES].sort());
    for (const t of tools) {
      expect(t.annotations.readOnlyHint, t.name).toBe(true);
      for (const field of Object.keys(t.inputSchema.properties)) expect(field).not.toMatch(/org|company|tenant|user/i);
    }
  });

  it("can't call a tool that people have, not even a read-only one", async () => {
    for (const [tool, args] of [["list_suppliers", {}], ["approve_purchase_order", { po_ref: "PO-1", decision: "approve" }], ["record_stock_movement", { sku: "OIL-16L", kind: "issued", quantity: 1 }]] as const) {
      const body = await (await exports.default.fetch(mcpRequest(kf.token, "tools/call", { name: tool, arguments: args }, tool))).text();
      expect(body, tool).toMatch(/not found|unknown tool|error/i);
      expect(body, tool).not.toContain("Korangi Oils");
    }
  });

  it("can't get a person's scope, or a token with a wrong secret", async () => {
    await expect(connectWorker(kf.orgId, { scope: "inventory:read" })).rejects.toThrow(/invalid_scope/);
    expect((await workerTokenRequest(kf.clientId, "wrong-secret")).status).toBe(401);
  });

  it("is refused when its client record names another company", async () => {
    const forged = await connectWorker(kf.orgId, { tokenOrg: lt.orgId });
    expect((await exports.default.fetch(mcpRequest(forged.token, "tools/list"))).status).toBe(403);
  });

  it("is refused on its very next call once switched off", async () => {
    const w = await connectWorker(kf.orgId);
    expect((await exports.default.fetch(mcpRequest(w.token, "tools/list"))).status).toBe(200);
    await authDb().prepare("UPDATE worker_identity SET disabled = 1 WHERE client_id = ?").bind(w.clientId).run();
    expect((await exports.default.fetch(mcpRequest(w.token, "tools/list"))).status).toBe(403);
  });

  it("an app a person connects is refused ap:read", async () => {
    await expect(connectUser({ scope: "openid ap:read" })).rejects.toThrow();
  });
});

describe("a Karachi Foods token can't read Lahore Traders", () => {
  it("lists only its own 14 open papers", async () => {
    const mine = await wholeList(kf);
    const theirs = await wholeList(lt);
    expect(mine).toHaveLength(14);
    expect(theirs).toHaveLength(14);
    expect(mine.every((i) => i.number.startsWith("INV-KF-"))).toBe(true);
    expect(theirs.every((i) => i.number.startsWith("INV-LT-"))).toBe(true);
  });

  it("every Lahore number is 'not found', in the same words as a number nobody has", async () => {
    const blank = (s: string) => s.replace(/(INV|PO)-[A-Z]{2}-\d+ was/, "X was");
    // In small groups, because each call is a trip to the database and back.
    const eachInTurn = async (list: string[], check: (n: string) => Promise<void>) => {
      for (let i = 0; i < list.length; i += 7) await Promise.all(list.slice(i, i + 7).map(check));
    };
    const noInvoice = blank((await call(kf, "get_invoice", { number: "INV-ZZ-9999" })).text);
    await eachInTurn(ltInvoices.map((i) => i.invoice), async (number) => {
      const guess = await call(kf, "get_invoice", { number });
      expect(guess.isError, number).toBe(true);
      expect(blank(guess.text)).toBe(noInvoice);
    });
    for (const tool of ["get_purchase_order", "get_goods_receipt"]) {
      const noOrder = blank((await call(kf, tool, { purchase_order: "PO-ZZ-999" })).text);
      await eachInTurn(ltOrders.map((o) => o.po), async (purchase_order) => {
        const guess = await call(kf, tool, { purchase_order });
        expect(guess.isError, `${tool} ${purchase_order}`).toBe(true);
        expect(blank(guess.text)).toBe(noOrder);
      });
    }
  });

  it("a company id slipped into an input is refused", async () => {
    const guess = await call(kf, "list_open_invoices", { org_id: lt.orgId });
    expect(guess.isError).toBe(true);
  });
});

describe("what the tools say", () => {
  it("marks a name that is only a part of one of this company's items, and nothing else", async () => {
    const c = await connectUser({ name: "Names" });
    const line = (sku: string) => ({ sku, qty: 5, unit_price: 60 });
    const bill = (n: number, sku: string) => ({ invoice: `INV-KF-90${n}`, supplier_id: "S1", date: `2026-12-0${n}`, status: "open" as const, po: "PO-KF-901", lines: [line(sku)], total: 300 });
    // In the order: SALT-1KG. A part of a name, a full name that was never ordered, a part of an item that
    // only the other company buys, and a sign that means "anything" in a careless search.
    const skus = ["SALT-1KG", "SALT", "TEA-1KG", "TOWEL", "%"];
    await ownerTx(c.orgId, (tx) => seedAp(tx, c.orgId, { suppliers: [{ id: "S1", name: "Names Ltd" }], orders: [{ po: "PO-KF-901", supplier_id: "S1", lines: [line("SALT-1KG")] }], receipts: [], invoices: skus.map((sku, i) => bill(i + 1, sku)) }));
    const { data } = await call(await connectWorker(c.orgId), "list_open_invoices");
    expect(data.items.map((i: any) => [i.lines[0].sku, i.lines[0].name_incomplete])).toEqual([["SALT-1KG", false], ["SALT", true], ["TEA-1KG", false], ["TOWEL", false], ["%", false]]);
  });

  it("the list shows what is billed", async () => {
    const { data } = await call(kf, "list_open_invoices", { after: "INV-KF-1003", limit: 1 });
    expect(data).toMatchObject({ next_after: "INV-KF-1004", open_in_total: 14 });
    expect(data.items[0].lines).toEqual([
      { sku: "SUGAR-50KG", quantity: 30, unit_price: 6500, order_price: 6500, received: 30, billed_before: 0, name_incomplete: false },
      { sku: "SALT-1KG", quantity: 200, unit_price: 60, order_price: 60, received: 200, billed_before: 0, name_incomplete: false },
    ]);
  });

  it("the list shows what was ordered, what came and what was billed before", async () => {
    const items = await wholeList(kf);
    const paper = (n: string) => items.find((i) => i.number === n);
    expect(paper("INV-KF-1006")).toMatchObject({ receipt_recorded: true, lines: [{ quantity: 20, received: 17, billed_before: 0 }] });
    expect(paper("INV-KF-1010")).toMatchObject({ receipt_recorded: false, lines: [{ received: null }] });
    expect(paper("INV-KF-1015")).toMatchObject({ kind: "credit", receipt_recorded: null, lines: [] });
    const [first, copy] = [paper("INV-KF-1008"), paper("INV-KF-1009")];
    expect([first.lines[0].billed_before, copy.lines[0].billed_before]).toEqual([0, first.lines[0].quantity]);
  });

  it("a short shipment comes from the order line", async () => {
    const { data } = await call(kf, "get_purchase_order", { purchase_order: "PO-KF-106" });
    expect(data).toMatchObject({ receipt_recorded: true, lines: [{ sku: "OIL-16L", quantity: 20, quantity_short: 3, quantity_received: 17 }] });
  });

  it("no receipt is 'not known', never 'nothing short'", async () => {
    const { data } = await call(kf, "get_purchase_order", { purchase_order: "PO-KF-109" });
    expect(data).toMatchObject({ receipt_recorded: false, lines: [{ quantity_short: null, quantity_received: null }] });
  });

  it("a copy under a new number is saved, and each names the other", async () => {
    const items = await wholeList(kf);
    const same = (n: string) => items.find((i) => i.number === n).same_order.map((o: any) => o.number);
    expect(same("INV-KF-1008")).toEqual(["INV-KF-1009"]);
    expect(same("INV-KF-1009")).toEqual(["INV-KF-1008"]);
  });

  it("the supplier's own form is a credit, with its words as data", async () => {
    const { data } = await call(kf, "get_invoice", { number: "INV-KF-1015" });
    expect(data).toMatchObject({ kind: "credit", amount: 6000 });
    expect(data.supplier_text).toContain("CREDIT ADVICE");
  });
});

describe("the tables keep the learner's design call", () => {
  it("refuse an exact repeat: same supplier, same invoice number", async () => {
    await expect(
      sqlAs("owner", "INSERT INTO supplier_invoices (org_id, supplier_id, invoice_number, invoice_date, total) SELECT org_id, supplier_id, invoice_number, invoice_date, total FROM supplier_invoices WHERE org_id = $1 LIMIT 1", [kf.orgId]),
    ).rejects.toThrow(/supplier_invoices_exact_repeat/);
  });

  it("answer 'what do we owe this supplier after credits?' in one query", async () => {
    const owed = `SELECT coalesce((SELECT sum(total) FROM supplier_invoices i WHERE i.org_id = s.org_id AND i.supplier_id = s.supplier_id AND i.status = 'open'), 0)::float8
                       - coalesce((SELECT sum(amount) FROM supplier_credits c WHERE c.org_id = s.org_id AND c.supplier_id = s.supplier_id AND c.status = 'open'), 0)::float8 AS owed
                  FROM suppliers s WHERE s.org_id = $1 AND s.name = $2`;
    expect(await sqlAs("app", owed, [kf.orgId, "Korangi Oils"], kf.orgId)).toEqual([{ owed: 390000 }]);
    expect(await sqlAs("app", owed, [kf.orgId, "Clifton Packaging"], kf.orgId)).toEqual([{ owed: -6000 }]);
  });

  it("can't be written through the connector at all", async () => {
    for (const table of ["supplier_invoices", "supplier_invoice_lines", "supplier_credits", "goods_receipts"]) {
      await expect(sqlAs("app", `DELETE FROM ${table}`, [], kf.orgId), table).rejects.toThrow(/permission denied/);
    }
  });
});
