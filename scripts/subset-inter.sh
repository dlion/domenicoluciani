#!/bin/sh
# Requires fonttools[woff]. Preserve license metadata and the full font fallback.
set -eu
cd "$(dirname "$0")/../assets/fonts/inter"
for weight in Regular Medium SemiBold Bold; do
  pyftsubset "Inter-$weight.woff2" --flavor=woff2 --output-file="Inter-$weight-latin.woff2" \
    --unicodes='U+0000-017F,U+01A0-01A1,U+01AF-01B0,U+0300-036F,U+1EA0-1EF9,U+2000-206F,U+20AC,U+2122,U+2190-2199,U+21A9,U+2212,U+2600,U+2764,U+FEFF,U+FFFD' \
    --name-IDs='*' --layout-features+='tnum,pnum,zero'
done
