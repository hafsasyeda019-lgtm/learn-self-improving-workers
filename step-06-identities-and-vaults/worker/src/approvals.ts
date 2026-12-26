import { appendFile, mkdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { CanUseTool, HookCallback, Options } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";
import { denyTheRest } from "./agent.ts";
import type { Company } from "./config.ts";
import type { Row } from "./results.ts";

const SERVER = "approvals";
export const PROPOSE = "propose_ready_to_pay";
const FULL_NAME = `mcp__${SERVER}__${PROPOSE}`;

const inputShape = {
  invoice: z.string().max(40).describe("The invoice number, exactly as the list shows it."),
  reason: z.string().min(1).max(300).describe("Why it is ready to pay: the numbers that agree."),
};
export const Input = z.strictObject(inputShape);
export type Proposal = z.infer<typeof Input>;
export type PersonsAnswer = "approve" | "reject";

export const approvalsFile = join(import.meta.dirname, "..", "approvals.csv");
const COLUMNS = "invoice,company,reason,run_id,time";

// The reason is the model's text and may quote a supplier. In quotes it can't add a row, and with
// a ' in front a spreadsheet won't run it as a formula.
const cell = (text: string) => `"${text.replace(/^[=+\-@\t]/, "'$&").replace(/[\r\n]+/g, " ").replaceAll('"', '""')}"`;

// The local list of proposals that a person approved. Nothing here can pay.
export function approvalList(company: Company, file = approvalsFile) {
  const read = async () => {
    try {
      return await readFile(file, "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return "";
      throw error;
    }
  };
  return {
    file,
    async has(invoice: string): Promise<boolean> {
      return (await read()).split("\n").some((line) => line.startsWith(`${cell(invoice)},${cell(company)},`));
    },
    // False when the invoice is already there: one invoice, one row.
    async add(proposal: Proposal, runId: string): Promise<boolean> {
      if (await this.has(proposal.invoice)) return false;
      await mkdir(dirname(file), { recursive: true });
      const row = [proposal.invoice, company, proposal.reason, runId, new Date().toISOString()].map(cell).join(",");
      await appendFile(file, `${(await read()) ? "" : `${COLUMNS}\n`}${row}\n`);
      return true;
    },
  };
}
export type ApprovalList = ReturnType<typeof approvalList>;

// The two gates in front of propose_ready_to_pay, and how the SDK starts it.
//
//   Gate 1, the permission callback: our code answers at once. No, unless the invoice is a full match.
//   Gate 2, the approval: for a call gate 1 would allow, the hook answers "defer". The SDK then ends
//   the call and its process, and keeps the session. When the person has answered, the session is
//   resumed and the same tool call comes back to the hook with their answer waiting for it.
//
// The company and the run id are fixed here by the program. The model can't choose them.
export function approvalGates(parts: { company: Company; runId: string; decided: ReadonlyMap<string, Row>; list: ApprovalList }) {
  const { company, runId, decided, list } = parts;
  // The person answers one exact call: its id and every word that was shown to them.
  const answers = new Map<string, { input: string; answer: PersonsAnswer }>();
  const answerFor = (id: string | undefined, input: unknown) => {
    const given = id === undefined ? undefined : answers.get(id);
    return given?.input === JSON.stringify(Input.safeParse(input).data) ? given.answer : undefined;
  };

  // Why this call may not even be shown to a person. undefined means it may.
  // Only checkMatch, which is code, lets a "match" into the saved decisions.
  const problemWith = async (input: unknown): Promise<string | undefined> => {
    const parsed = Input.safeParse(input);
    if (!parsed.success) return "Give an invoice number and a short reason, and nothing else.";
    const { invoice } = parsed.data;
    const row = decided.get(invoice);
    if (!row) return `${invoice} has no saved decision for this company, so it can't be proposed.`;
    if (row.verdict !== "match") return `${invoice} is not a full match (${row.verdict}), so it can't be proposed. Leave it for a person.`;
    if (await list.has(invoice)) return `${invoice} is already on the list, so it must not be proposed again.`;
    return undefined;
  };

  const pauseForPerson: HookCallback = async (input) => {
    if (input.hook_event_name !== "PreToolUse" || input.tool_name !== FULL_NAME) return {};
    const say = (permissionDecision: "defer" | "deny", permissionDecisionReason: string) => ({
      hookSpecificOutput: { hookEventName: "PreToolUse" as const, permissionDecision, permissionDecisionReason },
    });
    // No opinion here means the call goes on to gate 1, which says no and why.
    if (await problemWith(input.tool_input)) return {};
    const answer = answerFor(input.tool_use_id, input.tool_input);
    if (answer === "approve") return {};
    if (answer === "reject") return say("deny", "The person rejected this proposal. Don't propose this invoice again. Go on with the next one.");
    return say("defer", "A person has to answer first.");
  };

  const canUseTool: CanUseTool = async (name, input, context) => {
    if (name !== FULL_NAME) return denyTheRest(name, input, context);
    const problem = await problemWith(input);
    if (problem) return { behavior: "deny", message: problem };
    // The hook should have paused this call. If it ever didn't, the answer is still no.
    if (answerFor(context.toolUseID, input) !== "approve") return { behavior: "deny", message: "No person has approved this proposal." };
    return { behavior: "allow" };
  };

  return {
    options: {
      mcpServers: {
        [SERVER]: { type: "stdio", command: process.execPath, args: [join(import.meta.dirname, "approvals-server.ts"), company, runId, list.file], alwaysLoad: true },
      },
      hooks: { PreToolUse: [{ matcher: FULL_NAME, hooks: [pauseForPerson] }] },
      canUseTool,
    } satisfies Options,
    readProposal: (input: unknown): Proposal => Input.parse(input),
    recordAnswer: (id: string, proposal: Proposal, answer: PersonsAnswer) => void answers.set(id, { input: JSON.stringify(proposal), answer }),
  };
}

// The task for the second half of a run. The verdicts are the saved ones, after our own checks.
export const proposeTask = (rows: Row[]): string =>
  `The decisions are saved. These are the final verdicts:
${rows.map((row) => `- ${row.invoice}: ${row.verdict} (${row.reason})`).join("\n")}

Call ${PROPOSE} for every invoice whose verdict is match, one at a time and in this order. Don't propose any other.
The tool is available now. You have everything you need above, so look nothing up again.
If one is refused or rejected, go on with the next. When you have been through them all, reply with only: done.`;

// For a model that said "done" and had not done it. It happened in a real run.
export const remindTask = (missing: string[]): string =>
  `You have not proposed these yet: ${missing.join(", ")}. Call ${PROPOSE} for each of them now, one at a time.`;
