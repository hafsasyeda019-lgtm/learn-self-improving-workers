# Step 08: Golden Sets, Judges and Failure Modes

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 08` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

"It looked right" is not a measure. In this step you measure the AP worker: a golden set of invoices whose right answer a person has checked, code checks for everything code can decide, a model judge for what it can't, checked against a person's own grades before you trust it, and a name for every failure by its cause. The eval runs in CI, and from now on no change to the worker is accepted without its report.

> 🏬 **Stockroom's ask:** Stockroom will sell closed invoices and stand behind each one. Before it signs a customer, it needs a number for how often the worker is right, which mistakes it makes, and proof that a change doesn't make it worse.

> 🎓 **In a class?** This step is part of **class 7 of 20**. Open the [class 7 workspace](../docs/classes/class-07.md) for the day's plan and prompts. In class: instructions 1 to 4. At home: instructions 5 and 6, the run evidence, the practice questions and `NOTES.md`. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [24.1 From a quality goal to a measure](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/from-a-quality-goal-to-a-measure/). Turning what the AP expert says about quality into a check, a set of cases and a number.
- [24.2 Golden sets, written with the expert](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/golden-sets/). Which cases belong in the set, who may write one, and where the set lives.
- [24.3 Behavioral checks and regression tests in CI](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/checks-and-regression-tests-in-ci/). What code can check on every pull request, and why code stays the gate.
- [24.4 LLM-as-judge: a rubric and a separate model](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/llm-as-judge/). A second model for what code can't check, and why its mark is never the gate.
- [24.5 Calibrating the judge against human labels](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/calibrating-the-judge/). Measuring the judge against a person's marks before its marks count.
- [24.6 Metrics you can defend](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/metrics-you-can-defend/). What the eval's number must carry before anyone can trust it.
- [24.7 Naming the failure](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/naming-the-failure/). Six names for a failed answer, read from its trace.
- [24.8 Integration layer or model output](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/integration-layer-or-model-output/). Telling a fault in your code from a fault in what the model wrote.
- [24.9 Recovering by cause, not symptom](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/recovering-by-cause/). Fixing the cause, rerunning the whole set, and keeping the failure as a new case.
- [22.6 What ends a run, and is its answer good enough?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/what-counts-as-done/). An acceptance check is a different thing from a limit.
- [23.16 Who checks the work when nobody is watching?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/loops-check-feedback-and-stop/). A check by code, before a person.
- [31.6 From proposal to trusted lesson](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-proposal-to-trusted-lesson/). The golden set as the regression run every lesson must pass, which you build in step 19.
- [Chapter 31 reference: How do you know it works?](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/#how-do-you-know-it-works). What to compare, how to keep it fair, and what to measure.

**Official docs:**

- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests). Code-graded, model-graded and human-graded evals.
- [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents). Anthropic's guide to evaluating agents.
- [Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing). Running a whole eval at lower cost.

## Why this step matters

Everything after this step changes the worker: new prompts, new context, new architecture, guardrails, cheaper models and, in steps 17 to 19, lessons it learns by itself. Each change needs a fixed set of cases to prove it helped and broke nothing. Without a golden set, a self-improving worker is just a worker that changes.

## Why this technology in an AI Worker: a golden set with a checked judge

- **What it is.** A fixed set of cases, each with the answer a person checked, scored by code where code can decide and by a model judge where it can't.
- **Why an AI Worker uses it.** A worker's quality is a rate across many cases, not one good demo, and it moves every time the worker changes.
- **What it solves.** Changes that feel better but are worse, and a judge that agrees with itself rather than with your client.
- **Alternatives.** Hand review of each run (doesn't scale), production metrics alone (too late), or an eval platform (fine, but keep your cases and grades in your repo).

## What you will learn

- Build a golden set from real-looking cases, with the right answer checked by a person
- Score what code can decide (match, mismatch, the reason code, the amount) with code
- Use a model judge for the rest, and check it against a person's grades before trusting it
- Name each failure by its cause, and count failures by name
- Keep a sealed holdout set that nothing is ever tuned on, so a better score means the worker generalises, not that it learned the test
- Run high-risk cases more than once, because the same case can pass once and fail the next time
- Run the eval in CI and fail the build when it falls below its target
- Make your own design call (the release target), defend it against Claude's challenge, and record who decided what

## What you will build

`step-08-golden-sets-and-judges/evals/`: a golden set of at least 40 invoice cases across both companies (every planted problem from step 1, plus new ones), each with its expected decision, reason code and notes, checked and signed off by you in `golden/README.md`, plus a sealed **holdout set** of at least 12 more cases in `evals/holdout/`, which no prompt, lesson or fix is ever developed against. `npm run eval` runs the worker on each case on a fresh Neon branch, scores decisions and amounts by code, scores the clarity of the reason sent to the clerk with a judge whose agreement with your own grades on 20 cases is reported, runs each high-risk case (one that marks an invoice ready to pay or applies a credit) several times, and writes `eval-report.md`: accuracy per decision, the pass rate of each high-risk case, failures by named cause, cost per case, and the holdout score reported on its own. A CI workflow runs it on each push and fails below your target.

## Key concepts

- **Golden set**: Cases with an answer a person checked, kept fixed so runs can be compared.
- **Code check**: A score that code decides, such as "the decision is mismatch and the reason is price".
- **Model judge**: A model that grades what code can't, trusted only as far as it agrees with people.
- **Judge agreement**: How often the judge's grade matches a person's on the same cases.
- **Holdout set**: Checked cases kept apart from all development work, run only to report a score, so improvement is measured on work the worker was never tuned on.
- **Repeated run**: The same case run several times, because a model's answer can change from run to run; a high-risk case is judged by its pass rate.
- **Failure mode**: A named cause of failure, such as "matched the wrong purchase order" or "missed a duplicate".

## Outline

1. Why "it looked right" isn't a measure
2. Choosing the cases
3. Checking the answers yourself
4. Scoring by code
5. A judge, checked against you
6. Naming every failure
7. The eval in CI

## Prerequisites

- [Step 7](../step-07-schedules-webhooks-and-loops/)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 7 code.**

```text
Copy my step-07 code into step-08-golden-sets-and-judges/, skipping README.md, NOTES.md, run.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers and hosted resources to step 8, create a Neon branch step-08 from step-07, and point everything at it. Run all tests.
```

**2. Plan the golden set.**

```text
Read the Anthropic evals docs and the Chapter 31 reference section "How do you know it works?". Plan a golden set of at least 40 AP cases across both companies: every planted problem from step 1, normal matches, and harder cases (a partial delivery, a credit on a supplier's own form, a currency rounding difference). For each case, plan what code can score and what needs a judge. Wait for my approval.
```

**3. Build the cases, then I check them.**

```text
Write the cases in evals/golden/ with seed data, the expected decision, reason code and amount, and a short note. Then list them for me one by one so I can confirm or correct each answer, and record my sign-off in evals/golden/README.md. Don't mark any case checked that I didn't confirm. Then do the same for at least 12 holdout cases in evals/holdout/, which I write and check separately. Holdout cases are never shown to you or used to change a prompt, a tool or a lesson: from now on the eval reads them only to report a separate holdout score, and nothing that writes the worker's prompts or memory may read that folder.
```

**4. Score by code and by a checked judge.**

```text
Write npm run eval: it seeds each case on a fresh Neon branch, runs the worker, and scores the decision, reason code and amount by code. For the clarity of the message to the clerk, add a model judge with a written rubric. Then show me 20 of the clerk messages, take my own grades, and report the judge's agreement with me. If agreement is below 80 percent, improve the rubric with me and check again.
```

**5. Your design call: the release target.** The rail: the eval runs in CI, and a release below target is refused. Yours: the targets. Paying a wrong invoice costs Stockroom far more than holding a right one for a person, so one accuracy number may not be enough. Set a target for each decision, and say which mistakes must never happen at all. A model can answer the same case differently from one run to the next, so also decide how many times each high-risk case runs and how many failures among those runs, if any, you accept. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-08: design call`) before you ask Claude, so your history shows you decided first ([how](../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on the release target in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me how many wrongly paid invoices a month my targets allow at Karachi Foods' volume, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**6. Name the failures and report.**

```text
Give every failure a named cause from a short list we agree on. Run each high-risk case the number of times my design call sets. Write eval-report.md: accuracy per decision, the pass rate of each high-risk case, failures by cause with one example each, judge agreement, cost per case and total, and the holdout score on its own line, with no holdout case's details. Use the Batch API where it lowers the cost. Then add a CI workflow that runs the eval on push with a test key from repository secrets, and fails below the targets from my design call, kept in evals/target.json. Add a secret scan to the same workflow (for example, gitleaks) that fails the build if any committed file holds a key, a token or a connection string.
```

## Testing targets

- `npm run eval`, locally and in CI
- Judge agreement with your own grades
- The holdout score, reported apart from the development score
- The pass rate of each high-risk case over repeated runs

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Ask me why I should trust my judge, and what I compared it with. Then pick one failure from my evals and ask me for its cause, not its symptom. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-08.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Fourteen questions, written like the exam's: each says how many answers to choose. The first seven are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other seven stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 8` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Letters to the heart clinic

> Fundy Heart Clinic in Halifax, Canada, gets about 70 referral letters a day from family doctors. An AI worker marks each letter as urgent or normal. It also names the department, which it chooses from a list of departments. The clinic's code puts this list into every request, from the file `departments.json`.
>
> For about eight letters a day, the worker drafts a note to the patient. A nurse reads and corrects each note before it is sent.
>
> The team is building a golden set of 40 letters. Two heart doctors, Dr. Roy and Dr. Singh, wrote the labels before any run. They don't always agree on what is urgent. In September the clinic made Dr. Roy's list of urgent signs its written rule.
>
> **Constraints**
>
> 1. A nurse reads every letter that is marked normal within an hour, and can change the mark and the department.
> 2. A letter that is marked urgent isn't read again. The clinic's code gives this patient the next free place, and another patient loses it.

**1.** The team sets a separate target for each kind of mistake. Which kind should have the strictest one? *Choose one.*

- **A.** A note to a patient that isn't clear
- **B.** An urgent letter that is marked normal
- **C.** A normal letter with a wrong department
- **D.** A normal letter that is marked urgent

**2.** The team also wants to know how clear the notes to patients are. What is the best way to measure it? *Choose one.*

- **A.** Let a doctor mark ten of the notes every month
- **B.** Let a second model mark each note with a rubric
- **C.** Let the nurse give each note a mark while reading it
- **D.** Let code check each note's length and its words

**3.** For six letters about dizziness, the two doctors gave different labels. Which label should the golden set hold? *Choose one.*

- **A.** The label that Dr. Roy gave to each letter
- **B.** Both labels, with either counted as right
- **C.** The label of a third doctor, who reads all six
- **D.** No label, until the two doctors agree

**4.** A pull request adds one entry to `departments.json`. It changes no code, no prompt file and no model. What should CI run? *Choose one.*

- **A.** The letters for the new department, with live calls
- **B.** A test that the file is valid and has no double entries
- **C.** The whole golden set, on the answers recorded last time
- **D.** The whole golden set, with live calls to the model

#### Case 2: Returned parts in Surabaya

> Roda Timur sells motorcycle parts in Surabaya, Indonesia. About 300 parts come back each month. Its AI worker does two jobs for the returns desk.
>
> The first job is to name the part from the customer's words. The worker runs three times on each return, and the desk sees all three answers. A member of staff, with the part in their hand, picks the right one. They can see at once which answer is right.
>
> The second job is to decide on the money: refund or refuse. The code writes the customer type into the request, and the worker applies the time limit. Until now, two members of staff have decided every return together, and each decision is stored with its reason. It is now the end of November.
>
> **Constraints**
>
> 1. Since 1 August, a workshop may return a part within 90 days, and a private customer within 30 days. Before that, the limit was 30 days for everyone.
> 2. Customer numbers from 7000 up belong to workshops. All lower numbers belong to private customers.

**5.** Each golden case for the first job also runs three times. When should a case count as passed? *Choose one.*

- **A.** When at least one of the three answers is right
- **B.** When all three of the answers are right
- **C.** When the first of the three answers is right
- **D.** When two or more of the answers are right

**6.** The team needs 60 more cases for the second job by tomorrow. Wulan, who knows the rules best, has one hour. Where should the cases come from? *Choose one.*

- **A.** Real returns since August, with the worker's decisions
- **B.** Real returns since January, with the staff's decisions
- **C.** Real returns since August, with the staff's decisions
- **D.** New cases written by a model, with Wulan's labels

**7.** A golden case for the second job fails.

```text
return date    2026-10-20
label          refund

request        customer_number: 7208
               customer_type: private
               limits: workshop 90 days, private 30 days
tool result    get_order -> 200, bought: 2026-09-02
answer         refuse, reason: TOO_LATE
```

Where should the team make the correction? *Choose one.*

- **A.** In the code that sets the customer type
- **B.** In the prompt line about the time limits
- **C.** In the tool that returns the date of the order
- **D.** In the label of this case in the golden set

#### Single questions

**8.** An LLM judge agrees with a claims expert on 94 percent of 200 held-out answers. Split by the expert's marks, it agrees on 98 percent of her passes but only 40 percent of her fails. What does this mean, and what should the team do? *Choose one.*

- **A.** The expert is too strict on fails; ask her to re-mark the failed answers so they agree with the judge.
- **B.** The judge misses most real failures: fix the rubric from her reasons, and report passes and fails apart.
- **C.** The judge is good enough, since 94 percent agreement is well above the usual target for a production judge.
- **D.** The held-out set is too small; add 1,000 more answers so the overall figure becomes more precise.

**9.** A procurement worker returns a JSON decision and a short note to the clerk for each invoice. Which TWO properties should be checked by code rather than by an LLM judge? *Choose two.*

- **A.** Whether the note's explanation would convince a sceptical supplier.
- **B.** Whether the note to the clerk is clear and polite enough to send as written.
- **C.** The output parses against the schema, and its decision is one of the allowed values.
- **D.** The purchase order number it cites appears in that run's tool results.

**10.** A clinic's worker reads appointment letters and returns JSON under an output schema, where the date is a plain string. The prompt asks for dates such as `2026-04-03`. The dates are right, but about one run in ten writes `03/04/2026`, and the code's check rejects it. What should the team change? *Choose one.*

- **A.** Give the date field the ISO date format in the output schema.
- **B.** Let the check accept both forms, since the dates themselves are right.
- **C.** Say the date format again at the end of the prompt, with two examples.
- **D.** Raise the effort, so that the model follows the format rule more often.

**11.** A quoting worker's answer mentions a 15 percent discount that isn't in the price list. The developer adds "Never invent discounts" to the prompt. The trace shows the price list was cut off mid-table, so the real discount row never reached the model. What should the developer do? *Choose one.*

- **A.** Raise the effort, so the model checks the price list with more care, and re-run the case that failed.
- **B.** Fix the truncated tool result alone, run the whole suite, and add the case to the golden set.
- **C.** Keep the new prompt line and add two more like it, so the model is warned more firmly and in more ways against inventing.
- **D.** Switch to a larger model, which is less likely to invent a discount it cannot see in its context.

**12.** A golden-set case passes on Monday and fails on Tuesday, with no change to the code, prompt or model. What explains this, and how should the suite handle it? *Choose one.*

- **A.** Something must have changed unnoticed, so the team should search the commit history until it is found.
- **B.** Output varies from run to run, so run each case several times and judge by the share of trials that pass.
- **C.** The model is down-rated at busy times, so run the suite only at night when load is lower.
- **D.** The case is broken, so remove it from the golden set until it starts passing reliably again.

**13.** The shared `.claude/settings.json` denies `Bash(npm run eval:live *)`, because live evals spend real API credit. To try one cheap run, you add `Bash(npm run eval:live -- --cases 3)` to `allow` in your `.claude/settings.local.json`. What happens when Claude runs that exact command? *Choose one.*

- **A.** It runs, because the narrower allow rule is more specific than the deny rule and specific rules win.
- **B.** Claude asks you each time, because a deny and an allow on one command cancel out into an ask.
- **C.** It runs, because `.claude/settings.local.json` sits higher than the shared file and so its allow rule wins.
- **D.** It is still blocked: deny rules are checked first, and an allow can't make an exception to a deny.

**14.** A team has tuned its claims worker's prompt against the same golden set for three months. The score rose from 71 to 93 percent, but clients see no fewer errors. What would have shown this sooner? *Choose one.*

- **A.** A larger golden set, built by adding each new case after the prompt that handles it has been tuned.
- **B.** A second model judge grading the same golden set, so the two judges' scores can be compared each month.
- **C.** A sealed holdout set of checked cases that no change is ever tuned on, run only to report the score.
- **D.** Running the golden set every day instead of weekly, so that each drop in the score is seen sooner.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. D.** Nobody looks again at a letter that is marked urgent, and another patient loses a place (constraint 2). A mistake in the other direction is found within an hour (constraint 1). (A) is corrected before it leaves, because a nurse reads every note. (B) is the worst mistake in most clinics. Here a nurse reads each of these letters within the hour. (C) matters, but a nurse reads each of these letters within the hour and can correct the department. *Domain 4, Evaluation Design. Read:* [24.1 From a quality goal to a measure](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/from-a-quality-goal-to-a-measure/)

**2. C.** There are about eight notes a day, and a nurse already reads each one. The nurse's mark costs seconds, and it is the judgment that a model judge would have to copy. (A) sees ten notes of about 240, while the nurse sees them all. (B) is the right tool for many texts that nobody reads. Here it adds calls and calibration, and gives a weaker mark than the nurse's. (D) is cheap and exact, but a short note with simple words can still be unclear. *Domain 4, Evaluation Design. Read:* [24.4 LLM-as-judge: a rubric and a separate model](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/llm-as-judge/)

**3. A.** The question is already settled: since September, Dr. Roy's list is the clinic's written rule. The labels must follow the rule that the worker has to follow. (B) lets the worker pass with either answer, so these letters test nothing. (C) adds one more opinion to a question that a written rule already answers. (D) is right while the rule is open, because the doctors must settle it first. Here the clinic has settled it. *Domain 4, Evaluation Design. Read:* [24.2 Golden sets, written with the expert](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/golden-sets/)

**4. D.** The list is part of every request, so this change gives the model a new text for each letter. Only a live run on the whole set shows what that does. (A) shows whether the new entry works, but not whether it draws letters away from the others. (B) finds a broken file, but not a letter that now goes to the wrong department. (C) is right for changes that don't touch what the model reads. Old answers can't show how the model uses a longer list. *Domain 4, Evaluation Design. Read:* [24.3 Behavioral checks and regression tests in CI](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/checks-and-regression-tests-in-ci/)

**5. A.** The staff see all three answers and recognize the right one, so one right answer is enough for the desk. The score should measure what the work needs. (B) is the rule for work where each single run counts, such as an answer that goes straight to a payment. (C) measures one run, but the desk never depends on one run. (D) fits a system that lets the majority decide. Here a person decides, with the part in their hand. *Domain 4, Evaluation Design. Read:* [24.6 Metrics you can defend](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/metrics-you-can-defend/)

**6. C.** Two people have already checked each of these decisions, and since August there are more than 1,000 of them under the present rule (constraint 1). (A) makes the worker its own judge. The set would confirm its mistakes. (B) gives more variety, and it would be better if the rule had stayed the same. The decisions before August follow the old limit. (D) is a sound way when there are no checked cases. Sixty new labels in an hour leave Wulan one minute for each. *Domain 4, Evaluation Design. Read:* [24.2 Golden sets, written with the expert](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/golden-sets/)

**7. A.** Number 7208 is a workshop (constraint 2), but the request calls it private. The part came back after 48 days, so the model gave the right answer to a wrong request. (B) is the place when the request is right and the answer is still wrong. Here the model applied 30 days to a "private" customer, as it was told. (C) would matter if the date were wrong, but nothing here speaks against it. (D) is right when the label breaks the present rule. A workshop has 90 days, so "refund" is correct. *Domain 4, Failure-Mode Diagnosis. Read:* [24.8 Integration layer or model output](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/integration-layer-or-model-output/)

**8. B.** Report agreement on the expert's passes and fails apart, on held-out answers, and change the rubric, never her marks. (A) change the rubric, never her marks; she is the standard the judge is measured against; (C) an overall figure hides that it misses most of the failures the expert found; (D) a larger set measures the same blind spot more precisely without fixing it. *Domain 4, Evaluation Design. Read:* [24.5 Calibrating the judge against human labels](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/calibrating-the-judge/)

**9. C, D.** Check with code everything that has one right form or a structure; a judge reads only what code can't check. (A) persuasiveness has no single right form, so a rubric and a judge suit it better; (B) a matter of judgment with no single right form, so it suits a judge. *Domain 4, Evaluation Design. Read:* [24.3 Behavioral checks and regression tests in CI](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/checks-and-regression-tests-in-ci/)

**10. A.** The content is right and only its shape moves, which is format drift. The API holds the answer to the schema while it is written, so the other form can't appear. (B) stops the errors, but `03/04/2026` can mean 3 April or 4 March, and the code can't know which; (C) lowers the rate, but nothing enforces the rule; (D) costs more on every letter, and the format is still only a request. *Domain 4, Failure-Mode Diagnosis. Read:* [24.9 Recovering by cause, not symptom](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/recovering-by-cause/)

**11. B.** Fix the cause the trace shows, change one thing, run the whole suite, and add every live failure to the golden set. (A) more care can't find a row that never reached the model, and one re-run proves nothing about the rest of the suite; (C) treats the symptom; the model still never sees the real discount row; (D) still answers from a price list missing the row it needs. *Domain 4, Failure-Mode Diagnosis. Read:* [24.9 Recovering by cause, not symptom](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/recovering-by-cause/)

**12. B.** Judge any change by the share of runs accepted over many runs, never by one run. (A) assumes a change when sampling alone gives different outputs; (C) load doesn't change a model's answers; sampling does; (D) drops evidence of an inconsistent output the worker really has. *Domain 5, Generation Mechanics and Model Options. Read:* [29.1 Tokens, context windows and why output varies](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/tokens-and-why-output-varies/)

**13. D.** Rules are evaluated deny, then ask, then allow, and the first match wins whatever its specificity, so an allow can't carve an exception out of a deny. Checked against Anthropic's docs in December 2026. (A) specificity doesn't change the deny, ask, allow order; (B) rules don't cancel; the deny matches first; (C) file precedence doesn't let an allow beat a deny. *Domain 3, Claude Code Customization and Extension. Read:* [12.3 Permissions, and plan before you act](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/permissions-and-plan/)

**14. C.** Tuning on one set teaches the worker that set; only cases kept apart from all development show whether it does better on new work. (A) cases added after tuning are tuned on too; (B) a second judge grades the same over-tuned set; (D) running more often measures the same over-tuned set more often. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [Chapter 31 reference: How do you know it works?](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/#how-do-you-know-it-works)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-08-golden-sets-and-judges/` and pushed to your fork
- [ ] No secrets are committed (CI reads its key from repository secrets)
- [ ] At least 40 golden cases, each confirmed by you, as `golden/README.md` records
- [ ] At least 12 holdout cases in `evals/holdout/`, confirmed by you, reported as a separate score, and read by nothing that changes prompts, tools or memory
- [ ] Each high-risk case runs the number of times your design call sets, and `eval-report.md` shows its pass rate
- [ ] `eval-report.md` shows accuracy per decision, failures by named cause, judge agreement and cost per case
- [ ] The CI workflow runs the eval and fails below your target, and runs a secret scan that fails on any committed key or token
- [ ] Tenant isolation: each case runs for one company only, and a case that asks about the other company's invoice is refused
- [ ] `run.md` and `trace.png` show one eval case end to end
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-08-done` and pushed

## References

- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- [Chapter 24. Evaluating AI Workers: Golden Sets, Judges and Failure Modes](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/)

---

← [Step 07: Schedules, Webhooks and the Outer Loop](../step-07-schedules-webhooks-and-loops/) · [Roadmap](../README.md#roadmap) · [Step 09: Prompts and Structured Output](../step-09-prompts-and-structured-output/) →
