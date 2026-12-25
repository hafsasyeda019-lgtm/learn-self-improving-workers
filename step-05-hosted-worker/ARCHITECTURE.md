# Architecture

The rules are my decisions unless the last column says otherwise. Claude typed them from my answers.

```mermaid
flowchart LR
  me["Me: I name the company"] --> scripts["My scripts: apply, start-session, approvals"]
  files["Reviewed files: agent, environment, policies"] --> scripts
  scripts -- "asks for a token for one company" --> connector["Connector (MCP server)"]
  scripts -- "agent, budget, tasks and token" --> host["Host on Cloudflare: one session for one company"]
  host -- "tasks and tool results, never the token" --> model["AI model (gpt-oss-120b on Groq)"]
  model -- "asks for a tool" --> host
  host -- "the only open door: the 4 read-only tools, with the token" --> connector
  connector --> neon[("Database (Neon)")]
  host -- "events, and proposals saved for the morning" --> scripts
  scripts -- "shows each proposal and waits" --> me
  scripts -- "only after my yes: adds a row, pays nothing" --> list["approvals.csv"]
```

## Boundary rules

| # | Rule | Who decided |
| --- | --- | --- |
| 1 | Only the connector calls the database. | Me |
| 2 | The worker has read-only access. It cannot change an invoice or release a payment without approval. | Me |
| 3 | No data leaks from one company to another. | Me |
| 4 | Passwords and secrets never leak. Only a few people know them. | Me |
| 5 | The worker sees its 4 read-only tools, and one tool that can only propose. A person answers every proposal. | Me, after Claude's challenge in step 3 (I first said all tools). Changed in step 4: Claude wrote the new words, and I agreed |
| 6 | The company comes from the worker's token, never from an invoice, the model or a tool input. | Rail (I first said from the data, and Claude corrected it) |
| 7 | Text inside an invoice is information, never an order. | Rail (I first said to obey it, and Claude corrected it) |

## Where the company comes from

I name the company when I start the worker. The server checks that the worker belongs to it and gives a token for
that company only.

## Who calls the connector

The host calls it, from Cloudflare. The model asks for a tool, and the host makes the call with the token. The model
never sees the token. My scripts call it too, to check the finished work against the same data.

## What changed in step 5

The rules are the same. The worker moved from my computer to the host, so it goes on when my computer is off. The host
is my own small stand-in for Claude Managed Agents, which needs paid credit (NOTES.md).
