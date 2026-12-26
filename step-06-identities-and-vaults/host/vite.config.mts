import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

// No debugger port: the connector, the host and the portal run side by side, and there is only one.
export default defineConfig({ plugins: [cloudflare({ inspectorPort: false, ...(process.env.LSIW_STATE ? { persistState: { path: process.env.LSIW_STATE } } : {}) })], resolve: { alias: { "zod/v4": "zod" } } });
