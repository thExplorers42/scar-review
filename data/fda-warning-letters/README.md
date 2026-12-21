# FDA warning letters: real corrective-action responses and the regulator's critique

## What this is
39 cases from 35 FDA warning letters (34 firms, medical devices, letters dated 2021–2026). In each case, FDA
quotes or paraphrases the firm's response to a Form 483 observation about **supplier / purchasing controls**
and then states why the response is not adequate. Each case is one observation: the finding, the firm's response,
FDA's critique and (where present) what FDA asked for.

This is the closest public data to our use case: a real corrective-action response, judged by an experienced
reviewer, with written reasons. We use it (1) to ground the review rules and (2) as a held-out evaluation set for
the reviewer (see `../../eval/`).

## Licence
FDA Website Policies (https://www.fda.gov/about-fda/about-website/website-policies), saved in
`evidence_fda_website_policies.txt`:
> "Unless otherwise noted, the contents of the FDA website (www.fda.gov) — both text and graphics — are not
> copyrighted. They are in the public domain and may be republished, reprinted and otherwise used freely by anyone
> without the need to obtain permission from FDA."

## Files
| File | What |
|---|---|
| `cases.jsonl`, `cases.csv` | the 39 cases (fields below) |
| `raw/<slug>.txt` | plain text of each letter (280 letters fetched), so every quote can be re-checked (not committed; `letters_index.jsonl` has each letter's URL) |
| `letters_index.jsonl` | the 280 fetched letters: URL, firm, date, subject |
| `listing/` | FDA's warning-letter listing export used to find candidates (not committed; `data/scripts/parse_listing.py` rebuilds it from the JSON behind FDA's listing page) |
| `curation/case_spec.jsonl` | paragraph pointers used to cut each quote from the letter |

Fields: `case_id, letter_url, letter_date, firm, product_area, cfr_cite, topic, observation, response_quote,
fda_critique_quote, fda_requested_actions_quote, gap_categories, gap_other_description, supplier_related,
raw_text_file, curator_note`.

## Selection
Letters were found through FDA's warning-letter listing (subjects mentioning CGMP/QSR/Medical Devices/Adulterated)
and full-text search of the fetched letters for purchasing-control citations (21 CFR 820.50 and supplier wording).
A case was kept only when the letter contains both the firm's response and an explicit "not adequate" critique for
that observation. Quotes are cut from the letter text by paragraph pointers and **verified as exact substrings**
(whitespace-normalised) of `raw/<slug>.txt`: 39 of 39 pass (`../scripts/wl_cases.py`, check re-run 2026-12-21).

## Gap categories (FDA's reasons, tagged by hand from the critique text)
| Category | Cases |
|---|---|
| no_evidence_provided | 23 |
| supplier_not_controlled | 22 |
| no_systemic_review | 13 |
| containment_incomplete (product already received or shipped not assessed) | 9 |
| no_effectiveness_check | 6 |
| other | 5 |
| no_timeline | 4 |
| human_error_or_retraining_only | 1 |

## Limits
- FDA often paraphrases the response; the response text is shorter than a real 8D.
- These are a firm answering its regulator, not a supplier answering its customer. The structure of the judgement
  is the same (containment, cause, systemic fix, evidence, effectiveness), which is what we use it for.
- Firm names are real and public. We never show them in the product UI; they appear only in this dataset and the
  evaluation report.
- Only one case is about human error or retraining, so that rule is tested mainly on our labelled synthetic set.
