# Voices and rules: what reviewers check in a supplier's 8D reply

Sources are in `research/raw/` (retrieved 2026-12-21). Each quote below appears word for word in its source and carries its URL.

The OEM supplier manuals are copyrighted. We cite their section names and quote short phrases only. The app's rule texts are our own wording. FDA material is public domain (see `data/fda-warning-letters/README.md`).

## 1. The job

Job ads describe the same loop: issue the SCAR with the evidence, review the reply, push back, and verify the fix before closing.

- Amazon Robotics: "Issue SCARs with complete data: measurements, photos, the drawing callout, quantities affected and the containment required. Follow up until the fix is verified." (https://www.amazon.jobs/en/jobs/10627484/supplier-quality-engineer)
- Northrop Grumman: "Review, approve, and verify root-cause and corrective-action responses for supplier nonconformances." (https://jobs.northropgrumman.com/careers/job/1340075672429)
- Parallel Systems, 90-day goals: "SCARs older than 30 days are cut in half." (https://job-boards.greenhouse.io/parallel/jobs/5288059007?gh_jid=5288059007)
- ASQ CSQP body of knowledge: "Evaluate and implement supplier corrective/preventive action and review its effectiveness and robustness with supplier." (https://www.asq.org/cert/resource/pdf/certification/2023-CSQP-Body-of-Knowledge.pdf)

## 2. The pains, in their words

**Weak replies come back the same way every time.**
- "We've all seen 8Ds closed with "operator error" and "retrain the operator"." (Barakizou, Dec 2026, https://elsmar.com/elsmarqualityforum/threads/how-do-you-push-back-on-weak-8d-root-causes.92638/#post-736951)
- "Their corrective action plan is to retrain the employees who caused the issue, and bloop, that you go, it's fixed...problem solved, right?" (https://elsmar.com/elsmarqualityforum/threads/rejecting-a-suppliers-corrective-action-plan-when-its-too-weak.62124/#post-536575)
- "Most of our customers will not accept lack of training or operator error as a root cause." (https://elsmar.com/elsmarqualityforum/threads/need-root-cause-verbiage-what-to-say-when-its-operator-error.4847/page-2#post-34264)

**A flat rejection just buys a better-worded version of the same reply.**
- "Return it with questions, not a verdict. "Rejected, root cause insufficient" gets you the same 8D with nicer wording." (maleni, Dec 2026, https://elsmar.com/elsmarqualityforum/threads/how-do-you-push-back-on-weak-8d-root-causes.92638/#post-736954)

**Ask for the evidence on day one, not at sign-off.**
- "State the evidence expectation in the 8D request itself (study design, data, graphs and physical evidence attached to D4), so it is a requirement from day one rather than something asked for at review, when the supplier has already committed to a cause." (https://elsmar.com/elsmarqualityforum/threads/how-do-you-push-back-on-weak-8d-root-causes.92638/page-2#post-737068)
- "By sign-off people have already ordered parts and changed documents, and nobody wants to hear the cause is wrong." (Matt_C, https://elsmar.com/elsmarqualityforum/threads/how-do-you-push-back-on-weak-8d-root-causes.92638/page-2#post-737006)

**Closing too early.**
- "Too many times, as an auditor, I saw organizations rushing into "closing" SCARs, without evidence of corrective action implementation and EFFECTIVENESS." (https://elsmar.com/elsmarqualityforum/threads/effectiveness-of-supplier-corrective-actions.30701/#post-280960)
- "Don't close at D6. Leave it open until you've seen a few clean lots or a set period with no repeat. Suppliers take it more seriously when they know closure depends on that." (Matt_C, https://elsmar.com/elsmarqualityforum/threads/how-do-you-push-back-on-weak-8d-root-causes.92638/#post-736957)

**Repeat offenders get handled one 8D at a time.**
- "For repeat "operator error" suppliers: stop treating each 8D separately. Put the repeat on the table at the next supplier review, let it count in their evaluation" (maleni, https://elsmar.com/elsmarqualityforum/threads/how-do-you-push-back-on-weak-8d-root-causes.92638/#post-736954)

**Open SCARs pile up while people chase.**
- "The SCAR sits open in our system until the QC Manager decides we're not going to get a response and closes it." (https://elsmar.com/elsmarqualityforum/threads/as-an-iso9001-auditor-what-would-you-say-about-this-of-this-open-scar-situation.27437/)
- "While I can pick up the phone, this leaves me in a spot where we cannot document the issue unless I follow up a call with the paperwork." (https://elsmar.com/elsmarqualityforum/threads/suppliers-not-responding-to-supplier-corrective-action-requests-scar.69081/#post-585944)

**On the supplier side, every customer brings another portal.**
- "It's all about the portals. Like what was mentioned, if I have 10 different customers, I'll likely have 10 different ways I need to submit corrective actions." (https://elsmar.com/elsmarqualityforum/threads/where-does-the-time-go-when-writing-an-8d-for-a-customer-complaint.92581/#post-736466)

**A warning against polishing weak work.**
- "If you're building something, the hard part to help with is the thinking between D4 and D5, not the formatting. A tool that makes a weak root cause read well would make things worse." (Matt_C, https://elsmar.com/elsmarqualityforum/threads/where-does-the-time-go-when-writing-an-8d-for-a-customer-complaint.92581/#post-736463)

## 3. What this means for the design

1. **Review, don't write.** The app never drafts the supplier's 8D. It checks the reply and asks the supplier specific questions. This follows Matt_C's warning above.
2. **Questions, not verdicts.** Each finding becomes one specific question to the supplier. A flat "rejected" never goes out (maleni).
3. **Day-one expectations.** The SCAR request tells the supplier exactly what a complete reply contains, using the same checklist the review applies.
4. **Instant review.** The check runs within seconds of the reply arriving, not days later when the SQE gets to it, so the supplier hears what is missing while the work is still fresh.
5. **Closure needs data.** Accepting a reply starts an effectiveness window. A new problem with the same supplier and part inside that window reopens the case. Closing it as effective is a separate, later decision.
6. **History counts.** Repeat root causes and repeat fixes are flagged against the supplier's earlier SCARs (maleni).
7. **No new portal for suppliers.** Suppliers reply by email. A portal is available, but they don't have to use it.

## 4. Rule catalogue

The LLM only extracts the 8D structure and labels it, and every item must quote the reply verbatim. Code checks each quote and decides the findings. Every finding shows the quote it rests on, the rule and its source, and the question it sends to the supplier.

| ID | Checks | Sources |
|---|---|---|
| C1 | No containment (D3) | Deere JDS-G223 §8.7.1.5 (containment within 24 h); Eaton GSEM (initial containment within 24 h); Mahle 8D manual (D1-D3 within 24 h) |
| C2 | Containment scope misses supplier stock and WIP, in transit, or customer stock | maleni #736954 ("covers stock at their site, in transit and at our site"); Matt_C #736463; EOS 8D req. §3.3 NOT ACCEPTABLE ("Checking only the returned or complained part") |
| C3 | No containment results: quantities checked, rejected, clean point | EOS §3.3 required evidence ("Quantities inspected, accepted, rejected and still pending", "Traceable clean point") |
| C4 | No occurrence root cause (why it was made) | BSH 8D overview (TRC/MRC for occurrence); EOS §3.4; Mahle ("Why produced?") |
| C5 | No escape root cause (why it wasn't caught) | Matt_C #736463 ("No escape point"); maleni #736954 ("Most weak 8Ds stop at occurrence"); EOS §3.4 ("Investigating only why the defect occurred while ignoring why it escaped"); Mahle ("Why not detected?") |
| C6 | No permanent corrective action (D5) | All OEM manuals |
| C7 | Action has no owner or due date | Mahle ("responsibility and planned start date has to be defined"); EOS §3.5 ("Documented action owner, target implementation date") |
| C8 | No effectiveness evidence or plan (D6) | maleni ("'Implemented' isn't closed"); Matt_C #736463; EOS §3.8 NOT ACCEPTABLE ("no further complaints received" as the only evidence) |
| C9 | No update to PFMEA, control plan or work instruction | Matt_C #736463; Barakizou #736970; Vestas 8D guideline (list of documents to update) |
| C10 | No read-across to other parts or lines | Matt_C #736957 ("ask whether they checked other part numbers or lines"); EOS §3.7; Mahle (Yokoten); Oshkosh D7 |
| C11 | Evidence mentioned but not attached | Matt_C #736957 ("Ask for evidence, not statements"); FDA: 23 of 39 curated warning-letter cases cite missing evidence |
| Q1 | Root cause is "operator error" or human error with no process cause | Oshkosh 8D training ("Operator error IS NOT an acceptable root cause for significant issues"); EOS §3.4; Elsmar 4847 |
| Q2 | Root cause restates the problem | Oshkosh ("Do not just restate the problem statement"); Matt_C #736463; Barakizou #737049 |
| Q3 | Root cause is a guess, not verified ("probably", "may have") | EOS §3 general report requirements ("Probably", "could be" or "most likely" in a final report without a plan to close the uncertainty); Matt_C #737006 ("they have a hypothesis, not a root cause") |
| Q4 | Training or reminders are the only permanent action | EOS §3.5; Mahle ("Personnel measures such as reminders, employee training or training are not considered to improve processes"); maleni |
| Q5 | Extra inspection or sorting is the only permanent action | EOS §3.5 ("Additional inspection or sorting presented as the permanent solution") |
| Q6 | Claims "isolated incident" or "no risk" without evidence | FDA, Adept Medical WL 2024-10-11 ("a lack of adverse events ... does not provide assurance"); EOS §3.7 ("not applicable" without rationale) |
| H1 | Same root cause as an earlier SCAR from this supplier | maleni ("stop treating each 8D separately") |
| H2 | Same fix as an earlier SCAR whose problem came back | Elsmar 62124 #536649 ("Yet another argument against their "training" defense") |
| H3 | Same supplier and part comes back inside an accepted SCAR's effectiveness window | Matt_C #736957 (closure depends on a clean period) |
| P1 | Something asked for in the previous round still isn't answered | Practice: each round reviews against the last set of questions |

## 5. The regulator does the same review

FDA warning letters judge a firm's response to FDA much as an SQE judges a supplier's reply. In the 39 curated supplier-related cases (`data/fda-warning-letters/cases.jsonl`), FDA's stated gaps were:

| FDA's gap | Cases |
|---|---|
| no evidence provided | 23 |
| supplier not controlled | 22 |
| no systemic review | 13 |
| containment incomplete | 9 |
| no effectiveness check | 6 |
| no timeline | 4 |
| human error or retraining only | 1 |

For example, Aju Pharm (2025-05-21): "Your response is not adequate because your corrective actions do not include a systemic approach to address all purchasing control procedures." The same categories map onto C3, C8, C9, C11 and Q4.

We use these cases as an offline check: the FDA's critique is the reference answer.
