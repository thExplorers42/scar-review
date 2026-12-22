#!/bin/bash
# guard.sh : exit 4 unless the shared window's current tab is on the demo site (or blank). The shared window can
# hold the user's own tabs; never act on them.
T=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/tools
# with-browser hands each run one of several windows; check the one this run was given.
f="$T/.safari-window-id"; [ "${BROWSER_SLOT:-1}" != 1 ] && f="$f.$BROWSER_SLOT"
W=$(cat "$f" 2>/dev/null) || exit 0   # no window yet: the tools open a blank one
u=$(osascript -e "tell application \"Safari\" to get URL of current tab of window id $W" 2>/dev/null)
case "$u" in https://*.atlassian.net/*|https://*.atlassian.net|about:blank|"") exit 0 ;; esac
echo "GUARD: the current tab is not on the demo site (${u%%\?*}); stopping." | sed -E 's#(https?://[^/]+).*#\1#' >&2
exit 4
