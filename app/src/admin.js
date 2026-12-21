// Resolver for the setup page (jira:adminPage).
import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
import { getSettings, saveSettings } from './lib/store';
import { seedSuppliers } from './lib/seed';
import { pushJob } from './backend';

const resolver = new Resolver();
export const REQUEST_TYPE_NAME = 'Supplier corrective action (SCAR)';

async function j(asUser, r, method = 'GET', body, headers = {}) {
  const res = await (asUser ? api.asUser() : api.asApp()).requestJira(r, {
    method,
    headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const txt = await res.text();
  let json = null;
  try { json = txt ? JSON.parse(txt) : null; } catch { json = null; }
  if (!res.ok) throw new Error(json?.errorMessage || json?.errorMessages?.join('; ') || `Jira returned ${res.status}`);
  return json;
}

// Admin pages are only shown to Jira admins, but resolvers can be called directly, so check again.
async function requireAdmin() {
  const p = await j(true, route`/rest/api/3/mypermissions?permissions=ADMINISTER`);
  if (!p?.permissions?.ADMINISTER?.havePermission) throw new Error('Only Jira admins can change this setup.');
}

resolver.define('getSetup', async () => {
  const settings = await getSettings();
  const desks = await j(true, route`/rest/servicedeskapi/servicedesk?limit=100`).catch(() => ({ values: [] }));
  let requestType = null;
  if (settings.serviceDeskId && settings.requestTypeId) {
    requestType = await j(false, route`/rest/servicedeskapi/servicedesk/${settings.serviceDeskId}/requesttype/${settings.requestTypeId}`).catch(() => null);
  }
  const me = await j(true, route`/rest/api/3/myself`).catch(() => ({}));
  return {
    settings: { ...settings, demo: settings.demo ? { status: settings.demo.status, step: settings.demo.step, created: settings.demo.created || [], error: settings.demo.error || null } : null },
    desks: (desks.values || []).map((d) => ({ id: String(d.id), projectKey: d.projectKey, projectName: d.projectName })),
    requestType: requestType ? { id: String(requestType.id), name: requestType.name } : null,
    myEmailVisible: Boolean(me.emailAddress),
  };
});

resolver.define('runSetup', async ({ payload }) => {
  await requireAdmin();
  const serviceDeskId = String(payload?.serviceDeskId || '');
  const desks = await j(true, route`/rest/servicedeskapi/servicedesk?limit=100`);
  const desk = (desks.values || []).find((d) => String(d.id) === serviceDeskId);
  if (!desk) return { ok: false, error: 'Choose a service project.' };
  const types = await j(true, route`/rest/servicedeskapi/servicedesk/${serviceDeskId}/requesttype?limit=100`);
  let rt = (types.values || []).find((t) => t.name === REQUEST_TYPE_NAME);
  if (!rt) {
    const issueTypeId = (types.values || [])[0]?.issueTypeId;
    if (!issueTypeId) return { ok: false, error: 'This project has no request types to copy an issue type from.' };
    // JSM "Create request type" is an experimental API: it needs the opt-in header.
    rt = await j(true, route`/rest/servicedeskapi/servicedesk/${serviceDeskId}/requesttype`, 'POST', {
      issueTypeId: String(issueTypeId),
      name: REQUEST_TYPE_NAME,
      description: 'Ask a supplier to contain, find the root cause of and fix a quality problem with parts they shipped.',
      helpText: 'Describe the defect, the part number, lot and quantities found, and attach photos or measurements.',
    }, { 'X-ExperimentalApi': 'opt-in' });
  }
  const settings = await saveSettings({ projectKey: desk.projectKey, serviceDeskId, requestTypeId: String(rt.id) });
  return { ok: true, settings };
});

resolver.define('saveOptions', async ({ payload }) => {
  await requireAdmin();
  const watchDays = Math.max(1, Math.min(730, Number(payload?.watchDays) || 90));
  return { ok: true, settings: await saveSettings({ watchDays, checklistOnCreate: Boolean(payload?.checklistOnCreate) }) };
});

resolver.define('loadDemo', async ({ payload }) => {
  await requireAdmin();
  const settings = await getSettings();
  if (!settings.requestTypeId) return { ok: false, error: 'Run setup first.' };
  const busySince = Date.parse(settings.demo?.at || 0);
  const stillRunning = (settings.demo?.status === 'running' || settings.demo?.status === 'queued') && Date.now() - busySince < 10 * 60 * 1000;
  if (stillRunning) return { ok: false, error: 'Demo data is already loading.' };
  if (settings.demo?.status === 'done') return { ok: false, error: 'Demo data was already added.' };
  const me = await j(true, route`/rest/api/3/myself`);
  const adminEmail = me.emailAddress || String(payload?.email || '').trim();
  const suppliers = await seedSuppliers({ serviceDeskId: settings.serviceDeskId, adminEmail });
  await saveSettings({ demo: { status: 'queued', step: 'Suppliers and contacts created', suppliers, created: [], at: new Date().toISOString() } });
  await pushJob({ kind: 'seed', at: Date.now() });
  return { ok: true };
});

// Deletes the demo requests (this project's issues labelled demo-data), so the demo can be added again from the start.
// The demo customers and organisations stay; adding the demo again reuses them.
resolver.define('removeDemo', async () => {
  await requireAdmin();
  const settings = await getSettings();
  if (!settings.projectKey) return { ok: false, error: 'Run setup first.' };
  const jql = `project = "${settings.projectKey}" AND labels = "demo-data"`;
  const found = await j(false, route`/rest/api/3/search/jql?jql=${jql}&fields=summary&maxResults=100`);
  const keys = (found?.issues || []).map((i) => i.key);
  for (const key of keys) await j(false, route`/rest/api/3/issue/${key}`, 'DELETE');
  await saveSettings({ demo: null });
  console.log('demo removed', JSON.stringify({ count: keys.length }));
  return { ok: true, deleted: keys };
});

export const adminHandler = resolver.getDefinitions();
