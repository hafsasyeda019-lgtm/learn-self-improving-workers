# Class 1: Get set up and write the agent loop by hand

**Steps:** [Step 00](../../step-00-readiness-check/README.md), [Step 01](../../step-01-agent-loop-by-hand/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** Part II starts where Part I ended: you can build a server clients pay for, and now you build the worker that uses it. You set up the fork, the Claude project and a Console workspace with a spending limit, because from today the worker calls the model itself and every call costs money. Then you write the loop that every agent is: call the model, run the tool it asks for, send the result back, stop. Stockroom's AP desk worker reads one company's open supplier invoices and says which ones match their purchase order and goods receipt. Before any code, you make the first design call: what counts as a match. What you learn to check: the run's record and the conversation array show what the worker really did, whatever its final message says.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [21.1 What is an agent, in code?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/what-an-agent-is-in-code/), because class 1 writes the agent loop by hand, and this lesson shows the loop and the three decisions that belong only to your code.

- **Step 00:** nothing to read first: its six checks tell you what to read if you don't pass one.
- **Step 01:** [21.1 What is an agent, in code?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/what-an-agent-is-in-code/), [21.2 How do I describe a tool to the model?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/a-tool-is-a-name-a-description-and-a-schema/), [21.3 How does my code know why the model stopped?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/one-turn-request-response-and-stop-reason/), [21.4 What do I send back after I run a tool?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/running-the-tools-and-sending-back-the-results/), [21.5 Who remembers the conversation?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/the-conversation-is-an-array-you-own/).

**New words:** **agent loop**, a loop around a model API: call the model, run the tool it asks for, send the result back, and stop when it is done; **tool definition**, a tool's name, description and input schema, which is all the model knows about it; **stop reason**, the field in each response that says why the model stopped: it finished, it wants a tool, or it hit a limit; **the conversation array**, the list of messages your code keeps and sends every turn; the model remembers nothing else; **three-way match**, checking a supplier invoice against its purchase order and its goods receipt before it is paid; **design call**, a decision in the step that is yours: you write your options and your choice first, commit it, then let Claude challenge it; **Console workspace**, a workspace in the Anthropic Console made only for this bootcamp, with a monthly spending limit and its own key.

**By the end of this class, you can:**

- set up your fork, your Claude project and a Console workspace with a spending limit, and pass Step 00's six checks
- write an agent loop in TypeScript on the Claude Messages API that calls three read-only tools, keeps the conversation and stops by itself
- make your first design call, what counts as a match, commit it before Claude sees it, then read your own run's record and commit it yourself

**Your design calls:** step 01, what counts as a match. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** Claude Desktop, GitHub Desktop, a terminal, your Part I fork, and your accounts at GitHub, Claude, the Anthropic Console, Cloudflare and Neon.

**What you'll make** (some of it is finished at home):

*Step 00: Are You Ready? Readiness Check*

- Your fork, cloned with GitHub Desktop, in a Claude project whose instructions say never to commit or push
- A Console workspace with a monthly spending limit, the two bootcamp skills on your Claude account, and `step-00-readiness-check/NOTES.md` with your six results, tagged `step-00-done`

*Step 01: The Agent Loop by Hand*

A Node.js command, `npm run triage -- --company karachi-foods`, in `step-01-agent-loop-by-hand/worker/`. It loads seed data from local JSON files (two companies, Karachi Foods and Lahore Traders, each with suppliers, purchase orders, goods receipts and supplier invoices), gives the model three read-only tools (`list_open_invoices`, `get_purchase_order`, `get_goods_receipt`), runs the loop until the model stops, and prints a short triage: each invoice marked **match**, **mismatch** (with the reason) or **needs a person**. The seed data has planted problems: a price that changed, a short shipment and an invoice sent twice.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Welcome, how the semester works, and a 10-minute concept talk: the agent loop in one picture | — | — |
| 0:15 | Fork and clone, the Claude project, the Console workspace with its spending limit, and the two skills | Step 00, instructions 1 and 2 | Claude answers the setup prompt, and both skills' self-tests pass |
| 1:05 | Set up step 01 and generate the seed data | Step 01, instructions 1 and 2 | Karachi Foods and Lahore Traders have their planted problems |
| 1:35 | Your design call: what counts as a match. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Step 01, instruction 3 | `step-01: design call` is committed |
| 1:55 | Plan the loop, read the plan, then write it | Step 01, instructions 4 and 5 | The loop runs once for Karachi Foods and stops by itself |
| 2:40 | Peer check: swap seats, read your classmate's trace and `run.md`, try a run for another company or an action that should need approval | Below | You told them what you found |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

**Common setup problems.** If something goes wrong, look here first:

| What you see | Likely cause | Fix |
| --- | --- | --- |
| Push fails with a permission error | You cloned `panaversity/learn-self-improving-workers`, not your fork | Clone again, choosing `<your-username>/learn-self-improving-workers` |
| The worker's first call fails with 401 `authentication_error` | The key isn't in `.env`, or it belongs to another workspace | Create a key in the bootcamp workspace and put it in the git-ignored `.env`; never paste it into a chat |
| A call fails with a 400 that mentions a spend limit | The workspace's monthly limit is used up | Read the run records to see what spent it, then raise the limit yourself or wait for the new month; never retry it |
| Step 00's first check fails | Your Part I fork is below `step-07-done`, or its cross-tenant tests fail | Finish Part I to step 7 first; step 3 copies that server, so there is no shortcut |
| Claude can't see the folder | The folder isn't added to the project, or you added a step folder | Add the repo root `learn-self-improving-workers` to the project |
| Claude writes the match rule for you | You asked before writing your own design call | Close the thread, write your options and choice in `NOTES.md`, commit, then ask Claude to challenge it |
| Push is rejected because the fork is behind | The bootcamp was updated since you cloned | **Sync fork** on GitHub, then **Fetch origin** and **Pull origin**, then push |

## Today, step by step

### Step 00: Are You Ready? Readiness Check

Today: instructions 1 and 2, in this order. The [step itself](../../step-00-readiness-check/README.md) has the reading, the full submission checklist and everything for home.

**1. Fork and clone.** Fork [panaversity/learn-self-improving-workers](https://github.com/panaversity/learn-self-improving-workers), then clone your fork in GitHub Desktop (**File → Clone Repository**), choosing **For my own purposes**.

**2. Make your Claude project.** Create a project in the Claude app, add your local `learn-self-improving-workers` folder and your GitHub fork, and put this in its instructions: *"Work in my local clone of learn-self-improving-workers. Read AGENTS.md first. Never commit or push: I review, commit and push in GitHub Desktop."* Then add the bootcamp's own two skills to your Claude account: upload the zips in [`skills/`](../../skills/) under **Customize → Skills**: **work-checker**, which checks a step before you commit it, and **practice-questions**, which asks you each step's practice questions one at a time ([Your two bootcamp skills](../../README.md#your-two-bootcamp-skills)). In **Settings → Capabilities**, allow network access for code with `agentfactory.panaversity.org` among the allowed domains, so the practice questions can read the book. Start a new thread for Step 00.

```text
Read AGENTS.md and the README in step-00-readiness-check/. Then tell me which permissions and accounts you can use on this computer in this thread, and check that you can't run git push. Then tell me whether you can use the work-checker and practice-questions skills here, what each is for in one sentence, and run both self-tests. Don't change any files yet.
```

### Step 01: The Agent Loop by Hand

Today: instructions 1 to 5, in this order. The [step itself](../../step-01-agent-loop-by-hand/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Before Stockroom sells a service built on an AI Worker, its founders want an engineer who knows exactly what the worker does on every turn. Build the loop by hand, so nothing about it is magic.

**1. Start a new thread for this step, then set up the project.**

```text
Read AGENTS.md and this step's README. In step-01-agent-loop-by-hand/worker/, set up a strict TypeScript Node.js project with the official Anthropic TypeScript SDK, pinned versions, and scripts for triage, test and typecheck. Read ANTHROPIC_API_KEY from a git-ignored .env and commit only .env.example. Pin the model in one config file. Explain each file before you write it.
```

**2. Generate the seed data.**

```text
Create seed data in worker/data/ as JSON for two companies, Karachi Foods and Lahore Traders: suppliers, purchase orders with lines, goods receipts and about 15 supplier invoices each. Plant these problems and list them in data/README-seed.md (not in the step README): a unit price that changed, a short shipment, an invoice sent twice under a new number, and one supplier that writes credits on its own form. Keep it small enough to read.
```

**3. Your design call: what counts as a match.** The rails: the worker reads only one company's data, and it never guesses; when it isn't sure, it says so. Yours: the match rule. Is a price a few rupees off still a match? A delivery one carton short? When does the worker hand an invoice to a person instead of calling it a mismatch? Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-01: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on what counts as a match in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what my rule does with an invoice priced 0.4% above its purchase order, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", and build that choice in the prompts that follow.
```

**4. Plan the loop.**

```text
Before writing the loop, explain in plain words the five parts of an agent loop from book lesson 21.1, the stop reasons I must handle from the stop-reasons docs, and how tool_use and tool_result blocks are matched by id. Then plan three read-only tools (list_open_invoices, get_purchase_order, get_goods_receipt) with tight, strict JSON Schemas and descriptions written for the model. Wait for my approval.
```

**5. Write the loop.**

```text
Write the loop in worker/src/loop.ts. Keep the conversation as an array this program owns, append the model's content unchanged, run every tool the model asked for, and send back exactly one tool_result per tool_use, with is_error set when a tool fails. Branch on every stop reason. Add the triage command that runs it for the company named on the command line, reading only that company's data, and prints match, mismatch with reason, or needs a person for each invoice, by the match rule from my design call.
```

### 🔍 Peer check (10 minutes)

Swap seats with a classmate. Read their trace and `run.md`, try a run for another company, try an action that should need approval, and read their diff. Tell them what you found before they commit; it isn't graded.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] Your fork is cloned, and your Claude project's instructions say never to commit or push
- [ ] Your Console workspace has a monthly spending limit, and its key is only in the git-ignored `.env`
- [ ] Both bootcamp skills pass their self-tests
- [ ] Your match rule was committed before Claude saw it
- [ ] The loop runs for one company and stops by itself
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 1

Plan about 2 to 6 hours. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 00: the six checks (each with its short test, and the reading for any you don't pass), instruction 3 (your results in `NOTES.md`) and instruction 4 (commit, tag `step-00-done`, push). Step 01: instruction 6 (test the loop against the planted problems), `run.md` from one real run and `trace.png`, the optional OpenAI port (instruction 7) if you want it, tag `step-01-done` and push.

**2. Practice questions,** on their own page: [step 1](https://panaversity.github.io/learn-self-improving-workers/practice/step-01.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 1.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 01.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 00 before I commit.
Use the work-checker skill to check my step 01 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 2](class-02.md)'s page.

**Claude plan:** Claude Pro or higher, for Claude Code in a Claude project, plus API credit in your Console workspace for the worker's own calls; set the monthly spending limit before step 1. **Free route:** OpenCode (or Codex on ChatGPT's free plan) instead of Claude Code, and the worker on a free AI API that supports tool calling, through Cloudflare AI Gateway, as the Quratulain Zero-Cost AI Workflow describes; write the provider's daily limit in `NOTES.md` in place of a spending limit.

---

[All classes](README.md) · [Class 2](class-02.md) →
