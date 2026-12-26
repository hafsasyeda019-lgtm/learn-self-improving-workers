// Stockroom's portal: where a customer's staff sign in and start the worker for their own company.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { bindings, defineConfig, exports, triggers } from "cf/config";
import { parse } from "yaml";
import type { InboxEvent } from "./src/inbox.ts";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

// The worker's inbox: everything that should wake the worker, one message each.
const INBOX = "lsiw-step-07-ap-inbox";
const agentFolder = join(import.meta.dirname, "..", "agent");
const local = { portal: "http://localhost:8819", connector: "http://localhost:8817", host: "http://localhost:8818" };
const live = {
  portal: "https://lsiw-step-07-portal.syedahafsaa019.workers.dev",
  connector: "https://lsiw-step-07-connector.syedahafsaa019.workers.dev",
  host: "https://lsiw-step-07-host.syedahafsaa019.workers.dev",
};

export default defineConfig(({ mode }) => {
  const onLaptop = mode === "laptop";
  const url = onLaptop ? local : live;
  // The agent and environment that "npm run apply" made (agent/), and the limits in policies.yaml.
  const lockFile = (onLaptop && process.env.LSIW_LOCK) || join(agentFolder, onLaptop ? "agent.lock.laptop.json" : "agent.lock.json");
  const lock = existsSync(lockFile) ? JSON.parse(readFileSync(lockFile, "utf8")).resources : {};
  const limits = parse(readFileSync(join(agentFolder, "policies.yaml"), "utf8")).session;
  return {
    worker: {
      name: "lsiw-step-07-portal",
      compatibilityDate: "2026-12-15",
      // The connector and the host are other Workers on the same workers.dev address.
      compatibilityFlags: ["global_fetch_strictly_public"],
      entrypoint,
      observability: { enabled: true, logs: { enabled: true, headSamplingRate: 1 } },
      env: {
        // The product's own credentials. None of them opens a company's data by itself.
        BETTER_AUTH_SECRET: bindings.secret(),
        HOST_API_KEY: bindings.secret(),
        PORTAL_API_KEY: bindings.secret(),
        PORTAL_CLIENT_SECRET: bindings.secret(),
        // Each webhook sender's signing key is worked out from this (src/webhook.ts).
        WEBHOOK_SIGNING_SECRET: bindings.secret(),
        INBOX: bindings.queue<InboxEvent>({ name: INBOX }),
        PORTAL_URL: bindings.text(url.portal),
        CONNECTOR_URL: bindings.text(url.connector),
        HOST_URL: bindings.text(url.host),
        AGENT_ID: bindings.text(lock.agent?.id ?? "not-applied"),
        ENVIRONMENT_ID: bindings.text(lock.environment?.id ?? "not-applied"),
        LIMITS: bindings.text(JSON.stringify(limits)),
        // People, companies and sign-ins, and which vault is whose. The connector's own database: one
        // list of people. It holds no business data.
        AUTH_DB: bindings.d1({ name: "lsiw-step-07-connector-auth", id: "207fdf86-6b3c-4715-9638-8069ec741c22" }),
      },
      exports: { Keeper: exports.durableObject({ storage: "sqlite" }) },
      triggers: [
        // Asks whose morning has come. The hour is each company's own, never this line's.
        triggers.scheduled({ schedule: "*/15 * * * *" }),
        triggers.queue({ name: INBOX, maxBatchSize: 5, maxBatchTimeout: 2, maxRetries: 4, retryDelay: 30, deadLetterQueue: `${INBOX}-dlq` }),
        triggers.queue({ name: `${INBOX}-dlq`, maxBatchSize: 5, maxBatchTimeout: 5, maxRetries: 5, retryDelay: 60 }),
      ],
    },
  };
});
