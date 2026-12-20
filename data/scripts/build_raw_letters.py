"""Convert fetched FDA warning-letter HTML (article#main-content, saved from fda.gov via the browser)
into plain text files raw/<slug>.txt and an index letters_index.jsonl.
Usage: python3 -I build_raw_letters.py <staging_dir> <out_dir>
Text normalisation: block elements -> line breaks; runs of spaces collapsed; NBSP -> space.
Typographic quotes/apostrophes are kept as published."""
import json, sys, glob, os, re, html
from html.parser import HTMLParser

BLOCK = {"p", "div", "li", "ul", "ol", "h1", "h2", "h3", "h4", "h5", "h6", "tr", "table", "section",
         "header", "aside", "article", "dl", "dt", "dd", "blockquote", "br", "hr", "footer", "nav", "figure"}
SKIP = {"script", "style", "noscript", "svg", "button", "form"}

class T(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []; self.skip = 0
    def handle_starttag(self, tag, attrs):
        if tag in SKIP: self.skip += 1
        if tag in BLOCK: self.out.append("\n")
        if tag in ("td", "th"): self.out.append(" | ")
        if tag == "li": self.out.append("- ")
    def handle_endtag(self, tag):
        if tag in SKIP and self.skip: self.skip -= 1
        if tag in BLOCK: self.out.append("\n")
    def handle_startendtag(self, tag, attrs):
        if tag in BLOCK: self.out.append("\n")
    def handle_data(self, data):
        if not self.skip: self.out.append(data)

def to_text(h):
    p = T(); p.feed(h); p.close()
    s = "".join(p.out).replace("\xa0", " ").replace("\u200b", "")
    lines = [re.sub(r"[ \t\r\f\v]+", " ", ln).strip() for ln in s.split("\n")]
    text = "\n".join(lines)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip() + "\n"

def main():
    stg, outdir = sys.argv[1], sys.argv[2]
    os.makedirs(os.path.join(outdir, "raw"), exist_ok=True)
    idx = []
    for p in sorted(glob.glob(os.path.join(stg, "batch_*.json"))):
        o = json.loads(open(p, encoding="utf-8").read())
        if isinstance(o, str): o = json.loads(o)
        for l in o["letters"]:
            if not l.get("html"): continue
            slug = l["url"].rstrip("/").split("/")[-1]
            text = to_text(l["html"])
            header = (f"Source URL: {l['url']}\nPage title: {l['title']}\nRetrieved: {o['retrieved']} (via browser fetch of fda.gov)\n"
                      f"Text extracted from the page's main article element; NBSP converted to spaces.\n"
                      + "=" * 80 + "\n\n")
            open(os.path.join(outdir, "raw", slug + ".txt"), "w", encoding="utf-8").write(header + text)
            cites = sorted(set(re.findall(r"21 CFR(?: Part)? ?(\d{3}\.\d+)", text)) | set(re.findall(r"\b(8[02]0\.\d{1,3}|211\.\d{1,3})\b", text)))
            idx.append({"slug": slug, "url": l["url"], "title": l["title"], "retrieved": o["retrieved"],
                        "chars": len(text), "cfr_sections_mentioned": cites})
    with open(os.path.join(outdir, "letters_index.jsonl"), "w", encoding="utf-8") as f:
        for r in idx: f.write(json.dumps(r, ensure_ascii=False) + "\n")
    print("letters written:", len(idx))

main()
