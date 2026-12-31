# Step 04: The Same Worker on the Claude Agent SDK

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 04` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

Now you hand the loop to a library. In this step you run the same AP worker on the Claude Agent SDK and map every line of your step 3 loop to where the SDK does it, does it differently or leaves it to you. You give the worker its first action that needs a person, proposing that an invoice is ready to pay, and gate it two ways: a permission callback that answers at once, and an approval that pauses the run and resumes it when the person answers. This step ends the first milestone.

> 🏬 **Stockroom's ask:** Stockroom doesn't want to maintain its own agent runtime forever. Show what an SDK takes over, what it decides for us by default, and that nothing reaches "ready to pay" without a person.

> 🎓 **In a class?** This step is part of **class 3 of 20**. Open the [class 3 workspace](../docs/classes/class-03.md) for the day's plan and prompts. In class: instructions 1 to 5. At home: instructions 6 to 8, the run evidence, the practice questions and `NOTES.md`. Record defence 1 at home, then submit milestone 1. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [22.1 What does a library take over from my loop?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/from-your-loop-to-a-library/). The ladder from your own loop to an SDK and a hosted runtime.
- [22.2 Where did each line of my loop go?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/the-map/). The mapping table you fill in for your own code.
- [22.3 What does an SDK tell me about a run?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/one-run-start-to-finish/). The four things to collect about every run.
- [22.5 Who decides whether a tool may run?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/who-may-run-a-tool/). A permission callback, and an approval that hands the call back to resume later.
- [22.6 What ends a run, and is its answer good enough?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/what-counts-as-done/). A limit only stops a run; an acceptance check says its answer may be handed over.
- [22.9 What does an SDK still leave to me?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/what-an-sdk-still-leaves-to-you/). The runtime it leaves you.

**Official docs:**

- [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview) and [TypeScript reference](https://code.claude.com/docs/en/agent-sdk/typescript).
- [Permissions](https://code.claude.com/docs/en/agent-sdk/permissions) and [User input and approvals](https://code.claude.com/docs/en/agent-sdk/user-input).
- [MCP in the SDK](https://code.claude.com/docs/en/agent-sdk/mcp) and [Sessions](https://code.claude.com/docs/en/agent-sdk/sessions).
- [Hooks](https://code.claude.com/docs/en/agent-sdk/hooks) and [Observability](https://code.claude.com/docs/en/agent-sdk/observability).

## Why this step matters

Every SDK chooses defaults for you: which built-in tools are on, where sessions are saved, where traces go, what it may spend. A worker for a paying client can't run on defaults you haven't read. Mapping your own loop to the SDK is how you find them.

## Why this technology in an AI Worker: the Claude Agent SDK

- **What it is.** Anthropic's library that runs the agent loop for you, with the same harness as Claude Code: tools, permissions, hooks, sessions and subagents.
- **Why an AI Worker uses it.** It removes the loop code you would otherwise maintain, and adds tested permission, approval and session handling.
- **What it solves.** Less code to own, and a standard place for the rules about who may run which tool.
- **Alternatives.** Your own loop (steps 1 to 3), Claude Managed Agents (step 5), or OpenAI's Agents SDK (an optional port below).

## What you will learn

- Run the worker on the Agent SDK, with your MCP connector and only the tools it needs
- Turn off every built-in tool the job doesn't need
- Map each line of your loop to the SDK in a table
- Gate a tool with a permission callback, and with an approval that pauses and resumes a run
- Add an acceptance check that decides whether a run's answer may be handed over
- Make your own design call (what counts as done), defend it against Claude's challenge, and record who decided what

## What you will build

`step-04-agent-sdk/worker/` runs the triage on the Claude Agent SDK, against the step 3 connector (copied and renamed `lsiw-step-04-connector`). A new tool, `propose_ready_to_pay`, records a proposal that an invoice can be paid. It never pays: in this step a proposal is a row in a local `approvals.csv`. A permission callback refuses it for any invoice that isn't a full match. For the rest, the run pauses, prints the proposal, and resumes when you approve or reject it on the command line. An acceptance check refuses to hand over a triage that lists an invoice twice or skips one.

## Key concepts

- **Harness**: The code around the model that runs tools, enforces permissions and keeps the session.
- **Permission callback**: A function the SDK asks before each tool call, which answers allow or deny at once.
- **Approval that resumes**: A tool call handed back to a person, with the run paused until their answer arrives.
- **Acceptance check**: A check on the final answer, separate from the limits that only stop a run.
- **The map**: Your table of where each line of your own loop went.

## Outline

1. From your loop to a library
2. The SDK's defaults, read and changed
3. Your connector in the SDK
4. The map
5. A permission callback
6. An approval that pauses and resumes
7. What counts as done

## Prerequisites

- [Step 3](../step-03-connector-as-hands/)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 3 code.**

```text
Copy my step-03 code into step-04-agent-sdk/, skipping README.md, NOTES.md, run.md, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the connector Worker to lsiw-step-04-connector, create a Neon branch step-04 from step-03 and point the connector at it. Run npm install and all tests.
```

**2. Read the defaults and fill in the map.**

```text
Read the Agent SDK overview, TypeScript reference and permissions docs. List every default that matters for an unattended worker: built-in tools, permission mode, where sessions and traces are saved, and any spending or turn limits. Then make a table in NOTES.md with one row per part of my step 3 loop and where the SDK does it, does it differently, or leaves it to me, as in book lesson 22.2. Wait for my approval before changing code.
```

**3. Run the worker on the SDK.**

```text
Rewrite the worker on the Claude Agent SDK. Turn off every built-in tool, allow only my connector's four read-only tools, keep a turn limit and my dollar cap, and keep the OpenTelemetry trace with the run's session id and request ids. Run the triage for Karachi Foods and compare its result, cost and trace with step 3's.
```

**4. Add a gated action.**

```text
Add a local tool, propose_ready_to_pay, that appends a proposal row (invoice, company, reason, run id, time) to approvals.csv and never pays anything. Gate it two ways: a permission callback that denies it unless the invoice is a full three-way match, and, for allowed calls, an approval that pauses the run, shows me the proposal on the command line, and resumes with my answer. Add tests for allow, deny, approve and reject.
```

**5. Your design call: what counts as done.** The rail: no triage reaches a person until your own code has checked it. Yours: what the check demands. Nothing skipped and nothing listed twice is the minimum. Decide what else (a reason on every mismatch? amounts that add up? a cost ceiling?) and what happens to a triage that fails. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-04: design call`) before you ask Claude, so your history shows you decided first ([how](../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on what counts as done in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what happens to a triage my check rejects at 2 a.m., when nobody is watching, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**6. Build the acceptance check.**

```text
Add the acceptance check from my design call. At least, it refuses to hand over a triage that skips an open invoice or lists one twice, and records why. Then run the whole flow once for each company, approve one proposal and reject one, and write run.md for the Karachi Foods run.
```

**7. Optional: port to OpenAI.** Ask Claude to run the same worker on the OpenAI Agents SDK, with the same tools and the same approval, and to add a column for it to your map.

**8. Record your project defence** for milestone 1 ([SUBMITTING.md](../SUBMITTING.md#10-defend-your-project)).

## Testing targets

- Tests for the permission callback, the approval and the acceptance check
- One real run per company on the Agent SDK

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Pick five lines from my hand-written loop, one at a time, and ask me where each one went in the SDK. Then ask me what I still have to do myself, and why. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-04.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Thirteen questions, written like the exam's: each says how many answers to choose. The first seven are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other six stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 4` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Roses on the evening plane

> Flores Quitasol grows roses near Rionegro in Colombia and sells them to shops in Madrid and Miami. Every day a worker on the Claude Agent SDK finds a flight for each of about 22 orders. It books the space with `reserve_space`, a tool in the team's own program. An airline's offer is gone after about ten minutes.
>
> Planes leave until ten in the evening, and the price often falls in the afternoon. Roses that miss their day are thrown away.
>
> When a run ends, code reads the bookings from the airline. It checks that every order has one flight, that the boxes fit, and that each price is within the limit. This check has found every mistake so far.
>
> **Constraints**
>
> 1. A flight may cost 3 dollars a kilo at most, and nobody may approve an exception. Below that, Inés from sales decides on each booking, because some shops can take a later plane and others can't. She answers within two minutes, until the last plane.
> 2. A hook writes each booking into a sheet. The sales office uses the sheet once a month to count flights. The airline's own list has the same bookings.

**1.** The model calls `reserve_space` for a flight at 2.60 dollars a kilo. What should decide if this call may run? *Choose one.*

- **A.** The allow list, as code checks every booking after the run
- **B.** An approval, which pauses the run until Inés has answered
- **C.** A permission callback, which checks the price in code
- **D.** The system prompt, which tells the model to choose well

**2.** One afternoon, the hook can't open the sheet and throws an error. What should happen to the booking that was about to run? *Choose one.*

- **A.** It is blocked, and so is every booking until the sheet is back
- **B.** It runs, and the missing line is added to the sheet later
- **C.** It runs, and the model is asked to remember the line for the sheet
- **D.** It runs, and the run then stops, so that no other line is missing

**3.** At noon, a call to `reserve_space` is refused because the offer costs 3.40 dollars a kilo. What should the message to the model say? *Choose one.*

- **A.** Above 3 dollars a kilo. Look for a later flight today, and check its price.
- **B.** Above 3 dollars a kilo. Ask Inés in sales to approve this price.
- **C.** Above 3 dollars a kilo. Leave this order out, and go on with the next.
- **D.** This booking is not allowed. Go on with your work.

**4.** The SDK reports that today's run was stopped by its turn limit. The check after the run found no mistake. What should the team do with today's bookings? *Choose one.*

- **A.** Use them as they stand, and look into the turn limit later
- **B.** Let a person go through all the orders before the planes leave
- **C.** Run the worker again for all the orders, with more turns
- **D.** Resume the run with more turns, until it ends by itself

#### Case 2: Letters from the tax office

> Contas do Sado is a firm of accountants in Setúbal, Portugal. The tax office sends its clients letters on paper. An assistant scans them each morning into a new folder on the firm's server. A worker on the Claude Agent SDK runs on this server. For each scan, code starts a run and gives it the path of the file. The run writes a draft answer. The client's figures come from the firm's MCP server.
>
> The drafts are not kept, because the partners change them a lot. Code checks each draft for the tax number, the sums and the deadline. In the last quarter, a draft failed this check 40 times. In 38 of these cases, the scan was too pale to read, and a second try only gave another wrong number.
>
> **Constraints**
>
> 1. The tax office may ask, for ten years, what the worker read and what it wrote. The firm must be able to show it.
> 2. Client data may go to the model, but to no other outside service. On the firm's server, only the partners may open it.
> 3. The worker sends nothing. A partner sends each answer.

**5.** The team sets up tracing before the first real letter. Where should the traces go, and what should they hold? *Choose one.*

- **A.** To a store on the firm's server, with steps and times only
- **B.** To the tracing service of an outside firm, with steps and times only
- **C.** To the tracing service of an outside firm, with steps, data and answers
- **D.** To a store on the firm's server, with steps, data and answers

**6.** What should happen to a draft that fails the code's check? *Choose one.*

- **A.** A person gets the paper letter, together with the message of the check
- **B.** The run starts again for this letter, with a higher effort
- **C.** The model gets the check's message, and corrects its draft
- **D.** A partner gets the draft, in the same list as the others

**7.** Which of the SDK's built-in tools should this worker have? *Choose one.*

- **A.** The tools that read files and run commands
- **B.** All, with a callback that checks each call
- **C.** The tool that reads files, and no other
- **D.** None, as it has the MCP server

#### Single questions

**8.** Before Claude touches the SDK worker, you want it to read the code, list which files the new approval hook would change, and wait for your agreement. Which Code tab permission mode fits this first pass? *Choose one.*

- **A.** Auto mode, which has a background classifier check every action before it is allowed to run.
- **B.** Manual mode, which asks before each edit, so you can refuse any change you do not want.
- **C.** Plan mode, which explores the code and proposes a plan without editing any source files.
- **D.** Accept edits mode, which makes the file changes and shows you each diff once it is done.

**9.** A notary's worker on the Claude Agent SDK answers one question per run, and no run is ever continued. A review finds a file for each run in the server's home folder, with the whole conversation and the clients' data in plain text. The firm keeps its records in another system. What should the team do? *Choose one.*

- **A.** Let a nightly job delete each of these files when it is 30 days old.
- **B.** Encrypt the folder, so that only the worker's own account can read it.
- **C.** Move the files to the firm's trace store, where fewer people have access.
- **D.** Turn the session files off, and keep no conversation after a run.

**10.** An Agent SDK worker behaves differently in CI than on the developer's laptop. On the laptop it picks up a personal settings file and a CLAUDE.md from the home folder; in CI there are none. What should the team do? *Choose one.*

- **A.** Set every option that loads files from the machine to empty, and give each environment its own configuration.
- **B.** Copy the developer's personal files into the CI image, so both environments load the same set of files.
- **C.** Run the worker in CI with a stronger model, so it no longer depends on the extra guidance the personal files were giving it.
- **D.** Commit the home-folder files to the repository, so every developer loads the same personal settings too.

**11.** A hotel group's worker has a permission callback that refuses any refund above 100 euros. Its tests pass. Last week a refund of 400 euros went out, and the log shows that the callback was never asked. In the settings, the refund tool stands on the SDK's allow list, next to four read-only tools. What should the team change? *Choose one.*

- **A.** Make the callback refuse every tool that it doesn't know, as well as large refunds.
- **B.** Take the refund tool off the allow list, so that each call to it reaches the callback.
- **C.** Write the limit of 100 euros into the tool's description, where the model reads it.
- **D.** Add a hook that writes each refund to a log, so that a person sees it on the same day.

**12.** A team moved its worker from a hand-written loop to an agent SDK. Which TWO jobs does the SDK still leave to the team? *Choose two.*

- **A.** Calling the model again after each tool result, until the stop reason says it is done.
- **B.** Sending each tool's result back to the model, matched to the id of its call.
- **C.** Deciding where the run's traces go, and what may leave the company in them.
- **D.** Deciding what the worker's process inherits, such as environment variables and files.

**13.** A team moved its AP worker from a hand-written loop to an agent SDK. A month later nobody can say whether the old loop's $2 cost cap still applies. What should they have made during the move? *Choose one.*

- **A.** A table that maps each line of the old loop to its new home, and flags any line left with no home.
- **B.** A copy of the old loop kept running beside the SDK version, so the two can be compared at any time.
- **C.** A note in the README saying the SDK handles limits, so readers know where to look for each setting.
- **D.** A test that the SDK version gives the same answers as the old loop on the last week of invoices.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. B.** Below the limit, Inés weighs which shop can take a later plane, and code doesn't know that (constraint 1). She answers in two minutes, so the offer is still there. (A) lets a booking through first. The check after the run looks at flights, boxes and prices, and not at what Inés would have decided. (C) is right when a fixed rule settles the call. The price is within the limit here, but the limit is only the first half of the rule. (D) helps the model to choose well, but a sentence in a prompt can't stop a call. *Domain 1, Agent SDK Construction and Hooks. Read:* [22.5 Who decides whether a tool may run?: "When should the run hand the call back?"](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/who-may-run-a-tool/#when-should-the-run-hand-the-call-back)

**2. B.** The sheet only counts flights, and the airline has the same data (constraint 2). A blocked booking can cost a load of roses. (A) is right for a hook that guards a rule or keeps a record that must exist. This hook does neither. (C) gives the job to the model, which may forget it. Code can copy the line from the airline's list. (D) keeps the sheet nearly complete, but the orders that are still open get no flight. Code can copy missing lines from the airline's list. *Domain 1, Agent SDK Construction and Hooks. Read:* [22.5 Who decides whether a tool may run?: "Which three defaults should you say out loud?"](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/who-may-run-a-tool/#which-three-defaults-should-you-say-out-loud)

**3. A.** More planes leave until ten, and the price often falls after noon. The message says what was wrong and names the step that can still save the order. (B) is good advice where a person can make an exception. Here nobody can (constraint 1). (C) is right when no other flight can come. At noon, it gives up on roses that can still fly. (D) hides the reason, so the model may try the same offer again or look in the wrong place. *Domain 1, Agent SDK Construction and Hooks. Read:* [22.9 What does an SDK still leave to me?: "What is harness engineering?"](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/what-an-sdk-still-leaves-to-you/#what-is-harness-engineering)

**4. A.** The limit says only that the run was stopped. The check compares the airline's bookings with every order, and that is what shows that the work is done. (B) is a fair choice when the check is weak. This one covers each point, and it has missed nothing so far. (C) is right when nothing has tested the result. Here it could book a second flight for orders that have one. (D) helps when some work is still open. The check shows that no order is without a flight. *Domain 4, Failure-Mode Diagnosis. Read:* [22.6 What ends a run, and is its answer good enough?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/what-counts-as-done/)

**5. D.** The firm must show later what was read and written (constraint 1), and nothing else keeps the drafts. The data stays on its own server (constraint 2). (A) is the careful default, since a trace is one more copy of private data. Here the firm could not answer the tax office. (B) keeps the client data inside, but it proves only that some steps ran. (C) could answer the tax office, but it gives client data to one more service. *Domain 2, Application Boundary and Surface Behavior. Read:* [22.8 Where do traces go?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/where-traces-go/)

**6. A.** In 38 of 40 cases, the scan itself could not be read. The model can't correct what it can't see, but a person can look at the paper. (B) gives the model more time to think about the same pale scan. (C) is a good first step when the model made a slip. Here it led to another wrong number. (D) hides the failure, and the partner may trust a wrong number. *Domain 1, Agent SDK Construction and Hooks. Read:* [22.6 What ends a run, and is its answer good enough?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/what-counts-as-done/)

**7. C.** The scans are files in a folder, and the MCP server has only the figures. Reading files is the one built-in tool that this job needs. (A) adds a shell, which no step of the job uses. A sentence hidden in a letter could try to use it. (B) puts a guard in front of tools that nobody needs. A tool that is off can't be called at all. (D) is right for a worker that gets everything through its connector. This one gets a path, and it could not open the letter. *Domain 1, Agent SDK Construction and Hooks. Read:* [22.4 Which tools can the worker see, and where does each call run?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/tools-and-where-each-call-runs/)

**8. C.** Plan mode reads and proposes but does not edit source; you change mode once the plan is agreed. Checked against Anthropic's docs in December 2026. (A) the classifier lets safe edits through with no plan for you to agree; (B) it starts editing at once; you judge single changes, not a plan; (D) it edits files before you have agreed to anything. *Domain 3, Claude Code Operation. Read:* [12.3 Permissions, and plan before you act](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/permissions-and-plan/)

**9. D.** The SDK writes these files so that a run can be continued later, and here no run ever is. A copy that nobody needs is best not written. (A) fits files that are needed for some weeks, but here it only leaves 30 days of client data on the disk; (B) protects files that must exist, and these have no use; (C) keeps one more copy of data that the firm already has in another system. *Domain 1, Agent SDK Construction and Hooks. Read:* [22.7 Where does the conversation live?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/where-the-conversation-lives/)

**10. A.** Let each run read only the configuration written for it, and set every default that loads files to empty. (B) spreads one person's settings to every run, and they will drift again; (C) changes the model to hide a configuration difference; (D) makes personal files part of the product without review of what they set. *Domain 2, Configuration and SDLC Integration. Read:* [30.5 Configuration that travels](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/configuration-that-travels/)

**11. B.** A tool on the allow list runs without asking, so the rule in the callback never sees it. Only tools that change nothing belong on that list. (A) is a good rule for a callback, but it changes nothing while this one isn't asked; (C) helps the model to choose, but it can't stop a call; (D) shows a wrong refund after the money has gone. *Domain 7, Deterministic Guardrails and Least Privilege. Read:* [22.5 Who decides whether a tool may run?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/who-may-run-a-tool/)

**12. C, D.** An SDK runs the loop, not your runtime: what the process inherits, where files and traces go, spend and upgrades stay yours. (A) the loop itself is exactly what an SDK takes over; (B) the SDK now runs the loop, including returning results with their ids. *Domain 1, Agent SDK Construction and Hooks. Read:* [22.9 What does an SDK still leave to me?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/what-an-sdk-still-leaves-to-you/)

**13. A.** The map records where every line of your own loop went: an SDK option, a hook, a callback or your own code. A line with no home, such as the cap, then shows. (B) running two versions doubles the cost and still doesn't say where the cap lives; (C) assumes the SDK took over a limit it may not enforce; (D) the same answers on ordinary invoices say nothing about a limit that matters only on a runaway run. *Domain 1, Agent SDK Construction and Hooks. Read:* [22.2 Where did each line of my loop go?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/the-map/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-04-agent-sdk/` and pushed to your fork
- [ ] No secrets are committed
- [ ] Every built-in tool the job doesn't need is off, and NOTES.md lists each default you changed
- [ ] NOTES.md has your map: every part of your loop and where the SDK put it
- [ ] `propose_ready_to_pay` is denied for any invoice that isn't a full match, and allowed calls wait for your approval
- [ ] `run.md` and `trace.png` show one run with one approval and one rejection
- [ ] **Project defence** recorded and linked in NOTES.md (milestone 1)
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-04-done` and pushed

## References

- [Chapter 22. Agent SDKs](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/)
- [Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview)

---

← [Step 03: The Connector as the Worker's Hands](../step-03-connector-as-hands/) · [Roadmap](../README.md#roadmap) · [Step 05: A Hosted Worker on Claude Managed Agents](../step-05-hosted-worker/) →
