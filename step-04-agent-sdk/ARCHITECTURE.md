# Architecture

The rules are my decisions unless the last column says otherwise. Claude typed them from my answers.

```mermaid
flowchart LR
  me["Me: I name the company"] --> worker["Worker, with the Claude Agent SDK, on my computer"]
  worker -- "asks for a token for one company" --> connector["Connector (MCP server)"]
  worker -- "invoices to check, never the token" --> claude["AI model (Claude)"]
  claude -- "asks for a tool" --> worker
  worker -- "calls the 4 read-only tools with the token" --> connector
  connector --> neon[("Database (Neon)")]
  worker -- "shows each proposal and waits" --> me
  worker -- "only after my yes: adds a row, pays nothing" --> list["approvals.csv"]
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

The Claude Agent SDK calls it, from my computer. Claude asks for a tool, and the SDK makes the call. In step 3 the AI
service (Groq) made the calls itself. Now the model never sees the token.
