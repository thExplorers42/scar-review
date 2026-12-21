#!/bin/bash
# agent-run.sh "<question>" <out.txt> : a real outside agent (Claude Code, headless) does a job with only the
# open skill in skills/same-fault and the app's MCP tools. Writes a transcript of tool calls and the answer.
# Needs a signed-in MCP client state (apps/tools/mcp-client). The token goes only into a private temp file.
set -euo pipefail
R="$(cd "$(dirname "$0")/../.." && pwd)"; ID=c3956479-c6c4-4cde-bc7a-624dabeb1a02; U="https://mcp.atlassian.com/forge/$ID"
CL="$R/../tools/mcp-client"; OUT="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"
node "$CL/client.mjs" "$U" list >/dev/null   # refreshes the sign-in if it has expired
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT; umask 077
mkdir -p "$W/.claude/skills"; cp -R "$R/skills/same-fault" "$W/.claude/skills/"
python3 -I - "$CL/.state-$ID.json" "$U" > "$W/mcp.json" <<'PY'
import json,sys
t=json.load(open(sys.argv[1]))['tokens']['access_token']
print(json.dumps({"mcpServers":{"same-fault":{"type":"http","url":sys.argv[2],"headers":{"Authorization":"Bearer "+t}}}}))
PY
cd "$W"
claude -p "$1" ${MODEL:+--model "$MODEL"} --mcp-config mcp.json --strict-mcp-config --setting-sources project \
  --allowedTools "Skill" "mcp__same-fault" --disallowedTools "Bash" "Write" "Edit" "WebFetch" "WebSearch" "Agent" \
  --output-format stream-json --verbose > run.jsonl < /dev/null
python3 -I - "$1" run.jsonl > "$OUT" <<'PY'
import json,sys,re
print("# Outside agent run: Claude Code (headless) with skills/same-fault/SKILL.md and the Same Fault MCP tools\n# Site host replaced with <site>. The companies are fictional example data.\n")
print("> "+sys.argv[1]+"\n")
for l in open(sys.argv[2]):
    try: e=json.loads(l)
    except ValueError: continue
    if e.get("type")=="system" and e.get("subtype")=="init":
        print("MCP servers:",[(s["name"],s["status"]) for s in e.get("mcp_servers",[])],"\n")
    m=e.get("message") or {}
    for b in (m.get("content") if isinstance(m.get("content"),list) else []):
        if b.get("type")=="tool_use": print("TOOL CALL ",b["name"],json.dumps(b["input"]))
        elif b.get("type")=="tool_result":
            c=b.get("content"); c=c if isinstance(c,str) else " ".join(x.get("text","") for x in c or [])
            print("  RESULT",("(error) " if b.get("is_error") else "")+re.sub(r"https://[^/\"]+\.atlassian\.net","https://<site>",c)[:500].replace("\n"," "),"\n")
        elif b.get("type")=="text" and b["text"].startswith("Base directory for this skill"): print("  (the agent now has the text of SKILL.md)\n")
        elif b.get("type")=="text": print("\nAGENT:",re.sub(r"https://[^/\"]+\.atlassian\.net","https://<site>",b["text"]),"\n")
    if e.get("type")=="result": print("(%s, %d turns, %.0f s)"%(e.get("subtype"),e.get("num_turns",0),e.get("duration_ms",0)/1000))
PY
