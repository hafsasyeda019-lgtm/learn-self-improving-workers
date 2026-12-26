# Step 08 notes: Golden Sets, Judges and Failure Modes

Resources: Neon branch step-08. Nothing is deployed yet.
Model: openai/gpt-oss-120b on Groq's free plan, run by my own host and not by Claude Managed Agents
Route: On my own
Hours:

## What I built and how to run it

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| The release target (design call) | For the repeats: A: each risky case runs 5 times, with 0 mistakes. B: 3 times, with 0 mistakes. | Me | I choose A. A wrong bill sent for payment: 0 of 100, this risk is never accepted. A good bill held for a person: up to 5 of 100, because some extra checking is acceptable. Each risky case runs 5 times with 0 mistakes. If a wrong bill is approved for payment in even one run, the case fails. In financial decisions a false approval is the biggest risk, so I keep zero tolerance. 5 runs test consistency better than 3. | |
| 26 December 2026: the second copy of a bill (my match rule from step 01 stays) | A: a mismatch, the whole bill is too much. B: needs a person, my rule until now. | Me: B | | |
| 26 December 2026: a bill whose total is wrong only by rounding (Rs 0.50) | A: needs a person. B: a match, with a rule for how small a difference is fine. | Me | It is a match only if rounding to the nearest rupee is allowed. My rule does not say so, so a person looks. | A clear rounding rule |
| 26 December 2026: how the eval runs | A: free. It runs in parts over about 3 days and saves each answer. On each push, CI marks the saved answers, and it fails if the worker's instructions, tools or model have changed since. B: Groq's paid plan. (Both were suggested to me.) This differs from the step's text, which runs the worker live on every push. | A suggestion I accepted | It stays free: one full eval needs about 230 requests and Groq's free limit is 100 a day | |
| 26 December 2026: how the 12 sealed cases were made | A: I invent each bill. B: a form makes up random bills in my browser, and I decide each answer. (B was suggested to me.) | A suggestion I accepted | It was easier for me, and nobody else has seen the cases. I answered first. Then the form compared my answers with my written match rule, and I corrected 2 cases | |

## Practice

## Reflection
