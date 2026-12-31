# Step 00: Are You Ready? Readiness Check

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts this step by itself and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

Before you build a worker, check that you have the six things every later step assumes: a working Part I server, your Git and Claude project set-up, an Anthropic Console workspace with a spending limit, enough TypeScript to read an agent loop, the habit of reading a trace, and the managing skills from Part II of the book. This is a self-check, not a module. Each check has a short test. If you pass, skip its reading. If you don't, it sends you to the exact part of [The AI Agent Factory](https://agentfactory.panaversity.org/) or of Part I that teaches it. You finish by setting up your fork and recording your results in `NOTES.md`.

> 🏬 **Stockroom's ask:** Stockroom is about to sell its first service: closed supplier invoices for its customers, done by an AI Worker. Before it lets you build a worker that moves money, it wants proof that your set-up is safe and your spending is capped.

> 🎓 **In a class?** This step is part of **class 1 of 20**, with step 01. Open the [class 1 workspace](../docs/classes/class-01.md) for the day's plan and prompts. In class: instructions 1 and 2. At home: the six checks, instructions 3 and 4. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## How it works

1. **Set up.** Fork and clone this repo, and set up your Claude project ([Build it with Claude Code](#build-it-with-claude-code), instructions 1 and 2).
2. **Take the six checks below**, one at a time.
3. **Save your results** in `NOTES.md`, then commit, tag and push in GitHub Desktop (instructions 3 and 4).
4. **Close any gaps** with the reading listed under each check you didn't pass, then take its test again.

| Check | Where to study | Time if you don't pass |
| --- | --- | --- |
| [1. A Part I server you can build on](#1-a-part-i-server-you-can-build-on) | Part I, steps 1 to 7 | 40 to 60 hours |
| [2. Git, GitHub Desktop and your Claude project](#2-git-github-desktop-and-your-claude-project) | Part I, Step 00 checks 1 and 7 | 1 to 2 hours |
| [3. A Console workspace with a spending limit](#3-a-console-workspace-with-a-spending-limit) | 21.13, the Chapter 21 field guide | 1 hour |
| [4. Reading an agent loop in TypeScript](#4-reading-an-agent-loop-in-typescript) | 21.1 to 21.5 | 3 to 5 hours |
| [5. Reading a trace](#5-reading-a-trace) | 21.10, 22.8 | 1 to 2 hours |
| [6. Managing AI work](#6-managing-ai-work) | The four-part brief, the review contract, the authority envelope | 3 to 6 hours |

## The six checks

### 1. A Part I server you can build on

**You're ready if** you have finished at least steps 1 to 7 of [Build and Sell MCP Apps: The CCDV-F Bootcamp Part I](https://github.com/panaversity/learn-mcp): a remote MCP server on Cloudflare Workers, with Better Auth sign-in, companies and roles, business data on Neon with forced row-level security, and a passing cross-tenant suite. The whole of Part I is better, because Part I steps 12 to 16 (Queues, Workflows, security hardening) come back here.

**Test.** Open your Part I fork and find your highest `step-NN-done` tag. You pass if it is `step-07-done` or later and that step's cross-tenant tests still pass when you run them.

**If not:** do Part I first, at least to step 7. This bootcamp gives the worker its hands by copying your own Part I server in step 3, so there is no shortcut.

### 2. Git, GitHub Desktop and your Claude project

**You're ready if** you can fork, clone, read a diff, commit, tag and push in GitHub Desktop, and work in a thread of a Claude project that is told never to commit or push.

**Test.** Do build instructions 1 to 4 below. You pass if your fork's GitHub page shows the `step-00: readiness check` commit and the `step-00-done` tag, and Claude made neither.

**If not:** use checks 1 and 7 of [Part I's Step 0](https://github.com/panaversity/learn-mcp/tree/main/step-00-readiness-check), and [How we work](../README.md#how-we-work-local-first-human-in-the-loop).

### 3. A Console workspace with a spending limit

**You're ready if** you have an Anthropic Console workspace made only for this bootcamp, with a monthly spending limit, and an API key in that workspace that lives in a git-ignored `.env` file and nowhere else. On the [zero-cost route](../docs/quratulain-zero-cost-ai-workflow.md), with the worker on a free AI API, the same test applies to that provider's key: one key for the bootcamp, in `.env` only, and the provider's daily limit written in `NOTES.md` in place of a spending limit.

**Test.** In the [Console](https://platform.claude.com/), open the workspace and show its spending limit. Then ask Claude, in your project, to check that `.env` is git-ignored and that `.env.example` holds only a placeholder. You pass if the limit is set, the key is in that workspace only, and no key appears in any committed file.

**If not, read:**

- [21.13 How do I keep the loop working next month?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/versions-models-and-keys/). One key per project, with a spending limit.
- [Field guide: the two APIs and an open model](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/field-guide-agent-loop-by-hand/). Accounts, keys and the repository's secrets, step by step.
- Official docs: [Workspaces](https://platform.claude.com/docs/en/manage-claude/workspaces).

### 4. Reading an agent loop in TypeScript

**You're ready if** you can read a short TypeScript program that calls a model API in a loop, and say what each line does: the request, the stop reason, the tool call, the tool result sent back, and the array that holds the conversation.

**Test.** Ask Claude: *"Write a 40-line TypeScript agent loop on the Claude Messages API with one made-up tool, and don't explain it."* Then, without help, write in `NOTES.md` where the loop stops, where the tool runs, and what is sent back after it runs. Ask Claude to check your answers. You pass with all three right.

**If not, read:** [21.1](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/what-an-agent-is-in-code/), [21.3](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/one-turn-request-response-and-stop-reason/), [21.4](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/running-the-tools-and-sending-back-the-results/) and [21.5](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/the-conversation-is-an-array-you-own/). Step 01 builds this loop properly, so a rough understanding is enough.

### 5. Reading a trace

**You're ready if** you can look at a trace (a record of one run, with a span for each model call and each tool call) and say what ran, in what order, and how long and how much each part took.

**Test.** Open any trace from your Part I step 17 work, or ask Claude for a small example trace as JSON. Write in `NOTES.md` which span was slowest and which tool call failed, if any. You pass if Claude agrees with your reading.

**If not, read:** [21.10 How do I know which steps really ran?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/reading-a-trace/) and [22.8 Where do traces go?](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/where-traces-go/).

### 6. Managing AI work

**You're ready if** you passed PCAO-F, or can explain in your own words a four-part brief, a review contract and an authority envelope. This bootcamp builds those three ideas into code: the brief becomes a job definition, the review contract becomes a golden set, and the authority envelope becomes permission policies and approvals.

**Test.** In `NOTES.md`, write a four-part brief for "close this week's supplier invoices for one company", with one line on what the worker may never do without a person. You pass if it has all four parts and the line names a real limit, such as paying an invoice.

**If not, read:** [The four parts](https://agentfactory.panaversity.org/managing-ai-workers/the-four-part-brief/four-parts/) and [Agree the checks](https://agentfactory.panaversity.org/managing-ai-workers/the-review-contract/agree-the-checks/), or work through [Put AI Workers to Work: The CCAO-F Bootcamp](https://github.com/panaversity/learn-ai-at-work).

## Why this step matters

From step 1 your code spends money on every run, and from step 12 it can mark an invoice ready to pay. A worker built on a shaky set-up, with an uncapped key, is a risk to you and to your client. An hour here saves days later.

## What you will build

Your fork, cloned and added to a Claude project; a Console workspace with a spending limit; and a `NOTES.md` in this folder with your result for each check.

## Prerequisites

- The tools and accounts in the [main README](../README.md#prerequisites)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** This step sets up the environment (its step 2) that every later step uses.

**1. Fork and clone.** Fork [panaversity/learn-self-improving-workers](https://github.com/panaversity/learn-self-improving-workers), then clone your fork in GitHub Desktop (**File → Clone Repository**), choosing **For my own purposes**.

**2. Make your Claude project.** Create a project in the Claude app, add your local `learn-self-improving-workers` folder and your GitHub fork, and put this in its instructions: *"Work in my local clone of learn-self-improving-workers. Read AGENTS.md first. Never commit or push: I review, commit and push in GitHub Desktop."* Then add the bootcamp's own two skills to your Claude account: upload the zips in [`skills/`](../skills/) under **Customize → Skills**: **work-checker**, which checks a step before you commit it, and **practice-questions**, which asks you each step's practice questions one at a time ([Your two bootcamp skills](../README.md#your-two-bootcamp-skills)). In **Settings → Capabilities**, allow network access for code with `agentfactory.panaversity.org` among the allowed domains, so the practice questions can read the book. Start a new thread for Step 00.

```text
Read AGENTS.md and the README in step-00-readiness-check/. Then tell me which permissions and accounts you can use on this computer in this thread, and check that you can't run git push. Then tell me whether you can use the work-checker and practice-questions skills here, what each is for in one sentence, and run both self-tests. Don't change any files yet.
```

**3. Record your results.**

```text
Create step-00-readiness-check/NOTES.md with a heading for each of the six checks in this step's README. Then help me with checks 3 to 6 one at a time: for check 3, confirm .env and .dev.vars are git-ignored and create an .env.example in the repo root with only a placeholder for ANTHROPIC_API_KEY; for check 4, write the 40-line loop it describes and wait for my answers before checking them. Write my result for each check (pass, or what I still have to read) in NOTES.md. Never commit or push.
```

**4. Commit, tag and push yourself.** In GitHub Desktop, read the diff, commit it as `step-00: readiness check`, tag it `step-00-done` in **History**, and click **Push origin**.

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Ask me which of the six checks I was least sure about, and have me explain it to you. Then ask me what would happen to my bill if a worker ran in a loop all night, and what stops it. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Submission checklist

Step 00 isn't graded, but your later steps build on it.

- [ ] Your fork is cloned and added to a Claude project told never to commit or push
- [ ] Your Part I fork has `step-07-done` or later, and its cross-tenant tests pass
- [ ] Your Console workspace for the bootcamp has a spending limit, and no key is committed
- [ ] The work-checker and practice-questions skills are on your Claude account, and both self-tests pass
- [ ] `NOTES.md` records a result for each of the six checks
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-00-done` and pushed

## References

- [Part III. Building AI Workers](https://agentfactory.panaversity.org/building-ai-workers/overview/), the part of the book this bootcamp practises
- [Build and Sell MCP Apps: The CCDV-F Bootcamp Part I](https://github.com/panaversity/learn-mcp)

---

[Roadmap](../README.md#roadmap) · [Step 01: The Agent Loop by Hand](../step-01-agent-loop-by-hand/) →
