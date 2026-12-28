import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
  // On this computer the portal reads the same sign-in database (D1) as the connector, as it does on Cloudflare.
  plugins: [cloudflare({ inspectorPort: false, persistState: { path: process.env.LSIW_STATE ?? "../connector/.cloudflare/state" } })],
  resolve: { alias: { "zod/v4": "zod" }, dedupe: ["zod", "@modelcontextprotocol/client"] },
});
