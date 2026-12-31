# Class 8: Output you can trust, context that lasts

**Steps:** [Step 09](../../step-09-prompts-and-structured-output/README.md), [Step 10](../../step-10-context-engineering/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** From now on Stockroom's systems, not people, read the worker's results, so every result must have the same shape every time and every change to its instructions must be proven first. In the first half you define the result as a schema, produce it with structured outputs and validate it in code, and move the instructions into versioned files. In the second half you face month-end: 600 invoices for one company, far more than fits in the context. You measure the problem, then try three strategies and choose by the numbers. What you learn to check: a schema check is not enough on its own, so every cited line is checked against the data, and a strategy is chosen from the eval report, not from a hunch.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [25.7 Structured outputs: a schema on the response](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/structured-outputs/), because class 8 makes the worker's output something a program can trust, then keeps the right facts in view across a 600-invoice month-end.

- **Step 09:** [25.1 A prompt is code: versioned, reviewed and tested](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/a-prompt-is-code/), [25.2 System or user: where an instruction goes](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/system-or-user/), [25.3 Clear instructions and output constraints](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/clear-instructions-and-output-constraints/), [25.6 Revising from a failing regression case, and keeping it closed](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/revising-from-a-failing-case/), [25.7 Structured outputs: a schema on the response](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/structured-outputs/), [25.8 Strict tool use or structured output](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/strict-tool-use-or-structured-output/), [25.9 Validate before downstream code uses it](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/validate-before-use/), [25.10 Defensive parsing: refusals, truncation and free text](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/defensive-parsing/), [21.2 How do I describe a tool to the model?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/a-tool-is-a-name-a-description-and-a-schema/), [21.13 How do I keep the loop working next month?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/versions-models-and-keys/), [22.6 What ends a run, and is its answer good enough?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/what-counts-as-done/), [31.3 Memory in four layers](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-in-four-layers/).
- **Step 10:** [26.1 Why long sessions drift and bloat](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/why-long-sessions-drift-and-bloat/), [26.2 Reading context use in a trace](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/reading-context-use-in-a-trace/), [26.3 Tool-output pruning and context editing](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/tool-output-pruning-and-context-editing/), [26.4 Compaction: by threshold and on demand](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/compaction/), [26.5 Isolation with subagents](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/isolation-with-subagents/), [26.6 Memory outside the window, scoped per person and company](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/memory-outside-the-window/), [26.7 When to start a fresh session](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/when-to-start-a-fresh-session/), [21.5 Who remembers the conversation?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/the-conversation-is-an-array-you-own/), [21.12 What does each call cost, and how do I pay less?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/tokens-caching-and-what-a-call-costs/), [22.7 Where does the conversation live?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/where-the-conversation-lives/), [31.3 Memory in four layers](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-in-four-layers/), [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/).

**New words:** **structured output**, a response constrained to a schema, so it has the same shape every time; **validate again in code**, checking the model's output with the same Zod schema, and its evidence against the data, before anything acts on it; **prompt as code**, the worker's instructions in versioned files, reviewed in diffs, changed only when the golden set says the change helped; **context rot**, a long run following its instructions less well as the context fills with old tool output; **context editing**, clearing tool results the run no longer needs, so the context stays lean; **progress file**, a file the run writes as it goes (decided invoices, open questions, the next page) and reads first after a restart.

**By the end of this class, you can:**

- make the worker return a typed triage through a strict tool, validate it in code, and check every cited line against the connector
- treat the worker's instructions as code: versioned, reviewed, and changed only with an eval comparison that shows the gain
- keep a 600-invoice month-end run on track with pages, context editing and a progress file, and choose the strategy by its measured accuracy and cost

**Your design calls:** step 09, the reason codes; step 10, the context strategy, chosen by the numbers. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage), the Neon console and your portal.

**What you'll make** (some of it is finished at home):

*Step 09: Prompts and Structured Output*

A `TriageResult` schema in `step-09-prompts-and-structured-output/shared/`: per invoice, the decision, a reason code from a fixed list, the purchase order and receipt lines compared, the amounts, and a message to the clerk; plus "needs a person" with the question to ask. The hosted worker returns it through a strict `submit_triage` tool, the outer loop validates it with the same schema and checks every cited line against the connector, and the runs table stores it as JSON. The worker's instructions move to `agent/prompts/instructions.md`, with `prompts/CHANGELOG.md`, and an `npm run eval:compare` script runs the golden set on two prompt versions and shows the difference.

*Step 10: Context Engineering for Long Runs*

A `month-end` job for one company: 600 generated invoices on the step 10 Neon branch, with planted problems throughout. The connector's `list_open_invoices` returns short summaries in pages, and `get_invoice` the detail. The worker writes `progress/<job>.md` in its sandbox (decided invoices, open questions, the next page) and reads it first on a restart. A long version of the golden set (`evals/long/`) runs the job three ways (everything in context, context editing, context editing plus a progress file and a forced restart halfway) and `eval-report.md` compares accuracy, tokens and cost.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: a schema on the response, and prompts as tested code | — | — |
| 0:15 | Copy | Step 09, instruction 1 | The step runs as before |
| 0:25 | Your design call: the reason codes. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Step 09, instruction 2 | `step-09: design call` is committed |
| 0:45 | Plan the result | Step 09, instruction 3 | You have read and approved the plan |
| 1:05 | Produce and validate it | Step 09, instruction 4 | Invalid output is refused by the schema in code |
| 1:50 | Instructions as code | Step 09, instruction 5 | The instructions are a versioned, tested file |
| 2:40 | Peer check: swap seats, read your classmate's trace and `run.md`, try a run for another company or an action that should need approval | Below | You told them what you found |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 09: Prompts and Structured Output

Today: instructions 1 to 5, in this order. The [step itself](../../step-09-prompts-and-structured-output/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Stockroom's systems, not people, will read the worker's results from now on: to settle invoices, bill customers and report. Every result must have the same shape every time, and every change to the worker's instructions must be proven before it ships.

**1. Start a new thread for this step, then copy your step 8 code.**

```text
Copy my step-08 code into step-09-prompts-and-structured-output/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers and hosted resources to step 9, create a Neon branch step-09 from step-08, and point everything at it. Run all tests and the eval, and keep the eval report as my baseline.
```

**2. Your design call: the reason codes.** The rail: the output is checked by a schema in code, never trusted because the model was asked nicely. Yours: the fixed list of reason codes, and exactly when the worker must say it needs a person instead of picking one. Too few codes hide the problem; too many, and neither the worker nor the clerk can tell them apart. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-09: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on the reason codes in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me which two of my reason codes a clerk would most easily confuse, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**3. Plan the result.**

```text
Read the structured outputs docs. Plan a TriageResult schema in Zod for one company's triage: per invoice the decision, a reason code from the fixed list in my design call, the purchase order and receipt lines it compared, the amounts, and a message to the clerk, plus a needs_person case with the question to ask. Explain what the schema guarantees and what only my own checks can. Wait for my approval.
```

**4. Produce and validate it.**

```text
Add the schema in shared/, derive the JSON Schema from it, and give the hosted worker a strict submit_triage tool that takes it. In the outer loop, parse the result with the same Zod schema, then check every cited purchase order and receipt line against the connector, and send specific feedback for any that don't match. Store accepted results in the runs table as JSON.
```

> 🛑 **One more stop reason to handle.** If your own code calls the API, read the stop reason before you parse. Models released after Claude 5.5, such as Claude Sonnet 5.6 and Opus 5.6, can stop with `schema_enforcement_failed`: the answer didn't match your schema. Throw that answer away, run none of its tool calls and ask once more. If it fails again, send the invoice to a person. It arrives as a normal response (status 200), so an error count won't show it ([25.10](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/defensive-parsing/)).

**5. Instructions as code.**

```text
Move the worker's instructions into agent/prompts/instructions.md, keep it under 40 lines, and start prompts/CHANGELOG.md. Make the apply script refuse instructions that differ from the committed file. Then add npm run eval:compare, which runs the golden set on two prompt versions and reports, case by case, what got better and what got worse.
```

### 🔍 Peer check (10 minutes)

Swap seats with a classmate. Read their trace and `run.md`, try a run for another company, try an action that should need approval, and read their diff. Tell them what you found before they commit; it isn't graded.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] Your reason codes were committed before Claude saw them
- [ ] Every result is validated by a schema in code, never trusted because the model was asked
- [ ] The worker's instructions are a file with tests
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 8

Plan about 7 to 11 hours. This is a heavy week: finish each step's build first, because the next step starts from a copy of it; if you run short, see what to cut first. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 09: instruction 6 (improve one thing, with proof), `run.md`, `trace.png` and the eval report, tag `step-09-done` and push. Step 10: all of step 10: copy, measure the problem on the long run, plan the strategies, build them, and the design call (choose by the numbers, written and committed before you ask Claude), its run evidence, tag `step-10-done` and push.

**2. Practice questions,** on their own pages: [step 9](https://panaversity.github.io/learn-self-improving-workers/practice/step-09.html) and [step 10](https://panaversity.github.io/learn-self-improving-workers/practice/step-10.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 8.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 09.
Use the practice-questions skill for the book's questions for step 10.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 09 before I commit.
Use the work-checker skill to check my step 10 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 9](class-09.md)'s page.

**Claude plan:** Claude Pro (Claude Code) and API credit; the 600-invoice runs are the largest of the bootcamp so far, so run each strategy once on the long set and record its cost. **Free route:** if your free model doesn't support strict schemas, validate with Zod and send specific feedback on failure; context editing is a Claude API feature, so prune old tool results in your own loop and say so in `NOTES.md`.

---

← [Class 7](class-07.md) · [All classes](README.md) · [Class 9](class-09.md) →
