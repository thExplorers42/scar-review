"""Minimal stdlib XLSX -> CSV converter (first sheet, or all sheets with --all).
Usage: python3 -I xlsx_to_csv.py <in.xlsx> <out.csv> [--sheet N]"""
import sys, zipfile, csv, re
import xml.etree.ElementTree as ET
NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
      "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}

def col_index(ref):
    letters = re.match(r"([A-Z]+)", ref).group(1)
    n = 0
    for ch in letters:
        n = n * 26 + (ord(ch) - 64)
    return n - 1

def read_xlsx(path, sheet_no=0):
    z = zipfile.ZipFile(path)
    names = z.namelist()
    shared = []
    if "xl/sharedStrings.xml" in names:
        root = ET.fromstring(z.read("xl/sharedStrings.xml"))
        for si in root.findall("m:si", NS):
            shared.append("".join(t.text or "" for t in si.iter("{%s}t" % NS["m"])))
    wb = ET.fromstring(z.read("xl/workbook.xml"))
    sheets = wb.findall("m:sheets/m:sheet", NS)
    rels = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
    relmap = {r.get("Id"): r.get("Target") for r in rels}
    sh = sheets[sheet_no]
    target = relmap[sh.get("{%s}id" % NS["r"])]
    target = target.lstrip("/")
    if not target.startswith("xl/"):
        target = "xl/" + target
    root = ET.fromstring(z.read(target))
    rows = []
    for row in root.iter("{%s}row" % NS["m"]):
        vals = {}
        for c in row.findall("m:c", NS):
            t = c.get("t")
            v = c.find("m:v", NS)
            if t == "s" and v is not None:
                val = shared[int(v.text)]
            elif t == "inlineStr":
                val = "".join(x.text or "" for x in c.iter("{%s}t" % NS["m"]))
            else:
                val = v.text if v is not None else ""
            vals[col_index(c.get("r"))] = val
        if vals:
            mx = max(vals)
            rows.append([vals.get(i, "") for i in range(mx + 1)])
    return [s.get("name") for s in sheets], rows

if __name__ == "__main__":
    sheet_no = 0
    if "--sheet" in sys.argv:
        sheet_no = int(sys.argv[sys.argv.index("--sheet") + 1])
    names, rows = read_xlsx(sys.argv[1], sheet_no)
    with open(sys.argv[2], "w", newline="", encoding="utf-8") as f:
        csv.writer(f).writerows(rows)
    print("sheets:", names, "rows:", len(rows), "first:", rows[0] if rows else None)
