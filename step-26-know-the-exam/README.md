# Step 26: Know the Exam

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 26` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

The first of three exam-preparation steps. Building the worker was the foundation, but the exam also needs a second skill: reading a short scenario about someone else's system, at the moment something goes wrong, and choosing the *best* next step, fast, with no AI to help. In this step you learn the CCDV-F 1.1 exam itself, map its 24 objectives to the evidence in your Part I and Part II forks, gather your practice-question scores from steps 1 to 25, learn how the guide's sample questions think, and measure where you start in every domain. If you did Part I's exam steps, you start from that work rather than repeating it. Step 27 revises what this step finds, and step 28 takes you to two full mock exams, a readiness gate and a booking decision.

> 🏬 **Stockroom's ask:** Stockroom will pay for one CCDV-F attempt for each of its FDEs, so it wants you to book only when you are ready. Before you revise anything, it wants the facts: what the exam is, which objectives you have really practised, and a measured starting score in every domain.

> 🎓 **In a class?** This step is part of **class 20 of 20** (two meetings), with steps 27 and 28. Open the [class 20 workspace](../docs/classes/class-20.md) for the day's plan and prompts. In class (meeting 1): instructions 1 to 5 and 7. At home: instructions 6 and 8. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

> ⏱️ **About 5 to 7 hours**, including two hours for the sample exam. Sit the sample exam in one sitting, against its clock. About 3 to 4 hours if you did Part I's exam steps and don't need to sit it again.

> 🔗 **Coming from Part I's exam steps.** [Part I](https://github.com/panaversity/learn-mcp) ends with three exam steps of its own: [step 22](https://github.com/panaversity/learn-mcp/tree/main/step-22-know-the-exam) (Know the Exam), [step 23](https://github.com/panaversity/learn-mcp/tree/main/step-23-revise-weak-domains) (Revise Your Weak Domains) and [step 24](https://github.com/panaversity/learn-mcp/tree/main/step-24-timed-practice) (Timed Practice and Booking). They prepare you for PCDV-F Exam 3, the Connector Exam, and leave a `work/` folder in each step of your Part I fork. If you did them, this step builds on that folder: you extend Part I's blueprint instead of starting a new one, you fill in the rows Part I marked "Part II", and you don't sit the Connector sample exam again unless your last sitting is old. Instructions 3, 4 and 6 say how. If you didn't, follow every instruction as written.

## Learn first

- **Anthropic's [Claude Certified Developer: Foundations exam guide, version 1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf)** (effective December 7, 2026). The whole guide: the exam's facts, the eight domains with their weights and 24 objectives, the three sample questions with their explanations, registration, the retake policy and the rules on exam day. This step works through it.
- **Anthropic's [CCDV-F learning path](https://anthropic-partners.skilljar.com/path/claude-certified-developer-foundations)** on the Anthropic Partner Academy, where you register and where Anthropic's own preparation material lives.
- [The FDE 2027 Master Plan: Exam 3, PCDV-F Connectors](https://agentfactory.panaversity.org/fde-2027-master-plan/#exam-3-pcdv-f-connectors) and [Exam 4, PCDV-F Full](https://agentfactory.panaversity.org/fde-2027-master-plan/#exam-4-pcdv-f-full). Panaversity's two developer exams, what each tests, and why Chapter 31 is on PCDV-F but not on CCDV-F.
- [PCDV-F Connector sample exam](https://agentfactory.panaversity.org/appendices/exams/developer-foundations/connector-sample-exam/). 70 questions in 120 minutes on Chapters 12 to 20, written to the CCDV-F guide's eight domains. You sit it here, unless you already met its readiness gate in Part I's step 24.
- This bootcamp's [CCDV-F skills map](../docs/ccdv-f-skills-map.md) and Part I's [CCDV-F skills map](https://github.com/panaversity/learn-mcp/blob/main/docs/ccdv-f-skills-map.md). Which step practised which objective, and the evidence each left in your fork.

**What is not on CCDV-F.** Chapter 31 (memory, dreaming and governed learning) and From Skills to Income are not on Anthropic's exam. Panaversity's PCDV-F Full exam covers Chapter 31 with its own questions. In this bootcamp, practice questions on those parts are marked *PCDV-F only*.

## Why this step matters

The exam doesn't ask you to build anything. It shows you someone else's agent, API call or pipeline when it misbehaves, and asks what to do next. Three of the four choices are tempting, because each sounds like good practice: add a stronger instruction to the prompt, switch to a bigger model, retry harder. The right answer is usually the one that fixes the cause in the right layer, with the least change and a check you can trust. You have made those choices many times in this bootcamp, on Stockroom's worker. This step teaches you to recognise them in a stranger's system.

It also makes your preparation honest. A score is evidence, like an eval result. Before you revise, you measure where you are from three sources: your practice-question scores, your own rating of each objective with its evidence, and a timed sample exam. Revising on a feeling wastes time on what you already know.

## What you will learn

- What CCDV-F 1.1 tests, how it is delivered and scored, what it costs, and its retake rules
- How the eight domains and 24 objectives map to the work in your two forks, and where the gaps are
- How the guide's sample questions are built, and the patterns behind their right answers
- How to read a sample exam's results by domain, and find your weakest domains and objectives from evidence
- Make your own design call (which domains and objectives to revise first), and record who decided it

## What you will build

An `exam/` folder in this step's folder, written by you, with Claude's help where an instruction says so:

- `exam/exam-facts.md`: the facts of CCDV-F 1.1 and of PCDV-F Exams 3 and 4, in your own words, checked against the guide
- `exam/blueprint.md`: the 24 objectives, each with the steps in Part I and Part II where you practised it, the file in your fork that proves it, and your own rating
- `exam/readiness.md`: your practice-question scores from steps 1 to 25, by domain
- `exam/patterns.md`: the patterns behind the guide's three sample questions, each with a moment from your own work
- `exam/connector-sitting-1.png` and `exam/missed.md`: the sample exam's results page, and the book sections behind your misses (never the questions); if you met Part I's readiness gate, you reuse Part I's sittings instead of a new one
- `exam/baseline.md`: your starting point in every domain, and the domains and objectives you will revise first

No code, no deploy and no Neon branch this step.

## Key concepts

- **Scenario item**: A short situation, a question about it and four choices; each item says how many to select.
- **Distractor**: A wrong choice written to look right, usually because it fixes the wrong layer, trusts the model's word, or goes further than the problem needs.
- **Objective**: One of the guide's 24 skills, such as 2.4 Integration Resilience; the unit you revise by.
- **Domain score**: Your percentage correct in one of the eight domains; the CCDV-F score report shows it, and it tells you what to revise.
- **Scaled score**: The CCDV-F result, from 100 to 1,000, where 720 passes; it can't be worked out from a practice percentage, which is why step 28 uses a readiness gate instead.
- **Baseline**: Your measured starting score in each domain, taken before you revise, so you can tell later whether revision worked.

## Outline

1. The exam's facts
2. The blueprint, objective by objective, with your evidence
3. Your practice-question scores
4. How the guide's questions think
5. Sitting 1 of the Connector sample exam, or your Part I sittings
6. Your starting point, and what you will revise first

## Prerequisites

- [Step 25](../step-25-capstone-self-improving-worker/), or at least steps 1 to 24, with each step's practice questions answered and scored in its `NOTES.md`
- Your Part I fork, if you did [Part I](https://github.com/panaversity/learn-mcp), because Domains 3 and 8 lean on it, and its `work/` folders if you did Part I's exam steps 22 to 24

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first. In the exam steps Claude helps you prepare, but it **never sees a sample exam or mock question**: close every AI app while you sit one, and never copy one into an AI chat, now or later. Record only question numbers, domains and book sections.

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

**6. Sitting 1 of the Connector sample exam.** If you met the readiness gate in Part I's step 24 (two sittings in a row at 85 percent or better, no domain below 75 percent), **don't sit it again here**: copy your last two Part I sittings' domain scores from that fork's `step-24-timed-practice/work/trend.md` into `NOTES.md`, link the file, and write `exam/missed.md` from Part I's `step-22-know-the-exam/work/missed.md` and later misses. Those scores are your Connector baseline. Sit it once more only if your last sitting was more than three months ago, as a check on what you have kept. If you didn't meet Part I's gate, or didn't do Part I's exam steps, sit it now: on another day if you can, close every AI app, sign in on the book's site so your attempt is saved, and sit the [PCDV-F Connector sample exam](https://agentfactory.panaversity.org/appendices/exams/developer-foundations/connector-sample-exam/) in one sitting, against its 120-minute clock. Pace yourself: at question 35, about 60 minutes should have passed. Flag any question you are unsure of and come back to it at the end rather than stalling. Save the results page as `exam/connector-sitting-1.png`, and copy your score in each domain into `NOTES.md`. The book's practice target is 51 of 70 (73 percent): a study guide, not a pass mark. In `exam/missed.md`, list the lesson the results page names for each question you missed, with its domain, but never the question itself.

**7. Your design call: where you start.** The rails: the evidence decides, and you never revise from a sample exam's questions, only from the book sections behind them. Yours: which two or three domains, and which objectives inside them, you will revise first in step 27, weighing each domain's weight in the guide against how weak it is. A heavily weighted domain that is a little weak can matter more than a light one that is very weak. Write `exam/baseline.md` yourself: one row per domain with the weight, your practice-question percentage, your Connector percentage, from your sitting here or your last Part I sitting (Domains 3 and 8 lean on it most, since the Connector exam covers Chapters 12 to 20), and your ratings from `blueprint.md`; then your choice and why. In the Decisions table of `NOTES.md`, write at least two ways you could choose, the one you chose and why, and commit it in GitHub Desktop (`step-26: design call`) before you ask Claude ([how](../docs/design-calls.md)).

```text
Read my baseline.md and my design call in NOTES.md. Don't tell me what to revise. Check my arithmetic against readiness.md and the Connector scores I recorded in NOTES.md, tell me where my sources disagree and what each disagreement could mean, and ask me the one question most likely to change my choice. Record my final choice in the Decisions table, marked "Me". Never commit or push.
```

**8. Review and commit.** Use the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) on the files you wrote (not on any exam question), then review, commit, tag and push yourself in GitHub Desktop.

## Testing targets

- Every figure in `exam-facts.md` matches the guide
- Every file `blueprint.md` names exists in your forks
- Three rows of `readiness.md` match the `NOTES.md` files they came from
- `missed.md` and every prompt in this thread hold no exam or sample question

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Ask me what makes one option the best when two look right. Then ask me which domain was my weakest, and which work of mine belongs to it. Don't open the sample exam or the mocks. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] `exam/exam-facts.md`, checked against the guide, with every correction made by you
- [ ] `exam/blueprint.md`: all 24 objectives, each with its evidence (or "none found") and your own rating
- [ ] `exam/readiness.md`: your practice-question scores from steps 1 to 25, with missing scores marked "missing"
- [ ] `exam/patterns.md`, written by you, each pattern tied to a step and file in your own work
- [ ] `exam/connector-sitting-1.png` and `exam/missed.md`: one timed sitting with no AI app open, and book sections and domains only; or, if you met Part I's readiness gate, a link in `NOTES.md` to your Part I `work/trend.md` and a `missed.md` built from Part I's
- [ ] `exam/baseline.md`: every domain from all sources, and the domains and objectives you will revise first
- [ ] `NOTES.md`: your Connector score by domain (from this step's sitting or your last two Part I sittings), and how many hours the step took you
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before you asked Claude
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-26-done` and pushed

## References

- Anthropic's [CCDV-F exam guide, version 1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf) and [learning path](https://anthropic-partners.skilljar.com/path/claude-certified-developer-foundations)
- [The FDE 2027 Master Plan](https://agentfactory.panaversity.org/fde-2027-master-plan/)
- [PCDV-F Connector sample exam](https://agentfactory.panaversity.org/appendices/exams/developer-foundations/connector-sample-exam/)
- This bootcamp's [CCDV-F skills map](../docs/ccdv-f-skills-map.md), and Part I's exam steps [22](https://github.com/panaversity/learn-mcp/tree/main/step-22-know-the-exam), [23](https://github.com/panaversity/learn-mcp/tree/main/step-23-revise-weak-domains) and [24](https://github.com/panaversity/learn-mcp/tree/main/step-24-timed-practice)

---

← [Step 25: Capstone](../step-25-capstone-self-improving-worker/) · [Roadmap](../README.md#roadmap) · [Step 27: Revise Your Weak Domains](../step-27-revise-weak-domains/) →
