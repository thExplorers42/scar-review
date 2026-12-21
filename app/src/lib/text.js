// Text helpers: Atlassian Document Format (ADF) <-> plain text, and verbatim-quote checks.

const inlineNode = (n) => {
  if (!n) return '';
  switch (n.type) {
    case 'text': return n.text || '';
    case 'hardBreak': return '\n';
    case 'mention': return n.attrs?.text || '@someone';
    case 'emoji': return n.attrs?.text || n.attrs?.shortName || '';
    case 'inlineCard': return n.attrs?.url || '';
    case 'date': return n.attrs?.timestamp ? new Date(Number(n.attrs.timestamp)).toISOString().slice(0, 10) : '';
    case 'status': return n.attrs?.text || '';
    case 'mediaInline': return '[attachment]';
    default: return n.content ? inline(n.content) : (n.text || '');
  }
};
const inline = (nodes) => (nodes || []).map(inlineNode).join('');

const blocks = (nodes) => (nodes || []).map(block).filter((s) => s !== '').join('\n\n');

const indent = (s, pad) => s.replace(/\n/g, `\n${pad}`);

function block(n) {
  if (!n) return '';
  switch (n.type) {
    case 'doc': return blocks(n.content);
    case 'paragraph':
    case 'heading':
    case 'codeBlock': return inline(n.content);
    case 'bulletList':
      return (n.content || []).map((li) => `- ${indent(blocks(li.content), '  ')}`).join('\n');
    case 'orderedList': {
      let i = n.attrs?.order || 1;
      return (n.content || []).map((li) => `${i++}. ${indent(blocks(li.content), '   ')}`).join('\n');
    }
    case 'taskList':
      return (n.content || []).map((t) => `- ${inline(t.content)}`).join('\n');
    case 'listItem': return blocks(n.content);
    case 'blockquote': return blocks(n.content).split('\n').map((l) => `> ${l}`).join('\n');
    case 'rule': return '---';
    case 'table':
      return (n.content || [])
        .map((row) => (row.content || []).map((cell) => blocks(cell.content).replace(/\n+/g, ' ')).join(' | '))
        .join('\n');
    case 'mediaSingle':
    case 'mediaGroup':
    case 'media': return '[attachment]';
    default: return n.content ? blocks(n.content) : inline([n]);
  }
}

/** ADF document (or plain string) to readable plain text. */
export function adfToText(body) {
  if (!body) return '';
  if (typeof body === 'string') return body.trim();
  return block(body).replace(/\n{3,}/g, '\n\n').trim();
}

/** Plain text to a simple ADF document: blank lines split paragraphs, single newlines become hard breaks. */
export function textToAdf(text) {
  const paragraphs = String(text || '').replace(/\r\n/g, '\n').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return {
    type: 'doc',
    version: 1,
    content: (paragraphs.length ? paragraphs : ['']).map((p) => {
      const lines = p.split('\n');
      const content = [];
      lines.forEach((line, i) => {
        if (i > 0) content.push({ type: 'hardBreak' });
        if (line) content.push({ type: 'text', text: line });
      });
      return { type: 'paragraph', content };
    }),
  };
}

/** Normalise for quote matching: unify quote marks, dashes and whitespace; case-insensitive. */
export function norm(s) {
  return String(s || '')
    .normalize('NFKC')
    .replace(/[\u2018\u2019\u201A\u201B\u2032`]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F\u2033]/g, '"')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const stripWrapping = (q) => q.replace(/^["'\s.…]+|["'\s.…]+$/g, '');

/**
 * True if `quote` appears verbatim (after normalisation) in the normalised haystack.
 * A quote the model shortened with "..." passes only if every piece (8+ chars) appears, in order.
 */
export function quoteFound(quote, haystackNorm) {
  if (!quote || typeof quote !== 'string') return false;
  const q = norm(stripWrapping(norm(quote)));
  if (q.length < 3) return false;
  if (haystackNorm.includes(q)) return true;
  const parts = q.split(/\.\.\.|…/).map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2 || parts.some((p) => p.length < 8)) return false;
  let from = 0;
  for (const p of parts) {
    const at = haystackNorm.indexOf(p, from);
    if (at < 0) return false;
    from = at + p.length;
  }
  return true;
}

/** Short excerpt for display. */
export function clip(s, n = 220) {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
}

const FORWARD_MARKERS = [
  /^-{2,}\s*Forwarded message\s*-{2,}\s*$/im,
  /^Begin forwarded message:\s*$/im,
  /^-{2,}\s*Original Message\s*-{2,}\s*$/im,
  /^_{5,}\s*$\n^From:\s.+$/im,
  /^From:\s.+\n(?:^(?:Sent|Date):\s.+\n)/im,
];

/**
 * If an agent's comment is a forwarded email, return the forwarded part (headers stripped), else null.
 * Suppliers often email the engineer directly; forwarding that email into the request counts as their reply.
 */
export function forwardedPart(text) {
  const t = String(text || '');
  let at = -1;
  for (const re of FORWARD_MARKERS) {
    const m = re.exec(t);
    if (m && (at < 0 || m.index < at)) at = m.index;
  }
  if (at < 0) return null;
  const lines = t.slice(at).split('\n');
  // Drop the marker line and the header block (From/Sent/Date/To/Cc/Subject lines) that follows it.
  let i = 1;
  while (i < lines.length && (/^\s*$/.test(lines[i]) || /^(From|Sent|Date|To|Cc|Subject|Reply-To):/i.test(lines[i].trim()) || /^_{5,}$/.test(lines[i].trim()))) i++;
  const body = lines.slice(i).join('\n').trim();
  return body.length >= 20 ? body : null;
}

export const PASTE_HEADER = 'Supplier reply received outside Jira';
export const IMPORT_HEADER = 'Supplier reply imported from the SCAR log';
export const DEMO_REPLY_HEADER = 'Supplier reply added by the demo setup';

/** Text after the first line (used for comments that start with one of the headers above). */
export const afterFirstLine = (text) => {
  const nl = text.indexOf('\n');
  return nl > 0 ? text.slice(nl + 1).trim() : '';
};
