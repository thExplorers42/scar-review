#!/bin/bash
# Download every openFDA device recall record in the selected (supplier/purchased-material related)
# root_cause_description categories, using search_after paging (Link: rel="next" header), as described at
# https://open.fda.gov/apis/paging/ . Raw pages are saved untouched under <out_dir>/selected/<slug>/.
# Usage: openfda_download_selected.sh <pages_dir>
# Network only (curl). Parsing of the pages is done separately by openfda_build_selected.py (python3 -I).
set -euo pipefail

PAGES_DIR="${1:?usage: $0 <pages_dir>}"
OUT="$PAGES_DIR/selected"
mkdir -p "$OUT"
MANIFEST="$OUT/manifest.tsv"
printf 'category\tpage\thttp_code\tretrieved_at_utc\tfile\turl\n' > "$MANIFEST"

BASE="https://api.fda.gov/device/recall.json"
MAX_PAGES=30   # safety cap per category (largest selected category has ~6,000 records = 7 pages)

# slug|exact root_cause_description string (exact strings as returned by count=root_cause_description.exact)
CATEGORIES=(
  "nonconforming_material_component|Nonconforming Material/Component"
  "component_design_selection|Component design/selection"
  "material_component_contamination|Material/Component Contamination"
  "component_change_control|Component change control"
  "vendor_change_control|Vendor change control"
)

for entry in "${CATEGORIES[@]}"; do
  slug="${entry%%|*}"
  cat_name="${entry#*|}"
  mkdir -p "$OUT/$slug"
  page=1
  # First page: URL built here (search value percent-encoded with jq @uri); later pages: the API's
  # Link rel="next" URL, followed verbatim after checking it points at the same endpoint.
  enc_search=$(jq -rn --arg s "root_cause_description.exact:\"$cat_name\"" '$s|@uri')
  url="$BASE?search=$enc_search&sort=event_date_initiated:asc&limit=1000"
  while :; do
    f="$OUT/$slug/page_$(printf '%03d' "$page").json"
    h="$OUT/$slug/page_$(printf '%03d' "$page").headers.txt"
    t=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
    code=$(curl -sS -D "$h" -o "$f" -w '%{http_code}' "$url")
    printf '%s\t%s\t%s\t%s\t%s\t%s\n' "$cat_name" "$page" "$code" "$t" "${f#$PAGES_DIR/}" "$url" >> "$MANIFEST"
    echo "[$slug] page $page HTTP $code"
    if [ "$code" != "200" ]; then
      echo "ERROR: HTTP $code for $slug page $page; stopping this category" >&2
      break
    fi
    next=$(tr -d '\r' < "$h" | grep -i '^link:' | sed -E 's/^[Ll]ink: *<([^>]*)>.*rel="?[Nn]ext"?.*$/\1/' | head -n 1 || true)
    if [ -z "$next" ]; then
      break   # no Link header: last page
    fi
    case "$next" in
      https://api.fda.gov/device/recall.json\?*) ;;
      *) echo "ERROR: unexpected next URL, not following: $next" >&2; break ;;
    esac
    page=$((page + 1))
    if [ "$page" -gt "$MAX_PAGES" ]; then
      echo "ERROR: page cap reached for $slug" >&2
      break
    fi
    url="$next"
    sleep 0.6
  done
  sleep 0.6
done
echo "done; manifest at $MANIFEST"
