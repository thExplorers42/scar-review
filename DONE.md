# DONE: supplier-quality (SCAR review)

SCAR review is a Forge app for Jira Service Management. It reviews a supplier's corrective-action (8D) reply against published 8D rules and the supplier's own SCAR history, quoting the supplier's sentences. It drafts the follow-up questions and watches for repeats after acceptance. It runs as a Rovo agent and as MCP tools.

**State on 2026-12-21, 10:50 UTC:** the **production** build (Forge app version 2) is the only install on the demo site. Development was uninstalled. Code is at commit `13aa36a` or later on `main` in `apps/supplier-quality`. The demo is reset to the film's starting point: the golden SCAR is **SQE-37**, waiting for the supplier's first reply.

## Definition of done, with proof

### 1. A fresh install runs the golden journey without errors (production)
The production install started with empty Forge storage. Every step ran in the real, signed-in browser through the same UI a judge uses. Screenshots and panel text are in `.dev/prod/`.

| Step | Command | Result |
|---|---|---|
| Deploy | `tools/prod-deploy.sh --deploy` (manifest without the dev web trigger; lint, then deploy) | "Deployed SCAR review to the production environment". Forge reports it **eligible for Runs on Atlassian**. |
| Install | `forge install -e production` (dev install removed with `forge uninstall -i …`) | `forge install list`: production only, Up-to-date |
| Setup | `tools/browser/flow-setup.sh .dev/prod/setup setup` | "Requests of type Supplier corrective action (SCAR) in Supplier Quality (SQE) are reviewed." |
| Demo data | `tools/browser/flow-setup.sh .dev/prod/demo demo` | SQE-25 to SQE-30: 3 closed history SCARs, Kestrel **Ready to decide**, Brightwater **Rest promised**, golden **Waiting for supplier** |
| Round 1 | `tools/browser/golden.sh part1 SQE-30` | The in-app **Fill in the demo supplier's reply** fills the reply; the review shows **"Operator error for the third time"** with SQE-26 and SQE-25 quoted, and **9 questions**. Sent: Waiting for customer, round 2. |
| Round 2 | `tools/browser/golden.sh part2 SQE-30` | The fill attaches the 3 documents (PFMEA, control plan, WI). The review shows **Ready to decide**, with every 8D step ✓. **Accept** shows **Watching, 90 days left**, until 21 Mar 2027. |
| Repeat | New SCAR "Seal gap again on pouch part 317036, lot L26-1101", raised on Dana's behalf | SQE-30 shows **repeat_found** (`{"key":"SQE-31","day":1,"of":90}`) |
| Reset | `tools/browser/flow-remove-demo.sh .dev/prod/remove`, then **Add demo data** | 0 demo requests left, then SQE-32 to SQE-37 seeded again |
| Panel scope | `/browse/MCL-1` vs `/browse/SQE-37` | No panel on another app's issue (`entityPropertyExists: scar`); the panel is present on the SCAR |

### 2. `forge lint` is clean
`tools/fx forge lint` gives "No issues found" for the development manifest. `tools/prod-deploy.sh --deploy` lints the production manifest before every deploy, also "No issues found". Unit tests: `node app/test/run.mjs` gives **all passed**. That includes new checks that no demo text keeps a fixed 2026 date.

### 3. Bonus targets, invoked on production, with `forge logs`
- **Rovo agent "SCAR reviewer"** (Best Agents): asked 3 questions in Rovo chat on the production site. The answers cite SQE keys and quote the supplier. Proof: `submission/proof/rovo-logs.txt` (transcript plus `forge logs -e production`: `action list-scars-needing-attention: ok`, `get-supplier-history: ok`, `get-scar-review: ok`, `"via":"jira"`). Screenshot: `submission/gallery/05-rovo-scar-reviewer.png`.
- **MCP tools** (Best MCP): switched on with `apps/tools/mcp-enable "SCAR review"`. All 4 tools were listed and called through `https://mcp.atlassian.com/forge/c3956479-c6c4-4cde-bc7a-624dabeb1a02` with OAuth, and none returned `isError`. Proof: `submission/proof/mcp-logs.txt` (tool list, full results, and the 4 matching `forge logs -e production` lines with `"via":"chat or mcp"`).

### 4. UI pass complete
- The phase-7 pass is commits `49e7217` and `a93071f`, with real-sidebar fixes.
- This session's new UI was checked in real screens: the demo-reply fill in the paste dialog (`.dev/prod/golden-3-modal.png`) and the **Remove demo data** confirmation.
- One wart fixed: the "Reviewing now" note now clears when the review finishes.

### 5. Submission kit drafted
- `README.md`: setup, golden journey, review quality, development and production.
- `submission/JUDGE-INSTALL.md`: install, setup, golden journey, Rovo, MCP enable and connect, reset.
- `submission/DEVPOST.md`: features, technology, bonus write-ups, Runs on Atlassian.
- `submission/DEMO-SCRIPT.md`: story-first, 3 minutes, shot list for the production site.
- `submission/ARCHITECTURE.md` and `submission/diagrams/*.png`.
- `submission/gallery/`: 5 production screenshots.
- `submission/proof/`: Rovo and MCP proof.

### Review quality (current build)
- **39 real FDA warning-letter cases:** 52 of FDA's 56 in-scope gaps raised (93%), 54 (96%) counting items listed as promised, and 0 quotes dropped as invented.
- **18 varied cases:** 18 of 18 fully right. The current rules were re-applied to the cached extractions with no differences.
- Full report: `eval/REPORT.md`.

## Human steps left
1. **Install link:** in the developer console, open Distribution for app `c3956479-c6c4-4cde-bc7a-624dabeb1a02`, enable sharing, and copy the **production** install link into the Devpost form and `JUDGE-INSTALL.md` step 1.
2. **Record the film** with `submission/DEMO-SCRIPT.md`. The site is ready at shot S1: golden SCAR SQE-37, `labels = demo-golden`. For S8, use a one-day watch or the same-day repeat alternative. Production has no time fast-forward.
3. **Upload the film to YouTube** and add the disclosures listed in the script.
4. **Devpost form:** paste `submission/DEVPOST.md`, and add `submission/diagrams/user-flow.png`, `architecture.png` and the 5 gallery images. Review the "AI assistance" paragraph, which is marked *(human)*.
5. **Optional:**
   - a Marketplace listing;
   - the SQE project's email address and "send as" for the demo plus-addresses, so the film can use a real supplier email (`BLOCKERS.md` 3–4);
   - delete the inert portal customer "Probe Supplier Contact" (`BLOCKERS.md` 5).

## Notes for whoever touches the site next
- A reinstall turns the MCP switch off. Rerun `apps/tools/mcp-enable "SCAR review"` after any reinstall.
- To reset the demo: setup page → **4. Demo data** → **Remove demo data**, then **Add demo data**. Delete any request you raised yourself by hand. A reset costs about five AI reviews; Forge LLM allows unpaid apps about $1 per clock hour.
- `tools/browser/*` scripts now target the production admin page (environment `71396ad3-…`).
