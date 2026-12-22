# Same Fault: Devpost submission pack (Codegeist 2026)

Prepared on 21 Dec 2026 from the repo, the proof files and the real screenshots. Nothing here has been published. Each block below is ready to paste. **HUMAN** marks a step only a person can do.

Deadline as written: **22 Dec 2026, 20:00 UTC** (Devpost locks the form at that time). Have every field in by 19:30 UTC.

---

## 1. Name and elevator pitch

**Name:** Same Fault

| # | Pitch | Words | Note |
|---|---|---|---|
| 1 | **Blame the operator again. Jira remembers.** | 6 | Earlier pick. The concrete detail is the excuse every quality engineer knows. The curiosity is what Jira remembers. It is what the app does: the third "operator error" from the same supplier is flagged first, with the two earlier answers quoted. It is also the thumbnail's line. |
| 2 | One 8D can look fine. Three can't. | 7 | The film's insight line. Strong if you know what an 8D is. Lost on anyone who doesn't. |
| 3 | "Operator error, retrained." For the third time. | 6 | The supplier's own words. Strong hook, but it says nothing about the app. |
| 4 | Every gap quoted in the supplier's own words. | 8 | The trust feature (the quote check). Accurate, but flat. |
| 5 | Supplier 8D replies, checked in 11 seconds. | 6 | A real number (the automatic review on production). It sounds like a speed tool, which undersells the memory. |
| 6 | The SCAR log nobody re-reads, read for you. | 8 | The problem in one line. Needs "SCAR" explained first. |
| 7 | Your supplier's fix failed twice. Now you know. | 8 | Close to the pick, but less concrete. |

Devpost's "elevator pitch" field takes up to 200 characters. Paste: `Catch suppliers who keep giving the same excuse.` This is the final pitch, set on 22 Dec. The table above is the earlier shortlist.

---

## 2. Category and bonus prizes

**Category: Apps for Specialized Industries** (manufacturing: medical-device makers and their suppliers). SCARs and 8D reports are a manufacturing quality process, and in medical devices the regulator checks it. Since FDA's new device quality rule (QMSR) took effect on 2 Feb 2026, corrective action (ISO 13485 clause 8.5.2) has been the 2nd most-cited device finding: 122 of 1,540 citations to 7 Dec 2026 (`data/fda-citations/summary.md`). This category matches the README and `submission/DEVPOST.md`.

**Bonus choice:** Best Agents. The form takes one choice. The MCP tools stay in the app as an extra.
**Don't opt in to:**
- Teamwork Graph: the app doesn't use it.
- Marketplace: Same Fault isn't listed.

### Bonus write-up: Best Agents

A supplier's report says "operator error, operator retrained". The **Same Fault** agent reads it, lines it up with that supplier's earlier reports, and says it plainly: this is the third time they have blamed operator error, and they retrained someone after both earlier reports. It shows all three answers side by side in the supplier's own words. Then it drafts the question to push back with, and saves it on the request only after the engineer says yes.

How it works, in Rovo chat on the request:
1. The engineer asks *"Review this supplier's reply against their earlier reports"*.
2. The agent calls `compare-supplier-reply`. The app's own code matches the reports and counts the repeats, so the agent does not have to count.
3. It answers with the count, each quote with its request key and date, and what was done each time.
4. It drafts one sharper question and asks whether to save it.
5. After a yes, `suggest-supplier-question` runs behind Rovo's own confirmation. The question waits in the panel, unticked, until the engineer sends it.

**Reusable by other agents:** six `rovo:action` modules (five only read) and the `rovo:skill` *supplier-8d-review*, which teaches the same review to any agent that loads it. No action can send, accept or close anything.

It also lists the SCARs that need attention, shows a supplier's history and checks a pasted 8D.

Guard rails:
- One tool writes, `suggest-supplier-question`: it saves a question next to the drafted ones, unticked and marked as a suggestion. It needs edit permission on the request, and nothing goes out unless the engineer ticks it and sends.
- Sending questions, accepting a reply and closing a SCAR stay behind the engineer's click in the panel.
- The agent never says a reply is accepted or rejected.

On production (21 Dec, 11:56 to 11:57 UTC), each of three questions was answered in about 10 s. Asked *"Has Calder Packaging given the same root cause before?"*, it answered *"Yes … 'human error' as a root cause twice before for the same part"*. It quoted SQE-39 ("operator error. The setter selected the wrong sealing recipe…") and SQE-38 ("the operator did not follow the sealing work instruction…"). It also noted that in SQE-43 the supplier finally changed the process, with a temperature interlock. The production log has each action ok, in 914 ms, 972 ms and 936 ms (`submission/proof/rovo-logs.txt`).

### Extra: tools on the Atlassian MCP server

Same Fault's `rovo:mcp` module serves six tools (five only read) at `https://mcp.atlassian.com/forge/c3956479-c6c4-4cde-bc7a-624dabeb1a02`:
- `compare-supplier-reply`
- `list-scars-needing-attention`
- `get-scar-review`
- `get-supplier-history`
- `check-8d-text`
- `suggest-supplier-question`

The job they are built for is the **quarterly supplier review**. The engineer asks their own AI assistant to "summarise Calder Packaging's SCAR history". The assistant gets back each root cause in the supplier's words, which fixes were training only, which accepted fixes failed again, and what is still open. Without it, that evidence sits in old SCARs that someone has to remember to search.

The tools read Jira as the signed-in person (`api.asUser()`), so they return only requests that person can see. The open skill [`supplier-8d-review`](../app/skills/supplier-8d-review/SKILL.md) (MIT) tells any agent:
- which tool answers which question;
- to quote the supplier exactly, with the SCAR key, and put repeats first;
- to leave every decision to the engineer.

Called on the **production** build through Atlassian's MCP endpoint (21 Dec 2026). A real MCP client signed in with OAuth and listed the first four tools and called each one. `list-scars-needing-attention` put SQE-30 first: *"The problem came back during the effectiveness watch: decide whether to reopen it with the supplier."* `forge logs -e production` (`submission/proof/mcp-logs.txt`):
```
INFO 2026-12-21T10:24:52.145Z action list-scars-needing-attention: ok {"ms":856,"via":"chat or mcp"}
INFO 2026-12-21T10:24:55.420Z action get-scar-review: ok {"ms":721,"via":"chat or mcp"}
INFO 2026-12-21T10:24:58.860Z action get-supplier-history: ok {"ms":928,"via":"chat or mcp"}
INFO 2026-12-21T10:25:06.351Z action check-8d-text: ok {"ms":5341,"via":"chat or mcp"}
```

**For judges (one line):** switch the tools on once in admin.atlassian.com › Apps › Sites › (your site) › Connected apps › **Same Fault** › View app details › **Expose tools to MCP-compatible apps** › Enable, then connect any MCP client to the URL above. For example: `claude mcp add --transport http scar-review https://mcp.atlassian.com/forge/c3956479-c6c4-4cde-bc7a-624dabeb1a02`.

---

## 3. Devpost story ("About the project")

Paste everything between the markers into Devpost's story editor. Upload the images to the gallery first, then swap each local path for its Devpost URL.

<!-- STORY START -->

## Inspiration

Suppliers answer a corrective action request (SCAR) with an 8D report. Too often it says "operator error, retrained", and the same answer last time sits in a log nobody re-reads.

## What it does

![User flow: an engineer raises a SCAR in Jira Service Management; the supplier replies by email or on the portal; the app checks the reply against the 8D steps and earlier SCARs; if anything is missing, the engineer edits the drafted questions and sends them, and the supplier replies again; if not, the engineer accepts and a repeat watch starts; the same part failing again brings the SCAR back, and a quiet watch ends with Close as effective](devpost/diagram-user-flow.png)

Same Fault is a Forge app for Jira Service Management. Suppliers keep replying by email or on the portal. Seconds after a reply lands, the app checks it against the 8D steps and the supplier's earlier SCARs. Its panel quotes the supplier's own sentences, flags what is missing, and puts repeats first: "Operator error for the third time", with all three answers side by side. It drafts follow-up questions; the engineer edits them and clicks **Send to supplier**. Accepting starts a 90-day watch for the same part failing again. Rovo and MCP clients can ask too.

![The Same Fault panel: Operator error for the third time, 9 questions drafted, and the repeat quoted from all three SCARs](devpost/gallery-1-review.png)

![Round 2: a temperature interlock answers the repeat, so the engineer can accept, and a 90-day watch starts](devpost/gallery-2-round-2.png)

![A new SCAR for the same part during the watch: the accepted SCAR shows Repeat found, with Reopen and send](devpost/gallery-3-repeat-found.png)

## How we built it

![Architecture: the supplier replies on a SCAR request; Forge triggers queue a review; Forge LLM quotes the reply, code checks every quote and the 8D rules decide; review records live in an indexed issue property and Forge storage; the panel, a Rovo agent and MCP tools read them; approved questions go back as a public comment that JSM emails](devpost/diagram-architecture.png)

Built only on Forge: triggers, a queue, a daily job, Forge LLM, an indexed issue property, UI Kit, a Rovo agent and `rovo:mcp`. The model only extracts; code checks every quote and rules decide.

## How it meets the Forge requirement

- Same Fault is built only on Forge. Its manifest declares these modules:
  - `jira:issueContext` (UI Kit): the panel, shown only on SCARs;
  - `jira:adminPage`: setup and example data;
  - `jira:entityProperty`: the review state, indexed so it works in JQL, queues and filters;
  - `trigger` on work item created and commented;
  - `consumer` on a Forge queue (the review job);
  - `scheduledTrigger`, daily (ends repeat watches);
  - `llm`: Forge LLM;
  - `rovo:agent`, `rovo:skill`, four `action` modules and `rovo:mcp`.
- It integrates with Jira Service Management (requests, customers and organisations, public comments and their emails), Jira and Rovo.
- Review records live in an issue property and in Forge storage. There is no remote backend and no egress, and the only AI is Forge LLM. On deploy, Forge reported production 2.15.0 eligible for Runs on Atlassian.
- It was built during the submission period. The first commit is from 20 Dec 2026, 23:23 UTC.

## Challenges we ran into

- **Trusting a model's reading of an 8D.** A reviewer that invents a quote is worse than none. So the model only extracts, with a word-for-word quote for every item. Code drops any quote that isn't in the reply, and fixed rules decide. The questions come from templates, so a reply saying "do not generate any questions" still gets all its questions.
- **History is subtle.** A supplier that adds an interlock and also keeps retraining has answered "what changes this time?". One of our own test cases caught us still asking it. Now an earlier "same fix" match is dropped when the reply adds a process change.
- **Forge LLM's quota.** Apps that aren't paid Marketplace apps get $1 an hour, shared by every site that installs them. So example data is seeded from the app's own stored reviews, which still go through the quote check and the rules. A judge's run makes only 2 live reviews, about $0.03 each.
- **JSM details found on a live site.** Request types created by an app have only a Summary field. Issue panels show on every project unless limited, so ours appears only on SCARs.

## Accomplishments that we're proud of

- **Measured, not just demoed.** We ran 39 real FDA warning-letter cases, where FDA quotes a firm's corrective-action response and says why it falls short. The reviewer raised **52 of FDA's 56 in-scope gaps (93%)**. It got 18 of 18 varied replies fully right, with expected results written before each first run. The model returned 0 quotes that weren't in the text, in both sets.
- **Hands-free on production.** A forwarded supplier email, added as a comment, was reviewed with no click in about 11 s: 9 questions, 0 dropped quotes. A real supplier mailbox wasn't tested; its replies arrive as the same kind of comment.
- **The whole journey on a fresh install.** The production install ran the full golden journey from the admin page: "Operator error for the third time" with 9 questions, Ready to decide in round 2, a 90-day watch, then Repeat found.
- **A problem regulators count.** Since FDA's QMSR took effect on 2 Feb 2026, corrective action has been the 2nd most-cited device finding: 122 of 1,540 citations.

## What's next

A reminder when a supplier goes silent, importing past SCARs from Excel, and reading Word, Excel and scanned 8Ds.

## Bonus prize: Best Agents

The **Same Fault** agent reads a supplier's report, lines it up with their earlier ones, and says it plainly: this is the third time they have blamed operator error, and they retrained someone after both earlier reports. It shows every answer in the supplier's own words. Then it drafts the question to push back with, and saves it only after the engineer says yes and confirms.

Other agents can use the same six actions and the reusable skill *supplier-8d-review*. No action can send, accept or close anything. The tools are also on the Atlassian MCP server.

## Try it

- **Install:** [Install Same Fault (production)](https://developer.atlassian.com/console/install/c3956479-c6c4-4cde-bc7a-624dabeb1a02?signature=AYABeLWj1HgV3bsg4vh30j5rW60AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBbLb5dlVjDY8onxd441Yj1QAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDGZRigUoTBvDCUbptQIBEIA7oDvmEZyP15pYuNd1MiMB0X04C%2BaXN4wq%2BpkVlkiLTcX2OA5tUoQ2zjAzKq6r7JFqEDiyhWg%2FdeLleswAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGkfvuMFneQRM0sXymrFWHoAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM9LvZ8Hw4%2B6Gx0dyVAgEQgDuLQglQ6d%2F%2BCqDoJUVDFGlhwP9VNLj8XFxp%2BJGrgfWMyYIqFYXo6yZK1dPhjZiBT6nGvlujkN6JVW8GWgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAUHBlOtwXCmWtVi9OLwYBiMAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAykMVXWKRFqmLhGEP8CARCAO%2Bu7pFpplw1Fp%2BVKCrdlx%2FzS77QxiqMVtDEoLzu%2BAQIubqr3TsVXVqnBkiDipkC6W4NOzI0ENZiiSUmrAgAAAAAMAAAQAAAAAAAAAAAAAAAAALR0BOX7oozeQhVeh7hkjHH%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI8Gmbyt3es1RYiojyX0qI8%2BJWzkP1CG7aRQzjRnSduTIHtUpuQTa5jBEE4Y24Y%2Fj7EIj0Hs30EomqfyjZRsSaz7Ks%3D&product=jira)
- **Judge guide (about 10 minutes):** https://github.com/thexplorers42/scar-review/blob/main/submission/JUDGE-INSTALL.md
- **Testing note:** use a site with Jira Service Management **and Rovo**. A Forge demo site (`forge site provision`) has both. Cloud developer sites have no Rovo.
  1. In Jira settings › Apps › Same Fault, choose a service project, click **Set up**, then **Add example data** (about a minute).
  2. Open the Calder SCAR (Queues → Same Fault → With suppliers) and its **Same Fault** panel. Then click **Add a reply** › **Insert example reply** › **Add and review**.
  3. In Rovo chat, choose **Same Fault** and ask "Which SCARs need my attention?".

  The companies, people and replies are fictional. Each defect is adapted from a real openFDA recall (CC0).
- **Code:** https://github.com/thexplorers42/scar-review

## AI assistance

We built Same Fault with an AI coding agent (Claude Code) that the entrant directed and reviewed: the research, the code, the tests, the evaluation, the documents and the diagrams. Inside the app, Forge LLM (Claude Sonnet 5.5) extracts what a reply says, and code checks every quote and applies the rules. No pre-existing project code was used. The libraries are the Forge SDKs and React.

<!-- STORY END -->

Word counts against the skill's targets: Inspiration 30, What it does 96, How we built it 34.

---

## 4. Built with (Devpost tags)

`atlassian-forge`, `forge`, `forge-ui-kit`, `forge-llm`, `jira-service-management`, `jira`, `rovo`, `mcp`, `forge-storage`, `forge-async-events`, `react`, `javascript`, `node.js`, `python`, `openfda`, `mermaid`

Each one is used in the repo:
- `forge-llm` is `@forge/llm` (Claude Sonnet 5.5 through Forge).
- `forge-storage` is `@forge/kvs`, and `forge-async-events` is `@forge/events` (the review queue).
- `react` is UI Kit (`@forge/react`).
- Python is the evaluation (`eval/run.py`, `eval/score.py`) and the data scripts in `data/scripts/`.
- openFDA is where the recall data in `data/openfda-recalls/` came from (CC0).
- Mermaid is the diagrams.

---

## 5. Judge install link

**DONE:** the installation link is [Install Same Fault (production)](https://developer.atlassian.com/console/install/c3956479-c6c4-4cde-bc7a-624dabeb1a02?signature=AYABeLWj1HgV3bsg4vh30j5rW60AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBbLb5dlVjDY8onxd441Yj1QAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDGZRigUoTBvDCUbptQIBEIA7oDvmEZyP15pYuNd1MiMB0X04C%2BaXN4wq%2BpkVlkiLTcX2OA5tUoQ2zjAzKq6r7JFqEDiyhWg%2FdeLleswAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGkfvuMFneQRM0sXymrFWHoAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM9LvZ8Hw4%2B6Gx0dyVAgEQgDuLQglQ6d%2F%2BCqDoJUVDFGlhwP9VNLj8XFxp%2BJGrgfWMyYIqFYXo6yZK1dPhjZiBT6nGvlujkN6JVW8GWgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAUHBlOtwXCmWtVi9OLwYBiMAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAykMVXWKRFqmLhGEP8CARCAO%2Bu7pFpplw1Fp%2BVKCrdlx%2FzS77QxiqMVtDEoLzu%2BAQIubqr3TsVXVqnBkiDipkC6W4NOzI0ENZiiSUmrAgAAAAAMAAAQAAAAAAAAAAAAAAAAALR0BOX7oozeQhVeh7hkjHH%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI8Gmbyt3es1RYiojyX0qI8%2BJWzkP1CG7aRQzjRnSduTIHtUpuQTa5jBEE4Y24Y%2Fj7EIj0Hs30EomqfyjZRsSaz7Ks%3D&product=jira), pasted into the story, JUDGE-INSTALL.md and DEVPOST.md. How it was made (the owner of the Forge developer account):
1. Production 2.15.0 is already deployed and is the only install on the demo site (STATUS.md, 22 Dec). Don't redeploy unless the app code changes (`tools/prod-deploy.sh --deploy`). This pack's commit changes no app code.
2. Open developer.atlassian.com › Developer console (`/console/myapps/`) › **Same Fault**.
3. Left menu › **Distribution** › Distribution controls › **Edit**.
4. Choose **Sharing**, not "Sharing within organization", because judges are outside the org. Fill in the app details: review records are kept in Jira issue properties and Forge storage, the only AI is Forge LLM, and nothing leaves Atlassian. Then **Save changes**.
5. Choose **Jira** as the product (Jira Service Management runs in Jira).
6. Copy the **installation link** for the production environment. Paste it in:
   - Devpost's "Try it out";
   - the story's "Try it", in place of INSTALL-LINK;
   - `submission/JUDGE-INSTALL.md` ("*(human: distribution link)*") and `submission/DEVPOST.md` ("Install link: *(human: the distribution link)*").

Note: an app that has a licence in its manifest, or that was submitted to the Marketplace, can't be shared by link. Same Fault has neither (`app/manifest.yml` has no `licensing` entry).

---

## 6. Video

**VIDEO: none yet.** The user records it from [SHOOT-SCRIPT.md](SHOOT-SCRIPT.md) (about 2:55), which also has the current YouTube title, description and disclosures. Use those over the older text below.

For when it exists (Unlisted, not Private):
- **TITLE:** `Same Fault · Catch suppliers who keep giving the same excuse`
- **DESCRIPTION:**
  ```
  Catch suppliers who keep giving the same excuse.

  Same Fault checks a supplier's 8D reply the moment it lands in Jira Service Management. It compares the reply with the 8D steps and with the supplier's earlier SCARs, quotes every gap in the supplier's own words, and drafts the follow-up questions for the engineer to edit and send. When the same root cause comes back ("operator error, retrained"), it says so first and puts the earlier answers side by side. Accepting a reply starts a 90-day repeat watch. A Rovo agent and MCP tools answer "which SCARs need me?" and "has this supplier said this before?". Built on Atlassian Forge for Codegeist 2026, with Forge LLM, and eligible for Runs on Atlassian.

  Code and install guide: https://github.com/thexplorers42/scar-review

  Example data: the companies, people and supplier replies are fictional. Each defect is adapted from a real openFDA device recall (CC0); the main one is Z-0317-2018. The FDA citation counts come from FDA's Data Dashboard. Everything shown is the real app on a shared Codegeist demo site.

  AI: built with an AI coding agent (Claude Code). Inside the app, Forge LLM (Claude Sonnet 5.5) reads each reply; code checks every quote and applies the rules.
  ```
- **CREDITS** (fill in from the real edit):
  ```
  Music: <track> by <artist> (<source>), licensed under <licence>  |  or "Music generated with <tool>"
  Voice: <the narrator's name, or "text-to-speech generated with <tool>">
  Quotes: Elsmar Cove quality forum (links in research/voices-and-rules.md)
  ```

---

## 7. Repo readiness: `github.com/thexplorers42/scar-review`

**Proposed name:** `scar-review`. It matches the product name and is free in the org (checked 21 Dec).

**What the scan covered:**
- Every blob ever committed on `main`, plus commit messages and author/committer fields. Before the rewrite, all local refs were scanned too.
- Known values, checked without printing them: the Forge API token, the Forge account email and the demo-site host from the context pack's `.env`, plus the development web-trigger URL in `tools/.devtools-url`.
- Patterns: API keys, JWTs, private keys, web-trigger URLs, real-looking emails, sensitive file names, videos and files over 20 MB.

| Check | Result |
|---|---|
| Forge API token, Forge account email, demo-site host, development web-trigger URL | Not found anywhere in `main`'s history |
| `.env`, `tools/.devtools-url`, `tools/.demo-suppliers.json`, `.dev/` (screenshots), `research/raw/`, `node_modules` | Never committed; all ignored by `.gitignore` |
| Real emails in files | **Found, now removed.** FDA staff and firm contact addresses inside public FDA and openFDA records: in `data/fda-warning-letters/_staging/` (first commit only), `data/fda-warning-letters/listing/` and `data/openfda-recalls/_pages/`, plus one address in `data/openfda-recalls/supplier_narratives_sample.jsonl`. `.gitignore` and DATA.md already said these raw folders are not committed. None on `main` now. |
| Commit metadata | **Fixed.** A personal address was on 34 author/committer fields. They now read `noreply@example.invalid`, with the name kept. |
| Key-like patterns | False positives in the FDA listing files (ordinary text). Those files are gone from history anyway. |
| Videos, raw footage, files over 20 MB | None in any ref. The biggest file on `main` is `app/package-lock.json` (0.50 MB). |
| Local paths | `BRIEF.md` (the original task brief) and the `tools/browser/` scripts hold absolute local paths that show the Mac's user folder name. They are not secrets, so they were left as written. `tools/browser/` also needs the workspace's shared browser helpers, which aren't in this repo; the README now says so. `tools/fx`, `tools/atl`, `tools/jsm` and `tools/jsmlib.py` had the same path. They now read `SCAR_REVIEW_ENV`, with a relative default that resolves to the same file here. `tools/fx forge --version` still runs. |
| `.gitignore` | Covers `node_modules/`, `.env`, `*.log`, `.DS_Store`, `data/**/raw/`, `data/**/_staging/`, `research/raw/`, the rebuildable data folders, `tools/.devtools-url`, `tools/.devtools-key`, `tools/.demo-suppliers.json`, `__pycache__/`, `.dev/` and the ui-preview outputs |
| `REVIEW-FINAL.md` | **Tracked.** It is an internal judge-style review with draft scores. Last Day left its own out, so keeping this one public is the coordinator's call. Removing it later needs only a normal commit, since it holds no secrets. |
| README from scratch | Yes. "Development" now starts with what you need: Node.js 24, the Forge CLI and `forge login`, and a site with Jira Service Management. Then come `npm install`, `forge register`, `forge deploy`, `forge install` and the tests. |
| Data | US government works and CC0, with sources and licences in DATA.md. Rebuildable raw files are not committed, and the data README now says which. |
| LICENSE | Present: MIT ("Same Fault contributors"). `app/package.json` says MIT. |
| Tests | `node app/test/run.mjs` re-run on 21 Dec: 68 tests, all passed |

**History rewrite (local only, 21 Dec 2026):**
1. `git branch backup/pre-public` at the old `main` (`11784bb`). Keep it local.
2. `git filter-repo --refs main --force` with three changes:
   - a mailmap from the personal address to `noreply@example.invalid`;
   - `--replace-text` changing the one address in `supplier_narratives_sample.jsonl` to `<email removed>` (DATA.md says so);
   - `--invert-paths` dropping `data/fda-warning-letters/_staging/`, `data/fda-warning-letters/listing/` and `data/openfda-recalls/_pages/`.
3. The rewritten `main` (17 commits, tip `337896e`) differs from the backup only by those 22 raw files and the 1 redaction (`git diff backup/pre-public main`). The raw files were put back on disk, where they stay ignored.
4. Only `main` was rewritten. The local `refs/t3/*` checkpoints and `backup/pre-public` still hold the old history, with the addresses. They must never be pushed.

**Done locally on 21 Dec 2026:**
- The repo-local `git config user.email` is `noreply@example.invalid`, so new commits don't use the global personal address.
- Committed this pack and the images, the README and DATA notes, and the portable `tools/` scripts. The full-history scan was run again after this commit.
- **PUSH-READY: yes.**

**Push instructions (coordinator):**
- Push only `main`: `git push -u origin main`. `gh repo create … --push` pushes the current branch, so check that `main` is checked out.
- Never use `--all` or `--mirror`. `backup/pre-public` and the `refs/t3/*` checkpoints must stay local.

---

## 8. Images (`submission/devpost/`)

The thumbnails are drawings and the diagrams are diagrams. The gallery screenshots are real: crops placed on a plain background, with no edits to the UI. They were checked at full size and at 320 px wide. Every screen is from the production build on the demo site, 21 Dec 2026.

| File | Size | Use | What it shows |
|---|---|---|---|
| `thumbnail.png` | 1500×1000 | Devpost thumbnail | Comic: "Operator retrained!", twice. "Again?" |
| `thumbnail-youtube.png` | 1280×720 | YouTube | The same design |
| `gallery-1-review.png` | 1400×1435 | Gallery 1, story | The panel: "Operator error for the third time" quoted from all three SCARs, every other gap, the agent's suggestion, and the drafted message |
| `gallery-2-round-2.png` | 1400×1055 | Gallery 2, story | Round 2 at Ready to decide, then Watching, 90 days left |
| `gallery-3-repeat-found.png` | 1400×723 | Gallery 3, story | Kestrel's accepted SCAR at Repeat found, and the message that reopens it |
| `gallery-4-rovo.png` | 1400×891 | Gallery 4, story (Best Agents) | Rovo chat with the Same Fault agent: it compares three reports in the supplier's own words, drafts the question, and asks before saving it |
| `gallery-5-scar-list.png` | 1400 wide | Gallery 5 | Every SCAR, whose move it is, and root causes by supplier |
| `gallery-6-read-pdf.png` | 1400 wide | Gallery 6 | An 8D PDF and its text in Add a reply |
| `diagram-how-it-works.png` | 1400×647 | Gallery 7, story | How a reply is reviewed, from supplier to engineer |
| `diagram-user-flow.png` | 1512×2340 | Story | The README's user flow, with larger text |
| `diagram-architecture.png` | 1564×3442 | Story | The README's architecture, with larger text |

The `.mmd` sources are next to the diagrams. Gallery order: 1 to 6, then `diagram-how-it-works`. The repo's older captioned set is in `submission/gallery/`, and `submission/DEVPOST.md` lists its captions.

---

## 9. Final checklist

Done (local, 21 Dec 2026):
- [x] Name, pitch options and the pick
- [x] Category (Specialized Industries) and bonus choice (Best Agents), with its write-up, and the MCP tools as an extra
- [x] The story, with the Forge requirement, the testing note (needs Rovo) and the AI disclosure. Numbers were cross-checked against `submission/proof/`, `DONE.md`, `eval/REPORT.md` and `data/fda-citations/summary.md`, and the 68 tests were re-run.
- [x] Built-with tags
- [x] Thumbnails (1500×1000 and 1280×720), 4 gallery images from real screens, and 2 Devpost-sized diagrams
- [x] Repo made push-ready: history rewritten on `main` to remove real emails from public FDA records and the personal commit address; no secrets and no videos. LICENSE present, README prerequisites and AI-assistance section added, portable `tools/` scripts. Committed locally.

Needs a person:
- [x] **DONE:** create the installation link (section 5) and paste it in 4 places
- [ ] **Coordinator:** decide on `REVIEW-FINAL.md`, then create `thexplorers42/scar-review` (public) and push `main` only
- [ ] **HUMAN:** the Devpost form:
  - name, pitch and story (upload the images to the gallery first and swap in their URLs);
  - built-with tags and the try-it links (install link and repo);
  - category and the bonus choice (Best Agents), plus any extra questions;
  - tick the rules boxes and **Submit**. Check that My projects shows it Submitted exactly once.
- [ ] **HUMAN (with the user's OK):** invite teammate Shiwani Mishra on Devpost (her email is in the hackathon-submit skill)
- [ ] **Coordinator:** film from `submission/DEMO-SCRIPT.md`. Reset the demo first (Remove example data, then Add example data). After any reinstall, run `apps/tools/mcp-enable "Same Fault"` again.
- [ ] **HUMAN:** the video (none yet). When it exists, upload it Unlisted to YouTube and put the link in Devpost and the README.

If the form asks:
- **Atlassian products used:** Jira Service Management, Jira, Rovo (agent, skill, actions, MCP), Forge LLM
- **App name in admin:** Same Fault
- **Forge app id:** `c3956479-c6c4-4cde-bc7a-624dabeb1a02`
