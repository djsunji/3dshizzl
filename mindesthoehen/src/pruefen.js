// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Gelände, Flächen, Funkempfang, Höhenmesser, Flugflächen, alle Flüge,
// die festen Zahlen in den Lektionen und die Fragen.
// Aufruf: node mindesthoehen/src/pruefen.js
const fs = require('fs'), path = require('path');
new Function('window', fs.readFileSync(path.join(__dirname, '..', 'alpen-data.js'), 'utf8'))(globalThis);
const R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const near = (a, b, d) => Math.abs(a - b) <= d, segs = [...R.RT.W12.seg, ...R.RT.W47.seg], day = (o = {}) => ({ fl: true, qnh: 1013, dT: 0, ws: 0, ...o });

// Gelände: bekannte Gipfel (m), Raster 350 m mit eingesetzten Gipfeln
for (const [n, la, lo, h] of [['Dufourspitze', 45.9369, 7.8668, 4634], ['Dom', 46.0940, 7.8589, 4545], ['Finsteraarhorn', 46.5372, 8.1262, 4274], ['Piz Bernina', 46.3822, 9.9081, 4049]]) {
  const p = R.ll(la, lo); const m = R.maxIn(p.x - 1, p.x + 1, p.z - 1, p.z + 1).m; check(n, near(m, h, 40), m);
}
check('Milano flach', R.hM(R.P.LOM.x, R.P.LOM.z) < 260, R.hM(R.P.LOM.x, R.P.LOM.z));

// Zuschlag und Runden
check('Zuschlag 5,000', R.minAlt(5000) === 6000); check('Zuschlag über 5,000', R.minAlt(5001) === 7100); check('Frage 5,620', R.minAlt(5620) === 7700); check('runden', R.up100(7600) === 7600 && R.up100(7601) === 7700);

// Luftstrassen: Reihenfolge der Mindesthöhen, unabhängig nachgemessenes Gelände, Empfang auf der MEA
for (const s of segs) {
  const n = s.r + ' ' + s.a.id + '-' + s.b.id; check(n + ' MEA ≥ MOCA', s.mea >= s.moca); check(n + ' MORA ≥ MOCA', s.mora >= s.moca); check(n + ' volle 100', s.moca % 100 === 0 && s.mea % 100 === 0 && s.mora % 100 === 0); check(n + ' Empfang', s.mea >= s.rec, s.rec);
  const L = Math.hypot(s.b.x - s.a.x, s.b.z - s.a.z), ux = (s.b.x - s.a.x) / L, uz = (s.b.z - s.a.z) / L; let m5 = 0, m10 = 0;
  for (let u = 0; u <= L; u += 0.4) for (let v = -18.4; v <= 18.4; v += 0.4) { const g = R.gFt(s.a.x + ux * u - uz * v, s.a.z + uz * u + ux * v); if (Math.abs(v) <= 9.2) m5 = Math.max(m5, g); m10 = Math.max(m10, g); }
  check(n + ' Gelände 5 NM', m5 <= s.hi.ft + 150 && m5 > s.hi.ft - 500, [m5, s.hi.ft]); check(n + ' Gelände 10 NM', m10 <= s.lo.ft + 150, [m10, s.lo.ft]);
  if (s.mca) check(n + ' MCA = nächste MEA', s.mca === R.RT[s.r].seg[s.i + 1].mea);
}
const W = R.RT.W12, U = R.RT.W47;
check('W12 MEA', W.seg.map(s => s.mea).join() === '5000,8200,12500,12000,9500,5000', W.seg.map(s => s.mea)); check('W12 Kurs', near(W.seg[0].trk, 169, 0.5)); check('W12 Länge', near(W.L, 109, 0.5)); check('COP nicht in der Mitte', !near(W.cop, W.L / 2, 2));
check('W47 MEA über MOCA', U.seg[2].mea === 15200 && U.seg[2].moca === 12700, [U.seg[2].mea, U.seg[2].moca]); check('W47 COP bei GOTAR', near(U.cop, U.d[2], 1e-6));
for (let d = 0; d <= W.L; d += 1) { const p = W.at(d); check('W12 Empfang bei ' + d, R.losFt(R.P[W.vorAt(d)], p.x, p.z) <= W.seg[p.i].mea + 1); }

// Grid MORA und MSA
for (const c of R.CELLS) { let m = 0; for (let x = c.x0 + 0.2; x < c.x1; x += 0.5) for (let z = c.z0 + 0.2; z < c.z1; z += 0.5) m = Math.max(m, R.gFt(x, z)); check(`Feld ${c.la}/${c.lo}`, c.alt === R.minAlt(c.hi.ft) && m <= c.hi.ft + 1, [m, c.hi.ft]); }
const cell = (a, o) => R.CELLS.find(c => c.la === a && c.lo === o);
check('Felder der Lektionen', cell(46, 8).alt === 16100 && cell(46, 7).alt === 17000 && cell(45, 7).alt === 17300 && cell(45, 8).alt === 11200 && cell(46, 9).alt === 15300);
check('Gipfel der Felder', R.peakName(cell(46, 8).hi) === 'Finsteraarhorn' && R.peakName(cell(46, 7).hi) === 'Dom' && R.peakName(cell(45, 7).hi) === 'Dufourspitze');
for (const v in R.MSA) for (const s of R.MSA[v]) { const p = R.P[v]; check('MSA ' + v, s.alt >= s.hi.ft + 1000 && s.alt < s.hi.ft + 1100); check('MSA Radius', R.nm(p, s.hi) <= 25.01); check('MSA Süden: 090 bis 270 vom Funkfeuer aus', s.f === 90 ? s.hi.z > p.z - 3 : s.hi.z < p.z + 3, s); }

// Höhenmesser: Tabelle aus Doc 8168, 30 ft je hPa, 4 % je 10 °C, Umkehrung
for (const [w, e] of [[20, 53], [40, 201], [60, 455], [80, 812]]) check('Wind ' + w, near(R.windErr(w), e, 4), R.windErr(w));
check('QNH 980', near(R.trueFt(13000, day({ qnh: 980 })), 12010, 1)); check('QNH eingestellt', R.trueFt(13000, day({ qnh: 980, fl: false })) === 13000); check('ISA −30', near(13000 - R.trueFt(13000, day({ fl: false, dT: -30 })), 1392, 2));
for (const qnh of [975, 1013, 1035]) for (const dT of [-35, 0, 20]) for (const ws of [0, 60]) for (const M of [5000, 12500, 17300]) { const o = day({ qnh, dT, ws }); check('Umkehrung', near(R.trueFt(R.needInd(M, o, true), o, true), M, 0.5), [qnh, dT, ws, M]); }

// Flugfläche nach der Halbkreisregel
for (const [f, t, e] of [[12500, 169, 130], [14215, 169, 150], [13000, 169, 130], [13001, 169, 150], [12500, 349, 140], [14200, 169, 150], [100, 0, 10], [5000, 180, 60]]) check(`FL ${f}/${t}`, R.levelFor(f, t) === e, R.levelFor(f, t));
for (const route of ['W12', 'W47', 'direct']) for (const by of ['mea', 'mora', 'grid']) for (const qnh of [980, 1013, 1030]) for (const dT of [-30, 0]) { const o = day({ route, by, qnh, dT, ws: 40 }), p = R.plan(o); check('Plan reicht ' + route, p.rows.every(r => R.trueFt(p.fl * 100, o, r.mt) >= r.min - 1), [by, qnh, dT, p.fl]); check('Plan nicht zu hoch', p.rows.some(r => R.trueFt(p.fl * 100 - 2000, o, r.mt) < r.min), [route, by, p.fl]); }
check('Lektion tiefste Fläche', R.plan(day({ route: 'W12', by: 'mea' })).fl === 130 && R.plan(day({ route: 'W12', by: 'mea', qnh: 990, dT: -20 })).fl === 150);

// Flüge: ohne Sprünge, richtige Ergebnisse
const F = o => R.fly({ ...day(), fl: false, ...o }), at = (f, i) => f.IND[f.SEG.findIndex(s => s === i)];
for (const o of [{ mode: 'cruise', alt: 13000 }, { mode: 'w47', alt: 17000 }, { mode: 'climb', alt: 13000, grad: 250 }, { mode: 'climb', alt: 13000, grad: 250, hold: true }, { mode: 'climb', alt: 13000, grad: 350 }, { mode: 'dep', at: 14, use: 'route' }, { mode: 'dep', at: 30, use: 'route' }, { mode: 'dep', at: 30, use: 'grid' }, { mode: 'direct', alt: 18000 }]) {
  const f = F(o), n = JSON.stringify(o); check('kein Boden ' + n, f.hit < 0);
  for (let i = 1; i < f.n; i++) { check('Sprung Ort ' + n, Math.hypot(f.X[i] - f.X[i - 1], f.Z[i] - f.Z[i - 1]) < 1.2, i); check('Sprung Höhe ' + n, Math.abs(f.IND[i] - f.IND[i - 1]) < 420, i); }
}
check('direkt 12,000 trifft', F({ mode: 'direct', alt: 12000 }).hit > 0);
check('250 ft/NM zu tief', at(F({ mode: 'climb', alt: 13000, grad: 250 }), 2) < 12500); check('350 ft/NM reicht', at(F({ mode: 'climb', alt: 13000, grad: 350 }), 2) >= 12500); check('Warteschleife reicht', at(F({ mode: 'climb', alt: 13000, grad: 250, hold: true }), 2) >= 12400, at(F({ mode: 'climb', alt: 13000, grad: 250, hold: true }), 2));
for (const use of ['route', 'grid']) for (const a of [14, 30]) { const f = F({ mode: 'dep', at: a, use }); for (let i = 0; i < f.n; i++) { const m = R.minsAt('W12', f.SEG[i], f.X[i], f.Z[i]); check('Notabstieg über ' + use, f.IND[i] >= (use === 'grid' ? m.grid : m.mora) - 1, [a, f.D[i], f.IND[i]]); } check('am Ende 10,000 oder Grid', f.IND[f.n - 1] <= 11200); }

// Fragen: vier verschiedene Antworten, Lösung vorhanden
for (const q of R.QBANK) check('Frage ' + q[1], q[2].length === 4 && new Set(q[2]).size === 4 && q[3]);
{ const r = R.rng(7); for (const t of [null, 'def', 'rule', 'alt', 'chart', 'calc']) for (let i = 0; i < 400; i++) { const q = R.makeQuestion(r, t, ''); check('Übung ' + q.q, q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4 && !/NaN|undefined|-\d/.test(q.a.join()), q.a); } }
console.log(`${ok} Prüfungen in Ordnung, ${bad} Fehler`); process.exit(bad ? 1 : 0);
