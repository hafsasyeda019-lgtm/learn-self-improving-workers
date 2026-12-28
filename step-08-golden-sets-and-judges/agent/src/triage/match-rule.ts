// The learner's own design call, from the Decisions table in NOTES.md.
// To change the rule, add a dated row there first, then change it here and in agent.yaml.
// A test fails when the two differ.
export const MAX_PRICE_RISE_PERCENT = 0.5;
export const MAX_EXTRA_RUPEES = 5000;

export const MATCH_RULE = `Check each invoice in this order and use the first label that fits:
1. needs a person: the invoice came on the supplier's own form (it has form_text), or it has no purchase order,
   or no goods receipt is recorded, or it is the later copy of another open invoice (same supplier, purchase order,
   lines and total). Only the later copy gets this label. Check the earlier one normally.
2. mismatch: a billed quantity, together with the earlier bills on the same order, is more than the quantity received.
   Start the reason with "missing carton".
3. mismatch: a unit price is more than ${MAX_PRICE_RISE_PERCENT}% above the purchase order's unit price.
4. mismatch: the total extra on the bill is more than Rs ${MAX_EXTRA_RUPEES}.
   Total extra = the sum over all lines of (invoice unit price - purchase order unit price) x billed quantity.
5. match: the items, quantities and prices agree, or the price is higher but within both limits above.
6. needs a person: anything else.`;
