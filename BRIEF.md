# Idea brief: Supplier bad parts (supplier corrective actions, SCAR)
- **Folder:** apps/supplier-quality
- **Assigned Jira project keys:** SQE (plus SQE2 if needed)
- **Likely category:** Specialized Industries (manufacturing).

## The pain
When a supplier ships defective parts, the supplier quality engineer issues a corrective-action request (a SCAR, often in 8D format). Then they spend weeks:
- chasing the response
- rejecting vague root causes like "operator error, retrained staff"
- seeing the same problem return

Suppliers also reject claims despite photo evidence. Reviewers of quality software (MasterControl, QT9, Qualio) say supplier modules are weak, and most suppliers will not log into yet another customer portal.

Evidence: /Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/codegeist-context/research/deep/voices/threads.csv (grep SUPPLIER_QUALITY_SCAR, INCIDENT_CAPA_TRACKING), /Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/codegeist-context/research/deep/SYNTHESIS.md, /Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/codegeist-context/research/deep/landscape/. Extend it with Elsmar Cove threads on SCAR and 8D responses.

## Pitch line (video only)
"The supplier says 'operator error, retrained staff', for the third time. Our agent hands it back, with the proof."

## Starting direction
**Reimagined:** the agent reviews supplier answers the way a seasoned quality engineer would. The supplier just replies by email.
1. **A SCAR goes to the supplier** through the JSM email channel or portal. The supplier replies in plain email or fills in a simple form.
2. **The agent reviews the answer against what a real fix looks like** (8D/5-why practice):
   - It flags weak root causes and missing containment or verification.
   - It checks the supplier's own history: "Same root cause as your March answer. That fix didn't hold."
   - It drafts the pushback for the engineer to approve.
3. **Effectiveness check:** the case closes only when the fix is proven, e.g. there are no repeats in N receipts.
4. **Supplier history and scorecard** in Assets or Confluence. Keep it simple.
5. **A Rovo agent and MCP tools.**

## Real data leads
- openFDA device recalls (CC0) with root-cause categories, including "Nonconforming Material/Component" and supplier-caused recalls.
- NHTSA recall data, where the root cause is often a supplier part.
- Real public 8D and SCAR templates and guidance (e.g. AIAG-style guidance, OEM supplier manuals that are public; e.g. GM, Ford and Stellantis supplier quality manuals). Check the licences, and use them only for structure.

## Award fit
- **Category:** manufacturing.
- **Bonus:** Best Agents (a reviewer agent and reusable actions), or MCP.

## Watch out
- The general 8D/CAPA tracker space is very familiar. Differentiate on the supplier-facing, email-first, agent-reviewer approach. Don't build another internal CAPA form.
- Another thread ("supplier-deliveries") handles delivery-date chasing with suppliers by email. Stay distinct: you are about quality. Don't share projects.
