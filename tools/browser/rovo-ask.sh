#!/bin/bash
# rovo-ask.sh <out-prefix> <page-path> "<question>" ["<question>" ...]
# In one locked browser session: open <page-path>, open Rovo chat (top bar), start a new chat, pick the
# "SCAR reviewer" agent, then ask each question, wait for the answer to finish ("Good response" appears),
# print the answer and save a screenshot. Run inside apps/tools/with-browser. Masks email addresses.
T=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/tools
B=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser
$B/guard.sh || exit 4
out="$1"; page="$2"; shift 2
CHAT='document.querySelector("[data-testid=\"conversation-assistant-mini-modal-main-container\"]")'
"$T/look" "$page" "$out-0.png" 14 >/dev/null; rc=$?; [ $rc -eq 3 ] && { echo "human check"; exit 3; }
echo "open: $("$T/js" "(() => { if ($CHAT) return 'already open'; const b=document.querySelector('[data-testid=\"platform-ai-button\"]'); if(!b) return 'no Rovo button'; b.click(); return 'clicked'; })()")"
sleep 6
echo "new chat: $("$T/js" "(() => { const b=document.querySelector('[data-testid=\"rovo-chat-header-new-chat-button\"]'); if(!b) return 'none'; if(b.disabled) return 'disabled (already new)'; b.click(); return 'clicked'; })()")"
sleep 3
echo "agent menu: $("$T/js" "(() => { const b=document.querySelector('[data-testid=\"agent-title-pressable\"]'); if(!b) return 'no picker'; if(/SCAR reviewer/.test(b.getAttribute('aria-label')||'')) return 'already SCAR reviewer'; b.click(); return 'opened'; })()")"
sleep 3
echo "search: $("$T/js" "(() => { const i=[...document.querySelectorAll('input')].find(x=>x.getAttribute('placeholder')==='Search agents'); if(!i) return 'no search'; i.focus(); const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i,'SCAR'); i.dispatchEvent(new Event('input',{bubbles:true})); return 'typed'; })()")"
sleep 4
echo "pick: $("$T/js" "(() => {
  const leaves = [...document.querySelectorAll('span,div,p,button,a')].filter((e) => (e.innerText || '').trim() === 'SCAR reviewer' && ![...e.children].some((c) => (c.innerText || '').trim() === 'SCAR reviewer'));
  if (!leaves.length) return 'no SCAR reviewer item';
  const t = leaves[0].closest('button,[role=option],[role=menuitem],[role=button],a,[tabindex]') || leaves[0];
  t.click(); return 'clicked ' + t.tagName + ' ' + (t.getAttribute('role') || '');
})()")"
sleep 3
agent=$("$T/js" "(() => { const b=document.querySelector('[data-testid=\"agent-title-pressable\"]'); return b ? b.getAttribute('aria-label') : 'none'; })()")
echo "agent: $agent"
"$T/shot" "$out-1.png" >/dev/null 2>&1
case "$agent" in *"SCAR reviewer"*) ;; *) echo "agent not selected; stopping"; exit 5;; esac
n=1
for q in "$@"; do
  n=$((n + 1))
  esc=$(printf '%s' "$q" | sed "s/'/\\\\'/g")
  before=$("$T/js" "(() => { const c = $CHAT; return c ? [...c.querySelectorAll('button')].filter(b => (b.getAttribute('aria-label') || b.textContent).trim() === 'Good response').length : -1; })() + ''")
  echo "== Q$((n - 1)): $q"
  echo "type: $("$T/js" "(() => { const ed = document.querySelector('[data-testid=\"chat-input-wrapper\"] [contenteditable=\"true\"]'); if (!ed) return 'no composer'; ed.focus(); document.execCommand('insertText', false, '$esc'); return 'typed'; })()")"
  sleep 1
  echo "send: $("$T/js" "(() => { const c = $CHAT; const b = c && [...c.querySelectorAll('button')].find(x => (x.getAttribute('aria-label') || x.textContent || '').trim() === 'Submit'); if (!b) return 'no submit'; if (b.disabled) return 'submit disabled'; b.click(); return 'sent'; })()")"
  t=0
  while [ $t -lt 150 ]; do
    sleep 5; t=$((t + 5))
    now=$("$T/js" "(() => { const c = $CHAT; return c ? [...c.querySelectorAll('button')].filter(b => (b.getAttribute('aria-label') || b.textContent).trim() === 'Good response').length : -1; })() + ''")
    [ "$now" -gt "$before" ] 2>/dev/null && break
  done
  echo "answered after ${t}s"
  sleep 2
  "$T/shot" "$out-$n.png" >/dev/null 2>&1
  echo "answer: $("$T/js" "(() => { const g = document.querySelectorAll('[data-testid=\"rovo-chat-message-group\"]'); const l = g[g.length - 1]; return l ? l.innerText.replace(/\S+@\S+/g, '<email>').slice(-2500) : 'none'; })()")"
done
