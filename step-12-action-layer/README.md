# Step 12: The Action Layer

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 12` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

Until now the worker could only read and propose. In this step it gets real actions, marking an invoice ready to pay and applying a supplier credit, and every one of them goes through an action layer you build: a Worker that checks the company's policy, requires the right approval, writes an idempotency key, a ledger row and an outbox row, and only then carries the action out. Every step of every case is also written to an append-only case record, so you can always say where an invoice stands and how it got there.

> 🏬 **Stockroom's ask:** Stockroom will now be responsible for money moving. No invoice may be marked ready to pay without the approval its policy requires, no action may happen twice, and for every invoice Stockroom must be able to show who decided what, and when.

> 🎓 **In a class?** This step is part of **class 10 of 20**. Open the [class 10 workspace](../docs/classes/class-10.md) for the day's plan and prompts. In class: instructions 1 to 4. At home: instructions 5 to 7, the run evidence, the practice questions and `NOTES.md`. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [28.1 An agent that reads untrusted content and can act](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/an-agent-that-reads-and-acts/). What changes when the worker that reads supplier text can also pay.
- [28.4 Least privilege for tools, data and network](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/least-privilege/). Who may propose a payment, why approving is never a scope, and how one approval pays once.
- [28.5 Hooks as deterministic enforcement](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/hooks-as-deterministic-enforcement/). A check in code that every payment must pass, and the route it can miss.
- [22.5 Who decides whether a tool may run?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/who-may-run-a-tool/). Authorization in layers, and approvals that hand the call back.
- [23.8 Which tools may run without asking?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/permission-policies/). Why only "ask" puts a person behind the call.
- [31.8 Memory never overrides policy](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-never-overrides-policy/). The four kinds of state, and who is the authority for each.
- [31.11 From agent to AI worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-agent-to-ai-worker/). The three governed records: the action layer, the case record and the knowledge record.
- [Chapter 31 reference: How does one action stay safe?](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/#how-does-one-action-stay-safe). The lifecycle of one action through the action layer.

**Official docs:**

- [Custom tools in Managed Agents](https://platform.claude.com/docs/en/managed-agents/tools). A tool that runs in your own application, not on the platform.
- [Neon row-level security](https://neon.com/docs/guides/row-level-security). The rule under the ledger, the outbox and the approvals.
- [Durable Objects](https://developers.cloudflare.com/durable-objects/). An option for serialising actions on one case, which step 20 uses fully.

## Why this step matters

A worker that can act is only as safe as the place its actions pass through. If policy lives only in the prompt, the model can be talked out of it. If an action can be retried, a timeout can pay a supplier twice. If nothing records how a case got where it is, nobody can answer a customer's "why?". The action layer moves all three guarantees out of the model and into code you can test.

## Why this technology in an AI Worker: an action layer (DSoR)

- **What it is.** A Worker service that offers the agent governed actions as custom tools, and carries each action through a fixed lifecycle: check, approve, record, do, confirm.
- **Why an AI Worker uses it.** Every outside action must obey policy and happen exactly once, whatever the model says or however often a call is retried.
- **What it solves.** Policy bypass, double actions, missing approvals and actions nobody can trace.
- **Alternatives.** Permission policies alone (step 5, which only say whether a tool may run), or a well-secured MCP server with the same lifecycle (the book notes either works, as long as policy is enforced apart from the agent).

## What you will learn

- Build an action layer with idempotency keys, an action ledger and an outbox in Neon
- Keep each company's AP policy in the knowledge record, and check every action against it
- Record every approval as a row made by a signed-in person, never by the worker
- Keep an append-only case record of every step of every invoice
- Re-check the person's authority at the moment of each write
- Make your own design call (which actions need a person's approval), defend it against Claude's challenge, and record who decided what

## What you will build

`step-12-action-layer/actions/`, a Worker (`lsiw-step-12-actions`) offering two custom tools to the hosted worker, `mark_ready_to_pay` and `apply_supplier_credit`. Each call gets an idempotency key, is checked against the company's `ap_policies` (approval thresholds, a supplier on hold, an amount over the purchase order), waits for an `approvals` row made by the AP manager in the portal when policy requires it, and writes the action and its outbox row in one transaction. A dispatcher sends the outbox to the company's (mocked) accounting system and records its confirmation. A `case_events` table, append-only, records every step of every invoice: received, matched, held, asked, approved, acted, confirmed.

## Key concepts

- **Action layer (DSoR)**: The service every governed action passes through, outside the model.
- **Idempotency key**: A key per intended action, so a retry is recognised and done once.
- **Outbox**: A row written with the action, then delivered, so an action is never done without a record or recorded without being done.
- **Approval as a row**: A person's approval, with who, when and for what, made by that person signed in.
- **Case record (SSoR)**: The append-only history of each piece of work, the authority on where it stands.
- **Knowledge record (KSoR)**: The company's policies, the authority on what is allowed.

## Outline

1. From proposing to acting
2. The lifecycle of one action
3. Idempotency, the ledger and the outbox
4. Policy in the knowledge record
5. Approvals as rows
6. The case record
7. Authority at the moment of the write
8. The action layer as a boundary a check enforces

## Prerequisites

- [Step 11](../step-11-workflows-agents-subagents/)
- Part I step 16 (security hardening) is helpful

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 11 code.**

```text
Copy my step-11 code into step-12-action-layer/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers and hosted resources to step 12, create a Neon branch step-12 from step-11, and point everything at it. Run all tests and the eval.
```

**2. Plan the action lifecycle.**

```text
Read the Chapter 31 reference sections "What does a complete stack look like?" and "How does one action stay safe?", book lesson 31.11, and the Managed Agents custom tools docs. Plan an action layer Worker for two actions, mark_ready_to_pay and apply_supplier_credit: the lifecycle of one action, the idempotency key, the ledger, outbox and approvals tables, an ap_policies table as the knowledge record and an append-only case_events table as the case record, all with org_id and forced row-level security. Explain why policy must live here and not in the prompt. Wait for my approval.
```

**3. Your design call: which actions need a person's approval.** The rails: every governed action goes through the action layer with an idempotency key, an outbox and an approvals row, and the worker can never approve. Yours: what needs a person. Every action? Payments over a threshold you set? Every credit, however small? A second approver above some amount? Write the answer as rows in ap_policies, so each company can differ. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-12: design call`) before you ask Claude, so your history shows you decided first ([how](../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on which actions need a person's approval in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what stops someone splitting one large payment into several below my threshold, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**4. Build the action layer.**

```text
Build actions/ as lsiw-step-12-actions, offered to the hosted worker as custom tools. Each call: derive an idempotency key, check the company's ap_policies, create a pending action, wait for an approval row when policy requires one, re-check the person behind the run, then write the action and its outbox row in one transaction. Add a dispatcher that delivers the outbox to a mocked accounting API, records its confirmation, and is safe on retry. Remove propose_ready_to_pay. Add tests: the same action sent three times runs once, and a crash between the ledger and the dispatcher loses nothing.
```

**5. Approvals in the portal.**

```text
Add an approvals page to the portal for the AP manager role only: pending actions for their company, with the evidence from the TriageResult, and approve or reject buttons that write an approvals row as that signed-in person. The worker must have no way to write an approval. Add tests: a clerk can't approve, a manager can't approve for another company, an action over the threshold never runs without an approval, and a manager demoted after approving is refused at the moment of the write.
```

**6. The case record.**

```text
Add the append-only case_events table and write an event at every step of every invoice, from the Workflow, the agent's tools, the action layer and the portal. Add a case page in the portal that shows one invoice's full history. Make updates and deletes on case_events impossible for the connector role. Then run a payment run, approve one action and reject one, and write eval-report.md and run.md for the approved one.
```

**7. Make the action layer a boundary a check enforces.** First add the action layer's boundaries to your `ARCHITECTURE.md` yourself, in plain words.

```text
Read the rules I added to my ARCHITECTURE.md. Don't add rules yourself: compare mine with this list and tell me what I missed, then I'll decide. The list: only actions/ writes ledger, outbox or approvals rows; only the dispatcher calls the accounting API; no file outside actions/ imports its database or accounting client; nothing the worker can call writes an approvals row; case_events is only ever inserted into. I decide each rule. Then write scripts/check-architecture.sh, which searches the source for each rule a search can check and fails, naming the rule, file and line, when it finds the thing outside the files the rule allows. It must fail, not pass, if a folder is missing or a search fails, and its top comment must say what it cannot catch. Run it in CI with the tests. Then, on purpose, add a direct call to the accounting API in one of the worker's tools without committing it, run the check to show it fails, and undo that edit.
```

Coding agents will write most of the changes to this worker from here on, and a policy check inside the action layer protects only the calls that go through it. The architecture check protects the route around it: it blocks any change that lets money move without passing the action layer. Write the failure it printed in `NOTES.md`. `ARCHITECTURE.md` and the check are yours: an agent may propose a change to a rule, but never change a rule and the code it governs in one commit.

## Testing targets

- Idempotency: the same action sent three times runs once
- Approvals: role, company, threshold and demotion tests
- The case record: every step of a payment run recorded, and no update or delete possible

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Ask me what happens if the worker sends the same action twice, or stops just after it wrote to the ledger. Then ask me what an auditor could learn from my records six months later. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-12.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Twelve questions, written like the exam's: each says how many answers to choose. The first six are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other six stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 12` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Two halves of a fee

> Arinis College, in Oradea, Romania, pays back course fees when a student leaves early. An AI worker reads the student's letter and proposes the refund. An action layer checks the proposal and pays through the bank.
>
> The college's fee system knows each student's course and the day they left. From these it works out the sum, by a fixed table. The letters are friendly, but the sums in them are often wrong.
>
> A refund is paid in two equal halves. The first half leaves at once. The second leaves 30 days later, in a new run of the worker.
>
> **Constraints**
>
> 1. The finance director approves the whole sum of a request. An approval ends after 40 days. A request that is still open then needs a new one.
> 2. The bank takes a reference with every payment. When a reference comes a second time, the bank pays nothing and repeats its first answer.
> 3. The bank has no search. Its list of payments is ready the next morning.
> 4. The student must hear on the same day whether the first half has left.

**1.** The action layer sends a first half to the bank, and the call times out. What should it do next? *Choose one.*

- **A.** Wait for the bank's list, then decide
- **B.** Note it as sent, and tell the student
- **C.** Send it again, with the same reference
- **D.** Ask the director whether to pay again

**2.** What should the model fill in when it calls the tool `propose_refund`? *Choose one.*

- **A.** The number of the refund request, and the leaving date
- **B.** The number of the refund request, and nothing more
- **C.** The number of the refund request, and the sum to pay
- **D.** The number of the refund request, and the bank account

**3.** Which key should mark one payment, so that it is made only once? *Choose one.*

- **A.** The run's id and the number of the half
- **B.** The approval's id, with nothing added to it
- **C.** The approval's id and the number of the half
- **D.** The request's number and the number of the half

#### Case 2: Spare parts by morning

> Fahsai Home Repair, in Lampang, Thailand, repairs fans and rice cookers under warranty. An AI worker reads about 80 claims a day and proposes what to send. An action layer carries it out.
>
> Spare parts come from an outside warehouse. It answers every order at once with "accepted". At night its staff collect the parts from the shelves, and at 5 a.m. they publish a list of what they found. About one order in twenty is not on the list, because the shelf was empty.
>
> When a part no longer exists, the customer gets store credit. A loyalty firm keeps the credits, and the action layer adds one through that firm's API. Customers use a credit days or weeks later.
>
> A part costs between 60 and 250 baht, and unused parts come back. In spring, a fault sent 40 parts for one claim in a single night.
>
> **Constraints**
>
> 1. By 10 a.m. the next day, the customer must hear whether a part is on its way. It then travels for up to five days.
> 2. No repair needs more than three parts.
> 3. The only manager travels, and opens the portal twice a week.

**4.** How should the action layer give a store credit? *Choose one.*

- **A.** Write the credit first, and the ledger row after it
- **B.** Write the credit and the ledger row together in one transaction
- **C.** Write the ledger row first, and the credit after it
- **D.** Write an outbox row, and let a dispatcher add the credit

**5.** When should the case record say that a part has been sent? *Choose one.*

- **A.** When the dispatcher has sent the order
- **B.** When the morning list names the part
- **C.** When the warehouse accepts the order
- **D.** When the repair shop has got the part

**6.** What should the company's policy table say about spare parts? *Choose one.*

- **A.** No approval, and at most three parts for each claim
- **B.** No approval, and at most 250 baht for each single part
- **C.** The manager's approval for every part that is sent
- **D.** No approval, and a list of all parts sent to the manager

#### Single questions

**7.** A team writes an Agent SDK `PreToolUse` hook that must block any payment over $10,000. The hook matches tools named `pay`, but the tool's full name is `mcp__actions__mark_ready_to_pay`, and large payments still run. What should the team change? *Choose one.*

- **A.** Rename the tool to `pay`, so that the existing hook matches it without being changed at all.
- **B.** Move the check into the system prompt, where it applies to every tool whatever its name is.
- **C.** Name the tool in full in the hook's matcher, and deny the call there when the amount is over $10,000.
- **D.** Add a second hook that matches every tool, and let it decide from the arguments when a call looks like a payment.

**8.** A worker's memory has a note: "Sunrise Packaging is paid on Net 45." The company's current vendor-terms policy says Net 15. Which source should the worker follow, and what happens to the note? *Choose one.*

- **A.** The worker should ask the supplier which terms apply, and follow the supplier's answer.
- **B.** Whichever is newer wins, so the worker should compare the two documents' dates each run.
- **C.** The note wins, since it records what the worker learned from real runs with this supplier.
- **D.** The policy wins; the note is wrong even if it seldom matters, and it is corrected or removed.

**9.** An AP worker's action layer uses one administrator key for the accounting system. Which TWO changes follow least privilege? *Choose two.*

- **A.** Only the dispatcher holds the accounting credential; no tool the model calls ever sees it.
- **B.** Give the model a read-write key, so that it can correct small accounting errors itself.
- **C.** The dispatcher's credential can mark invoices ready and record payments, and nothing else.
- **D.** Share one admin key between the action layer and the reporting tools, so it is rotated once.

**10.** To keep the case record tidy, a developer's code updates each case's row in place as the work moves on. An auditor asks how a case reached its current state, and nobody can say. What should the case record be? *Choose one.*

- **A.** A row per case, plus the worker's full transcripts, which explain every change it made to the rows and why.
- **B.** A daily snapshot of every case, kept for a year, so changes can be compared day by day.
- **C.** A single row per case, with a free-text history field that the worker updates as it works.
- **D.** Append-only: each step a new entry, and each correction a new entry pointing back.

**11.** A manager approved a $14,000 payment on Monday and was removed from the company's approvers on Tuesday. On Wednesday the action layer releases the payment, citing Monday's approval. What should it have done? *Choose one.*

- **A.** Released it, since the approval was valid when it was given and the approval row was made correctly.
- **B.** Re-checked the approver's current role at the moment of the write, and held it for a new approval.
- **C.** Asked the worker whether the approval still looked right, given what it knew about the company.
- **D.** Released it and emailed the removed manager, so that they can object within a day if it was wrong.

**12.** A developer adds a new tool that calls the accounting API directly from the worker's code, skipping the action layer, "just for credit notes". How should the team stop this kind of change? *Choose one.*

- **A.** A line in the contributing guide asking developers to send every write through the action layer.
- **B.** A prompt rule telling the worker to use only action-layer tools when it changes anything in accounting.
- **C.** A monthly audit in which a person reads all new tools and removes any that skip the action layer.
- **D.** A check in CI that fails any code outside the action layer that imports the accounting API client.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. C.** The bank recognises the reference, so a second call can't pay twice, and its answer says what happened (constraint 2). The student hears the same day (constraint 4). (A) is the right habit when a repeat could pay twice. Here it only makes the student wait until tomorrow. (B) tells the student something that nobody has confirmed. (D) is right when nobody can find out what happened. Here the bank itself can say it at once. *Domain 2, Integration Resilience. Read:* [31.9 The always-on worker: "What if an action happens twice?"](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/#what-if-an-action-happens-twice)

**2. B.** The fee system already works out the sum from facts that it holds. Every extra field is one more value that the model can copy wrongly from a letter. (A) asks the model for a date that the fee system already knows. (C) is right when the model has to judge the sum. Here a table gives it, and the sums in the letters are often wrong. (D) lets a letter decide where the money goes. *Domain 8, Tool Design and Response Shaping. Read:* [28.4 Least privilege for tools, data and network: "Who may propose a payment?"](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/least-privilege/#who-may-propose-a-payment)

**3. D.** The request keeps its number when it needs a new approval (constraint 1), so the same half always has the same key. The number of the half tells the two payments apart. (A) changes with each run. A second run for the same half would then pay it again. (B) is the usual key when one approval pays once. Here the second half would look like a repeat, and it would never be paid. (C) is a safe key when a request can have only one approval. Here a second approval would give the same half a second key, and the half could be paid twice. *Domain 7, Deterministic Guardrails and Least Privilege. Read:* [28.4 Least privilege for tools, data and network: "How does one approval pay only once?"](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/least-privilege/#how-does-one-approval-pay-only-once)

**4. D.** The credit is made in another firm's system, so it can't be saved together with a row of the action layer. The outbox row survives a crash, and the dispatcher can try again until the credit is confirmed. (A) leaves a credit that no record explains, if a crash comes between the two. (B) is the best way when both rows are in the action layer's own database. Here an outside API can't join the transaction. (C) leaves a record of a credit that the customer never got, if a crash comes between the two and nothing sends it later. *Domain 2, Integration Resilience. Read:* [Chapter 31 reference: self-improving AI workers, in detail](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/#how-does-one-action-stay-safe)

**5. B.** The warehouse accepts orders that it can't fill, so only the list confirms the result. It comes at 5 a.m., in time for the message to the customer (constraint 1). (A) proves that the order left the outbox, and says nothing about the part. (C) is enough when the answer comes after the part is taken from the shelf. Here one order in twenty is accepted and never filled. (D) is the strongest proof, but it can come five days later, and the customer must hear by 10 a.m. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [Chapter 31 reference: self-improving AI workers, in detail](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/#how-does-one-action-stay-safe)

**6. A.** A part is cheap and comes back, so one part needs no person. What went wrong was the number, and code can stop that at three (constraint 2). (B) allows every part that exists, so it would not have stopped the 40 parts in spring. (C) is right for an action that is costly or can't be undone. Here 80 claims a day would wait for a manager who looks twice a week (constraint 3). (D) would show the manager 40 parts for one claim days after they left. *Domain 7, Deterministic Guardrails and Least Privilege. Read:* [28.3 Layers of defense that keep the agent working: "Who answers an 'ask'?"](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/layers-of-defense/#who-answers-an-ask)

**7. C.** A matcher of plain letters is compared as an exact name, so `pay` matches no tool here. The tool's full name does, and a `PreToolUse` hook can then deny the call before it runs. (A) the full name would then be `mcp__actions__pay`, and `pay` doesn't match that either; (B) an instruction is advice, and the model can be argued out of it; (D) this hook runs on every tool and guesses from the arguments, so it can block harmless calls, and miss a payment whose amount has another field name. *Domain 7, Deterministic Guardrails and Least Privilege. Read:* [28.5 Hooks as deterministic enforcement](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/hooks-as-deterministic-enforcement/)

**8. D.** Memory never overrides policy: active policy and permissions sit at the top of the order of authority. (A) the company's policy, not a supplier, sets its payment terms; (B) the order of authority doesn't depend on dates; (C) memory never overrides active policy. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [31.8 Memory never overrides policy](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-never-overrides-policy/)

**9. A, C.** Give each part the fewest scopes it needs, and keep keys where no tool returns them. (B) hands the model the power the action layer exists to govern; (D) one key with every scope, in two places, widens what a leak can do. *Domain 7, Deterministic Guardrails and Least Privilege. Read:* [28.4 Least privilege for tools, data and network](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/least-privilege/)

**10. D.** The case record is append-only: where each piece of work stands, and how it got there. (A) transcripts say what the model said, not what changed and who changed it; (B) misses every step between snapshots; (C) the worker can rewrite its own history in that field. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [31.11 From agent to AI worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-agent-to-ai-worker/)

**11. B.** Authority is checked at the moment of each write, not when the work began; if the right is gone, the action stops with a recorded reason. (A) is the stale-authority mistake this step tests; (C) the model's view isn't the authority on who may approve; (D) the manager no longer has the authority, and the money would already have moved. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [Chapter 31 reference: self-improving AI workers, in detail](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/#how-does-one-action-stay-safe)

**12. D.** A boundary holds only if something deterministic enforces it, so the build fails on any change that crosses it. (A) a guide is read once and forgotten, and a coding agent may never read it; (B) the prompt governs the model, not the developer's code; (C) a monthly audit finds the bypass after it has run in production. *Domain 7, Deterministic Guardrails and Least Privilege. Read:* [28.5 Hooks as deterministic enforcement](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/hooks-as-deterministic-enforcement/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-12-action-layer/` and pushed to your fork
- [ ] No secrets are committed
- [ ] Every governed action goes through the action layer, with an idempotency key, a ledger row and an outbox row
- [ ] An action that policy requires approval for never runs without an approvals row made by a signed-in manager
- [ ] The case record holds every step of every invoice and can't be changed
- [ ] `ARCHITECTURE.md` makes the action layer a boundary, the architecture check runs in CI, and `NOTES.md` shows the failure it printed for your deliberate call around it
- [ ] Tenant isolation: actions, approvals, outbox rows and case events are per company under forced row-level security, and a manager can't approve for another company
- [ ] Authority at run time: a demoted manager's approval is refused at the moment of the write
- [ ] `eval-report.md`, `run.md`, `trace.png` and `portal.png` show one approved action and its case history
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-12-done` and pushed

## References

- [Chapter 31 reference](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/)
- [Chapter 28. Guardrails and Agent Security](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/)

---

← [Step 11: Workflows, Agents and Subagents](../step-11-workflows-agents-subagents/) · [Roadmap](../README.md#roadmap) · [Step 13: Guardrails and Prompt Injection](../step-13-guardrails-and-injection/) →
