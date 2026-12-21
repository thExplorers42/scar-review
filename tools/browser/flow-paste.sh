#!/bin/bash
# flow-paste.sh <issueKey> <reply.txt|demo> <out-prefix> : ("demo" clicks "Fill in the demo supplier's reply" instead)
# expand the panel, "Add a reply received elsewhere", paste the text, confirm,
# wait for the review, screenshot the result.
T=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/tools
D=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser
key="$1"; reply="$2"; out="$3"
[ "$reply" = demo ] || txt=$(/usr/bin/python3 -c 'import json,sys; print(json.dumps(open(sys.argv[1]).read()))' "$reply")
$D/panel.sh "$key" "$out-before" expand 0 >/dev/null
$D/step.sh 'return sqClick("Add a reply received elsewhere");'
sleep 3
if [ "$reply" = demo ]; then
  $D/step.sh 'const d=sqDialog(); if(!d) return "no dialog"; const b=[...d.querySelectorAll("button")].find(x=>x.innerText.includes("demo supplier")); if(!b) return "no demo button"; b.click(); return "filled";'
  sleep 6
  $D/step.sh 'const d=sqDialog(); const ta=d&&d.querySelector("textarea"); return ta ? "textarea chars: "+ta.value.length : "no textarea";'
else
  $D/step.sh "const d=sqDialog(); if(!d) return 'no dialog'; const ta=d.querySelector('textarea'); if(!ta) return 'no textarea'; return sqSetValue(ta, $txt);"
fi
sleep 3
$T/shot "$out-modal.png" >/dev/null
$D/step.sh 'const d=sqDialog(); if(!d) return "no dialog"; const b=[...d.querySelectorAll("button")].find(x=>x.innerText.trim()==="Add and review"); if(!b) return "no button"; if(b.disabled) return "disabled"; b.click(); return "confirmed";'
for i in 1 2 3 4 5 6 7 8; do
  sleep 8
  s=$($D/step.sh 'const h=sqHeading(TITLE); if(!h) return "no panel"; let b=h; for(let i=0;i<12&&b.parentElement;i++){ b=b.parentElement; if((b.innerText||"").length>300) break; } return (b.innerText||"").replace(/\n+/g," / ").slice(0,160);')
  echo "t+$((i*8))s: $s"
  case "$s" in *Reviewing*|*Checking*) ;; *) break;; esac
done
$D/step.sh 'const h=sqHeading(TITLE); if(h) sqScrollTo(h); return "ok";' >/dev/null
sleep 1; $T/shot "$out-after.png" >/dev/null
$D/step.sh 'const h=sqHeading(TITLE); if(!h) return "no panel"; let b=h; for(let i=0;i<12&&b.parentElement;i++){ b=b.parentElement; if((b.innerText||"").length>300) break; } return (b.innerText||"").replace(/\n+/g," / ").slice(0,3000);'
