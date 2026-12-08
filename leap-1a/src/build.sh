#!/bin/sh
# Baut index.html und leap1a.js aus shell.html und js/*.js.
# Aufruf: ./build.sh [Zielordner], ohne Angabe landen die Dateien eine Ebene höher (neben src/).
set -e
cd "$(dirname "$0")"
OUT="${1:-..}"
mkdir -p "$OUT"
{
  echo '/* CFM LEAP-1A, interaktives Schnittmodell. Quellen: src/js/00-core.js bis 50-app.js, zusammengefügt von src/build.sh */'
  echo '(function () {'
  cat js/00-core.js js/10-model.js js/20-fan.js js/21-core.js js/22-shafts.js js/30-nacelle.js js/35-details.js js/40-systems.js js/50-app.js
  echo '})();'
} > "$OUT/leap1a.js"
cp shell.html "$OUT/index.html"
if command -v node >/dev/null 2>&1; then node --check "$OUT/leap1a.js" && echo "Syntax ok"; fi
echo "gebaut: $OUT/index.html, $OUT/leap1a.js"
