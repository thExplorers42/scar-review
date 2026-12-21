#!/usr/bin/env python3
"""Score the cached evaluation results and write eval/REPORT.md.

    python3 -I eval/score.py

FDA set: for each gap category FDA's reviewers wrote down (and that the app covers), did the reviewer raise at least
one rule mapped to it (eval/fda_mapping.json)? This is recall against a real reviewer. FDA lists its main reasons,
not every gap, so extra findings are not counted as errors there.
Varied set: exact expected rules per case, so precision and recall per rule, and verdict accuracy.
"""
import collections
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
RES = ROOT / 'eval' / 'results'


def slug(s):
    return re.sub(r'[^A-Za-z0-9]+', '-', s).strip('-')[:120]


def load(which, cid):
    p = RES / which / f'{slug(cid)}.json'
    return json.loads(p.read_text()) if p.exists() else None


def fda_section():
    mapping = json.loads((ROOT / 'eval' / 'fda_mapping.json').read_text())['in_scope']
    cases = [json.loads(l) for l in open(ROOT / 'data' / 'fda-warning-letters' / 'cases.jsonl')]
    per_cat = collections.defaultdict(lambda: {'n': 0, 'strict': 0, 'lenient': 0})
    rows, run, findings, dropped, ms = [], 0, 0, 0, []
    for c in cases:
        r = load('fda', c['case_id'])
        if not r:
            continue
        run += 1
        asked, pending = set(r['asked']), set(r['pending'])
        findings += len(asked)
        dropped += len(r['dropped'])
        ms.append(r.get('ms') or 0)
        marks = []
        for g in c['gap_categories']:
            if g not in mapping:
                continue
            hit_s = bool(asked & set(mapping[g]))
            hit_l = bool((asked | pending) & set(mapping[g]))
            per_cat[g]['n'] += 1
            per_cat[g]['strict'] += hit_s
            per_cat[g]['lenient'] += hit_l
            marks.append(f"{g} {'✓' if hit_s else ('(pending)' if hit_l else '✗')}")
        rows.append((c['firm'], c['case_id'].split('#')[1], ', '.join(marks) or 'out of scope only', ' '.join(sorted(asked)) or '-'))
    total_n = sum(v['n'] for v in per_cat.values())
    total_s = sum(v['strict'] for v in per_cat.values())
    total_l = sum(v['lenient'] for v in per_cat.values())
    out = ['## 1. Real responses: 39 FDA warning-letter cases', '',
           f'{run} of {len(cases)} cases run. Each case is a firm\'s response to an FDA inspection finding about supplier controls, with FDA\'s written reasons why it was not adequate (data/fda-warning-letters). The reviewer read only the response text, with the finding as the problem statement.', '',
           '| FDA gap category | Cases | Raised by the reviewer | Raised or listed as promised |', '|---|---|---|---|']
    for g, v in sorted(per_cat.items(), key=lambda kv: -kv[1]['n']):
        out.append(f"| {g} | {v['n']} | {v['strict']} ({v['strict'] / v['n']:.0%}) | {v['lenient']} ({v['lenient'] / v['n']:.0%}) |")
    if total_n:
        out.append(f'| **All in-scope gaps** | **{total_n}** | **{total_s} ({total_s / total_n:.0%})** | **{total_l} ({total_l / total_n:.0%})** |')
    out += ['', f'Out of scope: `supplier_not_controlled` (the firm\'s own purchasing controls) and `other`. Questions per case: {findings / max(run, 1):.1f} on average. Quotes dropped because they were not found in the text: {dropped}. Median model time: {sorted(ms)[len(ms) // 2] / 1000 if ms else 0:.1f} s.', '',
            '<details><summary>Per case</summary>', '', '| Firm | Obs. | FDA gaps (✓ raised, ✗ missed) | Rules asked |', '|---|---|---|---|']
    out += [f'| {a} | {b} | {c} | {d} |' for a, b, c, d in rows]
    out += ['', '</details>', '']
    return out


def varied_section():
    cases = json.loads((ROOT / 'eval' / 'varied_cases.json').read_text())['cases']
    tp, fp, fn = collections.Counter(), collections.Counter(), collections.Counter()
    verdict_ok, run, exact, rows = 0, 0, 0, []
    for c in cases:
        r = load('varied', c['id'])
        if not r:
            continue
        run += 1
        exp = c['expect']
        v_ok = r['verdict'] == exp['verdict']
        verdict_ok += v_ok
        if exp['verdict'] == 'acknowledged':
            rows.append((c['id'], exp['verdict'], r['verdict'], '-', '-', '✓' if v_ok else '✗'))
            exact += v_ok
            continue
        want, got = set(exp['asked']), set(r['asked'])
        pend_ok = set(exp.get('pending', [])) <= set(r['pending'])
        for x in got & want: tp[x] += 1
        for x in got - want: fp[x] += 1
        for x in want - got: fn[x] += 1
        ok = got == want and v_ok and pend_ok
        exact += ok
        rows.append((c['id'], exp['verdict'], r['verdict'], ' '.join(sorted(want - got)) or '-', ' '.join(sorted(got - want)) or '-', '✓' if ok else '✗'))
    rules = sorted(set(tp) | set(fp) | set(fn))
    T, F, N = sum(tp.values()), sum(fp.values()), sum(fn.values())
    out = ['## 2. Varied replies with exact expected results', '',
           f'{run} of {len(cases)} synthetic replies run (eval/varied_cases.json; styles: formal 8D, terse email, non-native English, promises with and without dates, a follow-up round, history, attachments, and a prompt-injection attempt). Expected results were written before the first run.', '',
           f'- Cases fully right (every rule, the verdict and the pending items): **{exact} of {run}**',
           f'- Verdict right: {verdict_ok} of {run}',
           f'- All rules together: precision {T / max(T + F, 1):.0%} ({T} of {T + F} questions were expected), recall {T / max(T + N, 1):.0%} ({T} of {T + N} expected questions asked)', '',
           '| Rule | Expected and asked | Asked, not expected | Expected, missed |', '|---|---|---|---|']
    out += [f'| {x} | {tp[x]} | {fp[x]} | {fn[x]} |' for x in rules]
    out += ['', '| Case | Expected verdict | Got | Missed rules | Extra rules | All right |', '|---|---|---|---|---|---|']
    out += [f'| {a} | {b} | {c} | {d} | {e} | {f} |' for a, b, c, d, e, f in rows]
    out.append('')
    return out


def main():
    lines = ['# Review quality: evaluation report', '',
             'Generated by `eval/score.py` from cached runs of the app\'s own pipeline on Forge (`eval/run.py`): the same model, prompt, quote check and rules as the panel.', '']
    lines += fda_section() + varied_section()
    (ROOT / 'eval' / 'REPORT.md').write_text('\n'.join(lines))
    print('\n'.join(lines[:40]))


if __name__ == '__main__':
    main()
