# Step 01 notes: The Agent Loop by Hand

Model: openai/gpt-oss-120b on Groq's free plan (zero-cost route)
Route: On my own
Hours: total ___

## What I built and how to run it

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| What counts as a match (design call) | 1) Only accept bills when price and quantity match exactly. 2) Allow small price differences and send major mismatches for review. I choose: Allow small price differences within an approved limit. If any carton is missing, mark it as a mismatch. A person must decide on missing goods or differences beyond the limit. | Me | This saves time while preventing incorrect payments. | If the company changes its policy or the owner approves a different tolerance limit. |

## My loop's three decisions

- Which tools run:
- What is kept:
- When to stop:

## Practice

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
