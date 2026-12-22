// Example data loader for the setup page. Customers need a Jira admin (asUser, from the setup page); everything else
// runs as the app inside the queue consumer, where a five-minute limit leaves room for the reviews.
import api, { route } from '@forge/api';
import { textToAdf, IMPORT_HEADER, EXAMPLE_REPLY_HEADER } from './text';
import { addComment, attachFile, transitionTo } from './jira';
import { SUPPLIERS, IMPORTED, LIVE, describe, dayText, storedReview } from './demo';
import { getSettings, patchScar, saveSettings } from './store';
import { intake, runReview } from './scar';
import { shortDay } from './dates';

async function req(asUser, r, method = 'GET', body, extraHeaders = {}) {
  const res = await (asUser ? api.asUser() : api.asApp()).requestJira(r, {
    method,
    headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...extraHeaders },
    body: body ? JSON.stringify(body) : undefined,
  });
  const txt = await res.text();
  let json = null;
  try { json = txt ? JSON.parse(txt) : null; } catch { json = null; }
  return { status: res.status, ok: res.ok, json, txt };
}

const plusAddress = (email, tag) => {
  const [local, domain] = String(email).split('@');
  return `${local.split('+')[0]}+${tag}@${domain}`;
};

/** Step 1 (asUser): organisations and one contact per supplier, using plus-addresses of the admin's own email. */
export async function seedSuppliers({ serviceDeskId, adminEmail }) {
  if (!adminEmail || !adminEmail.includes('@')) throw new Error('Your email address is hidden in your Atlassian profile, so the example contacts cannot be created. Type your email address and try again.');
  const orgs = await req(true, route`/rest/servicedeskapi/organization?limit=100`);
  const byName = Object.fromEntries((orgs.json?.values || []).map((o) => [o.name, o.id]));
  const out = {};
  for (const s of SUPPLIERS) {
    let orgId = byName[s.name];
    if (!orgId) {
      const c = await req(true, route`/rest/servicedeskapi/organization`, 'POST', { name: s.name });
      if (!c.ok) throw new Error(`Could not create organisation ${s.name} (${c.status}).`);
      orgId = c.json.id;
    }
    const email = plusAddress(adminEmail, s.tag);
    let accountId;
    const cu = await req(true, route`/rest/servicedeskapi/customer`, 'POST', { email, displayName: s.contact });
    if (cu.ok) accountId = cu.json.accountId;
    else {
      // Already a customer (setup run before): look the account up by its email address.
      const found = await req(true, route`/rest/api/3/user/search?query=${email}`);
      accountId = (found.json || []).find((u) => u.accountType === 'customer')?.accountId || found.json?.[0]?.accountId;
    }
    if (!accountId) throw new Error(`Could not create or find the contact for ${s.name}.`);
    await req(true, route`/rest/servicedeskapi/organization/${orgId}/user`, 'POST', { accountIds: [accountId] });
    await req(true, route`/rest/servicedeskapi/servicedesk/${serviceDeskId}/organization`, 'POST', { organizationId: Number(orgId) });
    await req(true, route`/rest/servicedeskapi/servicedesk/${serviceDeskId}/customer`, 'POST', { accountIds: [accountId] });
    out[s.key] = { orgId: String(orgId), name: s.name, contact: s.contact, accountId };
  }
  return out;
}

const addDays = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

/** Step 2 (asApp, in the consumer): imported history, live scenarios and the golden SCAR. */
export async function seedRecords(suppliers) {
  const settings = await getSettings();
  const rt = await req(false, route`/rest/servicedeskapi/servicedesk/${settings.serviceDeskId}/requesttype/${settings.requestTypeId}`);
  const issueTypeId = rt.json?.issueTypeId;
  if (!issueTypeId) throw new Error(`SCAR request type not found (${rt.status}). Run setup first.`);
  const created = [];
  const progress = async (step) => saveSettings({ demo: { ...(await getSettings()).demo, status: 'running', step, created: [...created], at: new Date().toISOString() } });

  for (const [i, item] of IMPORTED.entries()) {
    const s = suppliers[item.supplier];
    await progress(`Importing ${item.summary.split(',')[0]}`);
    const c = await req(false, route`/rest/api/3/issue`, 'POST', {
      fields: { project: { key: settings.projectKey }, issuetype: { id: issueTypeId }, summary: item.summary, description: textToAdf(`${describe(item)}\n\nImported from the previous SCAR log: originally raised ${shortDay(item.raisedOn)}.`), reporter: { id: s.accountId }, labels: ['imported-history'] },
    });
    if (!c.ok) throw new Error(`Could not create imported SCAR (${c.status}): ${c.txt.slice(0, 160)}`);
    const key = c.json.key;
    await addComment(key, `${IMPORT_HEADER} (received ${shortDay(addDays(item.raisedOn, 9))}):\n${item.reply}`, { internal: true });
    await patchScar(key, { example: true, imported: true, state: 'reviewing', supplierOrgId: s.orgId, supplierName: s.name, contactName: s.contact, contactAccountId: s.accountId, part: item.part, lot: item.lot, raisedOn: item.raisedOn, raisedAt: `${item.raisedOn}T09:00:00.000Z`, round: 1, checklistSentAt: null });
    await runReview(key, { reason: 'imported history', force: true, stored: storedReview(`imported-${i}`) });
    const watchUntil = addDays(item.acceptedOn, item.watchDays);
    if (item.watchEnded) {
      // Accepted, watched with no repeat, waiting for the engineer to close it as effective.
      await patchScar(key, { state: 'watch_ended', acceptedAt: `${item.acceptedOn}T12:00:00.000Z`, watchDays: item.watchDays, watchUntil, watchEndedAt: `${watchUntil}T06:00:00.000Z` });
      await transitionTo(key, ['Pending']).catch((e) => console.warn('transition failed', key, e.message));
    } else {
      await patchScar(key, { state: 'closed', acceptedAt: `${item.acceptedOn}T12:00:00.000Z`, watchDays: item.watchDays, watchUntil, closedAt: `${item.closedOn}T12:00:00.000Z` });
      await transitionTo(key, ['Resolved', 'Closed', 'Done']).catch((e) => console.warn('transition failed', key, e.message));
    }
    created.push(key);
  }

  // Live replies are dated from today, so they read right whenever they are added.
  const now = Date.now();
  const day = (o) => dayText(o, now);
  for (const item of LIVE) {
    const s = suppliers[item.supplier];
    await progress(`Raising ${item.summary.split(',')[0]}`);
    const c = await req(false, route`/rest/servicedeskapi/request`, 'POST', { serviceDeskId: settings.serviceDeskId, requestTypeId: settings.requestTypeId, raiseOnBehalfOf: s.accountId, requestFieldValues: { summary: item.summary } });
    if (!c.ok) throw new Error(`Could not raise the request (${c.status}): ${c.txt.slice(0, 160)}`);
    const key = c.json.issueKey;
    await req(false, route`/rest/api/3/issue/${key}`, 'PUT', { fields: { description: textToAdf(describe(item, now)) } });
    // Marked before anything else, so "Remove example data" finds it even if a later step fails. The main scenario
    // also offers its two supplier replies in the panel ("Insert example reply").
    await patchScar(key, { example: true, state: 'awaiting_reply', supplierOrgId: s.orgId, supplierName: s.name, ...(item.golden ? { exampleReply: true } : {}) });
    await intake(key);
    if (item.reply) {
      await addComment(key, `${EXAMPLE_REPLY_HEADER} (${s.contact}):\n${item.reply(day)}`, { internal: true });
      for (const a of item.attachments ? item.attachments(day) : []) {
        await attachFile(key, a.filename, a.content, a.type).catch((e) => console.warn('example attachment failed', key, e.message));
      }
      await runReview(key, { reason: 'example data', force: true, stored: storedReview(`live-${item.supplier}`, now) });
    }
    created.push(key);
  }
  await saveSettings({ demo: { ...(await getSettings()).demo, status: 'done', step: '', created, at: new Date().toISOString() } });
  return created;
}
