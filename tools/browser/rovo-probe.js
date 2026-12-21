(() => {
  const m = (s) => String(s || '').replace(/\S+@\S+/g, '<email>').replace(/\s+/g, ' ').trim().slice(0, 50);
  const ed = [...document.querySelectorAll('[contenteditable="true"]')].find((e) => /mention/.test(e.getAttribute('aria-label') || ''));
  if (!ed) return 'no composer';
  let c = ed;
  for (let i = 0; i < 30 && c.parentElement; i++) { c = c.parentElement; if ((c.innerText || '').includes('Uses AI')) break; }
  for (let i = 0; i < 30 && c.parentElement; i++) { if (c.querySelectorAll('button').length > 8) break; c = c.parentElement; }
  const out = ['container testid=' + m(c.getAttribute('data-testid')) + ' tag=' + c.tagName];
  const ids = new Set(); c.querySelectorAll('[data-testid]').forEach((x) => ids.add(x.getAttribute('data-testid')));
  out.push('testids: ' + [...ids].slice(0, 50).join(' | '));
  out.push('buttons: ' + [...c.querySelectorAll('button,[role=button],[role=combobox]')].map((b) => m(b.getAttribute('aria-label') || b.innerText) + '{' + m(b.getAttribute('data-testid')) + '}').slice(0, 40).join(' | '));
  return out.join('\n');
})()
