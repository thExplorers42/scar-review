"""Decode a Playwright-evaluate JSON file of the form "<json string of {url,status,ct,size,retrieved,b64}>" into a binary file.
Usage: python3 -I b64json_to_file.py <in.json> <out_path>"""
import json, sys, base64
raw = open(sys.argv[1], encoding="utf-8").read()
obj = json.loads(raw)
if isinstance(obj, str):
    obj = json.loads(obj)
data = base64.b64decode(obj.pop("b64"))
open(sys.argv[2], "wb").write(data)
print(json.dumps(obj), "-> wrote", len(data), "bytes to", sys.argv[2])
