"""Keyword filter: find selected recall records whose reason_for_recall uses supplier wording.

Usage: python3 -I openfda_supplier_keyword_candidates.py <supplier_related_recalls.jsonl> <out_candidates.jsonl> \
           [<out_event_listing.txt>]

Writes every matching product row to <out_candidates.jsonl> (with matched_keywords), and optionally a
human-readable listing grouped by recall event (res_event_number + identical reason text) for manual review.
A keyword match does NOT prove that a supplier caused the problem; it is only a filter for manual reading.
Stdlib only.
"""
import collections
import json
import re
import sys

# label -> regex (case-insensitive). Matched against reason_for_recall only.
KEYWORDS = [
    ("supplier", r"\bsuppliers?\b"),          # also matches "supplier's", "sub-supplier"
    ("sub-supplier", r"\bsub-?suppliers?\b"),
    ("vendor", r"\bvendors?\b"),
    ("purchased", r"\bpurchased\b"),
    ("component manufacturer", r"\bcomponent manufacturers?\b"),
    ("raw material", r"\braw[- ]materials?\b"),
    ("sub-tier", r"\bsub[- ]?tier\b"),
    ("outsourced", r"\boutsourc(?:ed|ing)\b"),
    ("contract manufacturer", r"\bcontract manufactur(?:er|ers|ing)\b"),
    ("subcontractor", r"\bsub-?contractors?\b"),
    ("supplied by", r"\bsupplied by\b"),
    ("third-party manufacturer/supplier", r"\bthird[- ]party (?:manufacturer|supplier)s?\b"),
]
COMPILED = [(label, re.compile(rx, re.IGNORECASE)) for label, rx in KEYWORDS]


def main():
    src, out_jsonl = sys.argv[1], sys.argv[2]
    listing = sys.argv[3] if len(sys.argv) > 3 else None
    n = 0
    hits = []
    per_kw = collections.Counter()
    with open(src, encoding="utf-8") as fh:
        for line in fh:
            r = json.loads(line)
            n += 1
            text = r.get("reason_for_recall") or ""
            matched = [label for label, rx in COMPILED if rx.search(text)]
            if not matched:
                continue
            for m in matched:
                per_kw[m] += 1
            hits.append({
                "product_res_number": r.get("product_res_number"),
                "res_event_number": r.get("res_event_number"),
                "recalling_firm": r.get("recalling_firm"),
                "event_date_initiated": r.get("event_date_initiated"),
                "root_cause_description": r.get("root_cause_description"),
                "product_code": r.get("product_code"),
                "device_name": (r.get("openfda") or {}).get("device_name"),
                "product_description": r.get("product_description"),
                "reason_for_recall": text,
                "action": r.get("action"),
                "matched_keywords": matched,
            })
    with open(out_jsonl, "w", encoding="utf-8") as fh:
        for h in hits:
            fh.write(json.dumps(h, ensure_ascii=False) + "\n")

    groups = collections.OrderedDict()
    for h in sorted(hits, key=lambda x: (x["event_date_initiated"] or "", x["res_event_number"] or "")):
        key = (h["res_event_number"], h["reason_for_recall"])
        groups.setdefault(key, []).append(h)
    print(f"records scanned: {n}; keyword rows: {len(hits)}; distinct (event, reason) groups: {len(groups)}; "
          f"distinct events: {len({k[0] for k in groups})}")
    print("rows per keyword:", dict(per_kw.most_common()))
    print("rows per root cause:", dict(collections.Counter(h["root_cause_description"] for h in hits).most_common()))
    since2015 = [k for k, v in groups.items() if (v[0]["event_date_initiated"] or "") >= "2015"]
    print(f"groups with event_date_initiated >= 2015: {len(since2015)}")
    if listing:
        with open(listing, "w", encoding="utf-8") as fh:
            for i, ((ev, reason), rows) in enumerate(groups.items(), 1):
                h = rows[0]
                fh.write(f"#{i} event={ev} rows={len(rows)} first_prn={h['product_res_number']} "
                         f"date={h['event_date_initiated']} cause={h['root_cause_description']} "
                         f"code={h['product_code']} kw={','.join(h['matched_keywords'])}\n")
                fh.write(f"  firm: {h['recalling_firm']} | device: {h['device_name']}\n")
                fh.write(f"  reason: {reason}\n\n")


if __name__ == "__main__":
    main()
