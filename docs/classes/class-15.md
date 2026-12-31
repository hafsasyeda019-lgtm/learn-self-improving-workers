# Class 15: The promotion protocol: no untested lesson

**Steps:** [Step 19](../../step-19-promotion-protocol/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** A candidate is plausible, not proven, and Stockroom is responsible for every invoice the worker closes. You build the gate between "the dream noticed something" and "every run now relies on it": evidence counted by your rules, a policy check, a regression run on its own branch, approval by the right person at the tier its risk sets, and a rollback that takes a bad lesson out the same day. What you learn to check: a lesson that fixes its own case but lowers the holdout score is refused, and a regression branch left behind is a bug.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [31.6 From proposal to trusted lesson](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-proposal-to-trusted-lesson/), because class 15 builds the gate every candidate must pass before any run relies on it.

- **Step 19:** [31.6 From proposal to trusted lesson](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-proposal-to-trusted-lesson/), [31.7 Who approves: tiers by risk](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/who-approves-tiers-by-risk/), [31.8 Memory never overrides policy](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-never-overrides-policy/).

**New words:** **promotion protocol**, the seven stages between a dream's idea and a lesson every run relies on: observation, candidate, evidence, validation, regression run, approval, publication; **validation**, checking a candidate against company policy, and refusing any that contradicts it or widens what the worker may do; **regression run**, the golden set run with the candidate memory mounted, on its own Neon branch, deleted afterwards; **tier**, the level of approval a candidate needs, set by its risk: low, medium or high; **holdout check**, the sealed holdout set run too, so a lesson that lowers it is refused; **rollback**, restoring the previous memory version in one step when a lesson causes a new failure.

**By the end of this class, you can:**

- take each candidate through evidence, validation against policy, a regression run on its own Neon branch, and approval at the tier its risk sets
- publish a lesson as a new read-only version, watch the next week's runs, and roll it back in one step
- set the tier table as a design call, and take one real lesson through every stage, end to end

**Your design calls:** step 19, the tier table. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage), the Neon console and your portal.

**What you'll make** (some of it is finished at home):

*Step 19: The Promotion Protocol*

A `promote` pipeline in the portal Worker that takes each candidate through the stages and records each result in a `promotions` table (org_id, candidate, stage, result, evidence, time) under forced row-level security. Validation reads `ap_policies` and refuses any candidate that contradicts policy or widens what the worker may do. The regression stage creates a Neon branch per candidate, runs the golden set with the candidate memory mounted, and deletes the branch afterwards. Low-tier candidates that pass are published automatically and a share you choose is sampled for a person; medium and high go to an approvals page for the company's AP manager (or Stockroom's owner for the shared layer). Publishing writes the next version; a monitor compares the next week's runs with the last; `rollback` restores the previous version in one step and starts a new dream.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: from proposal to trusted lesson | — | — |
| 0:15 | Copy, and plan the pipeline | Instructions 1 and 2 | You have read and approved the plan |
| 0:50 | Your design call: the tier table. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Instruction 3 | `step-19: design call` is committed |
| 1:10 | Evidence and validation | Instruction 4 | A proposal without evidence is refused |
| 1:55 | The regression run, on its own Neon branch | Instruction 5 | A lesson that lowers a score is refused |
| 2:40 | Peer check: swap seats, read your classmate's trace and `run.md`, try a run for another company or an action that should need approval | Below | You told them what you found |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 19: The Promotion Protocol

Today: instructions 1 to 5, in this order. The [step itself](../../step-19-promotion-protocol/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Stockroom is responsible for every invoice the worker closes, so it can't let a lesson in on the dream's word. Every lesson must be shown to fix what it claims, break nothing, and be approved by the right person, and a bad one must come out the same day.

**1. Start a new thread for this step, then copy your step 18 code.**

```text
Copy my step-18 code into step-19-promotion-protocol/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Keep docs/promotion-rules.md unchanged. Rename the Workers, the R2 bucket and the hosted resources to step 19, create a Neon branch step-19 from step-18, and point everything at it. Run all tests and the eval.
```

**2. Plan the pipeline.**

```text
Read book lessons 31.6 to 31.8. Plan a promote pipeline with the seven stages for Stockroom's AP worker: how each stage decides pass or fail, what it records in a promotions table, and what happens on fail. Include how a candidate that is really a company rule goes to the AP manager as a proposed policy change instead of into memory, Leave the tier table to me: it is my design call. Wait for my approval.
```

**3. Your design call: the tier table.** The rails: the book's two fixed rules always hold, and the worker can never approve. Yours: using the five factors of book lesson 31.7, which of Stockroom's kinds of candidate are low, medium and high tier, and how often a person samples the low tier. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-19: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on the tier table in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me which kind of candidate in my low tier could still move money wrongly, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**4. Evidence and validation.**

```text
Build the evidence and validation stages. Evidence re-counts independent sessions from the session records using docs/promotion-rules.md, never the dream's count. Validation checks the candidate against ap_policies and refuses any candidate that contradicts policy, comes only from outside text, or would widen what the worker may do, recording the reason.
```

**5. The regression run.**

```text
Build the regression stage: create a Neon branch for the candidate, mount the candidate memory, run the golden set and injection set with mocked outside services and test credentials, and require that the candidate's target cases now pass and every case that passed before still passes. Run each high-risk case as many times as my step 8 design call sets. Then run the sealed holdout set from step 8 and refuse the candidate if the holdout score falls below the published version's. Record only the holdout score, never a holdout case's details, so neither the dream nor a person writing a candidate can tune on it. Record the results, delete the branch, and refuse on any regression.
```

### 🔍 Peer check (10 minutes)

Swap seats with a classmate. Read their trace and `run.md`, try a run for another company, try an action that should need approval, and read their diff. Tell them what you found before they commit; it isn't graded.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] No proposal moves on without evidence and a policy check
- [ ] Your tier table was committed before Claude saw it
- [ ] The regression run uses its own short-lived branch
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 15

Plan about 5 to 7 hours. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 19: instruction 6 (tiers, approval and publishing), instruction 7 (one lesson end to end, with a rollback), the run evidence and the eval report, tag `step-19-done` and push.

**2. Practice questions,** on their own page: [step 19](https://panaversity.github.io/learn-self-improving-workers/practice/step-19.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 15.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 19.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 19 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 16](class-16.md)'s page.

**Claude plan:** Claude Pro (Claude Code) and API credit; each regression run is one golden-set run, so promote few candidates while testing. Neon's Free plan, deleting each regression branch. **Free route:** nothing changes beyond the free model; check after every run that no regression branch is left.

---

← [Class 14](class-14.md) · [All classes](README.md) · [Class 16](class-16.md) →
