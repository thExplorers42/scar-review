# STATUS: supplier-quality (SCAR review on JSM)

**Phase:** 6 (test hard: fresh-install golden journey, Rovo and MCP proof) and 7 (submission kit) in progress. Phases 1–5 are done.
**Updated:** 2026-12-21 07:55 UTC. Account mon. Development build 4.22.x deployed (fresh install at 07:06). Commit f16bf1c.

## Done since the last update
- **Fresh install:** purged the demo, uninstalled, reinstalled development, and set up SQE through the real admin page in the browser (`.dev/browser/fresh-setup-*.png`). Settings saved correctly.
- **App renamed** from "scar-probe" to "SCAR review" (GraphQL `updateAppDetails`), so the MCP consent screen and admin list show the right name.
- **Evaluation run 3:** 18 of 18 varied cases fully right (31/31 questions, no extras). Fixes found by it: H2 is dropped when the reply adds a process change; repeat findings quote every earlier answer. README "Review quality" filled.
- **MCP:** tools enabled in admin by the coordinator. The real Atlassian MCP server lists the 4 tools (`.dev/mcp/list.json`). Calls with data wait for the demo seed.
- **Submission kit drafted:** `submission/DEVPOST.md`, `JUDGE-INSTALL.md`, `ARCHITECTURE.md` (with a review sequence diagram), `DEMO-SCRIPT.md`, diagrams in `submission/diagrams/`.
- **Admin page:** the project button is hidden once set up, unless a different project is picked ("Use this project instead").

## Next (in order)
1. 08:00 UTC quota reset: **Add demo data** through the real admin page (`tools/browser/flow-setup.sh <prefix> demo`).
2. Golden journey in the browser: `tools/browser/golden.sh part1 <key>`, attach the round-2 files (`tools/attach.sh`), `golden.sh part2 <key>`.
3. Repeat flow (Kestrel), close-as-effective (dev fast-forward), panel absent on other projects.
4. Rovo chat proof (`submission/proof/rovo-logs.txt`) and MCP calls with data (`submission/proof/mcp-logs.txt`), each with `forge logs`.
5. FDA evaluation on the current prompt (about $1.6 of quota across hours), then update the README and DEVPOST rows.
6. Update the demo-film keys after the reseed; reset the demo to the film state at the end.
7. Production deploy without the dev web trigger; then DONE.md.

## Buddy duty
PRR hit yog's limit at 07:45 (resets 08:20). No target (shi limited to 09:40, mon full). Logged in COORDINATION.md. I resume PRR after 08:20 if it hasn't restarted.

## Blockers
None for the build. Human steps are in BLOCKERS.md.
