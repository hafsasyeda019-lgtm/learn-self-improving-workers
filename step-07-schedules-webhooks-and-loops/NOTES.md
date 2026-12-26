# Step 07 notes: Schedules, Webhooks and the Outer Loop

Model: openai/gpt-oss-120b on Groq's free plan, run by my own host and not by Claude Managed Agents
Route: On my own

## What I built

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| How duplicates are caught, and how often the outer loop retries | What makes two messages the same: A: the supplier's message ID. B: a hash of the invoice. C: both. Where it is remembered: the database, or a temporary place that empties itself. For how long: 1 day, 30 days or for ever. | Me | I choose C, both. The ID identifies duplicate messages, and the hash detects changes in the invoice. Depending only on the ID is not enough. I keep them in the database for 30 days, so that a duplicate message is not processed again. The worker gets 2 attempts, so that it has a chance to correct its work and does not use too much of Groq's daily limit. | If the supplier's system changes its IDs, or if invoices are updated often, I would reconsider my decision. |
| Whose access a night run uses | A: the clerk's own permission, turned on once. B: the worker's own read-only identity. C: a separate account for reports. (All three were suggested to me.) | Me | I choose A. The clerk enables Automatic Runs once, and the vault renews the short-lived token while the permission remains active. This allows overnight runs without requiring the clerk to sign in repeatedly, while the token itself stays short-lived. My condition: the permission ends at once when the clerk leaves the company or turns automatic runs off. Runs started with the button keep my rule from step 06. | |

## Practice

## Reflection
