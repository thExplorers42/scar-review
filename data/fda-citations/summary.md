# FDA inspection citations: supplier controls and corrective action (medical devices)

**Source:** FDA Data Dashboard, "Inspection Citations" dataset, downloaded 2026-12-20 as `raw/CitationsDataset.xlsx`
(12.1 MB, 284,715 citation rows across all FDA program areas; latest inspection end date in the file: 2026-12-07).
Dashboard: https://datadashboard.fda.gov/ (Inspections → Citations). FDA website content is in the public domain
(see `../fda-warning-letters/evidence_fda_website_policies.txt`).

**Method:** `../scripts/citations_xlsx_to_csv.py` streams the sheet to `citations.csv` (stdlib only). Counts below
keep `Program Area == "Devices"`. Fiscal year = Oct–Sep, from "Inspection End Date". Code matching is by prefix
(`21 CFR 820.50` includes 820.50(a), 820.50(b) …). Reproduce with the snippets in DATA.md.

## Under the old 21 CFR 820 numbering (inspections ending Oct 2008 to Jul 2026)
| Section | What it covers | Device citations (FY2009 on) | Rank among 820 sections |
|---|---|---|---|
| 820.100 | Corrective and preventive action (CAPA) | 6,084 | **1st** |
| 820.30 | Design controls | 6,025 | 2nd |
| 820.198 | Complaint files | 5,621 | 3rd |
| 820.50 | Purchasing controls (supplier evaluation and control) | 3,177 | **4th** |

Per fiscal year (device citations in total / 820.50 / 820.100):
FY2019 2,853 / 215 / 339 · FY2022 1,775 / 134 / 214 · FY2023 2,200 / 177 / 294 · FY2024 1,992 / 135 / 258 ·
FY2025 2,419 / 176 / 307. (FY2020–21 are low because of COVID-era inspection volume.)

## After QMSR took effect (2 Feb 2026 → 7 Dec 2026)
From 2 Feb 2026, FDA cites ISO 13485:2016 clauses directly. Of **1,540** device citations in this period:
- **ISO 13485 clause 8.5.2 "Corrective action procedures not documented": 122 citations, rank 2.**
- **ISO 13485 clause 7.4.1 "Supplier performance not monitored": 95 citations, rank 4.**
- Clause 4.1.5 "External party controls do not include written quality agreements": 43.

## How we use it
One honest line in the pitch: *"Since FDA's new device quality rule took effect on 2 Feb 2026, 'corrective action'
and 'supplier performance not monitored' are the 2nd and 4th most-cited device findings (FDA inspection citation
data, 1,540 citations to 7 Dec 2026)."* No other numbers are derived from this file.

## Limits
- Citations count observations on Form 483s that FDA chose to publish in this dataset; they are not a measure of
  how often problems happen.
- The post-QMSR window is ten months, so its ranks may move.
