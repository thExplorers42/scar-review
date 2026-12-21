#!/bin/bash
# rovo-open.sh <out-prefix> : open Rovo chat from the top bar and list its controls (to find the agent picker).
# Prints labels only; masks anything that looks like an email address.
T=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/tools
/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser/guard.sh || exit 4
out="$1"
"$T/look" "/jira/servicedesk/projects/SQE/queues" "$out-0.png" 14 >/dev/null || exit $?
echo "open: $("$T/js" "(() => { const b=[...document.querySelectorAll('button')].find(x=>(x.innerText||x.getAttribute('aria-label')||'').trim()==='Ask Rovo'); if(!b) return 'no Ask Rovo button'; b.click(); return 'clicked'; })()")"
sleep 8
"$T/shot" "$out-1.png" >/dev/null 2>&1
echo "chat controls: $("$T/js" "(() => { const m=(s)=>String(s||'').replace(/\S+@\S+/g,'<email>').trim().slice(0,60); const c=document.querySelector('[data-testid=\"conversation-assistant.ui.conversation-assistant\"]'); if(!c) return 'no chat container'; return [...c.querySelectorAll('button,[role=button],[role=combobox],a')].map(b=>m(b.getAttribute('aria-label')||b.innerText)+'{'+m(b.getAttribute('data-testid'))+'}').filter(x=>x.length>2).slice(0,50).join(' | '); })()")"
