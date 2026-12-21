# UI upgrade

Written 21 December 2026, before the code. Goal: an engineer sees where a SCAR stands and what to do next in one glance, in an app that looks like any established Atlassian app. Same behaviour, scopes and egress.

## What UI Kit offers, and what fits

| Component | Used for |
|---|---|
| `ProgressTracker` (3 to 6 steps, one-word labels) | Where a SCAR is: Reply, Review, Accept, Watch, Closed |
| `Pressable` rows with `Icon` and `Lozenge` | The 8D steps: covered, promised, or questions to ask. A row opens to show the quotes |
| `ProgressBar` | How far the effectiveness watch has run |
| `HorizontalStackBarChart` | Root causes by supplier, counted from the reviews |
| `DynamicTable`, count tiles, `EmptyState` | The new list of SCARs under Queues |
| `Tabs` | The setup page |
| `Modal` | The message to the supplier, at a readable width instead of inside the sidebar |
| `Frame`, donut and line charts | Not used. The story is five steps and a few quotes, which UI Kit draws natively, with Jira's own theme and keyboard support |

## Screens

| Screen | One glance | Before | After |
|---|---|---|---|
| **SCAR panel** | Where is it, and what do I do? | A sentence, then up to 11 cards and a long message box in the sidebar | State, tracker, one primary button. Findings fold into the 8D steps, and a repeated root cause opens first, with the supplier's answers in date order |
| **Panel, watching** | How long is left? | A paragraph and a part-number form | A progress bar with the end date. The part number is edited in a dialog |
| **SCARs (new, under Queues)** | What needs me today? | Nothing. Admins had to paste four JQL queues | Four counts that filter the table, the next step on every row, and root causes by supplier |
| **Setup** | Is it on? | Five numbered cards of text | Status on top, then tabs: Settings, Queues, Example data, Rovo and MCP |

## First-run tour
Two or three short steps per screen, in a card at the top with step dots, **Back**, **Next** and **Skip**; the part it describes is outlined. It opens once per person and screen (Forge storage, keyed by account id). **Take the tour** replays it.

## Copy and example records
- "Demo", "sample" and "fictional" are gone from the app and from the example records. Suppliers have plain names.
- Provenance is unchanged and public: which facts come from FDA recalls, and which companies, people, replies and documents are invented, is in [DATA.md](DATA.md) and the [README](README.md).
- Every number and chart counts stored SCARs. Empty charts are not drawn.
