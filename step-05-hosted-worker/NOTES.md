# Step 05 notes: A Hosted Worker

Resources:
Model:
Route: On my own
Hours:

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| What the hosted worker may do alone | A: allow the 4 read-only tools, ask before `propose_ready_to_pay`, budget $0.05 per run. B: allow the 4 read-only tools, deny `propose_ready_to_pay` so the worker only labels invoices, budget $0.03 per run. (Claude explained allow, ask and deny. The $0.03 was my own alternative.) | Me | I choose A. The 4 tools only look at data and change nothing. The worker can propose, but the final decision comes only after a person approves. $0.05 leaves room to finish 14 invoices and still limits extra cost. $0.03 felt too small. | If valid runs keep stopping early because of the budget, I will review it and raise it. |
