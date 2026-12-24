// Rechnet die Tafel der Kenterwahrscheinlichkeiten (js/06-tafel.js) mit dem Rechenkern: 5 Minuten in unregelmässiger See mit Brechern, viele Versuche.
// Das dauert einige Minuten und ist nur nach Änderungen an den Schwimmern oder Wellen in js/05-rechnen.js nötig.
// Aufruf: node helicopter-ditching/src/tafel.js   (rechnet auf vier Kernen; mit zwei Angaben «all 90» nur eine Reihe)
const fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const HS = [2, 3, 4, 5, 6, 7, 8, 9], N = 240, ART = [['all', 90], ['fail', 90], ['all', 45], ['all', 20]];
if (process.argv[2]) { const R = require('./js/05-rechnen.js'), hs = +process.argv[4]; console.log(R.pCap(process.argv[2], hs, N, +process.argv[3], 100)); }
else {
  const J = [], out = {}; for (const [c, b] of ART) { out[c + b] = [[0, 0]]; for (const h of HS) J.push([c, b, h]); }
  const next = () => { const j = J.pop(); if (!j) return; execFile(process.execPath, [__filename, ...j.map(String)], (e, s) => { if (e) throw e; out[j[0] + j[1]].push([j[2], +(+s).toFixed(3)]); next(); }); }; for (let i = 0; i < 4; i++) next();
  process.on('exit', () => { for (const k in out) { const L = out[k].sort((a, b) => a[0] - b[0]); for (let i = 1; i < L.length; i++) L[i][1] = Math.max(L[i][1], L[i - 1][1]); } fs.writeFileSync(path.join(__dirname, 'js', '06-tafel.js'), `// Kenterwahrscheinlichkeit in 5 Minuten nach Wellenhöhe Hs (m), gerechnet mit src/tafel.js (${N} Versuche je Punkt): Schwimmer ganz oder eine Kammer geplatzt, Winkel zu den Wellen in Grad.\nconst PCT = ${JSON.stringify(out)};\nif (typeof module !== 'undefined') module.exports = { PCT };\n`); });
}
