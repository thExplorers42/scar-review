# Shoot script: Same Fault (about 2:55)

Record it top to bottom. **Say** is the voice-over, word for word. **Do** is exactly what to click. Every product shot is
the production install.

**The story in one line:** a supplier gives the same excuse for the third time, and only the old records know it.
**Who:** you play a supplier quality engineer at Harbor Lane, a maker of infusion tubing sets. It's late on a Friday. The
companies, people and replies are invented; the defect is adapted from a real recall (openFDA Z-0317-2018).
**The line to remember:** "One answer can look fine. Three of them, side by side, can't."
**Don't give away early:** that this is the *third time*. Keep it out of the title, the thumbnail and shots 1 to 5.

## Timing

| # | Time | Beat | Picture |
|---|---|---|---|
| 1 | 0:00–0:11 | A week of chasing | Prop A: the email chain |
| 2 | 0:11–0:22 | "Operator retrained" | Prop B: the printed 8D |
| 3 | 0:22–0:38 | Haven't I read this before? | Prop C: the spreadsheet |
| 4 | 0:38–0:50 | One place for every SCAR | Queues → Same Fault |
| 5 | 0:50–1:02 | The reply lands | Add a reply |
| 6 | 1:02–1:26 | The reveal | The panel, three quotes |
| 7 | 1:26–1:44 | Questions, not a verdict | Send, with the confirmation |
| 8 | 1:44–2:06 | A different answer | Ready to decide → Watching |
| 9 | 2:06–2:20 | Monday, ask Rovo | Rovo chat |
| 10 | 2:20–2:34 | The supplier review | MCP, from Claude Code |
| 11 | 2:34–2:43 | Ninety days, no repeat | Close as effective |
| 12 | 2:43–2:55 | Close | Architecture, name card |

Running long? Cut shot 11 first, then the second sentence of shot 4. Never cut 6, 7 or 8.

---

## Part 1. The pain today (props, 38 s)

Small caption, lower left, on all three shots: **Re-enactment**. Every caption and on-screen quote in the film: text `#292A2E` on a white box
with 6 px corners, in the font from [THEME.md](THEME.md). Cards cut in and out; no fades to colour, no gradients.

Why this is fair (more in [USER.md](../USER.md) and [voices-and-rules.md](../research/voices-and-rules.md)): quality engineers
describe chasing by email and phone, 8Ds that arrive as PDFs, and Excel SCAR logs. The exact emails and rows are our staging.

### Shot 1 · The email chain (0:00–0:11)
**Say:** "Seven hundred and one sterile pouches, with a gap in the seal. I've spent all week asking the supplier why."

**Prop A:** open [shoot-props/email.html](shoot-props/email.html) in a browser. Subject: *RE: RE: FW: RE: Seal gap…*
**Film:** screen capture. Scroll slowly from Monday's email to Friday 16:52. Stop on the attachment,
*8D_L26-1042_final_FINAL.pdf*.

### Shot 2 · The 8D (0:11–0:22)
**Say:** "Friday, ten to five, the report arrives. Operator error. Operator retrained. Please confirm closure."

**Prop B:** [shoot-props/8d.html](shoot-props/8d.html), printed on A4.
**Film:** phone, from above, on a desk with a coffee and a pen. A finger moves down to **Operator retrained.** and stays for 2 s.
**On-screen quote, last 4 s:** *"We've all seen 8Ds closed with 'operator error' and 'retrain the operator'."* Elsmar Cove
quality forum, Dec 2026.

### Shot 3 · The spreadsheet (0:22–0:38)
**Say:** "Haven't I read this before? The answer's in here somewhere. Three date formats, two spellings of every supplier, and a
root cause that says: see 8D." (beat) "It's Friday. I could just close it."

**Prop C:** [shoot-props/SCAR_LOG_2026_NEW_v7.csv](shoot-props/SCAR_LOG_2026_NEW_v7.csv), opened in Excel or Numbers.
**Film:** screen capture. Press ⌘F and type `Calder Packaging`: it finds only this week's row. Scroll up and down once, past *see 8D*,
*see email* and *wk 39*. Don't stop on the rows S-123 and S-128: they are the clue.

**Title card, 1.5 s, no voice:** [cards/open.png](cards/open.png): *Same Fault. The supplier says it's fixed. Is it?*

---

## Part 2. The golden journey (production, about 2 min)

### Shot 4 · Every SCAR in one list (0:38–0:50)
**Say:** "Now the same Friday, in Jira. Every corrective action is in one list, with whose move it is."

**Do:** service project → **Queues** → **Same Fault**. Hold 3 s on the four counts. Click **With suppliers**, then the Calder row,
*Seal gap on sterile barrier pouch, part 317036, lot L26-1042*.
**Appears:** the request. In the right sidebar, **Same Fault** says **Waiting for supplier**.

### Shot 5 · The reply lands (0:50–1:02)
**Say:** "Same email. But this time it gets read before I've put my coffee down."

**Do:** open the **Same Fault** panel → **Add a reply** → **Insert example reply** → hold 2 s on *the operator has been retrained*
→ **Add and review**.
**Appears:** **Reviewing reply**, then in 15–40 s (cut) **9 questions to send**. Keep the change of status in the shot.

### Shot 6 · The reveal (1:02–1:26)
**Say** (slower): "Operator error." (pause) "For the third time." (1 s of silence) "November: didn't follow the instruction.
Retrained. March: wrong recipe. Retrained. We closed both, and the part failed again. One answer can look fine. Three of them, side by
side, can't."

**Do:** rest the pointer on **Operator error for the third time**. Scroll slowly through the three quotes under it: this reply, March,
November. Hold 3 s with as many in frame as fit.
**Sound:** no music on this shot.

### Shot 7 · Questions, not a verdict (1:26–1:44) · *the confirmation step*
**Say:** "If I just reject it, I get the same report in nicer words. So it drafts questions instead, each one from their own
sentence. I drop one. I change a word. And nothing goes out until I say so."

**Do:**
1. Open **Containment**: hold 2 s on a quote and its question.
2. Open **Documents and similar parts** and untick one question.
3. Click **Send to supplier**. The dialog is titled *Send 8 questions to Dana Whitfield*. Change one word of the draft. Hold 2 s, then click **Send**.
4. Hold 2 s on the public comment on the request.

### Shot 8 · A different answer (1:44–2:06)
**Say:** "And a different answer comes back. Not the operator: the machine. It could start before it was hot. Now it can't, and they
tested it. Every step is covered. I accept, and for ninety days it watches for the same part to fail again."

**Do:**
1. **Add a reply** → **Insert example reply**; hold 2 s on *temperature interlock* → **Add and review** (cut the wait).
2. **Appears:** **Ready to decide**, and a note that the repeat is error-proofed this time. Hold 3 s.
3. **Accept response** → **Accept and start watch**.
4. **Appears:** **Watching, 90 days left**. Hold 2 s.

### Shot 9 · Ask Rovo (2:06–2:20) · *Best Agents*
**Say:** "Monday morning, I don't open a spreadsheet. I ask what needs me."

**Do:** open Rovo chat (top bar), choose the agent **Same Fault**, type exactly `Which SCARs need my attention?` and press Enter.
**Appears** (about 10 s, cut): Kestrel's SCAR, ready to accept, and Brightwater's, whose watch has ended, each with its reason. Hold 4 s.
**Know this:** the agent only reads. The confirmation to show is the Send dialog in shot 7.

### Shot 10 · The supplier review (2:20–2:34) · *Best app with Atlassian MCP*
**Say:** "And before the quarterly review, my own AI assistant pulls Calder's whole record: what they blamed, what they fixed, in their
words."

**Client:** Claude Code in a terminal, signed in beforehand (checklist, step 4).
**Do:** type exactly `I meet Calder Packaging tomorrow for the quarterly supplier review. Write me a one-page brief from our SCARs.`
**Appears:** the `same-fault` skill loads, then calls to `get-supplier-history`, `list-scars-needing-attention` and `get-scar-review`,
then a one-page brief with Calder's answers quoted by SCAR. Cut the wait (a test run took about 2 minutes). Hold on the tool calls, then on
the table of root causes. The wording differs every time; retake if it misses the repeat. A real run: `submission/proof/mcp-agent-supplier-review.txt`.

### Shot 11 · Ninety days (2:34–2:43)
**Say:** "Brightwater changed a resin without telling us. Ninety days on, no repeat. *Now* I close it."

**Do:** open *Resin composition change without notice…*. The panel says **Close as effective?** → **Close as effective** → confirm.
**Appears:** **Closed as effective**. This is a different supplier from Calder: don't let the voice suggest it's the same SCAR.

---

## Part 3. The close (12 s)

### Shot 12 (2:43–2:55)
**Say:** "Nobody searched a spreadsheet. This time they fixed the machine, not the operator."

**Do:**
1. Queues → **Same Fault**, scrolled to **Root causes by supplier**. 4 s.
2. [diagrams/architecture.png](diagrams/architecture.png), fitted to the width, with a slow pan from top to bottom. 5 s.
3. End card, 3 s: [cards/end.png](cards/end.png): **Same Fault** · For Jira Service Management. Built on Forge. · github.com/thexplorers42/scar-review

---

## Prep checklist (about 20 minutes)

1. [ ] **Delete any request you raised yourself** in a rehearsal. The reset doesn't touch those.
2. [ ] **Reset (3 min):** Jira settings (⚙) → **Apps** → **Same Fault** → **Example data** → **Remove example data** → **Remove**, then
   **Add example data**. Or from the repo folder:
   `../tools/with-browser tools/browser/flow-reseed.sh "$PWD/.dev/browser/reset"`.
3. [ ] **Starting state:** six SCARs. Calder *Seal gap* **Waiting for supplier**; Kestrel **Ready to decide**; Brightwater *Leak*
   **Rest promised**; Brightwater *Resin* **Close as effective?**; two older Calder SCARs **Closed**.
4. [ ] **MCP:** switch on with `../tools/mcp-enable "Same Fault"`, or admin.atlassian.com → Apps → Sites → your site → Connected
   apps → Same Fault → View app details → **Expose tools to MCP-compatible apps** → Enable. Then
   `claude mcp add --transport http same-fault https://mcp.atlassian.com/forge/c3956479-c6c4-4cde-bc7a-624dabeb1a02`,
   copy `skills/same-fault` to `.claude/skills/` in the folder you film from, `claude`, `/mcp`, sign in, `/clear`. The sign-in page shows your email: never record it.
5. [ ] **Tour:** open the list and one panel once and click **Skip**, so the tour doesn't appear mid-shot.
6. [ ] **Props:** print `8d.html`; open `email.html` and the CSV once. Widen the CSV's columns.
7. [ ] **Screen:** 1920 × 1080, full screen, zoom 110%, light theme, left sidebar collapsed, one tab, Do Not Disturb on. Terminal at 20 pt.
8. [ ] **Privacy:** hide the address bar (it shows the site). Your name and avatar appear on comments and maybe in Rovo and MCP answers:
   blur them in the edit.
9. [ ] **AI budget:** a take uses 2 reviews; the app allows roughly 30 an hour. If you see **AI usage limit reached**, wait for the
   next full hour (UTC).
10. [ ] **Rehearse once, then do steps 1 and 2 again.**

## Recording tips

- **Screen:** QuickTime (File → New Screen Recording) or OBS, 1920 × 1080, 30 fps. **Props:** phone held sideways, 1080p, by a window.
- **Voice:** record it separately in a quiet, soft-furnished room, 15–20 cm from the mic, peaks at −12 to −6 dB. Read each line twice.
- **One take per shot.** Hold still for 2 s before and after each action.
- **Cut:** both review waits, Rovo's 10 s, the MCP answer, page loads. **Never cut:** the status changing to *9 questions to send*, the three
  quotes, the Send dialog.
- **Order matters:** shots 5 to 11 change the site. Film 9 before 11, because closing the Brightwater SCAR takes it out of Rovo's answer. If a
  take goes wrong after shot 5, reset and start again from shot 4.
- **Music:** low and tired in Part 1, nothing in shot 6, a small lift from shot 8. Use only music you may publish.

## YouTube

**Title**

```text
Same Fault · The supplier says it's fixed. Is it?
```

**Description** (delete the lines in brackets that don't apply)

```text
A supplier sends bad parts, blames the operator and promises retraining. Same Fault checks that reply in Jira Service Management: it compares it with the 8D steps and with the supplier's earlier answers, quotes the gaps in the supplier's own words, and drafts the questions for you to edit and send. When you accept a fix, it watches that part for 90 days. A Rovo agent tells you which requests need you, and tools on the Atlassian MCP server bring a supplier's record to your own AI assistant.

Built on Atlassian Forge, with Forge LLM. Eligible for Runs on Atlassian.

Code and judge guide: https://github.com/thexplorers42/scar-review
Built for Codegeist 2026.

Disclosures: the opening is a re-enactment. The companies, people, emails, spreadsheet and supplier replies are invented; the main defect is adapted from FDA recall Z-0317-2018 (openFDA, CC0). The supplier's replies are the app's built-in examples, added by the engineer instead of arriving by email. The earlier SCARs are example history imported by the app, including the one whose 90-day watch has ended. Every app screen, review, Rovo answer and MCP answer is real output from the production app. Waits are shortened. Names are blurred. The AI assistant is Claude Code.
[The narration is an AI voice.]
[Music: title, author, licence.]

Quote: Elsmar Cove quality forum, Dec 2026 (elsmar.com/elsmarqualityforum/threads/92638).
```

**Settings:** Public, not made for kids. Thumbnail: `submission/devpost/v2/thumb-youtube.png`. Then paste the link into Devpost, `README.md`
and `submission/DEVPOST.md`.
