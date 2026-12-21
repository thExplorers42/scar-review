#!/bin/bash
# usage: attach.sh <issueKey> <file> [file ...]   Attaches files to a request as the Forge account (REST, multipart).
set -a; source /Users/saurabh/Documents/a/code.noindex/hackathons/codegeist/codegeist-context/.env; set +a
SITE="${FORGE_TEST_SITE%/}"; case "$SITE" in http*) ;; *) SITE="https://$SITE";; esac
key="$1"; shift
for f in "$@"; do
  curl -sS -u "$FORGE_EMAIL:$FORGE_API_TOKEN" -X POST -H "X-Atlassian-Token: no-check" -F "file=@$f" "$SITE/rest/api/3/issue/$key/attachments" \
    | python3 -c 'import json,sys; d=json.load(sys.stdin); print("attached:", ", ".join(a["filename"] for a in d) if isinstance(d,list) else d)'
done
