#!/bin/bash
# step.sh <js-body> : run lib.js + a JS expression body in the shared window (TITLE env = panel title)
T=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/tools
D=/Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/apps/supplier-quality/tools/browser
f=$(mktemp); { cat $D/lib.js; echo "var TITLE='${TITLE:-SCAR review}';"; echo "(function(){ $1 })()"; } > $f; $T/js -f $f; rm -f $f
