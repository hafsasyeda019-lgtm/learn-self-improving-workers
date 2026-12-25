# Step 05 notes: A Hosted Worker

Resources: lsiw-step-05-connector (with its D1, KV, Hyperdrive and 2 queues), lsiw-step-05-host, Neon branch step-05
Model: openai/gpt-oss-120b on Groq's free plan, run by my own host and not by Claude Managed Agents
Route: On my own
Hours: total 1.5

## What I built and how to run it

What I built, in my own words: Hosted agent setup with secure permissions, session management, and budget controls.

How to run it, written by Claude. Every command runs in `agent/`, and `agent/.env` must be there:

1. `npm run apply` shows what would change on the host, and changes it only after I type `yes`.
2. `npm run session -- --company karachi-foods` starts one session. It goes on when my computer is off.
   `--follow <session id>` watches it again.
3. `npm run session -- --company karachi-foods --budget 0.002` shows a budget stop.
4. `npm run session -- --company karachi-foods --open-door-test` shows a refused website.
5. `npm run approvals -- --session <session id>` asks me about each proposal, `y` or `n`.
6. Tests: `npm test` and `npm run typecheck`, in `agent/`, `host/`, `connector/` and `worker/`.

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| What the hosted worker may do alone | A: allow the 4 read-only tools, ask before `propose_ready_to_pay`, budget $0.05 per run. B: allow the 4 read-only tools, deny `propose_ready_to_pay` so the worker only labels invoices, budget $0.03 per run. (Claude explained allow, ask and deny. The $0.03 was my own alternative.) | Me | I choose A. The 4 tools only look at data and change nothing. The worker can propose, but the final decision comes only after a person approves. $0.05 leaves room to finish 14 invoices and still limits extra cost. $0.03 felt too small. | If valid runs keep stopping early because of the budget, I will review it and raise it. |
| What the hosted worker may do alone, final (24 December 2026, after Claude's challenge) | For a proposal at night: A: stop and wait for my answer. B: save the question in a list and carry on with the other invoices. C: wait a while, then count no answer as a no. Also: ask before opening each invoice, or a budget per invoice. (Claude added all of these.) | Me | I keep my first choice: 4 read-only tools on allow, `propose_ready_to_pay` on ask, $0.05 per run. The 4 tools only read, so the night's work does not stop. For proposals I choose B, because it is not necessary to stop all the other work for one invoice's approval. The worker keeps checking the other invoices, and in the morning I look at the reasons and approve or reject each proposal. Not A: one approval would stop all the rest. Not C: no answer does not mean a rejection, and good invoices would stay pending too. | The same as above |
| Where the hosted worker runs | Claude Managed Agents, or a small host of my own on Cloudflare's free plan | Claude's suggestion I accepted | Managed Agents needs paid credit. I chose the free route, and Claude suggested how to build it | Having credit for Managed Agents |
| Which model | `openai/gpt-oss-120b` on Groq, or a Claude model | Claude's suggestion I accepted | It is free, and all 14 labels came out right | Wrong labels, or the limit of 100 requests a day getting in the way |
| How much one task holds | The whole run in one conversation, or 3 papers a task with a clean start | Claude's suggestion I accepted | In the first test the long conversation spoiled the answers: 6 of 14 papers had no readable decision | A model that keeps long conversations in order |
| What the 5-minute limit counts | All the time, as in step 2, or only the working time | Claude's suggestion I accepted | Groq's free plan makes the worker wait. The full session worked 49 seconds, and the waits made it almost 5 minutes | A plan without those waits |
| A proposal that is not a full match | Show it to me anyway, or let our own code refuse it first | Claude's suggestion I accepted | I only have to look at proposals that the numbers support | Good invoices being refused by the code |

## The hosted resources

| What | Id | Version |
| --- | --- | --- |
| Agent `lsiw-step-05-ap-desk-worker` | `agent_4ab6a98bfd1f43a7ba40367439ac6acc` | 1 |
| Environment `lsiw-step-05-environment` | `env_935640ccfe0946bfb1ee367a05cca20a` | 1 |
| Test agent `lsiw-step-05-open-door-test` | `agent_5c9556edf94b46d497aeb0c68bba344d` | 1 |

They come from `agent/agent.lock.json`, which holds ids, versions and fingerprints, and no keys.

- Connector: `https://lsiw-step-05-connector.syedahafsaa019.workers.dev/mcp`
- Host: `https://lsiw-step-05-host.syedahafsaa019.workers.dev`. It answers only a caller with its key.

## A budget stop, read from its events

Claude wrote this from the events of session `sesn_153fa6c74cb440bf91e7f6c1cd243490` (Karachi Foods, 24 December 2026).

- `session.usage` says `budget_usd: 0.002` and `cost_usd: 0.00281`, after 5 turns.
- The next event is `session.status_idle` with `stop_reason: budget_reached` and `tasks_left: 5`. So the session did not
  finish. It stopped because the money was spent, and 5 tasks were still open.
- The cost is a little above the budget because the budget is checked before each model call. The last call started
  under the budget and crossed it.
- The one proposal it had made, for INV-KF-1001, was refused by our own code (`user.tool_confirmation`, `deny`),
  because the triage was not complete.

## Why every allowed host is a whole open door

Claude wrote this from book lesson 23.7.

- The allow list checks only the host's name. It does not check what is sent there, or whose account it goes to.
- So if I add a host such as a file-sharing site, the worker could send any invoice data to anyone's account on it. A
  sentence hidden in a supplier's invoice could ask it to.
- That is why the list has exactly one host, my connector. Its tools only read, and only for the token's company.
- The test: session `sesn_9a6a14ff7f67407abcec01adcde810df` asked for `https://example.com/`. The event
  `agent.tool_result` says `host_not_allowed`, so the request never left the sandbox.

## How my host differs from Claude Managed Agents

Claude made this list. I used my own host because Managed Agents needs paid credit, and my Claude Pro plan has none.

| Part | Claude Managed Agents | My host |
| --- | --- | --- |
| Model | Claude | gpt-oss-120b on Groq |
| Sandbox | A container that can run code and use files | No code and no files. Only the listed tools, behind a network check |
| The connector's token | Kept in a vault | Kept inside the session, and never shown to the model |
| Long sessions | The platform keeps them going | A Cloudflare Durable Object does one step at a time |
| A stopped session | Can go on with more work | A session that stops with an error is checked and closed. The papers left need a new session |
| Daily limit | Set by the plan and the budget | Groq's free plan stopped at 100 requests a day. One full run needs about 30 |

## Practice

Practice: 12 of 13 (1 C, 2 D, 3 A, 4 A, 5 B C, 6 D, 7 A, 8 A, 9 D, 10 C, 11 B, 12 D, 13 C)
Missed: 3 (Domain 4, re-read 23.3)

## Reflection

- What I learned: I learned how hosted agents manage sessions, permissions, budgets, and approvals.
- What was hard, and how I got past it: Understanding the difference between agents, environments, and sessions was
  difficult. I overcame it by reviewing the examples.
- What I will learn next on my own: I will practice setting up hosted agents, managing permissions, and testing budget
  limits.
