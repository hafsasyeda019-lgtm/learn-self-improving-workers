# The Quratulain Zero-Cost AI Workflow

*How to do this bootcamp's work with AI for $0, using free plans and a free AI API for the worker's own model calls. Based on the workflow of **Quratulain Bilal**, a Panaversity learner who finished a whole bootcamp for $0.*

Quratulain finished a whole Panaversity bootcamp without paying for anything new. What got her there was not a clever tool but a way of working: free AI, the free plans of every service, checks that don't depend on the AI, and careful work by hand wherever a paid plan would automate a step. We call it **the Quratulain Zero-Cost AI Workflow**. This guide shows how to use it in this bootcamp.

> [!NOTE]
> **How this fits this bootcamp.** This bootcamp is written for Claude Code in a Claude project, and that is still the standard route (see [What it costs](../README.md#what-it-costs)). The worker you build calls an AI model itself. Claude is the default, but it doesn't have to be: this workflow runs the worker on a free AI API, so the whole bootcamp can cost $0. Every rule in [How we work](../README.md#how-we-work-local-first-human-in-the-loop) still applies.

> [!TIP]
> **Start here.** Five things, then read the rest when you need it:
>
> 1. Read [What zero cost means here](#what-zero-cost-means-here): what is free in this bootcamp, and what isn't.
> 2. Get your free AI ready: [In this bootcamp](#in-this-bootcamp) says how.
> 3. Copy the [`NOTES.md` template](#how-to-use-notesmd) into your step's folder, and write your plan before you ask the AI for anything.
> 4. After every change, run a check that doesn't depend on the AI, and paste the exact failure back.
> 5. Write down anything you did by hand or skipped, then commit the work yourself in GitHub Desktop.

## Contents

- [What zero cost means here](#what-zero-cost-means-here)
- [Words you need](#words-you-need)
- [The idea in one line](#the-idea-in-one-line)
- [The six habits](#the-six-habits)
- [The free tools](#the-free-tools)
- [Which free models to use](#which-free-models-to-use)
- [The two free routes today](#the-two-free-routes-today)
- [Set up your free AI agent safely](#set-up-your-free-ai-agent-safely)
- [The loop for every step](#the-loop-for-every-step)
- [What free costs you](#what-free-costs-you)
- [How to use `NOTES.md`](#how-to-use-notesmd)
- [Checklist for each step](#checklist-for-each-step)
- [In this bootcamp](#in-this-bootcamp)

## What zero cost means here

- **What you spend:** $0 of new spending.
- **What you build with:** OpenCode's free models or Codex on ChatGPT's free plan to write the code; a free AI API, through Cloudflare AI Gateway, for the worker's own model calls ([how](#getting-an-ai-api-for-free)); the free plans of Cloudflare, Neon and GitHub to run and store it; Stripe in test mode.
- **How the work is checked:** the typecheck and tests, the worker's own run records, budget and audit log, and the sets of test questions the steps build.
- **What you can't do for free:** the Claude-only parts (the Claude Agent SDK in step 4, Claude Managed Agents from step 5) without Claude credit, so you build a substitute yourself; and real payments.

## Words you need

- **AI agent:** an AI that works on the files in your folder, not just in a chat: it reads, edits and runs commands. OpenCode, Codex and Claude Code are agents.
- **Free model and usage limit:** an AI model you can use at no cost, up to a limit per hour or day. When you hit the limit, it slows down or stops until it resets.
- **AI API and API key:** an AI API lets your own program call an AI model; the API key is the password your program uses for it. Keep it in a git-ignored file, never in your code or a chat.
- **Cloudflare AI Gateway:** a free Cloudflare service that sits between your program and the AI provider, so you can switch models, add a backup and see every call and its cost.
- **`NOTES.md`:** the notes file in each step's folder: your plan, problems and results, and the AI's memory of the step ([how to use it](#how-to-use-notesmd)).
- **Check:** anything that proves the work is right without asking the AI: a test, the typecheck, or the worker's run record.
- **Typecheck and tests:** the typecheck finds code that uses a library the wrong way; tests run the code and confirm it does what it should.
- **Run record (trace):** the worker's own log of a run: every model call and tool call, with its tokens, cost and result.
- **Diff:** the list of lines a change added or removed. GitHub Desktop shows it before you commit.
- **Commit and push:** saving a checked change in Git, then sending it to your fork on GitHub. You do these yourself, never the AI.

## The idea in one line

**Let the free AI do the work, but never take its word that the work is right: check it yourself, and when a check fails, show the AI exactly what failed.**

Free AI models make more mistakes than paid ones, and they often say "done, it works" when it doesn't. So the AI's own report is never your proof. Your proof is a check that doesn't depend on the AI:

- **The typecheck and the tests** for your code.
- **The worker's run record** for each run: every model call and tool call, with its cost and result. Read it rather than trust a model that says the run succeeded.

When a check fails, don't tell the AI "it's broken, fix it". Paste the exact error, or the exact wrong figure and the right one, and ask it to fix that. Working this way, Quratulain's free tools cost her more hours but not lower quality, because every step still had to pass its checks before she submitted it. Keep the same checks and you can do the same.

## The six habits

Each habit is one thing you do, with an example.

1. **Write your plan down before the AI starts.** Before you ask for any work, write in `NOTES.md` ([how](#how-to-use-notesmd)) what you want, how you will know it's right, and what the AI must not touch. Start each new chat by asking the AI to read that file, so it always knows the plan, even if you switch to another free model.
   *Example: "Read NOTES.md. Then tell me your plan for this step. Don't change anything yet."*
2. **Ask for one small piece at a time.** Not the whole step at once: one tool, one table, one section of a report. Check that piece before you ask for the next one. Small pieces are easier to check, and free models make fewer mistakes on them.
3. **When something is wrong, show the AI exactly what is wrong.** Don't say "it doesn't work, fix it". Copy the exact error message, or point to the exact wrong figure and the right one. Tell the AI not to change your check to make it pass.
   *Example: "Your report says the total is 4,200, but the rows in the source file add up to 3,850. Recalculate it from the file and show me the rows you used."*
4. **Never take the AI's word for it. Check it yourself.** The AI will often say "done, it works" when it isn't. Run the check yourself: the test, the app, or the source file. Believe what the check shows, not what the AI says.
5. **If the free plan can't do something automatically, do it by hand and say so.** Some things need a paid plan to run on their own, such as a scheduled job or an automatic test. Do them by hand instead, and write down what you did and what happened, including anything that failed the first time.
6. **Write down everything you skipped.** If the free route can't do something at all, note it in `NOTES.md`: what you skipped, what you did instead, and what that can't prove. Then the grader sees an honest gap, not a hidden one.

## The free tools

What a paid route would use, and the free substitute that does the same job in this bootcamp.

| What it's for | What a paid route would use | What you use for free | Cost |
| --- | --- | --- | --- |
| An AI agent that writes code in your folder | Claude Code (paid plan) | [OpenCode](https://opencode.ai/docs/) with its free models, or Codex on ChatGPT's free plan | $0 |
| The worker's own model calls | Claude API credits | A free AI API through Cloudflare AI Gateway ([which one](#getting-an-ai-api-for-free)) | $0 |
| Hosting, background jobs and per-user memory | Cloudflare Workers paid plan | Workers free plan (100,000 requests a day), with Queues, Durable Objects and Workflows | $0 |
| Storing invoice files | Paid storage | Cloudflare R2's free allowance | $0 |
| Records and test runs | Neon paid plan | Neon Free plan, deleting each step's branch once it is graded | $0 |
| Storing the code, with checks on every upload | GitHub paid | GitHub Free, with Actions on your public fork | $0 |
| Payments | Stripe with real money | Stripe test mode, with fake cards | $0 |

### Check before you rely on it

Free plans and free models change often. The numbers here are as of December 2026. Before you start, check each service you need at its official page, and know your fallback.

| Service | Free allowance (December 2026) | Where to check today | If it's gone or too small |
| --- | --- | --- | --- |
| Free coding models | OpenCode's free models (MiMo, Nemotron, Big Pickle and others) | [OpenCode models](https://opencode.ai/docs/models/) and [OpenCode Zen](https://opencode.ai/docs/zen/) | Another free model, or Codex on ChatGPT's free plan |
| Codex on ChatGPT's free plan | Included, with usage limits | [Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan) | OpenCode with a free model |
| Cloudflare AI Gateway | Free core features | [AI Gateway pricing](https://developers.cloudflare.com/ai-gateway/reference/pricing/) | Call the free API directly, and keep its key in a git-ignored file |
| Cloudflare Workers and its services | 100,000 requests a day | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) | Delete graded steps' resources; test on your own computer |
| Cloudflare R2 (file storage) | A free monthly allowance of storage and reads | [R2 pricing](https://developers.cloudflare.com/r2/pricing/) | Keep test files small, and delete old ones |
| Neon | 0.5 GB per project | [Neon pricing](https://neon.com/pricing) | Smaller sample data; delete graded branches |
| GitHub Actions | Free on a public fork | [GitHub Actions billing](https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-github-actions/about-billing-for-github-actions) | Run the same checks on your own computer before each commit |
| Stripe | Test mode | [Stripe testing](https://docs.stripe.com/testing) | Always test mode while you learn |

Write the date you checked, and anything that changed, in your Step 00 `NOTES.md`.

## Which free models to use

OpenCode lists its free models under `/models`, and the list changes. These are the ones Quratulain used and what she found:

| Model | Where it worked well | Where it struggled |
| --- | --- | --- |
| **MiMo** (`mimo-v2.6-flash-free`) | Routine edits, repetitive starter code, outlines of tests, drafting `NOTES.md` | Big changes across many files: needed more rounds of pasting errors back |
| **Nemotron** | Thinking work: reviewing designs, such as how each company's data is kept apart, and security notes | Sometimes suggested older versions of tools |
| **Big Pickle** | Quick, small changes in one file | Weaker on TypeScript's stricter rules, so the typecheck failed more often |
| Other free models | A backup when another model hit its usage limit or made a bad change | Inconsistent, so always checked with the typecheck and tests |

How to use them:

- **Match the model to the job.** A fast model for routine edits, a model that thinks things through for design and security, and the step's checks for both.
- **Switch, don't wait.** When a model starts returning errors or slows down mid-step, switch to another free model in the same session instead of waiting or paying. `NOTES.md` gives the new model the context in one read.
- **Expect out-of-date advice.** Free models often suggest older ways of doing things that no longer work (such as older versions of an SDK, or ways of calling a model that have since changed). Keep the official docs open. In code, the typecheck catches most of these, because it checks your code against the versions you actually installed.
- **Trust nothing because it looks right.** Every change goes through the step's checks, and every change to sign-in, security or one company's data also gets your own read.

## The two free routes today

*As of 20 December 2026. Free models, offers and prices change every few weeks, and we update this section when they do. Check [OpenCode Zen](https://opencode.ai/docs/zen/) for today's free list before you start.*

These are the two ways to run a free coding agent to write your code (your worker's own model calls are separate: see [Getting an AI API for free](#getting-an-ai-api-for-free)): a free model hosted on the internet, or a model on your own laptop.

**Route 1: a free hosted model (easiest).**

1. Download OpenCode Desktop: <https://opencode.ai/desktop>
2. Open your fork's folder in it and type `/models`.
3. Choose **DeepSeek V4.1 Flash 1214 Free**. OpenCode lists it as free for a limited time, with zero retention and nothing used for training.
4. Give it the step's first prompt, as the step says.

Use it for learning and practice: most of this bootcamp's steps.

**Route 2: a local model (full privacy).** For a real client's code, or anything that must never leave your laptop:

1. Download Ollama: <https://ollama.com/download>
2. In a terminal, run `ollama run muse-glimmer-1.5`. The download is about 19 GB. When the chat prompt appears, type `/bye` to leave it; Ollama keeps running in the background.
3. In OpenCode, type `/models` and choose `ollama/muse-glimmer-1.5:30b`. OpenCode finds a running Ollama on its own.

Your code stays on your computer, and after the download it works without internet. It needs a strong computer: Ollama says a 32 GB Mac or a 24 GB graphics card. On a 16 GB laptop it won't run well, so use Route 1. It is also slower and weaker on long, multi-step work, so give it smaller pieces.

**Which to use.** Start with Route 1. Switch to Route 2 for private or client work. Stockroom's invoices are made up, so they are safe on Route 1. A real client's code and invoices are not, unless the client has approved the provider.

**How free compares with a paid model.** Claude Opus 5.6, the paid comparison, costs $4 per million input tokens and $20 per million output tokens ([Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing)). Published benchmark figures, higher is better:

| Benchmark | Claude Opus 5.6 (paid) | DeepSeek V4.1 Flash 1214 (free, hosted) | Muse Glimmer 1.5 (free, local) |
| --- | --- | --- | --- |
| Terminal-Bench 4.1 | 73.0 | 61.1 | 34.9 |
| Terminal-Bench Science 0.1 | 79.3 | 46.5 | 18.1 |
| OSWorld V2.1 | 89.9 | 83.3 | not compared |
| DeepSWE v1.1 | not compared | about 80.5 | 74.1 |

The first two Opus figures are from [Anthropic's launch page](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6), and the third is as [LLM Stats reports it](https://llm-stats.com/blog/research/claude-opus-5-6-sonnet-5-6-launch), from part of the OSWorld test set only. The DeepSeek figures were published with [DeepSeek's 14 December release](https://venturebeat.com/ai/deepseek-v4-1-flash-1214-arrives-as-open-weights-under-mit-license-with-autonomous-desktop-control/); the Glimmer figures are Meta's and [Artificial Analysis's](https://artificialanalysis.ai/models/muse-glimmer-1-5). Each vendor ran its own tests with its own settings, so read them as a rough guide. The paid model still leads on long, hard work, and the free hosted model comes close on much of it. Your own test matters more: give a new model a piece of a step you have already finished, and check its work with the step's checks.

## Set up your free AI agent safely

This applies whichever free agent you use.

1. **Let it read the rules.** OpenCode and Codex read `AGENTS.md` at the repo root, which is where this bootcamp's rules live. Open each session by asking the agent to read `AGENTS.md`, the step's `README.md` and your `NOTES.md`.
2. **Give it least access.** Set the agent's permissions so it asks before it runs commands or edits files, and never let it commit or push. You commit, tag and push in GitHub Desktop.
3. **Mind where your work goes.** A free hosted model may log or train on what you send it. Read its data policy, and never give it keys, passwords, connection strings, `.dev.vars` or a client's private data.
4. **Keep `NOTES.md` current.** Free models hit usage limits, and you will switch models mid-step. If `NOTES.md` holds the design, the decisions and the last error, any model can pick up the work in one read.

## The loop for every step

### 1. Specify

Read the step's `README.md` and the lessons it links. Ask the AI for a plan, not the work: what it will make, what it will touch and how you will check it. Write the agreed plan into `NOTES.md`.

An example plan prompt:

```text
Read the step-02 README and NOTES.md. Before writing code, explain where the turn limit, the cost cap and the time limit are checked in the loop, and what the run record must hold for each model call and tool call. Give me the plan, no code yet.
```

### 2. Build

One change at a time, with a check after each. When a check fails, paste the exact evidence back. Read every change that touches security, money, people's data or another company's data before you accept it, and ask the AI to explain a file before it edits one of these.

An example error prompt:

```text
npm test fails with: expected run to stop with reason 'cost_cap', got 'completed', in test/loop.spec.ts:41. Here is the exact output: [...]. Do not change the test. Fix the loop so the cost cap is checked before every model call.
```

### 3. Check

Run every check the step asks for, and check the result outside the model. A free model will often say a run "succeeded"; open the worker's run record and read each model call, tool call and its cost yourself. That record, not the model's summary, becomes your next instruction.

### 4. Improve, check and commit

These are steps 4 and 5 of the [Panaversity AI Method](panaversity-ai-method.md), and they work on free tools too:

1. A failed check means the step isn't done, whatever any grade says.
2. Ask the AI to grade the work out of 10 with evidence and improve it in rounds toward 9.5 (the [end-of-step prompt](panaversity-ai-method.md#a-prompt-for-the-end-of-each-step)). Expect more rounds on a free model.
3. At milestones, get a second AI's review, using Codex on ChatGPT's free plan, opened on the same folder and told to review only, or a different free model.
4. Do the milestone work your bootcamp requires, and end `NOTES.md` with your three [reflection](take-charge-of-your-own-learning.md#after-each-step-reflect) lines.
5. Read the diff in GitHub Desktop, then commit, tag and push it yourself.

## What free costs you

**What the free route can't do here.**

1. **The Claude-only parts.** The Claude Agent SDK (step 4) and Claude Managed Agents (step 5 on) need Claude. Without Claude credit, you build the same loop yourself on your free model, with the same limits and records, and say so in `NOTES.md`.
2. **Daily limits on free AI APIs.** You get only so many live runs a day. Run tests against recorded model answers, and save live runs for the end of a piece of work.
3. **Weaker tool use.** Free models choose and call tools less reliably than Claude, so expect more failed runs. The run record shows exactly where.
4. **Neon's Free plan.** Its storage limit keeps your sample data small, and you delete each step's branch once it is graded.
5. **Real payments.** Stripe stays in test mode.

**What it costs in time.** Most of this would disappear with a paid plan and a top model, which is why the $0 claim is honest only when it names its price in hours:

1. **Waiting or switching** when you hit a usage limit, and re-explaining the context each time.
2. **Out-of-date suggestions**, caught only because a check or the official docs disagreed.
3. **Mistakes that take several rounds** of pasted evidence, where a paid model might need one.
4. **Reading every change yourself**, because free-model output is never trusted on sight.
5. **Doing by hand** what a paid plan would do automatically.

Quratulain's rough estimate, from her own work rather than a benchmark: 30 to 40% more rounds on the hard steps.

**What free didn't cost her: correctness.** Every step she built for $0 still passed all its checks before she submitted it. The bar was the same; only the time to reach it was longer. That is her experience, not a promise: a beginner who skips the checks will get weaker work from a free model than from a paid one.

**When to pay.** If you have a few dollars, running the core steps on Claude is the closer match to the exam ([how](#getting-an-ai-api-for-free)). If a deadline is tight, one month of a paid coding agent would likely save a week. Panaversity does not provide AI subscriptions or credits: you choose, buy and manage your own.

## How to use `NOTES.md`

`NOTES.md` is a plain text file in each step's folder. It is your notebook for that step and the AI's memory of it. Free AI models forget everything when a chat ends or hits its usage limit, and you will often switch models, so anything that matters must be written in this file, not left in the chat.

**Where it lives.** One `NOTES.md` in each step's folder, for example `step-03-.../NOTES.md`. If it isn't there, create it. The bootcamp grades it, so its own required items (such as a link or your reflection) also go in it, where the step's submission checklist says.

**When you write in it.**

| When | What you write | Who writes it |
| --- | --- | --- |
| Before you ask the AI for anything | What you are building, how you'll know it's done, and what the AI may and may not do (the first three parts of the template below) | You. The AI can suggest, but you decide |
| After you agree a plan with the AI | The plan: the pieces, in order | The AI drafts it; you read and correct it |
| Each time something fails | What failed, the exact error or wrong figure, and what fixed it | The AI drafts it; you check it |
| When you skip something or do it by hand | What, why, and what you did instead | You |
| At the end of the step | Your three reflection lines | You, in your own words |

**How the AI uses it.** Start every new chat, and every switch to another model, with:

```text
Read NOTES.md in this step's folder before anything else. Tell me in three lines where we are and what the next piece is. Don't change any files yet.
```

When a piece is done, end with:

```text
Add to NOTES.md what we just did, anything that failed and how we fixed it, and the next piece. Show me the change before you save it.
```

**A template to copy.** Paste this at the top of the step's `NOTES.md` and fill in the first three parts yourself before the AI does any work:

```markdown
## Step NN plan

### What I'm building
One sentence, in the client's words.

### How I'll know it's done
- The checks that must pass (tests, figures that must match the source, things the app must do)
- What I'll keep as proof (test results, screenshots, the source rows)
- Grade target: 9.5 out of 10, but any failed check means not done

### What the AI may do
- Without asking: read files, edit files in this step's folder, run the checks
- Ask me first: install anything, change a database, publish anything, anything that costs money
- Never: commit or push, show or copy passwords and keys, touch another step's folder
- Stop and tell me if: a check fails twice in a row, or a change touches sign-in, money or another company's data

### The plan
The pieces, in order, and any decisions and why.

### Problems and fixes
Which model I used, what failed (the exact error or wrong figure), and what fixed it.

### Done by hand or skipped
What, why, and what I did instead.
```

## Checklist for each step

- [ ] I read the step's README and its lessons before asking for work.
- [ ] The plan is in `NOTES.md`, and the AI reads it back each session.
- [ ] I made one change at a time, with a check after each.
- [ ] I pasted exact evidence back and never let the AI change a check to pass.
- [ ] I checked the result outside the model, not just in its summary.
- [ ] I read every change that touches security, money or people's data.
- [ ] The step's checks and submission checklist pass.
- [ ] I graded and improved the work in rounds, with a second AI's review at milestones.
- [ ] Anything I did by hand or skipped is labelled in `NOTES.md`, with its free substitute and its limit.
- [ ] No keys, passwords or private data went to a model or into git.
- [ ] `NOTES.md` ends with my reflection, and I committed, tagged and pushed in GitHub Desktop.

## In this bootcamp

**Your free agent.** [OpenCode Desktop](https://opencode.ai/desktop) with a free model, hosted or local ([The two free routes today](#the-two-free-routes-today)), with [permissions](https://opencode.ai/docs/permissions/) set to ask before commands and edits, or Codex on ChatGPT's free plan. The step prompts are plain English, so you can give them to either as they are.

### Getting an AI API for free

**Claude is the default, not a rule.** The steps are written for Claude because CCDV-F is a Claude exam, but you may run the worker on another model. On a budget, run it on a free AI API from the table below:

- **Keep the design, swap the model.** The worker's loop, tools, budget, records and tests stay exactly as the step describes; only the model call changes. Where the step has an optional port to OpenAI or an open model, follow it.
- **Route through one place.** Send every model call through [Cloudflare AI Gateway](https://developers.cloudflare.com/ai-gateway/) (free), with a main free model and a backup, so a usage limit or a model that disappears doesn't stop you, and you can see every call and its cost.
- **Pick a model that can use tools.** The worker calls tools, so choose a free model whose provider page says it supports tool calling (also called function calling). Most of the providers below offer an OpenAI-compatible API, so the book's OpenAI ports are the easiest starting point.
- **Claude-only parts need a substitute.** The Claude Agent SDK (step 4) and Claude Managed Agents (step 5 on) run only Claude. Without Claude credit, build the same thing yourself: the agent loop on your free model inside your Worker, with the same identities, limits and records the step asks for. Say so in `NOTES.md`.
- **Don't pay for tests.** Run tests against recorded model answers where the step allows, so only live runs use your daily allowance.
- **Write down which model ran each step** in `NOTES.md`, and anything the free model did worse. The exam still tests Claude, so read the step's Claude version even when you build on another model.
- **Zero cost builds the engineering, not the Claude practice.** A worker on a free model counts fully for this bootcamp's grade, but it doesn't give you hands-on time with the Claude Agent SDK and Managed Agents, which CCDV-F tests. If you plan to sit CCDV-F, run at least steps 4 and 5 on Claude before you book, or build step 27's drills against the real Claude API. The $0 also doesn't cover the exam fee.

**If you have a few dollars,** running the core steps on Claude is the closer match to the exam. Make a workspace just for the bootcamp in the [Claude Console](https://platform.claude.com/), give it a monthly spending limit before step 1 (a budget alert is not a limit), use the cheapest Claude model while you build ([Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing)), and don't let a coding agent loop on live runs while it debugs. If you're building a startup, apply to [Anthropic's startup program](https://claude.com/programs/startups) for API credits.

| Free API | What it gives (as of late 2026) | Watch out for |
| --- | --- | --- |
| [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) | Cloudflare's own AI service: it runs open models (such as Llama) on Cloudflare's computers, and your Cloudflare account already includes it. Free up to 10,000 "neurons" a day; a neuron is Cloudflare's unit for measuring AI use, and a bigger model or a longer answer uses more of them | Smaller, open models, not Claude or GPT; when the day's allowance runs out, calls fail until it resets |
| [OpenRouter free models](https://openrouter.ai/collections/free-models) | 20 or more free models behind one key, no card, about 50 requests a day | The list of free models changes |
| [Google AI Studio (Gemini)](https://ai.google.dev/gemini-api/docs/pricing) | A free tier of Gemini models, with long context | Outside the EU and UK, Google may use free-tier prompts to train its models |
| [Groq](https://console.groq.com/docs/rate-limits) | Fast open models, around 1,000 requests a day | Open models only |
| [Cerebras](https://inference-docs.cerebras.ai/support/rate-limits) | Open models, around a million tokens a day | Open models only |
| [GitHub Models](https://docs.github.com/en/github-models) | Several well-known models with your GitHub account, a daily request limit | Small context and low daily limits |

Limits change often: check each provider's page before you rely on it. Never send real people's data, a client's data or keys to a free tier, and read its data policy first. The bootcamp's invoices are made-up data, so they are fine.

**Everything else is free.** Cloudflare and Neon on their free plans (delete each step's Neon branch once it is graded), and Stripe in test mode.

**Your checkers.** The step's tests and typecheck, the worker's own budget and audit records, and the sets of test questions the steps build. A free model will say a run "succeeded"; read the run's record and its spend yourself.

**Milestones.** Get a second AI's review and record the project defence at each milestone, as [SUBMITTING.md](../SUBMITTING.md) describes.

---

*Written by Quratulain Bilal and edited by Panaversity. Back to the [bootcamp README](../README.md).*
