# Class 18: Price the outcome and run a pilot

**Steps:** [Step 23](../../step-23-price-the-outcome/README.md), [Step 24](../../step-24-pilot-for-a-new-company/README.md) · **3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** Stockroom doesn't sell seats here; it sells closed supplier invoices and stands behind each one. In the first half you choose the price, define the billable outcome, meter it from the record, and handle disputes, credits and a weekly report. In the second half Stockroom signs a third customer, Multan Wholesale, with its own suppliers, policy and odd documents, and you run the two-week pilot as its FDE: onboarding without code, its own golden set, and a pilot report with measured accuracy, cost per invoice and margin. What you learn to check: a re-run never bills twice, and a pilot is judged against criteria agreed before it started.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [Sell the work, not the software](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/), because class 18 prices the service by the outcome, and this is the bootcamp's required entrepreneurial reading.

- **Step 23:** [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/), [Why the value stays on your server](https://agentfactory.panaversity.org/from-skills-to-income/why-the-value-stays-on-your-server/), [How it works on Claude and on OpenAI](https://agentfactory.panaversity.org/from-skills-to-income/how-it-works-on-claude-and-openai/), [Case 4: Friday's decision](https://agentfactory.panaversity.org/claude-and-chatgpt-2/case-4-nishas-month-end/fridays-decision/), [31.11 From agent to AI worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-agent-to-ai-worker/).
- **Step 24:** [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/), [Where the book teaches this](https://agentfactory.panaversity.org/from-skills-to-income/where-the-book-teaches-this/), [31.7 Who approves: tiers by risk](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/who-approves-tiers-by-risk/), [31.12 What can go wrong](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/what-can-go-wrong/).

**New words:** **billable outcome**, exactly what counts as one closed invoice: matched or resolved, its action dispatched and confirmed, not later reversed; **meter from the record**, counting outcomes from confirmed outbox rows with an idempotency key, never from the worker's own count; **credit on dispute**, money returned for a closed invoice the customer disputes and the evidence shows Stockroom got wrong; **gross margin per company**, what each company pays minus what its invoices cost to close; **pilot**, a short, measured trial for a new client, with success criteria agreed before it starts; **onboarding as data**, adding a company with a script and its own policies, with no code change.

**By the end of this class, you can:**

- define exactly what one closed invoice is, meter it per company from the record, and bill it through Stripe in test mode with a monthly minimum
- handle disputes and credits, send each customer a weekly report, and know the margin per company
- onboard a new company without touching code, build its own golden set with its AP manager, run a two-week pilot and hand over a report its owner can decide on

**Your design calls:** step 23, the price; step 24, the pilot's success criteria. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, a terminal for secrets, the Anthropic Console (your workspace's usage), the Neon console, your portal and Stripe's dashboard in test mode.

**What you'll make** (some of it is finished at home):

*Step 23: Price the Outcome*

`PRICING.md` (what one closed invoice is: matched or resolved, its action dispatched and confirmed by the accounting system, not later reversed by Stockroom; what never counts: held invoices, duplicates caught, re-runs), and code that enforces it. An `outcomes` table filled from confirmed outbox rows, with an idempotency key per invoice; a daily job that reports each company's new outcomes to a Stripe meter (test mode) and a monthly minimum; a `disputes` page in the portal where the AP manager disputes a closed invoice, and a review that credits it if the evidence shows Stockroom was wrong; a weekly report per company (closed, held with reasons, disputed, credited, cost); and a `margin` report per company.

*Step 24: A Pilot for a New Company*

An `onboard` script that creates Multan Wholesale (organization, an owner, an AP manager and a clerk, its time zone, its `ap_policies`, an empty memory store at v1, a monthly budget, its price in Stripe test mode and its webhook secret) and runs the session matrix and cross-tenant suite with three companies. Generated pilot data for Multan Wholesale with problems of its own (a supplier that invoices in two currencies, a policy requiring two approvers above a threshold). A golden set of 30 Multan cases with answers from a "customer review" you hold with Claude playing the AP manager, then confirm yourself. Two simulated weeks of work, a dream and any promotions, and `PILOT-REPORT.md`.

## The plan for the 3 hours

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: sell the work, not the software | — | — |
| 0:15 | Copy | Step 23, instruction 1 | The step runs as before |
| 0:25 | Your design call: the price. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Step 23, instruction 2 | `step-23: design call` is committed |
| 0:45 | Define the outcome and the price | Step 23, instruction 3 | `PRICING.md` defines one closed invoice |
| 1:20 | Copy for step 24 | Step 24, instruction 1 | Multan Wholesale is ready to onboard |
| 1:30 | Client role-play with your buddy as Multan Wholesale's owner, then the kick-off with Claude | Below, then step 24, instruction 2 | You know what would make them sign |
| 2:10 | Your design call: the pilot's success criteria. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Step 24, instruction 3 | `step-24: design call` is committed |
| 2:40 | Check and commit (no peer check today) | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 23: Price the Outcome

Today: instructions 1 to 3, in this order. The [step itself](../../step-23-price-the-outcome/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Price the service by the outcome the customer cares about, closed invoices, at a price that leaves Stockroom a healthy margin. Bill only what was really done, refund what was done wrong, and show each customer the proof every week.

**1. Start a new thread for this step, then copy your step 22 code.**

```text
Copy my step-22 code into step-23-price-the-outcome/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers, the R2 bucket and the hosted resources to step 23, create a Neon branch step-23 from step-22, and point everything at it. Run all tests and the eval.
```

**2. Your design call: the price.** The rails: only an outcome the accounting system confirmed is billed, never twice, and never to the wrong company. Yours: the monthly minimum, the price per invoice closed, the credit when Stockroom gets one wrong, and the target margin, checked against your step 20 cost report. A price is a decision you will have to defend to a customer. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-23: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on the price in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what my price earns at the smallest company's volume after model and review costs, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**3. Define the outcome and the price.**

```text
Read the From Skills to Income pages linked in this step and docs/selling-the-work.md. Help me write PRICING.md: exactly what counts as one closed invoice and what never counts, and the minimum, price per invoice, credit and target margin from my design call. Use my step 20 cost report to check the price leaves that margin at each company's volume. Wait for my approval.
```

### Step 24: A Pilot for a New Company

Today: instructions 1 to 3, in this order. The [step itself](../../step-24-pilot-for-a-new-company/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Multan Wholesale will sign a year's contract only if a two-week pilot shows the worker closes its invoices accurately, at the agreed price, without risk to its money or its data. Run the pilot, and give its owner a report she can decide on.

**1. Start a new thread for this step, then copy your step 23 code.**

```text
Copy my step-23 code into step-24-pilot-for-a-new-company/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers, the R2 bucket and the hosted resources to step 24, create a Neon branch step-24 from step-23, and point everything at it. Run all tests and the eval.
```

**2. Agree the success criteria.**

```text
Play Multan Wholesale's owner in a short kick-off meeting with me. Ask me the questions a cautious owner would ask about accuracy, money, data and cost. Don't suggest numbers yet: I'll set the success criteria myself next.
```

**3. Your design call: the pilot's success criteria.** The rails: no cross-company access, and no invoice closed wrongly without a credit. Yours: the numbers Multan's owner will judge the pilot on (first-time-right rate, cost per invoice, how long the pilot runs) and what happens if one is missed. Set them from your own eval and cost reports, not from what sounds impressive. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-24: design call`) before you ask Claude, so your history shows you decided first ([how](../../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on the pilot's success criteria in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what I would tell Multan's owner if one criterion is missed by a small margin, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow. Then write PILOT-PLAN.md with my criteria, the pilot's length, who approves what at Multan, and what happens if a criterion fails. Wait for my approval.
```

### 🎭 Client role-play (10 minutes)

Your buddy plays Multan Wholesale's owner before the pilot; ask until you know what would make them sign a year's contract. Then swap roles. Write three lines in `NOTES.md` under **Client role-play**: what the client said, what you learned, what you changed.

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] Your price and your success criteria were committed before Claude saw them
- [ ] `PRICING.md` defines the outcome you charge for
- [ ] Three role-play lines are in step 24's `NOTES.md`
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 18

Plan about 9 to 13 hours. This is a heavy week: finish each step's build first, because the next step starts from a copy of it; if you run short, see what to cut first. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 23: instruction 4 (meter from the record), instruction 5 (disputes and credits), instruction 6 (report and margin), the business-value sheet, the run evidence, tag `step-23-done` and push. Step 24: instructions 4 to 6 (onboard without code, its own golden set, run the pilot and report), the run evidence, tag `step-24-done` and push.

**2. Practice questions,** on their own pages: [step 23](https://panaversity.github.io/learn-self-improving-workers/practice/step-23.html) and [step 24](https://panaversity.github.io/learn-self-improving-workers/practice/step-24.html). Answer each one on your own first, then read the answer and the reasons. At the end, the page gives you the step's `Practice:` and `Missed:` lines for its `NOTES.md`, which step 26 gathers. Or practise in the **chat tab** of Claude Desktop with the practice-questions skill, which gives you the same lines and also answers your questions:

```text
Practice questions for class 18.
```

Want more? The book's own lesson quizzes for the same steps:

```text
Use the practice-questions skill for the book's questions for step 23.
Use the practice-questions skill for the book's questions for step 24.
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 23 before I commit.
Use the work-checker skill to check my step 24 before I commit.
```

**5. Read for the next class:** the lessons under **Before class** on [class 19](class-19.md)'s page.

**Claude plan:** Claude Pro (Claude Code) and API credit. Stripe in test mode is free; never use live keys. **Free route:** nothing changes beyond the free model; keep the margin report's model costs at the list prices you recorded, so the margin still means something.

---

← [Class 17](class-17.md) · [All classes](README.md) · [Class 19](class-19.md) →
