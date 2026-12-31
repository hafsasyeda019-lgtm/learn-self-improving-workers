# Step 05: A Hosted Worker on Claude Managed Agents

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 05` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

The worker leaves your laptop. In this step you move the AP worker to Claude Managed Agents, where Anthropic runs the loop, the tools and a sandbox for each session, and you keep everything that is still yours: what the agent is, where its sandbox may reach, which tools run without asking, and how much a run may spend. You keep the agent and its environment as reviewed files, applied with a plan and a lock file, so no change reaches the worker without going through git.

> 🏬 **Stockroom's ask:** Stockroom can't run its customers' work on an engineer's laptop. Host the worker, cap every run at a few cents, and make every change to it something a reviewer can read in a pull request.

> 🎓 **In a class?** This step is part of **class 4 of 20**. Open the [class 4 workspace](../docs/classes/class-04.md) for the day's plan and prompts. In class: instructions 1 to 5. At home: instruction 6, the run evidence, the practice questions and `NOTES.md`. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [23.1 What moves when the worker leaves my laptop?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/the-worker-leaves-the-laptop/). What moves, and what stays yours.
- [23.2 What is a hosted worker made of?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/four-resources/). The agent, the environment, the session and its events.
- [23.3 Why did the session go quiet?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/reading-a-session/). Reading a session's stop reasons from its events.
- [23.4 How do I change the worker so that every change is reviewed?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/resources-as-code/). Resources as files, applied with a plan and a lock file.
- [23.5 What stops a run from spending too much?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/a-budget-on-every-run/). A dollar cap on every session.
- [23.7 Where can the worker send data?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/the-sandbox-and-its-network/). A sandbox with a network allow list, where every host is a whole open door.
- [23.8 Which tools may run without asking?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/permission-policies/). Allow, ask and decide, per tool.

**Optional viewing** (Anthropic describing its own product, so read its claims as Anthropic's):

- [Claude Managed Agents and the evolution of agentic surfaces](https://www.youtube.com/watch?v=K0X9QDRkIdg) (Gagan Bhat and Isabella Kai He of Anthropic, AI Engineer, 31 minutes), with the write-up [Scaling Managed Agents: decoupling the brain from the hands](https://www.anthropic.com/engineering/managed-agents). Why Anthropic moved from the Messages API and the Agent SDK to a hosted runtime, the agent, environment and session from 23.2, and the session's events from 23.3. It also shows features this step doesn't use (memory, outcomes, scheduled agents); build what the step asks.
- [Claude Managed Agents on Cloudflare Sandboxes](https://blog.cloudflare.com/claude-managed-agents/) (Cloudflare blog, May 2026). The same brain-and-hands split with the hands on Cloudflare: each session's tools run in a Cloudflare sandbox, with outbound traffic through proxies or Workers that can add credentials and allow only certain endpoints. Useful when a client wants execution on their own cloud account. Optional; this step uses Managed Agents' own environment. Read it as Cloudflare's description of its product.

**Official docs:**

- [Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview) and [quickstart](https://platform.claude.com/docs/en/managed-agents/quickstart).
- [Agent setup](https://platform.claude.com/docs/en/managed-agents/agent-setup), [Environments](https://platform.claude.com/docs/en/managed-agents/environments) and [Sessions](https://platform.claude.com/docs/en/managed-agents/sessions).
- [Budgets](https://platform.claude.com/docs/en/managed-agents/budgets) and [Permission policies](https://platform.claude.com/docs/en/managed-agents/permission-policies).
- [MCP connector in Managed Agents](https://platform.claude.com/docs/en/managed-agents/mcp-connector) and [Events and streaming](https://platform.claude.com/docs/en/managed-agents/events-and-streaming).

## Why this step matters

A hosted runtime takes the loop off your hands, but not the responsibility. Every host on the sandbox's allow list is a door data can leave by, every tool on "allow" runs with nobody watching, and every change made in a console instead of a reviewed file is a change nobody approved.

## Why this technology in an AI Worker: Claude Managed Agents

- **What it is.** Anthropic's hosted agent service: you define an agent and an environment, and start sessions, each with its own sandbox, while Anthropic runs the loop.
- **Why an AI Worker uses it.** A worker that serves many companies around the clock needs a runtime that scales, isolates each session and keeps an event log, without you running servers for the loop.
- **What it solves.** Hosting, isolation per session, budgets, permission policies and a readable record of every session.
- **Alternatives.** Self-hosting the Agent SDK (step 4) in your own runtime, OpenAI's Agents API, or an open-source runtime (book lesson 23.17 compares them).

## What you will learn

- Define the agent and its environment as files, and apply them with a plan and a lock file
- Give the hosted agent your connector, the skill it needs and nothing else
- Set a dollar budget on every session and a network allow list on the sandbox
- Set a permission policy for each tool
- Read a session's events and say why it stopped
- Make your own design call (what the hosted worker may do alone), defend it against Claude's challenge, and record who decided what

## What you will build

`step-05-hosted-worker/agent/` holds the AP worker as files: `agent.yaml` (model, instructions and tools), `environment.yaml` (the sandbox, with a network allow list of exactly one host, your connector), `policies.yaml` (allow, ask or deny for each tool, as you decide; at least, `propose_ready_to_pay` is never allowed without a person) and a lock file. A small `apply` script shows a plan and refuses to apply a change made outside the files. A `start-session` script starts a session for one company with a budget you set from your step 4 costs, streams its events, and writes the run record. The connector is copied and renamed `lsiw-step-05-connector`.

## Key concepts

- **Agent, environment, session, events**: The four resources of a hosted worker: made once and shared, or one per run.
- **Resources as code**: The agent and its environment kept as files, so every change is reviewed and applied the same way.
- **Session budget**: A dollar cap checked between model calls.
- **Network allow list**: The only hosts a session's sandbox may reach.
- **Permission policy**: Whether each tool is allowed, needs a person, or is decided by your code.

## Outline

1. What moves, and what stays yours
2. The four resources
3. The agent and its environment as files
4. Plan, apply and the lock file
5. One open door
6. A budget on every session
7. Reading a session

## Prerequisites

- [Step 4](../step-04-agent-sdk/)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 4 code.**

```text
Copy my step-04 code into step-05-hosted-worker/, skipping README.md, NOTES.md, run.md, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the connector Worker to lsiw-step-05-connector, create a Neon branch step-05 from step-04 and point the connector at it. Keep the step 4 worker in worker/ for comparison, and create an empty agent/ folder.
```

**2. Your design call: what the hosted worker may do alone.** The rails: your connector is its only MCP server, its network allow list holds only your connector's host, every session has a budget, and propose_ready_to_pay never runs without a person. Yours: for each tool, allow, ask or deny, and the size of a session's budget, worked out from your step 4 costs. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-05: design call`) before you ask Claude, so your history shows you decided first ([how](../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on what the hosted worker may do alone in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me why each tool I set to allow shouldn't be ask instead, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**3. Plan the hosted worker.**

```text
Read the Managed Agents overview, agent setup, environments, sessions, budgets and permission policies docs, and book lessons 23.2 and 23.4. Explain the four resources and which are shared or per run. Then plan agent.yaml, environment.yaml and policies.yaml for my AP worker: my connector as its only MCP server, a network allow list of my connector's host only, the permission for each tool from my design call. Name every resource with the step number. Wait for my approval.
```

**4. Resources as code.**

```text
Write the files and an apply script that prints a plan of what would change, applies it only when I confirm, records the resource ids and versions in a lock file, and refuses if the live resources differ from the lock file (a change made outside the files). Show me the plan before you apply anything.
```

**5. A session with a budget.**

```text
Write start-session: it takes a company, gets the worker's service token for that company, starts a session with the budget from my design call, streams its events into my OpenTelemetry trace, and writes run.md from the events: trigger, company, tools called, the stop reason, cost and ids. Run it for Karachi Foods. Then run it once with a budget too small to finish, and explain from the events alone why the session stopped.
```

**6. Prove the open door.**

```text
Add a test session that asks the worker to fetch a page from a host not on the allow list, and show from the events that the sandbox refused it. Then explain in NOTES.md why every host I add to the allow list is a whole open door, using book lesson 23.7.
```

## Testing targets

- The apply script's plan and its refusal of out-of-band changes
- One finished session, one stopped by its budget, one refused by the allow list

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Ask me what Anthropic runs now and what is still mine. Then ask me what my worker could reach on the internet, and how I checked it. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-05.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Thirteen questions, written like the exam's: each says how many answers to choose. The first seven are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other six stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 5` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Books between the villages

> Red Quilla is a group of 31 public libraries around Cusco in Peru. Its readers write to a hosted worker on Claude Managed Agents, through the group's own website, day and night. The worker answers questions about loans. Its tools come from an MCP server that belongs to the ministry of culture. The group can use this server, but can't change it.
>
> `renew_loan` gives a reader two more weeks. The server refuses it when another reader waits for the book, or after the second renewal. The team has reviewed this tool, and a librarian can undo a renewal with one click. When the server's rules allow a renewal, the reader must get it at once, at any hour.
>
> `order_from_branch` sends a book to another village. A van takes the books at nine each morning.
>
> **Constraints**
>
> 1. A librarian must agree to each order from another branch. The librarians work from seven until six. An order without an answer at six in the evening lapses, and the reader must hear so that evening.
> 2. The agent's files are in git. On a weekend, the person on duty may turn a tool off in the console. This ends on Monday at eight, unless they have changed the file too.
> 3. The sandbox has no command tool, and this will not change.

**1.** Which permission policy should `renew_loan` have? *Choose one.*

- **A.** Decide: the platform judges each call
- **B.** Allow: each call runs at once
- **C.** None: the tool is turned off
- **D.** Ask: a person confirms each call

**2.** At half past five in the evening, a reader asks for a book from another village.

```text
1  in      message     "Can I have this book from Pisac?"
2  status  running
3  out     tool call   order_from_branch   permission: ask
4  status  idle        stop reason: needs action, waiting on event 3
```

It is now eight, and nothing more has happened. What should the website do with this session? *Choose one.*

- **A.** Let it wait, and show the call to a librarian at seven
- **B.** Deny the call now, so that the reader hears it
- **C.** Allow the call now, as the reader has asked for the book
- **D.** Start a new session, as this one has stopped working

**3.** On Monday at ten, the apply script refuses to run. In the console, `renew_loan` was turned off on Sunday, but the file still has it on. The team has another change ready. What should happen first? *Choose one.*

- **A.** Turn the tool off in the file, have it reviewed, and apply
- **B.** Make a new agent from the file, and leave the old one
- **C.** Apply the file over the console, as the file is right
- **D.** Leave the file and the console as they are for this week

**4.** The worker shall now tell readers their exact fine. A tested script works it out from two dates and a table. How should the worker get this number? *Choose one.*

- **A.** From a custom tool that the website's own code carries out
- **B.** From a skill that brings the script into the sandbox
- **C.** From the table in a skill, with the model doing the sum
- **D.** From a new tool on the MCP server, next to the loan tools

#### Case 2: Lunch for 120 schools

> Adom Kitchens cooks lunch for 120 schools in Kumasi, Ghana. Every evening each school sends one line with the number of children for the next day. At night, a worker reads these 120 lines and writes the shopping list for the market.
>
> It also reads the files of the kitchen's scales, which show what is left in the store. These files are 30 GB in all and change every hour. They are on a computer in the kitchen, and the internet line is too slow to upload them. The worker needs only a few lines of them each night, and these lines may go to the model.
>
> The company has two developers. They don't want to look after an agent loop at night.
>
> **Constraints**
>
> 1. There is one shopping list for all schools. Food that is left over from one school is used for another, and the worker decides what can replace what.
> 2. Akosua plans the meals. She changes her two pages of food rules on most days, in a table in the office system. A change counts on the same evening.
> 3. A change to the agent's files goes live on Fridays, after a review.

**5.** Where should this worker run? *Choose one.*

- **A.** The platform runs the loop, and the sandbox is the computer in the kitchen
- **B.** The team's program runs the loop, on a server that the company rents
- **C.** The team's program runs the loop, on the computer in the kitchen
- **D.** The platform runs the loop, and each session gets the platform's sandbox

**6.** How should the work of one night be split into sessions? *Choose one.*

- **A.** One session for each school
- **B.** One session for all the schools
- **C.** One session that stays open all month
- **D.** One session for each part of the city

**7.** How should the food rules reach the worker? *Choose one.*

- **A.** The agent's instructions hold them, and are reviewed
- **B.** A skill in the agent's files holds them, and is reviewed
- **C.** A read-only MCP tool reads them from the office system
- **D.** A developer pastes them into the first message each night

#### Single questions

**8.** A developer sets up a hosted worker and, to save time, writes the operations manager's API token into the agent definition's instructions and the runtime environment's variables. What is wrong with this, and what should change? *Choose one.*

- **A.** The token is fine, but the environment variables should be encrypted at rest by the platform.
- **B.** Nothing is wrong if the agent definition is private, since only the team can open it in the console.
- **C.** The token should move into the system prompt only, where the model can read it when it needs to call a tool.
- **D.** Secrets and people belong in neither; each session names the person's vault, which keeps the token.

**9.** A hosted research worker sometimes spends $30 on one session, and once a month's bill doubled. Which TWO limits should the team set? *Choose two.*

- **A.** A rule that the portal shows each session's cost to the person after it finishes.
- **B.** A monthly spending limit on the workspace the worker's key belongs to.
- **C.** A budget on every session, set from the worker's contract and checked by CI.
- **D.** A line in the instructions asking the worker to keep each session under $2 of spend.

**10.** A hosted worker's environment allows outbound traffic to any host, because its first version fetched public exchange rates. It now reads clients' contracts. What should change? *Choose one.*

- **A.** Block only the hosts on a public list of known malicious domains, and allow the rest as before.
- **B.** Tell the worker in its instructions to send data only to the exchange-rate site and nowhere else.
- **C.** Keep open access, and log every outbound request so that the team can spot unknown hosts after the fact.
- **D.** Start the host allow list empty, add only hosts trusted with every operation, and turn off unneeded tools.

**11.** A teammate is tired of approving every command while Claude sets up the hosted agent's resources in a local Code tab session, and wants Bypass permissions. The session runs on their everyday laptop, which holds their Neon and Stripe keys. What do you advise? *Choose one.*

- **A.** Use Bypass permissions in a cloud session instead, where it is safe because nothing runs locally.
- **B.** Use Bypass permissions, with a CLAUDE.md rule telling Claude never to open credential files.
- **C.** Use Bypass permissions for this one session only, since the mode resets once the session ends.
- **D.** Use Accept edits or Auto instead, and keep Bypass permissions for an isolated container or VM.

**12.** A team moves its worker from an SDK on a laptop to a hosted runtime. They plan to drop their approval checks and evals, "because the platform runs it now". What stays theirs? *Choose one.*

- **A.** Nothing that matters for safety, since the platform's sandbox now limits whatever the worker does.
- **B.** The decisions: whom each run acts for, its tools, what needs approval, and checking the work.
- **C.** Only the prompt, since the platform takes over tools, permissions, budgets and the record of work.
- **D.** Only the instructions and the budget, since the platform enforces permissions and checks results.

**13.** A team keeps its hosted agent's definition in a file, but each developer applies changes from their own laptop without seeing what will change. One apply quietly removed a tool. What practice prevents this? *Choose one.*

- **A.** Let only the team lead apply changes, from the console, after reading the file in the repository.
- **B.** Apply every change twice, once in the morning and once at night, so a bad change is quickly undone.
- **C.** Copy the definition into the console by hand, field by field, so each value is checked as it is typed.
- **D.** Plan first to preview the difference, review it, then apply from CI and commit the updated lock file.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. B.** The server itself refuses the two cases that matter, the team has reviewed the tool, and a renewal is easy to undo. A person would have nothing to add. (A) lets the platform judge each call. It can stop a renewal that the rules allow, and at night nobody is there to help. The server already refuses the two cases that matter. (C) is safe, but the readers write to renew their books, and the tool was made for that. (D) is the right start for a tool that is new or that changes something a person must answer for. Here a reader would wait all night for a yes that is always given. *Domain 7, Deterministic Guardrails and Least Privilege. Read:* [23.8 Which tools may run without asking?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/permission-policies/)

**2. B.** The session would wait without a time limit, but the order lapsed at six (constraint 1). After a denial the session goes on, and the reader hears it tonight. (A) is right when a late answer still counts, and it would even be early enough for the van. Here the order is no longer valid at seven. (C) takes the decision away from the librarian, who must agree to each order (constraint 1). (D) takes a quiet session for a broken one. The new session would stop at the same question. *Domain 4, Failure-Mode Diagnosis. Read:* [23.3 Why did the session go quiet?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/reading-a-session/)

**3. C.** What the person on duty did was valid until Monday at eight. They didn't change the file, so the tool should be on again (constraint 2). (A) is right when the tool has to stay off. Then the person on duty would have changed the file on Sunday. (B) suits a test of two versions side by side. Here the website would still use the old agent, with the tool off. (D) is careful, but readers can't renew their books in the meantime, and no other change can go live. *Domain 2, Configuration and SDLC Integration. Read:* [23.4 How do I change the worker so that every change is reviewed?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/resources-as-code/)

**4. A.** The website belongs to the group, so its code can run the script and send the number back. The group can't add anything to the ministry's server. (B) works where the sandbox can run commands. Here it can't (constraint 3). (C) needs no new tool, but a model can get a sum wrong, and the reader asked for the exact number. (D) is the best place when the server is your own, because every AI app then gets the same number. This server belongs to the ministry. *Domain 8, Capability Mechanism Selection. Read:* [23.6 Which parts of my plugin can a hosted worker use?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/what-travels/)

**5. A.** The files can't leave the kitchen's computer, so the tools that read them must run there. The loop can still run on the platform, and nobody has to look after it at night. (B) has both problems: the files are not there, and the loop is the team's to run. (C) can read the files, but the two developers then own the loop and its failures at night. (D) is the least work, and it is right when the files can be reached from outside. Here 30 GB would have to go up a slow line, again and again. *Domain 1, Architecture and Runtime Selection. Read:* [23.17 Which extras are worth their cost, and where should the worker run?: "Where can a worker run?"](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/patterns-and-when-to-host-it-yourself/#where-can-a-worker-run)

**6. B.** The worker moves food from one school to another, so it must see all of them at once (constraint 1). The input is only 120 short lines. (A) is a clean split when the pieces of work don't touch each other. Here no session would know what another school has left. (C) mixes the nights, and its history grows although each list needs only today's lines. (D) makes the lists smaller, but food can't move from one part of the city to another. *Domain 1, Architecture and Runtime Selection. Read:* [23.2 What is a hosted worker made of?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/four-resources/)

**7. C.** The rules change on most days and count the same evening (constraint 2). A tool reads what Akosua has written, and nobody has to apply anything. (A) puts them where the model always sees them, but this too goes live only on Fridays. (B) is the natural home for know-how that changes rarely. Here a new rule would wait until Friday. (D) is up to date, but it needs a person each night, and nobody works then. *Domain 8, Capability Mechanism Selection. Read:* [17.5 When is a connector worth writing?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/built-in-custom-skill-or-connector/)

**8. D.** Keep secrets and people out of the agent definition and the environment; put the person, the vault and the budget on the session. (A) still shares one person's token with every session of every user; (B) every session of that agent then carries one person's secret, whoever it runs for; (C) puts a secret in front of the model, where it can be repeated or leaked. *Domain 2, Application Boundary and Surface Behavior. Read:* [23.2 What is a hosted worker made of?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/four-resources/)

**9. B, C.** Put a budget on every session and bound the month with a workspace limit; expect the last call to cross the session budget. (A) shows the cost after it is spent, without capping it; (D) an instruction is not a limit; the model can't see or stop its own spend. *Domain 5, Cost Diagnosis and Optimization. Read:* [23.5 What stops a run from spending too much?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/a-budget-on-every-run/)

**10. D.** Every host allow list starts empty; a sandbox that can reach anywhere can send data anywhere. (A) any unlisted host can still receive the contracts; (B) an instruction can be overridden by text inside a contract; (C) logging shows a leak after it happens instead of preventing it. *Domain 7, Deterministic Guardrails and Least Privilege. Read:* [23.7 Where can the worker send data?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/the-sandbox-and-its-network/)

**11. D.** Bypass permissions skips the prompts, like `--dangerously-skip-permissions`, and is meant only for sandboxed containers or VMs; cloud sessions don't offer it. Checked against Anthropic's docs in December 2026. (A) Bypass permissions is not offered in cloud sessions at all; (B) a rule in a prompt is not a permission, and Bypass removes every prompt; (C) one session is long enough to run a harmful command unasked. *Domain 3, Claude Code Operation. Read:* [12.3 Permissions, and plan before you act](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/permissions-and-plan/)

**12. B.** Hosting moves the machinery (the loop, the sandbox, the sessions), not the product's decisions. (A) a sandbox limits where code runs, not whether an action is right or approved; (C) tools, permissions and the record of work stay the team's to choose; (D) the platform enforces the policy you set, but choosing it and checking the results stay yours. *Domain 1, Architecture and Runtime Selection. Read:* [23.1 What moves when the worker leaves my laptop?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/the-worker-leaves-the-laptop/)

**13. D.** A plan shows what an apply would change before it happens, and the lock file records which version of each resource is live. (A) one person in the console still makes unreviewed changes that no file records; (B) applying more often doesn't show what a change does; (C) copying by hand adds typos and leaves no record. *Domain 2, Configuration and SDLC Integration. Read:* [23.4 How do I change the worker so that every change is reviewed?](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/resources-as-code/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-05-hosted-worker/` and pushed to your fork
- [ ] No secrets are committed, and the lock file holds ids, not keys
- [ ] The agent, environment and policies are files, applied by your script, which refuses out-of-band changes
- [ ] Every session has a budget, and the sandbox allows exactly one host
- [ ] `run.md` and `trace.png` show a finished session, and NOTES.md explains a budget stop from its events
- [ ] NOTES.md lists the agent and environment ids for this step
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-05-done` and pushed

## References

- [Chapter 23. Hosted Agents](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/)
- [Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview)

---

← [Step 04: The Same Worker on the Claude Agent SDK](../step-04-agent-sdk/) · [Roadmap](../README.md#roadmap) · [Step 06: Three Identities and a Vault per Person](../step-06-identities-and-vaults/) →
