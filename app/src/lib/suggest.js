// Questions suggested by a person's own AI assistant (Rovo or any MCP client), kept for the engineer to decide on.
//
// This is the one thing an outside agent may write. A suggestion joins the drafted questions unticked and marked
// as a suggestion; it reaches the supplier only if the engineer ticks it and sends the message from the panel.

export const MAX_SUGGESTIONS = 5;
/** Suggestions make sense only while there are drafted questions waiting to be sent. */
export const SUGGEST_STATE = 'needs_more';

const squash = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const plain = (s) => squash(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** A short, stable ID from the wording, so the same question suggested twice is stored once. */
export function suggestionId(question) {
  let h = 5381;
  for (const ch of plain(question)) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0;
  return `S-${h.toString(36)}`;
}

/** Checks what the agent sent. Returns { error } or { question, reason }. */
export function checkSuggestion({ question, reason }, findings) {
  const q = squash(question);
  const why = squash(reason);
  if (q.length < 15) return { error: 'Give the full question to put to the supplier (at least 15 characters).' };
  if (q.length > 400) return { error: 'Keep the question under 400 characters, and ask one thing.' };
  if (why.length < 10) return { error: 'Say in one sentence why the engineer should ask this.' };
  if (why.length > 300) return { error: 'Keep the reason under 300 characters.' };
  const same = (findings || []).find((f) => plain(f.question) === plain(q));
  if (same) return { error: same.kind === 'suggested' ? 'That question has already been suggested.' : 'That question is already in the draft.' };
  if ((findings || []).filter((f) => f.kind === 'suggested').length >= MAX_SUGGESTIONS) return { error: `This SCAR already has ${MAX_SUGGESTIONS} suggested questions waiting for the engineer.` };
  return { question: q, reason: why };
}

/** The stored form: shaped like a finding, so the panel's tick box, message and sending work unchanged. */
export const suggestionFinding = ({ question, reason, earlierKey, by, at }) => ({
  id: suggestionId(question),
  rule: 'S1',
  kind: 'suggested',
  group: 'suggested',
  title: 'Suggested question',
  include: false,
  question,
  reason,
  earlierKey: earlierKey || null,
  suggestedBy: by || '',
  suggestedAt: at,
});

/** Adds stored suggestions to a review's findings, once each. */
export function withSuggestions(review, suggestions) {
  if (!review || !suggestions?.length) return review;
  const have = new Set((review.findings || []).map((f) => f.id));
  const extra = suggestions.filter((s) => s?.id && !have.has(s.id)).sort((a, b) => String(a.suggestedAt).localeCompare(String(b.suggestedAt)));
  return extra.length ? { ...review, findings: [...(review.findings || []), ...extra] } : review;
}
