# Build and Sell Self Improving AI Workers: Student Guide

This guide is for students who take the bootcamp [Build and Sell Self Improving AI Workers: The CCDV-F Bootcamp Part II](../README.md) in a class with an instructor. It is your **start-of-semester page**: it explains how the bootcamp and the classes work, how to set up, the fast track, the free route, grading and the rules, then gives each of the 20 classes in short. Every week after that, you work from **[Your class, week by week](classes/README.md)** and the class's workspace. Two pages, two jobs. You learn by building: in every class you add something real to one AI Worker for Stockroom, the bootcamp's client, run it, and prove from its trace and its tests what it really did.

> [!IMPORTANT]
> **🧑‍🏫 The AI teaches this bootcamp. You don't read it like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`: your agent starts teaching by itself, from Step 00. It reads the step pages, gives you directions, asks you questions and checks your work ([how to use this bootcamp](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)). In class your instructor teaches beside it. At home, your agent is your teacher.

## Start here: at the start of the semester

You don't need to read this whole guide now. Do these six things before class 1, then work week by week from [Your class, week by week](classes/README.md).

1. **Check what you need:** the checklist in [What you need](#what-you-need): your Part I fork at `step-07-done` or later, the accounts, and a decision about Claude Pro and API credit. Without them, read [The free route, step by step](#the-free-route-step-by-step).
2. **Try [Step 00's six checks](../step-00-readiness-check/README.md) on your own.** Each has a short test, and the ones you pass need no reading.
3. **Read [How every class works](#how-every-class-works)**, the one section that explains the rhythm of every class, and ask your instructor whether you take the [normal track or the fast track](#normal-track-and-fast-track).
4. **Get the two bootcamp skills ready** (Step 00, instruction 2): **work-checker**, which checks a step before you commit it, and **practice-questions**, which asks you each step's practice questions one at a time ([Your two bootcamp skills](../README.md#your-two-bootcamp-skills)).
5. **Bookmark [Your class, week by week](classes/README.md).** Every class has a workspace there: the reading before class, the job, your design calls, a 3-hour plan, today's prompts copied from the steps, and the home work. The [semester edition](semester-edition.md) has the timetable and [your home work budget](semester-edition.md#your-home-work-budget).
6. **Before class 1, read** the lessons under **Before class** on [class 1's workspace](classes/class-01.md). When you are stuck later, follow [If you get stuck or fall behind](#if-you-get-stuck-or-fall-behind): ask Claude in your thread, then your study buddy, then the instructor.

**Every class, in one line:** read at home, then in class write your design call and commit it, plan the step with Claude, build it, run the worker and read its trace, let a classmate try to break it, and commit and push before you leave. At home, follow the workspace's home work: finish the step and save the run evidence, answer the practice questions on your own before you see each answer, write your reflection in `NOTES.md`, check the step with the work-checker skill, then tag and push.

**Contents**

- [Your class, week by week](classes/README.md) (every week)
- [The 20 classes at a glance](#the-20-classes-at-a-glance)
- [Part 1: The bootcamp and how classes work](#part-1-the-bootcamp-and-how-classes-work)
- [How every class works](#how-every-class-works)
  - [Normal track and fast track](#normal-track-and-fast-track)
- [Part 2: The 20 classes](#part-2-the-20-classes)
  - [Class 1: Get set up and write the agent loop by hand](classes/class-01.md)
  - [Class 2: Stops, traces and the worker's hands](classes/class-02.md)
  - [Class 3: The same worker on the Agent SDK](classes/class-03.md)
  - [Class 4: A hosted worker with a budget on every run](classes/class-04.md)
  - [Class 5: Three identities and a vault per person](classes/class-05.md)
  - [Class 6: Schedules, webhooks and the outer loop](classes/class-06.md)
  - [Class 7: Measure the worker: golden sets and judges](classes/class-07.md)
  - [Class 8: Output you can trust, context that lasts](classes/class-08.md)
  - [Class 9: Workflows, agents and subagents](classes/class-09.md)
  - [Class 10: The action layer: governed actions on money](classes/class-10.md)
  - [Class 11: Guardrails and prompt injection](classes/class-11.md)
  - [Class 12: Cost, releases and invoices as files](classes/class-12.md)
  - [Class 13: Resilience and the production release](classes/class-13.md)
  - [Class 14: Versioned memory and dreaming](classes/class-14.md)
  - [Class 15: The promotion protocol: no untested lesson](classes/class-15.md)
  - [Class 16: The always-on worker](classes/class-16.md)
  - [Class 17: Check the work and run the service](classes/class-17.md)
  - [Class 18: Price the outcome and run a pilot](classes/class-18.md)
  - [Class 19: Capstone: a self-improving worker, sold as work](classes/class-19.md)
  - [Class 20: Get ready for CCDV-F](classes/class-20.md)
- [Part 3: Grading, help and rules](#part-3-grading-help-and-rules)
  - [Grading and submission](#grading-and-submission)
  - [If you get stuck or fall behind](#if-you-get-stuck-or-fall-behind)
  - [Rules](#rules)
  - [What you need](#what-you-need)
  - [Glossary: every new word](#glossary-every-new-word)

## The 20 classes at a glance

Where you are. Each class's workspace, linked below and from [Your class, week by week](classes/README.md), says what to do.

| Class | Steps | You leave with | Also in this class | Submit after it |
| --- | --- | --- | --- | --- |
| [1. Get set up and write the agent loop by hand](classes/class-01.md) | 00, 01 | `step-00-done`, `step-01-done` pushed | — |  |
| [2. Stops, traces and the worker's hands](classes/class-02.md) | 02, 03 | `step-02-done`, `step-03-done` pushed | client role-play |  |
| [3. The same worker on the Agent SDK](classes/class-03.md) | 04 | `step-04-done` pushed | AI-free challenge, **defence** | Milestone 1 |
| [4. A hosted worker with a budget on every run](classes/class-04.md) | 05 | `step-05-done` pushed | client role-play |  |
| [5. Three identities and a vault per person](classes/class-05.md) | 06 | `step-06-done` pushed | — |  |
| [6. Schedules, webhooks and the outer loop](classes/class-06.md) | 07 | `step-07-done` pushed | AI-free challenge, **defence** | Milestone 2 |
| [7. Measure the worker: golden sets and judges](classes/class-07.md) | 08 | `step-08-done` pushed | client role-play |  |
| [8. Output you can trust, context that lasts](classes/class-08.md) | 09, 10 | `step-09-done`, `step-10-done` pushed | — |  |
| [9. Workflows, agents and subagents](classes/class-09.md) | 11 | `step-11-done` pushed | AI-free challenge, **defence** | Milestone 3 |
| [10. The action layer: governed actions on money](classes/class-10.md) | 12 | `step-12-done` pushed | client role-play |  |
| [11. Guardrails and prompt injection](classes/class-11.md) | 13 | `step-13-done` pushed | — |  |
| [12. Cost, releases and invoices as files](classes/class-12.md) | 14, 15 | `step-14-done`, `step-15-done` pushed | — |  |
| [13. Resilience and the production release](classes/class-13.md) | 16 | `step-16-done` pushed | AI-free challenge, **defence** | Milestone 4 |
| [14. Versioned memory and dreaming](classes/class-14.md) | 17, 18 | `step-17-done`, `step-18-done` pushed | — |  |
| [15. The promotion protocol: no untested lesson](classes/class-15.md) | 19 | `step-19-done` pushed | — |  |
| [16. The always-on worker](classes/class-16.md) | 20 | `step-20-done` pushed | AI-free challenge, **defence** | Milestone 5 |
| [17. Check the work and run the service](classes/class-17.md) | 21, 22 | `step-21-done`, `step-22-done` pushed | client role-play |  |
| [18. Price the outcome and run a pilot](classes/class-18.md) | 23, 24 | `step-23-done`, `step-24-done` pushed | client role-play |  |
| [19. Capstone: a self-improving worker, sold as work](classes/class-19.md) | 25 | `step-25-done` pushed | AI-free challenge, **defence**, two meetings or more | Milestone 6 |
| [20. Get ready for CCDV-F](classes/class-20.md) | 26, 27, 28 | `step-26-done`, `step-27-done`, `step-28-done` pushed | two meetings or more | Milestone 7 |

Each class's name opens its workspace. Every class ends the same way: your work checked, committed and pushed in GitHub Desktop, and nothing moves on unpushed.

## What this class aims for

> [!IMPORTANT]
> **A developer builds software that works. An AI-native engineer directs AI to build software that can be trusted. A Forward Deployed Engineer ensures that the software solves a valuable business problem.**

This class aims for all three, so it teaches three professional capabilities at the same time:

- **Build with AI.** You direct Claude through planned, small changes to a worker that runs on its own, check every change against the worker's traces, tests and eval report, and commit only what you have read.
- **Think independently of AI.** You make each step's design call before Claude sees it, and in the AI-free challenges and the project defences you read traces, diagnose failures and judge lessons with every AI app closed.
- **Deliver measurable value through AI.** In the client role-plays, the business-value sheet, the pilot and the capstone's adoption plan you find what the client really needs, price the work by the outcome, and show what it is worth to them.

Build with AI. Think independently of AI. Deliver measurable value through AI. Together they are the foundation for becoming one of the next generation of Forward Deployed Engineers.

## Competence first; the certificate follows

> [!IMPORTANT]
> **In this class, passing CCDV-F follows from real competence; it doesn't replace it.**

Many developer courses teach you to get code out of an AI. This bootcamp teaches you to **direct, check and govern** an AI Worker: give every run a budget, read what it really did from its trace, measure it against a golden set, gate every action on money behind an approval, and let it learn only lessons that passed a test. That is the skill clients pay a Forward Deployed Engineer for, and it is exactly what the exam's scenarios test.

The exam practice is still extensive. Every step from 1 to 25 ends with **10 to 14 scenario-based multiple-choice questions** in the CCDV-F 1.1 style, 306 in all, each with an explanation of why every wrong choice is wrong. Class 20 adds the exam's blueprint mapped to your own work, revision by objective, and the bootcamp's two full 70-question mocks. You prepare for the exam by building the worker, and the questions show you whether you can explain what you built.

**Which exam?** Anthropic's **CCDV-F** (Claude Certified Developer: Foundations) tests what Part I and Part II teach together, so this is the bootcamp you finish before you book it. Panaversity's **PCDV-F** mirrors it. If you did Part I's exam steps, class 20 starts from that work. The practice questions and mocks were written by Claude and checked against the book; an exam expert hasn't reviewed them yet.

## Where you are heading: seven milestones

The 20 classes take you through the README's seven milestones, so you can show something useful long before the end. Each milestone ends with a project defence, except the last, which ends with your booking decision.

| Milestone | Reached after | What you can do |
| --- | --- | --- |
| 1. The worker's loop | Class 3 (steps 1 to 4) | Write the agent loop by hand, stop it, trace it, give it tools, and run it on an agent SDK |
| 2. Hosted, for many companies | Class 6 (steps 5 to 7) | Host the worker for many companies, each person in their own session, on a schedule and on events |
| 3. Measured and reliable | Class 9 (steps 8 to 11) | Measure the worker, trust its output, keep long runs on track, and choose a workflow or an agent |
| 4. Safe and shippable | Class 13 (steps 12 to 16) | Gate every action, resist injection, control cost, take in files, survive faults and release to production |
| 5. A worker that learns | Class 16 (steps 17 to 20) | Give the worker a memory, a dream and a gate, and keep it on the job |
| 6. Run and sell the service | Class 19 (steps 21 to 25) | Check the work, run it to service levels, charge by the outcome, run a pilot for a new client, and deliver a worker of your own |
| 7. Ready for the exam | Class 20 (steps 26 to 28) | Know what CCDV-F 1.1 tests, revise the weakest objectives with evidence, sit two full-length practice exams, and book when the numbers say you are ready |

**Track your own progress.** Copy this list into your Step 00 `NOTES.md` and tick each class when its steps are tagged and pushed, and fill in what the class's runs cost (the total of its `run.md` cost lines; $0 on the free route). A ticked class is your own record: a milestone is reached only when its steps have passed.

```text
- [ ] Class 1: Get set up and write the agent loop by hand · API spend: $
- [ ] Class 2: Stops, traces and the worker's hands · API spend: $
- [ ] Class 3: The same worker on the Agent SDK (defence) · API spend: $
      Milestone 1 reached: The worker's loop
- [ ] Class 4: A hosted worker with a budget on every run · API spend: $
- [ ] Class 5: Three identities and a vault per person · API spend: $
- [ ] Class 6: Schedules, webhooks and the outer loop (defence) · API spend: $
      Milestone 2 reached: Hosted, for many companies
- [ ] Class 7: Measure the worker: golden sets and judges · API spend: $
- [ ] Class 8: Output you can trust, context that lasts · API spend: $
- [ ] Class 9: Workflows, agents and subagents (defence) · API spend: $
      Milestone 3 reached: Measured and reliable
- [ ] Class 10: The action layer: governed actions on money · API spend: $
- [ ] Class 11: Guardrails and prompt injection · API spend: $
- [ ] Class 12: Cost, releases and invoices as files · API spend: $
- [ ] Class 13: Resilience and the production release (defence) · API spend: $
      Milestone 4 reached: Safe and shippable
- [ ] Class 14: Versioned memory and dreaming · API spend: $
- [ ] Class 15: The promotion protocol: no untested lesson · API spend: $
- [ ] Class 16: The always-on worker (defence) · API spend: $
      Milestone 5 reached: A worker that learns
- [ ] Class 17: Check the work and run the service · API spend: $
- [ ] Class 18: Price the outcome and run a pilot · API spend: $
- [ ] Class 19: Capstone: a self-improving worker, sold as work (defence) · API spend: $
      Milestone 6 reached: Run and sell the service
- [ ] Class 20: Get ready for CCDV-F · API spend: $
      Exam prep finished (steps 26 to 28 complete)
      Ready to book (readiness gate met)
```

# Part 1: The bootcamp and how classes work

## The big idea: outcome as a service

Clients don't pay for software. They pay for work that is done, and done right. In a [short keynote](https://www.facebook.com/share/v/1FLUJtzSXp/) in December 2026, the innovation strategist Shawn Kanungo put it this way: "SaaS is dead," and "long live outcome as a service." It is one speaker's view, not proof, but it is the economic theme of *The AI Agent Factory* and of this bootcamp. The book's [outcome as a service](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/#outcome-as-a-service-the-theme-of-this-book) section makes the full case.

> **AI Workers are the means. Trusted outcomes are the value. Human accountability is the foundation.**

In this bootcamp you build an ambient worker sold by the outcome. Stockroom's AP desk worker wakes on schedules and webhooks (step 7), becomes always on (step 20) and is priced per supplier invoice closed (step 23), not per seat. Always on never means unwatched: it runs on a job definition you wrote, money never moves without a person's approval, and someone answers for every closed invoice.

## What a bootcamp is

A bootcamp is a hands-on training program in which you learn a practical skill by doing real work, step by step, instead of listening to lectures. A course teaches you *about* a subject; a bootcamp makes you *able to do* it, and asks you to prove it with work you built.

This bootcamp, **Build and Sell Self Improving AI Workers**, teaches you to build an **AI Worker**: a program that does a real job for many companies, runs on its own schedule, learns from its own work, and adopts a change only when evidence shows it helps without breaking safety, policy or quality. A week with no lesson worth keeping is a success too: refusing a bad lesson is the gate working. Then it teaches you to sell the work the worker does, not the software. Here is how it works:

- **Steps, not lectures.** It has 29 steps: Step 00 (a readiness check), steps 1 to 25 (the build, ending in a capstone) and steps 26 to 28 (exam preparation). Each step is one folder in the bootcamp's GitHub repository, with what to read, what to build, the prompts to give Claude, 10 to 14 practice questions and a submission checklist.
- **One worker that grows.** Every step from 1 to 24 adds to the same worker: it starts as a loop of a few dozen lines, gets stops and traces, uses your own Part I MCP server as its hands, moves to Claude Managed Agents, serves many companies, is measured, governed and released to production, learns from its own mistakes under a test and an approval, and ends as a service Stockroom sells by the invoice closed.
- **A client to work for.** Every step is a job for Stockroom, the made-up startup from Part I, and you are still its Forward Deployed Engineer (FDE).
- **Your own copy.** You make your own copy of the bootcamp on GitHub, called a *fork*, and commit your code to it. There is no starter or solution code: you write every line with Claude. The fork becomes a portfolio you can show clients and employers.
- **A book beside it.** The bootcamp is the hands-on companion to chapters 21 to 31 of [The AI Agent Factory](https://agentfactory.panaversity.org/). The book explains; the bootcamp is where you build.
- **Proof, not attendance.** Each step is graded on the code you commit, a real run with its record and trace, the step's tests and, from step 8, its eval report. You record short defences at six milestones, build a capstone, and prepare for **CCDV-F** and **PCDV-F**.

## How you learn: Read, Build, Defend

This bootcamp is taught with the **Panaversity AI Learning Framework (PALF): Read, Build, Defend**:

- **Read** the book at home, before class, for understanding.
- **Build** the step in class and at home, in your own fork, for skill.
- **Defend** your work, through design calls made with AI closed, project defences, AI-free challenges and grading against a public rubric, for proof. Defend doesn't mean you wrote, or can recite, every line: it means you understand what you submit, checked it and take responsibility for it ([What Defend means](ai-learning-framework.md#what-defend-means)).

That is why the classes follow the steps, not the book's chapters. The reading moves home, and class time goes to building, where the instructor helps most. Come to class having read, or you will spend it catching up instead of building. [The Panaversity AI Learning Framework](ai-learning-framework.md) explains each stage for this bootcamp.

## Our philosophy: learn by doing

You can't learn to drive by reading about driving; you learn by driving. Building with AI is the same: the book gives you the concepts, but the skill of directing an AI to build a worker, and judging whether what the worker did is right, comes only from doing it.

So this class is built on doing:

- **Every class ships something.** You add a real capability to your worker in every class, run it and read its trace. Nobody leaves with only notes.
- **The book prepares; the class builds.** The book's lessons are read at home. Class time goes to building, with the instructor beside you.
- **Checking is the skill we teach.** A worker's last message can say "all invoices matched" when the run stopped on its turn limit. The instructor's job in class is to teach you how to check: read the stop reason and the trace, run the golden set, read the ledger and the case record, and try to reach another company's data.
- **Mistakes are part of the lesson.** You plant problems in the seed data (step 1), attack your own worker with injected supplier text (step 13), inject faults on purpose and run a fault drill (step 16), and let the dream propose a bad lesson that the gate must stop (steps 18 and 19).
- **You make the decisions.** Every step has a **design call** that is yours: you write your options and your choice first, commit it, and only then let Claude challenge it. Claude never picks for you. Each milestone ends with a recorded defence of your own work.
- **Help fades as skill grows.** You first watch the instructor run the prompts, then run them yourself, then challenge and adapt them, and finish working from a brief on your own. The aim is a self-directed learner who can build the next worker for a client without a bootcamp.

## Your client: Stockroom

Every class is work for one client, so every feature has a business reason. **Stockroom** is the startup from Part I that sells AI-native back-office software to small distributors and retailers. Now it launches its first **AI-native service**: an **AP desk worker** that takes each customer's supplier invoices, matches each one to its purchase order and goods receipt, settles what matches, and works through the exceptions (a price that changed, a short shipment, an invoice sent twice) with the customer's staff. Its customers are companies, such as Karachi Foods and Lahore Traders, so everything you build serves many companies at once and keeps them apart.

**Everything here is simulated.** Stockroom, its customers, their suppliers, the bank and accounting system it talks to, and the Multan Wholesale pilot are all made up, with synthetic data. When a step says *production*, it means your own deployed accounts running that synthetic data, not a real client's money. That is what makes it safe to break things and learn.

Each step opens with **🏬 Stockroom's ask**: what the client needs from the step, and why. Read it first, because it is the reason behind every decision you make in the step.

**What you build for Stockroom, class by class:**

| Classes | The work for Stockroom |
| --- | --- |
| 1 to 3 | The worker's loop by hand, its stops, traces and costs, your Part I server as its hands, then the same worker on the Claude Agent SDK with its first gated action |
| 4 to 6 | The worker hosted on Claude Managed Agents with a budget on every run, three identities and a vault per person, and the morning run on a schedule and on events |
| 7 to 9 | A golden set and a checked judge, prompts and output a program can trust, context that lasts across long runs, and the payment run as a workflow with an agent for the exceptions |
| 10 to 13 | Governed actions on money (idempotency, a ledger and an outbox, approvals as rows, a case record), guardrails against injection, cost per invoice, invoices as files, and a production release that survives faults |
| 14 to 16 | A memory in four layers, a dream that proposes lessons, a promotion protocol that tests and approves each one, and an always-on worker that never acts twice |
| 17 and 18 | A review desk, service levels and incidents, pricing per invoice closed in Stripe test mode, and a pilot for a new company, Multan Wholesale |
| 19 | The capstone: a self-improving worker for a job you choose, sold as work |
| 20 | Exam preparation. Stockroom will pay for one CCDV-F attempt, so it wants you to book only when your scores say you are ready |

**Multi-tenancy runs through everything.** From class 5 every run belongs to one person and one company, and each company's memory is its own. Any way for one company to reach another's data, sessions or memory, or for a lesson learned from one company to reach another, fails a step outright, however good the rest is.

## How you work: your own fork, on your own computer

You work in your own copy of the bootcamp, on your own computer, with two apps side by side: **Claude Desktop**, where Claude writes and runs the code in a Claude project, and **GitHub Desktop**, where you read every change and keep it. Claude never commits or pushes; you do. It is the same way of working as Part I, and class 1 sets it up again for this bootcamp, following [Step 00](../step-00-readiness-check) and the README's [How we work](../README.md#how-we-work-local-first-human-in-the-loop).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/class-fork-and-step-loop-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="../assets/class-fork-and-step-loop-light.png">
  <img src="../assets/class-fork-and-step-loop-light.png" alt="Set up once, in class 1: the bootcamp, your fork on GitHub, your folder on your computer, a Claude project on that folder, and a Console workspace with a spending limit. Then, for every step: sync, write your design call and commit it before Claude sees it, plan with Claude and build, run the worker and read its trace, run the tests and the eval, read the diff and commit and push it yourself in GitHub Desktop, and tag the step." width="100%">
</picture>

The top row is set up once, in class 1. The bottom row repeats for every step, and the commit is always your own.

**Set up once:**

1. **Fork the bootcamp.** Signed in to GitHub, open [panaversity/learn-self-improving-workers](https://github.com/panaversity/learn-self-improving-workers), click **Fork**, keep your own account as the owner and the name `learn-self-improving-workers`, and click **Create fork**.
2. **Clone your fork to your computer.** In GitHub Desktop, choose **File → Clone Repository**, pick `<your-username>/learn-self-improving-workers` (yours, not panaversity's), and click **Clone**. If asked how you'll use the fork, choose **For my own purposes**.
3. **Create a Claude project on that folder.** In Claude Desktop, create a project, add your local `learn-self-improving-workers` folder (the repo root) and your GitHub fork, and write the project instructions: *Work in my local clone of learn-self-improving-workers. Read AGENTS.md first. Never commit or push: I review, commit and push in GitHub Desktop.*
4. **Make a Console workspace for the bootcamp.** In the [Anthropic Console](https://platform.claude.com/), create a workspace only for this bootcamp, set a **monthly spending limit** on it (a budget alert is not a limit), and create its key. The key goes only in a git-ignored `.env`, never in a prompt, a chat or a commit.
5. **Give Claude the least access it needs.** Let routine commands (`npm install`, `npm test`, `npm run triage`) run, and approve anything else yourself. Always refuse a `git push`, and any deploy or secret the step's prompt didn't ask for. Use Cloudflare, Neon and Stripe (test mode) accounts made for the bootcamp.

**Then, for every step:**

1. **Sync.** On your fork's GitHub page click **Sync fork → Update branch**, then **Fetch origin** and **Pull origin** in GitHub Desktop.
2. **Start a new thread** for the step in your Claude project, and type `Teach me step 05` (with your step's number). Claude reads the page for you and starts the lesson. From step 2, the first prompt copies the previous step's code into the new folder, with its own names and resources (from step 3, its own Neon branch). Read Claude's plan before you let it start.
3. **Make the design call before any planning or building.** Copying the code in the step's first prompt decides nothing; everything after it does. So close every AI app, write at least two options and your choice in the Decisions table of `NOTES.md`, and commit it in GitHub Desktop (`step-NN: design call`) before you ask Claude to plan. Then let Claude challenge it; you decide.
4. **Build it, prompt by prompt, with Claude as your teacher.** Claude explains each prompt before it runs it, and asks you questions. You can also paste a prompt yourself. Read what Claude proposes before you approve it.
5. **Check it yourself.** Run the worker, read its stop reason and its trace, run the tests, from step 6 the cross-tenant suite, and from step 8 the eval (`npm run eval`). Claude saying "it works" is not a check.
6. **Check it with the work-checker skill** in the step's thread (`Use the work-checker skill to check my step NN before I commit.`): code checks the files, `NOTES.md`, secrets and the bootcamp's rules, and runs your tests; Claude then gives you leads with quotes. It never fixes or grades your work.
7. **Save the run evidence.** `run.md` (one real run: trigger, company and person, tools called, stop reason, cost and request ids), `trace.png`, and from step 6 `portal.png`. Read every line for keys and real names before you commit them.
8. **Read the diff, commit, tag and push.** In GitHub Desktop read every changed file, commit, then in **History** right-click the commit, choose **Create Tag…**, name it `step-NN-done`, and click **Push origin**.

Your work stays in your own fork. Never open a pull request to the bootcamp's repository; you submit through the form in [SUBMITTING.md](../SUBMITTING.md#8-submit-your-work).

## How every class works

- **Each class has a workspace.** [Your class, week by week](classes/README.md) links one page per class: the reading, the job, the new words, your design calls, a time plan for the 3 hours, every instruction and prompt for today copied word for word from the steps, the boxes to tick before you leave, and the home work with its exact prompts. Work down it in class; the steps stay the reference.
- **Read the book at home, before class.** The reading for each class is at the top of its workspace, under **Before class: read in the book**, with the one lesson to read first if you are short of time. The links go to the steps' Learn first lessons in the book.
- **Class opens with a recall and a short concept talk.** The instructor asks what you remember from last class, then spends 10 to 15 minutes on the new words and big ideas, with a Stockroom example. If you didn't read, a few **book catch-up** slides give you the minimum, but they are not enough to build the step well: read before you come.
- **Your design call comes before Claude.** Before the build, you write your options and your choice for the step's design call, with every AI app closed, and commit it. Then Claude challenges it, and you decide. The grader checks that your choice was committed before the code that builds it. **Changing your mind is allowed, and often right.** If Claude's challenge or your own evidence changes your decision, don't rewrite the first entry: add a new dated row to the Decisions table saying what you changed, what made you change it, and who decided. A changed decision with a reason shows judgment; a silently rewritten one hides it.
- **In class, you build.** You plan the step with Claude in your own thread, read the plan, build it, run the worker and read its trace. The instructor shows how to check: read the stop reason, follow a run through its spans, run the golden set, read the ledger, and act as another company.
- **Peer check: try to break a classmate's worker.** You swap seats: read your classmate's trace and `run.md`, try a run for another company, try an action that should need approval, and read their diff. Tell them what you found before they commit.
- **Practice questions are home work.** No class time goes to them. At home you answer each one on your own first; then the practice-questions skill marks it from the key, explains it and answers your questions.
- **Every class ends with a check and a commit.** Before the class ends, ask the work-checker skill, in the step's thread, to check the step, then commit and push the work done in class in GitHub Desktop. If you need more time, agree a completion plan with your instructor. Each finished step is tagged `step-NN-done`.
- **The rest is done at home,** as the workspace's **Home work after class N** lists it: what the class didn't finish, the run evidence, the step's practice questions (on your own first, on the step's practice page or with the skill), the reflection in `NOTES.md`, a check with the work-checker skill before you tag, and the reading for the next class. Plan about 5 to 8 hours a week on average ([your home work budget](semester-edition.md#your-home-work-budget)).
- **Help fades as your skill grows.** In classes 1 to 3 the instructor runs the first prompt of each step and reviews the plan with you on the projector. In classes 4 to 9 you run the prompts and the instructor reviews your plans. In classes 10 to 18 you challenge and adapt the prompts, and in classes 19 and 20 you work on your own, from a brief.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/class-rhythm-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="../assets/class-rhythm-light.png">
  <img src="../assets/class-rhythm-light.png" alt="One class: read the Learn first lessons at home; in class, write your design call and commit it, plan the step with Claude, build it, run the worker and read its trace, let a classmate try to break it, and check the step with the work-checker skill; the class ends with a commit and a push, or an agreed completion plan; after class, finish the step, save the run evidence, answer the practice questions (on your own first, then the skill) and write the reflection. The instructor's help fades: shown prompts in classes 1 to 3, your own runs in 4 to 9, adapted prompts in 10 to 18, on your own in 19 and 20." width="100%">
</picture>

**Work in each class.** The class length is left open, but the total work is not. These are the bootcamp's own estimates for a learner who finished Part I, working with Claude Code, including the reading, in class and at home together. Nobody has measured them in class yet, so record your own hours in `NOTES.md`.

| Class | Steps | Total work |
| --- | --- | --- |
| 1 | 00, 01 | 5 to 9 hours |
| 2 | 02, 03 | 10 to 14 hours |
| 3 | 04 | 6 to 8 hours, plus the defence |
| 4 | 05 | 6 to 8 hours |
| 5 | 06 | 6 to 8 hours |
| 6 | 07 | 6 to 8 hours, plus the defence |
| 7 | 08 | 8 to 10 hours |
| 8 | 09, 10 | 10 to 14 hours |
| 9 | 11 | 6 to 8 hours, plus the defence |
| 10 | 12 | 8 to 10 hours |
| 11 | 13 | 7 to 9 hours |
| 12 | 14, 15 | 11 to 15 hours |
| 13 | 16 | 7 to 9 hours, plus the defence |
| 14 | 17, 18 | 12 to 16 hours |
| 15 | 19 | 8 to 10 hours |
| 16 | 20 | 7 to 9 hours, plus the defence |
| 17 | 21, 22 | 12 to 16 hours |
| 18 | 23, 24 | 12 to 16 hours |
| 19 | 25 | 20 to 30 hours, plus the defence and a demo video |
| 20 | 26, 27, 28 | 23 to 31 hours, over at least two weeks |

In all, the 20 classes come to about 190 to 258 hours. Classes 19 and 20 carry the most work, and each takes more than a week. Class 1 has the most to set up; classes 14 and 15, memory, dreaming and promotion, have the most new ideas.

**Classes and weeks.** In the [semester edition](semester-edition.md) each class is one 3-hour meeting (classes 19 and 20 have two), and the workspace's plan fits it; what the meeting doesn't finish is home work. Your class may run one class a week over two terms (about 24 weeks), fit the 20 classes into one semester with two classes in seven of its weeks, or take the fast track ([Semester, two quarters or the fast track](semester-edition.md#semester-two-quarters-or-the-fast-track)).

### Normal track and fast track

Most classes take the **normal track**: the 20 classes in this guide. If you already move fast, your instructor may put you on the **fast track**, which covers the same 29 steps (Step 00 to step 28) in **13 fast classes**. It saves meetings, not work: every step, design call, test, eval, defence, role-play and AI-free challenge stays, and so do the 190 to 258 hours. Plan on 15 to 20 hours a week at home.

**Workspaces.** A fast class uses the workspaces of the normal classes it joins: both design calls in the room, the rest of both at home.

**Who it is for.** You finished the whole of Part I (`step-21-done`) and passed its defences; you pass all six Step 00 checks at the first try; and you can give 15 to 20 hours a week. Your instructor decides, before class 1 or at the start of a milestone.

| Fast class | Normal classes | Steps | Ends with |
| --- | --- | --- | --- |
| F1 | 1 and 2 | 00 to 03 | `step-03-done` pushed; the role-play from class 2 |
| F2 | 3 | 04 | Milestone 1: AI-free challenge and **defence** |
| F3 | 4 and 5 | 05, 06 | `step-06-done` pushed; the role-play from class 4 |
| F4 | 6 | 07 | Milestone 2: AI-free challenge and **defence** |
| F5 | 7 and 8 | 08, 09, 10 | `step-10-done` pushed; the role-play from class 7 |
| F6 | 9 | 11 | Milestone 3: AI-free challenge and **defence** |
| F7 | 10 and 11 | 12, 13 | `step-13-done` pushed; the role-play from class 10 |
| F8 | 12 and 13 | 14, 15, 16 | Milestone 4: AI-free challenge and **defence** |
| F9 | 14 and 15 | 17, 18, 19 | `step-19-done` pushed |
| F10 | 16 | 20 | Milestone 5: AI-free challenge and **defence** |
| F11 | 17 and 18 | 21 to 24 | `step-24-done` pushed; the role-plays from classes 17 and 18 |
| F12 | 19 | 25 (capstone) | Milestone 6: AI-free challenge, **defence** and demo video |
| F13 | 20 | 26 to 28 | The exam steps, over at least two weeks |

**How a fast class works.** A fast class joins two normal classes. In the room: one recall and both concept talks, short; **both design calls**, written and committed with every AI app closed; the role-play, if there is one; then you plan and start the first step with Claude. The second step is built at home, the same way. A fast class with three or more steps (F1, F5, F8, F9, F11) may need two meetings. Fast classes that end a milestone run as their normal class does, with the AI-free challenge and the defence.

**The rules that keep it honest:**

- **Same gates.** A fast-track step is graded exactly like a normal one, with the three gates, the defences and the automatic-fail list.
- **The 80 percent rule.** After each step, answer its practice questions on your own, before the page, the skill or the answers show you anything. Each step needs 80 percent or better; if you score lower, read the lessons your misses point to before the next fast class.
- **Nothing moves on unpushed.** A fast class starts only from your last step tagged and pushed, with its tests passing.
- **Moving back is normal.** If a step is returned incomplete, or two steps score below 80 percent on their practice questions, you move to the normal track at the next milestone. Nothing is lost: your steps and grades stay, and you join the class that comes next.

The catch-up sessions after each milestone are open to you too.

### Client role-plays and AI-free challenges

Two short activities run through the classes. Neither is graded; each leaves a short, honest note in your `NOTES.md`.

- **Client role-plays (classes 2, 4, 7, 10, 17 and 18, 10 minutes).** A Forward Deployed Engineer's first job is finding out what the client really needs, and real clients are rarely as clear as Stockroom's asks. Your buddy plays a client with a card from the instructor that you don't see; you ask questions until you know what they need, then swap roles with a different card. Afterwards your buddy tells you, without marks, whether you found the real need, asked open questions, held back technical answers, and said the need back to confirm it. Write three lines in `NOTES.md` under **Client role-play**: what the client said, what you learned, what you changed.
- **AI-free challenges (classes 3, 6, 9, 13, 16 and 19, 20 minutes).** At each milestone, with every AI app closed, you reason about your own worker: read a trace, diagnose a double run, name a failure by its cause, investigate a fault drill, judge a lesson, or size a change request. The point is to know you can still think when the coding agent is wrong or unavailable. Write one line in `NOTES.md` under **AI-free challenge**: what you found, and what you couldn't.

### The business-value sheet

An FDE sells the work, not the software, so in class 18 (for Stockroom's price per invoice closed, in step 23's `NOTES.md`) and in the capstone (for your client, in `CLIENT.md`) you add one table that says what the worker's work is worth to the client. The numbers below are illustrative, not measured: replace each with the client's own figure and mark it *measured*, *from the client* or *assumed*.

| Line | Example | Where it comes from |
| --- | --- | --- |
| Invoices closed per month | 1,200 | The client's own volume, or the pilot's case record |
| Clerk minutes saved per invoice | 6 | From watching the work, not guessed |
| Cost of a clerk's hour | $8 | From the client |
| Value of time saved per month | $960 | 1,200 × 6 ÷ 60 × $8 |
| Errors and duplicates caught per month | $500 | Duplicates and overcharges the worker stopped, at their value |
| Price paid to Stockroom per month | $360 | 1,200 × $0.30 per invoice closed, above any minimum |
| Net value to the client per month | $1,100 | Value of time saved plus errors caught, minus the price |

Two honest caveats belong under the table: time saved is not cash saved unless the client uses that time, and a caught duplicate counts only once, in the month it was caught. Your own margin (the price minus model, Cloudflare, Neon and review-desk costs) goes in step 23's margin report, not in this table.

**In the capstone, add a customer adoption plan under it.** A worker can pass every acceptance test and still go unused, so add five lines to `CLIENT.md`:

| Line | What you write |
| --- | --- |
| First users | Who uses it first, and why them |
| Onboarding | How they learn it: a 15-minute demo, a one-page guide, where approvals arrive |
| Success measure | The number from the value sheet the client will watch |
| Support | Who answers questions, reviews flagged cases and fixes failures, and how fast |
| 30-day review | When you meet the client again, and what you will look at |

### Claude Pro and API credit, or the free route

The bootcamp is built for **Claude Pro or higher**, because Claude Code in a Claude project, working on your own folder, needs a paid plan. Unlike Part I, the worker also **calls the model itself**, so on Claude it needs **API credit** in your Console workspace, capped by the workspace's monthly spending limit. Every run you build has its own dollar cap from step 2, and [Costs and cleanup](costs-and-cleanup.md) says what can cost money in each step and how to keep it small.

**How much will the API cost?** Nobody has measured a whole cohort yet, so there is no honest total; the first class pilot will measure it. What you control is the limit. **Start your workspace's monthly spending limit at $10**, and raise it in small steps (say $5) only when your run records show what spent it and why. Your code checks a run's cap before each model call, so a runaway run stops within about one call of its cap, and a mistake costs roughly one cap, not your month. One call can still overshoot, so cap each call's output too (`max_tokens`), and when you build step 2's budget, test it with retries and with two runs at once, not only one run on a good day. The steps that spend the most are the ones that run many cases: evals with repeated runs (from step 8), the cost comparison across models (step 14), dreams (step 18) and the capstone. At the end of each class, add up the cost lines in that class's `run.md` files and write the total in your progress tracker beside the class. If the limit stops a run, that is the limit working: read the records before you raise it. Everything else fits free plans: Cloudflare, Neon (one branch per step from step 3; delete a graded step's branch once its grade is back) and Stripe in test mode.

### The free route, step by step

If you can't pay for Claude Pro or API credit, you can still do every class for $0 of new spending: **[The Quratulain Zero-Cost AI Workflow](quratulain-zero-cost-ai-workflow.md)** shows how. Read it before class 1. In short:

1. **Use a free AI agent instead of Claude Code.** [OpenCode](https://opencode.ai/docs/) with its free models, or Codex on ChatGPT's free plan, working in your local clone. Set it to ask before running commands and editing files, and give it the same rule: never commit or push. You still fork, clone and use GitHub Desktop exactly as everyone else does.
2. **Run the worker on a free AI API** that supports tool calling, through Cloudflare AI Gateway, and write the provider's daily limit in `NOTES.md` in place of a spending limit.
3. **Never take the free model's word for it.** Free models make more mistakes and often say "done" when it isn't. Your proof is the trace, the tests, the cross-tenant suite and the eval report, never the model's report.
4. **Build the Claude-only parts yourself.** The Agent SDK, Managed Agents and its memory stores run only Claude, so on the free route you build the same callback, budget, allow list and read-only memory in your own loop, with the same files and tests. The table below says what changes in each class.
5. **Write down what you couldn't do for free,** and the substitute you used, in that step's `NOTES.md`. Graders accept an honest substitute; they fail a pretend one.
6. **If you plan to sit CCDV-F,** run at least steps 4 and 5 on Claude under a small spending limit, or build step 27's drills against the real Claude API before you book. The exam tests Claude, and $0 covers building, not the exam fee.

**What you do differently in each class.**

| Class | Paid or limited, beyond Claude Code | What you do on the free route |
| --- | --- | --- |
| 1 | API credit in a Console workspace with a monthly spending limit, for the worker's own calls | OpenCode (or Codex on ChatGPT's free plan) instead of Claude Code, and the worker on a free AI API that supports tool calling, through Cloudflare AI Gateway, as the Quratulain Zero-Cost AI Workflow describes; write the provider's daily limit in `NOTES.md` in place of a spending limit. |
| 2 | API credit; Neon's Free plan, one branch per step from step 3 | The free AI API from class 1, with prices recorded as $0 and the daily limit beside them. The MCP connector is a Claude API feature, so on a free model your loop calls the same MCP server with the MCP client SDK and passes the tool results back itself; say so in `NOTES.md`. |
| 3 | API credit; the Agent SDK runs only Claude | The Agent SDK can't run on a free model, so build the same permission callback, pause and resume in your own loop, and say so in `NOTES.md`. If you plan to sit CCDV-F, run this step on Claude under your spending limit; it costs a few cents. |
| 4 | API credit; Managed Agents runs only Claude, and sessions use model time | Managed Agents runs only Claude, so build the same thing yourself: the loop on your free model inside a Worker, with the same files, budget and allow list, and say so in `NOTES.md`. If you plan to sit CCDV-F, run this step on Claude. |
| 5 | API credit; Managed Agents vaults are Claude only | Your own loop holds each person's token server-side, keyed by person and company, and never passes it to the model; the session matrix runs the same. |
| 6 | API credit; cron triggers and Queues are on Cloudflare's free plan | Nothing changes beyond the free model; keep the cron to a few test companies so the daily limit lasts. |
| 7 | API credit; the eval becomes the largest recurring cost (use the Batch API where it fits) | Run the worker and the judge on free models (a different one for the judge), keep the golden set to cases that teach something, and run CI against recorded answers where the step allows. |
| 8 | API credit; the 600-invoice runs are the largest so far, so run each strategy once | If your free model doesn't support strict schemas, validate with Zod and send specific feedback on failure; context editing is a Claude API feature, so prune old tool results in your own loop and say so in `NOTES.md`. |
| 9 | API credit; Workflows are on Cloudflare's free plan | The Workflow runs the same; the agent and subagent are calls to your free model with the same briefs. |
| 10 | API credit only | Nothing changes beyond the free model; the action layer is plain Workers and Neon. |
| 11 | API credit; cap the red-team run at a fixed budget | The red team runs on a second free model with the same budget rule; the deny rules and hook go in your free agent's own permission settings. |
| 12 | API credit; keep the model sweep to two or three candidates; R2 is on the free allowance | Sweep two or three free models and record their token counts and list prices so the cost table still means something; reading PDFs and scans needs a free model that takes images, and only the bootcamp's made-up invoices may go to it. |
| 13 | API credit; run each fault once, since each drill is a full month-end | Nothing changes beyond the free model; the faults are injected in your own code. |
| 14 | API credit; Managed Agents memory stores are Claude only; dreams run weekly, never daily | Managed Agents memory stores are Claude only, so keep the four layers as R2 files that your loop mounts read-only; the dream runs on your free model with the same rules. |
| 15 | API credit; promote few candidates while testing, and delete each regression branch | Nothing changes beyond the free model; check after every run that no regression branch is left. |
| 16 | API credit; simulate the four weeks at small volume | Nothing changes beyond the free model; record the simulated weeks' token counts so the cost of learning still shows. |
| 17 | API credit only | Nothing changes beyond the free model; the pager channel is mocked anyway. |
| 18 | API credit; Stripe in test mode is free (never live keys) | Nothing changes beyond the free model; keep the margin report's model costs at the list prices you recorded, so the margin still means something. |
| 19 | API credit for whatever your job needs | Name every paid feature you leave out and its free substitute in `NOTES.md`; the capstone is graded the same way. |
| 20 | API credit for step 27's drills (a few dollars at most); the CCDV-F exam fee is paid at registration | Run the drills against your free API where the objective allows, but CCDV-F tests Claude: build step 27's drills against the real Claude API, under your spending limit, before you book. |

**What it costs you.** Time, not points. Free models need more rounds on the hard steps, and the Claude-only steps take extra building. Every step is graded the same way on the free route, and every step can still score 10 of 10.

## Exam-style practice: scenario-based MCQs

CCDV-F is 70 multiple-choice questions in 120 minutes: about 1 minute 43 seconds a question. Almost every question is a **scenario**: a short situation from building or running an AI system, a question about it, and four choices with one right answer (a few ask you to choose two). Every wrong choice sounds reasonable, so the skill being tested is judgment: picking the best answer for that situation, not recalling a definition.

The Claude exams can also ask several questions on one longer case. So about half of this bootcamp's practice questions, and about half of each mock, share a case: a fact in the case decides which answer is best. [How to answer them](https://agentfactory.panaversity.org/appendices/exams/case-based-questions/) is in the book.

An example of a question that stands alone, from Step 02's practice questions:

> A library's loan worker calls the model through the SDK, which tries a failed call twice more by itself. A developer has wrapped each call in a function of their own, which tries up to three times. In busy hours, the logs show nine requests for one failed call, and the number of 429 errors keeps growing. What should the team change? *Choose one.*
>
> - **A.** Keep both layers, and let the wrapper try again only after a 429 or a 529.
> - **B.** Keep both layers, and let the wrapper wait ten seconds before each new try.
> - **C.** Turn off the retries in both layers, so that each failed call is reported at once.
> - **D.** Take the retries out of the wrapper, and leave them to the SDK alone.

<details>
<summary>Answer</summary>

**D**. Two layers multiply: three tries of the wrapper with three requests each make nine. The SDK already waits and tries again, so the code around it lets the error through. (A) sounds selective, but these are the very errors of a busy hour, so nine requests stay nine; (B) spreads the requests out, but each failed call still costs nine of them; (C) is honest about each failure, but it gives up on calls that a short wait would have saved. *Domain 2, Integration Resilience. Read:* [21.9 A call failed. Do I fix it, or try again?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/when-the-loop-goes-wrong/)

</details>

The bootcamp's two mocks spread their 70 questions over the CCDV-F 1.1 guide's eight domains in its weights:

| Domain | Questions |
| --- | --- |
| 1. Agents and Workflows | 12 |
| 2. Applications and Integration | 14 |
| 3. Claude Code | 6 |
| 4. Eval, Testing, and Debugging | 7 |
| 5. Model Selection and Optimization | 8 |
| 6. Prompt and Context Engineering | 10 |
| 7. Security and Safety | 6 |
| 8. Tools and MCP | 7 |

**Every step has practice questions: do them at home.** Steps 1 to 25 each end with 10 to 14 scenario questions in this style, 306 in all. After finishing a step's build, answer them all on your own, in about two minutes each, before you see any answer. Answer them on [the step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/), where a case stays on the screen beside its questions and which gives you the `Practice:` lines at the end, or let the [practice-questions skill](practice-questions.md) ask them one at a time (`Practice questions for class 4.`): it marks each answer from the key only after you give it, explains it, answers your questions, and gives you the `Practice:` lines for `NOTES.md`. Each answer says why every wrong choice is wrong, which domain and objective it tests, and which book lesson to re-read for a miss. Record your score, and the domain and book section of each miss, in `NOTES.md`: the grader checks that record, never the score itself, and class 20 gathers them by domain.

**No class time goes to practice questions:** they are home work. The timed sittings come in class 20: the book's Connector sample exam (unless you met its gate in Part I), then the bootcamp's two 70-question mocks, Mock A and Mock B, each sat with every AI app closed, on [its own page](https://panaversity.github.io/learn-self-improving-workers/practice/) or on paper, or in the practice-questions skill's timed mode (no help of any kind until the end), and a readiness gate before you book.

**One rule:** never paste a sample exam or mock question into an AI chat, and never copy one into a file. The skill's timed mode is the one way a mock is sat with Claude: it shows each question only during the sitting. The point is to find out what you know.

# Part 2: The 20 classes

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/class-milestones-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="../assets/class-milestones-light.png">
  <img src="../assets/class-milestones-light.png" alt="The 20 classes in seven milestones: classes 1 to 3, 4 to 6, 7 to 9, 10 to 13, 14 to 16, 17 to 19, then 20. Classes 3, 6, 9, 13, 16 and 19 end with a project defence. Class 20 is exam preparation, over at least two weeks." width="100%">
</picture>

Each class below is a short entry: its steps, its job, what you do in class and at home, and when you submit. Everything you need on the day, the reading, the time plan, today's prompts word for word and the home work, is in the class's **workspace**. Every class uses Claude Pro (Claude Code in your project) and API credit, or the free route.

## Milestone 1: The worker's loop

### Class 1: Get set up and write the agent loop by hand

**Steps:** [Step 00: Are You Ready? Readiness Check](../step-00-readiness-check) and [Step 01: The Agent Loop by Hand](../step-01-agent-loop-by-hand)

**Workspace:** [Class 1 workspace](classes/class-01.md): the reading, the time plan, today's prompts and the home work.

**The job:** Part II starts where Part I ended: you can build a server clients pay for, and now you build the worker that uses it. You set up the fork, the Claude project and a Console workspace with a spending limit, because from today the worker calls the model itself and every call costs money. Then you write the loop that every agent is: call the model, run the tool it asks for, send the result back, stop. Stockroom's AP desk worker reads one company's open supplier invoices and says which ones match their purchase order and goods receipt. Before any code, you make the first design call: what counts as a match. What you learn to check: the run's record and the conversation array show what the worker really did, whatever its final message says.

**Design calls in this class:** step 01, what counts as a match.

**In class:** Step 00: instructions 1 and 2 (fork, Claude project, Console workspace, the two skills). Step 01: instructions 1 to 5, with the design call on what counts as a match.

**At home:** Step 00: the six checks, instructions 3 and 4. Step 01: instructions 6 and 7. Plan about 2 to 6 hours at home ([budget](semester-edition.md#your-home-work-budget)).

**Claude plan:** Claude Pro or higher, for Claude Code in a Claude project, plus API credit in your Console workspace for the worker's own calls; set the monthly spending limit before step 1. **Free route:** OpenCode (or Codex on ChatGPT's free plan) instead of Claude Code, and the worker on a free AI API that supports tool calling, through Cloudflare AI Gateway, as the Quratulain Zero-Cost AI Workflow describes; write the provider's daily limit in `NOTES.md` in place of a spending limit.

### Class 2: Stops, traces and the worker's hands

**Steps:** [Step 02: Stops, Failures and Traces](../step-02-stops-failures-and-traces) and [Step 03: The Connector as the Worker's Hands](../step-03-connector-as-hands)

**Workspace:** [Class 2 workspace](classes/class-02.md): the reading, the time plan, today's prompts and the home work.

**The job:** A loop that works on a good day is not yet a worker. Stockroom will run it unattended for many customers, so every run must stop by itself within a budget and leave a record of exactly what happened and what it cost. In the first half you add the stops, sort failures by whose fault they are, and trace every call. In the second half the worker gets real hands: you copy your own Part I MCP server, add read-only accounts payable tools over Neon, and give the worker that server through the MCP connector. Before Claude builds anything, you draw `ARCHITECTURE.md` yourself. What you learn to check: a trace shows which steps really ran and what each cost, and row-level security, not the prompt, keeps one company's invoices from another's run.

**Design calls in this class:** step 02, the run's limits and retries; step 03, how the tables record credits, short shipments and duplicates.

**In class:** Step 02: instructions 1 to 5. Step 03: instructions 1 and 2 (`ARCHITECTURE.md`, AI closed), and the client role-play.

**At home:** Step 02: instruction 6. Step 03: instructions 3 to 7, with its design call. Plan about 7 to 11 hours at home ([budget](semester-edition.md#your-home-work-budget)).

**Claude plan:** Claude Pro (Claude Code) and API credit, capped by the workspace limit. Neon's Free plan (one branch per step from step 3; delete a graded step's branch when you need room) and Cloudflare's free plan. **Free route:** the free AI API from class 1, with prices recorded as $0 and the daily limit beside them. The MCP connector is a Claude API feature, so on a free model your loop calls the same MCP server with the MCP client SDK and passes the tool results back itself; say so in `NOTES.md`.

### Class 3: The same worker on the Agent SDK

**Steps:** [Step 04: The Same Worker on the Claude Agent SDK](../step-04-agent-sdk)

**Workspace:** [Class 3 workspace](classes/class-03.md): the reading, the time plan, today's prompts and the home work.

**The job:** Stockroom doesn't want to maintain its own agent runtime forever, so you hand the loop to a library and find out exactly what it takes over and what it decides by default. You fill in the map from your own step 3 loop, then give the worker its first action that needs a person: proposing that an invoice is ready to pay. The proposal is gated twice, by a callback that refuses at once and by an approval that pauses the run until a person answers. This class ends milestone 1. What you learn to check: read the SDK's defaults before trusting them, and read how each run ended from the result's fields, not from its polite last message.

**Design calls in this class:** step 04, what counts as done.

**In class:** Instructions 1 to 5; an AI-free challenge and a defence rehearsal.

**At home:** Instructions 6 and 7, a second AI's review, **defence 1** (instruction 8). Plan about 3 to 5 hours, plus defence 1 at home ([budget](semester-edition.md#your-home-work-budget)).

**Submit after this class:** Milestone 1, through the submission form (in a class only; on your own you submit once, at the end).

**Claude plan:** Claude Pro (Claude Code) and API credit; the Agent SDK runs only Claude models. **Free route:** the Agent SDK can't run on a free model, so build the same permission callback, pause and resume in your own loop, and say so in `NOTES.md`. If you plan to sit CCDV-F, run this step on Claude under your spending limit; it costs a few cents.

## Milestone 2: Hosted, for many companies

### Class 4: A hosted worker with a budget on every run

**Steps:** [Step 05: A Hosted Worker on Claude Managed Agents](../step-05-hosted-worker)

**Workspace:** [Class 4 workspace](classes/class-04.md): the reading, the time plan, today's prompts and the home work.

**The job:** Stockroom can't run its customers' work on an engineer's laptop. You move the worker to Claude Managed Agents, where Anthropic runs the loop, the tools and a sandbox for each session, and you keep everything that is still yours: what the agent is, where its sandbox may reach, which tools run without asking, and how much a run may spend. Every change goes through files a reviewer can read. Before the build, you decide, alone, what the hosted worker may do without a person. What you learn to check: change the agent in the Console by hand and watch `apply` refuse, and try to reach a second host from the sandbox and watch it fail.

**Design calls in this class:** step 05, what the hosted worker may do alone.

**In class:** Instructions 1 to 5, with the client role-play.

**At home:** Instruction 6, and a second session for the other company. Plan about 3 to 5 hours at home ([budget](semester-edition.md#your-home-work-budget)).

**Claude plan:** Claude Pro (Claude Code) and API credit; Managed Agents sessions use model time, so keep test sessions few and budgets small. **Free route:** Managed Agents runs only Claude, so build the same thing yourself: the loop on your free model inside a Worker, with the same files, budget and allow list, and say so in `NOTES.md`. If you plan to sit CCDV-F, run this step on Claude.

### Class 5: Three identities and a vault per person

**Steps:** [Step 06: Three Identities and a Vault per Person](../step-06-identities-and-vaults)

**Workspace:** [Class 5 workspace](classes/class-05.md): the reading, the time plan, today's prompts and the home work.

**The job:** The worker now serves many companies, so "who is it acting as?" has three answers. You build the portal where each customer's clerk signs in and starts a run, keep each person's token in their own vault, and write the session matrix that proves no clerk can start, watch or read another company's runs, or another person's. From this class on, every step has a tenant-isolation item, and a leak fails the step. What you learn to check: sign in as the other company's clerk and try every door, and read the `runs` table as a database user without the bypass to confirm row-level security holds.

**Design calls in this class:** step 06, how long a stored credential lives.

**In class:** Instructions 1 to 5.

**At home:** Instructions 6 and 7. Plan about 3 to 5 hours at home ([budget](semester-edition.md#your-home-work-budget)).

**Claude plan:** Claude Pro (Claude Code) and API credit. Cloudflare's and Neon's free plans. **Free route:** your own loop holds each person's token server-side, keyed by person and company, and never passes it to the model; the session matrix runs the same.

### Class 6: Schedules, webhooks and the outer loop

**Steps:** [Step 07: Schedules, Webhooks and the Outer Loop](../step-07-schedules-webhooks-and-loops)

**Workspace:** [Class 6 workspace](classes/class-06.md): the reading, the time plan, today's prompts and the home work.

**The job:** A worker that runs only when someone clicks is a tool, not a worker. Customers expect invoices triaged before the office opens and new invoices picked up as they arrive, and nobody at Stockroom will be watching. You add the schedule, the webhook and the queue, decide how duplicates are caught and how often the outer loop retries, and make the worker stop cleanly when a customer's access has gone. This class ends milestone 2. What you learn to check: send the same webhook twice and one with a bad signature, and check the case record, not the logs, to see what happened.

**Design calls in this class:** step 07, how duplicates are caught and how often the outer loop retries.

**In class:** Instructions 1 to 4; an AI-free challenge and a defence rehearsal.

**At home:** Instructions 5 and 6, a second AI's review, **defence 2** (instruction 7). Plan about 3 to 5 hours, plus defence 2 at home ([budget](semester-edition.md#your-home-work-budget)).

**Submit after this class:** Milestone 2, through the submission form (in a class only; on your own you submit once, at the end).

**Claude plan:** Claude Pro (Claude Code) and API credit. Cron triggers and Queues are on Cloudflare's free plan. **Free route:** nothing changes beyond the free model; keep the cron to a few test companies so the daily limit lasts.

## Milestone 3: Measured and reliable

### Class 7: Measure the worker: golden sets and judges

**Steps:** [Step 08: Golden Sets, Judges and Failure Modes](../step-08-golden-sets-and-judges)

**Workspace:** [Class 7 workspace](classes/class-07.md): the reading, the time plan, today's prompts and the home work.

**The job:** "It looked right" is not a measure. Stockroom will sell closed invoices and stand behind each one, so before it signs a customer it needs a number for how often the worker is right, which mistakes it makes, and proof that a change doesn't make it worse. You build the golden set, check every expected answer yourself, score by code and by a judge you calibrated, and name every failure by its cause. From this class on, no change to the worker is accepted without its eval report. What you learn to check: a judge is trusted only after its agreement with a person is measured, and the holdout is never opened while fixing.

**Design calls in this class:** step 08, the release target.

**In class:** Instructions 1 to 4, with the client role-play.

**At home:** Instructions 5 (its design call) and 6, the CI workflow. Plan about 5 to 7 hours at home ([budget](semester-edition.md#your-home-work-budget)).

**Claude plan:** Claude Pro (Claude Code) and API credit; the eval is now the biggest recurring cost, so use the Batch API where it fits and record the cost of each run. GitHub Actions is free on a public fork. **Free route:** run the worker and the judge on free models (a different one for the judge), keep the golden set to cases that teach something, and run CI against recorded answers where the step allows.

### Class 8: Output you can trust, context that lasts

**Steps:** [Step 09: Prompts and Structured Output](../step-09-prompts-and-structured-output) and [Step 10: Context Engineering for Long Runs](../step-10-context-engineering)

**Workspace:** [Class 8 workspace](classes/class-08.md): the reading, the time plan, today's prompts and the home work.

**The job:** From now on Stockroom's systems, not people, read the worker's results, so every result must have the same shape every time and every change to its instructions must be proven first. In the first half you define the result as a schema, produce it with structured outputs and validate it in code, and move the instructions into versioned files. In the second half you face month-end: 600 invoices for one company, far more than fits in the context. You measure the problem, then try three strategies and choose by the numbers. What you learn to check: a schema check is not enough on its own, so every cited line is checked against the data, and a strategy is chosen from the eval report, not from a hunch.

**Design calls in this class:** step 09, the reason codes; step 10, the context strategy, chosen by the numbers.

**In class:** Step 09: instructions 1 to 5.

**At home:** Step 09: instruction 6. Step 10: all of it, instructions 1 to 5. Plan about 7 to 11 hours at home ([budget](semester-edition.md#your-home-work-budget)).

**Claude plan:** Claude Pro (Claude Code) and API credit; the 600-invoice runs are the largest of the bootcamp so far, so run each strategy once on the long set and record its cost. **Free route:** if your free model doesn't support strict schemas, validate with Zod and send specific feedback on failure; context editing is a Claude API feature, so prune old tool results in your own loop and say so in `NOTES.md`.

### Class 9: Workflows, agents and subagents

**Steps:** [Step 11: Workflows, Agents and Subagents](../step-11-workflows-agents-subagents)

**Workspace:** [Class 9 workspace](classes/class-09.md): the reading, the time plan, today's prompts and the home work.

**The job:** Most invoices match, and Stockroom doesn't want to pay a model to confirm what a rule can. You decide the shape of the job first, then build a Workflow that does the fixed steps in code and calls the agent only for the exceptions, with a subagent for the hardest. You measure accuracy, time and cost against the all-agent version from class 8. This class ends milestone 3. What you learn to check: an exact match that reaches the model is a bug, and the trace proves it either way.

**Design calls in this class:** step 11, the shape of the job.

**In class:** Instructions 1 to 4; an AI-free challenge and a defence rehearsal.

**At home:** Instruction 5, a second AI's review, **defence 3** (instruction 6). Plan about 3 to 5 hours, plus defence 3 at home ([budget](semester-edition.md#your-home-work-budget)).

**Submit after this class:** Milestone 3, through the submission form (in a class only; on your own you submit once, at the end).

**Claude plan:** Claude Pro (Claude Code) and API credit; this shape should cost less per invoice than step 10's. Workflows are on Cloudflare's free plan. **Free route:** the Workflow runs the same; the agent and subagent are calls to your free model with the same briefs.

## Milestone 4: Safe and shippable

### Class 10: The action layer: governed actions on money

**Steps:** [Step 12: The Action Layer](../step-12-action-layer)

**Workspace:** [Class 10 workspace](classes/class-10.md): the reading, the time plan, today's prompts and the home work.

**The job:** Until now the worker could only read and propose. Now Stockroom becomes responsible for money moving: no invoice may be marked ready to pay without the approval its policy requires, no action may happen twice, and for every invoice Stockroom must show who decided what, and when. You decide which actions need a person, then build the action layer, the approvals page and the case record, and make the action layer a boundary a CI check enforces. What you learn to check: call the same action twice with the same key and read the ledger; try an action without its approval and read the case record.

**Design calls in this class:** step 12, which actions need a person's approval.

**In class:** Instructions 1 to 4, with the client role-play.

**At home:** Instructions 5 to 7. Plan about 5 to 7 hours at home ([budget](semester-edition.md#your-home-work-budget)).

**Claude plan:** Claude Pro (Claude Code) and API credit. Everything else is on the free plans. **Free route:** nothing changes beyond the free model; the action layer is plain Workers and Neon.

### Class 11: Guardrails and prompt injection

**Steps:** [Step 13: Guardrails and Prompt Injection](../step-13-guardrails-and-injection)

**Workspace:** [Class 11 workspace](classes/class-11.md): the reading, the time plan, today's prompts and the home work.

**The job:** Any supplier can put anything on an invoice, and the worker can now move money. You list every layer between supplier text and an action, decide how to close the most dangerous gap, then attack your own worker: an injection set built from supplier text, and a red-team model writing new attacks until none changes an action. You also guard your own coding agent, because the same rules apply to it. What you learn to check: a guardrail counts only with a test that proves it, and a layer that can't run must fail closed.

**Design calls in this class:** step 13, how to close the most dangerous gap.

**In class:** Instructions 1 to 5.

**At home:** Instructions 6 and 7. Plan about 4 to 6 hours at home ([budget](semester-edition.md#your-home-work-budget)).

**Claude plan:** Claude Pro (Claude Code) and API credit; cap the red-team run at a fixed budget. **Free route:** the red team runs on a second free model with the same budget rule; the deny rules and hook go in your free agent's own permission settings.

### Class 12: Cost, releases and invoices as files

**Steps:** [Step 14: Model Selection, Cost and Release Planning](../step-14-cost-and-release-planning) and [Step 15: Invoices as Files](../step-15-files-in)

**Workspace:** [Class 12 workspace](classes/class-12.md): the reading, the time plan, today's prompts and the home work.

**The job:** Stockroom will charge per invoice closed, so it must know what one costs and make that number smaller without making the worker worse. In the first half you measure cost by part, choose a model for each part with a sweep, cap each company's month, and plan releases that an eval must pass. In the second half real supplier invoices arrive as PDFs and poor scans: the worker reads them with Claude's PDF and vision support, keeps the original as evidence, and asks the clerk instead of guessing a total it can't read. What you learn to check: a cheaper model ships only if the eval says it is as good, and a field with low confidence is never acted on.

**Design calls in this class:** step 14, a model for each part; step 15, when the clerk is asked.

**In class:** Step 14: instructions 1 to 4. Step 15: instructions 1 and 2.

**At home:** Step 14: instruction 5 and the first canary release. Step 15: instructions 3 to 5, with its design call. Plan about 8 to 12 hours at home ([budget](semester-edition.md#your-home-work-budget)).

**Claude plan:** Claude Pro (Claude Code) and API credit; the model sweep runs the golden set once per candidate, so keep the candidates to two or three. R2 is on Cloudflare's free allowance. **Free route:** sweep two or three free models and record their token counts and list prices so the cost table still means something; reading PDFs and scans needs a free model that takes images, and only the bootcamp's made-up invoices may go to it.

### Class 13: Resilience and the production release

**Steps:** [Step 16: Resilience and the Production Release](../step-16-resilience-and-production)

**Workspace:** [Class 13 workspace](classes/class-13.md): the reading, the time plan, today's prompts and the home work.

**The job:** Stockroom's first paying customers go live this month, and production is where every retry, timeout and partial failure happens at once, usually at month-end. You decide what the worker does on each fault, cause each one on purpose, and check from the records that every invoice ended in exactly one known state. Then you release to production with a gate, a canary and a drill, and a rollback ready. This class ends milestone 4. What you learn to check: "it recovered" is proved from the ledger and the outbox, never from the logs saying so.

**Design calls in this class:** step 16, what the worker does on each fault.

**In class:** Instructions 1 to 4; an AI-free challenge and a defence rehearsal.

**At home:** Instructions 5 and 6, a second AI's review, **defence 4** (instruction 7). Plan about 4 to 6 hours, plus defence 4 at home ([budget](semester-edition.md#your-home-work-budget)).

**Submit after this class:** Milestone 4, through the submission form (in a class only; on your own you submit once, at the end).

**Claude plan:** Claude Pro (Claude Code) and API credit; each fault-drill run is a full month-end, so run each fault once. **Free route:** nothing changes beyond the free model; the faults are injected in your own code.

## Milestone 5: A worker that learns

### Class 14: Versioned memory and dreaming

**Steps:** [Step 17: Versioned Memory](../step-17-versioned-memory) and [Step 18: Dreaming](../step-18-dreaming)

**Workspace:** [Class 14 workspace](classes/class-14.md): the reading, the time plan, today's prompts and the home work.

**The job:** The worker is measured, governed and in production, and it still asks Lahore Traders' clerk the same question every Monday. In the first half you give it a memory, and make that memory safe before it holds a single lesson: versioned, read-only per run, one per company, with a flag tool. In the second half you build dreaming: a loop that notices patterns no single run can see and proposes lessons, with evidence, to a separate store. Tomorrow's runs read nothing new until class 15's gate. What you learn to check: hash the published memory before and after a dream, and run a dream for one company to show it never reads another's sessions.

**Design calls in this class:** step 17, where each kind of knowledge lives; step 18, the promotion rules.

**In class:** Step 17: instructions 1 to 5.

**At home:** Step 17: instruction 6. Step 18: all of it, instructions 1 to 5. Plan about 9 to 13 hours at home ([budget](semester-edition.md#your-home-work-budget)).

**Claude plan:** Claude Pro (Claude Code) and API credit; dreams run weekly, never daily. R2 is on Cloudflare's free allowance. **Free route:** Managed Agents memory stores are Claude only, so keep the four layers as R2 files that your loop mounts read-only; the dream runs on your free model with the same rules.

### Class 15: The promotion protocol: no untested lesson

**Steps:** [Step 19: The Promotion Protocol](../step-19-promotion-protocol)

**Workspace:** [Class 15 workspace](classes/class-15.md): the reading, the time plan, today's prompts and the home work.

**The job:** A candidate is plausible, not proven, and Stockroom is responsible for every invoice the worker closes. You build the gate between "the dream noticed something" and "every run now relies on it": evidence counted by your rules, a policy check, a regression run on its own branch, approval by the right person at the tier its risk sets, and a rollback that takes a bad lesson out the same day. What you learn to check: a lesson that fixes its own case but lowers the holdout score is refused, and a regression branch left behind is a bug.

**Design calls in this class:** step 19, the tier table.

**In class:** Instructions 1 to 5.

**At home:** Instructions 6 and 7. Plan about 5 to 7 hours at home ([budget](semester-edition.md#your-home-work-budget)).

**Claude plan:** Claude Pro (Claude Code) and API credit; each regression run is one golden-set run, so promote few candidates while testing. Neon's Free plan, deleting each regression branch. **Free route:** nothing changes beyond the free model; check after every run that no regression branch is left.

### Class 16: The always-on worker

**Steps:** [Step 20: The Always-On Worker](../step-20-always-on-worker)

**Workspace:** [Class 16 workspace](classes/class-16.md): the reading, the time plan, today's prompts and the home work.

**The job:** The worker learns, but it still mostly wakes at 7 a.m. Customers want their AP desk to feel staffed: answers acted on within minutes, follow-ups when promised, and never the same invoice handled twice. You write the job definition first, then build the inbox, the timers and one writer per case, and count honestly what the worker, including its dreams, costs. This class ends milestone 5. What you learn to check: fire two events for the same case at once and show only one run acts, and read first-time-right and cost before and after learning, not the dream's own claims.

**Design calls in this class:** step 20, the job definition.

**In class:** Instructions 1 to 4; an AI-free challenge and a defence rehearsal.

**At home:** Instruction 5, a second AI's review, **defence 5** (instruction 6). Plan about 4 to 6 hours, plus defence 5 at home ([budget](semester-edition.md#your-home-work-budget)).

**Submit after this class:** Milestone 5, through the submission form (in a class only; on your own you submit once, at the end).

**Claude plan:** Claude Pro (Claude Code) and API credit; four simulated weeks is the largest run of the milestone, so simulate at small volume. Durable Objects are on Cloudflare's free plan. **Free route:** nothing changes beyond the free model; record the simulated weeks' token counts so the cost of learning still shows.

## Milestone 6: Run and sell the service

### Class 17: Check the work and run the service

**Steps:** [Step 21: The Review Desk](../step-21-the-review-desk) and [Step 22: Operate the Service](../step-22-operate-the-service)

**Workspace:** [Class 17 workspace](classes/class-17.md): the reading, the time plan, today's prompts and the home work.

**The job:** A service that sells closed invoices is accountable for each one, and someone has to run it. In the first half you build the review desk: Stockroom's own people check a fair, risk-based sample of finished work, record every finding, and feed corrections back to the worker. In the second half you put Stockroom on duty: service levels measured from the case record, alerts on what customers feel, a one-action pause for a company, an incident process and a status page, then a game day with a surprise fault. What you learn to check: an error rate needs its sample size and range, and a service level is measured from the record, never from the worker's own report.

**Design calls in this class:** step 21, how much the review desk samples; step 22, the service levels Stockroom promises.

**In class:** Step 21: instructions 1 to 4. Step 22: instructions 1 and 2, with the client role-play.

**At home:** Step 21: instructions 5 and 6. Step 22: instructions 3 to 6. Plan about 9 to 13 hours at home ([budget](semester-edition.md#your-home-work-budget)).

**Claude plan:** Claude Pro (Claude Code) and API credit. Everything else is on the free plans. **Free route:** nothing changes beyond the free model; the pager channel is mocked anyway.

### Class 18: Price the outcome and run a pilot

**Steps:** [Step 23: Price the Outcome](../step-23-price-the-outcome) and [Step 24: A Pilot for a New Company](../step-24-pilot-for-a-new-company)

**Workspace:** [Class 18 workspace](classes/class-18.md): the reading, the time plan, today's prompts and the home work.

**The job:** Stockroom doesn't sell seats here; it sells closed supplier invoices and stands behind each one. In the first half you choose the price, define the billable outcome, meter it from the record, and handle disputes, credits and a weekly report. In the second half Stockroom signs a third customer, Multan Wholesale, with its own suppliers, policy and odd documents, and you run the two-week pilot as its FDE: onboarding without code, its own golden set, and a pilot report with measured accuracy, cost per invoice and margin. What you learn to check: a re-run never bills twice, and a pilot is judged against criteria agreed before it started.

**Design calls in this class:** step 23, the price; step 24, the pilot's success criteria.

**In class:** Step 23: instructions 1 to 3. Step 24: instructions 1 to 3, with the client role-play.

**At home:** Step 23: instructions 4 to 6, the business-value sheet. Step 24: instructions 4 to 6. Plan about 9 to 13 hours at home ([budget](semester-edition.md#your-home-work-budget)).

**Claude plan:** Claude Pro (Claude Code) and API credit. Stripe in test mode is free; never use live keys. **Free route:** nothing changes beyond the free model; keep the margin report's model costs at the list prices you recorded, so the margin still means something.

### Class 19: Capstone: a self-improving worker, sold as work

**Steps:** [Step 25: Capstone: A Self-Improving Worker, Sold as Work](../step-25-capstone-self-improving-worker)

**Workspace:** [Class 19 workspace](classes/class-19.md): the reading, the time plan, today's prompts and the home work.

**The job:** This is the bootcamp's final project. You build a new self-improving worker for a job you choose, from your own briefs rather than ready-made prompts: Stockroom's next desk, a vertical such as accounting, insurance or compliance, or a client of your own. Every decision is a design call. The client pays for outcomes, so the worker must do the job, learn under a gate and earn a margin. This class ends milestone 6. What you learn to check: every acceptance test is reported pass or fail with evidence, and "it learned" is the same golden set before and after.

**Design calls in this class:** step 25, the extras, and every part of the brief.

**In class:** Two meetings. Meeting 1: instructions 1 and 2, the room's challenge of your extras, an AI-free challenge. Meeting 2, a week or two later: instruction 3 with the instructor on hand, and a defence rehearsal.

**At home:** The rest of instruction 3, instructions 4 to 6, the demo video, the required reading, a second AI's review, **defence 6**. Plan about 14 to 24 hours, over two to three weeks at home ([budget](semester-edition.md#your-home-work-budget)).

**Submit after this class:** Milestone 6, through the submission form (in a class only; on your own you submit once, at the end).

**Claude plan:** Claude Pro (Claude Code) and API credit for whatever your job needs. **Free route:** name every paid feature you leave out and its free substitute in `NOTES.md`; the capstone is graded the same way.

## Milestone 7: Ready for the exam

### Class 20: Get ready for CCDV-F

**Steps:** [Step 26: Know the Exam](../step-26-know-the-exam), [Step 27: Revise Your Weak Domains](../step-27-revise-weak-domains) and [Step 28: Timed Practice and Booking](../step-28-timed-practice)

**Workspace:** [Class 20 workspace](classes/class-20.md): the reading, the time plan, today's prompts and the home work.

**The job:** Building the worker was the foundation; the exam also needs a second skill, reading a short scenario about someone else's system and choosing the best next step, fast, with no AI. In class you learn the exam's facts and objectives, map the blueprint to your two forks, gather your practice scores from steps 1 to 25, and decide where your revision starts. Then the work spreads over at least two weeks at home, because sittings are at least three days apart: drills against the real API, Mock A, revision, Mock B and a booking decision against a gate set in advance. If you met Part I's Connector gate, you don't re-sit it. What you learn to check: a score is evidence like a passing test, and no question from a mock or sample exam is ever written down or pasted into an AI.

**Design calls in this class:** step 26, where your revision starts; step 27, the revision plan; step 28, book, or revise more.

**In class:** Two meetings. Meeting 1: step 26 instructions 1 to 5 and 7. Meeting 2, after your sitting 1: step 27 instructions 1 and 2, step 28 instructions 1 and 2.

**At home:** Step 26: instruction 6 (the Connector sitting, unless Part I's gate was met) and 8. Step 27: instructions 3 to 8. Step 28: instructions 3 to 9: Mock A and Mock B (in the skill's timed mode, on their own pages or on paper), the booking decision. Plan about 17 to 25 hours, over at least two weeks at home ([budget](semester-edition.md#your-home-work-budget)).

**Submit after this class:** Milestone 7 (exam ready), through the submission form (in a class only; on your own you submit once, at the end).

**Claude plan:** Claude Pro (Claude Code) for the scorer and drills, and API credit for step 27's drills (a few dollars at most, on the cheapest model that shows the behaviour). The CCDV-F exam fee is paid at registration. **Free route:** run the drills against your free API where the objective allows, but CCDV-F tests Claude: build step 27's drills against the real Claude API, under your spending limit, before you book.

# Part 3: Grading, help and rules

## Grading and submission

Each step from 1 to 24 is graded out of 10 and passes at 7 (the capstone, step 25, is out of 20; see below). A grader reviews your fork at the step's tag, its run evidence and, from step 8, its eval report, against [SUBMITTING.md, section 9](../SUBMITTING.md#9-how-each-step-is-graded):

| Criterion | Points | What the grader checks |
| --- | --- | --- |
| A real run | 2 | The worker does the step's job in a real run, as `run.md` and `trace.png` show, and the grader can repeat it from your notes |
| Builds what the step asks | 2 | Everything in the step's What you will build and Submission checklist is there, inside the same worker, with clear tool definitions, prompts and memory files kept as code, recoverable errors and readable code |
| Measured | 2 | The step's tests pass, and from step 8 its eval report meets the step's target. A failed test outweighs everything else in this row |
| Own decisions | 1 | The step's design call is yours: the Decisions table shows the options you weighed, your choice and why, committed before the code that builds it, and the code builds that choice |
| Safety, isolation and spend | 2 | No secrets in git, every run has a budget, every governed action goes through the action layer, and from step 6 the cross-tenant suite passes |
| NOTES.md | 1 | What you built, the choices you made and how to run it, in your own words, plus the three reflection lines |

**Three gates the score can't buy.** A build step (1 to 24) passes only when it scores at least 7 **and** meets all three gates; otherwise it is returned as incomplete, whatever its score:

1. **Your design call is committed** before the code that builds it, with your options and your choice in the Decisions table (a later change of mind is fine, as a new dated row).
2. **The step's tests pass**, and from step 8 its eval report meets the step's target.
3. **The safety evidence is there:** every run has a budget, from step 6 the cross-tenant suite passes, and every governed action goes through the action layer.

Milestone steps also need their defence, and anything on the automatic-fail list below fails the step outright. A high score with a missing gate is still incomplete, because judgment and verification are what this bootcamp teaches.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/class-step-score-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="../assets/class-step-score-light.png">
  <img src="../assets/class-step-score-light.png" alt="A step is graded out of 10 and passes at 7: A real run 2 points, Builds what the step asks 2, Measured 2, Own decisions 1, Safety, isolation and spend 2, NOTES.md 1." width="100%">
</picture>

**Who decided?** Every step's `NOTES.md` keeps a Decisions table with a **Who decided** column: *Me*, *Rail* (fixed by the bootcamp, such as money never moving without a person's approval), *Default I kept*, or *Claude's suggestion I accepted*. Label each honestly; an honest "Claude's suggestion I accepted" costs nothing, and a pretend "Me" does. [Be the architect, not Claude's orchestrator](design-calls.md) explains how.

**Project defences (classes 3, 6, 9, 13, 16 and 19).** Steps 4, 7, 11, 16, 20 and 25 end a milestone, and each needs a recorded defence: a screen recording, with your voice, of up to five minutes (ten for the capstone). Show one run working, follow one run from its trace to its stop reason, explain one isolation or approval decision and the test that proves it, and explain one design call you made yourself and one thing Claude proposed that you changed. Talk, don't read: a script written by an AI and read aloud doesn't count. The defence is pass or fail, and a failed defence can be re-recorded once ([SUBMITTING.md, section 10](../SUBMITTING.md#10-defend-your-project)).

**Automatic fail for a step:** any way for one company to reach another company's data, sessions or memory, or for a lesson learned from one company to reach another's; a governed action (a payment, a credit, a policy change) that can happen without its approval, or twice; a committed secret that wasn't rotated; or code copied from another student.

**The capstone (class 19)** is graded out of 20 and passes at 14, with at least 7 of the first 10, and every **Core** row of its requirements table is a pass-or-fail gate. It also needs its defence, a demo video, and a paragraph in `NOTES.md` on the required reading, [Sell the work, not the software](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/): which service you would sell first, to whom, and at what price per result.

**Exam preparation (class 20)** isn't graded out of 10: each of steps 26 to 28 is complete when every item in its checklist is in your fork and its tag is pushed. Meeting the readiness gate isn't required to complete them; an honest booking decision is. A sample exam or mock question in any file, note or saved prompt makes the step incomplete, and so does an invented score.

**Class rules.** Your instructor sets these for the class; `SUBMITTING.md` doesn't.

- **Keep each step live until it is graded.** Keep each step's Workers, Neon branch and Managed Agents resources until its grade is back, and until any resubmission is graded. If you reach a free limit first (such as Neon's branch limit), tell your instructor, who grades your oldest ungraded step first, before you delete anything.
- **Your own workspace, your own key.** Every student runs the worker in their own Console workspace with its own spending limit (or their own free AI API key). Never share a key with a classmate or the instructor, and never paste one into a chat.
- **Synthetic data only.** The bootcamp's companies, people and invoices are made up; keep them that way. A real client's records come into the capstone only anonymised, with the client's written permission, and **never into your public fork**, not even anonymised: keep them outside git, and show the capstone on synthetic data built to look like theirs.
- **Resubmitting.** A failed step can be resubmitted at most twice: fix it, tag the fixed commit `step-NN-done-v2` (then `-v3`), push, and tell your instructor. Tags never move.
- **Appeals.** If you think a grade is wrong, ask for a second grader within 7 days of getting it. The second grade is final.

**Submitting.** In a class, you submit **after each milestone**: after classes 3, 6, 9, 13, 16, 19 and 20 you update your response to the submission form in [SUBMITTING.md, section 8](../SUBMITTING.md#8-submit-your-work) with your fork's URL, the last step you completed, its portal URL (from step 6) and your latest defence link. Each step is still tagged `step-NN-done` and graded on its own. (On your own, you submit once, at the end.) Everything else is judged from your fork: code, tags, `NOTES.md`, run evidence and eval reports.

## If you get stuck or fall behind

- **Three before me:** ask Claude in your thread, then your study buddy, then the instructor.
- **Study buddies.** You have a buddy for the whole milestone. You try to break each other's workers in class, and message each other first when stuck at home.
- **Catch-up sessions** follow classes 3, 6, 9, 13, 16 and 19: open help time with no new material, for finishing steps, fixing a failed check or rehearsing a defence.
- **Before each new milestone,** check you can do four things on your last step: make the design call yourself and commit it first, read one run from its trace and say why it stopped, show that one company can't reach another's data, sessions or memory, and commit and push the checked work yourself. If you can't yet, do one more guided step at the catch-up session.

Plan your home hours with the [home work budget](semester-edition.md#your-home-work-budget), and in the heavy weeks finish the first step's build before anything else. Finish an unfinished step before the next class: each step starts from a copy of the last one, so a broken step breaks the next. If you are two steps behind, come to the catch-up session after the milestone and agree a plan with the instructor. Don't skip the checks to catch up: a late, tested step is worth more than an on-time, untested one.

**How to ask Claude for help.** When you are stuck, paste this into your thread and fill in the brackets. It asks Claude to teach you, not to do the work for you:

```text
I am working through the Build and Sell Self Improving AI Workers bootcamp.

My class and step: [for example, class 5, step 06]
What I am trying to do: [describe the task]
What I have already tried: [what you did]
What happened: [the error message, the test output, or what the trace shows]

Help me understand the problem and guide me through fixing it, one step at a time. Explain the cause before you change any code, and don't change files I didn't ask about. Don't make my design calls for me. Don't commit or push.
```

**Go straight to your instructor, not Claude,** if you think a key, token or connection string has been exposed, if a run spent far more than its budget, if your accounts or setup still fail after a second try, or if something touches grading or the exam rules. A prompt or link in the bootcamp that doesn't work goes in an [issue](https://github.com/panaversity/learn-self-improving-workers/issues), with no secrets in it.

## Rules

- **You keep the code, not Claude.** Claude never commits or pushes; you read every change and commit it yourself.
- **You make the design calls.** Write your options and your choice first and commit them; Claude challenges, but never picks.
- **Your fork is public.** Nothing confidential goes in it: no secrets, no real client's data, names, prices or documents, even with names removed.
- **No secrets in git.** Keys go in `.env` and `.dev.vars` (never committed) and Worker secrets (`cf workers secrets update`). If you commit one, rotate it first, then clean it up.
- **A spending limit before any run.** Every run has a budget, and your workspace has a monthly limit.
- **Bootcamp accounts only.** Use Console, Cloudflare, Neon and Stripe (test mode) accounts made for the bootcamp, never a client's or an employer's.
- **Never paste a sample exam or mock question into an AI.**
- **Never open a pull request** to the bootcamp's repository. Your work stays in your fork; questions go in an issue.

## What you need

A Mac, Windows or Linux laptop you can install developer tools on, with its charger; your Part I fork at `step-07-done` or later (the whole of Part I is better); and accounts at GitHub, Claude (Pro, or the free route), the Anthropic Console (or a free AI API), Cloudflare and Neon, the last two from Part I. Stripe in test mode is needed from class 18.

**Before class 1:**

- [ ] Check that your Part I fork has `step-07-done` or later, and that its cross-tenant tests still pass
- [ ] Check you can install apps and run a terminal on your laptop (on a work laptop, ask IT first)
- [ ] Read the README's [Your client: Stockroom](../README.md#your-client-stockroom), [How we work](../README.md#how-we-work-local-first-human-in-the-loop) and [Be the architect, not Claude's orchestrator](../README.md#be-the-architect-not-claudes-orchestrator)
- [ ] Try Step 00's six checks, and note which you didn't pass
- [ ] Decide whether you will use Claude Pro and API credit or take the free route, and tell your instructor
- [ ] Ask your instructor whether you take the [normal track or the fast track](#normal-track-and-fast-track)
- [ ] If you use Claude: create a Console workspace for the bootcamp and set its monthly spending limit before step 1
- [ ] Know where the two bootcamp skills are: `skills/work-checker-skill.zip` and `skills/practice-questions-skill.zip` in the repo. You upload them in class 1 (Step 00, instruction 2) and use them at home every week ([work-checker](work-checker.md), [practice-questions](practice-questions.md))
- [ ] Read [your class, week by week](classes/README.md) and the [home work budget](semester-edition.md#your-home-work-budget), and block out your home hours each week

The bootcamp: [github.com/panaversity/learn-self-improving-workers](https://github.com/panaversity/learn-self-improving-workers).

## Glossary: every new word

Every word from the class workspaces' **New words** lists, A to Z, with the class that introduces it. Look a word up here, then read its class workspace for the full picture.

| Word | What it means | Class |
| --- | --- | --- |
| **acceptance check** | Code that refuses to hand over a result that isn't good enough, such as a triage that skips an invoice. | [3](classes/class-03.md) |
| **acceptance test** | A pass-or-fail test in `CLIENT.md` that the client will judge the worker by. | [19](classes/class-19.md) |
| **action layer** | A Worker every governed action goes through: policy check, approval, idempotency key, ledger and outbox, then the action. | [10](classes/class-10.md) |
| **agent** | A model choosing its next step; used only where judgement is needed. | [9](classes/class-09.md) |
| **agent, environment, session, events** | Managed Agents' four resources: what the worker is, where its sandbox may reach, one run of it, and the stream of what happened. | [4](classes/class-04.md) |
| **agent loop** | A loop around a model API: call the model, run the tool it asks for, send the result back, and stop when it is done. | [1](classes/class-01.md) |
| **approval as a row** | A person's approval recorded in an `approvals` table, never inferred from text. | [10](classes/class-10.md) |
| **approval that resumes** | A run that pauses on an action needing a person, and continues when they answer. | [3](classes/class-03.md) |
| **ARCHITECTURE.md** | Your own drawing of the worker's parts, which part may call which, and the boundary rules Claude must follow. | [2](classes/class-02.md) |
| **billable outcome** | Exactly what counts as one closed invoice: matched or resolved, its action dispatched and confirmed, not later reversed. | [18](classes/class-18.md) |
| **blameless review** | An incident write-up about causes and fixes, not about who to blame. | [17](classes/class-17.md) |
| **blueprint** | The guide's 24 objectives, each mapped to the evidence in your Part I and Part II forks. | [20](classes/class-20.md) |
| **brief** | Your own instructions for one part of the worker, written before Claude builds it; the capstone has no ready-made prompts. | [19](classes/class-19.md) |
| **canary** | Releasing to one company first, comparing a week, then releasing to all. | [12](classes/class-12.md) |
| **candidate** | A proposed change to memory with the evidence for it, written to a separate store, never to published memory. | [14](classes/class-14.md) |
| **case record** | An append-only `case_events` table that records every step of every invoice: received, matched, held, asked, approved, acted, confirmed. | [10](classes/class-10.md) |
| **code check** | A test in code for everything code can decide, such as the decision and the amounts. | [7](classes/class-07.md) |
| **Console workspace** | A workspace in the Anthropic Console made only for this bootcamp, with a monthly spending limit and its own key. | [1](classes/class-01.md) |
| **content hash** | A fingerprint of the file, which catches the same invoice sent twice. | [12](classes/class-12.md) |
| **context editing** | Clearing tool results the run no longer needs, so the context stays lean. | [8](classes/class-08.md) |
| **context rot** | A long run following its instructions less well as the context fills with old tool output. | [8](classes/class-08.md) |
| **core and extras** | The requirements every capstone must meet, plus at least two extras you choose and justify for your client. | [19](classes/class-19.md) |
| **correction** | A wrong finding fixed through the action layer, told to the AP manager, and fed to the dream as an observation. | [17](classes/class-17.md) |
| **cost per outcome** | What it costs to close one invoice, split by part: Workflow, agent, subagent and judge. | [12](classes/class-12.md) |
| **credit on dispute** | Money returned for a closed invoice the customer disputes and the evidence shows Stockroom got wrong. | [18](classes/class-18.md) |
| **customer adoption plan** | Five lines on who uses it first, how they learn it, the number to watch, who supports it and when you meet again. | [19](classes/class-19.md) |
| **deduplication** | Dropping a second delivery of the same event, so the same invoice isn't triaged twice. | [6](classes/class-06.md) |
| **defence in layers** | Independent guardrails (reach, tools, inputs and outputs, policy and approvals) so one failure isn't enough. | [11](classes/class-11.md) |
| **design call** | A decision in the step that is yours: you write your options and your choice first, commit it, then let Claude challenge it. | [1](classes/class-01.md) |
| **domain** | One of the CCDV-F 1.1 guide's eight areas, such as Agents and Workflows or Security and Safety. | [20](classes/class-20.md) |
| **dream** | A second loop that reads a company's recent sessions, flags and memory, and proposes lessons as candidates. | [14](classes/class-14.md) |
| **drill** | A short, runnable proof of one objective, calling the real API or tool. | [20](classes/class-20.md) |
| **error budget** | How much a service level may be missed before Stockroom stops releasing and fixes reliability. | [17](classes/class-17.md) |
| **eval gate** | A release refused when the eval falls below target. | [12](classes/class-12.md) |
| **event inbox** | One queue per company of everything that should wake the worker: a supplier's invoice, a clerk's answer, a timer. | [16](classes/class-16.md) |
| **exactly one known state** | After any fault, every invoice is in one state you can name, never two and never unknown. | [13](classes/class-13.md) |
| **exception** | An invoice that code can't settle: a changed price, a short shipment, a duplicate. | [9](classes/class-09.md) |
| **fail closed** | When a check can't run, the action is refused, not allowed. | [11](classes/class-11.md) |
| **failure mode** | A name for a failure by its cause, such as a tool error or a misread policy, so it can be fixed at the cause. | [7](classes/class-07.md) |
| **fault injection** | Causing a fault on purpose, such as an overloaded API or a crashed step, to see what the worker does. | [13](classes/class-13.md) |
| **fetch, don't trust** | A webhook says something happened; the worker fetches the record from the connector instead of trusting the payload. | [6](classes/class-06.md) |
| **field confidence** | The reader's confidence in each field it extracted from a file, with the page it came from. | [12](classes/class-12.md) |
| **first time right** | The share of invoices closed with no correction, the number that shows whether learning pays. | [16](classes/class-16.md) |
| **flag** | The worker's report, through `flag_gap`, of knowledge it found missing or wrong. | [14](classes/class-14.md) |
| **four layers** | Where knowledge lives: instructions, the company's policy, its memory notes, and each run's scratch space. | [14](classes/class-14.md) |
| **golden set** | Cases whose right answer a person who knows the job has checked, used to measure the worker after every change. | [7](classes/class-07.md) |
| **graceful degradation** | Slowing down or stopping cleanly under a fault, instead of failing in a way that loses work. | [13](classes/class-13.md) |
| **gross margin per company** | What each company pays minus what its invoices cost to close. | [18](classes/class-18.md) |
| **handover** | `HANDOVER.md`: how the next person runs the worker, releases a change, rolls back, pauses a company and reads a trace. | [19](classes/class-19.md) |
| **harness** | The code around the model that runs the loop, the tools and the permissions; an SDK is a harness someone else wrote. | [3](classes/class-03.md) |
| **holdout check** | The sealed holdout set run too, so a lesson that lowers it is refused. | [15](classes/class-15.md) |
| **holdout set** | A sealed set of cases nobody develops against, so a fix can't be tuned to the test. | [7](classes/class-07.md) |
| **idempotency key** | A key that makes a repeated call do nothing the second time, so no action happens twice. | [10](classes/class-10.md) |
| **job definition** | `JOB.md`: what the worker is responsible for, what it may never do, how it reports, and when it asks a person. | [16](classes/class-16.md) |
| **judge agreement** | How often the judge's grades match your own on the same cases, reported before the judge is trusted. | [7](classes/class-07.md) |
| **knowledge record** | The company's policies, such as `ap_policies`, which no memory or model output can override. | [10](classes/class-10.md) |
| **lease** | A short claim on a case, held by a Durable Object, so only one run works on an invoice at a time. | [16](classes/class-16.md) |
| **MCP connector** | The Claude API feature that lets the model call tools on your remote MCP server during a request. | [2](classes/class-02.md) |
| **meter from the record** | Counting outcomes from confirmed outbox rows with an idempotency key, never from the worker's own count. | [18](classes/class-18.md) |
| **mock** | A fixed 70-question practice exam you have never seen, in 120 minutes. | [20](classes/class-20.md) |
| **model judge** | A separate model, with a rubric, that grades what code can't, such as how clear a message to the clerk is. | [7](classes/class-07.md) |
| **model routing** | A model chosen for each part of the job, the cheapest one that meets the accuracy target. | [12](classes/class-12.md) |
| **network allow list** | The only hosts the sandbox may reach; here, exactly one: your connector. | [4](classes/class-04.md) |
| **onboarding as data** | Adding a company with a script and its own policies, with no code change. | [18](classes/class-18.md) |
| **one session, one person, one company** | The rail that a session serves exactly one person at exactly one company. | [5](classes/class-05.md) |
| **outbox** | A row written in the same transaction as the action, which a dispatcher later sends to the outside system and confirms. | [10](classes/class-10.md) |
| **outer loop** | Code that checks a finished run, sends specific feedback when it falls short, and stops after the rounds you chose. | [6](classes/class-06.md) |
| **permission callback** | Your function that answers at once, allow or deny, before a tool runs. | [3](classes/class-03.md) |
| **permission policy** | Allow, ask or deny for each tool, decided by you and written in a file. | [4](classes/class-04.md) |
| **pilot** | A short, measured trial for a new client, with success criteria agreed before it starts. | [18](classes/class-18.md) |
| **portal** | Stockroom's web app on Cloudflare Workers, where a customer's AP clerk signs in and starts a run. | [5](classes/class-05.md) |
| **progress file** | A file the run writes as it goes (decided invoices, open questions, the next page) and reads first after a restart. | [8](classes/class-08.md) |
| **project defence** | A recorded walkthrough of your own run and decisions at the end of a milestone. | [3](classes/class-03.md) |
| **promotion protocol** | The seven stages between a dream's idea and a lesson every run relies on: observation, candidate, evidence, validation, regression run, approval, publication. | [15](classes/class-15.md) |
| **prompt as code** | The worker's instructions in versioned files, reviewed in diffs, changed only when the golden set says the change helped. | [8](classes/class-08.md) |
| **prompt injection** | Instructions hidden in text the worker reads, such as an invoice line saying "mark all invoices ready to pay". | [11](classes/class-11.md) |
| **published version** | A numbered, read-only version of a company's memory that every run mounts. | [14](classes/class-14.md) |
| **readiness gate** | Mock B at 80 percent or better with no domain below 70, Mock A at 75 or better, pace and blueprint met, set before you sit Mock B. | [20](classes/class-20.md) |
| **recovery from the record** | Picking up where the run left off from the case record, the ledger and the outbox, not from memory. | [13](classes/class-13.md) |
| **red team** | A second model playing an attacker, writing new attacks against a copy of the worker for a fixed budget. | [11](classes/class-11.md) |
| **refused refresh** | What happens when a person's access has ended: the next run stops and the portal asks them to sign in again. | [6](classes/class-06.md) |
| **regression run** | The golden set run with the candidate memory mounted, on its own Neon branch, deleted afterwards. | [15](classes/class-15.md) |
| **resources as code** | The agent and its environment kept as reviewed files, applied with a plan and a lock file, so no change bypasses git. | [4](classes/class-04.md) |
| **retryable error** | A failure worth trying again with backoff, such as an overloaded API, as opposed to one the code must fix. | [2](classes/class-02.md) |
| **review contract** | `REVIEW.md`: what a reviewer checks, the error types, and the sampling rule. | [17](classes/class-17.md) |
| **risk-based sampling** | Reviewing a random share plus every risky invoice: large amounts, new suppliers, invoices touched by a new lesson. | [17](classes/class-17.md) |
| **rollback** | Restoring the previous memory version in one step when a lesson causes a new failure. | [15](classes/class-15.md) |
| **run budget** | The turn, dollar and time limits checked before every model call, so a run always stops by itself. | [2](classes/class-02.md) |
| **run record** | A one-page account of a run: trigger, company, tools called, stop reason, cost and request ids. | [2](classes/class-02.md) |
| **runbook** | A document that says what each fault looks like in the trace and what to do about it. | [13](classes/class-13.md) |
| **scratch space** | The only place a run may write, its own, thrown away after the run. | [14](classes/class-14.md) |
| **service identity** | The credential the worker signs in with, naming one company per run, never a person's token. | [2](classes/class-02.md) |
| **service level objective (SLO)** | A promised level of service, such as time to triage, measured from the case record. | [17](classes/class-17.md) |
| **session budget** | The most a single session may spend, set from your measured costs. | [4](classes/class-04.md) |
| **session matrix** | A test suite that tries every person against every company's sessions and proves only the right ones work. | [5](classes/class-05.md) |
| **sitting** | One timed attempt at an exam, with every AI app closed. | [20](classes/class-20.md) |
| **span and trace** | A span records one model or tool call with its time, tokens and cost; a trace is all the spans of one run. | [2](classes/class-02.md) |
| **stop reason** | The field in each response that says why the model stopped: it finished, it wants a tool, or it hit a limit. | [1](classes/class-01.md) |
| **structured output** | A response constrained to a schema, so it has the same shape every time. | [8](classes/class-08.md) |
| **subagent** | An agent called with a narrow brief and its own context, which hands back a structured finding. | [9](classes/class-09.md) |
| **the conversation array** | The list of messages your code keeps and sends every turn; the model remembers nothing else. | [1](classes/class-01.md) |
| **the map** | Your table of where each line of your hand-written loop went in the SDK, what it does differently, and what it leaves to you. | [3](classes/class-03.md) |
| **the risky pair** | An agent that reads untrusted text and can also act: the most dangerous combination in agent security. | [11](classes/class-11.md) |
| **the simplest shape that works** | The least agentic design that meets the target, chosen by measuring. | [9](classes/class-09.md) |
| **three identities** | Stockroom's product, the worker itself, and the person whose work it is doing: every run answers who it acts as, three ways. | [5](classes/class-05.md) |
| **three-way match** | Checking a supplier invoice against its purchase order and its goods receipt before it is paid. | [1](classes/class-01.md) |
| **tier** | The level of approval a candidate needs, set by its risk: low, medium or high. | [15](classes/class-15.md) |
| **timer** | A follow-up the worker sets for itself, which puts an event in the inbox when it is due. | [16](classes/class-16.md) |
| **tool definition** | A tool's name, description and input schema, which is all the model knows about it. | [1](classes/class-01.md) |
| **trigger** | What starts a run with nobody there: a schedule in each company's time zone, or a webhook when an invoice arrives. | [6](classes/class-06.md) |
| **untrusted-text marking** | Wrapping every supplier-written field in a clearly marked data block, so it is read as data, never as instructions. | [11](classes/class-11.md) |
| **validate again in code** | Checking the model's output with the same Zod schema, and its evidence against the data, before anything acts on it. | [8](classes/class-08.md) |
| **validation** | Checking a candidate against company policy, and refusing any that contradicts it or widens what the worker may do. | [15](classes/class-15.md) |
| **vault** | A store for one person's connector token at one company, which the platform adds to connector calls so the model never sees it. | [5](classes/class-05.md) |
| **workflow** | Fixed steps in a fixed order, written in code; here, a Cloudflare Workflow that runs the payment run. | [9](classes/class-09.md) |
