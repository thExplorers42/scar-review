# DONE: supplier-quality (Same Fault)

Same Fault is a Forge app for Jira Service Management. It reviews a supplier's corrective-action (8D) reply against published 8D rules and against the supplier's own SCAR history, and it quotes the supplier's own sentences. It drafts the follow-up questions and watches for repeats after the engineer accepts a reply. It also runs as a Rovo agent and as MCP tools.

**Now (22 December 2026):** production 2.15.0, with the new screens, the reviewer agent and PDF 8Ds. See STATUS.md and `submission/proof/rovo-agent-review.txt`.

**State on 2026-12-21, 12:10 UTC, before the UI upgrade and rename. Everything below was proven on 2.6.0:**
- The **production** build (Forge app version 2.6.0) is the only install on the demo site.
- The code is the latest commit on `main` in `apps/supplier-quality`.
- `app/manifest.yml` is the production manifest, with no web trigger.
- The demo is reset to the film's starting point. The golden SCAR is **SQE-50**, waiting for the supplier's first reply.

## Definition of done, with proof

### 1. A fresh install runs the golden journey without errors (production)
Every step ran in the real, signed-in browser, through the same UI a judge uses. Screenshots and panel text are in `.dev/prod/`. Gallery images are in `submission/gallery/`.

| Step | How | Result |
|---|---|---|
| Deploy | `tools/prod-deploy.sh --deploy`: it deploys `app/manifest.yml` as it is and refuses if a web trigger appears, then lints and deploys | Deployed to production as version 2.6.0 (under the old name, SCAR review). Forge reports it **eligible for Runs on Atlassian**. |
| Install | `forge install -e production` | `forge install list` shows production only. |
| Setup | `tools/browser/flow-setup.sh … setup` | "Requests of type Supplier corrective action (SCAR) in Supplier Quality (SQE) are reviewed." |
| Demo data | **Remove demo data**, then **Add demo data** | Requests SQE-45 to SQE-50:<br>• 2 closed Calder history SCARs<br>• the Brightwater history SCAR at **Close as effective?**<br>• Kestrel at **Ready to decide**<br>• Brightwater at **Rest promised**<br>• the golden SCAR, waiting for the supplier<br>The 5 seeded reviews ran from stored results: `llmMs` 0, no AI cost (`submission/proof/demo-seed-logs.txt`). |
| Automatic review | A forwarded supplier email added as a comment, with no click in the panel | "review queued … source: forwarded email", then 9 questions in about 11 s (`submission/proof/auto-review-logs.txt`). A real supplier mailbox or portal login was not used; the proof says so. |
| Round 1 | The in-app **Fill in the demo supplier's reply** | **"Operator error for the third time"**, with both earlier Calder SCARs quoted and 9 questions (gallery 01, 02). Sent, then Waiting for customer. |
| Round 2 | The fill also attaches the 3 documents | The temperature interlock answers the repeat ("error-proofed this time"). Every 8D step is ✓, so the SCAR is **Ready to decide** (gallery 03). |
| Accept | **Accept response** | **Watching, 90 days left** (gallery 04). |
| Repeat | Accept Kestrel, then raise "Weld defects again on forceps jaw, part KP-3005-J" on Priya's behalf | Kestrel shows **Repeat found**, day 1 of 90, with **Reopen and send**. Calder stays at **Watching** (gallery 06). |
| Reset | **Remove demo data**, then **Add demo data** | 0 demo requests left, then the set is seeded again. |
| Panel scope | Open `/browse/MCL-1` and an SQE SCAR | No panel on another app's issue (`entityPropertyExists: scar`). The panel shows on the SCAR. |

**`ignoreSelf`:** both triggers ignore the app's own events. No app-made step waits for a trigger:
- the seed job calls `intake` and `runReview` itself;
- the panel's dialogs queue their review in the resolver.

The seed log above shows every seeded review finished in the seed job (DECISIONS 29).

### 2. `forge lint` is clean
- `tools/fx forge lint` on `app/manifest.yml` (the production manifest) gives "No issues found".
- The development build adds only the key-checked web trigger. Its manifest is identical to the last development manifest that linted clean (DECISIONS 30).
- `node app/test/run.mjs`: **68 tests, all passed**. They include stored demo reviews hydrated for a January 2027 date, and a check that no demo text keeps a fixed 2026 date.

### 3. Bonus targets, invoked on production, with `forge logs`
- **MCP tools** (Best app with Atlassian MCP, the lead bonus):
  - switched on with `apps/tools/mcp-enable "Same Fault"`;
  - all 4 tools were listed and called through `https://mcp.atlassian.com/forge/c3956479-c6c4-4cde-bc7a-624dabeb1a02` with OAuth;
  - none returned `isError`.

  Proof: `submission/proof/mcp-logs.txt`.
- **Rovo agent "Same Fault"** (Best Agents): asked 3 questions in Rovo chat after the demo reset, from 11:56 to 11:57 UTC. The answers:
  - list the repeat and the SCAR to close;
  - group Calder's root causes exactly as `get-supplier-history` returns them ("Human Error (2 repeats)"), and note the interlock that changed the process;
  - list Brightwater's promised items.

  The forge logs show 3 actions `ok`, `"via":"jira"`. Proof: `submission/proof/rovo-logs.txt`. Screenshot: gallery 05.

### 4. UI pass complete
- Phase-7 pass: commits `49e7217` and `a93071f`.
- Real-sidebar fixes: the "Reviewing now" note clears when the review ends.
- Gallery 01–04 were retaken with the panel's headline in view.

### 5. Submission kit drafted
- **`README.md`:** setup, the golden journey, review quality, development and production.
- **`submission/JUDGE-INSTALL.md`:** install, setup, the golden journey, the Kestrel repeat in step 7, Rovo, MCP enable and connect, reset, and the AI quota.
- **`submission/DEVPOST.md`:**
  - tagline: different from Machine Change Log's;
  - category: Specialized Industries;
  - bonus order: Best MCP first, then Agents;
  - the gallery list with captions;
  - how Same Fault differs from other 8D/CAPA tools.
- **`submission/DEMO-SCRIPT.md`**, **`submission/ARCHITECTURE.md`** and `submission/diagrams/*.png`.
- **`submission/gallery/00–06`** and **`submission/proof/`**: MCP, Rovo, the automatic review and the demo seed.

### Review quality (current build)
- **39 real FDA warning-letter cases:** the app raised 52 of FDA's 56 in-scope gaps (93%), or 54 (96%) counting items listed as promised. 0 quotes were dropped as invented.
- **18 varied cases:** all 18 fully right under the current rules.
- Full report: `eval/REPORT.md`.

## Human steps left
1. **Install link:**
   - In the developer console, open Distribution for app `c3956479-c6c4-4cde-bc7a-624dabeb1a02` and enable sharing.
   - Put the **production** install link into the Devpost form and into `JUDGE-INSTALL.md` step 1.
2. **Film** (the coordinator's), from `submission/DEMO-SCRIPT.md`:
   - The site is ready at shot S1: the golden SCAR is SQE-50 (`labels = demo-golden`).
   - S8 uses the Brightwater history SCAR at **Close as effective?**.
   - The repeat alternative uses Kestrel, SQE-48.
3. **YouTube upload,** with the disclosures listed in the script.
4. **Devpost form:**
   - Paste `submission/DEVPOST.md`.
   - Upload the gallery in the listed order.
   - Review the *(human)* "AI assistance" paragraph.
5. **Optional:**
   - a Marketplace listing;
   - the SQE project's email address and "send as" for the demo plus-addresses, so a real supplier email can be filmed (`BLOCKERS.md` 3–4);
   - delete the inert portal customer "Probe Supplier Contact" (`BLOCKERS.md` 5).

## Notes for whoever touches the site next
- **MCP after a reinstall:** a reinstall turns the MCP switch off. Run `apps/tools/mcp-enable "Same Fault"` again.
- **Reset:** setup page → **4. Demo data** → **Remove demo data**, then **Add demo data**. Delete any request you raised yourself by hand.
- **AI cost:** a reset costs no AI. Each golden journey costs 2 live reviews, about $0.03 each, under Forge LLM's $1 per hour for unpaid apps, which every install shares.
- **Development tooling** (`tools/dev`, `eval/run.py`, the ui-preview capture) needs three things:
  - a development install;
  - `tools/dev-deploy.sh`;
  - a fresh `tools/.devtools-url`.

  Development is not installed now.
