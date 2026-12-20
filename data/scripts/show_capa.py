import json, re, sys
exec(open('show_candidates.py').read().split("rows=[json.loads")[0].split('import json, re, sys')[1])
rows=[json.loads(l) for l in open(sys.argv[1])]
k=sys.argv[2]; mx=int(sys.argv[3]); start=int(sys.argv[4]); cnt=int(sys.argv[5])
sel=[r for r in rows if kind(r)==k and re.search(r'not adequate|inadequate', r['response_eval'], re.I)]
print('total', len(sel))
for i,r in enumerate(sel[start:start+cnt], start):
    sup = 'SUP ' if re.search(r'supplier|vendor|purchased|contract manufacturer|component', r['obs_head']+r['evidence']+r['response_eval'], re.I) else ''
    print(f"#### [{k}-{i}] {sup}{r['slug']} | obs {r['obs_no']}")
    print("HEAD:", r['obs_head'][:200])
    print("RESP:", r['response_eval'][:mx].replace("\n"," // "))
    print()
