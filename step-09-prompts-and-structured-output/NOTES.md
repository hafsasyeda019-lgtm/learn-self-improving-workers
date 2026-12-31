# Step 09 notes: Prompts and Structured Output

Portal: not deployed in this step so far
Resources: none yet
Model: openai/gpt-oss-120b on Groq's free plan, run by my own host and not by Claude Managed Agents
Route: On my own
Hours:

## What I built and how to run it

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| 31 December 2026: the reason codes (design call) | Pehla tareeqa: Main 11 codes hi rakhunga, taake har invoice ka exact masla pata chal sake. Doosra tareeqa: Main codes ko 3 categories mein rakhunga: `match`, `mismatch` aur `needs_person`, taake system simple ho jaye. | Me | Main pehla tareeqa chununga, kyun ke detailed codes se clerk ko masla samajhne aur sahi decision lene mein asani hogi. | |
| 31 December 2026: when the worker must say needs a person (design call) | | Me | Agar bill ki details clear na hon, order ya receipt missing ho, ya duplicate bill mile, to worker khud faisla na kare. Agar koi confusion ho ya zaroori information missing ho, to `needs a person` keh kar clerk se pooche. Worker ko sirf tab bill pass karna chahiye jab sab details confirm hon. | |

## Practice

## Reflection
