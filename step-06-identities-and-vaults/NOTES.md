# Step 06 notes: Three Identities and a Vault per Person

Portal: https://lsiw-step-06-portal.syedahafsaa019.workers.dev
Resources: lsiw-step-06-connector (with its D1, KV, Hyperdrive and 2 queues), lsiw-step-06-host, lsiw-step-06-portal, Neon branch step-06
Connector: https://lsiw-step-06-connector.syedahafsaa019.workers.dev/mcp
Model: openai/gpt-oss-120b on Groq's free plan, run by my own host and not by Claude Managed Agents
Route: On my own
Hours: total 1.5

## What I built

In step 06, I set up clerk sign-in and stored the token in the vault. Clerks can only view their own runs, for their own company.

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| How long a stored credential lives | A: 10 minutes. B: 30 minutes. For renewal: the clerk signs in again, or it renews by itself. | Me | I choose 10 minutes. If a token is stolen, the damage is smaller. The clerk signs in again to get a new one, because if it renewed by itself, a stolen token could keep doing damage. If the token runs out in the middle of a run, the run stops. | If 10 minutes is not enough to complete the work, or if repeated sign-ins make the clerk's work too difficult, I would reconsider my decision. |
| How long a stored credential lives, final (26 December 2026, after a challenge) | When the 10 minutes run out: A: the clerk signs in again, and the run waits. B: the vault gets a new token by itself, only until that run ends. C: the vault gets new tokens until the end of the day. (B and C were suggested to me. I also learned that a stolen token cannot renew itself, because the refresh key stays in the vault.) | Me | I choose B, and I keep 10 minutes for each token. I would prioritize security while keeping the clerk's work easy and avoiding unnecessary interruptions. If a run still has to pause, the clerk sees "Run paused, 8/14 invoices checked", the 8 results stay saved, the other 6 show as pending, and after signing in again the clerk continues from there. | The same as above |
| Who writes the runs to the database | A: the portal opens the database itself. B: the portal asks the connector to do it. | Me | I choose B. It keeps my rule 1: only the connector calls the database. | The connector becoming too slow for the portal |
| The vault's last limit | No limit but the end of the run, or 60 minutes at the latest | A suggestion I accepted | If a run never ends because of a fault, its token still goes away | Real runs that need more than 60 minutes |
| How many runs a person can have open | One, or several at the same time | A suggestion I accepted | A person has one vault for a company, and two runs would share one token | Clerks who need two runs at once |
| Answering proposals in the portal | Now, or in step 12 with the approvals table | A suggestion I accepted | The portal only shows "Waits for a person". An approval should be saved as a proper record, which step 12 builds | Step 12 |

## How to run it

1. Tests: `npm test` in `agent/`, `host/`, `connector/`, `worker/` and `portal/`. The session matrix is the one in
   `portal/`. It starts the real connector, host and portal on this computer (ports 8807 to 8809) with a pretend model,
   and takes about 4 minutes. Every later step must keep it passing.
2. A run starts in the portal, by a signed-in person. The passwords of the 4 made-up people are in the git-ignored
   `portal/.env.people`.
3. `npm run export -- --session <session id>` in `agent/` writes a run's record and its trace.

## The vault

- One vault holds one person's token for one company. The portal finds it from the sign-in. It never takes a vault,
  a company or a person from a request.
- The host is my own free stand-in for Claude Managed Agents, so its vault is my own too: one Durable Object, encrypted,
  which never answers with a secret. The host asks it for the token before each step and does not keep it.
- From the events of my live run (`sesn_1a45ad5022334245a039271c27503c23`, 150 events, 26 December 2026): the first event
  names the vault, and no event holds a token. The run took 4 minutes, so the token was not renewed. The pause and
  continue were tested in the session matrix with a pretend model, not in a live run.

## What to know

- The Neon branch `step-06` was empty when I got it, so it was not made from `step-05`. The migrations and the seed data
  were run on it again.
- The session matrix leaves rows in the `runs` table of that branch, for made-up people whose names start with `m`.
  No real person's list shows them.
- 8 proposals of the live run wait for a person. The portal only shows them. Answering them there comes with step 12.

## Practice

Practice: 9 of 12 (1 A, 2 C, 3 D, 4 B, 5 C, 6 D, 7 A D, 8 C, 9 D, 10 B, 11 C, 12 C)
Missed: 5 (Domain 7, re-read 23.12), 7 (Domain 7, re-read 23.13), 11 (Domain 7, re-read 23.13)

## Reflection

- What I learned: I learned how important it is to design reliable systems and consider the consequences of technical
  decisions.
- What was hard, and how I got past it: Understanding the differences between the options was challenging. I worked
  through each scenario carefully.
- What I will learn next on my own: I want to improve my understanding of system architecture and practical application
  design.
