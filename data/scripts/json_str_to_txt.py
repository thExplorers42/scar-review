"""Convert a file containing a single JSON string (as saved by Playwright evaluate) into plain text, in place."""
import json, sys
for p in sys.argv[1:]:
    raw = open(p, encoding="utf-8").read()
    try:
        s = json.loads(raw)
    except Exception:
        print("not json, skipped:", p); continue
    if isinstance(s, str):
        open(p, "w", encoding="utf-8").write(s)
        print("converted:", p, len(s))
    else:
        open(p, "w", encoding="utf-8").write(json.dumps(s, indent=1, ensure_ascii=False))
        print("dumped object:", p)
