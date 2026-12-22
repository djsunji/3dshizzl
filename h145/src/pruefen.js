// Prüft Rechenkern, Lektionen und Texte ohne Browser: node h145/src/pruefen.js
const fs = require('fs'), path = require('path');
const js = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const M = new Function(js('00-rechnen.js') + js('40-texte.js').replace(/^parts\.forEach.*$/m, '') + js('45-lektionen.js') + '\nreturn { newState, stepSim, runSeq, warmFlight, flyDemo, powerCurve, bladeSpeed, reverseD, groundEff, ROT, PW, TANK, SEQ, INFO, LESSONS, OM0 };')();
let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const run = (E, sec, each) => { for (let i = 0; i < sec * 60; i++) { M.stepSim(E, 1 / 60); if (each) each(E); } return E; };

// Kenndaten
near(M.OM0 * M.ROT.R, 217, 1, 'Blattspitze m/s'); near(M.TANK.main + 2 * M.TANK.sup, 723, 0.1, 'Kraftstoff kg');
near(M.bladeSpeed(M.ROT.R, 90, 100, 100), 268, 1, 'vorlaufendes Blatt bei 100 kt'); near(M.bladeSpeed(M.ROT.R, 270, 100, 100), 165, 1, 'rücklaufendes Blatt bei 100 kt');
ok(M.groundEff(0.5) < M.groundEff(4) && M.groundEff(30) > 0.98, 'Bodeneffekt nimmt mit der Höhe ab');

// Leistungskurve: hoch im Schwebeflug, Minimum in der Mitte, steil zum Ende
const P = [...Array(16)].map((_, i) => M.powerCurve(i * 10)), mi = P.reduce((a, p, i) => p.sum < P[a].sum ? i : a, 0);
ok(mi >= 5 && mi <= 8, 'kleinste Leistung zwischen 50 und 80 kt, ist ' + mi * 10); ok(P[0].sum > P[mi].sum * 1.4, 'Schweben braucht viel mehr als das Minimum');
ok(P[0].sum < M.PW.xTop && P[13].sum < M.PW.xTop, 'Schweben und 130 kt innerhalb der Getriebegrenze'); ok(P.every((p, i) => !i || p.ind < P[i - 1].ind && p.par > P[i - 1].par), 'induziert fällt, parasitär steigt');

// Anlassen: Turm und Triebwerk nacheinander, Temperatur bleibt unter der Grenze
let E = M.newState(), hot = 0; M.runSeq(E, 'start'); run(E, 90, E => { hot = Math.max(hot, E.e[0].tot, E.e[1].tot); });
ok(E.e[0].run && E.e[1].run, 'beide Triebwerke laufen nach dem Anlassen'); near(E.nr, 100, 1.5, 'NR nach dem Anlassen'); ok(hot > 500 && hot < 950, 'höchste TOT beim Anlassen ' + hot);
M.runSeq(E, 'stop'); run(E, 120); ok(!E.e[0].run && !E.e[1].run && E.nr < 1, 'Rotor steht nach dem Abstellen, NR ' + E.nr);

// Freilauf: Triebwerk 1 aus, Rotor dreht weiter
E = M.warmFlight(M.newState()) || E; run(E, 2); M.runSeq(E, 'free'); let lo = 100; run(E, 12, E => { lo = Math.min(lo, E.nr); });
ok(lo > 95, 'NR beim Freilauf ' + lo); ok(E.e[0].n2 < 90 && E.e[1].n2 > 95, 'N2 trennt sich vom Rotor');

// Ein Triebwerk aus im Flug: das andere trägt mehr, NR bleibt
E = M.newState(); M.runSeq(E, 'oei'); let tq = 0; lo = 100; run(E, 25, E => { lo = Math.min(lo, E.nr); tq = Math.max(tq, E.e[0].tq, E.e[1].tq); });
ok(lo > 90, 'NR bei OEI ' + lo); ok(tq > 75 && tq * M.PW.tq100 / 100 <= M.PW.oei30 + 5, 'Drehmoment bei OEI ' + tq);

// Autorotation: Rotor bleibt am Drehen, die Landung ist am Boden
E = M.newState(); M.runSeq(E, 'auto'); let low = 1e9, up = 0; run(E, 90, E => { if (E.fly) { low = Math.min(low, E.nr); up = Math.max(up, E.nr); } });
ok(low > 60 && up < 120, `NR in der Autorotation ${low} bis ${up}`); ok(!E.e[0].run && !E.e[1].run, 'beide Triebwerke bleiben aus');

// Feuer und Transferpumpen
E = M.warmFlight(M.newState()) || E; M.runSeq(E, 'fire'); let burn = false; run(E, 40, E => { burn = burn || E.e[0].fire; }); ok(burn && !E.e[0].fire && E.e[0].bottle, 'Feuer entsteht und wird gelöscht'); ok(E.e[1].run, 'das andere Triebwerk läuft weiter');
E = M.warmFlight(M.newState()); const s0 = E.sup[0]; E.xfer = false; run(E, 60); ok(E.sup[0] < s0, 'Versorgungstank sinkt ohne Transferpumpen');
for (const k of ['nr', 'yaw', 'h', 'coll', 'main']) ok(Number.isFinite(E[k]), k + ' ist eine Zahl');

// Lektionen: vollständig, Fragen richtig aufgebaut, Bauteile und Abläufe bekannt
const L = M.LESSONS.filter(l => l.t); ok(L.length === 21, 'Anzahl Lektionen ' + L.length);
const KEYS = Object.keys(new Function('return {' + js('50-lauf.js').match(/const ACT = \{([\s\S]*?)\n\};/)[1] + '}')());
L.forEach(l => {
  ok(l.b && l.x && l.s && l.set && l.set.cam, l.t + ': Text, Prüfungstipp und Kamera');
  ok(l.q && l.q.a.length >= 3 && l.q.c >= 0 && l.q.c < l.q.a.length && l.q.why && new Set(l.q.a).size === l.q.a.length, l.t + ': Frage');
  [...(l.set.labels || []), ...(l.set.hide || [])].forEach(i => ok(M.INFO[i], l.t + ': unbekanntes Bauteil ' + i));
  (l.acts || []).forEach(([t, c]) => { const [k, a] = c.split(':'); ok(t && KEYS.includes(k), l.t + ': Knopf ' + c); if (k === 'seq') ok(M.SEQ[a] || a === 'flight' || a === 'cruise', l.t + ': Ablauf ' + a); if (k === 'part' || k === 'ghost') ok(M.INFO[a], l.t + ': Bauteil ' + a); });
});
for (const i in M.INFO) ok(M.INFO[i].n && M.INFO[i].d && M.INFO[i].a && M.INFO[i].a.length === 3, i + ': Name, Erklärung, Ankerpunkt');
const all = js('40-texte.js').replace(/^parts\.forEach.*$/m, '') + js('45-lektionen.js'); ok(!/[–—]/.test(all.replace(/\d–\d/g, '')), 'keine Gedankenstriche in den Texten');

console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `alle ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
