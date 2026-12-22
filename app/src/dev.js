// DEVELOPMENT ONLY web trigger for driving and inspecting the backend from the CLI (tools/dev, eval/run.py).
// Not in app/manifest.yml or the production build: tools/dev-deploy.sh adds it for a development deploy only,
// and every call must carry the X-Devtools-Key header matching the DEVTOOLS_KEY variable set for development.
import { kvs } from '@forge/kvs';
import { getScar, getSettings, saveSettings, getReview, patchScar } from './lib/store';
import { intake, runReview, supplierReplies } from './lib/scar';
import { addComment, getComments, getIssue, search } from './lib/jira';
import { queue, dailyWatch, pushJob } from './backend';
import { listScarsNeedingAttention, getScarReview, getSupplierHistory, check8dText } from './rovo';
import api, { route } from '@forge/api';

const ok = (body) => ({ statusCode: 200, headers: { 'Content-Type': ['application/json'] }, body: JSON.stringify(body) });

/** True when the caller sent the development key. Without DEVTOOLS_KEY set, nothing is allowed. */
function authorised(request) {
  const expected = process.env.DEVTOOLS_KEY;
  if (!expected) return false;
  const name = Object.keys(request.headers || {}).find((h) => h.toLowerCase() === 'x-devtools-key');
  return Boolean(name) && request.headers[name]?.[0] === expected;
}

export async function devtools(request) {
  if (!authorised(request)) return { statusCode: 403, headers: { 'Content-Type': ['text/plain'] }, body: 'forbidden' };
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
      case 'evalReply': {
        // Offline evaluation: the panel's pipeline (extract, verify quotes, rules) on one reply text; saves nothing.
        const { extract, verifyQuotes } = await import('./lib/extract');
        const { applyRules } = await import('./lib/rules');
        // One reply (text), or several in order (replies), as the panel reviews every supplier reply so far.
        const texts = Array.isArray(input.replies) && input.replies.length ? input.replies.map(String) : [String(input.text || '')];
        const text = texts.join('\n\n');
        const history = input.history || [];
        const replies = texts.map((t, i) => ({ id: `eval-${i + 1}`, created: new Date(Date.now() - (texts.length - 1 - i) * 86400000).toISOString(), text: t }));
        const llm = await extract({ scar: { key: input.caseId || 'EVAL', summary: input.summary || 'Evaluation case', problem: input.problem || '' }, replies, previousQuestions: input.previousQuestions || [], history });
        const histText = history.map((h) => [...(h.rootCauses || []).map((c) => c.quote), ...(h.actions || []).map((a) => a.quote)].join('\n')).join('\n');
        const { data, dropped } = verifyQuotes(llm.data, text, histText, history.map((h) => h.key));
        // Attachments in a case have no upload time: treat them as uploaded with the reply.
        const attachments = (input.attachments || []).map((a) => ({ created: replies[replies.length - 1].created, ...a }));
        const r = applyRules(data, { attachments, attachmentsUnknown: Boolean(input.attachmentsUnknown), firstReplyAt: replies[0].created, previousQuestions: input.previousQuestions || [], history });
        return ok({
          verdict: r.verdict,
          asked: r.findings.filter((f) => f.include).map((f) => f.rule),
          pending: r.findings.filter((f) => f.pending).map((f) => f.rule),
          findings: r.findings.map((f) => ({ rule: f.rule, title: f.title, quote: f.quote, include: f.include })),
          dropped,
          extraction: data,
          usage: llm.usage, ms: llm.ms, attempts: llm.attempts, problems: llm.problems || [],
          raw: input.withRaw ? llm.raw : undefined,
        });
      }
      case 'pdf': {
        const { readPdf } = await import('./lib/pdf');
        const { readAttachment } = await import('./lib/jira');
        return ok(await readPdf(await readAttachment(input.id, { asUser: false })));
      }
      case 'panelData': {
        // What the panel's getPanel resolver returns for an issue, computed as the app (for the local UI preview).
        const { panelView } = await import('./lib/view');
        const { supplierHistory, isScarIssue } = await import('./lib/scar');
        const { getStatusName } = await import('./lib/jira');
        const issue = await getIssue(key, 'summary,project');
        const settings = await getSettings();
        // scarPatch previews another state of the same SCAR without saving it.
        const saved = await getScar(key);
        const scar = saved && input.scarPatch ? { ...saved, ...input.scarPatch } : saved;
        if (!scar) return ok({ issueKey: key, isScar: false, couldBeScar: await isScarIssue(key, settings).catch(() => false), configured: Boolean(settings.projectKey) });
        const [review, history, status] = await Promise.all([
          getReview(issue.id, scar.lastReviewSeq),
          supplierHistory(scar, key, issue.fields.project.key, 6).catch(() => []),
          getStatusName(key).catch(() => ''),
        ]);
        return ok(panelView({ issueKey: key, scar, review, history, me: input.me || 'Sam Reyes', status, settings }));
      }
      case 'setupData': {
        // What the setup page's getSetup resolver returns, computed as the app (for the local UI preview).
        const s = await getSettings();
        const desks = await api.asApp().requestJira(route`/rest/servicedeskapi/servicedesk?limit=100`, { headers: { Accept: 'application/json' } }).then((r) => r.json());
        const rt = s.serviceDeskId && s.requestTypeId
          ? await api.asApp().requestJira(route`/rest/servicedeskapi/servicedesk/${s.serviceDeskId}/requesttype/${s.requestTypeId}`, { headers: { Accept: 'application/json' } }).then((r) => (r.ok ? r.json() : null))
          : null;
        return ok({
          settings: { ...s, demo: s.demo ? { status: s.demo.status, step: s.demo.step, created: s.demo.created || [], error: s.demo.error || null } : null },
          desks: (desks.values || []).map((d) => ({ id: String(d.id), projectKey: d.projectKey, projectName: d.projectName })),
          requestType: rt ? { id: String(rt.id), name: rt.name } : null,
          myEmailVisible: true,
        });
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
