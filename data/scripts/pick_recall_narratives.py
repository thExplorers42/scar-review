"""Pick openFDA device recall records whose reason text describes a supplier-caused, physical
nonconformance (molding, machining, assembly, material) from 2015 onwards. Writes a candidate list
for manual selection. Usage: python3 -I pick_recall_narratives.py IN.jsonl OUT.jsonl"""
import json, re, sys
SUP = re.compile(r"\b(supplier|vendor|sub-?tier|contract manufacturer|outsourced|purchased|component manufacturer)\b", re.I)
PHYS = re.compile(r"\b(mold|moulded|molded|molding|crack|burr|flash|dimension|out of spec|out-of-spec|weld|adhesive|bond|seal|tubing|resin|solder|porosity|void|thread|fracture|plating|coating|scratch|particulate|contaminat|incorrect material|wrong material|oversized|undersized|tolerance)\w*", re.I)
seen = set(); out = []
for line in open(sys.argv[1], encoding="utf-8"):
    r = json.loads(line)
    reason = (r.get("reason_for_recall") or "").strip()
    date = r.get("event_date_initiated") or ""
    if date < "2015-01-01" or not SUP.search(reason) or not PHYS.search(reason):
        continue
    key = (r.get("res_event_number"), reason[:120])
    if key in seen:
        continue
    seen.add(key)
    out.append({k: r.get(k) for k in ("product_res_number", "res_event_number", "event_date_initiated",
        "root_cause_description", "product_code", "reason_for_recall", "action", "product_description")})
with open(sys.argv[2], "w", encoding="utf-8") as f:
    for r in out:
        f.write(json.dumps(r, ensure_ascii=False) + "\n")
print(len(out), "candidates")
