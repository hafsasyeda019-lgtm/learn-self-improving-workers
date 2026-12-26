// The host: a small, free stand-in for Claude Managed Agents. It keeps the agent and environment
// definitions, and runs each session in a Durable Object of its own.
import { bindings, defineConfig, exports } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

// Only a build for this computer can be pointed at a pretend model (portal/test/matrix.test.ts).
const GROQ = "https://api.groq.com/openai/v1/chat/completions";

export default defineConfig(({ mode }) => ({
  worker: {
    name: "lsiw-step-06-host",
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
      MODEL_URL: bindings.text((mode === "laptop" && process.env.LSIW_MODEL_URL) || GROQ),
      // Encrypts what the vaults hold. Whoever changes it empties every vault.
      VAULT_KEY: bindings.secret(),
    },
    exports: {
      Registry: exports.durableObject({ storage: "sqlite" }),
      Vault: exports.durableObject({ storage: "sqlite" }),
      Session: exports.durableObject({ storage: "sqlite" }),
    },
  },
}));
