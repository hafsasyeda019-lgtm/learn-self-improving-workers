# Step 23: Price the Outcome

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 23` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

Stockroom doesn't sell seats of software here. It sells closed supplier invoices, and it stands behind each one. In this step you turn the worker into that service: you define exactly what counts as one closed invoice, meter each one per company from the case record, bill it through Stripe in test mode with a monthly minimum, credit any invoice a customer disputes and Stockroom got wrong, and send each customer a weekly report of what was closed, what was held and what it cost.

> 🏬 **Stockroom's ask:** Price the service by the outcome the customer cares about, closed invoices, at a price that leaves Stockroom a healthy margin. Bill only what was really done, refund what was done wrong, and show each customer the proof every week.

> 🎓 **In a class?** This step is part of **class 18 of 20**, with step 24. Open the [class 18 workspace](../docs/classes/class-18.md) for the day's plan and prompts. In class: instructions 1 to 3. At home: instructions 4 to 6, the run evidence, the practice questions and `NOTES.md`. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/). The four ways to earn, and what client work and a product each need first.
- [Why the value stays on your server](https://agentfactory.panaversity.org/from-skills-to-income/why-the-value-stays-on-your-server/). The check on who has paid stays on your server, and who pays for the model's reasoning.
- [How it works on Claude and on OpenAI](https://agentfactory.panaversity.org/from-skills-to-income/how-it-works-on-claude-and-openai/). How one server reaches customers on each platform.
- [Case 4: Friday's decision](https://agentfactory.panaversity.org/claude-and-chatgpt-2/case-4-nishas-month-end/fridays-decision/). Three ways to price the same month-end work. "Preparing got cheap. Being responsible for it did not."
- [31.11 From agent to AI worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-agent-to-ai-worker/). Goals measured over weeks, and the cost per finished outcome.
- [Selling the work](../docs/selling-the-work.md), this bootcamp's guide to AI-native services.

**Official docs:**

- [Stripe usage-based billing](https://docs.stripe.com/billing/subscriptions/usage-based) and [Recording usage](https://docs.stripe.com/billing/subscriptions/usage-based/recording-usage-api).
- [Stripe testing](https://docs.stripe.com/testing). Test mode, test cards and test clocks.

## Why this step matters

Selling the work changes what you are responsible for. A software seat is paid for whether or not it helps. A closed invoice is paid for only if it was closed, and closed correctly. So the meter must count from the record of the work, not from the model's claims, and the price must cover the mistakes you agree to put right.

**Outcome as a service, in code.** Customers, in Shawn Kanungo's words, want to pay for "outcomes," and "you can charge way more for outcomes than software" ([Sell the work, not the software](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/#outcome-as-a-service-the-theme-of-this-book)). A price per closed invoice makes that idea exact, and your definition of one closed invoice is the book's [outcome contract](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/#the-outcome-contract): the defined result, its acceptance criteria, the evidence, who answers for mistakes, and the margin. The credit for invoices done wrong is the other half: an outcome you charge for is an outcome you answer for.

## Why this technology in an AI Worker: outcome metering from the case record

- **What it is.** A count of finished outcomes (closed invoices) per company, taken from the action ledger and the case record, and reported to Stripe as usage.
- **Why an AI Worker uses it.** The price follows the work done, which is what an AI-native service sells.
- **What it solves.** Billing for runs instead of results, disputes with no evidence, and margins nobody measured.
- **Alternatives.** Seats or plans (Part I step 20), billing per run or per token (passes your costs and your inefficiency to the customer), or a fixed monthly fee for a fixed volume.

## What you will learn

- Define one billable outcome precisely, with what doesn't count
- Meter outcomes per company from the ledger and case record, idempotently
- Bill through Stripe in test mode, with a monthly minimum and a price per invoice
- Credit a disputed invoice that Stockroom got wrong, with the evidence
- Compute the margin per company: price minus model, platform and human review cost
- Send a weekly report each customer can check
- Make your own design call (the price), defend it against Claude's challenge, and record who decided what

## What you will build

`PRICING.md` (what one closed invoice is: matched or resolved, its action dispatched and confirmed by the accounting system, not later reversed by Stockroom; what never counts: held invoices, duplicates caught, re-runs), and code that enforces it. An `outcomes` table filled from confirmed outbox rows, with an idempotency key per invoice; a daily job that reports each company's new outcomes to a Stripe meter (test mode) and a monthly minimum; a `disputes` page in the portal where the AP manager disputes a closed invoice, and a review that credits it if the evidence shows Stockroom was wrong; a weekly report per company (closed, held with reasons, disputed, credited, cost); and a `margin` report per company.

## Key concepts

- **Billable outcome**: The precisely defined result a customer pays for, here one closed invoice.
- **Meter from the record**: Counting outcomes from the ledger and the accounting system's confirmation, never from what the model said.
- **Monthly minimum**: A floor that covers the fixed cost of serving a customer.
- **Credit on dispute**: Putting right an outcome Stockroom got wrong, which is the accountability the price includes.
- **Gross margin per company**: The price, minus model, platform and human review costs, for each customer.

## Outline

1. What Stockroom actually sells
2. One closed invoice, defined
3. The meter, from the record
4. Stripe in test mode
5. Disputes and credits
6. The weekly report
7. Margin, per company

## Prerequisites

- [Step 22](../step-22-operate-the-service/)
- Part I step 20 (billing and distribution) is helpful

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 22 code.**

```text
Copy my step-22 code into step-23-price-the-outcome/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers, the R2 bucket and the hosted resources to step 23, create a Neon branch step-23 from step-22, and point everything at it. Run all tests and the eval.
```

**2. Your design call: the price.** The rails: only an outcome the accounting system confirmed is billed, never twice, and never to the wrong company. Yours: the monthly minimum, the price per invoice closed, the credit when Stockroom gets one wrong, and the target margin, checked against your step 20 cost report. A price is a decision you will have to defend to a customer. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-23: design call`) before you ask Claude, so your history shows you decided first ([how](../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on the price in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what my price earns at the smallest company's volume after model and review costs, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**3. Define the outcome and the price.**

```text
Read the From Skills to Income pages linked in this step and docs/selling-the-work.md. Help me write PRICING.md: exactly what counts as one closed invoice and what never counts, and the minimum, price per invoice, credit and target margin from my design call. Use my step 20 cost report to check the price leaves that margin at each company's volume. Wait for my approval.
```

**4. Meter from the record.**

```text
Add an outcomes table (org_id, invoice, idempotency key, confirmed time, under forced row-level security) filled only from outbox rows the mocked accounting system confirmed. Then a daily job that reports each company's new outcomes to a Stripe meter in test mode, safely on retry, with the monthly minimum on the subscription. Keep every Stripe key in secrets. Add tests: a re-run never bills twice, a held invoice never bills, and one company's outcomes can never be billed to another.
```

**5. Disputes and credits.**

```text
Add a disputes page for the AP manager: dispute a closed invoice with a reason. A review compares the TriageResult, the original file and the action with the reason, and when Stockroom was wrong it issues a Stripe credit and records it, and when it wasn't, explains why with the evidence. Every dispute feeds the next dream as an observation.
```

**6. Report and margin.**

```text
Add a weekly report per company in the portal and as an email draft (not sent): invoices closed, held with reasons, disputed and credited, and the bill so far. Then a margin report per company: price billed, minus model cost (from traces), platform cost (an estimate from my Cloudflare and Neon usage) and human review minutes at a rate I set. Run a simulated month with Stripe test clocks, and write run.md for the billing run.
```

## Testing targets

- Metering tests: no double billing, no billing for held invoices, no cross-company billing
- A simulated month in Stripe test mode, with one dispute credited

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Play a customer who disputes a bill for five invoices. Ask me what counts as closed and how I prove it. Then ask me what I earn on my smallest customer. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-23.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Eleven questions, written like the exam's: each says how many answers to choose. The first six are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other five stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 23` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Ending a subscription

> Tammiku Desk, in Tartu, runs an AI worker that handles cancellation emails for magazines, gyms and streaming services. The worker checks the contract, ends the subscription in the client's system and writes to the customer. An email that it can't settle goes to the client's own staff.
>
> One magazine sends about 6,000 emails a year: 900 in January, and only 60 in July. About eight in ten of them end as finished (constraint 1).
>
> Serving a client costs 300 euros a month, whatever the volume. A request that the worker finishes costs 0.40 euros in model calls. One that it hands to the staff costs 1.20, because the worker tries three times before it gives up. To see that a contract exists only on paper takes one call, for 0.05.
>
> **Constraints**
>
> 1. A request counts as finished when the customer has not come back within 14 days. About one in ten does.
> 2. Clients pay for finished requests and nothing else. They sign for a full year.

**1.** A gym's system shows that a member's subscription ended on 25 January. The January bills go out on 1 February. What should happen with this request? *Choose one.*

- **A.** It goes on this bill, since the gym's system confirms it
- **B.** It stays off this bill, and can go on a later one
- **C.** It goes on this bill at nine tenths of the price
- **D.** It goes on this bill, with a credit if the member returns

**2.** The magazine asks for an offer. Which price can it sign, and which also covers Tammiku's costs over the contract? *Choose one.*

- **A.** 1.60 euros for each finished request, all year
- **B.** 300 euros a month, and 0.80 for each finished request
- **C.** 0.90 euros for each finished request, all year
- **D.** 1.30 euros for each email, finished or not

**3.** Last month a chain of gyms sent 1,000 requests. The worker finished 600. The other 400 had paper contracts, and all went to the staff. Which change saves the most on this client's model calls? *Choose one.*

- **A.** Send all requests as a batch, at half the price
- **B.** Hand over paper contracts as soon as they are seen
- **C.** Give up after two tries on paper contracts, not three
- **D.** Cache the rules, which halves the cost of finished requests

#### Case 2: Papers for the ministry

> Qantara Bid Desk, in Alexandria, prepares tender files for small building firms. Its AI worker reads the tender's rules, collects the firm's certificates, fills in the forms and checks the file against the ministry's list. An engineer reads the file and signs it. Then the firm hands it in.
>
> The desk charges 6,000 pounds for each signed file. A file costs the desk 3,500 pounds, mostly for the engineer's time. A won tender is worth about 2 million pounds to a firm, and one file in four wins. The firm alone sets the price in its bid. The ministry names the winner four to nine months later.
>
> **Constraints**
>
> 1. The ministry refuses a file with a wrong or missing paper. It writes down the reason, and the firm can't hand the file in again.
> 2. The desk pays the 6,000 pounds back for a refused file, unless the fault is in the bid price or the bank letter. The firm answers for those two.
> 3. The desk can't borrow money. Each month's income must cover that month's costs.

**4.** A file is refused because the amount in the bank letter is too small. The firm is angry and disputes the charge. What should the desk do? *Choose one.*

- **A.** Pay half of it back, because both sides worked for nothing
- **B.** Keep the charge, and show the firm the ministry's reason
- **C.** Pay the money back, and record the reason for the refusal
- **D.** Keep the charge, and prepare the firm's next file for free

**5.** A firm that needs four files a month wants a new price, and suggests four ways to pay. Which one should the desk accept? *Choose one.*

- **A.** 2,500 pounds for each file, and 1 percent of each tender won
- **B.** No price for a file, and 3 percent of each tender won
- **C.** A lower price of 5,000 pounds for each signed file
- **D.** 12,000 pounds each month, for up to four signed files

**6.** The last 20 files were all accepted. The desk now wants to spend less of the engineer's time. Which change fits this work? *Choose one.*

- **A.** The engineer reads each file, with the proof for each paper listed
- **B.** The engineer reads a second model's report on each file
- **C.** The engineer reads only the files that the worker is unsure about
- **D.** The engineer reads one file in five, picked at random each week

#### Single questions

**7.** A worker bills per closed case. A developer suggests counting outcomes from the worker's final message, which says "case closed" when it finishes. Why is this a poor meter? *Choose one.*

- **A.** The final message is too long, so parsing it for the word "closed" will be slow on busy days.
- **B.** The model may close cases in a different language, so the word "closed" will not always appear.
- **C.** The final message is sent before the case is reviewed, so counting must wait one extra day.
- **D.** The model's words are not proof; count from the ledger and the other system's confirmation.

**8.** A daily job reports each client's new outcomes to a billing meter. The job crashed halfway and was re-run, and some clients were billed twice. What design prevents this? *Choose one.*

- **A.** A manual check of each client's bill before it is sent, comparing it with last month's total.
- **B.** A rule that re-runs always start from the first client, so the order of events stays the same.
- **C.** An idempotency key per outcome sent with each meter event, so a repeated event is counted once.
- **D.** A job that runs only once a week, so there are fewer runs that can crash and be re-run.

**9.** A pricing analyst finds one client's gross margin is negative while the others are healthy. The client's invoices are long, multi-page scans. Which two figures should the analyst look at first? *Choose two.*

- **A.** The number of users the client has signed up to the portal.
- **B.** The model's token cost per closed outcome for that client.
- **C.** The minutes of human review spent per outcome for that client.
- **D.** The client's share of the provider's total revenue.

**10.** Your repository's `.claude/settings.json` sets `env` with `STRIPE_TEST_MODE=1`. Local sessions see it, but a cloud thread in your Claude project doesn't. Where should that variable be set for cloud threads? *Choose one.*

- **A.** In `.claude/settings.local.json`, which cloud threads load in place of the shared file.
- **B.** In project memory, which cloud threads load as environment variables when they start.
- **C.** In the project instructions, as a line saying `export STRIPE_TEST_MODE=1`.
- **D.** In the cloud environment the threads use, since they skip the `env` in that file.

**11.** A team stores the billing provider's secret key in the worker's environment, so the worker can call the billing API when it closes a case. What is the better design? *Choose one.*

- **A.** Move the key to a separate billing job with a narrow key; the worker only writes outcomes.
- **B.** Keep the key in the worker but encrypt it at rest, so it can't be read even if the logs or the environment are leaked.
- **C.** Put the key in a vault the worker reads at run time, so it never sits in the environment or the code.
- **D.** Keep the key in the worker, and have the billing job re-check each charge against the ledger.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. B.** On 1 February only seven days have passed, so the request is not finished yet (constraint 1), and clients pay for nothing else (constraint 2). (A) is the usual moment to bill, when the other system's confirmation is the agreed result. Here the agreed result comes 14 days later. (C) gets the total nearly right over many requests, but no single charge then matches a finished request. (D) asks the gym to pay before the result exists, and makes a credit out of about every tenth request. *PCDV-F only (From Skills to Income, not on CCDV-F). Read:* [Sell the work, not the software: "The outcome contract"](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/#the-outcome-contract)

**2. A.** About 4,800 emails are finished in a year, so 1.60 brings in 7,680 euros. The costs are at most 6,960: 3,600 fixed, 1,920 for the finished emails, and 1,440 if all the other 1,200 cost 1.20. July loses money, and the year does not. (B) is the safest price for the seller in general, because the fixed part covers a quiet month. But these clients pay no fixed amount (constraint 2). (C) suits a client with thousands of emails every month. Here it brings in 4,320 euros a year, and the costs are more than 5,500. (D) charges for emails that the magazine's own staff had to settle, and clients don't pay for those. *PCDV-F only (From Skills to Income, not on CCDV-F). Read:* [The numbers and the risks](https://agentfactory.panaversity.org/from-skills-to-income/the-numbers-and-the-risks/)

**3. B.** The 400 paper contracts cost 480 euros, twice as much as the 600 finished requests, which cost 240. To hand them over at once costs 400 x 0.05 = 20, so it saves 460. (A) saves half of all 720 euros, which is 360. It is the better choice when no single kind of request stands out. (C) saves about a third of 480 euros, which is 160. The two tries that remain still can't succeed. (D) saves half of 240 euros, which is 120. It leaves the larger cost as it is. *Domain 5, Cost Diagnosis and Optimization. Read:* [29.6 Reading a usage report](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/reading-a-usage-report/)

**4. B.** The ministry's own letter shows whose fault it is, and the firm answers for the bank letter (constraint 2). The evidence decides the dispute, not the loss. (A) is a friendly answer, but it follows neither the evidence nor the agreement. The next dispute would then start at one half. (C) is right for any fault that the desk answers for, such as a missing certificate. (D) pays for a fault that is not the desk's, with 3,500 pounds of work that no income covers. *PCDV-F only (From Skills to Income, not on CCDV-F). Read:* [Sell the work, not the software: "The outcome contract"](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/#the-outcome-contract)

**5. C.** Four files cost 14,000 pounds and bring in 20,000 in the same month (constraint 3). The desk is also paid for what it controls, which is a correct file. (A) brings in 10,000 pounds in a month that costs 14,000. The rest comes much too late. (B) looks best on paper, with about 15,000 pounds for an average file. But the money comes months later, and the win depends on a bid price that the desk doesn't set. (D) loses 2,000 pounds in each month in which the firm uses all four files. *PCDV-F only (From Skills to Income, not on CCDV-F). Read:* [Sell the work, not the software: "Three ways to sell, side by side"](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/#three-ways-to-sell-side-by-side)

**6. A.** One mistake loses the tender for good (constraint 1), and 20 good files don't show that the next one is right. A list of proof makes each reading shorter, and every file is still read. (B) replaces the reading with another model's opinion, and that model can miss the same wrong paper. (C) misses the files where the worker is sure and wrong. (D) is a fair step after a run of clean results, when a mistake can be put right. Here a mistake in one of the other four files can't be. *PCDV-F only (From Skills to Income, not on CCDV-F). Read:* [Controls and gates](https://agentfactory.panaversity.org/automating-repeatable-processes/controls-and-gates/)

**7. D.** Meter from the record: an outcome counts only when the ledger and the downstream system confirm it, never on the model's say-so. (A) speed is not the problem; the message is not a record of what happened; (B) a translation fix still bills on what the model said; (C) waiting a day still counts the model's claim, not a confirmed result. *PCDV-F only (From Skills to Income, not on CCDV-F). Read:* [Sell the work, not the software: "The outcome contract"](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/#the-outcome-contract)

**8. C.** Metering is at-least-once like any integration, so each outcome carries a stable key and the meter counts it once. (A) a person may miss a small duplicate, and it doesn't scale; (B) order does not stop the same event being counted twice; (D) a weekly job can still crash and double-count when re-run. *Domain 2, Integration Resilience. Read:* [31.9 The always-on worker: "What if an action happens twice?"](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/#what-if-an-action-happens-twice)

**9. B, C.** Gross margin per company is price minus model, platform and human costs; long scans drive model and review cost up. (A) users do not drive the cost of closing an outcome; (D) revenue share says nothing about why this client costs more. *Domain 5, Cost Diagnosis and Optimization. Read:* [29.6 Reading a usage report](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/reading-a-usage-report/)

**10. D.** Cloud threads skip `.claude/settings.json` hooks, permissions and `env`; set variables and secrets in the cloud environment. Checked against Anthropic's docs in December 2026. (A) that file is personal and git-ignored, so not in the clone; (B) memory is notes Claude reads, not variables; (C) instructions are text for Claude, not the shell's environment. *Domain 3, Claude Code Customization and Extension. Read:* [12.7 The same agent outside the app](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/outside-the-app/)

**11. A.** Credentials go to the narrowest component that needs them; the worker that reads untrusted documents never holds the billing key. (B) the worker can still use it, and a hijacked run can too; (C) the worker still holds the key at run time, so a hijacked run can use it; (D) checks after the fact, while the key stays in the place most exposed to untrusted text. *Domain 7, API Key and Credential Handling. Read:* [23.9 Who is the worker acting as?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/three-identities-never-one/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-23-price-the-outcome/` and pushed to your fork
- [ ] No secrets are committed, and Stripe is in test mode only
- [ ] `PRICING.md` defines one closed invoice and what never counts, and the code enforces it
- [ ] Outcomes are metered from confirmed records, and a re-run never bills twice
- [ ] A disputed invoice that Stockroom got wrong is credited, with the evidence recorded
- [ ] NOTES.md states the margin per company for the simulated month
- [ ] Tenant isolation: outcomes, invoices, disputes and credits are per company, and one company can never be billed for, or see, another's outcomes
- [ ] `run.md`, `trace.png` and `portal.png` show the billing run and the weekly report
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-23-done` and pushed

## References

- [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/)
- [Stripe usage-based billing](https://docs.stripe.com/billing/subscriptions/usage-based)

---

← [Step 22: Operate the Service](../step-22-operate-the-service/) · [Roadmap](../README.md#roadmap) · [Step 24: A Pilot for a New Company](../step-24-pilot-for-a-new-company/) →
