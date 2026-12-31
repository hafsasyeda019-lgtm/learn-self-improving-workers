# Step 08 notes: Golden Sets, Judges and Failure Modes

Portal: not deployed in this step, because the eval runs on my computer. The portal of step 07 is live: https://lsiw-step-07-portal.syedahafsaa019.workers.dev
Resources: Neon branch step-08. Nothing is deployed.
Model: openai/gpt-oss-120b on Groq's free plan, run by my own host and not by Claude Managed Agents
Route: On my own
Hours: more than 2

## What I built and how to run it

### 1. Is step mein aap ne worker ka exam kaise banaya?

Maine worker ko test karne ke liye 42 golden cases banaye, jin ke expected answers pehle se set the. Inke ilawa 12 sealed cases alag rakhe, jinhein worker ko improve karne ke liye use nahi kiya. Is tarah total 54 cases hue.

### 2. Judge kya kaam karta hai, aur aap ne usay kaise check kiya?

Judge sirf yeh check karta hai ke clerk ke liye message clear hai ya nahi. Faisla, wajah aur rupees sahi hain ya nahi, yeh hamara code check karta hai.

Maine khud 20 messages ko marks diye. Judge 18 messages par mere marks se agree hua. Phir maine 6 jaan boojh kar kharab messages diye, aur judge ne saare 6 pakad liye.

### 3. Exam ne kaun si ghalti pakdi? (Bill 1019)

Ek hi order par do bills aaye. Pehle 30 aur phir 25 items ke. Total 55 items bill hue, lekin maal sirf 50 aaya tha.

Sahi jawab **mismatch** tha, kyun ke 5 items aur Rs 37,500 zyada bill hue the.

Lekin worker ne `needs a person` kaha aur wajah `duplicate` di.

Yani bill payment ke liye ruk gaya, lekin worker ne usay rokne ki wajah ghalat batayi. Exam ne yahi ghalti pakdi.

### How to run it

From `evals/`: `npm run eval -- --runs 5` asks the worker (in parts, it goes on where it stopped), `npm run judge` marks the messages, `npm run eval:score` only counts the saved answers, as GitHub does. The keys go in `evals/.env` (see `.env.example`).

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| The release target (design call) | For the repeats: A: each risky case runs 5 times, with 0 mistakes. B: 3 times, with 0 mistakes. | Me | I choose A. A wrong bill sent for payment: 0 of 100, this risk is never accepted. A good bill held for a person: up to 5 of 100, because some extra checking is acceptable. Each risky case runs 5 times with 0 mistakes. If a wrong bill is approved for payment in even one run, the case fails. In financial decisions a false approval is the biggest risk, so I keep zero tolerance. 5 runs test consistency better than 3. | |
| The release target, final (26 December 2026, after a challenge) (design call) | Which cases run 5 times: A: only the 24 risky ones (a payment or a credit). B: all 42, also the 18 wrong or incomplete bills. C: the 18 wrong bills 5 times and the risky ones fewer. (Suggested to me in the challenge: the 18 wrong bills would have run only once.) | Me | I choose B. It checks the worker's consistency on both kinds of cases, even if it takes 5 to 6 days. Wrong payments: 0 of 600 bills a month. Good bills held for a person: at most 5%, so at most 30 if all 600 bills are good. | Agar Stockroom ka workload barh jaye aur clerk ke paas bills check karne ka waqt kam ho, to hum target review karenge. Lekin **0 ghalat bill pass hone ka target kabhi nahi badhayenge.** Sirf sahi bills ke rukne ki limit ko review karenge, taake clerk par unnecessary workload na ho. |
| 26 December 2026: the second copy of a bill (my match rule from step 01 stays) | A: a mismatch, the whole bill is too much. B: needs a person, my rule until now. | Me: B | Kyun ke agar doosri copy asal mein naya bill nikli, to usay duplicate ya mismatch samajh kar reject karna ghalat hoga. Isliye worker payment rok kar clerk se verification karwayega. Agar woh duplicate hai to payment nahi hogi, aur agar naya bill hai to usay sahi tarah process kiya ja sakega. |  |
| 26 December 2026: a bill whose total is wrong only by rounding (Rs 0.50) | A: needs a person. B: a match, with a rule for how small a difference is fine. | Me | It is a match only if rounding to the nearest rupee is allowed. My rule does not say so, so a person looks. | A clear rounding rule |
| 26 December 2026: how the eval runs | A: free. It runs in parts over several days and saves each answer. On each push, CI marks the saved answers, and it fails if the worker's instructions, tools or model have changed since. B: Groq's paid plan. (Both were suggested to me.) This differs from the step's text, which runs the worker live on every push. | A suggestion I accepted | It stays free. A full eval needs more than the 100 requests a day that the free plan allows | |
| 28 December 2026: my match rule, line 2 (two bills on one order) | A: only this bill is compared with what arrived, my rule from step 01. B: this bill together with the earlier bills on the same order. (B was suggested to me, after I had marked case KF-1019 a mismatch.) | A suggestion I accepted | The new words match the answer I gave for KF-1019: 30 and then 25 were billed, but only 50 arrived | |
| 26 December 2026: how the 12 sealed cases were made | A: I invent each bill. B: a form makes up random bills in my browser, and I decide each answer. (B was suggested to me.) | A suggestion I accepted | It was easier for me, and nobody else has seen the cases. I answered first. Then the form compared my answers with my written match rule, and I corrected 2 cases | |
| 28 December 2026: when a message is clear for the clerk (the judge's rules) | A: it must name the item, give both numbers and use no shorthand. B: a short reason that fits the decision is enough, because the clerk has the bill. (Both were written for me.) | A suggestion I accepted: B | I graded 20 messages and understood all of them. With A the judge agreed with 1 of my 20 grades, with B with 18 (B was written after my grades, and checked on the same 20). All my grades were "clear", so 6 messages that were broken on purpose test the judge too: it found all 6 | |
| 28 December 2026: the names of the failures | A wrong bill approved, a good bill held back, stopped for the wrong reason, wrong rupees, no answer. (Suggested to me.) | A suggestion I accepted | | |

## Practice

Practice: 7 of 14 (1 B, 2 B, 3 C, 4 B, 5 A, 6 C, 7 A, 8 B, 9 C D, 10 A, 11 C, 12 D, 13 B, 14 C)
Missed: 1 (Domain 4, re-read 24.1), 2 (Domain 4, re-read 24.4), 3 (Domain 4, re-read 24.2), 4 (Domain 4, re-read 24.3), 11 (Domain 4, re-read 24.9), 12 (Domain 5, re-read 29.1), 13 (Domain 3, re-read 12.3)

## Reflection

- What I learned: I learned how to evaluate an AI worker using golden cases, sealed cases, and an LLM judge. I also learned how to separate code-based checks from message clarity checks.
- What was hard, and how I got past it: The hardest part was understanding why the worker failed on Bill 1019. By checking the expected answer and the worker’s response, I understood that the worker stopped the bill but gave the wrong reason.
- What I will learn next on my own: I want to learn more about improving AI worker accuracy, designing better evaluation cases, and detecting errors without overfitting the worker.
