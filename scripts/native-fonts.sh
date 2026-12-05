#!/bin/bash
# Converts Diet DS's web fonts (WOFF2) to TTF for apps: native/fonts/ (git-ignored), plus
# native/diet-ds-fonts.zip for the GitHub release. Apple and Android font loaders need TTF.
# Needs Python with fontTools and brotli: python3 -m pip install fonttools brotli
# Usage: scripts/native-fonts.sh [python]
set -euo pipefail
cd "$(dirname "$0")/.."
PY=${1:-python3}
OUT=native/fonts
rm -rf "$OUT" && mkdir -p "$OUT/ui" "$OUT/display"
"$PY" - "$OUT" <<'PYEOF'
import sys, glob, os
from fontTools.ttLib import TTFont
out = sys.argv[1]
for src in glob.glob('fonts/*.woff2') + glob.glob('fonts/ui/*.woff2') + glob.glob('fonts/display/*.woff2'):
    rel = os.path.relpath(src, 'fonts')
    f = TTFont(src); f.flavor = None; f.save(os.path.join(out, rel[:-6] + '.ttf'))
PYEOF
cp -r fonts/licenses "$OUT/licenses"
(cd native && rm -f diet-ds-fonts.zip && zip -qr diet-ds-fonts.zip fonts)
echo "$(find "$OUT" -name '*.ttf' | wc -l | tr -d ' ') fonts, native/diet-ds-fonts.zip $(du -h native/diet-ds-fonts.zip | cut -f1)"
