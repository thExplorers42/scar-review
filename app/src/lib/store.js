// App storage: settings and full review records in Forge KVS; the per-request state in an indexed issue property.
import { kvs } from '@forge/kvs';
import { getProperty, setProperty } from './jira';

export const PROP = 'scar';

export const DEFAULT_SETTINGS = {
  projectKey: '',
  serviceDeskId: '',
  requestTypeId: '',
  watchDays: 90,
  checklistOnCreate: true,
  label: 'scar',
};

export async function getSettings() {
  const s = await kvs.get('settings');
  return { ...DEFAULT_SETTINGS, ...(s || {}) };
}

export async function saveSettings(patch) {
  const next = { ...(await getSettings()), ...patch };
  await kvs.set('settings', next);
  return next;
}

/**
 * The `scar` issue property. Indexed fields (manifest jira:entityProperty) let queues use JQL such as
 * scarState = "ready" or scarSupplier = "12".
 */
export const getScar = (issueKey) => getProperty(issueKey, PROP);

export async function patchScar(issueKey, patch) {
  const current = (await getScar(issueKey)) || {};
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  await setProperty(issueKey, PROP, next);
  return next;
}

export const reviewKey = (issueId, seq) => `review:${issueId}:${seq}`;
export const saveReview = (issueId, seq, record) => kvs.set(reviewKey(issueId, seq), record);
export const getReview = (issueId, seq) => (seq ? kvs.get(reviewKey(issueId, seq)) : null);

/** Returns true the first time a comment ID is seen; false after that (idempotent triggers). */
export async function firstTimeSeen(commentId) {
  const k = `seen:${commentId}`;
  if (await kvs.get(k)) return false;
  await kvs.set(k, Date.now());
  return true;
}

export async function nextSeq(issueId) {
  const k = `seq:${issueId}`;
  const n = ((await kvs.get(k)) || 0) + 1;
  await kvs.set(k, n);
  return n;
}
