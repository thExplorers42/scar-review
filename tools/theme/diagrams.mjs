// Gives every Mermaid diagram the app's own look (tokens.json; rules in submission/THEME.md).
//   node tools/theme/diagrams.mjs            rewrite the .mmd files and the matching blocks in the Markdown files
//   node tools/theme/diagrams.mjs <mmdc>     also render PNG and SVG with that mermaid-cli (PUPPETEER_CFG = its -p file)
// Each .mmd is the source; a Markdown block with the same arrows gets the same body, so the copies can't drift.
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(HERE, '../..');
const T = JSON.parse(fs.readFileSync(path.join(HERE, 'tokens.json'), 'utf8'));
const run = promisify(execFile);

// Mermaid drops a theme value that contains a hyphen (so no "sans-serif" or "-apple-system" in the font list).
const themeVariables = {
  fontFamily: T.font, fontSize: '16px', background: T.surface,
  primaryColor: T.surface, primaryTextColor: T.text, primaryBorderColor: T.line,
  secondaryColor: T.blueBg, secondaryTextColor: T.text, secondaryBorderColor: T.blueBorder,
  tertiaryColor: T.surfaceSunken, tertiaryTextColor: T.text, tertiaryBorderColor: T.border,
  lineColor: T.line, textColor: T.textSubtlest, edgeLabelBackground: T.surface, titleColor: T.text,
  clusterBkg: T.surfaceSunken, clusterBorder: T.line,
  actorBkg: T.surface, actorBorder: T.blueBorder, actorTextColor: T.text, actorLineColor: T.line,
  signalColor: T.line, signalTextColor: T.textSubtlest,
  transitionColor: T.line, transitionLabelColor: T.textSubtle, stateLabelColor: T.text, specialStateColor: T.line,
};
const box = (fill, stroke, color) => `fill:${fill},stroke:${stroke},color:${color}`;
const CLASS = {
  plain: box(T.surface, T.line, T.text), app: box(T.blueBg, T.blueBorder, T.text), warn: box(T.warnBg, T.warnBorder, T.warnText),
  danger: box(T.dangerBg, T.dangerBorder, T.dangerText), ok: box(T.okBg, T.okBorder, T.okText), info: box(T.blueBg, T.blueBorder, T.blueText),
};
// Which node wears which colour. States use the colour of their lozenge in the panel (app/src/lib/view.js).
const WEARS = {
  'architecture': { plain: 'SUP,REQ,SQE,ASK', app: 'TRIG,REVIEW,DAILY,REC,PANEL,ACT' },
  'user-flow': { plain: 'A,B,E', app: 'C,F', warn: 'D', ok: 'H', danger: 'G' },
  'lifecycle': { plain: 'awaiting,rest', info: 'reviewing,watching', warn: 'needs_more', danger: 'repeat', ok: 'ready,ended,closed' },
  'review-sequence': {},
};

function build(name, raw) {
  const kind = name.replace('diagram-', '');
  const old = raw.match(/^%%\{init: (.*)\}%%$/m);
  const keep = old ? JSON.parse(old[1]) : {};
  const body = raw.split('\n').filter((l) => !/^%%\{init|^\s*classDef |^\s*class /.test(l)).join('\n').trimEnd()
    .replace(/(\b[A-Z]+)\["([^"]+)"\]/g, '$1("$2")').replace('subgraph FORGE("Forge app")', 'subgraph FORGE["Forge app"]');
  const init = { theme: 'base', look: 'classic', themeVariables: { ...themeVariables, fontSize: keep.themeVariables?.fontSize || '16px' } };
  if (keep.flowchart) init.flowchart = keep.flowchart;
  const lines = [];
  for (const [cls, ids] of Object.entries(WEARS[kind])) lines.push(`  classDef ${cls} ${CLASS[cls]}`, `  class ${ids} ${cls}`);
  return { kind, text: [`%%{init: ${JSON.stringify(init)}}%%`, body, ...lines].join('\n') + '\n' };
}
// What identifies a diagram: its arrows, without spacing.
const arrows = (t) => t.split('\n').filter((l) => /-->|->>/.test(l)).map((l) => l.trim()).join('|');

const files = ['submission/diagrams', 'submission/devpost'].flatMap((d) => fs.readdirSync(path.join(ROOT, d)).filter((f) => f.endsWith('.mmd')).map((f) => path.join(d, f)));
const bySource = new Map();
for (const f of files) {
  const { kind, text } = build(path.basename(f, '.mmd'), fs.readFileSync(path.join(ROOT, f), 'utf8'));
  fs.writeFileSync(path.join(ROOT, f), text);
  if (f.includes('/diagrams/')) bySource.set(arrows(text), { kind, text });
}
for (const md of ['README.md', 'submission/ARCHITECTURE.md', 'submission/DEVPOST.md']) {
  const p = path.join(ROOT, md);
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/```mermaid\n([\s\S]*?)```/g, (all, b) => {
    const hit = bySource.get(arrows(b));
    console.log(`${md}: ${hit ? hit.kind : 'NO SOURCE FOUND, left as it was'}`);
    return hit ? '```mermaid\n' + hit.text + '```' : all;
  }));
}
const mmdc = process.argv[2];
if (mmdc) await Promise.all(files.flatMap((f) => ['png', 'svg'].filter((e) => e === 'png' || fs.existsSync(path.join(ROOT, f.replace('.mmd', '.svg')))).map((e) =>
  run(mmdc, ['-p', process.env.PUPPETEER_CFG, '-b', T.surface, ...(f.includes('sequence') && e === 'png' ? ['--size', '2600'] : ['-s', '2']), '-i', path.join(ROOT, f), '-o', path.join(ROOT, f.replace('.mmd', `.${e}`))]).then(() => console.log('drew', f.replace('.mmd', `.${e}`))))));
