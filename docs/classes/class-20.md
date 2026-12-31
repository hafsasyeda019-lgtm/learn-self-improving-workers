# Class 20: Get ready for CCDV-F

**Steps:** [Step 26](../../step-26-know-the-exam/README.md), [Step 27](../../step-27-revise-weak-domains/README.md), [Step 28](../../step-28-timed-practice/README.md) · **two meetings of 3 hours** · [week by week](README.md) · [the semester timetable](../semester-edition.md)

**The job.** Building the worker was the foundation; the exam also needs a second skill, reading a short scenario about someone else's system and choosing the best next step, fast, with no AI. In class you learn the exam's facts and objectives, map the blueprint to your two forks, gather your practice scores from steps 1 to 25, and decide where your revision starts. Then the work spreads over at least two weeks at home, because sittings are at least three days apart: drills against the real API, Mock A, revision, Mock B and a booking decision against a gate set in advance. If you met Part I's Connector gate, you don't re-sit it. What you learn to check: a score is evidence like a passing test, and no question from a mock or sample exam is ever written down or pasted into an AI.

> This page is your workspace for the class: start here, work down it, and tick the boxes at the end. Every prompt you need today is below, copied from the steps; the step READMEs stay the reference for the reading, the full checklists and anything this page doesn't cover.

**Before class: read in the book** (at home, so class time goes on building). Read the starred lesson at least; the rest are each step's *Learn first* lessons.

⭐ **If you read only one:** [Exam 4, PCDV-F Full](https://agentfactory.panaversity.org/fde-2027-master-plan/#exam-4-pcdv-f-full), because class 20 prepares for CCDV-F and PCDV-F's full exam, and this page says what they cover.

- **Step 26:** [The FDE 2027 Master Plan: Exam 3, PCDV-F Connectors](https://agentfactory.panaversity.org/fde-2027-master-plan/#exam-3-pcdv-f-connectors), [PCDV-F Connector sample exam](https://agentfactory.panaversity.org/appendices/exams/developer-foundations/connector-sample-exam/).
- **Step 27:** [Chapter 30's](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/check-yourself/).
- **Step 28:** [PCDV-F Connector sample exam](https://agentfactory.panaversity.org/appendices/exams/developer-foundations/connector-sample-exam/).

**New words:** **domain**, one of the CCDV-F 1.1 guide's eight areas, such as Agents and Workflows or Security and Safety; **blueprint**, the guide's 24 objectives, each mapped to the evidence in your Part I and Part II forks; **sitting**, one timed attempt at an exam, with every AI app closed; **drill**, a short, runnable proof of one objective, calling the real API or tool; **readiness gate**, Mock B at 80 percent or better with no domain below 70, Mock A at 75 or better, pace and blueprint met, set before you sit Mock B; **mock**, a fixed 70-question practice exam you have never seen, in 120 minutes.

**By the end of this class, you can:**

- explain what CCDV-F 1.1 and PCDV-F test, map the 24 objectives to your two forks, and measure a starting score in every domain
- revise your weakest objectives one at a time, each with a drill against the real API, a skeptic's questions and your own practice questions
- sit Mock A and Mock B, check yourself against the readiness gate, and decide from the evidence whether and when to book

**Your design calls:** step 26, where your revision starts; step 27, the revision plan; step 28, book, or revise more. Each is yours: write your options and your choice in the Decisions table of the step's `NOTES.md` with every AI app closed, commit it, and only then let Claude challenge it ([how](../design-calls.md)).

**Have open:** your Claude project (a new thread for each step), GitHub Desktop, both of your forks (Part I and Part II) and the CCDV-F exam guide. Close every AI app for the work marked without AI.

**What you'll make** (some of it is finished at home):

*Step 26: Know the Exam*

An `exam/` folder in this step's folder, written by you, with Claude's help where an instruction says so:

- `exam/exam-facts.md`: the facts of CCDV-F 1.1 and of PCDV-F Exams 3 and 4, in your own words, checked against the guide
- `exam/blueprint.md`: the 24 objectives, each with the steps in Part I and Part II where you practised it, the file in your fork that proves it, and your own rating
- `exam/readiness.md`: your practice-question scores from steps 1 to 25, by domain
- `exam/patterns.md`: the patterns behind the guide's three sample questions, each with a moment from your own work
- `exam/connector-sitting-1.png` and `exam/missed.md`: the sample exam's results page, and the book sections behind your misses (never the questions); if you met Part I's readiness gate, you reuse Part I's sittings instead of a new one
- `exam/baseline.md`: your starting point in every domain, and the domains and objectives you will revise first

No code, no deploy and no Neon branch this step.

*Step 27: Revise Your Weak Domains*

- `revision-plan.md`: your objectives in order, each with its lesson, its drill and the time you give it
- `drills/`: one short, runnable drill per objective in your plan, in TypeScript, each with a `README` line saying what it proves (see the drill ideas below)
- `explain-it.md`: a skeptical examiner's questions on each objective, your answers, and what you checked in the book
- `practice-questions.md`: twelve questions you had Claude write on your weakest domains, with keys you argued with and corrected
- `pace-drill.md`: twenty fresh questions in 35 minutes, with your time per block of five
- `NOTES.md`: what moved, objective by objective

The drills use your bootcamp Console workspace, with its spending limit, and the cheapest model tier that shows the behaviour. Expect a few dollars at most.

### Drill ideas, by objective

Pick drills for the objectives in your plan. Write each drill's brief yourself; these are starting points, not prompts.

| Objective | A drill that proves it |
| --- | --- |
| 1.1 Architecture and Runtime Selection | The same small task as one call, as a fixed workflow, and as an agent, with turns, time and cost for each |
| 1.2 Agent SDK Construction and Hooks | An Agent SDK agent with a PreToolUse hook that blocks one command, and a PostToolUse hook that logs every call |
| 1.3 Agent Pattern Diagnosis | A tool whose vague result makes the agent loop, then the fixed result, with both traces |
| 2.1 Messages API Mechanics | A stream logged event by event; two tools called in one turn and both results returned in one message; every stop reason you can trigger |
| 2.2 Application Boundary and Surface Behavior | A tiny backend that holds the key, limits each user, and refuses an oversized upload before calling the API |
| 2.3 Configuration and SDLC Integration | One configuration read by dev and prod with different values, a pinned model, and an eval that fails CI |
| 2.4 Integration Resilience | Each error class (rate limit, overloaded, invalid request, authentication, too large) handled as retry, fall back or fix; a file sent by id through the Files API |
| 3.1 Claude Code Operation | Plan mode, a resumed session, a compacted session and a non-interactive run, each noted with what it changed |
| 3.2 Claude Code Customization and Extension | In a scratch repository: a project instructions file, an allow rule, a hook, a skill, a subagent and a project MCP configuration, each shown working |
| 4.1 Evaluation Design | A ten-case golden set with code checks for exact fields and a judge for one free-text field, calibrated against your labels |
| 4.2 Failure-Mode Diagnosis | One failure traced to its layer (input, retrieval, tool, prompt or model) with the trace that proves it |
| 5.1 Generation Mechanics and Model Options | The same prompt at two temperatures and two effort levels, with output and token counts compared |
| 5.2 Model Tier Selection and Release Planning | Two tiers on the same ten cases, with score, latency and cost, and a one-paragraph justification |
| 5.3 Cost Diagnosis and Optimization | A prompt whose cache never hits, then fixed, with the usage fields before and after; one job sent as a batch |
| 6.1 Context Management for Long-Running Sessions | A long run before and after pruning old tool results, with context use from the trace |
| 6.2 Prompt Revision | One failing case fixed by a single change, with the rest of the set still passing |
| 6.3 Structured Output and Defensive Parsing | Structured output validated before use, plus a refusal and a cut-off answer handled on purpose |
| 6.4 Grounding and Source Citation | An answer with citations checked in code, and a question the sources don't cover that it abstains on |
| 7.1 Prompt Injection and Jailbreak Defense | A document with a hidden instruction, and the layer that stops it from causing an action |
| 7.2 Deterministic Guardrails and Least Privilege | A limit enforced in a tool, and a guardrail that fails closed when its check can't run |
| 7.3 API Key and Credential Handling | Separate keys per environment from secrets, and what you would do in the first hour after a leak |
| 8.1 Tool Design and Response Shaping | One tool rewritten with a clear description, a paginated and filtered response, and an error that says what to do |
| 8.2 MCP Server Development and Integration | Your Part I server's tool returning structured content with an output schema, and its annotations set, tested in the MCP Inspector |
| 8.3 Capability Mechanism Selection | The same need met as a skill, a tool and a project instruction, with when each is right |

*Step 28: Timed Practice and Booking*

- `exam-day.md`: your plan for exam day, from the guide and your pace drill
- `connector-sitting-2.png`: the Connector sample exam's results page, second sitting (not needed if you met Part I's Connector gate)
- `sittings.md`: one row per sitting (Connector 1 and 2, or your last two Part I sittings; Part I's Mock A and B if you sat them; this step's Mock A and Mock B) with the date, total, and percentage in each domain
- `missed-a.md` and `missed-b.md`: for each mock, the numbers of the items you missed, their domains and the book sections the answers name, never the questions
- `booking.md`: the readiness gate, your result against it, and your booking decision

The mocks live in this folder: [Mock A](../../step-28-timed-practice/mock-a/questions.md) with its [answers](../../step-28-timed-practice/mock-a/answers.md), and [Mock B](../../step-28-timed-practice/mock-b/questions.md) with its [answers](../../step-28-timed-practice/mock-b/answers.md). Don't open either until the day you sit it.

## The plan for the two meetings

**Meeting 1**

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall, then the concept talk: the exam, its domains, and how its questions think | — | — |
| 0:15 | Start, and know the exam | Step 26, instructions 1 and 2 | `exam/exam-facts.md` started |
| 0:45 | Map the blueprint to your evidence in both forks | Step 26, instruction 3 | `exam/blueprint.md` started |
| 1:30 | Gather your scores | Step 26, instruction 4 | `exam/readiness.md` has a row per step |
| 2:00 | How the questions think, every AI app closed | Step 26, instruction 5 | `exam/patterns.md` started by you |
| 2:30 | Your design call: where you start. Write it in the Decisions table and commit it with every AI app closed, then let Claude challenge it | Step 26, instruction 7 | `step-26: design call` is committed |
| 2:50 | Check and commit | Done today when | Pushed |

**Meeting 2 (after your sitting 1)**

| Start | Do | Where | Done when |
| --- | --- | --- | --- |
| 0:00 | Recall: what sitting 1 and your practice scores say | — | — |
| 0:15 | Start step 27, and the design call on the revision plan | Step 27, instructions 1 and 2 | `step-27: design call` is committed |
| 1:15 | Start step 28, and plan exam day | Step 28, instructions 1 and 2 | `exam-day.md` written by you |
| 2:15 | How Mock A and Mock B are sat: in the skill's timed mode, on its own page or on paper, never pasted into a chat | — | You know where your answers file goes |
| 2:50 | Check and commit | Done today when | Pushed |

The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home. The design call is never moved after Claude: if it runs late, write and commit it at home before you ask Claude anything about it.

## Today, step by step

### Step 26: Know the Exam

Today: instructions 1, 2, 3, 4, 5 and 7, in this order. The [step itself](../../step-26-know-the-exam/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Stockroom will pay for one CCDV-F attempt for each of its FDEs, so it wants you to book only when you are ready. Before you revise anything, it wants the facts: what the exam is, which objectives you have really practised, and a measured starting score in every domain.

**1. Start a new thread for this step.** Sync your fork, pull in GitHub Desktop, and start a new thread for this step in your bootcamp's Claude project. Work in `step-26-know-the-exam/`.

**2. Know the exam.** Read the guide's sections on the exam, the blueprint, registration, retakes and exam day. Then, **without AI**, write `exam/exam-facts.md`: a table with one row for each exam (CCDV-F 1.1, PCDV-F Exam 3, PCDV-F Exam 4) and columns for what it tests, items, scored items, time, time per item, how it is passed, and where you take it; then, for CCDV-F, the fee, how long the credential is valid, the retake waits and the limit per year, how to register, what you may and may not have on exam day, and what the score report shows. When it is done, check it with Claude.

```text
Read step-26-know-the-exam/exam/exam-facts.md. I'll paste the CCDV-F 1.1 exam guide's text on the exam's facts, registration, retakes and exam day below. Compare my file with it line by line and list every figure or rule I got wrong or left out, quoting the guide's words. Don't edit my file: I'll fix it myself. Never commit or push.
```

Fix each item yourself, checking it against the guide, not against Claude's summary.

**3. Map the blueprint to your evidence.** Write `exam/blueprint.md` with one row per objective (all 24, from the guide). Let Claude find the evidence, then check it yourself. If you did Part I's step 22, start from your Part I fork's `step-22-know-the-exam/work/blueprint.md` and `work/practice-as-the-guide-asks.md`: keep their Part I evidence, and replace every row Part I marked "Part II" (often 1.2 Agent SDK, 5.1 generation mechanics, prompt caching, streaming and LLM-as-judge calibration) with the Part II step and file where you have now done it. Any row still without evidence is your first revision target.

```text
Build a table in step-26-know-the-exam/exam/blueprint.md with one row for each of the 24 CCDV-F 1.1 objectives, in the guide's order, with the domain and its weight. For each objective, use docs/ccdv-f-skills-map.md in this fork and Part I's docs/ccdv-f-skills-map.md (I'll give you the path to my Part I fork, or say "none"; if my Part I fork has step-22-know-the-exam/work/blueprint.md and work/practice-as-the-guide-asks.md, start from them and keep their evidence, and for every row they mark "Part II" look for evidence in this fork instead) to list the steps that practised it, and find one file in my forks that proves I did it (a test, a trace, a report or code), with its path. Don't invent evidence: if you can't find a file, write "none found". Leave a "My rating" column empty for me. Never commit or push.
```

Open every file the table names. Then fill in **My rating** yourself for each objective: *confident* (I have done it and could explain it), *shaky* (I have seen it but couldn't explain every choice), or *not practised*. Objectives the skills map marks **Partly** deserve an honest look.

**4. Gather your scores.**

```text
Read the NOTES.md file in every step folder from step-01 to step-25 and find the practice-question score I recorded for each step and the domains of the questions I missed. Build step-26-know-the-exam/exam/readiness.md: one row per step with my score (for example 11 of 13), a table of my misses by domain (1 to 8, plus "PCDV-F only"), and a percentage per domain worked out from the answer keys in each step README (count the questions in each domain and how many of those I missed). Don't invent a score: a step with no recorded score is "missing". Never commit or push.
```

Check three rows against their `NOTES.md` files yourself. If a step's score is missing, answer that step's questions now, on your own, and record it. If you did Part I's step 22, add one line under the table with your Part I practice-question percentage in each domain from its `work/practice-scores.md`, so you can see the two bootcamps side by side. You may also point the scorer you built there at this bootcamp's steps 1 to 25: the answers use the same `**N. K.**` and `Domain d` form, but first extend it for choose-two answers (such as `**4. B, D.**`) and for questions marked *PCDV-F only*, with a test for each.

**5. Learn how the questions think.** Answer the guide's three sample questions on your own first, then read the guide's explanations. Write `exam/patterns.md` yourself, **without AI**: for each sample question, the pattern behind the right answer in one sentence, and why each wrong choice was tempting. Then add the patterns you have met in this bootcamp's practice questions, such as *enforce it in code, not in the prompt*, *check the stop reason before using the text*, *fix the layer that failed*, *measure before you change*, *least privilege* and *retry only what a retry can fix*, each with a moment from your own fork where you did it (the step and the file).

**7. Your design call: where you start.** The rails: the evidence decides, and you never revise from a sample exam's questions, only from the book sections behind them. Yours: which two or three domains, and which objectives inside them, you will revise first in step 27, weighing each domain's weight in the guide against how weak it is. A heavily weighted domain that is a little weak can matter more than a light one that is very weak. Write `exam/baseline.md` yourself: one row per domain with the weight, your practice-question percentage, your Connector percentage, from your sitting here or your last Part I sitting (Domains 3 and 8 lean on it most, since the Connector exam covers Chapters 12 to 20), and your ratings from `blueprint.md`; then your choice and why. In the Decisions table of `NOTES.md`, write at least two ways you could choose, the one you chose and why, and commit it in GitHub Desktop (`step-26: design call`) before you ask Claude ([how](../../docs/design-calls.md)).

```text
Read my baseline.md and my design call in NOTES.md. Don't tell me what to revise. Check my arithmetic against readiness.md and the Connector scores I recorded in NOTES.md, tell me where my sources disagree and what each disagreement could mean, and ask me the one question most likely to change my choice. Record my final choice in the Decisions table, marked "Me". Never commit or push.
```

### Step 27: Revise Your Weak Domains

Today: instructions 1 and 2, in this order. The [step itself](../../step-27-revise-weak-domains/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Stockroom has seen your baseline. Before it pays for an exam, it wants to see that the weak spots were worked on, one objective at a time, and that the scores moved.

**1. Start a new thread for this step.** Sync your fork, pull in GitHub Desktop, and start a new thread for this step in your Claude project. Work in `step-27-revise-weak-domains/`.

**2. Your design call: the revision plan.** The rails: you revise by objective, every objective in your plan gets a drill and a self-test, and no exam or mock question is used. Yours: which objectives go in the plan (at least those in your two weakest domains, plus any objective with two or more misses or rated *not practised*), in what order, and how many hours each gets. Write `revision-plan.md` yourself: for each objective, the book lessons that teach it (from the skills maps and the misses in `missed.md`), the drill you will build, and its hours. In the Decisions table of `NOTES.md`, write at least two ways to plan it, the one you chose and why, and commit it in GitHub Desktop (`step-27: design call`) before you ask Claude ([how](../../docs/design-calls.md)).

```text
Read step-26-know-the-exam/exam/baseline.md, blueprint.md and missed.md, then my revision-plan.md and design call in NOTES.md. Don't write my plan. Check every lesson I matched to an objective against the CCDV-F guide's objective text and the skills maps, list any miss in missed.md that my plan doesn't cover, tell me what my order and hours cost, and ask me the one question most likely to change my plan. When I have decided, record my final choice in the Decisions table, marked "Me". Never commit or push.
```

### Step 28: Timed Practice and Booking

Today: instructions 1 and 2, in this order. The [step itself](../../step-28-timed-practice/README.md) has the reading, the full submission checklist and everything for home.

> 🧭 **Work with the [Panaversity AI Method](../panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

> 🏬 **Stockroom's ask:** Stockroom pays for the attempt, so it wants a booking decision backed by numbers: two timed sittings of a full-length exam, a score in every domain, and a date you chose because you were ready, not because the calendar said so.

**1. Start a new thread for this step.** Sync your fork, pull in GitHub Desktop, and start a new thread for this step in your Claude project. Work in `step-28-timed-practice/`.

**2. Plan exam day.** Write `exam-day.md` yourself, **without AI**: your pace checkpoints (items 18, 35 and 52), when you flag and move on, how you read a choose-two item, how much time you keep for flagged items at the end, and, from the guide, what you need on the day (identification, a clear desk, what is not allowed) and the rules for cancelling or rescheduling online and at a test centre. Then check it.

```text
Read step-28-timed-practice/exam-day.md and my step-27 pace-drill.md. I'll paste the CCDV-F 1.1 guide's sections on exam day, registration and conduct below. List anything in my plan that contradicts the guide or that my pace drill says I'll struggle with, and ask me one question about the hardest part of my plan. Don't rewrite it. Never commit or push.
```

## Done today when

Tick each box before you leave. A box you can't tick is the first thing you do at home.

- [ ] `exam/blueprint.md` maps each objective to evidence in your forks
- [ ] Your design calls for steps 26 and 27 were committed before Claude saw them
- [ ] No sample exam or mock question appears in any file you wrote or any prompt
- [ ] The work-checker skill has checked each step you worked on (`Use the work-checker skill to check my step NN before I commit.`)
- [ ] Today's work committed and pushed in GitHub Desktop

**Commit before you leave.** Ask the work-checker skill, in your step's thread, to check each step you worked on; anything it lists that you finish at home is fine. Then review **Changes** in GitHub Desktop, make one commit for today's work, naming the steps in its summary, and push. You tag a step `step-NN-done` when it is finished, usually at home.

## Home work after class 20

Plan about 17 to 25 hours, over at least two weeks. Short of time? See [what to cut first](../semester-edition.md#your-home-work-budget). Each prompt below is exact: copy it as it is.

**1. Finish the work.** Step 26: instruction 6 (sitting 1 of the Connector sample exam, unless Part I's gate was met, timed and with every AI app closed) and instruction 8 (review and commit), tag `step-26-done` and push. Step 27: instructions 3 to 8 over at least three days (revise each objective, explain it to a skeptic, your own practice questions argued with the key, the pace drill, what moved), tag `step-27-done` and push. Step 28: instructions 3 to 9: the Connector sitting 2 if needed, Mock A, revision, Mock B at least three days later (each in the practice-questions skill's timed mode, on its own page or on paper), the design call on booking against the gate, and the booking, tag `step-28-done` and push.

**2. Mock A and Mock B** (step 28, instructions 4 and 6), each in one sitting of 120 minutes, Mock B at least three days after Mock A. Start each in a new chat with the practice-questions skill: it shows one question at a time, records your answer and gives no verdict and no help until you finish, then marks the sitting and goes through what you missed. Save the answers file it gives you as `step-28-timed-practice/my-answers-a.md` (Mock B: `my-answers-b.md`). Or close every AI app and sit it on its own page ([Mock A](https://panaversity.github.io/learn-self-improving-workers/practice/mock-a.html), [Mock B](https://panaversity.github.io/learn-self-improving-workers/practice/mock-b.html)), which keeps the time and shows no answer before the end, or on paper. Never paste a mock question into a chat yourself, and never open the book's sample exam in an AI chat.

```text
Mock A
```

```text
Mock B
```

**3. Your notes and reflection.** Fill in each step's `NOTES.md` ([the layout](../notes-template.md)): your route and your hours, the Decisions table (your design call, committed before the code that builds it), what the step asks for in it, and your reflection last: what you learned, what was hard and how you got past it, and what you will learn next on your own.

**4. Check each step before you commit it,** in that step's thread in your Claude project. Fix what it lists, then commit, tag the finished step `step-NN-done` and push in GitHub Desktop:

```text
Use the work-checker skill to check my step 26 before I commit.
Use the work-checker skill to check my step 27 before I commit.
Use the work-checker skill to check my step 28 before I commit.
```

**5. Submit milestone 7,** last, once everything above is committed, tagged and pushed: update the form with your fork's URL, `28` as the last step you completed and your capstone's evidence of a live worker, which stays your step 25 ([SUBMITTING, section 8](../../SUBMITTING.md#8-submit-your-work)).

**Claude plan:** Claude Pro (Claude Code) for the scorer and drills, and API credit for step 27's drills (a few dollars at most, on the cheapest model that shows the behaviour). The CCDV-F exam fee is paid at registration. **Free route:** run the drills against your free API where the objective allows, but CCDV-F tests Claude: build step 27's drills against the real Claude API, under your spending limit, before you book.

---

← [Class 19](class-19.md) · [All classes](README.md)
