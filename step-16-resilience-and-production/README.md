# Step 16: Resilience and the Production Release

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 16` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

Production is where every retry, timeout and partial failure from the earlier steps happens at once, and usually at month-end. In this step you make the worker survive the faults production brings, an overloaded API, rate limits, a slow database, a connector that times out, a Workflow step that crashes, by causing each one on purpose and checking from the ledger that nothing was lost, doubled or done without its approval. Then you carry the whole worker to production with an eval gate, a canary company, a fault drill and a rollback ready. This step ends the fourth milestone.

> 🏬 **Stockroom's ask:** Stockroom's first paying customers go live this month. When something breaks, and something will, the worker must slow down or stop cleanly, never lose an invoice, never pay one twice, and pick up where it left off.

> 🎓 **In a class?** This step is part of **class 13 of 20**. Open the [class 13 workspace](../docs/classes/class-13.md) for the day's plan and prompts. In class: instructions 1 to 4. At home: instructions 5 to 7, the run evidence, the practice questions and `NOTES.md`. Record defence 4 at home, then submit milestone 4. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [30.4 Errors by class: retry, fall back or fix](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/errors-by-class/). What the SDK already retried, and the one move for each error class.
- [30.5 Configuration that travels](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/configuration-that-travels/). Which settings a run reads in each environment, and which one wins.
- [30.6 One change, three environments](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/one-change-three-environments/). One change carried from development through staging to production, and how to go back.
- [30.7 Claude in CI and the release pipeline](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/claude-in-ci/). The checks that must pass before a change reaches staging.
- [21.9 A call failed. Do I fix it, or try again?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/when-the-loop-goes-wrong/). Sorting failures, and retrying with backoff.
- [21.11 How do I read an answer that arrives in pieces?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/streaming/). Streaming, and what to do when a stream breaks.
- [23.3 Why did the session go quiet?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/reading-a-session/). Reading a session that stopped.
- [23.4 How do I change the worker so that every change is reviewed?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/resources-as-code/). Carrying a change to production.
- [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/). Three rules for actions that must not happen twice, and recovery that checks the record first.

**Official docs:**

- [Errors](https://platform.claude.com/docs/en/api/errors) and [Rate limits](https://platform.claude.com/docs/en/api/rate-limits).
- [Cloudflare Workflows](https://developers.cloudflare.com/workflows/) and [Queues dead-letter queues](https://developers.cloudflare.com/queues/configuration/dead-letter-queues/).
- [Gradual deployments](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/gradual-deployments/) on Cloudflare Workers.

## Why this step matters

Retries, idempotency keys and outboxes only prove themselves when something fails halfway. Most teams find out in production, on a customer's money. A fault drill finds out first, on test data, and turns "it should be fine" into evidence a client can read.

## Why this technology in an AI Worker: fault injection

- **What it is.** A setting that makes chosen dependencies fail on purpose (errors, slowness, timeouts, crashes) in local and test runs.
- **Why an AI Worker uses it.** A worker depends on a model API, a database, a connector, queues and Workflows, and each can fail at any step of a long job.
- **What it solves.** Retry logic nobody tested, recovery that repeats an action, and outages that turn into lost or doubled work.
- **Alternatives.** Waiting for real outages (costly), or chaos testing in production (only after the drill passes in test).

## What you will learn

- Cause each fault on purpose, and say what the worker should do for each
- Degrade gracefully: slow down, pause a company, or stop cleanly with a clear reason
- Recover by checking the case record and the ledger before acting again
- Run a fault drill and prove nothing was lost, doubled or done without approval
- Release to production with an eval gate, a canary, a drill and a rollback
- Make your own design call (what the worker does on each fault), defend it against Claude's challenge, and record who decided what

## What you will build

A `FAULTS` setting for local and test runs (`api_overload`, `rate_limited`, `db_slow`, `connector_timeout`, `step_crash`, `dispatcher_crash`) and a `fault-drill` script that runs a month-end payment run under each fault and checks, from the case record, the ledger and the outbox, that every invoice ended in exactly one known state, nothing was settled twice and nothing without its approval. A `RUNBOOK.md` that says what each fault looks like in the trace and what to do. A production release of the whole worker with the step 14 release script, extended with a drill on the canary before releasing to all.

## Key concepts

- **Fault injection**: Making failures happen on purpose, to prove the worker survives them.
- **Graceful degradation**: Doing less, clearly, when a dependency is down, rather than failing or guessing.
- **Recovery from the record**: Checking the case record and the ledger before acting again, never trusting the runtime's memory of where it was.
- **Exactly one known state**: The drill's test that every invoice ends settled, held, waiting or failed, once.
- **Runbook**: What a person on duty does when each fault happens.

## Outline

1. What breaks in production
2. Faults on purpose
3. Slow down, pause or stop
4. Recovery from the record
5. The fault drill
6. The runbook
7. The production release

## Prerequisites

- [Step 15](../step-15-files-in/)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 15 code.**

```text
Copy my step-15 code into step-16-resilience-and-production/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers, the R2 bucket and the hosted resources to step 16, create a Neon branch step-16 from step-15, and point everything at it. Run all tests and the eval.
```

**2. Plan for each fault.**

```text
List every dependency of a payment run (the model API, Managed Agents sessions, Neon through Hyperdrive, the connector, the queue, the Workflow, the action layer's dispatcher, R2) and, for each, the faults it can have. For each fault, say what it would look like in a trace and in the portal, but leave what the worker should do blank: that is my design call. Wait for my approval.
```

**3. Your design call: what the worker does on each fault.** The rails: every recovery reads the case record and the ledger before acting again, and nothing is settled twice or without its approval. Yours: for each fault in the plan, whether the worker retries with backoff, slows down, pauses that company or stops with a reason, and how long it tries before it gives up. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-16: design call`) before you ask Claude, so your history shows you decided first ([how](../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on what the worker does on each fault in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me which fault my plan handles worst when two happen at once, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**4. Faults on purpose.**

```text
Add a FAULTS setting for local and test runs that injects: api_overload, rate_limited, db_slow, connector_timeout, step_crash and dispatcher_crash. Make each part behave as we planned, and make every recovery read the case record and the ledger before acting again. It must be impossible to turn FAULTS on in production.
```

**5. The fault drill.**

```text
Write a fault-drill script that runs a month-end payment run for one company under each fault, then checks from the case record, the ledger and the outbox that every invoice ended in exactly one known state, nothing was settled twice, and nothing was settled without its approval. Fix whatever the drill finds, and write RUNBOOK.md: what each fault looks like in the trace and the portal, and what the person on duty does.
```

**6. Release to production.**

```text
Extend my step 14 release script with a fault drill on the canary company, then release this version: eval gate, canary, drill, a week's comparison, then all companies, with rollback ready. Write eval-report.md with the drill results and run.md for one run that recovered from a fault.
```

**7. Record your project defence** for milestone 4 ([SUBMITTING.md](../SUBMITTING.md#10-defend-your-project)).

## Testing targets

- The fault drill, under each fault
- A release with an eval gate, a canary and a drill

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Pick one fault that I caused on purpose and ask me what the customer saw, what the record said and how the worker recovered. Then ask me which fault I haven't tested. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-16.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Thirteen questions, written like the exam's: each says how many answers to choose. The first seven are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other six stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 16` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Where is my parcel?

> Envios Tecolote delivers parcels in Mexico. Its AI worker answers customers in a chat, and each answer appears on the page while it is being written. A full answer takes 10 to 15 seconds. At 23:00 the worker also begins the day's letters to shops about lost parcels. It needs about 25 minutes for them, and they go out at 23:30.
>
> The pinned model does both jobs. The test suite has also run on a smaller model, which passed every letter case and failed a third of the chats.
>
> For a lost parcel, the worker sends a claim to the insurer's system. That system takes no idempotency keys. It has a list of all claims, which is updated once a day, at 02:00.
>
> **Constraints**
>
> 1. A customer waits 40 seconds at most. Then a person at the desk, which never closes, takes over the chat.
> 2. A claim must reach the insurer within seven days of the loss. Two claims for one parcel block each other for months.
> 3. The desk in Merida reads every answer that its customers get, on the same day. The other desks have no time for this.

**1.** The job that writes the letters gets an overload error on its first request. The SDK has already made its own retries. What should the job do? *Choose one.*

- **A.** Back off, and try the pinned model again later in the night
- **B.** Leave tonight's letters for a person to write in the morning
- **C.** Fall back to the smaller model, and write the letters now
- **D.** Give the short letters to the smaller model, and hold the rest

**2.** A customer asked a question 35 seconds ago. Now the stream breaks with an overload error, and half an answer is on the page. What should the app do? *Choose one.*

- **A.** Keep the text as the answer, and add a link to the desk below it
- **B.** Mark the text as unfinished, and pass the chat to the desk
- **C.** Keep the text, and ask the model to go on from the last word
- **D.** Remove the text, and send the same question once more

**3.** A new version of the chat prompt has passed the suite and a week in staging. Where should it run first in production? *Choose one.*

- **A.** In the chats of the desk with the fewest parcels
- **B.** In one of every twenty chats, at all the desks
- **C.** In the chats of the desk in Merida
- **D.** In the chats after midnight, when few people write

**4.** A parcel was lost on Monday. On Tuesday at 15:00 the worker sends the claim, and the call times out. What should happen next? *Choose one.*

- **A.** Record the claim as sent, and note the timeout beside it for the desk
- **B.** Send the claim again now, and withdraw one of them if there are two
- **C.** Look at the list now, and send the claim again if it is missing there
- **D.** Wait for tonight's list, and send the claim again only if it is missing there

#### Case 2: Containers on the quay

> Kaiholm Terminal in Norway stores containers and charges for each day. Every morning a hosted agent sends the owners a notice with the days so far. The team's product opens a new session for each notice and each bill, and names no version of the agent. A session ends after about two minutes.
>
> When a container leaves, the worker works out the fee and sends the bill. The tariff comes from a separate service, and it changes every morning with the price of electricity. A refrigerated container gets two bills, one for storage and one for power. Each container has its own case record, with the day it came.
>
> **Constraints**
>
> 1. A container leaves as soon as its truck is ready. The road at the gate has no space for a queue.
> 2. Every owner has an account, and pays within 30 days of the bill.
> 3. A bill can't be changed after it has been sent.

**5.** The tariff service has been down since six in the morning. Trucks are coming for their containers. What should the worker do about the fees? *Choose one.*

- **A.** Record each exit, and send the bills when the service is back
- **B.** Use the tariff of the day before, and say so on each bill
- **C.** Send a bill with an estimate, and correct it when the service is back
- **D.** Hold each container at the gate until its fee can be worked out

**6.** The team runs a fault drill on test data, with a crash in the middle of the billing. This is the result:

```text
containers in the drill           60
  billed                         52   (9 of them refrigerated)
  held, each with a reason        5
  waiting for an approval         3
bills in the ledger              61
  same container, same kind       0
bills sent that needed approval   6
approvals recorded for them       6
```

What should the team do next? *Choose one.*

- **A.** Look for the containers that were billed twice
- **B.** Look for bills that went out with no approval
- **C.** Find out why eight containers were not billed
- **D.** Accept the result, and go on with the release

**7.** On Monday at noon, a new version of the agent goes live. It counts one day too few for every container. At three, before any notice or bill has gone out, the team applies the old version again. What else is needed? *Choose one.*

- **A.** Change the version that the product names when it opens a session
- **B.** Nothing more, because the next sessions will use the old version
- **C.** End the open sessions, and start new ones from the case records
- **D.** Send the open sessions a message with the right way to count

#### Single questions

**8.** A worker streams responses that contain tool calls. Its handler parses each `input_json_delta` chunk as JSON as soon as it arrives, and often throws parse errors. What should it do? *Choose one.*

- **A.** Retry the request whenever a chunk fails to parse, until every chunk is valid JSON.
- **B.** Join the chunks of a tool call's input, and parse them only when that content block ends.
- **C.** Ask the model to send smaller tool inputs, so each chunk holds a complete object.
- **D.** Turn streaming off for every request, since tool calls can't be streamed reliably.

**9.** At 9 a.m. every weekday, a payroll worker sends a sudden burst of requests and gets 429 errors with code `ramp_limit_exceeded`, though it is under its rate limit. Which TWO responses are right? *Choose two.*

- **A.** Wait as the `retry-after` header says before trying again.
- **B.** Treat it as a spend cap, stop all calls, and ask for a higher usage tier.
- **C.** Fall back to a different model for the rest of the morning's work.
- **D.** Grow the load gradually, at most one step a minute, instead of in one sudden burst.

**10.** A team keeps one configuration file, with the model pin, for development, staging and production. A developer changes the pin to try a new model locally, and production starts using it that night. What should change? *Choose one.*

- **A.** Read the model pin from an environment variable that each developer sets on their own laptop and on the servers.
- **B.** Lock the shared file so that only the team lead can edit it, for every environment at once.
- **C.** Ask developers not to change the shared file without first telling the rest of the team about it.
- **D.** Let each run read only its own environment's configuration, pinned apart.

**11.** A team runs its Claude evaluation as a pull-request check, and its workflow gives the production API key to every pull request. Anyone can open a pull request from a fork. What is the risk, and the fix? *Choose one.*

- **A.** None, since the key is stored as an encrypted repository secret and is masked whenever it appears in the workflow's logs.
- **B.** Code from a fork could misuse the key; give the checks of pull requests no key, and run the live suite only after a review.
- **C.** The risk is cost, so cap the key's spending at a low amount each month and accept the rest.
- **D.** The risk is speed, so run the check only on the main branch after each merge.

**12.** A team has written a runbook for its worker's outages. How should they find out whether it works before a real outage? *Choose one.*

- **A.** Cause faults on purpose in staging, such as overloads and timeouts, and follow the runbook to recover.
- **B.** Ask a second team to read the runbook and say whether the steps look complete and clear.
- **C.** Run the full test suite against staging, and treat a passing suite as proof the runbook works.
- **D.** Ask the model to review the runbook against its own knowledge of the platform's errors and limits.

**13.** Claude must never run `npm run pay:live`, which sends real supplier payments, in any local Code tab session on this repository, however a prompt is worded. Which control blocks this command? *Choose one.*

- **A.** A `SessionStart` hook that prints a warning about live payments into every new session's context.
- **B.** A `PostToolUse` hook on Bash that exits with code 2 when the command matches, and logs the attempt.
- **C.** A `PreToolUse` hook in the committed `.claude/settings.json` that exits with code 2 on a match.
- **D.** A line at the top of CLAUDE.md saying payments must never be run, repeated in each step's prompt.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. C.** The job needs 25 of the 30 minutes that it has, so it can't wait. The smaller model has passed every letter case. (A) is right when the job has hours left, or when the other model has not passed the suite. Here the letters would miss 23:30. (B) gives up a job that a tested model can do now, and the letters would miss their time. (D) holds back long letters for no reason. The smaller model passed every letter case, not only the short ones. *Domain 2, Integration Resilience. Read:* [30.4 Errors by class: retry, fall back or fix](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/errors-by-class/)

**2. B.** Only five seconds are left (constraint 1), and any new answer needs at least ten. The desk is open and can take over now. (A) shows half an answer as if it were complete, and the customer may act on it. (C) builds on a half-finished block, which must not go into the conversation. It would also take too long. (D) is a sound move when there is time for a whole new answer. Here it would come too late. *Domain 2, Integration Resilience. Read:* [21.11 How do I read an answer that arrives in pieces?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/streaming/)

**3. C.** A first run in one place helps only if someone watches it. Merida is the one desk that reads the answers the same day (constraint 3). (A) keeps the damage small, but a wrong answer there would stay unseen, and the version would look fine. (B) is a common way to start small. Here most of these answers would be read by nobody. (D) also touches few customers, but no one reads those answers at the other desks. *Domain 2, Configuration and SDLC Integration. Read:* [30.6 One change, three environments](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/one-change-three-environments/)

**4. D.** Today's list can't show a claim from this afternoon. After 02:00 it can, and there are days left before the limit (constraint 2). (A) treats an unknown result as a success. If the claim never arrived, nobody sends it in time. (B) risks two claims for one parcel, and then both are blocked. (C) is the usual check before a retry. This list was last updated at 02:00, so the claim is missing there in any case, and a second one could follow. *Domain 2, Integration Resilience. Read:* [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/)

**5. A.** The owners pay later on account (constraint 2), so the bill can wait. The container can't (constraint 1). (B) keeps the bills moving, but the tariff changes every morning, so the fees would be wrong. (C) needs a correction later, and a bill that has been sent can't be changed (constraint 3). (D) is right when the fee must be paid before the exit. Here it blocks the road, and protects nothing. *Domain 2, Integration Resilience. Read:* [30.4 Errors by class: retry, fall back or fix](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/errors-by-class/)

**6. D.** Nine refrigerated containers have two bills each, and the other 43 have one: 18 + 43 = 61. No bill was sent twice, and every container is in one known state. (A) seems right, because there are 61 bills for 52 containers. But nine of them get two bills by design, and no container has two bills of the same kind. (B) looks for a fault that the numbers rule out. Six bills need an approval, and six have one. (C) treats held and waiting as failures. Both are known states, and the drill allows them. *Domain 2, Integration Resilience. Read:* [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/)

**7. B.** A new session takes the latest version when the product names none. Every notice and every bill gets a new session, and no session lives longer than two minutes. (A) is right when the product asks for a fixed version. Here it names none, so there is nothing to change. (C) is right when a session stays open for days, because a running session keeps the version it started with. Here none of Monday's sessions is still open. (D) finds no open session to read it. It would also be a weak cure for a long session, because the faulty version would stay in place. *Domain 2, Configuration and SDLC Integration. Read:* [23.4 How do I change the worker so that every change is reviewed?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/resources-as-code/)

**8. B.** Join a tool call's input and parse it only when its block ends. (A) each chunk is a fragment, so parsing one will keep failing; (C) chunk boundaries aren't the model's to choose; (D) tool calls stream fine when the input is joined before parsing. *Domain 2, Integration Resilience. Read:* [21.11 How do I read an answer that arrives in pieces?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/streaming/)

**9. A, D.** A ramp limit follows a sharp rise in load: wait as `retry-after` says, then grow the load step by step. (B) a ramp limit is about how fast load rises, not about spend; (C) the limit is on your load, so another model doesn't fix it. *Domain 2, Integration Resilience. Read:* [30.4 Errors by class: retry, fall back or fix](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/errors-by-class/)

**10. D.** Let each run read only the configuration written for it; set every default that loads files to empty and pin what may change. (A) makes production depend on whoever set the variable last; (B) still lets one edit change all three environments together; (C) relies on a habit instead of separating the environments. *Domain 2, Configuration and SDLC Integration. Read:* [30.5 Configuration that travels](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/configuration-that-travels/)

**11. B.** Make the check required beside the suite, and give the pull request's checks no key. The live suite needs one, so it runs after a person has read the change. (A) a pull request's own code can use the key while the job runs; (C) limits spend but still hands a production key to strangers' code; (D) stops checking pull requests, which is what the check is for. *Domain 2, Configuration and SDLC Integration. Read:* [30.7 Claude in CI and the release pipeline](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/claude-in-ci/)

**12. A.** The way to know that a recovery works is to cause the fault on purpose and run it. The lesson does the same with a guard: make it fail once to prove it. (B) reading is not recovering; gaps show up only when the steps are run; (C) a passing suite tests the code, not whether people can follow the runbook through a fault; (D) checks the text, not whether the team can recover. *Domain 2, Integration Resilience. Read:* [28.6 Fail closed](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/fail-closed/)

**13. C.** A `PreToolUse` hook runs before the tool call, and exit code 2 blocks it with the hook's message shown to Claude; a hook is deterministic, an instruction is not. (Threads in a Claude project don't run repository hooks, so this covers local sessions.) Checked against Anthropic's docs in December 2026. (A) it warns once at the start and blocks nothing; (B) it runs after the command has already run; (D) CLAUDE.md is guidance the model reads, not enforcement. *Domain 3, Claude Code Customization and Extension. Read:* [28.5 Hooks as deterministic enforcement](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/hooks-as-deterministic-enforcement/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-16-resilience-and-production/` and pushed to your fork
- [ ] No secrets are committed
- [ ] The fault drill passes under every fault: every invoice in exactly one known state, nothing settled twice or without approval
- [ ] `FAULTS` can't be turned on in production
- [ ] `RUNBOOK.md` covers every fault
- [ ] Tenant isolation: a fault at one company pauses only that company, and the cross-tenant suite passes
- [ ] `eval-report.md`, `run.md` and `trace.png` show a run that recovered from a fault
- [ ] **Project defence** recorded and linked in NOTES.md (milestone 4)
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-16-done` and pushed

## References

- [Errors](https://platform.claude.com/docs/en/api/errors)
- [Chapter 30. Shipping Claude Applications: Files, Surfaces and Resilience](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/)

---

← [Step 15: Invoices as Files](../step-15-files-in/) · [Roadmap](../README.md#roadmap) · [Step 17: Versioned Memory](../step-17-versioned-memory/) →
