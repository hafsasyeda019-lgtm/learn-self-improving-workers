# Step 14: Model Selection, Cost and Release Planning

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 14` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

Stockroom will charge per invoice closed, so it needs to know what an invoice costs to close, and how to make that number smaller without making the worker worse. In this step you measure the cost of every part of the job, try smaller and larger models where each fits, add a per-company monthly budget, and plan releases: no new model, prompt or setting reaches customers until the eval says it is at least as good, and every release can be rolled back.

> 🏬 **Stockroom's ask:** Stockroom's price per invoice must leave a healthy margin. Find the cheapest set-up that still meets the accuracy target, cap what any one customer can cost in a month, and never ship a "cheaper" change that quietly makes the worker worse.

> 🎓 **In a class?** This step is part of **class 12 of 20**, with step 15. Open the [class 12 workspace](../docs/classes/class-12.md) for the day's plan and prompts. In class: instructions 1 to 4. At home: instruction 5, the run evidence, the practice questions and `NOTES.md`. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [29.1 Tokens, context windows and why output varies](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/tokens-and-why-output-varies/). Why acceptance is a rate over several runs, not one result.
- [29.2 Thinking and effort](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/thinking-and-effort/). What effort costs, and how a lower effort is proved a saving on the golden set.
- [29.3 Tiers: quality, latency and cost](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/tiers/). Comparing two models on one step by cost per accepted result.
- [29.4 The binding constraint, and writing the justification](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/the-binding-constraint/). The one requirement a cheaper choice must still meet, recorded per step.
- [29.5 Release planning](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/release-planning/). Pinned model ids, migrations, and switching models one step at a time.
- [29.6 Reading a usage report](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/reading-a-usage-report/). Grouping usage by step and finding the cost that dominates.
- [29.7 Caching by how often content changes](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/caching-by-how-often-content-changes/). Where cache breakpoints go, and what breaks the cache.
- [29.8 Realtime or batch](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/realtime-or-batch/). When a batch is cheaper and still on time.
- [29.9 Token budgets, and quantifying a saving](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/token-budgets-and-a-saving/). Budgets per accepted result, and how a saving is written down.
- [21.12 What does each call cost, and how do I pay less?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/tokens-caching-and-what-a-call-costs/). Tokens, caching and the cost of a call.
- [21.13 How do I keep the loop working next month?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/versions-models-and-keys/). Pinning the model, the prompt and the prices.
- [23.5 What stops a run from spending too much?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/a-budget-on-every-run/). A dollar cap on every session.
- [31.10 Build it in order, and count the cost](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/build-it-in-order-and-count-the-cost/). Counting what a worker really costs.

**Official docs:**

- [Choosing a model](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model) and [Models overview](https://platform.claude.com/docs/en/about-claude/models/overview).
- [Pricing](https://platform.claude.com/docs/en/about-claude/pricing), [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) and [Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing).
- [Managed Agents budgets](https://platform.claude.com/docs/en/managed-agents/budgets).
- [Gradual deployments](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/gradual-deployments/) on Cloudflare Workers.

## Why this step matters

An AI-native service earns its margin in this step. The same job can cost ten times more on one set-up than another, and the cheapest set-up is worthless if it closes invoices wrongly. Only the golden set lets you tell a saving from a loss.

## Why this technology in an AI Worker: model routing behind an eval gate

- **What it is.** Choosing a model for each part of the job (the exceptions agent, the subagent, the judge) by its measured accuracy and cost, and releasing a change only when the eval passes.
- **Why an AI Worker uses it.** The worker runs thousands of times a month, so small per-run savings matter, and so do small drops in accuracy.
- **What it solves.** Surprise bills, margins that disappear with growth, and changes that make the worker worse.
- **Alternatives.** One model for everything (simple, often dear), or the cheapest model everywhere (often wrong).

## What you will learn

- Compute the cost per invoice closed, from the trace, for each part of the job
- Compare models for each part on the golden set, by accuracy and cost
- Cut cost with caching, batching and the step 11 rules, and measure each saving
- Add a monthly budget per company, and a clear message when it is reached
- Plan a release: an eval gate, a canary company, a rollback in one step
- Make your own design call (a model for each part), defend it against Claude's challenge, and record who decided what

## What you will build

A `cost` report (`npm run cost`) that reads a week of traces and the runs table and shows the cost per invoice closed, per company, split by part (Workflow, agent, subagent, judge). A `models.yaml` that names the model for each part, and a sweep (`npm run eval:models`) that runs the golden set on each candidate and writes a table of accuracy against cost. A `company_budgets` table and a check before each session. A `RELEASE.md` plan and a `release` script: run the eval, refuse below target, release to a canary company first, compare a week, then release to all, with `rollback` restoring the last release's lock file.

## Key concepts

- **Cost per outcome**: What it costs to close one invoice, the number Stockroom's price rests on.
- **Model routing**: A different model for each part of the job, chosen by measurement.
- **Eval gate**: A release that runs only if the eval meets its target.
- **Canary**: Releasing to one company first, and comparing before releasing to all.
- **Rollback**: Returning to the last release in one step.

## Outline

1. What does an invoice cost to close?
2. Cost by part, from the trace
3. A model for each part
4. Caching and batching, measured
5. A budget per company
6. The release plan
7. Canary and rollback

## Prerequisites

- [Step 13](../step-13-guardrails-and-injection/)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 13 code.**

```text
Copy my step-13 code into step-14-cost-and-release-planning/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers and hosted resources to step 14, create a Neon branch step-14 from step-13, and point everything at it. Run all tests and the eval.
```

**2. Measure the cost.**

```text
Write npm run cost: from the traces and the runs table, compute the cost per invoice closed for each company, split by the Workflow, the agent, the subagent and the judge, with tokens, cache reads and request counts. Use the prices in my versioned prices file. Run it on a week of runs and tell me which part costs most and why.
```

**3. Your design call: a model for each part.** Claude measures the candidates; you choose. Write your choice in the Decisions table and commit it in GitHub Desktop (`step-14: design call`) before you ask Claude to challenge it ([how](../docs/design-calls.md)).

```text
Read Anthropic's choosing-a-model page. Put the model for each part in models.yaml. Then write npm run eval:models, which runs the golden set and the injection set with each candidate model for one part at a time and writes a table of accuracy, failures by cause and cost per invoice. For the agent's triage step, also run the current model at two effort levels (or with extended thinking on and off, if the model doesn't take an effort setting), with max_tokens fixed in code, and add each one's accuracy, cost, output tokens and time per invoice to the table, so I choose the effort on a measurement too. Don't recommend a set-up. I'll choose from the table and record my choice and why in the Decisions table in NOTES.md, marked "Me". Then tell me how my choice could fail, and only then change models.yaml.
```

**4. Budgets per company.**

```text
Add a company_budgets table (monthly dollars, with org_id and forced row-level security) and a check before every session and every Workflow run. When a company reaches its budget, stop new runs, record why, notify the AP manager in the portal, and never start a run on Stockroom's own account instead. Add tests.
```

**5. The release plan.**

```text
Write RELEASE.md and a release script: run the golden set, injection set and cross-tenant suite, refuse below target, apply the new lock file to a canary company first, compare a week of its cost and accuracy with the rest, then release to all. Add a rollback command that restores the previous lock file in one step. Do a real release of the set-up I chose to the Karachi Foods canary, then write eval-report.md and run.md.
```

## Testing targets

- `npm run cost` and `npm run eval:models`
- A company that reaches its budget
- A release to a canary, and a rollback

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Ask me what one closed invoice costs and which part costs most. Then ask me which part I moved to a smaller model, and what proof would make me move it back. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-14.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Thirteen questions, written like the exam's: each says how many answers to choose. The first seven are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other six stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 14` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Meters before breakfast

> Ourika Water and Power serves three towns near Marrakesh, in Morocco. Every night its teams photograph about 900 meters. The phones send all the photos between 5:00 and 5:30 a.m.
>
> An AI worker reads each photo. Its answer is short: the meter's number and five digits. The worker runs at high effort, and most of its output is thinking. Last month the team doubled `max_tokens`. The cost rose, and soon the thinking filled the new limit too. In realtime, a night's photos take 25 minutes in all. The bills are printed at 6:15 a.m., from whatever has been read by then.
>
> The worker also answers complaint letters. Each answer is one request, with the same long rules at the start. About seven letters come in a day, two hours or more apart.
>
> **Constraints**
>
> 1. When the worker can't read a photo, a team visits the meter again. A visit costs 25 dirhams.
> 2. At most 3 meters in 100 may be left unread.
> 3. A letter is answered within ten minutes after it comes in.

**1.** How should the photos be sent to the model? *Choose one.*

- **A.** In a batch at 5:30, and what is left at 6:05 in realtime
- **B.** In two batches, one at 5:15 and the other at 5:30
- **C.** In a batch at 5:30, which is read as soon as it ends
- **D.** In realtime, one request for each photo as it comes in

**2.** The rules are most of each letter's input. Which cache breakpoint should the letter requests have? *Choose one.*

- **A.** A one-hour breakpoint, right after the rules
- **B.** No breakpoint, so the rules cost full price
- **C.** A five-minute breakpoint, right after the rules
- **D.** A one-hour breakpoint, at the end of the letter

**3.** The team ran four set-ups on the same photos, three times each. The table shows the worst run of each.

```text
set-up   model cost per photo   photos left unread
1        0.30 dirhams           0.8 percent
2        0.10 dirhams           1.0 percent
3        0.03 dirhams           1.5 percent
4        0.01 dirhams           2.5 percent
```

Which set-up should read the photos? *Choose one.*

- **A.** Set-up 1
- **B.** Set-up 4
- **C.** Set-up 2
- **D.** Set-up 3

**4.** One photo in 25 now stops at `max_tokens`, with no answer. What should the team try first, on the suite? *Choose one.*

- **A.** A larger model, with the same `max_tokens`
- **B.** A lower effort, with the same `max_tokens`
- **C.** A lower `max_tokens`, so that it thinks less
- **D.** A higher `max_tokens`, with the same effort

#### Case 2: A new form in March

> Lindeby Homes, in Odense, Denmark, manages flats for 30 housing associations. An AI worker writes the letters that renew a lease. It also makes summaries of old leases, which staff read when they have time.
>
> It is the middle of January. From 1 March, the law asks for a new form of letter. Until then, only the old form is valid.
>
> Each association has a monthly budget for the worker. The letters use about a tenth of it, and the summaries use the rest.
>
> The model behind the worker retires on 30 June. A newer one is ready. A move takes the team about four weeks: it compares the results, and then releases the newer model one step at a time.
>
> **Constraints**
>
> 1. If a letter is late or in a form that isn't valid, the lease runs on for a year at the old rent.
> 2. From January to March, when most letters go out, only changes that the law asks for are released.
> 3. Only an association's board can raise its budget, and it meets once a month.

**5.** The prompt for the new form has passed the eval. How should it be released? *Choose one.*

- **A.** Today, to all 30 associations in one step
- **B.** Today to one association, and on 1 March to all 30
- **C.** On 1 March, to all 30 associations in one step
- **D.** On 1 March to one association, and a week later to all

**6.** Some associations reach their budget around the 20th of the month. What should the budget check do? *Choose one.*

- **A.** Stop summaries at 80 percent, and keep the rest for letters
- **B.** Stop the summaries at 100 percent, and let the letters run on
- **C.** Stop every run at 100 percent, and tell the association at once
- **D.** Stop nobody at 100 percent, and share what the others have left

**7.** When should the team begin to release the newer model to the associations? *Choose one.*

- **A.** In mid-June, shortly before the model retires
- **B.** In February, when the results are compared
- **C.** On 1 March, in one release with the new form
- **D.** In April, as soon as the busy months are over

#### Single questions

**8.** A developer tries a smaller model tier on three invoices, sees good answers, and switches the extraction step to it. A week later accuracy has dropped. What should the comparison have been? *Choose one.*

- **A.** A public benchmark for both tiers, which measures general quality more fairly than a handful of invoices.
- **B.** The same three invoices, run five times each, so the result is no longer a single lucky run.
- **C.** A week of production traffic on both tiers, comparing the complaints each one gets from staff.
- **D.** The step's suite cases, several trials each, with only the tier changed and the lowest trials compared.

**9.** An agency's worker bill doubled this month. Its log records each model call's tokens but not which step or client it belonged to. What should the team do first? *Choose one.*

- **A.** Cap each client at last month's spend, so that no single client can double the bill again.
- **B.** Tag each call with its step and company, reconcile with the Console, and divide spend by accepted results.
- **C.** Move every step to the smallest tier, since cutting the price per token is the quickest way to halve any bill.
- **D.** Turn on caching for every request, since cache misses are the most common reason a bill doubles.

**10.** A team made three changes in one month, caching, a smaller tier for one step and a shorter prompt, and reports "costs fell 30 percent". The client asks what each change saved. What should the report have done? *Choose one.*

- **A.** Credited the saving to the smaller tier, which usually saves more than caching or a shorter prompt.
- **B.** Given the total saving only, since the three changes were all made for the same reason.
- **C.** Reported each change as its own measured line against one baseline, in cost per accepted result.
- **D.** Divided the 30 percent equally between the three changes, at 10 percent each, for a simple story.

**11.** A team plans context use for a new model by counting words and multiplying by 1.3, as they did for the old one. Their long requests now hit the context limit sooner than predicted. What should they do? *Choose one.*

- **A.** Count characters instead of words, since characters map to tokens the same way on every model.
- **B.** Ask the model how many tokens a request uses before sending it, and trust its estimate.
- **C.** Count tokens on the model they will use; tokenizers differ between models.
- **D.** Keep the 1.3 rule, but add a 10 percent margin, since tokenizers usually differ only slightly between models.

**12.** A team writes the release gate for moving a step to a new model version. Which TWO belong in the gate? *Choose two.*

- **A.** The step's suite passes on the candidate at the written threshold.
- **B.** The candidate's cost per accepted result, compared with the current model's.
- **C.** The vendor's announced benchmark gain for the new model version.
- **D.** A developer's impression from a dozen chats with the new model version.

**13.** A team released a new prompt to all 40 client companies at once. It broke one client's invoices, and going back took a day of work. What release plan prevents both problems? *Choose one.*

- **A.** Release to every company on a Friday evening, when fewer invoices arrive, and fix any problems over the weekend.
- **B.** Release to one canary company, compare, then widen, keeping the old release for a one-step rollback.
- **C.** Test the prompt more thoroughly on a developer's laptop, so that no release ever needs rolling back.
- **D.** Release to every company behind one global switch, and turn it off if any client's error rate rises.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. D.** Realtime ends before 6:00. A batch may need an hour or more, and the bills are printed 45 minutes after the last photo. (A) is a good plan when the realtime part fits before the deadline. Here a full night needs 25 minutes, and only 10 are left. (B) gives the first photos a little more time, but neither batch is sure to end by 6:15. (C) costs half as much, and is right for work that is needed hours later. Here it may end after 6:15. *Domain 2, Messages API Mechanics. Read:* [29.8 Realtime or batch: "When do you use realtime, and when a batch?"](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/realtime-or-batch/#when-do-you-use-realtime-and-when-a-batch)

**2. B.** The letters come two hours or more apart, so every entry is gone before the next letter. A cache write costs more than normal input, and here nothing would ever read it. The letters can't be saved up either (constraint 3). (A) helps when the gaps are between five minutes and an hour. Here they are longer. (C) is right for requests that follow each other closely. Here it pays for a write each time and never gets a read. (D) has the same fault, and it also stores a letter that no other request repeats. *Domain 5, Cost Diagnosis and Optimization. Read:* [29.7 Caching by how often content changes: "When does the one-hour cache pay?"](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/caching-by-how-often-content-changes/#when-does-the-one-hour-cache-pay)

**3. C.** Add the visits to the price of the model (constraint 1). For each photo, set-up 2 costs 0.10 + 0.25 = 0.35 dirhams, and no other set-up costs less in all. (A) leaves the fewest meters unread, but it costs 0.30 + 0.20 = 0.50 dirhams. (B) is the cheapest one that meets the target of constraint 2, which is often the right test. With the visits it costs 0.01 + 0.625 = 0.635 dirhams. (D) looks like a good middle, but it costs 0.03 + 0.375 = 0.405 dirhams. *Domain 5, Model Tier Selection and Release Planning. Read:* [29.3 Tiers: quality, latency and cost: "How do you compare two tiers on one step?"](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/tiers/#how-do-you-compare-two-tiers-on-one-step)

**4. B.** The answer is only a number and five digits, and thinking fills the output. So the worker thinks too much about an easy photo, and more room has already led to more thinking. (A) changes much more than one setting, and nothing shows that the photos are too hard. (C) doesn't make a model think less. It only cuts more answers off. (D) is right when a long answer needs the room. Here the team has tried it, and it paid for still more thinking about five digits. *Domain 5, Generation Mechanics and Model Options. Read:* [29.2 Thinking and effort: "What do you do when an answer stops at `max_tokens`?"](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/thinking-and-effort/#what-do-you-do-when-an-answer-stops-at-max_tokens)

**5. C.** The new form is not valid one day earlier, and the old form is not valid one day later. Any other plan sends letters that don't count (constraint 1). (A) sends all the letters of January and February in the wrong form. (B) is the usual careful start with one customer. Here that association would send letters in a form that isn't valid yet. (D) is a canary too, but 29 associations would send the old form for a week in which it no longer counts. *Domain 5, Model Tier Selection and Release Planning. Read:* [29.5 Release planning: "How do you switch to a new model?"](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/release-planning/#how-do-you-switch-to-a-new-model)

**6. A.** The letters need a tenth of the budget, so the last fifth is enough for them. A letter that waits for the board can cost a year's rent rise (constraints 1 and 3). (B) saves the letters, but they then run with no limit that the board has agreed to. (C) is the usual rule, and it is right when somebody can raise the budget soon. Here letters would wait for weeks. (D) lets one association spend money that belongs to another. *Domain 5, Cost Diagnosis and Optimization. Read:* [29.9 Token budgets, and quantifying a saving: "Why set a budget per accepted result?"](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/token-budgets-and-a-saving/#why-set-a-budget-per-accepted-result)

**7. D.** The law doesn't ask for a new model, so its release waits until April (constraint 2). The team can compare the results before that, and April still leaves far more than four weeks before 30 June. (A) leaves two weeks for work that takes four, and no old model to go back to. (B) is a good habit, because it leaves the most time. Here it changes the letters in the months when a mistake costs most, and constraint 2 forbids it. (C) puts two changes together, so nobody could say which one caused a fault. *Domain 5, Model Tier Selection and Release Planning. Read:* [29.5 Release planning: "How long does a model id last?"](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/release-planning/#how-long-does-a-model-id-last)

**8. D.** Compare tiers on one step's suite cases, with only the tier changed; keep a candidate only if its lowest trial matches the current model's. (A) measures someone else's tasks, not this step's; (B) still a tiny sample that says nothing about the rest of the cases; (C) tests on real customers and measures complaints, not accuracy. *Domain 5, Model Tier Selection and Release Planning. Read:* [29.3 Tiers: quality, latency and cost](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/tiers/)

**9. B.** Tag every model call with its step and company, reconcile with the Console, and divide each step's spend by its accepted results. (A) limits the bill without finding what drove it; (C) acts before the cost driver is known, and may cut quality where it matters; (D) guesses the driver instead of finding it. *Domain 5, Cost Diagnosis and Optimization. Read:* [29.6 Reading a usage report](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/reading-a-usage-report/)

**10. C.** Judge each step by its cost per accepted result, and report each change as its own measured line against one baseline. (A) assigns the saving by assumption, not measurement; (B) hides which change saved money and which may have cost quality; (D) invents a split with no measurement behind it. *Domain 5, Cost Diagnosis and Optimization. Read:* [29.9 Token budgets, and quantifying a saving](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/token-budgets-and-a-saving/)

**11. C.** Count tokens on the model you will use, and judge any change over many runs. (A) no fixed ratio holds across models; (B) the model can't count its own tokens reliably; the API can; (D) guesses a margin instead of measuring the real count. *Domain 5, Generation Mechanics and Model Options. Read:* [29.1 Tokens, context windows and why output varies](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/tokens-and-why-output-varies/)

**12. A, B.** Plan for behaviour change across releases with regression evaluations, and compare cost per accepted result step by step. (C) measures general tasks, not this step's job; (D) an impression is not a measurement the gate can apply. *Domain 5, Model Tier Selection and Release Planning. Read:* [29.5 Release planning](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/release-planning/)

**13. B.** A canary limits a bad release to one company, and keeping the previous release makes going back one step. (A) still reaches every company, just at a quieter time; (C) no test removes the need for a rollback; (D) makes going back quick, but only after the bad release has reached every company. *Domain 5, Model Tier Selection and Release Planning. Read:* [29.5 Release planning](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/release-planning/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-14-cost-and-release-planning/` and pushed to your fork
- [ ] No secrets are committed
- [ ] NOTES.md states your cost per invoice closed, per company, before and after this step
- [ ] `eval-report.md` has the model table, including the triage step at two effort levels (or thinking on and off), and your chosen set-up meets the accuracy target
- [ ] A company that reaches its monthly budget gets no new runs, and the manager is told
- [ ] The release script refuses a set-up below target, releases to a canary first, and rolls back in one step
- [ ] Tenant isolation: budgets and costs are per company, and one company's spend can never be billed to another
- [ ] `run.md` and `trace.png` show a run on the released set-up
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-14-done` and pushed

## References

- [Pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- [Chapter 29. Model Selection, Cost and Release Planning](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/)

---

← [Step 13: Guardrails and Prompt Injection](../step-13-guardrails-and-injection/) · [Roadmap](../README.md#roadmap) · [Step 15: Invoices as Files](../step-15-files-in/) →
