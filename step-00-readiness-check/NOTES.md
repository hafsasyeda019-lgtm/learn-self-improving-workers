# Step 00 notes: Readiness check

Route: On my own
Hours: total about 1 (45 minutes to 1 hour)

## 1. A Part I server you can build on

Result: **pass** (22 December 2026)

- Highest tag in my learn-mcp fork: `step-21-done` (the check needs `step-07-done` or later).
- Command, run by Claude in `learn-mcp/step-21-capstone-mcp-app`: `npm test -- test/tenancy`
- Output: 2 test files passed, 33 tests passed.

## 2. Git, GitHub Desktop and your Claude project

Result: **pass** once this file is on GitHub. The check needs my fork to show the `step-00: readiness check` commit and the `step-00-done` tag, both made by me.

## 3. A Console workspace with a spending limit

Result: **pass** (22 December 2026)

I chose the zero-cost route (22 December 2026), so a free API key and its daily limit replace the Console workspace and spending limit.

- Provider: Groq, free plan, with no payment card added: yes, no card added.
- Model to start with: `openai/gpt-oss-120b`
- Daily limit: 100 requests and 200,000 tokens a day; also 10 requests and 8,000 tokens a minute. Read on 22 December 2026 from https://console.groq.com/docs/rate-limits. The bootcamp's guide says around 1,000 requests a day, which no longer matches.
- `.env` and `.dev.vars` are git-ignored: yes (checked with `git check-ignore`).
- `.env.example` holds only a placeholder: yes.
- The key is in `.env` only: yes. Claude searched the folder and the Git history without displaying the key.

## 4. Reading an agent loop in TypeScript

Result: **pass** (22 December 2026). My answers, checked by Claude: all three right.

- Where the loop stops: `if (response.stop_reason !== "tool_use") break;` Jab model ko mazeed tool ki zarurat nahi hoti, loop ruk jata hai.
- Where the tool runs: `getStock(sku)` Yahan function execute hota hai aur stock return karta hai.
- What is sent back after it runs: `messages.push({ role: "user", content: results });` Model ko tool_result bheja jata hai, jismein 42 units hota hai.

## 5. Reading a trace

Result: **pass** (22 December 2026). My reading of a small example trace written by Claude; Claude agrees with it.

- Slowest span: Span 4 sab se slow hai (5020 ms), get_purchase_order.
- Tool call that failed, if any: get_purchase_order timeout ki wajah se fail hua. Uske baad model ne dobara tool call ki aur is baar successful ho gaya.

## 6. Managing AI work

Result: **pass** (22 December 2026). My answers, placed under the four parts by Claude: all four are there, and the last line names a real limit.

My four-part brief for "close this week's supplier invoices for one company":

- **Outcome:** Is hafte ke saare invoices check ho chuke hon aur har invoice ka status clear ho.
- **Context:** Purchase Order (PO) aur received goods record se match kare, yani kya mangwaya tha aur kya pohncha.
- **Format:** Manager ke liye ek short table:

  | Invoice | Amount | Status |
  | --- | --- | --- |
  | INV-01 | 5,000 | Matched |
  | INV-02 | 7,000 | Mismatch |

- **Constraints:** Amount match na kare to mismatch mark kare, reason likhe aur manager ko report kare.

What the worker may never do without a person: Bill approve, payment release ya invoice ki amount change na kare.

## Reflection

- What I learned: I learned how to explain our work to customers.
- What was hard, and how I got past it: The Anthropic Console part was hard. I solved it by getting an API key from Groq instead.
- What I will learn next on my own: I will learn to understand code.
