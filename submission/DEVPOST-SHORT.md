# Same Fault

Catch suppliers who keep giving the same excuse.

## The problem

A supplier ships a bad part, blames "operator error", and promises to retrain. Months later the part fails again, and nobody remembers they said the same thing last time.

## What it does

- It checks each supplier reply in Jira Service Management and flags an excuse they have used before, in their own words.

![The panel says "Operator error for the third time" and quotes the earlier replies](devpost/gallery-1-review.png)

- When the supplier sends a real fix, you accept it, and the app watches that part for 90 days.

![A complete second reply, then "Watching, 90 days left"](devpost/gallery-2-round-2.png)

- If the same part fails during the watch, it tells you and drafts a message to the supplier.

![The panel shows "Repeat found" with a drafted message and a "Reopen and send" button](devpost/gallery-3-repeat-found.png)

- An agent in Rovo, Atlassian's AI chat, compares a reply with the supplier's earlier ones and drafts the question to push back with.

![The agent compares three reports, drafts a question, and asks before saving it](devpost/gallery-4-rovo.png)

The suppliers and people in these screens are made up.

## How it's built

Built only on Forge, Atlassian's app platform. Forge's AI picks out quotes from the reply, code checks each quote word for word, and fixed rules decide what is missing.

![How a supplier reply moves through the app](devpost/diagram-architecture.png)

## Try it

- [Install the app](https://developer.atlassian.com/console/install/c3956479-c6c4-4cde-bc7a-624dabeb1a02?signature=AYABeLWj1HgV3bsg4vh30j5rW60AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBbLb5dlVjDY8onxd441Yj1QAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDGZRigUoTBvDCUbptQIBEIA7oDvmEZyP15pYuNd1MiMB0X04C%2BaXN4wq%2BpkVlkiLTcX2OA5tUoQ2zjAzKq6r7JFqEDiyhWg%2FdeLleswAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGkfvuMFneQRM0sXymrFWHoAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM9LvZ8Hw4%2B6Gx0dyVAgEQgDuLQglQ6d%2F%2BCqDoJUVDFGlhwP9VNLj8XFxp%2BJGrgfWMyYIqFYXo6yZK1dPhjZiBT6nGvlujkN6JVW8GWgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAUHBlOtwXCmWtVi9OLwYBiMAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAykMVXWKRFqmLhGEP8CARCAO%2Bu7pFpplw1Fp%2BVKCrdlx%2FzS77QxiqMVtDEoLzu%2BAQIubqr3TsVXVqnBkiDipkC6W4NOzI0ENZiiSUmrAgAAAAAMAAAQAAAAAAAAAAAAAAAAALR0BOX7oozeQhVeh7hkjHH%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI8Gmbyt3es1RYiojyX0qI8%2BJWzkP1CG7aRQzjRnSduTIHtUpuQTa5jBEE4Y24Y%2Fj7EIj0Hs30EomqfyjZRsSaz7Ks%3D&product=jira)
- [See the code](https://github.com/thexplorers42/scar-review)
- To let other AI assistants use it (through MCP, a standard way to connect them), go to admin.atlassian.com → Apps → Sites → your site → Connected apps → **Same Fault** → View app details → Expose tools to MCP-compatible apps → Enable.
- [Step-by-step guide for judges](https://github.com/thexplorers42/scar-review/blob/main/submission/JUDGE-INSTALL.md)

## Category and bonus

Apps for Specialized Industries (manufacturing).

**Bonus: Best Agents.** The Same Fault agent reads a supplier's report and compares it with their earlier ones. It says when they give the same excuse again, with each quote, and drafts the question to push back with. It saves that question only after you say yes, and only you can send it. [The skill other agents can use](https://github.com/thexplorers42/scar-review/blob/main/app/skills/supplier-8d-review/SKILL.md).
