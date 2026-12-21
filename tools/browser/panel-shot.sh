#!/bin/bash
# panel-shot.sh <issueKey> <out-prefix> [pages] : gallery shots of the expanded panel. Opens and expands it (panel.sh),
# nudges the sidebar so the panel's first line clears Jira's sticky header, then saves sidebar-only crops that stop
# above Rovo's floating button: <out>-p1.png, then one per extra page. Run inside apps/tools/with-browser.
T=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/tools
D=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser
key="$1"; out="$2"; pages="${3:-1}"; step="${4:-1000}"
$D/panel.sh "$key" "$out-raw" expand 0 >/dev/null 2>&1
SCROLLER='const h=sqHeading(TITLE); let p=h.parentElement; while(p && !(p.scrollHeight>p.clientHeight+10 && /(auto|scroll)/.test(getComputedStyle(p).overflowY))) p=p.parentElement;'
$D/step.sh "$SCROLLER let s=h; while(s.parentElement && s.getBoundingClientRect().height<400) s=s.parentElement; p.scrollTop += s.getBoundingClientRect().top - p.getBoundingClientRect().top - 4; return p.scrollTop;" >/dev/null
for i in $(seq 1 "$pages"); do
  [ "$i" -gt 1 ] && $D/step.sh "$SCROLLER p.scrollTop+=$step; return p.scrollTop;" >/dev/null
  sleep 1; $T/shot "$out-full$i.png" >/dev/null
  sips -c 1240 820 --cropOffset 150 2045 "$out-full$i.png" --out "$out-p$i.png" >/dev/null && echo "$out-p$i.png"
done
