// SCAR lifecycle: intake on creation, supplier-reply detection, the review itself, and supplier history.
import { dayKey } from './dates';
import { adfToText, forwardedPart, PASTE_HEADER, IMPORT_HEADER, EXAMPLE_REPLY_HEADER, afterFirstLine, norm, clip } from './text';
import { addComment, getComments, getIssue, getRequest, linkIssues, organizationsOf, requestTypeHasField, search } from './jira';
import { extract, verifyQuotes, REVIEW_MODEL } from './extract';
import { applyRules } from './rules';
import { checklistComment, questionsDraft } from './draft';
import { getScar, getSettings, getSuggestions, nextSeq, patchScar, saveReview, saveSuggestion } from './store';

/** States in which a new supplier reply is reviewed automatically. */
export const OPEN_STATES = ['awaiting_reply', 'reviewing', 'needs_more', 'waiting_for_rest', 'ready', 'error', 'reopened'];

export function classifyComment(c) {
  const type = c?.author?.accountType;
  if (!c) return null;
  const text = adfToText(c.body);
  if (type === 'app') {
    // The app's own comments are never replies, except supplier text it imported or added with the example data.
    if (text.startsWith(IMPORT_HEADER)) return { source: 'imported SCAR log', text: afterFirstLine(text) };
    if (text.startsWith(EXAMPLE_REPLY_HEADER)) return { source: 'example data', text: afterFirstLine(text) };
    return null;
  }
  if (type === 'customer') return { source: 'email or portal', text };
  if (text.startsWith(PASTE_HEADER)) {
    const body = afterFirstLine(text);
    return body ? { source: 'pasted by engineer', text: body } : null;
  }
  const fwd = forwardedPart(text);
  return fwd ? { source: 'forwarded email', text: fwd } : null;
}

export function supplierReplies(comments) {
  return comments
    .map((c) => {
      const k = classifyComment(c);
      return k ? { id: String(c.id), created: c.created, author: c.author?.displayName || '', source: k.source, text: k.text } : null;
    })
    .filter(Boolean)
    .sort((a, b) => Date.parse(a.created) - Date.parse(b.created));
}

const PART_RE = /\b(?:part(?:\s*(?:number|no\.?|#))?|p\/n|pn)\s*[:#]?\s*([A-Z0-9][A-Z0-9\-_.\/]{2,30})/i;
const LOT_RE = /\b(?:lot|batch)(?:\s*(?:number|no\.?|#))?\s*[:#]?\s*([A-Z0-9][A-Z0-9\-_.\/]{1,30})/i;

export function findPartAndLot(text) {
  const t = String(text || '');
  const p = PART_RE.exec(t);
  const l = LOT_RE.exec(t);
  const clean = (m) => (m ? m[1].replace(/[.,;:]+$/, '') : '');
  return { part: clean(p), lot: clean(l) };
}

export const samePart = (a, b) => Boolean(a && b && norm(a).replace(/\s/g, '') === norm(b).replace(/\s/g, ''));

async function supplierOf(reporter) {
  if (!reporter?.accountId) return { supplierOrgId: '', supplierName: '' };
  try {
    const orgs = await organizationsOf(reporter.accountId);
    if (orgs.length) return { supplierOrgId: String(orgs[0].id), supplierName: orgs[0].name };
  } catch (e) {
    console.warn('organization lookup failed', e.message);
  }
  return { supplierOrgId: `acct:${reporter.accountId}`, supplierName: reporter.displayName || '' };
}

/** Is this issue a SCAR? A `scar` property means yes; otherwise the configured request type or the label decides. */
export async function isScarIssue(issueKey, settings, issue) {
  if (await getScar(issueKey)) return true;
  const s = settings || (await getSettings());
  const labels = issue?.fields?.labels || (await getIssue(issueKey, 'labels')).fields.labels || [];
  if (labels.includes(s.label)) return true;
  if (!s.requestTypeId) return false;
  try {
    const req = await getRequest(issueKey);
    return String(req.requestTypeId) === String(s.requestTypeId);
  } catch {
    return false;
  }
}

/** First look at a new SCAR: supplier, part and lot, the day-one checklist, and the repeat check. */
export async function intake(issueKey, { sendChecklist } = {}) {
  const settings = await getSettings();
  const issue = await getIssue(issueKey);
  const f = issue.fields;
  const problem = adfToText(f.description);
  const { part, lot } = findPartAndLot(`${f.summary}\n${problem}`);
  const supplier = await supplierOf(f.reporter);
  const existing = (await getScar(issueKey)) || {};
  let scar = await patchScar(issueKey, {
    state: existing.state || 'awaiting_reply',
    supplierOrgId: existing.supplierOrgId || supplier.supplierOrgId,
    supplierName: existing.supplierName || supplier.supplierName,
    contactName: f.reporter?.displayName || '',
    contactAccountId: f.reporter?.accountId || '',
    part: existing.part ?? part,
    lot: existing.lot ?? lot,
    raisedAt: existing.raisedAt || f.created,
    raisedOn: existing.raisedOn || new Date(f.created).toISOString().slice(0, 10),
    round: existing.round || 1,
  });

  if ((sendChecklist ?? settings.checklistOnCreate) && !existing.checklistSentAt && f.reporter?.accountType === 'customer') {
    try {
      // If the request type has no Description field, the supplier's "request created" email lacks the problem
      // statement, so the day-one comment carries it.
      let includeProblem = false;
      try {
        const req = await getRequest(issueKey);
        includeProblem = Boolean(problem) && !(await requestTypeHasField(req.serviceDeskId, req.requestTypeId, 'description'));
      } catch (e) { console.warn('request type check failed', e.message); }
      await addComment(issueKey, checklistComment({ problem: includeProblem ? problem : '' }), { internal: false });
      scar = await patchScar(issueKey, { checklistSentAt: new Date().toISOString() });
    } catch (e) {
      console.warn('checklist comment failed', e.status, e.message);
      scar = await patchScar(issueKey, { checklistError: String(e.message).slice(0, 200) });
    }
  }

  await checkRepeat(issueKey, scar, f.created);
  return scar;
}

/** A new SCAR for the same supplier and part while an earlier one is being watched means its fix didn't hold. */
async function checkRepeat(issueKey, scar, createdAt) {
  if (!scar.supplierOrgId || !scar.part) return;
  const watching = await search(`scarSupplier = "${scar.supplierOrgId}" AND scarState = "watching" AND key != ${issueKey}`, { fields: ['summary'], properties: ['scar'], max: 20 });
  for (const w of watching) {
    const ws = w.properties?.scar;
    if (!ws || !samePart(ws.part, scar.part)) continue;
    const acceptedAt = Date.parse(ws.acceptedAt || ws.updatedAt);
    const day = Math.max(1, Math.round((Date.parse(createdAt) - acceptedAt) / 86400000));
    await patchScar(w.key, { state: 'repeat_found', repeat: { key: issueKey, date: createdAt, day, of: ws.watchDays || 90 } });
    await patchScar(issueKey, { repeatOf: w.key });
    try { await linkIssues(issueKey, w.key, 'Relates'); } catch (e) { console.warn('link failed', e.message); }
    try {
      await addComment(w.key, `Repeat found: ${issueKey} was raised for the same supplier and part (${scar.part}) on day ${day} of the ${ws.watchDays || 90}-day effectiveness watch. Review this SCAR before closing it.`, { internal: true });
    } catch (e) { console.warn('repeat note failed', e.message); }
    console.log('repeat found', JSON.stringify({ earlier: w.key, repeat: issueKey, day }));
  }
}

const outcomeOf = (s) => {
  if (!s) return 'open';
  if (s.repeat?.key) return `accepted, then came back in ${s.repeat.key}`;
  if (s.state === 'closed') return 'closed as effective';
  if (s.state === 'watching' || s.state === 'watch_ended') return 'accepted, being watched';
  return 'still open';
};

/** Earlier SCARs from the same supplier, with what they said (from their own review digests). */
export async function supplierHistory(scar, issueKey, projectKey, max = 8) {
  if (!scar?.supplierOrgId) return [];
  const jql = `${projectKey ? `project = "${projectKey}" AND ` : ''}scarSupplier = "${scar.supplierOrgId}" AND key != ${issueKey} ORDER BY scarRaised DESC, created DESC`;
  const issues = await search(jql, { fields: ['summary', 'created', 'status'], properties: ['scar'], max: max + 4 });
  // Only SCARs raised before this one count as its history (imported SCARs can be newer than a live one).
  // Compare full timestamps when both are known, so a SCAR raised later the same day is not "earlier".
  const when = (s, created) => s?.raisedAt || (s?.raisedOn ? `${s.raisedOn}T23:59:59.999Z` : created) || '';
  const mine = scar.raisedAt || (scar.raisedOn ? `${scar.raisedOn}T23:59:59.999Z` : '9999-12-31');
  const earlier = issues.filter((i) => Date.parse(when(i.properties?.scar, i.fields.created)) < Date.parse(mine)).slice(0, max);
  return earlier.map((i) => {
    const s = i.properties?.scar || {};
    // An engineer who marked this SCAR as "not the same problem" as the earlier one has ruled out a repeat.
    const ruledOut = (s.dismissedRepeats || []).some((r) => r?.key === issueKey);
    const failedAgain = !ruledOut && Boolean(s.acceptedAt && samePart(s.part, scar.part));
    return {
      key: i.key,
      created: s.raisedOn || dayKey(i.fields.created),
      imported: Boolean(s.imported),
      summary: clip(i.fields.summary, 140),
      status: i.fields.status?.name || '',
      state: s.state || '',
      part: s.part || '',
      // The earlier fix didn't hold if a repeat was flagged, or if an accepted SCAR's part is failing again now.
      cameBack: Boolean(s.repeat?.key) || failedAgain,
      outcome: !s.repeat?.key && failedAgain ? `${outcomeOf(s)}, then the part failed again` : outcomeOf(s),
      rootCauses: s.digest?.rootCauses || [],
      actions: s.digest?.actions || [],
    };
  });
}

const historyText = (history) =>
  history.map((h) => [...(h.rootCauses || []).map((c) => c.quote), ...(h.actions || []).map((a) => a.quote)].join('\n')).join('\n');

const digestOf = (data) => ({
  rootCauses: (data.root_causes || []).slice(0, 4).map((c) => ({ type: c.type, category: c.category, quote: clip(c.quote, 200) })),
  actions: (data.actions || []).filter((a) => a.kind !== 'containment').slice(0, 5).map((a) => ({ kind: a.kind, type: a.type, quote: clip(a.quote, 200) })),
});

/**
 * Runs one review over every supplier reply so far. Writes the full record to KVS and the summary to the
 * issue property. Returns the summary.
 */
export async function runReview(issueKey, { reason = 'reply', force = false, stored = null } = {}) {
  const t0 = Date.now();
  const settings = await getSettings();
  const issue = await getIssue(issueKey);
  const f = issue.fields;
  let scar = (await getScar(issueKey)) || (await intake(issueKey, { sendChecklist: false }));
  if (!force && !OPEN_STATES.includes(scar.state)) {
    console.log('review skipped: state', scar.state, issueKey);
    return scar;
  }
  const comments = await getComments(issueKey);
  const replies = supplierReplies(comments);
  if (!replies.length) {
    return patchScar(issueKey, { state: 'awaiting_reply', reviewingSince: null });
  }

  const history = await supplierHistory(scar, issueKey, f.project?.key);
  const previousQuestions = scar.lastSentQuestions || [];
  const supplierText = replies.map((r) => r.text).join('\n\n');
  const problem = adfToText(f.description);

  // The example data passes a stored extraction (see demo-reviews.js), so it costs no AI calls; the quote check and the
  // rules below still run on it exactly as on a live one.
  const llm = stored
    ? { data: stored.data, model: stored.model, usage: null, ms: 0, raw: null }
    : await extract({ scar: { key: issueKey, summary: f.summary, problem: clip(problem, 6000) }, replies, previousQuestions, history });
  const { data, dropped } = verifyQuotes(llm.data, supplierText, historyText(history), history.map((h) => h.key));
  const attachments = (f.attachment || []).map((a) => ({ filename: a.filename, created: a.created, mimeType: a.mimeType }));
  const result = applyRules(data, { attachments, firstReplyAt: replies[0].created, previousQuestions, history });

  const draft = result.verdict === 'needs_more'
    ? questionsDraft({ issueKey, contactName: scar.contactName || f.reporter?.displayName, findings: result.findings, senderName: '' })
    : '';
  const seq = await nextSeq(issue.id);
  const record = {
    seq,
    issueKey,
    reason,
    createdAt: new Date().toISOString(),
    basedOn: replies.map((r) => ({ id: r.id, created: r.created, source: r.source, author: r.author })),
    model: llm.model,
    usage: llm.usage,
    llmMs: llm.ms,
    totalMs: 0,
    summary: data.summary,
    extraction: data,
    raw: llm.raw,
    dropped,
    findings: result.findings,
    verdict: result.verdict,
    pending: result.pending,
    counts: result.counts,
    draft,
    historyKeys: history.map((h) => h.key),
    attachmentsSeen: attachments.length,
  };
  record.totalMs = Date.now() - t0;
  await saveReview(issue.id, seq, record);
  // Suggested questions the engineer hasn't decided on yet move to the new review of the same round.
  if (result.verdict === 'needs_more' && scar.state !== 'awaiting_reply' && scar.lastReviewSeq && (scar.suggestRound || 0) === (scar.round || 1)) {
    try {
      for (const s of await getSuggestions(issue.id, scar.lastReviewSeq)) await saveSuggestion(issue.id, seq, s);
    } catch (e) { console.warn('suggestions not carried over', e.message); }
  }

  // A newer review may have finished first; never overwrite it with an older one.
  const latest = (await getScar(issueKey)) || {};
  if ((latest.lastReviewSeq || 0) > seq) return latest;
  const state = { needs_more: 'needs_more', waiting_for_rest: 'waiting_for_rest', ready: 'ready', acknowledged: 'awaiting_reply' }[result.verdict];
  scar = await patchScar(issueKey, {
    state,
    verdict: result.verdict,
    questions: result.counts.asked,
    lastReviewSeq: seq,
    lastReviewAt: record.createdAt,
    lastReplyAt: replies[replies.length - 1].created,
    lastReplyOn: new Date(replies[replies.length - 1].created).toISOString().slice(0, 10),
    acknowledged: result.verdict === 'acknowledged',
    digest: digestOf(data),
    // The supplier answered an earlier repeat with a new kind of process fix (H1 resolved): history tools say so.
    repeatAnswered: result.findings.some((x) => x.rule === 'H1' && x.resolved) || null,
    // Earliest date the supplier promised the rest by (indexed as scarPromisedBy for queues and Rovo).
    promisedBy: (data.promised || []).map((p) => p.date).filter(Boolean).sort()[0] || null,
    reviewingSince: null,
    error: null,
  });
  console.log('review done', JSON.stringify({ issueKey, seq, verdict: result.verdict, asked: result.counts.asked, dropped: dropped.length, llmMs: llm.ms, totalMs: record.totalMs, model: stored ? 'stored example review' : REVIEW_MODEL, usage: llm.usage }));
  return scar;
}

export const isQuotaError = (e) => /QUOTA|429|rate/i.test(`${e?.message} ${e?.status} ${JSON.stringify(e?.context || {})}`);
