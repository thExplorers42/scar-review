# Same Fault: architecture

Same Fault is a Forge app with no backend of its own and no external services. Jira Service Management carries the conversation with the supplier, Forge runs the review, Forge LLM does the reading, and the results live on the request.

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
    ACT("Rovo agent and MCP tools: read, and suggest a question")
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

## One supplier reply, end to end

```mermaid
%%{init: {"theme":"base","look":"classic","themeVariables":{"fontFamily":"Atlassian Sans, Segoe UI, Helvetica Neue, Arial","fontSize":"16px","background":"#FFFFFF","primaryColor":"#FFFFFF","primaryTextColor":"#292A2E","primaryBorderColor":"#7D818A","secondaryColor":"#E9F2FE","secondaryTextColor":"#292A2E","secondaryBorderColor":"#357DE8","tertiaryColor":"#F8F8F8","tertiaryTextColor":"#292A2E","tertiaryBorderColor":"#DDDEDD","lineColor":"#7D818A","textColor":"#6B6E76","edgeLabelBackground":"#FFFFFF","titleColor":"#292A2E","clusterBkg":"#F8F8F8","clusterBorder":"#7D818A","actorBkg":"#FFFFFF","actorBorder":"#357DE8","actorTextColor":"#292A2E","actorLineColor":"#7D818A","signalColor":"#7D818A","signalTextColor":"#6B6E76","transitionColor":"#7D818A","transitionLabelColor":"#505258","stateLabelColor":"#292A2E","specialStateColor":"#7D818A"}}}%%
sequenceDiagram
    actor Sup as Supplier
    participant JSM as Jira Service Management
    participant Trig as Comment trigger
    participant Q as Review queue
    participant LLM as Forge LLM
    participant Rules as Quote check and 8D rules
    participant Panel as Same Fault panel
    actor Eng as Engineer
    Sup->>JSM: replies to the request email
    JSM->>Trig: avi:jira:commented:issue
    Trig->>Trig: is it a supplier reply on a SCAR, first time seen?
    Trig->>Q: queue a review, state Reviewing reply
    Q->>JSM: every supplier reply so far, last round's questions, attachments
    Q->>JSM: earlier SCARs of this supplier, by JQL on the indexed property
    Q->>LLM: one forced tool call with a JSON schema
    LLM-->>Q: extraction, every item with a verbatim quote
    Q->>Rules: drop quotes not in the supplier's text, apply 21 rules
    Rules-->>Q: findings with sources, templated questions, verdict
    Q->>JSM: summary to the scar issue property, full record to Forge storage
    Eng->>Panel: opens the request
    Panel-->>Eng: 9 questions to send, each with the supplier's sentence
    Eng->>Panel: unticks one, edits the draft, Send to supplier
    Panel->>JSM: public comment as the engineer, status Waiting for customer
    JSM->>Sup: emails the questions
```

## What counts as a supplier reply

The comment trigger reviews a comment only when it is one of these:

| Comment | Source shown in the panel |
|---|---|
| A comment by a JSM customer (email channel or portal) | email or portal |
| An engineer's comment that contains a forwarded email | forwarded email |
| Text the engineer added with **Add a reply** | pasted by engineer |
| The app's own import of earlier SCARs (example history) | imported SCAR log |

The app's other comments, and engineers' ordinary comments, are never reviewed. Each comment ID is reviewed once (`seen:<commentId>` in Forge storage), so a retried trigger doesn't produce a second review.

## Where data lives

| Data | Where | Why |
|---|---|---|
| Review state, supplier, part, questions count, last reply, watch end, promised date | `scar` issue property, indexed by `jira:entityProperty` | JQL: queues, filters, dashboards and the history lookup (`scarState = "needs_more"`) |
| Full review record: extraction, findings, quotes, draft, model usage | Forge storage, `review:<issueId>:<seq>` | Too big for a property; read by the panel and the Rovo actions |
| Settings: project, request type, watch days, checklist option | Forge storage, `settings` | Set on the admin page |
| The conversation, attachments, statuses | Jira Service Management | Already there; the app adds nothing parallel |

## Permissions

| Scope | Used for |
|---|---|
| `read:jira-work`, `write:jira-work` | Read requests and comments; post the engineer's questions and the day-one checklist; set the issue property; move the status when the engineer acts |
| `read:jira-user` | Show who wrote each reply |
| `read:servicedesk-request`, `write:servicedesk-request` | Requests, request types and customers in the service project |
| `read:requesttype:jira-service-management`, `write:requesttype:jira-service-management` | Create the "Supplier corrective action (SCAR)" request type at setup |
| `manage:servicedesk-customer` | Example data only: create the fictional suppliers' organisations and contacts |
| `storage:app` | Review records and settings |

Triggers and the queue act as the app. The panel's buttons post as the engineer. Rovo actions and MCP tools read as the person asking (`api.asUser()`), so they only return requests that person can see.

## Failure handling

- **Forge LLM usage limit** (about $1 an hour for unpaid apps): the review ends in an error state that says so, and the panel offers **Review again**. Rovo's `list-scars-needing-attention` lists failed reviews second, after repeats.
- **A malformed tool call** (for example a list returned as a JSON string): the app repairs the known shapes, and retries the call once if a field is still wrong.
- **A quote that isn't in the supplier's text:** dropped before the rules run, and counted in the review record. Both evaluation sets had 0.
- **A slow model call:** reviews run in an `@forge/events` queue with a 300-second timeout, never inside a trigger or a resolver.

## Builds

- **Production** is `app/manifest.yml` as it is in the repo: no web triggers and no external egress.
- **Development** (`tools/dev-deploy.sh`) adds one web trigger (`devtools-trigger`) for the evaluation scripts. Calls need a key set only for the development environment.
