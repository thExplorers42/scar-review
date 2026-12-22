# Same Fault: install and test (judges)

About 10 minutes, plus about 1 minute of waiting for AI reviews.

## What you need

- A Jira Cloud site with **Jira Service Management**, where you are a Jira admin.
- **Rovo turned on**, for the agent. A Forge demo site (`forge site provision`) has it; Cloud developer sites don't.
- For the MCP part only: an **organisation admin** on that site, to turn on the app's MCP tools.

## 1. Install

1. Open the install link, [Install Same Fault (production)](https://developer.atlassian.com/console/install/c3956479-c6c4-4cde-bc7a-624dabeb1a02?signature=AYABeLWj1HgV3bsg4vh30j5rW60AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBbLb5dlVjDY8onxd441Yj1QAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDGZRigUoTBvDCUbptQIBEIA7oDvmEZyP15pYuNd1MiMB0X04C%2BaXN4wq%2BpkVlkiLTcX2OA5tUoQ2zjAzKq6r7JFqEDiyhWg%2FdeLleswAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGkfvuMFneQRM0sXymrFWHoAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM9LvZ8Hw4%2B6Gx0dyVAgEQgDuLQglQ6d%2F%2BCqDoJUVDFGlhwP9VNLj8XFxp%2BJGrgfWMyYIqFYXo6yZK1dPhjZiBT6nGvlujkN6JVW8GWgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAUHBlOtwXCmWtVi9OLwYBiMAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAykMVXWKRFqmLhGEP8CARCAO%2Bu7pFpplw1Fp%2BVKCrdlx%2FzS77QxiqMVtDEoLzu%2BAQIubqr3TsVXVqnBkiDipkC6W4NOzI0ENZiiSUmrAgAAAAAMAAAQAAAAAAAAAAAAAAAAALR0BOX7oozeQhVeh7hkjHH%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI8Gmbyt3es1RYiojyX0qI8%2BJWzkP1CG7aRQzjRnSduTIHtUpuQTa5jBEE4Y24Y%2Fj7EIj0Hs30EomqfyjZRsSaz7Ks%3D&product=jira), and choose your site.
2. Approve the permissions. The app reads and writes Jira work items and JSM requests, creates one request type and the example customers, and stores its review records in Forge storage. It sends no data outside Atlassian; its only AI is Forge LLM.

## 2. Set up (1 minute)

1. Open **Jira settings** (gear) → **Apps** → **Same Fault** in the left menu.
2. Choose a service project and click **Set up**. The app adds the request type **Supplier corrective action (SCAR)** and the page shows **Active**.
3. Open the **Example data** tab and click **Add example data**. If your profile hides your email from apps, type your email address first. The example contacts are plus-addresses of it, so any JSM notification goes only to you.

   In about a minute it adds:
   - three fictional suppliers, one contact each;
   - three SCARs imported as supplier history: two closed, and one (Brightwater's resin change) whose watch ended with no repeat, at **Close as effective?**;
   - three open SCARs: Kestrel (**Ready to decide**), Brightwater (**Rest promised**) and Calder, the golden one, waiting for the supplier's reply.

   The companies, people and replies are fictional; `DATA.md` section 5 lists the FDA recall behind each defect.

## 3. The golden journey (5 minutes)

1. **Open the golden SCAR.** In your service project, open **Queues → Same Fault** and choose **With suppliers**. Open "Seal gap on sterile barrier pouch, part 317036, lot L26-1042". In the right sidebar, open **Same Fault**. The collapsed status says **Waiting for supplier**.
2. **The supplier's first reply.** In the panel, click **Add a reply**, then **Insert example reply** (only on this example SCAR). It writes Calder's first reply, a supplier email forwarded by the engineer, dated today. To try a PDF instead, attach [this example 8D](shoot-props/8D_L26-1042_final_FINAL.pdf) to the request and click **Read** in the same dialog. Click **Add and review**.

   In real use the supplier just replies to JSM's email, or answers in the portal. The app reviews those replies the same way.
3. **Wait about 15–40 seconds.** The status goes from **Reviewing reply** to **9 questions to send**. Open the panel:
   - **"Operator error for the third time"**: this reply and the supplier's two earlier SCARs are quoted side by side, each earlier one marked "closed as effective, then the part failed again".
   - Each finding quotes the supplier's own sentence, names the 8D step, and links the published guideline behind the rule.
4. **Send the questions.** Untick any you don't want and edit the draft if you like. Then click **Send to supplier** → **Send**. The questions appear as a public comment in your name, JSM emails them to the example contact (your plus-address), and the request moves to **Waiting for customer**.
5. **The supplier's second reply.** Add it the same way as step 2: **Add a reply** → **Insert example reply** → **Add and review**. For this round the fill also attaches the three documents the reply mentions (PFMEA, control plan and work instruction). After the review the panel shows **Ready to decide**, with every 8D step covered.
6. **Accept.** Click **Accept response**, keep or edit the note to the supplier, then click **Accept and start watch**. The status shows **Watching, 90 days left**.
7. **A repeat (optional, on Kestrel).** Open the **Kestrel** SCAR ("Weld defects on forceps jaw sub-assembly…", **Ready to decide**), click **Accept response** → **Accept and start watch**. Then raise a new request of type **Supplier corrective action (SCAR)** on behalf of **Priya Natarajan**, with the part number in the summary, for example "Weld defects again on forceps jaw, part KP-3005-J, lot K27-0102". Open the Kestrel SCAR again: it shows **Repeat found**, with **Reopen and send** and **Not the same problem**. Calder stays at **Watching**, because its interlock fix is the point of the story.

To start over, open the setup page → **Example data** tab → **Remove example data** → **Remove**. It deletes only the six example requests. Then click **Add example data** again.

The other example SCARs show the other states. **Kestrel** is ready to accept. **Brightwater** has containment now and the full 8D promised by a date. Brightwater's **resin change** SCAR from the history has finished its watch: click **Close as effective** to end the lifecycle.

## 4. Rovo agent (2 minutes)

1. Open **Rovo chat** from the top bar and choose the agent **Same Fault**.
2. Open the golden SCAR after its first reply and ask: "Review this supplier's reply against their earlier reports". The agent says how often they gave this cause, shows each quote, and drafts a question. Say "Yes, save it" and confirm: it waits in the panel under **Suggested questions**.
3. Or ask any of:
   - "Which SCARs need my attention?"
   - "Has Calder Packaging given the same root cause before?"
   - On a SCAR, "What is missing from the supplier's reply on this request?"
   - "Check an 8D reply that I paste here", followed by any 8D text.

   The agent quotes the supplier and links each request. Sending, accepting and closing stay in the panel.

## 5. MCP tools (optional, 3 minutes)

1. An organisation admin turns on the app's MCP tools: **admin.atlassian.com** → **Apps** → **Sites** → your site → **Connected apps** → **Same Fault** → **View app details** → **Expose tools to MCP-compatible apps** → **Enable**.
2. Connect an MCP client to `https://mcp.atlassian.com/forge/c3956479-c6c4-4cde-bc7a-624dabeb1a02` and sign in with your Atlassian account. In Claude Code, for example:

   ```bash
   claude mcp add --transport http scar-review https://mcp.atlassian.com/forge/c3956479-c6c4-4cde-bc7a-624dabeb1a02
   ```

   Then run `/mcp` to sign in.
3. Ask: "Summarise Calder Packaging's SCAR history for our quarterly supplier review" or "Which supplier corrective action requests need me today?"

   Five tools read: `compare-supplier-reply`, `list-scars-needing-attention`, `get-scar-review`, `get-supplier-history` and `check-8d-text`. One tool writes, `suggest-supplier-question`: it saves a question next to the drafted ones, unticked and marked as a suggestion. It needs edit permission on the request, and nothing goes out unless the engineer ticks it and sends. All six work as you, so they reach only requests you can see. To give a third-party agent the method as well, load the open skill file [`app/skills/supplier-8d-review/SKILL.md`](../app/skills/supplier-8d-review/SKILL.md).

4. To see the tool that writes, use a SCAR that shows *questions to send* (the golden SCAR after its first reply). Ask: "Check Calder's reply on SQE-… against their earlier SCARs. If the draft misses something important, suggest a question." Then reopen the panel: it waits under **Suggested questions**.

## If something looks off

- **"The review didn't finish" with the AI usage limit:** Forge LLM allows apps that are not paid Marketplace apps $1 of AI per hour, shared by every site that has the app installed: about 30 reviews. Example data uses none; the golden journey uses 2. Wait for the next hour (it resets on the UTC hour), then click **Review again**.
- **A supplier can't add a description or files on the portal:** request types created by an app have only a Summary field. Add Description and Attachment in Project settings → Request types → Supplier corrective action (SCAR). Engineers raising SCARs on a supplier's behalf don't need this.
- **The panel doesn't appear on a work item:** by design, it shows only on SCARs in the configured project.
