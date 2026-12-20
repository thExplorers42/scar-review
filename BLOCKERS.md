# Blockers and human-only steps

Nothing blocks the build. Human steps are collected here for the end.

## For the demo video
1. **Read the SQE project's email address:** SQE project → Settings → Email requests. There is no public API for it; I checked the REST API, and the admin UI is bot-gated.
2. **Supplier replies by real email:**
   - The demo supplier contacts use plus-addressed variants of FORGE_EMAIL. JSM's emails to them arrive in the FORGE_EMAIL mailbox.
   - To reply *as the supplier contact*, the mailbox needs "send mail as" set up for that plus address. Then reply to the JSM notification, keeping the request key in the subject.
   - Without "send as", the reply comes from FORGE_EMAIL, an agent, so JSM records it as an agent comment. In that case, forward the supplier email instead (the app treats forwarded supplier emails as supplier replies).

## Site admin (optional)
3. **Delete the inert portal customer "Probe Supplier Contact"** from an early probe. The API refuses because SQE has open access (400: "Customers cannot be removed from this service space because it has open access enabled"). It has no requests.
4. **Enable MCP tools for the app:** Admin → Rovo → MCP / connected apps. This is a per-site admin setting; judges need the same step, documented in the README.

## Submission (user only)
5. Record the video; upload it to YouTube (public).
6. Share the install link (`forge install` link or a distribution link from the developer console).
7. Marketplace listing, if wanted.
8. Devpost form.
