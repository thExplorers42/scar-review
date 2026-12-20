"""Warning-letter case tool.
  show <raw_dir> <slug> <obs_no> [maxpara]  -> print the observation block as numbered paragraphs/sentences
  build <raw_dir> <spec.jsonl> <listing.jsonl> <out_prefix> -> build cases.jsonl/csv from a spec
Spec line: {"slug":..., "obs":N, "observation":"P0:0-1", "observation_detail":"P1:0-0" (optional),
            "response":"P3:1-3", "critique":"P3:4-5", "gaps":[...], "supplier":bool, "cfr":optional override,
            "area":optional override, "note":optional}
Spans "Pk:i-j" = paragraph k of the observation block, sentences i..j inclusive, taken as ONE contiguous
substring of the saved letter text (so quotes are exact substrings by construction; verified again at build)."""
import sys, os, re, json, csv

OBS_RE = re.compile(r"^(\d{1,2})\.\s+(?=\S)(.*)$")
OBS_VERB = re.compile(r"(Failure|failed|Fail|did not|does not|Your firm|You |Inadequate|Lack of|Not |There |Regarding)", re.I)
END_RE = re.compile(r"^(Medical Device Reporting|Unapproved Device|Additional|Conclusion|Your firm should take prompt action|This letter notifies you|"
                    r"Please notify this office|Within fifteen|Repeat observation|CGMP consultant|Data integrity remediation|Responsibilities as a contractor|"
                    r"Drug Production Ceased|Drug shortages|Misbranding|Adulteration Violations|Our inspection also|A follow.?up inspection|"
                    r"Your response should be sent|Corrections and Removals|Unique Device Identification|Electronic Submission|Device Registration)", re.I)
ABBR = re.compile(r"(?:\be\.g|\bi\.e|\bU\.S|\bNo|\bNos|\bRev|\bMr|\bMs|\bDr|\bInc|\bLtd|\bCo|\bCorp|\bSt|\bvs|\bFig|\bapprox|\bU\.S\.C|\bet al|\bJr|\bSr|\bv|\bCFR|\bSec|\bVol|\bsec|\bpara|\bCl|\bsq)\.$")

def load(raw_dir, slug):
    txt = open(os.path.join(raw_dir, slug + ".txt"), encoding="utf-8").read()
    hdr, body = txt.split("=" * 80, 1)
    off = len(hdr) + 80
    return txt, body, off

def blocks(body):
    lines = body.split("\n")
    pos, acc = [], 0
    for ln in lines:
        pos.append(acc); acc += len(ln) + 1
    starts = []
    for i, ln in enumerate(lines):
        m = OBS_RE.match(ln)
        if m and OBS_VERB.search(m.group(2)[:120]) and len(m.group(2)) > 40:
            starts.append((int(m.group(1)), i))
    out = []
    for k, (n, i) in enumerate(starts):
        j = starts[k + 1][1] if k + 1 < len(starts) else len(lines)
        for t in range(i + 1, j):
            if END_RE.match(lines[t]) and len(lines[t]) < 200:
                j = t; break
        paras = [(pos[t], lines[t]) for t in range(i, j) if lines[t].strip()]
        out.append((n, paras))
    return out

def sentences(p):
    """Return list of (start,end) char spans of sentences in paragraph p."""
    spans, st = [], 0
    for m in re.finditer(r"[.?!][\"”’)]*\s+(?=[A-Z0-9(“\"\[•‘'-])", p):
        end = m.start() + 1
        # extend over closing quotes/brackets
        while end < len(p) and p[end] in "\"”’)":
            end += 1
        if ABBR.search(p[st:m.start() + 1]):
            continue
        spans.append((st, end)); st = m.end()
    if st < len(p):
        spans.append((st, len(p.rstrip())))
    return spans

def find_block(body, obs_no, nth=1):
    hits = [b for b in blocks(body) if b[0] == obs_no]
    if len(hits) < nth:
        raise SystemExit(f"observation {obs_no} (#{nth}) not found")
    return hits[nth - 1][1]

def show(raw_dir, slug, obs_no, maxpara=60, nth=1):
    txt, body, off = load(raw_dir, slug)
    paras = find_block(body, obs_no, nth)
    for k, (pos, p) in enumerate(paras[:maxpara]):
        ss = sentences(p)
        print(f"P{k}:")
        for i, (a, b) in enumerate(ss):
            print(f"   s{i}: {p[a:b]}")

def span(paras, spec, body=None):
    """'Pk:i-j' (one paragraph) or 'Pk:i-Pm:j' (across paragraphs; needs body)."""
    m = re.match(r"P(\d+):(\d+)-(?:P(\d+):)?(\d+)$", spec)
    if not m: raise ValueError(f"bad span {spec}")
    k, i = int(m.group(1)), int(m.group(2))
    k2 = int(m.group(3)) if m.group(3) is not None else k
    j = int(m.group(4))
    pos, p = paras[k]
    ss = sentences(p)
    if k2 == k:
        return p[ss[i][0]:ss[j][1]]
    pos2, p2 = paras[k2]
    ss2 = sentences(p2)
    return body[pos + ss[i][0]: pos2 + ss2[j][1]]

GAPS = {"no_root_cause", "human_error_or_retraining_only", "no_escape_or_detection_cause", "containment_incomplete",
        "no_systemic_review", "no_effectiveness_check", "no_evidence_provided", "no_timeline", "supplier_not_controlled", "other"}

def cite_from(head):
    m = re.search(r"(21 ?CFR(?: Part)?\s*§?\s*\d{3}\.\d+(?:\([a-z0-9]+\))*|ISO 13485:? ?2016,? Clause \d+(?:\.\d+)*|CFR 820\.\d+(?:\([a-z0-9]+\))*)", head)
    if m:
        return re.sub(r"\s+", " ", m.group(1)).replace("§ ", "").replace("21CFR", "21 CFR")
    m = re.search(r"\((21 CFR [^)]+)\)", head)
    return m.group(1) if m else ""

def product_area(txt):
    m = re.search(r"\nProduct:\n\n(.+?)\n\n(?:Recipient|Issuing)", txt, re.S)
    return re.sub(r"\s*\n+\s*", "; ", m.group(1).strip()) if m else ""

def build(raw_dir, spec_path, listing_path, out_prefix):
    listing = {}
    for l in open(listing_path, encoding="utf-8"):
        r = json.loads(l); listing[r["letter_url"].rstrip("/").split("/")[-1]] = r
    cases, errors = [], []
    for ln, l in enumerate(open(spec_path, encoding="utf-8"), 1):
        if not l.strip() or l.lstrip().startswith("//"): continue
        s = json.loads(l)
        try:
            txt, body, off = load(raw_dir, s["slug"])
            paras = find_block(body, s["obs"], s.get("nth", 1))
            head = paras[0][1]
            obs = span(paras, s["observation"], body)
            det = span(paras, s["observation_detail"], body) if s.get("observation_detail") else ""
            # either a sentence span ("response") or exact text ("response_text", verified below)
            resp = s["response_text"] if s.get("response_text") else span(paras, s["response"], body)
            crit = s["critique_text"] if s.get("critique_text") else span(paras, s["critique"], body)
            if s.get("observation_text"): obs = s["observation_text"]
            blk = body[paras[0][0]: paras[-1][0] + len(paras[-1][1])]
            for name, q in (("response_text", s.get("response_text")), ("critique_text", s.get("critique_text"))):
                if q and q not in blk:
                    raise ValueError(f"{name} not found inside this observation block")
            for name, q in (("observation", obs), ("observation_detail", det), ("response", resp), ("critique", crit)):
                if q and q not in txt:
                    raise ValueError(f"{name} not an exact substring")
            bad = set(s["gaps"]) - GAPS
            if bad: raise ValueError(f"unknown gap categories {bad}")
            lr = listing.get(s["slug"], {})
            area = s.get("area") or product_area(txt)
            cases.append({
                "case_id": f"{s['slug']}#obs{s['obs']}" + (s.get("sub") or ""),
                "sub_item": s.get("sub", ""),
                "letter_url": lr.get("letter_url") or re.search(r"Source URL: (\S+)", txt).group(1),
                "letter_date": lr.get("letter_issue_date", ""),
                "posted_date": lr.get("posted_date", ""),
                "firm": lr.get("company_name", ""),
                "issuing_office": lr.get("issuing_office", ""),
                "product_area": area,
                "cfr_cite": s.get("cfr") or cite_from(head),
                "observation_number": s["obs"],
                "observation": obs,
                "observation_detail": det,
                "response_quote": resp,
                "fda_critique_quote": crit,
                "gap_categories": s["gaps"],
                "gap_other_description": s.get("other", ""),
                "supplier_related": bool(s["supplier"]),
                "topic": s.get("topic", ""),
                "fda_requested_actions_quote": span(paras, s["request"], body) if s.get("request") else "",
                "raw_text_file": f"raw/{s['slug']}.txt",
                "curator_note": s.get("note", ""),
            })
        except Exception as e:
            errors.append(f"spec line {ln} ({s.get('slug')} obs {s.get('obs')}): {e}")
    with open(out_prefix + ".jsonl", "w", encoding="utf-8") as f:
        for c in cases: f.write(json.dumps(c, ensure_ascii=False) + "\n")
    with open(out_prefix + ".csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(cases[0].keys()))
        w.writeheader()
        for c in cases:
            c2 = dict(c); c2["gap_categories"] = ";".join(c["gap_categories"]); w.writerow(c2)
    print("cases:", len(cases), "errors:", len(errors))
    for e in errors: print("  ", e)

if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "show":
        show(sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]) if len(sys.argv) > 5 else 60,
             int(sys.argv[6]) if len(sys.argv) > 6 else 1)
    elif cmd == "build":
        build(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5])

def mshow(raw_dir, items, maxresp=5, sent_max=400):
    """Compact view: head (P0), first evidence para (first 2 sentences), and response paragraphs."""
    RESP = re.compile(r"(response|responses)", re.I)
    EVAL = re.compile(r"(not adequate|inadequate|cannot be determined|adequacy)", re.I)
    for it in items:
        slug, obs = it.rsplit(":", 1)
        nth = 1
        if "#" in obs: obs, nth = obs.split("#"); nth = int(nth)
        txt, body, off = load(raw_dir, slug)
        try:
            paras = find_block(body, int(obs), nth)
        except SystemExit as e:
            print(f"==== {slug} obs {obs}: {e}"); continue
        r0 = next((k for k, (pos, p) in enumerate(paras) if k > 0 and RESP.search(p) and EVAL.search(p)), None)
        print(f"==== {slug} obs {obs}  (paras={len(paras)}, first_resp=P{r0})")
        show_idx = [0, 1] + (list(range(r0, min(len(paras), r0 + maxresp))) if r0 else [])
        for k in sorted(set(i for i in show_idx if i < len(paras))):
            pos, p = paras[k]
            ss = sentences(p)
            lim = 2 if (k == 1 and r0 and r0 > 1) else len(ss)
            print(f"P{k}: " + " ".join(f"[s{i}] {p[a:b][:sent_max]}" for i, (a, b) in enumerate(ss[:lim])))

if __name__ == "__main__" and sys.argv[1] == "mshow":
    mshow(sys.argv[2], sys.argv[3].split(","))
