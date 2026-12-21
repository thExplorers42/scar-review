#!/bin/bash
# flow-remove-demo.sh <out-prefix> : on the real admin page, click "Remove demo data", confirm, and show the result.
# Run inside apps/tools/with-browser.
T=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/tools
D=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser
$D/guard.sh || exit 4
out="$1"
$T/look "/jira/settings/apps/c3956479-c6c4-4cde-bc7a-624dabeb1a02/71396ad3-7469-4f51-999b-ca5ba848e2b1" "$out-0.png" 14 || { echo "look failed ($?)"; exit 3; }
echo "ask: $($D/step.sh 'return sqClick("Remove demo data");')"
sleep 2
$D/step.sh 'const b=[...document.querySelectorAll("button")].find(x=>x.innerText.trim()==="Remove demo data"); if(b) b.scrollIntoView({block:"center"}); return "ok";' >/dev/null
sleep 1; $T/shot "$out-1.png" >/dev/null
echo "confirm: $($D/step.sh 'return sqClick("Remove demo data");')"
for i in 1 2 3 4 5 6 7 8 9 10; do
  sleep 4
  s=$($D/step.sh 'return [...document.querySelectorAll("button")].map(b=>b.innerText.trim()).filter(t=>/demo/i.test(t)).join(" | ") || "no demo buttons";')
  case "$s" in *"Add demo data"*) echo "after $((i*4))s: $s"; break;; esac
done
$T/shot "$out-2.png" >/dev/null
