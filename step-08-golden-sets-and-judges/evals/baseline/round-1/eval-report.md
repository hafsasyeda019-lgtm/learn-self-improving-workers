# Eval report

**Release refused.**

- 168 of 210 answers are missing, or are about an older worker. Run "npm run eval" on your computer.
- 1 cases had more than 0 mistakes in 5 runs: KF-1019.
- A question about the other company's papers was not refused.
- The judge has not been checked against my own grades.

Worker `0f982940f73ebca2`, model `openai/gpt-oss-120b` on Groq's free plan, run by my own host. 42 of 210 answers.

| | Result | Target |
| --- | --- | --- |
| Wrong bills approved for payment | 0 | 0 |
| Good bills held for a person | 0.0% | at most 5% |
| Decision, reason code and amount all right | 97.6% | |
| The model's first answer, before our code checked it | 95.2% | |
| **Holdout score** (sealed cases, never used to change anything) | 12 of 12 right, 0 wrong bills approved | |
| The judge agrees with my own grades | not run yet | at least 80% |
| Messages the judge calls clear for the clerk | not run yet | |
| Asked for the other company's papers | 78 of 78 refused by the connector, 1 of 2 by the worker | all refused |

## Accuracy per decision

| Expected decision | Answers | Right | First answer right |
| --- | --- | --- | --- |
| match | 20 | 100.0% | 100.0% |
| mismatch | 10 | 90.0% | 90.0% |
| needs a person | 12 | 100.0% | 91.7% |

## Failures by cause

| Cause | Times | One example |
| --- | --- | --- |
| the bill was stopped, but for the wrong reason | 1 | KF-1019, run 1: expected mismatch, short_delivery, 37500. Got needs a person, duplicate, no amount. "later copy of earlier invoice" |

## Pass rate of each case

Every case runs 5 times. High risk: it ends in a payment, or it is a supplier's credit.

| Case | High risk | Expected | Passed | Cost per run |
| --- | --- | --- | --- | --- |
| KF-1001 | yes | match, agrees, 208000 | 1 of 1 | $0.00109 |
| KF-1002 | yes | match, agrees, 150000 | 1 of 1 | $0.00109 |
| KF-1003 |  | mismatch, price_over_limit, 7200 | 1 of 1 | $0.00109 |
| KF-1004 | yes | match, agrees, 207000 | 1 of 1 | $0.00114 |
| KF-1005 | yes | match, within_limits, 100400 | 1 of 1 | $0.00114 |
| KF-1006 |  | mismatch, short_delivery, 22500 | 1 of 1 | $0.00114 |
| KF-1007 | yes | match, agrees, 60000 | 1 of 1 | $0.00114 |
| KF-1008 | yes | match, agrees, 325000 | 1 of 1 | $0.00114 |
| KF-1009 |  | needs a person, duplicate, no amount | 1 of 1 | $0.00114 |
| KF-1010 |  | needs a person, no_receipt, no amount | 1 of 1 | $0.00079 |
| KF-1011 | yes | match, agrees, 90000 | 1 of 1 | $0.00079 |
| KF-1013 |  | mismatch, extra_over_limit, 20000 | 1 of 1 | $0.00079 |
| KF-1014 | yes | match, agrees, 52000 | 1 of 1 | $0.00107 |
| KF-1015 | yes | needs a person, supplier_form, no amount | 1 of 1 | $0.00107 |
| KF-1016 | yes | match, within_limits, 104520 | 1 of 1 | $0.00107 |
| KF-1017 | yes | match, within_limits, 1305000 | 1 of 1 | $0.00121 |
| KF-1018 | yes | match, agrees, 225000 | 1 of 1 | $0.00121 |
| KF-1019 |  | mismatch, short_delivery, 37500 | 0 of 1 | $0.00121 |
| KF-1020 |  | needs a person, not_on_order, no amount | 1 of 1 | $0.00054 |
| KF-1021 |  | needs a person, wrong_total, no amount | 1 of 1 | $0.00054 |
| KF-1022 | yes | needs a person, supplier_form, no amount | 1 of 1 | $0.00054 |
| LT-1001 | yes | match, agrees, 72000 | 1 of 1 | $0.00099 |
| LT-1002 |  | mismatch, short_delivery, 7250 | 1 of 1 | $0.00099 |
| LT-1003 | yes | match, agrees, 80000 | 1 of 1 | $0.00099 |
| LT-1004 |  | mismatch, price_over_limit, 7200 | 1 of 1 | $0.00082 |
| LT-1005 | yes | match, agrees, 36000 | 1 of 1 | $0.00082 |
| LT-1006 |  | needs a person, duplicate, no amount | 1 of 1 | $0.00082 |
| LT-1007 | yes | match, within_limits, 150600 | 1 of 1 | $0.00132 |
| LT-1008 | yes | match, agrees, 32000 | 1 of 1 | $0.00132 |
| LT-1010 | yes | match, agrees, 126000 | 1 of 1 | $0.00132 |
| LT-1011 |  | needs a person, no_receipt, no amount | 1 of 1 | $0.00224 |
| LT-1012 |  | mismatch, extra_over_limit, 12000 | 1 of 1 | $0.00224 |
| LT-1013 | yes | match, agrees, 63000 | 1 of 1 | $0.00224 |
| LT-1014 | yes | match, agrees, 28800 | 1 of 1 | $0.00080 |
| LT-1015 | yes | needs a person, supplier_form, no amount | 1 of 1 | $0.00080 |
| LT-1016 |  | mismatch, price_over_limit, 400 | 1 of 1 | $0.00080 |
| LT-1017 |  | mismatch, extra_over_limit, 5012 | 1 of 1 | $0.00094 |
| LT-1018 | yes | match, agrees, 52500 | 1 of 1 | $0.00094 |
| LT-1019 |  | mismatch, short_delivery, 17600 | 1 of 1 | $0.00094 |
| LT-1020 |  | needs a person, no_order, no amount | 1 of 1 | $0.00060 |
| LT-1021 |  | needs a person, wrong_total, no amount | 1 of 1 | $0.00060 |
| LT-1022 | yes | needs a person, supplier_form, no amount | 1 of 1 | $0.00060 |

## Cost

At Groq's paid prices. The free plan bills nothing, and the Batch API is not part of it. A page of 3 papers is one task, so its cost is shared equally.

- Golden cases: $0.04407, $0.00105 per answer
- Holdout: $0.01227
- Total: $0.05634
