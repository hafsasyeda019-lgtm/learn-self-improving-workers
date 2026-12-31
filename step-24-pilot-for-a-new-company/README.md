# Step 24: A Pilot for a New Company

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 24` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

A service is sold one pilot at a time. In this step Stockroom signs a third customer, Multan Wholesale, a distributor with its own suppliers, its own AP policy and its own odd documents, and you run the pilot as its Forward Deployed Engineer. You onboard the company in a day without touching code, load its policy into the knowledge record, build its own golden set from its own invoices with its AP manager's answers, run two weeks of real-shaped work, and hand over a pilot report with measured accuracy, cost per invoice, margin and what the worker learned.

> 🏬 **Stockroom's ask:** Multan Wholesale will sign a year's contract only if a two-week pilot shows the worker closes its invoices accurately, at the agreed price, without risk to its money or its data. Run the pilot, and give its owner a report she can decide on.

> 🎓 **In a class?** This step is part of **class 18 of 20**, with step 23. Open the [class 18 workspace](../docs/classes/class-18.md) for the day's plan and prompts. In class: instructions 1 to 3. At home: instructions 4 to 6, the run evidence, the practice questions and `NOTES.md`. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/). What an FDE needs: learn how the client's work really runs, and ship a small pilot their team trusts.
- [Where the book teaches this](https://agentfactory.panaversity.org/from-skills-to-income/where-the-book-teaches-this/). Why selling through AI apps lowers the cost of a first customer.
- [31.7 Who approves: tiers by risk](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/who-approves-tiers-by-risk/). Who at the new company approves which lessons.
- [31.12 What can go wrong](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/what-can-go-wrong/). The failure list to check a pilot against.

**Official docs:** no new technology in this step. Keep the [Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview), [Neon branching](https://neon.com/docs/introduction/branching) and [Stripe testing](https://docs.stripe.com/testing) docs to hand.

## Why this step matters

Steps 1 to 23 built a service for two companies you invented at the start. A new company always breaks something: a document format, a policy rule, a supplier who does things differently. A pilot is where you find out, safely, whether your service is a product or a one-off, and whether its numbers hold for a customer you didn't design it around.

## Why this technology in an AI Worker: onboarding as configuration

- **What it is.** Adding a company through data (its organization, people and roles, policy, memory store, budget, price and golden set), with no code change.
- **Why an AI Worker uses it.** An AI-native service grows by adding customers, and each one must start isolated, governed and measured from day one.
- **What it solves.** Custom code per customer, pilots that leak into other customers, and claims about accuracy no one measured on that customer's own work.
- **Alternatives.** A dedicated deployment per customer (Part I step 7's enterprise tier, for customers who need it), or a manual set-up checklist (slow and error-prone).

## What you will learn

- Onboard a new company in a day, through an onboarding script, with no code change
- Load its AP policy into the knowledge record, and check it against the worker's job definition
- Build a golden set from its own invoices with its AP manager's answers
- Run a time-boxed pilot under its own budget, price and approval tiers
- Write a pilot report a business owner can decide on
- Make your own design call (the pilot's success criteria), defend it against Claude's challenge, and record who decided what

## What you will build

An `onboard` script that creates Multan Wholesale (organization, an owner, an AP manager and a clerk, its time zone, its `ap_policies`, an empty memory store at v1, a monthly budget, its price in Stripe test mode and its webhook secret) and runs the session matrix and cross-tenant suite with three companies. Generated pilot data for Multan Wholesale with problems of its own (a supplier that invoices in two currencies, a policy requiring two approvers above a threshold). A golden set of 30 Multan cases with answers from a "customer review" you hold with Claude playing the AP manager, then confirm yourself. Two simulated weeks of work, a dream and any promotions, and `PILOT-REPORT.md`.

## Key concepts

- **Pilot**: A short, time-boxed run on a customer's own work, with agreed measures of success.
- **Onboarding as data**: Adding a company by configuration, never by code.
- **Customer golden set**: Cases from the customer's own work, with their own answers.
- **Success criteria**: The numbers agreed before the pilot that decide whether it passed.
- **Pilot report**: The evidence a customer decides on: accuracy, cost, margin, risks and what was learned.

## Outline

1. A third customer
2. Success criteria, agreed first
3. Onboarding in a day
4. Its policy, its memory, its tiers
5. A golden set from its own work
6. Two weeks of pilot
7. The pilot report

## Prerequisites

- [Step 23](../step-23-price-the-outcome/)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 23 code.**

```text
Copy my step-23 code into step-24-pilot-for-a-new-company/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers, the R2 bucket and the hosted resources to step 24, create a Neon branch step-24 from step-23, and point everything at it. Run all tests and the eval.
```

**2. Agree the success criteria.**

```text
Play Multan Wholesale's owner in a short kick-off meeting with me. Ask me the questions a cautious owner would ask about accuracy, money, data and cost. Don't suggest numbers yet: I'll set the success criteria myself next.
```

**3. Your design call: the pilot's success criteria.** The rails: no cross-company access, and no invoice closed wrongly without a credit. Yours: the numbers Multan's owner will judge the pilot on (first-time-right rate, cost per invoice, how long the pilot runs) and what happens if one is missed. Set them from your own eval and cost reports, not from what sounds impressive. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-24: design call`) before you ask Claude, so your history shows you decided first ([how](../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on the pilot's success criteria in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what I would tell Multan's owner if one criterion is missed by a small margin, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow. Then write PILOT-PLAN.md with my criteria, the pilot's length, who approves what at Multan, and what happens if a criterion fails. Wait for my approval.
```

**4. Onboard without code.**

```text
Write an onboard script that adds a company entirely through data: the organization, an owner, an AP manager and a clerk, its time zone, its ap_policies, an empty memory store at v1, a monthly budget, its price in Stripe test mode and its webhook secret. Onboard Multan Wholesale with it. If anything needs a code change, stop and tell me why, then make the change general for every company, not for Multan only. Run the session matrix and cross-tenant suite with three companies.
```

**5. Its own golden set.**

```text
Generate pilot data for Multan Wholesale with problems of its own: a supplier that invoices in two currencies, and a policy that needs two approvers above a threshold. Then hold a customer review: play Multan's AP manager and give me your answer for each of 30 cases, and let me confirm or correct each one. Save them as evals/golden/multan/ with my sign-off, and run the eval on them before the pilot starts as the baseline.
```

**6. Run the pilot and report.**

```text
Run two simulated weeks of Multan's work: scheduled runs, webhooks, approvals by its two approvers, a dream at the end of week one and the promotion of anything that passes. Then write PILOT-REPORT.md for Multan's owner: each success criterion with its measured result and pass or fail, cost per invoice and Stockroom's margin, what the worker learned and how it was approved, the risks found, and a recommendation. Use plain language and no internal jargon. Write run.md for one pilot run.
```

## Testing targets

- The session matrix and cross-tenant suite with three companies
- Multan's golden set, before and after the pilot

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Play the owner of Multan Wholesale on the last day of the pilot. Ask me what worked, what didn't and why you should pay. Don't accept a number unless I say where it comes from. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-24.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Ten questions, written like the exam's: each says how many answers to choose. The first five are on one shared case: read the case, and look for the fact or the constraint that decides each question. The other five stand alone. Answer on your own, without AI, in about two minutes each, then check all ten against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 24` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Three weeks in the workshop

> Ceibo Desk, in Heredia, has an AI worker that reads vehicle inspection reports and writes repair orders. Autos Pacuare, a car rental firm, starts a pilot of three weeks. The price is fixed at 900 dollars, and Ceibo pays for the model calls. For a test before the start, the workshop chief will answer 30 old reports. They finish these answers on the last evening. About 120 reports will come in. About one report in eight has a brake or tyre fault. The others have small ones, such as a broken lamp or mirror.
>
> The chief reads every report and its order before a mechanic starts. They correct a wrong order on the spot, and keep no record of it. On the present model, a report costs about 0.30 dollars.
>
> **Constraints**
>
> 1. The owner will sign a contract if the pilot misses no brake or tyre fault, and if the chief needs less than four minutes for an order.
> 2. A wrong order for a small fault costs an hour of work. A missed brake fault can cost a life.
> 3. Ceibo publishes a lesson by itself after four independent cases and a clean test run, unless the lesson can change an order for brakes or tyres.

**1.** The chief can write the right order for 30 of the 2,000 reports from last year. Which 30 should Ceibo pick for the golden set? *Choose one.*

- **A.** 30 at random, from all the months of the year
- **B.** 15 with a brake or tyre fault, and 15 others
- **C.** 30 with the small faults that come most often
- **D.** 30 that the worker says it is least sure about

**2.** After week one, the chief says that every brake and tyre order was right when a mechanic got it. What must be added, so that the owner can judge the first target? *Choose one.*

- **A.** The worker says for each order how sure it is
- **B.** The chief reads the reports that led to no such order
- **C.** The chief notes each order that they change, and the reason
- **D.** A second model compares each order with its report

**3.** An engineer wants to find out whether a smaller, cheaper model would do. When should Ceibo test that? *Choose one.*

- **A.** In week two, on the reports with small faults only
- **B.** During the pilot, on every second report that arrives
- **C.** Before the pilot, on the chief's 30 answered reports
- **D.** After the pilot, on the reports that it has collected

**4.** From six separate reports about lamps, the worker learns that this workshop wants a broken lamp and its bulb in one order, not in two. The test run is clean. Who must approve the lesson before it is published? *Choose one.*

- **A.** The workshop chief, who knows how the shop works
- **B.** Ceibo's engineer, who knows the worker best
- **C.** Nobody, because the evidence is strong enough
- **D.** The owner, who decides about the contract

**5.** The pilot is over. No brake or tyre fault was missed, and the chief needed three minutes for an order. But one small order in six was wrong. What should Ceibo's report advise? *Choose one.*

- **A.** Wait with the contract, and repeat the pilot on a larger model
- **B.** Sign now, with the wrong small orders and their cost shown
- **C.** Go on with the pilot until the small orders are right
- **D.** Sign now for small faults, and keep brakes and tyres by hand

#### Single questions

**6.** Adding each new client to a multi-tenant worker has meant a code change and a deploy. A third client is signing next week. What approach fits better? *Choose one.*

- **A.** A branch in the repository per client, merged into the main branch whenever the client signs.
- **B.** Onboarding as data, set by script: an organization, roles, policies, memory, a budget and a price.
- **C.** A feature flag per client in the code, switched on when the client's contract is signed.
- **D.** A copy of the codebase per client, so that each client's changes can't affect anyone else's worker or its deploys.

**7.** A third company is added to a worker that already serves two. Which two checks should pass before the new company's first real document is processed? *Choose two.*

- **A.** A review of the model provider's latest release notes.
- **B.** Its own golden set, run against its own policies and memory.
- **C.** A load test that doubles every company's daily volume.
- **D.** The cross-tenant suite, run with all three companies present.

**8.** A client's policy requires two approvers on any payment above a threshold. The worker's other clients need only one. Where should this rule live? *Choose one.*

- **A.** In a code branch used only for that client's worker, deployed separately.
- **B.** In the worker's system prompt, with a note saying which client it applies to.
- **C.** In the worker's shared memory, so it can learn when two approvers are needed.
- **D.** In that client's policy data, enforced by the action layer for that client only.

**9.** A pilot report says "accuracy 97%". The client's finance lead must now decide whether the service is worth its price, and wants to know how far to trust the figure. Which report answers both questions best? *Choose one.*

- **A.** First-time-right with its range and sample size, the held cases, and the cost per case.
- **B.** The 97% with its range and sample size, who marked each case, and a list of those that failed.
- **C.** Every held case with its reason, the time a person spent on it, and what it cost to finish.
- **D.** The 97% for each week of the pilot, next to the cost per case and the price per case.

**10.** Your repository's `.mcp.json` adds a Neon MCP server, and local sessions use it. A cloud thread in your Claude project can't see the Neon tools. What gives cloud threads MCP tools? *Choose one.*

- **A.** Moving the server from `.mcp.json` into `.claude/settings.json`, which cloud threads load.
- **B.** A line in CLAUDE.md naming the server, which cloud threads read and then connect to.
- **C.** The connectors on your claude.ai account, because cloud threads don't load `.mcp.json`.
- **D.** The server's URL set as a variable in the cloud environment, which threads read as MCP config.

### Answers

<details>
<summary>Open the answers only after you have answered all ten</summary>

**1. B.** The contract depends on brake and tyre faults (constraint 1). A random 30 would hold only about four of them, too few to show whether the worker misses any. (A) looks like the real work, and is right when the owner judges all reports together. (C) tests the part that costs an hour when it goes wrong, and leaves out the part that decides. (D) misses the reports where the worker is sure and wrong, and those are the dangerous ones here. *Domain 4, Evaluation Design. Read:* [24.2 Golden sets, written with the expert](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/golden-sets/)

**2. C.** The chief corrects a wrong order on the spot. So a fault that the worker missed looks like a good order in the end, and nobody can count it. The target is about what the worker missed. (A) shows where the worker has doubts, but not what it missed. It can be sure and wrong. (B) finds missed faults when the chief sees only the orders. Here they already read every report. (D) adds a model's opinion to a comparison that the chief makes for every order. What is missing is a record of the result. *Domain 4, Evaluation Design. Read:* [24.1 From a quality goal to a measure](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/from-a-quality-goal-to-a-measure/)

**3. D.** All 120 reports cost about 36 dollars of the 900, so cost doesn't bind in this pilot. The two targets do. Afterwards there are 120 more reports to test on, and no contract at risk. (A) changes the worker in the middle of its test, and nobody knows that a report has only a small fault before it has been read. (B) measures two workers at once, and a fault missed by the smaller model ends the contract. (C) is the right order when the present model costs too much for the price. Here the answers come on the last evening, and that evening is needed to test the worker that will do the pilot. *Domain 5, Model Tier Selection and Release Planning. Read:* [29.4 The binding constraint, and writing the justification](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/the-binding-constraint/)

**4. C.** The lesson changes only orders for lamps, and it has six independent cases and a clean run. By the agreed rule, Ceibo publishes it without a person (constraint 3). (A) is right for a lesson that can change an order for brakes or tyres. A person who must approve every small lesson soon approves them all without reading. (B) asks someone who can test the worker, and the clean run has already done that. (D) asks a person who has the authority, and who doesn't write or read these orders. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [31.7 Who approves: tiers by risk: "What are the three tiers?"](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/who-approves-tiers-by-risk/#what-are-the-three-tiers)

**5. B.** Both targets that were agreed before the start are met (constraint 1). The wrong small orders are a known cost of an hour each, so the owner should see them and can decide with them. (A) spends another three weeks on a question that nobody asked before the start. (C) is right when small orders are part of the agreed targets. Here it changes the test after the result is known. (D) turns the result around. The brakes and tyres went well, and the small faults did not. *PCDV-F only (From Skills to Income, not on CCDV-F). Read:* [Starting an AI-native services firm](https://agentfactory.panaversity.org/from-skills-to-income/starting-an-ai-native-services-firm/)

**6. B.** A new company is configuration, never code: one script creates it, and the same tests run with it included. (A) still a code change per client, with merge conflicts to match; (C) flags in code grow with every client and still need a deploy; (D) copies drift apart and every fix must be made many times. *Domain 2, Configuration and SDLC Integration. Read:* [18.14 How does a company come in, change and leave?](https://agentfactory.panaversity.org/building-ai-workers/securing-connectors/a-companys-life/)

**7. B, D.** With a new tenant, prove isolation again with everyone present, and prove quality on the new tenant's own work. (A) unrelated to whether this company is set up correctly; (C) useful later, but it does not show the new company is isolated or served well. *Domain 7, Deterministic Guardrails and Least Privilege. Read:* [18.13 How do you prove companies stay apart?](https://agentfactory.panaversity.org/building-ai-workers/securing-connectors/proving-the-sign-in-keeps-companies-apart/)

**8. D.** Policy is per company and enforced in code; memory and prompts never hold a company's limits. (A) per-client code is the drift that onboarding as data avoids; (B) a prompt rule is not enforced and can leak to other clients; (C) shared memory reaches every client, and memory never sets policy. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [31.8 Memory never overrides policy](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-never-overrides-policy/)

**9. A.** The range and the sample size say how far to trust the rate, and the held cases and the cost say what the client pays for. (B) is a rate that can be defended, but it says nothing about cost, so the price can't be judged; (C) shows the work that is left for people, but gives no rate for the cases that the worker closed; (D) has the cost, but no range and no sample size, so nobody knows how far to trust the 97%. *Domain 4, Evaluation Design. Read:* [24.6 Metrics you can defend](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/metrics-you-can-defend/)

**10. C.** Cloud threads skip `.mcp.json`; their MCP tools come from the claude.ai account's connectors. Checked against Anthropic's docs in December 2026. (A) cloud threads don't apply that file either; (B) CLAUDE.md is instructions, not a server list; (D) environment variables are not an MCP server list. *Domain 3, Claude Code Customization and Extension. Read:* [12.7 The same agent outside the app](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/outside-the-app/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-24-pilot-for-a-new-company/` and pushed to your fork
- [ ] No secrets are committed
- [ ] Multan Wholesale was onboarded by the script, with any code change made general for every company
- [ ] `PILOT-PLAN.md` sets success criteria before the pilot, and `PILOT-REPORT.md` reports each one with its measured result
- [ ] Multan's golden set has 30 cases you confirmed, with results before and after the pilot
- [ ] Tenant isolation: the session matrix and cross-tenant suite pass with three companies, and nothing Multan's worker learned reached another company
- [ ] `eval-report.md`, `run.md`, `trace.png` and `portal.png` are committed
- [ ] **Practice questions:** you answered this step's ten practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-24-done` and pushed

## References

- [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/)
- [Selling the work](../docs/selling-the-work.md)

---

← [Step 23: Price the Outcome](../step-23-price-the-outcome/) · [Roadmap](../README.md#roadmap) · [Step 25: Capstone: A Self-Improving Worker, Sold as Work](../step-25-capstone-self-improving-worker/) →
