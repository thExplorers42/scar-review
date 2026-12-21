# SPEC.md: Same Fault for Jira Service Management

The UI name is "Same Fault" (panel label "Supplier 8D"; see DECISIONS #14). The registered Forge app name is also "Same Fault" (renamed from `scar-probe` on 21 Dec; DECISIONS #17). The video and pitch use the metaphors; the product uses plain Atlassian words.

## Golden journey

1. **Raise.** The SQE raises a "Supplier corrective action (SCAR)" request on behalf of the supplier's quality contact: a JSM customer in the supplier's organisation. JSM emails the supplier.
   - The app reads the problem statement and records the supplier, part number and lot, quoting the description.
   - If the setting is on (it is by default), it adds the **reply checklist** as a public comment, so the supplier knows from day one what a complete reply contains.
2. **Reply.** The supplier answers by email (the JSM email channel) or in the portal. The reply becomes a customer comment.
   - Suppliers often email the SQE directly. The SQE can forward that email to the project address, or paste it into the panel; both count as supplier replies.
3. **Review (automatic).** The comment trigger queues a review, and the consumer runs it:
   - Forge LLM (`claude-sonnet-5-5`) extracts the 8D structure through one forced tool call. Every element carries a verbatim quote, and the code drops any quote that isn't in the supplier's text.
   - The rules engine (`research/voices-and-rules.md` §4) turns the extraction into findings. Each finding has the supplier's quote, the rule, its source, and one question to the supplier.
   - History: the supplier's earlier SCARs (JQL on our indexed property) go into the same call. The model may report "same root cause" or "same action" matches, but only quote-verified ones that point at a real earlier key are kept.
   - The verdict is one of:
     - **Questions to send** (questions drafted)
     - **Rest promised** (containment given, the rest promised by a date or with coming lots)
     - **Ready to decide**
4. **Decide.** The SQE opens the request. The panel's collapsed lozenge already says "3 questions to send" or "Ready to decide".
   - **Send questions:** the SQE edits or drops findings, edits the draft, and clicks Send. It posts as the SQE, as a public comment, and moves the request to Waiting for customer when that transition exists. The cycle repeats.
   - **Accept:** posts an editable short note to the supplier and starts the **effectiveness watch** (default 90 days, set per request). It moves the request to Pending when possible.
5. **Watch.**
   - If a new SCAR for the same supplier and part arrives during the window, it is linked, both panels show "Repeat found", and the SQE can reopen the old SCAR with one click.
   - A daily scheduled trigger finds ended windows. The panel then offers **Close as effective**, and the SQE confirms.
6. **Ask Rovo or MCP.** "Which SCARs need me today?", "Review the reply on SQE-31", "Has this supplier given this root cause before?", "Check this 8D text".

## Screens

| Screen | Module | Content |
|---|---|---|
| Request side panel (agent view) | `jira:issueContext`, with `dynamicProperties` for the collapsed lozenge | Verdict line; findings (title, quoted supplier sentence, question, source link, include toggle); history card; editable draft; one primary button; secondary actions (Accept, Review again, Add a reply received elsewhere). States: not a SCAR, waiting for reply, reviewing, needs more, waiting for rest, ready, watching, repeat found, watch ended, closed, error, quota exceeded |
| SCAR list (Queues → Same Fault) | `jiraServiceManagement:queuePage` | Every SCAR the user can see: state, root cause, next step; count tiles that filter; root causes by supplier |
| Setup page (admin) | `jira:adminPage` | Pick the service project; create the SCAR request type; settings (watch window, reply checklist on create, model); optional example data (suppliers, contacts, imported history); health checks |
| Rovo agent | `rovo:agent` and `action` modules | "Same Fault" with conversation starters |
| MCP | `rovo:mcp` | The same actions as tools |

## Atlassian pieces used

- **JSM:**
  - service project, request type, customers and organisations
  - email channel and portal
  - workflow statuses (Waiting for customer, Waiting for support, Pending, Resolved)
  - public and internal comments
  - queues (optional, JQL on our property)
  - issue links
- **Jira platform:**
  - issue entity properties indexed for JQL (`jira:entityProperty`); for example `scarState = "ready"` works in queues and filters
  - comment and creation triggers
  - scheduled trigger
- **Forge:**
  - LLM (`@forge/llm`)
  - async events (`@forge/events`)
  - KVS (`@forge/kvs`) for settings and full review records
  - UI Kit
  - Rovo agent, actions and MCP
  - `app.rovo` metadata

## Data model

- **Issue property `scar`** (indexed; kept small, under 32 KB):
  - `state`, `round`, `verdict`, `questions` (count)
  - `supplierOrgId`, `supplierName`, `part`, `lot`
  - `lastReviewAt`, `watchUntil`, `repeatOf`, `repeatKeys`
  - plus a compact `summary` for history: root causes and actions with their quotes
- **KVS `review:<issueId>:<round>`:** the full extraction, findings, draft, model, token use and timings.
- **KVS `settings`:** project, request type, watch days, checklist on create, model.
- **Idempotency:** KVS `seen:<commentId>`.

## LLM contract

- **Model:** `claude-sonnet-5-5`, with no temperature. One `chat()` call with `tool_choice` forced to `record_8d_review`.
- **Input:** the SCAR problem statement; all supplier replies so far, each labelled with its comment ID; the questions from the last round; and up to 8 earlier SCARs from this supplier (key, date, outcome, root-cause and action quotes).
- **Output (JSON schema):**
  - containment: present, scope (supplier stock, in transit, customer stock), quantities, clean point
  - root causes: type (occurrence, escape or systemic); category, with human error as one category; verified or hypothesis; restates the problem
  - actions: kind and type (training, reminder, inspection, error-proofing, process, design, document, supplier change); owner; due date
  - effectiveness; document updates; read-across; evidence mentioned; "isolated" claims; promised items with dates
  - history matches; status of the previous round's questions
  - every item comes with a quote
- **Code then:**
  - checks every quote, normalising whitespace and quote marks, and drops items whose quote fails
  - runs the rules
  - writes the questions from templates; no LLM text is sent to the supplier
- **Failure handling:** a 429 quota error, a timeout or a malformed tool call leaves the panel showing a readable error and a Review again button. A malformed call is retried once.

## Not built (on purpose)

- No new form or portal workflow for suppliers. They write freely by email.
- No portal panel for suppliers (planned at first, dropped; DECISIONS #16). It would show the supplier the app's findings before the engineer approves them. The checklist comment and the questions the engineer sends already appear in the portal and in email.
- No parsing of PDF, Word or Excel attachments in v1. The panel flags attachments as "not read" and checks that the evidence the supplier mentions was attached. (Stretch: text from PDF attachments.)
- Not a validated eQMS: no e-signatures and no Part 11 claims. Records stay in Jira.
- No supplier scoring formula; the agent just counts SCARs and repeats.
- No automatic sending to suppliers beyond the opt-in day-one checklist. Every pushback and decision is clicked by the SQE.
- No chasing reminders. JSM SLAs and automation already do that, and a sibling app covers delivery chasing.
- No Teamwork Graph and no Confluence.
