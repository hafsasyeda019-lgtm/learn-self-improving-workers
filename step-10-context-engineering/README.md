# Step 10: Context Engineering for Long Runs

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

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, paste the prompts below as your brief, then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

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

## Practice questions

> 📝 **Practice in the CCDV-F 1.1 style.** Thirteen scenario questions, written like the exam's: each shows a developer's system at the moment something goes wrong, and says how many answers to choose. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 10` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

**1.** A long-running reconciliation worker follows the rule "never close a period with unmatched items" for the first hour, then closes one anyway. What should the developer check first? *Choose one.*

- **A.** Whether the rule was still in the request that closed the period, or had been cut or summarised away.
- **B.** Whether the model's quality drops after an hour of work, so that a fresh model should take over then.
- **C.** Whether the period had too many items, so that the model could no longer count the unmatched ones.
- **D.** Whether the temperature was too high for a long run, so that late answers drift further from the rule.

**2.** A legal research worker's sessions slow down and cost more each hour. Before changing anything, what should the developer do? *Choose one.*

- **A.** Switch to a model with a larger context window, so the session has room to keep everything.
- **B.** Read in a trace which part of the context is large, such as tool results, before deciding what to cut.
- **C.** Halve the system prompt, since instructions are usually the largest part of any long session's context and the easiest to cut.
- **D.** Start a fresh session every ten minutes, whatever the session is doing at that moment.

**3.** To save tokens, a developer's loop deletes old `tool_result` blocks from its own conversation array before each call. The API now rejects some requests, and the model sometimes calls the same tool again. What is the better approach? *Choose one.*

- **A.** Replace each old result with the text "result removed", so that every tool call still has an answer.
- **B.** Keep deleting results, but add a system prompt line telling the model not to repeat earlier tool calls.
- **C.** Make each result small at the tool, and let the API clear old tool results instead of editing the array.
- **D.** Delete both the old tool calls and their results from the array, so that every call still has its matching result.

**4.** A support worker's session is compacted when it reaches a token threshold. Afterwards, it forgets a rule the customer gave in the first message: "never call me, email only." What would have prevented this? *Choose one.*

- **A.** Asking the model to try harder to remember the customer's preferences after each summary.
- **B.** Raising the compaction threshold, so that summaries happen less often during a long conversation.
- **C.** Turning compaction off, so that the session keeps every message until it reaches the context window limit.
- **D.** Giving the rule a home outside the window, telling the summary what to keep, and checking it with code.

**5.** A due-diligence worker researches each supplier's news coverage in the middle of its main task. The search results fill its context, and it loses track of the checklist it was working through. What is the best fix? *Choose one.*

- **A.** Keep the research in the main loop, but ask the model to summarise each search result as it arrives and drop the raw text.
- **B.** Raise the main session's context window, so the research and the checklist both fit together.
- **C.** Give the research its own subagent, with every rule it needs, returning a short answer.
- **D.** Run the research only after the checklist is finished, so it can't disturb the checklist part.

**6.** A tutor-scheduling worker has been corrected twice in the same session about a timetable rule and still gets it wrong. Its progress file and instructions are up to date. What should the operator do? *Choose one.*

- **A.** Raise the effort level for the rest of the session, so the model reasons harder about the rule before each answer it gives.
- **B.** Paste the rule into the conversation ten times, so it outweighs the earlier mistaken turns.
- **C.** Correct it a third time, more firmly, since repeated correction usually works in the end.
- **D.** Start a fresh session from the instructions and the progress file.

**7.** A payroll worker keeps one progress file for all its runs. A run for one client reads a note about another client's pending adjustment and applies it. Where should progress be kept? *Choose one.*

- **A.** In a file for one person and one company, with the rules in the instructions and other notes below both.
- **B.** In the shared file, but with each note's client name written in bold so the model can tell them apart.
- **C.** In the model's own memory, which keeps each client's details apart without any files.
- **D.** In the system prompt, which is rewritten at the start of each run with every client's progress.

**8.** A 60-turn invoice session is costly because each turn resends a large, unchanging system prompt and tool list, plus many old tool results. Which TWO changes cut cost without dropping any rule? *Choose two.*

- **A.** Send the interactive session through the Batch API, which halves every turn's price.
- **B.** Cache the unchanging system prompt and tool definitions at the start of every request.
- **C.** Keep each tool result small at the tool, and clear old ones the work no longer needs.
- **D.** Shorten the system prompt by removing the rules the worker hasn't broken lately.

**9.** A worker's long run ends with stop reason `model_context_window_exceeded`. The developer proposes raising `max_tokens`. What is the better response? *Choose one.*

- **A.** Ask the model to write shorter answers, since its own words are what fill the context window fastest in a long run like this.
- **B.** Manage what the run keeps: smaller results, cleared old ones, or a fresh session.
- **C.** Raise `max_tokens` as proposed, since a larger output limit gives the context more room.
- **D.** Retry the same request with backoff, since the error clears once the service is less busy.

**10.** Deep in a long session on compaction, you want to ask Claude what one field in a trace means, without adding the question and answer to the session's growing context. What do you use? *Choose one.*

- **A.** `/compact`, which summarises the conversation so the extra question takes up less room.
- **B.** A brand-new session, with the trace pasted into its first prompt along with the question.
- **C.** A subagent asked to answer it, so the answer stays inside the subagent's own context.
- **D.** A side chat with `/btw`, which can read the session but keeps its answers out of it.

**11.** A collections worker's first tool call loads all 2,000 open invoices for a customer, with every field, into the conversation. Its answers get worse as the run goes on. What should the tool do? *Choose one.*

- **A.** Return a short list of ids and totals, with a second tool to fetch one invoice's detail when needed.
- **B.** Return all the invoices in a compressed format, so the same data takes up fewer tokens in context.
- **C.** Return the invoices sorted by amount, so the most important ones are near the top of the result.
- **D.** Return the full list once, then rely on compaction to shorten it after the first few turns have run.

**12.** A three-hour reconciliation run crashed after two hours. On restart, the worker began again at the first account and redid two hours of work. What should it have kept? *Choose one.*

- **A.** The whole conversation, saved after each turn, so the restart can resend it and carry on from there.
- **B.** A longer timeout for the run, so that a three-hour job always has time to finish in one session.
- **C.** A note in its memory store of every account it has reconciled, shared across all its companies.
- **D.** A progress file its code writes as it goes, with each decision made, which it reads on a restart.

**13.** A team must pick between context editing and compaction for long invoice runs. One developer prefers compaction "because summaries sound smarter". How should they decide? *Choose one.*

- **A.** Use both at once on every run, since two strategies together must keep more of the context useful.
- **B.** Run each on a long golden set and compare accuracy, cost and time, then pick by the numbers.
- **C.** Pick compaction, since a summary keeps the meaning of every turn while freeing the most space.
- **D.** Pick context editing, since clearing old tool results never loses what the model needs later.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. A.** When a worker stops following a rule, ask first whether the rule was still in the request. (B) models don't tire; the question is what the request contained; (C) guesses at a cause before checking whether the rule was even sent; (D) sampling doesn't explain a rule being followed, then not followed. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.1 Why long sessions drift and bloat](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/why-long-sessions-drift-and-bloat/)

**2. B.** Before you cut anything, read which part is large; after any cut, read the turn that follows it. (A) buys room without finding what is filling it, at a higher price; (C) cuts the rules on a guess, when tool results are often what grows; (D) throws away useful work on a timer instead of a measurement. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.2 Reading context use in a trace](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/reading-context-use-in-a-trace/)

**3. C.** Cut evidence and nothing else: make results small at the tool, let the API clear old ones, and never edit your own copy. (A) an empty answer invites the model to fetch the same data again; (B) leaves broken requests in place and relies on an instruction; (D) rewrites history the model produced, and loses what it already found. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.3 Tool-output pruning and context editing](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/tool-output-pruning-and-context-editing/)

**4. D.** Before a summary can come, give every rule and decision a home outside the window, tell the summary what to keep, and check it with code. (A) memory can't recover text the summary dropped; (B) fewer summaries still lose the rule when one happens; (C) only moves the failure to when the window fills. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.4 Compaction: by threshold and on demand](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/compaction/)

**5. C.** Give side work its own window, write every rule the subagent needs into its prompt, and ask for a short answer back. (A) the full results still enter the main context before any summary; (B) makes room for clutter instead of keeping side work apart; (D) the checklist needs the research's findings while it runs. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.5 Isolation with subagents](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/isolation-with-subagents/)

**6. D.** Start fresh for a new task, after two failed corrections, or when a summary lost a rule, if instructions and the progress file are enough. (A) more reasoning over the same muddled context repeats the error; (B) adds bulk to a session that is already drifting; (C) after two failed corrections, the context itself is the problem. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.7 When to start a fresh session](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/when-to-start-a-fresh-session/)

**7. A.** Rules in the instructions, the state of the work in a file for one person and one company, and notes below both. (B) every run still reads every client's state; (C) there is no such memory between calls; (D) every run still receives every client's state. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.6 Memory outside the window, scoped per person and company](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/memory-outside-the-window/)

**8. B, C.** Put what never changes first and cache it, and make tool output small; never cut a rule to save tokens. (A) a person is waiting on each turn, and a batch can take hours; (D) drops rules to save money, which invites the next failure. *Domain 5, Cost Diagnosis and Optimization. Read:* [26.3 Tool-output pruning and context editing](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/tool-output-pruning-and-context-editing/)

**9. B.** A full context window is an agent-pattern problem: manage what each request carries, rather than raising limits. (A) the trace usually shows tool results, not answers, filling it; (C) the output limit doesn't enlarge the window; it leaves less of it for input; (D) a full window is the run's own state, not a passing fault. *Domain 1, Agent Pattern Diagnosis. Read:* [21.3 How does my code know why the model stopped?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/one-turn-request-response-and-stop-reason/)

**10. D.** A side chat can read the main session but its answers aren't added to it; `/compact` is for summarising history when context fills. Checked against Anthropic's docs in December 2026. (A) compaction shrinks history; the question still joins the main conversation; (B) loses the session context the question depends on; (C) the subagent's result comes back into the main conversation. *Domain 3, Claude Code Operation. Read:* [12.5 Context, sessions and choosing the effort](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/context-sessions-effort/)

**11. A.** Just-in-time retrieval keeps a short reference in context and fetches the detail only for the case in hand. (B) compressed data is still all in context, and harder for the model to read; (C) sorting keeps all 2,000 invoices in context; (D) compaction summarises away detail the worker may need later, and the harm starts before it runs. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.3 Tool-output pruning and context editing](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/tool-output-pruning-and-context-editing/)

**12. D.** A progress file holds the state of the work outside the context window: written as each decision is made, and read on a restart. (A) resending the whole conversation brings back the bloat and cost that slowed the run; (B) a longer timeout doesn't stop crashes; (C) a memory store is for notes across sessions, and sharing it across companies leaks one company's work into another's. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.6 Memory outside the window, scoped per person and company](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/memory-outside-the-window/)

**13. B.** Each strategy trades detail for space differently, so measure both on runs as long as the real work. (A) more strategies don't guarantee better results, and they need measuring too; (C) a summary loses detail, and how much that matters is measured, not assumed; (D) a cleared result can hold something needed later, which is also why it is measured. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.2 Reading context use in a trace](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/reading-context-use-in-a-trace/)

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
