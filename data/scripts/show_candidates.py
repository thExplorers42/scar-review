"""Print candidates of a given kind compactly for manual review.
Usage: python3 -I show_candidates.py <candidates.jsonl> <kind> [maxchars] [start] [count]"""
import json, re, sys
def kind(r):
    h=r['obs_head']+' '+' '.join(r['cites'])
    if re.search(r'820\.50', h) or re.search(r'Clause 7\.4', h) or (re.search(r'ISO 13485', h) and re.search(r'purchas|supplier', h, re.I)): return 'purch'
    if re.search(r'820\.100', h) or (re.search(r'ISO 13485', h) and re.search(r'corrective|preventive', h, re.I)) or re.search(r'Clause 8\.5', h): return 'capa'
    if re.search(r'820\.198', h): return 'complaint'
    if re.search(r'211\.192', h): return 'inv'
    if re.search(r'211\.84', h): return 'comp84'
    if re.search(r'211\.22', h): return 'qu22'
    return 'other'
rows=[json.loads(l) for l in open(sys.argv[1])]
k=sys.argv[2]; mx=int(sys.argv[3]) if len(sys.argv)>3 else 1500
start=int(sys.argv[4]) if len(sys.argv)>4 else 0; cnt=int(sys.argv[5]) if len(sys.argv)>5 else 10**6
sel=[r for r in rows if kind(r)==k or (k=='supother' and kind(r) in ('other','capa','complaint','inv','qu22') and re.search(r'supplier|vendor|purchased|contract manufacturer|component manufacturer|contractor', r['obs_head']+r['evidence']+r['response_eval'], re.I))]
for i,r in enumerate(sel[start:start+cnt], start):
    print(f"#### [{k}-{i}] {r['slug']} | obs {r['obs_no']}")
    print("HEAD:", r['obs_head'][:260])
    print("RESP:", r['response_eval'][:mx].replace("\n"," // "))
    print()
