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
| 31 December 2026: the reason codes, final (after a challenge) (design call) | A: the 11 codes as they are. B: 3 categories. C: the 11 codes and one new code, `unclear_item`. (Suggested to me in the challenge: an "anything else" code, fewer codes by joining similar ones, two codes on one bill. The question was what happens to a bill that no code fits.) | Me: C, 12 codes | Agar item ka naam adhoora ho aur uski pehchan na ho sake, to worker `needs a person` kahega. Is tarah worker galat code dene ya andaza lagane ke bajaye clerk se confirmation lega. | |

## Practice

## Reflection
