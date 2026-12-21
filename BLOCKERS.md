# Blockers and human-only steps

Nothing blocks the build. These steps need a person (a signed-in browser, a mailbox or an admin setting) and are collected here.

## Proof for the bonus prizes
1. **Rovo chat run of the "SCAR reviewer" agent (any licensed user; Best Agents proof).**
   - Why human: Rovo chat needs a signed-in browser. This agent has an API token only, and the Playwright browser is not signed in to the demo site.
   - Steps: open SQE-17, open Rovo chat (the Chat button at the top), choose the agent "SCAR reviewer", then ask:
     1. "Which SCARs need my attention?"
     2. "What is missing from the supplier's reply on this request?" (while viewing SQE-17)
     3. "Has Calder Packaging given the same root cause before?"
   - Check: `tools/fx forge logs -e development --since 15m` shows `action list-scars-needing-attention: ok`, `action get-scar-review: ok` and `action get-supplier-history: ok` with `"via":"jira"` or `"chat or mcp"`. Save the output in `submission/proof/rovo-logs.txt`.
2. **Enable MCP tools for the app (site admin), then one MCP client call (Best MCP proof).**
   - Why human: a site-wide admin setting with no API for apps, and the MCP client signs in with OAuth in a browser.
   - Enable: admin.atlassian.com → Apps → Sites → (demo site) → Connected apps → the app (development) → View app details → "Expose tools to MCP-compatible apps" → Enable tools → Enable.
   - Connect: the app's own MCP endpoint is `https://mcp.atlassian.com/forge/c3956479-c6c4-4cde-bc7a-624dabeb1a02`. In Claude Code: `claude mcp add --transport http scar-review https://mcp.atlassian.com/forge/c3956479-c6c4-4cde-bc7a-624dabeb1a02`, then `/mcp` to sign in and choose the demo site.
   - Ask: "Using the SCAR tools, which supplier corrective action requests need me today?" and then "Summarise Calder Packaging's SCAR history for our quarterly supplier review."
   - Check: `forge logs` shows `action list-scars-needing-attention: ok` and `action get-supplier-history: ok` with `"via":"chat or mcp"`. Save the output in `submission/proof/mcp-logs.txt`.
   - Judges need the same enable step; it is in the README's install steps.

## For the demo video
3. **Read the SQE project's email address:** SQE project → Settings → Email requests. There is no public API for it; I checked the REST API, and the admin UI is bot-gated.
4. **Supplier replies by real email:**
   - The demo supplier contacts use plus-addressed variants of FORGE_EMAIL. JSM's emails to them arrive in the FORGE_EMAIL mailbox.
   - To reply *as the supplier contact*, the mailbox needs "send mail as" set up for that plus address. Then reply to the JSM notification, keeping the request key in the subject.
   - Without "send as", the reply comes from FORGE_EMAIL, an agent, so JSM records it as an agent comment. In that case, forward the supplier email instead (the app treats forwarded supplier emails as supplier replies), or use "Add a supplier reply" in the panel.

## Site admin (optional)
5. **Delete the inert portal customer "Probe Supplier Contact"** from an early probe. The API refuses because SQE has open access (400: "Customers cannot be removed from this service space because it has open access enabled"). It has no requests.

## Submission (user only)
6. Record the video; upload it to YouTube (public).
7. Share the install link (`forge install` link or a distribution link from the developer console).
8. Marketplace listing, if wanted.
9. Devpost form.
