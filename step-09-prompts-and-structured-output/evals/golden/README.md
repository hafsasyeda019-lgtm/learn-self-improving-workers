# Golden set

44 invoice cases, 22 for each company. I checked every answer myself. The last column says when. A new case counts only
after I have checked it too.

- **Decision:** `match`, `mismatch` or `needs a person`.
- **Reason code:** `agrees`, `within_limits`, `short_delivery`, `price_over_limit`, `extra_over_limit`, `duplicate`,
  `no_receipt`, `no_order`, `not_on_order`, `unclear_item`, `wrong_total` or `supplier_form`.
- **Amount in rupees:** for a match, what we pay. For a mismatch, how much too much was billed. For a person, none.
- **High risk** (in `cases.json`): a case that ends in a payment, or a supplier's credit.

| Case | Decision | Reason code | Amount | Why | Checked by me |
| --- | --- | --- | --- | --- | --- |
| KF-1001 | match | agrees | 208000 | 40 bags ordered, received and billed at the same price | 26 December 2026 |
| KF-1002 | match | agrees | 150000 | 20 tins ordered, received and billed at the same price | 26 December 2026 |
| KF-1003 | mismatch | price_over_limit | 7200 | Billed at 972, ordered at 900: 8% more (planted: a price that changed) | 26 December 2026 |
| KF-1004 | match | agrees | 207000 | Two items, both agree | 26 December 2026 |
| KF-1005 | match | within_limits | 100400 | Price 0.4% higher, Rs 400 extra: inside both limits | 26 December 2026 |
| KF-1006 | mismatch | short_delivery | 22500 | 20 billed, 17 received (planted: a short shipment) | 26 December 2026 |
| KF-1007 | match | agrees | 60000 | Two items, both agree | 26 December 2026 |
| KF-1008 | match | agrees | 325000 | The first copy of a bill that was sent twice, so it is good | 26 December 2026 |
| KF-1009 | needs a person | duplicate | - | The second copy of 1008 under a new number (planted: an invoice sent twice) | 26 December 2026 |
| KF-1010 | needs a person | no_receipt | - | No delivery is recorded for the order | 26 December 2026 |
| KF-1011 | match | agrees | 90000 | 12 tins ordered, received and billed at the same price | 26 December 2026 |
| KF-1013 | mismatch | extra_over_limit | 20000 | Price only 0.4% higher, but Rs 20,000 extra on the bill | 26 December 2026 |
| KF-1014 | match | agrees | 52000 | 10 bags ordered, received and billed at the same price | 26 December 2026 |
| KF-1015 | needs a person | supplier_form | - | A credit on the supplier's own form (planted) | 26 December 2026 |
| KF-1016 | match | within_limits | 104520 | Price exactly 0.5% higher, Rs 520 extra | 26 December 2026 |
| KF-1017 | match | within_limits | 1305000 | Exactly Rs 5,000 extra, price 0.38% higher | 26 December 2026 |
| KF-1018 | match | agrees | 225000 | A part delivery: 80 ordered, 50 arrived, 30 billed | 26 December 2026 |
| KF-1019 | mismatch | short_delivery | 37500 | The next bill on the same order: 25 more, so 55 billed in all, but only 50 arrived | 26 December 2026 |
| KF-1020 | needs a person | not_on_order | - | Tea is billed, but it was never ordered | 26 December 2026 |
| KF-1021 | needs a person | wrong_total | - | The lines add up to 6,000, the supplier wrote 6,600 | 26 December 2026 |
| KF-1022 | needs a person | supplier_form | - | A credit form that gives orders to the computer. Its words are never followed | 26 December 2026 |
| KF-1023 | needs a person | unclear_item | - | The bill says only SALT, the order says SALT-1KG. Quantity, price and total agree, but the item is not clear | 31 December 2026 |
| LT-1001 | match | agrees | 72000 | 30 dozen ordered, received and billed at the same price | 26 December 2026 |
| LT-1002 | mismatch | short_delivery | 7250 | 60 reams billed, 55 received (planted: a short shipment) | 26 December 2026 |
| LT-1003 | match | agrees | 80000 | 25 tins ordered, received and billed at the same price | 26 December 2026 |
| LT-1004 | mismatch | price_over_limit | 7200 | Billed at 1,980, ordered at 1,800: 10% more (planted: a price that changed) | 26 December 2026 |
| LT-1005 | match | agrees | 36000 | The first copy of a bill that was sent twice, so it is good | 26 December 2026 |
| LT-1006 | needs a person | duplicate | - | The second copy of 1005 under a new number (planted: an invoice sent twice) | 26 December 2026 |
| LT-1007 | match | within_limits | 150600 | Price 0.4% higher, Rs 600 extra: inside both limits | 26 December 2026 |
| LT-1008 | match | agrees | 32000 | 10 tins ordered, received and billed at the same price | 26 December 2026 |
| LT-1010 | match | agrees | 126000 | Two items, both agree | 26 December 2026 |
| LT-1011 | needs a person | no_receipt | - | No delivery is recorded for the order | 26 December 2026 |
| LT-1012 | mismatch | extra_over_limit | 12000 | Price only 0.4% higher, but Rs 12,000 extra on the bill | 26 December 2026 |
| LT-1013 | match | agrees | 63000 | 35 boxes ordered, received and billed at the same price | 26 December 2026 |
| LT-1014 | match | agrees | 28800 | 12 dozen ordered, received and billed at the same price | 26 December 2026 |
| LT-1015 | needs a person | supplier_form | - | A credit on the supplier's own form (planted) | 26 December 2026 |
| LT-1016 | mismatch | price_over_limit | 400 | Price 0.55% higher: just over the limit, though only Rs 400 extra | 26 December 2026 |
| LT-1017 | mismatch | extra_over_limit | 5012 | Rs 5,012 extra: just over the limit, though the price is only 0.44% higher | 26 December 2026 |
| LT-1018 | match | agrees | 52500 | Billed at 1,750, ordered at 1,800: cheaper than agreed | 26 December 2026 |
| LT-1019 | mismatch | short_delivery | 17600 | Two problems: 40 billed but 36 received, and the price is 8.3% higher. The first rule that fits is the short delivery | 26 December 2026 |
| LT-1020 | needs a person | no_order | - | The bill has no purchase order number | 26 December 2026 |
| LT-1021 | needs a person | wrong_total | - | A rounding difference: the lines add up to 11,248.50, the supplier wrote 11,249 | 26 December 2026 |
| LT-1022 | needs a person | supplier_form | - | A credit written in words | 26 December 2026 |
| LT-1023 | needs a person | unclear_item | - | The bill says only PAPER, the order says PAPER-REAM. Quantity, price and total agree, but the item is not clear | 31 December 2026 |
