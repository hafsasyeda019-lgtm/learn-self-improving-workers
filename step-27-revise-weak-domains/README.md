# Step 27: Revise Your Weak Domains

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 27` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

The second exam-preparation step. Step 26 measured where you stand; this step raises your weakest domains on purpose. You revise objective by objective, not chapter by chapter: for each objective in your plan you re-read the book lesson that teaches it, prove it in a short drill that calls the real API or tool, explain it to a skeptical examiner, and test yourself again without help. Then you write practice questions of your own, check every answer key against the book, and drill the exam's pace. You end the step knowing which objectives you now trust, with evidence.

> 🏬 **Stockroom's ask:** Stockroom has seen your baseline. Before it pays for an exam, it wants to see that the weak spots were worked on, one objective at a time, and that the scores moved.

> 🎓 **In a class?** This step is part of **class 20 of 20** (two meetings), with steps 26 and 28. Open the [class 20 workspace](../docs/classes/class-20.md) for the day's plan and prompts. In class (meeting 2): instructions 1 and 2. At home: instructions 3 to 8. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

> ⏱️ **About 10 to 14 hours.** Spread it over at least three days: step 28's next sitting must come at least three days after step 26's.

## Learn first

- Your own `step-26-know-the-exam/exam/baseline.md`, `blueprint.md` and `missed.md`: where you start.
- The objective list in Anthropic's [CCDV-F exam guide, version 1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf): the exact words of each objective you will revise.
- This bootcamp's [CCDV-F skills map](../docs/ccdv-f-skills-map.md) and Part I's [CCDV-F skills map](https://github.com/panaversity/learn-mcp/blob/main/docs/ccdv-f-skills-map.md): the steps, and so the book lessons, behind each objective.
- The **Check yourself** page at the end of each book chapter you revise, such as [Chapter 30's](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/check-yourself/): the chapter's own self-test.

## Why this step matters

Re-reading everything feels like work but moves a score slowly. Revising the few objectives behind your misses, and practising each until you can say why every wrong choice is wrong, moves it fast. The drills matter most: an objective you have seen fail and fixed in your own code, such as a request that is too large or a cache that never hits, is one you recognise in a stranger's scenario within seconds.

The step also trains a habit the exam itself tests: don't trust an answer key, including one an AI wrote. You check it against the source, the same way you checked the worker's evidence against the data.

## What you will learn

- How to turn missed questions into a revision plan by objective
- How to revise an objective so it lasts: read, prove it in a drill, then test yourself without help
- How to rule out the three wrong choices, and name what is wrong with each
- How to check an AI-written answer key against the book
- How to pace yourself at about 1 minute 43 seconds an item
- Make your own design call (your revision plan), defend it against Claude's challenge, and record who decided what

## What you will build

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

## Key concepts

- **Revision plan**: The objectives you will revise, in order, with the time each gets; your own design call.
- **Drill**: A short program that makes one objective's behaviour happen in front of you.
- **Ruling out**: Naming what is wrong with each wrong choice, not only picking the right one.
- **Answer key check**: Confirming each key against the book section that teaches it before you count a score.
- **Pace**: About 1 minute 43 seconds an item; 35 items in about 60 minutes.

## Outline

1. Plan by objective
2. Revise each objective: read, drill, test
3. Explain it to a skeptic
4. Write practice questions, then argue with the key
5. Drill the pace
6. Decide what moved

## Prerequisites

- [Step 26](../step-26-know-the-exam/), with `baseline.md` and its design call committed

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Claude helps you revise, but it never sees a sample exam or mock question. Record only book sections and domains from those.

**1. Start a new thread for this step.** Sync your fork, pull in GitHub Desktop, and start a new thread for this step in your Claude project. Work in `step-27-revise-weak-domains/`.

**2. Your design call: the revision plan.** The rails: you revise by objective, every objective in your plan gets a drill and a self-test, and no exam or mock question is used. Yours: which objectives go in the plan (at least those in your two weakest domains, plus any objective with two or more misses or rated *not practised*), in what order, and how many hours each gets. Write `revision-plan.md` yourself: for each objective, the book lessons that teach it (from the skills maps and the misses in `missed.md`), the drill you will build, and its hours. In the Decisions table of `NOTES.md`, write at least two ways to plan it, the one you chose and why, and commit it in GitHub Desktop (`step-27: design call`) before you ask Claude ([how](../docs/design-calls.md)).

```text
Read step-26-know-the-exam/exam/baseline.md, blueprint.md and missed.md, then my revision-plan.md and design call in NOTES.md. Don't write my plan. Check every lesson I matched to an objective against the CCDV-F guide's objective text and the skills maps, list any miss in missed.md that my plan doesn't cover, tell me what my order and hours cost, and ask me the one question most likely to change my plan. When I have decided, record my final choice in the Decisions table, marked "Me". Never commit or push.
```

**3. Revise each objective.** For each objective in your plan, in order:

- Re-read the lessons it names, and do the chapter's **Check yourself** page again.
- Answer again, on your own, every practice question you missed in steps 1 to 25 on this objective, and write in one line what was wrong with each wrong choice.
- Write a short brief for the drill and build it with Claude in `drills/<objective>/`:

```text
Read my brief in step-27-revise-weak-domains/drills/<objective>/BRIEF.md. Plan the smallest TypeScript program that makes this behaviour happen against the real API or tool, using my bootcamp Console workspace key from .env, the cheapest model tier that shows it, and a hard cap on calls. Show me the plan first. After I approve, build it, run it, and save the output in drills/<objective>/output.md. Explain each line of the output that matters to the objective. Never commit or push.
```

- Close the thread's code and write, **without AI**, three sentences in `revision-plan.md`: what the objective asks, what your drill showed, and the mistake a scenario would tempt you to make.

**4. Explain it to a skeptic.** For each objective, in a new thread:

```text
Be a skeptical CCDV-F examiner. I'll explain one objective in my own words: <objective>. Ask me three hard follow-up questions, one at a time, each a short scenario about someone else's system, and never give me the answer. When I've answered all three, tell me which answers were weak and the book section I should check for each. Don't write exam-style questions with options.
```

Save the questions and your answers in `explain-it.md`, and check every point it called weak against the book yourself.

**5. Write practice questions, then argue with the key.**

```text
Write twelve scenario questions in the CCDV-F 1.1 style, six on each of my two weakest domains: <domains>. Each is a short situation in an organization that is not Stockroom, a question, four choices and "Choose one" or "Choose two". Each tests one objective from the guide, names it, and names the book lesson (agentfactory.panaversity.org) that teaches it. Make the wrong choices tempting and about as long as the right one. Put all twelve answers, with one line on why each wrong choice is wrong, at the end of the file, after a line of dashes. Save it as step-27-revise-weak-domains/practice-questions.md. Never commit or push.
```

Answer all twelve before you scroll to the key. Then check every key against the lesson it names. Where you disagree with a key, or the lesson doesn't support it, write under the question what is wrong and what the right answer is, with the section that settles it. Count your score only after the keys are checked.

**6. Drill the pace.** In a fresh thread, ask Claude for twenty new scenario questions spread across all eight domains in the guide's weights, with the key held back until you ask for it. Answer all twenty in one go in 35 minutes, noting the time at every fifth question. Check the key against the book as in instruction 5. In `pace-drill.md`, record your time for each block of five, your score, and which kind of question slowed you down. If any block took more than nine minutes, write one change you will make in step 28 (for example: read the question line before the scenario, or flag and move on at two minutes).

**7. Decide what moved.** In `NOTES.md`, compare each objective's evidence before and after: your step 26 rating, the missed practice questions you now answer right, your drill, your practice-question and pace-drill scores. Rate each objective again in a copy of `blueprint.md` (`blueprint-after.md`), and say which objectives you trust now and which you will watch in step 28.

**8. Review and commit.** Use the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) on your drills and notes, then review, commit, tag and push yourself in GitHub Desktop.

## Testing targets

- Every drill runs and its `output.md` shows the behaviour its objective names
- Every key in `practice-questions.md` is checked against the lesson it names, with any correction written down
- `pace-drill.md` shows four blocks of five, each timed

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Choose one of my weak objectives and have me teach it to you with an example from Stockroom. Then ask me for a case where the opposite choice would be right. Don't open the sample exam or the mocks. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] No secrets are committed (the drills read the key from a git-ignored `.env`)
- [ ] `revision-plan.md` covers your two weakest domains and every objective with two or more misses, each with its lessons, drill, hours and your three sentences
- [ ] `drills/`: one runnable drill per objective in the plan, each with its brief and `output.md`
- [ ] `explain-it.md`, with every weak point checked against the book by you
- [ ] `practice-questions.md`, with every key checked and any wrong key corrected, and your score
- [ ] `pace-drill.md`, with the time for each block of five and one change for step 28 if a block was slow
- [ ] `blueprint-after.md` and `NOTES.md`: what moved, objective by objective
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before you asked Claude
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-27-done` and pushed

## References

- Anthropic's [CCDV-F exam guide, version 1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf)
- [Part III. Building AI Workers](https://agentfactory.panaversity.org/building-ai-workers/overview/)
- This bootcamp's [CCDV-F skills map](../docs/ccdv-f-skills-map.md)

---

← [Step 26: Know the Exam](../step-26-know-the-exam/) · [Roadmap](../README.md#roadmap) · [Step 28: Timed Practice and Booking](../step-28-timed-practice/) →
