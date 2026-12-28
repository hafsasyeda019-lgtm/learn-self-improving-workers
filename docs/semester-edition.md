# The Semester Edition: the Bootcamp in Twenty Classes

The semester edition is a timetable for this bootcamp: **twenty classes of 3 hours**, from the Step 00 readiness check to the exam steps 26 to 28. Classes 19 (the capstone) and 20 (the exam) each have two meetings, so there are 22 meetings, 66 hours in class. It runs one class a week over two terms, can be squeezed into one semester (see [Semester, two quarters or the fast track](#semester-two-quarters-or-the-fast-track)), and works just as well if you study on your own (see [On your own](#on-your-own)). It keeps every step, every design call, every prompt, every practice question, both mocks and every defence. This page says which of each step's instructions are done in class and which at home, and each step repeats its own line in a 🎓 note at its top. Every step's `NOTES.md` follows [one layout](notes-template.md), which records your route and your hours in class and at home.

> 🧪 **New, and being piloted.** The hours are estimates nobody has measured in class yet, so log your hours in class and at home in every step's `NOTES.md`: they decide what changes next.

## How it works

**Each class has a workspace** ([Your class, week by week](classes/README.md) lists them): one page with the reading, the job, the new words, your design calls, what you'll make, a time plan for the 3 hours, every instruction and prompt for today copied from the steps, the boxes to tick before you leave, and the home work with its exact prompts. Start each class from it; the steps stay the reference.

**1. Before class, you read.** Each workspace starts with **Before class: read in the book**: the one lesson to read if you read only one, then the step's other *Learn first* lessons.

**2. In class, you decide, build and check.** Each class opens with a recall and a 10 to 15 minute concept talk. Then you write the step's design call with every AI app closed and commit it, plan the step with Claude in your step's thread, build it, run the worker and read its trace. Most classes end with a peer check, in which a classmate tries to break your worker; some add a client role-play, an AI-free challenge or a defence rehearsal. Every class ends with the work-checker skill and a commit. No class time goes to practice questions.

**3. At home, you finish, practise and reflect.** Plan about **5 to 8 hours a week** on average: finish the step's instructions (the run evidence, `run.md`, `trace.png` and from step 6 `portal.png`, is usually home work, and so is the eval report from step 8), answer the practice questions on the step's practice page or with the practice-questions skill (each answered on your own before you see the verdict), write `NOTES.md` and your reflection, check each step with the work-checker skill, commit, tag `step-NN-done` and push, and read for the next class. The capstone (class 19) and the exam steps (class 20) need much more. [Your home work budget](#your-home-work-budget) gives each class's hours, how to smooth the heavy weeks, and what to cut first when you are short of time.

**4. Nothing is cut.** Every instruction, every design call, every checklist item, every test and every eval is done as the step says. The semester edition only decides where each instruction is done. One rule never moves: a design call is written and committed before you ask Claude about it, in class or at home.

## Twenty classes

"In class" and "At home" give each step's instruction numbers. The At home column always also holds the run evidence, the practice questions, `NOTES.md` and the reflection, the work-checker's check, the tag and the reading for the next class. "Total work" is the bootcamp's estimate for the class, in class and at home together, the same as in the [Student Guide](student-guide.md#how-every-class-works).

| Class | Steps | In class | At home | Total work | Submit after it |
| --- | --- | --- | --- | --- | --- |
| 1 | 00, 01 | Step 00: instructions 1 and 2 (fork, Claude project, Console workspace, the two skills). Step 01: instructions 1 to 5, with the design call on what counts as a match | Step 00: the six checks, instructions 3 and 4. Step 01: instructions 6 and 7 | 5 to 9 hours | |
| 2 | 02, 03 | Step 02: instructions 1 to 5. Step 03: instructions 1 and 2 (`ARCHITECTURE.md`, AI closed), and the client role-play | Step 02: instruction 6. Step 03: instructions 3 to 7, with its design call | 10 to 14 hours | |
| 3 | 04 | Instructions 1 to 5; an AI-free challenge and a defence rehearsal | Instructions 6 and 7, a second AI's review, **defence 1** (instruction 8) | 6 to 8 hours | Milestone 1 |
| 4 | 05 | Instructions 1 to 5, with the client role-play | Instruction 6, and a second session for the other company | 6 to 8 hours | |
| 5 | 06 | Instructions 1 to 5 | Instructions 6 and 7 | 6 to 8 hours | |
| 6 | 07 | Instructions 1 to 4; an AI-free challenge and a defence rehearsal | Instructions 5 and 6, a second AI's review, **defence 2** (instruction 7) | 6 to 8 hours | Milestone 2 |
| 7 | 08 | Instructions 1 to 4, with the client role-play | Instructions 5 (its design call) and 6, the CI workflow | 8 to 10 hours | |
| 8 | 09, 10 | Step 09: instructions 1 to 5 | Step 09: instruction 6. Step 10: all of it, instructions 1 to 5 | 10 to 14 hours | |
| 9 | 11 | Instructions 1 to 4; an AI-free challenge and a defence rehearsal | Instruction 5, a second AI's review, **defence 3** (instruction 6) | 6 to 8 hours | Milestone 3 |
| 10 | 12 | Instructions 1 to 4, with the client role-play | Instructions 5 to 7 | 8 to 10 hours | |
| 11 | 13 | Instructions 1 to 5 | Instructions 6 and 7 | 7 to 9 hours | |
| 12 | 14, 15 | Step 14: instructions 1 to 4. Step 15: instructions 1 and 2 | Step 14: instruction 5 and the first canary release. Step 15: instructions 3 to 5, with its design call | 11 to 15 hours | |
| 13 | 16 | Instructions 1 to 4; an AI-free challenge and a defence rehearsal | Instructions 5 and 6, a second AI's review, **defence 4** (instruction 7) | 7 to 9 hours | Milestone 4 |
| 14 | 17, 18 | Step 17: instructions 1 to 5 | Step 17: instruction 6. Step 18: all of it, instructions 1 to 5 | 12 to 16 hours | |
| 15 | 19 | Instructions 1 to 5 | Instructions 6 and 7 | 8 to 10 hours | |
| 16 | 20 | Instructions 1 to 4; an AI-free challenge and a defence rehearsal | Instruction 5, a second AI's review, **defence 5** (instruction 6) | 7 to 9 hours | Milestone 5 |
| 17 | 21, 22 | Step 21: instructions 1 to 4. Step 22: instructions 1 and 2, with the client role-play | Step 21: instructions 5 and 6. Step 22: instructions 3 to 6 | 12 to 16 hours | |
| 18 | 23, 24 | Step 23: instructions 1 to 3. Step 24: instructions 1 to 3, with the client role-play | Step 23: instructions 4 to 6, the business-value sheet. Step 24: instructions 4 to 6 | 12 to 16 hours | |
| 19 | 25 | Two meetings. Meeting 1: instructions 1 and 2, the room's challenge of your extras, an AI-free challenge. Meeting 2, a week or two later: instruction 3 with the instructor on hand, and a defence rehearsal | The rest of instruction 3, instructions 4 to 6, the demo video, the required reading, a second AI's review, **defence 6** | 20 to 30 hours, over two to three weeks | Milestone 6 |
| 20 | 26, 27, 28 | Two meetings. Meeting 1: step 26 instructions 1 to 5 and 7. Meeting 2, after your sitting 1: step 27 instructions 1 and 2, step 28 instructions 1 and 2 | Step 26: instruction 6 (the Connector sitting, unless Part I's gate was met) and 8. Step 27: instructions 3 to 8. Step 28: instructions 3 to 9: Mock A and Mock B (in the skill's timed mode, on their own pages or on paper), the booking decision | 23 to 31 hours, over at least two weeks | Milestone 7 (exam ready) |

Every class's workspace gives the same split with the exact prompts. Defences are recorded at home, in one take ([SUBMITTING, section 10](../SUBMITTING.md#10-defend-your-project)). Mock A and Mock B are sat at least three days apart, timed, either with every AI app closed, on their own pages or on paper, or in the practice-questions skill's timed mode (no help until the end). The book's sample exam is always sat without AI.

## Your home work budget

A 3-hour class normally comes with about 6 hours of study outside it, about two hours for each hour in class. Classes 1 to 18 ask for 93 to 143 hours at home in all, about 5 to 8 hours a class: on that norm on average, but uneven, because some classes carry two steps. Here is each class's home work, which is its total work minus its time in class:

| Class | Steps | At home | Week |
| --- | --- | --- | --- |
| 1 | 00, 01 | 2 to 6 hours | Light |
| 2 | 02, 03 | 7 to 11 hours | Heavy |
| 3 | 04 | 3 to 5 hours, plus defence 1 | Light |
| 4 | 05 | 3 to 5 hours | Light |
| 5 | 06 | 3 to 5 hours | Light |
| 6 | 07 | 3 to 5 hours, plus defence 2 | Light |
| 7 | 08 | 5 to 7 hours | Normal |
| 8 | 09, 10 | 7 to 11 hours | Heavy |
| 9 | 11 | 3 to 5 hours, plus defence 3 | Light |
| 10 | 12 | 5 to 7 hours | Normal |
| 11 | 13 | 4 to 6 hours | Normal |
| 12 | 14, 15 | 8 to 12 hours | Heavy |
| 13 | 16 | 4 to 6 hours, plus defence 4 | Normal |
| 14 | 17, 18 | 9 to 13 hours | Heaviest |
| 15 | 19 | 5 to 7 hours | Normal |
| 16 | 20 | 4 to 6 hours, plus defence 5 | Normal |
| 17 | 21, 22 | 9 to 13 hours | Heaviest |
| 18 | 23, 24 | 9 to 13 hours | Heaviest |
| 19 | 25 | 14 to 24 hours, over two to three weeks | The capstone |
| 20 | 26, 27, 28 | 17 to 25 hours, over at least two weeks | The exam steps |

**Smooth the heavy weeks.** The two-step classes (2, 8, 12, 14, 17 and 18) carry the most home work. Finish the first step's build before anything else, because the next step starts from a copy of it; the second step can run into the next week, which is lighter after classes 2, 8 and 12. After the milestone classes (3, 6, 9, 13 and 16), the second AI's review and the defence may move into the next week; submit that milestone once both are done, before the class after next. Classes 17 and 18 come back to back: if you can, take a catch-up week between them.

**Short of time? Cut these first.** They help, but no step asks for them:

- the book's quiz questions and new Claude-written questions (the step's own practice questions are enough);
- more than one improvement round after the second AI's review (the tests, the eval and the checklist decide when a step is done, not a grade of 9.5);
- the optional ports to OpenAI (steps 1 and 4) and any other task a step marks optional.

**Never cut** a design call, a test, the eval target, a checklist item, the cross-tenant suite, the run evidence, a defence or the reflection: those are what the step is graded on.

## Submitting in a class

Each step is still tagged `step-NN-done` when it is finished, and graded out of 10 by the rubric in [SUBMITTING, section 9](../SUBMITTING.md#9-how-each-step-is-graded). In a class you submit **after each milestone**, so you get feedback while there is time to use it: update the same form with your fork's URL, the last step you completed, its portal URL and your latest defence link after classes 3, 6, 9, 13, 16, 19 and 20 (the "Submit after it" column). If you take the bootcamp on your own, you submit once, at the end ([SUBMITTING, section 8](../SUBMITTING.md#8-submit-your-work)).

## Semester, two quarters or the fast track

| | One class a week (recommended) | One semester (about 15 weeks) | Fast track |
| --- | --- | --- | --- |
| The classes | The 20 classes over about 24 weeks: classes 1 to 18 one a week, then two meetings each for classes 19 and 20. Two quarters fit it well: classes 1 to 9 (milestones 1 to 3) in the first, classes 10 to 20 in the second | Seven weeks hold two classes, the same pairs the fast track joins (1 and 2, 4 and 5, 7 and 8, 10 and 11, 12 and 13, 14 and 15, 17 and 18), so classes 1 to 18 take 11 weeks, and classes 19 and 20 take two weeks each | 13 fast classes, F1 to F13, each joining one or two classes ([Normal track and fast track](student-guide.md#normal-track-and-fast-track)); for learners who finished the whole of Part I and pass every Step 00 check at the first try |
| Home work | About 5 to 8 hours a week, more after the two-step classes ([budget](#your-home-work-budget)) | About 8 to 13 hours a week, because the same work fits into fewer weeks | 15 to 20 hours a week |
| The capstone and the exam | Each runs on for two to three weeks after its class; plan for the exam after the last class | The same: the capstone and the exam steps finish after the semester | The same |

The steps, the checks, the defences and the grading are the same on every route. Only the number of weeks changes.

## On your own

You can take the semester edition without a class. Read every "class N" as your own 3-hour build session N, and keep its order. One build session and 5 to 8 hours at home a week finish steps 1 to 24 in about 18 weeks; the capstone and the exam steps take about five weeks more. In all, plan about 190 to 258 hours, the bootcamp's own estimate ([How long it takes](../README.md#roadmap)).

Five parts of the route assume a class. On your own, use these stand-ins:

| In a class | On your own |
| --- | --- |
| The instructor's 10 to 15 minute concept talk | Read the step's starred lesson and its **Key concepts** before the build session, not after |
| A client role-play with your study buddy | Ask a fresh Claude thread to play the client in the workspace's role-play, with the prompt below, and write down what you learned before you make the design call |
| A peer check by a classmate | Ask a fresh Claude thread to act as another company and try to reach your company's data, sessions or memory, and to try an action that should need approval; then read the trace yourself |
| A defence rehearsal in pairs, or the capstone's extras challenged by the room | Explain it to a fresh Claude thread, out loud in voice mode or in writing, and let it ask you a grader's questions; then record the real defence in one take |
| An AI-free challenge set by the instructor | Do it the same way with every AI app closed: read one of your traces on paper, diagnose a duplicate event, name a failure by its cause, investigate a fault you switched on yourself, or judge a lesson |

The client role-play, in a fresh thread in your project:

```text
Play the client in this role-play for step NN of Build and Sell Self Improving AI Workers:
<paste the workspace's role-play line>. Stay in role, answer only what I ask, and don't tell
me what to build or what to decide. Keep one real need hidden until I ask the right question.
When I say "stop", tell me the need I missed, if any, in one sentence.
```

Write `Route: On my own` at the top of each step's `NOTES.md`. The steps, the checks, the defences and the grading are the same as in a class.

## If you miss a class

Don't skip ahead: every step starts from a copy of the step before it. Finish the missed step at home, using its class workspace, before the next class, and tell your instructor. Write and commit the missed design call yourself before you ask Claude anything about it. If you can't catch up in time, build the next class's step from your last finished step as soon as you can, and ask your instructor which class work to move home.
