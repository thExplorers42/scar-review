"""Parse the FDA warning-letter datatable JSON (saved from the page's own /datatables/views/ajax endpoint)
into a clean CSV/JSONL listing with letter URLs.
Usage: python3 -I parse_listing.py <listing_all.json> <out_prefix>"""
import json, sys, re, csv, html
raw = open(sys.argv[1], encoding="utf-8").read()
obj = json.loads(raw)
if isinstance(obj, str):
    obj = json.loads(obj)
rows = []
def strip(s):
    s = re.sub(r"<br\s*/?>", " ", s or "")
    s = re.sub(r"<[^>]+>", "", s)
    return html.unescape(re.sub(r"\s+", " ", s)).strip()
for d in obj["data"]:
    m = re.search(r'href="([^"]+)"', d[2])
    url = ("https://www.fda.gov" + m.group(1)) if m and m.group(1).startswith("/") else (m.group(1) if m else "")
    t0 = re.search(r'datetime="([^"]+)"', d[0]); t1 = re.search(r'datetime="([^"]+)"', d[1])
    rows.append({
        "posted_date": strip(d[0]), "letter_issue_date": strip(d[1]),
        "posted_datetime": t0.group(1) if t0 else "", "issue_datetime": t1.group(1) if t1 else "",
        "company_name": strip(d[2]), "issuing_office": strip(d[3]), "subject": strip(d[4]),
        "response_letter": strip(d[5]), "closeout_letter": strip(d[6]), "letter_url": url,
    })
out = sys.argv[2]
with open(out + ".jsonl", "w", encoding="utf-8") as f:
    for r in rows:
        f.write(json.dumps(r, ensure_ascii=False) + "\n")
with open(out + ".csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
print("recordsTotal:", obj.get("recordsTotal"), "parsed:", len(rows), "retrieved:", obj.get("retrieved"))
from collections import Counter
years = Counter(r["issue_datetime"][:4] for r in rows)
print("by issue year:", sorted(years.items()))
offices = Counter(r["issuing_office"] for r in rows)
print("top offices:", offices.most_common(12))
print("missing url:", sum(1 for r in rows if not r["letter_url"]))
