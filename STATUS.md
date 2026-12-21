# STATUS: supplier-quality (SCAR review on JSM)

**Phase:** 5 (build) is nearly done; phase 6 (test hard) has started. Phases 1–4 are done: USER.md, DATA.md, JUDGING-PLAN.md, SPEC.md.
**Updated:** 2026-12-21 05:05 UTC

## What works (verified on the demo site, app version 4.x, development)
- **Intake:** a new SCAR request (request type 411 in SQE) gets its supplier (the reporter's JSM organization), part and lot, and a public checklist comment. The created trigger queues it.
- **Review:** a supplier reply (a customer comment, a forwarded email, or a reply pasted with "Add a supplier reply") queues a review.
  - The model extracts verbatim quotes; code checks every quote against the reply, then fixed rules (C1–C11, Q1–Q6, H1–H2, P1–P2) make findings and questions.
  - The golden SCAR (SQE-17) gets 9 findings in about 11 s, with 0 dropped quotes. These include "Operator error for the third time" (SQE-13 and SQE-12) and "Retraining again, as in SQE-13, which didn't hold".
- **Verdicts on the demo data:** Kestrel SQE-15 is ready (its two evidence files are attached). Brightwater SQE-16 is waiting for the rest (the full 8D is promised by 15 Jan 2027).
- **After acceptance:**
  - A new SCAR for the same supplier and part, raised through the real trigger, flags the watched one as repeat_found (SQE-18 → SQE-15, "day 1 of 90").
  - The daily job ends due watches with an internal note.
- **Demo data:** `seedRecords` runs in the queue consumer (about 70 s). It creates 3 imported closed SCARs, 3 live SCARs and evidence files, and its progress shows on the setup page.
- **Setup admin page:** picks the service project, creates the SCAR request type, sets options and loads demo data. Every resolver checks for Jira admin.
- **Panel resolvers:** each one checks EDIT_ISSUES before the app writes as itself.
- **Queue:** pushes retry for about 17 s, because queue pushes fail with 400 for 1–2 minutes after a deploy (seen live). If the retries fail, the request shows an error state with "Review again", and intake falls back to running inline.
- **Rovo agent "SCAR reviewer":**
  - Four read-only actions, also exposed as MCP tools (`rovo:mcp`, `app.rovo` metadata): list-scars-needing-attention, get-scar-review, get-supplier-history and check-8d-text.
  - The logic is verified live through the dev web trigger. Each action logs `action <name>: ok`.
- `forge lint`: no issues. Local tests: 38 pass (`node test/run.mjs`, run from codegeist-context with mise).

## Not yet verified (needs the browser sign-in, HUMAN-TODO #1)
- The panel and setup page in a browser.
- The asUser resolver flows: send questions, accept, close, the repeat notice, setup's request-type creation and creating the demo customers.
- A Rovo chat run and an MCP client call (BLOCKERS 1–2).

## Next
1. A labelled evaluation set of varied supplier replies: precision and recall per rule, with prompt and rule fixes.
2. A local UI render harness (UI Kit tree drawn with Atlaskit, screenshots), then the UI/UX pass.
3. Reset the demo data, then remove the dev web trigger for the final deploy (Runs on Atlassian).
4. The submission kit: README, judge steps, Devpost text, the 3-minute story-first script, the architecture diagram. Then DONE.md.

## Blockers
None for the build. Human steps are in BLOCKERS.md.
