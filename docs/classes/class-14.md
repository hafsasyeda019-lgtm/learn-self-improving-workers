# Class 14: Versioned memory and dreaming

**Steps:** [Step 17](../../step-17-versioned-memory/README.md), [Step 18](../../step-18-dreaming/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** The worker is measured, governed and in production, and it still asks Lahore Traders' clerk the same question every Monday. In the first half you give it a memory, and make that memory safe before it holds a single lesson: versioned, read-only per run, one per company, with a flag tool. In the second half you build dreaming: a loop that notices patterns no single run can see and proposes lessons, with evidence, to a separate store. Tomorrow's runs read nothing new until class 15's gate. What you learn to check: hash the published memory before and after a dream, and run a dream for one company to show it never reads another's sessions.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [31.3 Memory in four layers](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-in-four-layers/), because class 14 gives the worker a memory and a second loop that proposes lessons, and this lesson shows where each kind of knowledge belongs.

- **Step 17:** [31.1 A smarter model is not a better worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/a-smarter-model-is-not-a-better-worker/), [31.2 Two loops over one memory](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/two-loops-over-one-memory/), [31.3 Memory in four layers](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-in-four-layers/), [31.4 Making memory safe](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/making-memory-safe/), [31.8 Memory never overrides policy](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-never-overrides-policy/).
- **Step 18:** [31.5 Dreaming: a second loop](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/dreaming-a-second-loop/), [31.2 Two loops over one memory](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/two-loops-over-one-memory/), [31.12 What can go wrong](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/what-can-go-wrong/).

**New words:** **four layers**, where knowledge lives: instructions, the company's policy, its memory notes, and each run's scratch space; **published version**, a numbered, read-only version of a company's memory that every run mounts; **scratch space**, the only place a run may write, its own, thrown away after the run; **flag**, the worker's report, through `flag_gap`, of knowledge it found missing or wrong; **dream**, a second loop that reads a company's recent sessions, flags and memory, and proposes lessons as candidates; **candidate**, a proposed change to memory with the evidence for it, written to a separate store, never to published memory.

**By the end of this class, you can:**

- give the worker a memory in four layers: versioned Markdown files per company, mounted read-only at a published version, with a scratch space per run
- give it a `flag_gap` tool to report missing or wrong knowledge, and prove with a test suite that memory is safe
- build dreaming: a weekly loop per company that proposes lessons, with evidence, to a separate candidates store, under promotion rules you wrote first

**Your design calls:** step 17, where each kind of knowledge lives; step 18, the promotion rules. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage), the Neon console and your portal.

**What you'll make** (some of it is finished at home):

*Step 17: Versioned Memory*

A `memory/` service in the portal Worker and R2: for each company, `published/v1/` (`instructions.md`, `index.md` and `notes/` pages, all empty of lessons at first), a `scratch/<run>/` space per run, and a `versions` table in Neon (org_id, version, author or session, hash, published time) under forced row-level security. Each session mounts its company's current published version read-only, plus Stockroom's shared layer read-only. A `flag_gap` custom tool writes a flag (session, invoice, what was missing, evidence) to a `flags` table. A memory-safety test suite proves the four guardrails, and the golden set proves memory didn't make the worker worse.

*Step 18: Dreaming*

A `dream` job in the portal Worker, scheduled weekly per company and after any rollback, that selects that company's sessions from the past week (only that company's, never a time window across companies), runs a Managed Agents dream over the company's published memory, those sessions and its open flags, with Stockroom's dream instructions, and writes the output to a candidates store, `org:<orgId>:memory/candidates/<dream>/`, one file per candidate. Each candidate records what was seen, the proposed change, its scope, and the evidence (session ids and the lines that show it). `docs/promotion-rules.md`, written before the first dream, sets what counts as an independent session and the minimum evidence. A test proves the published memory is byte-for-byte unchanged after a dream.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: memory in four layers, read-only at a published version | — | — |
| 0:15 | Copy | Step 17, instruction 1 | The step runs as before |
| 0:25 | Your design call: where each kind of knowledge lives. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Step 17, instruction 2 | `step-17: design call` is committed |
| 0:45 | Plan the memory | Step 17, instruction 3 | You have read and approved the plan |
| 1:10 | Build the store | Step 17, instruction 4 | Memory is versioned and mounted read-only |
| 2:00 | The flag tool | Step 17, instruction 5 | The worker can flag, but never write, its memory |
| 2:40 | Peer check: swap seats, read your classmate's trace and `run.md`, try a run for another company or an action that should need approval | Below | You told them what you found |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 17: Versioned Memory

Today: instructions 1 to 5, in this order. The [step itself](../../step-17-versioned-memory/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Lahore Traders' biggest supplier writes credits on its own form, and every week the worker asks the clerk the same question about it. Stockroom wants the worker to remember, but a wrong note that every run reads would be worse than no memory at all.

**1. Start a new thread for this step, then copy your step 16 code.**

```text
Copy my step-16 code into step-17-versioned-memory/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers, the R2 bucket and the hosted resources to step 17, create a Neon branch step-17 from step-16, and point everything at it. Run all tests and the eval.
```

**2. Your design call: where each kind of knowledge lives.** The rails: memory never overrides policy, each company's memory is its own, and published memory is read-only to a run. Yours: sort what the AP worker knows into the four layers of book lessons 31.2 to 31.4. For each kind of note (a supplier's habits, a tool quirk, a company's approval rule, a one-off correction), decide whether it belongs in a company's memory, Stockroom's shared layer, ap_policies, the case record or the business system. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-17: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on where each kind of knowledge lives in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me where a note like "this supplier always rounds down" belongs, and why not somewhere else, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**3. Plan the memory.**

```text
Read book lessons 31.2 to 31.4 and 31.8, and the Managed Agents memory docs. Use the sorting from my design call for where each kind of note lives. Then plan one memory store per company, a read-only shared layer, versions with an author or session, a read-only mount per session, scratch space per run, and a hash check on every write. Wait for my approval.
```

**4. Build the store.**

```text
Build the memory service: published versions per company in R2 under org:<orgId>:memory/, a versions table in Neon under forced row-level security, and a scratch/<run>/ space per run. Mount the company's current published version and Stockroom's shared layer read-only into each session, and give the run write access to its own scratch space only. Start v1 with an instructions.md under 40 lines that says what memory is for, not how to use it, and an empty index.
```

**5. The flag tool.**

```text
Add a flag_gap custom tool: it records the session, the invoice, what knowledge was missing or wrong, and the evidence (tool results, document lines) in a flags table, and changes nothing else. Update the instructions so the worker flags a gap when it meets one and still asks the clerk.
```

### 🔍 Peer check (10 minutes)

Swap seats with a classmate. Read their trace and `run.md`, try a run for another company, try an action that should need approval, and read their diff. Tell them what you found before they commit; it isn't graded.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] Memory is per company, versioned and read-only to the worker
- [ ] Where each kind of knowledge lives was committed before Claude saw it
- [ ] The flag tool records a flag and changes nothing else
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 14

Plan about 9 to 13 hours. This is a heavy week: finish each step's build first, because the next step starts from a copy of it; if you run short, see what to cut first. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 17: instruction 6 (prove it is safe), the run evidence and the eval report, tag `step-17-done` and push. Step 18: all of step 18: copy, give the dream something to find, the design call on the promotion rules (written and committed before the first dream), build the dream and check it, its run evidence, tag `step-18-done` and push.

**2. Practice questions,** on their own pages: [step 17](https://panaversity.github.io/learn-self-improving-workers/practice/step-17.html) and [step 18](https://panaversity.github.io/learn-self-improving-workers/practice/step-18.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 14.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 17.
Use the practice-questions skill for the book's questions for step 18.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 17 before I commit.
Use the work-checker skill to check my step 18 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 15](class-15.md)'s page.

**Claude plan:** Claude Pro (Claude Code) and API credit; dreams run weekly, never daily. R2 is on Cloudflare's free allowance. **Free route:** Managed Agents memory stores are Claude only, so keep the four layers as R2 files that your loop mounts read-only; the dream runs on your free model with the same rules.

---

← [Class 13](class-13.md) · [All classes](README.md) · [Class 15](class-15.md) →
