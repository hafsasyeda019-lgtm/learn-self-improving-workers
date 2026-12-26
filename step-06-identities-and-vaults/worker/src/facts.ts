import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { REQUEST_DEADLINE_SECONDS } from "./config.ts";
import { type Order, type Paper, readEvidence } from "./evidence.ts";

// What the connector really says about one paper.
export interface Seen {
  paper: Paper;
  order: Order | undefined;
}

const PAGE = 20;

// Every open paper and its order, read by our own code with the same token and the same read-only
// tools. No model is involved, so this costs no tokens and is what the triage is checked against.
export async function readFacts(connector: { url: string; token: string }): Promise<Map<string, Seen>> {
  const client = new Client({ name: "lsiw-step-06-check", version: "0.1.0" });
  const headers = { Authorization: `Bearer ${connector.token}` };
  await client.connect(new StreamableHTTPClientTransport(new URL(connector.url), { requestInit: { headers } }));
  try {
    const call = async (name: string, input: Record<string, unknown>) => {
      const result = await client.callTool({ name, arguments: input }, { timeout: REQUEST_DEADLINE_SECONDS * 1000 });
      const output = (result.content as { type: string; text?: string }[]).map((part) => part.text ?? "").join("");
      if (result.isError) throw new Error(`${name} failed: ${output.slice(0, 200)}`);
      return readEvidence([{ id: "", name, input, output, failed: false }], (input.after as string | null | undefined) ?? null);
    };

    const papers: Paper[] = [];
    for (let after: string | null = null; ; ) {
      const { page } = await call("list_open_invoices", { after, limit: PAGE });
      if (!page) throw new Error("The connector's list of open invoices could not be read.");
      papers.push(...page.items);
      if (page.next_after === null) break;
      after = page.next_after;
    }
    const orders = new Map<string, Order>();
    const numbers = [...new Set(papers.flatMap((p) => p.purchase_order ?? []))];
    // Side by side, because one after the other took 40 seconds for 14 papers. The model asks this way too.
    for (const found of await Promise.all(numbers.map((purchase_order) => call("get_purchase_order", { purchase_order })))) {
      for (const [number, order] of found.orders) orders.set(number, order);
    }
    return new Map(papers.map((paper) => [paper.number, { paper, order: paper.purchase_order ? orders.get(paper.purchase_order) : undefined }]));
  } finally {
    await client.close();
  }
}
