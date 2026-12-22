# STATUS: supplier-quality (Same Fault on JSM)

**Phase:** DONE (see `DONE.md`). The final review's P0 and P1 items are fixed. Only the human steps remain.
**Updated:** 2026-12-22. The **production** build (now 2.15.0, which reads PDF 8Ds) is the only install on the demo site.

## Polish check and Best Agents (22 Dec 2026)
- **Every screen was checked on production** from real screenshots: the panel in each state, its dialogs, the SCAR list, the setup page and the tours. After-shots: `submission/ui-upgrade/after-*.png`.
- **Fixed on the way:** the progress bar ran past the edge on a closed SCAR; the header badge covered its label; messages repeated the headline; dates could be a day out in other time zones.
- **Best Agents is the bonus entry.** The agent's review, drafted question, Rovo confirmation and save ran on production: `submission/proof/rovo-agent-review.txt` and `rovo-1` to `rovo-4`.
- **Not run on production:** a real supplier mailbox or portal login, the daily watch timer, **Try again** after an error, saving the setup options, and pasting an 8D into Rovo chat.
- Film: `submission/SHOOT-SCRIPT.md` with props in `submission/shoot-props/`. The sections below describe version 2.6.0.

## Done for the final review (REVIEW-FINAL.md)
- **P0 #1, AI quota:**
  - Demo data is reviewed from stored results, so a reset costs no AI and a judge's run costs 2 live reviews instead of 7 (proof: `submission/proof/demo-seed-logs.txt`).
  - No developer-account setting lifts Forge LLM's $1 per hour for unpaid apps; this is recorded in `BLOCKERS.md`.
- **P0 #2, repeat demo:**
  - The repeat step is on Kestrel now, and Calder ends at Watching.
  - `get-supplier-history` returns `rootCausesByCategory`, and the agent groups only that way.
  - Rovo was re-run after a reset: "Human Error (2 repeats)", with the interlock noted. Gallery 05 was retaken, and 06 added (the Kestrel repeat).
- **P0 #3, text:**
  - "in 2026" and "68 tests";
  - medians quoted per evaluation set;
  - unmeasured time claims removed, and the click claim qualified;
  - a paragraph on how this differs from other 8D/CAPA tools.
- **P1:**
  - A forwarded email added as a comment started a review by itself (`submission/proof/auto-review-logs.txt`). Real mailbox and portal replies are stated as not tested.
  - Gallery 01–04 were retaken with the headline in view.
  - `app/manifest.yml` is now the production manifest. The dev web trigger is added only by `tools/dev-deploy.sh`, behind a development-only key (DECISIONS 30).
- **Coordinator notes:**
  - The Devpost bonus line led with Best MCP then. It is Best Agents now.
  - The tagline stays distinct from Machine Change Log's.
  - The `ignoreSelf` check found no app-made path that waits for a trigger (DECISIONS 29).

## Site state
Ready for the film:
- Golden SCAR **SQE-50**, waiting for the supplier's reply.
- Kestrel SQE-48, ready.
- Brightwater SQE-49, rest promised.
- Brightwater history SQE-47, at Close as effective?.
- Calder history SQE-45 and SQE-46, closed.

## Next
Human steps only (`DONE.md`): install link, film, YouTube, Devpost.

## Blockers
None. Human steps are listed in `BLOCKERS.md` and `DONE.md`.
