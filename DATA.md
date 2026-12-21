# DATA.md: what is real, where it came from, and what is synthetic

All sources below are US government works or CC0. Every number in the README, Devpost text or video must come from this file or from `research/voices-and-rules.md`.

## 1. FDA warning letters: 39 curated supplier-related cases

- **Source:** FDA warning letters, https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/compliance-actions-and-activities/warning-letters
- **Licence:** public domain. FDA's website policy says: "Unless otherwise noted, the contents of the FDA website (www.fda.gov) — both text and graphics — are not copyrighted. They are in the public domain and may be republished, reprinted and otherwise used freely by anyone without the need to obtain permission from FDA." (saved in `data/fda-warning-letters/evidence_fda_website_policies.txt`)
- **What we did:**
  - Collected 280 device warning-letter texts (`raw/`) that cite purchasing controls or supplier clauses.
  - Curated 39 cases where FDA quotes the firm's response and says why it falls short.
  - Every quote in `cases.jsonl` was checked to be an exact substring of the letter text (39 of 39 pass).
  - Details: `data/fda-warning-letters/README.md`.
- **Used for:**
  1. The evidence that regulators reject corrective-action responses for the same reasons SQEs do (`research/voices-and-rules.md` §5).
  2. An offline check of the reviewer, with FDA's critique as the reference answer.
- **Limit:** These are firms answering FDA, not suppliers answering a customer. The pattern is the same; the setting is not.

## 2. FDA inspection citations: how often this loop is cited

- **Source:** FDA Data Dashboard, Inspection Citations, https://datadashboard.fda.gov/, downloaded 2026-12-20 (284,715 rows; last inspection end date 2026-12-07).
- **Licence:** public domain (FDA website policy above).
- **What we did:** converted the xlsx to CSV (`scripts/citations_xlsx_to_csv.py`), kept Program Area "Devices", and counted citations per section. See `data/fda-citations/summary.md`.
- **Numbers we use:**
  - CAPA (21 CFR 820.100) is the most-cited old-numbering device section: 6,084 citations, inspections from FY2009 to Jul 2026.
  - Purchasing controls (820.50) is 4th, with 3,177.
  - Since the QMSR took effect on 2 Feb 2026, out of 1,540 device citations, ISO 13485 clause 8.5.2 (corrective action) is 2nd with 122 and clause 7.4.1 ("Supplier performance not monitored") is 4th with 95.
- **Limit:** Citations count published inspection observations. They are not the rate at which problems happen.

## 3. openFDA device recalls: real supplier defects

- **Source:** openFDA device recall API, https://api.fda.gov/device/recall.json. Data last updated 2026-12-18; 60,043 records.
- **Licence:** CC0 1.0. open.fda.gov/license: "unless otherwise noted, the content, data, documentation, code, and related materials on openFDA is public domain and made available with a Creative Commons CC0 1.0 Universal dedication."
- **What we did:**
  - Counted recalls by `root_cause_description` (`counts_by_root_cause.json`). "Nonconforming Material/Component" accounts for 6,012 of 60,030 records with a root cause (10.0%).
  - Selected 9,194 records in supplier-related root-cause categories (`supplier_related_recalls.jsonl`).
  - Picked 7 recalls whose text describes a supplier defect in physical terms (`supplier_narratives_sample.jsonl`, with each record's API URL).
  - One contact e-mail address in a recall's action text is replaced with `<email removed>` in our copy. The record's API URL gives the original.
- **Used for:** the defect scenarios in the demo. Each example SCAR's problem description is adapted from one recall (the table in section 5 lists them). For example, the golden-journey SCAR uses Z-0317-2018: a gap in the supplier's manufacturing seal on a sterile-barrier pouch, with 701 of 3,195 units rejected at post-sterilisation inspection.

## 4. Practitioner evidence (not data in the app)

- Elsmar Cove and Reddit threads, OEM supplier 8D manuals, and job ads, saved under `research/raw/` with URLs and retrieval dates.
- Used to design the rule catalogue (`research/voices-and-rules.md` §4).
- The OEM manuals are copyrighted. We quote short phrases with attribution and never republish them. The rule wording inside the app is our own.

## 5. What is synthetic, and where we say so

| Item | Why synthetic | Where we say so |
|---|---|---|
| Our medical-device company and the supplier companies (all fictional names) | Real firms named in recalls must not be shown as our suppliers | Here, in the README and in the Devpost text. They exist only after an admin clicks **Add example data** |
| Supplier contacts | Email rule: only plus-addressed variants of the demo account or addresses on the demo site | Contact names are fictional; addresses are never shown in docs |
| Supplier 8D replies | No public corpus of real supplier replies exists | Written by us after the patterns in `research/voices-and-rules.md` (operator error, retraining, missing escape cause and so on) |
| Past SCARs (the "imported SCAR log") | History is needed for the repeat-cause checks | Requests labelled `imported-history`; the recall behind each is in the table below |
| Dates of past SCARs | Relative to the demo date | Stated in the description |

The example records and the openFDA recall each defect is adapted from:

| Example SCAR | Supplier (fictional) | Recall |
|---|---|---|
| Seal gap on sterile barrier pouch, part 317036, lot L26-1042 | Calder Packaging | Z-0317-2018 |
| Weld defects on forceps jaw sub-assembly, part KP-3005-J, lot K26-0907 | Kestrel Precision | Z-1638-2026 |
| Leak at bonded junction of extension tubing set, part ET-150, lot B26-388 | Brightwater | Z-0449-2027 |
| Resin composition change without notice, part 2271-RES, lot B26-114 | Brightwater | Z-0699-2019 |
| Low peel strength on sterile barrier pouch, lot L25-0877 | Calder Packaging | None: written by us as earlier history |
| Seal width below specification, lot L26-0311 | Calder Packaging | None: written by us as earlier history |

The records themselves carry no "demo" label in Jira, so the app looks the way it does in daily use.

Nothing synthetic is presented as a measurement. The only statistics shown come from §1 to §3.

## 6. Reproduce

- Warning letters: `scripts/wl_cases.py` (the curation spec is in `data/fda-warning-letters/curation/case_spec.jsonl`).
- Citations: `python3 scripts/citations_xlsx_to_csv.py data/fda-citations/raw/CitationsDataset.xlsx data/fda-citations/citations.csv`, then the counts in `data/fda-citations/summary.md`.
- Recalls: `scripts/openfda_download_selected.sh`, `scripts/openfda_build_selected.py` and `scripts/pick_recall_narratives.py`.
- Large raw files (`openfda-recalls/_pages/`, `fda-warning-letters/listing/`, `fda-citations/citations.csv`, the xlsx and the letter texts) are not committed; the scripts rebuild them.
