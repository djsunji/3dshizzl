// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: Peilung aus der Wellensumme gegen die wahre Richtung, Mehrdeutigkeit des Adcock,
// Echo, Q-Codes, Standort, alle Flüge mit Wind (Bezug: Verfolgungskurve als eigene Rechnung), Anflug, Übungsfragen und Rechenbeispiele der Texte.
// Aufruf: node vdf-homing/src/pruefen.js
const R = require('./js/05-rechnen.js'), D = R.D2R; let ok = 0, bad = 0;
const check = (n, c, i) => { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : JSON.stringify(i)); } }, dif = (a, b) => Math.abs(R.w180(a - b)), rnd = R.rng(77);
// Eine Welle: beide Antennen finden die Richtung genau
for (let b = 0; b < 360; b++) for (const el of [0, 5, 20, 40]) { const W = [{ b, a: 0.3 + rnd(), ph: rnd() * 6.28, el }]; check('Doppler', dif(R.ringDf(W).b, b) < 0.6, [b, el, R.ringDf(W).b]); check('Adcock', dif(R.adcDf(W).b, b) < (el > 30 ? 1.5 : 0.5), [b, el, R.adcDf(W).b]); const o = R.adcDf([{ ...W[0], b: b + 180 }]), a = R.adcDf(W); check('Adcock: Gegenrichtung nur im Vorzeichen anders', Math.abs(a.vn + o.vn) < 1e-9 && Math.abs(a.ve + o.ve) < 1e-9); }
// Doppler-Bild im Lehrtext: vor der Quelle höher, danach tiefer
for (let b = 0; b < 360; b += 3) { const s = R.ringDf([{ b, a: 1 }]).step, N = R.NRING; s.forEach((v, k) => { const m = R.w180((k + 0.5) / N * 360 - b); if (Math.abs(m) > 15 && Math.abs(m) < 165) check('Vorzeichen der Frequenz', Math.sign(v) === -Math.sign(m), [b, k, v]); }); }
// Q-Codes
for (let q = 0; q < 360; q += 5) for (const v of [-12, 0, 3, 15]) { const c = R.codes(q, v); check('QDR = QDM ± 180', dif(c.qdr, c.qdm + 180) < 1e-9); check('QUJ = QTE ± 180', dif(c.quj, c.qte + 180) < 1e-9); check('Missweisung', dif(c.qdm + v, c.quj) < 1e-9 && dif(c.qdr + v, c.qte) < 1e-9); }
check('Textbeispiel QDM 240, 5° W', R.r3(240 - 180 - 5) === '055');
// Echo: Doppler überall besser als der schlechteste Adcock; ohne Hindernis kein Fehler
for (const ob of ['turbine', 'hangar']) { let a = 0, r = 0; for (let b = 0; b < 360; b += 3) for (const nm of [4, 8]) { const p = R.onRadial(b, nm, 5500), g = R.echoGeo(ob, p), t = R.brgTrue(p); a = Math.max(a, R.echoMax('adc', g, t)); r = Math.max(r, R.echoMax('ring', g, t)); } console.log('Echo', ob, 'Adcock', a.toFixed(1), 'Doppler', r.toFixed(1)); check('Doppler ruhiger', r < 0.5 * a, [ob, a, r]); }
for (let b = 0; b < 360; b += 2) for (const ant of ['ring', 'adc']) { const p = { ...R.onRadial(b, 6, 5500), bank: 0 }, r = R.receive0({ ant, obst: 'none' }, p, 0, true, true); check('kein Fehler ohne Echo', Math.abs(r.err) < 0.6, [b, r.err]); check('Klasse ohne Störung', r.cls === (ant === 'ring' ? 'A' : 'B')); const m = R.receive0({ ant, obst: 'turbine' }, { ...p, bank: 60 }, 0, true, true), n = R.receive0({ ant, obst: 'turbine' }, p, 0, true, true); check('Querlage verschlechtert', m.spread > n.spread); }
check('No bearing über der Station', R.receive0({ ant: 'ring', obst: 'none' }, { ...R.onRadial(0, 0.1, 6000), bank: 0 }, 0, true, true).flag === 'cone'); check('stumm ohne Sendung', R.receive0({ ant: 'ring', obst: 'none' }, R.onRadial(0, 5, 6000), 0, true, false).flag === 'idle');
// Zwei Sender: der deutlich stärkere gewinnt
{ const p = R.onRadial(87, 6, 5500); for (const [nm, near] of [[20, 87], [2, 150]]) { const o = R.onRadial(150, nm, 5500); let m = 0; for (let t = 0; t < 20; t += 0.1) m = Math.max(m, dif(R.receive0({ ant: 'ring', obst: 'none', oth: o }, p, t, true, true).c.qdr, near)); console.log('zweiter Sender', nm, 'NM: grösste Abweichung vom stärkeren', m.toFixed(1)); check('stärkerer Sender gewinnt', m < 12, [nm, m]); } }
// Standort
for (let b = 30; b < 120; b += 5) for (const nm of [7, 10, 13]) { const p = R.onRadial(b, nm, 5500); for (const n of [2, 3]) { const f = R.fixOf(p, n); if (n === 3) check('Standort Klasse A', f.err < 5, [b, nm, f.err]); } check('ein Peiler: kein Ort', R.fixOf(p, 1).p === null); }
// Flüge
const O = { hb: 87, hn: 10, hft: 5500, wd: 0, wk: 0, tout: 200 };
for (let hb = 20; hb <= 110; hb += 15) for (const wd of [0, 60, 120, 180, 240, 300]) for (const wk of [0, 15, 30, 45]) {
  const o = { ...O, hb, wd, wk }; for (const s of ['home', 'track', 'brk']) { const F = R.fly(s, o); check('kommt an ' + s, F.past !== null && F.min < (s === 'home' ? 0.6 : 0.45), [s, hb, wd, wk, F.min]); if (s === 'track') { check('Spur gerade', F.len < o.hn + 0.05); for (const r of F.R) if (F.past === null || r.t < F.past - 15) check('QDM bleibt stehen', dif(r.q, F.want) < 0.3, [hb, wd, wk, r.q]); } if (s === 'home') check('Hundekurve nie kürzer', F.len > o.hn - 0.45, [hb, wd, wk, F.len]); }
  // Regel: QDM wächst = links der Linie. Lage aus dem Kreuzprodukt
  const H = R.fly('hold', o); if (wk) { const a = R.onRadial(hb, 10, 0), u = R.dirT(H.want); for (const r of H.R) if (r.t > 60 && r.t < 200) { const side = (r.x - a.x) * -u.z + (r.z - a.z) * u.x, e = R.w180(r.q - H.want); if (Math.abs(e) > 0.5) check('grösser = links', Math.sign(side) === -Math.sign(e), [hb, wd, wk, side, e]); } } }
// Hundekurve gegen die bekannte Lösung der Verfolgungskurve bei Wind quer (r = f(Winkel)), Ankunftszeit T = d/v / (1 − k²)
for (const wk of [10, 20, 30]) { const q0 = R.w360(R.VAR + 87 + 180), F = R.fly('home', { ...O, wd: q0 + 90, wk }), k = wk / 100, T = 360 / (1 - k * k); check('Hundekurve Zeit', Math.abs(F.past - T) < 25, [wk, F.past, T]); }
{ const F = R.fly('icpt', { ...O, hb: 72, wd: 0, wk: 10 }); check('Linie erreicht', F.min < 0.2 && F.EV.length > 1); check('Peilung am Ende auf 267', F.R.filter(r => r.t > 200 && r.t < F.past - 60).every(r => dif(r.q, 270) < 7)); }
// Rückenwind höchstens 5 kt: mit mehr würde man die andere Piste nehmen, und der Sinkflug käme zu hoch an
for (const s of ['vdf', 'qgh']) for (const [wd, wk] of [[0, 0], [340, 12], [200, 12], [90, 5], [270, 10]]) { const F = R.fly(s, { hb: 17, hn: 4, hft: 3900, wd, wk, tout: 200 }), e = F.P[F.P.length - 1]; check('Anflug endet an der Schwelle', Math.abs(e[0] - R.THR27.x) < 0.1 && Math.abs(e[1]) < 0.12 && e[2] < R.THR_FT + 260, [s, wd, wk, e]); check('fünf Abschnitte', F.ph.map(p => p[1]).join() === 'in,over,turn,fin,vis,end', F.ph); check('nie unter Minimum ohne Sicht', F.P.every(p => p[7] > 3 || p[2] > 1990)); }
// Zahlen in den Texten
check('55 NM', Math.round(R.rangeNm(2000, 0)) === 55); check('123 NM', Math.round(R.rangeNm(10000, 0)) === 123); check('49 NM', Math.round(R.rangeNm(1600, 0)) === 49);
{ const Q = R.rng(5); for (const ty of R.QTYPES) for (let i = 0; i < 400; i++) { const q = R.makeQuestion(Q, ty); check('Frage', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.why, q); } check('Fragen einmalig', new Set(R.QBANK.map(q => q[1])).size === R.QBANK.length); }
console.log(ok + ' Prüfungen in Ordnung' + (bad ? ', ' + bad + ' Fehler' : '')); process.exit(bad ? 1 : 0);
