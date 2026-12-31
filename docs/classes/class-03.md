# Class 3: The same worker on the Agent SDK

**Steps:** [Step 04](../../step-04-agent-sdk/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** Stockroom doesn't want to maintain its own agent runtime forever, so you hand the loop to a library and find out exactly what it takes over and what it decides by default. You fill in the map from your own step 3 loop, then give the worker its first action that needs a person: proposing that an invoice is ready to pay. The proposal is gated twice, by a callback that refuses at once and by an approval that pauses the run until a person answers. This class ends milestone 1. What you learn to check: read the SDK's defaults before trusting them, and read how each run ended from the result's fields, not from its polite last message.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [22.5 Who decides whether a tool may run?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/who-may-run-a-tool/), because class 3 gates the worker's first action that needs a person, and this lesson shows who gets the final say before a tool runs.

- **Step 04:** [22.1 What does a library take over from my loop?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/from-your-loop-to-a-library/), [22.2 Where did each line of my loop go?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/the-map/), [22.3 What does an SDK tell me about a run?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/one-run-start-to-finish/), [22.5 Who decides whether a tool may run?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/who-may-run-a-tool/), [22.6 What ends a run, and is its answer good enough?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/what-counts-as-done/), [22.9 What does an SDK still leave to me?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/what-an-sdk-still-leaves-to-you/).

**New words:** **harness**, the code around the model that runs the loop, the tools and the permissions; an SDK is a harness someone else wrote; **permission callback**, your function that answers at once, allow or deny, before a tool runs; **approval that resumes**, a run that pauses on an action needing a person, and continues when they answer; **acceptance check**, code that refuses to hand over a result that isn't good enough, such as a triage that skips an invoice; **the map**, your table of where each line of your hand-written loop went in the SDK, what it does differently, and what it leaves to you; **project defence**, a recorded walkthrough of your own run and decisions at the end of a milestone.

**By the end of this class, you can:**

- run the same AP worker on the Claude Agent SDK, and map every line of your hand-written loop to where the SDK does it, does it differently or leaves it to you
- gate the worker's first action two ways: a permission callback that refuses a mismatch at once, and an approval that pauses the run and resumes it
- decide what counts as done, build the acceptance check, and defend one run from its trace in your milestone 1 defence

**Your design calls:** step 04, what counts as done. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage) and the Neon console.

**What you'll make** (some of it is finished at home):

*Step 04: The Same Worker on the Claude Agent SDK*

`step-04-agent-sdk/worker/` runs the triage on the Claude Agent SDK, against the step 3 connector (copied and renamed `lsiw-step-04-connector`). A new tool, `propose_ready_to_pay`, records a proposal that an invoice can be paid. It never pays: in this step a proposal is a row in a local `approvals.csv`. A permission callback refuses it for any invoice that isn't a full match. For the rest, the run pauses, prints the proposal, and resumes when you approve or reject it on the command line. An acceptance check refuses to hand over a triage that lists an invoice twice or skips one.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: what a library takes over from your loop, and who decides whether a tool may run | — | — |
| 0:15 | Copy, read the SDK's defaults and fill in the map | Instructions 1 and 2 | The map says where each line of your loop went |
| 0:55 | Run the worker on the SDK | Instruction 3 | The same run, now on the SDK |
| 1:20 | Add the gated action | Instruction 4 | The action pauses for a person and resumes |
| 1:50 | Your design call: what counts as done. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Instruction 5 | `step-04: design call` is committed |
| 2:05 | AI-free challenge | Below | One line in `NOTES.md` |
| 2:25 | Defence rehearsal in pairs | Below | Your partner asked you a grader's question |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 04: The Same Worker on the Claude Agent SDK

Today: instructions 1 to 5, in this order. The [step itself](../../step-04-agent-sdk/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Stockroom doesn't want to maintain its own agent runtime forever. Show what an SDK takes over, what it decides for us by default, and that nothing reaches "ready to pay" without a person.

**1. Start a new thread for this step, then copy your step 3 code.**

```text
Copy my step-03 code into step-04-agent-sdk/, skipping README.md, NOTES.md, run.md, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the connector Worker to lsiw-step-04-connector, create a Neon branch step-04 from step-03 and point the connector at it. Run npm install and all tests.
```

**2. Read the defaults and fill in the map.**

```text
Read the Agent SDK overview, TypeScript reference and permissions docs. List every default that matters for an unattended worker: built-in tools, permission mode, where sessions and traces are saved, and any spending or turn limits. Then make a table in NOTES.md with one row per part of my step 3 loop and where the SDK does it, does it differently, or leaves it to me, as in book lesson 22.2. Wait for my approval before changing code.
```

**3. Run the worker on the SDK.**

```text
Rewrite the worker on the Claude Agent SDK. Turn off every built-in tool, allow only my connector's four read-only tools, keep a turn limit and my dollar cap, and keep the OpenTelemetry trace with the run's session id and request ids. Run the triage for Karachi Foods and compare its result, cost and trace with step 3's.
```

**4. Add a gated action.**

```text
Add a local tool, propose_ready_to_pay, that appends a proposal row (invoice, company, reason, run id, time) to approvals.csv and never pays anything. Gate it two ways: a permission callback that denies it unless the invoice is a full three-way match, and, for allowed calls, an approval that pauses the run, shows me the proposal on the command line, and resumes with my answer. Add tests for allow, deny, approve and reject.
```

**5. Your design call: what counts as done.** The rail: no triage reaches a person until your own code has checked it. Yours: what the check demands. Nothing skipped and nothing listed twice is the minimum. Decide what else (a reason on every mismatch? amounts that add up? a cost ceiling?) and what happens to a triage that fails. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-04: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on what counts as done in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what happens to a triage my check rejects at 2 a.m., when nobody is watching, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

### 🧠 AI-free challenge (20 minutes)

With every AI app closed, read one of your own traces from step 03 or 04 on paper: which tools ran, in what order, why the run stopped and what it cost. Then compare with `run.md`. Write one line in `NOTES.md` under **AI-free challenge**: what you found, and what you couldn't.

### 🎙️ Defence rehearsal

In pairs, take turns: explain one run end to end from its trace, one isolation or approval decision, and one design call you made yourself, in your own words ([SUBMITTING, section 10](../../SUBMITTING.md#10-defend-your-project)). Your partner asks one question a grader would. You record the real defence at home, in one take.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] The worker runs on the Agent SDK with the same tools and limits
- [ ] The gated action pauses for approval and resumes, and refuses without it
- [ ] Your rule for done was committed before Claude saw it
- [ ] You read a trace on paper, without AI
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 3

Plan about 3 to 5 hours, plus defence 1. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 04: instruction 6 (the acceptance check), the optional OpenAI port (instruction 7), `run.md` and `trace.png` from a run that pauses for approval, a second AI's review, **the defence** (instruction 8), tag `step-04-done` and push.

**2. Practice questions,** on their own page: [step 4](https://panaversity.github.io/learn-self-improving-workers/practice/step-04.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 3.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 04.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 04 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 4](class-04.md)'s page.

**6. Submit milestone 1,** last, once everything above is committed, tagged and pushed: update the form with your fork's URL, `4` as the last step you completed and its evidence of a live worker, and your defence video's link ([SUBMITTING, section 8](../../SUBMITTING.md#8-submit-your-work)).

**Claude plan:** Claude Pro (Claude Code) and API credit; the Agent SDK runs only Claude models. **Free route:** the Agent SDK can't run on a free model, so build the same permission callback, pause and resume in your own loop, and say so in `NOTES.md`. If you plan to sit CCDV-F, run this step on Claude under your spending limit; it costs a few cents.

---

← [Class 2](class-02.md) · [All classes](README.md) · [Class 4](class-04.md) →
