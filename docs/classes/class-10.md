# Class 10: The action layer: governed actions on money

**Steps:** [Step 12](../../step-12-action-layer/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** Until now the worker could only read and propose. Now Stockroom becomes responsible for money moving: no invoice may be marked ready to pay without the approval its policy requires, no action may happen twice, and for every invoice Stockroom must show who decided what, and when. You decide which actions need a person, then build the action layer, the approvals page and the case record, and make the action layer a boundary a CI check enforces. What you learn to check: call the same action twice with the same key and read the ledger; try an action without its approval and read the case record.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [28.1 An agent that reads untrusted content and can act](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/an-agent-that-reads-and-acts/), because class 10 gives the worker real actions on money, and this lesson explains why an agent that reads strangers' text and can act is the dangerous pairing.

- **Step 12:** [28.1 An agent that reads untrusted content and can act](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/an-agent-that-reads-and-acts/), [28.4 Least privilege for tools, data and network](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/least-privilege/), [28.5 Hooks as deterministic enforcement](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/hooks-as-deterministic-enforcement/), [22.5 Who decides whether a tool may run?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/who-may-run-a-tool/), [23.8 Which tools may run without asking?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/permission-policies/), [31.8 Memory never overrides policy](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-never-overrides-policy/), [31.11 From agent to AI worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-agent-to-ai-worker/), [Chapter 31 reference: How does one action stay safe?](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/#how-does-one-action-stay-safe).

**New words:** **action layer**, a Worker every governed action goes through: policy check, approval, idempotency key, ledger and outbox, then the action; **idempotency key**, a key that makes a repeated call do nothing the second time, so no action happens twice; **outbox**, a row written in the same transaction as the action, which a dispatcher later sends to the outside system and confirms; **approval as a row**, a person's approval recorded in an `approvals` table, never inferred from text; **case record**, an append-only `case_events` table that records every step of every invoice: received, matched, held, asked, approved, acted, confirmed; **knowledge record**, the company's policies, such as `ap_policies`, which no memory or model output can override.

**By the end of this class, you can:**

- give the worker its first real actions, `mark_ready_to_pay` and `apply_supplier_credit`, through an action layer with a policy check, an approval when policy requires it, an idempotency key, a ledger and an outbox
- record every step of every invoice in an append-only case record, so you can always say where an invoice stands and how it got there
- decide which actions need a person's approval, and make the action layer a boundary that a CI check enforces

**Your design calls:** step 12, which actions need a person's approval. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage), the Neon console and your portal.

**What you'll make** (some of it is finished at home):

*Step 12: The Action Layer*

`step-12-action-layer/actions/`, a Worker (`lsiw-step-12-actions`) offering two custom tools to the hosted worker, `mark_ready_to_pay` and `apply_supplier_credit`. Each call gets an idempotency key, is checked against the company's `ap_policies` (approval thresholds, a supplier on hold, an amount over the purchase order), waits for an `approvals` row made by the AP manager in the portal when policy requires it, and writes the action and its outbox row in one transaction. A dispatcher sends the outbox to the company's (mocked) accounting system and records its confirmation. A `case_events` table, append-only, records every step of every invoice: received, matched, held, asked, approved, acted, confirmed.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: an agent that reads untrusted content and can act | — | — |
| 0:15 | Copy, and plan the action lifecycle | Instructions 1 and 2 | You have read and approved the plan |
| 0:50 | Client role-play: Lahore Traders' finance controller | Below | Three lines in `NOTES.md` |
| 1:00 | Your design call: which actions need a person's approval. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Instruction 3 | `step-12: design call` is committed |
| 1:20 | Build the action layer: idempotency keys, the ledger and the outbox | Instruction 4 | The same action sent twice is done once |
| 2:40 | Peer check: swap seats, read your classmate's trace and `run.md`, try a run for another company or an action that should need approval | Below | You told them what you found |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 12: The Action Layer

Today: instructions 1 to 4, in this order. The [step itself](../../step-12-action-layer/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Stockroom will now be responsible for money moving. No invoice may be marked ready to pay without the approval its policy requires, no action may happen twice, and for every invoice Stockroom must be able to show who decided what, and when.

**1. Start a new thread for this step, then copy your step 11 code.**

```text
Copy my step-11 code into step-12-action-layer/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers and hosted resources to step 12, create a Neon branch step-12 from step-11, and point everything at it. Run all tests and the eval.
```

**2. Plan the action lifecycle.**

```text
Read the Chapter 31 reference sections "What does a complete stack look like?" and "How does one action stay safe?", book lesson 31.11, and the Managed Agents custom tools docs. Plan an action layer Worker for two actions, mark_ready_to_pay and apply_supplier_credit: the lifecycle of one action, the idempotency key, the ledger, outbox and approvals tables, an ap_policies table as the knowledge record and an append-only case_events table as the case record, all with org_id and forced row-level security. Explain why policy must live here and not in the prompt. Wait for my approval.
```

**3. Your design call: which actions need a person's approval.** The rails: every governed action goes through the action layer with an idempotency key, an outbox and an approvals row, and the worker can never approve. Yours: what needs a person. Every action? Payments over a threshold you set? Every credit, however small? A second approver above some amount? Write the answer as rows in ap_policies, so each company can differ. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-12: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on which actions need a person's approval in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what stops someone splitting one large payment into several below my threshold, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**4. Build the action layer.**

```text
Build actions/ as lsiw-step-12-actions, offered to the hosted worker as custom tools. Each call: derive an idempotency key, check the company's ap_policies, create a pending action, wait for an approval row when policy requires one, re-check the person behind the run, then write the action and its outbox row in one transaction. Add a dispatcher that delivers the outbox to a mocked accounting API, records its confirmation, and is safe on retry. Remove propose_ready_to_pay. Add tests: the same action sent three times runs once, and a crash between the ledger and the dispatcher loses nothing.
```

### 🎭 Client role-play (10 minutes)

Your buddy plays Lahore Traders' finance controller, who must sign off the approval rules; ask until you know which actions they want to see before they happen. Then swap roles. Write three lines in `NOTES.md` under **Client role-play**: what the client said, what you learned, what you changed.

### 🔍 Peer check (10 minutes)

Swap seats with a classmate. Read their trace and `run.md`, try a run for another company, try an action that should need approval, and read their diff. Tell them what you found before they commit; it isn't graded.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] Every governed action goes through the action layer, with an idempotency key
- [ ] Your approval rules were committed before Claude saw them
- [ ] Three role-play lines are in `NOTES.md`
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 10

Plan about 5 to 7 hours. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 12: instruction 5 (approvals in the portal), instruction 6 (the case record), instruction 7 (the action layer as a boundary, with its CI check), the run evidence and the eval report, tag `step-12-done` and push.

**2. Practice questions,** on their own page: [step 12](https://panaversity.github.io/learn-self-improving-workers/practice/step-12.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 10.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 12.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 12 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 11](class-11.md)'s page.

**Claude plan:** Claude Pro (Claude Code) and API credit. Everything else is on the free plans. **Free route:** nothing changes beyond the free model; the action layer is plain Workers and Neon.

---

← [Class 9](class-09.md) · [All classes](README.md) · [Class 11](class-11.md) →
