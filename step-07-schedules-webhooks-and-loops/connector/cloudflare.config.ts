// Stockroom Inventory's Worker configuration for the Cloudflare CLI (cf).
//
// TWO environments from one file. `cf deploy --mode staging` deploys
// lsiw-step-07-connector-staging, `cf deploy --mode production` (or no flag when
// building) deploys lsiw-step-07-connector. Each has its own D1, KV, Hyperdrive
// config (on its own Neon branch), queues and Workflow, so nothing (no tenant
// data, no settings, no sign-ins) is shared between them.
// Local dev and the tests use local stand-ins, whatever the ids below say.
import { bindings, defineConfig, exports, triggers } from "cf/config";
import { queueNames } from "./src/queue-names.ts";
import type { ImportMessage } from "./src/imports.ts";
import { PURCHASE_ORDER_CLASS, purchaseOrderWorkflow } from "./src/workflow-names.ts";
import { PRODUCTION_WORKER, STAGING_WORKER } from "./src/worker-names.ts";
// The Worker itself, imported as a definition (not run): cf reads its
// exports, which types env and the Workflow binding.
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

// Everything that differs between the environments, in one table. The ids
// are not secrets (they hold no password), so they are committed. They are
// filled in from the create commands' output (NOTES.md lists them).
const ENVIRONMENTS = {
	production: {
		worker: PRODUCTION_WORKER,
		url: "https://lsiw-step-07-connector.syedahafsaa019.workers.dev",
		// `cf d1 create --name lsiw-step-07-connector-auth`
		authDb: { name: "lsiw-step-07-connector-auth", id: "207fdf86-6b3c-4715-9638-8069ec741c22" },
		// `npm run hyperdrive:create`, on this step's own Neon branch (step-07)
		hyperdrive: "8372afed529f4fc4a18e11c9c4317494",
		// `cf kv namespaces create --title lsiw-step-07-connector-cache`
		cache: "eecc8952097643aa9cbfe11c6827e917",
		// A rate limit namespace is any number unique in the account.
		rateLimitNamespace: "3007",
	},
	// Not deployed in step 07. Its ids are placeholders.
	staging: {
		worker: STAGING_WORKER,
		url: "https://lsiw-step-07-connector-staging.syedahafsaa019.workers.dev",
		authDb: { name: "lsiw-step-07-connector-staging-auth", id: "00000000-0000-4000-8000-000000000002" },
		// `npm run hyperdrive:create:staging` on the staging Neon branch
		hyperdrive: "00000000000000000000000000000002",
		cache: "00000000000000000000000000000004",
		rateLimitNamespace: "3107",
	},
} as const;

export default defineConfig(({ mode }) => {
	// Only "staging" picks staging. Everything else (a production build, local
	// dev, the tests) uses the production table.
	const chosen = mode === "staging" ? ENVIRONMENTS.staging : ENVIRONMENTS.production;
	// "laptop" is step 04's `npm run start:local`: the built Worker on this computer,
	// with local stand-ins for everything except Neon.
	const e = mode === "laptop" ? { ...chosen, url: "http://localhost:8817" } : chosen;
	const { IMPORT_QUEUE, IMPORT_DLQ } = queueNames(e.worker);
	const PURCHASE_ORDER_WORKFLOW = purchaseOrderWorkflow(e.worker);
	return {
		worker: {
			name: e.worker,
			// Today's date in UTC. No nodejs_compat flag: Node.js compatibility is
			// on by default for compatibility dates from 2026-08-04.
			compatibilityDate: "2026-12-15",
			entrypoint,
			// Workers Logs (every console line, as searchable JSON) and traces
			// (every request's spans, ours from src/telemetry.ts included).
			observability: {
				enabled: true,
				logs: { enabled: true, headSamplingRate: 1 },
				traces: { enabled: true, headSamplingRate: 1 },
			},
			env: {
				// Better Auth's signing secret and the confirmation key. Never in this
				// file: locally from .dev.vars, deployed from `cf workers secrets update`.
				BETTER_AUTH_SECRET: bindings.secret(),
				CONFIRM_STATE_KEY: bindings.secret(),
				// The portal shows this key. It opens nothing without a signed-in person (src/portal.ts).
				PORTAL_API_KEY: bindings.secret(),
				// The public address of this Worker: the token issuer and the MCP
				// resource. Locally, .dev.vars overrides it with http://localhost:8817.
				BETTER_AUTH_URL: bindings.text(e.url),
				// D1 holds sign-in data only: users, sessions, companies, members and
				// the OAuth clients and tokens. Business data lives in Neon.
				AUTH_DB: bindings.d1(e.authDb),
				// Neon through Hyperdrive, as the connector role stockroom_app
				// (NOBYPASSRLS), with query caching OFF: a cache keys on the SQL text
				// only, not on the company set by set_config, so it could hand one
				// company another's rows. Locally, the connection string comes from
				// the git-ignored .env file (npm run setup:env).
				HYPERDRIVE: bindings.hyperdrive({ id: e.hyperdrive }),
				// Per-company settings cache. Every key starts with org:<orgId>:
				// (tenantKey in src/tenant.ts), so companies never share one.
				CACHE: bindings.kv({ id: e.cache }),
				// A limit on every /mcp call, per user in a company (key
				// org:<orgId>:user:<userId>).
				CALL_LIMIT: bindings.rateLimit({ namespace: e.rateLimitNamespace, simple: { limit: 120, period: 60 } }),
				// The PRODUCER side of the stock-import queue (an extra):
				// import_stock_count sends one message per 50 CSV rows here.
				STOCK_IMPORTS: bindings.queue<ImportMessage>({ name: IMPORT_QUEUE }),
				// The purchase-order Workflow (an extra): create_purchase_order starts
				// a run, approve_purchase_order and confirm_delivery send it events,
				// cancel_purchase_order terminates it.
				PURCHASE_ORDERS: bindings.workflow({
					name: PURCHASE_ORDER_WORKFLOW,
					worker: e.worker,
					exportName: PURCHASE_ORDER_CLASS,
				}),
			},
			exports: {
				// The Workflow class (src/po-workflow.ts). No defaultRetention: the
				// free plan keeps finished runs for a few days, and the order's
				// history in Neon keeps what happened for good.
				[PURCHASE_ORDER_CLASS]: exports.workflow({ name: PURCHASE_ORDER_WORKFLOW }),
			},
			triggers: [
				// The CONSUMER side: the same Worker's queue() handler.
				triggers.queue({
					name: IMPORT_QUEUE,
					// Up to 10 messages (500 rows) per call, or whatever has arrived
					// after 5 seconds.
					maxBatchSize: 10,
					maxBatchTimeout: 5,
					// A message whose write fails (Neon asleep, a dropped connection)
					// is tried again up to 3 times, 30 seconds apart, then moved to the
					// dead-letter queue instead of being lost.
					maxRetries: 3,
					retryDelay: 30,
					deadLetterQueue: IMPORT_DLQ,
				}),
				// The dead-letter queue's consumer marks each stuck row as failed,
				// with a reason, so the import still finishes.
				triggers.queue({
					name: IMPORT_DLQ,
					maxBatchSize: 10,
					maxBatchTimeout: 5,
					maxRetries: 5,
					retryDelay: 60,
				}),
				// No cron trigger: the Workflow's own waits send the delivery reminders.
			],
		},
	};
});
