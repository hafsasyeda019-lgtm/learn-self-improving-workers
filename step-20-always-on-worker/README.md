# Step 20: The Always-On Worker

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 20` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

The worker now learns, but it still mostly wakes at 7 a.m. A worker that holds a job wakes for every event that matters: a supplier's invoice at noon, the clerk's answer at four, a follow-up it set for itself on Thursday. In this step you put the whole worker together around a written job definition: an event inbox per company, timers that put follow-ups into the inbox, one writer per case so no two runs work on the same invoice, rules so no action happens twice, and an honest count of what the worker, including its dreams, costs. This step ends the fifth milestone.

> 🏬 **Stockroom's ask:** Customers want their AP desk to feel staffed: answers acted on within minutes, follow-ups that happen when promised, and never the same invoice handled twice. Stockroom also wants to know whether learning pays for itself.

> 🎓 **In a class?** This step is part of **class 16 of 20**. Open the [class 16 workspace](../docs/classes/class-16.md) for the day's plan and prompts. In class: instructions 1 to 4. At home: instructions 5 and 6, the run evidence, the practice questions and `NOTES.md`. Record defence 5 at home, then submit milestone 5. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/). The seven parts around the loop, and three rules for actions that must not happen twice.
- [31.10 Build it in order, and count the cost](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/build-it-in-order-and-count-the-cost/). The six steps in order, and what dreaming costs.
- [31.11 From agent to AI worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-agent-to-ai-worker/). A role above, three governed records beneath.
- [31.13 How today's tools realize it](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/how-todays-tools-realize-it/). Which product fits which part, and what stays yours.
- [Lab 31, Sitting 3](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/lab/#sitting-3-the-worker-on-the-job). The job definition, an event inbox and the cost.

**Official docs:**

- [Building always-on agents](https://claude.com/resources/articles/building-always-on-agents). Anthropic's article behind lesson 31.9.
- [Durable Objects](https://developers.cloudflare.com/durable-objects/) and [Alarms](https://developers.cloudflare.com/durable-objects/api/alarms/). One writer per case, and timers.
- [Queues](https://developers.cloudflare.com/queues/). The inbox from step 7.

## Why this step matters

Everything since step 1 has been a part. This step is the whole that a client buys: a worker with a job, that is reachable all day, remembers, improves under a gate, and never acts twice. It is also where you find out whether the parts fit, because events arrive out of order, answers come while a run is still working, and two runs want the same invoice.

**Ambient, not unwatched.** A client can't depend on a worker that has to be prompted every morning. Here it becomes [ambient](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/#outcome-as-a-service-the-theme-of-this-book): "always on in the background," in Shawn Kanungo's phrase. What makes it safe to sell is everything you build around the loop here: the job definition, one writer per case, actions that never happen twice, and escalations that a person answers.

## Why this technology in an AI Worker: a Durable Object per case

- **What it is.** A Cloudflare Durable Object named from the company and the case (`org:<orgId>:case:<invoiceId>`), which holds a lease so only one run works on that case at a time, and an alarm for its next follow-up.
- **Why an AI Worker uses it.** Events for the same invoice can arrive together, and two runs acting on one invoice can double an action or contradict each other.
- **What it solves.** Races between runs, lost follow-ups, and timers that start runs directly.
- **Alternatives.** Row locks in Neon (fine for short work, awkward across a session), or the hosted platform's own scheduling for timers.

## What you will learn

- Write the worker's job definition: what it owns, what it may never do, when it escalates, who it reports to, its goals and its budget
- Keep one inbox per company, and drop duplicate events by source id
- Hold a lease per case, so one run works on a case at a time
- Keep timers in their own store and put due timers in the inbox, never start a run from a timer
- Turn a person's answer into a new inbox event that wakes the worker
- Count the cost per invoice closed, including dreams, and compare it with weeks before learning
- Make your own design call (the job definition), defend it against Claude's challenge, and record who decided what

## What you will build

`JOB.md`, the AP worker's job definition, and code that enforces each line of it. A `CaseLease` Durable Object per case with a lease and an alarm; the step 7 inbox, now one per company, fed by webhooks, due timers and people's answers from the portal; a `set_follow_up` custom tool that writes a timer; and a dispatcher that ends every run in one of three ways (sends a message, decides nothing needs sending, or asks a person) with one report per company per morning. A `cost` report for four simulated weeks (two before learning, two after) shows the cost per invoice closed, minutes of clerk correction per week, and first-time-right rate.

## Key concepts

- **Job definition**: The written role the worker holds, enforced by code and policy, not by the prompt.
- **Event inbox**: The true list of what is waiting for the worker.
- **Lease**: A claim on one case, so only one run works on it.
- **Timer**: A follow-up the worker set for itself, put in the inbox when due.
- **Governed records**: The action layer (DSoR), the case record (SSoR) and the knowledge record (KSoR), each the authority for its own kind of fact.
- **First time right**: The share of invoices closed without a person's correction.

## Outline

1. Always reachable, not always awake
2. The job definition
3. An inbox per company
4. One writer per case
5. Timers and follow-ups
6. Answers that wake the worker
7. Does learning pay for itself?

## Prerequisites

- [Step 19](../step-19-promotion-protocol/)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 19 code.**

```text
Copy my step-19 code into step-20-always-on-worker/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers, the R2 bucket and the hosted resources to step 20, create a Neon branch step-20 from step-19, and point everything at it. Run all tests and the eval.
```

**2. Your design call: the job definition.** Write `JOB.md` yourself first: what the worker owns, what it may never do, when it escalates, who it reports to at each company, its goals measured over weeks, and its budgets per run, per company per month and for dreams, and commit it in GitHub Desktop (`step-20: design call`) before you ask Claude ([how](../docs/design-calls.md)). Then let Claude check it.

```text
From book lesson 31.11, read my JOB.md. Don't rewrite it. Challenge any line that is vague, can't be measured or contradicts a rail in AGENTS.md, one question at a time; I decide every change, and you record the main ones in the Decisions table in NOTES.md. Then, for each line, name the code, policy or table that enforces it, and list any line nothing enforces yet. Wait for my approval.
```

**3. One writer per case.**

```text
Add a CaseLease Durable Object named with the tenant helper as org:<orgId>:case:<invoiceId>. A run must take the case's lease before it acts on an invoice and release it when done, with an expiry if the run dies. Add tests: two events for the same invoice at once lead to one run acting, and a run that dies mid-case lets the next run take over without repeating an action.
```

**4. Timers and answers as events.**

```text
Add a set_follow_up custom tool that stores a timer on the case's Durable Object, and an alarm that puts the follow-up into the company's inbox when due, never starting a run directly. When a clerk answers a question in the portal, put the answer into the inbox as a new event, so the worker wakes and acts within minutes. Add the dispatcher: every run ends by sending one message, deciding nothing needs sending, or asking a person, with one report per company per morning.
```

**5. Does learning pay?**

```text
Simulate four weeks for both companies on the step-20 branch, two with memory frozen at v1 and two with dreams and promotion on. Write a cost report: cost per invoice closed (including dreams and regression runs), first-time-right rate, and minutes of clerk correction per week, for each period. Say plainly whether learning paid for itself here, and why. Then write eval-report.md and run.md for a run woken by a clerk's answer.
```

**6. Record your project defence** for milestone 5 ([SUBMITTING.md](../SUBMITTING.md#10-defend-your-project)).

## Testing targets

- Lease, timer and answer-event tests
- Four simulated weeks, with the cost report

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Ask me what wakes the worker, what must never wake it and what happens if two events arrive together. Then ask me to say its job in two sentences that the customer would accept. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-20.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Twelve questions, written like the exam's: each says how many answers to choose. The first six are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other six stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 20` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Lunch for 22 clients

> Umusambi Catering in Kigali, Rwanda, cooks lunch for 22 schools and offices. The clients write at any hour to change the number of meals, about 150 messages a day. The website confirms each message by itself, and puts it in the worker's inbox.
>
> The worker reads the messages, checks them against the contracts, and sends the numbers to the kitchen's system. This system keeps one number for each client and day, and a new number replaces the old one. At the start of each run, the worker loads all 22 contracts. This is most of the cost of a run.
>
> **Constraints**
>
> 1. Changes for the next day are accepted until 16:00. The kitchen prints its list at 17:00, and nobody looks at the numbers before that.
> 2. By contract, a client who sends no number gets the same number of meals as on the last cooking day.

**1.** When should the worker run? *Choose one.*

- **A.** Every hour during the day, for the messages of the last hour
- **B.** Each time ten messages are waiting in the inbox, for those ten
- **C.** Each time a message comes into the inbox, for that message only
- **D.** Once a day, a little after 16:00, for all the messages in the inbox

**2.** The worker sends 340 meals for one school to the kitchen's system. The call times out, so the result is unknown. What should the worker do? *Choose one.*

- **A.** Leave the school out, and note it in the next report
- **B.** Send the number 340 for this school once more
- **C.** Read the school's number first, and then send 340 if needed
- **D.** Ask the kitchen by phone which number it has now

**3.** On Monday the worker asks an office how many meals it needs on Wednesday. It is now Tuesday, and the office has not answered. What should the worker have set up on Monday for this? *Choose one.*

- **A.** A timer for Tuesday, to ask the office again
- **B.** Nothing, because the contract already covers it
- **C.** A note in memory that the answer is missing
- **D.** A timer for Tuesday, to ask a person to call

#### Case 2: Refunds for ten seats

> Opona sells tickets for concerts and plays in Czechia. An AI worker handles the refunds when an event is cancelled. One order can hold up to ten tickets, and often several people write about their own seats in the same order. Opona keeps a fee of 90 crowns for each order, and the bank gets one payment for the whole order.
>
> Before a run starts work, it takes a lease. This is a lock with a time limit, and no other run can hold the same one. A call to the bank can take eight minutes. The run waits for the answer, and does nothing else in this time.
>
> Each organizer leaves a deposit, and refunds are paid from it. Radka in finance can ask an organizer for a larger deposit, but only at the weekly meeting on Thursdays. She reads the worker's report at 08:00 every day.
>
> **Constraints**
>
> 1. A run must start on a new message within 15 minutes, even if an earlier run on the same case has crashed.
> 2. By law, a refund is paid within 14 days, even if the deposit is empty.

**4.** The team wants to be sure that two runs never work on the same thing at once. For what should a run take a lease? *Choose one.*

- **A.** For the event
- **B.** For the order
- **C.** For the message
- **D.** For the ticket

**5.** How long should such a lease last? *Choose one.*

- **A.** Ten minutes, renewed after each step
- **B.** Three minutes, renewed after each step
- **C.** No time limit, but released by the run at the end
- **D.** One hour, renewed after each step

**6.** On Tuesday at 11:00, the refunds for a cancelled concert have used 85 percent of the organizer's deposit. More requests are coming in. What should the worker do about it? *Choose one.*

- **A.** Send Radka a message about it right away
- **B.** Stop the refunds for this concert, and ask Radka
- **C.** Say nothing, until the deposit is used up
- **D.** Put it in the report on Wednesday morning

#### Single questions

**7.** You add a Neon MCP server with `claude mcp add`. Teammates who clone the repository should get the same server, but your personal API key must stay off Git. Which setup fits? *Choose one.*

- **A.** Add it to `.claude/settings.local.json`, which Git ignores but is copied to each teammate's clone.
- **B.** Add it with the default scope, which writes `.mcp.json` at the repository root for the team to share.
- **C.** Add it with `--scope user`, which shares it through Git with everyone who clones the repository.
- **D.** Use `--scope project` for the shared `.mcp.json`, reading the key from a `${VAR}` each teammate sets.

**8.** A team writes the worker's job as a long paragraph in its system prompt: "you may approve credits up to $200, never pay a new supplier, report each morning". Which change makes the job dependable? *Choose one.*

- **A.** Put the job in capital letters and add "this is critical" to every line of the paragraph.
- **B.** Write the job as a definition and enforce each line in code and policy, leaving guidance in the prompt.
- **C.** Move the job into the worker's memory, so it is read on every run like any other lesson.
- **D.** Repeat the job paragraph at the start and at the end of the prompt, so the model sees every rule in it twice.

**9.** A team wants to show a client that their worker's learning paid off. Which two measures, compared before and after learning, make the strongest case? *Choose two.*

- **A.** The share of cases closed without a person's correction.
- **B.** The average length of the worker's replies to customers.
- **C.** The cost per case closed, from the usage and case records.
- **D.** The number of lessons the dream has proposed so far.

**10.** A startup wants an always-on worker and plans to build dreaming first, "because learning is the exciting part". The action layer and case record don't exist yet. What is the better order? *Choose one.*

- **A.** All the parts at once, so the system is designed as a whole from the first day.
- **B.** The work with its records and gates first, then memory, then dreaming once records exist.
- **C.** Dreaming first, since it decides what the worker learns and the records can be added later.
- **D.** Memory and dreaming first, then the action layer only once the worker is learning well.

**11.** Your personal `invoice-triage` skill lives in `~/.claude/skills/` and works in local Code tab sessions. In a cloud session on your fork, Claude doesn't use it. What explains this, and what fixes it? *Choose one.*

- **A.** Cloud sessions can't use skills at all, so paste the skill's text into every prompt instead.
- **B.** The skill needs a plugin at user scope, which cloud sessions load, so wrap it in one.
- **C.** The cloud session hasn't restarted, so stop it and start again to reload `~/.claude/skills/`.
- **D.** Cloud sessions don't read `~/.claude/skills/`; enable the skill on your claude.ai account.

**12.** When an event in the inbox starts a run, the run first takes a lease on its case: a lock with a time limit. But each due follow-up timer starts a run directly. At month-end, 500 timers fall due at once, and two runs work on the same case. What should change? *Choose one.*

- **A.** Spread the timers out by adding a random delay of up to an hour to each one, so fewer fall due together.
- **B.** Let a run started by a timer wait for ten minutes first, so that a run from the inbox can finish.
- **C.** Keep timers in their own store, and put each due timer in the inbox, where it is worked under a lease.
- **D.** Allow only one timer per company, and drop any later timer that the worker sets for that company.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. D.** Nobody uses the numbers before 17:00 (constraint 1), and the website has already answered the clients. One run loads the contracts once. (A) costs many times as much as one run, and the kitchen still prints at 17:00. (B) needs about 15 runs a day, and up to nine messages could still be waiting when the list is printed. (C) is right when each message needs a quick answer or action. Here it loads the contracts 150 times, and nobody gains anything. *Domain 5, Cost Diagnosis and Optimization. Read:* [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/)

**2. B.** The system keeps one number for each client and day. If the first call did arrive, a second 340 replaces the first and changes nothing. (A) comes after the kitchen has cooked. The school could get yesterday's number of meals. (C) is the careful step when a repeat would do harm. Here it adds a call that can also time out, and the result is the same. (D) is right for an action that can't be repeated and can't be checked. This one can simply be sent again. *Domain 2, Integration Resilience. Read:* [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/)

**3. B.** With no answer, the office gets the same number as last time (constraint 2). A late answer comes into the inbox like any other message. (A) is how a worker keeps a promise or chases an answer that it needs. Here the work can go on without one. (C) puts the state of one order into the place for lessons, and nothing would wake the worker on Tuesday. (D) spends a person's time on a question that the contract settles. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/)

**4. B.** The fee and the payment belong to the whole order. If two people write about one order, two runs could take the fee twice or send two payments. (A) is safe, but only one run could work on a cancelled concert at a time, and most messages would wait too long. (C) stops only a second run on the same message. Two people from one order send two messages. (D) is right when each ticket is paid back by itself. Here two runs could hold two tickets of one order, and both could call the bank. *Domain 1, Architecture and Runtime Selection. Read:* [Chapter 31 reference: "What does a complete stack look like?"](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/#what-does-a-complete-stack-look-like)

**5. A.** It must outlast one call to the bank, which can take eight minutes. After a crash it must end early enough for a new run to start within 15 (constraint 1). (B) frees a case quickly after a crash, and it suits short steps. Here it would run out during a call to the bank, and a second run could start. (C) works until the first crash. A run that has died releases nothing. (D) is safe during the call, but after a crash the case could be locked for up to an hour. *Domain 1, Architecture and Runtime Selection. Read:* [Chapter 31 reference: "What does a complete stack look like?"](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/#what-does-a-complete-stack-look-like)

**6. D.** Radka can act on Thursday at the earliest, and she reads the report before that. A message now gives her nothing that the report doesn't. (A) is right when an hour makes a difference. Here it only disturbs her two days before she can do anything. (B) seems careful, but the law asks for the refunds even with an empty deposit (constraint 2). (C) could miss the meeting on Thursday, and then a week goes by before she can ask for more. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/)

**7. D.** Local scope (the default) is private to you in this project, project scope writes the shared `.mcp.json`, and user scope covers all your projects. Checked against Anthropic's docs in December 2026. (A) an ignored file is not copied to anyone's clone; (B) the default is local scope, private to you in `~/.claude.json`; (C) user scope is all your own projects, stored in `~/.claude.json`. *Domain 3, Claude Code Customization and Extension. Read:* [17.11 How do you connect it in your own coding agent?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/both-ai-vendors/)

**8. B.** A job definition is enforced by code and policy. The prompt can describe the role, but it never holds a limit alone. (A) emphasis is still a request the model may not follow; (C) memory can be changed by dreaming; a limit belongs in code and policy; (D) repetition helps attention, not enforcement. *Domain 7, Deterministic Guardrails and Least Privilege. Read:* [31.11 From agent to AI worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-agent-to-ai-worker/)

**9. A, C.** Count the cost and the quality of the work: cost per outcome and first-time-right rate, before and after, from records. (B) length says nothing about whether the work was right; (D) counts proposals, not whether the work got better. *Domain 5, Cost Diagnosis and Optimization. Read:* [31.10 Build it in order, and count the cost](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/build-it-in-order-and-count-the-cost/)

**10. B.** Build it in order: a worker that does the job safely and keeps records comes first, because everything after reads from those records. (A) nothing can be tested on its own, so faults are hard to find; (C) dreaming has nothing reliable to read without case records; (D) a worker that learns but can't act safely can't be put in front of a client. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [31.10 Build it in order, and count the cost](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/build-it-in-order-and-count-the-cost/)

**11. D.** Local sessions read `~/.claude/skills/`; cloud sessions load your account's enabled skills instead, and user-scope plugins don't reach them; committing the skill to the repository's `.claude/skills/` also works. Checked against Anthropic's docs in December 2026. (A) cloud sessions do load skills, from your account; (B) plugins at user or local scope are not available in cloud sessions; (C) a restart still runs in the cloud, away from your home folder. *Domain 3, Claude Code Customization and Extension. Read:* [16.7 One skill, three bundles](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/one-skill-three-bundles/)

**12. C.** A timer never starts a run: a due timer becomes an inbox event, and each event is worked under the case's lease like any other. (A) spreading reduces collisions but doesn't prevent them; (B) a run can take longer than ten minutes, and two timers can still start runs on one case; (D) drops real follow-ups. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [31.9 The always-on worker: "What are the seven parts?"](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/#what-are-the-seven-parts)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-20-always-on-worker/` and pushed to your fork
- [ ] No secrets are committed
- [ ] `JOB.md` names what enforces each line of the job definition
- [ ] Two events for one invoice never lead to two runs acting on it, and a timer never starts a run directly
- [ ] A clerk's answer wakes the worker as a new event
- [ ] The cost report compares weeks before and after learning, with cost per invoice closed and first-time-right rate
- [ ] Tenant isolation: inboxes, leases and timers are per company and named with the tenant helper, and the cross-tenant suite passes
- [ ] Authority at run time: a follow-up for a clerk who has left stops before acting
- [ ] `eval-report.md`, `run.md`, `trace.png` and `portal.png` are committed
- [ ] **Project defence** recorded and linked in NOTES.md (milestone 5)
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-20-done` and pushed

## References

- [Chapter 31. Self-Improving AI Workers](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/)
- [Building always-on agents](https://claude.com/resources/articles/building-always-on-agents)

---

← [Step 19: The Promotion Protocol](../step-19-promotion-protocol/) · [Roadmap](../README.md#roadmap) · [Step 21: The Review Desk](../step-21-the-review-desk/) →
