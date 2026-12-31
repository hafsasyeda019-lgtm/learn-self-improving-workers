# Class 13: Resilience and the production release

**Steps:** [Step 16](../../step-16-resilience-and-production/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** Stockroom's first paying customers go live this month, and production is where every retry, timeout and partial failure happens at once, usually at month-end. You decide what the worker does on each fault, cause each one on purpose, and check from the records that every invoice ended in exactly one known state. Then you release to production with a gate, a canary and a drill, and a rollback ready. This class ends milestone 4. What you learn to check: "it recovered" is proved from the ledger and the outbox, never from the logs saying so.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [30.4 Errors by class: retry, fall back or fix](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/errors-by-class/), because class 13 causes every production fault on purpose and checks that nothing is lost, doubled or done without approval.

- **Step 16:** [30.4 Errors by class: retry, fall back or fix](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/errors-by-class/), [30.5 Configuration that travels](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/configuration-that-travels/), [30.6 One change, three environments](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/one-change-three-environments/), [30.7 Claude in CI and the release pipeline](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/claude-in-ci/), [21.9 A call failed. Do I fix it, or try again?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/when-the-loop-goes-wrong/), [21.11 How do I read an answer that arrives in pieces?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/streaming/), [23.3 Why did the session go quiet?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/reading-a-session/), [23.4 How do I change the worker so that every change is reviewed?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/resources-as-code/), [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/).

**New words:** **fault injection**, causing a fault on purpose, such as an overloaded API or a crashed step, to see what the worker does; **graceful degradation**, slowing down or stopping cleanly under a fault, instead of failing in a way that loses work; **recovery from the record**, picking up where the run left off from the case record, the ledger and the outbox, not from memory; **exactly one known state**, after any fault, every invoice is in one state you can name, never two and never unknown; **runbook**, a document that says what each fault looks like in the trace and what to do about it.

**By the end of this class, you can:**

- cause each production fault on purpose, and check from the case record, the ledger and the outbox that nothing was lost, doubled or done without approval
- decide what the worker does on each fault, and write the runbook that says how to recognise and handle it
- release the whole worker to production with an eval gate, a canary, a fault drill and a rollback, and defend it in your milestone 4 defence

**Your design calls:** step 16, what the worker does on each fault. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage), the Neon console and your portal.

**What you'll make** (some of it is finished at home):

*Step 16: Resilience and the Production Release*

A `FAULTS` setting for local and test runs (`api_overload`, `rate_limited`, `db_slow`, `connector_timeout`, `step_crash`, `dispatcher_crash`) and a `fault-drill` script that runs a month-end payment run under each fault and checks, from the case record, the ledger and the outbox, that every invoice ended in exactly one known state, nothing was settled twice and nothing without its approval. A `RUNBOOK.md` that says what each fault looks like in the trace and what to do. A production release of the whole worker with the step 14 release script, extended with a drill on the canary before releasing to all.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: errors by class, retry, fall back or fix | — | — |
| 0:15 | Copy, and plan for each fault | Instructions 1 and 2 | You have read and approved the plan |
| 0:55 | Your design call: what the worker does on each fault. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Instruction 3 | `step-16: design call` is committed |
| 1:15 | Faults on purpose | Instruction 4 | Each fault you planned can be switched on in a test |
| 2:00 | AI-free challenge | Below | One line in `NOTES.md` |
| 2:20 | Defence rehearsal in pairs | Below | Your partner asked you a grader's question |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 16: Resilience and the Production Release

Today: instructions 1 to 4, in this order. The [step itself](../../step-16-resilience-and-production/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Stockroom's first paying customers go live this month. When something breaks, and something will, the worker must slow down or stop cleanly, never lose an invoice, never pay one twice, and pick up where it left off.

**1. Start a new thread for this step, then copy your step 15 code.**

```text
Copy my step-15 code into step-16-resilience-and-production/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers, the R2 bucket and the hosted resources to step 16, create a Neon branch step-16 from step-15, and point everything at it. Run all tests and the eval.
```

**2. Plan for each fault.**

```text
List every dependency of a payment run (the model API, Managed Agents sessions, Neon through Hyperdrive, the connector, the queue, the Workflow, the action layer's dispatcher, R2) and, for each, the faults it can have. For each fault, say what it would look like in a trace and in the portal, but leave what the worker should do blank: that is my design call. Wait for my approval.
```

**3. Your design call: what the worker does on each fault.** The rails: every recovery reads the case record and the ledger before acting again, and nothing is settled twice or without its approval. Yours: for each fault in the plan, whether the worker retries with backoff, slows down, pauses that company or stops with a reason, and how long it tries before it gives up. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-16: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on what the worker does on each fault in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me which fault my plan handles worst when two happen at once, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**4. Faults on purpose.**

```text
Add a FAULTS setting for local and test runs that injects: api_overload, rate_limited, db_slow, connector_timeout, step_crash and dispatcher_crash. Make each part behave as we planned, and make every recovery read the case record and the ledger before acting again. It must be impossible to turn FAULTS on in production.
```

### 🧠 AI-free challenge (20 minutes)

With every AI app closed, your buddy switches on one of your planned faults. From the trace, the logs and `RUNBOOK.md` alone, find which fault it is and what the worker did. Write one line in `NOTES.md` under **AI-free challenge**: what you found, and what you couldn't.

### 🎙️ Defence rehearsal

In pairs, take turns: explain one run end to end from its trace, one isolation or approval decision, and one design call you made yourself, in your own words ([SUBMITTING, section 10](../../SUBMITTING.md#10-defend-your-project)). Your partner asks one question a grader would. You record the real defence at home, in one take.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] Every fault you planned can be caused on purpose, and the worker does what you decided
- [ ] Your response to each fault was committed before Claude saw it
- [ ] You investigated a fault drill without AI
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 13

Plan about 4 to 6 hours, plus defence 4. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 16: instruction 5 (the fault drill), instruction 6 (release to production, with a drill on the canary), the run evidence and the eval report, a second AI's review, **the defence** (instruction 7), tag `step-16-done` and push.

**2. Practice questions,** on their own page: [step 16](https://panaversity.github.io/learn-self-improving-workers/practice/step-16.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 13.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 16.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 16 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 14](class-14.md)'s page.

**6. Submit milestone 4,** last, once everything above is committed, tagged and pushed: update the form with your fork's URL, `16` as the last step you completed and its evidence of a live worker, and your defence video's link ([SUBMITTING, section 8](../../SUBMITTING.md#8-submit-your-work)).

**Claude plan:** Claude Pro (Claude Code) and API credit; each fault-drill run is a full month-end, so run each fault once. **Free route:** nothing changes beyond the free model; the faults are injected in your own code.

---

← [Class 12](class-12.md) · [All classes](README.md) · [Class 14](class-14.md) →
