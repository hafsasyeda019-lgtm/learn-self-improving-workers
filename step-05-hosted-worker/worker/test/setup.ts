import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { onTestFinished } from "vitest";
import { approvalList } from "../src/approvals.ts";
import type { PersonsAnswer } from "../src/approvals.ts";
import type { Company } from "../src/config.ts";
import { MATCH_RULE } from "../src/match-rule.ts";
import { startRecorder } from "../src/trace.ts";
import { triage } from "../src/triage.ts";
import { fakeConnector, fakeSdk, memoryStore, type Model } from "./fake.ts";

export const TOKEN = "the-worker-token";

export function tempFolder(): string {
  const folder = mkdtempSync(join(tmpdir(), "lsiw-"));
  onTestFinished(() => rmSync(folder, { recursive: true }));
  return folder;
}

// Everything one test run needs, with a person who answers as the test says.
export function setup(model: Model, options: { company?: Company; answer?: (invoice: string) => PersonsAnswer | undefined; store?: ReturnType<typeof memoryStore>; file?: string } = {}) {
  const { company = "karachi-foods", answer = () => undefined, store = memoryStore(), file = join(tempFolder(), "approvals.csv") } = options;
  const recorder = startRecorder();
  const list = approvalList(company, file);
  const shown: string[] = [];
  const fake = fakeSdk(model, (invoice, reason) => list.add({ invoice, reason }, "run-1"));
  return {
    ...fake, recorder, store, list, file, shown,
    options: {
      company, sdk: fake.sdk, connector: { url: "https://connector.test/mcp", token: TOKEN }, rule: MATCH_RULE, store, facts: async () => fakeConnector(company).facts(), list, tracer: recorder.tracer,
      askPerson: async ({ invoice }: { invoice: string }) => (shown.push(invoice), answer(invoice)),
    } satisfies Parameters<typeof triage>[0],
  };
}
