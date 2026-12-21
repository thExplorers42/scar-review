# STATUS: supplier-quality (SCAR review on JSM)

**Phase:** DONE (see `DONE.md`). All 8 phases are complete. Only the human steps remain.
**Updated:** 2026-12-21 10:50 UTC. Account yog. The **production** build (app version 2) is the only install on the demo site.

## Done this session
- **Production:** deployed with `tools/prod-deploy.sh --deploy` (no dev web trigger) and installed; the development install was removed. MCP tools were switched on with `apps/tools/mcp-enable`.
- **Judge steps walked on production in the real browser:** setup, demo data, golden journey rounds 1 and 2, accept, repeat found, remove and re-add the demo, and the panel's absence on other projects.
- **Proof on production:**
  - Rovo chat with 3 questions: `submission/proof/rovo-logs.txt`.
  - All 4 MCP tools: `submission/proof/mcp-logs.txt`.
  - Both include the matching `forge logs` lines.
- **Gallery:** 5 production screenshots in `submission/gallery/`.
- **Demo dates are relative:**
  - Seeded replies are dated from the seeding day; the promise date stays ahead.
  - The golden replies are dated when they're filled in, and round 2 names the real history keys.
  - Tests guard against fixed 2026 dates.
- **In-app golden replies:** "Fill in the demo supplier's reply" on the demo SCAR. Round 2 attaches its 3 documents. The fixture files were removed.
- **Remove demo data** button on the setup page, so the demo can be reset without a reinstall.
- **FDA evaluation rerun** on the current build: 52 of 56 (93%). Varied set: 18 of 18 under the current rules. README and Devpost updated.
- **Repeat answered by a new process fix** shows as context and is no longer asked again (DECISIONS 20).

## Site state
Ready for the film: golden SCAR **SQE-37** is waiting for the supplier's reply. Kestrel SQE-35 is ready; Brightwater SQE-36 has the rest promised. History is SQE-32 to SQE-34.

## Next
Human steps only (`DONE.md`): install link, film, YouTube, Devpost.

## Blockers
None. Human steps are in `BLOCKERS.md` and `DONE.md`.
