# Decisions log

Each entry: date, decision, reason.

## 2026-12-21
1. **JSM project template: `simplified-external-service-desk` for SQE.** The general service template only has To Do / In Progress / Done. The external template's support workflow has "Waiting for customer" and "Waiting for support", which map one-to-one onto "waiting for the supplier" and "the supplier has replied", and JSM already moves a request between them when the customer comments. Suppliers are external customers, which is what this template is for.
2. **Suppliers are JSM customers and organizations, not Assets objects (for now).** A supplier's quality contacts are customers; the supplier company is a JSM organization. This is the native sharing model (everyone at the supplier sees their requests) and needs no extra setup on a judge's site. Assets stays optional.
3. **No global issue type.** SCAR requests use the template's "Support" issue type with our own request type. Creating a global issue type would leak into other teams' projects on the shared site.
4. **Forge LLM inside our own trigger, not an Automation rule calling Rovo.** The review must run the moment a supplier reply lands, with zero configuration on a judge's site. Automation rules can't be created by the app. The Rovo agent and MCP tools reuse the same review engine.
5. **Demo supplier emails come from an Azure Communication Services sender (Azure-managed domain).** JSM turns an email whose subject contains the request key into a comment by that customer. The demo site's admin UI is bot-gated for automated browsers and no SMTP account exists, so this is the only way to produce real customer-authored replies for testing. Cost is a fraction of a cent per email. Emails go only to the SQE project's own JSM address on the demo site. Cleanup steps are in BLOCKERS.md.
6. **App name "Fixproof" rejected:** several products and two Devpost entries already use it. Working name until branding: "scar-review".
