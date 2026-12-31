# Class 19: Capstone: a self-improving worker, sold as work

**Steps:** [Step 25](../../step-25-capstone-self-improving-worker/README.md) · **two meetings of 3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** This is the bootcamp's final project. You build a new self-improving worker for a job you choose, from your own briefs rather than ready-made prompts: Stockroom's next desk, a vertical such as accounting, insurance or compliance, or a client of your own. Every decision is a design call. The client pays for outcomes, so the worker must do the job, learn under a gate and earn a margin. This class ends milestone 6. What you learn to check: every acceptance test is reported pass or fail with evidence, and "it learned" is the same golden set before and after.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [31.10 Build it in order, and count the cost](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/build-it-in-order-and-count-the-cost/), because the capstone is built in this lesson's order, from your own briefs.

- **Step 25:** [31.10 Build it in order, and count the cost](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/build-it-in-order-and-count-the-cost/), [31.11 From agent to AI worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-agent-to-ai-worker/), [31.12 What can go wrong](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/what-can-go-wrong/), [Chapter 31 reference](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/), [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/), [Automating Repeatable Processes with AI](https://agentfactory.panaversity.org/automating-repeatable-processes/overview/).

**New words:** **brief**, your own instructions for one part of the worker, written before Claude builds it; the capstone has no ready-made prompts; **core and extras**, the requirements every capstone must meet, plus at least two extras you choose and justify for your client; **acceptance test**, a pass-or-fail test in `CLIENT.md` that the client will judge the worker by; **handover**, `HANDOVER.md`: how the next person runs the worker, releases a change, rolls back, pauses a company and reads a trace; **customer adoption plan**, five lines on who uses it first, how they learn it, the number to watch, who supports it and when you meet again.

**By the end of this class, you can:**

- define a job, the outcome a client pays for and at least five acceptance tests, and choose the parts the worker really needs
- build a new self-improving worker from your own briefs, in the book's order, and take one lesson through every stage of the promotion protocol
- price it, hand it over, and defend it in a ten-minute defence and a demo video

**Your design calls:** step 25, the extras, and every part of the brief. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage), the Neon console, your portal and Stripe's dashboard in test mode.

**What you'll make** (some of it is finished at home):

*Step 25: Capstone: A Self-Improving Worker, Sold as Work*

A complete, deployed self-improving AI Worker for your chosen job, built from the core below plus at least two extras you justify for your client.

| Requirement | Core or extra | What it means | Bootcamp steps |
| --- | --- | --- | --- |
| A verified loop with a budget | Core | Every run stops by itself within turns, time and dollars, with a trace and a run record | 1, 2 |
| Governed reads through a connector | Core | The worker reads the client's records through an MCP server with tenant-scoped, read-only tools | 3 |
| A hosted worker, as reviewed files | Core | The agent, environment and policies are files applied with a plan and a lock file | 5 |
| One session, one person, one company | Core | Three identities, vaults chosen by the server, and a session matrix that passes | 6 |
| Triggers with nobody there | Core | A schedule or webhook, deduplicated, with an outer loop that checks the result | 7 |
| A golden set and a checked judge | Core | At least 40 cases you confirmed, failures named by cause, in CI | 8 |
| Output a program can trust | Core | A schema, validated in code, with evidence checked against the data | 9 |
| Governed actions | Core | Every outside action goes through an action layer with idempotency, approvals as rows, layered guardrails and an injection set | 12, 13 |
| Versioned, read-only memory | Core | Per company, mounted read-only, scratch per run, with a flag tool | 17 |
| Dreaming and the promotion protocol | Core | Candidates with evidence, validation, a regression run on a Neon branch, tiers, approval and rollback | 18, 19 |
| Priced by the outcome | Core | A defined billable outcome, metered from the record, in Stripe test mode, with a margin per company | 23 |
| Long runs | Extra | A progress file and context editing, measured on a long golden set | 10 |
| A Workflow around the agent | Extra | Rules and fixed steps in a Workflow, the agent only for judgement | 11 |
| Model routing and a release gate | Extra | A model per part, chosen by measurement, released to a canary first | 14 |
| Files in | Extra | Documents read into validated records, unsure fields sent to a person | 15 |
| Faults survived | Extra | A fault drill that ends every case in one known state, and a runbook | 16 |
| Always on | Extra | An inbox per company, a lease per case, timers and answers as events | 20 |
| A review desk | Extra | A sampled human review of finished work, with corrections fed to the dream | 21 |
| Service levels | Extra | Written service levels measured from the case record, with alerts and a status page | 22 |
| A second company's pilot | Extra | A company onboarded by data, with its own golden set and a pilot report | 24 |
| A port | Extra | The same worker, or one part of it, on OpenAI or an open model, with what changed | 1, 4 |

Your capstone folder also holds:

- `CLIENT.md`: the client, the job, the outcome they pay for, and their acceptance tests (at least five, each pass or fail)
- `JOB.md`: the job definition, with what enforces each line
- `ARCHITECTURE.md`: a diagram and one paragraph per part, with why each extra was worth its cost
- `PRICING.md`: the billable outcome, the price, the margin per company and what you credit when the worker is wrong
- `eval-report.md`: the golden set before learning and after at least one promoted lesson
- `HANDOVER.md`: how to run, release, roll back and pause the worker, for the person who takes it over
- A demo video of up to three minutes, for the client

## The plan for the two meetings

**Meeting 1**

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: build it in order, and count the cost | — | — |
| 0:15 | Define the problem: Claude interviews you as a cautious client and drafts `CLIENT.md` and `JOB.md` | Instruction 1 | Both drafts read and corrected by you |
| 1:15 | Choose the parts and the extras yourself, commit them, then let Claude challenge them | Instruction 2 | Your extras are committed, each with a reason |
| 2:00 | Each student presents client, job and extras to the room in two minutes | In the room | Every extra survived a question, or went |
| 2:30 | AI-free challenge | Below | One line in `NOTES.md` |
| 2:50 | Check and commit | Done today when | Pushed |

**Meeting 2 (a week or two later)**

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Status round: what works, what is stuck | — | — |
| 0:15 | Build in the book's order, with the instructor on hand | Instruction 3 | The next part of the build passes its tests |
| 2:00 | Defence rehearsal in pairs: your plan for the ten minutes | Below | Your partner asked you a grader's question |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 25: Capstone: A Self-Improving Worker, Sold as Work

Today: instructions 1 to 3, in this order. The [step itself](../../step-25-capstone-self-improving-worker/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** The AP desk is selling. Stockroom now wants its next desk, or, if you bring your own client, that client wants theirs. Either way, the client pays for outcomes, so show them a worker that does the job, learns from its mistakes under a gate, and earns a margin.

**1. Start a new thread for the capstone, and define the problem.**

```text
I'm starting my capstone in step-25-capstone-self-improving-worker/. Read AGENTS.md and this step's README. Interview me, as a cautious client would, about the job I chose: who does it today, what one finished outcome is, what a mistake costs, what the worker may never do, and how the client will judge the pilot. Then draft CLIENT.md with at least five pass-or-fail acceptance tests, and JOB.md. Don't write code yet. Never commit or push.
```

**2. Choose the parts, and justify the extras.** Choose your extras yourself first, in the Decisions table of `NOTES.md`, with the reason your client needs each, and commit them in GitHub Desktop before you ask Claude ([how](../../docs/design-calls.md)).

```text
From the capstone requirements table, plan the core for my job. Then read the extras I chose in the Decisions table of NOTES.md. Don't propose your own: challenge mine, tell me what each costs, and name anything I should leave out. I decide. Draft ARCHITECTURE.md with a diagram. Wait for my approval.
```

**3. Build in the book's order.** Write your own briefs, one per part, in `briefs/`, in the order of lesson 31.10: the verified loop, the instructions file, the trigger, memory with its guardrails, then dreaming last. For each brief, ask Claude to plan before it writes code, and to run the tests, the golden set and the cross-tenant suite after each part.

### 🧠 AI-free challenge (20 minutes)

With every AI app closed, the instructor gives your client a new requirement. Write which parts of your design it touches, which design call it reopens, and what it would cost to build. Write one line in `NOTES.md` under **AI-free challenge**: what you found, and what you couldn't.

### 🎙️ Defence rehearsal

In pairs, take turns: explain one run end to end from its trace, one isolation or approval decision, and one design call you made yourself, in your own words ([SUBMITTING, section 10](../../SUBMITTING.md#10-defend-your-project)). Your partner asks one question a grader would. You record the real defence at home, in one take.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] `CLIENT.md` and `JOB.md` are yours, not Claude's draft as it came
- [ ] Your extras were committed before Claude challenged them
- [ ] You sized a change request without AI
- [ ] Meeting 2: the build has started in the book's order
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 19

Plan about 14 to 24 hours, over two to three weeks, plus defence 6 and the demo video. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 25: over two to three weeks: the rest of instruction 3 (the briefs and the build in the book's order), instruction 4 (one lesson, properly), instruction 5 (price it and hand it over), instruction 6 (improve, review and defend: the acceptance tests with evidence, the business-value sheet and adoption plan, a second AI's review, the demo video and the ten-minute **defence**), tag `step-25-done` and push.

**2. Practice questions,** on their own page: [step 25](https://panaversity.github.io/learn-self-improving-workers/practice/step-25.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 19.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 25.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 25 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 20](class-20.md)'s page.

**6. Submit milestone 6,** last, once everything above is committed, tagged and pushed: update the form with your fork's URL, `25` as the last step you completed and its evidence of a live worker, your demo video's and your defence video's links ([SUBMITTING, section 8](../../SUBMITTING.md#8-submit-your-work)).

**Claude plan:** Claude Pro (Claude Code) and API credit for whatever your job needs. **Free route:** name every paid feature you leave out and its free substitute in `NOTES.md`; the capstone is graded the same way.

---

← [Class 18](class-18.md) · [All classes](README.md) · [Class 20](class-20.md) →
