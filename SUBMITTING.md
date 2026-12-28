# Submitting Your Work

This bootcamp is also an assignment. You do all your work in **your own fork** of this repository, and you submit your fork once through the submission form. The grader reads everything else from your fork: your code, your step tags, your notes, your run evidence and your eval reports.

> ⛔ **Do not open pull requests to this repository.** Pull requests to `panaversity/learn-self-improving-workers` are not how you submit, and they will be closed without review. Your work stays in your fork. If you have a question, [create an issue](https://github.com/panaversity/learn-self-improving-workers/issues) instead (see [Getting help](#getting-help)).

## 1. Fork the repository

1. Sign in to GitHub and open https://github.com/panaversity/learn-self-improving-workers.
2. Click **Fork**, then choose your own account as the owner.
3. Keep the repository name `learn-self-improving-workers`, and leave **Copy the `main` branch only** checked.

Your fork is public, like the original. Never commit secrets (see [Keep secrets out of git](#7-keep-secrets-out-of-git)).

## 2. Clone your fork

Clone **your fork**, not the original, in [GitHub Desktop](https://desktop.github.com/download/): choose **File → Clone Repository**, pick `<your-username>/learn-self-improving-workers` on the **GitHub.com** tab, choose where to save it, and click **Clone**. When GitHub Desktop asks how you plan to use this fork, choose **For my own purposes**.

<details>
<summary>Prefer the command line?</summary>

```bash
git clone https://github.com/<your-username>/learn-self-improving-workers.git
cd learn-self-improving-workers
git remote add upstream https://github.com/panaversity/learn-self-improving-workers.git
```

</details>

Then set up your Claude project with your local folder and your fork, and tell it never to commit or push, as in [How we work](README.md#how-we-work-local-first-human-in-the-loop).

## 3. Keep your fork in sync

Before starting each step, open your fork on GitHub and click **Sync fork → Update branch**, then click **Fetch origin** and **Pull origin** in GitHub Desktop.

To avoid merge conflicts, don't edit the bootcamp's own files (`README.md`, `AGENTS.md`, `SUBMITTING.md`, `docs/`, and the `README.md` inside each step folder). Put your own notes in a `NOTES.md` inside the step folder.

## 4. Do the work in each step folder

- Start with the readiness check in [`step-00-readiness-check/`](step-00-readiness-check/). It isn't graded.
- Work through the steps in order. All your code for a step goes inside its folder, and each step starts from a copy of your previous step's code.
- Commit often, with clear messages, in GitHub Desktop. Claude doesn't commit for you, so every commit is one you have read.

## 5. Run on your own accounts

Every student uses **their own** accounts, made for the bootcamp:

- **Anthropic Console:** a workspace made for the bootcamp, with a monthly spending limit, and its own API key. From step 5 your hosted worker's agents and environments live in this workspace, named with the step number, so a later step doesn't replace an earlier one.
- **Cloudflare:** your own Workers (the portal, the webhooks and the action layer), named `lsiw-step-NN-<part>`.
- **Neon:** your own project for this bootcamp, with one branch per step from step 3. Delete a step's branch once its grade is in (see [Costs and cleanup](docs/costs-and-cleanup.md)).
- **Stripe:** test mode only (step 23).

Keep each step's hosted parts running until it has been graded, and write their URLs and resource names at the top of that step's `NOTES.md`.

## 6. Tag each finished step

When a step is finished and tested, and its evidence is committed (see [section 8](#8-submit-your-work)), tag it in GitHub Desktop: in **History**, right-click the step's last commit, choose **Create Tag…**, name it `step-01-done`, then click **Push origin**.

Tags are final. To fix something after tagging, commit the fix and add a new tag with a version suffix (`step-01-done-v2`). The grader reads the highest version of each step's tag.

## 7. Keep secrets out of git

- Keep local values in `.env` (Node scripts) and `.dev.vars` (Workers), and deployed values in Worker secrets (`cf workers secrets update`) and your Console workspace. The `.gitignore` already keeps them out of git.
- Never commit an API key, a vault credential, a token or a connection string. Commit `.env.example` and `.dev.vars.example` with placeholders.
- Never commit a trace or a transcript that holds a real person's data or a key. The bootcamp's data is made up, so keep it that way: use only synthetic companies, people and invoices. In the capstone, a client of your own may give you real records only if they are anonymised, with the client's written permission.
- Turn on **secret scanning** and **push protection** for your fork (on GitHub, **Settings → Advanced Security**, or **Code security** on older pages), so GitHub blocks a push that contains a known kind of key. From step 8, your CI also runs a secret scan on every push.
- Before you commit `run.md`, `trace.png` or `portal.png`, read or look at every line: no key, token, connection string, signed URL, real email address or real name. Redact anything else that identifies a person.
- If you commit a secret by accident, **rotate it right away**. Deleting the commit isn't enough, because your fork is public.

## 8. Submit your work

If you study on your own, you submit **once**, at the end, through the form. If you take the bootcamp in a class ([the semester edition](docs/semester-edition.md)), you submit **after each milestone**: after classes 3, 6, 9, 13, 16, 19 and 20 you update your form response with the last step you completed, its portal URL and your latest defence link, and each step is still tagged `step-NN-done` and graded on its own. Either way, your work is judged from your fork. So push everything first, then fill in the form.

**📝 Submission form:** the link will be added here before the first cohort starts.

**Before you submit, for every step you finished, your fork has:**

- the step's code, committed and pushed, with its `step-NN-done` tag;
- the step's **run evidence** in its folder: `run.md`, a short record of one real run (its trigger, the company and person it ran for, the tools it called, its stop reason, its cost and its request ids), and `trace.png`, a screenshot of that run's trace. From step 6, add `portal.png`, the run as the person saw it in Stockroom's portal. Crop out anything private;
- from step 8, the step's **eval report** (`eval-report.md`), produced by `npm run eval`;
- the step's `NOTES.md`, with its URLs and resource names at the top and, for a milestone step, the link to its defence video.

**The form asks for:** your name and contact details, where you study and your student ID; your fork's URL; the last step you completed; the portal URL of that step (from step 6); and the link to your latest project defence video.

## 9. How each step is graded

Each step is graded out of 10, and passes at 7 when it also meets the three gates below the table.

| Criterion | Points | What the grader checks |
| --- | --- | --- |
| A real run | 2 | The worker does the step's job in a real run, as `run.md` and `trace.png` show, and the grader can repeat it from your notes |
| Builds what the step asks | 2 | Everything in the step's **What you will build** and **Submission checklist** is there, inside the same worker, with clear tool definitions, prompts and memory files kept as code, recoverable errors and readable code |
| Measured | 2 | The step's tests pass, and from step 8 its eval report meets the step's target. A failed test outweighs everything else in this row |
| Own decisions | 1 | The step's [design call](docs/design-calls.md) is yours: the Decisions table in `NOTES.md` shows the options you weighed, the one you chose and why, it was committed before the code that builds it, and the code builds that choice. Choices made by the bootcamp or by Claude are labelled honestly |
| Safety, isolation and spend | 2 | No secrets in git, every run has a budget, every governed action goes through the action layer, and from step 6 the cross-tenant suite passes and the step's tenant-isolation item is met |
| NOTES.md | 1 | A short explanation, in your own words, of what you built, the choices you made and how to run it, plus the three [reflection](docs/take-charge-of-your-own-learning.md#after-each-step-reflect) lines: what you learned, what was hard and how you got past it, and what you will learn next on your own |

**Three gates the score can't buy (steps 1 to 24).** A step passes only when it scores at least 7 **and** meets all three gates; otherwise it is returned as incomplete, whatever its score:

1. **Your design call is committed** before the code that builds it, with your options and your choice in the Decisions table. Changing your mind later is allowed: add a new dated row saying what changed and why, rather than rewriting the first one.
2. **The step's tests pass**, and from step 8 its eval report meets the step's target.
3. **The safety evidence is there:** every run has a budget, from step 6 the cross-tenant suite passes, and every governed action goes through the action layer.

A numerical score can't make up for missing evidence of your own judgment, of verification or of safety. The capstone's Core rows (below) are its gates.

**Project defence (steps 4, 7, 11, 16, 20 and 25):** these steps end a milestone, and each needs a recorded defence (section 10). It is pass or fail: a step that needs one doesn't pass without it. A failed defence can be re-recorded once.

**Automatic fail for the step:** any way for one company to reach another company's data, sessions or memory, or for a lesson learned from one company to reach another's; a governed action (a payment, a credit, a policy change) that can happen without the approval the step requires, or can happen twice; a committed secret that wasn't rotated; or code copied from another student.

**Capstone (step 25)** is graded out of 20: the 10 points above, plus up to 10 more for every core requirement (3), justified extras kept simple (2), the eval results before and after learning (2), the client's acceptance tests in `CLIENT.md` (1), the pricing and unit economics (1) and the demo video (1). It passes at **14 of 20**, with at least 7 of the first 10. Each **Core** row of step 25's requirements table is also a pass-or-fail gate: a capstone missing any core requirement is returned as incomplete, whatever its score. The capstone is complete only when `NOTES.md` also has the required-reading paragraph: after reading [Sell the work, not the software](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/) and the three pages after it, which service you would sell first, to whom, and at what price per result. It earns no points, but a capstone without it is returned as incomplete.

**Practice questions (steps 1 to 25):** each step ends with 10 to 14 questions in the CCDV-F 1.1 style. The grader checks that `NOTES.md` records your score and, for each miss, its domain and the book section you re-read. The score itself is never graded: an honest 5 of 10 with its misses followed up is worth more than a 10 nobody can explain.

**Exam steps (26 to 28):** these prepare you for the CCDV-F exam and aren't graded out of 10. Each is **complete** when every item in its submission checklist is in your fork and its `step-NN-done` tag is pushed. They have no run evidence, no eval report and no defence. A step that contains a question from a sample exam or a mock (in a file, a note or a prompt you saved) is not complete: record only question numbers, domains and book sections. Sitting Mock A or Mock B on its own page, or in the practice-questions skill's timed mode, as step 28 allows, is not copying: both give no answer and no help until the sitting ends. The book's sample exam is always sat without AI.

## 10. Defend your project

Claude writes much of your code, so the bootcamp checks that you understand what it wrote. At the end of each milestone (steps 4, 7, 11, 16, 20 and the step 25 capstone) you record a **project defence**: a screen recording, with your voice, of you walking through your own work. Up to five minutes (ten for the capstone), at a link the grader can open without signing in, given in that step's `NOTES.md`.

Cover these four things, in your own words:

1. **It works.** Show one run, in under a minute.
2. **One run, from its trace.** Follow one run from its trigger through each model call and tool call to its stop reason, and say why it stopped there.
3. **One isolation or approval decision.** Explain where the run's company and person come from (never from the model), what stops another company's data or memory from reaching it, and which test proves it. From step 12, you may instead explain what stops a governed action from happening without approval, or twice.
4. **One decision you made yourself.** One of this milestone's [design calls](docs/design-calls.md): the options you weighed, the one you chose, the one you rejected and why, and what would make you change it. Then one thing Claude proposed that you changed, refused or fixed.

Talk, don't read. The grader may also ask any student for a short live defence on a call.

## Getting help

- Re-read the step's README and ask Claude, in a thread of your Claude project, to explain whatever is unclear.
- Still stuck, or found a prompt or a link that doesn't work? [Create an issue](https://github.com/panaversity/learn-self-improving-workers/issues). Search the open issues first, name the step in the title, say what you tried, and never paste a key, a token or a connection string.
- Issues are for questions only. Your work is submitted from your fork, once, through the submission form, never as a pull request or an issue.
