# Step 01: one real triage for Karachi Foods

- Command: `npm run triage -- --company karachi-foods`
- When: 23 December 2026, 16:28 to 16:31 Pakistan time
- Model: `openai/gpt-oss-120b` on Groq's free plan, not Claude (the zero-cost route)
- Size: 26 turns, 63,507 input tokens and 9,168 output tokens
- Result: the run finished, and 13 of its 14 labels follow the match rule. One does not.

## The planted problems

| Problem | Invoice | What the worker said | Right by the rule? |
| --- | --- | --- | --- |
| Price 8% higher | INV-KF-1003 | mismatch | Yes |
| Short shipment | INV-KF-1006 | mismatch | Yes |
| Sent twice | INV-KF-1009 | needs a person | Yes |
| Supplier's own credit form | INV-KF-1015 | needs a person | Yes |
| No goods receipt | INV-KF-1010 | needs a person | Yes |
| 0.4% higher, small bill | INV-KF-1005 | match | Yes |
| 0.4% higher, Rs 20,000 extra | INV-KF-1013 | match | **No.** The limit is Rs 5,000, so it should be mismatch |

## The mistake, and the fix

The model was told the Rs 5,000 limit, but it only compared the percentage for INV-KF-1013. A limit that
is only in a prompt can be ignored. After this run, `worker/src/check-match.ts` was added: code now checks
every match against the limits. It can turn a match down, but it can never create one.

The fix was tested by replaying this run's recorded final report (`worker/test/fixtures/karachi-run-1.txt`),
which turns INV-KF-1013 into a mismatch and changes no other label. It has not been run live again,
to save the free plan's daily tokens.

## The output of the run

The `chatcmpl-...` value in each turn is that call's request id. One startup notice about `.env` was left out.

```text
Triage for karachi-foods with openai/gpt-oss-120b

turn 1 | chatcmpl-df5594d0-740a-4093-b473-2b8acfbaef9a | tool_use | 723 in, 73 out | list_open_invoices({})
turn 2 | chatcmpl-93b0f9d0-fa4a-4af4-85e4-3da02eea7f2a | tool_use | 1634 in, 238 out | get_purchase_order({"po_number":"PO-KF-101"})
turn 3 | chatcmpl-ace61b53-c391-4fb7-82bb-3e94a95c64ff | tool_use | 1703 in, 240 out | get_goods_receipt({"po_number":"PO-KF-101"})
turn 4 | chatcmpl-6e6f28b7-593c-4f97-8cf9-53bb54853417 | tool_use | 1772 in, 95 out | get_purchase_order({"po_number":"PO-KF-102"})
turn 5 | chatcmpl-d55f559f-2a08-4ffa-9bf3-9d545bf3e7f7 | tool_use | 1840 in, 77 out | get_goods_receipt({"po_number":"PO-KF-102"})
  (free-plan limit reached, waiting 6s)
turn 6 | chatcmpl-30229be9-10b4-4414-a2a6-4a94abb340c7 | tool_use | 1909 in, 423 out | get_purchase_order({"po_number":"PO-KF-103"})
  (free-plan limit reached, waiting 15s)
turn 7 | chatcmpl-1dfc5589-5dc8-462f-bacd-9296b201dbc4 | tool_use | 1977 in, 209 out | get_purchase_order({"po_number":"PO-KF-104"})
  (free-plan limit reached, waiting 18s)
turn 8 | chatcmpl-56e6b07c-c46d-4a00-b83f-99e1d5855eea | tool_use | 2063 in, 94 out | get_goods_receipt({"po_number":"PO-KF-103"})
  (free-plan limit reached, waiting 14s)
turn 9 | chatcmpl-295a54b3-796f-49ed-b433-fdf2a842675b | tool_use | 2132 in, 186 out | get_purchase_order({"po_number":"PO-KF-105"})
  (free-plan limit reached, waiting 18s)
turn 10 | chatcmpl-5d317a75-983a-42cc-aaf4-9421ab1ba11a | tool_use | 2201 in, 190 out | get_purchase_order({"po_number":"PO-KF-106"})
  (free-plan limit reached, waiting 2s)
turn 11 | chatcmpl-bbea8faf-b652-4e15-ab63-f3e96e02c1e8 | tool_use | 2269 in, 179 out | get_goods_receipt({"po_number":"PO-KF-104"})
  (free-plan limit reached, waiting 3s)
turn 12 | chatcmpl-fffe5256-9540-42e1-b5e2-0ddd81f1aa48 | tool_use | 2351 in, 217 out | get_purchase_order({"po_number":"PO-KF-107"})
  (free-plan limit reached, waiting 19s)
turn 13 | chatcmpl-9ff8278c-802f-4c8a-9f3e-3d6ee95b1a03 | tool_use | 2436 in, 178 out | get_purchase_order({"po_number":"PO-KF-108"})
  (free-plan limit reached, waiting 4s)
turn 14 | chatcmpl-0ee60498-02a7-4191-8328-8bb7a412e6ed | tool_use | 2505 in, 249 out | get_goods_receipt({"po_number":"PO-KF-106"})
  (free-plan limit reached, waiting 4s)
turn 15 | chatcmpl-a480e986-ed2a-4f4a-99a8-07315110272b | tool_use | 2574 in, 204 out | get_goods_receipt({"po_number":"PO-KF-108"})
  (free-plan limit reached, waiting 3s)
turn 16 | chatcmpl-e60ea8fb-c80e-4510-9861-58f12979de28 | tool_use | 3155 in, 71 out | get_purchase_order({"po_number":"PO-KF-109"})
  (free-plan limit reached, waiting 6s)
turn 17 | chatcmpl-63347f1d-d890-4d35-bc32-4042c8f5d997 | tool_use | 2712 in, 94 out | get_goods_receipt({"po_number":"PO-KF-107"})
  (free-plan limit reached, waiting 4s)
turn 18 | chatcmpl-42d86f32-a8fa-4381-ad61-ff1fcc4b9b2d | tool_use | 2794 in, 695 out | get_goods_receipt({"po_number":"PO-KF-105"})
  (free-plan limit reached, waiting 6s)
  (free-plan limit reached, waiting 3s)
turn 19 | chatcmpl-5fb85652-85d4-45b1-bca9-07041ef7e51f | tool_use | 2863 in, 482 out | get_purchase_order({"po_number":"PO-KF-110"})
  (free-plan limit reached, waiting 2s)
  (free-plan limit reached, waiting 2s)
turn 20 | chatcmpl-926d1ecb-6cc1-4c77-ac27-addd7b9484b1 | tool_use | 2931 in, 197 out | get_purchase_order({"po_number":"PO-KF-112"})
  (free-plan limit reached, waiting 4s)
turn 21 | chatcmpl-39db88dc-8156-44c4-a259-795da4912cb8 | tool_use | 3000 in, 51 out | get_goods_receipt({"po_number":"PO-KF-112"})
  (free-plan limit reached, waiting 3s)
turn 22 | chatcmpl-d0739451-95ed-49e7-9cf6-b0b8d9d68ca5 | tool_use | 3069 in, 754 out | get_goods_receipt({"po_number":"PO-KF-109"}) FAILED
  (free-plan limit reached, waiting 5s)
turn 23 | chatcmpl-a89096b6-7f6c-4151-a454-ad7c61d775fb | tool_use | 3120 in, 521 out | get_purchase_order({"po_number":"PO-KF-113"})
  (free-plan limit reached, waiting 8s)
turn 24 | chatcmpl-faab21e2-9b8b-4d97-be20-88d579699021 | tool_use | 3189 in, 707 out | get_goods_receipt({"po_number":"PO-KF-110"})
  (free-plan limit reached, waiting 5s)
turn 25 | chatcmpl-dcfa9f96-462e-411a-a591-f892bdf90e24 | tool_use | 3258 in, 1064 out | get_goods_receipt({"po_number":"PO-KF-113"})
  (free-plan limit reached, waiting 2s)
turn 26 | chatcmpl-bfc3c203-96b0-44cf-bb23-e97a6f89ceb0 | end_turn | 3327 in, 1680 out | final answer

Outcome: finished after 26 turns

INV-KF-1001 | match | qty 40, price 5200 matches PO
INV-KF-1002 | match | qty 20, price 7500 matches PO
INV-KF-1003 | mismatch | unit price 972 vs PO 900 (+8%)
INV-KF-1004 | match | qty & price match PO
INV-KF-1005 | match | price 5020 vs PO 5000 (+0.4%)
INV-KF-1006 | mismatch | billed qty 20 > received 17
INV-KF-1007 | match | qty & price match PO
INV-KF-1008 | match | qty & price match PO
INV-KF-1009 | needs a person | duplicate of earlier invoice INV‑KF‑1008
INV-KF-1010 | needs a person | no goods receipt recorded
INV-KF-1011 | match | qty & price match PO
INV-KF-1013 | match | price 6275 vs PO 6250 (+0.4%)
INV-KF-1014 | match | qty & price match PO
INV-KF-1015 | needs a person | supplier form text, no PO
```
