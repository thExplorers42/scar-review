# SCAR review: final judge-style review (Codegeist 2026)

Reviewer: an independent pass, read cold, as a Devpost judge would read it. Date: 21 Dec 2026.

Read:
- `codegeist-context/JUDGING.md` and `hackathon/` (including `sources/extra-codegeist-main.md` for the prize rules);
- `apps/SHARED-BRIEF.md` with all its UPDATEs, and `apps/FINISH-PLAN.md`;
- the app's README, DONE, STATUS, BLOCKERS, JUDGING-PLAN, USER, SPEC, DATA, DECISIONS and BRIEF;
- `submission/*`: DEVPOST, JUDGE-INSTALL, DEMO-SCRIPT, ARCHITECTURE, `proof/rovo-logs.txt`, `proof/mcp-logs.txt`, and the five gallery images;
- `app/manifest.yml` and `manifest.prod.yml`, `tools/prod-deploy.sh`, a skim of `app/src` (backend, rovo, dev, demo, resolvers, scar) and `eval/REPORT.md`;
- the competition list (`codegeist-context/research/round3/_shared/entries.tsv`).

Ran `node app/test/run.mjs`: 63 checks, all passed, in about a second.

## Verdict in one paragraph

This is a serious, honest entry. It has a real job title backed by cited ads (USER.md), real regulator stakes (QMSR citation counts from the FDA Data Dashboard), and real public-domain test data. The use of FDA warning letters as a benchmark (FDA quotes the firm's answer and then says why it falls short) is the cleverest data idea in the team's portfolio. The pipeline is what a judge hopes for and rarely sees. The model only extracts, code checks every quote word for word, and 21 cited rules plus fixed templates write the questions, so a prompt-injection reply gets nothing. It runs on a **production** install with Rovo and all four MCP tools proven there.

Three things hold it back:
1. **The 8D/CAPA space is the most crowded niche in the competition.** About 15 entries cover it, several pitching "catches repeat failures" or "AI drafts, rules decide". The submission never says how it differs.
2. **Story and proof contradict each other.** The judge path (JUDGE-INSTALL step 7) and the saved Rovo proof both raise a repeat against the very interlock fix the film celebrates. In the proof, the agent then says that fix failed.
3. **One shared Forge LLM quota.** All judge installs share the app's $1-per-hour cap, so a few judges testing in the same hour can hit "AI usage limit" on the golden step.

There is also no film yet. Fix these and it can place in Specialized Industries; the MCP bonus is a realistic win.

## Scores (1–5, 20% each; tie-break order Tech > Design > Impact > Innovation > Presentation)

| Criterion | Score now | Ceiling with the fixes |
|---|---|---|
| Technological Implementation | **4** | 5 |
| Design | **4** | 5 |
| Potential Impact | **4** | 5 |
| Innovation / Idea | **3** | 4 |
| Presentation | **3** (no film yet; the script on paper is a 4–5) | 5 |

### 1. Technological Implementation: 4

**What a judge sees.**
- **Manifest** (`app/manifest.prod.yml`): `jira:issueContext` with `dynamicProperties` and an `entityPropertyExists: scar` display condition, so it is correctly scoped; `DONE.md` checked that it is absent on MCL-1. Also an admin page, an indexed `jira:entityProperty` with 8 JQL aliases, created and commented triggers, an `@forge/events` consumer with a 300 s timeout, a daily scheduled trigger, Forge LLM, a Rovo agent with 4 actions and a skill, `rovo:mcp` and `app.rovo`.
- **Code:**
  - The quote check and the rules are pure and tested (63 checks).
  - The comment classifier separates customer, forwarded, pasted and app comments (`src/lib/scar.js:12-29`).
  - Idempotency uses comment IDs (`firstTimeSeen`).
  - Quota and queue errors land in the panel as readable states (`src/backend.js:80-104`).
  - Rovo and MCP read as the user (`src/rovo.js:41-48`).
- **Evaluation** (`eval/REPORT.md`):
  - 18 of 18 varied cases right, with 100% precision and recall on 31 questions;
  - 52 of 56 FDA gaps raised (93%);
  - 0 invented quotes.
- **Proof on production:** the Rovo answers and all four MCP tools, each with matching `forge logs` lines.

This is not a wrapper and not one hardcoded path: there are five verdict types, follow-up rounds, history matching and promised items.

**What holds it below 5.**
- **The shared LLM quota is a "when tested" risk.** The quota "covers all of the app's environments, installations and models" (`atlassian-forge/docs/platform/forge/runtime-reference/forge-llms-api-pricing.md:194-197`). One judge's run costs about 7 reviews: about 5 to seed the demo, plus 2 golden rounds. JUDGE-INSTALL puts the cap at "roughly 24 reviews" an hour, so three or four judges in the same hour exhaust it. The first thing the next judge sees is "The AI usage limit for this hour was reached". Also, Forge LLM has "No free usage allowance", so check that the developer account has billing set up for January.
- **The headline path is not in the proof.** The pitch is "checked the moment they land", by email or portal (`avi:jira:commented:issue` → customer comment). Every recorded run (DONE.md table, `.dev/prod/golden-*`) uses **Add a reply received elsewhere**, whose resolver queues the review itself (`src/resolvers/index.js:74-81`). Nothing in `submission/proof/` shows a supplier's portal or email reply, or even a forwarded-email comment, starting a review through the trigger. BLOCKERS 3–4 still list the real-email path as open.
- **Test plumbing in the repo's default manifest.** The production build is clean: `tools/prod-deploy.sh` strips the webtrigger and the `devtools` export. But `app/manifest.yml:73-75` (the file `forge deploy` uses, and the one a judge reads on GitHub) declares `devtools-trigger`. Its handler `src/dev.js` has **no key check**, yet offers write operations: `patchScar`, `comment`, `purgeDemo`, `settings` patch and `kvsGet`. Its header says "Removed before submission" (`src/dev.js:1`), which is not true of the repo. A developer following README "Development" gets an unauthenticated write endpoint.

**Fixes to reach 5.**
1. Cut a judge's LLM spend. Seed the demo's five reviews from stored extractions: the seeded texts are fixed apart from dates, so store the extraction and re-run only the quote check and the rules. Only the two golden rounds should be live model calls. That takes a judge's run from about 7 reviews to 2. Confirm billing on the developer account.
2. Prove the trigger path once. Post a normal comment on a SCAR that contains a forwarded-email header, without the paste dialog. Better, sign in to the portal as Dana (a plus-address, so the mail goes to the user's own inbox) and reply. Save the `review queued … source: email or portal` log line to `submission/proof/`. Do it before filming: it is the film's "best" S2 shot.
3. Swap the manifests: make `manifest.yml` the production one and keep the dev webtrigger in a `manifest.dev.yml`. At the least, put a shared-secret check in `devtools` and correct the comment at `src/dev.js:1`.

### 2. Design: 4

**What a judge sees.**
- **The collapsed lozenge answers the main question:** "9 questions to send", "Ready to decide", "Watching, 90 days left" or "Repeat found".
- **Gallery 01 and 02 are the money shots:**
  - a yellow "Operator error for the third time" banner;
  - three quotes stacked, with "SQE-26, 14 Mar 2026 (closed as effective, then the part failed again)";
  - each finding with "Why we ask" and a linked guideline.
- **Gallery 04 is calm:** "Accepted. Watching for a repeat until 21 Mar 2027", an editable "Part number to watch" field, and the earlier SCARs listed with "Failed again" lozenges.
- **Product rules followed:** UI Kit throughout, Jira words, no gimmick names, questions rather than verdicts, every send behind a click. The real-sidebar width fixes (DECISIONS 14–15) show care.

**What holds it below 5.**
- **Gallery 03 shows a stale state.** It reads "Added as an internal comment. Reviewing now." directly above a finished "Complete: every 8D step is covered" review. DONE.md §4 says this wart is fixed, and the code agrees (`panel.jsx:160`). The screenshot predates the fix, and judges will read it as a bug.
- **The gallery crops are poor.** In 01, 02 and 04, about 60% of the frame is generic Jira: "Key details", "raised this request via API", "Similar requests", "Agent sessions", a red "9+" bell and the "SG" avatar. The panel's own headline is cut off at the top in 01, 02 and 03 ("Not complete yet. Check the 9 que…"). The floating Rovo button covers panel text in every frame.
- **The panel is a long scroll in a 347 px column.** With 9 findings, each carrying up to three quote blocks, the engineer scrolls about four screens. There is no compact "9 questions: 1 repeat, 3 missing, 5 weak" line above the list.
- **Every demo request says "Dana Whitfield raised this request via API".** That is true and harmless, but it reads as seeded.
- **"Close as effective" can't be seen by a judge.** It needs 90 days, or a 1-day watch plus the daily trigger. The last state of the lifecycle diagram is only on paper.
- **One manual JSM step:** add Description and Attachment to the request type. It is honest and documented, and it does not touch the judge path.

**Fixes to reach 5.**
1. Retake gallery 01–04 cropped to the sidebar panel plus the issue title, with the headline visible and the Rovo button closed. Swap 05 for a frame that shows the question and a clean answer (see Award strategy).
2. Add one summary line above the findings: "9 questions · 1 repeat · 3 missing · 5 weak". It is cheap and it is what a scanner needs.
3. Seed one demo SCAR that has already reached "Close as effective?" (a fourth live scenario, or a fourth history SCAR left in `watch_ended`). Judges then see the payoff state without waiting.

### 3. Potential Impact: 4

**What a judge sees.**
- **A precise user:** an SQE at a medical-device maker, with Penumbra, XP Power and Northrop Grumman ads quoted with URLs (USER.md).
- **Real voices:** eight Elsmar Cove and review-site quotes with post links.
- **A regulator that checks this loop:** clause 8.5.2 is 2nd (122 of 1,540) and 7.4.1 is 4th (95) since the QMSR took effect (`data/fda-citations/summary.md`).
- **A real defect:** recall Z-0317-2018, "701 of 3,195", checked in `data/openfda-recalls/supplier_narratives_sample.jsonl`. All four recall numbers in `src/lib/demo.js` exist in the data.
- **An honest scope:** no Part 11, no e-signatures, attachments are not read, and the evaluation's limits are stated (README "How to read these numbers").

**What holds it below 5.**
- **Most real 8Ds arrive as an attached PDF, Word or Excel form**, as USER.md step 4 says itself, and the app does not read attachments. A manufacturing judge will ask this first. The app only checks that a document the supplier mentions is attached.
- **The before/after has no measured number.** DEVPOST:202 says "That evidence used to take an afternoon in the SCAR log", and USER.md:63 says "thirty seconds instead of a morning". Neither is measured, which breaks the shared brief's rule that every number is measured or cited.
- **The FDA recall figure flatters the reviewer.** Most FDA cases trigger C1, C4, C5, C8 and C10 whatever the text says (`eval/REPORT.md` per-case table), at 6.5 questions a case. A sceptic will ask what "always ask everything" scores. The README does say the set measures recall only, which is good; the varied set's 100% precision is the stronger number.

**Fixes.**
1. Drop the "afternoon" and "thirty seconds" lines, or time one real manual review of the Calder history and state the number.
2. In README "Review quality", add one line: an "ask every rule" baseline would also raise X of 56 FDA gaps, but would ask 21 questions a case where the reviewer asks 6.5. Lead with the varied set's precision.
3. Say plainly in DEVPOST "What's next" that reading attached forms is the next step, and why it isn't in this build (Forge LLM is text-only). Even better, see "Best imaginable" #1.

### 4. Innovation / Idea: 3

**What a judge sees.** The README and DEVPOST frame it well: review at arrival, questions not verdicts, the supplier's own words, memory across SCARs, and closure tied to a watch. The genuinely new parts:
- the **customer-side** review of an incoming supplier reply, inside JSM's email channel, with nothing new for the supplier;
- **verified quotes** with template-only questions, which makes prompt injection pointless;
- **FDA warning letters as a public benchmark** for corrective-action review.

**What holds it below 5: the field.** `entries.tsv` lists about 15 8D/CAPA entries. Several overlap head-on:
- *CAPA Pilot* ("a Rovo agent that catches repeat failures");
- *QualityTrace* ("Catch repeat defects… finds recurrences");
- *Yokoten 8D* ("spots a returning defect, shows the old root cause and fix");
- *8D Coach for Jira* ("AI drafts, rules decide", close to this entry's "the model reads, code decides");
- *Clean Point* ("checks the 8D the way your customer will");
- *CAPA Copilot* ("Scores every corrective action against ISO 13485… spots recurring failures");
- *Afterfix* ("checks if a fix really held").

A judge who has scored even two of these will read "Operator error for the third time" as familiar. The app's research never looked at them: no competitor file, and no mention in DECISIONS or JUDGING-PLAN. Its BRIEF warned "The general 8D/CAPA tracker space is very familiar. Differentiate on the supplier-facing, email-first, agent-reviewer approach."

**Fixes.**
1. Add two sentences to DEVPOST "Inspiration" (name no one): "Most 8D tools help your own team write an 8D. SCAR review sits on the other side: it reads the supplier's reply the moment it lands in your service desk, quotes only what the supplier wrote, and asks the questions a seasoned SQE would. It was measured against FDA's own critiques of 39 real responses."
2. Put the FDA-benchmark sentence in the film too (one caption is enough). It is the one thing no other entry has.

### 5. Presentation: 3 now

**What a judge sees.**
- **The README top passes the 10-second test:** the one-line pitch, then an 8-box user-flow Mermaid diagram, the architecture in "How it works", and a lifecycle state diagram.
- **DEMO-SCRIPT is properly story-first:** a person in a moment, "One 8D can look fine. Three of them, side by side, can't", the twist at 0:46, Rovo and MCP at 2:12, and the payoff "This time they fixed the sealer, not the operator". Its disclosures are honest.
- **No film, install link or repository link exists yet** (DONE "Human steps left").

**Risks and dated or stale lines.**
- **"Corrective action is the second thing the FDA cites most at device makers this year"** (DEMO-SCRIPT:34). Judged in January 2027, "this year" is wrong. Say "since February" or "in 2026".
- **Stale keys in the script:** "SQE-13 (14 Mar 2026)… SQE-12 (4 Nov 2025)" (DEMO-SCRIPT:35). The site now has SQE-32 to SQE-34. The narration is fine; the shot notes will confuse whoever films it.
- **"Two days later"** (DEMO-SCRIPT:37) doesn't match the round-2 text, which `goldenReply` dates to the fill day, "Installed and validated on {today}". If both rounds are filmed on one day, the dates on screen say the same day. Either film round 2 on a later day or cut "two days later".
- **"49 unit tests"** (DEVPOST:137). The suite has 63. Update it.
- **Inconsistent timing numbers:**
  - Model-time median: README:159 and DEVPOST:140 say 8.1 s; `eval/REPORT.md:19` says 5.6 s for the FDA set and gives no 8.1 s figure anywhere.
  - "Build 4.22.0" (README:156, DEVPOST:138) appears in no report. Production is "app version 2".
  - The wait is "Within seconds" (DEVPOST:55), "about 15 seconds" (README:44) and "15–40 seconds" (JUDGE-INSTALL:35).

  State one source for each number.
- **"Nothing reaches the supplier without that click"** (DEVPOST:58) is contradicted by the default day-one checklist, which is posted automatically as a public comment (README:82, `src/lib/scar.js:102-111`). README:177 words it correctly; match it.

**Fixes.**
1. Record the film from DEMO-SCRIPT under 3:00, after the P0 fixes below, so that S7 shows the clean Rovo answer.
2. Fix the stale lines above. Each is a single-line edit.

## Honesty and install-path checks

- **Made-up data or slop:** none found.
  - Synthetic content is labelled in the product: "(demo)" names, the `demo-data` label, and "Scenario adapted from FDA recall … Companies and people are fictional".
  - The recall numbers and the "701 of 3,195" figure are in the data files. The FDA citation counts have a script and a summary.
  - The round-2 attachments are synthetic `.txt` files named PFMEA, control plan and work instruction. That is fine (the app doesn't read them), but a manufacturing judge will notice that a real PFMEA is a spreadsheet.
- **UI leaking onto other projects:** the panel is scoped by `entityPropertyExists: scar`. Intake sets the property only for the configured project and the SCAR request type (`src/backend.js:41-49`). The absence on MCL-1 was checked in the real browser. The admin page and the agent are site-wide by nature, which is fine.
- **Dates during January judging:**
  - Demo replies are dated relative to the day they are added (`dayText`), and tests guard against fixed 2026 dates. The history SCARs keep fixed past dates (Nov 2025, Mar 2026, May 2026), which still read correctly in January.
  - On the shared demo site, Brightwater's promise ("by 15 January 2027", seeded on 21 Dec) passes mid-judging. Judges install on their own sites, so this only affects the film and the screenshots: film before then, or reseed.
  - The film's "this year" line (above) is the one real date bug.
- **Pitch numbers vs the UI:**
  - "9 questions" matches the UI (gallery 01: "Questions to send (9 of 9)").
  - "Watching, 90 days left" and "until 21 Mar 2027" match.
  - "49 unit tests" and the 8.1 s median don't match their sources.
- **Claims not backed by proof:**
  - "reviewed when it lands" by email or portal (no trigger-path proof);
  - "an afternoon" and "thirty seconds instead of a morning";
  - "Nothing reaches the supplier without that click".
- **Story vs judge path:**
  - JUDGE-INSTALL step 7 (line 41) has the judge raise a repeat against the golden SCAR right after the interlock fix is accepted. The success story then ends in "Repeat found" on day 1.
  - The saved Rovo proof was taken after exactly that. Its Q2 answer (`proof/rovo-logs.txt:64-76`) lists the round-2 process-weakness quote under "Human Error (Repeated)", says "Problems have returned three times", and says "The latest failure (SQE-31) occurred despite these recent error-proofing measures".
  - The tool data had `rootCauseCounts.human_error: 2` and the round-2 cause as `machine_equipment`, so the agent misgrouped them. A judge reading the proof sees the agent contradict the panel, which calls the repeat answered (DECISIONS 20).

## Award eligibility and strategy

**Category: Apps for Specialized Industries. Keep it.** The category text names healthcare and manufacturing, and this entry is both: a medical-device maker and its suppliers, with FDA and QMSR stakes. Business Teams lists "marketing, sales, HR, finance, support, or legal". Supplier quality fits none of them, and moving it there would discard the regulatory framing that makes it credible.

The cost is sibling overlap. The team then has four entries in Specialized Industries (CRA, Robotaxi, Machine Change Log, SCAR review), and MCL is also manufacturing. Prizes are awarded per entry and nothing in the rules forbids it, but the four compete for three places. This one is still more likely to place in Specialized Industries than to be read as a good fit in Business. Keep MCL and SCAR review clearly distinct in their taglines: equipment change history vs supplier replies.

**Only one bonus can be won per submission** ("A submission can win up to one Grand Prize and one Bonus Prize"). Select both if the form allows it. **Lead with Best MCP**; Best Agents is the backup.

| Bonus | Eligible? | Proof in `submission/proof/` today | Verdict and cheap, genuine additions |
|---|---|---|---|
| **Best app with Atlassian MCP** (lead) | Yes: `rovo:mcp` with 4 tools, `app.rovo` tag and keywords, and an MIT `SKILL.md` that doubles as the Rovo skill. The rules text names skill.md files. | Strong. `mcp-logs.txt` has all 4 tools listed and called through `mcp.atlassian.com/forge/<app id>` with OAuth on production, `isError: false`, with 4 matching `forge logs` lines (`"via":"chat or mcp"`). `check-8d-text` returns a full, sensible review of a pasted 3-line 8D. The caller was the team's own `tools/mcp-client`, not a mainstream agent. | **Lead here.** `check-8d-text` is useful to any SQE's own assistant with no Jira data, and the quarterly-review story is plausible. Additions: (1) film S7b with a mainstream client (Claude Code, as JUDGE-INSTALL already shows) and save that transcript as proof; (2) put the `SKILL.md` link and a 3-line "how a third-party agent uses it" in the bonus write-up. Nothing more is needed. |
| **Best Agents** (backup) | Yes: `rovo:agent` with 4 reusable `action`s and a `rovo:skill`. | Mixed. Three real chat answers on production with matching action logs. But Q2's answer misreads the tool data (above), and Q1 leads with the contrived day-1 repeat. The agent is read-only, which is safe and right here, but it does not act. | Probably the most crowded bonus, since nearly every 8D entry ships a Rovo agent. To keep it as a real option: re-run the proof from the film's state (before any repeat), and tighten the prompt and `get-supplier-history` so they group root causes by the returned `category` and mark an answered repeat. Don't add write actions just for the prize. |
| **Best Teamwork Graph** | Not targeted. | – | **Skip.** There is no natural object to connect, and JUDGING-PLAN agrees. |
| **Best Marketplace** | Not eligible without a listing or a review ticket. | – | **Skip for now.** The posture helps (Runs on Atlassian eligible, no egress), but the LLM cost for a free listing and the support burden are real. It is the user's call, and it is not worth capacity before the film. |

## "Best imaginable" pass (for the SQE, within the remaining time, nothing forced)

What would make an SQE say "finally" ten times over:
1. **Read the 8D form the supplier attached.** This is the gap a practitioner will name first. Extract text from PDF, DOCX and XLSX attachments in the Forge function (pure-JS parsers, no egress), and run the same quote check against the extracted text. The quote then becomes "page 2, D4" instead of an email sentence. It fits the existing pipeline exactly (the model extracts, code checks quotes) and turns "attachments are not read" into the headline. It is the one feature that genuinely belongs on the golden journey. Do it only if there is time after the P0s; if not, name it as the next step.
2. **Native queues without a dashboard.** At setup, create saved filters on the indexed property: "SCARs with questions to send" (`scarState = "needs_more"`), "Repeats", "Promised date passed" (`scarPromisedBy < now()`) and "Watches ending this week". This gives the SQE a morning list in Jira's own UI, with no new screen. It uses what Atlassian already does and is cheap.
3. **Effectiveness from more than "no new SCAR".** Real effectiveness is "N clean receipts" (the original brief said so). Even without an ERP, let the engineer log clean incoming lots as a one-click "lot received, OK" note on the watching SCAR, and close on N clean lots or 90 days. This is optional and only worth it if it stays one click.
4. **Keep everything else out.** No portal panel (DECISIONS 16 is right), no scorecard dashboard, and no write actions for the agent just for the prize.

## Prioritised fix list

### P0: blocks a strong submission
1. **Make the judge path survive the shared LLM quota.** Seed the demo's five reviews from stored extractions: quote check and rules only, no model call. Confirm Forge LLM billing on the developer account. A judge's run then costs 2 live reviews instead of about 7. (`src/lib/seed.js`, `src/lib/demo.js`) → Tech, "when tested".
2. **Stop the judge path and the proof from contradicting the story.**
   - Rewrite JUDGE-INSTALL step 7 (and README step 7) to show the repeat on **Kestrel**, not on the golden SCAR: accept Kestrel (already Ready to decide), then raise "Weld defects again, part KP-3005-J" on behalf of Priya Natarajan. This needs no code. Calder then ends at "Watching", as in the film.
   - Then reset the demo and re-run the Rovo proof (`proof/rovo-logs.txt`) and gallery 05 from that state.
   - Make the agent group root causes by the returned `category`, through a prompt line plus a `repeatAnswered` flag in `get-supplier-history`, so it never calls the interlock fix "human error".

   → Tech, Best Agents, Presentation.
3. **Film, upload, install link.** Record from DEMO-SCRIPT after P0 #2, with the "this year" line fixed and S7b using a mainstream MCP client. Share the production distribution link, and paste the link, video and repo URLs into DEVPOST.md and JUDGE-INSTALL.md. → Presentation, both bonuses, Stage 1.

### P1: should do
4. **Prove the automatic path:** one forwarded-email comment, or ideally one portal reply as Dana, that starts a review through the trigger, with the log line saved in `submission/proof/`. Use it as film shot S2. → Tech, Impact.
5. **Fix the judge-visible mismatches:**
   - "49 unit tests" → 63 (DEVPOST:137);
   - one source for the model-time median (8.1 s vs REPORT 5.6 s), and drop "Build 4.22.0" or say what it is;
   - "Nothing reaches the supplier without that click" → mention the optional day-one checklist (DEVPOST:58);
   - remove "an afternoon" (DEVPOST:202) and "thirty seconds instead of a morning" (USER.md:63), or measure them;
   - DEMO-SCRIPT:35 keys (SQE-13/12 → "the two history SCARs") and "two days later" (DEMO-SCRIPT:37).

   → Presentation, honesty.
6. **Add the differentiation sentences** to DEVPOST "Inspiration": the customer side, at arrival in JSM, verified quotes, the FDA benchmark. → Innovation.
7. **Retake the gallery:** panel-cropped, headline visible, no Rovo bubble, no stale "Reviewing now" (03). Add the user-flow PNG as the first gallery image. → Design, Presentation.
8. **Seed one SCAR already at "Close as effective?"** so judges see the lifecycle's end. → Design.

### P2: nice to have
9. **Swap the manifests** so the repo's `manifest.yml` is production. Give `devtools` a shared-secret check, or delete its write operations, and fix the `src/dev.js:1` comment. → Tech (perception, safety for anyone who clones it).
10. **Add a one-line findings summary** above the list ("9 questions · 1 repeat · 3 missing · 5 weak"). → Design.
11. **Add an "ask every rule" baseline line** next to the FDA 93% figure. → Impact credibility.
12. **Read attached 8D forms** (PDF, DOCX, XLSX) with the same quote check, if time allows after P0 and P1. → Impact, Innovation.
13. **Add saved filters at setup** on `scarState` and `scarPromisedBy`. → Design, "use what Atlassian already does".
