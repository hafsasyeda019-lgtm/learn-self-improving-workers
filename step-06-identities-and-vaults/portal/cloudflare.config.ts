// Stockroom's portal: where a customer's staff sign in and start the worker for their own company.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { bindings, defineConfig, exports } from "cf/config";
import { parse } from "yaml";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

const agentFolder = join(import.meta.dirname, "..", "agent");
const local = { portal: "http://localhost:8809", connector: "http://localhost:8807", host: "http://localhost:8808" };
const live = {
  portal: "https://lsiw-step-06-portal.syedahafsaa019.workers.dev",
  connector: "https://lsiw-step-06-connector.syedahafsaa019.workers.dev",
  host: "https://lsiw-step-06-host.syedahafsaa019.workers.dev",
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
      name: "lsiw-step-06-portal",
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
        PORTAL_URL: bindings.text(url.portal),
        CONNECTOR_URL: bindings.text(url.connector),
        HOST_URL: bindings.text(url.host),
        AGENT_ID: bindings.text(lock.agent?.id ?? "not-applied"),
        ENVIRONMENT_ID: bindings.text(lock.environment?.id ?? "not-applied"),
        LIMITS: bindings.text(JSON.stringify(limits)),
        // People, companies and sign-ins, and which vault is whose. The connector's own database: one
        // list of people. It holds no business data.
        AUTH_DB: bindings.d1({ name: "lsiw-step-06-connector-auth", id: "0896c613-e2fa-4b81-a3af-d4d57e0e0d01" }),
      },
      exports: { Keeper: exports.durableObject({ storage: "sqlite" }) },
    },
  };
});
