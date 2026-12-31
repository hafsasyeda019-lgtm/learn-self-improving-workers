# Step 01: The Agent Loop by Hand

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 01` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

An agent, in code, is a loop around a model API. In this step you write that loop yourself, in TypeScript, on the Claude Messages API, with nothing hidden: the model only asks for a tool, and your code runs it, keeps the whole conversation, and decides when to stop. The worker's first job is small but real: read one company's open supplier invoices and say which ones match their purchase order.

> 🏬 **Stockroom's ask:** Before Stockroom sells a service built on an AI Worker, its founders want an engineer who knows exactly what the worker does on every turn. Build the loop by hand, so nothing about it is magic.

> 🎓 **In a class?** This step is part of **class 1 of 20**, with step 00. Open the [class 1 workspace](../docs/classes/class-01.md) for the day's plan and prompts. In class: instructions 1 to 5. At home: instructions 6 and 7, the run evidence, the practice questions and `NOTES.md`. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

This bootcamp is the hands-on companion to [The AI Agent Factory](https://agentfactory.panaversity.org/). Study these lessons **before** you start:

- [21.1 What is an agent, in code?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/what-an-agent-is-in-code/). Call, keep, check, run and return, and the three decisions that belong only to your code.
- [21.2 How do I describe a tool to the model?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/a-tool-is-a-name-a-description-and-a-schema/). A tool's name, description and JSON Schema, and what strict tool use guarantees.
- [21.3 How does my code know why the model stopped?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/one-turn-request-response-and-stop-reason/). The stop reason decides what your loop does next.
- [21.4 What do I send back after I run a tool?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/running-the-tools-and-sending-back-the-results/). One result per call, matched by id, failures included.
- [21.5 Who remembers the conversation?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/the-conversation-is-an-array-you-own/). A stateless API leaves the conversation in your program.
- [Lab 21](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/lab/). The book's own version of this build, for Brightline.

**Official docs:**

- [Messages API](https://platform.claude.com/docs/en/api/messages). The request and response you send and read every turn.
- [Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools) and [Handle tool calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls). The exact shapes of a tool definition, a `tool_use` block and a `tool_result`.
- [Handling stop reasons](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons). Every stop reason and what to do with it.
- [TypeScript SDK](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript). The official client you call the API with.

## Why this step matters

Every later layer in this bootcamp, the SDK, the hosted runtime, the memory and the dream, is this loop with parts taken over by someone else. If you have written the loop once, you can read any of them and know what they took over and what they left to you. When a hosted run goes wrong in step 7, you'll find the bug faster because you once owned every line.

## Why this technology in an AI Worker: the Claude Messages API

- **What it is.** Anthropic's stateless HTTP API: you send the whole conversation and the tool definitions, and the model replies with text or a request to call a tool.
- **Why an AI Worker uses it.** It is the lowest layer every Claude worker runs on, including the Agent SDK and Managed Agents. Writing against it directly shows you what each higher layer does for you.
- **What it solves.** A program that can let a model decide which lookups to make, while your code keeps control of what runs, what is kept and when to stop.
- **Alternatives.** A tool runner in the SDK, the Claude Agent SDK (step 4), Claude Managed Agents (step 5), or another provider's API such as OpenAI's Responses API (an optional port below).

## What you will learn

- Write the five parts of an agent loop: call, keep, check, run and return
- Define tools with a name, a description and a strict JSON Schema
- Branch on the stop reason, and send back one `tool_result` per `tool_use`, matched by id
- Keep the conversation as an array your program owns, and return the model's content unchanged
- Pin the model and the SDK version
- Make your own design call (what counts as a match), defend it against Claude's challenge, and record who decided what

## What you will build

A Node.js command, `npm run triage -- --company karachi-foods`, in `step-01-agent-loop-by-hand/worker/`. It loads seed data from local JSON files (two companies, Karachi Foods and Lahore Traders, each with suppliers, purchase orders, goods receipts and supplier invoices), gives the model three read-only tools (`list_open_invoices`, `get_purchase_order`, `get_goods_receipt`), runs the loop until the model stops, and prints a short triage: each invoice marked **match**, **mismatch** (with the reason) or **needs a person**. The seed data has planted problems: a price that changed, a short shipment and an invoice sent twice.

## Key concepts

- **Agent loop**: Call the model, keep its reply, check the stop reason, run any tools it asked for, and return the results, until it stops.
- **Stop reason**: Why the model stopped (`end_turn`, `tool_use`, `max_tokens` and others), which decides your next move.
- **Tool definition**: A name, a description and a JSON Schema the model reads to choose and call a tool.
- **The conversation array**: The list of messages your code sends each turn, because the API keeps nothing between calls.
- **Three-way match**: An accounts payable check that an invoice agrees with its purchase order and with what was actually received.

## Outline

1. An agent is a loop
2. The seed data and the three-way match
3. Three tools, strictly defined
4. One turn: request, response, stop reason
5. Running tools and sending back results
6. The array you own
7. A first triage, read line by line

## Prerequisites

- [Step 0](../step-00-readiness-check/), passed
- The tools and accounts in the [main README](../README.md#prerequisites)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

Work in a thread of your bootcamp's Claude project, on your local clone. Paste each prompt in order, read what Claude proposes before you approve it, and commit yourself in GitHub Desktop. Claude never commits or pushes.

**1. Start a new thread for this step, then set up the project.**

```text
Read AGENTS.md and this step's README. In step-01-agent-loop-by-hand/worker/, set up a strict TypeScript Node.js project with the official Anthropic TypeScript SDK, pinned versions, and scripts for triage, test and typecheck. Read ANTHROPIC_API_KEY from a git-ignored .env and commit only .env.example. Pin the model in one config file. Explain each file before you write it.
```

**2. Generate the seed data.**

```text
Create seed data in worker/data/ as JSON for two companies, Karachi Foods and Lahore Traders: suppliers, purchase orders with lines, goods receipts and about 15 supplier invoices each. Plant these problems and list them in data/README-seed.md (not in the step README): a unit price that changed, a short shipment, an invoice sent twice under a new number, and one supplier that writes credits on its own form. Keep it small enough to read.
```

**3. Your design call: what counts as a match.** The rails: the worker reads only one company's data, and it never guesses; when it isn't sure, it says so. Yours: the match rule. Is a price a few rupees off still a match? A delivery one carton short? When does the worker hand an invoice to a person instead of calling it a mismatch? Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-01: design call`) before you ask Claude, so your history shows you decided first ([how](../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on what counts as a match in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what my rule does with an invoice priced 0.4% above its purchase order, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", and build that choice in the prompts that follow.
```

**4. Plan the loop.**

```text
Before writing the loop, explain in plain words the five parts of an agent loop from book lesson 21.1, the stop reasons I must handle from the stop-reasons docs, and how tool_use and tool_result blocks are matched by id. Then plan three read-only tools (list_open_invoices, get_purchase_order, get_goods_receipt) with tight, strict JSON Schemas and descriptions written for the model. Wait for my approval.
```

**5. Write the loop.**

```text
Write the loop in worker/src/loop.ts. Keep the conversation as an array this program owns, append the model's content unchanged, run every tool the model asked for, and send back exactly one tool_result per tool_use, with is_error set when a tool fails. Branch on every stop reason. Add the triage command that runs it for the company named on the command line, reading only that company's data, and prints match, mismatch with reason, or needs a person for each invoice, by the match rule from my design call.
```

**6. Test it.**

```text
Add tests with a fake model client (no API calls) that prove: a tool_result is sent for every tool_use, matched by id; a failing tool comes back as is_error, not as a crash; the loop stops on end_turn; and the triage for one company never reads the other company's files. Then run one real triage for Karachi Foods and save the output and the request ids in step-01-agent-loop-by-hand/run.md.
```

**7. Optional: port to OpenAI.** If you want the comparison from lesson 21.6, ask Claude to add a second loop on OpenAI's Responses API, kept stateless, and to write in NOTES.md the four differences in how a tool call travels.

## Testing targets

- The loop's unit tests, with a fake client
- One real run on the Claude Messages API

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Ask me who runs the tool, who decides to stop and what is sent back to the model each time. Then ask me what the worker would do if I forgot to send a tool result. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-01.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Thirteen questions, written like the exam's: each says how many answers to choose. The first seven are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other six stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 1` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Seed orders from the hills

> Tamor Seeds in Dharan, Nepal, sells seed to 600 farm shops. Its worker, a loop on the Messages API, writes packing lists for about 80 orders every night.
>
> The shops order in their own words, such as "like last spring, but no maize". Each list starts from the shop's past orders. After that, some orders need nothing more. Others need ten lookups, and the answer to one decides which one comes next. The read-only lookups are `get_past_orders`, `find_substitute` and `get_stock`. The last one takes a seed and an amount, and says if there is enough. The list is the model's final answer.
>
> The loop's output limit is already the highest that the model accepts.
>
> **Constraints**
>
> 1. The stock program answers one question at a time. A question that comes in the meantime is lost, without an error.
> 2. The packers check that each line on a list is in the order. If a list is marked as incomplete, Sabina adds the missing lines by hand.
> 3. One order in six gives no amount for a seed. The shop then gets the amount of its last order, as agreed with every shop. A seed that a shop orders for the first time always has an amount.

**1.** The team lead wants to know who should choose the lookups for an order. Which design fits this job? *Choose one.*

- **A.** Code makes the same three lookups for every order
- **B.** The model plans all the lookups first, and code makes them
- **C.** Code makes the first lookup, and the model chooses the others
- **D.** The model chooses every lookup, from the first to the last

**2.** In one reply, the model asks for `get_stock` four times, for four seeds. What should the loop do? *Choose one.*

- **A.** Run the calls one after another, and return each result in its own message
- **B.** Run the calls one after another, then return the four results together
- **C.** Run the first call only, return its result, and let the model ask again
- **D.** Run the calls at the same time, then return the four results together

**3.** The list for a very large order ends in the middle of a line. The stop reason is `max_tokens`. What should the loop do? *Choose one.*

- **A.** Keep the lines so far, since the packers check each list
- **B.** Drop the list, and report the whole order as failed
- **C.** Keep the lines so far, and mark the list as incomplete
- **D.** Ask the model once more, with a higher output limit

**4.** Strict tool use is on. How should the schema of `get_stock` describe the field for the amount? *Choose one.*

- **A.** Required, and a text in the shop's words
- **B.** Optional, and a number when it is there
- **C.** Required, and always a number
- **D.** Required, and either a number or null

#### Case 2: Twelve islands, one ticket desk

> Ulkoluoto Lines runs ferries between twelve islands in Finland. Passengers who want to change a ticket fill in a form on the website. The form asks for everything: booking number, people, cars, day, a first choice of ferry and a second choice. A passenger who changes their mind fills in the whole form again.
>
> A worker, a loop on the Messages API, reads each form and calls `change_ticket`. Then it writes the answer that the passenger gets by email. About 200 forms arrive on a summer day, at all hours.
>
> **Constraints**
>
> 1. If there is no room on the first choice, the second choice counts, and nobody asks the passenger again. A passenger never gets a ferry that they did not choose.
> 2. Every form gets its answer within 15 minutes. The two clerks work from eight to four.
> 3. The company has tested two models for this job, and both may read the forms.

**5.** A passenger sends a second form for the same booking, an hour after the first. What should the loop send to the model? *Choose one.*

- **A.** The first conversation, with the second form at its end
- **B.** The conversation of the whole day, with the second form at its end
- **C.** A new conversation with a summary of the first, and the second form
- **D.** A new conversation with the second form only

**6.** At nine in the evening, a response comes back with the stop reason `refusal`. What should the loop do with this form? *Choose one.*

- **A.** Send the same request to the same model again after five minutes
- **B.** Send the form to the other model that the company has tested
- **C.** Put the form on the clerks' list, with the reason that came back
- **D.** Tell the passenger by email that this change is not possible

**7.** The model calls `change_ticket` for a ferry that is full. What should the tool return? *Choose one.*

- **A.** An error: this ferry is full, so try the passenger's second choice
- **B.** An error: this ferry is full, so leave this form to a clerk
- **C.** An error: this ferry is full, and these ferries that day have room
- **D.** A success: the passenger is now on the next ferry that has room

#### Single questions

**8.** A clinic's intake worker runs its own loop on the Messages API. The loop ends as soon as a response contains a text block. Traces show the model often writes "Let me check the patient's coverage" together with a tool call, and the loop then ends without running the tool. Which change fixes the loop? *Choose one.*

- **A.** Set `tool_choice` to `any` on every request, so each response is forced to hold a tool call that the loop can run before it checks for text.
- **B.** Tell the model in the system prompt never to write text in a turn that also calls a tool, so each response holds one kind of block.
- **C.** Read the stop reason first, keep looping whenever it is `tool_use`, and run every tool call in the content even when text comes with it.
- **D.** Remove the text blocks from each response before checking it, and treat a response with no blocks left as the model's final answer.

**9.** A physiotherapy chain's booking worker has a tool, `book_slot`, that takes `clinic_id` and `slot_id`. Traces show calls that add an unlisted field, `urgent: true`, and calls that leave out `clinic_id`, which the handler then fills with a default clinic. Which TWO changes are right? *Choose two.*

- **A.** Define the schema with every field required and no extra properties, and turn strict tool use on.
- **B.** Add `urgent` to the schema as an optional field, so the model's extra input is accepted rather than ignored.
- **C.** Keep the default `clinic_id` in the handler, so a call that leaves it out still books a slot at a sensible clinic.
- **D.** Check in the handler that the slot exists and belongs to that clinic, and return an error that says what to fix if it doesn't.

**10.** You start a Code tab session to finish the step's agent loop, then must close your laptop for a three-hour flight while Claude runs the slow test suite and fixes what fails. Which setup lets the work carry on? *Choose one.*

- **A.** Start a cloud session on your GitHub fork, then review the branch it pushes once you have landed.
- **B.** Start a local session with a worktree, so the work runs in a separate checkout that keeps going.
- **C.** Start a local session in Auto mode, so a classifier approves each action while you are away.
- **D.** Start a local session in Bypass permissions mode, so nothing stops to ask while the lid is closed.

**11.** An online retailer's returns worker has a tool, `issue_refund`. Policy caps an automatic refund at $500. In a trace, the model asks for a $5,000 refund on a customer's insistence, and the refund goes through. Where should the $500 cap be enforced? *Choose one.*

- **A.** In a second model call that reviews each refund request and approves it before the tool runs.
- **B.** In the code that runs the tool, which refuses any call over the cap and returns a result saying why.
- **C.** In the tool's description, so the model sees the cap at the moment it chooses the refund tool.
- **D.** In the system prompt, stated firmly, with an example of a large request the worker must refuse.

**12.** A building-supplies distributor's `match_invoice` tool reports a match when an invoice's amount equals its purchase order's. Last month it passed an invoice for 200 bags of cement when the warehouse had received 120. Which check was missing? *Choose one.*

- **A.** A second model call that reviews each purchase order's amount before the worker can report a match.
- **B.** A check that the supplier's bank details are the same as on the last payment made to that supplier.
- **C.** A rule that every invoice above a set amount waits in a queue until a manager has looked at it.
- **D.** A check that the invoice agrees with the goods received as well, not only with the purchase order.

**13.** A developer's loop saves only the text of each assistant reply into the conversation array, dropping the `tool_use` blocks, then adds the tool results. The next request fails with a 400 error. What is the fix? *Choose one.*

- **A.** Append the assistant's content unchanged, tool_use blocks included, before the matching tool results.
- **B.** Put the tool results inside the assistant's message, so each result sits next to the text it answers.
- **C.** Send the tool results as plain text in a new user message, without the ids that refer to earlier calls.
- **D.** Start a new conversation for each tool call, so no earlier block can conflict with the results sent.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. C.** The first lookup is known before the run, since each list starts from the past orders. Code makes a known step the same way each time. What comes after it depends on what was found, so the model keeps that part. (A) is the better design when every order needs the same steps. Here some orders need nothing more after the past orders, and others need ten lookups. (B) fixes the path before the first answer is known, and here that answer decides the next lookup. (D) is right when no step is known before the run. Here the model would spend a call to choose a step that never changes, and it could leave it out. *Domain 1, Architecture and Runtime Selection. Read:* [27.1 Workflow or agent](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-or-agent/)

**2. B.** The stock program loses a question that comes while it is busy (constraint 1), so the calls must wait for each other. All results still go back in one message. (A) breaks the rule that all results come together, right after the calls. (C) leaves three calls without a result, so the API rejects the next request. (D) is a good way to save time, since calls in one reply don't depend on each other. Here three of the four questions could be lost. *Domain 2, Messages API Mechanics. Read:* [21.4 What do I send back after I run a tool?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/running-the-tools-and-sending-back-the-results/)

**3. C.** The limit can't go up, and Sabina can finish a list that is marked (constraint 2). So the lines that are there save work, as long as nobody takes them for the whole order. (A) trusts a check that looks only at the lines on the list. A line that is missing stays unseen. (B) is right when half a list is of no use. Here a person can complete it, so good work would be lost. (D) is the usual cure for a cut answer. Here the limit is already the highest one. *Domain 2, Messages API Mechanics. Read:* [21.3 How does my code know why the model stopped?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/one-turn-request-response-and-stop-reason/)

**4. C.** Every seed has an amount: the shop's own, or the one from its last order (constraint 3). The tool needs that number to say if there is enough. (A) lets the model write "like last spring". That has the right shape, but no program can compare it with the stock. (B) fits a filter that a search can do without. Here a call without the amount gets no useful answer. (D) is the honest shape when a gap must stay a gap, so that nobody invents a value. Here the agreement fills every gap, and with null the tool can't answer. *Domain 8, Tool Design and Response Shaping. Read:* [21.2 How do I describe a tool to the model?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/a-tool-is-a-name-a-description-and-a-schema/)

**5. D.** Each form is complete and replaces the one before it. The old wishes would only add tokens and a chance to mix up two ferries. (A) is right when a new message builds on the earlier ones, because the API remembers nothing by itself. This form needs nothing from the first. (B) mixes the requests of many passengers, and every call pays for all of them again. (C) is a way to keep a long talk short. Here even a summary brings back wishes that no longer count. *Domain 1, Agent Pattern Diagnosis. Read:* [21.5 Who remembers the conversation?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/the-conversation-is-an-array-you-own/)

**6. B.** The answer is due within 15 minutes, and no clerk is there in the evening (constraint 2). A second model is allowed to read the form (constraint 3). (A) treats a refusal as a fault. It is an answer, so the same request will most likely be declined again. (C) is a sound way to treat a refusal when a person is there. Here the form would wait until eight in the morning. (D) tells the passenger something that nobody has checked. The model declined, but the ferry may have room. *Domain 2, Messages API Mechanics. Read:* [21.3 How does my code know why the model stopped?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/one-turn-request-response-and-stop-reason/)

**7. A.** The passenger has already named the ferry that counts next (constraint 1). The error tells the model the one step that is allowed. (B) is right when a person must decide. Here the form holds the answer, and a clerk may not be there for hours. (C) is a helpful error when passengers take any ferry on that day. Here it invites the model to pick one that they never chose. (D) hides the problem, and puts people on a ferry that they did not choose. *Domain 8, Tool Design and Response Shaping. Read:* [17.3 What should a tool say when it fails?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/errors-that-say-what-to-do-next/)

**8. C.** The stop reason says why the model stopped; a response can hold text and tool calls together, and only "wants a tool" means loop again. (A) most current models refuse a forced tool call with a 400, and on a model that accepts it every reply would hold a tool call, so the loop would never end by itself; (B) relies on the model to follow a rule the API doesn't require, and the loop still reads content instead of the stop reason; (D) throws away content that must go back unchanged, and still decides by content rather than by the stop reason. *Domain 2, Messages API Mechanics. Read:* [21.3 How does my code know why the model stopped?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/one-turn-request-response-and-stop-reason/)

**9. A, D.** A strict, closed schema stops malformed calls before they run, and the handler checks what no schema can: whether the values are true. (B) widens the schema to fit the mistake instead of closing it; (C) guesses where the model left a gap, which is exactly how the wrong clinic was booked. *Domain 8, Tool Design and Response Shaping. Read:* [21.2 How do I describe a tool to the model?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/a-tool-is-a-name-a-description-and-a-schema/)

**10. A.** Cloud sessions run on Anthropic's machines and continue after you close the app; a local session needs your computer awake. Checked against Anthropic's docs in December 2026. (B) a worktree is another checkout on the same computer, not another machine; (C) Auto mode settles approvals; it does not keep a sleeping computer running; (D) a local session runs on your computer, which is asleep during the flight. *Domain 3, Claude Code Operation. Read:* [12.2 The workspace: folder, session and where it runs](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/the-workspace/)

**11. B.** Every tool call is a request your code may refuse, so a limit that must hold lives in the code that runs the tool. (A) another model's judgment is not a deterministic check, and it reads the same persuasive text; (C) helps the model choose well, but nothing stops a call that ignores it; (D) an instruction lowers the odds of a bad call, but the model only asks, and only code can refuse. *Domain 7, Deterministic Guardrails and Least Privilege. Read:* [21.1 What is an agent, in code?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/what-an-agent-is-in-code/)

**12. D.** A three-way match checks the invoice against the purchase order and against what was actually received; matching only the first two pays for goods that never arrived. (A) the purchase order's amount was right, so reviewing it again finds nothing; (B) guards against changed bank details, a different fraud, not a short delivery; (C) catches only large invoices, and a manager without the receipt would miss this one too. *Domain 8, Tool Design and Response Shaping. Read:* [Lab 21](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/lab/)

**13. A.** Each `tool_result` answers a `tool_use` block by its id, in the assistant turn just before it, so the assistant's content goes back unchanged. (B) tool results belong in the next user message, not in the assistant's; (C) plain text loses the link to each call, so the model can't tell which result answers which request; (D) throws away the conversation the model needs, and the API keeps nothing between calls. *Domain 2, Messages API Mechanics. Read:* [21.4 What do I send back after I run a tool?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/running-the-tools-and-sending-back-the-results/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-01-agent-loop-by-hand/` and pushed to your fork
- [ ] No secrets are committed (`.env.example` only)
- [ ] The tests pass, including one tool_result per tool_use and an error that comes back as `is_error`
- [ ] `run.md` records one real triage, with its request ids, and the triage finds at least two of the planted problems
- [ ] `trace.png` shows the run's printed turns (real traces start in step 2)
- [ ] NOTES.md says, in your own words, where your loop makes each of its three decisions: which tools run, what is kept, and when to stop
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-01-done` and pushed

## References

- [Chapter 21. The Agent Loop by Hand](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/)
- [Messages API](https://platform.claude.com/docs/en/api/messages)

---

← [Step 00: Are You Ready? Readiness Check](../step-00-readiness-check/) · [Roadmap](../README.md#roadmap) · [Step 02: Stops, Failures and Traces](../step-02-stops-failures-and-traces/) →
