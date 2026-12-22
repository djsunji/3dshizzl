// Prüft Rechenkern und Lektionen: node feuerwehr/src/pruefen.js
const fs = require('fs'), path = require('path'), N = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`), near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);

// Kategorie
[[8.28, 1, 1], [8.99, 2, 1], [9, 2, 2], [12, 3, 3], [18, 4, 4], [24, 4, 5], [28, 5, 6], [32.8, 2.7, 6], [39, 5, 7], [44.5, 3.95, 7], [49, 7, 8], [61, 7, 9], [62.8, 5.8, 9], [72.7, 7.14, 10], [76.3, 6.5, 10], [44, 5.5, 8], [89, 8.4, 10]].forEach(([L, W, c]) => eq(N.category(L, W).cat, c, `Kategorie ${L} × ${W}`));
eq(N.category(72.7, 7.14).byL, 9, 'A380 nach Länge'); eq(N.CARGO.slice(1).join(), '1,2,3,4,5,5,6,6,7,7', 'nur Fracht'); eq(N.remission(9, 699), 8, '699 Bewegungen'); eq(N.remission(9, 700), 9, '700 Bewegungen'); eq(N.remission(1, 10), 1, 'nie unter 1'); eq(N.VEH.slice(1).join(), '1,1,1,1,1,2,2,3,3,3', 'Fahrzeuge');
for (let c = 1; c <= 10; c++) { const a = N.AGENT[c]; ok(a.A[0] > a.B[0] && a.B[0] > a.C[0] && a.A[1] > a.B[1] && a.B[1] > a.C[1], 'Schaumstufen ' + c); if (c > 1) for (const l of 'ABC') ok(a[l][0] > N.AGENT[c - 1][l][0] && a[l][1] > N.AGENT[c - 1][l][1], 'steigend ' + c + l); }
// Beispiel 2 aus GM5 ADR.OPS.B.010(a)(2): 48 m, 5 m, Kategorie 7, Schaum B → rund 14 113 l und 6163 l/min
const w = N.water(48, 5, 'B'); near(w.q1, 6163, 15, 'EASA-Beispiel Q1'); near(w.q, 14113, 40, 'EASA-Beispiel Q'); near(N.water(75.99, 7, 'A').q, 41483, 60, 'grösste Menge Kategorie 9 A');

// Planung
const m = o => N.minRffs(Object.assign({ cat: 9, heavy: true, role: 'dest', temp: false, notice: false, ra: false }, o));
eq(m({}), 9, 'Ziel'); eq(m({ ra: true }), 8, 'Ziel mit Beurteilung'); eq(m({ temp: true }), 7, 'Ziel herabgestuft'); eq(m({ role: 'alt' }), 7, 'Ausweich'); eq(m({ role: 'alt', temp: true }), 6, 'Ausweich herabgestuft'); eq(m({ role: 'era', notice: true }), 4, 'unterwegs mit Meldung'); eq(m({ role: 'era' }), 7, 'unterwegs ohne Meldung');
eq(m({ cat: 5, role: 'alt' }), 4, 'nie unter 4'); eq(m({ cat: 1, heavy: false, role: 'alt' }), 1, 'klein nie unter 1'); eq(m({ cat: 7, temp: true }), 5, 'A321neo herabgestuft');

// Anfahrt
const r = o => N.response(Object.assign({ st: 'mid', px: 0, from: 0, vis: 'good', surf: 'dry', turn: 35 }, o));
for (const st of ['mid', 'end']) for (const from of [0, 90, 180]) for (let px = -1400; px <= 1400; px += 100) {
  const g = r({ st, px, from }), s = r({ st, px, from, surf: 'snow' }), f = r({ st, px, from, vis: 'low' }), id = [st, from, px].join(' ');
  ok(s.first > g.first && f.first > g.first, id + ': Schnee und Nebel langsamer'); ok(g.ctrl > g.first && g.out > g.ctrl, id + ': Reihenfolge'); if (st === 'mid') ok(g.ok3, id + ': Mitte unter 3 min ' + g.first);
  for (const k of g.trucks) { ok(k.vmax <= 32.01, id + ' Höchsttempo'); const a = k.at(k.end), e = k.pts[4]; near(Math.hypot(a.x - e[0], a.z - e[1]), 0, 0.1, id + ' Ziel'); let v = 0, p = k.at(k.t0); for (let t = k.t0; t <= k.end; t += 0.5) { const q = k.at(t); ok(q.s >= p.s - 1e-6, id + ' nur vorwärts'); ok(Math.abs(q.v - v) < 2.2, id + ' Beschleunigung'); ok(Math.abs(q.x - px) > 26 || q.z < -22 || Math.abs(q.z) > 18, id + ' fährt nicht ins Flugzeug'); v = q.v; p = q; } }
}
ok(!r({ st: 'end', px: -1350, from: 180 }).ok3, 'vom Ostende zum Westende über 3 min'); ok(r({ turn: 15 }).first < r({ turn: 55 }).first - 39, 'Ausrücken'); { const d = r({ px: -1350 }).trucks[0]; let t = d.t0; while (d.at(t).v < 22.2 && t < d.end) t += 0.1; ok(d.vmax > 28, 'über 100 km/h auf langer Strecke'); }

// Löschversuch
for (const a of ['foam', 'both', 'powder', 'co2', 'water']) for (const lv of ['A', 'B', 'C']) { const p = N.pit({ agent: a, lv }), e = p.at(p.T); ok(p.safe ? e.q < 0.02 && e.c >= 1 : e.q > 0.9, a + lv + ' Ende'); for (let t = 0; t < p.T; t += 0.5) ok(p.at(t).q >= 0 && p.at(t).q <= 1.5, a + lv); }
ok(N.pit({ agent: 'powder', lv: 'B' }).at(16).q < 0.02, 'Pulver schlägt nieder'); ok(N.coverT('A') > N.coverT('B') && N.coverT('B') > N.coverT('C'), 'C am schnellsten'); eq(N.coverT('B'), 60, 'B in 60 s');
ok(N.peak > 5 && N.peak < 15, 'Höchststand nach ' + N.peak); ok(N.brakeT(N.peak) > N.brakeT(0) * 1.5, 'steigt nach dem Halt');

// Räumung
const ev = N.evac(1); eq(ev.pax.length, N.NPAX, 'alle hinaus'); ok(ev.total <= 90, 'vier Türen unter 90 s: ' + ev.total); ok(ev.use.every(e => e.sd > 0), 'nur rechts');

// Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('\n];') + 3) + '\nreturn LESSONS;')().filter(l => l.t);
eq(L.length, 22, 'Zahl der Lektionen');
L.forEach((l, i) => { const id = 'Lektion ' + (i + 1); ok(l.q && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why, id + ' Frage'); eq(new Set(l.q.a).size, 4, id + ' Antworten verschieden'); ok(l.x && l.b && l.s, id + ' Texte'); ok(l.acts.length >= 3, id + ' Knöpfe'); ok((l.b.match(/<(p|ul|li|b)>/g) || []).length === (l.b.match(/<\/(p|ul|li|b)>/g) || []).length, id + ' HTML');
  for (const [a, t] of l.acts) ok(t && /^(view|t|tab|st|px|from|vis|surf|turn|ac|lv|cargo|mov|role|temp|ad|agent|bk|way|sig):/.test(a), id + ' Knopf ' + a); });
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
