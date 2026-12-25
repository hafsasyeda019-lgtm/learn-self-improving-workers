// The host: a small, free stand-in for Claude Managed Agents. It keeps the agent and environment
// definitions, and runs each session in a Durable Object of its own.
import { bindings, defineConfig, exports } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "lsiw-step-05-host",
    compatibilityDate: "2026-12-15",
    // The connector is another Worker on the same workers.dev address. Without this flag
    // Cloudflare refuses that call (error 1042).
    compatibilityFlags: ["global_fetch_strictly_public"],
    entrypoint,
    observability: { enabled: true, logs: { enabled: true, headSamplingRate: 1 } },
    env: {
      // Whoever holds this key can start sessions and change the agent.
      HOST_API_KEY: bindings.secret(),
      GROQ_API_KEY: bindings.secret(),
    },
    exports: {
      Registry: exports.durableObject({ storage: "sqlite" }),
      Session: exports.durableObject({ storage: "sqlite" }),
    },
  },
});
