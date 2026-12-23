// Prüft den Rechenkern (05-rechnen.js), die Übungsfragen sowie Lektionen, Knöpfe und Beschriftungen.
// Aufruf: node squall-line/src/pruefen.js
const fs = require('fs'), path = require('path'), J = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), Q = new Function(J('05-rechnen.js') + '\nreturn SQ;')();
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
// Lebenslauf
for (const [k, h] of Q.STAGES) ok(Q.stage(h) === k, 'Abschnitt ' + k);
for (let h = 0; h <= 8; h += 0.1) { const L = Q.life(h); ok(['mx', 'H', 'st', 'arc', 'rain'].every(k => L[k] >= 0 && L[k] <= 1) && L.bow >= 0 && L.lead >= 0, 'Werte ' + h); }
ok(Q.life(5).bow > 20000 && Q.life(3).bow === 0, 'Bogen'); ok(Q.life(7.8).lead > 5000 && Q.life(4).lead === 0, 'Front läuft voraus'); ok(Q.front(4000, 27000) - Q.front(4000, 0) > 26000, 'Scheitel des Bogens');
// Türme und Echo: Linie stark, Übergangszone schwach, Schichtregen leicht, davor nichts
{ const L = Q.life(3), mean = (a, b) => { let x = 0, k = 0; for (let z = -80000; z <= 80000; z += 2000) { if (Math.abs(z - Q.GAP[0]) < 14000) continue; let m = 0; for (let s = a; s <= b; s += 500) m = Math.max(m, Q.column(s, z, L)); x += m; k++; } return x / k; };
  const c = mean(6000, 15000), t = mean(18500, 20500), r = mean(40000, 60000); ok(c > 48, 'Linie ' + c); ok(t < r && t < 25, 'Übergangszone ' + t); ok(r > 22 && r < 40, 'Schichtregen ' + r); ok(mean(-20000, -2000) < 18, 'vor der Linie');
  let g = 0; for (let s = 0; s < 18000; s += 500) g = Math.max(g, Q.column(s, Q.GAP[0], L)); ok(g < 40, 'Lücke ' + g); near(Q.TOP(L) / Q.FT, 38500, 4500, 'Obergrenze'); }
// Durchzug am Platz
{ const a = Q.wx(-5), b = Q.wx(1), c = Q.wx(8), d = Q.wx(82); ok(b.gust > 55 && a.gust < 15, 'Böe'); ok(Q.isSquall(a.mean, b.mean, 2), 'SQ'); ok(c.q - a.q > 4, 'Mesohoch'); ok(d.q < a.q, 'Wake Low'); ok(a.T - c.T > 8, 'Temperatursturz'); ok(b.vis > 8000 && c.vis < 1600, 'Regen nach der Böenfront'); }
for (let t = -50; t <= 110; t++) { const w = Q.wx(t), m = Q.metar(t); ok(w.gust >= w.mean && w.Td <= w.T && w.dir > 0 && w.dir <= 360, 'Wetter ' + t); ok(/^METAR LXXX 23\d{4}Z \d{3}\d\d(G\d\d)?KT \d{4} .*\d\d\/\d\d Q\d{4}/.test(m), 'METAR ' + m); ok(!/SQ/.test(m) || t > -2 && t < 15, 'SQ ' + t); }
ok(Q.REPORTS.every((r, i, a) => !i || r.t > a[i - 1].t), 'Meldungen der Reihe nach'); ok(Q.isSquall(6, 22, 1) && !Q.isSquall(7, 22, 1) && !Q.isSquall(4, 21, 5) && !Q.isSquall(10, 40, 0.5), 'Regel für SQ');
// Umgehen: nur zwei Wege halten 20 NM
for (const k in Q.ROUTES) { const r = Q.ROUTES[k], j = Q.judge(k, 3); ok(r.n && r.why, k); ok(r.ok ? j.min >= 20 : j.min < 20, `Abstand ${k} ${j.min.toFixed(1)}`); if (r.ok) ok(j.tb < 0.3, 'ruhig ' + k); if (/direct|over|under/.test(k)) ok(j.min < 1.5 && j.tb > 0.9, 'mitten durch ' + k);
  let a = Q.fly(k, 0); for (let u = 0.005; u <= 1; u += 0.005) { const b = Q.fly(k, u); let dh = Math.abs(b.hd - a.hd); dh = Math.min(dh, 2 * Math.PI - dh); ok(dh < 0.6 && Math.hypot(b.x - a.x, b.z - a.z) < 6000 && b.y > 900, 'Weg ' + k + u.toFixed(3)); a = b; } }
ok(Q.judge('gap', 3).min < 10 && Q.extra('end') > 20 && Q.extra('end') < 90, 'Lücke und Umweg');
// Übungsfragen: vier verschiedene Antworten, richtige Lösung, bekannte Ansicht
const VIEW = { line: 'front low side wide above rear', passage: 'ground field side map', avoid: 'map chase cockpit wide' }, r = Q.rng(7);
for (let i = 0; i < 6000; i++) { const q = Q.question(r); ok(q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.why, 'Frage ' + q.q); ok(VIEW[q.v[0]].split(' ').includes(q.v[1]), 'Ansicht ' + q.v);
  const w = q.q.match(/from (\d+) kt to (\d+) kt.*for (30 s|2 m)/); if (w) { const a = q.a[q.c], up = w[2] - w[1]; ok(/^Yes/.test(a) === Q.isSquall(+w[1], +w[2], w[3] === '30 s' ? 0.5 : 2), 'SQ ' + q.q); ok([up < 16, w[2] < 22, w[3] === '30 s'].filter(Boolean).length < 2 || !q.a.some((x, k) => k !== q.c && (/16/.test(x) && up < 16 && /^No/.test(x) || /1 minute$/.test(x) && /^No/.test(x) && w[3] === '30 s')), 'zwei richtige ' + q.q); }
  const g = q.q.match(/are (\d+) NM apart/); if (g) ok(/^Yes, they/.test(q.a[q.c]) === g[1] >= 40, 'Lücke ' + q.q); }
// Lektionen
const src = J('60-lektionen.js'), start = J('70-start.js'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('let LES')) + 'return LESSONS;')().filter(l => l.t);
const VAL = { view: v => v, h: v => v >= 0 && v <= 8, sec: v => /^[012]$/.test(v), flow: v => /^(in|cold|rij|all|none)$/.test(v), echo: v => /^[01]$/.test(v), att: v => /^[01]$/.test(v), syn: v => /^[01]$/.test(v), shear: v => Q.SHEAR[v], rt: v => Q.ROUTES[v], min: v => v >= -50 && v <= 110, tab: v => /^(line|passage|avoid|practice)$/.test(v) };
ok(L.length === 25, 'Anzahl Lektionen ' + L.length); ok(fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8').includes('25 lessons'), 'Zahl in der Beschreibung');
for (const l of L) {
  ok(l.s && l.b && l.x && l.acts.length > 1 && l.set.mode, l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why, 'Frage ' + l.t); ok(VIEW[l.set.mode].split(' ').includes(l.set.view), 'Ansicht ' + l.t);
  for (const [a, t] of l.acts) { const i = a.indexOf(':'), k = a.slice(0, i), v = a.slice(i + 1); ok(t && VAL[k] && VAL[k](v), `Knopf ${a} in ${l.t}`); if (k === 'view') ok(VIEW[l.set.mode].split(' ').includes(v), `Ansicht ${a} in ${l.t}`); if (k === 'min') ok(l.set.mode === 'passage', `Zeit in ${l.t}`); if (k === 'rt') ok(l.set.mode === 'avoid', `Weg in ${l.t}`); }
  for (const b of l.labels) ok(start.includes(`label('${b}'`), `Beschriftung ${b} in ${l.t}`);
}
console.log(`${n - bad} von ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
