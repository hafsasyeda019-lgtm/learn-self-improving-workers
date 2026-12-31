# Step 11: Workflows, Agents and Subagents

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 11` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

Not every part of accounts payable needs an agent. Matching an invoice that agrees with its purchase order and receipt to the cent is a rule, and a rule is cheaper, faster and more predictable in code. In this step you split the job: a fixed Cloudflare Workflow runs the payment run's steps in order, settles what code can decide, and hands only the exceptions to the agent; the agent can hand a hard exception to a subagent with a narrow brief and its own context. This step ends the third milestone.

> 🏬 **Stockroom's ask:** Most invoices match. Stockroom doesn't want to pay a model to confirm what a rule can, or to explain why a simple match took a minute. Use the agent where judgement is needed, and nowhere else.

> 🎓 **In a class?** This step is part of **class 9 of 20**. Open the [class 9 workspace](../docs/classes/class-09.md) for the day's plan and prompts. In class: instructions 1 to 4. At home: instructions 5 and 6, the run evidence, the practice questions and `NOTES.md`. Record defence 3 at home, then submit milestone 3. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [27.1 Workflow or agent](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-or-agent/). Who decides what happens next, your code or the model, for each step of the job.
- [27.2 Workflow patterns](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-patterns/). Chaining, routing, running side by side and a loop that checks its own work.
- [27.3 An orchestrator and its subagents](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/an-orchestrator-and-its-subagents/). What the orchestrator decides at run time, and the limits your code still sets.
- [27.4 What a subagent gets, and what it hands back](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/what-a-subagent-gets/). The narrow brief, tools and limits, and what is lost at each handoff.
- [27.5 Where it runs](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/where-it-runs/). Which decisions you can hold in your own code on each runtime.
- [27.6 Diagnosing a misbehaving agent](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/diagnosing-a-misbehaving-agent/). Reading a trace for the step nobody decided, and choosing the fix.
- [23.17 Which extras are worth their cost, and where should the worker run?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/patterns-and-when-to-host-it-yourself/). Patterns inside a session, and what each costs.
- [23.18 What is still mine to design?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/designing-a-hosted-worker/). Context, harness, graph and loop design.
- [31.10 Build it in order, and count the cost](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/build-it-in-order-and-count-the-cost/). Why one worker with two loops beats a fleet.
- [Chapter 31 reference: What does a complete stack look like?](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/#what-does-a-complete-stack-look-like). Workflows only where a business process runs for days across many steps.

**Official docs:**

- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents). Workflows versus agents, and the common patterns.
- [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system). When subagents help, and what they cost.
- [Multiagent orchestration](https://platform.claude.com/docs/en/managed-agents/multiagent-orchestration) in Managed Agents, and [Subagents](https://code.claude.com/docs/en/agent-sdk/subagents) in the Agent SDK.
- [Cloudflare Workflows](https://developers.cloudflare.com/workflows/). Durable, ordered steps, as in Part I step 13.

## Why this step matters

The most common architecture mistake is making everything an agent. The second is a fleet of agents where one would do. Each costs money, adds failure modes and makes a run harder to explain to a client. Choosing the simplest shape that works, and measuring it, is a skill CCDV-F tests and clients pay for.

## Why this technology in an AI Worker: a Workflow around the agent

- **What it is.** A Cloudflare Workflow: a job with ordered, retried, durable steps, which can wait and which reports its status.
- **Why an AI Worker uses it.** The steps around the judgement (gather, match by rule, hand off exceptions, collect answers, prepare the run) are fixed and must not be skipped or repeated.
- **What it solves.** Paying a model for rules, unpredictable ordering, and lost progress when a step fails.
- **Alternatives.** All-agent (simple to write, costly and less predictable), Managed Agents' own workflow runs, or a queue of independent jobs (Part I step 12) when the steps don't depend on each other.

## What you will learn

- Decide, part by part, whether the job needs a rule, a workflow step, an agent or a subagent
- Run the payment run as a Workflow that settles exact matches by code
- Hand only exceptions to the agent, with the tenant envelope
- Give the agent one subagent for hard exceptions, with a narrow brief and its own context
- Compare cost, time and accuracy of the old and new shapes on the golden set
- Make your own design call (the shape of the job), defend it against Claude's challenge, and record who decided what

## What you will build

A `PaymentRun` Workflow in the portal Worker: gather the company's open invoices, match exact three-way matches by code (recorded with the rule that matched), start one agent session for the exceptions, wait for its structured result, and prepare a payment-run proposal for the AP manager. The agent can call an `investigate_exception` subagent with only the invoice, its purchase order, receipts and supplier history, which returns a structured finding. The golden set now runs through the Workflow, and `eval-report.md` compares step 10's all-agent shape with this one.

## Key concepts

- **Workflow**: Fixed steps in a fixed order, written in code.
- **Agent**: A model choosing its own steps with tools, used where judgement is needed.
- **Subagent**: An agent the main agent calls with a narrow task and a fresh context, which returns only its result.
- **Exception**: An invoice a rule can't settle, which goes to the agent.
- **The simplest shape that works**: The design principle this step measures.

## Outline

1. Rule, workflow, agent or subagent?
2. The payment run as a Workflow
3. Exact matches by code
4. The exceptions to the agent
5. A subagent for the hard ones
6. Measuring the new shape
7. Explaining it to the client

## Prerequisites

- [Step 10](../step-10-context-engineering/)
- Part I step 13 (Cloudflare Workflows) is helpful

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 10 code.**

```text
Copy my step-10 code into step-11-workflows-agents-subagents/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers and hosted resources to step 11, create a Neon branch step-11 from step-10, and point everything at it. Run all tests and the eval.
```

**2. Your design call: the shape of the job.** First, without Claude, write the table yourself in the Decisions table of `NOTES.md`: each part of the AP job as a rule, a Workflow step, the agent's judgement or a subagent's narrow task, with your reason, and commit it in GitHub Desktop (`step-11: design call`) before you ask Claude ([how](../docs/design-calls.md)). Then let Claude challenge it.

```text
Read Anthropic's "Building effective agents" and the Chapter 31 reference section on the complete stack. Then read my table in NOTES.md. Don't redo it. For each row, say whether you would put that part somewhere else and why, name any part I missed, and ask me about the row you disagree with most, one question at a time. I decide. Record my final table, marked "Me", and wait for my approval.
```

**3. The payment run.**

```text
Build a PaymentRun Cloudflare Workflow in the portal Worker, in the shape of my table (where my table differs from this prompt, my table wins, and you tell me what changes), started from the morning trigger and the portal: gather open invoices for one company, settle exact three-way matches by code and record the rule, start one agent session for the rest with the tenant envelope, wait for its TriageResult, and prepare a payment-run proposal for the AP manager. It never pays. Every step is idempotent and re-checks the person or service identity behind the run before it writes.
```

**4. A subagent for hard exceptions.**

```text
Give the agent one subagent, investigate_exception, with a narrow brief, only the read-only tools it needs, and its own context: it gets one invoice and returns a structured finding with evidence. Explain how its cost and trace show up in the parent session.
```

**5. Measure.**

```text
Run the golden set through the PaymentRun Workflow and compare it with step 10's all-agent shape: accuracy, cost per invoice, time per run, and how many invoices reached the agent. Write eval-report.md. If the subagent doesn't pay for itself, say so and remove it. Then write run.md for one payment run.
```

**6. Record your project defence** for milestone 3 ([SUBMITTING.md](../SUBMITTING.md#10-defend-your-project)).

## Testing targets

- The golden set, through the Workflow, compared with step 10
- A Workflow step that fails and retries without settling an invoice twice

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Name three parts of accounts payable, one at a time, and ask me whether each should be code, an agent or a person. Argue for a simpler design than mine, and make me defend mine or change it. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-11.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Twelve questions, written like the exam's: each says how many answers to choose. The first six are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other six stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 11` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Planks from eleven mills

> Maderas Quilaco sells timber near Valdivia, in Chile. Builders send about 90 orders a day, and an AI worker prepares an offer for each one.
>
> Often a size is missing in the yard. Then the worker looks there for another size, or a different wood that would also do. It also asks for the price of the missing size at eleven sawmills, one after the other. Each mill sells every kind of wood. Its system answers at once, with a price or with "no". A question costs nothing.
>
> All orders take their wood from the same yard. When an offer is ready, its planks are reserved, and the next order can't have them.
>
> Two developers built the worker. They run no servers of their own, and they don't want to start.
>
> **Constraints**
>
> 1. The owner wants the lowest price of all the mills, and a record of each reply.
> 2. Builders who order first are served first.
> 3. Each order has its own limit of $0.30 for the model.
> 4. The mills' data is public, and the tools may run in any cloud.

**1.** Who should decide which mill the worker asks next? *Choose one.*

- **A.** Code, which picks the mill from the kind of wood
- **B.** A clerk, who picks from a list that the model makes
- **C.** The model, up to a turn limit that is set in code
- **D.** Code, which asks all the mills in the same order

**2.** Forty orders are waiting when the worker starts in the morning. How should it take them? *Choose one.*

- **A.** In groups by kind of wood, with the groups side by side
- **B.** One after another, in the order in which they arrived
- **C.** One after another, with the largest orders at the front
- **D.** All side by side, with one run for each of the orders

**3.** Where should the worker run? *Choose one.*

- **A.** On the Agent SDK, inside a service that the firm runs
- **B.** On a hosted runtime, with one session for each day
- **C.** In a hosted loop, with the tools in the firm's own sandbox
- **D.** On a hosted runtime, with one session for each order

#### Case 2: Reasons in a letter

> Rosses Home Insurance, in Sligo, Ireland, sends about 120 claim letters a day. A letter says what is paid, what is not paid, and why.
>
> A main agent writes the letters. For each claim it asks a subagent, the policy reader, about the customer's policy. The reader opens the policy, which is six pages long, and hands back a summary in one line. Often the reason for an amount rests on a few exact words in an exception. The main agent can't know which words matter until it sees them beside the claim.
>
> A claim has between 3 and 40 documents. The main agent opens one document in each turn. It has a turn limit of 25.
>
> **Constraints**
>
> 1. The model writes the whole letter. It copies the amounts from the claims system, which the clerks can't open.
> 2. Each reason must agree with the wording of the customer's policy.
> 3. A run has a budget of $2. A normal letter costs about $0.20.
> 4. Before a letter leaves, one of four clerks compares its reasons with the customer's policy, and sends a wrong letter back.

**4.** The clerks sent back several letters without an important exception. The reader had opened the right policy each time. What should change? *Choose one.*

- **A.** Let a second reader sum up the policy, and compare the two
- **B.** Let the main agent open the policy, and drop the reader
- **C.** Let the reader run on a larger model, with the same brief
- **D.** Let the reader answer in fixed fields that code can check

**5.** What else should check each letter before it is sent? *Choose one.*

- **A.** Code, which compares the letter's amounts with the claims system
- **B.** A second agent, which gets the letter and the main agent's notes
- **C.** A second agent, which gets the letter and opens the policy itself
- **D.** A second clerk, who reads the letter with the policy open

**6.** Most runs end well. A few end with `error_max_turns` and no letter. What should the team do? *Choose one.*

- **A.** Remove the turn limit, and let the budget stop a bad run
- **B.** Raise the turn limit to 60, and keep the same budget
- **C.** Keep the turn limit, and start each such claim once more
- **D.** Keep the turn limit, and stop any tool call that repeats

#### Single questions

**7.** A team splits its document-review agent into an orchestrator and five subagents. On the golden set, accuracy rises from 85 to 93 percent, and the cost of a document rises fourfold. The client accepts the new cost. What should the team do next? *Choose one.*

- **A.** Keep all five, as the split has shown on the golden set that it is worth its cost.
- **B.** Move all five to a smaller model, so that the split costs about as much as one agent.
- **C.** Add a sixth subagent that checks the other five, as each split has raised accuracy.
- **D.** Fold in one subagent at a time, and keep a subagent only if the score falls without it.

**8.** A research orchestrator's subagents each return their full working transcripts. After a few subagents, the orchestrator's context is full, and its final report drops findings. What should the subagents return? *Choose one.*

- **A.** The full transcript, but compressed, so that the orchestrator can rebuild the details when needed.
- **B.** The transcript of only the last five turns, since that is where the subagent's conclusions are.
- **C.** Nothing, while writing their findings to a shared file the orchestrator reads only at the very end.
- **D.** A short answer in a fixed form, which code can test against what the subagent's own tools returned.

**9.** In a claims system, a triage agent passes a disputed claim to a review agent, which passes it back as "needs triage", over and over until the budget runs out. What is the right diagnosis and fix? *Choose one.*

- **A.** Find where the loop began and give that hand-off one owner and a stop, in code.
- **B.** Merge both agents into one larger agent, so there is nobody else to hand the claim back to.
- **C.** Give both agents a larger budget, so that one of them eventually resolves the claim on its own after enough rounds.
- **D.** Ask both agents in their prompts to try not to send claims back to the other agent.

**10.** You run two Code tab sessions on one repository at once: one builds the orchestrator, the other a subagent's tools. Both need the git-ignored `.env` file. Which two steps keep them apart and both working? *Choose two.*

- **A.** Run both in the same folder, giving each a different branch name in its first prompt.
- **B.** Commit `.env`, so every worktree gets it from Git like any other file.
- **C.** List `.env` in `.worktreeinclude`, so each new worktree gets a copy.
- **D.** Turn on a worktree for each session, so each one edits its own checkout.

**11.** A payment run built as an agent costs $0.40 per invoice, and 98 of 100 golden-set invoices come out right. A version with fixed steps in code and one model call costs $0.03, and 90 of 100 come out right. The same checks find every wrong invoice, and a clerk then corrects it for $6. Which version should the team run? *Choose one.*

- **A.** The agent, as the clerk has much less to correct.
- **B.** The fixed version, as it costs less than a tenth as much per invoice.
- **C.** The fixed version, with a clerk who also reads the invoices that passed.
- **D.** The agent, on a smaller model, as its price then comes close to the fixed version's.

**12.** A payment Workflow hands each exception to an agent with only the invoice text. The agent finds the company by searching for the supplier's name, and once picked the wrong company. What should the handoff carry? *Choose one.*

- **A.** The tenant envelope and the case id, so the agent's tools are scoped to that company from the start.
- **B.** The supplier's name in bold at the top, so the agent searches for the exact name and not a near match.
- **C.** A list of all companies that buy from the supplier, so the agent can pick the most likely of them.
- **D.** A rule in the agent's prompt to ask a person whenever more than one company matches a supplier's name.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. D.** Every mill must be asked (constraint 1), and a reply is only a price or a "no". So nothing in a reply can change the next step, and the steps are known before the run. (A) is a good route when each kind of wood has its own mill. Here all of them sell every kind, and the lowest price may be at any of them. (B) is right when a wrong choice is costly and no check catches it. Here every question is free, and all of them must be asked. (C) is right when a reply can change the next question, for example when it names another mill. Here it could only leave out a mill that the owner wants to be asked. *Domain 1, Architecture and Runtime Selection. Read:* [27.1 Workflow or agent: "What do the guide's three tests decide?"](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-or-agent/#what-do-the-guides-three-tests-decide)

**2. B.** The orders share one yard, so each offer changes what the next order can have. The first builder must also get the first choice (constraint 2). (A) looks safe, but a replacement can be another kind of wood, so two groups can still want the same planks. (C) avoids double promises, but it breaks the rule about who is served first. (D) is faster, and it is right for jobs that don't depend on each other. Here two runs can promise the same planks. *Domain 1, Architecture and Runtime Selection. Read:* [27.2 Workflow patterns: "Which steps can run side by side?"](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-patterns/#which-steps-can-run-side-by-side)

**3. D.** No step needs the firm's code between two model calls, and the developers want no servers. A hosted budget caps one session, so one session for each order gives each order its limit (constraint 3). (A) gives control between model calls. Nothing here needs that control, and the firm would have a service to keep running. (B) needs fewer sessions, but the budget then covers all 90 orders together. (C) is right only if the tools must run on machines that the firm controls. Here they may run in any cloud (constraint 4). *Domain 1, Architecture and Runtime Selection. Read:* [27.5 Where it runs: "What does each place cost, and when is a hosted runtime still the fair choice?"](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/where-it-runs/#what-does-each-place-cost-and-when-is-a-hosted-runtime-still-the-fair-choice)

**4. B.** The main agent must see the exact words beside the claim before it knows which ones matter. Six pages fit easily in its own window, so this part should not be split off. (A) compares two short summaries, and the same words can be missing from both. (C) may write a better line, but one line still can't hold every exception. (D) is the usual cure when the parent needs only a few known values. Here nobody can name the field in advance. *Domain 1, Agent Pattern Diagnosis. Read:* [27.6 Diagnosing a misbehaving agent: "When is a pattern missing, and when is it misapplied?"](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/diagnosing-a-misbehaving-agent/#when-is-a-pattern-missing-and-when-is-it-misapplied)

**5. A.** The model types the amounts, and the clerks can't see the right ones (constraint 1). So a wrong amount would pass today. Code can compare two numbers in every letter. (B) is cheaper, but it checks the main agent's story against the main agent's story. (C) is an independent check, and it is right when nobody has compared the reasons with the policy. Here a clerk does that for each letter (constraint 4). (D) does the first clerk's work again, and a second clerk can't open the claims system either. *Domain 1, Architecture and Runtime Selection. Read:* [27.4 What a subagent gets, and what it hands back: "When is a separate checker independent?"](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/what-a-subagent-gets/#when-is-a-separate-checker-independent)

**6. B.** A claim can have 40 documents, and each one takes a turn. The limit of 25 is a good pattern with the wrong value, and the budget still stops a run that goes wrong (constraint 3). (A) lets a run that is stuck spend ten times the price of a normal letter before it stops. (C) reads the first documents again, and stops at the same place. (D) is the cure for a loop that asks the same thing again and again. Here every turn opens a new document. *Domain 1, Agent Pattern Diagnosis. Read:* [27.6 Diagnosing a misbehaving agent: "When is a pattern missing, and when is it misapplied?"](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/diagnosing-a-misbehaving-agent/#when-is-a-pattern-missing-and-when-is-it-misapplied)

**7. D.** The score belongs to the whole split, so nobody knows yet which subagents earn it. Fold in one at a time and run the golden set again: a part that changes nothing is only cost. (A) the measurement covers the five together, and some of them may add nothing; (B) changes every part at once, before anyone knows which parts matter; (C) adds more cost before anyone knows what the present five are worth. *Domain 1, Architecture and Runtime Selection. Read:* [27.3 An orchestrator and its subagents](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/an-orchestrator-and-its-subagents/)

**8. D.** Ask a subagent for a short answer, in a form code can test against its own tool results. (A) still sends far more than the orchestrator needs to decide; (B) cuts on position, not on what the orchestrator needs; (C) hides findings from the steps that need them, with no check on what was found. *Domain 6, Context Management for Long-Running Sessions. Read:* [27.4 What a subagent gets, and what it hands back](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/what-a-subagent-gets/)

**9. A.** Name the failure, find where it began, then find the step with no owner or the wrong value, and correct it in code. (B) hides the missing owner instead of naming it; (C) feeds the loop instead of breaking it; (D) leaves the cycle to the models' discretion. *Domain 1, Agent Pattern Diagnosis. Read:* [27.6 Diagnosing a misbehaving agent](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/diagnosing-a-misbehaving-agent/)

**10. C, D.** Each worktree is a separate checkout under `.claude/worktrees/`; git-ignored files are not copied unless `.worktreeinclude` lists them. Checked against Anthropic's docs in December 2026. (A) one folder is one checkout, so both still edit the same files; (B) puts secrets into Git history. *Domain 3, Claude Code Operation. Read:* [12.6 Many sessions at once: a coordinator, threads and side chats](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/many-sessions/)

**11. A.** Count the cost of a finished invoice, with the corrections. The agent costs $0.40 + 2 percent of $6 = $0.52. The fixed version costs $0.03 + 10 percent of $6 = $0.63. (B) is right when a wrong invoice costs little to correct, but here the clerk's time is most of the cost; (C) pays for more of the clerk's time, although the checks already find every wrong invoice; (D) may be worth a test, but nobody has measured how many invoices a smaller model gets right. *Domain 5, Cost Diagnosis and Optimization. Read:* [31.10 Build it in order, and count the cost](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/build-it-in-order-and-count-the-cost/)

**12. A.** An exception goes over with its tenant envelope (company, user, request id) and its case id, so the agent never has to guess whose work it is. (B) any search by name can match the wrong company; (C) handing over other companies' names widens what the agent can reach; (D) asking helps only when two matches are seen, and the wrong company can be the only match. *Domain 1, Agent Pattern Diagnosis. Read:* [27.4 What a subagent gets, and what it hands back](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/what-a-subagent-gets/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-11-workflows-agents-subagents/` and pushed to your fork
- [ ] No secrets are committed
- [ ] NOTES.md has your table of rule, Workflow, agent and subagent, with reasons
- [ ] Exact matches are settled by code, and only exceptions reach the agent
- [ ] `eval-report.md` compares the two shapes on accuracy, cost and time
- [ ] Tenant isolation: every Workflow run and subagent call carries the tenant envelope, and the cross-tenant suite passes
- [ ] `run.md` and `trace.png` show one payment run, with the Workflow's steps and the agent's session
- [ ] **Project defence** recorded and linked in NOTES.md (milestone 3)
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-11-done` and pushed

## References

- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [Chapter 27. Agent Architecture: Workflows, Agents and Subagents](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/)

---

← [Step 10: Context Engineering for Long Runs](../step-10-context-engineering/) · [Roadmap](../README.md#roadmap) · [Step 12: The Action Layer](../step-12-action-layer/) →
