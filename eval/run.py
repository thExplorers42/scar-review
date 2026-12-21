#!/usr/bin/env python3
"""Run the reviewer (the app's real pipeline on Forge: extraction, quote check, rules) over an evaluation set.

    python3 -I eval/run.py fda       # 39 FDA warning-letter cases (data/fda-warning-letters/cases.jsonl)
    python3 -I eval/run.py varied    # the labelled varied replies (eval/varied_cases.json)
    python3 -I eval/run.py varied V18 # only the cases whose id starts with V18

Each case goes to the development-only web trigger (op "evalReply"), which runs the same code as the panel and
saves nothing. Results are cached in eval/results/<set>/<case>.json, so a rerun only does missing cases. Forge LLM
allows unpaid apps about $1 an hour: on a quota error the run stops, and a later rerun picks up where it stopped.
"""
import json
import pathlib
import re
import subprocess
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEV = ROOT / 'tools' / 'dev'
OUT = ROOT / 'eval' / 'results'


def slug(s):
    return re.sub(r'[^A-Za-z0-9]+', '-', s).strip('-')[:120]


def fda_cases():
    for line in open(ROOT / 'data' / 'fda-warning-letters' / 'cases.jsonl'):
        c = json.loads(line)
        yield c['case_id'], {
            'caseId': c['case_id'],
            'summary': f"{c['firm']}: {c['cfr_cite']}",
            'problem': c['observation'],
            'text': c['response_quote'],
            # FDA reviewed the whole response package; only its words about the response are public. No attachments.
            'attachments': [],
        }


def varied_cases():
    for c in json.load(open(ROOT / 'eval' / 'varied_cases.json'))['cases']:
        yield c['id'], {
            'caseId': c['id'],
            'summary': c.get('summary', c['id']),
            'problem': c.get('problem', ''),
            'text': c.get('text', ''),
            'replies': c.get('replies', []),
            'history': c.get('history', []),
            'previousQuestions': c.get('previousQuestions', []),
            'attachments': c.get('attachments', []),
        }


def main():
    which = sys.argv[1] if len(sys.argv) > 1 else 'fda'
    cases = list(fda_cases() if which == 'fda' else varied_cases())
    if len(sys.argv) > 2:
        cases = [(cid, p) for cid, p in cases if any(cid.startswith(x) for x in sys.argv[2:])]
    outdir = OUT / which
    outdir.mkdir(parents=True, exist_ok=True)
    done = 0
    for cid, payload in cases:
        path = outdir / f'{slug(cid)}.json'
        if path.exists():
            done += 1
            continue
        body = json.dumps({'op': 'evalReply', **payload})
        t0 = time.time()
        raw = subprocess.run([str(DEV), body], capture_output=True, text=True, timeout=180).stdout
        try:
            res = json.loads(raw)
        except json.JSONDecodeError:
            print(f'{cid}: bad response {raw[:120]!r}')
            break
        if res.get('error'):
            print(f"{cid}: error {res['error'][:160]}")
            if re.search(r'quota|429|rate', res['error'], re.I):
                print('Quota reached: rerun later to continue.')
            break
        res['caseId'] = cid
        res['wallSeconds'] = round(time.time() - t0, 1)
        path.write_text(json.dumps(res, indent=1, ensure_ascii=False))
        done += 1
        print(f"{done}/{len(cases)} {cid}: {res['verdict']} asked={','.join(res['asked'])} dropped={len(res['dropped'])}")
        time.sleep(1)
    print(f'{done} of {len(cases)} cases have results in {outdir.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
