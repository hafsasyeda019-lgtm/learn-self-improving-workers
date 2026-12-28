# Your class, week by week

> 📘 **Start of the semester? Set up first with the [Student Guide](../student-guide.md#start-here-at-the-start-of-the-semester).** It covers what you need, Step 00, how classes work, the free route, the fast track, grading and the rules. Come back here every week after that.

**This is the page you come back to every week of the semester.** Bookmark it. Everything for each class starts here.

Each class has a **workspace**: one page you work down in class, with the book lessons to read before it, the job, the new words, your design calls, what you'll make, a time plan for the 3 hours, every instruction and prompt for today copied from the steps, the boxes to tick before you leave, and the home work with its exact prompts. The step READMEs stay the reference. The times are a plan, not a rule: if a block runs over, finish its checks and move the next block home.

## Every week, the same rhythm

1. **Before class, read.** Each workspace starts with **Before class: read in the book**: the one lesson to read if you read only one, then the steps' other *Learn first* lessons. Class time goes on building, not on reading.
2. **In class, decide first, then build.** Write the step's design call in the Decisions table of its `NOTES.md` with every AI app closed, and commit it. Then start a new thread for the step in your Claude project, paste the day's prompts, let Claude challenge your design call, read every plan before you approve it, run the worker and read its trace. Most classes end with a peer check, in which a classmate tries to break your worker; some add a client role-play, an AI-free challenge or a defence rehearsal.
3. **Before you leave, check and commit.** Ask the work-checker skill, in each step's thread, to check the step, then commit and push in GitHub Desktop. Claude never commits for you.
4. **At home, follow "Home work after class N"** at the bottom of the workspace: finish the step and its run evidence (`run.md`, `trace.png`, and `portal.png` from step 6) and, from step 8, its eval report; the practice questions on [their own pages](https://panaversity.github.io/learn-self-improving-workers/practice/) or with the practice-questions skill; `NOTES.md` and your reflection; a check of each step before you commit it; the `step-NN-done` tag; and the reading for the next class. Plan about 5 to 8 hours a week; the two-step classes (2, 8, 12, 14, 17 and 18) are heavier, and the capstone and the exam weeks need more ([your home work budget](../semester-edition.md#your-home-work-budget), with what to cut first when you are short of time).

## The classes

| Class | Steps | Workspace | Submit after it |
| --- | --- | --- | --- |
| 1 | 00, 01 | [Class 1: Get set up and write the agent loop by hand](class-01.md) |   |
| 2 | 02, 03 | [Class 2: Stops, traces and the worker's hands](class-02.md) |   |
| 3 | 04 | [Class 3: The same worker on the Agent SDK](class-03.md) | Milestone 1 (defence 1) |
| 4 | 05 | [Class 4: A hosted worker with a budget on every run](class-04.md) |   |
| 5 | 06 | [Class 5: Three identities and a vault per person](class-05.md) |   |
| 6 | 07 | [Class 6: Schedules, webhooks and the outer loop](class-06.md) | Milestone 2 (defence 2) |
| 7 | 08 | [Class 7: Measure the worker: golden sets and judges](class-07.md) |   |
| 8 | 09, 10 | [Class 8: Output you can trust, context that lasts](class-08.md) |   |
| 9 | 11 | [Class 9: Workflows, agents and subagents](class-09.md) | Milestone 3 (defence 3) |
| 10 | 12 | [Class 10: The action layer: governed actions on money](class-10.md) |   |
| 11 | 13 | [Class 11: Guardrails and prompt injection](class-11.md) |   |
| 12 | 14, 15 | [Class 12: Cost, releases and invoices as files](class-12.md) |   |
| 13 | 16 | [Class 13: Resilience and the production release](class-13.md) | Milestone 4 (defence 4) |
| 14 | 17, 18 | [Class 14: Versioned memory and dreaming](class-14.md) |   |
| 15 | 19 | [Class 15: The promotion protocol: no untested lesson](class-15.md) |   |
| 16 | 20 | [Class 16: The always-on worker](class-16.md) | Milestone 5 (defence 5) |
| 17 | 21, 22 | [Class 17: Check the work and run the service](class-17.md) |   |
| 18 | 23, 24 | [Class 18: Price the outcome and run a pilot](class-18.md) |   |
| 19 | 25 | [Class 19: Capstone: a self-improving worker, sold as work](class-19.md) (two meetings) | Milestone 6 (defence 6) |
| 20 | 26, 27, 28 | [Class 20: Get ready for CCDV-F](class-20.md) (two meetings) | Milestone 7 (exam ready) |

The [semester timetable](../semester-edition.md#twenty-classes) gives each step's instruction numbers in class and at home, and each class's total work. **On the fast track?** Each fast class joins one or two of these classes ([the table](../student-guide.md#normal-track-and-fast-track)): work down both workspaces, the design calls of both in the room, and the second step at home.

## Your two skills

Both come with your fork, in [`skills/`](../../skills/). You add them to your Claude account once, at the start of the semester ([Step 00, instruction 2](../../step-00-readiness-check/README.md#build-it-with-claude-code)). Then you use them every week:

- **work-checker** checks a step before you commit it, in the step's thread: `Use the work-checker skill to check my step 05 before I commit.` ([how it works](../work-checker.md))
- **practice-questions** asks you a class's or a step's practice questions one at a time, gives the verdict after you answer, and explains it, in the chat tab: `Practice questions for class 4.` ([how it works](../practice-questions.md)). It can also run step 28's Mock A and Mock B as timed sittings with no help until the end (or you sit them on their own pages or on paper), but never the book's sample exam.

## Submitting and grading

Each finished step is tagged `step-NN-done` in GitHub Desktop and pushed, and graded out of 10, with three gates a score can't buy: your design call committed first, the tests and eval passing, and the safety evidence ([SUBMITTING, section 9](../../SUBMITTING.md#9-how-each-step-is-graded)). In a class you submit after each milestone, as the table above shows: update the form with your fork's URL, the last step you completed, its portal URL and your latest defence link ([section 8](../../SUBMITTING.md#8-submit-your-work)). The six project defences, recorded at home in one take, are pass or fail ([section 10](../../SUBMITTING.md#10-defend-your-project)). Write `Route: Semester edition` (or `Fast track`) near the top of each step's `NOTES.md` ([the layout](../notes-template.md)).

## If you're stuck, behind or away

- **Stuck:** ask Claude in your step's thread, then your study buddy, then your instructor. The Student Guide has a [prompt that asks Claude to teach you rather than do the work](../student-guide.md#if-you-get-stuck-or-fall-behind).
- **Missed a class:** finish the missed step at home from its workspace before the next class, because every step starts from a copy of the one before it, and tell your instructor. Write and commit its design call before you ask Claude about it ([If you miss a class](../semester-edition.md#if-you-miss-a-class)).
- **Go straight to your instructor, not Claude,** if a key or password may have been exposed, if your spending limit was hit and you don't know why, if your setup still fails after a second try, or if something touches grading or the exam rules.

**Every class, in one line:** read at home, then in class write your design call and commit it, plan the step with Claude, build it, run the worker and read its trace, let a classmate try to break it, and commit and push before you leave. At home, follow the workspace's home work: finish the step and its run evidence, answer the practice questions on your own before you see each answer, write `NOTES.md` and your reflection, check the step with the work-checker skill, then tag and push.

## The Student Guide

For anything that isn't about this week's class, see the [Student Guide](../student-guide.md): [how every class works](../student-guide.md#how-every-class-works), [the fast track](../student-guide.md#normal-track-and-fast-track), [the free route](../student-guide.md#the-free-route-step-by-step), [exam practice](../student-guide.md#exam-style-practice-scenario-based-mcqs), [the twenty classes in short](../student-guide.md#part-2-the-20-classes), [grading and submission](../student-guide.md#grading-and-submission), [the rules](../student-guide.md#rules) and [what you need](../student-guide.md#what-you-need).
