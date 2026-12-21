// DEVELOPMENT ONLY web trigger for driving and inspecting the backend from the CLI. Removed before submission.
import { kvs } from '@forge/kvs';
import { getScar, getSettings, saveSettings, getReview, patchScar } from './lib/store';
import { intake, runReview, supplierReplies } from './lib/scar';
import { addComment, getComments, getIssue, search } from './lib/jira';
import { queue, dailyWatch, pushJob } from './backend';
import { listScarsNeedingAttention, getScarReview, getSupplierHistory, check8dText } from './rovo';
import api, { route } from '@forge/api';

const ok = (body) => ({ statusCode: 200, headers: { 'Content-Type': ['application/json'] }, body: JSON.stringify(body) });

export async function devtools(request) {
  let input = {};
  try { input = JSON.parse(request.body || '{}'); } catch { return ok({ error: 'bad json' }); }
  const { op, key } = input;
  try {
    switch (op) {
      case 'settings': return ok(input.patch ? await saveSettings(input.patch) : await getSettings());
      case 'scar': return ok(await getScar(key));
      case 'patchScar': return ok(await patchScar(key, input.patch || {}));
      case 'review': {
        const issue = await getIssue(key, 'summary');
        const scar = await getScar(key);
        return ok(await getReview(issue.id, input.seq || scar?.lastReviewSeq));
      }
      case 'replies': return ok(supplierReplies(await getComments(key)));
      case 'intake': return ok(await intake(key, { sendChecklist: input.sendChecklist }));
      case 'enqueue': await queue.push({ body: { kind: input.kind || 'review', issueKey: key, reason: 'dev', force: true } }); return ok({ queued: true });
      case 'runReview': return ok(await runReview(key, { reason: 'dev', force: true }));
      case 'search': return ok(await search(input.jql, { fields: input.fields || ['summary'], properties: input.properties || [], max: input.max || 20 }));
      case 'comment': return ok(await addComment(key, input.text, { internal: Boolean(input.internal) }));
      case 'seed': {
        // Same as the setup page's "Add demo data", minus the customer step (needs a user): pass the suppliers map.
        await saveSettings({ demo: { status: 'queued', step: 'Queued from devtools', suppliers: input.suppliers, created: [], at: new Date().toISOString() } });
        await pushJob({ kind: 'seed', at: Date.now() });
        return ok({ queued: true });
      }
      case 'rovo': {
        // Runs a Rovo action's logic as the app (no user here), e.g. {"op":"rovo","name":"get-scar-review","payload":{"issueKey":"SQE-17"}}
        const fns = { 'list-scars-needing-attention': listScarsNeedingAttention, 'get-scar-review': getScarReview, 'get-supplier-history': getSupplierHistory, 'check-8d-text': check8dText };
        if (!fns[input.name]) return ok({ error: `unknown action ${input.name}` });
        return ok(await fns[input.name](input.payload || {}, {}, false));
      }
      case 'push': await queue.push({ body: input.body }); return ok({ pushed: input.body });
      case 'dailyWatch': return ok(await dailyWatch({ dev: true }));
      case 'purgeDemo': {
        // Deletes only this project's issues labelled demo-data (the seeded ones).
        const s = await getSettings();
        const found = await search(`project = "${s.projectKey}" AND labels = "demo-data"`, { fields: ['summary'], max: 50 });
        const keys = (found.issues || found || []).map((i) => i.key);
        for (const k of keys) {
          const res = await api.asApp().requestJira(route`/rest/api/3/issue/${k}`, { method: 'DELETE' });
          if (!res.ok) return ok({ error: `delete ${k} failed ${res.status}`, deleted: keys.slice(0, keys.indexOf(k)) });
        }
        await saveSettings({ demo: null });
        return ok({ deleted: keys });
      }
      case 'kvsGet': return ok(await kvs.get(input.k));
      default: return ok({ error: `unknown op ${op}` });
    }
  } catch (e) {
    return ok({ error: e.message, status: e.status, body: e.body });
  }
}
