# Class 12: Cost, releases and invoices as files

**Steps:** [Step 14](../../step-14-cost-and-release-planning/README.md), [Step 15](../../step-15-files-in/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** Stockroom will charge per invoice closed, so it must know what one costs and make that number smaller without making the worker worse. In the first half you measure cost by part, choose a model for each part with a sweep, cap each company's month, and plan releases that an eval must pass. In the second half real supplier invoices arrive as PDFs and poor scans: the worker reads them with Claude's PDF and vision support, keeps the original as evidence, and asks the clerk instead of guessing a total it can't read. What you learn to check: a cheaper model ships only if the eval says it is as good, and a field with low confidence is never acted on.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [29.4 The binding constraint, and writing the justification](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/the-binding-constraint/), because class 12 chooses a model for each part of the job by cost and accuracy, then takes in invoices as files.

- **Step 14:** [29.1 Tokens, context windows and why output varies](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/tokens-and-why-output-varies/), [29.2 Thinking and effort](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/thinking-and-effort/), [29.3 Tiers: quality, latency and cost](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/tiers/), [29.4 The binding constraint, and writing the justification](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/the-binding-constraint/), [29.5 Release planning](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/release-planning/), [29.6 Reading a usage report](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/reading-a-usage-report/), [29.7 Caching by how often content changes](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/caching-by-how-often-content-changes/), [29.8 Realtime or batch](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/realtime-or-batch/), [29.9 Token budgets, and quantifying a saving](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/token-budgets-and-a-saving/), [21.12 What does each call cost, and how do I pay less?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/tokens-caching-and-what-a-call-costs/), [21.13 How do I keep the loop working next month?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/versions-models-and-keys/), [23.5 What stops a run from spending too much?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/a-budget-on-every-run/), [31.10 Build it in order, and count the cost](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/build-it-in-order-and-count-the-cost/).
- **Step 15:** [30.3 Images, documents and the Files API](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/images-documents-and-files/), [30.2 What crosses the application boundary](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/what-crosses-the-boundary/), [21.2 How do I describe a tool to the model?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/a-tool-is-a-name-a-description-and-a-schema/), [21.12 What does each call cost, and how do I pay less?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/tokens-caching-and-what-a-call-costs/), [31.8 Memory never overrides policy](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-never-overrides-policy/).

**New words:** **cost per outcome**, what it costs to close one invoice, split by part: Workflow, agent, subagent and judge; **model routing**, a model chosen for each part of the job, the cheapest one that meets the accuracy target; **eval gate**, a release refused when the eval falls below target; **canary**, releasing to one company first, comparing a week, then releasing to all; **field confidence**, the reader's confidence in each field it extracted from a file, with the page it came from; **content hash**, a fingerprint of the file, which catches the same invoice sent twice.

**By the end of this class, you can:**

- measure what an invoice costs to close, choose a model for each part by a sweep of accuracy against cost, and cap each company's monthly spend
- release through an eval gate and a canary company, with a rollback that restores the last release
- take in invoices as PDFs and scans, read them with a confidence per field, catch duplicates by hash, and ask the clerk when the reading is unsure

**Your design calls:** step 14, a model for each part; step 15, when the clerk is asked. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage), the Neon console and your portal.

**What you'll make** (some of it is finished at home):

*Step 14: Model Selection, Cost and Release Planning*

A `cost` report (`npm run cost`) that reads a week of traces and the runs table and shows the cost per invoice closed, per company, split by part (Workflow, agent, subagent, judge). A `models.yaml` that names the model for each part, and a sweep (`npm run eval:models`) that runs the golden set on each candidate and writes a table of accuracy against cost. A `company_budgets` table and a check before each session. A `RELEASE.md` plan and a `release` script: run the eval, refuse below target, release to a canary company first, compare a week, then release to all, with `rollback` restoring the last release's lock file.

*Step 15: Invoices as Files*

An `/upload` page in the portal and an `invoices@` email route (mocked) that store files in R2 and queue an `extract` job. A Workflow step sends the file to Claude, gets a structured `ExtractedInvoice` with a confidence and page reference per field, validates it with Zod and against the purchase order, checks the hash for duplicates, and either creates the invoice record or asks the clerk in the portal to confirm the unsure fields, with the page shown beside them. A golden set of 20 files, including two poor scans, a duplicate and an invoice with a credit line, joins the eval.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: the binding constraint, and cost per invoice | — | — |
| 0:15 | Copy, and measure the cost | Step 14, instructions 1 and 2 | Cost per invoice, by part, from real runs |
| 1:00 | Your design call: a model for each part. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Step 14, instruction 3 | `step-14: design call` is committed |
| 1:20 | Budgets per company | Step 14, instruction 4 | A company over its budget is stopped |
| 2:00 | Copy for step 15, and plan the files path | Step 15, instructions 1 and 2 | You have read and approved the plan |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 14: Model Selection, Cost and Release Planning

Today: instructions 1 to 4, in this order. The [step itself](../../step-14-cost-and-release-planning/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Stockroom's price per invoice must leave a healthy margin. Find the cheapest set-up that still meets the accuracy target, cap what any one customer can cost in a month, and never ship a "cheaper" change that quietly makes the worker worse.

**1. Start a new thread for this step, then copy your step 13 code.**

```text
Copy my step-13 code into step-14-cost-and-release-planning/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers and hosted resources to step 14, create a Neon branch step-14 from step-13, and point everything at it. Run all tests and the eval.
```

**2. Measure the cost.**

```text
Write npm run cost: from the traces and the runs table, compute the cost per invoice closed for each company, split by the Workflow, the agent, the subagent and the judge, with tokens, cache reads and request counts. Use the prices in my versioned prices file. Run it on a week of runs and tell me which part costs most and why.
```

**3. Your design call: a model for each part.** Claude measures the candidates; you choose. Write your choice in the Decisions table and commit it in GitHub Desktop (`step-14: design call`) before you ask Claude to challenge it ([how](../../docs/design-calls.md)).

```text
Read Anthropic's choosing-a-model page. Put the model for each part in models.yaml. Then write npm run eval:models, which runs the golden set and the injection set with each candidate model for one part at a time and writes a table of accuracy, failures by cause and cost per invoice. For the agent's triage step, also run the current model at two effort levels (or with extended thinking on and off, if the model doesn't take an effort setting), with max_tokens fixed in code, and add each one's accuracy, cost, output tokens and time per invoice to the table, so I choose the effort on a measurement too. Don't recommend a set-up. I'll choose from the table and record my choice and why in the Decisions table in NOTES.md, marked "Me". Then tell me how my choice could fail, and only then change models.yaml.
```

**4. Budgets per company.**

```text
Add a company_budgets table (monthly dollars, with org_id and forced row-level security) and a check before every session and every Workflow run. When a company reaches its budget, stop new runs, record why, notify the AP manager in the portal, and never start a run on Stockroom's own account instead. Add tests.
```

### Step 15: Invoices as Files

Today: instructions 1 and 2, in this order. The [step itself](../../step-15-files-in/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Customers forward supplier invoices as PDFs, and some are poor scans. The worker must read them reliably, never guess a total it can't read, and keep the original as evidence for every decision.

**1. Start a new thread for this step, then copy your step 14 code.**

```text
Copy my step-14 code into step-15-files-in/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers and hosted resources to step 15, create a Neon branch step-15 from step-14, and point everything at it. Run all tests and the eval.
```

**2. Plan the files path.**

```text
Read the PDF support, Files API and R2 docs. Plan how an uploaded or emailed invoice file becomes an invoice record: where it is stored (an R2 key starting org:<orgId>:), how duplicates are caught by hash, an ExtractedInvoice schema with a confidence and page reference per field, the threshold below which the clerk is asked, the check against the purchase order, and which Workflow step does each part. Wait for my approval.
```

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] Cost per invoice is measured from real runs
- [ ] Your model for each part was committed before Claude saw it
- [ ] Each company has a budget the worker can't pass
- [ ] Step 15's plan is approved
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 12

Plan about 8 to 12 hours. This is a heavy week: finish each step's build first, because the next step starts from a copy of it; if you run short, see what to cut first. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 14: instruction 5 (the release plan) and the first release to a canary company, the run evidence and the eval report, tag `step-14-done` and push. Step 15: instructions 3 to 5 (the design call on when the clerk is asked, written and committed before you ask Claude; build the files path; measure it with the 20 files), the run evidence, tag `step-15-done` and push.

**2. Practice questions,** on their own pages: [step 14](https://panaversity.github.io/learn-self-improving-workers/practice/step-14.html) and [step 15](https://panaversity.github.io/learn-self-improving-workers/practice/step-15.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 12.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 14.
Use the practice-questions skill for the book's questions for step 15.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 14 before I commit.
Use the work-checker skill to check my step 15 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 13](class-13.md)'s page.

**Claude plan:** Claude Pro (Claude Code) and API credit; the model sweep runs the golden set once per candidate, so keep the candidates to two or three. R2 is on Cloudflare's free allowance. **Free route:** sweep two or three free models and record their token counts and list prices so the cost table still means something; reading PDFs and scans needs a free model that takes images, and only the bootcamp's made-up invoices may go to it.

---

← [Class 11](class-11.md) · [All classes](README.md) · [Class 13](class-13.md) →
