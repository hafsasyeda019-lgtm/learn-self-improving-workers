# The practice-questions skill: practise one question at a time

The **practice-questions** skill is the bootcamp's second skill (in [`skills/practice-questions/`](../skills/practice-questions/), with a zip to upload in [`skills/`](../skills/)). You add it to your Claude account in [Step 00](../step-00-readiness-check/README.md#build-it-with-claude-code), instruction 2, and use it at home, in the **chat tab** of Claude Desktop (or a thread of your Claude project).

```text
Practice questions for class 6.
Practice questions for step 12.
Use the practice-questions skill for the book's questions for step 07.
```

**Without Claude:** every step's questions also have [their own page](https://panaversity.github.io/learn-self-improving-workers/practice/), and so do Mock A and Mock B. A case stays on the screen beside its questions, and you see the answer and the reasons after each one (in a mock, only at the end). A step's page also gives you the two lines for `NOTES.md`. Use the page to answer, and the skill when you want an explanation, more questions or the book's quizzes.

## How a session goes

1. It finds the questions from your words: a class gives its steps in order, and a step gives its ten to fourteen questions (steps 1 to 25).
2. It shows **one question at a time, word for word**, and waits. If the question shares a case with others, it shows the case again above it, so you never scroll back. Before you answer it gives no help at all: no hints, no meanings. Choose your best answer first, even a guess.
3. Code checks your answer against the bootcamp's key (Claude never decides it). Then Claude says if you were right, why the right answer is right, why your choice was wrong, and which book section to read.
4. Now ask anything: what a word means, what the scenario said, what each option meant, or an explanation in Urdu or Roman Urdu.
5. At the end you get your score by exam domain and the two lines for the step's `NOTES.md`: `Practice: 11 of 13 (1 B, 2 D, …)` and `Missed: 4 (Domain 2, re-read 23.4), …` ([the layout](notes-template.md)), which [step 26](../step-26-know-the-exam/) gathers.

The practice questions aren't graded. Answer each on your own first: the point is to find what you don't know yet. In a class they are home work: no class time goes to them.

## More questions

- **The book's own quizzes.** Most lessons in the book end with *Check yourself*: short cases, each with a few questions. The skill copies the cases and questions of a step's *Learn first* lessons, with the book's answers, and runs them the same way.
- **New questions.** Ask for more ("write 10 more questions for step 08") and Claude writes a set on that step's lessons only, with its key written first and checked by code before you see a question. They are Claude-written, and their keys aren't checked by an expert.
- **A new mock.** Ask for one ("make me a new mock") and it writes 70 questions in the CCDV-F exam guide's domain weights, the same as Mock A and Mock B, and runs it as a timed 2-hour sitting with no help until the end. A generated mock never counts toward step 28's readiness gate.

## Mock A and Mock B

**It can run step 28's Mock A and Mock B as timed sittings** (step 28, instructions 4 and 6). Say `Mock A` in a new chat when you are ready for 120 minutes in one go: the skill starts the clock, shows one question at a time, records your answer with no verdict and no help of any kind, and only when you finish gives your score by domain, then goes through each question you missed and answers your questions. Your answers (question numbers and letters only) are saved as `step-28-timed-practice/my-answers-a.md` (and `my-answers-b.md` for Mock B). You can also sit a mock with every AI app closed, on its own page ([Mock A](https://panaversity.github.io/learn-self-improving-workers/practice/mock-a.html), [Mock B](https://panaversity.github.io/learn-self-improving-workers/practice/mock-b.html)) or on paper. Either way, never paste or copy a mock question into a chat or a file yourself ([SUBMITTING, section 9](../SUBMITTING.md#9-how-each-step-is-graded)).

## What it never does

**It never opens the book's sample exams**, such as the PCDV-F Connector sample exam in step 26, which you sit in the book, on your own. It never shows a mock question outside a timed sitting, and never gives an answer before you have given yours.

## Setting it up

The skill reads the book from its website, [agentfactory.panaversity.org](https://agentfactory.panaversity.org/). In **Settings → Capabilities**, turn on code execution and allow network access for code, with `agentfactory.panaversity.org` among the allowed domains (or all domains). Then start a new chat. The first time in a chat it runs its self-test (39 tests); if that fails, don't trust it.

In the chat tab the skill can't see your folder. Attach the step's `README.md` when it asks, or run it in a thread of your Claude project instead.
