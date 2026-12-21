#!/bin/bash
# flow-reseed.sh <out-prefix> : on the real setup page, remove the example data and add it again, with screenshots of
# each tab; then open the Same Fault list under Queues. Run inside apps/tools/with-browser.
R=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps
T=$R/tools; D=$R/supplier-quality/tools/browser; out="$1"
$D/guard.sh || exit 4
tab() { $D/step.sh "const t=[...document.querySelectorAll('[role=tab]')].find(x=>x.innerText.trim()==='$1'); if(!t) return 'no tab $1'; t.click(); return 'tab $1';"; sleep 1; }
$T/look "/jira/settings/apps/c3956479-c6c4-4cde-bc7a-624dabeb1a02/71396ad3-7469-4f51-999b-ca5ba848e2b1" "$out-tour.png" 14 || exit 3
for i in 1 2 3; do $D/step.sh 'return sqButton("Next")?sqClick("Next"):sqButton("Done")?sqClick("Done"):"no tour";'; sleep 1; [ $i -lt 3 ] && $T/shot "$out-tour-$i.png" >/dev/null; done
tab Queues; $T/shot "$out-queues.png" >/dev/null
tab "Rovo and MCP"; $T/shot "$out-rovo.png" >/dev/null
tab Settings; $T/shot "$out-settings.png" >/dev/null
tab "Example data"; $T/shot "$out-example-before.png" >/dev/null
$D/step.sh 'return sqClick("Remove example data");'; sleep 1; $T/shot "$out-remove.png" >/dev/null
$D/step.sh 'return sqClick("Remove");'
for i in $(seq 1 12); do sleep 3; s=$($D/step.sh 'return sqButton("Add example data")?"removed":"waiting";'); [ "$s" = removed ] && break; done; echo "remove: $s"
[ "$s" = removed ] || { $T/shot "$out-stuck.png" >/dev/null; exit 5; }
[ -n "$BEFORE_ADD" ] && bash "$BEFORE_ADD"
$T/shot "$out-example-empty.png" >/dev/null
$D/step.sh 'return sqClick("Add example data");'; sleep 14; $T/shot "$out-adding.png" >/dev/null
for i in $(seq 1 30); do sleep 4; s=$($D/step.sh 'return sqButton("Remove example data")?"added":/Example data stopped/.test(document.body.innerText)?"error":"waiting";'); [ "$s" != waiting ] && break; done; echo "add: $s"
$T/shot "$out-example-done.png" >/dev/null
$D/step.sh 'return [...document.querySelectorAll("a[href*=\"/browse/\"]")].map(a=>a.innerText.trim()).filter(t=>/^SQE-/.test(t)).join(" ");'
$T/look "/jira/servicedesk/projects/SQE/queues" "$out-q0.png" 12 >/dev/null
$D/step.sh 'const a=[...document.querySelectorAll("a,button")].filter(sqVisible).find(x=>x.innerText.trim()==="Same Fault"); if(!a) return "no Same Fault link"; a.click(); return a.href||"clicked";' | sed -E 's#https://[^/]+##'
sleep 9; $T/shot "$out-list-tour.png" >/dev/null
$D/step.sh 'return sqButton("Skip")?sqClick("Skip"):"no tour";'; sleep 1; $T/shot "$out-list.png" >/dev/null
$D/step.sh 'const h=[...document.querySelectorAll("h1,h2,h3,h4")].find(x=>x.innerText.trim()==="Root causes by supplier"); if(!h) return "no chart"; sqScrollTo(h); return "chart";'; sleep 2; $T/shot "$out-chart.png" >/dev/null
