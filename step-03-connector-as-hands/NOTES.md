# Step 03 notes: The Connector as the Worker's Hands

Connector: https://lsiw-step-03-connector.syedahafsaa019.workers.dev/mcp
Resources: lsiw-step-03-connector (with its D1, KV, Hyperdrive and 2 queues), Neon branch step-03
Model: openai/gpt-oss-120b on Groq's free plan (zero-cost route)
Route: On my own
Hours: total 1

## What I built and how to run it

1. Database (Neon): both companies' data, such as invoices, orders and goods receipts, is now saved in an online database.
2. Connector (MCP server): this is a middleman. The worker gets information from the database only through it.
3. Four read-only tools: the worker can see invoices, orders and goods receipts, but can't change anything in them.
4. Separate tokens: each company has its own access token. The Karachi Foods worker can't see Lahore Traders' data.

In short: the worker is now connected to a real database and can read the data safely, but it can't edit or delete
anything.

How to run it (these steps were written by Claude):

1. Put `GROQ_API_KEY` in the `.env` file at the root of the repo. `worker/.env` already has the connector's address
   and each company's worker secret. If it is lost, run `npm run worker:identity` in `connector/` to make new ones.
2. In a terminal, open `step-03-connector-as-hands/worker` and run `npm install`.
3. Run `npm run triage -- --company karachi-foods` (or `lahore-traders`). Add `--fresh` to start again from the first invoice.
4. Run `npm run trace` and open the file it names in a browser to see the last run's trace.
5. Run `npm test` and `npm run typecheck` here, and in `connector/`. The worker's need no key. The connector's use Neon and take a few minutes.

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| How the tables record a supplier credit (design call) | A) A negative invoice. B) Its own credits table. C) An adjustment line on a bill. I choose: B. | Me | So that things don't get mixed up. | Not decided yet |
| How the tables record a short shipment (design call) | A) On the goods receipt, as how much arrived. B) On the purchase order line, as how much is missing. I choose: B. | Me | We easily see how much is short, so we know the quantity to order. | Not decided yet |
| How the tables handle a duplicate invoice (design call) | A) The database refuses the second copy. B) Save both, and the worker catches it. I choose: A. | Me | It should not get in at all. | Not decided yet |
| 23 December 2026: duplicate invoices, final choice after Claude's challenge (design call) | A) Save both, and the database marks the second as a possible duplicate for a person. B) Save both with no mark, and the worker catches it. C) The database refuses only an exact repeat (same supplier and same invoice number). Any other copy is saved, and the worker catches it. I choose: C. | Me | So that we find out about it and there is no problem. | Not decided yet |
| 23 December 2026: credits and short shipments after Claude's challenge (design call) | Credits: a single supplier ledger with plus and minus. Short shipments: store only what arrived and calculate what is missing. I choose: Keep both first choices. What we owe a supplier is its bills minus its credits. | Me | Same reasons as above. | Not decided yet |
| 23 December 2026: which model and MCP connector run the worker | Claude's MCP connector (paid); Groq's remote MCP on the free plan | Default I changed | It costs nothing, and the design, limits and tests stay the same. | If Groq's remote MCP, which is in beta, stops working |
| 23 December 2026: where decisions are kept | In Neon now; in a local file until the action layer in step 12 | Claude's suggestion | The worker is read-only (rule 2 in ARCHITECTURE.md). | Step 12 |
| 23 December 2026: how many invoices one model call handles | One; two; ten | Claude's suggestion | It keeps a call inside Groq's 8,000 tokens a minute. | A plan with a higher limit |

## Practice

Practice: 10 of 13 (1 C, 2 D, 3 C, 4 B, 5 D, 6 C, 7 A, 8 B, 9 A C, 10 A, 11 D, 12 B, 13 D)
Missed: 1 (Domain 8, re-read 17.5), 9 (Domain 8, re-read 21.2), 13 (Domain 7, re-read 22.4)

## Reflection

- What I learned: An MCP server lets both Claude and ChatGPT use a company's tools, and the company's rules still apply.
  A worker should get only the permissions its job needs, never a person's token. A tool should return only the data
  that is needed, so sensitive information stays safe and the model doesn't get confused.
- What was hard, and how I got past it: Understanding how tenant isolation and tool calls work together. I followed the
  steps and used AI to help me understand it.
- What I will learn next on my own: How to improve error handling, tracing and agent performance.
