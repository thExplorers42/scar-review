import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
import { addComment, addLabels, attachFile, call, getIssue, readAttachment, search, transitionTo, getStatusName } from '../lib/jira';
import { goldenDocuments, goldenReply } from '../lib/demo';
import { getReview, getScar, getSettings, patchScar, saveReview, firstTimeSeen } from '../lib/store';
import { intake, isScarIssue, supplierHistory } from '../lib/scar';
import { enqueueReview } from '../backend';
import { PASTE_HEADER, clip } from '../lib/text';
import { panelView } from '../lib/view';
import { ALL_STATES, buildOverview } from '../lib/overview';
import { openTour } from '../lib/tour';

const resolver = new Resolver();

const issueKeyOf = (context) => context?.extension?.issue?.key;

async function displayName(accountId) {
  try {
    const res = await api.asApp().requestJira(route`/rest/api/3/user?accountId=${accountId}`, { headers: { Accept: 'application/json' } });
    if (res.ok) return (await res.json()).displayName || '';
  } catch { /* fall through */ }
  return '';
}

const daysFromNow = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

/**
 * Panel actions change the request. Jira checks the calls made as the user (comments, transitions); this check
 * covers what the app writes as itself (the review state, labels and queued reviews): the person must be allowed
 * to edit the request.
 */
async function requireEdit(context) {
  const issueKey = issueKeyOf(context);
  const res = await api.asUser().requestJira(route`/rest/api/3/mypermissions?issueKey=${issueKey}&permissions=EDIT_ISSUES`, { headers: { Accept: 'application/json' } });
  const body = res.ok ? await res.json() : null;
  if (!body?.permissions?.EDIT_ISSUES?.havePermission) throw new Error('You need permission to edit this request to do that.');
}

/** Defines a resolver that changes the request, behind the edit permission check. */
const action = (name, fn) => resolver.define(name, async (req) => {
  await requireEdit(req.context);
  return fn(req);
});

resolver.define('getPanel', async ({ context }) => {
  const issueKey = issueKeyOf(context);
  const settings = await getSettings();
  const scar = await getScar(issueKey);
  if (!scar) {
    const could = await isScarIssue(issueKey, settings).catch(() => false);
    return { issueKey, isScar: false, couldBeScar: could, configured: Boolean(settings.projectKey) };
  }
  const issueId = context.extension.issue.id;
  const [review, history, me, status] = await Promise.all([
    getReview(issueId, scar.lastReviewSeq),
    supplierHistory(scar, issueKey, context.extension.project?.key, 6).catch(() => []),
    displayName(context.accountId),
    getStatusName(issueKey).catch(() => ''),
  ]);
  return panelView({ issueKey, scar, review, history, me, status, settings });
});

// The SCAR list under Queues. The search runs as the person, so they only see requests Jira lets them see.
resolver.define('getOverview', async () => {
  const settings = await getSettings();
  if (!settings.projectKey) return { configured: false };
  const issues = await search(`project = "${settings.projectKey}" AND scarState in ("${ALL_STATES.join('", "')}") ORDER BY created DESC`, {
    fields: ['summary', 'created'], properties: ['scar'], max: 300, asUser: true,
  });
  return { configured: true, projectKey: settings.projectKey, ...buildOverview(issues) };
});

/** First-run tour: true once per person and screen. */
resolver.define('openTour', ({ payload, context }) => openTour(context.accountId, payload?.screen));

action('treatAsScar', async ({ context }) => {
  const issueKey = issueKeyOf(context);
  const settings = await getSettings();
  await addLabels(issueKey, [settings.label]);
  await intake(issueKey, { sendChecklist: false });
  return { ok: true };
});

action('reviewAgain', async ({ context }) => {
  await enqueueReview(issueKeyOf(context), 'requested by engineer', { force: true });
  return { ok: true };
});

action('addExternalReply', async ({ payload, context }) => {
  const issueKey = issueKeyOf(context);
  const text = String(payload?.text || '').trim();
  if (text.length < 20) return { ok: false, error: 'Paste the full reply (at least a sentence or two).' };
  const name = await displayName(context.accountId);
  const comment = await addComment(issueKey, `${PASTE_HEADER} (added by ${name || 'an agent'}):\n${text}`, { internal: true, asUser: true });
  if (await firstTimeSeen(comment.id)) await enqueueReview(issueKey, 'supplier reply (pasted by engineer)', { commentId: comment.id });
  return { ok: true };
});

// The PDF engine is large, so it loads only when a PDF is read.
const isPdf = (a) => a.mimeType === 'application/pdf' || /\.pdf$/i.test(a.filename || '');

/** PDFs attached to the request, newest first, as the person sees them. */
async function pdfsOn(issueKey) {
  const issue = await call(true, route`/rest/api/3/issue/${issueKey}?fields=attachment`);
  return (issue.fields.attachment || []).filter(isPdf).sort((a, b) => Date.parse(b.created) - Date.parse(a.created));
}

resolver.define('listPdfs', async ({ context }) => (await pdfsOn(issueKeyOf(context))).slice(0, 5).map((a) => ({ id: String(a.id), filename: a.filename })));

// Reads the text of a PDF on this request into the reply box. Nothing is saved: the engineer checks it and adds it.
action('readPdf', async ({ payload, context }) => {
  const issueKey = issueKeyOf(context);
  const file = (await pdfsOn(issueKey)).find((a) => String(a.id) === String(payload?.id));
  if (!file) return { ok: false, error: 'This PDF is no longer on the request.' };
  const { MAX_PDF_BYTES, readPdf } = await import('../lib/pdf');
  if (file.size > MAX_PDF_BYTES) return { ok: false, error: 'This PDF is over 10 MB. Paste the text instead.' };
  const started = Date.now();
  const r = await readPdf(await readAttachment(file.id));
  console.log('pdf read', JSON.stringify({ issueKey, size: file.size, pages: r.pages, chars: r.text?.length || 0, error: r.error, ms: Date.now() - started }));
  return r.error ? { ok: false, error: r.error } : { ok: true, filename: file.filename, ...r };
});

// Example data only: the example SCAR's supplier reply for the current round, dated today, for the paste dialog. Round 2
// also attaches the three documents that reply says are attached (once).
action('exampleReply', async ({ context }) => {
  const issueKey = issueKeyOf(context);
  const scar = await getScar(issueKey);
  if (!scar?.exampleReply) return { ok: false, error: 'This SCAR has no example reply.' };
  const round = scar.round || 1;
  const now = Date.now();
  let earlierKeys = [];
  if (round > 1) {
    const history = await supplierHistory(scar, issueKey, context.extension.project?.key, 6).catch(() => []);
    earlierKeys = history.map((h) => h.key).reverse();
    const have = new Set(((await getIssue(issueKey, 'attachment')).fields.attachment || []).map((a) => a.filename));
    for (const f of goldenDocuments(now)) if (!have.has(f.filename)) await attachFile(issueKey, f.filename, f.content, f.type);
  }
  return { ok: true, round, text: goldenReply(round, { now, earlierKeys }) };
});

action('sendQuestions', async ({ payload, context }) => {
  const issueKey = issueKeyOf(context);
  const text = String(payload?.text || '').trim();
  if (!text) return { ok: false, error: 'The message is empty.' };
  const scar = await getScar(issueKey);
  const review = await getReview(context.extension.issue.id, scar.lastReviewSeq);
  const included = new Set(payload?.includedIds || []);
  const questions = (review?.findings || []).filter((f) => included.has(f.id)).map((f, i) => ({ id: `Q${i + 1}`, rule: f.rule, question: f.question }));
  await addComment(issueKey, text, { internal: false, asUser: true });
  const moved = await transitionTo(issueKey, ['Waiting for customer'], { asUser: true }).catch((e) => { console.warn('transition failed', e.message); return null; });
  if (review) await saveReview(context.extension.issue.id, review.seq, { ...review, sent: { at: new Date().toISOString(), by: context.accountId, text, questionIds: [...included] } });
  await patchScar(issueKey, { state: 'awaiting_reply', round: (scar.round || 1) + 1, lastSentQuestions: questions.map((q) => ({ ...q, question: clip(q.question, 300) })), lastSentAt: new Date().toISOString() });
  console.log('questions sent', JSON.stringify({ issueKey, count: questions.length, moved }));
  return { ok: true, moved };
});

action('acceptResponse', async ({ payload, context }) => {
  const issueKey = issueKeyOf(context);
  const settings = await getSettings();
  const watchDays = Math.max(1, Math.min(730, Number(payload?.watchDays) || settings.watchDays));
  const note = String(payload?.note || '').trim();
  if (note) await addComment(issueKey, note, { internal: false, asUser: true });
  const moved = await transitionTo(issueKey, ['Pending'], { asUser: true }).catch((e) => { console.warn('transition failed', e.message); return null; });
  await patchScar(issueKey, {
    state: 'watching',
    acceptedAt: new Date().toISOString(),
    acceptedBy: context.accountId,
    watchDays,
    watchUntil: daysFromNow(watchDays),
    ...(payload?.part !== undefined ? { part: String(payload.part).trim() } : {}),
    repeat: null,
  });
  console.log('response accepted', JSON.stringify({ issueKey, watchDays, moved }));
  return { ok: true, moved };
});

action('closeEffective', async ({ context }) => {
  const issueKey = issueKeyOf(context);
  const scar = await getScar(issueKey);
  await addComment(issueKey, `Closed as effective: no repeat from this supplier for this part during the ${scar.watchDays || 90}-day watch.`, { internal: true, asUser: true });
  const moved = await transitionTo(issueKey, ['Resolved', 'Done', 'Closed'], { asUser: true }).catch((e) => { console.warn('transition failed', e.message); return null; });
  await patchScar(issueKey, { state: 'closed', closedAt: new Date().toISOString(), closedBy: context.accountId });
  console.log('closed as effective', JSON.stringify({ issueKey, moved }));
  return { ok: true, moved };
});

action('sendRepeatNotice', async ({ payload, context }) => {
  const issueKey = issueKeyOf(context);
  const text = String(payload?.text || '').trim();
  if (!text) return { ok: false, error: 'The message is empty.' };
  const scar = await getScar(issueKey);
  await addComment(issueKey, text, { internal: false, asUser: true });
  const moved = await transitionTo(issueKey, ['Waiting for customer'], { asUser: true }).catch(() => null);
  await patchScar(issueKey, {
    state: 'awaiting_reply',
    round: (scar.round || 1) + 1,
    reopenedAt: new Date().toISOString(),
    cameBack: true,
    lastSentQuestions: [{ id: 'Q1', rule: 'H3', question: `The problem came back in ${scar.repeat?.key}. Explain why the fix did not hold and send an updated 8D.` }],
    lastSentAt: new Date().toISOString(),
  });
  return { ok: true, moved };
});

action('dismissRepeat', async ({ context }) => {
  const issueKey = issueKeyOf(context);
  const scar = await getScar(issueKey);
  await patchScar(issueKey, { state: 'watching', dismissedRepeats: [...(scar.dismissedRepeats || []), scar.repeat], repeat: null });
  return { ok: true };
});

action('updateDetails', async ({ payload, context }) => {
  const issueKey = issueKeyOf(context);
  const patch = {};
  if (payload?.part !== undefined) patch.part = String(payload.part).trim().slice(0, 60);
  if (payload?.lot !== undefined) patch.lot = String(payload.lot).trim().slice(0, 60);
  await patchScar(issueKey, patch);
  return { ok: true };
});

export const handler = resolver.getDefinitions();
