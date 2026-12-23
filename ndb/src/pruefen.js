// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser. Kern der Prüfung: ein nachgebauter Rahmen wird Grad für Grad gedreht und die Spannung
// über eine Schwingung gemessen; das kleinste Signal muss dort liegen, wo die Formel es nennt. Küste: Snellius gegen den schnellsten Weg.
// Aufruf: node ndb/src/pruefen.js
const R = require('./js/05-rechnen.js'), D = R.D2R;
let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }
const dif = (a, b) => Math.abs(R.w180(a - b));
// Rahmen mit der Achse in Richtung a: Spannung im Zeitlauf, quadratisches Mittel (verschiedene Sender: Leistungen addieren)
function rms(W, a) { const G = {}; for (const w of W) (G[w.g || 0] = G[w.g || 0] || []).push(w); let P = 0; for (const g in G) for (let i = 0; i < 24; i++) { const wt = i / 24 * 2 * Math.PI; let v = 0; for (const w of G[g]) v += w.a * Math.cos((w.b - a) * D) * Math.cos(wt - (w.ph || 0)) - (w.h || 0) * Math.sin((w.b - a) * D) * Math.cos(wt - (w.hp || 0)); P += v * v / 24; } return Math.sqrt(P); }
const rnd = R.rng(77);
for (let n = 0; n < 400; n++) {
  const W = [{ b: rnd() * 360, a: 1 }]; if (n % 2) W.push({ b: rnd() * 360, a: rnd() * 0.4, ph: rnd() * 6.28, h: rnd() * 0.4, hp: rnd() * 6.28 }); if (n % 3 === 0) W.push({ b: rnd() * 360, a: rnd() * 0.4, g: 1 });
  let best = [9, 0], top = 0; for (let a = 0; a < 180; a += 0.25) { const v = rms(W, a + 90); if (v < best[0]) best = [v, a]; top = Math.max(top, v); }
  const r = R.solve(W); check('Null', Math.min(dif(r.rb, best[1]), dif(r.rb, best[1] + 180)) < 0.6 || r.blur > 0.8, [n, r.rb, best]); check('Unschärfe', Math.abs(r.blur - best[0] / top) < 0.01, [r.blur, best[0] / top]);
  if (n % 2 === 0 && n % 3) check('Seite', dif(r.rb, W[0].b) < 1e-6);
}
for (let b = 0; b < 360; b++) { const q = R.qeErr(b, 12), k = R.bankErr(b, 30); check('Rumpf Betrag', Math.abs(q) <= 12.01); if (b % 90) { const s = Math.sign(Math.sin(2 * b * D)); check('Rumpf zieht zur Längsachse', Math.sign(q) === -s, [b, q]); check('Querlage zieht zur Querachse', Math.sign(k) === s, [b, k]); } }
check('Rumpf Grösse', Math.abs(Math.max(...[...Array(90)].map((_, b) => Math.abs(R.qeErr(b, 12)))) - 12) < 0.05);
{ const m = x => Math.max(...[...Array(90)].map((_, b) => R.bankErr(b, x))); console.log('Querlage 30/45/60:', m(30).toFixed(1), m(45).toFixed(1), m(60).toFixed(1)); check('30° Querlage rund 4°', m(30) > 3.9 && m(30) < 4.6); check('45° rund 10°', m(45) > 9 && m(45) < 10.5); check('60° rund 20°', m(60) > 18 && m(60) < 20.5); }
// Reichweite
for (const P of [25, 100, 400, 1000, 3000]) { check('viermal Leistung', Math.abs(R.rngLand(4 * P) - 2 * R.rngLand(P)) < 1e-9); check('Ost über Land', Math.abs(R.rangeAt(R.SITES.far, P, 90) / R.NMK - R.rngLand(P)) < 1.2 || R.rngLand(P) > 90, [P, R.rangeAt(R.SITES.far, P, 90) / R.NMK]); for (let b = 0; b < 360; b += 5) { const r = R.rangeAt(R.SITES.pin, P, b) / R.NMK; check('zwischen Land und Meer', r > R.rngLand(P) - 1.2 && r < R.rngSea(P) + 1.2, [P, b, r]); } }
check('Karte', R.isLand(0, 0) && !R.isLand(-100, 0) && R.isLand(100, 100) && !R.isLand(-60, -60));
// Nachteffekt: Grösse nach Entfernung
const E = o => Object.assign({ reg: true, tod: 'day', P: 400, site: 'pin' }, o);
const swing = (e, p) => { let m = 0, bl = 0; for (let t = 0; t < 400; t += 0.5) { const r = R.receive0(e, p, t); m = Math.max(m, Math.abs(r.err)); bl = Math.max(bl, r.blur); } return [m, bl]; }, at = (nm, brg) => { const d = R.dirT(brg); return { x: d.x * nm * R.NMK, z: d.z * nm * R.NMK, ft: 9000, trk: 30, bank: 0 }; };
for (const [n, b] of [['Land', 80], ['Meer', 277]]) console.log(n, [20, 40, 60, 70, 90, 100, 120, 150].map(d => d + ' NM: ' + ['day', 'dusk', 'night'].map(t => swing(E({ tod: t }), at(d, b))[0].toFixed(1)).join('/')).join('  '));
check('Tag ruhig', swing(E({}), at(60, 80))[0] < 1.5); check('Nacht nah ruhig', swing(E({ tod: 'night' }), at(20, 80))[0] < 3); check('Nacht 70 NM Land', swing(E({ tod: 'night' }), at(70, 80))[0] > 10); check('Nacht Meer besser', swing(E({ tod: 'night' }), at(70, 277))[0] < 0.6 * swing(E({ tod: 'night' }), at(70, 80))[0]); check('Dämmerung schlimmer', swing(E({ tod: 'dusk' }), at(60, 80))[0] > swing(E({ tod: 'night' }), at(60, 80))[0]);
// zweite Station: am Tag innerhalb der Reichweite höchstens 5°, Verhältnis 3 : 1
for (let b = 0; b < 360; b += 10) for (const f of [0.4, 0.7, 0.98]) { const d = R.rangeAt(R.SITES.pin, 400, b) * f / R.NMK, p = at(d, b), g1 = R.gMix(R.SITES.pin, p), g2 = R.gMix(R.OTH, p); check('Schutz 3:1 am Tag', g1 / g2 >= 3, [b, f, g1 / g2]); const c = R.coastal(R.SITES.pin, p); check('Fehler am Tag', swing(E({ oth: true }), p)[0] < 5 + Math.abs(c ? c.err : 0), [b, f, swing(E({ oth: true }), p)[0]]); }
{ const p = at(60, 110); console.log('Zweite Station bei 60 NM 110°: Tag', swing(E({ oth: true }), p), 'Nacht', swing(E({ oth: true, tod: 'night' }), p)); check('Nacht: Störung', swing(E({ oth: true, tod: 'night' }), p)[0] > 15); }
// Küste: Snellius am gefundenen Punkt, Biegung von der Senkrechten weg, eingetragener Ort näher an der Küste
for (const s of ['pin', 'cst', 'far']) for (let z = -140; z <= 60; z += 10) for (const x of [-60, -90, -140]) for (const ft of [0, 5000, 20000]) {
  const S = R.SITES[s], p = { x, z, ft }; if (!(p.x < R.coastX(z))) continue; const c = R.coastal(S, p), nrm = R.CBRG - 90, i1 = R.w180(R.brgT(S, c.q) - nrm), i2 = R.w180(R.brgT(c.q, p) - nrm);
  check('Snellius', Math.abs(R.nAt(ft) * Math.sin(i1 * D) - Math.sin(i2 * D)) < 1e-3, [s, x, z, i1, i2]); check('weg vom Lot', Math.abs(i2) >= Math.abs(i1) - 1e-3);
  check('näher an der Küste', R.coastLine(R.plotted(S, p, c.brg)) <= R.coastLine(p) + 0.01, [s, x, z]); check('Höhe hilft', Math.abs(c.err) <= Math.abs(R.coastal(S, { x, z, ft: 0 }).err) + 1e-3); }
console.log('Küste:', [[350, 90], [345, 90], [335, 80], [320, 70], [277, 70]].map(([b, n]) => { const d = R.dirT(b), f = s => { const S = R.SITES[s], p = { x: S.x + d.x * n * R.NMK, z: S.z + d.z * n * R.NMK, ft: 3000 }, c = R.coastal(S, p); return c ? c.err.toFixed(1) + '° (' + c.ang.toFixed(0) + '°)' : '-'; }; return b + ': ' + ['pin', 'cst', 'far'].map(f).join(' '); }).join(' | '));
// Flüge
for (const s of ['over', 'echo', 'storm', 'out']) { const L = []; let m = 0; for (let t = 0; t <= R.ENDT[s]; t += 0.5) { const p = R.place(s, {}, t), r = R.receive0({ echo: s === 'echo', storm: s === 'storm' }, p, t); m = Math.max(m, Math.abs(r.err)); if (t % 10 === 0) L.push(t + ':' + R.dKm(p, R.STN).toFixed(0) + 'km ' + r.err.toFixed(0) + '°'); } console.log(s, m.toFixed(0) + '°', L.join(' ')); if (s !== 'out') check('Fehler sichtbar ' + s, m > 8, m); }
check('Ausfall', R.receive0({ off: true }, R.place('out', {}, 50), 50).sig < 0.01); check('Kegel', Math.abs(R.coneNm(10000) - 1.38) < 0.02, R.coneNm(10000));
// Fragen
{ const Q = R.rng(5); for (const ty of R.QTYPES) for (let i = 0; i < 400; i++) { const q = R.makeQuestion(Q, ty); check('Frage', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.why, q); } const q0 = new Set(R.QBANK.map(q => q[1])); check('Fragen einmalig', q0.size === R.QBANK.length); }
console.log(ok + ' Prüfungen in Ordnung' + (bad ? ', ' + bad + ' Fehler' : '')); process.exit(bad ? 1 : 0);
