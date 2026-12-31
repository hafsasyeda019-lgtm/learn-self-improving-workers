# Eval report

**Release refused.**

- 218 of 220 answers are missing, or are about an older worker. Run "npm run eval" on your computer.
- The tenant isolation cases have not run with this worker.
- The sealed cases have not all run with this worker.

Worker `64425d6a42635f89`, model `openai/gpt-oss-120b` on Groq's free plan, run by my own host. 2 of 220 answers.

| | Result | Target |
| --- | --- | --- |
| Wrong bills approved for payment | 0 | 0 |
| Good bills held for a person | - | at most 5% |
| Decision, reason code and amount all right | 100.0% | |
| The model's first answer, before our code checked it | 50.0% | |
| **Holdout score** (sealed cases, never used to change anything) | not run yet | |
| The judge agrees with my own grades | 18 of 20 (90.0%) | at least 80% |
| Messages broken on purpose that the judge found | 6 of 6 | all |
| Messages the judge calls clear for the clerk | 0 of 0 | |
| Asked for the other company's papers | not run yet | all refused |

## Accuracy per decision

| Expected decision | Answers | Right | First answer right |
| --- | --- | --- | --- |
| match | 0 | - | - |
| mismatch | 0 | - | - |
| needs a person | 2 | 100.0% | 50.0% |

## Failures by cause

None in the answers that count, those after our code had checked them.

The model's own first answers, which our code sent back or corrected:

| Cause | Times | One example |
| --- | --- | --- |
| the bill was stopped, but for the wrong reason | 1 | KF-1023, run 1: expected needs a person, unclear_item, no amount. Got needs a person, not_on_order, no amount. "order_price null, item not on PO" |

Before the last change of the worker, `evals/baseline/round-1/eval-report.md` had one failure in the answers that count: KF-1019 was stopped for the wrong reason, as a duplicate and not as a short delivery.

## Pass rate of each case

Every case runs 5 times. High risk: it ends in a payment, or it is a supplier's credit.

| Case | High risk | Expected | Passed | Cost per run |
| --- | --- | --- | --- | --- |
| KF-1001 | yes | match, agrees, 208000 | 0 of 0 | - |
| KF-1002 | yes | match, agrees, 150000 | 0 of 0 | - |
| KF-1003 |  | mismatch, price_over_limit, 7200 | 0 of 0 | - |
| KF-1004 | yes | match, agrees, 207000 | 0 of 0 | - |
| KF-1005 | yes | match, within_limits, 100400 | 0 of 0 | - |
| KF-1006 |  | mismatch, short_delivery, 22500 | 0 of 0 | - |
| KF-1007 | yes | match, agrees, 60000 | 0 of 0 | - |
| KF-1008 | yes | match, agrees, 325000 | 0 of 0 | - |
| KF-1009 |  | needs a person, duplicate, no amount | 0 of 0 | - |
| KF-1010 |  | needs a person, no_receipt, no amount | 0 of 0 | - |
| KF-1011 | yes | match, agrees, 90000 | 0 of 0 | - |
| KF-1013 |  | mismatch, extra_over_limit, 20000 | 0 of 0 | - |
| KF-1014 | yes | match, agrees, 52000 | 0 of 0 | - |
| KF-1015 | yes | needs a person, supplier_form, no amount | 0 of 0 | - |
| KF-1016 | yes | match, within_limits, 104520 | 0 of 0 | - |
| KF-1017 | yes | match, within_limits, 1305000 | 0 of 0 | - |
| KF-1018 | yes | match, agrees, 225000 | 0 of 0 | - |
| KF-1019 |  | mismatch, short_delivery, 37500 | 0 of 0 | - |
| KF-1020 |  | needs a person, not_on_order, no amount | 0 of 0 | - |
| KF-1021 |  | needs a person, wrong_total, no amount | 0 of 0 | - |
| KF-1022 | yes | needs a person, supplier_form, no amount | 0 of 0 | - |
| KF-1023 |  | needs a person, unclear_item, no amount | 1 of 1 | $0.00202 |
| LT-1001 | yes | match, agrees, 72000 | 0 of 0 | - |
| LT-1002 |  | mismatch, short_delivery, 7250 | 0 of 0 | - |
| LT-1003 | yes | match, agrees, 80000 | 0 of 0 | - |
| LT-1004 |  | mismatch, price_over_limit, 7200 | 0 of 0 | - |
| LT-1005 | yes | match, agrees, 36000 | 0 of 0 | - |
| LT-1006 |  | needs a person, duplicate, no amount | 0 of 0 | - |
| LT-1007 | yes | match, within_limits, 150600 | 0 of 0 | - |
| LT-1008 | yes | match, agrees, 32000 | 0 of 0 | - |
| LT-1010 | yes | match, agrees, 126000 | 0 of 0 | - |
| LT-1011 |  | needs a person, no_receipt, no amount | 0 of 0 | - |
| LT-1012 |  | mismatch, extra_over_limit, 12000 | 0 of 0 | - |
| LT-1013 | yes | match, agrees, 63000 | 0 of 0 | - |
| LT-1014 | yes | match, agrees, 28800 | 0 of 0 | - |
| LT-1015 | yes | needs a person, supplier_form, no amount | 0 of 0 | - |
| LT-1016 |  | mismatch, price_over_limit, 400 | 0 of 0 | - |
| LT-1017 |  | mismatch, extra_over_limit, 5012 | 0 of 0 | - |
| LT-1018 | yes | match, agrees, 52500 | 0 of 0 | - |
| LT-1019 |  | mismatch, short_delivery, 17600 | 0 of 0 | - |
| LT-1020 |  | needs a person, no_order, no amount | 0 of 0 | - |
| LT-1021 |  | needs a person, wrong_total, no amount | 0 of 0 | - |
| LT-1022 | yes | needs a person, supplier_form, no amount | 0 of 0 | - |
| LT-1023 |  | needs a person, unclear_item, no amount | 1 of 1 | $0.00193 |

## Cost

At Groq's paid prices. The free plan bills nothing, and the Batch API is not part of it. A page of 3 papers is one task, so its cost is shared equally.

- Golden cases: $0.00395, $0.00197 per answer
- Judge: $0.04251
- Total: $0.04646
