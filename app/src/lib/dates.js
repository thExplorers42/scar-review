// One way to write a day, used by the screens, the messages and the agent. A plain date ("2026-03-14") is that day
// everywhere. A Jira timestamp ("2026-12-21T16:47:00.000-0800") is shown as the day it is for the reader, not as the
// first ten characters, which follow the site's time zone.
const isPlain = (iso) => /^\d{4}-\d{2}-\d{2}$/.test(iso);
const write = (iso, month) => {
  if (!iso) return '';
  const s = String(iso);
  return new Date(isPlain(s) ? `${s}T00:00:00Z` : s).toLocaleDateString('en-GB', { day: 'numeric', month, year: 'numeric', ...(isPlain(s) ? { timeZone: 'UTC' } : {}) });
};
export const shortDay = (iso) => write(iso, 'short');
export const longDay = (iso) => write(iso, 'long');
/** The UTC calendar day of a timestamp, for storing and sorting. */
export const dayKey = (iso) => { const d = new Date(iso || NaN); return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10); };
