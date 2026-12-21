// View models shared by the panel, the collapsed-panel lozenge and the Rovo/MCP actions.
import { checklistStatus } from './rules';

const DAY = 86400000;
export const daysLeft = (until) => (until ? Math.ceil((Date.parse(`${until}T23:59:59Z`) - Date.now()) / DAY) : null);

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
      return { label: `Watching, ${Math.max(0, d)} days left`, type: 'inprogress' };
    }
    case 'repeat_found': return { label: 'Repeat found', type: 'removed' };
    case 'watch_ended': return { label: 'Close as effective?', type: 'success' };
    case 'closed': return { label: 'Closed as effective', type: 'success' };
    case 'error': return { label: 'Review failed', type: 'removed' };
    default: return { label: 'SCAR', type: 'default' };
  }
}

/** One-line headline for a state, used by the panel and by agents. */
export function headline(scar, review) {
  const who = scar.supplierName || 'the supplier';
  switch (scar.state) {
    case 'reviewing': return `Reviewing the reply from ${who}…`;
    case 'needs_more': return `Needs more from ${who}: ${scar.questions} question${scar.questions === 1 ? '' : 's'} drafted.`;
    case 'waiting_for_rest': {
      const p = (review?.pending || []).find((x) => x.date);
      return p ? `Containment received; the rest is promised by ${p.date}.` : 'Initial reply received; the rest is still to come.';
    }
    case 'ready': return 'Ready for your decision: no gaps found.';
    case 'awaiting_reply': return scar.acknowledged ? `${who} acknowledged the request; no corrective action content yet.` : `Waiting for ${who} to reply.`;
    case 'watching': return `Accepted. Watching for repeats until ${scar.watchUntil}.`;
    case 'repeat_found': return `Repeat found: ${scar.repeat?.key} was raised for the same part on day ${scar.repeat?.day} of ${scar.repeat?.of}.`;
    case 'watch_ended': return `No repeat in ${scar.watchDays || 90} days. Close as effective?`;
    case 'closed': return 'Closed as effective.';
    case 'error': return scar.error?.message || 'The review failed.';
    default: return '';
  }
}

export function panelView({ issueKey, scar, review, history, me, status, settings }) {
  const findings = review?.findings || [];
  return {
    issueKey,
    isScar: true,
    status,
    me,
    watchDaysDefault: settings.watchDays,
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
    },
    headline: headline(scar, review),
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
    history: (history || []).map((h) => ({ key: h.key, created: h.created, summary: h.summary, outcome: h.outcome, cameBack: h.cameBack, part: h.part })),
  };
}
