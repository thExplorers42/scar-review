#!/bin/bash
# guard.sh : exit 4 unless the shared window's current tab is on the demo site (or blank). The shared window can
# hold the user's own tabs; never act on them.
T=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/tools
W=$(cat "$T/.safari-window-id")
u=$(osascript -e "tell application \"Safari\" to get URL of current tab of window id $W" 2>/dev/null)
case "$u" in https://*.atlassian.net/*|https://*.atlassian.net|about:blank|"") exit 0 ;; esac
echo "GUARD: the current tab is not on the demo site (${u%%\?*}); stopping." | sed -E 's#(https?://[^/]+).*#\1#' >&2
exit 4
