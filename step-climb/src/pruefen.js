// Prüft die Rechnungen und die Lektionen. Aufruf: node step-climb/src/pruefen.js
const fs = require('fs'), path = require('path'), C = require('./js/05-rechnen.js'); let n = 0, bad = 0; const ok = (b, t) => { n++; if (!b) { bad++; console.log('FEHLER:', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
// Atmosphäre
near(C.atm(0).p, 101325, 1, 'p0'); near(C.atm(361).T, 216.65, 0.3, 'Tropopause'); near(C.atm(340).p, 25000, 60, 'FL 340'); near(C.atm(390).p, 19680, 60, 'FL 390'); near(C.st(215, 380).tas, 487.7, 1, 'TAS M0.85');
for (let m = 185; m <= 250; m += 1) {
  const o = C.opt(m), x = C.max(m); ok(x.fl > o.fl + 8, 'MAX über OPT bei ' + m); if (m > 185) ok(o.fl <= C.opt(m - 1).fl + 0.01, 'OPT steigt mit weniger Masse ' + m); ok(x.fl <= 431, 'Zulassung');
  for (let f = 280; f <= 430; f += 5) { const s = C.st(m, f); near(s.Dp + s.Di + s.Dw, s.D, 0.1, 'Widerstand'); ok(C.pen(m, f) >= -0.01, 'Abzug ' + m + ' ' + f); ok(s.ff > 3500 && s.ff < 9000, 'Verbrauch'); }
  // Eichung: CAP 697, Tabelle Off-Optimum, und Daumenregel 1 % Masse = rund 200 ft
  for (const [d, lo, hi] of [[20, 0.7, 1.6], [-20, 0.7, 2], [-40, 2.8, 4.4], [-80, 8.5, 11.5], [-120, 15, 21]]) { const f = o.fl + d; if (f > 215) { const p = C.pen(m, f); ok(p >= lo && p <= hi, `Abzug ${d} bei ${m} t: ${p.toFixed(2)}`); } }
  near(C.opt(m * 0.99).fl - o.fl, 2.1, 1.1, '1 % leichter');
}
for (const m of [190, 215, 240]) { ok(C.opt(m, { M: 0.87 }).fl < C.opt(m, { M: 0.83 }).fl, 'schneller = tiefer'); ok(C.max(m, { dT: 20 }).fl < C.max(m).fl - 15, 'warm: MAX fällt'); near(C.opt(m, { dT: 15 }).fl, C.opt(m).fl, 3, 'warm: OPT bleibt'); ok(C.max(m, { dT: 15 }).by === 'thrust', 'Schub begrenzt'); }
// Wind: am Umkehrpunkt gleich viele NM über Grund je Tonne
for (const m of [200, 215, 230]) for (const [a, b] of [[340, 360], [360, 380], [360, 340]]) for (const w of [-60, 0, 40]) { const x = C.breakEven(m, a, w, b); near(C.st(m, a, { w }).srg, C.st(m, b, { w: x }).srg, 0.01, 'Break-even'); }
near(-C.breakEven(205, 360, 0, 380), 3, 1, 'Text: 3 kt');
// Strecke und Pläne
near(C.R.L, 5184, 2, 'Distanz'); near(C.pos(0).la, 47.46, 0.01, 'Zürich'); near(C.pos(C.R.L).lo, -46.47, 0.01, 'São Paulo');
const ON = [{}, { wind: 1 }, { warm: 1 }, { tfc: 1 }, { wind: 1, warm: 1, tfc: 1 }], F = f => [[C.R.a, f]];
for (const on of ON) {
  const k = JSON.stringify(on), p = C.best(on), b = C.run(p, on), four = C.run(C.best(on, C.FLO), on), cc = C.run('cc', on);
  for (const q of b.pts) { ok(!C.blocked(q.x, q.fl, on), 'besetzt ' + k); ok(q.fl <= C.max(q.m, { dT: q.dT }).fl + 3, 'über MAX ' + k + q.x); }
  for (const f of [300, 320, 340]) ok(C.run(F(f), on).net >= b.net - 15, `fest FL ${f} besser als Stufen ` + k); ok(four.net >= b.net - 15, '4000er besser ' + k); near(b.m + b.fuel / 1000, C.M0, 0.01, 'Masse'); ok(cc.net <= b.net + 60, 'Cruise climb ' + k); ok((b.net - cc.net) / cc.net < 0.005, 'Stufen höchstens 0,5 % mehr ' + k);
  for (let x = 400; x < 4800; x += 200) for (const d of [-300, 300]) for (let i = 1; i < p.length; i++) { const r = p.map(a => a.slice()); r[i][0] += d; if (r[i][0] > r[i - 1][0] && !r.some(a => C.blocked(a[0] + 5, a[1], on)) && C.max(C.at(b, r[i][0]).m, { dT: C.devT(r[i][0], on) }).fl >= r[i][1]) ok(C.run(r, on).net >= b.net - 15, 'verschoben besser ' + k + d); }
}
const S0 = C.run(C.best({}), {}), X340 = C.run(F(340), {}), X300 = C.run(F(300), {}), st = C.best({}).slice(1).map(p => p[0] / C.R.L * 100); near(X340.net - S0.net, 1000, 60, 'Text: 1000 kg'); near(X300.net - S0.net, 4700, 100, 'Text: 4,7 t'); ok(st.length === 2 && Math.abs(st[0] - 22) < 1 && Math.abs(st[1] - 57) < 1, 'Zeitmarken der Stufen'); near(C.lift(230, 20), 80, 3, 'Text: 80 kg'); near(C.st(215, 300).Dp / 1000, 83, 1, 'Text: 83 kN'); near(C.st(215, 360).Dp / 1000, 63, 1, 'Text: 63 kN');
near(C.best({ tfc: 1 }).slice(-1)[0][0] / C.R.L * 100, 69, 2, 'Marke Verkehr'); ok(C.best({ warm: 1 })[2][0] > C.best({})[2][0] + 200, 'warm: später'); ok(C.best({ wind: 1 })[1][0] > C.best({})[1][0] + 500, 'Wind: später');
for (const [m, q] of [[245 - 0.40 * 60, -1], [245 - 0.58 * 60, 1]]) ok(Math.sign(C.pen(m, 360) - C.pen(m, 380)) === q, 'zu früh / jetzt ' + m); near(C.opt(245 - 0.56 * 60).fl, 370, 1.5, 'Lektion Wann steigen');
// Lektionen
const J = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = J('60-lektionen.js'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('let LES')) + 'return LESSONS;')().filter(l => l.t), start = J('70-start.js');
ok(L.length === 22, 'Anzahl Lektionen ' + L.length); const VIEW = { level: 'all side close forces', ridge: 'side along above', route: 'side chase above', fly: 'side chase' }, KEYS = 'fl view t mach dT jet dir how path plan on fly'.split(' ');
for (const l of L) { ok(l.s && l.b && l.x && l.acts.length > 1 && l.labels.length, l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why, 'Frage ' + l.t); ok(VIEW[l.set.mode].split(' ').includes(l.set.view), 'Ansicht ' + l.t); for (const [g] of l.acts) { const [k, v] = g.split(':'); ok(KEYS.includes(k), 'Knopf ' + g); if (k === 'view') ok(VIEW[l.set.mode].split(' ').includes(v), 'Ansicht ' + g); if (k === 'fl') ok(C.FLS.includes(+v), g); if (k === 't') ok(+v >= 0 && +v <= 100, g); } for (const b of l.labels) ok(start.includes(`'${b}`), 'Beschriftung ' + b); }
console.log(`${n - bad} von ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
