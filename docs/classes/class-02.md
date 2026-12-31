# Class 2: Stops, traces and the worker's hands

**Steps:** [Step 02](../../step-02-stops-failures-and-traces/README.md), [Step 03](../../step-03-connector-as-hands/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** A loop that works on a good day is not yet a worker. Stockroom will run it unattended for many customers, so every run must stop by itself within a budget and leave a record of exactly what happened and what it cost. In the first half you add the stops, sort failures by whose fault they are, and trace every call. In the second half the worker gets real hands: you copy your own Part I MCP server, add read-only accounts payable tools over Neon, and give the worker that server through the MCP connector. Before Claude builds anything, you draw `ARCHITECTURE.md` yourself. What you learn to check: a trace shows which steps really ran and what each cost, and row-level security, not the prompt, keeps one company's invoices from another's run.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [21.8 What stops a loop that never finishes?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/the-stops-you-add-yourself/), because class 2 adds the stops a model never adds for you, and the worker's hands through your Part I server.

- **Step 02:** [21.8 What stops a loop that never finishes?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/the-stops-you-add-yourself/), [21.9 A call failed. Do I fix it, or try again?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/when-the-loop-goes-wrong/), [21.10 How do I know which steps really ran?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/reading-a-trace/), [21.12 What does each call cost, and how do I pay less?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/tokens-caching-and-what-a-call-costs/), [21.13 How do I keep the loop working next month?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/versions-models-and-keys/).
- **Step 03:** [21.2 How do I describe a tool to the model?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/a-tool-is-a-name-a-description-and-a-schema/), [21.14 How today's tools realize it](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/how-todays-tools-realize-it/), [22.4 Which tools can the worker see, and where does each call run?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/tools-and-where-each-call-runs/), [23.6 Which parts of my plugin can a hosted worker use?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/what-travels/).

**New words:** **run budget**, the turn, dollar and time limits checked before every model call, so a run always stops by itself; **retryable error**, a failure worth trying again with backoff, such as an overloaded API, as opposed to one the code must fix; **span and trace**, a span records one model or tool call with its time, tokens and cost; a trace is all the spans of one run; **run record**, a one-page account of a run: trigger, company, tools called, stop reason, cost and request ids; **MCP connector**, the Claude API feature that lets the model call tools on your remote MCP server during a request; **service identity**, the credential the worker signs in with, naming one company per run, never a person's token; **ARCHITECTURE.md**, your own drawing of the worker's parts, which part may call which, and the boundary rules Claude must follow.

**By the end of this class, you can:**

- give every run a budget of turns, dollars and seconds, sort failures into retry or fix, and trace every call with its tokens and cost
- copy your Part I server into this repo, add read-only accounts payable tools over Neon with forced row-level security, and give them to the worker through the MCP connector
- draw the worker's architecture yourself before Claude builds, and make the two design calls: the run's limits, and how the tables record credits, short shipments and duplicates

**Your design calls:** step 02, the run's limits and retries; step 03, how the tables record credits, short shipments and duplicates. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage) and the Neon console.

**What you'll make** (some of it is finished at home):

*Step 02: Stops, Failures and Traces*

The step 1 worker, now with a `RunBudget` (turns, dollars, seconds) checked before every call, retries with backoff for the errors that deserve them, and an OpenTelemetry trace for every run, exported locally to a JSON file and viewable in a local trace viewer. Every run ends with a stop reason of your own (`finished`, `turn_limit`, `cost_cap`, `time_limit`, `model_declined` or `failed`) and a one-page run record: trigger, company, tools called, stop reason, cost and request ids.

*Step 03: The Connector as the Worker's Hands*

Two folders and your architecture in `step-03-connector-as-hands/`:

- `connector/`: a copy of your Part I server (from your highest `step-NN-done` tag, at least step 7), renamed `lsiw-step-03-connector`, with new tables in a Neon project for this bootcamp (`suppliers`, `purchase_orders`, `purchase_order_lines`, `goods_receipts`, `supplier_invoices`, `supplier_invoice_lines`), each with `org_id` and forced row-level security, seeded from step 1's data, and four read-only tools: `list_open_invoices`, `get_invoice`, `get_purchase_order` and `get_goods_receipt`.
- `ARCHITECTURE.md`: your own diagram and boundary rules for the worker, written before Claude builds, and kept up to date in every later step.
- `worker/`: the step 2 worker, now calling those tools through the MCP connector instead of local functions, with a service credential that names one company per run.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: the stops a model never adds for you | — | — |
| 0:15 | Copy, and plan the stops and the failures | Step 02, instructions 1 and 2 | You have read and approved the plan |
| 0:40 | Your design call: the run's limits and retries. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Step 02, instruction 3 | `step-02: design call` is committed |
| 1:00 | Build the stops and the retries | Step 02, instruction 4 | A run stops by itself at its budget |
| 1:35 | Trace every run | Step 02, instruction 5 | One run's spans, with tokens and cost, in a JSON trace |
| 2:00 | Copy for step 03, then draw `ARCHITECTURE.md` yourself, every AI app closed | Step 03, instructions 1 and 2 | `ARCHITECTURE.md` is committed before Claude builds |
| 2:30 | Client role-play: Karachi Foods' AP clerk | Below | Three lines in `NOTES.md` |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 02: Stops, Failures and Traces

Today: instructions 1 to 5, in this order. The [step itself](../../step-02-stops-failures-and-traces/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Stockroom will run this worker for many customers, unattended. It needs every run to stop by itself within a budget, and to leave a record that shows exactly what happened and what it cost.

**1. Start a new thread for this step, then copy your step 1 code.**

```text
Copy my step-01 code into step-02-stops-failures-and-traces/ so I can build on it. Copy only source, config and seed data: skip README.md (this folder already has the bootcamp's README, which must not change), NOTES.md, run.md, node_modules/, dist/ and .env. Run npm install and the tests, and confirm they pass.
```

**2. Plan the stops and the failures.**

```text
From book lessons 21.8 and 21.9 and the Anthropic errors and rate-limits docs, list every way my loop can fail or run forever, and sort each into: my bug (fix it), the service's problem (retry with backoff), or the model declining (show its answer). Then plan a RunBudget with a turn limit, a dollar cap computed from the pricing page and the response's usage, and a time limit, all checked before every model call, plus a per-request deadline. Wait for my approval.
```

**3. Your design call: the run's limits and retries.** The rail: every run has a turn limit, a dollar cap and a time limit, checked before every model call. Yours: the numbers and the retry policy: which errors you retry, how many times, how long you wait, and what a run that hits a limit hands back. Base the numbers on your own step 1 runs, not a guess. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-02: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on the run's limits and retries in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what a run that hits my dollar cap halfway through a 600-invoice month-end hands back, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", and build that choice in the prompts that follow.
```

**4. Build them.**

```text
Implement the plan, with the limits and retry policy from my design call. Each run must end with one of these stop reasons of my own: finished, turn_limit, cost_cap, time_limit, model_declined or failed, and must record every request id. Keep prices in one versioned config file with the date I checked them. Add tests with the fake client for each stop reason and for a retry that succeeds on the third attempt.
```

**5. Trace every run.**

```text
Add OpenTelemetry tracing: one trace per run, a span for each model call (model, input and output tokens, cache reads, cost, request id, stop reason) and each tool call (tool name, a short summary of its input, success or error), following the OpenTelemetry generative AI conventions where they fit. Export to a JSON file per run in traces/ (git-ignored) and show me how to open it in a local trace viewer. Never put a key or a whole invoice in a span.
```

### Step 03: The Connector as the Worker's Hands

Today: instructions 1 and 2, in this order. The [step itself](../../step-03-connector-as-hands/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Stockroom's customers already connect its MCP server to Claude and ChatGPT. The AP worker must read the same records, through the same server, under the same row-level security, so there is one source of truth and one set of rules.

**1. Start a new thread for this step, then copy your step 2 worker and your Part I server.**

```text
Copy my step-02 worker into step-03-connector-as-hands/worker/, skipping README.md, NOTES.md, run.md, node_modules/, dist/, traces/ and .env. Then copy my Part I server from my learn-mcp clone at <path to my learn-mcp folder>, step folder <my highest finished step>, into step-03-connector-as-hands/connector/, copying only source and config files and skipping README.md, NOTES.md, node_modules/, .cloudflare/, .wrangler/, dist/ and .dev.vars. Rename the Worker to lsiw-step-03-connector. Run npm install in both and confirm both build and the connector's tests pass.
```

**2. Be the architect: draw the shape first.** Before Claude builds anything, write `step-03-connector-as-hands/ARCHITECTURE.md` yourself: a diagram (boxes and arrows in Mermaid or ASCII is fine) of the worker, the MCP connector, Neon and the model API; which part may call which; where a run's company comes from; and three to five boundary rules in plain words, such as "only the connector touches the database" or "no tool takes a company id". It will grow with every step, so keep it short. Then let Claude check it, not rewrite it.

```text
Read my ARCHITECTURE.md and the rails in AGENTS.md. Don't rewrite it. Tell me where my diagram or rules are vague, where one breaks a rail, which boundary I've missed, and where my step 2 code already crosses a line I drew. Ask me one question at a time; I decide every change. From now on, build to ARCHITECTURE.md, and if a change would cross one of its rules, stop and tell me instead of changing the rule.
```

### 🎭 Client role-play (10 minutes)

Your buddy plays the AP clerk at Karachi Foods who handles supplier invoices today; ask questions until you know how credits, short shipments and invoices sent twice really happen, before you make the design call on the tables. Then swap roles. Write three lines in `NOTES.md` under **Client role-play**: what the client said, what you learned, what you changed.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] Your limits and retries were committed before Claude saw them
- [ ] Every run stops within its budget of turns, dollars and seconds, and a 400 is never retried
- [ ] One run's trace shows every model and tool call with its cost
- [ ] `ARCHITECTURE.md` is drawn by you and committed
- [ ] Three role-play lines are in step 03's `NOTES.md`
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 2

Plan about 7 to 11 hours. This is a heavy week: finish each step's build first, because the next step starts from a copy of it; if you run short, see what to cut first. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 02: instruction 6 (cache and measure), `run.md` and `trace.png`, tag `step-02-done` and push. Step 03: instructions 3 to 7 (plan the AP tables and tools; the design call on credits, short shipments and duplicates, written and committed before you ask Claude; build and seed the tables; the service identity; the MCP connector, with your table of what leaves your side), deployed and run for both companies, `run.md` and `trace.png`, tag `step-03-done` and push.

**2. Practice questions,** on their own pages: [step 2](https://panaversity.github.io/learn-self-improving-workers/practice/step-02.html) and [step 3](https://panaversity.github.io/learn-self-improving-workers/practice/step-03.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 2.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 02.
Use the practice-questions skill for the book's questions for step 03.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 02 before I commit.
Use the work-checker skill to check my step 03 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 3](class-03.md)'s page.

**Claude plan:** Claude Pro (Claude Code) and API credit, capped by the workspace limit. Neon's Free plan (one branch per step from step 3; delete a graded step's branch when you need room) and Cloudflare's free plan. **Free route:** the free AI API from class 1, with prices recorded as $0 and the daily limit beside them. The MCP connector is a Claude API feature, so on a free model your loop calls the same MCP server with the MCP client SDK and passes the tool results back itself; say so in `NOTES.md`.

---

← [Class 1](class-01.md) · [All classes](README.md) · [Class 3](class-03.md) →
