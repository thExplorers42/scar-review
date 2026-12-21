// First-run tours: which screens each person has already been shown, in Forge storage under their account ID.
import { kvs } from '@forge/kvs';

export const TOUR_SCREENS = ['panel', 'overview', 'setup'];

/**
 * True the first time this person opens the screen. It is marked as seen straight away, so a tour that is skipped,
 * finished or simply left open never comes back by itself; "Take the tour" replays it.
 */
export async function openTour(accountId, screen) {
  if (!accountId || !TOUR_SCREENS.includes(screen)) return { show: false };
  const key = `tour:${accountId}`;
  const seen = (await kvs.get(key)) || {};
  if (seen[screen]) return { show: false };
  await kvs.set(key, { ...seen, [screen]: new Date().toISOString() });
  return { show: true };
}
