// Prüft den Rechenkern (05-rechnen.js) gegen Faustregeln und Lehrbuchwerte, dazu die Fragen (06-fragen.js) und die Lektionen (60-lektionen.js).
// Aufruf: node jetstream/src/pruefen.js
const fs = require('fs'), path = require('path'), J = require('./js/05-rechnen.js'), FR = require('./js/06-fragen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, `${t}: ${a} statt ${b}`);
near(J.isaT(30000), -44.4, 0.1, 'ISA FL 300'); for (let f = 100; f < 500; f += 7) near(J.flZ(J.zFL(f)), f, 1e-6, 'Umrechnung');
// Strahlstrom: Kern dort und so stark wie angegeben, enger auf der Kaltluftseite, Wind nie negativ, Schichtung überall stabil
const LV = { arctic: [230, 250], polar: [290, 330], sub: [380, 400], east: [440, 470] };
for (const t in J.TYPES) for (const core of [70, 90, 130, 170, 200]) { if (core > (J.TYPES[t].mx || 200)) continue;
  const F = J.field(t, core), w = t + core; near(F.core, core, 1.5, 'Kern ' + w); const fl = J.flZ(F.cz); ok(fl >= LV[t][0] && fl <= LV[t][1], 'Höhe ' + w + ' ' + fl); ok(F.cz < F.o.zw, 'Kern unter der Tropopause der Warmluft ' + w);
  for (const v of F.U) if (!(v >= 0 && v * 1.944 < core + 2)) { ok(false, 'Wind ' + w); break; } for (let z = 5; z < 15; z += 0.5) for (let s = -500; s <= 500; s += 50) ok(core > 185 || J.at(F, s, z).ri > 0.25, `Ri gemittelt ${w} s ${s} z ${z.toFixed(1)}`);
  ok(J.at(F, 150, F.cz).kt <= J.at(F, -150, F.cz).kt + 0.01, 'Kaltluftseite enger ' + w); ok(J.at(F, 0, F.cz).c < 0.2, 'kein CAT im Kern ' + w); ok(F.zt(-500) > F.zt(500), 'Tropopause ' + w);
}
{ const F = J.field('polar', 130); ok(J.at(F, 400, 6).T < J.at(F, -400, 6).T - 5, 'unter dem Kern links kalt'); ok(J.at(F, 400, 13).T > J.at(F, -400, 13).T + 3, 'über dem Kern links wärmer'); near(J.at(F, 400, F.cz).T, J.at(F, -400, F.cz).T, 3.5, 'am Kern fast gleich');
  const a = J.at(F, 100, 8.6), b = J.at(F, 60, 12.4), c = J.at(F, 150, 9.7), d = J.at(F, -150, 9.7); ok(a.c > 2 && a.vs >= 5 && a.ri > 0.8 && a.ri < 1.6, 'Front: Ri nahe 1'); ok(b.c >= 1, 'über dem Kern'); ok(c.edr >= 0.2 && d.edr <= 0.1, 'kalt gegen warm'); ok(Math.abs(c.hs) > 1.8 * Math.abs(d.hs), 'Scherung kalt gegen warm');
  let l = 0; for (const k of [90, 110, 130, 150, 180]) { const m = J.field('polar', k).C.filter(x => x >= 1).length; ok(m > l, 'mehr CAT mit stärkerem Strahl ' + k); l = m; } ok(J.field('polar', 90).C.filter(x => x >= 1).length < 0.4 * J.field('polar', 130).C.filter(x => x >= 1).length, 'bei 90 kt wenig'); }
// Schicht: Grenze bei Ri 0.25, doppelte Scherung = ein Viertel
for (let l = -2.5; l <= 1; l += 0.5) for (let s = 4; s <= 40; s += 2) { const a = J.layer(s, l), b = J.layer(2 * s, l); near(b.ri, a.ri / 4, 1e-6, 'Viertel'); ok(a.breaks === s > a.crit, 'Grenze ' + s + ' ' + l); ok(J.layer(s, l + 0.5).ri > a.ri, 'stabiler'); }
near(J.layer(20, -2).crit, 14, 0.5, 'Grenze bei −2 °C'); ok(!J.layer(12, -2).breaks && J.layer(16, -2).breaks && !J.layer(24, 0.5).breaks && J.layer(24, -2).breaks, 'Fälle der Lektionen'); near(J.layer(24, -2).lam / 1852, 1.15, 0.1, 'Wellenlänge'); near(J.layer(24, -2).lam / J.AC.V, 9, 0.8, 'Sekunden je Welle');
{ const t = (J.KH.frames - 1) * J.layer(24, -2).tau; ok(t < 3600, 'unter einer Stunde'); near(t / 42, 70, 4, 'Zeitraffer'); }
// Wellenrechnung: unter 0.25 rollt es auf, darüber klingt es ab
for (const [ri, up] of [[0.04, 1], [0.1, 1], [0.32, 0]]) { const q = J.khStart(ri); while (J.khAdvance(q)); const m = q.out.map(o => o.mw), mx = Math.max(...m.slice(20)); ok(q.out.length === J.KH.frames, 'Bilder ' + ri); ok(m.every(Number.isFinite), 'Zahlen ' + ri); ok(up ? mx > 2.5 * m[0] : mx < m[0] * 1.1, `Wellen Ri ${ri}: ${m[0]} → ${mx}`); }
// Stärke und Last
for (const [e, s] of [[0.05, 0], [0.1, 0], [0.11, 1], [0.2, 2], [0.44, 2], [0.45, 3]]) ok(J.sevE(e) === s, 'EDR ' + e); for (const e of [0.2, 0.3, 0.44]) ok(J.gPeak(e) > 0.35 && J.gPeak(e) <= 1.05, 'g mässig ' + e); ok(J.gPeak(0.5) > 1, 'g stark'); { let m = 0; for (let t = 0; t < 600; t += 0.02) m = Math.max(m, Math.abs(J.bump(t))); ok(m > 0.85 && m <= 1.05, 'Stösse ' + m); }
// Flüge: der als bester genannte Weg ist es auch, die Temperatur läuft wie in der Regel
const M = {}; for (const k in J.CASES) { const c = J.CASES[k], r = {}; for (const a of c.ways) { const x = J.ride(Object.assign({}, c, { act: a })); r[a] = x.cat; ok(x.dec && x.dec.u > 0.03, 'Beginn ' + k); if (c.kind === 'n') ok(x.dec.trend < -0.5, 'fällt'); if (c.kind === 's' && k === 'rise') ok(x.dec.trend > 0.5, 'steigt'); } M[k] = r; ok(Object.keys(r).every(a => r[c.best] <= r[a]), 'bester Weg ' + k); ok(r[c.best] < r.hold - 1.5, 'lohnt sich ' + k); }
near(M.rise.hold, 12, 0.6, 'Text 12 min'); near(M.rise.up, 3, 0.6, 'Text 3 min'); near(M.along.hold, 30, 4, 'Text halbe Stunde');
{ const r = J.ride(Object.assign({}, J.CASES.fall, { act: 'hold' })), e = u => J.sevE(J.rideAt(r, u).edr); ok(e(0.3) === 0 && e(0.36) === 0 && e(0.42) === 0, 'vor der Front'); ok(e(0.47) === 2 && e(0.48) === 2, 'mässig'); ok(e(0.55) === 3, 'stärkste Stelle'); }
// Fragen
let sd = 1; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
for (const t of FR.TYPES) for (let i = 0; i < 400; i++) { const q = FR.makeQ(rnd, t); ok(q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.c < 4 && q.why.length > 20 && q.show.mode, 'Frage ' + t); if (t === 'ri') { const l = J.layer(q.show.shear, q.show.lapse); ok(/^Break/.test(q.a[q.c]) === l.breaks, 'Antwort ri'); } if (t === 'shear') { const m = q.q.match(/FL (\d+): 270° \/ (\d+) kt.*FL (\d+): 270° \/ (\d+)/); near(parseFloat(q.a[q.c]), (m[4] - m[2]) / (m[3] - m[1]) * 10, 0.05, 'Antwort Scherung'); } }
// Lektionen: vollständig, vier verschiedene Antworten, Schilder und Knöpfe bekannt
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), start = fs.readFileSync(path.join(__dirname, 'js', '70-start.js'), 'utf8'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('let LES')) + 'return LESSONS;')();
const NAMES = new Set([...start.matchAll(/label\('([^']+)'/g)].map(m => m[1].trim())), VW = { jet: ['all', 'sect', 'along', 'top'], billow: ['side', 'front', 'plane'], ride: ['chase', 'side', 'sect'] }, KEYS = 'view t tab type core bend sec cat trop cir river probe cut shear lapse see lvl prof rc way seeR'.split(' '); let nl = 0;
for (const l of L) { if (!l.t) { ok(l.g, 'Gruppe'); continue; } nl++; ok(l.s && l.b && l.x && l.q && l.acts.length > 1 && l.set.mode, 'vollständig ' + l.t); ok(VW[l.set.mode].includes(l.set.view), 'Ansicht ' + l.t); ok(new Set(l.q.a).size === 4 && l.q.why, 'Antworten ' + l.t); ok(!/[—–] /.test(l.b), 'Gedankenstrich ' + l.t); for (const s of l.labels) ok(NAMES.has(s), `Schild ${s} in ${l.t}`);
  for (const [a] of l.acts) { const [k, v] = a.split(':'); ok(KEYS.includes(k), 'Knopf ' + a); if (k === 'view') ok(VW[l.set.mode].includes(v), 'Knopf Ansicht ' + a + ' in ' + l.t); if (k === 'way') ok(v === 'ask' || J.CASES[l.set.rc].ways.includes(v), 'Weg ' + a); } }
ok(nl === 22, '22 Lektionen');
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
