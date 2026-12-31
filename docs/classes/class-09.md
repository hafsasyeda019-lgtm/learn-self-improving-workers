# Class 9: Workflows, agents and subagents

**Steps:** [Step 11](../../step-11-workflows-agents-subagents/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** Most invoices match, and Stockroom doesn't want to pay a model to confirm what a rule can. You decide the shape of the job first, then build a Workflow that does the fixed steps in code and calls the agent only for the exceptions, with a subagent for the hardest. You measure accuracy, time and cost against the all-agent version from class 8. This class ends milestone 3. What you learn to check: an exact match that reaches the model is a bug, and the trace proves it either way.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [27.1 Workflow or agent](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-or-agent/), because class 9 splits the job between a fixed Workflow and an agent, and this lesson says when each fits.

- **Step 11:** [27.1 Workflow or agent](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-or-agent/), [27.2 Workflow patterns](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-patterns/), [27.3 An orchestrator and its subagents](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/an-orchestrator-and-its-subagents/), [27.4 What a subagent gets, and what it hands back](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/what-a-subagent-gets/), [27.5 Where it runs](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/where-it-runs/), [27.6 Diagnosing a misbehaving agent](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/diagnosing-a-misbehaving-agent/), [23.17 Which extras are worth their cost, and where should the worker run?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/patterns-and-when-to-host-it-yourself/), [23.18 What is still mine to design?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/designing-a-hosted-worker/), [31.10 Build it in order, and count the cost](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/build-it-in-order-and-count-the-cost/), [Chapter 31 reference: What does a complete stack look like?](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/#what-does-a-complete-stack-look-like).

**New words:** **workflow**, fixed steps in a fixed order, written in code; here, a Cloudflare Workflow that runs the payment run; **agent**, a model choosing its next step; used only where judgement is needed; **subagent**, an agent called with a narrow brief and its own context, which hands back a structured finding; **exception**, an invoice that code can't settle: a changed price, a short shipment, a duplicate; **the simplest shape that works**, the least agentic design that meets the target, chosen by measuring.

**By the end of this class, you can:**

- split the payment run: a Cloudflare Workflow settles exact matches by code and hands only the exceptions to the agent
- give the agent a subagent for hard exceptions, with a narrow brief, its own context and a structured finding
- measure the new shape against step 10's all-agent one, and defend the shape you chose in your milestone 3 defence

**Your design calls:** step 11, the shape of the job. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage), the Neon console and your portal.

**What you'll make** (some of it is finished at home):

*Step 11: Workflows, Agents and Subagents*

A `PaymentRun` Workflow in the portal Worker: gather the company's open invoices, match exact three-way matches by code (recorded with the rule that matched), start one agent session for the exceptions, wait for its structured result, and prepare a payment-run proposal for the AP manager. The agent can call an `investigate_exception` subagent with only the invoice, its purchase order, receipts and supplier history, which returns a structured finding. The golden set now runs through the Workflow, and `eval-report.md` compares step 10's all-agent shape with this one.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: workflow or agent, and what a subagent gets | — | — |
| 0:15 | Copy | Instruction 1 | The step runs as before |
| 0:25 | Your design call: the shape of the job. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Instruction 2 | `step-11: design call` is committed |
| 0:45 | The payment run | Instruction 3 | The fixed steps run as a Workflow |
| 1:25 | A subagent for hard exceptions | Instruction 4 | The subagent gets only what its brief gives it |
| 2:00 | AI-free challenge | Below | One line in `NOTES.md` |
| 2:20 | Defence rehearsal in pairs | Below | Your partner asked you a grader's question |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 11: Workflows, Agents and Subagents

Today: instructions 1 to 4, in this order. The [step itself](../../step-11-workflows-agents-subagents/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Most invoices match. Stockroom doesn't want to pay a model to confirm what a rule can, or to explain why a simple match took a minute. Use the agent where judgement is needed, and nowhere else.

**1. Start a new thread for this step, then copy your step 10 code.**

```text
Copy my step-10 code into step-11-workflows-agents-subagents/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers and hosted resources to step 11, create a Neon branch step-11 from step-10, and point everything at it. Run all tests and the eval.
```

**2. Your design call: the shape of the job.** First, without Claude, write the table yourself in the Decisions table of `NOTES.md`: each part of the AP job as a rule, a Workflow step, the agent's judgement or a subagent's narrow task, with your reason, and commit it in GitHub Desktop (`step-11: design call`) before you ask Claude ([how](../../docs/design-calls.md)). Then let Claude challenge it.

```text
Read Anthropic's "Building effective agents" and the Chapter 31 reference section on the complete stack. Then read my table in NOTES.md. Don't redo it. For each row, say whether you would put that part somewhere else and why, name any part I missed, and ask me about the row you disagree with most, one question at a time. I decide. Record my final table, marked "Me", and wait for my approval.
```

**3. The payment run.**

```text
Build a PaymentRun Cloudflare Workflow in the portal Worker, in the shape of my table (where my table differs from this prompt, my table wins, and you tell me what changes), started from the morning trigger and the portal: gather open invoices for one company, settle exact three-way matches by code and record the rule, start one agent session for the rest with the tenant envelope, wait for its TriageResult, and prepare a payment-run proposal for the AP manager. It never pays. Every step is idempotent and re-checks the person or service identity behind the run before it writes.
```

**4. A subagent for hard exceptions.**

```text
Give the agent one subagent, investigate_exception, with a narrow brief, only the read-only tools it needs, and its own context: it gets one invoice and returns a structured finding with evidence. Explain how its cost and trace show up in the parent session.
```

### 🧠 AI-free challenge (20 minutes)

With every AI app closed, read a failed golden-set case from your own eval report and name the failure by its cause (the prompt, the context, the tool, the data or the judge), with the line that shows it. Write one line in `NOTES.md` under **AI-free challenge**: what you found, and what you couldn't.

### 🎙️ Defence rehearsal

In pairs, take turns: explain one run end to end from its trace, one isolation or approval decision, and one design call you made yourself, in your own words ([SUBMITTING, section 10](../../SUBMITTING.md#10-defend-your-project)). Your partner asks one question a grader would. You record the real defence at home, in one take.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] The fixed steps run as a Workflow and the exceptions go to an agent
- [ ] Your shape of the job was committed before Claude saw it
- [ ] You named a failure by its cause, without AI
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 9

Plan about 3 to 5 hours, plus defence 3. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 11: instruction 5 (measure), `run.md`, `trace.png`, `portal.png` and the eval report, a second AI's review, **the defence** (instruction 6), tag `step-11-done` and push.

**2. Practice questions,** on their own page: [step 11](https://panaversity.github.io/learn-self-improving-workers/practice/step-11.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 9.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 11.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 11 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 10](class-10.md)'s page.

**6. Submit milestone 3,** last, once everything above is committed, tagged and pushed: update the form with your fork's URL, `11` as the last step you completed and its evidence of a live worker, and your defence video's link ([SUBMITTING, section 8](../../SUBMITTING.md#8-submit-your-work)).

**Claude plan:** Claude Pro (Claude Code) and API credit; this shape should cost less per invoice than step 10's. Workflows are on Cloudflare's free plan. **Free route:** the Workflow runs the same; the agent and subagent are calls to your free model with the same briefs.

---

← [Class 8](class-08.md) · [All classes](README.md) · [Class 10](class-10.md) →
