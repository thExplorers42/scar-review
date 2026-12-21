// Re-applies the current rules (src/lib/rules.js) to cached extractions, without calling the model:
//   node eval/rescore.mjs varied [V18 ...]
// Useful to check a rules-only change. The published numbers still come from full runs (eval/run.py).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const lib = path.join(root, 'app', 'src', 'lib');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'scar-rescore-'));
for (const f of fs.readdirSync(lib)) {
  let src = fs.readFileSync(path.join(lib, f), 'utf8');
  src = src.replace(/from '\.\/([a-z-]+)'/g, "from './$1.mjs'").replace(/from '@forge\/(llm|kvs|api)'/g, "from './stub.mjs'");
  fs.writeFileSync(path.join(tmp, f.replace(/\.js$/, '.mjs')), src);
}
fs.writeFileSync(path.join(tmp, 'stub.mjs'), 'export const chat = async () => { throw new Error("no llm"); }; export const kvs = {}; export const route = () => ""; export default {};');
const { applyRules } = await import(pathToFileURL(path.join(tmp, 'rules.mjs')).href);

const [set = 'varied', ...only] = process.argv.slice(2);
const cases = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(root, 'eval', 'varied_cases.json'), 'utf8')).cases.map((c) => [c.id, c]));
const dir = path.join(root, 'eval', 'results', set);
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
  const res = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  if (only.length && !only.some((x) => res.caseId.startsWith(x))) continue;
  const c = cases[res.caseId] || {};
  const n = (c.replies || []).length || 1;
  const replies = Array.from({ length: n }, (_, i) => new Date(Date.now() - (n - 1 - i) * 86400000).toISOString());
  const attachments = (c.attachments || []).map((a) => ({ created: replies[n - 1], ...a }));
  const r = applyRules(res.extraction, { attachments, attachmentsUnknown: Boolean(c.attachmentsUnknown), firstReplyAt: replies[0], previousQuestions: c.previousQuestions || [], history: c.history || [] });
  // An acknowledgement sends no questions (the panel waits for the 8D), as eval/score.py scores it.
  const asked = r.verdict === 'acknowledged' ? [] : r.findings.filter((x) => x.include).map((x) => x.rule);
  const exp = c.expect || {};
  const same = exp.verdict === r.verdict && JSON.stringify([...(exp.asked || [])].sort()) === JSON.stringify([...asked].sort());
  console.log(`${same ? 'ok  ' : 'DIFF'} ${res.caseId}: ${r.verdict} asked=${asked.join(',') || '-'}  (was ${res.verdict} ${res.asked.join(',') || '-'}; expected ${exp.verdict} ${(exp.asked || []).join(',') || '-'})`);
}
