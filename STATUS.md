# STATUS: supplier-quality (SCAR review on JSM)

**Phase:** 1-2 (user research + data) running in parallel with technical feasibility probes.
**Updated:** 2026-12-21

## What works (verified on the demo site)
- SQE project created (JSM, external service desk template): native "Waiting for customer" / "Waiting for support" loop, plus Pending, Escalated, Resolved, Canceled.
- Forge app registered (development env), deployed and installed in Jira on the demo site.
- `avi:jira:commented:issue` trigger fires; payload has comment author `accountType` and `jsdPublic`.
- Forge LLM (`claude-haiku-5-5`) answers from a trigger in ~1.1 s with no extra billing setup.

## In progress
- Research agents: practitioner voices + OEM SCAR/8D rules; real datasets (FDA warning letters, openFDA recalls, FDA citation stats).
- Demo email sender (Azure Communication Services) so supplier replies arrive as real customer emails.

## Next
- USER.md, DATA.md, JUDGING-PLAN.md, SPEC.md.

## Blockers
- None that stop work. See BLOCKERS.md.
