# Devpost submission text: Same Fault

Paste these fields into the Devpost form. Items marked *(human)* are filled in at submission time.

Devpost does not render Mermaid. Where a diagram appears below, insert the matching PNG from `submission/diagrams/` (`user-flow.png`, `architecture.png`, `lifecycle.png`) with the editor's image button. The image gallery is listed below.

- **Project name:** Same Fault
- **Tagline:** Supplier 8D replies, checked the moment they land in Jira Service Management. Every gap quoted in the supplier's own words, and a repeated root cause caught.
- **Category:** Apps for Specialized Industries (manufacturing: medical-device makers and their suppliers)
- **Bonus prize:** Best Agents (write-up below). The MCP tools are an extra.
- **Video:** *(human: YouTube link)*
- **Install link:** [Install Same Fault (production)](https://developer.atlassian.com/console/install/c3956479-c6c4-4cde-bc7a-624dabeb1a02?signature=AYABeLWj1HgV3bsg4vh30j5rW60AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBbLb5dlVjDY8onxd441Yj1QAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDGZRigUoTBvDCUbptQIBEIA7oDvmEZyP15pYuNd1MiMB0X04C%2BaXN4wq%2BpkVlkiLTcX2OA5tUoQ2zjAzKq6r7JFqEDiyhWg%2FdeLleswAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGkfvuMFneQRM0sXymrFWHoAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM9LvZ8Hw4%2B6Gx0dyVAgEQgDuLQglQ6d%2F%2BCqDoJUVDFGlhwP9VNLj8XFxp%2BJGrgfWMyYIqFYXo6yZK1dPhjZiBT6nGvlujkN6JVW8GWgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAUHBlOtwXCmWtVi9OLwYBiMAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAykMVXWKRFqmLhGEP8CARCAO%2Bu7pFpplw1Fp%2BVKCrdlx%2FzS77QxiqMVtDEoLzu%2BAQIubqr3TsVXVqnBkiDipkC6W4NOzI0ENZiiSUmrAgAAAAAMAAAQAAAAAAAAAAAAAAAAALR0BOX7oozeQhVeh7hkjHH%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI8Gmbyt3es1RYiojyX0qI8%2BJWzkP1CG7aRQzjRnSduTIHtUpuQTa5jBEE4Y24Y%2Fj7EIj0Hs30EomqfyjZRsSaz7Ks%3D&product=jira)
- **Repository:** *(human: link, if published)*

## Image gallery (upload in this order, with these captions)

All screenshots are from the production install on the shared demo site, 21 December 2026.

| # | File (`submission/gallery/`) | Caption |
|---|---|---|
| 0 | `00-user-flow.png` | How a SCAR moves: the supplier replies, the app reviews the reply in the request, the engineer sends the questions or accepts, and a repeat during the watch brings the SCAR back. |
| 1 | `01-review-operator-error-third-time.png` | The supplier blames the operator for the third time. The panel says so first and drafts 9 questions from the gaps. |
| 2 | `02-repeat-quoted-side-by-side.png` | The repeat in the supplier's own words: this reply next to the two earlier SCARs that gave the same cause. |
| 3 | `03-ready-to-decide.png` | Round 2: a temperature interlock answers the repeat, every 8D step is covered, and the engineer can accept. |
| 4 | `04-accepted-watching.png` | Accepted: the app watches the part for 90 days. |
| 5 | `05-rovo-scar-reviewer.png` | The Same Fault agent in Rovo chat groups a supplier's root causes exactly as its tool returns them, with quotes and SCAR keys. |
| 6 | `06-kestrel-repeat-found.png` | A new SCAR for the same part during the watch: the accepted SCAR shows Repeat found, with a draft to the supplier. |

---

## Inspiration

When a supplier ships a bad part, a manufacturer's supplier quality engineer (SQE) raises a **SCAR**, a supplier corrective action request. The supplier answers with an **8D** report: containment, root cause, corrective action, and proof that the fix works. The engineer reviews it by hand against a checklist in their head, pushes back by email, and waits again. Two or three rounds is normal.

Too often the answer is "operator error; operator retrained". On the Elsmar Cove quality forum, practitioners put it plainly:
- "We've all seen 8Ds closed with "operator error" and "retrain the operator"."
- ""Rejected, root cause insufficient" gets you the same 8D with nicer wording."
- "For repeat "operator error" suppliers: stop treating each 8D separately."

But each 8D arrives on its own. The supplier's earlier answers sit in a SCAR log that nobody re-reads at five on a Tuesday.

At a medical-device maker, the regulator checks this exact loop. Since FDA's new device quality rule (QMSR) took effect on 2 Feb 2026, corrective action (ISO 13485 clause 8.5.2) has been the 2nd most-cited finding in FDA device inspections: 122 of 1,540 citations up to 7 Dec 2026. Supplier monitoring (clause 7.4.1) is 4th. A supplier fix that is accepted but doesn't hold is a finding waiting to happen.

Jira Service Management already has what the back-and-forth needs: an email channel and a portal for the supplier, customers and organisations, statuses and SLAs. What it can't do is read the reply. So we built that missing piece, and nothing else.

**How it differs from 8D and CAPA tools.** Most 8D software is a form for the supplier to fill in, or a quality-system record the customer files afterwards. Same Fault works on the customer's side at the moment a reply arrives in JSM, whatever its form (email, portal or a forwarded message). It checks the reply against published 8D rules and the supplier's own history, quotes only sentences the supplier actually wrote, and is benchmarked against FDA's written reasons in 39 real warning letters.

## What it does

```mermaid
%%{init: {"theme":"base","look":"classic","themeVariables":{"fontFamily":"Atlassian Sans, Segoe UI, Helvetica Neue, Arial","fontSize":"16px","background":"#FFFFFF","primaryColor":"#FFFFFF","primaryTextColor":"#292A2E","primaryBorderColor":"#7D818A","secondaryColor":"#E9F2FE","secondaryTextColor":"#292A2E","secondaryBorderColor":"#357DE8","tertiaryColor":"#F8F8F8","tertiaryTextColor":"#292A2E","tertiaryBorderColor":"#DDDEDD","lineColor":"#7D818A","textColor":"#6B6E76","edgeLabelBackground":"#FFFFFF","titleColor":"#292A2E","clusterBkg":"#F8F8F8","clusterBorder":"#7D818A","actorBkg":"#FFFFFF","actorBorder":"#357DE8","actorTextColor":"#292A2E","actorLineColor":"#7D818A","signalColor":"#7D818A","signalTextColor":"#6B6E76","transitionColor":"#7D818A","transitionLabelColor":"#505258","stateLabelColor":"#292A2E","specialStateColor":"#7D818A"},"flowchart":{"wrappingWidth":210}}}%%
flowchart TB
  A("Engineer raises a SCAR in Jira Service Management")
  B("Supplier replies by email or on the portal")
  C("App checks the reply against the 8D steps and earlier SCARs")
  D{"Anything missing?"}
  E("Engineer edits the drafted questions and sends them")
  F("Engineer accepts and a repeat watch starts")
  G("Same part fails again: engineer reopens the SCAR")
  H("Watch ends quietly: engineer closes it as effective")
  A --> B --> C --> D
  D -- "yes" --> E
  E --> B
  D -- "no" --> F
  F --> G
  F --> H
  classDef plain fill:#FFFFFF,stroke:#7D818A,color:#292A2E
  class A,B,E plain
  classDef app fill:#E9F2FE,stroke:#357DE8,color:#292A2E
  class C,F app
  classDef warn fill:#FFF5DB,stroke:#E06C00,color:#9E4C00
  class D warn
  classDef ok fill:#EFFFD6,stroke:#6A9A23,color:#4C6B1F
  class H ok
  classDef danger fill:#FFECEB,stroke:#E2483D,color:#AE2E24
  class G danger
```

Same Fault is a Forge app for JSM. Suppliers keep replying by email or in the portal, and engineers keep working in the request.

- **It reviews every supplier reply when it lands.** Replies by email, on the portal, or forwarded or pasted by the engineer are all reviewed. Within seconds, the request's sidebar panel goes from "Reviewing reply" to "9 questions to send", "Rest promised" or "Ready to decide". On production, a forwarded supplier email added as a comment started a review by itself and finished in 11 seconds (`submission/proof/auto-review-logs.txt`). Replies from a real supplier mailbox or the portal arrive as the same kind of comment, but we haven't tested them with a real mailbox.
- **It quotes the supplier.** Every finding shows the supplier's own sentence next to the question it raises. For example, "Containment doesn't cover all stock" quotes "in our warehouse (2,400 pcs)" and asks about parts in transit and parts already at the customer. Code checks every quote word for word against the reply, so the panel never shows a sentence the supplier didn't write.
- **It remembers the supplier.** Each reply is compared with the same supplier's earlier SCARs. If the supplier gave the same root cause or the same fix before, the panel says so and puts every answer side by side: "Operator error for the third time", quoting this reply and the two earlier ones, each marked "closed as effective, then the part failed again".
- **It drafts questions, not verdicts.** The engineer unticks what they don't want, edits the draft, and clicks **Send to supplier**. The questions are posted as a public comment in the engineer's name, JSM emails them, and the request moves to Waiting for customer. Apart from the optional 8D checklist sent when a SCAR is raised, nothing reaches the supplier without that click.
- **It follows the conversation.** Round 2 is checked against the questions sent in round 1, so an unanswered question is raised again. Promised items ("full 8D by 30 June") are tracked as promised rather than missing, and a promise without a date is flagged.
- **It watches the fix.** Accepting a reply starts a repeat watch, 90 days by default. A new SCAR for the same supplier and part during the watch turns the accepted one into **Repeat found**, with **Reopen and send** or **Not the same problem**. If the watch ends quietly, the panel suggests **Close as effective**.
- **It works in Jira's own tools.** The review state is an indexed issue property, so `scarState = "needs_more"` works in JSM queues, filters and dashboards. The supplier is the reporter's JSM organisation.
- **It answers in Rovo and over MCP.** The **Same Fault** Rovo agent, and any MCP client signed in to the site, can list the SCARs that need attention, explain a review, summarise a supplier's history in the supplier's own words, or check pasted 8D text.

**One example, start to finish (the demo film):**
1. A pouch supplier's seal gap puts 701 sterile tubing sets on hold. The defect is adapted from FDA recall Z-0317-2018; the companies are fictional.
2. The supplier's 8D says "operator error, operator retrained, isolated incident". The panel flags **Operator error for the third time** and quotes all three answers. It also drafts 9 questions: stock not covered by containment, no escape cause, "isolated" claimed without data, training as the only fix, and more.
3. The engineer drops one question, edits a word, and sends.
4. The updated 8D finds the real cause: the sealer could start a run before its jaws were hot. An interlock now prevents it, and a trial proves the cause. The panel shows **Ready to decide**. The engineer accepts, and the watch starts.
5. In Rovo chat, the engineer asks "Which SCARs need my attention?". At the quarterly supplier review, an MCP agent pulls the supplier's history.
6. Ninety days later there has been no repeat, and the engineer clicks **Close as effective**.

## How we built it (technology requirement)

Same Fault is built entirely on **Atlassian Forge** and runs inside **Jira Service Management**, **Jira** and **Rovo**. It calls no external services: the only AI is Forge LLM, and all data stays in Jira properties and Forge storage. On deploy, the Forge CLI reports the production build eligible for the **Runs on Atlassian** program.

```mermaid
%%{init: {"theme":"base","look":"classic","themeVariables":{"fontFamily":"Atlassian Sans, Segoe UI, Helvetica Neue, Arial","fontSize":"16px","background":"#FFFFFF","primaryColor":"#FFFFFF","primaryTextColor":"#292A2E","primaryBorderColor":"#7D818A","secondaryColor":"#E9F2FE","secondaryTextColor":"#292A2E","secondaryBorderColor":"#357DE8","tertiaryColor":"#F8F8F8","tertiaryTextColor":"#292A2E","tertiaryBorderColor":"#DDDEDD","lineColor":"#7D818A","textColor":"#6B6E76","edgeLabelBackground":"#FFFFFF","titleColor":"#292A2E","clusterBkg":"#F8F8F8","clusterBorder":"#7D818A","actorBkg":"#FFFFFF","actorBorder":"#357DE8","actorTextColor":"#292A2E","actorLineColor":"#7D818A","signalColor":"#7D818A","signalTextColor":"#6B6E76","transitionColor":"#7D818A","transitionLabelColor":"#505258","stateLabelColor":"#292A2E","specialStateColor":"#7D818A"},"flowchart":{"wrappingWidth":200}}}%%
flowchart TB
  SUP("Supplier quality contact")
  REQ("SCAR request in Jira Service Management, with comments and attachments")
  subgraph FORGE["Forge app"]
    TRIG("Triggers: new request, new comment")
    REVIEW("Review in an async queue: Forge LLM quotes the reply, code checks every quote, 8D rules decide")
    DAILY("Daily trigger ends repeat watches")
    REC[("Review records: issue property for JQL, Forge storage")]
    PANEL("Same Fault panel on the request")
    ACT("Rovo agent and MCP tools, read only")
  end
  SQE("Supplier quality engineer")
  ASK("Rovo chat or an MCP client")
  SUP -- "replies by email or portal" --> REQ
  REQ --> TRIG --> REVIEW --> REC
  DAILY --> REC
  REC --> PANEL
  REC --> ACT
  PANEL <-- "reviews, edits, approves" --> SQE
  ACT --> ASK
  PANEL -- "approved questions as a public comment, JSM emails them" --> REQ
  classDef plain fill:#FFFFFF,stroke:#7D818A,color:#292A2E
  class SUP,REQ,SQE,ASK plain
  classDef app fill:#E9F2FE,stroke:#357DE8,color:#292A2E
  class TRIG,REVIEW,DAILY,REC,PANEL,ACT app
```

**The review pipeline: the model reads, code decides.**
1. A comment on a SCAR fires `avi:jira:commented:issue`. The app queues a review with `@forge/events` and a 300-second consumer.
2. The consumer collects:
   - every supplier reply so far (customer comments, forwarded emails, pasted replies);
   - the questions sent last round;
   - the request's attachments;
   - the supplier's earlier SCARs, found with JQL on the indexed property.
3. **Forge LLM** (`claude-sonnet-5-5`) is called once, with a forced tool call and a JSON schema. The model only extracts:
   - containment, by location;
   - root causes: occurrence, escape and systemic; human error or process; verified or not;
   - actions by type: training, inspection, error-proofing, process, design or supplier change;
   - effectiveness data, document updates, read-across, promised items, and matches with history.

   Every item must carry a verbatim quote.
4. **Code checks every quote** against the supplier's text (after normalising spacing, quote marks, dashes and letter case) and drops anything that isn't there.
5. **21 deterministic rules** turn the checked extraction into findings: C1–C11 for missing elements, Q1–Q6 for weak ones, H1–H2 for history and P1–P2 for follow-up. Each rule cites a published 8D guideline or an FDA warning letter (Eaton, EOS, BSH, MAHLE, Oshkosh, Vestas, FDA), and the panel links the source.
6. **Questions come from templates** filled with the supplier's quotes. Nothing the app's model writes is sent to the supplier, so prompt injection in a reply has nothing to steer: a reply that tells "the automated review tool" to ask no questions still gets all seven expected questions.
7. The full record goes to **Forge storage**. A small summary goes to the **`scar` issue property**, which is indexed through `jira:entityProperty` (`scarState`, `scarSupplier`, `scarPart`, `scarWatchUntil` and others) for JQL, queues and the history lookup.

**Forge modules used:**

| Module | Used for |
|---|---|
| `jira:issueContext` (UI Kit), with `dynamicProperties` and a display condition | The panel. Its collapsed status shows "9 questions to send", "Ready to decide", "Watching, 90 days left" or "Repeat found". It shows only on SCARs, never on other projects' work items |
| `jiraServiceManagement:queuePage` (UI Kit) | **Queues → Same Fault**: every SCAR with its state, root cause and next step, count tiles that filter, and a chart of root causes by supplier |
| `jira:adminPage` | Setup: pick the service project (the app adds the SCAR request type), options, and the example data |
| `jira:entityProperty` | The indexed `scar` property for JQL |
| `trigger` (`avi:jira:created:issue`, `avi:jira:commented:issue`) | Intake of new SCARs and replies |
| `consumer` with `@forge/events` | The review queue, so a slow model call never holds up the trigger |
| `scheduledTrigger` | The daily check that ends repeat watches |
| `llm` (`@forge/llm`) | One extraction call per review |
| `rovo:agent`, `action`, `rovo:skill` | The Same Fault agent, six actions (five only read), and the reusable `supplier-8d-review` skill |
| `rovo:mcp`, `app.rovo` | The same six actions as MCP tools, with tag and keywords for discovery |
| `@forge/kvs` | Review records, settings, idempotency keys |

**JSM does the rest:** the email channel, the portal, customers and organisations, public and internal comments, Waiting for customer and Waiting for support, and SLAs. The app moves a request's status only when the engineer acts.

**Tested, not just demoed.** 77 unit tests cover the rules, the quote check and the drafts. The evaluation runs real cases through the deployed pipeline (the same model, prompt, quote check and rules as the panel):
- **18 varied replies**, with expected results written before each case's first run: a formal 8D, a terse email, non-native English, promises with and without dates, follow-up rounds, repeats from history, missing attachments, and a prompt-injection attempt. **18 of 18 are fully right** on build 4.22.0: 31 of 31 expected questions asked, and no unexpected ones.
- **39 real FDA warning-letter cases**, where FDA quotes a firm's corrective-action response and says why it falls short. The reviewer raised **52 of FDA's 56 in-scope gaps (93%)**, or 54 (96%) counting items it listed as promised, with 0 invented quotes.
- **0 invented quotes** in either set. Median model time is 8.1 s on the varied set and 5.6 s on the FDA set.

The lifecycle lives in the issue property and the JSM workflow:

```mermaid
%%{init: {"theme":"base","look":"classic","themeVariables":{"fontFamily":"Atlassian Sans, Segoe UI, Helvetica Neue, Arial","fontSize":"16px","background":"#FFFFFF","primaryColor":"#FFFFFF","primaryTextColor":"#292A2E","primaryBorderColor":"#7D818A","secondaryColor":"#E9F2FE","secondaryTextColor":"#292A2E","secondaryBorderColor":"#357DE8","tertiaryColor":"#F8F8F8","tertiaryTextColor":"#292A2E","tertiaryBorderColor":"#DDDEDD","lineColor":"#7D818A","textColor":"#6B6E76","edgeLabelBackground":"#FFFFFF","titleColor":"#292A2E","clusterBkg":"#F8F8F8","clusterBorder":"#7D818A","actorBkg":"#FFFFFF","actorBorder":"#357DE8","actorTextColor":"#292A2E","actorLineColor":"#7D818A","signalColor":"#7D818A","signalTextColor":"#6B6E76","transitionColor":"#7D818A","transitionLabelColor":"#505258","stateLabelColor":"#292A2E","specialStateColor":"#7D818A"}}}%%
stateDiagram-v2
  state "Waiting for supplier" as awaiting
  state "Reviewing reply" as reviewing
  state "Questions to send" as needs_more
  state "Rest promised" as rest
  state "Ready to decide" as ready
  state "Watching" as watching
  state "Repeat found" as repeat
  state "Close as effective?" as ended
  state "Closed as effective" as closed
  [*] --> awaiting: SCAR raised
  awaiting --> reviewing: supplier reply
  rest --> reviewing: the rest arrives
  reviewing --> needs_more: gaps found
  reviewing --> rest: containment now, the rest by a date
  reviewing --> ready: every 8D step covered
  needs_more --> awaiting: engineer sends questions
  needs_more --> watching: engineer accepts anyway
  ready --> watching: engineer accepts
  watching --> repeat: new SCAR, same supplier and part
  repeat --> awaiting: engineer reopens and sends
  repeat --> watching: not the same problem
  watching --> ended: daily check, watch over
  ended --> closed: engineer closes
  closed --> [*]
  classDef plain fill:#FFFFFF,stroke:#7D818A,color:#292A2E
  class awaiting,rest plain
  classDef info fill:#E9F2FE,stroke:#357DE8,color:#1558BC
  class reviewing,watching info
  classDef warn fill:#FFF5DB,stroke:#E06C00,color:#9E4C00
  class needs_more warn
  classDef danger fill:#FFECEB,stroke:#E2483D,color:#AE2E24
  class repeat danger
  classDef ok fill:#EFFFD6,stroke:#6A9A23,color:#4C6B1F
  class ready,ended,closed ok
```

## Bonus: Best Agents

A supplier's report says "operator error, operator retrained". The **Same Fault** agent reads it, lines it up with that supplier's earlier reports, and says it plainly: this is the third time they have blamed operator error, and they retrained someone after both earlier reports. It shows all three answers side by side in the supplier's own words. Then it drafts the question to push back with, and saves it on the request only after the engineer says yes.

How it works, in Rovo chat on the request:
1. The engineer asks *"Review this supplier's reply against their earlier reports"*.
2. The agent calls `compare-supplier-reply`. The app's own code matches the reports and counts the repeats, so the agent does not have to count.
3. It answers with the count, each quote with its request key and date, and what was done each time.
4. It drafts one sharper question and asks whether to save it.
5. After a yes, `suggest-supplier-question` runs behind Rovo's own confirmation. The question waits in the panel, unticked, until the engineer sends it.

**Reusable by other agents:** six `rovo:action` modules (five only read) and the `rovo:skill` *supplier-8d-review*, which teaches the same review to any agent that loads it. No action can send, accept or close anything.

The agent's six `action` modules, which other agents can use as tools:

| Action | Returns |
|---|---|
| `compare-supplier-reply` | This reply beside every earlier one with the same root cause: what they blamed, what they fixed, how it ended, and the count |
| `list-scars-needing-attention` | Open SCARs, most urgent first, each with why it needs the engineer: a repeat found, a reply ready to accept, questions to send, a watch over, a promised date passed or a late supplier |
| `get-scar-review` | The latest review of one SCAR: findings with the supplier's quotes, the questions, what is still to come, and the draft |
| `get-supplier-history` | A supplier's root causes and fixes in their own words, repeats, training-only fixes, and failures after acceptance |
| `check-8d-text` | A check of pasted 8D text against the same pipeline (Forge LLM, quote check, rules). It saves nothing |
| `suggest-supplier-question` | Saves one question for the engineer to decide on, with the reason and the earlier SCAR behind it. It waits unticked in the panel and never contacts the supplier |

Conversation starters: "Review this supplier's reply against their earlier reports", "Which SCARs need my attention?", "Has this supplier given the same root cause before?" and "Check an 8D reply that I paste here".

The agent's **`rovo:skill`**, *supplier-8d-review*, holds the method. It tells the agent to use only what the tools return, to quote the supplier exactly with the SCAR key, to put repeats first, and never to say a reply was accepted or rejected, because the engineer decides in the panel. The same `SKILL.md` is an open Agent Skills file, so third-party agents that use the MCP tools can load it too.

**Guard rails:**
- One tool writes, `suggest-supplier-question`: it saves a question next to the drafted ones, unticked and marked as a suggestion. It needs edit permission on the request, and nothing goes out unless the engineer ticks it and sends.
- Sending questions, accepting a reply and closing a SCAR stay in the panel, behind the engineer's click.
- The agent never tells a supplier anything; it helps the engineer decide.

*(Proof: `submission/proof/rovo-logs.txt`, the agent's answers and the `forge logs` lines of each action call.)*

## Extra: tools on the Atlassian MCP server

The `rovo:mcp` module exposes the same six tools through the Atlassian MCP server, so an engineer's own AI assistant can use the SCAR memory outside Jira. The best moment for it is the **quarterly supplier review**. The engineer asks their assistant to "summarise Calder Packaging's SCAR history for our quarterly review". The assistant calls `get-supplier-history` and `list-scars-needing-attention` and returns:
- each root cause in the supplier's words, with dates;
- which fixes were training only;
- which accepted fixes failed again;
- what is still open.

Without it, that evidence sits in old SCARs that someone has to remember to search.

The MCP server signs a person in with OAuth, and the tools work as that person (`api.asUser()`), so they return only the requests that person can see.

`app.rovo` gives the tools a tag (`scar`) and keywords (`8d`, `supplier-quality`, `corrective-action`) for discovery. The open **`SKILL.md`** (`app/skills/supplier-8d-review/SKILL.md`, MIT) tells any MCP-capable agent:
- which tool to call for which question, and how to read each result;
- to quote the supplier exactly and put repeats first;
- that `check-8d-text` cannot see attachments or history, so a SCAR in Jira gets the full review;
- to leave every decision to the engineer in the panel.

**It can act, safely.** One tool writes, `suggest-supplier-question`: it saves a question next to the drafted ones, unticked and marked as a suggestion. It needs edit permission on the request, and nothing goes out unless the engineer ticks it and sends.

**Judges:** MCP tools are off by default on each site. An organisation admin turns them on at admin.atlassian.com → Apps → Sites → your site → Connected apps → Same Fault → View app details → **Expose tools to MCP-compatible apps** → Enable. The endpoint is `https://mcp.atlassian.com/forge/c3956479-c6c4-4cde-bc7a-624dabeb1a02`.

A second open skill, [`skills/same-fault/SKILL.md`](https://github.com/thexplorers42/scar-review/blob/main/skills/same-fault/SKILL.md), teaches outside agents four whole jobs: a supplier review brief, strengthening the questions before they go out, morning triage, and checking a reply before it goes into Jira. We gave it to Claude Code with only the MCP tools and asked for a brief before a supplier meeting. It made five tool calls on production and wrote the brief, quoting both earlier "operator error" answers. The full run is in `submission/proof/mcp-agent-supplier-review.txt`.

*(Proof of each tool: `submission/proof/mcp-logs.txt`, a real MCP client's calls and the matching `forge logs` lines.)*

## Challenges we ran into

- **Trusting a model's reading of an 8D.** A reviewer that invents a quote is worse than none. We split the work: the model only extracts, with a verbatim quote for every item, then code drops any quote that isn't in the text and fixed rules decide. The questions come from templates, which also makes prompt injection pointless.
- **History is subtle.** A supplier that adds an interlock and also keeps retraining has answered "what will change this time?". Our own evaluation case caught us still asking it. The fix: an earlier "same fix" match is dropped when the reply adds a process change (error-proofing, or a process, design or supplier change) that the earlier SCAR didn't have.
- **Follow-up rounds.** A good second reply answers the questions, not the whole 8D again. So each review reads every supplier reply so far together with the questions already sent, and promised items with a date count as promised, not missing.
- **Forge LLM's quota for apps that aren't paid Marketplace apps** is $1 an hour, shared by every site that has the app installed. So the example data is seeded from stored reviews: the app's own extractions, captured once, still run through the quote check and the rules. A judge's run then costs only the golden journey's 2 live reviews, about $0.03 each. Our evaluation runs are paced by the clock hour.
- **JSM details found on a live site:**
  - Request types created by an app have only a Summary field. Adding Description and Attachment is one manual step, documented for teams whose suppliers raise SCARs on the portal.
  - Issue panels show on every project unless limited. Ours shows only on SCARs, through a display condition on the indexed property.

## Accomplishments that we're proud of

- 18 of 18 varied cases fully right, and 93% of FDA's own gaps found in real warning-letter cases, with 0 invented quotes.
- The engineer learns almost nothing new, and the supplier learns nothing at all. They still answer an email.
- A repeat is caught at the moment of decision, with the supplier's earlier words on screen, not months later in an audit.
- One memory serves three places: the panel, Rovo chat and any MCP client.

## What we learned

- FDA warning letters are a free, public-domain test set for corrective actions: FDA quotes the firm's response and then says why it falls short.
- "The model reads, code decides" made the AI part testable, explainable and safe to show to a supplier.
- JSM already does most of a supplier-quality workflow. The value was in one missing step, reading the reply, and in remembering.

## What's next

- **A supplier scorecard** from the indexed properties: SCAR cycle time, review rounds, repeats and training-only fixes per supplier, which is what SQEs rebuild by hand each quarter.
- **Reading attached 8D forms** (PDF and Excel), with the same quote check against the extracted text.
- **The reply checklist as a supplier self-check** on the portal, before the supplier sends.
- **Marketplace listing.** The production build has no external egress, stores data only in Atlassian, and is eligible for Runs on Atlassian.

## Built with

atlassian-forge, jira-service-management, jira, rovo, forge-llm, mcp, ui-kit, javascript, node.js, python (evaluation), mermaid

## Try it

Full steps: `submission/JUDGE-INSTALL.md`.
1. Install with the install link on a site with Jira Service Management. **Rovo needs a site where Rovo is on** (for example a Forge demo site from `forge site provision`); Cloud developer sites have no Rovo.
2. In Jira settings → Apps → **Same Fault**, choose a service project and click **Set up**. Then click **Add example data**, which takes about a minute.
3. Open the Calder SCAR (Queues → Same Fault → With suppliers), open **Same Fault** in the right sidebar, click **Add a reply** → **Insert example reply** → **Add and review**. Round 2 works the same way after you send the questions.
4. Ask Rovo: open Rovo chat, choose **Same Fault**, and ask "Which SCARs need my attention?".
5. MCP: switch the app's MCP tools on in admin.atlassian.com (see the bonus section above), then connect an MCP client to the endpoint.

**About the example data:** the companies, people and supplier replies are fictional. Each defect is adapted from a real openFDA device recall (CC0); `DATA.md` lists which. The FDA citation counts come from the FDA Data Dashboard.

## AI assistance

*(human: review and adjust)* This entry was built with an AI coding agent (Claude Code), directed by the entrant: research, code, tests, evaluation, documents and diagrams. Libraries used: the Forge SDKs (`@forge/api`, `@forge/react`, `@forge/resolver`, `@forge/events`, `@forge/kvs`, `@forge/llm`). The diagrams are written in Mermaid. No pre-existing project code was used. The commit history shows the build.
