// Prüfung ohne Browser: Polare gegen veröffentlichte Werte der ASK 21, Tangenten, MacCready, Aufwind, Flüge, Fragen, Lektionen.
// Aufruf: node segelflug/src/pruefen.js
const fs = require('fs'), path = require('path'), d = path.join(__dirname, '..');
new Function('window', fs.readFileSync(path.join(d, 'jura-daten.js'), 'utf8'))(globalThis);
const R = require('./js/05-rechnen.js'), { KT, FT, FPM, NM } = R; let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b} ± ${e}`);

/* Gelände: das 75-m-Gitter glättet spitze Gipfel um bis zu 50 m */
near(R.gM(R.PTS[2].x, R.PTS[2].z), 1607, 55, 'Chasseron'); near(R.gM(R.PTS[3].x, R.PTS[3].z), 1588, 40, 'Suchet'); near(R.gM(R.PTS[0].x, R.PTS[0].z), 1463, 40, 'Soliat'); near(R.gM(R.PTS[4].x, R.PTS[4].z), 1483, 55, 'Dent de Vaulion'); near(R.HOME.h, 664, 15, 'Montricher');
/* Polare: Gleitzahl 34 bei 90 km/h, geringstes Sinken 0.64 m/s bei 67 km/h (Wikipedia) */
near(R.glideRatio(R.vBest(), 0, 0), 34, 0.01, 'beste Gleitzahl'); near(R.vBest() * 3.6, 90, 0.01, 'beste Fahrt'); near(R.sinkOf(R.vMin()), 0.64, 0.02, 'geringstes Sinken'); near(R.vMin() * 3.6, 67, 2.5, 'Fahrt geringstes Sinken');
for (let v = 19; v < 55; v += 0.1) { ok(R.sinkOf(v) >= R.sinkOf(R.vMin()) - 1e-9, 'Minimum ' + v); ok(R.glideRatio(v, 0, 0) <= 34.0001, 'Maximum ' + v); ok(Math.abs(R.dSink(v) - (R.sinkOf(v + 1e-4) - R.sinkOf(v - 1e-4)) / 2e-4) < 1e-5, 'Ableitung ' + v); }
/* Masse: gleiche Gleitzahl, Fahrt mit der Wurzel */
for (let m = 440; m <= 600; m += 20) { near(R.glideRatio(R.vBest(m), 0, 0, m), 34, 1e-6, 'Gleitzahl ' + m); near(R.vBest(m) / R.vBest(470), Math.sqrt(m / 470), 1e-9, 'Wurzel ' + m); }
/* Beste Fahrt je Lage: keine andere Fahrt ist besser */
for (const m of [470, 600]) for (let hw = -20; hw <= 20; hw += 5) for (let a = -2; a <= 0.3; a += 0.5) { const v = R.speedTo(0, a, hw, m), g = R.glideRatio(v, a, hw, m); if (!isFinite(g)) continue; for (let u = R.vMin(m); u < 55; u += 0.5) ok(u <= hw || R.glideRatio(u, a, hw, m) <= g + 1e-3, `Weg ${m} ${hw} ${a} ${u}`); }
for (let c = 0.5; c <= 4; c += 0.25) for (const a of [-1, 0]) { const v = R.speedTo(c, a, 0), b = R.avgSpeed(v, c, a); for (let u = 19; u < 55; u += 0.5) ok(R.avgSpeed(u, c, a) <= b + 1e-6, `Reise ${c} ${a} ${u}`); }
/* MacCready gegen eine Endanflugtafel der ASK 21 mit 570 kg (cumulus-soaring.com), Fahrt in kt */
[[0, 51], [1, 59], [2, 66], [3, 72], [4, 78]].forEach(([c, v]) => near(R.speedTo(c * KT, 0, 0, 570) / KT, v, 3.5, 'MacCready ' + c + ' kt'));
/* Ring: zeigt die Nadel auf v, dann ist v die Fahrt für diese Luft */
for (const mc of [0, 1, 2, 3]) for (let v = 26; v < 52; v += 1) { const air = R.ringAt(v, mc) + R.sinkOf(v); if (air < 1) near(R.speedTo(mc, air, 0), v, 0.01, `Ring ${mc} ${v}`); }
/* Aufwind */
ok(R.liftAt(0, 3.5, 170) === 3.5 && R.liftAt(250, 3.5, 170) < 0, 'Kern und Rand'); near(R.bestBank(3.5, 170), 40, 5, 'beste Querlage'); near(R.circle(45, 3, 170).n, 1.414, 0.001, 'Lastvielfaches'); ok(R.meanClimb({ bank: 40, W0: 3.5, Rt: 170, off: 0 }) > R.meanClimb({ bank: 40, W0: 3.5, Rt: 170, off: 90 }) + 0.5, 'Zentrieren');
/* Rennen: das richtige MacCready gewinnt */
for (const f of [200, 400, 600]) { const C = R.PTS.map(() => f * FPM), t = o => R.flyRace({ ...o, climb: C }).res, a = t({ mc: 0 }), b = t({ mc: f * FPM }), c = t({ v: 97 * KT }), h = t({ mc: f * FPM / 2 }); ok(a.k === 'home' && b.k === 'home' && c.k === 'home', 'Rennen heim ' + f); ok(b.t < a.t && b.t < c.t, 'MacCready gewinnt ' + f); ok(h.t - b.t < (a.t - b.t) * 0.5, 'halbe Einstellung kostet wenig ' + f); }
for (const f of [200, 400, 600]) { const a = R.flyDolphin({ mc: f * FPM }), b = R.flyDolphin({ mc: f * FPM, dolphin: true }); ok(b.loss < a.loss && b.eq > a.eq, 'Delfin ' + f); }
/* Endanflug: mit der nötigen Höhe kommt man mit 1,000 ft an */
for (const km of [10, 20, 30]) for (const hw of [-15, 0, 15]) for (const mc of [0, 1, 2]) for (const m of [470, 600]) { const v = R.speedTo(mc, 0, hw * KT, m), h = R.needGlide(km, v, hw * KT, m, 0), r = R.flyHome({ km, h0: h + 2, mc, hw: hw * KT, m }).res; ok(r.k === 'home' && Math.abs(r.h - 304.8) < 12, `Endanflug ${km} ${hw} ${mc} ${m}: ${r.k} ${r.h}`); }
ok(R.flyHome({ km: 25, h0: R.HOME.h + 2400 * FT, mc: 0 }).res.k !== 'home', '1,000 ft zu tief');
/* Selberfliegen: der MacCready-Pilot kommt an jedem Tag heim und schlägt die feste beste Fahrt */
for (let s = 1; s <= 12; s++) { const K = R.makeTask(s), fly = c => { const q = R.manNew(); while (!q.end && q.t < 9000) { if (!c.auto) { if (!q.circ && !c.circ && q.i < 5 && q.h < 2350) c.circ = true; if (q.circ && q.h >= R.BASE - 5) c.circ = false; } R.manStep(q, c, K, 0.5); } return q; }, a = fly({ auto: true }), b = fly({ v: R.vBest(), circ: false }); ok(a.end === 'home', 'Pilot Tag ' + s + ' ' + a.end); ok(b.end !== 'home' || a.t < b.t, 'schneller Tag ' + s); }
/* Fragen und Lektionen */
const r = R.rng(5); for (const q of R.QBANK) { ok(q[2].length === 4 && new Set(q[2]).size === 4 && q[3], 'Frage ' + q[1]); } for (let i = 0; i < 300; i++) { const q = R.makeQuestion(r), b = R.QBANK.find(x => x[1] === q.q); ok(q.a[q.c] === b[2][0], 'Antwort ' + q.q); }
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('let LES = null')) + 'return LESSONS;')(), keys = src.slice(src.indexOf('const VALS')); let k = 0;
for (const l of L) { if (l.g) continue; k++; ok(l.t && l.s && l.set && l.b && l.acts.length && l.x && l.q.a.length === 4 && l.q.c === 0 && l.q.why, 'Lektion ' + l.t); for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(new RegExp(`[ ,{]${m[1]}: \\(\\)`).test(keys), `Wert ${m[1]} in ${l.t}`); }
ok(k === 24, 'Anzahl Lektionen ' + k); const idx = fs.readFileSync(path.join(d, 'index.html'), 'utf8'); ok(idx.includes('window.GLIDE') && !/\/\*(RAHMEN|JS|BASECSS|RAHMENJS)\*\//.test(idx), 'index.html gebaut'); for (const f of ['weit', 'mitte', 'chasseron', 'vaulion', 'montricher']) ok(fs.existsSync(path.join(d, `jura-${f}.webp`)), 'Bild ' + f);
console.log(`${n - bad} von ${n} Prüfungen in Ordnung`); process.exit(bad ? 1 : 0);
