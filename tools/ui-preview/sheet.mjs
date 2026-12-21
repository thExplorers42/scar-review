// Puts several screenshots side by side in one image, to review many states at once.
//   node tools/ui-preview/sheet.mjs out.png shots/a@460.png shots/b@460.png ...
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.join(HERE, 'package.json'));
const { chromium } = require('playwright-core');
const [out, ...files] = process.argv.slice(2);
const imgs = files.map((f) => `<figure><figcaption>${path.basename(f, '.png')}</figcaption><img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}"></figure>`).join('');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 });
await page.setContent(`<html><body style="margin:0;display:flex;gap:12px;align-items:flex-start;background:#ddd;font:14px sans-serif;width:max-content">${imgs}</body></html>`);
await page.addStyleTag({ content: 'figure{margin:0;background:#fff} figcaption{padding:4px 8px;background:#333;color:#fff} img{display:block;width:492px}' });
await page.waitForTimeout(300);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(`wrote ${out}`);
