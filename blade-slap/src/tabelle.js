// Rechnet die BVI-Karte (Fahrt mal Sinkrate) der drei Rotoren und schreibt js/04-tabelle.js. Nur nötig, wenn sich in js/05-rechnen.js die Wirbelspirale oder ein Rotor ändert.
// Aufruf: node blade-slap/src/tabelle.js (einige Sekunden)
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
const E = { k0: 0, dk: 10, nk: 16, f0: -1000, df: 100, nf: 31 }, OFF = { r44: 9, h125: 9, h145: 8 }, W = require('worker_threads');
function karte(id) {
  const e = []; for (let i = 0; i < E.nk; i++) for (let j = 0; j < E.nf; j++) { const kt = E.k0 + i * E.dk; if (kt < 20) { e.push(1e-6); continue; } let s = 0; for (const d of [-33, 0, 33]) { const u = R.umlaufBvi(R.zustand(R.HD[id], { kt, fpm: Math.min(E.f0 + j * E.df + d, kt * 80) })); s += u.rms * u.rms / 3; } e.push(s); }
  // glätten über Nachbarn, dann in dB; die lauteste Stelle zwischen 50 und 80 kt liegt OFF dB (Lehrwert) über dem Grundpegel
  const g = (i, j) => e[Math.min(E.nk - 1, Math.max(0, i)) * E.nf + Math.min(E.nf - 1, Math.max(0, j))], K = [1, 2, 1], q = []; for (let i = 0; i < E.nk; i++) for (let j = 0; j < E.nf; j++) { let s = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) s += g(i + a, j + b) * K[a + 1] * K[b + 1] / 16; q.push(10 * Math.log10(s + 1e-9)); }
  let m = -99; for (let i = 5; i <= 8; i++) for (let j = 0; j < E.nf; j++) m = Math.max(m, q[i * E.nf + j]);
  return q.map(v => Math.round(10 * Math.max(-30, Math.min(OFF[id] + 1, v - m + OFF[id]))) / 10);
}
if (!W.isMainThread) W.parentPort.postMessage(karte(W.workerData));
else Promise.all(Object.keys(OFF).map(id => new Promise((ok, no) => { const w = new W.Worker(__filename, { workerData: id }); w.on('message', ok); w.on('error', no); }))).then(A => { const aus = Object.assign({}, E); Object.keys(OFF).forEach((id, i) => { aus[id] = A[i]; });
  fs.writeFileSync(path.join(__dirname, 'js', '04-tabelle.js'), '// Erzeugt von src/tabelle.js: Blade Slap über dem Grundpegel in dB, je Rotor nk Fahrten (ab k0 kt, Schritt dk) mal nf Sinkraten (ab f0 ft/min, Schritt df).\nconst TAB = ' + JSON.stringify(aus) + ';\nif (typeof module !== \'undefined\') module.exports = TAB;\n');
});
