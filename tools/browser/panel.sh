#!/bin/bash
# panel.sh <issueKey> <out-prefix> [expand] [pages] : open the issue, screenshot the app's context panel collapsed (-c.png),
# then (expand it and) screenshot it scrolled to the top of the sidebar (-1.png) plus [pages] more pages; save its text.
T=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/tools
D=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser
/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser/guard.sh || exit 4
key="$1"; out="$2"; expand="$3"; pages="${4:-0}"
$T/look "/browse/$key" "${out}-0.png" 14 >/dev/null
if [ "$expand" = "expand" ]; then
  $D/step.sh 'const h=sqHeading(TITLE); if(!h) return "no panel on "+location.pathname; sqScrollTo(h); return "scrolled";' >/dev/null
  sleep 1; $T/shot "${out}-c.png" >/dev/null
  # Jira restores each panel's last open or closed state a moment after load, so a single click can race it and
  # close the panel again. Click only while the panel's own buttons are missing, and check again after each click.
  for i in 1 2 3 4; do
    r=$($D/step.sh 'const open=[...document.querySelectorAll("button")].some(b=>/^(Send to supplier|Add a reply received elsewhere|Accept response|Accept anyway|Review again|Close as effective|Reopen and send|Not the same problem)$/.test((b.innerText||"").trim())); if(open) return "open"; const h=sqHeading(TITLE); if(!h) return "no panel"; const t=h.closest("[aria-expanded]"); const st=t?t.getAttribute("aria-expanded"):""; if(st==="true"&&'$i'>2) return "open"; if(st==="false"){t.click(); return "clicked";} return "waiting";')
    echo "expand $i: $r" >&2
    [ "$r" = "open" ] && break
    sleep 8
  done
fi
$D/step.sh 'const h=sqHeading(TITLE); if(!h) return "no panel on "+location.pathname; sqScrollTo(h); return "scrolled";'
sleep 2
$T/shot "${out}-1.png" >/dev/null
for i in $(seq 2 $((pages+1))); do
  $D/step.sh 'const h=sqHeading(TITLE); let p=h.parentElement; while(p && !(p.scrollHeight>p.clientHeight+10 && /(auto|scroll)/.test(getComputedStyle(p).overflowY))) p=p.parentElement; p.scrollTop+=620; return p.scrollTop;' >/dev/null
  sleep 1; $T/shot "${out}-$i.png" >/dev/null
done
$D/step.sh 'const h=sqHeading(TITLE); if(!h) return "no panel"; let b=h; for(let i=0;i<12&&b.parentElement;i++){ b=b.parentElement; if((b.innerText||"").length>600) break; } return (b.innerText||"").replace(/\n+/g," / ").slice(0,9000);' > "${out}.txt"
echo "${out}-1.png"
