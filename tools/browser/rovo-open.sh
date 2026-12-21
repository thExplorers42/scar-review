#!/bin/bash
# rovo-open.sh <out-prefix> : open Rovo chat from the top bar and list its controls (to find the agent picker).
# Prints labels only; masks anything that looks like an email address.
T=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/tools
/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser/guard.sh || exit 4
out="$1"
"$T/look" "/jira/servicedesk/projects/SQE/queues" "$out-0.png" 14 >/dev/null || exit $?
echo "open: $("$T/js" "(() => { if (document.querySelector('[data-testid=\"conversation-assistant.ui.conversation-assistant\"]')) return 'already open'; const b=document.querySelector('[data-testid=\"platform-ai-button\"]')||[...document.querySelectorAll('button')].find(x=>(x.innerText||x.getAttribute('aria-label')||'').trim()==='Ask Rovo'); if(!b) return 'no Rovo button'; b.click(); return 'clicked '+(b.getAttribute('aria-label')||b.innerText).trim(); })()")"
sleep 8
"$T/shot" "$out-1.png" >/dev/null 2>&1
echo "probe:"; "$T/js" -f /Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser/rovo-probe.js
