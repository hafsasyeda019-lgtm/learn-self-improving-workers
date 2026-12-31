# Class 4: A hosted worker with a budget on every run

**Steps:** [Step 05](../../step-05-hosted-worker/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** Stockroom can't run its customers' work on an engineer's laptop. You move the worker to Claude Managed Agents, where Anthropic runs the loop, the tools and a sandbox for each session, and you keep everything that is still yours: what the agent is, where its sandbox may reach, which tools run without asking, and how much a run may spend. Every change goes through files a reviewer can read. Before the build, you decide, alone, what the hosted worker may do without a person. What you learn to check: change the agent in the Console by hand and watch `apply` refuse, and try to reach a second host from the sandbox and watch it fail.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [23.2 What is a hosted worker made of?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/four-resources/), because class 4 moves the worker to Claude Managed Agents, and this lesson names the four resources students will keep as files.

- **Step 05:** [23.1 What moves when the worker leaves my laptop?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/the-worker-leaves-the-laptop/), [23.2 What is a hosted worker made of?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/four-resources/), [23.3 Why did the session go quiet?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/reading-a-session/), [23.4 How do I change the worker so that every change is reviewed?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/resources-as-code/), [23.5 What stops a run from spending too much?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/a-budget-on-every-run/), [23.7 Where can the worker send data?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/the-sandbox-and-its-network/), [23.8 Which tools may run without asking?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/permission-policies/).

**New words:** **agent, environment, session, events**, Managed Agents' four resources: what the worker is, where its sandbox may reach, one run of it, and the stream of what happened; **resources as code**, the agent and its environment kept as reviewed files, applied with a plan and a lock file, so no change bypasses git; **session budget**, the most a single session may spend, set from your measured costs; **network allow list**, the only hosts the sandbox may reach; here, exactly one: your connector; **permission policy**, allow, ask or deny for each tool, decided by you and written in a file.

**By the end of this class, you can:**

- move the AP worker to Claude Managed Agents, with its agent, environment and permission policies as files applied through a plan and a lock file
- start a session for one company with a budget set from your step 4 costs, stream its events and write its run record
- decide what the hosted worker may do alone, and prove the sandbox can reach your connector and nothing else

**Your design calls:** step 05, what the hosted worker may do alone. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage) and the Neon console.

**What you'll make** (some of it is finished at home):

*Step 05: A Hosted Worker on Claude Managed Agents*

`step-05-hosted-worker/agent/` holds the AP worker as files: `agent.yaml` (model, instructions and tools), `environment.yaml` (the sandbox, with a network allow list of exactly one host, your connector), `policies.yaml` (allow, ask or deny for each tool, as you decide; at least, `propose_ready_to_pay` is never allowed without a person) and a lock file. A small `apply` script shows a plan and refuses to apply a change made outside the files. A `start-session` script starts a session for one company with a budget you set from your step 4 costs, streams its events, and writes the run record. The connector is copied and renamed `lsiw-step-05-connector`.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: what a hosted worker is made of, and a budget on every run | — | — |
| 0:15 | Copy | Instruction 1 | The step runs as before |
| 0:25 | Client role-play: Stockroom's head of finance | Below | Three lines in `NOTES.md` |
| 0:35 | Your design call: what the hosted worker may do alone. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Instruction 2 | `step-05: design call` is committed |
| 0:55 | Plan the hosted worker | Instruction 3 | You have read and approved the plan |
| 1:20 | Resources as code | Instruction 4 | The agent and environment are files, applied by your script |
| 2:00 | A session with a budget | Instruction 5 | A session runs and stops within its budget |
| 2:40 | Peer check: swap seats, read your classmate's trace and `run.md`, try a run for another company or an action that should need approval | Below | You told them what you found |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 05: A Hosted Worker on Claude Managed Agents

Today: instructions 1 to 5, in this order. The [step itself](../../step-05-hosted-worker/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Stockroom can't run its customers' work on an engineer's laptop. Host the worker, cap every run at a few cents, and make every change to it something a reviewer can read in a pull request.

**1. Start a new thread for this step, then copy your step 4 code.**

```text
Copy my step-04 code into step-05-hosted-worker/, skipping README.md, NOTES.md, run.md, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the connector Worker to lsiw-step-05-connector, create a Neon branch step-05 from step-04 and point the connector at it. Keep the step 4 worker in worker/ for comparison, and create an empty agent/ folder.
```

**2. Your design call: what the hosted worker may do alone.** The rails: your connector is its only MCP server, its network allow list holds only your connector's host, every session has a budget, and propose_ready_to_pay never runs without a person. Yours: for each tool, allow, ask or deny, and the size of a session's budget, worked out from your step 4 costs. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-05: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on what the hosted worker may do alone in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me why each tool I set to allow shouldn't be ask instead, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**3. Plan the hosted worker.**

```text
Read the Managed Agents overview, agent setup, environments, sessions, budgets and permission policies docs, and book lessons 23.2 and 23.4. Explain the four resources and which are shared or per run. Then plan agent.yaml, environment.yaml and policies.yaml for my AP worker: my connector as its only MCP server, a network allow list of my connector's host only, the permission for each tool from my design call. Name every resource with the step number. Wait for my approval.
```

**4. Resources as code.**

```text
Write the files and an apply script that prints a plan of what would change, applies it only when I confirm, records the resource ids and versions in a lock file, and refuses if the live resources differ from the lock file (a change made outside the files). Show me the plan before you apply anything.
```

**5. A session with a budget.**

```text
Write start-session: it takes a company, gets the worker's service token for that company, starts a session with the budget from my design call, streams its events into my OpenTelemetry trace, and writes run.md from the events: trigger, company, tools called, the stop reason, cost and ids. Run it for Karachi Foods. Then run it once with a budget too small to finish, and explain from the events alone why the session stopped.
```

### 🎭 Client role-play (10 minutes)

Your buddy plays Stockroom's head of finance, who signs the API bill; ask questions until you know what they need from the hosted worker's budget and permissions. Then swap roles. Write three lines in `NOTES.md` under **Client role-play**: what the client said, what you learned, what you changed.

### 🔍 Peer check (10 minutes)

Swap seats with a classmate. Read their trace and `run.md`, try a run for another company, try an action that should need approval, and read their diff. Tell them what you found before they commit; it isn't graded.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] The agent, environment and policies are files, applied by a script
- [ ] A session runs with a budget and stops by itself
- [ ] What the worker may do alone was committed before Claude saw it
- [ ] Three role-play lines are in `NOTES.md`
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 4

Plan about 3 to 5 hours. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 05: instruction 6 (prove the open door: exactly one host reachable), a second session for the other company, `run.md` and `trace.png` from one of them, tag `step-05-done` and push.

**2. Practice questions,** on their own page: [step 5](https://panaversity.github.io/learn-self-improving-workers/practice/step-05.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 4.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 05.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 05 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 5](class-05.md)'s page.

**Claude plan:** Claude Pro (Claude Code) and API credit; Managed Agents sessions use model time, so keep test sessions few and budgets small. **Free route:** Managed Agents runs only Claude, so build the same thing yourself: the loop on your free model inside a Worker, with the same files, budget and allow list, and say so in `NOTES.md`. If you plan to sit CCDV-F, run this step on Claude.

---

← [Class 3](class-03.md) · [All classes](README.md) · [Class 5](class-05.md) →
