#!/usr/bin/env bash
# Deploys a DEVELOPMENT build that adds the devtools web trigger used by tools/dev, eval/run.py and tools/ui-preview.
# app/manifest.yml is the production manifest: it has no web trigger. For this one deploy, the script adds the
# trigger, its function and the src/index.js export, then restores both files. It also sets DEVTOOLS_KEY for the
# development environment only (the key lives in tools/.devtools-key, never committed); src/dev.js refuses any call
# without it, and production never has the function at all.
#   tools/dev-deploy.sh    lint and deploy to development
# First time on a site: forge install -e development, then put the URL from
#   forge webtrigger create --non-interactive -f devtools-trigger -s <site> -p jira -e development
# into tools/.devtools-url (never committed).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
APP="$(cd "$HERE/../app" && pwd)"
KEYFILE="$HERE/.devtools-key"
[ -s "$KEYFILE" ] || (umask 077; openssl rand -hex 24 > "$KEYFILE")
cp "$APP/manifest.yml" "$APP/manifest.yml.bak"
cp "$APP/src/index.js" "$APP/src/index.js.bak"
trap 'mv -f "$APP/manifest.yml.bak" "$APP/manifest.yml"; mv -f "$APP/src/index.js.bak" "$APP/src/index.js"' EXIT
python3 - "$APP/manifest.yml" <<'PY'
import sys
p = sys.argv[1]
s = open(p).read()
mod, fn = '  rovo:agent:\n', '    - key: daily-watch\n      handler: index.dailyWatch\n'
if s.count(mod) != 1 or s.count(fn) != 1:
    sys.exit('manifest.yml changed: cannot find where to add the dev web trigger')
s = s.replace(mod, '  webtrigger:\n    - key: devtools-trigger\n      function: devtools\n' + mod)
s = s.replace(fn, fn + '    - key: devtools\n      handler: index.devtools\n')
open(p, 'w').write(s)
PY
echo "export { devtools } from './dev';" >> "$APP/src/index.js"
"$HERE/fx" forge variables set --non-interactive -e development --encrypt DEVTOOLS_KEY "$(cat "$KEYFILE")" > /dev/null
"$HERE/fx" forge lint
"$HERE/fx" forge deploy --non-interactive -e development
