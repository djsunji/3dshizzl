// Prüft den Rechenkern (js/05-rechnen.js) ohne Browser: jede Regel gegen die exakte Rechnung und gegen den geflogenen Weg, Lektionsfragen,
// Aufgaben und Übungsfragen.   Aufruf: node mental-maths/src/pruefen.js
const fs = require('fs'), path = require('path');
new Function('window', fs.readFileSync(path.join(__dirname, '..', '..', 'mindesthoehen', 'alpen-data.js'), 'utf8'))(globalThis);
const R = require('./js/05-rechnen.js'), D = Math.PI / 180; let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : JSON.stringify(i)); } }
const near = (a, b, d) => Math.abs(a - b) <= d, X = (id, v) => R.RULE[id].x({ ...R.defs(id), ...v }), M = (id, v) => R.RULE[id].m({ ...R.defs(id), ...v });
// bekannte Werte, von Hand oder aus Tabellen
check('3° bei 140 kt', near(X('rod', { gs: 140 }), 743, 1)); check('Kreis 120 kt', near(X('bank', { v: 120 }), 18.2, 0.1)); check('Radius 120 kt', near(X('rad', { v: 120 }), 0.6366, 0.001));
check('TAS 280 kt FL300', near(R.casTas(280, 30000), 437, 1.5), R.casTas(280, 30000)); check('TAS 200 kt FL150', near(R.casTas(200, 15000), 250, 0.5), R.casTas(200, 15000)); check('Mach 1 in FL350', near(R.isa(35000).a / 0.514444, 576.5, 0.6)); check('Mach 1 in FL390', near(R.isa(39000).a / 0.514444, 573.6, 0.5));
check('ISA hat Dichtehöhe = Druckhöhe', near(R.densAlt(5000, 15 - 1.9812 * 5), 5000, 3)); check('1 hPa am Meer', near(R.pAlt(1003) - R.pAlt(1013), 275, 9)); check('Level-off 4,000 ft/min', near(X('lvl', { vs: 4000 }), 863, 3), X('lvl', { vs: 4000 }));
check('Kälte: ICAO-Tabelle −20 °C, 1,000 ft über Platz auf Meereshöhe: 140 ft', near(R.coldX(1000, 0, -20), 140, 6), R.coldX(1000, 0, -20)); check('Kälte: 0 °C, 2,000 ft: 120 ft', near(R.coldX(2000, 0, 0), 110, 12), R.coldX(2000, 0, 0));
check('Übergangswinkel 45°: weniger als ein Drittel Radius', (1 - Math.cos(45 * D)) < 1 / 3);
// jede Regel über alle Eingaben (Raster): exakte Zahl trifft, Faustregel fliegt den Unterschied, den die Formel nennt
for (const r of R.RULES) {
  const grid = r.ins.reduce((L, i) => { const q = [0, 0.2, 0.4, 0.6, 0.8, 1].map(u => +(Math.round((i.a + (i.b - i.a) * u) / i.st) * i.st).toFixed(4)).map(v => Math.min(i.b, Math.max(i.a, v))), s = [...new Set(q)]; return L.flatMap(v => s.map(x => ({ ...v, [i.k]: x }))); }, [{}]);
  for (const v of grid) {
    if (r.id === 'xw' && v.w > 50) continue; const x = r.x(v), m = r.m(v), E = R.flyRule(r.id, v, x), F = R.flyRule(r.id, v, m); check(r.id + ' Zahl', isFinite(x) && isFinite(m), v); check(r.id + ' exakt trifft', near(E.miss, 0, ['rod', 'climb', 'lvl', 'da', 'hpa', 'cold', 'met'].includes(r.id) ? 0.5 : 0.02), [v, E.miss]);
    check(r.id + ' Weg endlich', [...F.P, ...F.ref].every(p => isFinite(p.x + p.z + p.h + p.hdg)) && F.P.length > 1, v); if (r.id !== 'da' && r.id !== 'te') check(r.id + ' über dem Boden', F.ref.every(p => p.h > R.gFt(p.x, p.z) - 5), v);
    check(r.id + ' im Gelände', F.P.every(p => p.x > R.HG.x0 && p.x < R.HG.x0 + R.HG.nx * R.HG.d && p.z > R.HG.z0 && p.z < R.HG.z0 + R.HG.nz * R.HG.d), v);
    const e = R.last(F.P), z = R.last(F.ref); if (F.P.hit) continue;                               // Lage am Ende gegen «miss»
    if (r.id === 'te') check('te Ende', near(R.relTo(R.WEST, R.TRK, e).r, F.miss, 0.12), [v, F.miss, R.relTo(R.WEST, R.TRK, e)]);
    if (r.id === 'wca') check('wca Ende', near(R.relTo(R.WEST, R.TRK, e).r, F.miss, 0.06) && near(R.relTo(R.WEST, R.TRK, e).a, 60, 0.2), v); if (r.id === 'xw') check('xw Ende', near(R.relTo(R.THR, R.RWH, e).r, F.miss, 0.03) && near(R.relTo(R.THR, R.RWH, e).a, 0, 0.03), [v, F.miss, R.relTo(R.THR, R.RWH, e)]);
    if (['gs', 'time', 'tas', 'mach'].includes(r.id)) check(r.id + ' Ende', near(R.relTo(R.WEST, R.TRK, e).a - R.relTo(R.WEST, R.TRK, z).a, F.miss, 0.03), v); if (r.id === 'rod') check('rod Ende', near(e.h - z.h, F.miss, 3), v); if (r.id === 'climb') check('climb Ende', near(e.h - z.h, F.miss, 3), v);
    if (r.id === 'lvl') check('lvl Ende', near(e.h - v.alt, F.miss, 1), v); if (r.id === 'rad') check('rad Ende', near(R.relTo(R.MITTE, R.TRK, e).r, F.miss, 0.005), v); if (r.id === 'bank') check('bank Ende', near(((e.hdg - R.TRK - F.miss + 540) % 360 + 360) % 360, 180, 0.6), [v, e.hdg, F.miss]);
    if (r.id === 'vor') { const s = R.place(R.MITTE, R.TRK, 0, F.D); check('vor Ende', near(Math.hypot(e.x - s.x, e.z - s.z) / 1.852, 0, 0.12), [v, Math.hypot(e.x - s.x, e.z - s.z)]); }
  }
}
// Gültigkeit, wie sie im Text steht
for (let v = 80; v <= 300; v += 10) check('Bank bis 3°', near(v / 10 + 7, X('bank', { v }), 3), v); for (let a = 0; a <= 90; a++) check('Uhr nie über 14 % zu viel, nie zu wenig', R.clock(a) - Math.sin(a * D) < 0.14 && R.clock(a) - Math.sin(a * D) > -0.011, a);
for (let pa = 2000; pa <= 8000; pa += 500) for (let d = 0; d <= 25; d += 5) check('Dichtehöhe 220 ft', near(M('da', { pa, t: 15 - 2 * pa / 1000 + d }), X('da', { pa, t: 15 - 2 * pa / 1000 + d }), 230), [pa, d]);
for (const t of [-5, -10, -15, -20]) check('Kälte höchstens 10 % zu viel', M('cold', { t }) / X('cold', { t }) < 1.105 && M('cold', { t }) / X('cold', { t }) > 0.98, t); check('sehr kalt zu wenig', M('cold', { t: -30 }) < X('cold', { t: -30 }));
// Aufgaben und Fragen
const G = R.rng(4711); for (const r of R.RULES) for (let i = 0; i < 300; i++) { const v = R.randIn(r.id, G), x = r.x(v); check(r.id + ' Aufgabe in den Grenzen', r.ins.every(q => v[q.k] >= q.a - 1e-9 && v[q.k] <= q.b + 1e-9), v); check(r.id + ' Regel gilt', near(r.m(v), x, Math.max(r.tol(v, x), 1e-9) * 1.001), [v, r.m(v), x]); check(r.id + ' Text', !/NaN|undefined|Infinity/.test(r.ask(v) + r.how(v).join() + R.flyRule(r.id, v, r.m(v)).txt), v); }
let p = null; for (const t of [null, ...R.GROUPS.map(g => g[0]), 'conv']) for (let i = 0; i < 600; i++) { const q = R.makeQuestion(G, t, p); check('Frage', q && q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && !/NaN|undefined|Infinity/.test(q.q + q.a + q.why), q); if (!q) continue; p = q;
  if (q.nums) { const x = R.RULE[q.rule].x(q.v), d = q.nums.map(n => Math.abs(n - x)); check('richtige Antwort am nächsten', d.indexOf(Math.min(...d)) === q.c, q); } if (q.type === 'conv') check('Umrechnung hat Weg', q.why.length > 10); }
console.log(ok + ' Prüfungen in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
