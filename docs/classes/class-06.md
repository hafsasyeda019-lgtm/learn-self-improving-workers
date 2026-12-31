# Class 6: Schedules, webhooks and the outer loop

**Steps:** [Step 07](../../step-07-schedules-webhooks-and-loops/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** A worker that runs only when someone clicks is a tool, not a worker. Customers expect invoices triaged before the office opens and new invoices picked up as they arrive, and nobody at Stockroom will be watching. You add the schedule, the webhook and the queue, decide how duplicates are caught and how often the outer loop retries, and make the worker stop cleanly when a customer's access has gone. This class ends milestone 2. What you learn to check: send the same webhook twice and one with a bad signature, and check the case record, not the logs, to see what happened.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [23.15 How does work start and report with nobody there?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/schedules-and-webhooks/), because class 6 starts the worker on a schedule and on webhooks, with nobody there to click a button.

- **Step 07:** [23.14 What happens when a person's access ends?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/when-a-refresh-is-refused/), [23.15 How does work start and report with nobody there?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/schedules-and-webhooks/), [23.16 Who checks the work when nobody is watching?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/loops-check-feedback-and-stop/), [23.18 What is still mine to design?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/designing-a-hosted-worker/).

**New words:** **trigger**, what starts a run with nobody there: a schedule in each company's time zone, or a webhook when an invoice arrives; **deduplication**, dropping a second delivery of the same event, so the same invoice isn't triaged twice; **fetch, don't trust**, a webhook says something happened; the worker fetches the record from the connector instead of trusting the payload; **outer loop**, code that checks a finished run, sends specific feedback when it falls short, and stops after the rounds you chose; **refused refresh**, what happens when a person's access has ended: the next run stops and the portal asks them to sign in again.

**By the end of this class, you can:**

- start runs with nobody there: a morning triage in each company's own time zone, and a run for each invoice that arrives by webhook, checked, deduplicated and queued
- check every finished run with an outer loop that gives specific feedback and stops by itself, after the rounds you decided
- turn a refused refresh into "sign in again", and defend one decision about isolation in your milestone 2 defence

**Your design calls:** step 07, how duplicates are caught and how often the outer loop retries. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage), the Neon console and your portal.

**What you'll make** (some of it is finished at home):

*Step 07: Schedules, Webhooks and the Outer Loop*

The step 6 portal Worker gains: a cron trigger that, every 15 minutes, finds the companies whose morning has come and queues their triage; a `/webhooks/invoice` endpoint that checks a signature, drops duplicates, fetches the invoice from the connector and queues a run for that company; and a queue consumer (`ap-inbox`, with a dead-letter queue) that starts a session for each event under the tenant envelope. An outer loop checks every finished triage with code (every open invoice covered once, every mismatch has a reason) and gives the session the feedback rounds you chose before marking the run failed. A test revokes a clerk's access mid-week and shows the next run refusing and asking them to sign in again.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: how work starts and reports with nobody there | — | — |
| 0:15 | Copy, and plan the triggers | Instructions 1 and 2 | You have read and approved the plan |
| 0:45 | Your design call: how duplicates are caught and how often the outer loop retries. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Instruction 3 | `step-07: design call` is committed |
| 1:05 | Build the inbox | Instruction 4 | A webhook delivered twice is acted on once |
| 2:00 | AI-free challenge | Below | One line in `NOTES.md` |
| 2:20 | Defence rehearsal in pairs | Below | Your partner asked you a grader's question |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 07: Schedules, Webhooks and the Outer Loop

Today: instructions 1 to 4, in this order. The [step itself](../../step-07-schedules-webhooks-and-loops/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Customers expect their invoices triaged before the office opens, and new invoices picked up as they arrive. Nobody at Stockroom will be watching, so the worker must check its own work, and stop when a customer's access is gone.

**1. Start a new thread for this step, then copy your step 6 code.**

```text
Copy my step-06 code into step-07-schedules-webhooks-and-loops/, skipping README.md, NOTES.md, run.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers to lsiw-step-07-connector and lsiw-step-07-portal and the hosted resources to step 7, create a Neon branch step-07 from step-06, and point both Workers at it. Run all tests, including the session matrix.
```

**2. Plan the triggers.**

```text
From book lessons 23.15 and 23.16, plan three triggers for the AP worker: a morning triage per company in its own time zone, a webhook when a supplier invoice arrives, and a retry from the outer loop. For each, say how it is checked, how a duplicate is dropped, what goes on the queue (with the tenant envelope: orgId, the person or service identity, requestId), and what identity the run uses. Add a time_zone column for each company. Wait for my approval.
```

**3. Your design call: how duplicates are caught and how often the outer loop retries.** The rails: every webhook is checked, a duplicate never starts a second run, and the consumer re-checks the tenant envelope. Yours: what makes two events the same (the source id, a hash of the invoice, or both), where that is remembered and for how long, and how many feedback rounds the outer loop gets before it gives up. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-07: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on how duplicates are caught and how often the outer loop retries in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what my rule does when a supplier resends the same invoice with a corrected total, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**4. Build the inbox.**

```text
Add the cron trigger, the signed /webhooks/invoice endpoint (with a test signing secret in .dev.vars), and an ap-inbox queue with a dead-letter queue. The webhook drops duplicates the way my design call chose, fetches the invoice from the connector instead of trusting the body, and queues the event. The consumer re-checks the tenant envelope and starts one session per event. Add tests for a duplicate webhook, a bad signature and a webhook naming a company the sender doesn't belong to.
```

### 🧠 AI-free challenge (20 minutes)

With every AI app closed, the instructor gives you an inbox log in which one webhook arrived twice. From the records alone, say whether the worker acted twice, and which check stopped it or should have. Write one line in `NOTES.md` under **AI-free challenge**: what you found, and what you couldn't.

### 🎙️ Defence rehearsal

In pairs, take turns: explain one run end to end from its trace, one isolation or approval decision, and one design call you made yourself, in your own words ([SUBMITTING, section 10](../../SUBMITTING.md#10-defend-your-project)). Your partner asks one question a grader would. You record the real defence at home, in one take.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] A scheduled run and a checked webhook both start the worker
- [ ] A duplicate event is caught, and the worker acts once
- [ ] Your rule for duplicates and retries was committed before Claude saw it
- [ ] You diagnosed a double run on paper, without AI
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 6

Plan about 3 to 5 hours, plus defence 2. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 07: instruction 5 (the outer loop), instruction 6 (when access ends, with its test), `run.md`, `trace.png` and `portal.png` from a scheduled run, a second AI's review, **the defence** (instruction 7), tag `step-07-done` and push.

**2. Practice questions,** on their own page: [step 7](https://panaversity.github.io/learn-self-improving-workers/practice/step-07.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 6.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 07.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 07 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 7](class-07.md)'s page.

**6. Submit milestone 2,** last, once everything above is committed, tagged and pushed: update the form with your fork's URL, `7` as the last step you completed and its evidence of a live worker, and your defence video's link ([SUBMITTING, section 8](../../SUBMITTING.md#8-submit-your-work)).

**Claude plan:** Claude Pro (Claude Code) and API credit. Cron triggers and Queues are on Cloudflare's free plan. **Free route:** nothing changes beyond the free model; keep the cron to a few test companies so the daily limit lasts.

---

← [Class 5](class-05.md) · [All classes](README.md) · [Class 7](class-07.md) →
