#!/bin/sh
# Requires fonttools[woff]. Preserve license metadata and the full font fallback.
set -eu
cd "$(dirname "$0")/../assets/fonts/inter"
for weight in Regular Medium SemiBold Bold; do
  pyftsubset "Inter-$weight.woff2" --flavor=woff2 --output-file="Inter-$weight-latin.woff2" \
    --unicodes='U+0000-024F,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2212,U+FEFF,U+FFFD' \
    --name-IDs='*' --layout-features='*'
done
