// Step 18: the Worker's name in each environment, in one place. No imports
// here, so cloudflare.config.ts can load it. Every per-environment name
// (queues, Workflow) starts with one of these.
export const PRODUCTION_WORKER = "lsiw-step-06-connector";
export const STAGING_WORKER = "lsiw-step-06-connector-staging";
