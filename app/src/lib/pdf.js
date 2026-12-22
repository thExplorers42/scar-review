// Reads the text of an attached PDF inside the app, so an 8D that arrives as a PDF doesn't have to be copied by hand.
// Text only: a scanned page is a picture, so it has none (there is no OCR).
// The PDF.js build is imported directly: unpdf's own entry file resolves an optional package Forge can't bundle.
import { getDocument } from 'unpdf/pdfjs';

export const MAX_PDF_BYTES = 10 * 1024 * 1024;
const MAX_PAGES = 30;
// A Jira comment holds 32,767 characters; this leaves room for the header line.
const MAX_CHARS = 28000;

/** Text items in the PDF's own order. A new line starts where the PDF breaks one or the text moves down the page. */
export function itemsToText(items) {
  let out = '';
  let y = null;
  for (const it of items) {
    if (typeof it.str !== 'string') continue;
    const at = it.transform?.[5];
    if (it.str && y !== null && Math.abs(at - y) > 2 && !out.endsWith('\n')) out += '\n';
    else if (it.str && y !== null && Math.abs(at - y) <= 2 && it.gap && !/\s$/.test(out)) out += ' ';
    out += it.str;
    if (it.str) y = at;
    if (it.hasEOL && !out.endsWith('\n')) out += '\n';
  }
  return out.replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** Marks items that start clear of the one before on the same line, such as the next cell of a table. */
export function withGaps(items) {
  let end = null;
  return items.map((it) => {
    if (typeof it.str !== 'string' || !it.str) return it;
    const x = it.transform[4];
    const gap = end !== null && Math.abs(x - end) > 1;
    end = x + (it.width || 0);
    return { ...it, gap };
  });
}

/** Returns { text, pages, cut } or { error } in words the engineer can act on. */
export async function readPdf(bytes) {
  // No eval, WebAssembly or font loading: only the text is needed.
  const task = getDocument({ data: new Uint8Array(bytes), useSystemFonts: true, useWasm: false, isEvalSupported: false, verbosity: 0 });
  let pdf;
  try {
    pdf = await task.promise;
  } catch (e) {
    if (e?.name === 'PasswordException') return { error: 'This PDF is locked with a password. Open it and paste the text instead.' };
    console.warn('pdf open failed', e?.name, e?.message);
    return { error: "This PDF can't be opened. Paste the text instead." };
  }
  try {
    const parts = [];
    for (let n = 1; n <= Math.min(pdf.numPages, MAX_PAGES); n++) {
      const page = await pdf.getPage(n);
      parts.push(itemsToText(withGaps((await page.getTextContent()).items)));
    }
    const text = parts.filter(Boolean).join('\n\n');
    if (text.replace(/\s/g, '').length < 40) return { error: 'No text found. This PDF looks like a scan. Paste or type the text instead.' };
    return { text: text.slice(0, MAX_CHARS), pages: pdf.numPages, cut: text.length > MAX_CHARS || pdf.numPages > MAX_PAGES };
  } catch (e) {
    console.warn('pdf read failed', e?.name, e?.message);
    return { error: "This PDF's text can't be read. Paste the text instead." };
  } finally {
    await task.destroy();
  }
}
