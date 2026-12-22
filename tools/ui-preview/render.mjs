#!/usr/bin/env node
// Renders the app's UI Kit screens without the Atlassian host, from real resolver output.
//
//   node tools/ui-preview/render.mjs capture              fetch panel and setup data from the demo site (dev web trigger)
//   node tools/ui-preview/render.mjs [case ...]           render all cases, or the named ones
//   node tools/ui-preview/render.mjs panel-needs-more --click "Send to supplier"   click buttons by label, then render
//   node tools/ui-preview/shoot.mjs panel-needs-more:460  draw a rendered case with Atlaskit and screenshot it
//
// Each screen is bundled for Node and run with a stand-in for the host bridge: `invoke` answers from the captured
// fixtures, and the component tree UI Kit sends to the host is saved to .dev/ui/<case>.json (drawn by shoot.mjs)
// and as a readable outline in .dev/ui/<case>.txt. Runtime errors in a screen are printed.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(HERE, '../..');
const APP = path.join(ROOT, 'app');
const OUT = path.join(ROOT, '.dev/ui');
fs.mkdirSync(OUT, { recursive: true });

// ---------- fixtures: real resolver output, plus states derived from it ----------

const daysFromNow = (n) => new Date(Date.now() + n * 86400000).toISOString();
const clone = (x) => JSON.parse(JSON.stringify(x));

// Panel cases: real issues on the demo site. A scarPatch previews another state of the same SCAR through the same
// view code (the dev op applies it in memory and saves nothing), so headlines and labels are the app's own.
const PANEL_CASES = {
  'panel-needs-more': { key: 'SQE-17' }, // golden: Calder, operator error for the third time
  'panel-waiting-rest': { key: 'SQE-16' }, // Brightwater: containment done, full 8D promised
  'panel-watch-ended': { key: 'SQE-15' }, // Kestrel after acceptance, watch over
  'panel-awaiting': { key: 'SQE-18' }, // a new SCAR waiting for the supplier
  'panel-closed': { key: 'SQE-13' }, // imported, closed as effective
  'panel-ready': { key: 'SQE-15', scarPatch: { state: 'ready', acceptedAt: null, watchUntil: null, closedAt: null } },
  'panel-watching': { key: 'SQE-15', scarPatch: { state: 'watching', acceptedAt: daysFromNow(-20), watchUntil: daysFromNow(70).slice(0, 10) } },
  'panel-repeat': { key: 'SQE-15', scarPatch: { state: 'repeat_found', acceptedAt: daysFromNow(-20), watchUntil: daysFromNow(70).slice(0, 10), repeat: { key: 'SQE-18', date: daysFromNow(-1), day: 19, of: 90 } } },
  'panel-new-reply': { key: 'SQE-15', scarPatch: { state: 'watching', acceptedAt: daysFromNow(-12), watchUntil: daysFromNow(78).slice(0, 10), newReplyAfterDecision: { commentId: '1', at: daysFromNow(-1) } } },
  'panel-reviewing': { key: 'SQE-17', scarPatch: { state: 'reviewing' } },
  'panel-error': { key: 'SQE-17', scarPatch: { state: 'error', error: { at: daysFromNow(0), quota: true, message: 'The AI usage limit for this hour was reached. Try again in a few minutes.' } } },
};

async function dev(body) {
  const url = fs.readFileSync(path.join(ROOT, 'tools/.devtools-url'), 'utf8').trim();
  const devKey = fs.readFileSync(path.join(ROOT, 'tools/.devtools-key'), 'utf8').trim();
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Devtools-Key': devKey }, body: JSON.stringify(body) });
  const out = await res.json();
  if (out?.error) throw new Error(`${body.op}: ${out.error}`);
  return out;
}

async function capture() {
  const fixtures = {};
  for (const [name, c] of Object.entries(PANEL_CASES)) fixtures[name] = { getPanel: await dev({ op: 'panelData', key: c.key, scarPatch: c.scarPatch }) };
  fixtures.admin = { getSetup: await dev({ op: 'setupData' }) };
  fs.writeFileSync(path.join(OUT, 'fixtures.json'), JSON.stringify(fixtures, null, 1));
  console.log(`captured ${Object.keys(fixtures).length} cases into .dev/ui/fixtures.json`);
}

/** Cases built locally: a request that isn't a SCAR, and setup-page states. */
function derived(f) {
  const out = {};
  // The SCAR list, built by the app's own code from the captured panels.
  const { buildOverview } = libs();
  const issues = Object.values(f).filter((x) => x.getPanel?.scar).map(({ getPanel: v }) => ({ key: v.issueKey, fields: { summary: v.review?.summary || v.issueKey }, properties: { scar: { ...v.scar, raisedOn: '2026-12-01', digest: { rootCauses: [{ type: 'occurrence', category: 'human_error' }] } } } }));
  out.overview = { getOverview: { configured: true, projectKey: 'SQE', ...buildOverview(issues) } };
  out['panel-not-scar'] = { getPanel: { issueKey: 'SQE-99', isScar: false, couldBeScar: true, configured: true } };
  // A question suggested over MCP, next to the drafted ones.
  const q = Object.values(f).find((x) => x.getPanel?.scar?.state === 'needs_more');
  if (q) {
    const v = clone(q.getPanel);
    v.review.findings.push({ id: 'S-1', kind: 'suggested', group: 'suggested', title: 'Suggested question', include: false, question: 'What stops the setter from choosing the wrong sealing recipe?', reason: 'SQE-52 gave the same cause.', earlierKey: 'SQE-52', suggestedBy: 'Sam Lee', suggestedAt: '2026-12-22T00:00:00.000Z' });
    out['panel-suggested'] = { getPanel: v };
  }
  const admin = f.admin?.getSetup;
  if (admin) {
    out['admin-fresh'] = { getSetup: { ...clone(admin), settings: { ...admin.settings, projectKey: '', serviceDeskId: '', requestTypeId: '', demo: null }, requestType: null } };
    out['admin-loading'] = { getSetup: { ...clone(admin), settings: { ...admin.settings, demo: { status: 'running', step: 'Importing Seal width below specification on sterile barrier pouch', created: ['SQE-12'], error: null } } } };
    out['admin-hidden-email'] = { getSetup: { ...clone(admin), myEmailVisible: false, settings: { ...admin.settings, demo: null } } };
  }
  return out;
}

// ---------- render ----------

/** The app's pure modules, bundled for Node, so preview data is shaped by the same code as production. */
function libs() {
  const load = (m) => {
    const outfile = path.join(OUT, `lib-${m}.cjs`);
    execFileSync(path.join(HERE, 'node_modules/.bin/esbuild'), [path.join(APP, `src/lib/${m}.js`), '--bundle', '--platform=node', '--format=cjs', `--outfile=${outfile}`, '--log-level=warning'], { cwd: APP });
    return createRequire(import.meta.url)(outfile);
  };
  return { ...load('view'), ...load('overview') };
}
/** Fixtures captured by an older version get the fields the panel view model has gained since. */
function upgrade(f) {
  const { journey } = libs();
  const text = JSON.stringify(f).replace(/ \(demo\)/g, '');
  const out = JSON.parse(text);
  for (const x of Object.values(out)) {
    if (!x.getPanel?.scar) continue;
    x.getPanel.journey = journey(x.getPanel.scar.state);
    x.getPanel.history.forEach((h) => { h.cause = h.cause ?? 'Operator error'; });
  }
  return out;
}

function bundle(screen) {
  const outfile = path.join(OUT, `${screen}.cjs`);
  execFileSync(path.join(HERE, 'node_modules/.bin/esbuild'), [path.join(APP, `src/frontend/${screen}.jsx`), '--bundle', '--platform=node', '--format=cjs',
    `--outfile=${outfile}`, '--log-level=warning', '--jsx=transform', '--define:process.env.NODE_ENV="production"'], { cwd: APP, stdio: ['ignore', 'inherit', 'inherit'] });
  return outfile;
}

const SKIP_PROPS = new Set(['children', 'xcss', 'key', 'id', 'labelFor', 'inputId']);
function outline(node, depth = 0, lines = []) {
  if (!node) return lines;
  const pad = '  '.repeat(depth);
  if (node.type === 'String') { lines.push(`${pad}"${node.props?.text}"`); return lines; }
  const props = Object.entries(node.props || {})
    .filter(([k, v]) => !SKIP_PROPS.has(k) && typeof v !== 'function' && v !== undefined && v !== null && v !== false)
    .map(([k, v]) => `${k}=${typeof v === 'object' ? JSON.stringify(v).slice(0, 80) : JSON.stringify(v)}`);
  const label = node.type === 'Root' ? null : `${pad}<${node.type}${props.length ? ` ${props.join(' ')}` : ''}>`;
  if (label) lines.push(label);
  for (const c of node.children || []) outline(c, label ? depth + 1 : depth, lines);
  return lines;
}
function findAll(node, pred, acc = []) {
  if (!node) return acc;
  if (pred(node)) acc.push(node);
  for (const c of node.children || []) findAll(c, pred, acc);
  return acc;
}
const textOf = (n) => findAll(n, (x) => x.type === 'String').map((x) => x.props.text).join('');
const settle = async () => { for (let i = 0; i < 40; i += 1) await new Promise((r) => setTimeout(r, 10)); };

async function render(name, fixture, clicks) {
  const screen = name.startsWith('admin') ? 'admin' : name.startsWith('overview') ? 'overview' : 'panel';
  const docs = [];
  const errors = [];
  let latest = null;
  globalThis.self = globalThis;
  globalThis.__bridge = {
    callBridge: async (cmd, data) => {
      if (process.env.TRACE) process.stderr.write(`bridge ${cmd} ${JSON.stringify(data)?.slice(0, 100)}\n`);
      if (cmd === 'reconcile') { latest = data.forgeDoc; docs.push(clone(data.forgeDoc)); return undefined; }
      if (cmd === 'onError') { errors.push(String(data?.error?.message || data?.error)); return undefined; }
      if (cmd === 'invoke') {
        if (data.functionKey === 'openTour') return { show: Boolean(process.env.TOUR) };
        if (!(data.functionKey in fixture)) return { ok: true };
        return clone(fixture[data.functionKey]);
      }
      if (cmd === 'getContext') return { moduleKey: `scar-${screen}`, locale: 'en-GB', timezone: 'Europe/London', extension: {} };
      return undefined;
    },
  };
  const file = path.join(OUT, `${screen}.cjs`);
  const require = createRequire(import.meta.url);
  delete require.cache[file];
  const origError = console.error;
  console.error = (...a) => errors.push(a.map(String).join(' ').slice(0, 300));
  try {
    require(file);
    await settle();
    for (const label of clicks) {
      const target = findAll(latest, (n) => n.type === 'Button' && textOf(n).trim() === label)[0];
      if (!target) { errors.push(`no button "${label}"`); break; }
      await target.props.onClick();
      await settle();
    }
  } catch (e) {
    errors.push(String(e?.stack || e).slice(0, 500));
  } finally {
    console.error = origError;
  }
  const doc = docs[docs.length - 1];
  const caseName = clicks.length ? `${name}+${clicks.map((c) => c.toLowerCase().replace(/[^a-z0-9]+/g, '-')).join('+')}` : name;
  fs.writeFileSync(path.join(OUT, `${caseName}.json`), JSON.stringify(doc || {}, null, 1));
  fs.writeFileSync(path.join(OUT, `${caseName}.txt`), outline(doc).join('\n'));
  const buttons = findAll(doc, (n) => n.type === 'Button').map((b) => textOf(b).trim());
  console.log(`${errors.length ? '✘' : '✔'} ${caseName}: ${buttons.length} buttons [${buttons.join(' | ')}]${errors.length ? `\n    ${errors.join('\n    ')}` : ''}`);
}

const args = process.argv.slice(2);
if (args[0] === 'capture') {
  await capture();
} else {
  const clicks = [];
  const names = [];
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--click') clicks.push(args[(i += 1)]);
    else names.push(args[i]);
  }
  const captured = upgrade(JSON.parse(fs.readFileSync(path.join(OUT, 'fixtures.json'), 'utf8')));
  const all = { ...captured, ...derived(captured) };
  const list = names.length ? names : Object.keys(all);
  if (process.env.UI_CHILD) {
    // One case per process: a screen's timers (the panel polls while a review runs) would otherwise call into the
    // next case's bridge and mix their trees.
    await render(list[0], all[list[0]], clicks);
    process.exit(0);
  }
  bundle('panel');
  bundle('admin');
  bundle('overview');
  for (const name of list) {
    if (!all[name]) { console.log(`✘ no case ${name}`); continue; }
    const clickArgs = clicks.flatMap((c) => ['--click', c]);
    execFileSync(process.execPath, [new URL(import.meta.url).pathname, name, ...clickArgs], { stdio: 'inherit', env: { ...process.env, UI_CHILD: '1' } });
  }
}
