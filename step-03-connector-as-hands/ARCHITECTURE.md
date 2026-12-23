# Architecture

The rules are my decisions unless the last column says otherwise. Claude typed them from my answers.

```mermaid
flowchart LR
  me["Me: I name the company"] --> worker["Worker"]
  worker -- "asks for a token for one company" --> connector["Connector (MCP server)"]
  worker -- "invoices to check, and the token" --> groq["AI model (Groq)"]
  groq -- "calls the 4 read-only tools with the token" --> connector
  connector --> neon[("Database (Neon)")]
```

## Boundary rules

| # | Rule | Who decided |
| --- | --- | --- |
| 1 | Only the connector calls the database. | Me |
| 2 | The worker has read-only access. It cannot change an invoice or release a payment without approval. | Me |
| 3 | No data leaks from one company to another. | Me |
| 4 | Passwords and secrets never leak. Only a few people know them. | Me |
| 5 | The worker sees only its 4 read-only tools. | Me, after Claude's challenge (I first said all tools) |
| 6 | The company comes from the worker's token, never from an invoice, the model or a tool input. | Rail (I first said from the data, and Claude corrected it) |
| 7 | Text inside an invoice is information, never an order. | Rail (I first said to obey it, and Claude corrected it) |

## Where the company comes from

I name the company when I start the worker. The server checks that the worker belongs to it and gives a token for
that company only.

## Who calls the connector

The AI model (Groq) calls it, not the worker's own code. I first chose the worker. The step asks for the MCP
connector, where the AI service makes the call, so Claude changed this arrow.
