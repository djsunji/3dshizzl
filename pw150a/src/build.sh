#!/bin/sh
# Baut index.html und pw150a.js aus shell.html, dem gemeinsamen Rahmen (../../gemeinsam) und js/*.js.
# Aufruf: ./build.sh [Zielordner], ohne Angabe landen die Dateien eine Ebene höher (neben src/).
set -e
cd "$(dirname "$0")"
OUT="${1:-..}"
mkdir -p "$OUT"
{
  echo '/* Pratt & Whitney Canada PW150A, interaktives Schnittmodell. Quellen: src/js/00-core.js bis 60-start.js, zusammengefügt von src/build.sh */'
  echo '(function () {'
  cat js/00-core.js js/10-model.js js/20-prop.js js/21-core.js js/22-shafts.js js/30-nacelle.js js/35-details.js js/40-systems.js js/50-app.js js/55-lessons.js js/60-start.js
  echo '})();'
} > "$OUT/pw150a.js"
# Rahmen A (Kopfzeile, Panel, Reiter) an den Platzhaltern /*RAHMEN*/ und /*RAHMENJS*/ einsetzen
node -e '
const fs = require("fs"), r = f => fs.readFileSync("../../gemeinsam/" + f, "utf8").replace(/\n$/, "");
const page = fs.readFileSync("shell.html", "utf8");
for (const m of ["/*RAHMEN*/", "/*RAHMENJS*/"]) if (!page.includes(m)) throw new Error("Platzhalter " + m + " fehlt in shell.html");
fs.writeFileSync(process.argv[1], page.replace("/*RAHMEN*/", () => r("rahmen.css")).replace("/*RAHMENJS*/", () => r("rahmen.js")));
' "$OUT/index.html"
node --check "$OUT/pw150a.js" && echo "Syntax ok"
echo "gebaut: $OUT/index.html, $OUT/pw150a.js"
