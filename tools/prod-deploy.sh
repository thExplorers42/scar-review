#!/usr/bin/env bash
# Deploys the production build: the development manifest without the devtools web trigger and its function,
# and src/index.js without the devtools export, so dev.js is not bundled. Restores both files afterwards.
#   tools/prod-deploy.sh           write app/manifest.prod.yml and check it (no deploy)
#   tools/prod-deploy.sh --deploy  also lint and deploy it to the production environment
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
APP="$(cd "$HERE/../app" && pwd)"
python3 - "$APP/manifest.yml" "$APP/manifest.prod.yml" <<'PY'
import sys, re
src, dst = sys.argv[1], sys.argv[2]
lines = open(src).read().split('\n')
out, i = [], 0
while i < len(lines):
    line = lines[i]
    # Drop the whole "  webtrigger:" block (until the next module at the same indent).
    if line == '  webtrigger:':
        i += 1
        while i < len(lines) and (lines[i].startswith('    ') or lines[i] == ''):
            i += 1
        continue
    # Drop the devtools function ("    - key: devtools" and its indented properties).
    if re.match(r'^    - key: devtools$', line):
        i += 1
        while i < len(lines) and lines[i].startswith('      '):
            i += 1
        continue
    out.append(line)
    i += 1
text = '\n'.join(out)
problems = [w for w in ('webtrigger', 'devtools') if w in text]
if problems:
    sys.exit(f'production manifest still mentions: {problems}')
open(dst, 'w').write(text)
print(f'wrote {dst}: {len(lines) - len(out)} lines removed, no web triggers')
PY
if [ "${1:-}" = "--deploy" ]; then
  cp "$APP/manifest.yml" "$APP/manifest.dev.yml.bak"
  cp "$APP/src/index.js" "$APP/src/index.dev.js.bak"
  trap 'mv -f "$APP/manifest.dev.yml.bak" "$APP/manifest.yml"; mv -f "$APP/src/index.dev.js.bak" "$APP/src/index.js"' EXIT
  cp "$APP/manifest.prod.yml" "$APP/manifest.yml"
  grep -v "from './dev'" "$APP/src/index.dev.js.bak" > "$APP/src/index.js"
  if grep -q "dev'" "$APP/src/index.js"; then echo "index.js still imports dev.js" >&2; exit 1; fi
  "$HERE/fx" forge lint
  "$HERE/fx" forge deploy --non-interactive -e production
fi
