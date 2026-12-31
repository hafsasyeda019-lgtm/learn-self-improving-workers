# Class 5: Three identities and a vault per person

**Steps:** [Step 06](../../step-06-identities-and-vaults/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** The worker now serves many companies, so "who is it acting as?" has three answers. You build the portal where each customer's clerk signs in and starts a run, keep each person's token in their own vault, and write the session matrix that proves no clerk can start, watch or read another company's runs, or another person's. From this class on, every step has a tenant-isolation item, and a leak fails the step. What you learn to check: sign in as the other company's clerk and try every door, and read the `runs` table as a database user without the bypass to confirm row-level security holds.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [23.9 Who is the worker acting as?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/three-identities-never-one/), because class 5 builds the portal where many companies' staff start runs, and this lesson explains the three identities every run carries.

- **Step 06:** [23.9 Who is the worker acting as?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/three-identities-never-one/), [23.10 Where is each person's token kept?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/a-vault-per-person-and-company/), [23.11 What keeps one person's run away from another's?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/one-session-one-person-one-company/), [23.12 Who may watch a run in the browser?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/the-portals-own-pages/), [23.13 What keeps a leaked key from working forever?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/keys-that-expire-and-no-keys-at-all/).

**New words:** **three identities**, Stockroom's product, the worker itself, and the person whose work it is doing: every run answers who it acts as, three ways; **vault**, a store for one person's connector token at one company, which the platform adds to connector calls so the model never sees it; **one session, one person, one company**, the rail that a session serves exactly one person at exactly one company; **session matrix**, a test suite that tries every person against every company's sessions and proves only the right ones work; **portal**, Stockroom's web app on Cloudflare Workers, where a customer's AP clerk signs in and starts a run.

**By the end of this class, you can:**

- build Stockroom's portal on Cloudflare Workers, where an AP clerk signs in with Better Auth and starts a run for their own company
- keep each person's connector token in a vault for that person and company, so the model never sees it
- prove with a session matrix that one session serves one person at one company, and decide how long a stored credential lives

**Your design calls:** step 06, how long a stored credential lives. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage), the Neon console and your portal.

**What you'll make** (some of it is finished at home):

*Step 06: Three Identities and a Vault per Person*

`step-06-identities-and-vaults/portal/`, a Cloudflare Worker (`lsiw-step-06-portal`) with Better Auth sign-in and companies, copied from your Part I auth. A signed-in AP clerk can start a triage for their own company, watch only their own sessions, and see the run record. The portal creates or reuses that person's vault for the connector, starts a Managed Agents session with exactly that vault, and records the session in a `runs` table in Neon with `org_id` and `user_id`, under forced row-level security. Seed two people per company (a clerk and an AP manager). A `session-matrix` test suite proves the rules.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: three identities, never one | — | — |
| 0:15 | Copy, and plan the three identities | Instructions 1 and 2 | The plan keeps product, worker and person apart |
| 0:50 | Your design call: how long a stored credential lives. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Instruction 3 | `step-06: design call` is committed |
| 1:10 | Build the portal | Instruction 4 | Two people from two companies sign in |
| 1:50 | Vaults and sessions | Instruction 5 | Each session names one person's vault |
| 2:40 | Peer check: swap seats, read your classmate's trace and `run.md`, try a run for another company or an action that should need approval | Below | You told them what you found |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 06: Three Identities and a Vault per Person

Today: instructions 1 to 5, in this order. The [step itself](../../step-06-identities-and-vaults/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Each customer's staff must start the worker from Stockroom's portal and see only their own company's runs. Stockroom's own keys must never let one customer's run touch another's data.

**1. Start a new thread for this step, then copy your step 5 code.**

```text
Copy my step-05 code into step-06-identities-and-vaults/, skipping README.md, NOTES.md, run.md, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the connector Worker to lsiw-step-06-connector and the hosted resources to step 6, create a Neon branch step-06 from step-05 and point the connector at it. Run all tests.
```

**2. Plan the three identities.**

```text
From book lessons 23.9 to 23.11, plan the three identities for Stockroom: the product (the portal's own credentials), the worker (its service identity) and each person (their own token for the connector, in a vault). For each, list exactly what it can reach and what it can never reach, and where its credential is stored. Explain how the server chooses a session's vault from the signed-in person, so no input from the browser or the model can choose it. Wait for my approval.
```

**3. Your design call: how long a stored credential lives.** The rails: one session, one person, one company, and the server, never the browser or the model, chooses the vault. Yours: how long each stored credential lives, how it is renewed, and what a run does when a credential runs out halfway. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-06: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on how long a stored credential lives in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what a clerk sees when their credential runs out in the middle of a run, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**4. Build the portal.**

```text
Create portal/ as a Cloudflare Worker named lsiw-step-06-portal, with Better Auth and the organization plugin copied from my Part I auth, and seed two people per company: an AP clerk and an AP manager. Add a runs table in Neon with org_id and user_id under forced row-level security. A signed-in person can start a triage for their own company, list only their own runs, and open a run's record. Nothing from a session's output is rendered as HTML.
```

**5. Vaults and sessions.**

```text
When a person starts a run, create or reuse a vault for that person and company holding their connector token, then start a Managed Agents session with exactly that one vault. Store the vault id against the person and company, never in the browser. Give every stored credential the end date and renewal from my design call. Show me in the session's events that the model never saw the token.
```

### 🔍 Peer check (10 minutes)

Swap seats with a classmate. Read their trace and `run.md`, try a run for another company, try an action that should need approval, and read their diff. Tell them what you found before they commit; it isn't graded.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] Product, worker and person identities are kept apart
- [ ] Each session has one person, one company and one vault
- [ ] Your credential lifetime was committed before Claude saw it
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 5

Plan about 3 to 5 hours. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 06: instruction 6 (the session matrix), instruction 7 (deploy the portal and run it for both companies), `portal.png`, `run.md` and `trace.png`, tag `step-06-done` and push.

**2. Practice questions,** on their own page: [step 6](https://panaversity.github.io/learn-self-improving-workers/practice/step-06.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 5.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 06.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 06 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 6](class-06.md)'s page.

**Claude plan:** Claude Pro (Claude Code) and API credit. Cloudflare's and Neon's free plans. **Free route:** your own loop holds each person's token server-side, keyed by person and company, and never passes it to the model; the session matrix runs the same.

---

← [Class 4](class-04.md) · [All classes](README.md) · [Class 6](class-06.md) →
