# Step 22: Operate the Service

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 22` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

A worker in production is a service someone has to run. In this step you put Stockroom on duty: service levels each customer is promised, measured from the case record; alerts that fire on what customers feel, not on every log line; a way to pause one company's worker in one action and resume it safely; an incident process with a written review; and a status page each customer can see. Then you run a game day, a surprise fault while you are on duty, and handle it by the book.

> 🏬 **Stockroom's ask:** Customers ask what Stockroom promises and what happens when it breaks. Stockroom needs written service levels, someone who hears about a problem before the customer does, and a clear, honest status for each customer while it is being fixed.

> 🎓 **In a class?** This step is part of **class 17 of 20**, with step 21. Open the [class 17 workspace](../docs/classes/class-17.md) for the day's plan and prompts. In class: instructions 1 and 2. At home: instructions 3 to 6, the run evidence, the practice questions and `NOTES.md`. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [30.4 Errors by class: retry, fall back or fix](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/errors-by-class/). Which faults to retry, fall back on or fix while you are on duty.
- [30.6 One change, three environments](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/one-change-three-environments/). Knowing what changed where, and how to roll it back during an incident.
- [24.6 Metrics you can defend](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/metrics-you-can-defend/). What a service level number must carry before a customer can trust it.
- [24.9 Recovering by cause, not symptom](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/recovering-by-cause/). The fix that removes an incident's cause, and the case you keep afterwards.
- [22.8 Where do traces go?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/where-traces-go/). Traces as the raw material for measuring a service.
- [23.3 Why did the session go quiet?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/reading-a-session/). Reading a stalled session when you are on duty.
- [23.16 Who checks the work when nobody is watching?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/loops-check-feedback-and-stop/). Stopping cleanly, and reporting when nobody is there.
- [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/). An inbox that tells you what is waiting, and for how long.
- [31.12 What can go wrong](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/what-can-go-wrong/). The failures you will be paged for.

**Official docs:**

- [Workers observability](https://developers.cloudflare.com/workers/observability/) and [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/).
- [Cloudflare Notifications](https://developers.cloudflare.com/notifications/). Alerts from the platform itself.
- [Claude status](https://status.claude.com/). Where an outage on the model's side shows first.

## Why this step matters

Selling the work means selling reliability. A customer forgives a slow day they were told about far more easily than a quiet failure they found themselves. Service levels turn "it usually works" into a promise you can measure, and a practised incident process turns a bad day into a short, well-explained one.

## Why this technology in an AI Worker: service levels from the case record

- **What it is.** Service level objectives (SLOs) measured from the case record and the inbox, such as the share of invoices triaged within four business hours, and alerts that fire when the objective is at risk.
- **Why an AI Worker uses it.** A worker's failures are often slow and silent (a stuck inbox, a run that never ends), so the measures must follow the customer's work, not the server's health.
- **What it solves.** Problems customers find first, alert floods nobody reads, and promises nobody can check.
- **Alternatives.** Uptime checks alone (the Worker can be up while no invoice moves), a third-party monitoring service (good later, the same measures still apply), or the platform's alerts alone.

## What you will learn

- Write service levels a customer can understand, and measure them from the case record
- Alert on what the customer feels: a growing inbox, stuck cases, error and hold rates, budget burn
- Pause and resume one company's worker in one action, recorded, without losing events
- Run an incident: declare it, tell customers, fix it, and write a blameless review
- Show each customer an honest status for their own company only
- Practise on duty with a game day
- Make your own design call (the service levels Stockroom promises), defend it against Claude's challenge, and record who decided what

## What you will build

`SERVICE.md`, the service levels per plan (time to triage, time to act on a clerk's answer, share closed first time right) and what Stockroom does when they are missed. An `slo` job that measures them per company from the case record and the inbox every few minutes and stores the results. Alerts (to a mocked pager channel) for a growing inbox, cases with no event for too long, a rising hold or error rate, a dead-letter queue that isn't empty and a company near its budget. A `pause_company` and `resume_company` operation for Stockroom staff, recorded in the case record, that stops new runs for one company while its inbox keeps collecting, and drains it in order on resume. An `incidents` table, an incident page, and a status page in the portal for each company's users. `INCIDENT.md`, the incident process, with the review of the game day.

## Key concepts

- **Service level objective (SLO)**: A measured promise, such as 95% of invoices triaged within four business hours.
- **Error budget**: How much the service may miss its objective before work on new features stops.
- **Symptom alert**: An alert on what the customer feels, not on a cause deep in the stack.
- **Pause**: Stopping one company's runs while its events keep arriving, so nothing is lost.
- **Blameless review**: A written account of an incident that fixes the system, not the person.

## Outline

1. Running a service, not a demo
2. Service levels, written down
3. Measuring them from the case record
4. Alerts worth waking for
5. Pausing a company
6. Incidents and their reviews
7. Status for each customer
8. The game day

## Prerequisites

- [Step 21](../step-21-the-review-desk/)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 21 code.**

```text
Copy my step-21 code into step-22-operate-the-service/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers, the R2 bucket and the hosted resources to step 22, create a Neon branch step-22 from step-21, and point everything at it. Run all tests and the eval.
```

**2. Your design call: the service levels Stockroom promises.** The rail: every service level is measured from the case record and the inbox, never estimated. Yours: which three or four service levels a customer would care about, the target for each plan, and the error budget. Promise too much and you break it every week; promise too little and nobody buys. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-22: design call`) before you ask Claude, so your history shows you decided first ([how](../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on the service levels Stockroom promises in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me which of my service levels Stockroom would miss first in a bad week, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**3. Write the service levels.**

```text
Help me write SERVICE.md for Stockroom: the service levels and targets from my design call, how each is measured from the case record and the inbox, the error budget, and what Stockroom does when one is missed. Then list the alerts we need, each tied to a symptom a customer would feel, with who is told and how fast. Wait for my approval.
```

**4. Measure and alert.**

```text
Add an slo job that measures each service level per company from the case record and the inbox every five minutes and stores the result with org_id under forced row-level security. Add the alerts from SERVICE.md to a mocked pager channel, each with a link to the trace or case behind it and the RUNBOOK.md section to follow. Add tests: a stuck case alerts once, not every five minutes, and a problem at one company never alerts as another.
```

**5. Pause, resume and status.**

```text
Add pause_company and resume_company for Stockroom staff only, written to the case record with who and why. A paused company's events keep arriving in its inbox but no run starts; on resume, the inbox drains in order, every recovery reads the case record and the ledger first, and no action repeats. Add an incidents table, an incident page for staff, and a status page in the portal where each company's users see only their own company's status and open incidents.
```

**6. The game day.**

```text
Write INCIDENT.md: how an incident is declared, who does what, what customers are told and when, and the template for a blameless review. Then run a game day on the step-22 branch: without telling me which, inject one of the step 16 faults at one company during a payment run. I'll be on duty and follow RUNBOOK.md and INCIDENT.md. Afterwards, write the review in INCIDENT.md, the service levels for that day in eval-report.md, and run.md for the run that recovered.
```

## Testing targets

- Service levels measured per company, with alert tests (once per problem, never across companies)
- Pause and resume with no lost events and no repeated action
- One game day, with its review

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Play a customer who says "your worker is broken". Ask me what I check first, how I pause only their worker and what I tell them. Then ask me what my service level really promises. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-22.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Ten questions, written like the exam's: each says how many answers to choose. The first five are on one shared case: read the case, and look for the fact or the constraint that decides each question. The other five stand alone. Answer on your own, without AI, in about two minutes each, then check all ten against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 22` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Trucks for tomorrow

> Narae Dock, in Incheon, runs an AI worker that books unloading slots for trucks. Its customers are 14 warehouse companies. Suppliers write to the worker, and it books a slot in the warehouse's own system. Most requests come between 14:00 and 17:00, so the inbox grows every afternoon and is empty again by 17:30. On a normal day, no request waits longer than 12 minutes. A few come at night.
>
> Two operators are on duty from 08:00 to 20:00. At night, an alert can call one of them at home. They can also book a slot in the warehouse's system by hand. Until 18:00, warehouse staff take bookings by phone, at about four minutes each. They write them on a paper plan, even when the system is down.
>
> **Constraints**
>
> 1. Each supplier is promised a slot within 30 minutes of the request, by day and by night.
> 2. The warehouses' systems take no request key, but they show a list of all booked slots with the truck's number.
> 3. When a customer's monthly model budget is used up, the operators may raise it by up to a fifth. Any more needs the customer's manager.

**1.** The team wants one alert for bookings that are too slow, and the operators should always act on it. When should it fire? *Choose one.*

- **A.** When the waiting requests won't all be booked by the evening
- **B.** When any request has been waiting for more than 20 minutes
- **C.** When the inbox has been growing for 20 minutes without a pause
- **D.** When two booking runs have failed, one directly after the other

**2.** At 16:40 the booking system of one warehouse company stops. The company expects it back at 19:00, and 8 of its requests are waiting. What should the operators do? *Choose one.*

- **A.** Pause its runs, and book its requests by phone
- **B.** Pause its runs, and drain its inbox after 19:00
- **C.** Ask its suppliers to send the requests again after 19:00
- **D.** Keep its runs going, with longer waits between tries

**3.** A run crashed just after it had sent a booking, and before it saved an answer. What should the next run do first? *Choose one.*

- **A.** Book a new slot, and later release one if there are two
- **B.** Hand the request to an operator, and make no second try
- **C.** Send the booking again, with the same key as the first time
- **D.** Look for the truck in the warehouse's list of booked slots

**4.** On the evening of the 24th, a customer has used its whole budget for a month of 30 days. It sends about the same number of requests every day. What should the operators do? *Choose one.*

- **A.** Raise it by a quarter, and tell the manager what was done
- **B.** Stop the customer's runs until the manager has answered
- **C.** Keep the budget, and use a cheaper model for the last days
- **D.** Raise it by a fifth, and ask the manager for the rest today

**5.** At 02:10, three requests land in the dead-letter queue. All the other requests are being booked. What should the alert do? *Choose one.*

- **A.** Stay silent until at least ten requests have failed
- **B.** Call the operator at home, with a link to the queue
- **C.** Start all three again every hour until they succeed
- **D.** Go on the list that the operators open at 08:00

#### Single questions

**6.** A service promises that 95% of claims are triaged within four business hours. It expects 1,000 claims this month, so its error budget is 50 late claims. The team's policy says that new features may be released only while some of the month's budget is left. With a week to go, 56 of the first 800 claims were late. What should the team do? *Choose one.*

- **A.** Go on releasing features, since the last 200 claims can still bring the month up to 95%.
- **B.** Stop releasing features, and put the team on the causes of the late claims.
- **C.** Go on releasing features, and give the worker more capacity until the month ends.
- **D.** Change this month's promise to 93%, so that the service is inside its budget again.

**7.** A worker's calls to the model API sometimes fail. Which two error types should the worker retry with backoff? *Choose two.*

- **A.** An invalid-request error saying a parameter is wrong.
- **B.** An authentication error saying the API key is invalid.
- **C.** A rate-limit error saying too many requests were sent.
- **D.** An overloaded error saying the service is busy right now.

**8.** A change to how the worker reads due dates brings a service down. Two people had approved it, and all the tests had passed, because no test has a date from another time zone. The review of the outage asks the engineer to take more care. Two months later, a similar change causes a similar outage. What should the first review have led to? *Choose one.*

- **A.** A third approver for each change to the code that reads dates.
- **B.** A rule that only senior engineers may change the code for dates.
- **C.** An alert that rolls a change back as soon as the service goes down.
- **D.** A test with such a date, which stops any change that fails it.

**9.** A support lead asks why the worker's measured triage time looks fine while clients complain of slow answers. The time is measured from when a run starts to when it finishes. What is wrong with the measure? *Choose one.*

- **A.** It is averaged wrongly: the team should report the mean of all runs instead of the median.
- **B.** It starts too late: the clock should start when the event arrives in the inbox, not when a run picks it up.
- **C.** It ignores retries: runs that were retried should be left out, so only clean runs are timed.
- **D.** It should use the model's own timing: the API's latency field is a better measure of triage time.

**10.** During an outage, a clerk wants to know why a colleague's run has stopped. Both work for the same company. A session is open only to the person who started it. The clerk types the id of the colleague's session into the portal's address bar. The portal's record says who started each session. What should the portal do? *Choose one.*

- **A.** Answer "not found", as it does for an id that doesn't exist.
- **B.** Show the events, since both people work for the same company.
- **C.** Show the events, but without the buttons to approve or stop.
- **D.** Say whose session it is, so the clerk can ask that colleague.

### Answers

<details>
<summary>Open the answers only after you have answered all ten</summary>

**1. B.** The promise is 30 minutes for each request (constraint 1), and on a normal day none waits longer than 12. So this alert is silent on a normal day, and it leaves ten minutes to act. (A) is right when the promise is about the end of the day. Here a request could wait for two hours at 14:00, and the alert would stay silent. (C) is a good alert where requests come evenly. Here it fires every afternoon, and soon nobody reads it. (D) watches a cause. Two failed runs may harm nobody, and slow runs that never fail would go unseen. *Domain 4, Failure-Mode Diagnosis. Read:* [24.1 From a quality goal to a measure](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/from-a-quality-goal-to-a-measure/)

**2. A.** A supplier waits 30 minutes at most (constraint 1). The staff at the warehouse still write bookings on paper, and two operators make 8 calls of four minutes in 16 minutes, so even a supplier who has already waited 12 minutes hears in time. The pause stops runs that can only fail. (B) is the normal way to handle a customer's outage, and it loses no event. Here the 8 suppliers would wait for more than two hours. (C) gives the work back to the suppliers, and they still wait for more than two hours. (D) is right for a fault of seconds or minutes. This one lasts for more than two hours. *Domain 2, Integration Resilience. Read:* [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/)

**3. D.** The booking may or may not have been made. The list answers that (constraint 2), so the run books only if the truck is not there. (A) takes a slot from another truck, and nothing makes sure that the second one is released. (B) is right when the result can't be checked. Here a look at the list settles it, without a person. (C) is the best way when the other system carries out each key only once. These systems ignore a key, so the truck could get two slots. *Domain 2, Integration Resilience. Read:* [31.9 The always-on worker: "What if an action happens twice?"](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/#what-if-an-action-happens-twice)

**4. D.** Six more days at the same speed need 6/24, a quarter more. The operators may add only a fifth (constraint 3), which lasts for almost five days, so there is time to get the manager's answer. (A) is the right amount, but it is more than the operators may add alone. (B) would be right if they could add nothing. Here trucks would wait for no reason, since a fifth is allowed now. (C) doesn't work at the cap. The budget is already used up, so a cheaper model can't run either, and nobody has tested it on this work. *Domain 5, Cost Diagnosis and Optimization. Read:* [23.5 What stops a run from spending too much?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/a-budget-on-every-run/)

**5. B.** The promise of 30 minutes holds at night too (constraint 1), and nobody else looks before 08:00. The operator can see why the requests failed, and book the three slots by hand. (A) hides three suppliers who are waiting. If no more requests fail, nobody ever learns about them. (C) repeats a failure that nobody has looked at. Requests in this queue have already used up their normal tries. (D) is right for work that can wait until the morning, and it saves a night call. Here three suppliers would wait for almost six hours. *Domain 4, Failure-Mode Diagnosis. Read:* [31.9 The always-on worker: "What are the seven parts?"](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/#what-are-the-seven-parts)

**6. B.** The budget was 50 late claims, and 56 are late already, so by the policy reliability work comes first. (A) can't happen: even with no more late claims, only 944 of 1,000 are on time; (C) may help if the claims are late for lack of capacity, but nobody has looked at the cause yet, and the policy stops the features in any case; (D) moves the target after the result is known, and the customers were promised 95%. *Domain 4, Evaluation Design. Read:* [24.6 Metrics you can defend](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/metrics-you-can-defend/)

**7. C, D.** Errors by class: transient ones (rate limits, overload) are retried with backoff; fix-it errors (bad key, bad request) are not. (A) the request must be fixed; resending it changes nothing; (B) retrying a bad key fails the same way every time. *Domain 2, Integration Resilience. Read:* [30.4 Errors by class: retry, fall back or fix](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/errors-by-class/)

**8. D.** The cause is the gap in the tests, and a case for it stops the next such change, whoever writes it. (A) is a fair step when nobody read the change, but two people read this one and saw nothing; (B) blames the person, and a senior engineer would see the same green tests; (C) makes the next outage shorter, which is worth having, but the cause stays in place. *Domain 4, Failure-Mode Diagnosis. Read:* [24.9 Recovering by cause, not symptom](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/recovering-by-cause/)

**9. B.** A service level is measured from the client's side: from the event's arrival, using the case record and the inbox. (A) the mean of the wrong interval is still the wrong interval; (C) drops the slowest runs, which are part of what clients wait for; (D) model latency is one part of the run, not the client's wait. *Domain 4, Evaluation Design. Read:* [24.1 From a quality goal to a measure](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/from-a-quality-goal-to-a-measure/)

**10. A.** A session belongs to the person who started it, and the portal checks every request against its record. "Not found" also doesn't tell the clerk that the session exists. (B) the company check is needed too, but it isn't enough: the events can hold what only the colleague may see; (C) protects the actions, but reading the events needs the same check; (D) is friendly, but it confirms the session and its owner to anyone who tries an id. *Domain 2, Application Boundary and Surface Behavior. Read:* [23.12 Who may watch a run in the browser?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/the-portals-own-pages/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-22-operate-the-service/` and pushed to your fork
- [ ] No secrets are committed
- [ ] `SERVICE.md` states the service levels and how each is measured from the case record
- [ ] Every alert is tied to a customer-felt symptom and links to its runbook section
- [ ] Pausing and resuming a company loses no event and repeats no action, and both are recorded
- [ ] `INCIDENT.md` holds the incident process and a blameless review of your game day
- [ ] Tenant isolation: service levels, alerts, pauses and status are per company, a company's users see only their own status, and the cross-tenant suite passes
- [ ] `eval-report.md`, `run.md`, `trace.png` and `portal.png` show the game day and the status page
- [ ] **Practice questions:** you answered this step's ten practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-22-done` and pushed

## References

- [Workers observability](https://developers.cloudflare.com/workers/observability/)
- [Chapter 30. Shipping Claude Applications: Files, Surfaces and Resilience](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/)
- [Chapter 24. Evaluating AI Workers: Golden Sets, Judges and Failure Modes](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/)

---

← [Step 21: The Review Desk](../step-21-the-review-desk/) · [Roadmap](../README.md#roadmap) · [Step 23: Price the Outcome](../step-23-price-the-outcome/) →
