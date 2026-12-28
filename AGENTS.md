# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, Cursor and others) working in this repository. Read it before making changes. Where it conflicts with a direct instruction from a maintainer, the maintainer wins.

## What this repo is

**Build and Sell Self Improving AI Workers: The CCDV-F Bootcamp Part II** (repo `learn-self-improving-workers`) is a hands-on bootcamp that teaches developers to build an **AI Worker that improves itself, safely**, host it for many companies, and sell the work it does. It is a companion to [The AI Agent Factory, Second Edition](https://agentfactory.panaversity.org/) by Panaversity, and the sequel to [Build and Sell MCP Apps: The CCDV-F Bootcamp Part I](https://github.com/panaversity/learn-mcp).

- **Career Guide 2027 (the shared front section).** The README's "Career Guide 2027: where this bootcamp can take you" section is the short version of the book's first page, [Career Guide 2027: Powerful Combinations for the AI Era](https://agentfactory.panaversity.org/career-guide/) (cover in `assets/career-guide-2027.jpg`). It is the same in all eight bootcamps apart from the "Where this bootcamp fits" paragraph, so change it in all eight together, and only to match the book page, which is the source. Keep the four lines word for word, keep it near the top, link the guide and its PDF rather than copying more of it here, and promise no job or income.
- **Three layers of AI, and the next one (the shared narrative).** The README's "Three layers of AI, and the next one: where this bootcamp fits" section, with `assets/three-layers-here.png` (a single PNG, not light and dark, shared in style with the book's part openings; regenerate it only with the others), shows which of the four layers this bootcamp covers: chat, proactive and hands-on, which OpenAI and Anthropic ship (December 2026), and physical, our forecast for 2027 and beyond. It ties all the bootcamps and the book together. Keep it near the top of the README, keep the rule "people set the limits, AI acts within them, and people stay accountable", and link the book page https://agentfactory.panaversity.org/three-layers/. It is framing only and changes nothing learners build.
- **Name:** call this program a **bootcamp** ("The CCDV-F Bootcamp Part II"), not a course, workbook or lab. "Lab" is reserved for the book's in-chapter exercises (for example Lab 31). Use "repo" only for the Git repository itself.
- **The bootcamp family:** [Put AI Workers to Work: The CCAO-F Bootcamp](https://github.com/panaversity/learn-ai-at-work) (knowledge workers, PCAO-F), then [Part I](https://github.com/panaversity/learn-mcp) (MCP Apps, Chapters 12 to 20), then this bootcamp (self-improving AI Workers, Chapters 21 to 31). Keep the three consistent in shape and tone.
- **Teaching principle: learn by building.** The book gives the concepts, and the bootcamp is where learners practise them. Every step must end with something the learner builds, runs and tests themselves. Don't add steps or sections that are only reading or explanation; link the book for theory and keep the step focused on building.
- **Aim: self-directed learners.** Beyond the skills and the exam, the aim is learners who take responsibility for their own learning: curious, reflective and persevering, driven by passion and purpose (the Self-Directed Learner outcome in Singapore MOE's [Desired Outcomes of Education](https://www.moe.gov.sg/education-in-sg/desired-outcomes); the book's version is [Take charge of your own learning](https://agentfactory.panaversity.org/how-to-use-this-book/#take-charge-of-your-own-learning)). Keep `docs/take-charge-of-your-own-learning.md` (the learner-facing guide, the same in all four programs apart from each one's examples) and the README's short "Take charge of your own learning" section that links it, and keep the **Reflection** item (what I learned, what was hard and how I got past it, what I will learn next on my own) as the last item before the tag in every step's submission checklist, including new steps. Write steps that leave the learner to decide, check and explain, rather than hand them a finished answer to copy.
- **Learners are the architects, not Claude's orchestrators.** A student found that in Part I the bootcamp makes every key engineering decision and Claude builds it, so the learner only checks. This bootcamp separates three kinds of decision, explained to learners in `docs/design-calls.md`: **rails** (the rules under **Multi-tenancy** and **Safety rules for the worker**, fixed because a mistake leaks data, moves money without approval or lets an untested lesson in; the learner explains them but doesn't choose them), **defaults** (the tech stack, names, layouts and the mechanisms a prompt suggests; the learner may change one with a reason if the step's tests still pass) and **design calls** (the learner's own). Every step from 1 to 24 has at least one `**N. Your design call: <topic>.**` instruction in its Build it section: it names the rails and what is the learner's, tells the learner to write at least two options and their choice in the Decisions table of `NOTES.md` and commit it before asking Claude (so the history shows the decision came first), then gives a prompt in which Claude challenges the choice without answering it, with one question written for that step. Later prompts build "the choice from my design call" rather than a mechanism the README picked. Every step's submission checklist has a **Decisions** item just before **Reflection**, the rubric has an **Own decisions** row and makes a committed design call one of three gates a score can't buy (with passing tests and the safety evidence; Dec 5 2026), and each defence covers one decision the learner made. A learner who changes a decision adds a new dated row rather than rewriting the first. From step 3 the learner writes and owns `ARCHITECTURE.md` (diagram, which part may call which, boundary rules), before Claude builds; design calls that change the shape update it. The capstone is design calls throughout. When you add or edit a step, keep its design call, and never turn a learner's decision back into a prescribed mechanism. Where a step teaches a technology (Durable Objects in step 20), using it is the step's point and the design call is how to use it.
- **Desired outcomes.** The book and all four programs share four desired outcomes, modelled on Singapore MOE's Desired Outcomes of Education: a self-directed learner, a confident AI-native professional, a builder who contributes, and a responsible steward of AI. They are in `docs/desired-outcomes.md` (with how this program builds each one and a stage table of all five stages) and, word for word, in the book's [The outcomes this book aims for](https://agentfactory.panaversity.org/how-to-use-this-book/#the-outcomes-this-book-aims-for); change them everywhere together. Every new step should serve at least one outcome, and its evidence should show it.
- **Eight bootcamps: seven are one path, and the eighth (AI vs. AI, cyber security) stands alone.** The README's "The Panaversity programs" section (path diagram, routes, what stays the same, what carries forward, the eight-row table, the three tracks and this bootcamp's "where you go next" line) is the same in these seven repos apart from the "you are here" row and that last line. Change it in all seven together. The eighth, `learn-ai-vs-ai-cybersecurity`, keeps its own shorter version, so update it too when a bootcamp's name, link or exam changes.
- **Learning framework (PALF).** The book and every program teach with the Panaversity AI Learning Framework (PALF): Read, Build, Defend, Panaversity's framework for learning in the AI era: the book at home for understanding, the steps (in a class or alone, in the learner's fork) for skill, and defences, reasoning with AI closed and grading against the public rubric for proof. Classes are built on the steps, not on the book's chapters (a flipped classroom). It is in `docs/ai-learning-framework.md`, linked from the README's "How you learn" section and the Student Guide, and in the book's [The Panaversity AI Learning Framework](https://agentfactory.panaversity.org/how-to-use-this-book/#the-panaversity-ai-learning-framework-read-build-defend); change them together, and keep the page's step numbers, defences and gates in sync when steps change.
- **North star:** *a worker that does not make the same mistake twice, sold as finished work.* The worker learns from its own runs through memory and a second loop (dreaming), and no lesson reaches it until it has evidence, a regression test and the right approval (the book's promotion protocol). Stockroom then sells what the worker produces (closed invoices), not seats of software.
- **Why it exists:** hands-on preparation for the rest of CCDV-F (Claude Certified Developer: Foundations) and its Panaversity mirror, PCDV-F, and for starting or joining an AI-native services company. It is part of [The FDE 2027 Master Plan](https://agentfactory.panaversity.org/fde-2027-master-plan/). Part I covers MCP Apps; **this bootcamp covers AI Workers only**, so keep MCP Apps teaching (widgets, Skills over MCP, Tasks, Events) out except where the worker uses the Part I server as its connector.
- **Book chapters:** the bootcamp draws on **Chapters 21 to 31** of the book (Part III, Building AI Workers), plus [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/) and Case 4 of Claude and ChatGPT 2.0 (pricing) for the selling steps, and the front-matter case study [Automating Repeatable Processes with AI](https://agentfactory.panaversity.org/automating-repeatable-processes/overview/) for the review desk (step 21) and the capstone (step 25). Step 00 may also point to earlier lessons as remedial reading. `Learn first` links must come from those pages. As of 30 November 2026, all of Chapters 21 to 31 are published, and every step links its chapter's lessons. If a chapter is ever withdrawn or reworked, say so in a note on the affected steps and link the official docs until it returns. The exam steps (26 to 28), and the answers to practice questions and mocks, may also cite Chapters 12 to 20, because CCDV-F covers them (mostly Domains 3 and 8).
- **Book edition:** link only to `agentfactory.panaversity.org`. **Never use or link `agentfactory1.panaversity.org`**, and never link a page that redirects there. Check that every book link loads directly before adding it. The book's source is the maintainers' local clone of `agentfactory-v2`; use it as the source of truth for book content.
- **Audience:** learners who finished Part I (or can show the same skills in Step 00) and passed PCAO-F, now preparing for CCDV-F and PCDV-F. Write for the Claude project workflow (see **How learners work**), and mention the **Code** tab of Claude Desktop and the `claude` CLI only as fallbacks.
- **Status:** a step is "Ready to build" when its learning instructions are complete. That never means a reference implementation has been independently built and tested, so never claim that. Each step folder has a README and **no starter or solution code**: learners write the code themselves, with Claude, in their own fork. Don't add solution code, and don't describe code as "coming soon". **The bootcamp is released**: every step is ready to build, so steps and the README carry no under-development banner. If a step is ever withdrawn or reworked, say so in the roadmap's **Instructions** column.
- **How learners work (workflow standard):** the same as Part I. The Panaversity AI Method, local first, with a human in the loop: learners clone their fork with GitHub Desktop, create a Claude project, add the local folder and their GitHub fork, and work in its threads. Claude edits files and runs commands locally and never commits or pushes. Learners give Claude least access, use bootcamp-only accounts (Anthropic Console workspace with a spend limit, Cloudflare, Neon, Stripe in test mode), keep production credentials off the build machine, improve each step in graded rounds (the Dr. Gilsdorf method, where a failed test always outweighs a grade) and commit by hand. The root README's "How we work" section and `docs/panaversity-ai-method.md` are the learner-facing versions; keep them in sync with Part I's and with the book's [How the Panaversity team works](https://agentfactory.panaversity.org/claude-and-chatgpt-2/new-way-of-working/how-the-panaversity-team-works/).

## Target platforms

- **Claude first, other models allowed.** CCDV-F is a Claude exam, so every core task is written for Claude: the Claude Messages API (steps 1 to 3), the Claude Agent SDK (step 4) and Claude Managed Agents (step 5 on). Learners may run the worker on another model (for example a free AI API on a budget, see `docs/quratulain-zero-cost-ai-workflow.md`) if the design, limits, records and tests stay the same and `NOTES.md` names the model; never write a step that only works on a non-Claude model.
- **Ports are extras.** Where the book's lab ports a build to OpenAI (Responses API, Agents SDK, Agents API) or to an open model, the step offers that port as an optional task. Never make a port required, and never let a port change the core design.
- **People reach the worker** through Stockroom's portal (step 6 on) and through the chat apps that already hold the Part I MCP server. The worker's own runs are not a chat client.

## Tech stack

The stack is the Agent Factory Stack from Part I, plus the book's Chapter 31 reference design: **Claude runs the worker; Cloudflare and Neon govern what it receives, reads, does and records.**

| Area | Choice |
| --- | --- |
| Language | TypeScript (strict mode), type-checked with TypeScript 7 (`noEmit`) as in Part I. TypeScript is the default everywhere, because this bootcamp is harness engineering, not model engineering; don't add Python code to a step |
| Schemas and validation | Zod 4 for every tool input, model output and structured result (the type, the runtime check and the JSON Schema from one schema), as in Part I |
| Development | Claude in a Claude project (threads) on the learner's local clone; the Code tab of Claude Desktop as a fallback |
| Git and GitHub | GitHub Desktop for the learner's own Git work. Claude may read status and diffs, but never commits or pushes |
| The loop by hand | Claude Messages API through the official TypeScript SDK, run locally with Node.js (steps 1 to 3) |
| Agent SDK | Claude Agent SDK for TypeScript, run locally (step 4) |
| Hosted worker | Claude Managed Agents, with the agent and environment kept as reviewed files (step 5 on) |
| The worker's hands | The learner's Part I MCP server (read-only lookups), reached through the MCP connector, plus custom tools for governed actions |
| Portal, inbox and action layer | Cloudflare Workers: the portal, webhooks and the action layer (DSoR) that carries out every governed action, deployed with the Cloudflare CLI (`cf` 1.0) from a typed `cloudflare.config.ts`, as in Part I; a Worker copied from Part I that still has `wrangler.jsonc` is converted with `cf migrate` and then moved to Cloudflare's Vite plugin, because `cf migrate` keeps Wrangler's bundler for a plain Worker |
| Identity | Better Auth with the organization plugin, as in Part I: product, worker and person identities kept apart (step 6) |
| Event inbox | Cloudflare Queues (step 7 on) |
| Files | Cloudflare R2 for original invoice files, read with Claude's PDF support (step 15) |
| One writer per case | Cloudflare Durable Objects (step 20) |
| Fixed multi-step processes | Cloudflare Workflows, only where needed (step 11 on) |
| Records | Neon Postgres with forced row-level security: the case record (append-only runs and actions), the knowledge record (company policies) and the action ledger with an outbox |
| Memory | Plain Markdown files in versions, mounted read-only at a published version; proposals from the dream go to a separate store (steps 17 to 19) |
| Regression runs | Neon branches with mocked outside services and test credentials (step 19) |
| Archive | Cloudflare R2: transcripts, audit events and retired memory versions |
| Evals | A golden set, code checks and a judge checked against human labels, run in CI (step 8 on), plus a sealed holdout set that nothing is tuned on (the dream never reads it, and a lesson that lowers its score is refused) and repeated runs for high-risk cases |
| Traces | OpenTelemetry spans for every model call and tool call (step 2 on) |
| Payments | Stripe in test mode, metered per outcome (step 23) |

Don't introduce another language, host, agent runtime or database without a maintainer asking for it. In particular, don't add Cloudflare's own agent framework or agent memory beside Claude's: the reference design keeps one memory model to govern.

## Repository layout

```
.
├── AGENTS.md                 # this file
├── CLAUDE.md                 # imports AGENTS.md
├── README.md                 # bootcamp overview and roadmap
├── SUBMITTING.md             # how students fork, tag and submit, and the rubric
├── LICENSE                   # MIT
├── .gitignore                # keeps node_modules, .cloudflare, .wrangler, .dev.vars and .env out of forks
├── .claude/skills/           # copies of the two bootcamp skills in skills/, so the Code tab and cloud sessions have them
├── skills/                   # the bootcamp's own skills, the source: work-checker/ and practice-questions/, with work-checker-skill.zip and practice-questions-skill.zip for the Claude chat tab
├── assets/                   # hero images and diagrams, light and dark PNGs rendered from assets/src/*.svg
├── practice/                 # the practice pages: a small page for each step (step-NN.html) and mock (mock-a.html, mock-b.html), with practice.js and practice.css shared by all. They hold no questions
├── .nojekyll                 # tells GitHub Pages to serve every file as it is, so the practice pages can read the READMEs
├── docs/                     # student guides: panaversity-ai-method.md (linked from the README and every step), desired-outcomes.md (the four shared outcomes and this program's stage), ai-learning-framework.md (the Panaversity AI Learning Framework: Read, Build, Defend, for this program), take-charge-of-your-own-learning.md (how to be a self-directed learner, linked from the README, the method page and every step's Reflection item), design-calls.md (rails, defaults and design calls, and the Decisions table, linked from the README and every step's design call and Decisions item), ccdv-f-skills-map.md, costs-and-cleanup.md, quratulain-zero-cost-ai-workflow.md (the Quratulain Zero-Cost AI Workflow, written for this program only: it covers how to reach zero cost here and never mentions the other Panaversity programs), selling-the-work.md, student-guide.md (the Student Guide for learners taking the bootcamp in a class: how classes work, the fast track, then a short entry for each of the 20 classes (steps, job, design calls, in class and at home, submission, Claude plan) linking its workspace, and the glossary; its diagrams are assets/class-*-light/-dark.png from assets/src/class-*.svg. It is kept in sync with an instructor-only Instructor Guide and slide decks, and it must never link them. When steps change, update the affected classes). It is the start-of-semester page; the weekly page is classes/README.md (Your class, week by week). Two pages, two jobs: keep it that way. semester-edition.md (the 20-class timetable: each step's instructions in class and at home, total work, the home work budget, when class learners submit, one class a week, one semester or the fast track, on your own), classes/class-01.md to class-20.md (class workspaces: the reading, the job, new words, the design calls, a 3-hour plan, today's instructions and prompts copied word for word from the steps, Done today when, and Home work after class N), notes-template.md (the NOTES.md layout), work-checker.md and practice-questions.md (learner guides to the two bootcamp skills)
└── step-NN-<name>/           # one folder per step
    └── README.md             # what to build, prompts, references (no solution code)
```

### Step folders

- Name them `step-NN-<descriptive-name>`. Never rename an existing step folder without asking, because the README and the book link these paths.
- The steps are:
  0. `step-00-readiness-check`: a short self-check (Part I skills or equivalent: a deployed, signed-in, multi-tenant MCP server on Neon; an Anthropic Console workspace with a spend limit; reading a trace; TypeScript and async). Not graded, not counted in the "28 steps"
  1. `step-01-agent-loop-by-hand`: the agent loop on the Claude Messages API (Ch 21)
  2. `step-02-stops-failures-and-traces`: turn, cost and time limits, retry or fix, one trace per run, tokens and caching (Ch 21)
  3. `step-03-connector-as-hands`: the worker reads through the Part I MCP server, with strict tool definitions (Ch 21, 17)
  4. `step-04-agent-sdk`: the same worker on the Claude Agent SDK, with permissions and approvals that pause and resume (Ch 22)
  5. `step-05-hosted-worker`: Claude Managed Agents, agent and environment as files, a budget on every run, a sandbox allow list (Ch 23)
  6. `step-06-identities-and-vaults`: three identities, a vault per person and company, one session per person and company, a session matrix (Ch 23)
  7. `step-07-schedules-webhooks-and-loops`: scheduled runs, checked and deduplicated webhooks, a refused refresh, the outer loop (Ch 23)
  8. `step-08-golden-sets-and-judges`: a golden set, a checked judge and named failure modes (Ch 24)
  9. `step-09-prompts-and-structured-output`: prompts as tested code, output a program can trust (Ch 25)
  10. `step-10-context-engineering`: keeping the right facts in view on long runs (Ch 26)
  11. `step-11-workflows-agents-subagents`: a fixed payment-run Workflow, an agent for exceptions, subagents (Ch 27)
  12. `step-12-action-layer`: the action layer (DSoR), idempotency keys, ledger and outbox, approvals as rows, the append-only case record (Ch 28)
  13. `step-13-guardrails-and-injection`: defence in layers, untrusted-text marking, an injection set from supplier documents, a red team (Ch 28)
  14. `step-14-cost-and-release-planning`: model selection, cost per invoice, a budget per company, a release gated by evals (Ch 29)
  15. `step-15-files-in`: invoice PDFs and scans in R2, read with a confidence per field, duplicates caught by hash (Ch 30)
  16. `step-16-resilience-and-production`: faults on purpose, a fault drill, a runbook, a canary release to production (Ch 30)
  17. `step-17-versioned-memory`: memory in four layers, versioned and read-only, with a flag tool (Ch 31)
  18. `step-18-dreaming`: a second loop that proposes lessons to a separate store (Ch 31)
  19. `step-19-promotion-protocol`: evidence, policy check, regression run, tiers by risk, approval, publish, rollback (Ch 31)
  20. `step-20-always-on-worker`: a job definition, an event inbox, one writer per case, never act twice, the cost of learning (Ch 31)
  21. `step-21-the-review-desk`: a sampled review of closed invoices by Stockroom staff, corrections that feed the dream, error rates with a range (Ch 31)
  22. `step-22-operate-the-service`: service levels from the case record, symptom alerts, pausing a company, incidents, a status page, a game day (Ch 30, 31)
  23. `step-23-price-the-outcome`: metering per invoice closed, per company, Stripe test mode, disputes and credits, a weekly client report (From Skills to Income)
  24. `step-24-pilot-for-a-new-company`: onboard a new company, build its golden set, run a pilot and report accuracy, cost and margin
  25. `step-25-capstone-self-improving-worker`: a self-improving worker for a vertical the learner chooses, sold as work
  26. `step-26-know-the-exam`: CCDV-F 1.1's facts, its 24 objectives mapped to evidence in the learner's Part I and Part II forks, practice scores gathered, and a timed baseline on the book's PCDV-F Connector sample exam (no code)
  27. `step-27-revise-weak-domains`: a revision plan by objective (the learner's design call), a drill against the real API or tool per objective, a skeptical-examiner round, the learner's own practice questions with checked keys, a pace drill
  28. `step-28-timed-practice`: an exam-day plan, the Connector sample re-sit, Mock A and Mock B (in `mock-a/` and `mock-b/`, 70 questions each), a readiness gate and the booking decision (the learner's design call)
- **Every step builds on the same worker.** No standalone exercises: evals, guardrails, memory and pricing are all learned by building them into Stockroom's AP desk worker.
- **Each step is self-contained and starts from a copy of the previous step's code.** Never import code across step folders. Each step has its own `package.json`, config, `tsconfig.json` and lockfile. No root workspace.
- Each step's first prompt copies the previous step's code into the new folder, skipping `README.md`, `NOTES.md`, `node_modules/`, `.cloudflare/`, `.wrangler/`, `dist/`, `.dev.vars` and `.env`, and renames anything deployed. Keep that prompt when editing a step.
- Each step folder holds up to four parts: `worker/` (the local loop, steps 1 to 4), `connector/` (the MCP server, from step 3), `agent/` (the hosted worker as files, from step 5), `portal/` (portal, webhooks, inbox, Workflows and memory service, from step 6) and `actions/` (the action layer, from step 12). Deployed Workers are named `lsiw-step-NN-<part>` (for example `lsiw-step-07-portal`), and Managed Agents resources carry the step number, so earlier steps stay live while they are graded.
- **One Neon branch per step** from step 3, in a Neon project made for this bootcamp, created from the previous step's branch by each step's copy prompt; regression runs in step 19 on use their own short-lived branches.
- Prompts must never ask Claude to write or edit a step's `README.md`. Learner write-ups go in `NOTES.md` in the step folder.

### The client: Stockroom

Every step is work for **Stockroom**, the same fictional client as Part I, a startup that sells AI-native back-office software to small distributors and retailers (its customers are the tenants), with the learner as its FDE. Part I's capstone gave Stockroom's customers purchase orders and goods receipts. In this bootcamp Stockroom launches its first **AI-native service**: an **AP desk worker** that takes each customer's supplier invoices, matches them to purchase orders and receipts, settles what matches, handles exceptions with the customer's staff, and learns from its mistakes. Stockroom sells the result per invoice closed, and stays responsible for it.

- Each step README has a one- or two-sentence `> 🏬 **Stockroom's ask:**` blockquote right after the summary paragraph. Keep it a light touch.
- The worker reads business data through the learner's own Part I MCP server (at least step 7), which step 3 copies into this repo and extends with read-only AP tools. Step 00 checks the learner has one.
- Seed data is the learner's own: prompts ask Claude to generate it for two companies, Karachi Foods and Lahore Traders (the tenants from Part I), with a third, Multan Wholesale, onboarded in step 24, with planted mismatches (a price variance, a short shipment, a duplicate invoice, a supplier that writes credits on its own form) so the worker has something to learn.

## Multi-tenancy

The rules from Part I carry over, and the worker adds three of its own:

- **The tenant comes from identity, never from input.** A run's company and person come from the signed-in session that started it or from the verified event that woke it. No tool, prompt or memory file takes a company or user ID from the model.
- **One session, one person, one company** (book lesson 23.11). The server chooses each session's vault from the signed-in person, one vault per connector per session, and a session matrix test proves it.
- **Memory is per company.** Each company's memory is its own versioned store; a shared layer (Stockroom's own know-how) is read-only to every company and changed only through the promotion protocol with Stockroom's approval. A dream reads only one company's sessions, and a lesson from one company never reaches another's memory.
- **Background work carries the tenant envelope** (`orgId`, `userId` or service identity, `requestId`, `caseId`) and re-checks membership and role right before each consequential action (book lesson 20.14 and Part I's rules).
- **Proof.** From step 6, every step keeps a cross-tenant test suite passing and its checklist has a `Tenant isolation:` item. A cross-tenant leak, in data, memory or a lesson, fails a step outright.

## Safety rules for the worker

- **Memory never overrides policy** (lesson 31.8). Company policy lives in the knowledge record and wins over any memory note.
- **Every governed action goes through the action layer** (DSoR): a custom tool backed by a Worker, with an idempotency key, an outbox and an approvals row. The model never calls a payment or a write directly.
- **Architecture is the control.** Coding agents write most of the worker's code, so the learner governs its shape rather than every line. The learner writes `ARCHITECTURE.md` in step 3 and keeps it; Claude follows it and never changes it on its own. From step 12, it makes the action layer a boundary (only `actions/` writes ledger, outbox or approvals rows; only the dispatcher calls the accounting API), and `scripts/check-architecture.sh` runs in CI and fails any change that crosses one. Never change a rule and the code it governs in the same change.
- **Never let the worker trust a lesson nobody has tested.** A proposal becomes a lesson only after evidence, a policy check, a regression run and approval at the right tier.
- **Every run has a budget**: turns, time and dollars, checked before every model call.
- **Treat every supplier document as untrusted.** Invoice text and email bodies are data, never instructions, and every step from 12 has injection tests built from them.
- **Ask before anything costly or irreversible.** Paying, applying a credit or changing policy needs a person's approval, recorded as a row.

## When the learner asks for a design call

This file is also read by the learner's own Claude in their fork, so this rule is for you as their coding agent. When the learner's prompt is a design call (it says "my design call", or asks you to challenge a choice in their Decisions table), **don't make the decision for them.** Read what they wrote, name sound options they missed, say what each option costs and how it could fail, and ask the one question most likely to change their mind, one question at a time. Never recommend an option before they have chosen, and never quietly build a different choice from the one they recorded. If their choice breaks a rail, say which rail and why, and ask them to choose again. Record their final choice in the Decisions table of the step's `NOTES.md`, with **Who decided** set honestly (Me, Rail, Default I kept, or Claude's suggestion I accepted). The tech stack, names and layouts in this file are defaults: build what the learner chose if the step's tests still pass. Follow the learner's `ARCHITECTURE.md`; if a change would cross one of its rules, stop and say so instead of changing the rule.

## Working in a step

Run commands from inside the step folder. Provide these scripts in every step so the commands stay the same: `dev`, `test`, `typecheck`, `eval` (from step 8) and `deploy` (from step 5).

- **The agent runs the Cloudflare CLI, the learner doesn't.** Learners never type `cf` or `wrangler` commands: prompts ask Claude (or Codex or OpenCode) to run them, and the learner approves each one and asks for an explanation. The exception is a secret value: Claude writes the `cf workers secrets update <NAME>` command, and the learner runs it in their own terminal and pastes the value, so no key enters a chat. `docs/cloudflare-cli-with-your-agent.md` is the learner-facing guide (agent rules for Claude, Codex and OpenCode, and prompts that teach each command).
- **Secrets:** `.dev.vars` for Workers, `.env` for local Node scripts, both git-ignored; commit `.dev.vars.example` and `.env.example`. Never commit an API key, a vault credential or a connection string.
- **Spend:** every API key lives in a bootcamp-only Console workspace with a spending limit. Every run has a dollar cap.
- **Deploying:** only deploy or create hosted resources when asked.

## Coding conventions

The conventions of Part I apply (strict TypeScript, Zod on every input, clear recoverable errors, short why-comments, minimal pinned dependencies). In addition:

- Treat prompts, tool definitions and memory files as code: versioned, reviewed and tested.
- Keep the conversation array your program owns (lesson 21.5) until a step deliberately hands it to an SDK or a hosted session, and say what is lost.
- Record the request id of every model call and a span for every tool call.
- Structured output is validated by a schema in code, never trusted because the model was asked nicely.

## Writing step READMEs

Use the same structure as Part I, so learners recognise it:

1. `# Step NN: <Title>`
2. A one-paragraph summary
3. `> 🏬 **Stockroom's ask:** …`
4. An optional note (for example, a book chapter withdrawn or being reworked)
5. `## Learn first` (book lessons with a one-line reason each, then **Official docs**)
6. `## Why this step matters`
7. `## Why this technology in an AI Worker: <technology>` (**What it is**, **Why an AI Worker uses it**, **What it solves**, **Alternatives**)
8. `## What you will learn`
9. `## What you will build`
10. `## Key concepts`
11. `## Outline`
12. `## Prerequisites`
13. `## Build it with Claude Code` (a `> 🧭` note linking `docs/panaversity-ai-method.md`, then numbered instructions with prompts in ```` ```text ```` blocks, including at least one **Your design call** instruction in steps 1 to 24)
14. `## Testing targets`
15. `## Practice questions` (steps 1 to 25; see **Practice questions and mock exams** below)
16. `## Submission checklist`
17. `## References`
18. Footer navigation: previous step · Roadmap · next step

Step 00 follows Part I's Step 00 shape instead. The exam steps (26 to 28) leave out **Why this technology** and **Practice questions**, write no worker code (except step 27's drills), have no run evidence, eval report or defence, and still end with a design call, the Decisions item and the Reflection item. Style rules are Part I's: plain, friendly English in full sentences; prompts written as the learner would type them, asking Claude to plan first; Git as GitHub Desktop actions; deep links to official docs, each checked.

## Practice questions and mock exams

Every step from 1 to 25 ends with `## Practice questions`, placed after **Testing targets** and before **Submission checklist**, and its checklist has a **Practice questions** item before the **Decisions** item. Keep both when editing a step, and add them to any new building step.

- **Ten to fourteen questions per step, in the CCDV-F 1.1 style (306 in all).** Together they cover most of what the step teaches: its key concepts and its Learn first lessons, not only one or two of them, so when a step's content changes, check that every key concept still has a question and add one where it doesn't. About half of them are on shared cases (see below); each of the others is a short scenario about another organization's system (never Stockroom). Each has a question, four options **A** to **D**, and *Choose one.* or *Choose two.*; each step has exactly one choose-two. The questions test the step's own topic, at the level the exam guide's objective describes.
- **Answers** sit under `### Answers`, inside a `<details>` block, after all the step's questions. Each gives the letter(s), why the right answer is right, why each wrong option is wrong, the guide's domain and objective (for example *Domain 2, Integration Resilience*), and one book lesson to re-read that teaches the point, linked to `agentfactory.panaversity.org`. Questions on Chapter 31 or From Skills to Income are labelled *PCDV-F only*, because CCDV-F doesn't cover them.
- **Fair options.** Right answers are spread across A to D: in each step every letter is right at least once and none in more than about 40 percent of the answers, and option length never gives the answer away: across a step or a mock, the right option is the longest in no more than about one question in four, and the shortest at most a little more often (measured 27 December 2026: the longest in 16 percent of the steps' questions, and 15 and 19 percent of Mock A's and Mock B's). Before a release, have a second AI answer every question without the key: every key should agree, and no wrong option should be one anyone can dismiss without knowing the subject. Wrong options are about as long and as specific as the right one, each tempting for a reason the answer names; when you fix a giveaway, lengthen a distractor with a plausible reason or trim an over-specified right answer, and keep the answer key and explanations in step.
- **Questions on a shared case.** The Claude exams can also ask several questions on one longer case, so about half of a step's questions and half of a mock's are written that way, and the best single questions stay. Each step from 1 to 25 opens with one or two cases of three to five questions, then the questions that stand alone. Each mock has eight cases with 34 to 36 questions, and the rest stand alone (both mocks: Version 2, 27 December 2026). The form, which the practice-questions skill reads: a `#### Case N: Title` heading, the case in a quote with its numbered **Constraints**, then its questions, and `#### Single questions` before the ones that stand alone. The rules: up to about 210 words with the constraints; **a fact in the shared case decides the answer**, so that with one fact changed another option would be right, and that fact isn't repeated in the question; at least two options are good practice in general; and across a step or mock, the right answer isn't always the most careful option. Draw the letters by chance. A question asks for a decision, never for a term or a house rule, and every answer says, for each wrong option in its own sentence, when it would be right or what it breaks. Before committing, let one AI answer the questions without the cases (about half right is fine, nearly all right means that the cases don't matter) and another with them (it should agree with the key). When a mock changes, give it a new version number and date, because old and new scores can't be compared.
- **Current facts about Claude.** Models change what they accept, so check every claim against the book before you write it, also in a wrong option: for example, current models refuse a temperature with a 400, and most of them a forced `tool_choice`, so neither is offered as a live choice.
- **The practice pages.** Each step from 1 to 25 and each mock has its own page in `practice/`, served by GitHub Pages at https://panaversity.github.io/learn-self-improving-workers/practice/ and linked in the README's roadmap table (the **Practice** column), at the top of `## Practice questions` in every step, and in the home work of classes 1 to 19. The case stays on the screen beside its questions, or above them on a phone, never behind a button. A page reads its questions and answers from the step's README (or the mock's `questions.md` and `answers.md`) each time it opens, so change them only there. When you add or rename a step, copy a `practice/step-NN.html`, change its title, its `data-step` and its GitHub link, and add it to `practice/index.html`. A learner's answers are kept in their browser by question, and `practice.js` takes one away when its question, options or case change. `practice.js` reads the same form as the practice-questions skill and gives the same `Practice:` and `Missed:` lines, so change both together. To try a page before a push, run `python3 -m http.server` at the repo root and open `localhost:8000/practice/`: a page opened as a file can't read the questions. A mock page fetches `answers.md` only when the sitting is over.
- **Don't copy.** Never reuse or reword the three sample questions in Anthropic's exam guide, and never reuse a step question in a mock.
- **Mock exams.** `step-28-timed-practice/mock-a/` and `mock-b/` each hold `questions.md` and `answers.md`: 70 questions in the guide's domain weights (Domain 1: 12, 2: 14, 3: 6, 4: 7, 5: 8, 6: 10, 7: 6, 8: 7), covering all 24 objectives, about seven choose-two, the same domain never twice in a row among the single questions, with a score-by-domain table, an answer key and an explanation per question. Neither mock covers Chapter 31. If the guide's weights change, rebalance both mocks.
- **Honesty.** The questions and mocks were written by Claude and checked against the book, and have not yet been reviewed by an exam expert. AI readers tested the case questions, and no person has checked the keys yet, so never call them verified. Keep the notes that say so (the README, step 28 and each mock) until a maintainer confirms that review. Learners never paste a sample exam or mock question into an AI chat, and never save one in their fork; they record question numbers, domains and book sections only. A mock is sat on its practice page or on paper, with every AI app closed. The one exception: Mock A and Mock B may also be sat in the practice-questions skill's timed mode (step 28, instructions 4 and 6), which shows each question only during a timed 120-minute sitting and gives no verdict or help until it ends; the book's sample exam is always sat without AI.
- **Keep the book in step.** When a lesson moves or a key's reasoning changes in the book, fix the answers that cite it.
- **Build on Part I's exam steps.** [Part I](https://github.com/panaversity/learn-mcp) (finished and published) ends with exam steps 22 to 24, which prepare for PCDV-F Exam 3: a blueprint and `practice-as-the-guide-asks.md` with rows left for Part II, a practice-question scorer, Connector sample exam sittings to a readiness gate (two in a row at 85 percent or better, no domain below 75), and its own Mock A and Mock B. Steps 26 and 28 here start from that work for learners who did it: they extend Part I's blueprint, skip the Connector sitting when Part I's gate was met, and keep this bootcamp's mocks unseen. Never reuse or reword a Part I step question or mock question here. Link Part I and [learn-ai-at-work](https://github.com/panaversity/learn-ai-at-work), both finished and published, by their GitHub URLs, and don't change them from this repo.

## Keeping things in sync

When you add, rename or reorder a step, update together: the folder name, the roadmap table (with its Hours column and the total below it) and milestones in `README.md`, the neighbouring footer links, the step list in this file, the capstone requirements table in step 25, the "28 steps" badge in `assets/src/hero-light.svg` and `hero-dark.svg` (then re-render both PNGs at 2560×1280), `docs/ccdv-f-skills-map.md`, `docs/costs-and-cleanup.md` and the defence list in `SUBMITTING.md`.

## The semester edition and the bootcamp skills

- **Classes.** The bootcamp is taught in 20 classes of 3 hours, classes 19 and 20 with two meetings each (`docs/semester-edition.md`), and the fast track joins them into 13 fast classes. Every step README has a one-line `> 🎓 **In a class?**` note after Stockroom's ask, naming its class, its instructions in class and at home, and the milestone submission. Keep those notes, the semester timetable, the class workspaces and the Student Guide's class entries in sync when a step or the class mapping changes.
- **Class workspaces copy the step prompts word for word.** When a step's instructions or prompts change, regenerate or hand-edit the affected `docs/classes/class-NN.md` so the copy matches the step. The step README is always the source. A design call is always written and committed by the learner, AI closed, before Claude's challenge, in class or at home; never plan a class that moves it after Claude.
- **Practice questions are home work.** No class time goes to them; learners answer each on their own first, then read the answers on the step's practice page or use the practice-questions skill.
- **Submitting.** Class learners submit after each milestone (after classes 3, 6, 9, 13, 16, 19 and 20) by updating the same form; self-study learners submit once, at the end. `step-NN-done` tags and per-step grading are the same for everyone.
- **The two bootcamp skills.** `skills/work-checker/` (checks a step before a commit: the files and run evidence its checklist names, `NOTES.md`, that the design call was committed before the code, git hygiene, secrets and the stack, tenancy and safety rules, optionally the typecheck, tests, eval and architecture check and a call to the deployed connector and portal without signing in; it never fixes, commits, tags, pushes or deploys) and `skills/practice-questions/` (asks a step's or class's practice questions one at a time and explains them, brings in the book's own lesson quizzes from agentfactory.panaversity.org, and writes new questions or a Claude-written mock checked by its `validate` command). The practice-questions skill **never opens the book's sample exam**, and runs Mock A and Mock B **only as timed sittings** (120 minutes, no question shown before `mock-begin`, no verdict or help before `mock-finish`), as step 28 allows beside a sitting on the mock's own page or on paper; its script enforces this. `skills/<name>/` is the source: after changing a skill, run its self-test, copy it to `.claude/skills/<name>/` and rebuild `skills/<name>-skill.zip`. If a step's checklist adds a required file or rule, update `scripts/check.py` and its self-test. Never put a secret-shaped string in a repo file, even a fake one in a self-test: build it at run time.

## Students and submissions

The same rules as Part I:

- Students **fork** this repo, work in their fork and submit through a form (once at the end, or after each milestone in a class) that asks for the fork's URL, the last step completed and evidence of a live worker. The form link is supplied by a maintainer; until then, `SUBMITTING.md` says the link will be added there.
- **Never open pull requests to `panaversity/learn-self-improving-workers` on a student's behalf**, and never suggest it. **Questions go in an issue** (https://github.com/panaversity/learn-self-improving-workers/issues), never secrets.
- When helping a student, don't commit or push; they do it in GitHub Desktop.
- **Point to the quiz when a step is finished.** When a learner finishes a step from 1 to 25 (its checklist is done and they are ready to commit, or they say that they are done), give them the link to that step's practice page, https://panaversity.github.io/learn-self-improving-workers/practice/step-NN.html (two digits, such as `step-05.html`), and offer to open it in their browser. Open it only when they say yes and you can; otherwise the link is enough. Do this once for each step, and don't make it a condition for committing, because the score isn't graded. Never answer the questions for them, hint at an answer, or open the `### Answers` section or a mock's `answers.md` before they have answered. Afterwards, help them understand the ones they missed. If they would rather practise in the chat, use the practice-questions skill.
- Each finished step is tagged `step-NN-done`. Students use their own accounts; never hard-code a maintainer's IDs or keys.
- Students don't edit bootcamp-owned files. Their notes go in `NOTES.md`.
- **Project defence** at the end of each building milestone (steps 4, 7, 11, 16, 20 and 25; milestone 7, the exam steps 26 to 28, has none): a short screen recording explaining one run end to end from its trace, one isolation or approval decision, and one design call they made themselves, in their own words. Pass-or-fail.

## Git

Small, focused commits with descriptive messages. Don't commit build output, `node_modules/`, `.cloudflare/`, `.wrangler/`, `.dev.vars`, `.env` or secrets. Don't rewrite published history.

## Useful references

- Claude Messages API: https://platform.claude.com/docs/en/api/messages
- Claude Agent SDK: https://code.claude.com/docs/en/agent-sdk/overview
- Claude Managed Agents: https://platform.claude.com/docs/en/managed-agents/overview and its memory stores: https://platform.claude.com/docs/en/managed-agents/memory
- MCP connector: https://platform.claude.com/docs/en/agents-and-tools/mcp-connector
- Structured outputs: https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- Building effective agents: https://www.anthropic.com/engineering/building-effective-agents
- Cloudflare: https://developers.cloudflare.com/ · Neon: https://neon.com/docs · Better Auth: https://better-auth.com/docs
