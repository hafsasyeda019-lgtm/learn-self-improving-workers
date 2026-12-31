# Step 10: Context Engineering for Long Runs

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 10` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

Month-end is a long run: hundreds of invoices for one company, far more tool results than fit in the model's context. In this step you keep the right facts in view across that run. You load only what each part of the work needs, clear old tool results the worker no longer needs, write progress to a file the run can come back to, and measure what each choice does to accuracy and cost on a long version of the golden set.

> 🏬 **Stockroom's ask:** Its biggest customer sends 600 supplier invoices at month-end. The worker must close them in one job, without forgetting early decisions, without slowing to a crawl, and without the cost growing with the square of the pile.

> 🎓 **In a class?** This step is part of **class 8 of 20**, with step 09. Open the [class 8 workspace](../docs/classes/class-08.md) for the day's plan and prompts. Class time goes to step 09, so this step is all home work: instructions 1 to 5, with its design call written and committed before you ask Claude, the run evidence, the practice questions and `NOTES.md`. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [26.1 Why long sessions drift and bloat](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/why-long-sessions-drift-and-bloat/). Why a long run loses its rules, and why a bigger window cures neither problem.
- [26.2 Reading context use in a trace](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/reading-context-use-in-a-trace/). Seeing what fills the window, and what was cut and when.
- [26.3 Tool-output pruning and context editing](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/tool-output-pruning-and-context-editing/). Why old tool results are the safe thing to clear, and how the API clears them.
- [26.4 Compaction: by threshold and on demand](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/compaction/). What a summary replaces and can lose, and how to check it.
- [26.5 Isolation with subagents](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/isolation-with-subagents/). Keeping a side task's tokens out of the main run, and what that costs.
- [26.6 Memory outside the window, scoped per person and company](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/memory-outside-the-window/). The progress file, and why a note is never a rule.
- [26.7 When to start a fresh session](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/when-to-start-a-fresh-session/). When a fresh session beats clearing or a summary, and what makes it safe.
- [21.5 Who remembers the conversation?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/the-conversation-is-an-array-you-own/). Everything you send, every turn, is the context.
- [21.12 What does each call cost, and how do I pay less?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/tokens-caching-and-what-a-call-costs/). Why a growing context grows the cost of every later call.
- [22.7 Where does the conversation live?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/where-the-conversation-lives/). What is left after a restart.
- [31.3 Memory in four layers](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-in-four-layers/). What every run loads, and what it opens only when it needs it.
- [31.9 The always-on worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/the-always-on-worker/). Its "context window" part: write anything important down during the work.

**Official docs:**

- [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents). Anthropic's guide to the ideas in this step.
- [Context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing) and [Compaction](https://platform.claude.com/docs/en/build-with-claude/compaction). Clearing and condensing context automatically.
- [Memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool). Files the worker reads and writes across a long task.
- [Effective harnesses for long-running agents](https://anthropic.com/engineering/effective-harnesses-for-long-running-agents). Progress files and fresh starts.

## Why this step matters

A worker that holds everything in context gets slower, dearer and less accurate as the job grows, because important facts drown in old tool results. A worker that throws context away forgets what it decided. Context engineering is choosing, on purpose, what stays in view, what is written down, and what is looked up again.

## Why this technology in an AI Worker: progress files and context editing

- **What it is.** A small file in the session's sandbox where the worker records its decisions as it goes, plus platform features that clear old tool results and condense the conversation.
- **Why an AI Worker uses it.** Long jobs outgrow the context, and a restarted session must pick up where it left off.
- **What it solves.** Forgetting, rising cost per call, and lost work after a restart.
- **Alternatives.** Splitting the job into smaller sessions (step 11), or a database table for progress (the case record, from step 12).

## What you will learn

- Measure how accuracy and cost change as a run grows
- Return small tool results, and fetch detail only on demand
- Clear old tool results with context editing, and condense with compaction
- Keep a progress file the worker writes as it goes and reads after a restart
- Choose a strategy by its numbers on a long golden set
- Make your own design call (which context strategy the worker uses), defend it against Claude's challenge, and record who decided what

## What you will build

A `month-end` job for one company: 600 generated invoices on the step 10 Neon branch, with planted problems throughout. The connector's `list_open_invoices` returns short summaries in pages, and `get_invoice` the detail. The worker writes `progress/<job>.md` in its sandbox (decided invoices, open questions, the next page) and reads it first on a restart. A long version of the golden set (`evals/long/`) runs the job three ways (everything in context, context editing, context editing plus a progress file and a forced restart halfway) and `eval-report.md` compares accuracy, tokens and cost.

## Key concepts

- **Context rot**: Accuracy falling as the context fills with material the current decision doesn't need.
- **Just-in-time retrieval**: Keeping a short reference and fetching the detail only when it is needed.
- **Context editing**: Clearing old tool results from the conversation automatically.
- **Compaction**: Replacing a long conversation with a shorter summary, which loses detail.
- **Progress file**: The worker's own notes on where a long job stands, which survive a restart.

## Outline

1. What a long run does to context
2. Measuring it
3. Small results, detail on demand
4. Clearing and condensing
5. A progress file
6. A restart halfway
7. Choosing by the numbers

## Prerequisites

- [Step 9](../step-09-prompts-and-structured-output/)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 9 code.**

```text
Copy my step-09 code into step-10-context-engineering/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers and hosted resources to step 10, create a Neon branch step-10 from step-09, and point everything at it. Run all tests and the eval.
```

**2. Measure the problem.**

```text
Generate a month-end set of 600 invoices for Karachi Foods on the step-10 branch, with problems spread through it, and a long golden set in evals/long/ covering 60 of them. Run the current worker on it with a high budget, and report tokens per call, cost and accuracy across the run, in thirds. Explain what you see, using Anthropic's context engineering article.
```

**3. Plan the strategies.**

```text
Plan three changes: smaller tool results (summaries in pages, detail on demand), context editing to clear old tool results, and a progress file the worker writes in its sandbox and reads first on any restart. Say what each one costs in accuracy or risk, and how compaction differs from context editing. Wait for my approval.
```

> 📏 **Leave room for a summary.** Your hosted worker's platform writes its summaries for you. If your own code calls the API and turns compaction on, set the limit yourself. On Claude Opus 5.6, set `max_tokens` to at least 16,000, or at least 64,000 at `xhigh` or `max` effort. A summary that reaches the limit can come back cut off or missing. By threshold, the API gives no error, so check that the summary arrived and read it to the end ([26.4](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/compaction/#how-much-room-does-a-summary-need)).

**4. Build them.**

```text
Make the connector's list tools return short summaries in pages and add get_invoice for detail. Turn on context editing for the hosted worker. Add the progress file to the worker's instructions: what to write, when, and to read it first. Then add a month-end job that can be restarted halfway, and a test that kills the session after 300 invoices and checks the restarted one doesn't decide any invoice twice.
```

**5. Your design call: choose by the numbers.** The numbers are Claude's to measure; the choice is yours. Write it in the Decisions table and commit it in GitHub Desktop (`step-10: design call`) before you ask Claude to challenge it ([how](../docs/design-calls.md)).

```text
Run the long golden set three ways: everything in context, context editing, and context editing with the progress file and a forced restart. Write eval-report.md comparing accuracy, tokens and cost for each, but don't recommend one. I'll choose, and record my choice and why in the Decisions table in NOTES.md, marked "Me". Then tell me how my choice could fail at month-end. Keep the normal golden set passing too. Then write run.md for one month-end job.
```

## Testing targets

- The long golden set, run three ways
- A forced restart halfway, with no invoice decided twice

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Ask me what the worker needs to know at invoice 200 that it learned at invoice 3, and where that fact is kept. Then ask me what I removed from its context, and how I know that nothing was lost. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-10.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Thirteen questions, written like the exam's: each says how many answers to choose. The first seven are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other six stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 10` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Night guards in Matara

> Nilwala Guards in Matara, Sri Lanka, has nine branches. Once a month, an AI worker makes the rosters of a branch in one long run. The team's own code runs the loop. All branches use the same instructions, which only the head office changes.
>
> This run is for 60 sites, one after the other, and it needs about three minutes for each. It began at 2 p.m. For each site, the worker reads the client's demand list and the guards' leave records. When a roster is finished, the code writes it to a progress file, in a few short lines, with the number of guards the client needs. The unfinished roster exists only in the conversation. The instructions tell the worker to read the file after each summary and after each restart.
>
> The clients' system gives out each demand list once. After that, its link is dead. The leave records can be read at any time.
>
> **Constraints**
>
> 1. The rosters go out at 6 p.m.
> 2. Guards may still ask for leave until 3:30 p.m. on the same day.
> 3. One call returns all leave requests that came in after a given time.

**1.** The worker is in the middle of a very large site. The trace shows what fills the window:

```text
instructions                     3,000 tokens
tool definitions                 2,000
demand list of this site        38,000
leave records of its guards     31,000
worker's turns on this site      9,000
```

Which part should be cleared first? *Choose one.*

- **A.** The tool definitions it uses least
- **B.** The demand list, as the largest part
- **C.** The worker's own turns on this site
- **D.** The leave records of the guards

**2.** At 3:45 p.m., after 35 sites, the run crashes. A new session starts at once and reads the progress file. What should it do about the 35 finished rosters? *Choose one.*

- **A.** Look for new leave requests, and mend the rosters they touch
- **B.** Read the leave records again for each of the 35 sites, one by one
- **C.** Make all of the rosters again, beginning with the first site
- **D.** Trust the file, and go on with the next site on the list

**3.** In the request for this run, the branch manager wrote: "Kasun can't work nights this month." Where should the code keep this sentence, so that a summary can't remove it? *Choose one.*

- **A.** In the text that guides every summary
- **B.** In the instructions of the worker
- **C.** In a memory store for later runs
- **D.** At the top of the run's progress file

**4.** The history will need a summary several times in this run. When should it be made? *Choose one.*

- **A.** When the code sees that a roster is in the file
- **B.** When half an hour has passed since the last summary
- **C.** When the window is full and the model stops
- **D.** When the input reaches a size that the team set

#### Case 2: Glass and paper in Loja

> Vilcabamba Recicla collects glass and paper in Loja, Ecuador, and the city pays for it. At the end of each month, an AI worker goes through about 400 reports from the drivers, in one run. For each report it decides whether the city will pay, and the code writes the decision to a progress file at once.
>
> A report has about 150 tokens: the weight, the times, the truck and the driver's remark. The worker needs all of it for each decision.
>
> Sometimes a resident complains about a missed collection. The complaint is somewhere in a long exchange of e-mails, often 40,000 tokens.
>
> The worker's instructions were last changed in September. On 1 November the city began to pay for glass by the kilogram, no longer by the crate. That day the team changed the code that checks each decision.
>
> **Constraints**
>
> 1. The connector allows 100 calls in one run.
> 2. The team lets one request hold 50,000 tokens at most.
> 3. For a complaint, the city wants its date only. A resident's own words may not be copied into any record.

**5.** The team designs the tool that gives the drivers' reports to the worker. What should one call return? *Choose one.*

- **A.** Ten full reports, and a mark for the next page
- **B.** One full report, so the window stays small
- **C.** A list of IDs and weights, with a second tool for details
- **D.** All of the month's reports, so that one call is enough

**6.** How should the worker deal with the e-mails about a complaint? *Choose one.*

- **A.** Give them to a copy of the main run that has its whole history
- **B.** Read them in the main run, and let the API clear them later
- **C.** Give them to a subagent that returns the date and the exact sentence
- **D.** Give them to a subagent that returns the date of the complaint

**7.** It is the end of November. The check refuses a decision about glass. The code sends the failure back, and then sends it back once more, but the worker still counts crates. What should the team do first? *Choose one.*

- **A.** Send the failure back a third time, with an example
- **B.** Change the line about glass in the instructions
- **C.** Start a fresh session from the instructions and the file
- **D.** Summarize the history, and name the glass rule to keep

#### Single questions

**8.** A long-running reconciliation worker follows the rule "never close a period with unmatched items" for the first hour, then closes one anyway. What should the developer check first? *Choose one.*

- **A.** Whether the rule was still in the request that closed the period, or had been cut or summarised away.
- **B.** Whether the model's quality drops after an hour of work, so that a fresh model should take over then.
- **C.** Whether the period had too many items, so that the model could no longer count the unmatched ones.
- **D.** Whether the effort was too low for a long run, so that late answers got less thought than early ones.

**9.** To save tokens, a developer's loop deletes old `tool_result` blocks from its own conversation array before each call. The API now rejects some requests, and the model sometimes calls the same tool again. What is the better approach? *Choose one.*

- **A.** Replace each old result with the text "result removed", so that every tool call still has an answer.
- **B.** Keep deleting results, but add a system prompt line telling the model not to repeat earlier tool calls.
- **C.** Make each result small at the tool, and let the API clear old tool results instead of editing the array.
- **D.** Delete both the old tool calls and their results from the array, so that every call still has its matching result.

**10.** A payroll worker keeps one progress file for all its runs. A run for one client reads a note about another client's pending adjustment and applies it. Where should progress be kept? *Choose one.*

- **A.** In a file for one person and one company, with the rules in the instructions and other notes below both.
- **B.** In the shared file, but with each note's client name written in bold so the model can tell them apart.
- **C.** In the model's own memory, which keeps each client's details apart without any files.
- **D.** In the system prompt, which is rewritten at the start of each run with every client's progress.

**11.** A 60-turn invoice session is costly because each turn resends a large, unchanging system prompt and tool list, plus many old tool results. Which TWO changes cut cost without dropping any rule? *Choose two.*

- **A.** Send the interactive session through the Batch API, which halves every turn's price.
- **B.** Cache the unchanging system prompt and tool definitions at the start of every request.
- **C.** Keep each tool result small at the tool, and clear old ones the work no longer needs.
- **D.** Shorten the system prompt by removing the rules the worker hasn't broken lately.

**12.** A worker's long run ends with stop reason `model_context_window_exceeded`. The developer proposes raising `max_tokens`. What is the better response? *Choose one.*

- **A.** Ask the model to write shorter answers, since its own words are what fill the context window fastest in a long run like this.
- **B.** Manage what the run keeps: smaller results, cleared old ones, or a fresh session.
- **C.** Raise `max_tokens` as proposed, since a larger output limit gives the context more room.
- **D.** Retry the same request with backoff, since the error clears once the service is less busy.

**13.** Deep in a long session on compaction, you want to ask Claude what one field in a trace means, without adding the question and answer to the session's growing context. What do you use? *Choose one.*

- **A.** `/compact`, which summarises the conversation so the extra question takes up less room.
- **B.** A brand-new session, with the trace pasted into its first prompt along with the question.
- **C.** A subagent asked to answer it, so the answer stays inside the subagent's own context.
- **D.** A side chat with `/btw`, which can read the session but keeps its answers out of it.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. D.** A leave record can be read again whenever it is needed. That makes it safe to clear, and it is still a large part of the window. (A) saves very little, and the worker might need the missing tool at the next site. (B) looks best by size. But the worker needs this list until the roster is finished, and it can't be fetched a second time. (C) hold the unfinished roster, which exists nowhere else. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.3 Tool-output pruning and context editing](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/tool-output-pruning-and-context-editing/)

**2. A.** Guards could ask for leave until 3:30 p.m. (constraint 2), when most of these rosters were already made. One call shows what came in, and the other 25 sites still need about 75 minutes. (B) finds the changes too, but with many calls and much text, where one call is enough. (C) needs three hours for all 60 sites, and the rosters go out at 6 p.m. (D) is what a progress file is for, and it is right when the facts behind it can't change. Here some of them did, after the rosters were made. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.6 Memory outside the window, scoped per person and company](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/memory-outside-the-window/)

**3. D.** The sentence is true for one branch and one month, and the worker reads the progress file again after each summary. So it stays in view for this run, and it ends with it. (A) makes the loss less likely, but a summary can still drop what it was told to keep. (B) is the home of a rule for every run. All nine branches share these instructions, and this sentence is about one guard and one month. (C) keeps the sentence for next month, when it is no longer true. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.4 Compaction: by threshold and on demand](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/compaction/)

**4. A.** An unfinished roster exists only in the conversation. Straight after a roster is written, a summary has nothing important to lose, and the code knows this moment. (B) follows the clock, and a site takes three minutes, so it often falls inside one. (C) comes too late, because the conversation must still fit in the window for a summary. (D) is simple, and it is fine when every decision is written down at once. Here it can come in the middle of a site. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.4 Compaction: by threshold and on demand](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/compaction/)

**5. A.** The worker needs the whole of every report. Pages of ten take about 40 calls. Each page adds only about 1,500 tokens, and old pages can be cleared when their decisions are in the file. (B) adds little text each time, but it takes 400 calls, and the connector allows 100. (C) is a good design when few reports need a closer look. Here all 400 do, and that takes over 400 calls. (D) puts about 60,000 tokens in the window at once, and constraint 2 allows 50,000. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.3 Tool-output pruning and context editing](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/tool-output-pruning-and-context-editing/)

**6. D.** The side work stays out of the main window, and only the date comes back, which is all that the city wants (constraint 3). (A) starts with everything that already fills the window, and the e-mails come on top of it. (B) saves a second agent, and it is fine for short e-mails. But one exchange takes up most of the 50,000 tokens that a request may hold (constraint 2). (C) is the better answer when somebody must check the wording. Here it would bring the resident's own words into the records of the run. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.5 Isolation with subagents](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/isolation-with-subagents/)

**7. B.** The instructions are from September, so they still hold the old rule, while the check has the new one. Any session that starts from them will count crates again. (A) adds more text against an instruction that still says the opposite. (C) is the right step after two failed corrections when the instructions are sound. Here a fresh session would read the same old line. (D) makes the history shorter, but the instructions go out unchanged with every request. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.7 When to start a fresh session](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/when-to-start-a-fresh-session/)

**8. A.** When a worker stops following a rule, ask first whether the rule was still in the request. (B) models don't tire; the question is what the request contained; (C) guesses at a cause before checking whether the rule was even sent; (D) the effort was the same in the first hour, when the rule was followed. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.1 Why long sessions drift and bloat](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/why-long-sessions-drift-and-bloat/)

**9. C.** Cut evidence and nothing else: make results small at the tool, let the API clear old ones, and never edit your own copy. (A) this still edits your own copy: it can invalidate thinking blocks in later turns, and your checks lose the full result; (B) leaves broken requests in place and relies on an instruction; (D) rewrites history the model produced, and loses what it already found. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.3 Tool-output pruning and context editing](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/tool-output-pruning-and-context-editing/)

**10. A.** Rules in the instructions, the state of the work in a file for one person and one company, and notes below both. (B) every run still reads every client's state; (C) there is no such memory between calls; (D) every run still receives every client's state. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.6 Memory outside the window, scoped per person and company](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/memory-outside-the-window/)

**11. B, C.** Put what never changes first and cache it, and make tool output small; never cut a rule to save tokens. (A) a person is waiting on each turn, and a batch can take hours; (D) drops rules to save money, which invites the next failure. *Domain 5, Cost Diagnosis and Optimization. Read:* [26.3 Tool-output pruning and context editing](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/tool-output-pruning-and-context-editing/)

**12. B.** A full context window is an agent-pattern problem: manage what each request carries, rather than raising limits. (A) the trace usually shows tool results, not answers, filling it; (C) the output limit doesn't enlarge the window; it leaves less of it for input; (D) a full window is the run's own state, not a passing fault. *Domain 1, Agent Pattern Diagnosis. Read:* [21.3 How does my code know why the model stopped?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/one-turn-request-response-and-stop-reason/)

**13. D.** A side chat can read the main session but its answers aren't added to it; `/compact` is for summarising history when context fills. Checked against Anthropic's docs in December 2026. (A) compaction shrinks history; the question still joins the main conversation; (B) loses the session context the question depends on; (C) the subagent's result comes back into the main conversation. *Domain 3, Claude Code Operation. Read:* [12.5 Context, sessions and choosing the effort](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/context-sessions-effort/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-10-context-engineering/` and pushed to your fork
- [ ] No secrets are committed
- [ ] `eval-report.md` compares three strategies on the long golden set, and the normal golden set still meets its target
- [ ] A restarted month-end job reads its progress file and decides no invoice twice
- [ ] Tenant isolation: progress files are per company and per job, and a job for one company can't read another's progress file
- [ ] `run.md` and `trace.png` show one month-end job
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-10-done` and pushed

## References

- [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [Chapter 26. Context Engineering for Long-Running Agents](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/)

---

← [Step 09: Prompts and Structured Output](../step-09-prompts-and-structured-output/) · [Roadmap](../README.md#roadmap) · [Step 11: Workflows, Agents and Subagents](../step-11-workflows-agents-subagents/) →
