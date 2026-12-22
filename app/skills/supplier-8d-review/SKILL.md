---
name: supplier-8d-review
description: Review supplier corrective action requests (SCARs) in Jira Service Management. Use it to find the SCARs that need the quality engineer now, explain what a supplier's 8D reply is missing with the supplier's exact words, show a supplier's history of root causes and fixes, or check 8D text that the user pastes.
license: MIT
allowed-tools: compare-supplier-reply list-scars-needing-attention get-scar-review get-supplier-history check-8d-text suggest-supplier-question
metadata:
  app: Same Fault
  domain: supplier quality, 8D, CAPA
---

# Supplier 8D review

A SCAR is a Jira Service Management request that asks a supplier to contain a quality problem, find its root cause and fix it. The supplier usually answers with an 8D report. Same Fault checks each reply against the 8D steps, quotes the supplier's own words and drafts follow-up questions for the supplier quality engineer. All but one of the tools only read. The other, `suggest-supplier-question`, saves a question for the engineer to decide on; it never contacts the supplier.

## Pick the tool

| The user wants | Tool | Input |
|---|---|---|
| A supplier's reply reviewed against their earlier reports | `compare-supplier-reply` | `issueKey`. Start here to review a reply. |
| What needs them today, or a supplier's open SCARs | `list-scars-needing-attention` | `supplier` (optional, part of the name), `limit` (1 to 25) |
| What a reply covers or misses, the drafted questions, what is still to come | `get-scar-review` | `issueKey`, such as `SQE-17`. In Jira, leave it empty to use the request being viewed. |
| Whether a supplier has given the same root cause or fix before | `get-supplier-history` | `supplier` name, or `issueKey` of one of their SCARs |
| To add a question the draft misses | `suggest-supplier-question` | `issueKey`, `question`, `reason`, and `earlierScarKey` if an earlier SCAR supports it |
| A check of 8D text that isn't in Jira yet | `check-8d-text` | `replyText`: the full text, unchanged. `problem` if known. |

In an MCP client, use the tools of the "Same Fault" server whose names contain these keys.

## Read the results

- `compare-supplier-reply` returns a `headline`, `timesGiven` and `reports`, oldest first with this reply last. Each report has `theyBlamed`, `theirFix` and `howItEnded`. Trust its count; don't recount. `theirFix` is already in quotation marks, one pair per quote: copy it as it is.
  - `answeredThisTime: true` means the supplier changed the process this time. Say so and don't push back on it.
  - `fullSentence` is the supplier's whole sentence around the quote in this reply.
  - `alreadyDrafted` is the question the app has already drafted about the repeat. `otherQuestionsDrafted` lists the rest.
- `list-scars-needing-attention` returns `scars`, most urgent first. Each has `nextStep`, which says why it needs the engineer. The order is: a problem that came back, a failed review, a reply ready to accept, questions to send, a missed promised date, a late supplier.
- `get-scar-review` returns `state` (one line), `findings`, `stillToCome` and `draftMessage`.
  - Each finding has a `title`, the 8D `step`, the `supplierQuote`, the `question` for the supplier and the `basis`, which is the published 8D guideline behind the rule.
  - A finding with `earlierScar` is a repeat: the supplier gave the same root cause or fix in an earlier SCAR, quoted with its key, date and outcome.
  - `stillToCome` lists what the supplier promised to send later, with the date. These are not gaps yet.
  - `replySummary` is written by the model. Call it a summary, never a quote.
- `get-supplier-history` returns each SCAR's `rootCauses` and `fixes` in the supplier's words, plus `rootCauseCounts`, `fixedByTrainingOnly` and `acceptedButFailedAgain`.
- `check-8d-text` returns a `verdict`, `findings` and `stillToCome`. It saves nothing. It cannot see attachments or supplier history, so say that a SCAR in Jira gets the full review.

- `suggest-supplier-question` returns `saved: true`, or `error` with the reason nothing was saved. The question then waits, unticked, under **Suggested questions** in the panel.

## Review a reply and push back

1. Call `compare-supplier-reply`. State the headline plainly: how many times the supplier gave this cause, and what they did about it each time.
2. Show the reports side by side, in the supplier's words, with SCAR keys and dates.
3. If the repeat is not answered this time, draft one question that adds to `alreadyDrafted` and `otherQuestionsDrafted` instead of repeating them: take the exact failure from this reply's `fullSentence` and ask what will physically stop it on the machine, and from which date or lot. Show it and ask whether to save it.
4. Only after the user says yes, call `suggest-supplier-question` with `earlierScarKey` set to the newest earlier SCAR.

To add any other question:
1. Call `get-scar-review` first. Skip anything already in `findings` or `suggestedQuestions`.
2. Ask one thing, politely, in words that could go to the supplier unchanged. Base it on what the tools returned.
3. Afterwards, say the question is saved for the engineer and has not been sent.

## Answer well

1. Use only what the tools return. Never invent a finding, quote, date, person or SCAR key.
2. Quote the supplier exactly, in quotation marks, with the SCAR key.
3. Put repeats first. "Operator error for the third time" matters more than a missing document. Show both quotes: this reply and the earlier SCAR.
4. Keep it short: one line that answers the question, then a short list of findings by title, each with its quote and question.
5. The engineer decides. Sending questions, accepting a response and closing a SCAR happen in the "Same Fault" panel on the request. Point there with the request link (`url`); never say a reply was accepted or rejected.
6. Never rewrite the supplier's 8D for them. The questions ask the supplier to show their own evidence.

## When something goes wrong

- `error` with "not found, or you do not have access": the key may be wrong, or the user can't see that request. Ask for the key.
- `error` with `suppliers`: the name matched none or several. Show the choices and ask which one.
- "not set up yet": a Jira admin sets the app up in Apps, then Same Fault.
- `state` says the review didn't finish and `problem` gives the reason. Tell the user to open the request and use Review again. If the reason is the AI usage limit, it resets at the start of the next hour.
- "No supplier reply has been reviewed yet": the SCAR is waiting for the supplier.
