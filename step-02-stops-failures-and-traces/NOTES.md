# Step 02 notes: Stops, Failures and Traces

Model: openai/gpt-oss-120b on Groq's free plan (zero-cost route)
Route: On my own
Hours: total ___

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| The run's limits and retries (design call) | 1) Unlimited turns and retries. 2) Fixed limits. I choose: Fixed limits. At most 40 turns, $0.05 and 5 minutes per run. On a timeout, a rate limit or a temporary server error, retry 3 to 4 times: wait 2 seconds, then 5 seconds (later waits not decided yet). A run that hits a limit returns the completed invoices, the pending invoices, the errors, the usage and why it is incomplete. | Me | To keep cost and time under control. | Not decided yet |
