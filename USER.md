# USER.md: who this is for

Quotes and sources are collected in `research/voices-and-rules.md`. Every quote here is word for word, with a link.

## The user

**Supplier Quality Engineer (SQE)** at a medical-device maker. The SQE owns the supplier corrective action requests (SCARs) for a portfolio of external suppliers: tubing, moulded parts, machined components, sterilisation services.

Real ads for the role:
- Penumbra (medical devices), Senior SQE: "Drive closure of Supplier Corrective Actions (SCARs) and support root cause analysis and corrective action implementation with the supplier." Base pay $118,000 to $166,000. (https://jobs.lever.co/penumbrainc/059e081d-2458-439f-96b0-4631ad936768)
- XP Power: "Lead supplier corrective action (SCAR / 8D): contain nonconforming material, drive root cause analysis, verify effectiveness, and close actions on time." The SQE is measured on "SCAR cycle time, on-time closure, supplier scorecards". (https://www.linkedin.com/jobs/view/supplier-quality-engineer-at-xp-power-4504159706)
- Northrop Grumman: "Review, approve, and verify root-cause and corrective-action responses for supplier nonconformances." (https://jobs.northropgrumman.com/careers/job/1340075672429)

**Second user: the supplier's quality contact.** They answer SCARs from many customers, each through a different form or portal, and want to know what "good enough" means before they write it.

**Why medical devices?** The regulator checks this exact loop. In FDA device inspections, the CAPA requirement (21 CFR 820.100) was the most-cited section from FY2009 to FY2026, and purchasing controls (820.50) the 4th. Since the QMSR took effect on 2 Feb 2026, ISO 13485 clause 8.5.2 (corrective action) is the 2nd most-cited and 7.4.1 "supplier performance not monitored" the 4th. (`data/fda-citations/summary.md`) A weak supplier fix that gets accepted is a finding waiting to happen.

## A day today

Tools: email, the company QMS or an Excel SCAR log, Word or PDF 8D forms, the phone, and the ERP for receiving data.

1. Incoming inspection rejects a lot. The SQE confirms it's the supplier's fault and decides a SCAR is warranted.
2. They fill in the SCAR form (problem, photos, measurements, quantities, due dates) and email it to the supplier's quality contact.
3. **They wait, then chase.** Email, then phone, then email again so there's a written record.
4. The 8D arrives as a PDF, a Word file or plain email text. Too often it reads "operator error; operator retrained".
5. **They review it** against the checklist in their head: Is containment complete, and does it cover stock in transit? Is there an escape cause? Was the root cause verified? Does the fix change the process, or only the person? Who owns each action, and by when?
6. **They write the pushback email**, then go back to step 3. Two or three rounds is normal.
7. They accept the reply. Closing for real needs proof the fix works, so they note a date to check effectiveness. Then the next fire starts.
8. Months later the same defect is back. The SQE digs through the SCAR log to find that the same supplier gave the same root cause last time.
9. Every month or quarter they rebuild the supplier scorecard (SCAR cycle time, overdue SCARs, repeats) by hand.

## Where it hurts

| Pain | Evidence |
|---|---|
| The same weak answer, every time (steps 4 to 6) | "We've all seen 8Ds closed with "operator error" and "retrain the operator"." (https://elsmar.com/elsmarqualityforum/threads/how-do-you-push-back-on-weak-8d-root-causes.92638/#post-736951) |
| Pushback that changes nothing | ""Rejected, root cause insufficient" gets you the same 8D with nicer wording." (https://elsmar.com/elsmarqualityforum/threads/how-do-you-push-back-on-weak-8d-root-causes.92638/#post-736954) |
| Chasing, and keeping a written record of it (step 3) | "While I can pick up the phone, this leaves me in a spot where we cannot document the issue unless I follow up a call with the paperwork." (https://elsmar.com/elsmarqualityforum/threads/suppliers-not-responding-to-supplier-corrective-action-requests-scar.69081/#post-585944) |
| SCARs left open with no end in sight | "The SCAR sits open in our system until the QC Manager decides we're not going to get a response and closes it." (https://elsmar.com/elsmarqualityforum/threads/as-an-iso9001-auditor-what-would-you-say-about-this-of-this-open-scar-situation.27437/) |
| Closed too early (step 7) | "Too many times, as an auditor, I saw organizations rushing into "closing" SCARs, without evidence of corrective action implementation and EFFECTIVENESS." (https://elsmar.com/elsmarqualityforum/threads/effectiveness-of-supplier-corrective-actions.30701/#post-280960) |
| Repeats handled one 8D at a time (step 8) | "For repeat "operator error" suppliers: stop treating each 8D separately." (https://elsmar.com/elsmarqualityforum/threads/how-do-you-push-back-on-weak-8d-root-causes.92638/#post-736954) |
| Suppliers drown in portals | "if I have 10 different customers, I'll likely have 10 different ways I need to submit corrective actions." (https://elsmar.com/elsmarqualityforum/threads/where-does-the-time-go-when-writing-an-8d-for-a-customer-complaint.92581/#post-736466) |
| Existing QMS tools neglect this part | MasterControl review: "Supplier quality and Audit modules have been outdated and ignored for years" (https://www.capterra.com/p/148577/MasterControl/reviews/). Qualio: "supplier management tools" described as underdeveloped (https://www.trustradius.com/products/qualio/reviews). |

## What they'd pay or fight for

- **Fewer review rounds and shorter SCAR cycle time.** It's on their scorecard (XP Power ad). One hiring manager set "SCARs older than 30 days are cut in half" as a 90-day goal (https://job-boards.greenhouse.io/parallel/jobs/5288059007?gh_jid=5288059007).
- **Never accepting a fix that doesn't hold**, and never missing an effectiveness check before an audit.
- **Seeing a supplier's history at the moment of decision**, not after the defect is back.
- **Nothing new to learn**, and nothing new for suppliers to log into.

## "Finally"

The supplier's reply lands by email. Before the SQE has opened it, the request already shows:

> **Needs more from supplier. 3 questions.**
> - "operator did not follow the work instruction": which process step let a trained operator make this error unnoticed? *(Q1, with the supplier's sentence quoted)*
> - No escape cause: where in your control plan should this have been caught?
> - **Same root cause as SQE-12 (March). That fix was retraining too, and the defect came back.**
>
> [Send these questions] [Edit] [Accept anyway]

They read it, change one word and click Send. That takes thirty seconds instead of a morning.

Ninety days after they accept a reply, the case asks: *"No repeat from this supplier on this part in 90 days. Close as effective?"* They click once.

## Design rule that follows

The SQE does almost nothing new. Raising a SCAR stays one request, and suppliers still answer by email. The review, the history lookup, the drafted questions and the effectiveness reminder happen on their own, and every one of them waits for the SQE's click before anything consequential changes.
