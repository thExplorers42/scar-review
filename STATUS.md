# STATUS: supplier-quality (SCAR review on JSM)

**Phase:** 6 (test hard) and 7 (submission kit) are both in progress. Phases 1–5 are done: USER.md, DATA.md, JUDGING-PLAN.md, SPEC.md, the build and the UI pass.
**Updated:** 2026-12-21 06:46 UTC. Account sau. Development build 4.20.0 is deployed. Commit a93071f.

## What works (verified on the demo site)
- **Intake:** a new SCAR request (request type 411 in SQE) gets its supplier (the reporter's JSM organisation), part and lot, plus a public checklist comment.
- **Review:** each supplier reply queues a review. A reply can be a customer comment, a forwarded email or one pasted with "Add a reply received elsewhere".
  - The model extracts verbatim quotes. Code checks every quote against the reply, then fixed rules (C1–C11, Q1–Q6, H1–H2, P1–P2) turn them into findings and questions.
  - The golden SCAR (SQE-17) round 1 gets 9 questions, including "Operator error for the third time" (from SQE-13 and SQE-12).
- **Real browser (signed-in Safari, 1440 px):**
  - The panel renders in the 347 px Jira sidebar with nothing cut off. The collapsed header reads "SCAR review", with the lozenge "9 questions to send".
  - **Send to supplier** works as the engineer: a public comment authored by the signed-in user, status Waiting for customer, round 2.
  - **Add a reply received elsewhere** works: an internal comment, then the review is ready in about 30–40 s.
- **After acceptance:** a repeat SCAR is flagged through the real trigger (SQE-18 → SQE-15), and the daily job ends due watches.
- **Demo data, setup page, Rovo agent:**
  - The demo data loads in about 70 s.
  - The setup page checks for a Jira admin on every resolver.
  - The Rovo agent "SCAR reviewer" has 4 read-only actions (also exposed as MCP tools) and the `supplier-8d-review` skill module.
- **Evaluation:** 17 varied labelled replies (run 2): 16/17 fully right, question precision 97%, recall 100%. On 39 real FDA warning-letter cases (baseline), 91% of in-scope gaps were raised.
- **Docs and checks:**
  - README has a user-flow, architecture and lifecycle diagram (Mermaid, rendered without errors, also exported to `submission/diagrams/`).
  - The MIT licence is added.
  - `forge lint` is clean and all local tests pass.

## In progress
- Waiting for the Forge LLM hourly quota to reset at 07:00 UTC. Then:
  - re-run case V18 (two replies, the later one replaces the root cause)
  - run 3 of the 18 varied cases, and an FDA run with the current prompt
  - fill "Review quality" in the README
- Submission kit: DEVPOST.md, JUDGE-INSTALL.md, DEMO-SCRIPT.md, proof/.

## Not yet verified in the browser (an Atlassian human check is blocking the shared browser, HUMAN-TODO #0)
- Accept, Close as effective, the repeat notice buttons, and the setup page.
- A Rovo chat run (Best Agents proof) and an MCP client call (BLOCKERS 1–2).
- Round-2 review of SQE-17 with the new prompt (this needs quota, not the browser).

## Next
1. Evaluation runs and the README results (above).
2. Browser checks when the human check is cleared.
3. Reset and reseed the demo data. Then run a fresh-install test: uninstall, install, setup, demo data, golden journey.
4. Remove the dev web trigger for the final deploy (Runs on Atlassian).
5. Finish the submission kit, then DONE.md.

## Blockers
None for the build. Human steps are in BLOCKERS.md.
