#!/bin/bash
# golden.sh <part> <issueKey> : the golden journey in the real panel, in parts so the browser is not held for long.
#   part1: panel before the reply, paste the first reply, wait for the review, capture the review, send the questions
#   part2: paste the updated 8D (attach the files first with tools/attach.sh), wait for "Ready to decide", accept
# Run inside apps/tools/with-browser. Screenshots and panel text go to .dev/browser/golden-*.
D=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser
F=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/fixtures
O=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/.dev/browser/golden
part="$1"; key="$2"
$D/guard.sh || exit 4
if [ "$part" = "part1" ]; then
  echo "== waiting for reply"; $D/panel.sh "$key" "$O-0" expand 0 >/dev/null; head -c 400 "$O-0.txt"; echo
  echo "== paste reply 1"; $D/flow-paste.sh "$key" "$F/calder-r1.txt" "$O-1" | tail -3 | cut -c1-600
  echo "== review pages"; $D/panel.sh "$key" "$O-1-review" expand 4 >/dev/null; head -c 1500 "$O-1-review.txt"; echo
  echo "== send"; $D/flow-send.sh "$key" "$O-2" | tail -2 | cut -c1-500
fi
if [ "$part" = "part2" ]; then
  echo "== paste reply 2"; $D/flow-paste.sh "$key" "$F/calder-r2.txt" "$O-3" | tail -3 | cut -c1-900
  echo "== accept"; $D/flow-action.sh "$key" "Accept response" "Accept and start watch" "$O-4" | tail -2 | cut -c1-700
fi
