// Prüft Rechenkern und Lektionen: node sicherheit/src/pruefen.js
const fs = require('fs'), path = require('path'), N = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`), near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);

// Schwellen
[[54500, 19, false], [54501, 0, true], [45500, 20, false], [45501, 19, false], [45501, 20, true], [38000, 60, false], [38000, 61, true], [47000, 16, false]].forEach(([m, s, e]) => eq(N.doorNeeded(m, s), e, `Tür ${m} kg / ${s}`));
[[45500, 60, false], [45501, 0, true], [20000, 61, true]].forEach(([m, s, e]) => eq(N.lrblNeeded(m, s), e, `LRBL ${m} kg / ${s}`));
eq(N.offsetFt(1000), 500, 'Versatz'); eq(N.offsetFt(2000), 1000, 'Versatz 2000');
// Druck (ISA)
near(N.psi(0), 14.70, 0.01, 'Meereshöhe'); near(N.psi(8000), 10.92, 0.02, '8000 ft'); near(N.psi(35000), 3.46, 0.02, 'FL350'); near(N.dp(35000, 7000), 7.9, 0.1, 'Differenz FL350'); eq(N.dp(7000, 7000), 0, 'gleich hoch'); eq(N.dpLevel(N.dp(35000, 7000)), 'high', 'hoch'); eq(N.dpLevel(N.dp(20000, 7000)), 'high', 'FL200'); eq(N.dpLevel(N.dp(9000, 7000)), 'low', '9000 ft');
// Sitze und Umsetzen
ok(N.NPAX > 180 && N.NPAX < 240, 'Sitze'); ok(!N.taken[N.ART], 'Fund unter leerem Sitz'); eq(new Set([N.ART, N.UNR, N.ARMED, ...N.DEP]).size, 6, 'besondere Sitze verschieden');
for (const z of [[[N.SEATS[N.ART].X, N.CLEAR]], [[N.SEATS[N.ART].X, N.CLEAR], [36.1, 4.4]]]) { const r = N.reseat(z), v = Object.values(r); eq(new Set(v).size, v.length, 'jeder ein eigener Platz'); ok(v.every(j => !N.taken[j]), 'nur freie Plätze'); N.SEATS.forEach((s, i) => { if (N.taken[i]) { const q = N.SEATS[r[i] === undefined ? i : r[i]]; ok(z.every(([X, w]) => Math.abs(q.X - X) >= w), 'Zone geräumt, Sitz ' + i); } }); }
// Luftraum
for (const v of [1000, 2000]) { eq(Math.round(N.minSep({ fsc: 'lost', vsm: v, off: true })), v / 2, 'Abstand mit Versatz ' + v); eq(N.minSep({ fsc: 'lost', vsm: v, off: false }), 0, 'Konflikt ohne Versatz ' + v); }
{ const o = { fsc: 'sq', vsm: 1000, off: true }; for (let t = 0; t <= N.FT_.END; t += 0.5) for (const q of N.vsep(o, t)) ok(q.v >= 990 || q.h > 400, `ATC hält Abstand bei ${t}: ${q.h.toFixed(0)} m / ${q.v.toFixed(0)} ft`); }
// Flugplatz
eq(Object.keys(N.PADS).filter(k => N.padCheck(k).ok).join(), 'd', 'nur D taugt'); ok(N.padCheck('c').far && N.padCheck('c').pipe, 'C liegt über der Leitung'); ok(!N.padCheck('a').far && !N.padCheck('b').far, 'A und B zu nah');
for (const k in N.PADS) { let p = N.taxiAt(k, 0); for (let t = 0.1; t <= N.GT.STOP; t += 0.1) { const q = N.taxiAt(k, t); ok(Math.hypot(q.x - p.x, q.z - p.z) < 9, 'Rollweg ohne Sprung ' + k + ' ' + t.toFixed(1)); ok(Math.cos(q.yaw - p.yaw) > 0.9, 'Kurs ohne Sprung ' + k + ' ' + t.toFixed(1)); p = q; } near(p.x, N.PADS[k].x, 0.5, 'am Platz ' + k); near(p.z, N.PADS[k].z, 0.5, 'am Platz ' + k); }
{ const L = N.disembark(); eq(L.length, N.PAX.length, 'alle steigen aus'); ok(Math.max(...L.map(p => p.out)) < N.GT.END - 45, 'rechtzeitig draussen'); for (const w of ['w', 'e']) near(Math.abs(N.assembly('d', w).x - N.PADS.d.x), 200, 0, 'Sammelplatz'); }
eq(N.searchList('check').some(a => a.ext), false, 'Check ohne Aussenseite'); eq(N.searchList('search').length, N.AREAS.length, 'Search alles');

// Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), L = new Function('SEC', src.slice(0, src.indexOf('\n];') + 3) + '\nreturn LESSONS;')(N).filter(l => l.t);
eq(L.length, 20, 'Zahl der Lektionen');
L.forEach((l, i) => { const id = 'Lektion ' + (i + 1); ok(l.q && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why, id + ' Frage'); eq(new Set(l.q.a).size, 4, id + ' Antworten verschieden'); ok(l.x && l.b && l.s, id + ' Texte'); ok(l.acts.length >= 3, id + ' Knöpfe'); ok(!/undefined|NaN/.test(l.b + l.x), id + ' Werte'); ok((l.b.match(/<(p|ul|li|b)>/g) || []).length === (l.b.match(/<\/(p|ul|li|b)>/g) || []).length, id + ' HTML');
  for (const [a, t] of l.acts) ok(t && /^((sc|dcase|srch|lvl|mv|alt|cab|fsc|vsm|off|gsc|pad|gcase|wf|view|t|tab):.+|tend)$/.test(a), id + ' Knopf ' + a); });
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
