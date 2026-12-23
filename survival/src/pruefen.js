// Prüft den Rechenkern (js/05-rechnen.js): Tagesgang, Wasserverlust, Kälte im Wind, Auskühlung, Zeit im Wasser, Insel, Vorschriften und alle Pläne.
// Aufruf: node survival/src/pruefen.js
const R = require('./js/05-rechnen.js'); let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; if (bad < 40) console.log('FEHLER', t); } }, eq = (a, b, t, e = 1e-6) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
/* Tagesgang */
for (const k in R.PLACES) { const p = R.PLACES[k]; for (let h = 0; h < 24; h += 0.25) { const T = R.airT(p, h); ok(T >= p.tmin - 1e-9 && T <= p.tmax + 1e-9, `${k} Luft ${h}`); ok(R.isDay(p, h) === (h > p.rise && h < p.set), `${k} Tag ${h}`); ok(R.sunEl(p, h) <= p.elev + 1e-9 && R.sunEl(p, h) >= -28 - 1e-9, `${k} Sonne ${h}`); } eq(R.airT(p, 15), p.tmax, k + ' Höchstwert um 15 Uhr'); }
{ const p = R.PLACES.desert; let mx = 0; for (let h = 0; h < 24; h += 0.1) { mx = Math.max(mx, R.sandT(p, h)); if (h > 9 && h < 16) ok(R.sandT(p, h) > R.cabinT(p, h) && R.cabinT(p, h) > R.airT(p, h) + 10, 'Sand > Kabine > Luft ' + h); } ok(mx > 65 && mx < 94, 'Sand höchstens ' + mx); ok(R.sandT(p, 2) < R.airT(p, 2), 'Boden nachts kühler'); }
/* Wasser */
for (const [t, d, e] of [[49, 2, 0.3], [43, 3, 0.3], [38, 5, 0.5]]) eq(R.daysLeft(t, 0), d, 'Tage bei ' + t, e);
for (let t = 21; t < 50; t++) { ok(R.daysLeft(t, 0) <= R.daysLeft(t - 1, 0) + 1e-9, 'Tage fallen mit der Wärme ' + t); for (const w of [2, 4, 10]) ok(R.daysLeft(t, w) > R.daysLeft(t, 0), 'Wasser verlängert ' + t); }
{ const p = R.PLACES.desert, d = (work, shel) => R.dayLoss(p, { work, shel }); ok(d('none', 'built') < d('none', 'none') && d('none', 'built') < d('night', 'built') && d('night', 'built') < d('day', 'none'), 'Reihenfolge Verlust'); ok(R.waterLoss(43, true, true) > 0.8 && R.waterLoss(43, true, true) < 2, 'Arbeit in der Sonne'); }
/* Wind */
for (const [T, v, w] of [[-15, 20, -24], [-20, 30, -33], [-30, 40, -48]]) eq(Math.round(R.windChill(T, v)), w, `Windchill ${T} ${v}`);
for (let T = -45; T <= -5; T += 5) { eq(R.windChill(T, 0), T, 'windstill'); eq(R.windChill(T, 4.999), R.windChill(T, 5), 'kein Sprung ' + T, 0.4); for (let v = 1; v <= 70; v++) ok(R.windChill(T, v) < R.windChill(T, v - 1), `Windchill fällt ${T} ${v}`); }
for (const [w, s] of [[-27, 'only after a long time'], [-28, '10 to 30 min'], [-39, '10 to 30 min'], [-40, '5 to 10 min'], [-48, '2 to 5 min'], [-55, 'under 2 min']]) ok(R.frostbite(w) === s, 'Erfrierung ' + w);
/* Auskühlung */
{ const h = (s, m) => R.hoursTo(R.coldRun(s, -25, 30, 2, 48, m), 35); ok(h('none', true) < 3, 'ohne Schutz unter 3 h'); ok(h('cabin', true) > 10 && h('cabin', true) < 30, 'Kabine'); ok(h('built', true) === Infinity, 'Schneehaus'); ok(h('built', false) < 48 && h('cabin', false) < h('cabin', true), 'ohne Unterlage schneller'); for (const s of ['none', 'cabin', 'built']) for (const T of R.coldRun(s, -40, 60, 2, 48, false)) ok(T >= 20 && T <= 37, 'Körper in Grenzen'); }
for (const [t, h] of [[5, 1], [10, 2], [15, 6]]) eq(R.survWater(t), h, 'im Wasser ' + t, 1e-9); for (let t = 6; t <= 15; t++) ok(R.survWater(t) > R.survWater(t - 1), 'wärmer, länger'); ok(R.waterStage(2)[0] === 'Cold shock' && R.waterStage(15)[0] === 'Swimming failure' && R.waterStage(60)[0] === 'Hypothermia', 'Stufen');
/* Insel */
{ const a = R.raftDef('ration', false, 5), b = R.raftDef('none', false, 5), c = R.raftDef('sea', false, 5); for (let i = 0; i <= 4; i++) ok(a[i] === b[i] && b[i] === c[i], 'erster Tag gleich'); for (let i = 5; i <= 20; i++) ok(a[i] < b[i] && b[i] < c[i], 'Ration < nichts < Meerwasser'); ok(R.raftDef('ration', true, 5)[20] > a[20], 'seekrank'); ok(R.driftNM(20, true, 24) < R.driftNM(20, false, 24), 'Treibanker'); }
/* Vorschriften */
for (const [k, l] of [[1, 2], [8, 2], [50, 2], [51, 4], [120, 6], [150, 6], [151, 8]]) ok(R.amcWater(k) === l, 'Wasser ' + k); for (const [k, l] of [[8, 3], [60, 20], [61, 21]]) ok(R.bags(k) === l, 'Schlafsäcke ' + k); ok(!R.needSurv(30, false) && R.needSurv(31, false) && !R.needSurv(120, true) && R.needSurv(121, true), 'Zusatzausrüstung');
/* Alle Pläne: guter Plan überlebt, schlechter in Wüste, Arktis und auf See nicht, nichts springt */
const W = { shel: ['none', 'cabin', 'built'], work: ['day', 'night', 'none'], move: ['stay', 'walk'], w: [0, 2, 5, 10] };
for (const k in R.PLANOK) {
  ok(R.planRun(k, R.PLANOK[k]).ok, k + ' guter Plan'); if (k !== 'jungle') ok(!R.planRun(k, R.PLAN0[k]).ok, k + ' schlechter Plan'); ok(R.planRun(k, R.PLAN0[k]).fit < 20, k + ' schlechter Plan schwach');
  let L = [{}]; for (const q in R.PLANOK[k]) L = L.flatMap(o => (W[q] || [true, false]).map(v => Object.assign({}, o, { [q]: v })));
  for (const o of L) { const r = R.planRun(k, o), t = k + ' ' + JSON.stringify(o); ok(r.found >= 30 && Number.isFinite(r.fit) && r.fit >= 0 && r.fit <= 100, t); ok(r.F.every(f => f >= 0 && f <= 100), t + ' Kraft'); ok(r.W.every(d => d >= 0 && d <= 13.1), t + ' Wasser'); ok(r.ok || r.end <= r.found, t + ' Ende'); for (const q of ['elt', 'sig']) if (!o[q]) ok(R.foundAt(k, Object.assign({}, o, { [q]: true })) <= r.found, t + ' Signal hilft'); }
}
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `Alle ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
