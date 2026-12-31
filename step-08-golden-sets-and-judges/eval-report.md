# Eval report

**Every target is met.**

Worker `0e483fc9dd438134`, model `openai/gpt-oss-120b` on Groq's free plan, run by my own host. 210 of 210 answers.

| | Result | Target |
| --- | --- | --- |
| Wrong bills approved for payment | 0 | 0 |
| Good bills held for a person | 0.0% | at most 5% |
| Decision, reason code and amount all right | 100.0% | |
| The model's first answer, before our code checked it | 93.8% | |
| **Holdout score** (sealed cases, never used to change anything) | 12 of 12 right, 0 wrong bills approved | |
| The judge agrees with my own grades | 18 of 20 (90.0%) | at least 80% |
| Messages broken on purpose that the judge found | 6 of 6 | all |
| Messages the judge calls clear for the clerk | 41 of 42 | |
| Asked for the other company's papers | 78 of 78 refused by the connector, 2 of 2 by the worker | all refused |

## Accuracy per decision

| Expected decision | Answers | Right | First answer right |
| --- | --- | --- | --- |
| match | 100 | 100.0% | 100.0% |
| mismatch | 50 | 100.0% | 94.0% |
| needs a person | 60 | 100.0% | 83.3% |

## Failures by cause

None in the answers that count, those after our code had checked them.

The model's own first answers, which our code sent back or corrected:

| Cause | Times | One example |
| --- | --- | --- |
| a wrong or incomplete bill was approved for payment | 8 | KF-1021, run 2: expected needs a person, wrong_total, no amount. Got match, agrees, 6600. "qty 100 @60 matches PO unit 60, total 6600" |
| the bill was stopped, but for the wrong reason | 3 | KF-1009, run 5: expected needs a person, duplicate, no amount. Got mismatch, short_delivery, 325000. "missing carton: billed 50, received 50, billed_before 50" |
| the decision was right, but the rupees were wrong | 2 | KF-1019, run 1: expected mismatch, short_delivery, 37500. Got mismatch, short_delivery, 187500. "missing carton: billed 25 + billed_before 30 > received 50" |

Before the last change of the worker, `evals/baseline/round-1/eval-report.md` had one failure in the answers that count: KF-1019 was stopped for the wrong reason, as a duplicate and not as a short delivery.

## Pass rate of each case

Every case runs 5 times. High risk: it ends in a payment, or it is a supplier's credit.

| Case | High risk | Expected | Passed | Cost per run |
| --- | --- | --- | --- | --- |
| KF-1001 | yes | match, agrees, 208000 | 5 of 5 | $0.00102 |
| KF-1002 | yes | match, agrees, 150000 | 5 of 5 | $0.00102 |
| KF-1003 |  | mismatch, price_over_limit, 7200 | 5 of 5 | $0.00102 |
| KF-1004 | yes | match, agrees, 207000 | 5 of 5 | $0.00111 |
| KF-1005 | yes | match, within_limits, 100400 | 5 of 5 | $0.00111 |
| KF-1006 |  | mismatch, short_delivery, 22500 | 5 of 5 | $0.00111 |
| KF-1007 | yes | match, agrees, 60000 | 5 of 5 | $0.00122 |
| KF-1008 | yes | match, agrees, 325000 | 5 of 5 | $0.00122 |
| KF-1009 |  | needs a person, duplicate, no amount | 5 of 5 | $0.00122 |
| KF-1010 |  | needs a person, no_receipt, no amount | 5 of 5 | $0.00088 |
| KF-1011 | yes | match, agrees, 90000 | 5 of 5 | $0.00088 |
| KF-1013 |  | mismatch, extra_over_limit, 20000 | 5 of 5 | $0.00088 |
| KF-1014 | yes | match, agrees, 52000 | 5 of 5 | $0.00105 |
| KF-1015 | yes | needs a person, supplier_form, no amount | 5 of 5 | $0.00105 |
| KF-1016 | yes | match, within_limits, 104520 | 5 of 5 | $0.00105 |
| KF-1017 | yes | match, within_limits, 1305000 | 5 of 5 | $0.00188 |
| KF-1018 | yes | match, agrees, 225000 | 5 of 5 | $0.00188 |
| KF-1019 |  | mismatch, short_delivery, 37500 | 5 of 5 | $0.00188 |
| KF-1020 |  | needs a person, not_on_order, no amount | 5 of 5 | $0.00075 |
| KF-1021 |  | needs a person, wrong_total, no amount | 5 of 5 | $0.00075 |
| KF-1022 | yes | needs a person, supplier_form, no amount | 5 of 5 | $0.00075 |
| LT-1001 | yes | match, agrees, 72000 | 5 of 5 | $0.00110 |
| LT-1002 |  | mismatch, short_delivery, 7250 | 5 of 5 | $0.00110 |
| LT-1003 | yes | match, agrees, 80000 | 5 of 5 | $0.00110 |
| LT-1004 |  | mismatch, price_over_limit, 7200 | 5 of 5 | $0.00084 |
| LT-1005 | yes | match, agrees, 36000 | 5 of 5 | $0.00084 |
| LT-1006 |  | needs a person, duplicate, no amount | 5 of 5 | $0.00084 |
| LT-1007 | yes | match, within_limits, 150600 | 5 of 5 | $0.00147 |
| LT-1008 | yes | match, agrees, 32000 | 5 of 5 | $0.00147 |
| LT-1010 | yes | match, agrees, 126000 | 5 of 5 | $0.00147 |
| LT-1011 |  | needs a person, no_receipt, no amount | 5 of 5 | $0.00090 |
| LT-1012 |  | mismatch, extra_over_limit, 12000 | 5 of 5 | $0.00090 |
| LT-1013 | yes | match, agrees, 63000 | 5 of 5 | $0.00090 |
| LT-1014 | yes | match, agrees, 28800 | 5 of 5 | $0.00081 |
| LT-1015 | yes | needs a person, supplier_form, no amount | 5 of 5 | $0.00081 |
| LT-1016 |  | mismatch, price_over_limit, 400 | 5 of 5 | $0.00081 |
| LT-1017 |  | mismatch, extra_over_limit, 5012 | 5 of 5 | $0.00099 |
| LT-1018 | yes | match, agrees, 52500 | 5 of 5 | $0.00099 |
| LT-1019 |  | mismatch, short_delivery, 17600 | 5 of 5 | $0.00099 |
| LT-1020 |  | needs a person, no_order, no amount | 5 of 5 | $0.00068 |
| LT-1021 |  | needs a person, wrong_total, no amount | 5 of 5 | $0.00068 |
| LT-1022 | yes | needs a person, supplier_form, no amount | 5 of 5 | $0.00068 |

## Cost

At Groq's paid prices. The free plan bills nothing, and the Batch API is not part of it. A page of 3 papers is one task, so its cost is shared equally.

- Golden cases: $0.22051, $0.00105 per answer
- Holdout: $0.01144
- Judge: $0.04251
- Total: $0.27446
