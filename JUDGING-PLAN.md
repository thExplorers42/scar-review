# JUDGING-PLAN.md

**Category:** Specialized Industries (manufacturing; the setting is medical devices).
**Bonus targets:**
- **Best Agents:** a `rovo:agent` with reusable `action` modules that other agents can call.
- **Best app with Atlassian MCP:** a `rovo:mcp` module exposing the same actions as tools, with `app.rovo` metadata and a `skill.md` for third-party agents.

**Not targeted:**
- Teamwork Graph: it isn't natural here.
- Marketplace: we prepare the listing material; submitting it is a human step.

Five criteria, 20% each. Ties are broken in criteria order, so Technological Implementation comes first.

## 1. Technological Implementation: real, working, non-trivial when tested

What a judge sees or does:
- Installs from the link. Opens the app's **setup page**, picks a service project and clicks **Set up**: the app creates the SCAR request type there.
- Optionally clicks **Add demo suppliers and history**.
- Raises a SCAR, then adds a supplier reply. The review appears in the request within seconds.

Why it scores:
- **A real pipeline, not a wrapper:**
  1. JSM email or portal reply
  2. `avi:jira:commented:issue` trigger
  3. async queue (the consumer may run up to 300 s)
  4. Forge LLM extraction through a forced tool call with a JSON schema
  5. **code verifies that every quote is a verbatim substring of the reply** and drops anything that isn't
  6. a deterministic rules engine with a cited source for every rule
  7. a history match across the supplier's earlier SCARs, using JQL on indexed issue properties
  8. a drafted reply
  9. the SQE sends it as a public comment, as themselves
- **State lives in native Jira.** Issue properties are indexed for JQL, so queues and filters work. The JSM workflow statuses (Waiting for customer, Waiting for support, Pending, Resolved) carry the lifecycle.
- **Effectiveness watch:**
  - a creation trigger detects a repeat from the same supplier and part inside the window
  - a scheduled trigger finds watches that have ended
  - the SQE confirms both outcomes
- **Robustness:**
  - comment-ID idempotency
  - handling for LLM quota and timeout
  - retry with backoff, and a readable error state in the panel
  - a manual "Review again" button
- **Measured quality:** an offline evaluation on a labelled set of varied replies (precision and recall per rule), plus a check against FDA's own critique of 39 real responses. We publish the numbers, including the misses.
- `forge lint` is clean. The README is runnable. There is an architecture diagram.

## 2. Design: a complete, coherent product, not a proof of concept

What a judge sees:
- **The first screen answers the main question.** The issue context panel's collapsed state shows one lozenge: "3 questions for supplier", "Ready for your decision", "Watching: 64 days left" or "Repeat found".
- **Opening the panel** shows:
  - the verdict, then each finding as one line
  - the supplier's own sentence quoted under it, and the question that will be sent
  - a toggle to drop any finding
  - the editable draft
  - one primary button
- **Calm, native look.** UI Kit components only; Atlassian words (request, comment, status); no invented jargon.
- **Every state is designed:** empty, loading, error, quota exceeded and "not a SCAR".
- **The supplier sees nothing new.** It's still email. If they open the portal, a small panel lists what a complete reply needs and which questions are open.

## 3. Potential Impact: a credible, specific case for a real audience

What a judge hears and sees:
- **The user is named:** a Supplier Quality Engineer at a medical-device maker (real job ads cited in USER.md).
- **Real pain, linked:**
  - practitioners describe the same "operator error, retrained" reply arriving again and again (Elsmar threads, Dec 2026)
  - auditors see SCARs closed without proof of effectiveness
- **Real stakes, measured from FDA data:**
  - since the QMSR took effect (2 Feb 2026), "corrective action" and "supplier performance not monitored" are the 2nd and 4th most-cited device findings (1,540 citations to 7 Dec 2026)
  - CAPA was the most-cited device section before that
- **Before and after**, counted from USER.md's day:
  - before: read, check, look up history, write pushback, remember to verify effectiveness
  - after: read the panel, click Send; and later, click Close
- **Measured numbers:**
  - seconds from the reply landing to drafted questions, from `forge logs` timestamps
  - review accuracy from the evaluation

## 4. Innovation: a new approach, not a feature

The shift is in who does the work, and when:
- **The review happens the moment the reply lands, not days later.** The supplier can get specific questions within minutes instead of a week.
- **Questions, not verdicts.** The draft asks the supplier something answerable, quoting their own words. It never says "rejected", and it never writes the 8D for them. Practitioners warn that polishing weak root causes makes things worse.
- **Memory across SCARs.** "Same root cause as SQE-12 in March. That fix was retraining too, and the defect came back." Today this lives in nobody's head.
- **Closure depends on evidence.** Accepting a reply starts a watch, a repeat reopens the case, and closing it as effective is a separate later click.

**The first-30-seconds moment:** a supplier's real-looking email ("operator error, operator retrained") lands in Jira. Within seconds the request shows that answer side by side with the same supplier's answer from March, which didn't hold.

## 5. Presentation: end-to-end, story-first, easy to follow

- Built with the `story-first-demo-film` skill: a person, a moment, the pain, the shift, the proof, the payoff.
- The golden journey runs end to end in the first 2 minutes, with real email.
- Then two short proofs:
  - the Rovo agent answering "Which SCARs need me today?"
  - an MCP client running the same review tool from outside Atlassian
- Every number on screen is cited (DATA.md).

## Bonus proof plan

| Target | Proof |
|---|---|
| Rovo agent and actions | A `forge logs` line from each action, invoked from Rovo chat on the demo site |
| MCP | A `forge logs` line from a tool invoked through Rovo Studio or an external MCP client. Judges must enable MCP tools for the app in admin; the README gives the steps |
| `app.rovo` metadata | Present in the manifest, and lint-clean |
