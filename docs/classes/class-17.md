# Class 17: Check the work and run the service

**Steps:** [Step 21](../../step-21-the-review-desk/README.md), [Step 22](../../step-22-operate-the-service/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** A service that sells closed invoices is accountable for each one, and someone has to run it. In the first half you build the review desk: Stockroom's own people check a fair, risk-based sample of finished work, record every finding, and feed corrections back to the worker. In the second half you put Stockroom on duty: service levels measured from the case record, alerts on what customers feel, a one-action pause for a company, an incident process and a status page, then a game day with a surprise fault. What you learn to check: an error rate needs its sample size and range, and a service level is measured from the record, never from the worker's own report.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [31.12 What can go wrong](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/what-can-go-wrong/), because class 17 checks a sample of the worker's finished work and puts Stockroom on duty, and this lesson lists what a reviewer and an on-call engineer will meet.

- **Step 21:** [Agree the checks](https://agentfactory.panaversity.org/managing-ai-workers/the-review-contract/agree-the-checks/), [23.16 Who checks the work when nobody is watching?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/loops-check-feedback-and-stop/), [31.6 From proposal to trusted lesson](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-proposal-to-trusted-lesson/), [31.11 From agent to AI worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-agent-to-ai-worker/), [31.12 What can go wrong](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/what-can-go-wrong/), [Automating Repeatable Processes with AI: controls and gates](https://agentfactory.panaversity.org/automating-repeatable-processes/controls-and-gates/).
- **Step 22:** [30.4 Errors by class: retry, fall back or fix](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/errors-by-class/), [30.6 One change, three environments](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/one-change-three-environments/), [24.6 Metrics you can defend](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/metrics-you-can-defend/), [24.9 Recovering by cause, not symptom](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/recovering-by-cause/), [22.8 Where do traces go?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/where-traces-go/), [23.3 Why did the session go quiet?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/reading-a-session/), [23.16 Who checks the work when nobody is watching?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/loops-check-feedback-and-stop/), [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/), [31.12 What can go wrong](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/what-can-go-wrong/).

**New words:** **review contract**, `REVIEW.md`: what a reviewer checks, the error types, and the sampling rule; **risk-based sampling**, reviewing a random share plus every risky invoice: large amounts, new suppliers, invoices touched by a new lesson; **correction**, a wrong finding fixed through the action layer, told to the AP manager, and fed to the dream as an observation; **service level objective (SLO)**, a promised level of service, such as time to triage, measured from the case record; **error budget**, how much a service level may be missed before Stockroom stops releasing and fixes reliability; **blameless review**, an incident write-up about causes and fixes, not about who to blame.

**By the end of this class, you can:**

- build Stockroom's review desk: a weekly risk-based sample of closed invoices, checked against the original file and the ledger, with corrections that feed the dream
- write service levels each customer is promised, measure them from the case record, and alert on what customers feel
- pause and resume one company's worker safely, run a game day by the book, and decide how much to sample and what to promise

**Your design calls:** step 21, how much the review desk samples; step 22, the service levels Stockroom promises. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage), the Neon console and your portal.

**What you'll make** (some of it is finished at home):

*Step 21: The Review Desk*

`REVIEW.md`, the review contract (what is checked, error types, the sampling rule). A `reviewer` role for Stockroom staff, separate from every company's roles, whose access to a company's cases is granted per review item and written to the case record. A weekly `ReviewSample` Workflow that picks closed invoices per company (a random share, plus every invoice over a threshold, from a new supplier, or touched by a newly promoted lesson) into a `review_queue`. A review page that shows the original file, the TriageResult, the action and the case history side by side, with outcomes *correct*, *minor error* and *wrong*. A *wrong* finding opens a correction through the action layer, tells the company's AP manager, and becomes an observation for the dream. A weekly `quality` report per company: error rate with its range, sample size, and how often the step 8 judge agreed with the reviewer.

*Step 22: Operate the Service*

`SERVICE.md`, the service levels per plan (time to triage, time to act on a clerk's answer, share closed first time right) and what Stockroom does when they are missed. An `slo` job that measures them per company from the case record and the inbox every few minutes and stores the results. Alerts (to a mocked pager channel) for a growing inbox, cases with no event for too long, a rising hold or error rate, a dead-letter queue that isn't empty and a company near its budget. A `pause_company` and `resume_company` operation for Stockroom staff, recorded in the case record, that stops new runs for one company while its inbox keeps collecting, and drains it in order on resume. An `incidents` table, an incident page, and a status page in the portal for each company's users. `INCIDENT.md`, the incident process, with the review of the game day.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: checking a sample of finished work, and service levels from the record | — | — |
| 0:15 | Copy | Step 21, instruction 1 | The step runs as before |
| 0:25 | Your design call: how much the review desk samples. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Step 21, instruction 2 | `step-21: design call` is committed |
| 0:45 | Write the review contract | Step 21, instruction 3 | `REVIEW.md` says what a reviewer checks |
| 1:10 | The sample and the queue | Step 21, instruction 4 | Closed invoices are sampled into a queue |
| 1:55 | Copy for step 22 | Step 22, instruction 1 | The step runs as before |
| 2:05 | Client role-play: the owner of one of Stockroom's customers | Below | Three lines in `NOTES.md` |
| 2:15 | Your design call: the service levels Stockroom promises. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Step 22, instruction 2 | `step-22: design call` is committed |
| 2:40 | Check and commit (no peer check today) | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 21: The Review Desk

Today: instructions 1 to 4, in this order. The [step itself](../../step-21-the-review-desk/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Customers are paying Stockroom to be responsible for their invoices. Stockroom needs its own people to check a fair share of the work every week, catch what the worker got wrong before the customer does, and show each customer how often that happens.

**1. Start a new thread for this step, then copy your step 20 code.**

```text
Copy my step-20 code into step-21-the-review-desk/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers, the R2 bucket and the hosted resources to step 21, create a Neon branch step-21 from step-20, and point everything at it. Run all tests and the eval.
```

**2. Your design call: how much the review desk samples.** The rails: a reviewer opens only queued cases, every open is recorded, and a correction goes through the action layer. Yours: the sampling rule per company: what share is sampled at random, which risk rules always pull an invoice in (a new supplier? a large amount? a lesson just promoted?), and how the sample grows or shrinks with the error rate. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-21: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on how much the review desk samples in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me how many invoices a month my rule samples at the smallest company, and whether that is enough to measure an error rate, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**3. Write the review contract.**

```text
Read the book page "Agree the checks" and lessons 31.6 and 31.12. Help me write REVIEW.md for Stockroom's review desk: what a reviewer checks on a closed invoice, the error types (wrong amount, wrong supplier, missed credit, wrong action, should have been held), the sampling rule from my design call, and what happens after a wrong finding. Then plan a reviewer role for Stockroom staff whose access to each company is granted per review item and recorded. Wait for my approval.
```

**4. The sample and the queue.**

```text
Add the reviewer role, a review_queue and a reviews table with org_id under forced row-level security, and a weekly ReviewSample Workflow that fills the queue per company by the rule in REVIEW.md. A reviewer can open a queued case only, and every open is written to the case record. Add tests: a reviewer can't open a case that isn't queued, a company's own users can't see the queue, and the sample for one company never includes another's invoices.
```

### Step 22: Operate the Service

Today: instructions 1 and 2, in this order. The [step itself](../../step-22-operate-the-service/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Customers ask what Stockroom promises and what happens when it breaks. Stockroom needs written service levels, someone who hears about a problem before the customer does, and a clear, honest status for each customer while it is being fixed.

**1. Start a new thread for this step, then copy your step 21 code.**

```text
Copy my step-21 code into step-22-operate-the-service/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers, the R2 bucket and the hosted resources to step 22, create a Neon branch step-22 from step-21, and point everything at it. Run all tests and the eval.
```

**2. Your design call: the service levels Stockroom promises.** The rail: every service level is measured from the case record and the inbox, never estimated. Yours: which three or four service levels a customer would care about, the target for each plan, and the error budget. Promise too much and you break it every week; promise too little and nobody buys. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-22: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on the service levels Stockroom promises in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me which of my service levels Stockroom would miss first in a bad week, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

### 🎭 Client role-play (10 minutes)

Your buddy plays the owner of one of Stockroom's customers, asking what Stockroom promises and what happens when it breaks; ask until you know what they really need to hear. Then swap roles. Write three lines in `NOTES.md` under **Client role-play**: what the client said, what you learned, what you changed.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] Your sampling rate and your service levels were committed before Claude saw them
- [ ] Closed invoices are sampled into a review queue
- [ ] Three role-play lines are in step 22's `NOTES.md`
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 17

Plan about 9 to 13 hours. This is a heavy week: finish each step's build first, because the next step starts from a copy of it; if you run short, see what to cut first. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 21: instruction 5 (the review page and corrections), instruction 6 (measure quality), the run evidence and the eval report, tag `step-21-done` and push. Step 22: instructions 3 to 6 (write the service levels, measure and alert, pause, resume and status, the game day run by your buddy), the run evidence, tag `step-22-done` and push.

**2. Practice questions,** on their own pages: [step 21](https://panaversity.github.io/learn-self-improving-workers/practice/step-21.html) and [step 22](https://panaversity.github.io/learn-self-improving-workers/practice/step-22.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 17.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 21.
Use the practice-questions skill for the book's questions for step 22.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 21 before I commit.
Use the work-checker skill to check my step 22 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 18](class-18.md)'s page.

**Claude plan:** Claude Pro (Claude Code) and API credit. Everything else is on the free plans. **Free route:** nothing changes beyond the free model; the pager channel is mocked anyway.

---

← [Class 16](class-16.md) · [All classes](README.md) · [Class 18](class-18.md) →
