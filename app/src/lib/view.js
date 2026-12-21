// View models shared by the panel, the collapsed-panel lozenge and the Rovo/MCP actions.
import { checklistStatus } from './rules';
import { mainCause } from './causes';

const DAY = 86400000;
// Whole calendar days from today to the watch's last day (UTC), so a 90-day watch accepted today shows 90.
export const daysLeft = (until) => (until ? Math.round((Date.parse(`${String(until).slice(0, 10)}T00:00:00Z`) - Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`)) / DAY) : null);

/** Collapsed issue-context status. Types: default | inprogress | moved | new | removed | success. */
export function lozenge(scar) {
  if (!scar) return null;
  switch (scar.state) {
    case 'reviewing': return { label: 'Reviewing reply', type: 'inprogress' };
    case 'needs_more': return { label: `${scar.questions || 0} question${scar.questions === 1 ? '' : 's'} to send`, type: 'moved' };
    case 'waiting_for_rest': return { label: 'Rest promised', type: 'default' };
    case 'ready': return { label: 'Ready to decide', type: 'success' };
    case 'awaiting_reply': return { label: 'Waiting for supplier', type: 'default' };
    case 'watching': {
      const d = daysLeft(scar.watchUntil);
      return { label: d > 1 ? `Watching, ${d} days left` : d === 1 ? 'Watching, 1 day left' : 'Watch ends today', type: 'inprogress' };
    }
    case 'repeat_found': return { label: 'Repeat found', type: 'removed' };
    case 'watch_ended': return { label: 'Close as effective?', type: 'success' };
    case 'closed': return { label: 'Closed as effective', type: 'success' };
    case 'error': return { label: 'Review failed', type: 'removed' };
    default: return { label: 'SCAR', type: 'default' };
  }
}

const fmtDay = (iso) => (iso ? new Date(`${String(iso).slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '');

/** One line that says where the SCAR stands and what to do next. Used by the panel and by the Rovo actions. */
export function headline(scar, review) {
  const who = scar.supplierName || 'the supplier';
  const n = scar.questions || 0;
  switch (scar.state) {
    case 'reviewing': return `Reviewing the reply from ${who}…`;
    case 'needs_more': return `Not complete yet. Check the ${n === 1 ? 'question' : `${n} questions`} and send ${n === 1 ? 'it' : 'them'} to ${scar.contactName || who}.`;
    case 'waiting_for_rest': {
      const date = scar.promisedBy || (review?.pending || []).map((x) => x.pending?.date || x.date).filter(Boolean).sort()[0];
      return date ? `Containment received. The rest is promised by ${fmtDay(date)}.` : 'First reply received. The rest is still to come.';
    }
    case 'ready': return 'Complete: every 8D step is covered. Check it and accept.';
    case 'awaiting_reply': return scar.acknowledged ? `${who} acknowledged the request but sent no 8D content yet.` : `Waiting for a reply from ${who}.`;
    case 'watching': return `Accepted. Watching for a repeat until ${fmtDay(scar.watchUntil)}.`;
    case 'repeat_found': return `The problem came back: ${scar.repeat?.key} was raised on day ${scar.repeat?.day} of the ${scar.repeat?.of}-day watch.`;
    case 'watch_ended': return `No repeat in ${scar.watchDays || 90} days. Close it as effective.`;
    case 'closed': return 'Closed as effective.';
    case 'error': return "The review didn't finish.";
    default: return '';
  }
}

/** The SCAR's journey for the panel's progress tracker: one current step, the ones before it done. */
export function journey(state) {
  const steps = ['Reply', 'Review', 'Accept', 'Watch', 'Closed'];
  const at = { awaiting_reply: 0, waiting_for_rest: 0, reviewing: 1, needs_more: 1, error: 1, ready: 2, watching: 3, repeat_found: 3, watch_ended: 3, closed: 5 }[state] ?? 0;
  return steps.map((label, i) => ({ id: label.toLowerCase(), label, percentageComplete: i < at ? 100 : 0, status: i < at ? 'visited' : i === at ? 'current' : 'unvisited' }));
}

export function panelView({ issueKey, scar, review, history, me, status, settings }) {
  const findings = review?.findings || [];
  return {
    issueKey,
    isScar: true,
    status,
    me,
    watchDaysDefault: settings.watchDays,
    // Example data: one SCAR can insert its supplier's reply for rounds 1 and 2.
    exampleReply: Boolean(scar.exampleReply) && ['awaiting_reply', 'waiting_for_rest'].includes(scar.state) && (scar.round || 1) <= 2 ? scar.round || 1 : 0,
    scar: {
      state: scar.state,
      supplierName: scar.supplierName || '',
      contactName: scar.contactName || '',
      part: scar.part || '',
      lot: scar.lot || '',
      round: scar.round || 1,
      questions: scar.questions || 0,
      acknowledged: Boolean(scar.acknowledged),
      checklistSentAt: scar.checklistSentAt || null,
      lastReplyAt: scar.lastReplyAt || null,
      lastSentAt: scar.lastSentAt || null,
      acceptedAt: scar.acceptedAt || null,
      watchUntil: scar.watchUntil || null,
      watchDays: scar.watchDays || settings.watchDays,
      daysLeft: daysLeft(scar.watchUntil),
      repeat: scar.repeat || null,
      repeatOf: scar.repeatOf || null,
      closedAt: scar.closedAt || null,
      error: scar.error || null,
      newReplyAfterDecision: scar.newReplyAfterDecision || null,
      reviewingSince: scar.reviewingSince || null,
      promisedBy: scar.promisedBy || null,
    },
    headline: headline(scar, review),
    journey: journey(scar.state),
    lozenge: lozenge(scar),
    review: review
      ? {
          seq: review.seq,
          createdAt: review.createdAt,
          verdict: review.verdict,
          summary: review.summary,
          findings,
          pending: review.pending || [],
          counts: review.counts,
          draft: review.draft,
          basedOn: review.basedOn,
          llmMs: review.llmMs,
          totalMs: review.totalMs,
          model: review.model,
          droppedQuotes: (review.dropped || []).length,
          sent: review.sent || null,
        }
      : null,
    checklist: checklistStatus(findings).map((c) => ({ ...c, done: review ? c.done : false })),
    history: (history || []).map((h) => ({ key: h.key, created: h.created, summary: h.summary, outcome: h.outcome, cameBack: h.cameBack, part: h.part, cause: mainCause(h.rootCauses) })),
  };
}
