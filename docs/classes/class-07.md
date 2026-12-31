# Class 7: Measure the worker: golden sets and judges

**Steps:** [Step 08](../../step-08-golden-sets-and-judges/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** "It looked right" is not a measure. Stockroom will sell closed invoices and stand behind each one, so before it signs a customer it needs a number for how often the worker is right, which mistakes it makes, and proof that a change doesn't make it worse. You build the golden set, check every expected answer yourself, score by code and by a judge you calibrated, and name every failure by its cause. From this class on, no change to the worker is accepted without its eval report. What you learn to check: a judge is trusted only after its agreement with a person is measured, and the holdout is never opened while fixing.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [24.2 Golden sets, written with the expert](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/golden-sets/), because class 7 builds the golden set that measures the worker from then on, and the answers must come from the person who knows the job.

- **Step 08:** [24.1 From a quality goal to a measure](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/from-a-quality-goal-to-a-measure/), [24.2 Golden sets, written with the expert](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/golden-sets/), [24.3 Behavioral checks and regression tests in CI](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/checks-and-regression-tests-in-ci/), [24.4 LLM-as-judge: a rubric and a separate model](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/llm-as-judge/), [24.5 Calibrating the judge against human labels](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/calibrating-the-judge/), [24.6 Metrics you can defend](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/metrics-you-can-defend/), [24.7 Naming the failure](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/naming-the-failure/), [24.8 Integration layer or model output](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/integration-layer-or-model-output/), [24.9 Recovering by cause, not symptom](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/recovering-by-cause/), [22.6 What ends a run, and is its answer good enough?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/what-counts-as-done/), [23.16 Who checks the work when nobody is watching?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/loops-check-feedback-and-stop/), [31.6 From proposal to trusted lesson](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-proposal-to-trusted-lesson/), [Chapter 31 reference: How do you know it works?](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/#how-do-you-know-it-works).

**New words:** **golden set**, cases whose right answer a person who knows the job has checked, used to measure the worker after every change; **code check**, a test in code for everything code can decide, such as the decision and the amounts; **model judge**, a separate model, with a rubric, that grades what code can't, such as how clear a message to the clerk is; **judge agreement**, how often the judge's grades match your own on the same cases, reported before the judge is trusted; **holdout set**, a sealed set of cases nobody develops against, so a fix can't be tuned to the test; **failure mode**, a name for a failure by its cause, such as a tool error or a misread policy, so it can be fixed at the cause.

**By the end of this class, you can:**

- build a golden set of at least 40 invoice cases you checked yourself, plus a sealed holdout set of at least 12
- score the worker by code where code can decide and by a judge you checked against your own grades where it can't, with every failure named by its cause
- set the release target as a design call, and make CI fail any change that falls below it

**Your design calls:** step 08, the release target. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage), the Neon console and your portal.

**What you'll make** (some of it is finished at home):

*Step 08: Golden Sets, Judges and Failure Modes*

`step-08-golden-sets-and-judges/evals/`: a golden set of at least 40 invoice cases across both companies (every planted problem from step 1, plus new ones), each with its expected decision, reason code and notes, checked and signed off by you in `golden/README.md`, plus a sealed **holdout set** of at least 12 more cases in `evals/holdout/`, which no prompt, lesson or fix is ever developed against. `npm run eval` runs the worker on each case on a fresh Neon branch, scores decisions and amounts by code, scores the clarity of the reason sent to the clerk with a judge whose agreement with your own grades on 20 cases is reported, runs each high-risk case (one that marks an invoice ready to pay or applies a credit) several times, and writes `eval-report.md`: accuracy per decision, the pass rate of each high-risk case, failures by named cause, cost per case, and the holdout score reported on its own. A CI workflow runs it on each push and fails below your target.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: golden sets written with the expert, and a judge you have checked | — | — |
| 0:15 | Copy, and plan the golden set | Instructions 1 and 2 | You have read and approved the plan |
| 0:50 | Client role-play: Karachi Foods' AP manager | Below | Three lines in `NOTES.md` |
| 1:00 | Build the cases; Claude drafts, and you check every expected answer yourself | Instruction 3 | Every case's expected answer is checked by you |
| 1:50 | Score by code and by a checked judge | Instruction 4 | The judge agrees with your labels, and you know how often |
| 2:40 | Peer check: swap seats, read your classmate's trace and `run.md`, try a run for another company or an action that should need approval | Below | You told them what you found |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 08: Golden Sets, Judges and Failure Modes

Today: instructions 1 to 4, in this order. The [step itself](../../step-08-golden-sets-and-judges/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Stockroom will sell closed invoices and stand behind each one. Before it signs a customer, it needs a number for how often the worker is right, which mistakes it makes, and proof that a change doesn't make it worse.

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

### 🎭 Client role-play (10 minutes)

Your buddy plays Karachi Foods' AP manager, the expert whose answers the golden set needs; ask until you know how they decide the hard cases. Then swap roles. Write three lines in `NOTES.md` under **Client role-play**: what the client said, what you learned, what you changed.

### 🔍 Peer check (10 minutes)

Swap seats with a classmate. Read their trace and `run.md`, try a run for another company, try an action that should need approval, and read their diff. Tell them what you found before they commit; it isn't graded.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] Every golden case's expected answer was checked by you, not Claude
- [ ] Code checks and a checked judge score a run of the golden set
- [ ] Three role-play lines are in `NOTES.md`
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 7

Plan about 5 to 7 hours. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 08: instruction 5 (the design call on the release target, written and committed before you ask Claude), instruction 6 (name the failures and write the report), the CI workflow, `run.md` and `trace.png`, tag `step-08-done` and push.

**2. Practice questions,** on their own page: [step 8](https://panaversity.github.io/learn-self-improving-workers/practice/step-08.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 7.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 08.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 08 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 8](class-08.md)'s page.

**Claude plan:** Claude Pro (Claude Code) and API credit; the eval is now the biggest recurring cost, so use the Batch API where it fits and record the cost of each run. GitHub Actions is free on a public fork. **Free route:** run the worker and the judge on free models (a different one for the judge), keep the golden set to cases that teach something, and run CI against recorded answers where the step allows.

---

← [Class 6](class-06.md) · [All classes](README.md) · [Class 8](class-08.md) →
