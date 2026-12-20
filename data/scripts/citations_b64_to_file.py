"""Reassemble a binary file from one or more Playwright browser_evaluate results.

Each input file holds a JSON-encoded string with base64 data (one chunk of the file).
Chunks are decoded separately and concatenated in the order given.

Usage: python3 -I citations_b64_to_file.py OUT_FILE PART1.json [PART2.json ...]
Prints the output size and SHA-256.
"""
import base64
import hashlib
import json
import sys


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    out_path = sys.argv[1]
    data = bytearray()
    for part in sys.argv[2:]:
        with open(part, "r", encoding="utf-8") as fh:
            text = fh.read().strip()
        # The Playwright tool saves the evaluate() result JSON-encoded.
        if text.startswith('"'):
            text = json.loads(text)
        data += base64.b64decode(text, validate=True)
    with open(out_path, "wb") as fh:
        fh.write(data)
    print(f"wrote {out_path}: {len(data)} bytes, sha256 {hashlib.sha256(data).hexdigest()}")


if __name__ == "__main__":
    main()
