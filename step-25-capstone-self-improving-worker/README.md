# Step 25: Capstone: A Self-Improving Worker, Sold as Work

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 25` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

This is the bootcamp's final project. You build a new self-improving AI Worker, from a brief rather than ready-made prompts, for a job you choose, and you sell what it does as finished work. You decide the problem, the outcome a client pays for, the parts of the stack it really needs and the evidence that it is safe, measured and getting better. You start from a new folder and a new Neon project or branch, and you may reuse your own code from steps 1 to 24.

> 🏬 **Stockroom's ask:** The AP desk is selling. Stockroom now wants its next desk, or, if you bring your own client, that client wants theirs. Either way, the client pays for outcomes, so show them a worker that does the job, learns from its mistakes under a gate, and earns a margin.

> 🎓 **In a class?** This step is part of **class 19 of 20** (two meetings). Open the [class 19 workspace](../docs/classes/class-19.md) for the day's plan and prompts. In class: instructions 1 and 2 in meeting 1, and instruction 3 started in meeting 2. At home: the rest of instruction 3, instructions 4 to 6, the run evidence, the practice questions and `NOTES.md`. Record defence 6 at home, then submit milestone 6. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Choose your job

Pick one, and write your choice and why at the top of `CLIENT.md`:

- **Stockroom's next desk** (the default): collections for its customers' unpaid customer invoices, purchase-order follow-up with late suppliers, or month-end reconciliation of payments to bank lines.
- **An AI-native services vertical** from the kinds Y Combinator has asked founders to build ([Requests for Startups](https://www.ycombinator.com/rfs)): accounting, tax or audit preparation; insurance brokerage paperwork; compliance evidence collection; or healthcare administration such as prior authorisations. Use made-up data only, and never real health or personal data.
- **Your own client**, with their written permission, working only on made-up or anonymised data.

## Learn first

Re-read the lessons behind the parts you use, and these:

- [31.10 Build it in order, and count the cost](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/build-it-in-order-and-count-the-cost/). Build in the six steps' order, and dream last.
- [31.11 From agent to AI worker](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/from-agent-to-ai-worker/). The job definition and the three governed records.
- [31.12 What can go wrong](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/what-can-go-wrong/). Your risk list.
- [Chapter 31 reference](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/). The reference stack, and how to test the whole design.
- [From Skills to Income](https://agentfactory.panaversity.org/from-skills-to-income/overview/) and [Selling the work](../docs/selling-the-work.md).
- [Automating Repeatable Processes with AI](https://agentfactory.panaversity.org/automating-repeatable-processes/overview/), a case study for FDEs and AI-native startup founders. Read it before you hand the worker to a client. Its playbook and [starter templates](https://agentfactory.panaversity.org/automating-repeatable-processes/starter-templates/) (`gate-policy.md`, `evaluation.md`) cover the process around your worker: who approves what, and when a gate may relax.

## Why this step matters

Clients and investors don't hire you for a tutorial you followed. They hire you for a worker you designed for a problem you understood, with numbers that show it works and a price that shows it pays. This capstone is that portfolio piece, and a rehearsal for the company you may start.

## What you will build

A complete, deployed self-improving AI Worker for your chosen job, built from the core below plus at least two extras you justify for your client.

| Requirement | Core or extra | What it means | Bootcamp steps |
| --- | --- | --- | --- |
| A verified loop with a budget | Core | Every run stops by itself within turns, time and dollars, with a trace and a run record | 1, 2 |
| Governed reads through a connector | Core | The worker reads the client's records through an MCP server with tenant-scoped, read-only tools | 3 |
| A hosted worker, as reviewed files | Core | The agent, environment and policies are files applied with a plan and a lock file | 5 |
| One session, one person, one company | Core | Three identities, vaults chosen by the server, and a session matrix that passes | 6 |
| Triggers with nobody there | Core | A schedule or webhook, deduplicated, with an outer loop that checks the result | 7 |
| A golden set and a checked judge | Core | At least 40 cases you confirmed, failures named by cause, in CI | 8 |
| Output a program can trust | Core | A schema, validated in code, with evidence checked against the data | 9 |
| Governed actions | Core | Every outside action goes through an action layer with idempotency, approvals as rows, layered guardrails and an injection set | 12, 13 |
| Versioned, read-only memory | Core | Per company, mounted read-only, scratch per run, with a flag tool | 17 |
| Dreaming and the promotion protocol | Core | Candidates with evidence, validation, a regression run on a Neon branch, tiers, approval and rollback | 18, 19 |
| Priced by the outcome | Core | A defined billable outcome, metered from the record, in Stripe test mode, with a margin per company | 23 |
| Long runs | Extra | A progress file and context editing, measured on a long golden set | 10 |
| A Workflow around the agent | Extra | Rules and fixed steps in a Workflow, the agent only for judgement | 11 |
| Model routing and a release gate | Extra | A model per part, chosen by measurement, released to a canary first | 14 |
| Files in | Extra | Documents read into validated records, unsure fields sent to a person | 15 |
| Faults survived | Extra | A fault drill that ends every case in one known state, and a runbook | 16 |
| Always on | Extra | An inbox per company, a lease per case, timers and answers as events | 20 |
| A review desk | Extra | A sampled human review of finished work, with corrections fed to the dream | 21 |
| Service levels | Extra | Written service levels measured from the case record, with alerts and a status page | 22 |
| A second company's pilot | Extra | A company onboarded by data, with its own golden set and a pilot report | 24 |
| A port | Extra | The same worker, or one part of it, on OpenAI or an open model, with what changed | 1, 4 |

Your capstone folder also holds:

- `CLIENT.md`: the client, the job, the outcome they pay for, and their acceptance tests (at least five, each pass or fail)
- `JOB.md`: the job definition, with what enforces each line
- `ARCHITECTURE.md`: a diagram and one paragraph per part, with why each extra was worth its cost
- `PRICING.md`: the billable outcome, the price, the margin per company and what you credit when the worker is wrong
- `eval-report.md`: the golden set before learning and after at least one promoted lesson
- `HANDOVER.md`: how to run, release, roll back and pause the worker, for the person who takes it over
- A demo video of up to three minutes, for the client

## Prerequisites

- [Step 24](../step-24-pilot-for-a-new-company/), or at least steps 1 to 23

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** In the capstone you define the problem and write the briefs yourself. Save each brief as Markdown in `briefs/`, so it is versioned with the work.

**1. Start a new thread for the capstone, and define the problem.**

```text
I'm starting my capstone in step-25-capstone-self-improving-worker/. Read AGENTS.md and this step's README. Interview me, as a cautious client would, about the job I chose: who does it today, what one finished outcome is, what a mistake costs, what the worker may never do, and how the client will judge the pilot. Then draft CLIENT.md with at least five pass-or-fail acceptance tests, and JOB.md. Don't write code yet. Never commit or push.
```

**2. Choose the parts, and justify the extras.** Choose your extras yourself first, in the Decisions table of `NOTES.md`, with the reason your client needs each, and commit them in GitHub Desktop before you ask Claude ([how](../docs/design-calls.md)).

```text
From the capstone requirements table, plan the core for my job. Then read the extras I chose in the Decisions table of NOTES.md. Don't propose your own: challenge mine, tell me what each costs, and name anything I should leave out. I decide. Draft ARCHITECTURE.md with a diagram. Wait for my approval.
```

**3. Build in the book's order.** Write your own briefs, one per part, in `briefs/`, in the order of lesson 31.10: the verified loop, the instructions file, the trigger, memory with its guardrails, then dreaming last. For each brief, ask Claude to plan before it writes code, and to run the tests, the golden set and the cross-tenant suite after each part.

**4. Learn one lesson, properly.** Run enough simulated work for a dream to find a real pattern, and take one candidate through every stage of the promotion protocol, with your approval as the client. Record the golden set before and after in `eval-report.md`.

**5. Price it and hand it over.**

```text
Using my cost and eval reports, help me finish PRICING.md with the margin per company, and write HANDOVER.md for the person who will run this worker after me: how to run it, release a change, roll back memory or a release, pause one company, and read a trace when something goes wrong. Then go through CLIENT.md's acceptance tests one by one and report pass or fail with evidence.
```

**6. Improve, review and defend.** Use the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step), get a second AI's independent review, record your demo video and your project defence ([SUBMITTING.md](../SUBMITTING.md#10-defend-your-project)), then commit, tag and push yourself.

## Testing targets

- Every acceptance test in `CLIENT.md`
- The golden set, the injection set, the session matrix and the cross-tenant suite
- One promoted lesson, and one rollback

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Play the client who is about to sign. Ask me what the worker does alone, what it never does, what it learned and how I know that the lesson was right. Push back when an answer is vague. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-25.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Ten questions, written like the exam's: each says how many answers to choose. The first five are on one shared case: read the case, and look for the fact or the constraint that decides each question. The other five stand alone. Answer on your own, without AI, in about two minutes each, then check all ten against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 25` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Why is my pay lower?

> Lufubu Pay, in Kitwe, does the payroll for nine farms and workshops. For its capstone, a team builds an AI worker that answers employees' pay questions by phone message, in English or Bemba. One phone often serves a whole team, so each session starts with a staff number and a PIN. The phone company ends a session after 20 seconds without an answer. One model call takes about 12.
>
> Every question needs the same four records: the payslip, the hours, the loans and the open complaints. Every answer also needs the pay rules, three pages that change once a year. Nobody at Lufubu reads an answer before it goes out.
>
> A model judge agreed with the payroll clerks on 48 of 50 English answers, and on 31 of 50 in Bemba.
>
> **Constraints**
>
> 1. An auditor must see that every question goes through the same checks, in the same order.
> 2. Every amount in an answer must come from the four records.
> 3. For each release, the clerks have two hours. They mark 20 answers an hour.

**1.** Which design should the team choose for answering a question? *Choose one.*

- **A.** An orchestrator gives each of the four records to its own subagent
- **B.** A model sorts the question first, then code reads what that kind needs
- **C.** An agent reads the records that it needs, and a trace keeps its steps
- **D.** Code reads the four records, then one model call writes the answer

**2.** Where should the pay rules live, so that the worker can use them? *Choose one.*

- **A.** Behind a search tool, which returns the best passages
- **B.** In the system prompt, before a cache breakpoint
- **C.** In a skill, which the worker loads when it needs them
- **D.** In a memory store, beside each employer's lessons

**3.** Code finds an amount in an answer that is in none of the records. What should happen to this answer? *Choose one.*

- **A.** Code sends the answer, and says that one amount is unsure
- **B.** Code sends the error back to the model, twice at most
- **C.** Code sends the recorded amounts instead, in a fixed text
- **D.** Code holds the answer until a clerk has checked it

**4.** An employee writes again, a week after an earlier question. What should the new session get from the earlier one? *Choose one.*

- **A.** A short summary of it, stored under the staff number
- **B.** Nothing, because the records show what is still open
- **C.** Its last messages, stored under the phone's number
- **D.** Its full text, stored under the staff number

**5.** The golden set has 60 questions, 30 in each language. Code checks the amounts. Who should mark the explanations before a release? *Choose one.*

- **A.** The clerks mark all 60, because no judge replaces a person's reading
- **B.** The clerks mark 20 in each language, and the judge marks the others
- **C.** The judge marks all 60, because its marks were checked in both languages
- **D.** The judge marks the English ones, and the clerks mark the Bemba ones

#### Single questions

**6.** A developer building a capstone worker asks Claude Code to "build the whole worker". It writes 4,000 lines in one go, and nobody can say which parts were tested. What way of working fits better? *Choose one.*

- **A.** Ask a second model to review all 4,000 lines at once, and accept the code if it finds no bugs.
- **B.** Ask for a plan first, then build one part at a time, running the tests after each part.
- **C.** Ask for the whole worker again with a longer, more detailed prompt, so the second try is correct.
- **D.** Let Claude Code commit after every file, so there is a history of what it wrote and when.

**7.** Half of a team uses Claude Code, and the other half uses Codex. The repository has no rules file yet. Both tools should follow the same project rules in every session: the test commands, the names, and the folders they must not touch. Where should the rules go? *Choose one.*

- **A.** In rule files under `.claude/rules/`, checked into the repository.
- **B.** In a `CLAUDE.md` at the top of the repository, checked in.
- **C.** In an `AGENTS.md` at the top of the repository, checked in.
- **D.** In a skill in `.claude/skills/`, checked into the repository.

**8.** Only the CI pipeline should deploy a team's worker. The shared settings deny the deploy command, but last week Claude Code wrote a small script that deployed the worker, and ran the script. The deploy key is in every developer's environment. What makes sure that no session can deploy, however it tries? *Choose one.*

- **A.** Take the deploy key out of the developers' environments, and keep it only in CI.
- **B.** Add deny rules for scripts and for all the other known ways to run the deploy command.
- **C.** Add a `PreToolUse` hook that refuses each command with the word "deploy" in its text.
- **D.** Add "never deploy, not even from a script" to the rules file that each session reads.

**9.** A capstone worker's tools return whole database rows with 60 columns, and the model often picks the wrong field. Which two changes to the tools help most? *Choose two.*

- **A.** Return every row of the table, so no record is missing.
- **B.** Merge all the tools into one tool with a mode argument.
- **C.** Describe in each tool what it returns and when to use it.
- **D.** Return only the fields the task needs, named clearly.

**10.** A capstone worker reads a client's records through an MCP server. A reviewer asks how the worker is stopped from reading another company's records. Which answer is right? *Choose one.*

- **A.** The server returns all companies' records, and the worker filters out the ones it shouldn't see.
- **B.** The server sets the company from the verified token, and its tools take no company id as input.
- **C.** The worker's prompt tells it which company it is serving, and it passes that id to each tool.
- **D.** Each tool checks that the company id in its arguments looks like a valid id before it runs.

### Answers

<details>
<summary>Open the answers only after you have answered all ten</summary>

**1. D.** The steps are known before the run and must be the same every time (constraint 1), so code holds them. The model is needed only to explain the result, and one call also fits into 20 seconds. (A) adds model calls to four simple lookups, and the model decides how the work is shared. (B) is a good pattern when each kind of question needs other records. Here all need the same four, and the extra call takes too long. (C) is right when the path changes with what is found and a record of the path is enough. A trace shows what was done, but it can't promise the same checks next time. *Domain 1, Architecture and Runtime Selection. Read:* [27.1 Workflow or agent](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-or-agent/)

**2. B.** Every answer needs all three pages, and they change once a year. In the prompt they are always there, and the cache makes the repeated text cheap. (A) is right for a long collection, where an answer needs a small part. Three pages are short enough to give in full. (C) saves tokens when only some runs need the text. Here every run would load it, with one more step each time. (D) mixes official rules with things that a worker has learned, and a lesson must never look like a rule. *Domain 8, Capability Mechanism Selection. Read:* [29.7 Caching by how often content changes](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/caching-by-how-often-content-changes/)

**3. C.** The first call took about 12 seconds, so a second one would end after the session has closed. A fixed text with recorded amounts is correct (constraint 2) and arrives in time. (A) breaks the rule for amounts, and leaves the employee to guess which figure is right. (B) is the usual next step, because the model can read the records again. Here there are only about eight seconds left. (D) is safe for the content, but the employee gets no answer before the phone session ends. *Domain 6, Grounding and Source Citation. Read:* [25.9 Validate before downstream code uses it](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/validate-before-use/)

**4. B.** The payslip, hours, loans and complaints are read again for each question, so they are complete and up to date. An old chat adds only text that may be out of date. (A) is good practice when the chat holds something that no system records. Here even the complaints have a record. (C) shows one person's pay to another, since a whole team may use the phone. (D) adds a long text to each new session, and its old amounts may no longer be right. *Domain 6, Context Management for Long-Running Sessions. Read:* [26.6 Memory outside the window, scoped per person and company](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/memory-outside-the-window/)

**5. D.** In English the judge agrees with the clerks almost every time. In Bemba it is wrong on 19 of 50. The clerks can mark 30 answers in an hour and a half, which fits their time (constraint 3). (A) needs three hours, and the clerks have two. (B) uses the clerks' two hours in full, but leaves ten Bemba answers to a judge that is often wrong there. (C) is right once the judge has shown good agreement in both. It was checked in Bemba, and it did badly. *Domain 4, Evaluation Design. Read:* [24.5 Calibrating the judge against human labels](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/calibrating-the-judge/)

**6. B.** Plan before you act, and build in small verified steps; each part is tested before the next one starts. (A) one review of a huge change misses what step-by-step tests catch; (C) a bigger single change is still too large to check; (D) a history of untested changes is still untested, and commits are the learner's. *Domain 3, Claude Code Operation. Read:* [12.3 Permissions, and plan before you act](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/permissions-and-plan/)

**7. C.** Both tools read `AGENTS.md`, and Claude Code uses it when the project has no `CLAUDE.md`, so one file gives everyone the same rules. (A) is a good place for rules that Claude Code needs only with some files, but Codex doesn't read that folder; (B) is right when the whole team uses Claude Code, but Codex would start with no rules; (D) suits steps that are needed for some tasks, and these rules must be there in every session. *Domain 3, Claude Code Customization and Extension. Read:* [12.4 Rules the agent reads](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/rules-the-agent-reads/)

**8. A.** Without the key, a deploy fails whatever command or script a session runs. (B) blocks more routes, but a deny rule matches only the text of a command, and a script with a new name gets past it; (C) is code that decides before the call, which is right for a command with a fixed form, but the text that runs a script need not hold the word; (D) lowers the odds, and an instruction can't block anything. *Domain 3, Claude Code Customization and Extension. Read:* [28.7 Guardrails in Claude Code settings, the Agent SDK and Managed Agents](https://agentfactory.panaversity.org/building-ai-workers/guardrails-and-agent-security/guardrails-in-each-place/)

**9. C, D.** Tools are prompts: shape the response to the task and say clearly what the tool does and returns. (A) floods the context and makes the wrong pick likelier; (B) one vague tool is harder for the model to choose and call well. *Domain 8, Tool Design and Response Shaping. Read:* [17.2 How does the model pick the right tool?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/a-tool-is-its-description/)

**10. B.** Tenant comes from the verified token on the server side, never from tool input the model controls. (A) other companies' data has already reached the model; (C) the model could pass any id, and a prompt is not a control; (D) a valid-looking id can still be another company's. *Domain 8, MCP Server Development and Integration. Read:* [18.10 Which company is this request for?](https://agentfactory.panaversity.org/building-ai-workers/securing-connectors/where-the-tenant-comes-from/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for the capstone is in `step-25-capstone-self-improving-worker/` and pushed to your fork
- [ ] No secrets are committed, and all data is made up or anonymised with permission
- [ ] Every Core row of the requirements table is built, with the evidence for each listed in `NOTES.md` (each is pass or fail: one missing returns the capstone as incomplete), and at least two extras are justified in `ARCHITECTURE.md`
- [ ] `CLIENT.md`, `JOB.md`, `ARCHITECTURE.md`, `PRICING.md`, `HANDOVER.md` and `eval-report.md` are committed
- [ ] Every acceptance test in `CLIENT.md` is reported pass or fail with evidence
- [ ] Tenant isolation: the session matrix and cross-tenant suite pass, memory and lessons stay per company, and no company can be billed for another's outcomes
- [ ] No governed action can happen without its approval, or twice
- [ ] `run.md`, `trace.png` and `portal.png` show one run end to end
- [ ] Demo video (up to three minutes) and **project defence** (up to ten minutes) linked in NOTES.md
- [ ] **Required reading:** you read [Sell the work, not the software](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/) and the three pages after it, and `NOTES.md` says in a short paragraph which service you would sell first, to whom, and at what price per result
- [ ] **Practice questions:** you answered this step's ten practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` covers your capstone's main choices, each with the options you weighed, who decided it and why
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-25-done` and pushed, and the submission form updated

## References

- [Part III. Building AI Workers](https://agentfactory.panaversity.org/building-ai-workers/overview/)
- [Chapter 31 reference](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/reference/)
- [Y Combinator Requests for Startups](https://www.ycombinator.com/rfs)

---

← [Step 24: A Pilot for a New Company](../step-24-pilot-for-a-new-company/) · [Roadmap](../README.md#roadmap) · [Step 26: Know the Exam](../step-26-know-the-exam/) →
