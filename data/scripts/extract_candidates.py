"""Segment each saved warning-letter text into numbered observations and pull out FDA's evaluation of the
firm's response for each observation. Output: candidates.jsonl (one row per observation that has a
response-evaluation paragraph). These are CANDIDATES for manual review, not final cases.
Usage: python3 -I extract_candidates.py <raw_dir> <out_jsonl>"""
import sys, os, re, json, glob

OBS_RE = re.compile(r"^(\d{1,2})\.\s+(?=\S)(.*)$")
OBS_VERB = re.compile(r"(Failure|failed|Fail|did not|does not|Your firm|You |Inadequate|Lack of|Not |There )", re.I)
RESP_RE = re.compile(r"(response|responses)", re.I)
EVAL_RE = re.compile(r"(not adequate|inadequate|cannot be determined|appears to be adequate|is adequate|appear adequate|appears adequate|adequacy)", re.I)
END_RE = re.compile(r"^(Medical Device Reporting|Unapproved Device|Additional|Conclusion|Your firm should take prompt action|This letter notifies you|"
                    r"Please notify this office|Within fifteen|Repeat observation|CGMP consultant|Data integrity remediation|Responsibilities as a contractor|"
                    r"Drug Production Ceased|Drug shortages|Misbranding|Adulteration Violations|Our inspection also|A follow.?up inspection|"
                    r"Your response should be sent|Corrections and Removals|Unique Device Identification|Electronic Submission|Device Registration)", re.I)

def segment(lines):
    """Yield (obs_no, start_idx, end_idx) for numbered observations."""
    starts = []
    for i, ln in enumerate(lines):
        m = OBS_RE.match(ln)
        if m and OBS_VERB.search(m.group(2)[:120]) and len(m.group(2)) > 40:
            starts.append((int(m.group(1)), i))
    out = []
    for k, (n, i) in enumerate(starts):
        j = starts[k + 1][1] if k + 1 < len(starts) else len(lines)
        # cut at an end-of-violations marker
        for t in range(i + 1, j):
            if END_RE.match(lines[t]) and len(lines[t]) < 200:
                j = t; break
        out.append((n, i, j))
    return out

CITE_RE = re.compile(r"(21 CFR(?: Part)?\s*§?\s*\d{3}\.\d+(?:\([a-z0-9]+\))*|ISO 13485:? ?2016,? Clause \d+(?:\.\d+)*|21 CFR 820\.10\([a-z]\)(?:\(\d\))?)")

def main():
    raw_dir, out = sys.argv[1], sys.argv[2]
    rows = []
    for p in sorted(glob.glob(os.path.join(raw_dir, "*.txt"))):
        txt = open(p, encoding="utf-8").read()
        body = txt.split("=" * 80, 1)[1]
        lines = [l for l in body.split("\n")]
        slug = os.path.basename(p)[:-4]
        url = re.search(r"Source URL: (\S+)", txt).group(1)
        for n, i, j in segment(lines):
            block = lines[i:j]
            head = block[0]
            cites = CITE_RE.findall(head)
            # also look in first two lines in case the cite wraps
            if not cites and len(block) > 1:
                cites = CITE_RE.findall(" ".join(block[:2]))
            # response evaluation
            r0 = None
            for t, ln in enumerate(block):
                if t == 0: continue
                if RESP_RE.search(ln) and EVAL_RE.search(ln):
                    r0 = t; break
            if r0 is None:
                continue
            resp_lines, req_lines = [], []
            in_req = False
            for ln in block[r0:]:
                if re.match(r"^(In response to this letter|In your response to this letter|Please provide|In your response to this Warning Letter)", ln, re.I):
                    in_req = True
                (req_lines if in_req else resp_lines).append(ln)
            evidence = "\n".join(block[1:r0]).strip()
            rows.append({"slug": slug, "url": url, "obs_no": n, "obs_head": head, "cites": cites,
                         "evidence": evidence, "response_eval": "\n".join(x for x in resp_lines if x).strip(),
                         "fda_request": "\n".join(x for x in req_lines if x).strip()})
    with open(out, "w", encoding="utf-8") as f:
        for r in rows: f.write(json.dumps(r, ensure_ascii=False) + "\n")
    print("candidates:", len(rows), "from letters:", len(set(r["slug"] for r in rows)))

main()
