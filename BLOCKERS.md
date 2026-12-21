# Blockers and human-only steps

Nothing blocks the build. These steps need a person (a signed-in browser, a mailbox or an admin setting) and are collected here.

## Proof for the bonus prizes (done, 2026-12-21, on the production install)
1. **Rovo chat run of the "SCAR reviewer" agent:** done in the shared signed-in browser (`tools/browser/rovo-ask.sh`). Transcript and matching `forge logs -e production` lines: `submission/proof/rovo-logs.txt`; screenshot: `submission/gallery/05-rovo-scar-reviewer.png`.
2. **MCP tools enabled and called:** switched on with `apps/tools/mcp-enable "SCAR review"`; all four tools called through `https://mcp.atlassian.com/forge/c3956479-c6c4-4cde-bc7a-624dabeb1a02` with OAuth. Transcript and logs: `submission/proof/mcp-logs.txt`. A reinstall turns the switch off again: rerun `mcp-enable` after any reinstall. Judges need the same enable step; it is in `submission/JUDGE-INSTALL.md`.

## Forge LLM quota (no human setting can lift it)
- Forge LLM gives an app that isn't a paid Marketplace app **$1.00 of usage per hour, shared by all its environments and installations**. It resets on the UTC hour. Only production installs of a paid Marketplace app with an active licence are exempt (`docs/platform/forge/runtime-reference/forge-llms-api-pricing.md`). There is no billing setting in the developer account that raises it; adding a payment method doesn't change the hourly quota.
- What the app does about it: demo data is seeded from stored reviews (no AI calls). A judge's golden journey costs 2 reviews, about $0.03 each with Sonnet 5.5 ($2 / $10 per million input / output tokens), so roughly 15 judges per hour fit under the cap instead of about 4. When the cap is hit, the panel says so and offers **Review again** after the hour.
- Human option, only if wanted: don't run evaluations or bulk tests on this app during judging, because they spend the same quota.

## For the demo video
3. **Read the SQE project's email address:** SQE project → Settings → Email requests. There is no public API for it; I checked the REST API, and the admin UI is bot-gated.
4. **Supplier replies by real email:**
   - The demo supplier contacts use plus-addressed variants of FORGE_EMAIL. JSM's emails to them arrive in the FORGE_EMAIL mailbox.
   - To reply *as the supplier contact*, the mailbox needs "send mail as" set up for that plus address. Then reply to the JSM notification, keeping the request key in the subject.
   - Without "send as", the reply comes from FORGE_EMAIL, an agent, so JSM records it as an agent comment. In that case, forward the supplier email instead (the app treats forwarded supplier emails as supplier replies), or use "Add a reply received elsewhere" in the panel.

## Site admin (optional)
5. **Delete the inert portal customer "Probe Supplier Contact"** from an early probe. The API refuses because SQE has open access (400: "Customers cannot be removed from this service space because it has open access enabled"). It has no requests.

## Submission (user only)
6. Record the video; upload it to YouTube (public).
7. Share the install link (`forge install` link or a distribution link from the developer console).
8. Marketplace listing, if wanted.
9. Devpost form.
