# Step 07: Schedules, Webhooks and the Outer Loop

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 07` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

A worker that only runs when someone clicks a button is a tool, not a worker. In this step the AP worker starts work with nobody there: a morning triage on a schedule in each company's own time zone, and a run when a supplier's invoice arrives by webhook, checked, deduplicated and queued. An outer loop checks each run's result with code, sends specific feedback when it falls short, and stops by itself. And when a person's access ends, the portal turns the refused refresh into "sign in again", not an error. This step ends the second milestone.

> 🏬 **Stockroom's ask:** Customers expect their invoices triaged before the office opens, and new invoices picked up as they arrive. Nobody at Stockroom will be watching, so the worker must check its own work, and stop when a customer's access is gone.

> 🎓 **In a class?** This step is part of **class 6 of 20**. Open the [class 6 workspace](../docs/classes/class-06.md) for the day's plan and prompts. In class: instructions 1 to 4. At home: instructions 5 to 7, the run evidence, the practice questions and `NOTES.md`. Record defence 2 at home, then submit milestone 2. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [23.14 What happens when a person's access ends?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/when-a-refresh-is-refused/). Refresh, rotation and a refusal for good.
- [23.15 How does work start and report with nobody there?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/schedules-and-webhooks/). Schedules in a named time zone, and webhooks that are checked, deduplicated, fetched and reconciled.
- [23.16 Who checks the work when nobody is watching?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/loops-check-feedback-and-stop/). A trigger, a check by code, specific feedback, and every way the loop stops.
- [23.18 What is still mine to design?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/designing-a-hosted-worker/). Context, harness, graph and loop design on a hosted worker.

**Official docs:**

- [Scheduled deployments](https://platform.claude.com/docs/en/managed-agents/scheduled-deployments) and [Webhooks](https://platform.claude.com/docs/en/managed-agents/webhooks) in Managed Agents.
- [Define outcomes](https://platform.claude.com/docs/en/managed-agents/define-outcomes). A checked result for a session.
- [Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/) and [Queues](https://developers.cloudflare.com/queues/) on Cloudflare, as in Part I.

## Why this step matters

Unattended work is where agents go wrong quietly: a webhook delivered twice becomes two runs, a schedule in UTC runs at midnight for a company in Karachi, a run that "finished" was never checked, and a run keeps going for a clerk who left last week. This step closes each of those gaps before the worker ever touches money.

## Why this technology in an AI Worker: an event inbox on Queues

- **What it is.** Cloudflare Queues, which you used for bulk imports in Part I, now as the worker's inbox: every event that should wake the worker becomes a message.
- **Why an AI Worker uses it.** Events arrive in bursts and sometimes twice. A queue lets the webhook answer at once, and lets the worker take events one at a time, deduplicated.
- **What it solves.** Lost events, duplicate runs and webhook timeouts.
- **Alternatives.** The hosted platform's own schedules and webhooks alone, a database table polled on a timer, or Workflows when one event starts a long job (step 11).

## What you will learn

- Schedule a run for each company in its own time zone
- Receive a webhook, check its signature, drop duplicates by the rule you choose, and fetch the real record before acting
- Put events on a queue with the tenant envelope, and start one session per event
- Build an outer loop: a check by code, specific feedback, and a limit on attempts
- Handle a refused refresh by stopping and asking the person to sign in again
- Make your own design call (how duplicates are caught and how often the outer loop retries), defend it against Claude's challenge, and record who decided what

## What you will build

The step 6 portal Worker gains: a cron trigger that, every 15 minutes, finds the companies whose morning has come and queues their triage; a `/webhooks/invoice` endpoint that checks a signature, drops duplicates, fetches the invoice from the connector and queues a run for that company; and a queue consumer (`ap-inbox`, with a dead-letter queue) that starts a session for each event under the tenant envelope. An outer loop checks every finished triage with code (every open invoice covered once, every mismatch has a reason) and gives the session the feedback rounds you chose before marking the run failed. A test revokes a clerk's access mid-week and shows the next run refusing and asking them to sign in again.

## Key concepts

- **Trigger**: What starts a run with nobody there: a schedule, a webhook or a timer.
- **Deduplication**: Dropping an event you have already seen (by its source id, a hash of its content, or both), because webhooks arrive more than once.
- **Fetch, don't trust**: Reading the real record from the source before acting on a webhook's body.
- **Outer loop**: Code around the worker that checks its result, gives feedback and stops.
- **Refused refresh**: A token that can't be renewed because access has ended, which must stop the work cleanly.

## Outline

1. Work that starts with nobody there
2. A schedule in each company's time zone
3. Webhooks: checked, deduplicated, fetched
4. The inbox queue and the tenant envelope
5. The outer loop: check, feedback, stop
6. When access ends
7. Reading a night of runs

## Prerequisites

- [Step 6](../step-06-identities-and-vaults/)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 6 code.**

```text
Copy my step-06 code into step-07-schedules-webhooks-and-loops/, skipping README.md, NOTES.md, run.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers to lsiw-step-07-connector and lsiw-step-07-portal and the hosted resources to step 7, create a Neon branch step-07 from step-06, and point both Workers at it. Run all tests, including the session matrix.
```

**2. Plan the triggers.**

```text
From book lessons 23.15 and 23.16, plan three triggers for the AP worker: a morning triage per company in its own time zone, a webhook when a supplier invoice arrives, and a retry from the outer loop. For each, say how it is checked, how a duplicate is dropped, what goes on the queue (with the tenant envelope: orgId, the person or service identity, requestId), and what identity the run uses. Add a time_zone column for each company. Wait for my approval.
```

**3. Your design call: how duplicates are caught and how often the outer loop retries.** The rails: every webhook is checked, a duplicate never starts a second run, and the consumer re-checks the tenant envelope. Yours: what makes two events the same (the source id, a hash of the invoice, or both), where that is remembered and for how long, and how many feedback rounds the outer loop gets before it gives up. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-07: design call`) before you ask Claude, so your history shows you decided first ([how](../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on how duplicates are caught and how often the outer loop retries in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what my rule does when a supplier resends the same invoice with a corrected total, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**4. Build the inbox.**

```text
Add the cron trigger, the signed /webhooks/invoice endpoint (with a test signing secret in .dev.vars), and an ap-inbox queue with a dead-letter queue. The webhook drops duplicates the way my design call chose, fetches the invoice from the connector instead of trusting the body, and queues the event. The consumer re-checks the tenant envelope and starts one session per event. Add tests for a duplicate webhook, a bad signature and a webhook naming a company the sender doesn't belong to.
```

**5. The outer loop.**

```text
Add an outer loop around each triage session: a check by code that every open invoice appears exactly once and every mismatch has a reason, the number of feedback rounds from my design call, each with specific feedback to the same session, if the check fails, and a final status of passed or failed with the reason. Record each attempt in the runs table.
```

**6. When access ends.**

```text
Add a test that removes the Lahore Traders clerk from their company, then triggers their next run. The refresh must be refused, the run must stop before any tool call, the runs table must record why, and the portal must show the clerk "sign in again", not an error. Then run a night of triggers for both companies and write run.md for one webhook-started run.
```

**7. Record your project defence** for milestone 2 ([SUBMITTING.md](../SUBMITTING.md#10-defend-your-project)).

## Testing targets

- Tests for duplicates, signatures, the outer loop and a refused refresh
- The session matrix and the cross-tenant suite, still passing
- A night of scheduled and webhook-started runs

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Ask me what the worker does when the same webhook arrives twice, and when it arrives with a false amount. Then ask me who finds out when a run at 7 a.m. fails. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-07.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Twelve questions, written like the exam's: each says how many answers to choose. The first six are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other six stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 7` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Green coffee from Moshi

> Mlimani Beans exports green coffee from Moshi, Tanzania. When a lot of coffee is weighed, the warehouse system sends a signed webhook to the company's portal. The message holds a message ID, the time of sending, the lot number, the time of weighing and the weight. If the system gets no reply, it sends the message again, with a new ID and a new time of sending. Its own database keeps only the last weight of each lot.
>
> A lot is often weighed two or three times, because the beans lose water. The portal keeps a log of all weighings, and it starts one run of the AI worker for each new weighing. The run writes the export papers of the lot, and the portal's code checks them. If a paper fails the check, the portal can send the failure back to the session, at most twice.
>
> **Constraints**
>
> 1. The insurance company may ask for every weighing of a lot, with its time.
> 2. The quality certificate of a lot comes by e-mail to Rehema, the export clerk. The worker has no access to e-mail.

**1.** A webhook arrives, and its signature is good. It says that lot 214 weighs 5,980 kg. Which weight should the portal write in its log? *Choose one.*

- **A.** The webhook's, if it differs from the last
- **B.** The lower one, as beans lose water
- **C.** The weight that stands in the webhook itself
- **D.** The weight that the system returns now

**2.** How should the portal recognize a webhook that it has already handled? *Choose one.*

- **A.** By the lot number, for the rest of that day
- **B.** By the message ID that the sender gave it
- **C.** By a hash of everything that the message holds
- **D.** By the lot number together with the time of weighing

**3.** The check refuses the papers of lot 231, because the number of the quality certificate is missing. What should the portal do? *Choose one.*

- **A.** Send the failure back to the session, and name the lot
- **B.** Start a new session for the lot, with the same task
- **C.** Mark the run for Rehema, and name the missing number
- **D.** Raise the budget, so that the run can search for longer

#### Case 2: Papers before six

> Aktaia Cargo in Piraeus, Greece, prepares customs papers for containers. A schedule starts its AI worker once a day. The worker reads the port's list of containers, writes the missing papers and sends them in. A run takes about 15 minutes.
>
> The port's list shows every container that has no papers yet, however long it has been there. The port's computers use UTC all year. Clocks in Greece are two hours ahead of UTC in winter, and three hours ahead in summer.
>
> The worker signs in with the token of Eleni, who leads the customs team. On some mornings the port's sign-in server starts again at about five, and its refresh service then gives errors for some minutes, until 05:20 UTC at the latest.
>
> **Constraints**
>
> 1. Each day's list is complete at 05:00 UTC. The port takes papers only between then and 06:00 UTC.
> 2. A container that still has no papers at 06:00 UTC costs 90 euros for that day.

**4.** The platform may start a run a few minutes late. Which start should the schedule have? *Choose one.*

- **A.** 08:10 every day, in the time zone Europe/Athens
- **B.** 07:10 every day, in the time zone Europe/Athens
- **C.** 04:40 every day, in the time zone UTC
- **D.** 05:10 every day, in the time zone UTC

**5.** By mistake, the schedule was paused for two days. Somebody notices at 10:00 UTC and turns it on again. What should happen to the work of the two missed runs? *Choose one.*

- **A.** Let the platform make up the two runs that it missed
- **B.** Leave it to the next run, tomorrow morning
- **C.** Start two runs by hand tomorrow, one for each day
- **D.** Start one run by hand now, for both of the days

**6.** At 05:12 UTC, the refresh of Eleni's token fails, and the run has no access to the port. What should the worker's code do? *Choose one.*

- **A.** Wait ten minutes, and then try the refresh again
- **B.** Continue this run with the token of one of Eleni's colleagues
- **C.** Pause the schedule, and ask Eleni to sign in again
- **D.** Skip today, since the next list has the same containers

#### Single questions

**7.** A marketing agency's worker writes a monthly report. Code compares each total in the report with the sales table, and it has never been wrong. When a total differs, the loop sends "The report is not correct, try again" to the same session, at most three times. Then a person gets the report. Most reports that reach a person still have the same wrong total as in the first round. What should the team change first? *Choose one.*

- **A.** Send back which total is wrong, with the number that the code expects.
- **B.** Raise the effort on the writing step, so that each round is more careful.
- **C.** Let the loop go on for six rounds before a person gets the report.
- **D.** Let a stronger model check the report, in place of the comparison by code.

**8.** A sales assistant's nightly run uses each salesperson's own sign-in. One salesperson left the company; every night since, the refresh of her token is refused, and the run retries it until it times out. What should happen? *Choose one.*

- **A.** Store her password in the vault, so the run can sign in again by itself whenever a refresh fails.
- **B.** Keep retrying each night, since a refused refresh is usually a short outage at the sign-in server that clears by the next run.
- **C.** Switch her runs to an administrator's token, so that her nightly reports keep arriving on time.
- **D.** When a refresh is refused for good, stop her schedules and ask a current member to sign in.

**9.** A team launched a hosted worker without writing down its retention, network or budget settings. Months later they find sessions kept far longer than their client contract allows. What practice would have prevented this? *Choose one.*

- **A.** Writing the design down, one row per discipline, each held in a file or a check, so no default decides.
- **B.** Asking the client to confirm which settings matter to them before every change to the worker's design goes to production.
- **C.** Keeping the hosted worker small, since a small worker has fewer settings that need decisions.
- **D.** Reading the platform's release notes every week, so any change to a default is noticed when it ships.

**10.** A nightly job marks matched invoices ready to pay. After a crash, the job was restarted, and some invoices were marked twice. Which TWO changes make a rerun safe? *Choose two.*

- **A.** Give each run a longer timeout, so the job is less likely to crash part-way through the list.
- **B.** Agree as a team never to restart the job by hand after a crash, and wait for the next night's run instead.
- **C.** Before retrying an action, ask the system whether it already happened, and act only if it hasn't.
- **D.** Give each action a stable id and pass it as the provider's idempotency key, so a repeat is carried out once.

**11.** A webhook handler puts each event on a queue. The consumer reads the company id from the event's body, which the sender's system wrote, and then starts a session. What should change? *Choose one.*

- **A.** Validate the company id in the body against a list of the company ids that the system knows about.
- **B.** Set the tenant envelope from the verified sender, and re-check it in the consumer before any data.
- **C.** Ask the worker, at the start of each session, to confirm which company the event belongs to.
- **D.** Encrypt the event body on the queue, so nobody can change the company id once it was received.

**12.** A dental supplier's portal posts a report when the platform's webhook says that a session has finished. On Tuesday, the portal was down for two hours. It has worked well since then, but three of Tuesday's reports never appeared, although their sessions finished. The portal checks each signature and skips repeated events. What should the team add? *Choose one.*

- **A.** A longer memory for event ids, so that messages which arrive late are still recognized.
- **B.** A new session for each report that is an hour late, with the same task and budget.
- **C.** A job that lists the recent sessions every hour, and handles those it never heard about.
- **D.** A queue behind the webhook address, so that the portal can take many messages at once.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. C.** The log needs each weighing (constraint 1), and the warehouse system keeps only the last one. The signed message is the only record of this weighing. (A) drops a real weighing that gave the same result as before, and the insurance company may ask for it. (B) may record a different weighing from the one in the message. (D) is the usual rule, and it is right when only the present state matters. If the lot has been weighed again, this weighing would be lost. *Domain 2, Integration Resilience. Read:* [23.15 How does work start and report with nobody there?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/schedules-and-webhooks/)

**2. D.** A repeated message has a new ID and a new time of sending. Only the lot and the time of weighing stay the same, and together they name one weighing. (A) also drops a second, real weighing on the same day. (B) is right for a sender that repeats a message with the same ID. This one gives each copy a new ID. (C) changes with every copy, because the ID and the time of sending are part of the message. *Domain 2, Integration Resilience. Read:* [23.15 How does work start and report with nobody there?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/schedules-and-webhooks/)

**3. C.** The number is in an e-mail that only Rehema can read (constraint 2). No further round can find it, so the loop should stop and hand over the exact gap. (A) is right when the session has the fact and has left it out. Here each round costs money and invites the model to invent a number. (B) helps when the old session has lost a rule. A new one has no way to the e-mail either. (D) gives more time to look in places where the number isn't. *Domain 1, Agent Pattern Diagnosis. Read:* [23.16 Who checks the work when nobody is watching?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/loops-check-feedback-and-stop/)

**4. D.** The port works in UTC all year (constraint 1), so only a start in UTC stays inside its hour in summer and in winter. (A) is good in summer, but in winter it means 06:10 UTC, after the port has closed. (B) is right when people in Athens set the hour. In summer it means 04:10 UTC, before the list is complete. (C) leaves more time for a long run, but it reads a list that isn't complete yet. *Domain 2, Configuration and SDLC Integration. Read:* [23.15 How does work start and report with nobody there?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/schedules-and-webhooks/)

**5. B.** The port takes no papers now, so a run at this hour can't help. Tomorrow's list still shows every container without papers, so one run covers them all. (A) waits for something that won't come. A paused schedule doesn't catch up. (C) is needed when each list holds one day only. Here both runs would read the same list and write the same papers twice. (D) is right when the port accepts papers at any time, since each day costs money. At 10:00 UTC it is closed. *Domain 2, Integration Resilience. Read:* [23.15 How does work start and report with nobody there?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/schedules-and-webhooks/)

**6. A.** The sign-in server sometimes starts again at this hour, so the failure should pass by 05:20. A run that starts at about 05:22 still ends before 06:00 UTC. (B) lets one person's access stand in for another's, and the port's records would name the wrong person. (C) is right when a refresh is refused for good, for example because the person has left. Here it would stop good work and ask Eleni for nothing. (D) loses no container, but each one costs 90 euros for the day (constraint 2). *Domain 7, API Key and Credential Handling. Read:* [23.14 What happens when a person's access ends?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/when-a-refresh-is-refused/)

**7. A.** The check already knows what is wrong, but the worker never hears it. A specific failure lets the session correct that one total. (B) pays for more thought about a message that doesn't say what to look for; (C) helps when each round gets closer, and here the rounds repeat the same mistake; (D) replaces the one part that works, and a model can miss a wrong sum. *Domain 1, Agent Pattern Diagnosis. Read:* [23.16 Who checks the work when nobody is watching?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/loops-check-feedback-and-stop/)

**8. D.** Keep access tokens short and refresh tokens rotating; when a refresh is refused for good, stop the schedules and ask for a new sign-in. (A) a worker never holds passwords, and her access has ended on purpose; (B) a refusal for good won't clear, so each night wastes a run and hides the problem; (C) lets one person's access stand in for another's after she has gone. *Domain 7, API Key and Credential Handling. Read:* [23.14 What happens when a person's access ends?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/when-a-refresh-is-refused/)

**9. A.** A hosted platform runs what your design says, and its defaults decide whatever your design leaves out. (B) hands the team's design decisions to the client; (C) every worker has retention, network and budget, however small it is; (D) notices changes, but the original gaps were never decided at all. *Domain 1, Architecture and Runtime Selection. Read:* [23.18 What is still mine to design?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/designing-a-hosted-worker/)

**10. C, D.** Make every result safe to receive twice: a stable id with an idempotency key, or a check of the provider's state before a retry. (A) fewer crashes still leave the next one unsafe to rerun; (B) relies on people never making a mistake, and leaves the night's work undone. *Domain 2, Integration Resilience. Read:* [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/)

**11. B.** The company comes from what your code verified (the signed sender), travels in the tenant envelope with the user and request id, and is re-checked before any data is touched. (A) a known id can still be the wrong company's; (C) the model can be told any company by the text it reads; (D) encryption protects the body on the queue, but doesn't make the sender's claim true. *Domain 7, Deterministic Guardrails and Least Privilege. Read:* [23.15 How does work start and report with nobody there?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/schedules-and-webhooks/)

**12. C.** After a few failed attempts, the platform drops a message for good. Only a look at the sessions themselves shows which ones the portal has missed. (A) helps against repeats, and these messages never arrived at all; (B) pays a second time for work that is already done; (D) helps when messages come too fast, but a portal that is down can't put anything on its queue. *Domain 2, Integration Resilience. Read:* [23.15 How does work start and report with nobody there?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/schedules-and-webhooks/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-07-schedules-webhooks-and-loops/` and pushed to your fork
- [ ] No secrets are committed (the webhook signing secret is in `.dev.vars` only)
- [ ] Each company's triage runs in its own time zone, and a duplicate webhook never starts a second run
- [ ] Tenant isolation: every queue message carries the tenant envelope, the consumer re-checks it, the session matrix passes, and a webhook can't start a run for another company
- [ ] Authority at run time: a removed clerk's next run stops before any tool call, with a recorded reason
- [ ] `run.md`, `trace.png` and `portal.png` show a webhook-started run checked by the outer loop
- [ ] **Project defence** recorded and linked in NOTES.md (milestone 2)
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-07-done` and pushed

## References

- [Chapter 23. Hosted Agents](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/)
- [Lab 23](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/lab/)

---

← [Step 06: Three Identities and a Vault per Person](../step-06-identities-and-vaults/) · [Roadmap](../README.md#roadmap) · [Step 08: Golden Sets, Judges and Failure Modes](../step-08-golden-sets-and-judges/) →
