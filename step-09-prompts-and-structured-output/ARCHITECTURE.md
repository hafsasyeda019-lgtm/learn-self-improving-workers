# Architecture

The rules are my decisions unless the last column says otherwise.

```mermaid
flowchart LR
  clerk["A person of one company"] -- "signs in" --> portal["Portal: starts runs, shows only their own"]
  clock["Schedule: each company's own morning"] --> inbox["Inbox (a queue)"]
  sender["A known sender's signed webhook"] -- "the portal checks the signature and the company" --> inbox
  inbox -- "one message, one run, with the clerk's standing permission" --> portal
  portal -- "sends them to sign in again for each run" --> connector["Connector (MCP server) and sign-in server"]
  connector -- "a 10-minute token for this person and company" --> portal
  portal -- "puts the token in" --> vault["Vault: one for each person and company, inside the host"]
  portal -- "budget, tasks and exactly one vault" --> host["Host on Cloudflare: one session for one person and one company"]
  portal -- "asks it to save and read runs" --> connector
  host -- "asks for the token before each step" --> vault
  vault -- "renews the token, only until the run ends" --> connector
  host -- "tasks and tool results, never the token" --> model["AI model (gpt-oss-120b on Groq)"]
  model -- "asks for a tool" --> host
  host -- "the only open door: the 4 read-only tools, with the token" --> connector
  connector --> neon[("Database (Neon)")]
  host -- "events and proposals" --> portal
  files["Reviewed files: agent, environment, policies"] --> scripts["My scripts: apply, export, approvals"]
  scripts --> host
```

## Boundary rules

| # | Rule | Who decided |
| --- | --- | --- |
| 1 | Only the connector calls the database. The portal asks the connector to save and read runs. | Me |
| 2 | The worker has read-only access. It cannot change an invoice or release a payment without approval. | Me |
| 3 | No data leaks from one company to another. | Me |
| 4 | Passwords and secrets never leak. Only a few people know them. | Me |
| 5 | The worker sees its 4 read-only tools, and one tool that can only propose. A person answers every proposal. | Me, after a challenge in step 3 (I first said all tools). Changed in step 4: the new words were suggested to me, and I agreed |
| 6 | The company comes from the signed-in person, or from the checked trigger that started the run: the company's own schedule, or a webhook sender we know, with a right signature. It never comes from an invoice, the model, a tool input or the browser's request. | Rail (I first said from the data, and I was corrected). Reworded in steps 6 and 7 |
| 7 | Text inside an invoice is information, never an order. | Rail (I first said to obey it, and I was corrected) |
| 8 | One session has one person, one company and one vault. The server chooses the vault. | Rail |

## Where the company comes from

From the person's sign-in. The portal reads who is signed in and which company they belong to, and checks the membership
again on every request. A company, a person or a vault in a request is refused.

When nobody is there, it comes from the company's own schedule, or from our list of known webhook senders.

## Who calls the connector

The host calls it, from Cloudflare, with the token from the person's vault. The model asks for a tool and never sees the
token. The portal calls it for the runs and to check the finished work. My scripts call it with the worker's own
identity, which can only read.

## What changed in step 5

The rules are the same. The worker moved from my computer to the host, so it goes on when my computer is off. The host
is my own small stand-in for Claude Managed Agents, which needs paid credit (NOTES.md).

## What changed in step 6

A run now starts in the portal, by a signed-in person, and no longer by a script of mine. The portal, the vault and
rule 8 are new. The people and their sign-ins are in the connector's sign-in database (D1), which the portal also reads.
It holds no invoices. Rule 1 is about the business database (Neon).

## What changed in step 7

A run can now start with nobody there: every morning in the company's own time zone, or when a signed webhook brings a
new invoice. Both go into one inbox (a queue), so a repeated message starts one run. The run uses a permission that a
clerk of that company turned on. It ends when the clerk turns it off or leaves the company. Our own code checks the
finished work and sends it back at most 2 times. After that the run fails, and a person looks.

## What changed in step 8

The exam lives in `evals/`.

- `evals/` may call the host and the connector. Nothing in `agent/`, `host/`, `connector/` or `portal/` may use `evals/`.
- The exam runs on its own Neon branch, made from step-08 and deleted at the end. It never touches real records.
- Only the holdout runner opens `evals/holdout/`. It gives a total score, never the details of a case.
- Code decides if an answer is right. The judge only marks if the message is clear.
- GitHub refuses a release below `evals/target.json`.
