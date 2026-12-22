// Rovo actions for the "Same Fault" agent, also exposed as MCP tools (manifest: rovo:mcp).
//
// Every action works as the person asking (api.asUser), so it reaches only requests they can see. All but one only
// read. "suggest-supplier-question" saves a question for the engineer to decide on in the panel (see lib/suggest.js);
// no action can send, accept or close anything. "check-8d-text" runs the same extraction and rules as the panel on text pasted into the chat and
// saves nothing. Each handler logs one "action <name>: ok" line so `forge logs` shows real invocations.
import api, { route } from '@forge/api';
import { call, myself, search } from './lib/jira';
import { getReview, getSettings, patchScar, saveSuggestion, PROP } from './lib/store';
import { checkSuggestion, suggestionFinding, SUGGEST_STATE } from './lib/suggest';
import { extract, verifyQuotes } from './lib/extract';
import { applyRules } from './lib/rules';
import { questionsDraft } from './lib/draft';
import { headline } from './lib/view';
import { LATE_AFTER_DAYS } from './lib/overview';
import { clip } from './lib/text';
import { samePart, supplierHistory, supplierReplies } from './lib/scar';
import { compareReply } from './lib/compare';

const KEY_RE = /^[A-Z][A-Z0-9_]+-\d+$/;
const DAY = 86400000;
// A supplier that hasn't answered our last message after this many days is listed as late.

/** Picks the issue key from the input, or from the issue the person is viewing when Rovo passes it. */
function issueKeyFrom(payload) {
  const typed = String(payload?.issueKey || '').trim().toUpperCase();
  if (KEY_RE.test(typed)) return typed;
  const ctx = payload?.context?.jira?.issueKey;
  return typeof ctx === 'string' && KEY_RE.test(ctx) ? ctx : null;
}

let baseUrlCache;
/** The site's address, for links back to each request. */
async function siteUrl() {
  if (baseUrlCache === undefined) {
    baseUrlCache = await call(false, route`/rest/api/3/serverInfo`).then((s) => s?.baseUrl || '').catch(() => '');
  }
  return baseUrlCache;
}
const linkTo = (base, key) => (base ? `${base}/browse/${key}` : undefined);

/**
 * Wraps a handler: logs the call for `forge logs` and turns failures into a plain answer for the agent.
 * Rovo and MCP always call with the person's identity (asUser = true). Only the development web trigger
 * passes false, to exercise the same logic from the command line, where there is no user.
 */
const action = (name, fn) => async (payload, context, asUser = true) => {
  const t0 = Date.now();
  try {
    const out = await fn(payload || {}, context || {}, asUser);
    console.log(`action ${name}: ok`, JSON.stringify({ ms: Date.now() - t0, via: payload?.context?.jira ? 'jira' : 'chat or mcp' }));
    return out;
  } catch (e) {
    console.error(`action ${name}: failed`, e.status || '', e.message);
    return { error: e.status === 404 || e.status === 403 ? 'That request was not found, or you do not have access to it.' : `The action failed: ${clip(e.message, 200)}` };
  }
};

// ---------------------------------------------------------------- list-scars-needing-attention

// What the engineer should do next for each review state, most urgent first.
const ATTENTION = {
  repeat_found: { rank: 1, why: 'The problem came back during the effectiveness watch: decide whether to reopen it with the supplier.' },
  error: { rank: 2, why: "The review didn't finish: open the request and use Review again." },
  ready: { rank: 3, why: 'The reply covers every 8D step: check it and accept the response.' },
  needs_more: { rank: 4, why: 'Follow-up questions are drafted: check them and send them to the supplier.' },
  watch_ended: { rank: 5, why: 'The effectiveness watch ended with no repeat: close it as effective.' },
  waiting_for_rest: { rank: 6, why: 'The supplier promised the rest of the 8D and the promised date has passed.' },
  awaiting_reply: { rank: 7, why: `The supplier hasn't replied for more than ${LATE_AFTER_DAYS} days.` },
};

export const listScarsNeedingAttention = action('list-scars-needing-attention', async (payload, context, asUser) => {
  const settings = await getSettings();
  if (!settings.projectKey) return { error: 'Same Fault is not set up yet. A Jira admin can set it up in Jira settings, under Apps.' };
  const limit = Math.max(1, Math.min(25, Number(payload.limit) || 10));
  const supplierFilter = String(payload.supplier || '').trim().toLowerCase();
  const issues = await search(`project = "${settings.projectKey}" AND scarState in ("${Object.keys(ATTENTION).join('", "')}") ORDER BY updated DESC`, {
    fields: ['summary', 'updated'], properties: [PROP], max: 100, asUser,
  });
  const today = new Date().toISOString().slice(0, 10);
  const base = await siteUrl();
  const items = [];
  for (const i of issues) {
    const s = i.properties?.[PROP] || {};
    const a = ATTENTION[s.state];
    if (!a) continue;
    if (supplierFilter && !String(s.supplierName || '').toLowerCase().includes(supplierFilter)) continue;
    let detail = '';
    if (s.state === 'awaiting_reply') {
      const since = s.lastSentAt || s.checklistSentAt || s.raisedAt;
      const days = since ? Math.floor((Date.now() - Date.parse(since)) / DAY) : 0;
      if (days <= LATE_AFTER_DAYS) continue;
      detail = `Waiting ${days} days.`;
    }
    if (s.state === 'waiting_for_rest') {
      const due = s.promisedBy;
      if (!due || due >= today) continue;
      detail = `Promised by ${due}.`;
    }
    if (s.state === 'needs_more') detail = `${s.questions || 0} question${s.questions === 1 ? '' : 's'} drafted.`;
    if (s.state === 'repeat_found' && s.repeat?.key) detail = `New SCAR ${s.repeat.key} for the same part.`;
    items.push({
      key: i.key,
      summary: i.fields.summary,
      supplier: s.supplierName || '',
      part: s.part || '',
      nextStep: a.why,
      detail,
      rank: a.rank,
      url: linkTo(base, i.key),
    });
  }
  items.sort((a, b) => a.rank - b.rank);
  return {
    count: items.length,
    scars: items.slice(0, limit).map(({ rank, ...rest }) => rest),
    ...(items.length > limit ? { more: items.length - limit } : {}),
    ...(items.length === 0 ? { message: 'Nothing needs you right now: every open SCAR is with the supplier or being watched.' } : {}),
  };
});

// ---------------------------------------------------------------- get-scar-review

const findingOut = (f) => ({
  title: f.title,
  step: f.group,
  supplierQuote: f.quote || undefined,
  earlierScar: f.earlier ? { key: f.earlier.key, date: f.earlier.date, quote: f.earlier.quote, outcome: f.earlier.outcome, alsoIn: f.earlier.others?.length ? f.earlier.others : undefined } : undefined,
  // Every earlier SCAR with the same answer, newest first, each with the supplier's own words from that time.
  earlierScars: f.earlier?.all?.length > 1 ? f.earlier.all.map((e) => ({ key: e.key, date: e.date, quote: e.quote, outcome: e.outcome })) : undefined,
  question: f.question,
  basis: f.source?.label,
});

export const getScarReview = action('get-scar-review', async (payload, context, asUser) => {
  const issueKey = issueKeyFrom(payload);
  if (!issueKey) return { error: 'Which request? Give its key, for example SQE-17, or open the request and ask again.' };
  // Reading the issue as the person asking checks they can see it.
  const issue = await call(asUser, route`/rest/api/3/issue/${issueKey}?fields=summary,status&properties=${PROP}`);
  const scar = issue.properties?.[PROP];
  if (!scar) return { issueKey, error: `${issueKey} is not a supplier corrective action request (no review data).` };
  const review = await getReview(issue.id, scar.lastReviewSeq);
  const base = await siteUrl();
  const out = {
    issueKey,
    summary: issue.fields.summary,
    status: issue.fields.status?.name,
    url: linkTo(base, issueKey),
    supplier: scar.supplierName || '',
    contact: scar.contactName || '',
    part: scar.part || '',
    lot: scar.lot || '',
    round: scar.round || 1,
    state: headline(scar, review),
    ...(scar.state === 'error' && scar.error?.message ? { problem: scar.error.message } : {}),
  };
  if (!review) return { ...out, message: 'No supplier reply has been reviewed yet.' };
  const asked = review.findings.filter((f) => f.include);
  const pending = review.findings.filter((f) => f.pending);
  const answered = review.findings.filter((f) => f.resolved);
  const suggested = review.findings.filter((f) => f.kind === 'suggested');
  const draft = questionsDraft({ issueKey, contactName: scar.contactName, findings: review.findings, senderName: '' });
  return {
    ...out,
    reviewedAt: review.createdAt || scar.lastReviewAt,
    replySummary: review.summary ? `(model summary) ${review.summary}` : undefined,
    findings: asked.map(findingOut),
    // A repeat root cause the supplier has answered with a new kind of fix: context, not a question.
    repeatAnswered: answered.length ? answered.map((f) => ({ title: f.title, earlierScars: (f.earlier?.all || [f.earlier]).map((e) => ({ key: e.key, date: e.date, quote: e.quote, outcome: e.outcome })), fixThisTime: f.resolved.quote })) : undefined,
    stillToCome: pending.map((f) => ({ title: f.title, promisedBy: f.pending.date || f.pending.when || 'no date given', supplierQuote: f.pending.quote })),
    draftMessage: asked.length ? draft : undefined,
    suggestedQuestions: suggested.length ? suggested.map((f) => ({ question: f.question, reason: f.reason, earlierScar: f.earlierKey || undefined, suggestedBy: f.suggestedBy, status: 'waiting for the engineer to decide' })) : undefined,
    howItWasChecked: 'The model only extracted quotes from the supplier text; each quote was found in the reply, and fixed rules turned them into findings and questions.',
    whereToAct: 'Open the request and use the Same Fault panel to edit and send the questions, or to accept the response.',
  };
});

// ---------------------------------------------------------------- get-supplier-history

const normName = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Finds a supplier (a JSM organization of the configured service project) by name.
 * Returns { org }, or { choices } when the name matches none or several.
 */
async function findSupplier(name, serviceDeskId) {
  const orgs = await call(false, route`/rest/servicedeskapi/servicedesk/${serviceDeskId}/organization?limit=100`).then((r) => r?.values || []);
  const n = normName(name);
  const exact = orgs.filter((o) => normName(o.name) === n);
  if (exact.length === 1) return { org: exact[0] };
  const partial = orgs.filter((o) => normName(o.name).includes(n) || n.includes(normName(o.name)));
  if (partial.length === 1) return { org: partial[0] };
  return { choices: (partial.length ? partial : orgs).slice(0, 10).map((o) => o.name) };
}

export const getSupplierHistory = action('get-supplier-history', async (payload, context, asUser) => {
  const settings = await getSettings();
  let orgId;
  let orgName;
  const issueKey = issueKeyFrom(payload);
  if (payload.supplier) {
    if (!settings.serviceDeskId) return { error: 'Same Fault is not set up yet. A Jira admin can set it up in Jira settings, under Apps.' };
    const found = await findSupplier(payload.supplier, settings.serviceDeskId);
    if (!found.org) return { error: `No single supplier matches "${clip(payload.supplier, 60)}".`, suppliers: found.choices };
    orgId = String(found.org.id);
    orgName = found.org.name;
  } else if (issueKey) {
    const issue = await call(asUser, route`/rest/api/3/issue/${issueKey}?fields=summary&properties=${PROP}`);
    orgId = issue.properties?.[PROP]?.supplierOrgId;
    orgName = issue.properties?.[PROP]?.supplierName;
    if (!orgId) return { error: `${issueKey} has no supplier on record.` };
  } else {
    return { error: 'Which supplier? Give its name, or a SCAR key.' };
  }
  const issues = await search(`${settings.projectKey ? `project = "${settings.projectKey}" AND ` : ''}scarSupplier = "${orgId}" ORDER BY scarRaised DESC, created DESC`, {
    fields: ['summary', 'status'], properties: [PROP], max: 40, asUser,
  });
  const base = await siteUrl();
  const scars = issues.map((i) => {
    const s = i.properties?.[PROP] || {};
    const d = s.digest || {};
    return {
      key: i.key,
      raisedOn: s.raisedOn || '',
      summary: i.fields.summary,
      part: s.part || '',
      status: i.fields.status?.name,
      outcome: s.repeat?.key ? `accepted, then came back in ${s.repeat.key}` : s.state === 'closed' ? 'closed as effective' : s.state === 'watch_ended' ? 'accepted, no repeat during the watch' : s.state === 'watching' ? 'accepted, being watched' : 'open',
      rootCauses: (d.rootCauses || []).map((c) => ({ category: c.category, quote: c.quote })),
      fixes: (d.actions || []).map((a) => ({ type: a.type, quote: a.quote })),
      repeatAnswered: s.repeatAnswered ? 'This reply answered the earlier repeat with a process change none of the earlier fixes made.' : undefined,
      url: linkTo(base, i.key),
    };
  });
  // A SCAR the engineer accepted "didn't hold" if a later SCAR names the same part (the panel's history rule).
  for (const sc of scars) {
    if (sc.outcome === 'open') continue;
    const later = scars.filter((o) => o.key !== sc.key && o.raisedOn > sc.raisedOn && samePart(o.part, sc.part)).map((o) => o.key);
    if (later.length) sc.samePartFailedAgainIn = later.reverse();
  }
  // Patterns an engineer raises in a supplier review: the same cause again, training as the fix, repeats.
  const causeCounts = {};
  for (const sc of scars) for (const c of new Set(sc.rootCauses.map((x) => x.category))) causeCounts[c] = (causeCounts[c] || 0) + 1;
  // Grouped here, by the category on each quote, so an answer never files a quote under the wrong cause.
  const byCategory = {};
  for (const sc of scars) for (const c of sc.rootCauses) (byCategory[c.category] = byCategory[c.category] || []).push({ key: sc.key, quote: c.quote });
  const trainingOnly = scars.filter((sc) => sc.fixes.length && sc.fixes.every((f) => ['training', 'reminder_awareness'].includes(f.type))).map((sc) => sc.key);
  return {
    supplier: orgName,
    scarCount: scars.length,
    openCount: scars.filter((sc) => sc.outcome === 'open').length,
    rootCauseCounts: causeCounts,
    rootCausesByCategory: byCategory,
    fixedByTrainingOnly: trainingOnly,
    acceptedButFailedAgain: scars.filter((sc) => sc.samePartFailedAgainIn || sc.outcome.startsWith('accepted, then came back')).map((sc) => sc.key),
    scars,
    note: 'Root causes and fixes are the supplier\'s own words, quoted from each SCAR\'s latest review.',
  };
});

// ---------------------------------------------------------------- compare-supplier-reply

/** The agent's main job: this reply beside every earlier one that gave the same cause. Read only. */
export const compareSupplierReply = action('compare-supplier-reply', async (payload, context, asUser) => {
  const issueKey = issueKeyFrom(payload);
  if (!issueKey) return { error: 'Which request? Give its key, for example SQE-17, or open the request and ask again.' };
  const issue = await call(asUser, route`/rest/api/3/issue/${issueKey}?fields=summary,project,comment&properties=${PROP}`);
  const scar = issue.properties?.[PROP];
  if (!scar) return { issueKey, error: `${issueKey} is not a supplier corrective action request.` };
  const base = await siteUrl();
  const about = { issueKey, summary: issue.fields.summary, supplier: scar.supplierName || '', contact: scar.contactName || '', part: scar.part || '', url: linkTo(base, issueKey) };
  const review = await getReview(issue.id, scar.lastReviewSeq);
  if (!review) return { ...about, message: `No reply to compare yet. ${headline(scar, null)}` };
  const all = await supplierHistory(scar, issueKey, issue.fields.project?.key);
  // The history search runs as the app, so keep only the earlier SCARs this person can open.
  const seen = await Promise.all(all.map((h) => (asUser ? call(true, route`/rest/api/3/issue/${h.key}?fields=summary`).then(() => true).catch(() => false) : true)));
  const visible = new Set(all.filter((h, i) => seen[i]).map((h) => h.key));
  const hidden = all.length - visible.size;
  const findings = review.findings.map((f) => (f.earlier?.all ? { ...f, earlier: { ...f.earlier, all: f.earlier.all.filter((e) => visible.has(e.key)) } } : f));
  const canSuggest = scar.state === SUGGEST_STATE;
  return {
    ...about,
    ...compareReply({ issueKey, supplier: scar.supplierName, review: { ...review, findings }, history: all.filter((h) => visible.has(h.key)), replyText: supplierReplies(issue.fields.comment?.comments || []).pop()?.text }),
    ...(hidden ? { note: `${hidden} earlier SCAR${hidden === 1 ? '' : 's'} left out because you can't open ${hidden === 1 ? 'it' : 'them'}.` } : {}),
    // The texts, not a count: the agent's question has to add something the supplier isn't being asked already.
    otherQuestionsDrafted: review.findings.filter((f) => f.include && f.rule !== 'H1' && f.kind !== 'suggested').map((f) => f.question),
    alreadySuggested: review.findings.filter((f) => f.kind === 'suggested').map((f) => f.question),
    nextStep: canSuggest
      ? 'Draft one question that adds to alreadyDrafted and otherQuestionsDrafted instead of repeating them: take the exact failure in fullSentence and ask what will physically stop it on the machine, and from which date or lot. Show it, ask whether to save it, and call suggest-supplier-question only after a yes.'
      : headline(scar, review),
  };
});

// ---------------------------------------------------------------- suggest-supplier-question

/**
 * The only action that writes. It saves one question next to the drafted ones, unticked and marked as a suggestion.
 * Nothing is posted on the request and nothing reaches the supplier: the engineer decides in the panel.
 */
export const suggestSupplierQuestion = action('suggest-supplier-question', async (payload, context, asUser) => {
  const issueKey = issueKeyFrom(payload);
  if (!issueKey) return { error: 'Which request? Give its key, for example SQE-17.' };
  const issue = await call(asUser, route`/rest/api/3/issue/${issueKey}?fields=summary&properties=${PROP}`);
  const scar = issue.properties?.[PROP];
  if (!scar) return { error: `${issueKey} is not a supplier corrective action request.` };
  // The app stores the suggestion as itself, so check here that the person may edit this request, as the panel does.
  const perms = await call(asUser, route`/rest/api/3/mypermissions?issueKey=${issueKey}&permissions=EDIT_ISSUES`);
  if (!perms?.permissions?.EDIT_ISSUES?.havePermission) return { error: `You need permission to edit ${issueKey} to suggest a question on it.` };
  const review = await getReview(issue.id, scar.lastReviewSeq);
  if (scar.state !== SUGGEST_STATE || !review) return { saved: false, error: `${issueKey} has no questions waiting to be sent, so there is nothing to add to. ${headline(scar, review)}` };

  const checked = checkSuggestion(payload, review.findings);
  if (checked.error) return { saved: false, error: checked.error };
  let earlierKey = null;
  if (String(payload.earlierScarKey || '').trim()) {
    earlierKey = String(payload.earlierScarKey).trim().toUpperCase();
    if (!KEY_RE.test(earlierKey) || earlierKey === issueKey) return { saved: false, error: 'earlierScarKey must be the key of another SCAR from this supplier.' };
    // Read as the person, so a suggestion can't point at a request they can't see.
    const earlier = await call(asUser, route`/rest/api/3/issue/${earlierKey}?fields=summary&properties=${PROP}`);
    const theirs = earlier.properties?.[PROP]?.supplierOrgId;
    if (!theirs || theirs !== scar.supplierOrgId) return { saved: false, error: `${earlierKey} is not a SCAR from ${scar.supplierName || 'this supplier'}.` };
  }
  const by = asUser ? await myself(true).then((m) => m?.displayName || '').catch(() => '') : '';
  const finding = suggestionFinding({ ...checked, earlierKey, by, at: new Date().toISOString() });
  await saveSuggestion(issue.id, scar.lastReviewSeq, finding);
  if (scar.suggestRound !== (scar.round || 1)) await patchScar(issueKey, { suggestRound: scar.round || 1 });
  return {
    saved: true,
    issueKey,
    question: finding.question,
    status: 'Saved for the engineer to decide. It is unticked and has not been sent to the supplier.',
    whereToAct: `Open ${issueKey}, then Same Fault, then Suggested questions. Tick the question to include it, then use Send to supplier.`,
    url: linkTo(await siteUrl(), issueKey),
  };
});

// ---------------------------------------------------------------- check-8d-text

export const check8dText = action('check-8d-text', async (payload) => {
  const text = String(payload.replyText || '').trim();
  if (text.length < 80) return { error: 'Paste the full 8D or supplier reply text (a few sentences at least).' };
  if (text.length > 30000) return { error: 'That text is too long. Paste the 8D itself, up to about 30,000 characters.' };
  const problem = String(payload.problem || '').trim();
  const replies = [{ id: 'pasted', created: new Date().toISOString(), text }];
  const result = await extract({ scar: { key: 'pasted text', summary: 'Supplier 8D checked from Rovo', problem }, replies, previousQuestions: [], history: [] });
  const { data, dropped } = verifyQuotes(result.data, text, '', []);
  const r = applyRules(data, { attachments: [], attachmentsUnknown: true, firstReplyAt: null, previousQuestions: [], history: [] });
  const asked = r.findings.filter((f) => f.include);
  return {
    verdict: { ready: 'Covers every 8D step', needs_more: 'Missing or weak steps', waiting_for_rest: 'Partial: the rest is promised', acknowledged: 'Not an 8D or corrective action reply' }[r.verdict],
    findings: asked.map(findingOut),
    stillToCome: r.findings.filter((f) => f.pending).map((f) => ({ title: f.title, promisedBy: f.pending.date || f.pending.when || 'no date given' })),
    quotesDropped: dropped.length,
    note: 'Nothing was saved. Attachments and supplier history are not checked here; raise or open a SCAR for the full review.',
  };
});
