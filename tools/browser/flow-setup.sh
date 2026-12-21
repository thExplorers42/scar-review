#!/bin/bash
# flow-setup.sh <out-prefix> [setup|demo|both] : fresh-install setup through the real admin page. "setup" picks the
# SQE service project and clicks "Set up"; "demo" clicks "Add demo data". Screenshots after each step.
# Run inside apps/tools/with-browser.
T=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/tools
D=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser
/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser/guard.sh || exit 4
out="$1"; what="${2:-both}"
$T/look "/jira/settings/apps/c3956479-c6c4-4cde-bc7a-624dabeb1a02/98089739-9b00-4aa5-9d4e-140549ab0483" "$out-0.png" 14 || { echo "look failed ($?)"; exit 3; }
if [ "$what" != "demo" ]; then
# Open the project picker (react-select) from the keyboard, then click the SQE option.
$D/step.sh 'const lab=[...document.querySelectorAll("label")].find(l=>l.innerText.trim()==="Service project"); if(!lab) return "no picker label"; const inp=document.getElementById(lab.getAttribute("for")); if(!inp) return "no picker input"; inp.focus(); inp.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown",code:"ArrowDown",keyCode:40,bubbles:true})); return "opened";'
sleep 1
$D/step.sh 'const o=[...document.querySelectorAll("[role=option]")].find(x=>/\(SQE\)$/.test(x.innerText.trim())); if(!o) return "no SQE option among "+document.querySelectorAll("[role=option]").length; o.click(); return "picked "+o.innerText.trim();'
sleep 1
$T/shot "$out-1.png" >/dev/null
$D/step.sh 'return sqClick("Set up");'
sleep 10
$T/shot "$out-2.png" >/dev/null
$D/step.sh 'return [...document.querySelectorAll("h1,h2,h3,h4,h5,h6,p,span")].filter(e=>/Set up|reviewed\.|Choose a service|No service/.test(e.innerText||"")).map(e=>e.innerText.trim()).filter((v,i,a)=>v.length<240&&a.indexOf(v)===i).slice(0,6).join(" | ");'
fi
[ "$what" = "setup" ] && exit 0
$D/step.sh 'return sqClick("Add demo data");'
sleep 8
$D/step.sh 'const b=[...document.querySelectorAll("h5,h4")].find(h=>/Demo data/.test(h.innerText)); if(b) sqScrollTo(b); return "ok";' >/dev/null
sleep 1
$T/shot "$out-3.png" >/dev/null
$D/step.sh 'return [...document.querySelectorAll("span,p")].map(e=>e.innerText.trim()).filter(t=>/requests\)|Demo data|Creating|stopped/.test(t)&&t.length<300).filter((v,i,a)=>a.indexOf(v)===i).slice(0,5).join(" | ");'
