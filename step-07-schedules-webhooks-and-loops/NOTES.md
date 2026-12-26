# Step 07 notes: Schedules, Webhooks and the Outer Loop

Portal: https://lsiw-step-07-portal.syedahafsaa019.workers.dev
Connector: https://lsiw-step-07-connector.syedahafsaa019.workers.dev/mcp
Resources: lsiw-step-07-connector (with its D1, KV, Hyperdrive and 2 queues), lsiw-step-07-host, lsiw-step-07-portal (with the queues lsiw-step-07-ap-inbox and -dlq, and a schedule), Neon branch step-07
Model: openai/gpt-oss-120b on Groq's free plan, run by my own host and not by Claude Managed Agents
Route: On my own
Hours: total 1

## What I built

I built an automated invoice-processing worker with duplicate detection, validation checks, limited retries, and failure handling. It also supports scheduled runs and prevents the same invoice from being processed twice.

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| How duplicates are caught, and how often the outer loop retries | What makes two messages the same: A: the supplier's message ID. B: a hash of the invoice. C: both. Where it is remembered: the database, or a temporary place that empties itself. For how long: 1 day, 30 days or for ever. | Me | I choose C, both. The ID identifies duplicate messages, and the hash detects changes in the invoice. Depending only on the ID is not enough. I keep them in the database for 30 days, so that a duplicate message is not processed again. The worker gets 2 attempts, so that it has a chance to correct its work and does not use too much of Groq's daily limit. | If the supplier's system changes its IDs, or if invoices are updated often, I would reconsider my decision. |
| How duplicates are caught, and how often the outer loop retries, final (26 December 2026, after a challenge) | When the ID is new but the invoice has not changed: A: a new run. B: a duplicate. (Also suggested to me: the supplier and the invoice number as the key, only one run at a time for one invoice, and stopping early when the same mistake comes back.) | Me | I choose B. If the ID changes but the invoice hash stays the same, the invoice content has not changed, so the worker skips it. This prevents wasting Groq's daily limit, and the same invoice is not processed twice. If the hash has changed, for example a corrected total, there is a new run, whether the ID is new or old. I keep the database, the 30 days and the 2 attempts to correct the work after the first try. | The same as above |
| Whose access a night run uses | A: the clerk's own permission, turned on once. B: the worker's own read-only identity. C: a separate account for reports. (All three were suggested to me.) | Me | I choose A. The clerk enables Automatic Runs once, and the vault renews the short-lived token while the permission remains active. This allows overnight runs without requiring the clerk to sign in repeatedly, while the token itself stays short-lived. My condition: the permission ends at once when the clerk leaves the company or turns automatic runs off. Runs started with the button keep my rule from step 06. | |
| When the morning triage starts, and what a webhook's run checks | Suggested to me in the plan: from 7:00 in the company's own time zone, once a day, and until noon if something was late. A webhook's run checks only its one invoice. | A suggestion I accepted | It saves Groq's daily limit | Real customers with other hours |

## How to run it

1. Tests: `npm test` in `agent/`, `host/`, `connector/`, `worker/` and `portal/`. The ones in `portal/` start the real
   connector, host and portal on this computer (ports 8817 to 8819) with a pretend model: the session matrix (about 4
   minutes) and the triggers (about 7 minutes).
2. A clerk signs in to the portal and turns on "Automatic runs". The passwords of the 4 made-up people are in the
   git-ignored `portal/.env.people`.
3. Send a signed webhook, from `portal/`: `npm run webhook -- --company karachi-foods --invoice INV-KF-1003 --id night-1 --live`.
   The same command again is answered `duplicate`.
4. Write a run's page and trace, from `agent/`: `npm run export -- --session <id> --trigger webhook --invoice INV-KF-1003`.

## What to know

- A clerk who left: the next run is refused before any tool call. The runs table has a failed row with the reason, and
  the portal says "Sign in again". The test is in `portal/test/triggers.test.ts`.
- A message that fails 5 times goes to a second queue (`-dlq`), and the run is written down as failed.
- With automatic runs on for both companies, the mornings use about half of Groq's 100 free requests a day.

## Practice

Practice: 9 of 12 (1 C, 2 D, 3 A, 4 A, 5 D, 6 B, 7 C, 8 A, 9 C D, 10 C, 11 B, 12 C)
Missed: 2 (Domain 7, re-read 23.15), 4 (Domain 7, re-read 23.14), 10 (Domain 7, re-read 23.14)

## Reflection

- What I learned: I learned how webhooks, duplicate detection, retry limits, and data validation work together in an automated workflow.
- What was hard and how I got past it: Understanding how to prevent duplicate processing and handle failed runs was challenging. I overcame it by comparing different scenarios and understanding their outcomes.
- What I will learn on my own: I want to explore idempotency, automated testing, and workflow error handling in more depth.
