# Your step notes: the layout

Every step's `NOTES.md` uses this layout, so a grader, a classmate or you, weeks later, can find things fast. You write it yourself, in your own words: Claude may help you set up the headings, and records your final design call in the Decisions table, but the answers are yours. Each step's submission checklist says what else its notes must hold; put each under its own heading.

```markdown
# Step NN notes: <the step's title>

Resources: lsiw-step-NN-connector, lsiw-step-NN-portal, Neon branch step-NN, agent and environment ids   (what this step deployed or created)
Portal: https://lsiw-step-NN-portal.<your-subdomain>.workers.dev   (from step 6)
Model: claude-...   (or the free model you ran the worker on)
Route: Semester edition / Fast track / On my own   (keep one)
Hours: in class ___ · at home ___ · total ___   (on your own, "in class" means your build sessions)
Defence video: <link>   (steps 4, 7, 11, 16, 20 and 25; step 25 also needs the demo video's link)

## What I built and how to run it

<a short explanation, in your words: what the step added to the worker, and the commands to run it>

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| <this step's design call> (design call) | <at least two> | Me | <why> | <what evidence would change it> |

## Client role-play

<three lines, in the classes that have one: what the client said, what you learned, what you changed>

## AI-free challenge

<one line, in the milestone classes: what you found, and what you couldn't>

## <one heading for anything else the step's checklist asks for in NOTES.md>

## Practice

Practice: 11 of 13 (1 B, 2 D, 3 A, …)
Missed: 4 (Domain 2, re-read 23.4), 9 (PCDV-F only, re-read 31.5)

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
```

**Why the route and the hours?** The hours in each step are estimates, and the [semester edition](semester-edition.md) is being piloted. Your hours in class and at home, on your route, tell us which steps are too long.

**Why the Decisions table first?** Your design call is written and committed before you ask Claude about it, so it is the first thing in the notes that you write. A change of mind is a new dated row, never a rewrite ([Design calls](design-calls.md)).

**Why the `Practice:` lines?** [Step 26](../step-26-know-the-exam/) gathers your practice scores, and the domain and book section of each miss, from every step's notes. The [step's practice page](https://panaversity.github.io/learn-self-improving-workers/practice/) and the [practice-questions skill](practice-questions.md) both give you these lines at the end of a step's questions. The score is never graded; the record of what you re-read is checked.

The [work-checker skill](work-checker.md) checks that the route and hours are filled in, that the Decisions table has this step's design call marked **Me** and that it was committed before the code, that the practice record and the defence link are there where the step needs them, and that the three reflection lines are written.
