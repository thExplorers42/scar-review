// Drafted replies to the supplier. The app's own questions are fixed templates: nothing its model wrote is sent.
// A question suggested by someone's assistant is added only when the engineer ticks it (lib/suggest.js).
import { CHECKLIST } from './rules';

const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || 'there';

const fmt = (iso) => new Date(`${String(iso).slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function questionsDraft({ issueKey, contactName, findings, senderName }) {
  const asked = (findings || []).filter((f) => f.include);
  const lines = [`Hello ${firstName(contactName)},`, '', `Thank you for your reply on ${issueKey}. Before we can accept the corrective action, please answer the following:`, ''];
  asked.forEach((f, i) => lines.push(`${i + 1}. ${f.question}${f.askedBefore ? ' (We asked this before.)' : ''}`));
  lines.push('', 'You can simply reply to this email. Attachments are welcome.', '', 'Kind regards,', senderName || '');
  return lines.join('\n').trim();
}

export function acceptDraft({ issueKey, contactName, watchUntil, senderName }) {
  return [
    `Hello ${firstName(contactName)},`,
    '',
    `Thank you. We accept your corrective action for ${issueKey}.`,
    `We will watch for any repeat of this problem until ${fmt(watchUntil)} before closing it as effective. Please tell us at once if you see it again.`,
    '',
    'Kind regards,',
    senderName || '',
  ].join('\n').trim();
}

export function repeatDraft({ issueKey, contactName, repeatKey, repeatDate, senderName }) {
  return [
    `Hello ${firstName(contactName)},`,
    '',
    `The problem from ${issueKey} has come back: we raised ${repeatKey} on ${fmt(repeatDate)} for the same part, inside the period we agreed to watch.`,
    'Please review your root cause and corrective actions, tell us why they did not hold, and send an updated 8D.',
    '',
    'Kind regards,',
    senderName || '',
  ].join('\n').trim();
}

export function checklistComment({ problem } = {}) {
  const intro = problem ? ['The problem we found:', '', problem.trim(), ''] : [];
  return [
    ...intro,
    'To help us close this quickly, a complete reply covers:',
    '',
    ...CHECKLIST.map((c, i) => `${i + 1}. ${c.text}`),
    '',
    'You can reply to this email in your own words or attach your 8D form. If some parts need more time, tell us when to expect them.',
  ].join('\n');
}
