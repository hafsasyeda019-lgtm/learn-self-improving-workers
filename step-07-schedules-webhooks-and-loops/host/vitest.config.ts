import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

// Runs in the real Workers runtime, with throwaway keys and no call to Groq or to Cloudflare.
export default defineConfig({
  plugins: [
    cloudflareTest({
      config: true,
      remoteBindings: false,
      miniflare: { bindings: { HOST_API_KEY: "test-only-host-key", GROQ_API_KEY: "test-only-not-a-key", VAULT_KEY: "test-only-vault-key" } },
    }),
  ],
});
