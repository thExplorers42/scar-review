# Privacy: Same Fault

Same Fault is a hackathon entry (Atlassian Codegeist 2026), built on Atlassian Forge.

- **What it stores:** review records in Jira issue properties and Forge storage, including the account IDs of people who act on them. It also keeps, per account ID, which short tours that person has seen.
- **Where:** only inside Atlassian: the app's Forge storage and your own site (work items, comments and issue properties). There is no outside server run by us.
- **Data leaving Atlassian:** the app sends none. It has no remote backend, and the only AI it calls is Atlassian's Forge LLM.
- **If you connect an AI assistant over MCP:** what the tools return goes to that assistant, under its own terms. This is off until an organisation admin turns it on, and each person sees only the requests they can open in Jira.
- **Who can see it:** people on your site, with Jira's own permissions. We (the developers) cannot read your data.
- **Deleting it:** uninstalling the app deletes its Forge storage. Work items it created stay on your site until you delete them.
- **Contact:** open an issue on this repository.

No warranty: this is a hackathon project, provided as is.
