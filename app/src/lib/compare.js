// Lines a supplier's reply up with what the same supplier said before. Code does the matching and the counting, so an
// agent can say "third time" without having to count, and every line carries the supplier's own words.
import { CAUSE_LABEL } from './causes';
import { shortDay } from './dates';
import { clip, norm } from './text';

const PERMANENT = (a) => a.kind !== 'containment' && a.quote;
// Each fix comes back in its own quotation marks, joined with "and", so an agent can't merge two quotes into one the supplier never wrote.
const fixesOf = (actions) => (actions || []).filter(PERMANENT).slice(0, 3).map((a) => `“${a.quote}”`).join(' and ');
const HUMAN_FIX = new Set(['training', 'reminder_awareness']);
const onlyRetraining = (actions) => { const p = (actions || []).filter(PERMANENT); return p.length > 0 && p.every((a) => HUMAN_FIX.has(a.type)); };

/** The supplier's whole sentence around a quote, so an agent can ask about the exact failure without guessing the rest. */
export function sentenceAround(text, quote) {
  const q = norm(quote);
  if (!q) return '';
  const parts = String(text || '').split(/\n+|(?<=[.!?])\s+(?=[A-Z0-9])/).map((p) => p.trim());
  return clip(parts.find((p) => norm(p).includes(q)) || '', 400);
}

/**
 * @param review the latest review record, with findings and the extraction
 * @param history earlier SCARs of this supplier (scar.js supplierHistory), newest first
 * @returns a plain headline, one row per report with the same cause (oldest first, this reply last), and what to press on
 */
export function compareReply({ issueKey, supplier, review, history, replyText = '' }) {
  const repeat = (review.findings || []).find((f) => f.rule === 'H1');
  const now = review.extraction || {};
  const cause = (now.root_causes || []).find((c) => c.type === 'occurrence') || (now.root_causes || [])[0];
  const thisReply = { scar: issueKey, report: 'this reply', theyBlamed: repeat?.quote || cause?.quote || '', theirFix: fixesOf(now.actions) };
  const full = sentenceAround(replyText, thisReply.theyBlamed);
  if (full) thisReply.fullSentence = full;
  if (!repeat) {
    return {
      repeat: false,
      headline: history?.length ? 'No earlier report from this supplier gives the same root cause.' : 'This supplier has no earlier reports to compare with.',
      rootCauseNow: cause ? CAUSE_LABEL[cause.category] || CAUSE_LABEL.other : 'not given',
      reports: [thisReply],
    };
  }
  const byKey = new Map((history || []).map((h) => [h.key, h]));
  const earlier = (repeat.earlier?.all || [repeat.earlier]).filter(Boolean).map((e) => {
    const h = byKey.get(e.key) || {};
    return { scar: e.key, report: `earlier report, ${shortDay(e.date)}`, theyBlamed: e.quote, theirFix: fixesOf(h.actions), howItEnded: e.outcome, partFailedAgain: Boolean(h.cameBack), retrained: onlyRetraining(h.actions) };
  }).reverse();
  const answered = Boolean(repeat.resolved);
  const retrainedEachTime = earlier.length > 0 && earlier.every((e) => e.retrained);
  const strip = ({ retrained, ...e }) => e;
  return {
    repeat: true,
    // The supplier gave the same cause before but this time changes the process: context, not something to push back on.
    answeredThisTime: answered,
    headline: `${supplier || 'The supplier'}: ${repeat.title}.${retrainedEachTime ? ` ${earlier.length > 1 ? `The fix after each of the ${earlier.length} earlier reports` : 'The earlier fix'} was only retraining or reminders.` : ''}`,
    timesGiven: earlier.length + 1,
    reports: [...earlier.map(strip), thisReply],
    ...(answered ? { newFixThisTime: repeat.resolved.quote } : { alreadyDrafted: repeat.question }),
  };
}
