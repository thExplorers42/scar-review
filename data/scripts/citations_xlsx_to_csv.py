"""Stream the first worksheet of an .xlsx file to CSV using only the standard library.

Handles shared strings, inline strings, numbers and booleans. Dates stay as the
serial numbers Excel stores (the caller converts them; see citations_compute.py).

Usage: python3 -I citations_xlsx_to_csv.py IN.xlsx OUT.csv
"""
import csv
import re
import sys
import zipfile
import xml.etree.ElementTree as ET

NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
COL_RE = re.compile(r"([A-Z]+)")


def col_index(ref):
    letters = COL_RE.match(ref).group(1)
    n = 0
    for ch in letters:
        n = n * 26 + (ord(ch) - 64)
    return n - 1


def load_shared_strings(zf):
    strings = []
    if "xl/sharedStrings.xml" not in zf.namelist():
        return strings
    with zf.open("xl/sharedStrings.xml") as fh:
        for event, elem in ET.iterparse(fh, events=("end",)):
            if elem.tag == NS + "si":
                strings.append("".join(t.text or "" for t in elem.iter(NS + "t")))
                elem.clear()
    return strings


def first_sheet_path(zf):
    names = zf.namelist()
    sheets = sorted(n for n in names if n.startswith("xl/worksheets/sheet") and n.endswith(".xml"))
    return sheets[0]


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    in_path, out_path = sys.argv[1], sys.argv[2]
    rows = 0
    with zipfile.ZipFile(in_path) as zf:
        shared = load_shared_strings(zf)
        sheet = first_sheet_path(zf)
        with zf.open(sheet) as fh, open(out_path, "w", newline="", encoding="utf-8") as out:
            writer = csv.writer(out)
            for event, elem in ET.iterparse(fh, events=("end",)):
                if elem.tag != NS + "row":
                    continue
                values = {}
                for c in elem.iter(NS + "c"):
                    ref = c.get("r")
                    t = c.get("t")
                    v = c.find(NS + "v")
                    if t == "s" and v is not None:
                        val = shared[int(v.text)]
                    elif t == "inlineStr":
                        is_ = c.find(NS + "is")
                        val = "".join(x.text or "" for x in is_.iter(NS + "t")) if is_ is not None else ""
                    elif t == "b" and v is not None:
                        val = "TRUE" if v.text == "1" else "FALSE"
                    else:
                        val = v.text if v is not None and v.text is not None else ""
                    values[col_index(ref)] = val
                if values:
                    width = max(values) + 1
                    writer.writerow([values.get(i, "") for i in range(width)])
                    rows += 1
                elem.clear()
    print(f"{in_path}: {len(shared)} shared strings, {rows} rows written to {out_path}")


if __name__ == "__main__":
    main()
