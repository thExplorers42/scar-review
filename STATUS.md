# STATUS: supplier-quality (SCAR review on JSM)

**Phase:** 5, build. Phases 1–4 are done: USER.md, DATA.md, JUDGING-PLAN.md, SPEC.md.
**Updated:** 2026-12-21

## What works (verified on the demo site)
- The SQE project exists: JSM, external service desk template.
- The Forge app is registered, deployed and installed: development environment, Jira.
- The `avi:jira:commented:issue` trigger fires. Its payload includes the comment author's `accountType` and `jsdPublic`.
- Forge LLM (`claude-haiku-5-5`) answers from a trigger in about 1.1 s, with no billing setup.

## Data and research (done)
- 39 FDA warning-letter cases, with every quote verified against the letter text.
- FDA inspection citation stats, including the post-QMSR ranks.
- openFDA recall counts, plus 7 supplier defect narratives.
- Practitioner voices and the rule catalogue: `research/voices-and-rules.md`.

## Next
1. Build the review engine: async queue, extraction with quote checks, rules, history, draft.
2. Build the issue context panel and its actions.
3. Effectiveness watch.
4. Rovo agent, actions and MCP.
5. Setup page, demo data and the evaluation.

## Blockers
None. Human steps are listed in BLOCKERS.md.
