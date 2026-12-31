# Step 02: Stops, Failures and Traces

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 02` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

A loop that works on a good day is not yet a worker. In this step you add the stops a model never adds for you (a turn limit, a cost cap and a time limit, checked before every model call), sort every failure by whose fault it is, and give every run a trace: a span for each model call and each tool call, with its tokens, cost and request id. From now on, every run can be explained after the fact.

> 🏬 **Stockroom's ask:** Stockroom will run this worker for many customers, unattended. It needs every run to stop by itself within a budget, and to leave a record that shows exactly what happened and what it cost.

> 🎓 **In a class?** This step is part of **class 2 of 20**, with step 03. Open the [class 2 workspace](../docs/classes/class-02.md) for the day's plan and prompts. In class: instructions 1 to 5. At home: instruction 6, the run evidence, the practice questions and `NOTES.md`. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [21.8 What stops a loop that never finishes?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/the-stops-you-add-yourself/). A turn limit, a cost cap and a time limit, checked before every model call.
- [21.9 A call failed. Do I fix it, or try again?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/when-the-loop-goes-wrong/). Fix your own errors, retry the service's with backoff, and record every request id.
- [21.10 How do I know which steps really ran?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/reading-a-trace/). A span for every model call and tool call, and what a trace can and can't prove.
- [21.12 What does each call cost, and how do I pay less?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/tokens-caching-and-what-a-call-costs/). Reading tokens, and prompt caching for the repeated start of every request.
- [21.13 How do I keep the loop working next month?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/versions-models-and-keys/). Pinning the API version, the model, the prompt and the prices.

**Official docs:**

- [Errors](https://platform.claude.com/docs/en/api/errors) and [Rate limits](https://platform.claude.com/docs/en/api/rate-limits). Which errors to retry, and how.
- [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching). Making the fixed start of every request cheaper.
- [Pricing](https://platform.claude.com/docs/en/about-claude/pricing). The prices your cost cap is computed from.
- [OpenTelemetry for JavaScript](https://opentelemetry.io/docs/languages/js/) and its [generative AI conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/). Standard spans for model and tool calls.

## Why this step matters

A worker sold by the outcome must know what each outcome costs, and must never run away with a client's budget. And when a client asks "why did it hold this invoice?", the answer has to come from the trace, not from the worker's own story about what it did.

## Why this technology in an AI Worker: OpenTelemetry traces

- **What it is.** An open standard for recording each piece of work as a span, with a start, an end, attributes and a parent, collected into one trace per run.
- **Why an AI Worker uses it.** A run makes many model and tool calls. A trace shows which ran, in what order, how long each took and what each cost.
- **What it solves.** "It said it checked the receipt" versus proof that `get_goods_receipt` ran, with which input and which result.
- **Alternatives.** Plain structured logs, a vendor's tracing (the Agent SDK's in step 4 and the hosted session's events in step 5), or an LLM observability product. OpenTelemetry keeps your traces portable across all of them.

## What you will learn

- Add a turn limit, a dollar cap and a time limit, checked before every model call, and a deadline on every request
- Sort failures: fix your own, retry the service's with backoff, and show the answer when the model declines
- Record a span for every model call and tool call, with tokens, cost and request id
- Compute what a run cost from its usage, and cut it with prompt caching
- Write a run record a person can read
- Make your own design call (the run's limits and retries), defend it against Claude's challenge, and record who decided what

## What you will build

The step 1 worker, now with a `RunBudget` (turns, dollars, seconds) checked before every call, retries with backoff for the errors that deserve them, and an OpenTelemetry trace for every run, exported locally to a JSON file and viewable in a local trace viewer. Every run ends with a stop reason of your own (`finished`, `turn_limit`, `cost_cap`, `time_limit`, `model_declined` or `failed`) and a one-page run record: trigger, company, tools called, stop reason, cost and request ids.

## Key concepts

- **Run budget**: The limits your code checks before every model call, because the model never stops for cost.
- **Retryable error**: A failure on the service's side (overloaded, rate limited) that may succeed later, unlike a bad request, which must be fixed.
- **Span and trace**: One timed piece of work, and the tree of spans for one run.
- **Prompt caching**: Marking the fixed start of a request so later calls read it from cache at a lower price.
- **Run record**: The short, human-readable summary of one run that you commit as `run.md`.

## Outline

1. The stops a model never adds
2. Whose fault is this failure?
3. Retries with backoff, and request ids
4. A span for every call
5. What a run costs
6. Caching the fixed start
7. The run record

## Prerequisites

- [Step 1](../step-01-agent-loop-by-hand/)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 1 code.**

```text
Copy my step-01 code into step-02-stops-failures-and-traces/ so I can build on it. Copy only source, config and seed data: skip README.md (this folder already has the bootcamp's README, which must not change), NOTES.md, run.md, node_modules/, dist/ and .env. Run npm install and the tests, and confirm they pass.
```

**2. Plan the stops and the failures.**

```text
From book lessons 21.8 and 21.9 and the Anthropic errors and rate-limits docs, list every way my loop can fail or run forever, and sort each into: my bug (fix it), the service's problem (retry with backoff), or the model declining (show its answer). Then plan a RunBudget with a turn limit, a dollar cap computed from the pricing page and the response's usage, and a time limit, all checked before every model call, plus a per-request deadline. Wait for my approval.
```

**3. Your design call: the run's limits and retries.** The rail: every run has a turn limit, a dollar cap and a time limit, checked before every model call. Yours: the numbers and the retry policy: which errors you retry, how many times, how long you wait, and what a run that hits a limit hands back. Base the numbers on your own step 1 runs, not a guess. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-02: design call`) before you ask Claude, so your history shows you decided first ([how](../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on the run's limits and retries in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what a run that hits my dollar cap halfway through a 600-invoice month-end hands back, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", and build that choice in the prompts that follow.
```

**4. Build them.**

```text
Implement the plan, with the limits and retry policy from my design call. Each run must end with one of these stop reasons of my own: finished, turn_limit, cost_cap, time_limit, model_declined or failed, and must record every request id. Keep prices in one versioned config file with the date I checked them. Add tests with the fake client for each stop reason and for a retry that succeeds on the third attempt.
```

**5. Trace every run.**

```text
Add OpenTelemetry tracing: one trace per run, a span for each model call (model, input and output tokens, cache reads, cost, request id, stop reason) and each tool call (tool name, a short summary of its input, success or error), following the OpenTelemetry generative AI conventions where they fit. Export to a JSON file per run in traces/ (git-ignored) and show me how to open it in a local trace viewer. Never put a key or a whole invoice in a span.
```

**6. Cache and measure.**

```text
Mark the system prompt and tool definitions for prompt caching, run the triage twice for Karachi Foods, and compare the two runs' cost and cache reads. Then write step-02-stops-failures-and-traces/run.md for the second run: trigger, company, tools called, stop reason, cost and request ids. Tell me which numbers you couldn't verify.
```

## Testing targets

- Unit tests for every stop reason and for retries
- Two real runs, compared for cost

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Give me three failures, one at a time, and ask me whose fault each one is and whether to retry. Then ask me to find the most expensive moment in one of my traces and explain it. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-02.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Thirteen questions, written like the exam's: each says how many answers to choose. The first seven are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other six stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 2` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Sixty odd readings

> Tana Ridge Water sends bills to 9,000 homes near Embu in Kenya. On the last night of each month, its worker looks at about 60 readings that seem odd. It starts at five in the morning, and nobody is in the office before eight. For each reading, it writes "correct" or "read again" in a file.
>
> Most model calls end within 20 seconds. When a meter was replaced, the model compares two years of readings, and that call can take four minutes.
>
> At six, the billing program takes the file. A home marked "read again" gets no bill yet, and a person visits its meter. All other homes get a bill, also when their reading is not in the file.
>
> **Constraints**
>
> 1. Two models have passed the company's tests for this job.
> 2. When a home complains, the company must show which value the worker saw. The office corrects wrong readings in the billing program, and the new value replaces the old one.
> 3. Traces are kept by an outside firm. Names, addresses and phone numbers must not go there.

**1.** At ten to six, the run reaches its time limit. It has judged 45 of the 60 readings. What should it write in the file? *Choose one.*

- **A.** The 45 answers, and "correct" for the other 15
- **B.** Nothing, and a message that the run was not finished
- **C.** The 45 answers, and a report that lists the other 15
- **D.** The 45 answers, and "read again" for the other 15

**2.** At a quarter past five, every call comes back with a 529, also after the SDK's own retries. The service's status page says that only this model is overloaded, probably until about eight. What should the worker do? *Choose one.*

- **A.** Go on with the other model from now on
- **B.** Send each call again at once, up to 50 times
- **C.** Wait longer before each new try, until it works
- **D.** End the run, and report it to the office

**3.** Last month, one call never came back, and the run stood still. Which deadline should the team set for a model call? *Choose one.*

- **A.** One minute for each try, with two retries
- **B.** One minute for each try, with five retries
- **C.** Five minutes for each try, with two retries
- **D.** None, as the time limit of the run is enough

**4.** The tool `get_reading` returns the home, its address and the meter's value. What should its span in the trace hold? *Choose one.*

- **A.** The time that the call took, and whether it worked
- **B.** The reading's number, and whether the call worked
- **C.** The reading's number and the value that came back
- **D.** The full result, as the model received it

#### Case 2: Chairs for forty hotels

> Officina Brenta, near Padua in Italy, repairs furniture for forty hotels. A hotel sends a list of damaged pieces, and a worker prepares the price offer. The worker is a loop with two tools: `get_prices`, and `ask_measure`, which asks the workshop to measure a piece.
>
> An offer takes about six model calls. Somebody in the workshop has to find the piece first. So each measure takes 10 to 40 minutes, and then the loop goes on. The instructions, the price rules and the tools are the same in every call, and they make up most of the input. An offer usually costs 45 cents, and no single call has ever cost more than 8 cents.
>
> **Constraints**
>
> 1. One offer may cost the workshop 60 cents at most. The owner accepts no exception.
> 2. The pieces of one set are equal, so the workshop measures only one piece of each set.
> 3. Elio, the head of the workshop, checks the wood and the sums in every offer before it goes to the hotel.

**5.** Before each model call, the loop compares the cost so far with a cap, and it stops when the cap is reached. Which cap should the team set? *Choose one.*

- **A.** 45 cents
- **B.** 52 cents
- **C.** 68 cents
- **D.** 60 cents

**6.** A hotel asks for an offer for 14 chairs, in two sets of seven. Elio opens the trace of the run.

```text
chat             turn 1   tool_use
execute_tool     get_prices     ok
chat             turn 2   tool_use
execute_tool     ask_measure    set A, chair 1   ok
execute_tool     ask_measure    set B, chair 1   ok
chat             turn 3   end_turn
```

The offer has a price for all 14 chairs. What should Elio do with it? *Choose one.*

- **A.** Run it again, as three turns are too few for 14 chairs
- **B.** Send it to the hotel, as every step in the trace is ok
- **C.** Send it back, as twelve chairs were never measured
- **D.** Check the wood and the sums, as no step is missing

**7.** The team wants to pay less for the part of the input that never changes. A cache write costs a quarter more than normal input for five minutes, and twice as much for an hour. What should they do? *Choose one.*

- **A.** Cache this part for an hour
- **B.** Cache only the hotel's list, for an hour
- **C.** Leave the cache off for this worker
- **D.** Cache this part for five minutes

#### Single questions

**8.** A library's loan worker calls the model through the SDK, which tries a failed call twice more by itself. A developer has wrapped each call in a function of their own, which tries up to three times. In busy hours, the logs show nine requests for one failed call, and the number of 429 errors keeps growing. What should the team change? *Choose one.*

- **A.** Keep both layers, and let the wrapper try again only after a 429 or a 529.
- **B.** Keep both layers, and let the wrapper wait ten seconds before each new try.
- **C.** Turn off the retries in both layers, so that each failed call is reported at once.
- **D.** Take the retries out of the wrapper, and leave them to the SDK alone.

**9.** A hospital supplies worker logs four kinds of failed call over a week. Which TWO should its code retry after a wait? *Choose two.*

- **A.** A 529 `overloaded_error` returned during a busy hour on a model the suite has run.
- **B.** A 401 `authentication_error`, first seen right after the team rotated its keys.
- **C.** A 429 `rate_limit_error` that comes back with a `retry-after` header on it.
- **D.** A 400 that says usage has reached the spend limit the team set.

**10.** An audit firm's sampling worker reports "I checked all 12 invoices in the sample and found no exceptions." The run's trace has one span per tool call, and shows seven calls to `get_invoice`. What should the reviewer conclude? *Choose one.*

- **A.** Only seven invoices were read, so the answer overstates the work: treat it as under-acting and find out why.
- **B.** The worker probably read some invoices from memory, so the answer is likely right and only the trace is incomplete.
- **C.** The trace system dropped five spans, so the team should switch tracing tools before reviewing further runs.
- **D.** Five invoices were probably served from the prompt cache, which skips writing a span for a cached tool result.

**11.** A claims worker builds each request with today's date and the claim number at the top of the system prompt, followed by 6,000 tokens of fixed rules and the tool definitions. Prompt caching is on, but usage shows no cache reads. What is the most direct fix? *Choose one.*

- **A.** Lengthen the cache lifetime to one hour, so the cached rules survive the gap between one claim and the next claim arriving.
- **B.** Move the fixed rules into the user turn, where caching applies to every message the request contains.
- **C.** Shorten the fixed rules to under 1,024 tokens, so the cache has less text to match on each request.
- **D.** Put the fixed rules and tools first, and the date and claim number after the cached part.

**12.** A pharmacy chain's worker passed every check in March. In April its answers changed shape overnight, though nobody touched the code. The configuration names an older model by its short alias, which points to that model's most recent dated snapshot. What should the team change? *Choose one.*

- **A.** Keep the alias so the worker gets each improvement, and ask the model in the system prompt to keep the answer format it used in March.
- **B.** Pin the exact dated id, and move to a new version only after the suite has run on it.
- **C.** Switch to the largest model tier, since larger models change less from one release to the next.
- **D.** Add more examples to the prompt, so that the new version keeps the shape that the old one used.

**13.** A start-up's developers share one Anthropic API key, kept in a file at the repository root. Someone notices the file was committed last month. Which response handles the key correctly? *Choose one.*

- **A.** Revoke the key now, issue new keys per project in files git ignores, and set a spending limit on the workspace.
- **B.** Keep the key, but move it to an environment variable that every developer sets the same way on their laptop.
- **C.** Delete the file in a new commit, so the key no longer appears in the latest version of the repository.
- **D.** Make the repository private, rewrite its history to remove the file, and ask everyone to clone it again.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. D.** A reading that is not in the file is billed as it stands. Only "read again" keeps the 15 unchecked readings away from the bills. (A) says that somebody checked these readings, and nobody did. (B) loses the 45 answers too, and all 60 odd readings are billed. (C) is the honest way to hand over half a job in most systems. Here the 15 homes get a bill at six, before anyone reads the report. *Domain 1, Agent Pattern Diagnosis. Read:* [21.8 What stops a loop that never finishes?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/the-stops-you-add-yourself/)

**2. A.** The file is due at six, two hours before the overload should end. The second model has passed the same tests (constraint 1). (B) adds more load to a service that has too much, and it can use up the time in the same way. (C) is the right habit for an overload when there is time. Here the bills go out at six, before the service is back. (D) is fine when a person can act on the report. Nobody reads it before eight, and by then the bills are made. *Domain 2, Integration Resilience. Read:* [30.4 Errors by class: retry, fall back or fix](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/errors-by-class/)

**3. C.** A good call can take four minutes when a meter was replaced. The deadline must be longer than that, and still end a call that hangs. (A) is a sound choice when every call is short. Here it cuts off each long comparison, three times in a row. (B) cuts off the long comparisons six times, and none of them can ever finish. (D) doesn't help. The time limit is checked between calls, so a call that hangs is never stopped. *Domain 2, Integration Resilience. Read:* [21.8 What stops a loop that never finishes?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/the-stops-you-add-yourself/)

**4. C.** The office may replace the value later, so only the trace can show what the worker saw (constraint 2). The address stays out (constraint 3). (A) helps to find a slow step. It can't say which reading was looked at, or what it showed. (B) keeps the trace small, and it is enough when the old value can be looked up. Here the billing program holds only the new one. (D) would prove the value, but it sends the address to the outside firm. *Domain 4, Failure-Mode Diagnosis. Read:* [21.10 How do I know which steps really ran?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/reading-a-trace/)

**5. B.** The call that is under way still finishes and is paid for. It can add up to 8 cents, so 52 is the highest cap that never passes 60 (constraint 1). (A) is safe, but it stops many normal offers just before their end. (C) adds the 8 cents where they should be taken away, so an offer could cost up to 76 cents. (D) is the natural number, and it is fine when a few cents more don't matter. Here a last call could bring the offer to almost 68 cents. *Domain 1, Agent Pattern Diagnosis. Read:* [21.8 What stops a loop that never finishes?: "Can a run go over its cost cap?"](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/the-stops-you-add-yourself/#can-a-run-go-over-its-cost-cap)

**6. D.** One measure for each set is all that the work needs (constraint 2). The trace shows which steps ran, but not that the prices are right, so the usual check stays (constraint 3). (A) judges by the number of turns. The model asked for two measures in one turn, and then it was finished. (B) takes the trace as proof of a good answer. It shows only that the steps ran. (C) is the right reading when every piece needs its own measure. Here the chairs of a set are equal. *Domain 4, Failure-Mode Diagnosis. Read:* [21.10 How do I know which steps really ran?: "What does a trace prove, and what does it not?"](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/reading-a-trace/#what-does-a-trace-prove-and-what-does-it-not)

**7. A.** The next call often comes 10 to 40 minutes later. An hour's cache is still there, so one dearer write is followed by several cheap reads. (B) can't work alone. The cache keeps the start of a request, and the instructions and tools come before the list. (C) is right when the same start is hardly ever sent twice in time. Here it is sent about six times for one offer. (D) is the cheaper write, and it is best when calls follow each other quickly. Here the cache is mostly gone before the next call. *Domain 5, Cost Diagnosis and Optimization. Read:* [21.12 What does each call cost, and how do I pay less?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/tokens-caching-and-what-a-call-costs/)

**8. D.** Two layers multiply: three tries of the wrapper with three requests each make nine. The SDK already waits and tries again, so the code around it lets the error through. (A) sounds selective, but these are the very errors of a busy hour, so nine requests stay nine; (B) spreads the requests out, but each failed call still costs nine of them; (C) is honest about each failure, but it gives up on calls that a short wait would have saved. *Domain 2, Integration Resilience. Read:* [21.9 A call failed. Do I fix it, or try again?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/when-the-loop-goes-wrong/)

**9. A, C.** Overload and rate limits are the service's side and clear with time; a bad key or a spend limit doesn't. (B) a wrong or revoked key stays wrong, so it needs a person to fix the key file; (D) never retried: someone must raise the limit or wait for the period it names. *Domain 2, Integration Resilience. Read:* [21.9 A call failed. Do I fix it, or try again?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/when-the-loop-goes-wrong/)

**10. A.** Read the trace to see what ran, and check the answer separately; a confident report is not evidence. (B) the model has no memory of invoices it never fetched; the trace is the record of what ran; (C) assumes a tooling fault with no evidence, when a span is written for every call; (D) caching never skips a tool call: every call still runs, and each one still gets its span. *Domain 4, Failure-Mode Diagnosis. Read:* [21.10 How do I know which steps really ran?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/reading-a-trace/)

**11. D.** The cache matches an exact prefix, so whatever never changes must come first, and whatever changes per request after it. (A) a longer life can't help an entry whose prefix never matches twice; (B) moves text without fixing the order: what changes still sits before what doesn't; (C) too short a prefix can't be cached at all, and the changing date still comes first. *Domain 5, Cost Diagnosis and Optimization. Read:* [21.12 What does each call cost, and how do I pay less?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/tokens-caching-and-what-a-call-costs/)

**12. B.** Pin the model and everything around it, and change one pinned thing at a time behind the suite. (A) the alias still moves underneath the worker, and an instruction can't undo a model change; (C) any unpinned model can change; only a pin and a suite make the change visible; (D) may help today, but the alias can move again on any night, and no test runs before it does. *Domain 2, Configuration and SDLC Integration. Read:* [21.13 How do I keep the loop working next month?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/versions-models-and-keys/)

**13. A.** A leaked key is revoked, not hidden, and each project gets its own key, kept out of git, with a spending limit. (B) leaves a leaked key valid and still shared by everyone; (C) the key stays in the history and still works until it is revoked; (D) cleans the history, but anyone who already copied the key can use it until it is revoked. *Domain 7, API Key and Credential Handling. Read:* [21.13 How do I keep the loop working next month?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/versions-models-and-keys/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-02-stops-failures-and-traces/` and pushed to your fork
- [ ] No secrets are committed, and no trace file holds a key
- [ ] Tests cover all six stop reasons and a retry with backoff
- [ ] Every run has a dollar cap checked before every model call
- [ ] `run.md` and `trace.png` show one real run, its cost and its request ids, and NOTES.md compares the cost with and without caching
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-02-done` and pushed

## References

- [Chapter 21. The Agent Loop by Hand](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/)
- [OpenTelemetry generative AI conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/)

---

← [Step 01: The Agent Loop by Hand](../step-01-agent-loop-by-hand/) · [Roadmap](../README.md#roadmap) · [Step 03: The Connector as the Worker's Hands](../step-03-connector-as-hands/) →
