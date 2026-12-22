# Shoot script: Same Fault (about 2:55)

Record it top to bottom. **Say** is the voice-over, word for word. **Do** is exactly what to click. Every product shot is
the production install.

**The story in one line:** a supplier gives the same excuse for the third time, and only the old records know it.
**Who:** you play a supplier quality engineer at Harbor Lane, a maker of infusion tubing sets. It's late on a Friday. The
companies, people and replies are invented; the defect is adapted from a real recall (openFDA Z-0317-2018).
**The line to remember:** "One answer can look fine. Three of them, side by side, can't."
**Don't give away early:** that this is the *third time*. Shots 1 to 3 only hint at it. Shot 4 says it.

## Timing

| # | Time | Beat | Picture |
|---|---|---|---|
| 1 | 0:00–0:08 | A week of chasing | Prop A: the email chain |
| 2 | 0:08–0:18 | "Operator retrained" | Prop B: the printed 8D |
| 3 | 0:18–0:25 | Haven't I read this before? | Prop C: the spreadsheet |
| 4 | 0:25–0:50 | **The agent: third time** | Rovo chat on the request |
| 5 | 0:50–1:12 | **It drafts the pushback, and asks first** | Rovo chat, the confirmation |
| 6 | 1:12–1:36 | I decide what goes out | The panel, Send |
| 7 | 1:36–2:00 | A different answer | Ready to decide → Watching |
| 8 | 2:00–2:14 | One place for every SCAR | Queues → Same Fault |
| 9 | 2:14–2:28 | Any agent can do this | MCP, from Claude Code |
| 10 | 2:28–2:40 | Ninety days, no repeat | Close as effective |
| 11 | 2:40–2:52 | Close | Architecture, name card |

Running long? Cut shot 10 first, then shot 8. Never cut 4, 5, 6 or 7. The agent must be on screen before 0:30: it is the bonus entry (*Best Agents*).

---

## Part 1. The pain today (props, 25 s)

Small caption, lower left, on all three shots: **Re-enactment**. Every caption and on-screen quote in the film: text `#292A2E` on a white box
with 6 px corners, in the font from [THEME.md](THEME.md). Cards cut in and out; no fades to colour, no gradients.

Why this is fair (more in [USER.md](../USER.md) and [voices-and-rules.md](../research/voices-and-rules.md)): quality engineers
describe chasing by email and phone, 8Ds that arrive as PDFs, and Excel SCAR logs. The exact emails and rows are our staging.

### Shot 1 · The email chain (0:00–0:08)
**Say:** "Seven hundred and one sterile pouches with a gap in the seal. All week, I've asked the supplier why."

**Prop A:** open [shoot-props/email.html](shoot-props/email.html) in a browser. It looks like a webmail inbox. Subject: *RE: RE: FW: RE: Seal gap…*
**Film:** screen capture. Scroll slowly from Monday's email to Friday 16:52. Stop on the attachment,
*8D_L26-1042_final_FINAL.pdf*.

### Shot 2 · The 8D (0:08–0:18)
**Say:** "Friday, ten to five, the report arrives. Operator error. Operator retrained. Please confirm closure."

**Prop B:** [shoot-props/8d.html](shoot-props/8d.html), printed on A4.
**Film:** phone, from above, on a desk with a coffee and a pen. A finger moves down to **Operator retrained.** and stays for 2 s.
**On-screen quote, last 4 s:** *"We've all seen 8Ds closed with 'operator error' and 'retrain the operator'."* Elsmar Cove
quality forum, Dec 2026.

### Shot 3 · The spreadsheet (0:18–0:25)
**Say:** "Haven't I read this before? It's in here somewhere." (beat) "It's Friday. I could just close it."

**Prop C:** [shoot-props/SCAR_LOG_2026_NEW_v7.csv](shoot-props/SCAR_LOG_2026_NEW_v7.csv), opened in Excel or Numbers.
**Film:** screen capture. Press ⌘F and type `Calder Packaging`: it finds only this week's row. Scroll up and down once, past *see 8D*,
*see email* and *wk 39*. Don't stop on the rows S-123 and S-128: they are the clue.

**Title card, 1.5 s, no voice:** [cards/open.png](cards/open.png): *Same Fault. Catch suppliers who keep giving the same excuse.*

---

## Part 2. The golden journey (production, about 2 min)

**Before this shot, off camera:** open the Calder request, *Seal gap on sterile barrier pouch, part 317036, lot L26-1042*. In the
**Same Fault** panel click **Add a reply** → **Read 8D_L26-1042_final_FINAL.pdf** (attached in the checklist, step 4) → **Add and review**. Wait for
**9 questions to send**. No **Read** button? Close the dialog, check the PDF is attached, and open it again.
**Optional, 3 s, no voice:** film the click on **Read** and the text filling the box, and put it right before shot 4. It's the same PDF as in shots 1 and 2.
Backup: **Insert example reply** gives the same story.

### Shot 4 · The agent: third time (0:25–0:50) · *Best Agents*
**Say:** "So I ask." (let the answer land, then slower) "Third time. November: operator error. Retrained. March: operator error.
Retrained. Both closed. And here it is again."

**Do:** on the request, open Rovo chat (top bar), choose the agent **Same Fault**, and type exactly
`Review this supplier's reply against their earlier reports`. Press Enter. Cut the wait.
**Appears** (real run, 22 Dec): **"Calder Packaging: Operator error for the third time. The fix after each of the 2 earlier reports was only
retraining or reminders."** Then the three reports, oldest first, each in Calder's own words with its request key and date. Hold 3 s on the headline. Scroll slowly through the three quotes.
**Sound:** no music on this shot.

### Shot 5 · It drafts the pushback, and asks first (0:50–1:12) · *Best Agents*
**Say:** "One answer can look fine. Three, side by side, can't. It writes the question I was too tired to write. And it asks before it
saves a thing."

**Do:** scroll to the drafted question and hold 3 s. In the real run on this PDF it was *"The operator on the night shift did not follow work instruction
WI-SEAL-04. What will physically stop this on the machine, and from which date or lot?"* Type `Yes, save it`. Rovo shows
**Please review**: scroll to **Confirm selected**, hold 2 s, then click it.
**Appears:** the agent says the question is saved for you to send, and that nothing has gone to the supplier.
**Know this:** the wording differs a little every time, and each answer takes about 15 s: cut the waits. Retake if it misses the count or a quote.
The full real run: `submission/proof/rovo-agent-review.txt`.

### Shot 6 · I decide what goes out (1:12–1:36) · *the human decision*
**Say:** "On the request, its question waits next to the other gaps in this report. I tick the ones I want. I change a word. Nothing
reaches the supplier until I say so."

**Do:**
1. Reload the request and open the **Same Fault** panel. Rest on **Operator error for the third time**.
2. Open **Suggested questions**: hold 2 s on the question and its reason, then tick it.
3. Open **Documents and similar parts** and untick one question.
4. Click **Send to supplier**. Change one word of the draft. Hold 2 s, then click **Send**.
5. Hold 2 s on the public comment on the request.

### Shot 7 · A different answer (1:36–2:00)
**Say:** "And a different answer comes back. Not the operator: the machine. It could start before it was hot. Now it can't, and they
tested it. Every step is covered. I accept, and for ninety days it watches for the same part to fail again."

**Do:**
1. **Add a reply** → **Insert example reply**; hold 2 s on *temperature interlock* → **Add and review** (cut the wait).
2. **Appears:** **Ready to decide**, and a note that the repeat is error-proofed this time. Hold 3 s.
3. **Accept response** → **Accept and start watch**.
4. **Appears:** **Watching, 90 days left**. Hold 2 s.

### Shot 8 · Every SCAR in one list (2:00–2:14)
**Say:** "Every other supplier is in one list, with whose move it is."

**Do:** service project → **Queues** → **Same Fault**. Hold 3 s on the four counts, then scroll to **Root causes by supplier**: the red bar
is a cause given more than once. Hold 3 s.

### Shot 9 · Any agent can do this (2:14–2:28) · *extra: Atlassian MCP*
**Say:** "And before the quarterly review, my own AI assistant pulls Calder's whole record: what they blamed, what they fixed, in their
words."

**Client:** Claude Code in a terminal, already signed in (checklist, step 5).
**Do:** type exactly `I meet Calder Packaging tomorrow for the quarterly supplier review. Use Same Fault to write me a one-page brief from our SCARs, here in the chat.`
**Appears:** the `same-fault` skill loads, then calls to `get-supplier-history`, `list-scars-needing-attention` and `get-scar-review`,
then a one-page brief with Calder's answers quoted by SCAR. Cut the wait (about 20 seconds in the last test). Hold on the tool calls, then on
Calder's quoted answers. Links in the brief can show the site address: blur it. The wording differs every time; retake if it misses the repeat. A real run: `submission/proof/mcp-agent-supplier-review.txt`.

### Shot 10 · Ninety days (2:28–2:40)
**Say:** "Brightwater changed a resin without telling us. Ninety days on, no repeat. *Now* I close it."

**Do:** open *Resin composition change without notice…*. The panel says **Close as effective?** → **Close as effective** → confirm.
**Appears:** **Closed as effective**. This is a different supplier from Calder: don't let the voice suggest it's the same SCAR.

---

## Part 3. The close (12 s)

### Shot 11 (2:40–2:52)
**Say:** "Nobody searched a spreadsheet. This time they fixed the machine, not the operator."

**Do:**
1. [diagrams/architecture.png](diagrams/architecture.png), fitted to the width, with a slow pan from top to bottom. 6 s.
2. End card, 3 s: [cards/end.png](cards/end.png): **Same Fault** · For Jira Service Management. Built on Forge. · github.com/thexplorers42/scar-review

---

## Prep checklist (about 20 minutes)

1. [ ] **Delete any request you raised yourself** in a rehearsal. The reset doesn't touch those.
2. [ ] **Reset (3 min):** Jira settings (⚙) → **Apps** → **Same Fault** → **Example data** → **Remove example data** → **Remove**, then
   **Add example data**. Or run this from the repo folder (about 1 minute):
   `../tools/pw tools/browser/reset-demo.mjs`.
3. [ ] **Starting state:** six SCARs. Calder *Seal gap* **Waiting for supplier**; Kestrel **Ready to decide**; Brightwater *Leak*
   **Rest promised**; Brightwater *Resin* **Close as effective?**; two older Calder SCARs **Closed**.
4. [ ] **PDF:** after every reset, open the Calder *Seal gap* request and drag in
   [shoot-props/8D_L26-1042_final_FINAL.pdf](shoot-props/8D_L26-1042_final_FINAL.pdf). Only this file.
5. [ ] **MCP:** the sign-in is done. Claude Code is connected to Same Fault (server `samefault`, 6 tools), and the `same-fault` skill is in
   the folder. Start it with:
   `cd ~/codegeist-mcp-demo && CLAUDE_CONFIG_DIR=~/claude-accounts/him claude`
   Ask the shot 9 question once off camera, choose "don't ask again" for each `samefault` tool, then type `/clear`. The question only reads,
   so it doesn't change the demo. If `/mcp` shows `samefault` disconnected, sign in again there, off camera: that page shows your email.
6. [ ] **Tour:** open the list and one panel once and click **Skip**, so the tour doesn't appear mid-shot.
7. [ ] **Props:** print `8d.html`; open `email.html` and the CSV once. Widen the CSV's columns.
8. [ ] **Screen:** 1920 × 1080, full screen, zoom 110%, light theme, left sidebar collapsed, one tab, Do Not Disturb on. Terminal at 20 pt.
9. [ ] **Privacy:** hide the address bar (it shows the site). Your name and avatar appear on comments and maybe in Rovo and MCP answers:
   blur them in the edit.
10. [ ] **AI budget:** a take uses 2 reviews; the app allows roughly 30 an hour. If you see **AI usage limit reached**, wait for the
   next full hour (UTC).
11. [ ] **Rehearse once, then do steps 1, 2 and 4 again.**

## Recording tips

- **Screen:** QuickTime (File → New Screen Recording) or OBS, 1920 × 1080, 30 fps. **Props:** phone held sideways, 1080p, by a window.
- **Voice:** record it separately in a quiet, soft-furnished room, 15–20 cm from the mic, peaks at −12 to −6 dB. Read each line twice.
- **One take per shot.** Hold still for 2 s before and after each action.
- **Cut:** the review wait, Rovo's waits, the MCP answer, page loads. **Never cut:** the three quotes, Rovo's confirmation, the
  Send dialog.
- **Order matters:** shots 4 to 10 change the site. If a take goes wrong after shot 5, reset, attach the PDF and start again from shot 4.
- **Music:** low and tired in Part 1, nothing in shot 4, a small lift from shot 7. Use only music you may publish.

## YouTube

**Thumbnail:** [devpost/thumbnail-youtube.png](devpost/thumbnail-youtube.png) (1280 × 720). **Visibility:** Public (the rules require it). **Made for kids:** no.

**Title**

```text
Same Fault · Catch suppliers who keep giving the same excuse
```

**Description** (delete the lines in brackets that don't apply)

```text
Catch suppliers who keep giving the same excuse.

A supplier sends bad parts, blames the operator and promises retraining. Same Fault checks that reply in Jira Service Management: it compares it with the 8D steps and with the supplier's earlier answers, quotes the gaps in the supplier's own words, and drafts the questions for you to edit and send. When you accept a fix, it watches that part for 90 days. A Rovo agent compares each reply with that supplier's earlier reports, says when it is the same excuse again, and drafts the question to push back with, but saves it only after you say yes. The same tools on the Atlassian MCP server bring a supplier's record to your own AI assistant.

Built on Atlassian Forge, with Forge LLM. Eligible for Runs on Atlassian.

Code and judge guide: https://github.com/thexplorers42/scar-review
Built for Codegeist 2026.

Disclosures: the opening is a re-enactment. The companies, people, emails, spreadsheet and supplier replies are invented; the main defect is adapted from FDA recall Z-0317-2018 (openFDA, CC0). The supplier's first reply is an example PDF read by the app, and the second is a built-in example; the engineer adds both instead of them arriving by email. The earlier SCARs are example history imported by the app, including the one whose 90-day watch has ended. Every app screen, review, Rovo answer and MCP answer is real output from the production app. Waits are shortened. Names are blurred. The AI assistant is Claude Code.
[The narration is an AI voice.]
[Music: title, author, licence.]

Quote: Elsmar Cove quality forum, Dec 2026 (elsmar.com/elsmarqualityforum/threads/92638).
```

Paste the link into Devpost, `README.md` and `submission/DEVPOST.md`.
