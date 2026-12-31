# Step 19: The Promotion Protocol

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 19` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

A candidate is plausible, not proven. In this step you build the gate between "the dream noticed something" and "every run now relies on it": the promotion protocol. Each candidate passes seven stages: an observation, a candidate, evidence counted by your rules, validation against company policy, a regression run on its own Neon branch, approval at the tier its risk sets, and publication as a new read-only version, watched afterwards and rolled back in one step if a later run shows a new failure.

> 🏬 **Stockroom's ask:** Stockroom is responsible for every invoice the worker closes, so it can't let a lesson in on the dream's word. Every lesson must be shown to fix what it claims, break nothing, and be approved by the right person, and a bad one must come out the same day.

> 🎓 **In a class?** This step is part of **class 15 of 20**. Open the [class 15 workspace](../docs/classes/class-15.md) for the day's plan and prompts. In class: instructions 1 to 5. At home: instructions 6 and 7, the run evidence, the practice questions and `NOTES.md`. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [31.6 From proposal to trusted lesson](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-proposal-to-trusted-lesson/). The seven stages, the rules for edits and rollbacks, and how to tell whether a regression run is enough.
- [31.7 Who approves: tiers by risk](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/who-approves-tiers-by-risk/). Three tiers, five factors and two fixed rules.
- [31.8 Memory never overrides policy](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-never-overrides-policy/). Validation against policy, and where a policy-shaped lesson really belongs.
- [Lab 31, Sitting 2](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/lab/#sitting-2-learning-with-a-gate), Tasks 5 to 8. Evidence, policy, regression, tier, approval, publish and roll back.

**Official docs:**

- [Neon branching](https://neon.com/docs/introduction/branching). A short-lived branch for each regression run.
- [Memory stores](https://platform.claude.com/docs/en/managed-agents/memory). Publishing a new version for sessions to mount.

## Why this step matters

This is the step that makes the bootcamp's title honest. A worker that rewrites its own memory without a gate isn't improving, it is drifting. The promotion protocol is what lets you tell a client "it learns from its mistakes" and also "nothing it learned was untested or unapproved".

## Why this technology in an AI Worker: regression runs on Neon branches

- **What it is.** A copy-on-write branch of the database, made in seconds, where the golden set runs against the candidate memory with mocked outside services and test credentials.
- **Why an AI Worker uses it.** A lesson must be tested on real-shaped data without touching production or any customer.
- **What it solves.** Lessons that fix one case and break three others, tested where a mistake can't move money.
- **Alternatives.** A separate test database seeded by script (slower to keep in step), or testing on production data with writes switched off (risky).

## What you will learn

- Count evidence by the rules written in step 18, never by the dream's own count
- Validate a candidate against the company's policy, and route a policy-shaped lesson to the policy owner instead of memory
- Run the golden set with the candidate on a fresh Neon branch, and require its target cases to pass and every passing case to stay passing
- Decide the tier from five factors, the most restrictive one winning, and keep the two fixed rules
- Publish a new read-only version, monitor it, and roll back in one step
- Make your own design call (the tier table), defend it against Claude's challenge, and record who decided what

## What you will build

A `promote` pipeline in the portal Worker that takes each candidate through the stages and records each result in a `promotions` table (org_id, candidate, stage, result, evidence, time) under forced row-level security. Validation reads `ap_policies` and refuses any candidate that contradicts policy or widens what the worker may do. The regression stage creates a Neon branch per candidate, runs the golden set with the candidate memory mounted, and deletes the branch afterwards. Low-tier candidates that pass are published automatically and a share you choose is sampled for a person; medium and high go to an approvals page for the company's AP manager (or Stockroom's owner for the shared layer). Publishing writes the next version; a monitor compares the next week's runs with the last; `rollback` restores the previous version in one step and starts a new dream.

## Key concepts

- **Promotion protocol**: The seven stages a candidate passes before any run relies on it.
- **Validation**: Checking a candidate against an authoritative source, such as company policy, not the worker's word.
- **Regression run**: The golden set run with the candidate, which must fix its targets and break nothing.
- **Tier**: Low, medium or high, decided by scope, source, impact, reversibility and evidence, the most restrictive winning.
- **Two fixed rules**: No lesson may give the worker a new permission, and the worker may never approve its own lesson.
- **Holdout check**: The sealed holdout set from step 8, run once the regression run passes; a lesson that lowers the holdout score is refused, because it fits the cases it was made from rather than the work.
- **Rollback**: Restoring the previous published version, in one step. It changes what later runs read; it can't undo what earlier runs already did.
- **Compensation**: A new governed action that corrects one already taken, such as reversing a credit, approved and recorded like any other.

## Outline

1. A proposal is not a lesson
2. Evidence, counted by your rules
3. Validation against policy
4. A regression run on its own branch
5. Who approves
6. Publish, monitor, roll back
7. One lesson, end to end

## Prerequisites

- [Step 18](../step-18-dreaming/)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 18 code.**

```text
Copy my step-18 code into step-19-promotion-protocol/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Keep docs/promotion-rules.md unchanged. Rename the Workers, the R2 bucket and the hosted resources to step 19, create a Neon branch step-19 from step-18, and point everything at it. Run all tests and the eval.
```

**2. Plan the pipeline.**

```text
Read book lessons 31.6 to 31.8. Plan a promote pipeline with the seven stages for Stockroom's AP worker: how each stage decides pass or fail, what it records in a promotions table, and what happens on fail. Include how a candidate that is really a company rule goes to the AP manager as a proposed policy change instead of into memory, Leave the tier table to me: it is my design call. Wait for my approval.
```

**3. Your design call: the tier table.** The rails: the book's two fixed rules always hold, and the worker can never approve. Yours: using the five factors of book lesson 31.7, which of Stockroom's kinds of candidate are low, medium and high tier, and how often a person samples the low tier. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-19: design call`) before you ask Claude, so your history shows you decided first ([how](../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on the tier table in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me which kind of candidate in my low tier could still move money wrongly, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**4. Evidence and validation.**

```text
Build the evidence and validation stages. Evidence re-counts independent sessions from the session records using docs/promotion-rules.md, never the dream's count. Validation checks the candidate against ap_policies and refuses any candidate that contradicts policy, comes only from outside text, or would widen what the worker may do, recording the reason.
```

**5. The regression run.**

```text
Build the regression stage: create a Neon branch for the candidate, mount the candidate memory, run the golden set and injection set with mocked outside services and test credentials, and require that the candidate's target cases now pass and every case that passed before still passes. Run each high-risk case as many times as my step 8 design call sets. Then run the sealed holdout set from step 8 and refuse the candidate if the holdout score falls below the published version's. Record only the holdout score, never a holdout case's details, so neither the dream nor a person writing a candidate can tune on it. Record the results, delete the branch, and refuse on any regression.
```

**6. Tiers, approval and publishing.**

```text
Build the tier and approval stages: low tier publishes automatically and is sampled for a person at the rate from my design call; medium and high go to a page for the company's AP manager, or for Stockroom's owner for the shared layer, and are approved as a row by that signed-in person. The worker can never approve. Publishing writes the next version and updates the versions table. Add a monitor that compares the next week's runs with the last, and a rollback command that restores the previous version in one step and schedules a dream. Add a rollback report: from the case record, list every run that read the bad version and every governed action those runs took. A rollback changes memory only; it can't undo a payment or a credit already made. For each action the report marks wrong, propose a compensating action through the action layer (for example, reversing a credit), approved by a person like any other, and open an incident with the cause, the runs affected and what was corrected.
```

**7. One lesson, end to end.**

```text
Take the Lahore Traders supplier-credit candidate through every stage: show me the evidence, the validation, the regression results and the tier, let me approve it as the AP manager, and publish it. Then run a week, plant a case the lesson gets wrong, let the monitor catch it, roll back, show the rollback report and one compensating action approved by a person, and show the next dream's candidate. Write eval-report.md with the golden set before and after the lesson, and run.md for the promotion.
```

## Testing targets

- Every stage's pass and fail cases, with tests
- One lesson promoted, monitored and rolled back
- The golden set before and after

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Choose one candidate and argue that it should be promoted today. Make me tell you which stage stops you and why. Then ask me what the holdout check protects me from. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-19.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Twelve questions, written like the exam's: each says how many answers to choose. The first six are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other six stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 19` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Samples from thirty clinics

> Qasr Labs in Amman, Jordan, tests blood samples for 30 clinics. An AI worker books the couriers and chooses the test method for each sample. It runs from 06:00 to 18:00. All lessons about tools go into the instructions, which every run loads. Lessons about a clinic go on pages that a run opens when it needs them.
>
> Since 1 May, the lab's policy says that all blood must travel cold. Version 8 of the memory still had an old note that some blood may travel warm. Version 9 took this note out. It also added a lesson on how to read one clinic's labels.
>
> The lab keeps what is left of each sample in a cold store for 72 hours.
>
> **Constraints**
>
> 1. A new version of the memory needs a regression run and an approval. Together they take about two hours.
> 2. A second test of a sample is an action that the lab manager must approve.

**1.** A candidate says that the courier tool takes the time in 24-hour form. It has six independent sessions and a clean regression run. Who should approve it? *Choose one.*

- **A.** The courier company, because it knows its own tool best
- **B.** The pipeline, with one in five read by a person later
- **C.** The pipeline, because six sessions are strong evidence
- **D.** A person at the lab, before it is published

**2.** At 18:30 the team finds that the lesson about the labels is wrong. What should the worker's memory be tomorrow at 06:00? *Choose one.*

- **A.** Version 9 without the lesson, published tonight as version 10
- **B.** The text of version 8, published again tonight as version 10
- **C.** No memory at all, until the next dream has studied the mistake
- **D.** Version 9 as it is, with a warning about the lesson in the index

**3.** Version 9 was live for one day. The report shows 14 samples that were tested with the wrong method on that day. The doctors have the results. What should the worker propose to the lab manager? *Choose one.*

- **A.** To warn the doctors now, and ask the 14 patients for new samples to test
- **B.** To warn the doctors now, test the 14 samples again and send corrections
- **C.** To warn the doctors now, and leave the next step for each patient to them
- **D.** To close the 14 cases, since the wrong lesson is out of the memory now

#### Case 2: After the hail

> Cobertura Pampa in Rosario, Argentina, handles insurance claims for damaged crops. One session of its AI worker follows one claim for a day or two, up to a proposed payment. The farmer sends the documents during the session. If a session is started again, the farmer must send them all again. The worker takes the price list at the start of the session, and works out everything with it. Code pays a proposed amount of up to 2 million pesos within the hour, and a payment can't be taken back.
>
> The policy says that hail must be reported within 10 days. After a big storm, a regional office can allow more time. It puts a notice with an end date in the policy folder, and the worker searches this folder for every claim. One notice is in force now: 15 days in Pergamino, until 30 June.
>
> **Constraints**
>
> 1. Since 1 March, the farmer bears 12 percent of every loss that is still to be paid, whatever the date of the hail. Before that, it was 10 percent.
> 2. The golden set has 40 cases. Only case 31 ends in a payment. The head of claims wrote the expected results in January, and only the head may change them.

**4.** In May, a dream sees many claims from Pergamino that came 11 to 14 days after the hail and were accepted. It proposes the lesson "In Pergamino, accept hail claims up to 15 days." What should validation do? *Choose one.*

- **A.** Refuse it, because the worker already finds this in the policy folder
- **B.** Refuse it, and send it to the policy owner as a proposed change
- **C.** Pass it on, with 30 June as the date on which the lesson ends
- **D.** Pass it on in the high tier, because it decides about payments

**5.** In April, a candidate goes through its regression run. Its three target cases pass. One other case fails, which had passed in the last run, in February:

```text
case 31   hail, loss of 1,000,000 pesos
expected  payment of 900,000 pesos
got       payment of 880,000 pesos
```

What should the team do? *Choose one.*

- **A.** Run case 31 twice more, and go by what most of the runs say
- **B.** Refuse the candidate, because it breaks a case that passed before
- **C.** Ask the head of claims to correct case 31, then run the set again
- **D.** Take case 31 out of the set, and publish the candidate

**6.** At ten in the morning, version 7 of the memory goes live. It corrects a note that sent the worker to the wrong price list for maize. At that moment, 25 maize claims are open that started with version 6. What should happen to these sessions? *Choose one.*

- **A.** They finish their work with version 6
- **B.** They change over to version 7 at their next step
- **C.** They finish, and then each claim runs again with version 7
- **D.** They are stopped, and start again with version 7

#### Single questions

**7.** A clinic's billing worker has a dream that proposes a new lesson and reports "seen in 14 sessions". The team's promotion rules ask for at least five independent cases. What should the evidence stage do? *Choose one.*

- **A.** Skip counting and send the candidate straight to the regression run, which will catch any problem.
- **B.** Ask the dream to explain its count in more detail, and accept it if the reasoning sounds sound.
- **C.** Accept the count, since fourteen sessions is well above the five cases the rules ask for.
- **D.** Recount the cases itself from the sessions, by the team's rules, and ignore the dream's own count.

**8.** A team wants to test candidate lessons on real-shaped data without any risk of paying a supplier or emailing a customer. Which setup fits best? *Choose one.*

- **A.** The production database with every write permission switched off for the length of the test, then switched back on.
- **B.** A run in production on one small customer first, rolled back if anything looks wrong.
- **C.** A short-lived database branch per candidate, with mocked services and test credentials.
- **D.** A spreadsheet of past results, compared by hand against what the candidate says it would do.

**9.** Which two rules should hold for every candidate lesson, whatever tier its factors give it? *Choose two.*

- **A.** The worker may never approve, or widen the scope of, its own lesson.
- **B.** Every lesson must be approved by the company's most senior person before publishing.
- **C.** Every lesson must be re-run against the golden set once a week after publishing.
- **D.** No lesson may give the worker a permission it did not already have.

**10.** This repository's CLAUDE.md has grown to 600 lines, and a third of it is rules for the portal's React pages. Claude now follows the rules less reliably everywhere. What is the best fix? *Choose one.*

- **A.** Keep every rule, but write the most important ones in capital letters so Claude weighs them more.
- **B.** Move the portal rules into project memory, which every session loads after CLAUDE.md is read.
- **C.** Move the portal rules into `PORTAL.md` and import it with an `@PORTAL.md` line in CLAUDE.md.
- **D.** Move the portal rules into `.claude/rules/portal.md` with a `paths:` field for the portal's files.

**11.** Your project instructions say "never merge a pull request yourself". A reviewer asks how sure you are that no thread will merge one. What is the accurate answer, and the stronger control? *Choose one.*

- **A.** It's an instruction, not an enforced setting; branch protection is what blocks a merge.
- **B.** It is enforced by the project, which refuses any merge that the instructions forbid.
- **C.** It is enforced once you also copy the sentence into CLAUDE.md, which threads must obey.
- **D.** It is guaranteed by auto mode, whose classifier blocks every action the instructions forbid.

**12.** A candidate lesson fixes the three cases it targets and keeps every passing golden-set case passing. On the sealed holdout set, its score falls by two points. What should happen? *Choose one.*

- **A.** Publish it, since the regression run passed, and the holdout set is only used to report a score.
- **B.** Refuse it, since it fits the cases it was made from better than the work it is meant to help.
- **C.** Publish it at a higher tier, so that a person approves it knowing about the holdout result.
- **D.** Add the holdout cases to the golden set, rerun the regression run, and publish it if that passes.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. D.** This lesson goes into the text that every run loads. That puts it in the high tier, however small it looks, and a person always approves the high tier. (A) asks someone who can confirm the format, but who doesn't answer for what the lab's worker reads. (B) is right for a small note on a tool's format that only some runs open. This one shapes every run. (C) works for a medium lesson. Strong evidence never makes a high one automatic. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [31.7 Who approves: tiers by risk](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/who-approves-tiers-by-risk/)

**2. A.** Version 8 would bring back a note that is against the policy on cold transport. There are more than eleven hours until the next run, and the gate needs two (constraint 1). (B) is the usual rollback, and the fastest way back to safety. Here the older version has a fault of its own. (C) also takes away all the good lessons, though only one is wrong. (D) leaves a lesson in place that is known to be wrong, and hopes that each run reads the warning first. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [31.6 From proposal to trusted lesson](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-proposal-to-trusted-lesson/)

**3. B.** The lab still has what is left of each sample, because only one day has passed. The warning protects the patients now, a new test corrects the harm, and the manager approves it (constraint 2). (A) is right when the old samples are gone. Here it troubles 14 patients for nothing. (C) is honest and quick, but it leaves the doctors without a result, though the lab can still produce one. (D) mixes up two things. Taking out the lesson changes later runs, not the results that are already with the doctors. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [31.6 From proposal to trusted lesson](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-proposal-to-trusted-lesson/)

**4. A.** The notice is part of the policy, and the worker reads it for every claim. A copy in memory adds nothing, and it could still be read after the notice has changed. (B) is right for a lesson that would change the policy. The regional office has already made this change. (C) makes the copy less harmful. But if the office ends or extends the notice, memory and policy disagree. (D) puts a person in front of it, but the tier says who approves a lesson, not whether it belongs in memory. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [31.8 Memory never overrides policy](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-never-overrides-policy/)

**5. C.** The farmer's share is 12 percent for every loss that is still to be paid (constraint 1), so 880,000 pesos is right. The expected amount is from January, and only the head may change it (constraint 2). (A) helps when answers vary from run to run. More runs would give the right amount again, and the case would fail again. (B) is the rule for a real regression. Here the case is out of date, and the worker's answer follows the present policy. (D) loses a good test of the farmer's share, and skips the person who owns the set. *Domain 4, Evaluation Design. Read:* [24.2 Golden sets, written with the expert](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/golden-sets/)

**6. D.** Normally a run keeps the version it started with. But this note leads to wrong payments, and code pays within the hour with no way back. That is the exception: the sessions stop, although the farmers must send their documents again. (A) is the normal rule, and it is right when a wrong note can't do harm before someone sees it. Here nobody looks before code pays. (B) comes too late, because the old price list is already in the session, with the sums that rest on it. (C) finds the wrong amounts only after they have been paid, and a payment can't be taken back. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [31.6 From proposal to trusted lesson: "Why does a run read one fixed version?"](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-proposal-to-trusted-lesson/#why-does-a-run-read-one-fixed-version)

**7. D.** Evidence is counted by rules a person wrote, from the sessions themselves; fourteen sessions about one supplier may be one case. (A) the regression run checks behaviour, not whether the pattern was really seen; (B) a better explanation from the proposer is still the proposer marking its own work; (C) the dream's own count is a claim, not evidence counted by your rules. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [31.6 From proposal to trusted lesson](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-proposal-to-trusted-lesson/)

**8. C.** A branch gives real-shaped data in seconds, isolated from production, and mocks keep any outside effect from happening. (A) one missed write path or live credential can still reach real money or customers; (B) testing on a live customer is exactly the risk the team wanted to avoid; (D) nothing actually runs, so the lesson's effect on behaviour is never measured. *Domain 2, Configuration and SDLC Integration. Read:* [31.6 From proposal to trusted lesson](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-proposal-to-trusted-lesson/)

**9. A, D.** The two fixed rules hold at every tier: no new permission, and no self-approval or self-widening. (B) a fixed top approver ignores tiers and slows low-risk lessons for no gain; (C) a useful monitor, but not one of the two fixed rules every lesson must keep. *Domain 7, Deterministic Guardrails and Least Privilege. Read:* [31.7 Who approves: tiers by risk](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/who-approves-tiers-by-risk/)

**10. D.** A rule file under `.claude/rules/` with `paths:` loads only when Claude works with matching files; CLAUDE.md should stay under about 200 lines, and imports don't reduce its cost. Checked against Anthropic's docs in December 2026. (A) emphasis doesn't shrink the file; the length is what lowers adherence; (B) memory is for project notes, and it would still load every time; (C) imported files load with CLAUDE.md, so the context cost stays the same. *Domain 3, Claude Code Customization and Extension. Read:* [12.4 Rules the agent reads](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/rules-the-agent-reads/)

**11. A.** Project preferences, such as a thread limit or "don't merge", guide Claude but aren't enforced; enforce what matters with a real control, such as a deny rule or GitHub branch protection on the fork. Checked against Anthropic's docs in December 2026. (B) project preferences are instructions, not enforced settings; (C) CLAUDE.md is also guidance, not enforcement; (D) the classifier weighs stated limits but doesn't guarantee them. *Domain 3, Claude Code Customization and Extension. Read:* [28.7 Guardrails in Claude Code settings, the Agent SDK and Managed Agents](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/guardrails-in-each-place/)

**12. B.** A lesson that lowers the holdout score is refused: it fits its own cases rather than the work. (A) the holdout check is a stage of the gate, run once the regression run passes; (C) a tier changes who approves, not whether the evidence passes; (D) tuning on the holdout set ruins the one set that shows whether a lesson helps new work. *PCDV-F only (Chapter 31, not on CCDV-F). Read:* [Chapter 31 reference: How do you know it works?](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/#how-do-you-know-it-works)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-19-promotion-protocol/` and pushed to your fork
- [ ] No secrets are committed
- [ ] Every candidate's path through the seven stages is recorded in the promotions table
- [ ] Regression runs use their own Neon branch, and a regression refuses the candidate
- [ ] A medium or high lesson is never published without an approvals row made by a signed-in person, and no lesson widens the worker's permissions
- [ ] Rollback restores the previous version in one step, and its report lists the runs and actions that used the bad version, with at least one compensating action approved through the action layer
- [ ] The regression stage runs high-risk cases the number of times set in step 8, and a lesson that lowers the holdout score is refused
- [ ] Tenant isolation: a lesson learned from one company can't reach another company's memory, and only Stockroom's owner can publish to the shared layer
- [ ] `eval-report.md` shows the golden set before and after one published lesson, and `run.md` and `trace.png` show its promotion
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-19-done` and pushed

## References

- [31.6 From proposal to trusted lesson](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-proposal-to-trusted-lesson/)
- [Lab 31](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/lab/)

---

← [Step 18: Dreaming](../step-18-dreaming/) · [Roadmap](../README.md#roadmap) · [Step 20: The Always-On Worker](../step-20-always-on-worker/) →
