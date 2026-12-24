# Step 04 notes: The Same Worker on the Claude Agent SDK

Resources: Neon branch step-04. The connector (lsiw-step-04-connector) runs on this computer and is not deployed
Model: claude-haiku-5-5, through the Claude Agent SDK, signed in with my own Claude Pro plan
Route: On my own
Hours: total ___
Defence video:

## What I built and how to run it

## Decisions

| Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- |
| What counts as done | A: Every mismatch has a clear reason, all amounts add up, and the run stays within its cost limit. B: Every invoice has a label, even if the reasons are missing. | Me | I choose A because the results must be complete, accurate, and easy to verify. If validation fails, return the triage for correction before showing it to me. | I would change this if the validation repeatedly blocks correct results or costs too much. |

## The SDK's defaults

Claude made this list from the official docs on 24 December 2026. The last column is what the code does.

| Default | Why it matters when nobody is watching | What we set |
| --- | --- | --- |
| All of Claude Code's built-in tools are offered, such as Bash, Write and web tools | The worker could run commands or change files | `tools: []`, so none are offered. A run that is offered any other tool stops |
| `allowedTools` only skips the question. It does not limit the tools | A tool that is not on the list still exists | Only the 4 read-only connector tools go on it. `propose_ready_to_pay` stays off it |
| Permission mode is `default`, but a settings file can change it | A personal setting could loosen the worker | Name `default` in the code |
| No turn limit | One run could go on and on | `maxTurns: 40`, and our own count across the calls |
| No dollar limit. The SDK's cap is an estimate, checked after each reply, and starts again on every resume | A run can pass the cap by one reply, and a paused run gets a new cap | `maxBudgetUsd: 0.05`, and our own count across the pauses |
| No time limit for the whole run | A stuck run never ends | Our own 5-minute timer, not counting the time a person takes to answer |
| A failed model request is tried again up to 10 times | It can use up the time limit | `CLAUDE_CODE_MAX_RETRIES=3`, my limit from step 2 |
| Settings, `CLAUDE.md` and skills on this computer are loaded | The worker would act differently on another computer | `settingSources: []` and `skills: []` |
| Auto memory is loaded, even with the line above | Notes from other work would reach the worker | `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1` |
| My claude.ai connectors are loaded when I sign in with my plan | The worker could reach my own connected apps | `strictMcpConfig: true`, so only our connector is used |
| The worker's process gets every environment variable | It would see the connector's secrets and other keys | Pass a short list of variables only |
| Sessions are saved in `~/.claude/projects` and deleted after 30 days | Invoice data stays on the disk, and a paused run needs its session | Sessions stay on, in the default folder, because the pause needs them. Moving the folder could lose my sign-in |
| The SDK's own traces are off | A run would leave no record | Keep our own OpenTelemetry trace file on this computer |

## The map: where each part of my loop went

| Part of my step 3 loop | Where it was | On the Agent SDK | Who does it now |
| --- | --- | --- | --- |
| Call the model, then call it again | `loop.ts`, the `for` loop | `query()` runs the loop | The SDK |
| Send the request and read the reply | `groq.ts` | Built in. We only read the messages it gives us | The SDK |
| Call the connector's tools | Groq called them, inside one model call | The SDK calls them from this computer, one turn at a time | The SDK, differently |
| Which tools may be used | `ALLOWED_TOOLS` in `config.ts` | `tools`, `mcpServers` and `allowedTools` | The SDK, but I must set it |
| The instructions | `systemPrompt()` in `triage.ts` | `systemPrompt`, with our own text | The SDK, but I must set it |
| The conversation | Each page of 2 invoices started a new one | One session holds the whole run, 5 papers at a time, and is saved on the disk | The SDK, differently |
| Turn limit | `budget.ts` | `maxTurns` | The SDK, but I must set it |
| Dollar cap | `budget.ts` | `maxBudgetUsd`, an estimate that restarts on a resume | Both: the SDK stops one call, and we count the whole run |
| Time limit | `budget.ts` | Nothing for the whole run | Me |
| Retries | `retry.ts` | Built in, 10 by default | The SDK, but I must set it |
| Why the run stopped | `RunStop` in `loop.ts` | The result message: `subtype`, `is_error` and `terminal_reason` | The SDK, differently. I must read all three |
| Read the model's JSON | `readDecisions()` | `outputFormat` with a schema. Our Zod check stays | Both |
| Check the match rule in code | `check-match.ts` | Nothing | Me |
| Save the decisions and carry on later | `results.ts` | A session can be resumed, but it is not a list of decisions | Me |
| The company and its token | `connector.ts` | A header in `mcpServers`. The model never sees it | Me |
| The trace, with request ids | `trace.ts` | Its own traces are off by default | Me |
| Is the answer good enough to hand over? | Only "is anything left?" | Nothing. The run can end well with a bad answer | Me: the acceptance check, my design call |

## Step 3 and step 4 side by side (Karachi Foods)

Claude wrote these numbers down from the two traces. Both runs decided 14 of 14 papers, with the same labels.

| | Step 3, my own loop | Step 4, the Agent SDK |
| --- | --- | --- |
| Model | gpt-oss-120b on Groq | claude-haiku-5-5 |
| Model replies | 7 | 9 |
| Time | 77 seconds | 42 seconds |
| Input tokens | 39,452 | 60,177, of which 50,181 were read from the cache |
| Output tokens | 2,007 | 3,465 |
| Cost | $0.01244 | $0.00423, the SDK's estimate at API prices. My plan covers it |
| Failed calls | 4, all rate limits (429) | 0 |
| Trace | One span for each model call. Groq made the tool calls | One span for each model reply and each tool call, with the session id |

The model changed too, so this does not show that the SDK itself is faster or cheaper.

## Practice

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:
