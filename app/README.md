# SCAR review: Forge app

The app's source. See the [repository README](../README.md) for what it does, how to install it and how it works.

- `manifest.yml`: the Forge modules (issue panel, setup page, triggers, review queue, daily trigger, Rovo agent, actions, skill and MCP server).
- `src/`: resolvers and handlers (`backend.js`, `rovo.js`), the review pipeline (`lib/extract.js`, `lib/rules.js`, `lib/scar.js`) and the UI Kit frontends (`frontend/`).
- `skills/supplier-8d-review/SKILL.md`: the Rovo skill, also usable as an open Agent Skills file.
- `test/run.mjs`: offline tests (`node test/run.mjs`).
