// Prüft die Rechnungen und die Lektionen ohne Browser. Aufruf: node sonic-boom/src/pruefen.js
const fs = require('fs'), path = require('path'), B = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (t, c) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, e) => Math.abs(a - b) <= e, F = B.FT;
// Machkegel und Grenzmachzahl
ok('Mach 2: 30°', near(B.mu(2), 30, 1e-9)); ok('Grenzmachzahl in 36 000 ft', near(B.cutoff(36000 * F), 1.15, 0.01)); ok('Grenzmachzahl in 30 000 ft (USAF: etwa 1.12)', near(B.cutoff(30000 * F), 1.12, 0.01));
for (const ft of [20, 36, 52]) { const h = ft * 1000 * F, c = B.cutoff(h); ok(ft + ': darunter kein Knall', !B.ray(c - 0.01, h, 0).hit && B.edge(c - 0.01, h) === null && B.boom('conc', c - 0.01, h, 0) === null); ok(ft + ': darüber Knall', B.ray(c + 0.01, h, 0).hit); }
// Strahlen: Rand des Teppichs, Umkehr, Verzögerung
for (const [M, ft] of [[2, 52], [1.4, 36], [1.4, 55]]) { const h = ft * 1000 * F, e = B.edge(M, h); ok(M + ': innerhalb trifft', B.ray(M, h, e.ph - 0.3).hit); ok(M + ': ausserhalb kehrt um', !B.ray(M, h, e.ph + 0.5).hit && B.ray(M, h, e.ph + 0.5).turned); ok(M + ': Regel 1 Meile je 1000 ft', near(2 * e.y / 1609 / ft, 1, 0.35)); const r = B.ray(M, h, 0), d = r.t - r.x / (M * B.a(h)); ok(M + ': 2 bis 60 s nach dem Überflug', d > 2 && d < 60); }
ok('Teppich wächst mit der Höhe', B.edge(1.4, 15000).y > B.edge(1.4, 8000).y);
// Überdruck: NASA FS-016 und der Ablauf
{ const c = B.boom('conc', 2, 52000 * F, 0); ok('Concorde 1.94 psf', near(c.dp / B.PSF, 1.94, 0.08)); ok('Concorde: Dauer', c.dt > 0.15 && c.dt < 0.4); const f = B.boom('fa18', 1.4, 36000 * F, 0); ok('Jäger: etwa 0.1 s', near(f.dt, 0.1, 0.03)); ok('Jäger leiser bei gleicher Lage', B.boom('fa18', 1.7, 14600, 0).dp < B.boom('conc', 1.7, 14600, 0).dp); ok('höher ist leiser', B.boom('fa18', 1.4, 14600, 0).dp < B.boom('fa18', 1.4, 6096, 0).dp); ok('zur Seite leiser', B.boom('conc', 2, 15850, 28000).dp < c.dp); ok('ausserhalb nichts', B.boom('conc', 2, 15850, 62000) === null); }
// Beschleunigen und Bremsen
{ const a = B.flight('acc', 1.5, 36000 * F), f = B.focus(a), u = B.under(a).filter(Boolean); ok('Brennlinie vor dem Ende', f && f.x === Math.min(...u.map(q => q.x))); ok('Brennlinie ist nicht der erste Knall', u[0].x > f.x); const d = B.flight('dec', 2, 55000 * F), v = B.under(d).filter(Boolean), m = Math.max(...v.map(q => q.x)) / 1000; ok('letzter Knall vor der Küste', m < 66 && m > 0); ok('am Schluss Unterschall', d.L[d.L.length - 1].M < 1); }
// Druckwelle
for (const id of ['conc', 'fa18', 'x59']) { const c = q => B.shocks(B.aged(id, q), 0.015).length; ok(id + ': Stösse am Flugzeug', c(0) === B.NEAR[id].s.length); ok(id + ': am Boden', id === 'x59' ? c(1) >= 6 : c(1) === 2); const s = q => B.aged(id, q).reduce((a, b) => a + b, 0); ok(id + ': Summe bleibt null', Math.abs(s(1)) < 2); }
// Flächen und Widerstand, NACA RM SL54J25
ok('YF-102: Länge', near(B.len102(0), 15.9, 0.1)); ok('F-102A länger', B.len102(1) > B.len102(0) + 1.5); { const X = Array.from({ length: 201 }, (_, i) => i / 200), mx = w => Math.max(...X.map(x => B.area(w, x).all)); ok('Taille senkt die grösste Fläche', mx(1) < mx(0) * 0.9); ok('Rumpf der F-102A schmaler am Flügel', B.area(1, 0.72).body < B.area(1, 0.4).body * 0.75); const k = w => B.karman(x => B.area(w, x).all, B.len102(w)); ok('weniger Wellenwiderstand aus der Fläche', k(1) < k(0) * 0.85); }
ok('Widerstandsanstieg bei Mach 1.05: 16 % kleiner', near(B.cdp(1, 1.05) / B.cdp(0, 1.05), 0.84, 0.02)); ok('unter Mach 0.88 kein Anstieg', B.cdp(0, 0.85) === 0 && B.cdp(1, 0.85) === 0); ok('YF-102: fast das Dreifache', near((B.CDF + B.cdp(0, 1.05)) / B.CDF, 2.9, 0.1));
{ const l = 10, A = 1, k = B.karman(x => B.sears(A, x), l), v = 3 * Math.PI / 16 * A * l; ok('Sears-Haack: bekannte Lösung', near(k, 128 * v * v / (Math.PI * l ** 4), 0.01)); }
// Lektionen: Fragen, Knöpfe, Platzhalter, Schilder
const rd = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = rd('60-lektionen.js'), start = rd('70-start.js'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('for (const l of LESSONS)')) + 'return LESSONS;')().filter(l => !l.g), DEF = new Function(rd('10-basis.js').match(/const DEF = [\s\S]*?\n}\);/)[0] + 'return DEF();')();
const keys = [...src.slice(src.indexOf('function lesVal')).matchAll(/case '(\w+)'/g)].map(m => m[1]), PLACE = {}; for (const p of ['gnd', 'near', 'area']) { const i = start.indexOf('\n  ' + p + ': {'), e = p === 'area' ? start.indexOf('\n};', i) : start.indexOf('\n  ' + { gnd: 'near', near: 'area' }[p] + ': {', i + 5); PLACE[p] = [...start.slice(i, e).matchAll(/\b(\w+): \['/g)].map(m => m[1]); }
const ENUM = { ac: ['conc', 'fa18', 'x59'], nac: ['conc', 'fa18', 'x59'], kind: ['steady', 'acc', 'dec'], mode: ['slice', 'body', 'both', 'real'] }, near2 = Object.values(B.NEAR).flatMap(q => q.s.map(s => s[2]));
ok('Anzahl Lektionen', L.length === 23);
for (const l of L) {
  ok(l.t + ': Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.x); ok(l.t + ': Knöpfe', l.acts.length >= 3); ok(l.t + ': kein Gedankenstrich', !/[—–]/.test(JSON.stringify(l))); ok(l.t + ': Ansicht ' + l.set.view, PLACE[l.set.place].includes(l.set.view));
  for (const k in l.set) ok(l.t + ': Zustand ' + k, k === 'place' || k === 'view' || k in DEF); for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(l.t + ': Wert ' + m[1], keys.includes(m[1]));
  for (const [c] of l.acts) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (k === 'view') ok(l.t + ': ' + c, PLACE[l.set.place].includes(v)); else if (k === 'set') for (const q of v.split(';')) { const [a, b] = q.split('='); ok(l.t + ': ' + q, a in DEF && (!ENUM[a] || ENUM[a].includes(b))); } else ok(l.t + ': ' + c, ['listen', 'scan', 'sweep', 'tab'].includes(k)); }
  for (const s of l.labels) ok(l.t + ': Schild ' + s, start.includes("'" + s + "'") || near2.includes(s) || ['A', 'B', 'C'].includes(s));
}
console.log(bad ? bad + ' Fehler von ' + n : 'alles gut: ' + n + ' Prüfungen'); process.exit(bad ? 1 : 0);
