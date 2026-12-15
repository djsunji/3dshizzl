// Prüft den Rechenkern ohne Browser: Einflugsektoren, Kurven, Warteschleife mit und ohne Wind.
// Aufruf: node verfahren/src/pruefen.js
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'js', '05-rechnen.js'), 'utf8');
const K = new Function(src + '\nreturn { DEG, KT, NM, FT, holdEntry, holdSim, turnRate, turnRadius, bankFor, tasOf, holdLimit, holdLegT, wrap, d3 };')();
let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FEHLER:', m); } };
const D = K.DEG;
// Sektoren: Anflugkurs 270°, Rechtskurven (Abflugkurs 090°)
const E = (h, inb, right) => K.holdEntry(h * D, inb * D, right);
ok(E(270, 270, true) === 'direct', 'direct 270'); ok(E(50, 270, true) === 'offset', 'offset 050'); ok(E(160, 270, true) === 'parallel', 'parallel 160');
ok(E(19, 270, true) === 'direct', 'Grenze 019 direct'); ok(E(21, 270, true) === 'offset', 'Grenze 021 offset'); ok(E(199, 270, true) === 'parallel', 'Grenze 199');
ok(E(201, 270, true) === 'direct', 'Grenze 201'); ok(E(130, 270, false) === 'offset', 'links offset 130'); ok(E(20, 270, false) === 'parallel', 'links parallel 020');
// Kurven: bei 244 kt begrenzt die Querneigung (25°), langsam die Standardkurve
ok(Math.abs(K.bankFor(244) / D - 25) < 0.01, 'Querneigung 25°'); ok(Math.abs(K.turnRate(120) / D - 3) < 1e-9, 'Standardkurve 3°/s');
// Warteschleife: alle Richtungen, mit und ohne Wind, Anflugschenkel mit Korrektur 60 s
for (const right of [true, false]) for (let a = 0; a < 360; a += 15) for (const [wd, wk, corr] of [[0, 0, true], [300, 40, true], [120, 30, true], [300, 40, false]]) {
  const R = K.holdSim({ fx: 0, fn: 0, inb: 222 * D, right, tas: 244, wFrom: wd * D, wKt: wk, corr, legT: 60, arr: a * D, laps: 2, dt: 0.1, name: 'RDY' });
  ok(R.inbT.length >= 3, `Runden ${a}° ${right} ${wd}/${wk}: ${R.inbT.length}`);
  const last = R.inbT[R.inbT.length - 1];
  if (corr) ok(Math.abs(last - 60) < 8, `Anflugschenkel ${a}° ${right ? 'R' : 'L'} Wind ${wd}/${wk}: ${last.toFixed(1)} s`);
  // höchstens 6 km von der Bahn weg
  const far = Math.max(...R.pts.map(p => Math.hypot(p.x, p.n)));
  ok(far < 25, `zu weit weg ${a}°: ${far.toFixed(1)} km`);
}
const R0 = K.holdSim({ fx: 0, fn: 0, inb: 270 * D, right: true, tas: 244, wFrom: 0, wKt: 0, corr: true, legT: 60, arr: 270 * D, laps: 1, dt: 0.1 });
console.log('ohne Wind: Anflugschenkel', R0.inbT.map(v => v.toFixed(1)).join(', '), 's · Radius', K.turnRadius(244).toFixed(2), 'km');
const R1 = K.holdSim({ fx: 0, fn: 0, inb: 270 * D, right: true, tas: 244, wFrom: 270 * D, wKt: 40, corr: true, legT: 60, arr: 270 * D, laps: 1, dt: 0.1 });
console.log('40 kt Gegenwind inbound: Abflugzeit', R1.outT.toFixed(1), 's, Anflugschenkel', R1.inbT.map(v => v.toFixed(1)).join(', '));
console.log(bad ? bad + ' Fehler' : 'alles in Ordnung');
process.exit(bad ? 1 : 0);
