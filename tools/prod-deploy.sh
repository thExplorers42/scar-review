#!/usr/bin/env bash
# Deploys app/ to the production environment exactly as it is in the repo. app/manifest.yml is the production
# manifest; the development-only web trigger is added only by tools/dev-deploy.sh. This script refuses to deploy if
# the manifest or src/index.js mention it.
#   tools/prod-deploy.sh           check only
#   tools/prod-deploy.sh --deploy  check, lint, then deploy to production
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
APP="$(cd "$HERE/../app" && pwd)"
if grep -nE 'webtrigger|devtools' "$APP/manifest.yml"; then echo "manifest.yml mentions the dev web trigger" >&2; exit 1; fi
if grep -n "from './dev'" "$APP/src/index.js"; then echo "src/index.js exports dev.js" >&2; exit 1; fi
echo "manifest.yml and src/index.js: no web trigger, no devtools"
if [ "${1:-}" = "--deploy" ]; then
  "$HERE/fx" forge lint
  "$HERE/fx" forge deploy --non-interactive -e production
fi
