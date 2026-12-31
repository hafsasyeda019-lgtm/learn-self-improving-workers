# Class 16: The always-on worker

**Steps:** [Step 20](../../step-20-always-on-worker/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** The worker learns, but it still mostly wakes at 7 a.m. Customers want their AP desk to feel staffed: answers acted on within minutes, follow-ups when promised, and never the same invoice handled twice. You write the job definition first, then build the inbox, the timers and one writer per case, and count honestly what the worker, including its dreams, costs. This class ends milestone 5. What you learn to check: fire two events for the same case at once and show only one run acts, and read first-time-right and cost before and after learning, not the dream's own claims.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/), because class 16 puts the whole worker together around a job definition, and wakes it for every event that matters.

- **Step 20:** [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/), [31.10 Build it in order, and count the cost](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/build-it-in-order-and-count-the-cost/), [31.11 From agent to AI worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-agent-to-ai-worker/), [31.13 How today's tools realize it](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/how-todays-tools-realize-it/).

**New words:** **job definition**, `JOB.md`: what the worker is responsible for, what it may never do, how it reports, and when it asks a person; **event inbox**, one queue per company of everything that should wake the worker: a supplier's invoice, a clerk's answer, a timer; **lease**, a short claim on a case, held by a Durable Object, so only one run works on an invoice at a time; **timer**, a follow-up the worker sets for itself, which puts an event in the inbox when it is due; **first time right**, the share of invoices closed with no correction, the number that shows whether learning pays.

**By the end of this class, you can:**

- write the worker's job definition as a design call, and enforce each line of it in code
- wake the worker for every event that matters through one inbox per company, with timers and answers as events and one writer per case
- show with four simulated weeks whether learning pays for itself, and defend one decision in your milestone 5 defence

**Your design calls:** step 20, the job definition. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage), the Neon console and your portal.

**What you'll make** (some of it is finished at home):

*Step 20: The Always-On Worker*

`JOB.md`, the AP worker's job definition, and code that enforces each line of it. A `CaseLease` Durable Object per case with a lease and an alarm; the step 7 inbox, now one per company, fed by webhooks, due timers and people's answers from the portal; a `set_follow_up` custom tool that writes a timer; and a dispatcher that ends every run in one of three ways (sends a message, decides nothing needs sending, or asks a person) with one report per company per morning. A `cost` report for four simulated weeks (two before learning, two after) shows the cost per invoice closed, minutes of clerk correction per week, and first-time-right rate.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: the always-on worker around a job definition | — | — |
| 0:15 | Copy | Instruction 1 | The step runs as before |
| 0:25 | Your design call: the job definition. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Instruction 2 | `step-20: design call` is committed, with `JOB.md` |
| 0:45 | One writer per case | Instruction 3 | Two events for one case never act twice |
| 1:25 | Timers and answers as events | Instruction 4 | A timer and a person's answer each wake the case |
| 2:00 | AI-free challenge | Below | One line in `NOTES.md` |
| 2:20 | Defence rehearsal in pairs | Below | Your partner asked you a grader's question |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 20: The Always-On Worker

Today: instructions 1 to 4, in this order. The [step itself](../../step-20-always-on-worker/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Customers want their AP desk to feel staffed: answers acted on within minutes, follow-ups that happen when promised, and never the same invoice handled twice. Stockroom also wants to know whether learning pays for itself.

**1. Start a new thread for this step, then copy your step 19 code.**

```text
Copy my step-19 code into step-20-always-on-worker/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers, the R2 bucket and the hosted resources to step 20, create a Neon branch step-20 from step-19, and point everything at it. Run all tests and the eval.
```

**2. Your design call: the job definition.** Write `JOB.md` yourself first: what the worker owns, what it may never do, when it escalates, who it reports to at each company, its goals measured over weeks, and its budgets per run, per company per month and for dreams, and commit it in GitHub Desktop (`step-20: design call`) before you ask Claude ([how](../../docs/design-calls.md)). Then let Claude check it.

```text
From book lesson 31.11, read my JOB.md. Don't rewrite it. Challenge any line that is vague, can't be measured or contradicts a rail in AGENTS.md, one question at a time; I decide every change, and you record the main ones in the Decisions table in NOTES.md. Then, for each line, name the code, policy or table that enforces it, and list any line nothing enforces yet. Wait for my approval.
```

**3. One writer per case.**

```text
Add a CaseLease Durable Object named with the tenant helper as org:<orgId>:case:<invoiceId>. A run must take the case's lease before it acts on an invoice and release it when done, with an expiry if the run dies. Add tests: two events for the same invoice at once lead to one run acting, and a run that dies mid-case lets the next run take over without repeating an action.
```

**4. Timers and answers as events.**

```text
Add a set_follow_up custom tool that stores a timer on the case's Durable Object, and an alarm that puts the follow-up into the company's inbox when due, never starting a run directly. When a clerk answers a question in the portal, put the answer into the inbox as a new event, so the worker wakes and acts within minutes. Add the dispatcher: every run ends by sending one message, deciding nothing needs sending, or asking a person, with one report per company per morning.
```

### 🧠 AI-free challenge (20 minutes)

With every AI app closed, judge a lesson the instructor gives you: what evidence it has, which tier it needs, what its regression run must show, and whether you would publish it. Write one line in `NOTES.md` under **AI-free challenge**: what you found, and what you couldn't.

### 🎙️ Defence rehearsal

In pairs, take turns: explain one run end to end from its trace, one isolation or approval decision, and one design call you made yourself, in your own words ([SUBMITTING, section 10](../../SUBMITTING.md#10-defend-your-project)). Your partner asks one question a grader would. You record the real defence at home, in one take.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] Each case has one writer, and nothing acts twice
- [ ] Your job definition was committed before Claude saw it
- [ ] You judged a lesson without AI
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 16

Plan about 4 to 6 hours, plus defence 5. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 20: instruction 5 (does learning pay?), the run evidence and the eval report, a second AI's review, **the defence** (instruction 6), tag `step-20-done` and push.

**2. Practice questions,** on their own page: [step 20](https://panaversity.github.io/learn-self-improving-workers/practice/step-20.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 16.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 20.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 20 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 17](class-17.md)'s page.

**6. Submit milestone 5,** last, once everything above is committed, tagged and pushed: update the form with your fork's URL, `20` as the last step you completed and its evidence of a live worker, and your defence video's link ([SUBMITTING, section 8](../../SUBMITTING.md#8-submit-your-work)).

**Claude plan:** Claude Pro (Claude Code) and API credit; four simulated weeks is the largest run of the milestone, so simulate at small volume. Durable Objects are on Cloudflare's free plan. **Free route:** nothing changes beyond the free model; record the simulated weeks' token counts so the cost of learning still shows.

---

← [Class 15](class-15.md) · [All classes](README.md) · [Class 17](class-17.md) →
