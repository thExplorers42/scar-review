// App storage: settings and full review records in Forge KVS; the per-request state in an indexed issue property.
import { kvs, WhereConditions } from '@forge/kvs';
import { getProperty, setProperty } from './jira';
import { withSuggestions } from './suggest';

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

// One key per suggested question, so an agent that sends several at once can't overwrite its own suggestions.
const suggestionPrefix = (issueId, seq) => `suggest:${issueId}:${seq}:`;
export const saveSuggestion = (issueId, seq, s) => kvs.set(`${suggestionPrefix(issueId, seq)}${s.id}`, s);
export async function getSuggestions(issueId, seq) {
  const { results } = await kvs.query().where('key', WhereConditions.beginsWith(suggestionPrefix(issueId, seq))).limit(20).getMany();
  return (results || []).map((r) => r.value);
}

/** A review with the questions people's assistants suggested on it. A failed lookup never hides the review itself. */
export async function getReview(issueId, seq) {
  if (!seq) return null;
  const [review, suggestions] = await Promise.all([
    kvs.get(reviewKey(issueId, seq)),
    getSuggestions(issueId, seq).catch((e) => { console.warn('suggestions not loaded', e.message); return []; }),
  ]);
  return withSuggestions(review, suggestions);
}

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
