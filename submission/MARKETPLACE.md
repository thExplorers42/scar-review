# What a Marketplace listing would need: Same Fault

**Status:** nothing has been submitted, published or accepted. This is a preparation list (22 Dec 2026), from Atlassian's own docs (links at the end).

The *Best Marketplace published app* bonus accepts either a live listing or the link to the listing's review ticket. An approved listing is not needed, but a real submission is.

## Decide first

1. **Submitting breaks the judges' install link.** Atlassian: "Once your app has been submitted for listing on Marketplace, or has a license in the app manifest, it can't be shared via installation link." The Devpost page, README and judge guide all use that link.
   - Way round it: register a copy of the app under a new app ID and submit the **copy**. The original keeps its link, demo site and MCP switch.
   - The copy needs its own production deploy, install and test. App-ID links (setup page, MCP endpoint) differ.
2. **It can't be fully undone.** Listing requires publishing the Developer Space. That makes its name and email contact public, and it cannot be unpublished; archiving takes a support request.
3. **It binds the account holder.** They accept the Marketplace Partner Agreement, set up a billing account with consent, and pass an identity check with ID documents.
4. **Only one bonus can be chosen on Devpost.** Choosing this one means giving up *Best app with Atlassian MCP*.

**Recommendation:** keep MCP as the bonus. It is finished and proven. Choose Marketplace only if the user accepts points 2 and 3, and submit a copy of the app.

## Steps only the user can do

| # | Step | Where |
|---|---|---|
| 1 | Decide the public partner name (up to 40 characters) and contact email | |
| 2 | Billing account and billing consent on the Developer Space | Developer console → space → Settings |
| 3 | **Review & publish**, accept the Marketplace Partner Agreement | Same page, "Make public on Marketplace" |
| 4 | Submission form: choose the space as vendor and the app; the app must be on production with **Sharing** on | marketplace.atlassian.com/manage/apps/create |
| 5 | App security questionnaire (a "fail" answer blocks the listing) and partner security questionnaire (information only) | Sent during submission |
| 6 | Identity check: form plus ID documents, on the Partner Verification ticket | Support portal; 2–3 business days |
| 7 | Copy the review ticket link (project ECOHELP) into the Devpost form | After submitting |
| 8 | Register one contact in the Atlassian Developer Community | community.developer.atlassian.com |

Atlassian's pages give different review times: about one week, 5–10 or 10–15 business days. All are after the Devpost deadline, so the ticket link is what we would enter.

## Listing material

| Item | Limit | Have it? | Draft or gap |
|---|---|---|---|
| App name | 60 characters, must not start with an Atlassian product name | Yes | Same Fault for Jira Service Management |
| Tagline | 130 characters | Draft | Checks suppliers' 8D replies in Jira Service Management and shows when they give the same root cause again. |
| Summary | 250 characters | Draft | Checks each supplier 8D reply against the 8D steps and the supplier's earlier answers, quotes the gaps in the supplier's own words, and drafts the questions for you to edit and send. |
| Logo | 144 × 144 PNG | No | Export from `app/static/icons/same-fault.svg` |
| Banner | 1120 × 548 PNG | No | Needs app name, partner name and one line of text |
| 3 highlights | Title 50, summary 220, caption 220 characters | Draft | Below |
| Highlight images | 1840 × 900 and cropped 580 × 330, three of each | No | Crop from the final production screenshots |
| Video | YouTube link | Not yet | The Devpost film |
| Documentation link | | Yes | `USAGE-E2E.md` in the public repo |
| Privacy policy | Required | Partly | `PRIVACY.md` is written for a hackathon entry; it needs an owner name and a contact address |
| End user terms | For customers | No | Atlassian offers a standard end-user agreement |
| Support contact | Optional for a free app | Partly | GitHub issues |
| Source and licence | For open source | Yes | Public repo, MIT |
| Release summary and notes | 80 and 1000 characters | No | Write for the submitted version |
| Pricing | | Free | No `licensing` block in the manifest, so no licence checks are needed |

**Highlights**
1. *See when it's the same fault again.* Puts a repeated root cause first, with each earlier answer quoted word for word.
2. *Send better questions, faster to write.* Drafts a follow-up for each gap. You choose, edit and send; nothing goes out by itself.
3. *Watch whether the fix held.* After you accept a response, it watches for the same part failing again before you close it as effective.

## Why each permission is needed

The form asks for this. Outside hosts contacted by the app: **none**.

| Scope | Why |
|---|---|
| `read:jira-work` | Read the SCAR, its comments and attachments' names, and search for a supplier's earlier SCARs |
| `write:jira-work` | Save the review state on the request, move its status and raise linked requests |
| `read:jira-user` | Show who sent or accepted, and find the admin's email for the example contacts |
| `storage:app` | Keep review records and settings in Forge storage |
| `read:servicedesk-request` | Read the request, its customer comments and its supplier organisation |
| `write:servicedesk-request` | Post the questions the engineer approved, and create the example requests |
| `manage:servicedesk-customer` | Create the example suppliers and contacts |
| `read:` and `write:requesttype:jira-service-management` | Find or add the SCAR request type during setup |

Check each row against the code before it goes on a form.

## Risks in the review

- **AI limit:** Forge LLM is capped at $1 an hour for unpaid apps, shared by every install: roughly 30 live reviews an hour at about $0.03 each (`BLOCKERS.md`). Reviewers test with large data sets, and real customers would share that cap.
- **Dependency scan:** critical and some high findings block approval. `npm audit --omit=dev` on 21 Dec reports high findings in `prosemirror-view` and `markdown-it`. They come in through Atlassian's own `@forge/react` packages, not our code. The forced fix installs a different major setup of `@forge/bridge`, so we have not applied it. We don't know whether Atlassian's scan would block on them.
- **Example data:** it creates customers and requests in the chosen project. The listing must say so.

## Sources (read 21 Dec 2026, UTC)

- [Listing Forge apps](https://developer.atlassian.com/platform/marketplace/listing-forge-apps/)
- [Distribute your apps](https://developer.atlassian.com/platform/forge/distribute-your-apps/)
- [Publish a Developer Space](https://developer.atlassian.com/platform/forge/developer-space/publish-developer-space/)
- [Create a listing](https://developer.atlassian.com/platform/marketplace/creating-a-marketplace-listing/)
- [Approval guidelines](https://developer.atlassian.com/platform/marketplace/app-approval-guidelines/)
- [Security workflow](https://developer.atlassian.com/platform/marketplace/app-approval-security-workflow/)
- [Listing assets and sizes](https://developer.atlassian.com/platform/marketplace/building-your-presence-on-marketplace/)
