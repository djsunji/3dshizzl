#!/bin/sh
# Baut a321.js und index.html aus js/*.js (alle Dateien, die mit einer Ziffer beginnen, in der Reihenfolge ihrer Namen) und shell.html.
# Aufruf: ./build.sh [Zielordner], ohne Angabe landen die Dateien eine Ebene höher (neben src/). leap1a-geo.js liegt dort schon.
set -e
cd "$(dirname "$0")"
OUT="${1:-..}"
mkdir -p "$OUT"
{
  echo '/* Airbus A321neo, interaktives Systemmodell. Triebwerk: leap1a-geo.js (aus dem LEAP-1A-Schnittmodell) */'
  echo '(function () {'; echo '"use strict";'; echo 'function init() {'
  cat $(ls js/[0-9]*.js | sort) ../../gemeinsam/flugzeug-zeigen.js
  echo '}'
  cat <<'JS'
function start() { try { init(); } catch (e) { console.error('INITERR ' + (e && e.stack || e)); var el = document.getElementById('err'); if (el) { el.style.display = 'flex'; } var l = document.getElementById('load'); if (l) l.classList.add('done'); } }
var fl = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 40px "Barlow Condensed"'), document.fonts.load('500 40px "Barlow Condensed"')]) : Promise.resolve();
Promise.race([fl, new Promise(function (r) { setTimeout(r, 1800); })]).then(function () { requestAnimationFrame(function () { setTimeout(start, 30); }); }, function () { setTimeout(start, 30); });
})();
JS
} > "$OUT/a321.js"
node ../../gemeinsam/flugzeug-rahmen.js shell.html rahmen.json "$OUT/index.html"
node --check "$OUT/a321.js" && echo "Syntax ok"
echo "gebaut: $OUT/index.html, $OUT/a321.js"
