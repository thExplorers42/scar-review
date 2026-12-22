# Same Fault: end-to-end usage

This guide covers everything Same Fault does, from install to reset, with what each screen shows and each action does. It is written from the project's docs, the proof logs in `submission/proof/` and the production install on the demo site.

The ✅ marks for screens, buttons and the agent's review come from runs on production 2.12.0 to 2.15.0 (22 December 2026). The triggers, the other Rovo questions and most MCP calls were run on 21 December, on 2.6.0 to 2.8.0.

**How to read the marks:**
- **✅ Verified:** run on the production install, in the real browser or through the MCP server, with matching `forge logs`.
- **⚠️ Not verified:** built and unit-tested, but not run end to end on production.

For a shorter, judge-only path, see [`submission/JUDGE-INSTALL.md`](submission/JUDGE-INSTALL.md).

---

## 1. What you need

- A Jira Cloud site with **Jira Service Management**, where you are a Jira admin.
- **Rovo turned on**, for the agent. A Forge demo site has it; Cloud developer sites don't.
- For MCP only: an **organisation admin**, to switch on the app's MCP tools.

## 2. Install ✅

1. Open the install link, [Install Same Fault (production)](https://developer.atlassian.com/console/install/c3956479-c6c4-4cde-bc7a-624dabeb1a02?signature=AYABeLWj1HgV3bsg4vh30j5rW60AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBbLb5dlVjDY8onxd441Yj1QAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDGZRigUoTBvDCUbptQIBEIA7oDvmEZyP15pYuNd1MiMB0X04C%2BaXN4wq%2BpkVlkiLTcX2OA5tUoQ2zjAzKq6r7JFqEDiyhWg%2FdeLleswAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGkfvuMFneQRM0sXymrFWHoAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM9LvZ8Hw4%2B6Gx0dyVAgEQgDuLQglQ6d%2F%2BCqDoJUVDFGlhwP9VNLj8XFxp%2BJGrgfWMyYIqFYXo6yZK1dPhjZiBT6nGvlujkN6JVW8GWgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAUHBlOtwXCmWtVi9OLwYBiMAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAykMVXWKRFqmLhGEP8CARCAO%2Bu7pFpplw1Fp%2BVKCrdlx%2FzS77QxiqMVtDEoLzu%2BAQIubqr3TsVXVqnBkiDipkC6W4NOzI0ENZiiSUmrAgAAAAAMAAAQAAAAAAAAAAAAAAAAALR0BOX7oozeQhVeh7hkjHH%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI8Gmbyt3es1RYiojyX0qI8%2BJWzkP1CG7aRQzjRnSduTIHtUpuQTa5jBEE4Y24Y%2Fj7EIj0Hs30EomqfyjZRsSaz7Ks%3D&product=jira), and choose your site.
2. Approve the permissions. The app:
   - reads and writes Jira work items and JSM requests;
   - creates one request type and the example customers;
   - keeps its review records in Forge storage.

   It sends no data outside Atlassian. Its only AI is Forge LLM. The production build has no web triggers and no external egress, and Forge reports it **eligible for Runs on Atlassian**.

## 3. Switch on the MCP tools (optional) ✅

MCP tools are off by default on every site, and **a reinstall switches them off again**. An organisation admin switches them on:

**admin.atlassian.com** → **Apps** → **Sites** → your site → **Connected apps** → **Same Fault** → **View app details** → **Expose tools to MCP-compatible apps** → **Enable**.

(On the demo site this was done with `apps/tools/mcp-enable "Same Fault"`.)

## 4. Setup page

**Jira settings** (gear) → **Apps** → **Same Fault**.

| Tab | What you do | What happens |
|---|---|---|
| **Settings**: service project ✅ | Choose a service project, click **Set up** | The app adds the request type **Supplier corrective action (SCAR)** and the page shows **Active**. |
| **Settings**: options ⚠️ | Review options for the project | The settings are saved for the app. Not walked through on production. |
| **Example data** ✅ | **Add example data**. If your profile hides your email from apps, type it first. | About 1 minute. Adds:<br>• three fictional suppliers, each with one contact (plus-addresses of your email, so JSM mail reaches only you)<br>• three SCARs imported as supplier history: two Calder SCARs closed, and Brightwater's resin change with its watch over, at **Close as effective?**<br>• three open SCARs: **Kestrel** (Ready to decide), **Brightwater** (Rest promised) and **Calder**, the golden one, waiting for the supplier<br>The seeded replies are reviewed from stored results, at **no AI cost** (`submission/proof/demo-seed-logs.txt`). |
| **Example data** → **Remove example data** ✅ | Click **Remove** in the dialog | Deletes only the six example requests. Then **Add example data** works again. |
| **Rovo and MCP** | Read | Points to the **Same Fault** agent in Rovo chat and explains the MCP switch. |

The example companies, people and replies are fictional; [DATA.md](DATA.md) section 5 lists them with the FDA recall behind each. The app remembers which requests it added, so **Remove example data** never touches your own.

### The SCAR list

In the service project, **Queues → Same Fault** lists every SCAR you can see, with its supplier, state, root cause and next step.
- Four tiles count and filter the list: what needs you, what is with suppliers, what is being watched and what is closed.
- **Root causes by supplier** charts how often each supplier gave the same kind of cause.
- Click a SCAR to open it.

If the list is missing from the sidebar, open the setup page once: that turns it on for the chosen project. The setup page also links straight to it (**Open the SCAR list**).

### Your own queues and filters ⚠️

The review state is searchable in JQL, so you can also build a queue or filter. These have not been walked through on production.

| Queue | JQL (add `project = <your project> AND`) |
|---|---|
| Replies to review | `scarState in ("needs_more", "ready", "waiting_for_rest", "error")` |
| Waiting for the supplier | `scarState = "awaiting_reply"` |
| Watching after acceptance | `scarState = "watching"` |
| Came back or watch ended | `scarState in ("repeat_found", "watch_ended")` |

### The tour

The first time you open the panel, the list or the setup page, a short tour points out what matters. It shows once per person and screen; **Take the tour** shows it again.

## 5. The SCAR panel (issue sidebar)

The panel **Same Fault** shows in the right sidebar of SCARs in the configured project only. ✅ It is absent on other projects' issues (display condition `entityPropertyExists: scar`). When collapsed, it shows the current status as a lozenge.

### States you will see

| Status | Meaning | Actions in the panel |
|---|---|---|
| **Waiting for supplier** | The SCAR is waiting for the supplier's reply | **Add a reply** |
| **Reviewing reply** | A review is running (usually 10–40 s) | The note clears when the review ends ✅ |
| **N questions to send** | The reply is incomplete | Tick or untick questions, edit the draft, **Send to supplier** → **Send** |
| **Rest promised** | Containment is in; the full 8D is promised by a date | Wait. The panel shows what is still to come. |
| **Ready to decide** | Every 8D step is covered | **Accept response** |
| **Watching, N days left** | Accepted; the repeat watch is running (90 days) | Nothing needed |
| **Repeat found** | A new SCAR for the same supplier and part arrived during the watch | **Reopen and send**, **Not the same problem** ✅ |
| **Close as effective?** | The watch ended with no repeat | **Close as effective** ✅ |
| **Closed** | The SCAR is closed as effective | None |

### Actions

| Action | What it does | Verified |
|---|---|---|
| **Add a reply** | Paste a supplier reply that came by phone, another mailbox or a meeting. The app adds it as an internal comment and reviews it. | ✅ |
| **Read** *file.pdf* (in **Add a reply**) | Fills the box with the text of a PDF attached to the request, to check before adding. Shows the 5 newest PDFs. Up to 10 MB, first 30 pages. A scan, a locked or a broken PDF gets a message asking you to paste the text. Table text can come out in a different order. | ✅ text, scan and broken file. Locked, over 10 MB and over 30 pages not run. |
| **Insert example reply** | Inside the paste dialog, **on the golden example SCAR only**. Round 1 fills Calder's forwarded email. Round 2 fills the updated 8D and attaches its 3 documents (PFMEA, control plan, work instruction). The text is dated today. | ✅ |
| **Send to supplier** → **Send** | Posts the ticked questions as a public comment in your name. JSM emails them to the contact. The request moves to **Waiting for customer**. | ✅ |
| **Accept response** → **Accept and start watch** | Sends the acceptance note and starts the 90-day watch | ✅ |
| **Reopen and send** | On **Repeat found**: reopens the SCAR and sends the drafted message to the supplier | ✅ |
| **Not the same problem** | On **Repeat found**: dismisses the repeat | ✅ |
| **Close as effective** | On **Close as effective?**: closes the SCAR | ✅ |
| **Review again** / **Try again** | Re-runs a review, for example after the AI usage limit | ✅ **Review again**. **Try again** appears only after an error and was not run. |
| **Edit part number** ("Part number saved.") | Corrects the part number the app read from the problem statement | ✅ |

### What a review shows ✅
- **The headline first.** For example "Not complete yet. Check the 9 questions and send them to Dana Whitfield."
- **A repeat warning.** For example "**Operator error for the third time**": this reply's root cause sits next to every earlier SCAR that gave the same cause, each quoted with its key, its date and "closed as effective, then the part failed again".
- **An answered repeat.** When a new process fix answers the repeat, the panel says "Repeat of SQE-n, error-proofed this time" and quotes the fix. It is not asked again.
- **Findings by 8D step,** each quoting the supplier's own sentence and linking the published rule behind it.
- **Questions to send (n of n),** with a draft message you can edit.
- **A checklist of 8D steps** (✓ when covered), the attachments the reply mentions, and what was promised and by when.

Quotes that are not word-for-word in the supplier's text are dropped before anything is shown. That was 0 dropped in every production run.

## 6. The golden journey (about 5 minutes) ✅

1. In the project, open **Queues → Same Fault → With suppliers** and open the Calder SCAR: "Seal gap on sterile barrier pouch, part 317036, lot L26-1042". Open the **Same Fault** panel (**Waiting for supplier**).
2. Click **Add a reply** → **Insert example reply** → **Add and review**.
3. After about 15–40 s, the panel shows **9 questions to send** and "Operator error for the third time".
4. Click **Send to supplier** → **Send**. The request moves to **Waiting for customer**, round 2.
5. Fill the second reply the same way. The 3 documents are attached, and the panel shows **Ready to decide** with "error-proofed this time".
6. Click **Accept response** → **Accept and start watch**. The panel shows **Watching, 90 days left**.
7. **Repeat, on Kestrel:**
   - Accept the Kestrel SCAR.
   - Raise a new SCAR on behalf of **Priya Natarajan** with the part in the summary, for example "Weld defects again on forceps jaw, part KP-3005-J, lot K27-0102".
   - Kestrel then shows **Repeat found** (day 1 of 90), and Calder stays at **Watching**.

## 7. Triggers and background work

| Trigger | When | What it does | Verified |
|---|---|---|---|
| `avi:jira:commented:issue` (`ignoreSelf`) | A comment lands on a SCAR | A customer comment (supplier email reply or portal reply), or a supplier email forwarded by the engineer, queues a review. | ✅ for a forwarded email added as a comment: review queued, then 9 questions in about 11 s (`submission/proof/auto-review-logs.txt`). ⚠️ for a reply from a real supplier mailbox or a portal login, which wasn't used. Both arrive as the same comment event. |
| `avi:jira:created:issue` (`ignoreSelf`) | A request is created | Reads the problem statement (supplier, part, lot), and checks watched SCARs for a repeat of the same supplier and part. | ✅ for the Kestrel repeat. |
| Queue `scar-review` (300 s timeout) | Each review and the example-data load | Runs reviews outside triggers and resolvers | ✅ |
| `scheduledTrigger` daily | Once a day | Ends watches that ran their 90 days (they move to **Close as effective?**) and flags promised dates that have passed. | ⚠️ Production has no fast-forward. The watch-ended state on the demo is seeded, so the daily run itself was not observed. |

Because of `ignoreSelf`, the triggers never see the app's own comments or transitions. So every app-made path starts its own review directly: the seeding, the paste and fill dialog, **Review again** and **Treat as SCAR**. Nothing waits for a trigger.

## 8. Rovo agent: Same Fault

Open **Rovo chat** (top bar) and choose **Same Fault**. The agent reads, and can save a suggested question if you ask. Sending, accepting and closing stay in the panel.

| Prompt | Tool it uses | Verified |
|---|---|---|
| "Review this supplier's reply against their earlier reports" (on a SCAR), then "Yes, save it" | `compare-supplier-reply`, then `suggest-supplier-question` after your confirmation | ✅ "Operator error for the third time", with exact quotes from all three reports, one new question, Rovo's confirmation, then the save (`submission/proof/rovo-agent-review.txt`). |
| "Which SCARs need my attention?" | `list-scars-needing-attention` | ✅ It listed the repeat SCAR and the SCAR to close as effective. |
| "Has Calder Packaging given the same root cause before?" | `get-supplier-history` | ✅ "Human Error (2 repeats)", with both quotes, and noted the later interlock fix. |
| "What is missing from the supplier's reply on this request?" (on a SCAR) | `get-scar-review` | ✅ It listed Brightwater's missing items and promised date. |
| "Check an 8D reply that I paste here" + text | `check-8d-text` | ⚠️ Not asked in Rovo chat; the same tool was verified through MCP. |

Proof: `submission/proof/rovo-logs.txt`, with 3 actions `ok`, `"via":"jira"`.

## 9. MCP tools ✅

The endpoint is `https://mcp.atlassian.com/forge/c3956479-c6c4-4cde-bc7a-624dabeb1a02`. It uses OAuth with your Atlassian account, and the tools work as you (`api.asUser()`).

```bash
claude mcp add --transport http scar-review https://mcp.atlassian.com/forge/c3956479-c6c4-4cde-bc7a-624dabeb1a02
# then /mcp to sign in
```

| Tool | Returns |
|---|---|
| `compare-supplier-reply` | This reply beside every earlier one with the same root cause, with the count |
| `list-scars-needing-attention` | Open SCARs, most urgent first, each with the reason |
| `get-scar-review` | One SCAR's latest review: findings with quotes, questions, what is still to come, the draft |
| `get-supplier-history` | A supplier's root causes and fixes in their words, grouped by category (`rootCausesByCategory`), with repeats and training-only fixes |
| `check-8d-text` | A check of pasted 8D text. It saves nothing and cannot see attachments or history. |
| `suggest-supplier-question` | Saves a question for the engineer to decide on. Works only while a reviewed reply has questions waiting to be sent; up to five per review. |

`compare-supplier-reply` and `suggest-supplier-question` were run on production 2.14.0: the comparison was right and the question was saved, unticked (`submission/proof/mcp-compare-and-suggest.txt`). `list-scars-needing-attention`, `get-scar-review`, `get-supplier-history` and `check-8d-text` were listed and called on production, and none returned `isError` (`submission/proof/mcp-logs.txt`). The open skill file [`app/skills/supplier-8d-review/SKILL.md`](app/skills/supplier-8d-review/SKILL.md) gives any MCP agent the method. [`skills/same-fault/SKILL.md`](skills/same-fault/SKILL.md) adds whole jobs for outside agents; Claude Code used it on production 2.8.0 to write a supplier review brief (`submission/proof/mcp-agent-supplier-review.txt`).

Example prompt: "Summarise Calder Packaging's SCAR history for our quarterly supplier review."

## 10. Reset ✅
Setup page → **Example data** tab → **Remove example data** → confirm, then **Add example data**.
- A reset costs no AI.
- Delete any request you raised yourself, such as the Kestrel repeat, by hand: it isn't example data.
- Ticket keys change after a reset.

## 11. Limits

- **Forge LLM quota:**
  - Apps that aren't paid Marketplace apps get **$1 of AI per hour**, shared by every site and environment that has the app. It resets on the UTC hour.
  - That is about 30 reviews; a review costs about $0.03 with Claude Sonnet 5.5.
  - Example data uses none, and the golden journey uses 2.
  - No developer setting lifts the cap.
- **Request type fields:** request types created by an app have only a Summary field. To let suppliers raise SCARs on the portal with details, add Description and Attachment in Project settings → Request types.
- **No time fast-forward** in production. Watches run on real days.
- **MCP switch:** off after every reinstall.
- **Rovo** must be on for the agent.
- **One configured project.** The panel appears only on SCARs there.
- **Decisions stay with the engineer.** The app never accepts, rejects or sends anything without the engineer's click in the panel, and nothing a model writes is sent to a supplier: questions come from fixed templates filled with quotes.

## 12. Troubleshooting

| Symptom | Cause and fix |
|---|---|
| "The review didn't finish" with the AI usage limit | The hourly Forge LLM quota is used up. Wait for the next UTC hour, then click **Review again**. |
| The panel doesn't appear | By design, it shows only on SCARs in the configured project. Check the project on the setup page. |
| **Insert example reply** is missing | It appears only on the golden example SCAR (Calder's seal gap), in rounds 1 and 2. |
| A supplier's reply wasn't reviewed | Only customer comments and supplier emails forwarded by the engineer start a review. An agent's own comment doesn't. Use **Add a reply**. |
| MCP client sees no tools | The org admin switch is off: see section 3. A reinstall switches it off. |
| **Add example data** asks for an email | Your profile hides your email from apps. Type it, so the example contacts are plus-addresses of it. |
| A supplier can't add a description or files on the portal | Add the fields to the request type, as in section 11. |
