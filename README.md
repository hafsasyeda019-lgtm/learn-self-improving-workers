# Build and Sell Self Improving AI Workers: The CCDV-F Bootcamp Part II

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/hero-light.png">
  <img src="assets/hero-light.png" alt="Build and Sell Self-Improving AI Workers, the CCDV-F Bootcamp Part II: supplier invoices, clerk answers and timers reach a hosted AI worker on Claude Managed Agents, which acts through an action layer and records every step in a case record, while a weekly dreaming loop proposes lessons that must pass a regression run and an approval before a new memory version is published" width="100%">
</picture>

> [!IMPORTANT]
> **🧑‍🏫 You don't read this bootcamp like a book. The AI teaches it to you.**
>
> Fork this repo, clone your fork, open the folder in **Claude Code** or **OpenCode**, and say **hi**. The agent starts teaching by itself, from Step 00. It reads the files, tells you what to do next, explains it, asks you questions and checks your work. You follow its directions, answer its questions and make the decisions. **[How to use this bootcamp](#how-to-use-this-bootcamp-the-ai-teaches-you)** shows you how.

Welcome back! If you finished [Build and Sell MCP Apps: The CCDV-F Bootcamp Part I](https://github.com/panaversity/learn-mcp), you can build a signed-in, multi-tenant MCP server that clients pay for. Now you build the worker that uses it. In this bootcamp you build an **AI Worker** that does a real job for many companies, runs on its own schedule, learns from its own work, adopts a change only when evidence shows it helps without breaking safety, policy or quality, and never trusts a lesson nobody has tested. Then you learn to **sell the work it does**, not the software.

It is your hands-on preparation for the rest of **CCDV-F** (Claude Certified Developer: Foundations), Anthropic's developer exam, and for **PCDV-F** (Panaversity Certified Developer: Foundations), which mirrors it. Just as important, it prepares you to start or join an **AI-native services company**: a firm that sells finished work at software margins, as a Forward Deployed Engineer (FDE) or as a founder.

> **Every AI worker makes mistakes. A good one does not make the same mistake twice.**
> *The AI Agent Factory, [Chapter 31](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/)*

This bootcamp is the hands-on companion to the book [The AI Agent Factory, Second Edition](https://agentfactory.panaversity.org/). **You learn by building.** The book teaches the concepts, and this bootcamp is where you practise them: every step ends with something you build, run and test yourself. Each step's README starts with a **Learn first** section that links the book lessons to study first. Those lessons come from **Chapters 21 to 31** of the book, the second half of [Part III, Building AI Workers](https://agentfactory.panaversity.org/building-ai-workers/overview/). All of these chapters are published, and each step also links the official docs it needs.

> **🎓 Taking this bootcamp in a class?** Two pages, two jobs. At the start of the semester, set up with the **[Student Guide](docs/student-guide.md#start-here-at-the-start-of-the-semester)**: what you need, Step 00 and the two bootcamp skills, how classes work, the free route, the fast track, grading and the rules. Every week after that, work from **[Your class, week by week](docs/classes/README.md)** and the class's workspace: the reading before class, a 3-hour plan, today's prompts copied from the steps, and the home work. The [semester edition](docs/semester-edition.md) has the timetable of the 20 classes. In a class you submit after each milestone; on your own, you submit once at the end.

## How to use this bootcamp: the AI teaches you

**You are not expected to read this repo line by line.** The step pages are written for your AI agent as much as for you. The agent reads them and teaches you, and you learn by talking with it and doing the work.

**Start in four moves:**

1. **Fork** this repo to your own GitHub account.
2. **Clone** your fork to your computer with GitHub Desktop.
3. **Open the folder** in Claude Code (the **Code** tab of Claude Desktop, or a thread in your Claude project) or in OpenCode. Open the whole `learn-self-improving-workers` folder, not one step's folder.
4. **Say `hi`.** That's all. The app needs one message from you to wake the agent, and any words will do. **The agent then starts Step 00 by itself.** You don't have to choose anything or know what to ask.

Next time, open a new session and say `hi` again. The agent finds the step you are on and carries on from there. You can stop at any time, even in the middle of a step: the agent keeps your place in a small file, `LESSON-PROGRESS.md`. Commit it with your work, and your place comes with you to another computer. To go to a step of your choice, type `Teach me step 05`.

| ❌ Not like this | ✅ Like this |
| --- | --- |
| Read every page from top to bottom, then try to begin | Open the folder, say `hi`, and let the agent begin |
| Copy prompts one after another without knowing why | Let the agent explain each piece, ask "why?", and then tell it to go ahead |
| Get stuck and search through the files | Tell the agent: "Explain that more simply", "Show me an example" or "I'm lost" |
| Say yes to everything and let the AI do the work | Answer its questions in your own words, and check what it made |

**What it sounds like** (an example, yours will be different):

> **You:** Hi
>
> **Agent:** You finished step 00, so today is **step 01: the agent loop, by hand**. By the end you will have written the loop that every AI Worker runs on. Before we build it: when the model asks for a tool, who runs that tool, the model or your code?
>
> **You:** The model?
>
> **Agent:** A good guess, and a common one. The model only asks. Your code runs the tool and sends the result back. So what has to happen after your code sends it?

**Your teacher asks the questions.** The agent does not lecture you. It asks, you answer in your own words, and it gives you a hint when you are wrong. Every step ends with a conversation called **Talk it through with your teacher**, before you commit.

**What stays yours.** You make the decisions, you explain your work in your own words, and you commit and push it in GitHub Desktop. The agent never does these for you. When you need a page of the book, the agent tells you which one: the book is for reading, and the bootcamp is for doing.

## Career Guide 2027: where this bootcamp can take you

<a href="https://agentfactory.panaversity.org/career-guide/"><img src="assets/career-guide-2027.jpg" alt="Cover of the Career Guide 2027, Powerful Combinations for the AI Era: AI plus your field plus experience. An experienced professional, a young person with a laptop, and a parent with a child stand on a road that leads to a city at sunrise" width="720"></a>

> **Make AI your foundation.**<br>
> **Make domain expertise your specialization.**<br>
> **Make experience your advantage.**<br>
> **Make solving real problems your career.**

Panaversity's free guide is for seasoned professionals, those starting their careers, and parents. Here it is in one minute:

1. **What is changing.** AI now does the routine part of many jobs, and beginners feel it first. A degree alone is no longer enough, and neither is experience alone.
2. **What to do about it.** Combine AI with a field you know well, then add experience.
3. **How far to go.** Level 1 is using and managing AI in your own field, with no coding. It is for everyone. Level 2 is building AI that other people use.
4. **Where it leads.** You can be excellent in your own profession, work with clients as an engineer, or start a company.
5. **How to begin.** In 90 days, finish one small piece of work that another person uses. You can start free.

**Where this bootcamp fits.** This bootcamp is **Level 2**, and follows [MCP Apps](https://github.com/panaversity/learn-mcp). You build an AI Worker that does a job and gets better at it. It completes the general route, which starts with [AI at Work](https://github.com/panaversity/learn-ai-at-work).

**[Read the Career Guide](https://agentfactory.panaversity.org/career-guide/)** or **[download the PDF](https://agentfactory.panaversity.org/downloads/career-guide.pdf)** to share with family and friends.

## Three layers of AI, and the next one: where this bootcamp fits

As of December 2026, OpenAI and Anthropic ship the same three layers of AI product: **chat** (ChatGPT, Claude), **proactive** (OpenAI Dots, Claude Duet) and **hands-on** (OpenAI Skydive, Claude in Chrome). The fourth, **physical**, is our forecast for 2027 and beyond. These layers are the map that ties all the Panaversity bootcamps together, from using AI at work to building workers that run machines.

<img src="assets/three-layers-here.png" alt="The Three Layers of AI, and the Next One, with Self-Improving AI Workers marked: Build for it, on layer 1. From the top: layer 4, Physical, a forecast for 2027 and beyond, where AI runs machines, robots and devices and only a person restarts after a stop (Anthropic's Model Hardware Standard, in research preview); layer 3, Hands-on, where AI works a computer or browser signed in as you (OpenAI Skydive, Claude in Chrome); layer 2, Proactive, where AI comes to you first within standing rules you set (OpenAI Dots, Claude Duet); layer 1, Chat, where you ask or hand over a task (ChatGPT, Claude). A band at the foot: in every layer, people set the limits, AI acts within them, and people stay accountable." width="100%">

**This bootcamp:** you **build for** layer 1: AI Workers that do the work people hand over, under review, and improve with every correction. The key difference: hands-on tools act **as you**; the AI Workers you learn to build act **as themselves**, with their own identity, written limits and a named owner. In every layer, people set the limits, AI acts within them, and people stay accountable. Read the full map in the book: [Three Layers and the Next One](https://agentfactory.panaversity.org/three-layers/).

## The big idea: outcome as a service

Clients don't want to be in the software business. They want the work done. In a [short keynote](https://www.facebook.com/share/v/1FLUJtzSXp/) in December 2026, the innovation strategist Shawn Kanungo argued that "SaaS is dead," that customers want to pay for "outcomes," and that "Prompting is dead. Ambient AI, an AI that's always on in the background is gonna be the future." That is one speaker's view, not proof, but *The AI Agent Factory* makes [outcome as a service](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/#outcome-as-a-service-the-theme-of-this-book) its main theme, and this bootcamp is where you build it.

Stockroom's AP desk worker is an ambient worker sold by the outcome. From step 7 it wakes on schedules and webhooks instead of waiting for a prompt, in step 20 it becomes always on, and in step 23 Stockroom prices it per supplier invoice closed, not per seat. The bootcamp also teaches what the slogans leave out. An always-on worker still runs on a job definition a person wrote. Money never moves without a person's approval. Someone answers for every closed invoice. And the software doesn't disappear: it becomes the rails the worker uses, such as your MCP server, Neon and Stripe.

> **AI Workers are the means. Trusted outcomes are the value. Human accountability is the foundation.**

Three more lines guide how you work in this bootcamp:

- **Humans define intent. AI Workers execute. Humans verify outcomes.** How people and AI Workers share the work.
- **Build. Govern. Verify. Improve.** How you look after an AI Worker over its whole life. The [Panaversity AI Method](docs/panaversity-ai-method.md#what-each-step-leaves-behind) shows the steps where you do each part.
- **The platforms are rented. The knowledge and the controls are yours.** Why you keep the knowledge, the rules and the tests yourself, whatever model or platform runs the work.

## Why this bootcamp

- **A hands-on way of learning.** You read the concepts in the book, then build them into one real worker, one small step at a time. By the end, everything you know, you have built yourself.
- **Hands-on preparation for CCDV-F.** Part I practised the exam's MCP, security and evaluation objectives. This part practises the rest: the agent loop, agent SDKs, hosted agents, evaluation, prompts and structured output, context engineering, agent architecture, guardrails, cost and shipping. The [CCDV-F skills map](docs/ccdv-f-skills-map.md) shows which step practises which objective, and what to study in the book besides. Every step from 1 to 25 ends with 10 to 14 practice questions (306 in all) in the style of the CCDV-F 1.1 exam guide, covering most of what the step teaches, with the answers explained, and steps 26 to 28 prepare you for the exam itself: they map the guide's 24 objectives to your own work, revise your weakest domains, and end with two full-length practice exams (Mock A and Mock B, 70 questions in 120 minutes each) and a readiness gate before you book. If you did Part I's exam steps (22 to 24), which prepare you for PCDV-F Exam 3, these steps start from that work: Part I's blueprint and Connector sittings carry over, and the mocks here are new. The practice questions and mocks were written for this bootcamp by Claude and checked against the book, but an exam expert has not yet reviewed them.
- **The second of the book's two products.** The book teaches two products: **MCP Apps** (Part I) and **AI Workers that improve themselves** (this bootcamp). Chapter 31, which this bootcamp ends on, is the capstone of Part III, and Panaversity's own exam questions cover it, because CCDV-F does not. Built on one core you own, the two products together make a **[Universal AI Application](https://github.com/panaversity/learn-ai-native-startup/blob/main/docs/universal-ai-application.md)**: a product that works inside Claude, ChatGPT and other AI apps and on its own. Part I built its MCP Apps face, this bootcamp builds its AI Worker face, and [The AI-Native Founders Academy](https://github.com/panaversity/learn-ai-native-startup) builds both as one startup's product.
- **Sell the work, not the software.** A worker that holds a job can be sold by the job done: per invoice closed, per claim filed, per file reconciled. The last milestone turns your worker into a service a client pays for by the outcome, with the accountability that comes with it.
- **Part of the FDE 2027 Master Plan.** It is one piece of [The FDE 2027 Master Plan](https://agentfactory.panaversity.org/fde-2027-master-plan/), which trains Forward Deployed Engineers and the next generation of AI startup founders.

### Coming from Part I

| In Part I you built | Here it becomes | Steps |
| --- | --- | --- |
| A multi-tenant MCP server on Cloudflare and Neon | The worker's hands: the read-only lookups it calls | 3, 5 |
| Sign-in with Better Auth, companies and roles | Three identities (product, worker, person) and a vault per person | 6 |
| Queues, Workflows and Durable Objects | The worker's event inbox, its payment run and one writer per case | 7, 11, 20 |
| Elicitation confirmations | Approvals as rows, with tiers by risk | 12, 19 |
| Security hardening | Guardrails in layers, an injection set and a red team | 13 |
| A tool-selection eval set | A golden set, a checked judge and a regression run before every lesson | 8, 19 |
| Tests, observability and a production deploy | Fault drills, a production release, a review desk and service levels | 16, 21, 22 |
| Stripe plans and usage limits | Pricing by outcome, metered per company | 23 |
| Exam steps 22 to 24: blueprint, practice scores, Connector sittings and mocks | Your starting point for CCDV-F: the blueprint's "Part II" rows filled in, no Connector re-sit if you met Part I's gate, and two new mocks | 26, 28 |

## Desired outcomes

The book and all eight Panaversity bootcamps share four [desired outcomes](docs/desired-outcomes.md), modelled on Singapore's [Desired Outcomes of Education](https://www.moe.gov.sg/education-in-sg/desired-outcomes). You should finish as **a self-directed learner**, **a confident AI-native professional**, **a builder who contributes** and **a responsible steward of AI**. In this bootcamp, that means you can: build an AI Worker that does a job end to end, measures itself, improves safely and is sold per result. [Desired outcomes](docs/desired-outcomes.md) shows how this bootcamp builds each one, and where this bootcamp sits among the others.

## Take charge of your own learning

The first desired outcome is the one the others rest on: becoming a **self-directed learner**, someone who takes responsibility for their own learning, and who is curious, reflective and persevering in the lifelong pursuit of learning, driven by passion and purpose. AI tools change every few months, so the skill that lasts is teaching yourself the next one.

In every step you set your own goal, make the AI explain its work instead of just doing it, find answers yourself when you are stuck, and end with three reflection lines in `NOTES.md`: what you learned, what was hard and how you got past it, and what you will learn next on your own. **[Take charge of your own learning](docs/take-charge-of-your-own-learning.md)** shows how, with a prompt for each. Hold yourself to one rule: if you can't explain what you submit, you haven't learned it yet.

### Be the architect, not Claude's orchestrator

In this bootcamp, Claude writes most of the code, but it doesn't make your decisions. From step 3 you draw the worker's shape yourself in `ARCHITECTURE.md`, and Claude follows it. Some rules are **rails**, fixed because breaking them hurts a client (the company always comes from the sign-in, money never moves without a person's approval). The stack and names are **defaults** you may change with a reason. And every step has at least one **design call** that is yours: you write your options and your choice first, then Claude challenges it, and you decide. Every step's `NOTES.md` keeps a Decisions table that says who decided what. **[Be the architect, not Claude's orchestrator](docs/design-calls.md)** explains how, and how it is graded.

## How you learn: Read, Build, Defend

This bootcamp is taught with the **[Panaversity AI Learning Framework (PALF): Read, Build, Defend](docs/ai-learning-framework.md)**, the way the book and every Panaversity program work together. **Read** the book at home, for understanding. **Build** each step in your own fork, in a class or on your own, for skill. **Defend** your work, through design calls made with AI closed, project defences, AI-free challenges and grading against a public rubric, for proof that someone else can check. Classes follow the steps, not the book's chapters: you read before class, and class time goes to building, with the instructor beside you. Competence first; the certificate follows.

## Required entrepreneurial reading

Every Panaversity bootcamp asks you to read **[Sell the work, not the software](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/)**, four short pages in *The AI Agent Factory*, before you graduate. It explains AI-native services firms, which do a business service with AI Workers and sell the finished work instead of software. It shows how they are changing whole industries, and how graduates of the three bootcamps can start one: which service to pick, how to price the result, a 90-day plan, a worked example of the numbers and the risks.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/diagram-maturity-model-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/diagram-maturity-model-light.png">
  <img src="assets/diagram-maturity-model-light.png" alt="The AI-Native Services Maturity Model as five rising steps, each a business you can run while you build the next. Level 1, AI-assisted professional: one person doing tasks faster (CCAO-F Bootcamp, first half). Level 2, AI-assisted service firm: a team delivering existing services faster (CCAO-F Bootcamp, second half). Level 3, AI-native service firm: Digital FTEs do the work and people check and sign (CCDV-F Part I). Level 4, self-improving service firm: evaluated feedback improves the workers (CCDV-F Part II). Level 5, AI-native services platform: one standard service for many clients and markets (all three bootcamps, plus real clients). Level 4 highlighted: where this bootcamp takes you." width="100%">
</picture>

The reading's maturity model shows the five stages of an AI-native services firm. The highlighted step is where this bootcamp takes you.

Read it once near the start, to see where this bootcamp can lead, and again before the capstone. The Step 25 capstone's submission checklist asks you to write, in `NOTES.md`, which service you would sell first, to whom, and at what price per result.

## Your client: Stockroom

Your client is **Stockroom** again, the startup from Part I that sells AI-native back-office software to small distributors and retailers. You are still its FDE. Part I's capstone gave Stockroom's customers purchase orders and goods receipts. Now Stockroom launches its first **AI-native service**, and you build it:

- **Steps 1 to 20** build Stockroom's **AP desk worker**. Every day it takes each customer's supplier invoices, matches each one to its purchase order and goods receipt, settles what matches, and works through the exceptions (a price that changed, a short shipment, an invoice sent twice) with the customer's staff. It starts as a loop of a few dozen lines, becomes a hosted worker that serves many companies, and ends as an always-on worker that learns from its own mistakes, with every lesson tested and approved.
- **Steps 21 to 24** turn it into a service. Stockroom's own people check a sample of the work, run it to written service levels, sell closed invoices rather than seats, and stay responsible for every invoice the worker closes.
- **Step 25**, the capstone, builds a self-improving worker for a job of your choice: Stockroom's next desk, or a vertical such as accounting, insurance, compliance or healthcare administration. You may bring a client of your own.

Each step's README opens with **🏬 Stockroom's ask**: what the client needs from that step, and why.

## Tech stack

The stack is Part I's **Agent Factory Stack** (TypeScript, Cloudflare, Better Auth, Neon, MCP), with the reference design from the book's [Chapter 31 reference](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/): **Claude runs the worker; Cloudflare and Neon govern what it receives, reads, does and records.**

| Area | Choice |
| --- | --- |
| Language | TypeScript, the default everywhere: an AI Worker is harness engineering (the loop, tools, memory, approvals), not model engineering, and TypeScript is the language the leading harnesses are built in ([why](https://agentfactory.panaversity.org/building-ai-workers/overview/#why-typescript-is-the-default-language)) |
| Schemas and validation | [Zod 4](https://zod.dev/): one schema for every tool input, model output and structured result, so nothing a model returns is used unchecked |
| Development | Claude in a Claude project (threads), working on your local clone; GitHub Desktop for every commit |
| The loop, then the SDK | The [Claude Messages API](https://platform.claude.com/docs/en/api/messages) by hand (steps 1 to 3), then the [Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview) (step 4), run on your computer |
| Hosted worker | [Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview), from step 5 |
| The worker's hands | Your Part I MCP server, through the [MCP connector](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector), plus custom tools for governed actions |
| Portal, inbox and action layer | [Cloudflare Workers](https://developers.cloudflare.com/workers/), [Queues](https://developers.cloudflare.com/queues/), [Durable Objects](https://developers.cloudflare.com/durable-objects/), [Workflows](https://developers.cloudflare.com/workflows/) and [R2](https://developers.cloudflare.com/r2/) |
| Identity | [Better Auth](https://better-auth.com/docs) with companies and roles |
| Records and tests | [Neon](https://neon.com/docs) Postgres with forced row-level security, and [Neon branches](https://neon.com/docs/introduction/branching) for regression runs |
| Memory | Versioned Markdown files, mounted read-only; the dream's proposals go to a separate store |
| Payments | [Stripe](https://docs.stripe.com/) in test mode (step 23) |

**Claude first, other models allowed.** CCDV-F is a Claude exam, so the steps are written for Claude, and Claude is the closer match to the exam. You may run the worker on another model, such as a free AI API when you are on a budget, as long as the step's design, limits, records and tests stay the same; say which model you used in `NOTES.md`. Know what each route gives you. On another model you practise the same engineering, and it counts fully for this bootcamp's grade, but you don't get the hands-on Claude Agent SDK and Managed Agents work that CCDV-F tests. If you take the zero-cost route and plan to sit CCDV-F, run at least steps 4 and 5 on Claude, under your workspace's spending limit, or build step 27's drills against the real Claude API before you book. The $0 covers building, not the exam fee or what a deployed service costs once real clients use it. Where the book's labs move the same build to OpenAI or an open model, the step offers that port as an optional extra.

## Getting started

### Prerequisites

- Part I finished, or the same skills shown in [Step 0](step-00-readiness-check/)
- [Node.js](https://nodejs.org/) 24 or later and npm, [GitHub Desktop](https://desktop.github.com/download/) and [Git](https://git-scm.com/downloads)
- [Claude Desktop](https://claude.com/download), signed in with a Pro plan or higher
- An [Anthropic Console](https://platform.claude.com/) account, with a workspace made for the bootcamp and a monthly spending limit (or, on the [zero-cost route](docs/quratulain-zero-cost-ai-workflow.md), a key for a free AI API instead)
- Your [Cloudflare](https://dash.cloudflare.com/sign-up) and [Neon](https://neon.com/) accounts from Part I

#### What it costs

- **Claude API and Managed Agents:** unlike Part I, the worker calls the model itself, so on Claude this bootcamp costs a little money (or nothing, if you run the worker on a free AI API; see below). Every run you build has a dollar cap from step 2, and [Costs and cleanup](docs/costs-and-cleanup.md) estimates each step. If you use Claude, set a spending limit on your Console workspace before step 1.
- **Cloudflare and Neon:** the free plans are enough if you delete each step's Neon branch once it is graded (the bootcamp uses one per step from step 3).
- **Stripe:** test mode (step 23) is free.
- **On a budget?** [The Quratulain Zero-Cost AI Workflow](docs/quratulain-zero-cost-ai-workflow.md) shows how to run the whole bootcamp for $0, with the worker on a free AI API.

### How we work: local first, human in the loop

This bootcamp follows the **[Panaversity AI Method](docs/panaversity-ai-method.md)**, the way Panaversity's own team works with AI ([How the Panaversity team works](https://agentfactory.panaversity.org/claude-and-chatgpt-2/new-way-of-working/how-the-panaversity-team-works/)), exactly as in Part I:

1. **Clone your fork** with GitHub Desktop.
2. **Make a Claude project** for the bootcamp, with your local `learn-self-improving-workers` folder and your GitHub fork. In its instructions, write: *"Work in my local clone of learn-self-improving-workers. Read AGENTS.md first. Never commit or push: I review, commit and push in GitHub Desktop."*
3. **Work in threads**, one per step, and type `Teach me step 05` (with your step's number). Claude reads the step for you, teaches it one piece at a time, asks you questions, and works through the step's prompts with you.
4. **You commit, not Claude.** Read the diff, then commit, tag and push in GitHub Desktop.
5. **Long jobs, and work that can run on its own,** can run in a cloud session on your fork, and come back as a branch you review. Stay local for work you want to watch and correct as it happens ([how to choose](docs/panaversity-ai-method.md#step-2-set-up-the-environment)).
6. **Least access.** Let routine step commands run under narrow permissions, approve anything sensitive yourself, and refuse every `git push`. You don't type Cloudflare commands: Claude runs them, and you approve and question each one ([Let Claude Run the Cloudflare CLI](docs/cloudflare-cli-with-your-agent.md), with setups for Claude, Codex and OpenCode and prompts that teach each command). Keep keys in `.env` and `.dev.vars`, never in a prompt. Your worker gets the same rule in step 12.
7. **Improve, then check and commit.** Run the step's tests and checklist, grade the work out of 10 with evidence, and improve it in rounds toward 9.5 (the [Dr. Gilsdorf method](https://agentfactory.panaversity.org/claude-and-chatgpt-2/new-way-of-working/how-the-panaversity-team-works/#how-do-we-improve-the-work)). A failed test or a cross-tenant leak means the step isn't done, whatever the grade says. For milestone steps, get a second AI's independent review.

### Your two bootcamp skills

Two skills are the bootcamp's own, made for these steps. Add them to your Claude account in Step 00: upload the zips in [`skills/`](skills/) under **Customize → Skills**. (They are also in `.claude/skills/`, so the Code tab and cloud sessions have them already.)

- **work-checker** checks a step before you commit it. Code checks the files and run evidence the step asks for, `NOTES.md` (your route and hours, the Decisions table, the practice record and the reflection), that your design call was committed before the code that builds it, secrets, what must never be committed and the bootcamp's stack, tenancy and safety rules, and, in your project thread, runs the typecheck, the tests and the architecture check (and the eval, if you ask, because it spends), and calls your deployed connector as a stranger would, to see that it refuses anyone who hasn't signed in, and checks that your portal answers. Then Claude reviews the step's submission checklist against your files and gives you leads with quotes. It never fixes your work or grades it. In the step's thread: `Use the work-checker skill to check my step 07 before I commit.` ([how it works](docs/work-checker.md))
- **practice-questions** asks you a step's or a class's practice questions one at a time, gives the verdict only after you answer, explains why, and answers your questions; it also brings in the book's own lesson quizzes and can write new questions. It can also run step 28's Mock A and Mock B as timed 120-minute sittings with no help until the end (or you sit them on their own pages or on paper), but never the book's sample exam. In the chat tab: `Practice questions for step 7.` ([how it works](docs/practice-questions.md))

Practice questions read the book from its website, so in **Settings → Capabilities**, allow network access for code with `agentfactory.panaversity.org` among the allowed domains (or all domains).

### Set up: fork, clone and sync

> ⛔ **Do not open pull requests to this repository.** Your work stays in your fork, and you submit through the submission form (see [SUBMITTING.md](SUBMITTING.md)).

> 💬 **Have a question? Create an issue.** If a step is unclear, a prompt doesn't work or a link is broken, [create an issue in this repo](https://github.com/panaversity/learn-self-improving-workers/issues). Name the step in the title, and never paste a key or a token.

1. **Fork** [panaversity/learn-self-improving-workers](https://github.com/panaversity/learn-self-improving-workers) to your own account.
2. **Clone your fork** in GitHub Desktop (**File → Clone Repository**), and choose **For my own purposes**.
3. **Set up your Claude project** as in [How we work](#how-we-work-local-first-human-in-the-loop).
4. **Keep your fork in sync** before each step: **Sync fork → Update branch** on GitHub, then **Fetch origin** and **Pull origin** in GitHub Desktop. Don't edit the bootcamp's own files; put your notes in `NOTES.md` in the step folder.
5. **Work, tag and submit.** Tag each finished step `step-NN-done` in GitHub Desktop and push it. [SUBMITTING.md](SUBMITTING.md) has the details.

## Roadmap

Each step lives in its own numbered folder and starts from a copy of the step before. There is no starter or solution code: **you write the code yourself**, with Claude, in your own fork.

**What "Ready to build" means.** A step's learning instructions are complete: what to build, the book lessons, the prompts and the submission checklist. It does not mean a reference implementation has been independently built and tested. If a prompt or a link doesn't work as written, [create an issue](https://github.com/panaversity/learn-self-improving-workers/issues) and sync your fork to pick up fixes.

Start with **Step 00: Are You Ready? Readiness Check**. If you pass its checks, go straight to step 1.

| Step | Directory | Topic | Book | Hours | Instructions | Practice |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | [`step-00-readiness-check/`](step-00-readiness-check/) | Are you ready? Part I skills, a Console workspace with a spending limit, reading a trace. Not graded | | 1–3 | ✅ Ready to build | |
| 1 | [`step-01-agent-loop-by-hand/`](step-01-agent-loop-by-hand/) | The agent loop by hand: call, keep, check, run and return, on the Claude Messages API | Ch 21 | 4–6 | ✅ Ready to build | [Quiz 1](https://panaversity.github.io/learn-self-improving-workers/practice/step-01.html) |
| 2 | [`step-02-stops-failures-and-traces/`](step-02-stops-failures-and-traces/) | Stops, failures and traces: turn, cost and time limits, retry or fix, a span for every call, and what each call costs | Ch 21 | 5–7 | ✅ Ready to build | [Quiz 2](https://panaversity.github.io/learn-self-improving-workers/practice/step-02.html) |
| 3 | [`step-03-connector-as-hands/`](step-03-connector-as-hands/) | The connector as the worker's hands: read-only lookups through your Part I MCP server | Ch 21, 17 | 5–7 | ✅ Ready to build | [Quiz 3](https://panaversity.github.io/learn-self-improving-workers/practice/step-03.html) |
| 4 | [`step-04-agent-sdk/`](step-04-agent-sdk/) | The same worker on the Claude Agent SDK: what it takes over, permissions, and approvals that pause and resume | Ch 22 | 6–8 | ✅ Ready to build | [Quiz 4](https://panaversity.github.io/learn-self-improving-workers/practice/step-04.html) |
| 5 | [`step-05-hosted-worker/`](step-05-hosted-worker/) | A hosted worker on Claude Managed Agents: agent and environment as reviewed files, a budget on every run, a sandbox allow list | Ch 23 | 6–8 | ✅ Ready to build | [Quiz 5](https://panaversity.github.io/learn-self-improving-workers/practice/step-05.html) |
| 6 | [`step-06-identities-and-vaults/`](step-06-identities-and-vaults/) | Three identities and a vault per person: one session, one person, one company, proved by a session matrix | Ch 23 | 6–8 | ✅ Ready to build | [Quiz 6](https://panaversity.github.io/learn-self-improving-workers/practice/step-06.html) |
| 7 | [`step-07-schedules-webhooks-and-loops/`](step-07-schedules-webhooks-and-loops/) | Schedules, webhooks and the outer loop: the morning run, checked events, a refused refresh | Ch 23 | 6–8 | ✅ Ready to build | [Quiz 7](https://panaversity.github.io/learn-self-improving-workers/practice/step-07.html) |
| 8 | [`step-08-golden-sets-and-judges/`](step-08-golden-sets-and-judges/) | Evaluating the worker: a golden set, a judge checked against people, and failures named by cause | Ch 24 | 8–10 | ✅ Ready to build | [Quiz 8](https://panaversity.github.io/learn-self-improving-workers/practice/step-08.html) |
| 9 | [`step-09-prompts-and-structured-output/`](step-09-prompts-and-structured-output/) | Prompts as tested code, and output a program can trust | Ch 25 | 5–7 | ✅ Ready to build | [Quiz 9](https://panaversity.github.io/learn-self-improving-workers/practice/step-09.html) |
| 10 | [`step-10-context-engineering/`](step-10-context-engineering/) | Context engineering: the right facts in view across a long run | Ch 26 | 5–7 | ✅ Ready to build | [Quiz 10](https://panaversity.github.io/learn-self-improving-workers/practice/step-10.html) |
| 11 | [`step-11-workflows-agents-subagents/`](step-11-workflows-agents-subagents/) | Workflows, agents and subagents: a fixed payment run, an agent for the exceptions | Ch 27 | 6–8 | ✅ Ready to build | [Quiz 11](https://panaversity.github.io/learn-self-improving-workers/practice/step-11.html) |
| 12 | [`step-12-action-layer/`](step-12-action-layer/) | The action layer: governed actions with idempotency keys, a ledger and an outbox, approvals as rows, and an append-only case record | Ch 28 | 8–10 | ✅ Ready to build | [Quiz 12](https://panaversity.github.io/learn-self-improving-workers/practice/step-12.html) |
| 13 | [`step-13-guardrails-and-injection/`](step-13-guardrails-and-injection/) | Guardrails and prompt injection: defence in layers, untrusted-text marking, an injection set from supplier documents, and a red team | Ch 28 | 7–9 | ✅ Ready to build | [Quiz 13](https://panaversity.github.io/learn-self-improving-workers/practice/step-13.html) |
| 14 | [`step-14-cost-and-release-planning/`](step-14-cost-and-release-planning/) | Model selection, cost per invoice, a budget per company, and a release that an eval run must pass | Ch 29 | 5–7 | ✅ Ready to build | [Quiz 14](https://panaversity.github.io/learn-self-improving-workers/practice/step-14.html) |
| 15 | [`step-15-files-in/`](step-15-files-in/) | Invoices as files: PDFs and scans stored in R2, read with a confidence per field, duplicates caught by hash | Ch 30 | 6–8 | ✅ Ready to build | [Quiz 15](https://panaversity.github.io/learn-self-improving-workers/practice/step-15.html) |
| 16 | [`step-16-resilience-and-production/`](step-16-resilience-and-production/) | Resilience and the production release: faults on purpose, a fault drill, a runbook, and a canary release | Ch 30 | 7–9 | ✅ Ready to build | [Quiz 16](https://panaversity.github.io/learn-self-improving-workers/practice/step-16.html) |
| 17 | [`step-17-versioned-memory/`](step-17-versioned-memory/) | Memory in four layers: versioned, read-only per run, per company, with a flag tool | Ch 31 | 6–8 | ✅ Ready to build | [Quiz 17](https://panaversity.github.io/learn-self-improving-workers/practice/step-17.html) |
| 18 | [`step-18-dreaming/`](step-18-dreaming/) | Dreaming: a second loop that reads past runs and proposes lessons to a separate store | Ch 31 | 6–8 | ✅ Ready to build | [Quiz 18](https://panaversity.github.io/learn-self-improving-workers/practice/step-18.html) |
| 19 | [`step-19-promotion-protocol/`](step-19-promotion-protocol/) | The promotion protocol: evidence, a policy check, a regression run on a Neon branch, tiers by risk, approval, publish and roll back | Ch 31 | 8–10 | ✅ Ready to build | [Quiz 19](https://panaversity.github.io/learn-self-improving-workers/practice/step-19.html) |
| 20 | [`step-20-always-on-worker/`](step-20-always-on-worker/) | The always-on worker: a job definition, an event inbox, one writer per case, never act twice, and the cost of learning | Ch 31 | 7–9 | ✅ Ready to build | [Quiz 20](https://panaversity.github.io/learn-self-improving-workers/practice/step-20.html) |
| 21 | [`step-21-the-review-desk/`](step-21-the-review-desk/) | The review desk: a sampled review of closed invoices, corrections that feed the dream, and error rates a customer can trust | Ch 31 | 6–8 | ✅ Ready to build | [Quiz 21](https://panaversity.github.io/learn-self-improving-workers/practice/step-21.html) |
| 22 | [`step-22-operate-the-service/`](step-22-operate-the-service/) | Operate the service: service levels from the case record, alerts, pausing a company, incidents and a game day | Ch 30, 31 | 6–8 | ✅ Ready to build | [Quiz 22](https://panaversity.github.io/learn-self-improving-workers/practice/step-22.html) |
| 23 | [`step-23-price-the-outcome/`](step-23-price-the-outcome/) | Price the outcome: metering per invoice closed, per company, in Stripe test mode, with disputes, credits and a weekly client report | From Skills to Income | 6–8 | ✅ Ready to build | [Quiz 23](https://panaversity.github.io/learn-self-improving-workers/practice/step-23.html) |
| 24 | [`step-24-pilot-for-a-new-company/`](step-24-pilot-for-a-new-company/) | A pilot for a new company: onboard it, build its golden set, and report accuracy, cost and margin | All | 6–8 | ✅ Ready to build | [Quiz 24](https://panaversity.github.io/learn-self-improving-workers/practice/step-24.html) |
| 25 | [`step-25-capstone-self-improving-worker/`](step-25-capstone-self-improving-worker/) | Capstone: a self-improving worker for a job you choose, sold as work | All | 20–30 | ✅ Ready to build | [Quiz 25](https://panaversity.github.io/learn-self-improving-workers/practice/step-25.html) |
| 26 | [`step-26-know-the-exam/`](step-26-know-the-exam/) | Know the exam: CCDV-F 1.1's facts and 24 objectives mapped to your forks, your practice scores, and a timed baseline on the book's Connector sample exam | Exam guide, Ch 12 to 30 | 5–7 | ✅ Ready to build | |
| 27 | [`step-27-revise-weak-domains/`](step-27-revise-weak-domains/) | Revise your weak domains: objective by objective, with a drill against the real API for each, your own practice questions and a pace drill | Ch 12 to 30 | 10–14 | ✅ Ready to build | |
| 28 | [`step-28-timed-practice/`](step-28-timed-practice/) | Timed practice and booking: an exam-day plan, Mock A and Mock B (70 questions each), a readiness gate and your booking decision | Ch 12 to 30 | 8–10 | ✅ Ready to build | |

The **Practice** column opens each step's practice questions on their own page, where a case stays on the screen beside its questions. Answer them after you finish the step. The two mocks, [Mock A](https://panaversity.github.io/learn-self-improving-workers/practice/mock-a.html) and [Mock B](https://panaversity.github.io/learn-self-improving-workers/practice/mock-b.html), wait until step 28.

**How long it takes.** The hours are first estimates for a learner who has finished Part I, including the **Learn first** reading and the practice questions; they haven't yet been measured on a cohort, so record your own in each step's `NOTES.md`. In total, expect about 145 to 195 hours for steps 1 to 24, 20 to 30 for the capstone and 23 to 31 for the exam steps: about 190 to 255 hours, or 13 to 17 weeks at 15 hours a week.

### Milestones

| Milestone | Steps | What you can do at the end |
| --- | --- | --- |
| 1. The worker's loop | 1 to 4 | Write the agent loop by hand, stop it, trace it, give it tools, and run it on an agent SDK |
| 2. Hosted, for many companies | 5 to 7 | Host the worker for many companies, each person in their own session, on a schedule and on events |
| 3. Measured and reliable | 8 to 11 | Measure the worker, trust its output, keep long runs on track, and choose a workflow or an agent |
| 4. Safe and shippable | 12 to 16 | Gate every action, resist injection, control cost, take in files, survive faults and release to production |
| 5. A worker that learns | 17 to 20 | Give the worker a memory, a dream and a gate, and keep it on the job |
| 6. Run and sell the service | 21 to 25 | Check the work, run it to service levels, charge by the outcome, run a pilot for a new client, and deliver a worker of your own |
| 7. Ready for the exam | 26 to 28 | Know what CCDV-F 1.1 tests, revise your weakest objectives with evidence, sit two full-length practice exams, and book when the numbers say you are ready |

At the end of each building milestone (steps 4, 7, 11, 16, 20 and 25) you record a short **project defence**: you walk through one run from its trace, and explain one isolation or approval decision and one design call you made yourself, in your own words ([SUBMITTING.md](SUBMITTING.md#10-defend-your-project)).

**Multi-tenancy runs through the whole bootcamp.** From step 6, every run belongs to one person and one company, each company's memory is its own, and every step's checklist includes a tenant-isolation check. A lesson that leaks from one company to another fails the step.

### How each step works

1. Start a new thread for the step in your Claude project, and type `Teach me step 05` (with your step's number). Claude reads the step's page and asks you the first question.
2. Read the **Learn first** lessons in the book when Claude points you to them.
3. Go through the prompts in order with Claude. It explains each one before it carries it out. Let it plan before it writes code, and review what it proposes.
4. Run the step's tests and its eval, and check every item in its submission checklist.
5. Answer the step's **practice questions** on your own, without AI, on [the step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/) or in its README, then record your score, and the domain and book section of each miss, in `NOTES.md`. Or let the [practice-questions skill](docs/practice-questions.md) ask them one at a time: you answer first, then it marks your answer from the key and explains it.
6. Check the step with the [work-checker skill](docs/work-checker.md) in its thread, then review the diff, and commit, tag and push it yourself in GitHub Desktop.

## Official documentation

**Claude**
- [Messages API](https://platform.claude.com/docs/en/api/messages), [structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs), [context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing), [Files API](https://platform.claude.com/docs/en/build-with-claude/files) and the [MCP connector](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector)
- [Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview)
- [Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview) and its [memory stores](https://platform.claude.com/docs/en/managed-agents/memory)
- [Define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests) and [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)

**Cloudflare, Neon and Better Auth**: as in Part I, [Cloudflare docs](https://developers.cloudflare.com/), [Neon docs](https://neon.com/docs) and [Better Auth docs](https://better-auth.com/docs).

## The Panaversity programs

Eight hands-on bootcamps follow *[The AI Agent Factory](https://agentfactory.panaversity.org/)*, each built in your own GitHub fork. Seven are one path, not separate courses: together they take you from managing AI Workers, to building them, to making them improve, to founding a company on them, to workers that act on their own, connect to anyone and act in the physical world. The eighth stands alone: [AI vs. AI](https://github.com/panaversity/learn-ai-vs-ai-cybersecurity) teaches you to defend any company, and the AI Workers it runs, with AI.

### Eight bootcamps: one path, and one that stands alone

```mermaid
flowchart LR
  B1["1. AI at Work (CCAO-F)"]
  B2["2. MCP Apps (CCDV-F Part I)"]
  B3["3. Self-Improving AI Workers (CCDV-F Part II)"]
  B4["4. Founders Academy (Part I)"]
  B5["5. Ambient AI Workers (Academy Part II)"]
  B6["6. Composable AI Workers (Academy Part III)"]
  B7["7. Physical AI Workers (Academy Part IV)"]
  B8["8. AI vs. AI Cyber Defense (PCCD-F, CCNA, SecAI+)"]
  B1 --> B2 --> B3
  B4 --> B5 --> B6 --> B7
  B1 -.-> B4
  B3 -. "with Labs 33 and 34" .-> B5
  B3 -.-> B4
  B2 -. "helpful, not required" .-> B8
  classDef here fill:#cce3fd,stroke:#1f6feb,stroke-width:3px
  class B3 here
```

Pick the route that fits your goal:

- **Manager route:** bootcamp 1 only. You manage AI Workers in your own job and pass PCAO-F, then CCAO-F.
- **Developer (FDE) route:** bootcamps 1, 2 and 3. You build MCP Apps and self-improving AI Workers for clients and pass PCDV-F, then CCDV-F.
- **Founder route:** bootcamps 4, 5, 6 and 7, the Academy's four parts. You build your own AI-native company and pass PCSF-F, PCSF-P and PCPAI-F. Bootcamp 4 needs no other program first.
- **Builder to founder:** after bootcamp 3 and the book's Labs 33 and 34, join the founder route at bootcamp 5, or start the Academy at bootcamp 4.
- **Physical AI engineers:** robotics, embedded and factory engineers may enter bootcamp 7 directly through its Step 00b.
- **Security route:** bootcamp 8, on its own or after any other. You defend a company's network, systems, people and AI with AI, and pass PCCD-F, then CCNA and SecAI+.

**What stays the same in all eight.** You fork the bootcamp, clone it with GitHub Desktop, and build with a coding agent (Claude, with alternatives each bootcamp names) that never commits or pushes: you read every diff, commit, tag and push yourself. Every bootcamp teaches with [Read, Build, Defend](https://agentfactory.panaversity.org/how-to-use-this-book/#the-panaversity-ai-learning-framework-read-build-defend) and shares the same four desired outcomes. The AI Examination Board grades your submissions, and its grades feed one consolidated [Official All Pakistan AI Talent Ranking](https://github.com/panaversity/learn-mcp/blob/main/RANKING.md).

**What carries forward.** Your forks sit side by side, and later bootcamps build on earlier work: the briefing and checking habits of bootcamp 1 become tests and evals in bootcamp 2; bootcamp 2's MCP server is the tool your AI Worker uses in bootcamp 3; and Ledger Desk, the Academy's worked example of an AI-native company, is the same company whose worker becomes ambient in bootcamp 5, composable in bootcamp 6 and physical in bootcamp 7.

| # | Bootcamp | For | What you learn to do | Prepares for |
| --- | --- | --- | --- | --- |
| 1 | [Put AI Workers to Work: The CCAO-F Bootcamp](https://github.com/panaversity/learn-ai-at-work) | Anyone, with no AI, coding or GitHub experience | Manage AI Workers: brief them, check their work, and sign before anything leaves the company | PCAO-F, then CCAO-F |
| 2 | [Build and Sell MCP Apps: The CCDV-F Bootcamp Part I](https://github.com/panaversity/learn-mcp) | Builders, after PCAO-F | Build multi-tenant remote MCP servers and apps for Claude and ChatGPT | PCDV-F, then CCDV-F |
| 3 | **Build and Sell Self Improving AI Workers: The CCDV-F Bootcamp Part II** (you are here) | Builders, after Part I | Build AI Workers that hold a role, improve from feedback and are sold by the work they do | PCDV-F, then CCDV-F |
| 4 | [The AI-Native Founders Academy: Build a Universal AI Application, Become an FDE or a One-Person Unicorn](https://github.com/panaversity/learn-ai-native-startup) | Founders, alone or as a founding pair; needs no other program first | A structured venture-building academy for the AI Worker economy: take your own startup from idea to a company that runs without you | PCSF-F |
| 5 | [Build Serverless Ambient AI Workers: Keep the Worker, Change the Model (The AI-Native Founders Academy Part II)](https://github.com/panaversity/learn-ambient-ai-workers) | Founders after the Academy, or builders after bootcamp 3 and the book's Labs 33 and 34 | Make the Ledger Desk worker ambient: it holds standing duties, acts on its own only where the owner has allowed it, has its own identity, browser and computer, keeps every rule when its model changes, and is benchmarked honestly against the market's reference product | PCSF-F (Domain 9) |
| 6 | [Build Composable AI Workers: Run Anywhere, Connect to Anyone (The AI-Native Founders Academy Part III)](https://github.com/panaversity/learn-composable-ai-workers) | Graduates of the Academy Part II | Take the ambient worker apart into bricks with contracts you own, run it on a Claude or an open runtime proved with the same golden set, connect it to other workers and to another company's agent over A2A, reach people on WhatsApp, take and make payments through agents, and hand it over to a client | PCSF-P |
| 7 | [Build Physical AI Workers Ready for the Model Hardware Standard: AI-Native Factories, Robots and Humanoids in 2027 and Beyond (The AI-Native Founders Academy Part IV)](https://github.com/panaversity/learn-physical-ai) | Graduates of the Academy Part III, or robotics, embedded and factory engineers through Step 00b | Give the worker a body: sensors and actuators behind three checks, a driver and reference file in the MHS shape, a small factory line, a site of many devices behind a gateway, and production firmware in Rust | PCPAI-F |
| 8 | [AI vs. AI in the Hackpocalypse: Hands-On Ethical Hacking and Cyber Defense](https://github.com/panaversity/learn-ai-vs-ai-cybersecurity) | Anyone who can read simple code and passes its Step 00; no other bootcamp required | Build and run a company network with AI, attack it only in your own lab, defend it, and build Sentinel, a security AI Worker that works around the clock while people approve every change | PCCD-F, then CCNA and SecAI+ |

The book's [Practise in a bootcamp](https://agentfactory.panaversity.org/how-to-use-this-book/#practise-in-a-bootcamp) says which one fits you. Bootcamps 1 to 7 ask you to read [Sell the work, not the software](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/).

### Three tracks, one AI workforce business

Most AI courses teach you to build agents. *The AI Agent Factory* teaches you to build an AI workforce business, and three of these bootcamps are its three tracks:

| Track | The outcome | Built on | Bootcamp |
| --- | --- | --- | --- |
| 1 | **Build what AI Workers use.** | MCP Apps on Cloudflare | [Build and Sell MCP Apps: The CCDV-F Bootcamp Part I](https://github.com/panaversity/learn-mcp) |
| 2 | **Build AI Workers for enterprises.** | Claude Managed Agents | **Build and Sell Self Improving AI Workers: The CCDV-F Bootcamp Part II** (you are here) |
| 3 | **Build your own AI-native services company.** | Cloudflare and Pi Durable | [The AI-Native Founders Academy: Build a Universal AI Application, Become an FDE or a One-Person Unicorn](https://github.com/panaversity/learn-ai-native-startup) |

**Going further on track 3, and joining tracks 2 and 3:** bootcamp 5 makes the Academy's worker ambient and free of any one model, bootcamp 6 shows that a worker on Claude runtimes and one on an open stack are mostly the same bricks, and bootcamp 7 takes it into the physical world. You are on track 2.

**Where you came from and where you go next.** You arrive from bootcamp 2, [Build and Sell MCP Apps](https://github.com/panaversity/learn-mcp), and your MCP server carries over. After CCDV-F you have two ways on: bootcamp 4, [The AI-Native Founders Academy](https://github.com/panaversity/learn-ai-native-startup), to found a company that sells the work AI Workers do, or, after the book's Labs 33 and 34, bootcamp 5, [Ambient AI Workers](https://github.com/panaversity/learn-ambient-ai-workers), where your AI Worker learns to act on its own and stops depending on one model. This bootcamp is stage 3 of 4, AI Worker Engineer, and its last steps begin stage 4, FDE or Founder. See the whole climb in the book's [AI-Native Engineer Roadmap](https://agentfactory.panaversity.org/fde-2027-master-plan/#the-ai-native-engineer-roadmap).

## License

MIT. See [LICENSE](LICENSE).
