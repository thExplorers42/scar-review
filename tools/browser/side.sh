#!/bin/bash
# side.sh <out.png> <in1.png> [in2.png ...] : crop the right sidebar out of each screenshot and tile them side by side (half size)
out="$1"; shift; i=0; files=()
for f in "$@"; do i=$((i+1)); sips -c 1542 820 --cropOffset 0 2060 "$f" --out "/private/tmp/claude-501/side-$i.png" >/dev/null 2>&1; files+=("/private/tmp/claude-501/side-$i.png"); done
/private/tmp/claude-501/pilenv/bin/python - "$out" "${files[@]}" <<'PY'
import sys
from PIL import Image
out=sys.argv[1]; ims=[Image.open(f) for f in sys.argv[2:]]
w=sum(i.width for i in ims); h=max(i.height for i in ims)
c=Image.new('RGB',(w,h),'white'); x=0
for im in ims: c.paste(im,(x,0)); x+=im.width
c.resize((w//2,h//2)).save(out)
PY
