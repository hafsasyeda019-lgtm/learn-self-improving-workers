# Step 15: Invoices as Files

> 🧑‍🏫 **Don't read this page like a book.** Open the bootcamp's folder in Claude Code or OpenCode and say `hi`. Your agent starts your next unfinished step by itself (or type `Teach me step 15` for this one) and takes you through it, one piece at a time ([how it works](../README.md#how-to-use-this-bootcamp-the-ai-teaches-you)).

Real supplier invoices arrive as PDFs, photos and scans, not as tidy rows. In this step the worker takes them in: an uploaded or emailed file is stored in R2 under the company's key, read with Claude's PDF and vision support, and turned into a validated invoice record with a confidence for every field. When the reading is unsure, the worker asks the clerk instead of guessing, and the same invoice sent twice is caught by its fingerprint.

> 🏬 **Stockroom's ask:** Customers forward supplier invoices as PDFs, and some are poor scans. The worker must read them reliably, never guess a total it can't read, and keep the original as evidence for every decision.

> 🎓 **In a class?** This step is part of **class 12 of 20**, with step 14. Open the [class 12 workspace](../docs/classes/class-12.md) for the day's plan and prompts. In class: instructions 1 and 2. At home: instructions 3 to 5, the run evidence, the practice questions and `NOTES.md`. Studying on your own? Follow the step as written and submit once at the end ([semester edition](../docs/semester-edition.md)).

## Learn first

- [30.3 Images, documents and the Files API](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/images-documents-and-files/). How Claude reads an image or a PDF, uploading once and reusing an id, and which faults come from the file.
- [30.2 What crosses the application boundary](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/what-crosses-the-boundary/). What leaves your systems in a request, what comes back and must be checked, and what is kept.
- [21.2 How do I describe a tool to the model?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/a-tool-is-a-name-a-description-and-a-schema/). What a schema can and can't guarantee, now for extracted fields.
- [21.12 What does each call cost, and how do I pay less?](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/tokens-caching-and-what-a-call-costs/). Why a PDF's pages cost tokens, and how to keep that down.
- [31.8 Memory never overrides policy](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/memory-never-overrides-policy/). Memory is not evidence; the original document and the business system are.

**Official docs:**

- [PDF support](https://platform.claude.com/docs/en/build-with-claude/pdf-support) and [Files API](https://platform.claude.com/docs/en/build-with-claude/files).
- [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs). The extracted invoice as a schema.
- [Cloudflare R2](https://developers.cloudflare.com/r2/). Storing the originals.

## Why this step matters

Reading documents is where an AP worker is most often wrong in a way that costs money: a misread total, a missed credit line, the same scan sent twice. A worker that guesses when it can't read is worse than one that asks, because a confident wrong number goes straight to the ledger.

## Why this technology in an AI Worker: R2 and Claude's PDF support

- **What it is.** Cloudflare R2 object storage for the original files, and Claude's PDF and vision input to read them.
- **Why an AI Worker uses it.** The original document is the evidence behind every decision, so it is kept, and Claude can read text, tables and scans in one call.
- **What it solves.** Lost originals, brittle template-based parsing, and numbers nobody can trace back to the page.
- **Alternatives.** A dedicated OCR service before the model, a supplier portal with structured data (best when available), or the MCP File Uploads extension once clients support it.

## What you will learn

- Store each file in R2 under `org:<orgId>:...`, with its content hash, so a duplicate is caught
- Read a PDF or image into a validated invoice record, with a confidence and a page reference for each field
- Ask a person when a field is unsure, instead of guessing
- Check every extracted record against its purchase order before it becomes an invoice
- Measure extraction on a golden set of files, including poor scans
- Make your own design call (when the clerk is asked), defend it against Claude's challenge, and record who decided what

## What you will build

An `/upload` page in the portal and an `invoices@` email route (mocked) that store files in R2 and queue an `extract` job. A Workflow step sends the file to Claude, gets a structured `ExtractedInvoice` with a confidence and page reference per field, validates it with Zod and against the purchase order, checks the hash for duplicates, and either creates the invoice record or asks the clerk in the portal to confirm the unsure fields, with the page shown beside them. A golden set of 20 files, including two poor scans, a duplicate and an invoice with a credit line, joins the eval.

## Key concepts

- **Original as evidence**: The stored file every decision about an invoice can point back to.
- **Field confidence**: How sure the extraction is of each field, which decides whether a person is asked.
- **Page reference**: Where on the document each field was read, so a person can check it in seconds.
- **Content hash**: A fingerprint of the file, which catches the same invoice sent twice.

## Outline

1. Invoices as files
2. Storing originals in R2
3. Reading a PDF into a record
4. Confidence and page references
5. When the reading is unsure
6. Duplicates by fingerprint
7. Measuring extraction

## Prerequisites

- [Step 14](../step-14-cost-and-release-planning/)

## Build it with Claude Code

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read Stockroom's ask and the submission checklist first, go through the prompts below with your agent, one at a time (they are your brief: it explains each one and runs it with you, or you paste it yourself), then improve, check and commit with the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step).

**1. Start a new thread for this step, then copy your step 14 code.**

```text
Copy my step-14 code into step-15-files-in/, skipping README.md, NOTES.md, run.md, eval-report.md, the screenshots, node_modules/, .cloudflare/, .wrangler/, dist/, traces/, .env and .dev.vars. Rename the Workers and hosted resources to step 15, create a Neon branch step-15 from step-14, and point everything at it. Run all tests and the eval.
```

**2. Plan the files path.**

```text
Read the PDF support, Files API and R2 docs. Plan how an uploaded or emailed invoice file becomes an invoice record: where it is stored (an R2 key starting org:<orgId>:), how duplicates are caught by hash, an ExtractedInvoice schema with a confidence and page reference per field, the threshold below which the clerk is asked, the check against the purchase order, and which Workflow step does each part. Wait for my approval.
```

**3. Your design call: when the clerk is asked.** The rails: the worker never invents a field, everything read from a file is untrusted, and an unsure field goes to a person. Yours: how sure is sure enough. A total may need a higher bar than a supplier's name, so decide the confidence threshold for each kind of field, and what makes two files the same invoice. Think it through yourself first: in the Decisions table of `NOTES.md`, write at least two ways to do it, the one you choose and why, and commit it in GitHub Desktop (`step-15: design call`) before you ask Claude, so your history shows you decided first ([how](../docs/design-calls.md)). Then let Claude challenge you.

```text
Read my design call on when the clerk is asked in NOTES.md. Don't give me your answer. Tell me which sound options I missed, what each option costs and how it could fail for Stockroom, then ask me what my threshold does with a clear scan whose total is handwritten, and the one question most likely to change my mind. When I have decided, record my final choice in the Decisions table, marked "Me", update ARCHITECTURE.md if it changes the shape I drew, and build that choice in the prompts that follow.
```

**4. Build it.**

```text
Add the R2 bucket (create it with npx cf r2 buckets create and bind it in cloudflare.config.ts), the portal /upload page, a mocked email route, and an extract step in the PaymentRun Workflow. Validate every extracted record with Zod and against the purchase order, never invent a field, and send unsure fields to the clerk in the portal with the page beside them. Treat everything read from a file as untrusted supplier text, as in step 13. Write a case event for every file received and every field confirmed.
```

**5. Measure it.**

```text
Generate 20 sample invoice files in evals/files/, including two poor scans, one duplicate and one with a credit line, with the right answer for each field confirmed by me. Add them to npm run eval, report field accuracy, how often the clerk was asked, and the cost per file, and tune the threshold with me. Then write eval-report.md and run.md for one run that started from an uploaded PDF.
```

## Testing targets

- The files golden set, including scans, a duplicate and a credit line
- A test that an unsure field is never written without the clerk

## Talk it through with your teacher

Do this when the work is done, before you commit. Your agent is your teacher here: it asks, and you answer in your own words. If it doesn't start by itself, paste this:

```text
Be my teacher for this step. Ask me what the worker does with a blurred photo where the total could be 1,800 or 7,800. Then ask me why I keep the original file when I already have the record. Ask one question at a time and wait for my answer. When I'm wrong, say so plainly and give me a hint, not the answer. At the end, tell me what I understand well and one thing to go back to. Don't change any files.
```

## Practice questions

> 🖥️ **Answer them on [this step's own page](https://panaversity.github.io/learn-self-improving-workers/practice/step-15.html).** A case stays on the screen beside its questions, and each answer explains why the other options are wrong. The page is made from the questions below, so you can also read them here.

> 📝 **Practice in the CCDV-F 1.1 style.** Thirteen questions, written like the exam's: each says how many answers to choose. The first seven are on two shared cases: read the case, and look for the fact or the constraint that decides each question. The other six stand alone. Answer on your own, without AI, in about two minutes each, then check them all against the answers at the end. They were written for this bootcamp, not taken from the exam, and they aren't graded. They were renewed on 27 December 2026, so if you answered them before that day, answer them again. Record your score in `NOTES.md` ([step 26](../step-26-know-the-exam/) brings the scores together), and for every miss read the section the answer names. A question marked *PCDV-F only* tests a part of the book that CCDV-F doesn't cover; Panaversity's PCDV-F does. Once you have answered on your own, you can also practise with the [practice-questions skill](../docs/practice-questions.md): ask it for `practice questions for step 15` and it asks one question at a time, marks your answer from the key and explains it, gives you the `Practice:` lines for `NOTES.md`, offers the book's own quiz questions for this step, and can write new questions on its topics. In a class, practice questions are home work.

#### Case 1: Diesel on the road

> Awash Haulage runs 140 trucks from Adama, in Ethiopia. Drivers pay for diesel with a fuel card and photograph each receipt. The cashier photographs the same receipt and sends it in too, so most receipts arrive twice.
>
> Each station starts its receipt numbers again at 1 every morning.
>
> An AI worker reads each photo in one request. It returns the station, the date, the receipt number and the total. After that, no other step needs the photo. The ink is often weak, so the worker gives a confidence for each field.
>
> The card company has its own system. Within an hour, it shows the station, the time and the total of each payment.
>
> **Constraints**
>
> 1. Drivers are often without a phone signal for two days.
> 2. A receipt that is still open in the evening blocks the driver's card for the next day.
> 3. The tax office takes the card company's records as proof, and never asks for a receipt. The drivers were promised that no data is kept without a use.

**1.** What should the worker compare to find out that two photos show the same receipt? *Choose one.*

- **A.** The station's name and the receipt number
- **B.** The number of the fuel card and the total sum
- **C.** The station, the date and the receipt number
- **D.** The content hash of each of the two files

**2.** The worker reads a total from weak ink, with low confidence. What should happen next? *Choose one.*

- **A.** Compare it with the payment in the card company's system
- **B.** Ask the driver in the app to confirm it or to correct it
- **C.** Ask a larger model to read the photo, and use its answer
- **D.** Leave the field empty, and wait for the cashier's photo

**3.** How should a photo reach the model? *Choose one.*

- **A.** As base64 data in a document block
- **B.** As a Files API id in an image block
- **C.** As base64 data in an image block
- **D.** As a web address in an image block

**4.** The four fields are checked and saved. What should now happen to the photo? *Choose one.*

- **A.** Keep it for five years in the company's own storage
- **B.** Delete it, and keep only the four saved fields
- **C.** Keep it for five years in the Files API, by its id
- **D.** Keep only its content hash, for five years

#### Case 2: Cloth from other museums

> Museo Killari, in Sucre, Bolivia, borrows old cloth from other museums. Each loan has an agreement: a scanned PDF of about 90 pages, with a main part and several annexes. The printed page numbers start again at 1 in each annex.
>
> An annex often changes the main part, with a line such as: "In 7.2, read 40 for 50." The main part doesn't mention the change.
>
> Staff ask an AI worker about an agreement, for example how much light a cloth may get. A loan lasts about five months and brings some 30 questions. The museum's internet line is slow, so one upload to the Files API takes ten minutes.
>
> Before a cloth is moved, a keeper looks up the worker's answer in the signed paper copy. This happens in the storeroom, where no screens are allowed.
>
> **Constraints**
>
> 1. Staff need an answer within two minutes.
> 2. The lenders allow no upload to stay with an outside service for more than 30 days.
> 3. Each loan has $40 for questions. A question that reads a whole agreement costs about $0.50.

**5.** What should the worker send with a question about light? *Choose one.*

- **A.** A summary of the agreement, made at the start
- **B.** The whole agreement, with all of its annexes
- **C.** The pages that the contents list gives for light
- **D.** The pages on which the word "light" is printed

**6.** What should the worker give with each answer, so that a keeper can check it? *Choose one.*

- **A.** The page's place in the PDF file, and the exact words
- **B.** The worker's confidence, and its reason for the answer
- **C.** A link that opens the file at the right page of the scan
- **D.** The annex or part, its printed page, and the exact words

**7.** How long should an uploaded agreement stay in the Files API? *Choose one.*

- **A.** For 30 days, with a new upload if the loan goes on
- **B.** For 90 days, the longest expiry that can be set
- **C.** Until the loan ends, when the code deletes the file
- **D.** For one hour, with a new upload for each question

#### Single questions

**8.** An expense worker accepts receipt photos from phones. Requests for some iPhone photos fail with a 400 saying the image doesn't match its media type. The code labels every upload `image/jpeg`. What is the fix? *Choose one.*

- **A.** Label every upload `application/octet-stream`, so the API works out the real type of each file from its bytes by itself.
- **B.** Retry the failed requests with backoff, since media-type errors often clear on a second attempt.
- **C.** Switch to a larger model tier, which can read more image formats than the current one supports.
- **D.** Check each file's real type, convert unsupported ones such as HEIC, and send the type that matches the bytes.

**9.** A worker in the staging workspace sends a file id copied from a production log, and gets a 404. A developer suggests retrying. What is the right response? *Choose one.*

- **A.** Make the production workspace's files public, so that staging and every other workspace can read any file id taken from production.
- **B.** Upload the file in the workspace that uses it, and never take ids from elsewhere.
- **C.** Copy the production API key into staging, so staging can read the production workspace's files.
- **D.** Retry with backoff, since a 404 on a file id usually means the file is still being processed.

**10.** An invoice worker uploads PDFs through the Files API and then sends each PDF's file id inside an image content block. Every request fails with a 400 that names the content block. What is wrong? *Choose one.*

- **A.** The file id has expired, so the PDF must be uploaded again before each request.
- **B.** The PDF is too large for one request, so it must be split into pages first.
- **C.** A PDF's id belongs in a document block; an image block takes only an image's id.
- **D.** The request needs a beta header for PDFs, which turns image blocks into document blocks.

**11.** A worker receives a 600-page scanned contract bundle and the request fails because it is over the size limit. What should the code do? *Choose one.*

- **A.** Send the bundle in a batch, since batches accept larger files than realtime.
- **B.** Split the PDF, or send fewer pages per request, within the documented limits.
- **C.** Retry with backoff, since size errors often clear when the service is less busy.
- **D.** Raise `max_tokens`, so the response has room for a document of this size.

**12.** An ingestion worker waits and sends the same request again after every failure. Its logs show four kinds of failed request. For which TWO should it stop doing this? *Choose two.*

- **A.** A 429 with the code `enforced_spend_limit_reached` and no `retry-after` header.
- **B.** A 429 with the code `ramp_limit_exceeded` and a `retry-after` header.
- **C.** A 529 `overloaded_error` in a busy hour of the morning.
- **D.** A 400 when it downloads the content of a PDF that it uploaded.

**13.** A worker stores each uploaded invoice file in object storage under its invoice number, such as `INV-1001.pdf`. Two client companies both sent an INV-1001, and one file replaced the other. What is the right key? *Choose one.*

- **A.** The supplier's name and the invoice number, so two suppliers' files never land on the same key.
- **B.** The invoice number plus the upload time, so every upload gets a new key even when the file is the same.
- **C.** A random id for each file, kept in a list the worker reads to find which file belongs to which invoice.
- **D.** A key that starts with the company, `org:<orgId>:...`, and ends with the file's own content hash.

### Answers

<details>
<summary>Open the answers only after you have answered them all</summary>

**1. C.** The driver and the cashier take different photos, so only what is printed can match. The date is needed because the receipt numbers start again each morning. (A) would match a receipt of today with one of yesterday. (B) would join two real payments of the same size on one card. (D) is the best test when the same file is sent twice. Two photos of one receipt are two different files. *Domain 2, Integration Resilience. Read:* [25.9 Validate before downstream code uses it: "Which values does the code check?"](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/validate-before-use/#which-values-does-the-code-check)

**2. A.** The card company's system holds the same total, and the model didn't write it. It settles the doubt within an hour, before the card is blocked (constraint 2). (B) is right when nothing else can settle the doubt. Here the driver may not answer for two days (constraint 1). (C) gives a second guess about the same weak ink, and nothing proves it. (D) may never help, because the cashier's photo shows the same weak ink. *Domain 6, Structured Output and Defensive Parsing. Read:* [25.9 Validate before downstream code uses it: "Which values does the code check?"](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/validate-before-use/#which-values-does-the-code-check)

**3. C.** Each photo is small and is read in one request only. An upload would add a call and a stored copy, and nothing would use the id again. (A) fits a PDF or a text file. A photo belongs in an image block. (B) is the better way for a file that many requests or steps use. Here each id would be used once. (D) fits a public file. These receipts would have to be open to anyone with the address. *Domain 2, Messages API Mechanics. Read:* [30.3 Images, documents and the Files API: "How does Claude read an image or a PDF?"](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/images-documents-and-files/#how-does-claude-read-an-image-or-a-pdf)

**4. B.** Nobody will ask for the receipt again, because the card company's records are the proof (constraint 3). Then the photo is only data without a use. (A) is right when somebody may ask to see the original. Here nobody will, and the drivers were promised something else. (C) keeps the photo without a use as well. The company couldn't even get it back, because the API doesn't return the content of a file that you uploaded. (D) keeps a value that no step compares. Two photos of one receipt have two different hashes. *Domain 2, Application Boundary and Surface Behavior. Read:* [30.2 What crosses the application boundary: "What is kept, where, and for how long?"](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/what-crosses-the-boundary/#what-is-kept-where-and-for-how-long)

**5. B.** Any annex can change a number without naming its subject, so no shorter part is safe. Thirty whole readings cost about $15, well inside the budget (constraint 3). (A) is cheap, but it can leave out exactly the small line that a later question needs. (C) is good practice when the answer stands in one known place. Here an annex may have changed it. (D) misses a line such as "In 7.2, read 40 for 50", which never says the word. *Domain 2, Application Boundary and Surface Behavior. Read:* [30.2 What crosses the application boundary: "What should leave, and what should not?"](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/what-crosses-the-boundary/#what-should-leave-and-what-should-not)

**6. D.** The keeper has only the paper copy in the storeroom. On paper, a page number means something only together with its annex. (A) is exact in the file. On paper nobody can see that a page is number 63 of the scan. (B) says how sure the worker is, but it doesn't show where to look. (C) is the quickest check for a person at a screen. The storeroom has none. *Domain 6, Grounding and Source Citation. Read:* [19.15 What if the policies do not answer the question?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/answers-that-cite-or-abstain/)

**7. A.** The lenders allow 30 days (constraint 2). That needs only about five uploads in a loan, and they can run before anyone asks. (B) needs fewer uploads, but it is three times as long as the lenders allow. (C) is a good rule for a file that is in use. Here a copy would stay for about five months. (D) keeps the copy for a very short time, but most questions would wait ten minutes for the upload (constraint 1). *Domain 2, Application Boundary and Surface Behavior. Read:* [30.2 What crosses the application boundary: "What is kept, where, and for how long?"](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/what-crosses-the-boundary/#what-is-kept-where-and-for-how-long)

**8. D.** Check the media type before you send, and treat a file error as yours to fix. (A) the API needs a supported type that matches the bytes; (B) a mislabelled file fails the same way every time; (C) accepted formats belong to the API, not the model tier. *Domain 2, Integration Resilience. Read:* [30.3 Images, documents and the Files API](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/images-documents-and-files/)

**9. B.** Send a file once and reuse its id, stored with the workspace that can read it; a 404 on a file id is yours to fix. (A) breaks the separation between environments to save an upload; (C) spreads a production key into staging, which is the boundary to keep; (D) the id belongs to another workspace, so it will never be found here. *Domain 2, Integration Resilience. Read:* [30.3 Images, documents and the Files API](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/images-documents-and-files/)

**10. C.** A PDF or a text file goes in a document block, and an image in an image block. (A) an expired or missing id gives a different error; (B) the error names the block, not the size; (D) no header changes which block a PDF belongs in. *Domain 2, Integration Resilience. Read:* [30.3 Images, documents and the Files API](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/images-documents-and-files/)

**11. B.** A file over a limit is yours to fix: split it, shrink it, or send fewer files per request. (A) the per-request limits still apply in a batch; (C) a request over a limit fails every time; (D) the output cap has nothing to do with input size. *Domain 2, Integration Resilience. Read:* [30.3 Images, documents and the Files API](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/images-documents-and-files/)

**12. A, D.** Waiting clears neither. The tier's spend cap holds until the next month or a higher tier. The content of a file that you uploaded can't be downloaded, so the code needs its own copy. (B) a ramp limit clears: wait as `retry-after` says, then grow the load slowly; (C) an overload passes, so back off and try again. *Domain 2, Integration Resilience. Read:* [30.4 Errors by class: retry, fall back or fix](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/errors-by-class/)

**13. D.** Every stored name starts with the company, taken from the verified tenant, and the content hash makes duplicates visible. (A) two companies can buy from the same supplier, so keys still collide across tenants; (B) hides duplicates, and still mixes companies in one name space; (C) a list the worker reads is a second place for tenancy to go wrong. *Domain 7, Deterministic Guardrails and Least Privilege. Read:* [30.2 What crosses the application boundary](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/what-crosses-the-boundary/)

</details>

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the bootcamp repo.

- [ ] Your fork is synced with the bootcamp repo
- [ ] All code for this step is in `step-15-files-in/` and pushed to your fork
- [ ] No secrets are committed, and no sample file holds real data
- [ ] Files are stored in R2 under the company's key, and a duplicate file is caught by hash
- [ ] No extracted field is guessed: unsure fields go to the clerk, with a page reference
- [ ] `eval-report.md` reports field accuracy, how often the clerk was asked and cost per file
- [ ] Tenant isolation: one company's files can't be read, listed or extracted by another, and the cross-tenant suite passes
- [ ] `run.md`, `trace.png` and `portal.png` show a run from an uploaded PDF
- [ ] **Practice questions:** you answered this step's practice questions on your own, without AI, and `NOTES.md` records your score and, for each miss, its domain and the book section you re-read
- [ ] **[Decisions](../docs/design-calls.md):** the Decisions table in `NOTES.md` has this step's design call, marked Me, with the options you weighed and why, committed before the code that builds it, and every other choice that matters, with who decided it
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-15-done` and pushed

## References

- [PDF support](https://platform.claude.com/docs/en/build-with-claude/pdf-support)
- [Chapter 30. Shipping Claude Applications: Files, Surfaces and Resilience](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/)

---

← [Step 14: Model Selection, Cost and Release Planning](../step-14-cost-and-release-planning/) · [Roadmap](../README.md#roadmap) · [Step 16: Resilience and the Production Release](../step-16-resilience-and-production/) →
