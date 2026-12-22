// Thin Jira / JSM REST helpers. Endpoints checked against the Jira Cloud v3 and JSM OpenAPI specs.
import api, { route } from '@forge/api';
import { textToAdf } from './text';

export class JiraError extends Error {
  constructor(status, message, body) {
    super(`Jira ${status}: ${message}`);
    this.status = status;
    this.body = body;
  }
}

const client = (asUser) => (asUser ? api.asUser() : api.asApp());

export async function call(asUser, r, { method = 'GET', body, headers = {}, okStatuses = [] } = {}) {
  const res = await client(asUser).requestJira(r, {
    method,
    headers: { Accept: 'application/json', ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204 || okStatuses.includes(res.status)) return null;
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = null; }
  if (!res.ok) {
    const msg = json?.errorMessages?.join('; ') || (json?.errors && JSON.stringify(json.errors)) || json?.errorMessage || text.slice(0, 300);
    throw new JiraError(res.status, msg, json);
  }
  return json;
}

export const getIssue = (key, fields = 'summary,description,reporter,assignee,status,labels,attachment,created,project,issuetype') =>
  call(false, route`/rest/api/3/issue/${key}?fields=${fields}`);

/** The bytes of an attachment, read as the person, so Jira decides whether they may see it. */
export async function readAttachment(id, { asUser = true } = {}) {
  const res = await client(asUser).requestJira(route`/rest/api/3/attachment/content/${id}`, { headers: { Accept: '*/*' } });
  if (!res.ok) throw new JiraError(res.status, 'the attachment could not be downloaded');
  return res.arrayBuffer();
}

export const getRequest = (key) => call(false, route`/rest/servicedeskapi/request/${key}`);

export async function getComments(key) {
  const all = [];
  let startAt = 0;
  for (let page = 0; page < 10; page++) {
    const res = await call(false, route`/rest/api/3/issue/${key}/comment?startAt=${startAt}&maxResults=100&orderBy=created`);
    all.push(...(res.comments || []));
    if (all.length >= res.total || !res.comments?.length) break;
    startAt = all.length;
  }
  return all;
}

export const getComment = (key, id) => call(false, route`/rest/api/3/issue/${key}/comment/${id}`);

/** Adds a comment. Public comments go to the customer (JSM emails them); internal ones stay with agents. */
export const addComment = (key, text, { internal = false, asUser = false } = {}) =>
  call(asUser, route`/rest/api/3/issue/${key}/comment`, {
    method: 'POST',
    body: { body: textToAdf(text), properties: [{ key: 'sd.public.comment', value: { internal } }] },
  });

export async function getProperty(key, prop) {
  try {
    const res = await call(false, route`/rest/api/3/issue/${key}/properties/${prop}`);
    return res?.value ?? null;
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
}

export const setProperty = (key, prop, value) =>
  call(false, route`/rest/api/3/issue/${key}/properties/${prop}`, { method: 'PUT', body: value, okStatuses: [200, 201] });

/** Enhanced JQL search. Returns issues with the requested fields and issue properties. */
export async function search(jql, { fields = ['summary', 'created', 'status'], properties = [], max = 50, asUser = false } = {}) {
  const out = [];
  let nextPageToken;
  while (out.length < max) {
    const res = await call(asUser, route`/rest/api/3/search/jql`, {
      method: 'POST',
      body: { jql, fields, properties, maxResults: Math.min(100, max - out.length), ...(nextPageToken ? { nextPageToken } : {}) },
    });
    out.push(...(res.issues || []));
    nextPageToken = res.nextPageToken;
    if (!nextPageToken || !res.issues?.length) break;
  }
  return out;
}

/**
 * Moves the issue to the first status in `targets` reachable by one transition. Best effort: returns the
 * status name reached, or null when no such transition exists on this project's workflow.
 */
export async function transitionTo(key, targets, { asUser = false } = {}) {
  const res = await call(asUser, route`/rest/api/3/issue/${key}/transitions`);
  const lower = targets.map((t) => t.toLowerCase());
  const t = (res.transitions || [])
    .filter((x) => lower.includes(x.to?.name?.toLowerCase()))
    .sort((a, b) => lower.indexOf(a.to.name.toLowerCase()) - lower.indexOf(b.to.name.toLowerCase()))[0];
  if (!t) return null;
  const attempt = (fields) =>
    call(asUser, route`/rest/api/3/issue/${key}/transitions`, { method: 'POST', body: { transition: { id: t.id }, ...(fields ? { fields } : {}) } });
  if (t.to.statusCategory?.key === 'done') {
    try {
      await attempt({ resolution: { name: 'Done' } });
      return t.to.name;
    } catch (e) {
      if (e.status !== 400) throw e;
    }
  }
  await attempt();
  return t.to.name;
}

export async function getStatusName(key) {
  const res = await call(false, route`/rest/api/3/issue/${key}?fields=status`);
  return res?.fields?.status?.name || '';
}

export async function organizationsOf(accountId) {
  const res = await call(false, route`/rest/servicedeskapi/organization?accountId=${accountId}&limit=50`);
  return res?.values || [];
}

export const linkIssues = (inwardKey, outwardKey, name = 'Relates') =>
  call(false, route`/rest/api/3/issueLink`, { method: 'POST', body: { type: { name }, inwardIssue: { key: inwardKey }, outwardIssue: { key: outwardKey } }, okStatuses: [201] });

export const addLabels = (key, labels) =>
  call(false, route`/rest/api/3/issue/${key}`, { method: 'PUT', body: { update: { labels: labels.map((l) => ({ add: l })) } } });

const fieldCache = new Map();
/** Whether a JSM request type shows a given field on its form (cached per invocation). */
export async function requestTypeHasField(serviceDeskId, requestTypeId, fieldId) {
  const k = `${serviceDeskId}/${requestTypeId}`;
  if (!fieldCache.has(k)) {
    const res = await call(false, route`/rest/servicedeskapi/servicedesk/${serviceDeskId}/requesttype/${requestTypeId}/field`);
    fieldCache.set(k, (res?.requestTypeFields || []).map((f) => f.fieldId));
  }
  return fieldCache.get(k).includes(fieldId);
}

export const myself = (asUser = true) => call(asUser, route`/rest/api/3/myself`);

/**
 * Attaches a small text file to an issue as the app. The multipart body is built by hand so it doesn't depend
 * on FormData support in the runtime's fetch. Jira requires the X-Atlassian-Token header for uploads.
 */
export async function attachFile(issueKey, filename, content, contentType = 'text/plain') {
  const boundary = `----scar${Date.now().toString(16)}`;
  const safeName = String(filename).replace(/["\r\n]/g, '_');
  const body = [
    `--${boundary}`,
    `Content-Disposition: form-data; name="file"; filename="${safeName}"`,
    `Content-Type: ${contentType}`,
    '',
    content,
    `--${boundary}--`,
    '',
  ].join('\r\n');
  const res = await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}/attachments`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'X-Atlassian-Token': 'no-check', 'Content-Type': `multipart/form-data; boundary=${boundary}` },
    body,
  });
  if (!res.ok) throw new JiraError(res.status, `attachment upload failed (${res.status})`, (await res.text()).slice(0, 200));
  return res.json();
}

