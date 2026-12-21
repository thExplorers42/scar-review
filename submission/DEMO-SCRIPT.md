# Demo film: story brief, script and shot list

Target length: about 2:50. Built with the story-first method: a person in a moment, why today's way fails them, one reframing insight, real proof, one example from start to finish, and a human payoff. Everything shown is the real product on the demo site; the disclosures at the end go in the YouTube description and the Devpost text, never in the film.

## Story brief

**The product in one line (checked against the code):** when a supplier answers a corrective action request in Jira Service Management, SCAR review checks the reply against the 8D steps and the supplier's earlier SCARs within seconds, quotes every gap in the supplier's own words, and drafts questions that the engineer edits and sends. After acceptance it watches for the defect to come back.

1. **Whose moment?** A supplier quality engineer at a maker of infusion tubing sets, late on a Tuesday afternoon. 701 sterile tubing sets are on hold because the supplier's pouch has a gap in its seal. The supplier's 8D has just arrived, and it says what it always says. The feeling: tired déjà vu, and a quiet dread of accepting it again.
2. **Why today's options fail:** the 8D gets read alone, against a checklist in the engineer's head. The history sits in a SCAR log nobody re-reads under pressure. Pushing back with "rejected" doesn't work either; in a practitioner's words, it "gets you the same 8D with nicer wording".
3. **The insight a viewer repeats:** *One 8D can look fine. Three of them, side by side, can't.*
4. **What makes it real:**
   - The defect is real: FDA recall Z-0317-2018 (2016). A gap in a supplier's pouch seal, 701 of 3,195 units rejected at post-sterilisation inspection, and the tubing sets were recalled.
   - The stakes are measured: since FDA's new device quality rule took effect on 2 Feb 2026, corrective action is the 2nd most-cited finding in device inspections (122 of 1,540 citations to 7 Dec 2026, FDA Data Dashboard).
   - The product runs live: real Jira, real review times, every quote checked word for word.
5. **The one strong example, start to finish:** the Calder Packaging SCAR. The reply lands, then the review: "Operator error for the third time", with all three answers quoted. The engineer edits and sends the questions. The updated 8D fixes the sealer, not the operator; it is ready, and the engineer accepts. Rovo and an MCP agent use the same memory. Ninety days later, no repeat: closed as effective.
6. **How the person ends:** the defect does not come back, because this time the supplier changed the machine instead of retraining a person. Closing line: *"Ninety days, no repeat. This time they fixed the sealer, not the operator."*

**Choices:**
- **Hook:** the lived moment in first person, cold open on the request. The twist ("for the third time") is held for the middle third. The title and the first lines never mention history or repeats.
- **Register and music:** calm, serious, a little tired: a professional under quiet pressure, not a thriller. A low, sparse piano or pulse that lifts slightly at the payoff.
- **Voice:** first person, the engineer. The engineer on screen is the presenter's own signed-in account (it signs the comments), so the presenter's own voice fits best. If TTS is used: a warm, measured male voice, mid-30s, unhurried, with pauses before "Third time" and before the close.
- **Narration share:** voice over about 70%. Let three moments breathe without narration: the lozenge flipping to "9 questions to send", the three quotes stacking up, and "Closed as effective".
- **Tech in the story:** only where it carries the story's point: "every quote is checked word for word" and "nothing the AI wrote goes out on its own" are why the engineer can trust it. Jira Service Management, Rovo and MCP are named in passing, as where the engineer already works. The rest goes in the Devpost text.
- **Nearest reference:** the Aevy short (first-person moment, one reframing insight, the person's choice at the end).
- **Real-world footage:** optional but strong: the supplier's email in a real mailbox (the demo contacts' plus-addresses land in the presenter's own inbox).

## Script

| # | Time | Beat | Voice (first person) | Picture | Sound |
|---|---|---|---|---|---|
| 1 | 0:00–0:14 | The moment | "Seven hundred sterile tubing sets, on hold. The supplier's pouch has a gap in its seal, and a gap means what's inside isn't sterile any more." | The golden SCAR open in the agent view: summary "Seal gap on sterile barrier pouch, part 317036, lot L26-1042" and the description with "701 of 3,195". Slow push toward the description. | Music in, low |
| 2 | 0:14–0:32 | The reply, and why it fails | "Their 8D just came in. Operator error. Operator retrained. Isolated incident. It reads like an answer. It always does. And if I write back 'rejected', I'll get the same 8D next week, in nicer words." | The supplier's reply appearing in the activity feed; hold on "did not follow work instruction WI-SEAL-04", "has been retrained" and "isolated incident". | |
| 3 | 0:32–0:46 | Stakes, then the shift | "Corrective action is the second thing the FDA cites most at device makers this year. But this time, the review is done before I've finished reading." | Caption under the frame: *Corrective action: 2nd most-cited FDA device finding since Feb 2026.* Then the collapsed panel in the sidebar: lozenge "Reviewing reply" flips to **"9 questions to send"**. | Let the flip land in silence |
| 4 | 0:46–1:16 | The twist | (beat) "Third time." (pause) "March: wrong sealing recipe, operator error. November: didn't follow the work instruction. Both closed. Both retrained. Both came back. It was all in our own SCAR log. Nobody reads the log at five on a Tuesday. One 8D can look fine. Three of them, side by side, can't." | Open the panel: the warning **"Operator error for the third time"**, then the card with three quotes stacked: this reply, SQE-13 (14 Mar 2026, "then the part failed again"), SQE-12 (4 Nov 2025, "then the part failed again"). Slow scroll, one quote at a time. | Music drops out under "Third time" |
| 5 | 1:16–1:46 | Questions, not verdicts | "It doesn't reject anything. Every point quotes her own sentence and asks one question she can answer. Every quote is checked word for word against her email, and nothing the AI writes goes out on its own. I drop one, change a word, and send it as me." | Scroll the findings: "Containment doesn't cover all stock" (quoting "in our warehouse (2,400 pcs)"), "No escape cause", "Called isolated without data". Untick one. Edit one word in the draft. **Send to supplier** → confirm. The comment appears under the presenter's name; status **Waiting for customer**. Optional cut: the email arriving in the supplier's inbox. | Click sounds kept |
| 6 | 1:46–2:12 | The answer changes | "Two days later, a different answer. Not the operator: the sealer. It could start a run before the jaws were hot. Now an interlock won't let it, and a trial proves the cause. Every step covered. I accept, and it starts watching." | Dana's updated 8D in the feed (hold on "temperature interlock" and "at 180 °C none of 20 had a gap"), three attached documents. Panel: **"Ready to decide"**, checklist all done. **Accept** → note → lozenge **"Watching, 90 days left"**. | Music lifts slightly |
| 7 | 2:12–2:32 | The memory, wherever I work | "Monday, I ask Rovo what needs me. At the quarterly review with Calder, an agent pulls their history over MCP, in their own words." | Rovo chat with the **SCAR reviewer** agent: "Which SCARs need my attention?" and its answer. Then an MCP client (a terminal or Claude) answering "Summarise Calder Packaging's SCAR history for our quarterly supplier review", showing the three root causes and the interlock. | |
| 8 | 2:32–2:50 | Payoff | "Ninety days. No repeat." (pause) "This time they fixed the sealer, not the operator." | The panel: **"No repeat in 90 days. Close it as effective."** → **Close as effective** → lozenge **"Closed as effective"**. Hold. Caption on the real frame: *SCAR review: supplier 8D replies, checked the moment they land. Built on Jira Service Management with Forge, Rovo and MCP.* | Music resolves |

Stranger test before release: problem felt by 0:15? The line "one 8D can look fine, three can't" lands? The Calder example runs to its payoff with no gaps? "Third time" is still a surprise at 0:46? Check the final mix by speech-to-text, and look at frames across the whole film.

## Shot list and runbook

Record on the demo site, signed in as the presenter, in a 1440 × 900 browser window. The panel sits in the request's right sidebar. The development install shows a small "DEV" tag next to the panel title; production doesn't (see "Which build" below).

**Before the first take**
1. Setup page (Jira settings → Apps → SCAR review): the project is set up and **Add demo data** has run. It creates three closed SCARs as Calder and Brightwater history, Kestrel (ready to accept), Brightwater (rest promised) and the golden Calder SCAR (waiting for a reply).
2. Find the golden SCAR: JQL `labels = demo-golden`.
3. Have both supplier replies ready: [`tools/fixtures/calder-r1.txt`](../tools/fixtures/calder-r1.txt) (the "operator error" reply) and [`tools/fixtures/calder-r2.txt`](../tools/fixtures/calder-r2.txt) (the updated 8D), plus the three files in [`tools/fixtures/calder-r2-attachments/`](../tools/fixtures/calder-r2-attachments/).

| Shot | For beat | How |
|---|---|---|
| S1 | 1 | Open the golden SCAR, panel collapsed. Status "Waiting for support" or "Waiting for customer". |
| S2 | 2 | **Best (real email, needs the mailbox):** reply to JSM's notification from Dana's plus-address with the text of calder-r1.txt; it arrives as Dana's comment. **Fallback:** in the panel, **Add a reply received elsewhere**, paste calder-r1.txt (it starts with the forwarded-email header), **Add reply**. Film the comment appearing. |
| S3 | 3 | Keep recording the collapsed panel until the lozenge flips (about 15–40 s; speed up in the edit). |
| S4 | 4 | Expand the panel; slow scroll through the warning and the "Operator error for the third time" card. |
| S5 | 5 | Scroll the findings; untick "No document updates"; change one word in the draft; **Send to supplier** → confirm. Then the comment in the activity feed and the status. Optional: the email in the inbox. |
| S6 | 6 | Attach the three files to the request first. Then add calder-r2.txt the same way as S2. When the panel shows "Ready to decide", film it with the checklist, then **Accept** → keep the note → **Accept**. |
| S7a | 7 | Rovo chat (top bar) → agent **SCAR reviewer** → "Which SCARs need my attention?" |
| S7b | 7 | An MCP client connected to `https://mcp.atlassian.com/forge/c3956479-c6c4-4cde-bc7a-624dabeb1a02` (after an admin enables the app's MCP tools): "Summarise Calder Packaging's SCAR history for our quarterly supplier review." In Claude Code: `claude mcp add --transport http scar-review <that URL>`, then `/mcp` to sign in. |
| S8 | 8 | Fast-forward the watch (development build only): `tools/dev '{"op":"patchScar","key":"<golden key>","patch":{"watchUntil":"<yesterday>"}}'` then `tools/dev '{"op":"dailyWatch"}'`. Reload; the panel shows "Close as effective?". Click **Close as effective** → confirm. |

**Which build:** the 90-day fast-forward needs the development build's tools, so record S8 on development (the DEV tag is small and sits only on the panel title). To show no DEV tag, record S1–S7 on a production install and S8 on development, or accept a one-day watch (set "Days to watch" to 1 before S6) and film S8 the next day after the daily check.

**Reset between takes:** `tools/dev '{"op":"purgeDemo"}'` deletes only the issues labelled `demo-data`. Then click **Add demo data** on the setup page again. Each reset uses about five AI reviews (Forge allows unpaid apps about $1 of AI per hour, roughly 24 reviews).

## Disclosures (YouTube description and Devpost, never in the film)

- The companies, people and supplier replies are fictional demo data; the defect is adapted from FDA recall Z-0317-2018 (openFDA, CC0). SQE-12 and SQE-13 are demo history imported by the app's setup.
- Supplier replies were pasted or forwarded by the engineer, or sent from the presenter's own mailbox (say which).
- Waiting times were shortened in the edit; the 90-day watch was fast-forwarded with a development tool.
- AI voice and music, if used (name them).
- The FDA statistic: FDA Data Dashboard, inspection citations, 2 Feb to 7 Dec 2026 (`data/fda-citations/summary.md`). The quote "the same 8D with nicer wording" is from a quality engineer on the Elsmar Cove forum (link in USER.md).
