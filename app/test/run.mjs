// Local tests for the pure modules (no Forge runtime): node test/run.mjs
// Copies src/lib/*.js to a temp dir as ES modules with explicit extensions, stubbing Forge packages.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const lib = path.join(here, '..', 'src', 'lib');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'scar-test-'));
for (const f of fs.readdirSync(lib)) {
  let src = fs.readFileSync(path.join(lib, f), 'utf8');
  src = src.replace(/from '\.\/([a-z-]+)'/g, "from './$1.mjs'");
  src = src.replace(/from '@forge\/llm'/g, "from './stub-llm.mjs'").replace(/from '@forge\/kvs'/g, "from './stub-kvs.mjs'").replace(/from '@forge\/api'/g, "from './stub-api.mjs'").replace("from 'unpdf/pdfjs'", `from '${pathToFileURL(path.join(here, '..', 'node_modules', 'unpdf', 'dist', 'pdfjs.mjs')).href}'`);
  fs.writeFileSync(path.join(tmp, f.replace(/\.js$/, '.mjs')), src);
}
fs.writeFileSync(path.join(tmp, 'stub-llm.mjs'), 'export const chat = async () => { throw new Error("no llm in tests"); };');
fs.writeFileSync(path.join(tmp, 'stub-kvs.mjs'), 'const m = new Map(); export const kvs = { get: async (k) => m.get(k) ?? null, set: async (k, v) => { m.set(k, v); }, query: () => { let p = ""; const q = { where: (_, c) => { p = c; return q; }, limit: () => q, getMany: async () => ({ results: [...m].filter(([k]) => k.startsWith(p)).map(([key, value]) => ({ key, value })) }) }; return q; } }; export const WhereConditions = { beginsWith: (v) => v };');
fs.writeFileSync(path.join(tmp, 'stub-api.mjs'), 'export const route = (s, ...v) => s.raw.map((x, i) => x + (v[i] ?? "")).join(""); export default { asApp: () => ({}), asUser: () => ({}) };');

const imp = (m) => import(pathToFileURL(path.join(tmp, `${m}.mjs`)).href);
const { adfToText, textToAdf, quoteFound, norm, forwardedPart } = await imp('text');
const { unflatten, verifyQuotes, normalizeArgs } = await imp('extract');
const { applyRules } = await imp('rules');
const { questionsDraft } = await imp('draft');

let failed = 0;
const ok = (cond, msg) => { if (!cond) { failed++; console.log('FAIL', msg); } else console.log('ok  ', msg); };

// --- text
const doc = textToAdf('Hello\nworld\n\nSecond para');
ok(adfToText(doc) === 'Hello\nworld\n\nSecond para', 'ADF round trip');
ok(quoteFound('“isolated incident”', norm('We consider this an isolated incident and are confident')), 'curly quotes match');
ok(!quoteFound('a completely invented sentence', norm('We consider this an isolated incident')), 'invented quote rejected');
ok(quoteFound('the operator on the night shift ... before the sealer reached temperature', norm('the operator on the night shift did not follow WI-SEAL-04 and started the run before the sealer reached temperature')), 'ellipsis pieces in order');
const fwd = forwardedPart((await imp('demo')).goldenReply(1));
ok(fwd && fwd.startsWith('Hi,') && !fwd.includes('From:'), 'forwarded email body extracted');

// --- extraction -> rules, using a model-shaped flat payload
const reply = fwd;
const raw = {
  is_corrective_action_response: true,
  summary: 'Operator error; retrained.',
  containment_present: true,
  containment_quote: 'all remaining pouches from lot L26-1042 in our warehouse (2,400 pcs) were put on hold and 100% visually inspected',
  containment_supplier_stock: true, containment_supplier_stock_quote: 'in our warehouse (2,400 pcs) were put on hold',
  containment_in_transit: false, containment_in_transit_quote: '',
  containment_customer_stock: false, containment_customer_stock_quote: '',
  containment_quantities_present: true, containment_quantities_quote: '37 had seal defects and were scrapped',
  containment_clean_point_present: false, containment_clean_point_quote: '',
  root_causes: [{ type: 'occurrence', statement: 'Operator did not follow WI', quote: 'the operator on the night shift did not follow work instruction WI-SEAL-04', category: 'human_error', verification: 'not_stated', verification_quote: '', restates_problem: false }],
  actions: [
    { kind: 'containment', type: 'inspection_sorting', statement: 'sorted', quote: '100% visually inspected', owner_quote: '', due_date: '', due_quote: '', status: 'done' },
    { kind: 'corrective', type: 'training', statement: 'retrained', quote: 'the operator has been retrained on WI-SEAL-04', owner_quote: '', due_date: '', due_quote: '', status: 'done' },
  ],
  effectiveness_present: true, effectiveness_quote: 'are confident it will not happen again', effectiveness_method: 'statement_only',
  document_updates: [], read_across_present: false, read_across_quote: '', evidence_mentioned: [],
  isolated_claim_present: true, isolated_claim_quote: 'We consider this an isolated incident',
  promised: [], previous_questions: [], history_matches: [{ scar_key: 'SQE-9', kind: 'same_root_cause', explanation: 'x', current_quote: 'made up words', earlier_quote: 'x' }],
};
const { data, dropped } = verifyQuotes(unflatten(raw), reply, '', ['SQE-1']);
ok(data.containment.present && data.containment.supplier_stock.covered && !data.containment.in_transit.covered, 'containment unflattened and verified');
ok(dropped.some((d) => d.where.startsWith('history_matches')), 'unverifiable history match dropped');
const history = [{ key: 'SQE-1', created: '2026-03-14', outcome: 'closed as effective', cameBack: true, rootCauses: [{ type: 'occurrence', category: 'human_error', quote: 'operator set the sealer temperature too low' }], actions: [{ kind: 'corrective', type: 'training', quote: 'operator retrained on sealer set-up' }] }];
const r = applyRules(data, { attachments: [], firstReplyAt: '2026-12-21T09:00:00Z', previousQuestions: [], history });
const rules = r.findings.map((f) => f.rule);
console.log('     rules:', rules.join(' '));
for (const want of ['H1', 'H2', 'C2', 'C3', 'Q6', 'C5', 'C8', 'C9', 'C10']) ok(rules.includes(want), `rule ${want} fires`);
for (const not of ['C1', 'C4', 'C6', 'C7', 'C11', 'Q5']) ok(!rules.includes(not), `rule ${not} does not fire`);
ok(!rules.includes('Q1') && !rules.includes('Q4'), 'operator-error and training questions folded into the history findings');
const first = applyRules(data, { attachments: [], firstReplyAt: '2026-12-21T09:00:00Z', previousQuestions: [], history: [] });
ok(['Q1', 'Q4'].every((x) => first.findings.some((f) => f.rule === x)), 'without history, operator error and training are asked directly');
ok(!first.findings.some((f) => /\.”\./.test(f.question)), 'no doubled full stop after a quote');
ok(r.verdict === 'needs_more', 'verdict needs_more');
ok(r.findings[0].group === 'history', 'history first');
const h2 = r.findings.find((f) => f.rule === 'H2');
ok(/didn't hold/.test(h2.title), 'H2 says the fix did not hold');
// a repeat across two earlier SCARs quotes both of them, newest first
const twoEarlier = [...history, { key: 'SQE-0', created: '2025-11-04', outcome: 'closed as effective', cameBack: true, rootCauses: [{ type: 'occurrence', category: 'human_error', quote: 'operator skipped the warm-up' }], actions: [{ kind: 'corrective', type: 'training', quote: 'operator retrained' }] }];
const h1all = applyRules(data, { attachments: [], history: twoEarlier }).findings.find((f) => f.rule === 'H1');
ok(h1all.earlier.all.map((e) => e.key).join(',') === 'SQE-1,SQE-0' && h1all.earlier.all.every((e) => e.quote), 'H1 carries every earlier quote, newest first');
ok(/third time/.test(h1all.title), 'two earlier operator errors make this the third time');

// promised items become pending, not questions
const p = verifyQuotes(unflatten({ ...raw, root_causes: [], actions: [], effectiveness_present: false, effectiveness_quote: '', isolated_claim_present: false, history_matches: [], promised: [{ element: 'full_8d', date: '2027-01-15', quote: 'Best regards' }] }), reply).data;
const rp = applyRules(p, { history: [] });
ok(rp.findings.filter((f) => f.pending).length >= 4 && !rp.findings.some((f) => ['C4', 'C5', 'C6'].includes(f.rule) && f.include), 'promised 8D makes D4-D7 pending');
// interim inspection while the 8D is promised: Q5 waits instead of asking
const pi = verifyQuotes(unflatten({ ...raw, root_causes: [], actions: [{ kind: 'corrective', type: 'inspection_sorting', statement: 'tested', quote: '100% visually inspected', owner_quote: '', due_date: '', due_quote: '', status: 'done' }], effectiveness_present: false, effectiveness_quote: '', isolated_claim_present: false, history_matches: [], promised: [{ element: 'full_8d', date: '2027-01-15', quote: 'Best regards' }] }), reply).data;
const rpi = applyRules(pi, { history: [] });
const q5 = rpi.findings.find((f) => f.rule === 'Q5');
ok(q5 && !q5.include && q5.pending, 'interim inspection with promised 8D is pending, not asked');
const rni = applyRules({ ...pi, promised: [] }, { history: [] });
ok(rni.findings.some((f) => f.rule === 'Q5' && f.include), 'inspection-only fix without a promise is asked');
const pu = applyRules({ ...pi, promised: [{ element: 'full_8d', date: '2027-01-15', quote: 'x' }, { element: 'root_cause', date: '', quote: 'y' }] }, { history: [] });
ok(!pu.findings.some((f) => f.rule === 'P2'), 'undated promise covered by a dated full 8D');
const pu2 = applyRules({ ...pi, promised: [{ element: 'root_cause', date: '', quote: 'y' }] }, { history: [] });
ok(pu2.findings.some((f) => f.rule === 'P2'), 'undated promise alone asks for a date');
const pp = applyRules({ ...pi, promised: [{ element: 'effectiveness', date: '', quote: 'peel-test results for the next 10 lots will be sent with each delivery.' }] }, { history: [] });
ok(!pp.findings.some((f) => f.rule === 'P2'), 'promise paced by lots or deliveries is not undated');
ok(pp.pending.some((x) => x.when === 'next 10 lots'), 'paced promise keeps its schedule: ' + JSON.stringify(pp.pending.map((x) => x.when)));
const na = normalizeArgs({ containment_present: true, root_causes: '[{"type":"occurrence","quote":"x"}]', actions: { 0: { kind: 'corrective' } }, promised: null });
ok(Array.isArray(na.args.root_causes) && na.args.root_causes.length === 1 && na.args.actions.length === 1 && na.args.promised.length === 0 && !na.problems.length, 'normalizeArgs repairs stringified and keyed arrays');
ok(normalizeArgs({ root_causes: [], '<parameter name="x">': 'y' }).problems.length === 1, 'normalizeArgs flags keys outside the schema');
ok(normalizeArgs({ is_corrective_action_response: true, effectiveness_present: true, root_causes: [], actions: [] }).problems.length === 1, 'normalizeArgs flags later sections with no causes or actions');
// The exact call the model returned for the imported SCAR SQE-20 on the demo site, twice in a row: lists written as
// XML-style items, with later items leaked to top-level keys "1", "2", "3".
const xmlCall = JSON.parse(fs.readFileSync(path.join(here, 'fixtures', 'xml-list-call.json'), 'utf8'));
const xn = normalizeArgs(xmlCall);
ok(xn.args.root_causes.length === 1 && xn.args.root_causes[0].category === 'human_error', 'XML-style list: the operator-error root cause is recovered');
ok(xn.args.history_matches.length === 2 && xn.args.history_matches.every((m) => m.scar_key === 'SQE-19'), 'XML-style list: both history matches recovered, the leaked one filed by its fields');
ok(xn.args.actions.length === 3 && xn.args.actions.map((a) => a.type).join() === 'inspection_sorting,training,reminder_awareness', 'XML-style list: leaked actions filed under actions: ' + xn.args.actions.map((a) => a.type).join());
ok(!Object.keys(xn.args).some((k) => /^\d+$/.test(k)) && xn.problems.some((x) => /XML-style/.test(x)) && xn.problems.some((x) => /outside its list/.test(x)), 'XML-style list: reported as a problem so the call is retried, and no numbered keys left');
ok(normalizeArgs({ root_causes: '\n<parameter name="0">not json' }).args.root_causes.length === 0, 'XML-style list with an unreadable item gives an empty list, not a crash');
const du = applyRules({ ...pi, promised: [], actions: [{ kind: 'corrective', type: 'document_update', statement: 'docs', quote: 'We update the control plan (rev K)', owner_quote: '', due_date: '', due_quote: '', status: 'unclear' }] }, { history: [] });
ok(!du.findings.some((f) => f.rule === 'C7'), 'a document update is not asked for an owner and date (C9 covers documents)');
const { pacedBy } = await imp('rules');
ok(pacedBy('we will measure 5 parts per lot and send the results') === 'per lot' && pacedBy('salt-spray tests on the next 6 lots will be sent with the shipments') === 'next 6 lots' && pacedBy('we will send the root cause soon') === '', 'pacedBy matches lots and deliveries only');
// a model-found match on operator error still reads as a repeat of operator error
const hm = applyRules({ ...data, history_matches: [{ scar_key: 'SQE-1', kind: 'same_root_cause', current_quote: data.root_causes[0].quote, earlier_quote: 'operator set the sealer temperature too low' }] }, { history });
ok(/Operator error for the second time/.test(hm.findings.find((f) => f.rule === 'H1').title), 'model match on operator error titled as a repeat');
const ev = { ...data, evidence_mentioned: [{ what: 'pull-test data', quote: 'x' }] };
ok(applyRules(ev, { attachments: [], history: [] }).findings.some((f) => f.rule === 'C11'), 'evidence mentioned without attachment is asked');
ok(!applyRules(ev, { attachments: [], attachmentsUnknown: true, history: [] }).findings.some((f) => f.rule === 'C11'), 'no attachment finding when attachments cannot be seen');

// a complete reply is ready
const good = verifyQuotes(unflatten({ ...raw,
  containment_in_transit: true, containment_in_transit_quote: 'put on hold', containment_customer_stock: true, containment_customer_stock_quote: 'put on hold',
  containment_clean_point_present: true, containment_clean_point_quote: '37 had seal defects',
  root_causes: [
    { type: 'occurrence', statement: 'warm-up interlock missing', quote: 'started the run before the sealer reached temperature', category: 'machine_equipment', verification: 'verified_with_evidence', verification_quote: 'started the run before the sealer reached temperature', restates_problem: false },
    { type: 'escape', statement: 'visual check missed', quote: 'which caused an incomplete seal on part of the lot', category: 'measurement_inspection', verification: 'verified_with_evidence', verification_quote: 'which caused an incomplete seal', restates_problem: false }],
  actions: [{ kind: 'corrective', type: 'error_proofing', statement: 'interlock', quote: 'reminded of the warm-up requirement', owner_quote: 'Dana Whitfield', due_date: '2027-01-10', due_quote: 'at the shift briefing on', status: 'planned' }],
  effectiveness_method: 'data_after_change', document_updates: [{ document: 'work_instruction', quote: 'work instruction WI-SEAL-04' }], read_across_present: true, read_across_quote: 'all sealing operators',
  isolated_claim_present: false, isolated_claim_quote: '', history_matches: [] }), reply).data;
const rg = applyRules(good, { history: [] });
ok(rg.verdict === 'ready', `complete reply is ready (got ${rg.verdict}: ${rg.findings.map((f) => f.rule).join(' ')})`);
// an updated 8D that keeps the old retraining but adds an interlock has answered "what will change this time?"
const keptTraining = { ...good, actions: [...good.actions, { kind: 'corrective', type: 'training', statement: 'retrained', quote: 'reminded of the warm-up requirement', owner_quote: '', due_date: '', due_quote: '', status: 'done' }],
  history_matches: [{ scar_key: 'SQE-1', kind: 'same_fix', current_quote: 'reminded of the warm-up requirement', earlier_quote: 'operator retrained on sealer set-up' }] };
ok(!applyRules(keptTraining, { history }).findings.some((f) => f.rule === 'H2'), 'same-fix match dropped when the reply adds a process change');
const onlyTraining = { ...keptTraining, actions: keptTraining.actions.filter((a) => a.type === 'training') };
ok(applyRules(onlyTraining, { history }).findings.some((f) => f.rule === 'H2'), 'same-fix match kept when the fix is training again');

// The golden journey's round 2, from the live review: the model links the supplier's new systemic cause to both earlier
// operator-error SCARs, but the reply no longer blames the operator and adds an interlock (the earlier ones only retrained).
// The repeat is then answered: kept as context with the new fix quoted, not asked again, and the reply is ready.
const g2 = JSON.parse(fs.readFileSync(path.join(here, 'fixtures', 'golden-round2.json'), 'utf8'));
const r2 = applyRules(g2.extraction, { attachments: [{ filename: 'PFMEA-rev-F.pdf', created: '2099-01-01T00:00:00Z' }], firstReplyAt: '2026-12-21T08:00:00Z', previousQuestions: g2.previousQuestions, history: g2.history });
const h1r = r2.findings.find((f) => f.rule === 'H1');
ok(r2.verdict === 'ready' && r2.counts.asked === 0, `golden round 2 is ready to decide (got ${r2.verdict}, ${r2.findings.filter((f) => f.include).map((f) => f.rule).join(',') || 'nothing'} asked)`);
ok(h1r && !h1r.include && h1r.resolved && /interlock/.test(h1r.resolved.quote) && h1r.resolved.priorFix === 'retraining', 'answered repeat kept as context with the new fix quoted');
ok(h1r && h1r.title === 'Repeat of 2 earlier SCARs, error-proofed this time' && h1r.earlier.all.length === 2, 'answered repeat names both earlier SCARs');
// Same reply, but still blaming the operator: the repeat stays a question even with the interlock.
const blame = { ...g2.extraction, root_causes: [{ type: 'occurrence', category: 'human_error', verification: 'not_stated', quote: 'the warm-up and recipe checks depend on the operator remembering them' }] };
const rb = applyRules(blame, { attachments: [{ filename: 'x.pdf', created: '2099-01-01T00:00:00Z' }], firstReplyAt: '2026-12-21T08:00:00Z', previousQuestions: [], history: g2.history });
ok(rb.findings.some((f) => f.rule === 'H1' && f.include && /third time/.test(f.title)), 'operator blamed again: the repeat is still asked');
// Same reply, but the earlier SCARs had already been error-proofed: nothing new this time, so it is asked.
const proofedBefore = g2.history.map((h) => ({ ...h, actions: [...h.actions, { kind: 'corrective', type: 'error_proofing', quote: 'x' }, { kind: 'corrective', type: 'process_change', quote: 'y' }] }));
const rp2 = applyRules(g2.extraction, { attachments: [{ filename: 'x.pdf', created: '2099-01-01T00:00:00Z' }], firstReplyAt: '2026-12-21T08:00:00Z', previousQuestions: [], history: proofedBefore });
ok(rp2.findings.some((f) => f.rule === 'H1' && f.include && !f.resolved), 'same kind of fix as before: the repeat is still asked');

const draft = questionsDraft({ issueKey: 'SQE-3', contactName: 'Dana Whitfield', findings: r.findings, senderName: 'Sam' });
ok(draft.startsWith('Hello Dana,') && /\n1\. /.test(draft) && draft.endsWith('Sam'), 'draft has greeting, numbered questions and sign-off');

// Demo replies are dated from the day they are used, never from when the demo was written.
{
  const { dayText, goldenReply, goldenDocuments, LIVE, IMPORTED, SUPPLIERS, describe } = await imp('demo');
  const jan = Date.UTC(2027, 0, 15, 10);
  ok(dayText(0, jan) === '15 January 2027' && dayText(-15, jan) === '31 December 2026', 'dayText writes dates as a supplier would');
  const r1 = goldenReply(1, { now: jan });
  const r2 = goldenReply(2, { now: jan, earlierKeys: ['ABC-3', 'ABC-4'] });
  ok(r1.includes('14 January 2027') && r1.includes('Forwarded message'), 'golden round 1 is a forwarded email dated from today');
  ok(r2.includes('behind ABC-3, ABC-4 and this case') && r2.includes('validated on 15 January 2027'), 'golden round 2 names the real earlier keys and today');
  const all = [r1, r2, ...goldenDocuments(jan).map((f) => f.content), ...LIVE.map((s) => describe(s, jan) + (s.reply ? s.reply((o) => dayText(o, jan)) : '') + (s.attachments ? s.attachments((o) => dayText(o, jan)).map((a) => a.content).join('') : ''))].join('\n');
  ok(!/demo|fictional|synthetic|sample data|openFDA/i.test(all + IMPORTED.map((x) => describe(x) + x.reply).join('') + SUPPLIERS.map((x) => x.name).join('')), 'example records read like ordinary records');
  ok(!/December 2026|2026 at|\$\{/.test(all.replace('31 December 2026', '')) && /by 9 February 2027/.test(all), 'no demo text keeps a fixed 2026 date; the promise stays ahead');
}

// Seeded demo reviews come from stored extractions: on any day, every quote is still found and each SCAR lands in its state.
{
  const { storedReview, IMPORTED, LIVE, dayText } = await imp('demo');
  const jan = Date.UTC(2027, 0, 20, 9);
  const at = new Date(jan).toISOString();
  const check = (id, text, attachments, want) => {
    const s = storedReview(id, jan);
    const { data, dropped } = verifyQuotes(s.data, text, '', []);
    const r = applyRules(data, { attachments, firstReplyAt: at, previousQuestions: [], history: [] });
    ok(s && dropped.length === 0 && r.verdict === want && !JSON.stringify(s.data).includes('{{'), `stored demo review ${id}: ${want} (got ${r.verdict}, ${dropped.length} dropped)`);
  };
  IMPORTED.forEach((it, i) => check(`imported-${i}`, it.reply, [], i === 2 ? 'ready' : 'needs_more'));
  const k = LIVE.find((x) => x.supplier === 'kestrel');
  const b = LIVE.find((x) => x.supplier === 'brightwater');
  const d = (o) => dayText(o, jan);
  check('live-kestrel', k.reply(d), k.attachments(d).map((a) => ({ filename: a.filename, created: at, mimeType: a.type })), 'ready');
  check('live-brightwater', b.reply(d), [], 'waiting_for_rest');
}

// The SCAR list: groups, next steps, urgency order and the root-cause counts behind the chart.
{
  const { buildOverview, nextStep } = await imp('overview');
  const { journey } = await imp('view');
  const now = Date.UTC(2027, 0, 20, 9);
  const mk = (key, scar) => ({ key, fields: { summary: key, created: '2027-01-01T00:00:00Z' }, properties: { scar } });
  const cause = (category) => ({ rootCauses: [{ type: 'escape', category: 'measurement_inspection' }, { type: 'occurrence', category }] });
  const o = buildOverview([
    mk('A-1', { state: 'closed', supplierName: 'Calder', digest: cause('human_error'), closedAt: '2026-06-30T00:00:00Z' }),
    mk('A-2', { state: 'needs_more', questions: 1, supplierName: 'Calder', digest: cause('human_error') }),
    mk('A-3', { state: 'repeat_found', repeat: { key: 'A-9' }, supplierName: 'Kestrel', digest: cause('machine_equipment') }),
    mk('A-4', { state: 'awaiting_reply', raisedAt: '2027-01-18T09:00:00Z' }),
    { key: 'B-1', fields: {}, properties: {} },
  ], now);
  ok(o.rows.map((r) => r.key).join() === 'A-3,A-2,A-4,A-1', 'overview: most urgent first, issues without a SCAR left out');
  ok(o.counts.you === 2 && o.counts.supplier === 1 && o.counts.closed === 1, 'overview: counts by group');
  ok(JSON.stringify(o.causes[0]) === JSON.stringify({ supplier: 'Calder', cause: 'Operator error', count: 2 }) && o.causes.length === 2, 'overview: counts the occurrence cause per supplier');
  ok(o.rows[1].next === 'Send 1 question' && o.rows[2].next === 'Waiting 2 days', 'overview: next step in plain words');
  ok(nextStep({ state: 'awaiting_reply', lastSentAt: '2027-01-02T09:00:00Z' }, now).group === 'you' && nextStep({ state: 'waiting_for_rest', promisedBy: '2027-01-19' }, now).group === 'you' && nextStep({ state: 'waiting_for_rest', promisedBy: '2027-01-20' }, now).group === 'supplier', 'overview: a silent supplier or a missed date needs the engineer');
  ok(journey('ready').map((x) => x.status).join() === 'visited,visited,current,unvisited,unvisited' && journey('closed').map((x) => x.status).join() === 'visited,visited,visited,visited,current', 'progress steps follow the state');
}

// The agent's comparison of a reply with the supplier's earlier reports.
{
  const { compareReply } = await imp('compare');
  const train = (quote) => ({ kind: 'corrective', type: 'training', quote });
  const history = [
    { key: 'SQE-2', cameBack: true, actions: [{ kind: 'containment', type: 'other', quote: 'sorted stock' }, train('the setter has been retrained')] },
    { key: 'SQE-1', cameBack: true, actions: [train('the operator was retrained')] },
  ];
  const all = [{ key: 'SQE-2', quote: 'operator error', date: '2026-03-14', outcome: 'closed as effective' }, { key: 'SQE-1', quote: 'did not follow the instruction', date: '2025-11-04', outcome: 'closed as effective' }];
  const h1 = { rule: 'H1', title: 'Operator error for the third time', quote: 'the operator did not follow WI-4', question: 'What will change?', earlier: { ...all[0], all } };
  const extraction = { root_causes: [{ type: 'occurrence', category: 'human_error', quote: 'x' }], actions: [train('the operator has been retrained')] };
  const c = compareReply({ issueKey: 'SQE-3', supplier: 'Calder', review: { findings: [h1], extraction }, history });
  ok(c.repeat && c.timesGiven === 3 && /^Calder: Operator error for the third time\./.test(c.headline), 'compare: says how many times, plainly');
  ok(/each of the 2 earlier reports was only retraining/.test(c.headline), 'compare: says every earlier fix was retraining');
  ok(c.reports.map((r) => r.scar).join() === 'SQE-1,SQE-2,SQE-3' && c.reports[1].theirFix === '“the setter has been retrained”', 'compare: oldest first, this reply last, fixes without containment');
  const dates = await imp('dates');
  ok(dates.longDay('2026-03-14') === '14 March 2026' && dates.dayKey('2026-12-21T16:47:00.000-0800') === '2026-12-22', 'dates: plain dates stay put, timestamps use the real day');
  const { sentenceAround } = await imp('compare');
  ok(sentenceAround('Hi,\nRoot cause: the operator skipped WI-4 and started cold. We are sorry.', 'the operator skipped WI-4') === 'Root cause: the operator skipped WI-4 and started cold.', 'compare: whole sentence around the quote');
  ok(sentenceAround('Nothing here.', 'the operator skipped WI-4') === '', 'compare: no sentence when the quote is not there');
  const answered = compareReply({ issueKey: 'SQE-3', supplier: 'Calder', review: { findings: [{ ...h1, resolved: { quote: 'an interlock now stops the sealer' } }], extraction }, history });
  ok(answered.answeredThisTime && /interlock/.test(answered.newFixThisTime) && !answered.alreadyDrafted, 'compare: a new kind of fix is not pushed back on');
  ok(compareReply({ issueKey: 'SQE-3', review: { findings: [], extraction }, history: [] }).repeat === false, 'compare: no history, no repeat');
}

// Questions suggested by an outside assistant.
{
  const { checkSuggestion, suggestionFinding, withSuggestions, suggestionId } = await imp('suggest');
  const store = await imp('store');
  const drafted = { id: 'C1', kind: 'missing', include: true, group: 'cause', question: 'Why was the defect made?' };
  const review = { seq: 1, findings: [drafted] };
  const good = { question: 'What stops the setter from choosing the wrong sealing recipe?', reason: 'SQE-2 gave the same cause and only retrained the setter.' };
  const at = '2026-12-22T00:00:00.000Z';
  ok(!checkSuggestion(good, review.findings).error, 'suggest: a full question with a reason is accepted');
  ok([{ ...good, question: 'Why?' }, { ...good, question: 'x'.repeat(401) }, { question: good.question }].every((x) => checkSuggestion(x, []).error), 'suggest: too short, too long or without a reason is refused');
  ok(/already in the draft/.test(checkSuggestion({ ...good, question: ' why was the DEFECT  made? ' }, review.findings).error || ''), 'suggest: a drafted question is refused');
  const s1 = suggestionFinding({ ...good, earlierKey: 'SQE-2', by: 'Sam', at });
  ok(s1.include === false && s1.kind === 'suggested', 'suggest: saved unticked');
  ok(suggestionId('What  now, then?') === suggestionId('what now then'), 'suggest: same wording gives the same id');
  const merged = withSuggestions(review, [s1]);
  ok(merged.findings.length === 2 && withSuggestions(merged, [s1]).findings.length === 2, 'suggest: merged into the review once');
  ok(/already been suggested/.test(checkSuggestion(good, merged.findings).error || ''), 'suggest: the same suggestion twice is refused');
  const five = [1, 2, 3, 4, 5].map((n) => suggestionFinding({ ...good, question: `Suggested question number ${n}?`, at }));
  ok(checkSuggestion(good, five).error, 'suggest: at most five wait at once');
  ok(!questionsDraft({ issueKey: 'SQE-1', findings: merged.findings }).includes(good.question), 'suggest: not in the message until ticked');
  ok(questionsDraft({ issueKey: 'SQE-1', findings: merged.findings.map((f) => ({ ...f, include: true })) }).includes(good.question), 'suggest: in the message once ticked');
  await store.saveReview('9', 1, review);
  await Promise.all(five.map((f) => store.saveSuggestion('9', 1, f)));
  ok((await store.getReview('9', 1)).findings.length === 6, 'suggest: several saved at once all survive');
  await store.saveReview('9', 11, review);
  ok((await store.getReview('9', 11)).findings.length === 1, 'suggest: reviews 1 and 11 are not mixed up');
}

// The 8D that arrives as a PDF.
{
  const { readPdf } = await imp('pdf');
  const prop = await readPdf(fs.readFileSync(path.join(here, '../../submission/shoot-props/8D_L26-1042_final_FINAL.pdf')));
  ok(/^D4 Root cause The operator on the night shift did not follow work instruction WI-SEAL-04\.$/m.test(prop.text || ''), 'pdf: a table row stays on one line, label first');
  ok(prop.pages === 1 && !prop.cut, 'pdf: page count');
  const blank = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>';
  ok(/looks like a scan/.test((await readPdf(Buffer.from(blank))).error || ''), 'pdf: no text is called a scan');
  ok(/can't be opened/.test((await readPdf(Buffer.from('hello'))).error || ''), 'pdf: a broken file is explained');
}

// The tour opens once per person and screen.
{
  const { openTour } = await imp('tour');
  ok((await openTour('acc', 'panel')).show && !(await openTour('acc', 'panel')).show && (await openTour('acc', 'overview')).show, 'tour: shown once per screen');
  ok(!(await openTour('acc', 'nope')).show && !(await openTour('', 'panel')).show, 'tour: unknown screen or person shows nothing');
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(failed ? `\n${failed} FAILED` : '\nall passed');
process.exit(failed ? 1 : 0);
