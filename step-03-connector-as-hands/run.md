# Step 03: one real run for Karachi Foods

- Trigger: typed by hand, `npm run triage -- --company karachi-foods`
- Company: karachi-foods
- When: 23 December 2026, 20:28:07 to 20:29:23 Pakistan time
- Model: `openai/gpt-oss-120b` on Groq's free plan, not Claude (the zero-cost route). Groq's own MCP connector took
  the place of Claude's.
- Connector: `lsiw-step-03-connector`, the live one
- Stop reason: `finished`. Every open invoice has a decision.
- Tools called, all by Groq: `list_open_invoices` 7 times, `get_purchase_order` 13 times
- Size: 7 turns, 77 seconds, 39,452 input tokens (12,544 of them read from the cache), 2,007 output tokens
- Cost: $0.01244. The same tokens without caching: $0.01444.
- Retries: 4 calls were refused with a 429 (Groq's limit of 8,000 tokens a minute) and sent again after the wait Groq asked for
- Trace: `c1e40ca47b83f7b3a7eaf8a3f0ccd767`, 32 spans, shown in `trace.png`

All 14 labels agree with the match rule.

## Both companies

| Company | Stop reason | Turns | Seconds | Input tokens | Output tokens | Refused calls | Cost |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Karachi Foods | `finished`, 14 of 14 | 7 | 77 | 39,452 | 2,007 | 4 | $0.01244 |
| Lahore Traders | `finished`, 14 of 14 | 7 | 87 | 38,668 | 1,960 | 6 | $0.01161 |

All 14 Lahore Traders labels agree with the rule too. One reason was wrong: `INV-LT-1004` was rightly a mismatch, but
the model wrote "missing carton" about a price that was too high. After the run, the code check was changed to correct
that. It was tested with the same words, not with a new live run.

## Compared with step 02 (Karachi Foods, all 14 invoices)

| | Step 02 | Step 03 |
| --- | --- | --- |
| Labels | the same | the same |
| Cost | $0.02551 and $0.02520 (two passes) | $0.01244 |
| Model calls | 34 and 30 | 7 |
| Who runs each tool | the worker's own code | Groq, which calls the connector |
| How many invoices in one model call | one step of one invoice | 2 invoices |
| Where the invoices are | files on this computer | Neon, behind the connector |

The connector alone did not halve the cost. The worker also changed: each call now starts fresh with 2 invoices, so old
invoices are not sent again and again. Step 02 also used one more tool call to record each decision.

## What the trace shows now

- The tool calls happen inside the model call, on Groq's side. The worker sees them only afterwards, in the reply.
- So each tool span shows which tool was called, for which order, and whether it failed. It can't show how long the
  tool took, because Groq doesn't say. That is why those bars are only a thin line.

## Numbers that could not be verified

- **The cost.** The free plan bills nothing. It is worked out from Groq's token counts and the paid prices on its
  website on 23 December 2026 (`worker/prices.json`).
- **The time of each tool call**, as explained above.
- **One run each.** Another run could give different token counts, or a different label.

## The output of the run

`req_...` is each call's request id. The errors and the last lines, which are summed up above, were left out.

```text
Triage for karachi-foods with openai/gpt-oss-120b

turn 1 | req_01mahr8nd1eqqtant7txq7ax20 | end_turn | 4097 in, 1536 cached, 215 out | $0.00177 | list_open_invoices({"after":null,"limit":2}), get_purchase_order({"purchase_order":"PO-KF-101"}), get_purchase_order({"purchase_order":"PO-KF-102"})
turn 2 | req_01mahr8vn9etsb72ckwf10bmqk | end_turn | 5024 in, 768 cached, 244 out | $0.00196 | list_open_invoices({"after":"INV-KF-1002","limit":2}), get_purchase_order({"purchase_order":"PO-KF-103"}), get_purchase_order({"purchase_order":"PO-KF-104"})
turn 3 | req_01mahr91r5e7mr587ebm8vsdyd | end_turn | 4914 in, 768 cached, 330 out | $0.00199 | list_open_invoices({"after":"INV-KF-1004","limit":2}), get_purchase_order({"purchase_order":"PO-KF-105"}), get_purchase_order({"purchase_order":"PO-KF-106"})
  (429, trying again in 10s)
turn 4 | req_01mahr9gqyegcrmybxy45wn6sa | end_turn | 3442 in, 2560 cached, 337 out | $0.00181 | list_open_invoices({"after":"INV-KF-1006","limit":2}), get_purchase_order({"purchase_order":"PO-KF-107"}), get_purchase_order({"purchase_order":"PO-KF-108"})
  (429, trying again in 10s)
turn 5 | req_01mahr9zyeez3tff8wbhsp4z2x | end_turn | 3001 in, 3840 cached, 331 out | $0.00188 | list_open_invoices({"after":"INV-KF-1008","limit":2}), get_purchase_order({"purchase_order":"PO-KF-108"}), get_purchase_order({"purchase_order":"PO-KF-109"})
  (429, trying again in 9s)
turn 6 | req_01mahradvmemqvdsr69dr376tq | end_turn | 4658 in, 1024 cached, 323 out | $0.00194 | list_open_invoices({"after":"INV-KF-1010","limit":2}), get_purchase_order({"purchase_order":"PO-KF-110"}), get_purchase_order({"purchase_order":"PO-KF-112"})
  (429, trying again in 10s)
turn 7 | req_01mahrawycej1scj0kezw5bnyh | end_turn | 1772 in, 2048 cached, 227 out | $0.00109 | list_open_invoices({"after":"INV-KF-1013","limit":2}), get_purchase_order({"purchase_order":"PO-KF-113"})

Stop reason: finished
Complete: yes. Every open paper has a decision.

Completed (14, of which 14 in this run):
  INV-KF-1001 | match | qty 40=40, price 5200 matches PO
  INV-KF-1002 | match | qty 20=20, price 7500 matches PO
  INV-KF-1003 | mismatch | unit price 972 vs PO 900 (8% over)
  INV-KF-1004 | match | qty and price match PO for both SKUs
  INV-KF-1005 | match | unit 5020 vs 5000 (0.4%); qty 20 matches
  INV-KF-1006 | mismatch | missing carton: OIL-16L billed 20, received 17
  INV-KF-1007 | match | qty 60/100 match PO, unit_price 900/60 match
  INV-KF-1008 | match | qty 50 match PO, unit_price 6500 match
  INV-KF-1009 | needs a person | later copy of INV-KF-1008
  INV-KF-1010 | needs a person | no goods receipt recorded
  INV-KF-1011 | match | qty12=recv12, price7500=PO7500
  INV-KF-1013 | mismatch | total extra Rs20000
  INV-KF-1014 | match | qty 10 price 5200 matches PO
  INV-KF-1015 | needs a person | no purchase order

Pending: 0
```

The request ids of the 4 refused calls, from the trace: req_01mahr96bsekzb22xcc9jf0z7e, req_01mahr9nhfee3ag0v6rjypnbz2, req_01mahra4eaehmrpxa4kjt9pxf9, req_01mahrajhpej6s2vg7rq5j5vwf.
