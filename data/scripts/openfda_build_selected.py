"""Build supplier_related_recalls.jsonl from raw openFDA device recall pages.

Usage: python3 -I openfda_build_selected.py <pages_dir> <out_jsonl> <out_build_report_json>

<pages_dir> is the folder written by openfda_download_selected.sh (contains selected/manifest.tsv and
selected/<slug>/page_NNN.json). Pages are untrusted input: they are only parsed as JSON, never executed.
Stdlib only. Streams one page at a time.
"""
import collections
import csv
import json
import os
import sys

KEEP_TOP = [
    "product_res_number",
    "res_event_number",
    "recall_status",
    "event_date_initiated",
    "event_date_posted",
    "event_date_terminated",
    "event_date_created",
    "recalling_firm",
    "product_description",
    "product_code",
    "root_cause_description",
    "reason_for_recall",
    "action",
    "product_quantity",
]
KEEP_OPENFDA = ["device_name", "device_class", "medical_specialty_description", "regulation_number"]


def is_present(v):
    if v is None:
        return False
    if isinstance(v, str) and v.strip() == "":
        return False
    if isinstance(v, (list, dict)) and len(v) == 0:
        return False
    return True


def main():
    pages_dir, out_jsonl, out_report = sys.argv[1], sys.argv[2], sys.argv[3]
    manifest_path = os.path.join(pages_dir, "selected", "manifest.tsv")
    with open(manifest_path, newline="", encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh, delimiter="\t"))

    records = []
    per_cat = collections.OrderedDict()
    field_presence = collections.Counter()
    openfda_types = collections.Counter()
    problems = []
    seen = {}

    for row in rows:
        cat = row["category"]
        info = per_cat.setdefault(cat, {"api_totals_seen": set(), "pages": 0, "records_in_pages": 0,
                                        "first_page_url": None, "retrieved_at_utc": []})
        if info["first_page_url"] is None:
            info["first_page_url"] = row["url"]
        info["retrieved_at_utc"].append(row["retrieved_at_utc"])
        if row["http_code"] != "200":
            problems.append(f"{cat} page {row['page']}: HTTP {row['http_code']}")
            continue
        with open(os.path.join(pages_dir, row["file"]), encoding="utf-8") as fh:
            page = json.load(fh)
        if "error" in page:
            problems.append(f"{cat} page {row['page']}: API error {page['error']}")
            continue
        info["pages"] += 1
        info["api_totals_seen"].add(page["meta"]["results"]["total"])
        for rec in page.get("results", []):
            info["records_in_pages"] += 1
            if rec.get("root_cause_description") != cat:
                problems.append(f"{rec.get('product_res_number')}: root cause {rec.get('root_cause_description')!r} != {cat!r}")
            out = {}
            for k in KEEP_TOP:
                if is_present(rec.get(k)):
                    out[k] = rec[k]
                    field_presence[k] += 1
            ofda = rec.get("openfda") or {}
            kept = {}
            for k in KEEP_OPENFDA:
                v = ofda.get(k)
                openfda_types[(k, type(v).__name__ if v is not None else "absent")] += 1
                if is_present(v):
                    kept[k] = v
                    field_presence["openfda." + k] += 1
            out["openfda"] = kept
            prn = out.get("product_res_number")
            if prn is None:
                problems.append("record without product_res_number")
            elif prn in seen:
                problems.append(f"duplicate product_res_number {prn} (categories {seen[prn]!r} and {cat!r})")
                continue
            else:
                seen[prn] = cat
            records.append(out)

    records.sort(key=lambda r: (r.get("event_date_initiated", ""), r.get("product_res_number", "")))
    with open(out_jsonl, "w", encoding="utf-8") as fh:
        for r in records:
            fh.write(json.dumps(r, ensure_ascii=False) + "\n")

    saved_by_cat = collections.Counter(r["root_cause_description"] for r in records)
    cat_report = []
    for cat, info in per_cat.items():
        totals = sorted(info["api_totals_seen"])
        api_total = totals[0] if len(totals) == 1 else totals
        if len(totals) != 1:
            problems.append(f"{cat}: inconsistent meta.results.total across pages: {totals}")
        saved = saved_by_cat.get(cat, 0)
        cat_report.append({
            "root_cause_description": cat,
            "api_total_meta_results_total": api_total,
            "records_in_downloaded_pages": info["records_in_pages"],
            "records_saved": saved,
            "matches_api_total": saved == api_total,
            "pages": info["pages"],
            "first_page_url": info["first_page_url"],
            "retrieved_at_utc_first_last": [min(info["retrieved_at_utc"]), max(info["retrieved_at_utc"])],
        })

    report = {
        "records_saved_total": len(records),
        "api_total_sum": sum(c["api_total_meta_results_total"] for c in cat_report
                             if isinstance(c["api_total_meta_results_total"], int)),
        "categories": cat_report,
        "distinct_res_event_number": len({r.get("res_event_number") for r in records}),
        "distinct_recalling_firm": len({r.get("recalling_firm") for r in records}),
        "field_presence_counts": dict(sorted(field_presence.items())),
        "openfda_value_types": {f"{k}:{t}": n for (k, t), n in sorted(openfda_types.items())},
        "problems": problems,
    }
    with open(out_report, "w", encoding="utf-8") as fh:
        json.dump(report, fh, indent=2, ensure_ascii=False)
    print(json.dumps({k: report[k] for k in ("records_saved_total", "api_total_sum", "distinct_res_event_number",
                                              "distinct_recalling_firm")}, indent=2))
    for c in cat_report:
        print(f"  {c['root_cause_description']}: api={c['api_total_meta_results_total']} saved={c['records_saved']} "
              f"match={c['matches_api_total']} pages={c['pages']}")
    print("problems:", len(problems))
    for p in problems[:20]:
        print("  ", p)


if __name__ == "__main__":
    main()
