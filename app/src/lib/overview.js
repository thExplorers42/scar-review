// The SCAR list under Queues: turns issues (with their `scar` property) into rows, counts and the root-cause chart.
// Pure functions, so they are unit tested without Forge.
import { lozenge } from './view';
import { mainCause } from './causes';

const DAY = 86400000;
/** A supplier that has been silent for longer than this needs a nudge. Shared with the Rovo actions. */
export const LATE_AFTER_DAYS = 10;

export const ALL_STATES = ['reviewing', 'needs_more', 'waiting_for_rest', 'ready', 'awaiting_reply', 'watching', 'repeat_found', 'watch_ended', 'closed', 'error'];

const fmtDay = (iso) => new Date(`${String(iso).slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Which tab a SCAR belongs to, the engineer's next step, and how urgent it is (lower is sooner). */
export function nextStep(s, now = Date.now()) {
  const today = new Date(now).toISOString().slice(0, 10);
  switch (s.state) {
    case 'repeat_found': return { group: 'you', rank: 1, next: s.repeat?.key ? `Check repeat ${s.repeat.key}` : 'Check the repeat' };
    case 'error': return { group: 'you', rank: 2, next: 'Review again' };
    case 'ready': return { group: 'you', rank: 3, next: 'Accept the response' };
    case 'needs_more': return { group: 'you', rank: 4, next: `Send ${s.questions || 0} question${s.questions === 1 ? '' : 's'}` };
    case 'watch_ended': return { group: 'you', rank: 5, next: 'Close as effective' };
    case 'waiting_for_rest':
      if (s.promisedBy && s.promisedBy < today) return { group: 'you', rank: 6, next: `Chase: promised by ${fmtDay(s.promisedBy)}` };
      return { group: 'supplier', rank: 8, next: s.promisedBy ? `Rest due ${fmtDay(s.promisedBy)}` : 'Rest promised' };
    case 'awaiting_reply': {
      const since = s.lastSentAt || s.checklistSentAt || s.raisedAt;
      const days = since ? Math.floor((now - Date.parse(since)) / DAY) : 0;
      if (days > LATE_AFTER_DAYS) return { group: 'you', rank: 7, next: `Chase: no reply for ${days} days` };
      return { group: 'supplier', rank: 9, next: days > 0 ? `Waiting ${days} day${days === 1 ? '' : 's'}` : 'Sent today' };
    }
    case 'reviewing': return { group: 'supplier', rank: 7, next: 'Review running' };
    case 'watching': return { group: 'watching', rank: 10, next: s.watchUntil ? `Watch ends ${fmtDay(s.watchUntil)}` : 'Watching' };
    default: return { group: 'closed', rank: 11, next: s.closedAt ? `Closed ${fmtDay(s.closedAt)}` : 'Closed' };
  }
}

/** Issues from a search with the `scar` property -> { rows, counts, causes }. */
export function buildOverview(issues, now = Date.now()) {
  const rows = [];
  const tally = {};
  for (const i of issues || []) {
    const s = i.properties?.scar;
    if (!s?.state) continue;
    const l = lozenge(s);
    const raisedOn = s.raisedOn || String(i.fields?.created || '').slice(0, 10);
    const cause = mainCause(s.digest?.rootCauses);
    const supplier = s.supplierName || 'No supplier';
    rows.push({ key: i.key, summary: i.fields?.summary || '', supplier, part: s.part || '', raisedOn, cause, label: l.label, type: l.type, ...nextStep(s, now) });
    if (cause) tally[`${supplier}\n${cause}`] = (tally[`${supplier}\n${cause}`] || 0) + 1;
  }
  rows.sort((a, b) => a.rank - b.rank || b.raisedOn.localeCompare(a.raisedOn));
  const counts = { you: 0, supplier: 0, watching: 0, closed: 0 };
  rows.forEach((r) => { counts[r.group] += 1; });
  const causes = Object.entries(tally)
    .map(([k, count]) => { const [supplier, cause] = k.split('\n'); return { supplier, cause, count }; })
    .sort((a, b) => a.supplier.localeCompare(b.supplier) || a.cause.localeCompare(b.cause));
  return { rows, counts, causes };
}
