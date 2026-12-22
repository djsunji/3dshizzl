// Prüft den Rechenkern ohne Browser: node flugsicherung/src/pruefen.js
// Lufträume gegen Gelände und Grenze, Flug immer im kontrollierten Luftraum, Reihenfolge und Lage der Übergaben, Cessna, Fragen, Lektionen.
const fs = require('fs'), path = require('path');
new Function('window', fs.readFileSync(path.join(__dirname, '..', '..', 'mindesthoehen', 'alpen-data.js'), 'utf8'))(globalThis);
const R = require('./js/05-rechnen.js'); let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; if (bad < 40) console.error('FEHLER', t); } };
const near = (p, r) => { let g = 0; for (let q = 0; q < 12; q++) g = Math.max(g, R.gFt(p[0] + r * Math.cos(q / 6 * Math.PI), p[1] + r * Math.sin(q / 6 * Math.PI))); return g; };
// Lufträume
for (const a of R.AIR) {
  const it = a.id[0] === 'm'; ok(a.hi > a.lo, a.id + ' oben über unten'); if (a.k === 'ctr') ok(a.lo === 0, a.id + ' CTR beginnt am Boden'); else ok(a.lo > 0, a.id + ' beginnt über dem Boden');
  for (let x = -130; x < 130; x += 1) for (let z = -190; z < 190; z += 1) if (R.inRing(a.ring, x, z)) { if (a.lo) ok(a.lo >= R.gFt(x, z) + 700, `${a.id} Untergrenze 700 ft über Boden bei ${x} ${z}`); if (Math.abs(z - R.firZ(x)) > 1.5) ok(R.swiss(x, z) === !it, `${a.id} auf der richtigen Seite der Grenze bei ${x} ${z}`); }
}
for (const [id, c, h] of [['zctr', R.ZRH, 270], ['mctr', R.MXP, 350]]) { const a = R.AIR.find(q => q.id === id); for (let b = 0; b < 360; b += 2) ok(R.inRing(a.ring, c.x + Math.sin(b / 57.2958) * 9.3, c.z - Math.cos(b / 57.2958) * 9.3), `${id} 9.3 km in Richtung ${b} (Piste ${h})`); }
// Flüge
const ORDER = R.UNITS.map(u => u.id);
for (const o of [{}, { dep: 'vmc' }, { dep: 'imc' }, { hold: true }]) {
  const F = R.fly(o), k = JSON.stringify(o); ok(F.T.map(t => t.id).join() === ORDER.join(), k + ' Reihenfolge');
  for (let i = 1; i < F.T.length; i++) { ok(F.T[i].at > F.T[i - 1].at + 20, `${k} ${F.T[i].id} nach ${F.T[i - 1].id}`); ok(F.T[i].fr <= F.T[i].at && F.T[i].fr > F.T[i - 1].at, `${k} Funkwechsel ${F.T[i].id}`); }
  for (let i = 0; i < F.n; i++) for (const q of ['X', 'Z', 'FT', 'HDG', 'BANK', 'GS']) ok(Number.isFinite(F[q][i]), `${k} ${q}[${i}]`);
  for (let i = 10; i < F.nTd; i++) { ok(R.airAt(F.X[i], F.Z[i], F.FT[i]), `${k} kontrollierter Luftraum bei ${i}`); ok(Math.abs(F.BANK[i]) <= 25.01, k + ' Querlage'); if (i > 150 && i < F.nTd - 300) ok(F.FT[i] > near([F.X[i], F.Z[i]], 8) + 2000, `${k} 2000 ft über Gelände bei ${i}`); ok(Math.abs(F.FT[i] - F.FT[i - 1]) < 60, k + ' Höhensprung ' + i); }
  const at = id => F.T[R.UI[id]].at - R.TLIFT, P = id => [F.X[at(id)], F.Z[at(id)], F.FT[at(id)]];
  ok(!R.swiss(...P('macc')) && R.swiss(F.X[at('macc') - 3], F.Z[at('macc') - 3]), k + ' Übergabe an der Grenze'); ok(P('zacc')[2] >= R.FLOORC && P('zacc')[2] < 19500, k + ' Übergabe APP → ACC im TMA/CTA-Bereich'); ok(R.inAir(R.AIR.find(a => a.id === 'mtma3'), ...P('mapp')), k + ' Milan APP in der TMA'); ok(F.D[F.nTd] - F.D[at('mtwr')] < 8.1, k + ' Tower im Endanflug');
  if (o.dep === 'imc') ok(at('zapp') < 10, 'IMC: sofort nach dem Abheben'); if (o.dep === 'vmc') ok(F.FT[at('zapp')] > 3000 && F.FT[at('zapp')] <= 4600, 'VMC: vor dem Verlassen der Umgebung');
  if (o.hold) { ok(F.hold[0] < F.tFir && F.hold[1] < F.tFir, 'Warteschleife ganz vor der Grenze'); for (let t = F.hold[0]; t <= F.hold[1]; t++) ok(R.swiss(F.X[t - R.TLIFT], F.Z[t - R.TLIFT]) && R.UNITS[R.unitAt(F, t)].id === 'zacc', 'Warten bei Zürich, Sekunde ' + t); }
}
// Boden: stetig, Reihenfolge der Zeiten
{ const L = R.GROUND.L, G = R.GROUND.T; for (let i = 1; i < L.length; i++) if (L[i].m === L[i - 1].m) ok(Math.abs(L[i].s - L[i - 1].s) < 82, 'Boden stetig ' + i); const K = ['del', 'push', 'taxi', 'cross', 'hold', 'line', 'lined', 'roll', 'lift']; for (let i = 1; i < K.length; i++) ok(G[K[i]] > G[K[i - 1]], 'Zeit ' + K[i]); const a = R.XT.poseAt(R.PUSH, 42), b = R.XT.poseAt(R.TAXI, 42); ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.5, 'Zurückstossen endet am Anfang des Rollwegs'); }
// Cessna: frei vom Gelände, nie im kontrollierten Raum des Modells
for (let d = 3; d < R.VFR.L - 3; d += 0.25) { const p = R.VFR.at(d); ok(p.ft > R.gFt(p.x, p.z) + 700, 'Cessna über Gelände bei ' + d); ok(!R.airAt(p.x, p.z, p.ft), 'Cessna ausserhalb CTR/TMA/CTA bei ' + d); }
// Fragen
const F0 = R.fly({}), rnd = R.rng(5); for (const q of R.QBANK) { ok(R.QTYPES.includes(q[0]) && q[2].length === 4 && new Set(q[2]).size === 4 && q[3].length > 15, 'Frage ' + q[1]); }
for (const t of R.QTYPES) ok(R.QBANK.filter(q => q[0] === t).length >= 4, 'genug Fragen zu ' + t);
for (let i = 0; i < 4000; i++) { const q = R.makeQuestion(rnd, i % 3 ? null : 'where', '', F0); ok(q.a.length === 4 && new Set(q.a).size === 4 && q.a[q.c] === q.ok, 'Antworten ' + q.q); if (q.type === 'where') ok(R.UNITS[R.unitAt(F0, q.t)].n === q.ok && R.freqAt(F0, q.t) === R.unitAt(F0, q.t), 'Lage ' + q.t); }
// Lektionen: Aufbau der Texte
{ const T = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), m = T.match(/\{ t: '/g).length; ok(m === 22, '22 Lektionen, gefunden ' + m); ok((T.match(/\n    q: \{ q: /g) || []).length === m && (T.match(/\n    x: /g) || []).length === m && (T.match(/\n    acts: /g) || []).length === m, 'jede Lektion mit Knöpfen, Tipp und Frage'); ok(!/cleared for take-?off|roger|wilco|say again/i.test(T), 'keine Funkphrasen'); }
console.log(bad ? `${bad} von ${n} Prüfungen falsch` : `${n} Prüfungen in Ordnung`); process.exit(bad ? 1 : 0);
