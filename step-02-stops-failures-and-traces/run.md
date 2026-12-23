# Step 02: one real run for Karachi Foods

- Trigger: typed by hand, `npm run triage -- --company karachi-foods`
- Company: karachi-foods
- When: 23 December 2026, 19:08 to 19:11 Pakistan time
- Model: `openai/gpt-oss-120b` on Groq's free plan, not Claude (the zero-cost route)
- Stop reason: `finished`. Every open invoice has a decision.
- Tools called: `list_open_invoices` 2 times, `get_order_and_receipt` 7 times, `record_decision` 9 times
- Size: 19 turns, 128 seconds, 42,556 input tokens (28,160 of them read from the cache), 7,122 output tokens
- Cost: $0.01459. The same tokens without caching: $0.01910.
- Retries: 15 calls were refused with a 429 and sent again after the wait Groq asked for
- Trace: `77fd5de6a8c4d8552013eefef326462f`, 53 spans, shown in `trace.png`

This is the second of five runs. It resumed after run 1 had stopped early, so it only checked the 9 invoices
that were still pending. All 14 labels agree with the match rule.

## All five runs

| Run | What it did | Stop reason | Turns | Seconds | Cached tokens | Cost | Cost without caching |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | From the start, decided 5 of 14 | `failed`: rate limit, after 3 retries | 15 | 102 | 16,640 | $0.01092 | $0.01358 |
| 2 | Resumed, decided the other 9 | `finished` | 19 | 128 | 28,160 | $0.01459 | $0.01910 |
| 3 | From the start, decided 0 of 14 | `failed`: 400, a badly named field | 1 | 1 | 0 | $0.00029 | $0.00029 |
| 4 | From the start, decided 13 of 14 | `failed`: the connection dropped | 27 | 258 | 53,760 | $0.02451 | $0.03311 |
| 5 | Resumed, decided the last one | `finished` | 3 | 1 | 2,304 | $0.00069 | $0.00106 |

So the 14 invoices were checked completely twice:

| Pass | Runs | Cached tokens | Cost | Without caching | Saved |
| --- | --- | --- | --- | --- | --- |
| First | 1 and 2 | 44,800 | $0.02551 | $0.03268 | 22% |
| Second | 4 and 5 | 56,064 | $0.02520 | $0.03417 | 26% |

That is about $0.0018 for each invoice.

## What the failures changed

- **Run 1:** the retries waited 2, 5 and 10 seconds, but Groq had asked for 26. Now a retry waits as long as the
  service asks (see the Decisions table in `NOTES.md`).
- **Run 3:** the invoice list called a field `po`, but the tool wanted `po_number`, and the model mixed them up.
  A 400 is our own mistake, so it was not retried. The field now has one name everywhere.
- **Run 4:** the computer could not reach Groq. The 13 decisions were already saved, and run 5 finished the job.

## Numbers that could not be verified

- **The cost.** The free plan bills nothing, so there is no bill to compare with. It is worked out from the token
  counts Groq returned and the paid prices on its website on 23 December 2026 (`worker/prices.json`).
- **The cost without caching.** This is the same run priced again as if nothing was cached. No run had caching
  turned off, because Groq caches by itself and has no switch for it.
- **Groq's own token counts.** They were not counted a second time.
- **Calls that got no answer in run 4.** If Groq did any work for them, it is not in the numbers.

## The output of the run

`req_...` is each call's request id. The npm lines, the list of errors and the last lines, which are summed up
above, were left out.

```text
Triage for karachi-foods with openai/gpt-oss-120b

turn 1 | req_01mahkqjk3e63b29xge798dsje | tool_use | 815 in, 0 cached, 35 out | $0.00029 | list_open_invoices({})
turn 2 | req_01mahkqjw5ew28sbds5gw4kk3e | tool_use | 657 in, 768 cached, 522 out | $0.00072 | get_order_and_receipt({"po_number":"PO-KF-106"})
turn 3 | req_01mahkqkqve4fb2p8yspdz36at | tool_use | 766 in, 768 cached, 191 out | $0.00052 | record_decision({"invoice":"INV-KF-1006","reason":"missing carton: billed 20 vs received 17","verdict":"mismatch"})
turn 4 | req_01mahkqmekepzv0q5kfzf17r3r | tool_use | 1608 in, 0 cached, 257 out | $0.00071 | get_order_and_receipt({"po_number":"PO-KF-107"})
turn 5 | req_01mahkqn6zecv8z4cqpj0avwh6 | tool_use | 467 in, 1280 cached, 107 out | $0.00045 | get_order_and_receipt({"po_number":"PO-KF-108"})
turn 6 | req_01mahkqnm6etnvjdqt7jmhx09r | tool_use | 321 in, 1536 cached, 509 out | $0.00073 | get_order_and_receipt({"po_number":"PO-KF-109"})
turn 7 | req_01mahkqpj9eepbqnhhdrthbmz4 | tool_use | 142 in, 1792 cached, 419 out | $0.00065 | get_order_and_receipt({"po_number":"PO-KF-110"})
  (429, trying again in 5s)
  (429, trying again in 1s)
turn 8 | req_01mahkqxkbe46tcg3ssw32rrpf | tool_use | 507 in, 1536 cached, 517 out | $0.00080 | get_order_and_receipt({"po_number":"PO-KF-112"})
  (429, trying again in 6s)
turn 9 | req_01mahkr4r6e4789zahpq2rc9qz | tool_use | 361 in, 1792 cached, 576 out | $0.00083 | get_order_and_receipt({"po_number":"PO-KF-113"})
  (429, trying again in 7s)
turn 10 | req_01mahkrctfe8eszfhgyngnwfps | tool_use | 2263 in, 0 cached, 705 out | $0.00125 | record_decision({"invoice":"INV-KF-1007","reason":"all quantities and prices match PO","verdict":"match"})
  (429, trying again in 23s)
turn 11 | req_01mahks4qwe9w86kjz6e3mh6gy | tool_use | 2331 in, 0 cached, 658 out | $0.00124 | record_decision({"invoice":"INV-KF-1008","reason":"matches PO qty 50 price 6500","verdict":"match"})
  (429, trying again in 19s)
  (429, trying again in 1s)
turn 12 | req_01mahkssyxe4qrypc0rhdp8m5g | tool_use | 354 in, 2048 cached, 544 out | $0.00085 | record_decision({"invoice":"INV-KF-1009","reason":"duplicate invoice copy","verdict":"needs a person"})
  (429, trying again in 6s)
turn 13 | req_01mahkt17se6s86hw1pfn60xbc | tool_use | 167 in, 2304 cached, 397 out | $0.00073 | record_decision({"invoice":"INV-KF-1010","reason":"no goods receipt recorded","verdict":"needs a person"})
  (429, trying again in 4s)
turn 14 | req_01mahkt63he5hbbdp5z3y60zwg | tool_use | 1773 in, 768 cached, 160 out | $0.00083 | list_open_invoices({})
  (429, trying again in 16s)
turn 15 | req_01mahktphdedftwnc2djva7ajy | tool_use | 532 in, 2304 cached, 535 out | $0.00095 | record_decision({"invoice":"INV-KF-1011","reason":"matches PO qty 12 price 7500","verdict":"match"})
  (429, trying again in 7s)
turn 16 | req_01mahktygyezwbarzrchpbvhtv | tool_use | 603 in, 2816 cached, 635 out | $0.00113 | record_decision({"invoice":"INV-KF-1013","reason":"unit price 0.4% higher but total extra Rs20000 >5000","verdict":"mismatch"})
  (429, trying again in 9s)
turn 17 | req_01mahkv8k0eg6a8vnz6a08s892 | tool_use | 172 in, 2816 cached, 190 out | $0.00067 | record_decision({"invoice":"INV-KF-1014","reason":"matches PO qty 10 price 5200","verdict":"match"})
  (429, trying again in 2s)
  (429, trying again in 1s)
turn 18 | req_01mahkvca8eft9rdc27jj0p150 | tool_use | 243 in, 2816 cached, 160 out | $0.00067 | record_decision({"invoice":"INV-KF-1015","reason":"supplier form, no PO","verdict":"needs a person"})
  (429, trying again in 2s)
turn 19 | req_01mahkvewbepqvfehrpra1ek5s | end_turn | 314 in, 2816 cached, 5 out | $0.00059 | no tool

Stop reason: finished
Complete: yes. Every open invoice has a decision.

Completed (14, of which 9 in this run):
  INV-KF-1001 | match | qty 40 matches receipt, unit price 5200 matches PO
  INV-KF-1002 | match | qty 20 matches receipt, unit price 7500 matches PO
  INV-KF-1003 | mismatch | unit price 972 exceeds PO price 900 by >0.5%
  INV-KF-1004 | match | items, qtys and prices agree with PO and receipt
  INV-KF-1005 | match | unit price 5020 within 0.5% of PO 5000, qty matches receipt
  INV-KF-1006 | mismatch | missing carton: OIL-16L billed 20, received 17
  INV-KF-1007 | match | all quantities and prices match PO
  INV-KF-1008 | match | matches PO qty 50 price 6500
  INV-KF-1009 | needs a person | duplicate invoice copy
  INV-KF-1010 | needs a person | no goods receipt recorded
  INV-KF-1011 | match | matches PO qty 12 price 7500
  INV-KF-1013 | mismatch | unit price 0.4% higher but total extra Rs20000 >5000
  INV-KF-1014 | match | matches PO qty 10 price 5200
  INV-KF-1015 | needs a person | supplier form, no PO

Pending (0): none
```

The request ids of the 15 refused calls, from the trace: req_01mahkqqdnedbrn7xkym4a40jt, req_01mahkqwfeedbat95d5xc5wqw6, req_01mahkqypbed192vz6sz8bmrnn, req_01mahkr5s5em78hm7dk9ezdpaa, req_01mahkre4jedzshf1m6ss0zjnf, req_01mahks62teq3v6s7fe53stk6a, req_01mahksrtrer296vbw574g0cjt, req_01mahksv61ec6vfnd4vg7qpwka, req_01mahkt20jex38qda4x245wzcm, req_01mahkt6qjezk8jfyztswk53s7, req_01mahktqfnetd811q7d9k3ekc1, req_01mahktzmaeq3tj6537420xkpc, req_01mahkv92we6brbv2p833ajsxr, req_01mahkvb60e2q8v821reqrh25x, req_01mahkvcryehpv9242vex5jmy5.
