import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { approvalList, Input, PROPOSE } from "./approvals.ts";
import { COMPANIES } from "./config.ts";

// The local tool, as a small program of its own that the SDK starts. A tool inside our own
// program would be simpler, but the SDK can't find one again when it resumes a call that waited
// for a person (tried on 24 December 2026 with version 0.3.358).
//
// The company, the run and the file come from the program that starts it, never from the model.
const [companyName, runId, file] = process.argv.slice(2);
const company = COMPANIES.find((c) => c === companyName);
if (!company || !runId || !file) throw new Error("This program is started by the worker, with a company, a run id and a file.");
const list = approvalList(company, file);

const server = new McpServer({ name: "lsiw-step-04-approvals", version: "0.1.0" });
server.registerTool(
  PROPOSE,
  {
    description:
      "Proposes that one invoice is ready to pay. It pays nothing: a person reads each proposal and says yes or no. " +
      "Only for an invoice whose saved verdict is match. Call it for one invoice at a time.",
    inputSchema: Input,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  async (proposal) => {
    const added = await list.add(proposal, runId);
    const text = added ? `${proposal.invoice} was approved by a person and is on the list. Nothing was paid.` : `${proposal.invoice} was already on the list. Nothing was added.`;
    return { content: [{ type: "text", text }] };
  },
);
await server.connect(new StdioServerTransport());
