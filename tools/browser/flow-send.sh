#!/bin/bash
# flow-send.sh <issueKey> <out-prefix> : expand the panel, click Send to supplier, confirm, screenshot the result.
T=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/tools
D=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser
key="$1"; out="$2"
$D/panel.sh "$key" "$out-before" expand 0 >/dev/null
$D/step.sh 'return sqClick("Send to supplier");'
sleep 3
$D/step.sh 'const d=sqDialog(); return d?("dialog: "+d.innerText.replace(/\n+/g," / ").slice(0,400)):"no dialog";'
$T/shot "$out-modal.png" >/dev/null
$D/step.sh 'const d=sqDialog(); if(!d) return "no dialog"; const b=[...d.querySelectorAll("button")].find(x=>x.innerText.trim()==="Send"); if(!b) return "no Send in dialog"; b.click(); return "confirmed";'
sleep 12
$D/step.sh 'const h=sqHeading(TITLE); if(h) sqScrollTo(h); return "ok";' >/dev/null
sleep 1
$T/shot "$out-after.png" >/dev/null
$D/step.sh 'const h=sqHeading(TITLE); if(!h) return "no panel"; let b=h; for(let i=0;i<12&&b.parentElement;i++){ b=b.parentElement; if((b.innerText||"").length>300) break; } return (b.innerText||"").replace(/\n+/g," / ").slice(0,1500);'
