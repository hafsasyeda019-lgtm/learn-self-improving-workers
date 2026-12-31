# Step 28: Timed Practice and Booking

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 28` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

The last exam-preparation step. You plan exam day, sit the Connector sample exam a second time (unless you met its readiness gate in Part I), then sit two unseen, full-length practice exams written for this bootcamp, **Mock A** and **Mock B**, each 70 items in 120 minutes across the CCDV-F guide's eight domains in its weights. Between them you revise what Mock A finds. Then you check yourself against a readiness gate and make your booking decision, with evidence. If you don't meet the gate, you go back to step 27 for the domains that held you back, and sit again.

> 🏬 **Stockroom's ask:** Stockroom pays for the attempt, so it wants a booking decision backed by numbers: two timed sittings of a full-length exam, a score in every domain, and a date you chose because you were ready, not because the calendar said so.

> 🎓 **In a class?** This step is part of **class 20 of 20** (two meetings), with steps 26 and 27. Open the [class 20 workspace](../docs/classes/class-20.md) for the day's plan and prompts. In class (meeting 2): instructions 1 and 2. At home: instructions 3 to 9, with Mock A and Mock B in the practice-questions skill's timed mode, on their own pages or on paper. Then submit milestone 7. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

> ⏱️ **About 8 to 10 hours**, over at least a week: two hours for each of the three sittings, and time between them to revise. Mock B must come at least three days after Mock A.

> 🔗 **If you did Part I's exam steps.** Part I's [step 24](https://github.com/panaversity/learn-mcp/tree/main/step-24-timed-practice) has its own Mock A and Mock B. This step's two mocks are different: new questions, in the CCDV-F guide's domain weights, covering Part II's chapters as well as Part I's, so they are still unseen. If you met Part I's Connector gate, you skip the Connector sitting here (instruction 3), and your Part I scores go into `sittings.md` as earlier rows.

> ⚠️ **About the mocks.** Mock A and Mock B were written for this bootcamp by Claude, with every key checked against the book, but an exam expert has not yet reviewed them. They are not the real exam or a copy of it. If you think a key is wrong, check the book section it names, and [create an issue](https://github.com/panaversity/learn-self-improving-workers/issues) with the question number and the section, never the question's text.

## Learn first

- The exam-day, registration, retake and conduct sections of Anthropic's [CCDV-F exam guide, version 1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf), and the [learning path](https://anthropic-partners.skilljar.com/path/claude-certified-developer-foundations) where you register.
- [PCDV-F Connector sample exam](https://agentfactory.panaversity.org/appendices/exams/developer-foundations/connector-sample-exam/), which you sit for the second time here, unless you met its readiness gate in Part I's step 24.
- Your own `step-26-know-the-exam/exam/baseline.md`, and `step-27-revise-weak-domains/blueprint-after.md` and `pace-drill.md`.

## Why this step matters

A sample exam measures one thing a revision plan can't: whether you can answer 70 scenarios in 120 minutes, under a clock, with nothing to look up. Two full sittings of questions you have never seen show whether your scores hold across different questions, and whether your pace holds to the end. A booking made on that evidence is far more likely to be the only one you pay for.

## What you will learn

- How to plan exam day: pace checkpoints, flagging, reading choose-two items, and the rules for online or test-centre delivery
- How to sit a full-length practice exam honestly, score it by domain and learn from it without ever copying a question
- How to judge readiness from several sittings rather than one good day
- Make your own design call (whether and when to book), and record who decided it

## What you will build

- `exam-day.md`: your plan for exam day, from the guide and your pace drill
- `connector-sitting-2.png`: the Connector sample exam's results page, second sitting (not needed if you met Part I's Connector gate)
- `sittings.md`: one row per sitting (Connector 1 and 2, or your last two Part I sittings; Part I's Mock A and B if you sat them; this step's Mock A and Mock B) with the date, total, and percentage in each domain
- `missed-a.md` and `missed-b.md`: for each mock, the numbers of the items you missed, their domains and the book sections the answers name, never the questions
- `booking.md`: the readiness gate, your result against it, and your booking decision

The mocks live in this folder: [Mock A](mock-a/questions.md) with its [answers](mock-a/answers.md), and [Mock B](mock-b/questions.md) with its [answers](mock-b/answers.md). Don't open either until the day you sit it. Both are Version 2 (27 December 2026), with about half of the questions on shared cases, so don't compare a score with one from the first version. If you sat the first version, about half of the questions are the same, so sit Version 2 at least a week later, and use only its score for the gate below.

## Key concepts

- **Unseen sitting**: A full-length practice exam whose questions you haven't read before; only an unseen sitting measures readiness.
- **Readiness gate**: The scores you must reach before you book, set in advance so a good day can't talk you into booking early.
- **Pace checkpoint**: Where you should be on the clock, such as item 35 at about 60 minutes.
- **Retake wait**: The time you must wait after a failed attempt: 14 days after the first, 30 after the second and 90 after the third, with at most four attempts in a rolling twelve months and the fee charged for each.

## Outline

1. Plan exam day
2. Sitting 2 of the Connector sample exam, if you need it
3. Mock A, scored by domain
4. Revise what Mock A found
5. Mock B
6. The readiness gate, and your booking decision

## Prerequisites

- [Step 27](../step-27-revise-weak-domains/), with `blueprint-after.md` and `pace-drill.md`

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Claude helps you plan and revise, but it never sees a sample exam question, and you never paste a mock question into an AI chat, now or later. Close every AI app while you sit the sample exam, and while you sit a mock on its own page or on paper; the practice-questions skill's timed mode is the one exception for Mock A and Mock B, because it shows each question only during the timed sitting and gives no help until it ends.

**1. Start a new thread for this step.** Sync your fork, pull in GitHub Desktop, and start a new thread for this step in your Claude project. Work in `step-28-timed-practice/`.

**2. Plan exam day.** Write `exam-day.md` yourself, **without AI**: your pace checkpoints (items 18, 35 and 52), when you flag and move on, how you read a choose-two item, how much time you keep for flagged items at the end, and, from the guide, what you need on the day (identification, a clear desk, what is not allowed) and the rules for cancelling or rescheduling online and at a test centre. Then check it.

```text
Read step-28-timed-practice/exam-day.md and my step-27 pace-drill.md. I'll paste the CCDV-F 1.1 guide's sections on exam day, registration and conduct below. List anything in my plan that contradicts the guide or that my pace drill says I'll struggle with, and ask me one question about the hardest part of my plan. Don't rewrite it. Never commit or push.
```

**3. Sitting 2 of the Connector sample exam.** If step 26 used your Part I sittings because you met Part I's readiness gate, skip this sitting: start `sittings.md` with your last two Part I Connector sittings and your Part I Mock A and Mock B scores from that fork's `step-24-timed-practice/work/trend.md`, marked "Part I", and go to instruction 4. Otherwise, at least three days after sitting 1, close every AI app and sit the [Connector sample exam](https://agentfactory.panaversity.org/appendices/exams/developer-foundations/connector-sample-exam/) again, in one sitting, against its clock, following your exam-day plan. Save the results page as `connector-sitting-2.png`. You have seen these questions once, so read this score as a check on Domains 3 and 8 and your pace, not as a measure of readiness. Start `sittings.md` with both Connector sittings.

**4. Mock A.** On another day, sit [Mock A](mock-a/questions.md) in one 120-minute sitting with your notes put away, following your exam-day plan, in one of three ways. **On its own page** ([Mock A](https://panaversity.github.io/learn-self-improving-workers/practice/mock-a.html)): close every AI app; the page runs the 120-minute clock, keeps each case on the screen beside its questions, and shows no answer before the end, then your score by domain and the reasons. Copy the lines it gives you into `my-answers-a.md`. **On paper:** set a 120-minute clock, close every AI app, write your answers on paper or in a plain text file, and when the clock stops, open [its answers](mock-a/answers.md) and score yourself by domain with its table. **In the [practice-questions skill](../docs/practice-questions.md)'s timed mode:** start a new chat and say `Mock A`; it shows one question at a time, records your answer with no verdict and no help of any kind until you finish or the 120 minutes run out, saves your answers as `my-answers-a.md` in this folder, then scores you by domain and goes through what you missed. Either way, add the row to `sittings.md`. In `missed-a.md`, list each missed item's number, domain and the book section its answer names.

**5. Revise what Mock A found.** For each domain under 70 percent, and each objective with two or more misses, go back to step 27's method: re-read the sections in `missed-a.md`, redo or extend the drill, and explain the objective to the skeptical examiner again. Add what you did to `missed-a.md`. Don't re-read Mock A's questions to memorise them: a score on questions you remember measures memory, not readiness.

**6. Mock B.** At least three days after Mock A, sit [Mock B](mock-b/questions.md) the same way: on [its own page](https://panaversity.github.io/learn-self-improving-workers/practice/mock-b.html), on paper or in the skill's timed mode (say `Mock B`; your answers go in `my-answers-b.md`), score it with [its answers](mock-b/answers.md), add it to `sittings.md`, and write `missed-b.md`.

**7. Your design call: book, or revise more.** The rails: the readiness gate below, set before you see your Mock B score, and the guide's rules on fees and retakes. Yours: whether to book now, and for which date, or to go back to step 27 first, and for how long. The gate:

- **Mock B**: at least 80 percent overall (56 of 70), with no domain below 70 percent
- **Mock A**: at least 75 percent overall, so one good day can't carry you
- **Pace**: you reached item 35 by about 60 minutes in both mocks, with time left for flagged items
- **Blueprint**: no objective in `blueprint-after.md` still rated *not practised*

These are study targets, not the exam's pass mark: CCDV-F reports a scaled score from 100 to 1,000 and passes at 720, and no practice percentage predicts it exactly. If you miss the gate, go back to step 27 for the domains that held you back, then re-sit the Connector sample exam (if Domains 3 or 8 held you back) and whichever mock is older, at least a week later, knowing a second sitting of a seen mock counts for less. Write `booking.md`: your result against each line of the gate, at least two options (for example, book for a date two weeks out, or revise one more week and re-sit), the one you chose and why, the date, and what you will do if you don't pass (the retake waits and the fee). Put the decision in the Decisions table of `NOTES.md` and commit it in GitHub Desktop (`step-28: design call`) before you ask Claude ([how](../docs/design-calls.md)).

```text
Read step-28-timed-practice/sittings.md, booking.md and my design call in NOTES.md. Don't make the decision for me. Check my scores against each line of the gate, tell me where my evidence is weakest, and ask me the one question most likely to change my decision. Record my final choice in the Decisions table, marked "Me". Never commit or push.
```

**8. Book, if you decided to.** Register through your certification page on the Anthropic Partner Academy and schedule with Pearson, online or at a test centre, as the guide describes. Note the date in `booking.md`. After the exam, add your result and the score report's percentage in each domain to `NOTES.md`, so you can see how your practice scores compared.

**9. Review and commit.** Review, commit, tag and push yourself in GitHub Desktop.

## Testing targets

- Three timed sittings (Connector 2, Mock A, Mock B), or two if you met Part I's Connector gate, each in one sitting with no AI app open (or a mock in the practice-questions skill's timed mode), each in `sittings.md` with a score in every domain
- Mock B at least three days after Mock A
- `missed-a.md`, `missed-b.md` and every prompt in this thread hold no exam or mock question

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Ask me what my two mock scores say about whether I am ready, and what they can't say. Then ask me why I missed the questions I missed: knowledge, reading or time. Don't open the mocks or the sample exam. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] `exam-day.md`, written by you and checked against the guide
- [ ] `connector-sitting-2.png` (or your Part I sittings, if you met Part I's Connector gate), and `sittings.md` with every sitting's date, total and domain scores
- [ ] `missed-a.md` (with what you revised) and `missed-b.md`: item numbers, domains and book sections only
- [ ] `booking.md`: your result against each line of the readiness gate, and your decision with its date or the revision it waits for
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before you asked Claude
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-28-done` and pushed

## References

- Anthropic's [CCDV-F exam guide, version 1.1](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf) and [learning path](https://anthropic-partners.skilljar.com/path/claude-certified-developer-foundations)
- [PCDV-F Connector sample exam](https://agentfactory.panaversity.org/appendices/exams/developer-foundations/connector-sample-exam/)
- [The FDE 2027 Master Plan](https://agentfactory.panaversity.org/fde-2027-master-plan/)

---

← [Step 27: Revise Your Weak Domains](../step-27-revise-weak-domains/) · [Roadmap](../README.md#roadmap)
