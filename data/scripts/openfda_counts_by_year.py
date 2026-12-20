"""Counts by year of event_date_initiated for the selected supplier-related recall records.

Usage: python3 -I openfda_counts_by_year.py <supplier_related_recalls.jsonl> <year_counts_pages_dir> <out_json>

<year_counts_pages_dir> holds raw openFDA count=event_date_initiated responses plus manifest.tsv
(written by the curl commands documented in the README). They are untrusted input: parsed as JSON only.
Stdlib only.
"""
import collections
import csv
import datetime
import json
import os
import sys


def year_of(d):
    # event_date_initiated is "YYYY-MM-DD" in records; count buckets use "YYYYMMDD".
    return d[:4] if d else "missing"


def main():
    jsonl, pages_dir, out_path = sys.argv[1], sys.argv[2], sys.argv[3]

    by_year = collections.Counter()
    by_cat_year = collections.defaultdict(collections.Counter)
    events_by_year = collections.defaultdict(set)
    firms_by_year = collections.defaultdict(set)
    n = 0
    with open(jsonl, encoding="utf-8") as fh:
        for line in fh:
            r = json.loads(line)
            n += 1
            y = year_of(r.get("event_date_initiated"))
            by_year[y] += 1
            by_cat_year[r["root_cause_description"]][y] += 1
            events_by_year[y].add(r.get("res_event_number"))
            firms_by_year[y].add(r.get("recalling_firm"))

    with open(os.path.join(pages_dir, "manifest.tsv"), newline="", encoding="utf-8") as fh:
        manifest = list(csv.DictReader(fh, delimiter="\t"))

    api = {"combined": None, "by_root_cause": {}}
    mismatches = []
    for row in manifest:
        name = row["name"]
        if not name.startswith(("combined_count", "cat")):
            continue
        with open(os.path.join(pages_dir, name.split("|")[0] + ".json"), encoding="utf-8") as fh:
            page = json.load(fh)
        yc = collections.Counter()
        for b in page.get("results", []):
            yc[b["time"][:4]] += b["count"]
        entry = {
            "query_url": row["url"],
            "retrieved_at_utc": row["retrieved_at_utc"],
            "api_daily_buckets": len(page.get("results", [])),
            "api_sum": sum(yc.values()),
            "by_year": dict(sorted(yc.items())),
        }
        if name.startswith("combined_count"):
            local = by_year
            api["combined"] = entry
            label = "combined"
        else:
            cat = name.split("|", 1)[1]
            local = by_cat_year[cat]
            api["by_root_cause"][cat] = entry
            label = cat
        diff = {y: {"saved": local.get(y, 0), "api": yc.get(y, 0)}
                for y in sorted(set(local) | set(yc)) if local.get(y, 0) != yc.get(y, 0)}
        entry["matches_saved_records"] = not diff
        if diff:
            entry["differences"] = diff
            mismatches.append(label)

    out = {
        "description": "Recall records (one row per recalled product, product_res_number) in the selected "
                       "root_cause_description categories, counted by calendar year of event_date_initiated. "
                       "Computed from supplier_related_recalls.jsonl; api_cross_check holds openFDA's own "
                       "count=event_date_initiated results for the same searches, summed by year.",
        "source_file": os.path.basename(jsonl),
        "records_counted": n,
        "date_field": "event_date_initiated",
        "generated_at_utc": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "counts_by_year": dict(sorted(by_year.items())),
        "distinct_recall_events_by_year": {y: len(s) for y, s in sorted(events_by_year.items())},
        "distinct_recalling_firms_by_year": {y: len(s) for y, s in sorted(firms_by_year.items())},
        "counts_by_root_cause_by_year": {c: dict(sorted(v.items())) for c, v in sorted(by_cat_year.items())},
        "root_cause_totals": {c: sum(v.values()) for c, v in sorted(by_cat_year.items())},
        "api_cross_check": api,
        "api_cross_check_all_match": not mismatches,
        "notes": [
            "A recall event (res_event_number) usually covers several product rows, so row counts overstate "
            "the number of distinct recall events; see distinct_recall_events_by_year. An event is counted in "
            "each year in which one of its product rows has its event_date_initiated.",
            "The latest year is partial (data last updated per api_meta.json).",
        ],
    }
    with open(out_path, "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=2, ensure_ascii=False)
    print("records:", n, "| api cross-check all match:", not mismatches, mismatches)
    print("year\trows\tevents\t" + "\t".join(sorted(by_cat_year)))
    for y in sorted(by_year):
        print(y, by_year[y], len(events_by_year[y]), *[by_cat_year[c].get(y, 0) for c in sorted(by_cat_year)], sep="\t")


if __name__ == "__main__":
    main()
