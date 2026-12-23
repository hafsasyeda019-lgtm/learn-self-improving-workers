# Step 03 notes: The Connector as the Worker's Hands

Model: openai/gpt-oss-120b on Groq's free plan (zero-cost route)
Route: On my own

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| How the tables record a supplier credit (design call) | A) A negative invoice. B) Its own credits table. C) An adjustment line on a bill. I choose: B. | Me | So that things don't get mixed up. | Not decided yet |
| How the tables record a short shipment (design call) | A) On the goods receipt, as how much arrived. B) On the purchase order line, as how much is missing. I choose: B. | Me | We easily see how much is short, so we know the quantity to order. | Not decided yet |
| How the tables handle a duplicate invoice (design call) | A) The database refuses the second copy. B) Save both, and the worker catches it. I choose: A. | Me | It should not get in at all. | Not decided yet |
