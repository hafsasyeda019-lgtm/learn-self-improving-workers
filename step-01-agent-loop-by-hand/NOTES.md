# Step 01 notes: The Agent Loop by Hand

Model: openai/gpt-oss-120b on Groq's free plan (zero-cost route)
Route: On my own
Hours: total about 1 (a little over 1 hour)

## What I built and how to run it

I built a small AI worker that checks supplier invoices for a company.

How to run it (these steps were written by Claude):

1. Put a Groq key in `.env` at the root of the repo, as `GROQ_API_KEY`.
2. In a terminal, open `step-01-agent-loop-by-hand/worker` and run `npm install`.
3. Run `npm run triage -- --company karachi-foods` (or `lahore-traders`). One run uses about 73,000 tokens.
4. Run `npm test` and `npm run typecheck` for the checks. They need no key.

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| What counts as a match (design call) | 1) Only accept bills when price and quantity match exactly. 2) Allow small price differences and send major mismatches for review. I choose: Allow small price differences within an approved limit. If any carton is missing, mark it as a mismatch. A person must decide on missing goods or differences beyond the limit. | Me | This saves time while preventing incorrect payments. | If the company changes its policy or the owner approves a different tolerance limit. |
| 23 December 2026: what counts as a match, final choice after Claude's challenge (design call) | A percentage limit; a rupee limit; both together; accept a bill only for what arrived. I choose: A price up to 0.5% above the purchase order is still a match, as long as the total extra on the bill is Rs 5,000 or less. Beyond either limit it is a mismatch. A missing carton is also a mismatch, with "missing carton" as the reason. A person then decides what to do with the mismatches. | Me | A slight difference is okay, but not on a huge bill. | If the company changes its policy or the owner approves a different tolerance limit. |
| Cases my rule doesn't cover: the second copy of an invoice sent twice, no goods receipt, a credit on the supplier's own form, anything else | Needs a person | Claude's suggestion I accepted | The worker never guesses | |
| Check the price and quantity limits in code too, not only in the AI's instructions | Instructions only; instructions plus a code check | Claude's suggestion I accepted | The model missed the Rs 5,000 limit in the real run. | |

## My loop's three decisions

- Which tools run: The code runs the tool the model asks for. If we haven't built a tool, it can't run, so no money is paid. (In `loop.ts`, at `runOneTool`.)
- What is kept: All the earlier messages. Without them it will not work as we expected, and it could make a mistake. (In `loop.ts`, at `messages.push`.)
- When to stop: The loop stops when the label is `end_turn`. If the label is `max_tokens`, we should not trust the report, because the information is incomplete. (In `loop.ts`, at `switch (reply.stopReason)`.)

## Practice

Practice: 11 of 13 (1 C, 2 C, 3 A D, 4 D, 5 A, 6 B, 7 C, 8 D, 9 C, 10 A, 11 B, 12 D, 13 D)
Missed: 2 (Domain 2, re-read 21.4), 13 (Domain 2, re-read 21.4)

## Reflection

- What I learned: I learned about tools: how to read them, how to understand them and how the tool system works.
- What was hard, and how I got past it: The answers about tools were difficult, but I got past it by understanding them.
- What I will learn next on my own: I will try to read and understand tools on my own.
