# Step 02 notes: Stops, Failures and Traces

Model: openai/gpt-oss-120b on Groq's free plan (zero-cost route)
Route: On my own
Hours: total about 1.5

## What I built and how to run it

I gave the worker limits, retries and a trace. It saves each decision at once, and the next run resumes the
pending invoices.

How to run it (these steps were written by Claude):

1. Put a Groq key in `.env` at the root of the repo, as `GROQ_API_KEY`.
2. In a terminal, open `step-02-stops-failures-and-traces/worker` and run `npm install`.
3. Run `npm run triage -- --company karachi-foods` (or `lahore-traders`). It resumes the pending invoices.
   Add `--fresh` to start again from the first invoice. A full check takes about 4 to 5 minutes on the free plan.
4. Run `npm run trace` and open the file it names in a browser to see the last run's trace.
5. Run `npm test` and `npm run typecheck` for the checks. They need no key.

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| The run's limits and retries (design call) | 1) Unlimited turns and retries. 2) Fixed limits. I choose: Fixed limits. At most 40 turns, $0.05 and 5 minutes per run. On a timeout, a rate limit or a temporary server error, retry 3 to 4 times: wait 2 seconds, then 5 seconds (later waits not decided yet). A run that hits a limit returns the completed invoices, the pending invoices, the errors, the usage and why it is incomplete. | Me | To keep cost and time under control. | Not decided yet |
| 23 December 2026: the run's limits and retries, final choice after Claude's challenge (design call) | Unlimited turns and retries; fixed limits; split the invoices into smaller runs; raise the limit with the number of invoices; save each decision at once; wait as long as the service says. I choose: Keep the fixed limits: 40 turns, $0.05 and 5 minutes. Only on temporary errors, retry at most 3 times: wait 2, then 5, then 10 seconds. Save each invoice's result in a database as it is decided. A run that stops early returns the finished results and the list of pending invoices, and the next run resumes from the pending ones. | Me | Decisions are not lost when the worker stops, and no invoice is processed twice. | The actual processing time, token usage, cost and error rate. |
| 23 December 2026: how long a retry waits, changed after the first real run (design call) | A) Keep 2, 5 and 10 seconds. B) Wait as long as the service asks, and use 2, 5 and 10 when it gives no time. C) Longer fixed waits, such as 5, 10 and 20. I choose: B, still with at most 3 retries. | Me | It means fewer unnecessary retries and better handling of the rate limit. | The actual processing time, token usage, cost and error rate. |
| Where the decisions are saved for now | A local file; a database now; a database from step 3 | Claude's suggestion I accepted | I asked for a database. Neon only arrives in step 3, so a file holds them until then. | Step 3, when they move to Neon |

## Cost with and without caching

Checking all 14 invoices cost $0.0255 and $0.0252 in two passes. Without caching it would have been $0.0327 and
$0.0342, so caching saved 22% and 26%. These are calculated, because Groq's caching can't be turned off. The five
runs are in `run.md`.

## Practice

Practice: 11 of 13 (1 B, 2 C, 3 A D, 4 A, 5 D, 6 C, 7 B, 8 A, 9 D, 10 B, 11 C, 12 D, 13 A)
Missed: 2 (Domain 2, re-read 21.9), 3 (Domain 2, re-read 21.9)

## Reflection

- What I learned: Limits on turns and cost are necessary in an agent loop.
- What was hard, and how I got past it: Not every error should be retried. Retry temporary errors, and fix the request on a 400. I got past it by working through it step by step.
- What I will learn next on my own: Not to trust only the agent's final answer, and to check with logs and traces that it finished the work.
