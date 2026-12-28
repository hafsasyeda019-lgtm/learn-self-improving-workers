import { defineConfig } from "vitest/config";

// The session matrix runs in Node and talks to the three real Workers over HTTP, as a browser does.
export default defineConfig({ test: { include: ["test/**/*.test.ts"], testTimeout: 90_000, hookTimeout: 180_000, fileParallelism: false } });
