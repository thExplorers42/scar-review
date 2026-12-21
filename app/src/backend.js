// Event triggers, the review queue consumer and the daily effectiveness check.
import { Queue } from '@forge/events';
import { getComment, search, addComment } from './lib/jira';
import { classifyComment, intake, isScarIssue, isQuotaError, runReview, OPEN_STATES } from './lib/scar';
import { firstTimeSeen, getScar, getSettings, patchScar, saveSettings } from './lib/store';
import { seedRecords } from './lib/seed';

export const queue = new Queue({ key: 'scar-review' });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Pushes one job onto the review queue. Right after an app deploy the queue can answer 400 for a minute or two,
 * so retry a few times (about 17 seconds in all, inside a resolver's 25-second limit) before giving up.
 */
export async function pushJob(body, { delayInSeconds } = {}) {
  let lastError;
  for (const wait of [0, 2000, 5000, 10000]) {
    if (wait) await sleep(wait);
    try {
      return await queue.push({ body, ...(delayInSeconds ? { delayInSeconds } : {}) });
    } catch (e) {
      lastError = e;
      console.warn('queue push failed', body.kind, body.issueKey || '', e.message);
    }
  }
  throw lastError;
}

/** Marks the SCAR as being reviewed and queues the review. If the queue can't be reached, says so on the panel. */
export async function enqueueReview(issueKey, reason, extra = {}) {
  await patchScar(issueKey, { state: 'reviewing', reviewingSince: new Date().toISOString(), error: null });
  try {
    await pushJob({ kind: 'review', issueKey, reason, ...extra });
  } catch (e) {
    await patchScar(issueKey, { state: 'error', error: { at: new Date().toISOString(), message: "The review couldn't start because Jira's job queue didn't respond. Use Review again in a minute." } });
    throw e;
  }
}

/** avi:jira:created:issue — a new request in the configured project may be a SCAR. */
export async function onCreated(event) {
  const issueKey = event?.issue?.key;
  if (!issueKey) return;
  const settings = await getSettings();
  const projectKey = event.issue.fields?.project?.key || issueKey.split('-')[0];
  if (!settings.projectKey || projectKey !== settings.projectKey) return;
  if (!(await isScarIssue(issueKey, settings))) return;
  // Short delay: when a request is raised through the API, the description can land a moment after creation.
  try {
    await pushJob({ kind: 'intake', issueKey }, { delayInSeconds: 8 });
    console.log('intake queued', issueKey);
  } catch (e) {
    // Without intake the request never gets its panel, so do it here instead.
    console.warn('intake queue failed, running inline', issueKey, e.message);
    await intake(issueKey);
  }
}

/** avi:jira:commented:issue — a supplier reply on a SCAR starts a review. */
export async function onComment(event) {
  const issueKey = event?.issue?.key;
  const commentId = event?.comment?.id;
  if (!issueKey || !commentId || event.comment?.author?.accountType === 'app') return;
  const scar = await getScar(issueKey);
  if (!scar) return; // not a SCAR (intake sets the property)
  const comment = await getComment(issueKey, commentId);
  const kind = classifyComment(comment);
  if (!kind) return;
  if (!(await firstTimeSeen(commentId))) return;
  if (!OPEN_STATES.includes(scar.state)) {
    await patchScar(issueKey, { newReplyAfterDecision: { commentId, at: comment.created } });
    console.log('reply after decision; not auto-reviewed', issueKey, scar.state);
    return;
  }
  await enqueueReview(issueKey, `supplier reply (${kind.source})`, { commentId });
  console.log('review queued', JSON.stringify({ issueKey, commentId, source: kind.source }));
}

/** Queue consumer: runs intake or a full review. Errors land in the panel as a readable state. */
export async function reviewConsumer(event) {
  const { kind, issueKey, reason } = event.body || {};
  const t0 = Date.now();
  try {
    if (kind === 'intake') {
      await intake(issueKey);
    } else if (kind === 'seed') {
      const s = await getSettings();
      await seedRecords(s.demo?.suppliers || {});
    } else {
      await runReview(issueKey, { reason, force: Boolean(event.body?.force) });
    }
    console.log('consumer ok', kind, issueKey, `${Date.now() - t0}ms`);
  } catch (e) {
    const quota = isQuotaError(e);
    console.error('consumer failed', kind, issueKey, e.status || '', e.message);
    if (kind === 'seed') {
      await saveSettings({ demo: { ...(await getSettings()).demo, status: 'error', error: String(e.message).slice(0, 240) } });
    } else if (kind !== 'intake') {
      await patchScar(issueKey, {
        state: 'error',
        reviewingSince: null,
        error: { at: new Date().toISOString(), quota, message: quota ? 'The AI usage limit for this hour was reached. Try again in a few minutes.' : String(e.message).slice(0, 240) },
      });
    }
  }
}

/** Scheduled daily: watches that ended without a repeat are offered for closing. */
export async function dailyWatch() {
  const today = new Date().toISOString().slice(0, 10);
  const due = await search(`scarState = "watching" AND scarWatchUntil <= "${today}"`, { fields: ['summary'], properties: ['scar'], max: 100 });
  for (const i of due) {
    const s = i.properties?.scar || {};
    await patchScar(i.key, { state: 'watch_ended', watchEndedAt: new Date().toISOString() });
    try {
      await addComment(i.key, `Effectiveness watch ended: no repeat from this supplier for this part in ${s.watchDays || 90} days. You can close this SCAR as effective from the Supplier response review panel.`, { internal: true });
    } catch (e) {
      console.warn('watch note failed', i.key, e.message);
    }
  }
  console.log('daily watch', JSON.stringify({ checked: due.length, today }));
  return { checked: due.length, keys: due.map((i) => i.key), today };
}
