#!/bin/bash
# flow-action.sh <issueKey> <panel-button> <dialog-button> <out-prefix> [field=value ...] : expand the panel, click a panel button,
# optionally fill dialog fields (by label text, prefix match), click the dialog's confirm button, screenshot the result.
T=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/tools
D=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser
key="$1"; pbtn="$2"; dbtn="$3"; out="$4"; shift 4
$D/panel.sh "$key" "$out-before" expand 0 >/dev/null
$D/step.sh "return sqClick($(/usr/bin/python3 -c 'import json,sys;print(json.dumps(sys.argv[1]))' "$pbtn"));"
sleep 3
for kv in "$@"; do
  k="${kv%%=*}"; v="${kv#*=}"
  js_k=$(/usr/bin/python3 -c 'import json,sys;print(json.dumps(sys.argv[1]))' "$k"); js_v=$(/usr/bin/python3 -c 'import json,sys;print(json.dumps(sys.argv[1]))' "$v")
  $D/step.sh "const d=sqDialog(); if(!d) return 'no dialog'; const lab=[...d.querySelectorAll('label')].find(l=>l.innerText.trim().startsWith($js_k)); if(!lab) return 'no label '+$js_k; const id=lab.getAttribute('for'); const el=id?document.getElementById(id):lab.parentElement.querySelector('input,textarea'); if(!el) return 'no field for '+$js_k; return sqSetValue(el,$js_v);"
  sleep 1
done
$D/step.sh 'const d=sqDialog(); return d?("dialog: "+d.innerText.replace(/\n+/g," / ").slice(0,600)):"no dialog";'
$T/shot "$out-modal.png" >/dev/null
$D/step.sh "const d=sqDialog(); if(!d) return 'no dialog'; const b=[...d.querySelectorAll('button')].find(x=>x.innerText.trim()===$(/usr/bin/python3 -c 'import json,sys;print(json.dumps(sys.argv[1]))' "$dbtn")); if(!b) return 'no dialog button'; if(b.disabled) return 'dialog button disabled'; b.click(); return 'confirmed';"
sleep 12
$D/step.sh 'const h=sqHeading(TITLE); if(h) sqScrollTo(h); return "ok";' >/dev/null
sleep 1; $T/shot "$out-after.png" >/dev/null
$D/step.sh 'const h=sqHeading(TITLE); if(!h) return "no panel"; let b=h; for(let i=0;i<12&&b.parentElement;i++){ b=b.parentElement; if((b.innerText||"").length>200) break; } return (b.innerText||"").replace(/\n+/g," / ").slice(0,1200);'
