// Prüft Rechenkern, Lektionen und Texte ohne Browser: node ch-47/src/pruefen.js
const fs = require('fs'), path = require('path');
const js = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const M = new Function(js('00-rechnen.js') + js('40-texte.js').replace(/^parts\.forEach.*$/m, '') + js('45-lektionen.js') + '\nreturn { newState, stepSim, runSeq, warmFlight, flyDemo, powerCurve, bladeSpeed, reverseD, groundEff, lctSched, pitchAt, share, mix, collFor, liftRatio, gross, ROT, PW, MASS, MMAX, TANK, SEQ, INFO, LESSONS, OM0 };')();
let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const run = (E, sec, each) => { for (let i = 0; i < sec * 60; i++) { M.stepSim(E, 1 / 60); if (each) each(E); } return E; };

// Kenndaten
near(M.OM0 * M.ROT.R, 215, 1, 'Blattspitze m/s'); near(2 * M.TANK.reduce((a, b) => a + b) / 0.803, 3900, 15, 'Kraftstoff in Litern (1030 US gal)');
near(M.bladeSpeed(M.ROT.R, 90, 100, 100), 267, 1, 'vorlaufendes Blatt bei 100 kt'); near(M.bladeSpeed(M.ROT.R, 270, 100, 100), 164, 1, 'rücklaufendes Blatt bei 100 kt');
near(2 * M.ROT.R + M.ROT.sep, 30.2, 0.2, 'Länge mit drehenden Rotoren'); ok(M.groundEff(0.5) < M.groundEff(4) && M.groundEff(40) > 0.97, 'Bodeneffekt nimmt mit der Höhe ab');
for (const m of [12500, M.MASS, M.MMAX]) near(M.liftRatio(M.collFor(1, 100, m), 100, m), 1, 0.001, 'Hebel für Schweben bei ' + m);

// Leistungskurve: hoch im Schwebeflug, Minimum in der Mitte, steil zum Ende
for (const m of [M.MASS, M.MMAX]) {
  const P = [...Array(17)].map((_, i) => M.powerCurve(i * 10, m)), mi = P.reduce((a, p, i) => p.sum < P[a].sum ? i : a, 0);
  ok(mi >= 6 && mi <= 11, m + ' kg: kleinste Leistung bei ' + mi * 10 + ' kt'); ok(P[0].sum > P[mi].sum * 1.4, 'Schweben braucht viel mehr als das Minimum'); ok(P[0].sum < M.PW.xTop && P[15].sum < M.PW.xTop, 'innerhalb der Getriebegrenze');
  ok(P.every((p, i) => !i || p.ind < P[i - 1].ind && p.par > P[i - 1].par || i < 7), 'parasitär steigt'); ok(P[8].sum < M.PW.xOne, 'ein Triebwerk reicht bei 80 kt'); if (m === M.MMAX) ok(P[0].sum > M.PW.xOne, 'ein Triebwerk reicht bei 22,7 t nicht für das Schweben');
}

// Zwei Rotoren: Knüppel vor senkt vorn, hebt hinten; Pedal neigt gegenläufig; Schwerpunkt verschiebt den Anteil
let E = M.newState(); E.coll = 0.5; E.cycX = 1; let m = M.mix(E); ok(m.cf < m.ca && M.share(E) < 0.5, 'Knüppel vor'); E.cycX = 0; E.cycY = 1; m = M.mix(E); ok(m.lf > 0 && m.la > 0, 'Knüppel rechts'); E.cycY = 0; E.ped = 1; m = M.mix(E); ok(m.lf > 0 && m.la < 0, 'Pedal rechts');
E.ped = 0; E.cg = -1; m = M.mix(E); ok(M.share(E) < 0.5 && m.ca > m.cf, 'Schwerpunkt hinten: der hintere Rotor trägt mehr');
ok(M.lctSched(40) === 0 && M.lctSched(150) === 1 && Math.abs(M.pitchAt(120, M.lctSched(120))) < 3 && M.pitchAt(120, 0) < -5, 'LCT hält den Rumpf gerade');

// Anlassen: APU, dann die Triebwerke nacheinander, Temperatur bleibt unter der Grenze
E = M.newState(); let hot = 0; M.runSeq(E, 'start'); run(E, 70, E => { hot = Math.max(hot, E.e[0].tot, E.e[1].tot); });
ok(E.e[0].run && E.e[1].run, 'beide Triebwerke laufen nach dem Anlassen'); ok(!E.apu && E.ac === 115 && E.volts === 28, 'Generatoren liefern Strom, APU ist aus'); near(E.nr, 100, 1.5, 'NR nach dem Anlassen'); ok(hot > 500 && hot < 900, 'höchste PTIT beim Anlassen ' + hot);
M.runSeq(E, 'stop'); run(E, 150); ok(!E.e[0].run && !E.e[1].run && E.nr < 1, 'Rotoren stehen nach dem Abstellen, NR ' + E.nr);

// Freilauf: Triebwerk 1 aus, die Rotoren drehen weiter
E = M.warmFlight(M.newState()); run(E, 2); M.runSeq(E, 'free'); let lo = 100; run(E, 14, E => { lo = Math.min(lo, E.nr); });
ok(lo > 95, 'NR beim Freilauf ' + lo); ok(E.e[0].n2 < 90 && E.e[1].n2 > 95 && !E.e[0].drive, 'N2 trennt sich vom Rotor');

// Ein Triebwerk aus im Flug: das andere trägt mehr, NR bleibt
E = M.newState(); M.runSeq(E, 'oei'); let tq = 0; lo = 100; run(E, 25, E => { lo = Math.min(lo, E.nr); tq = Math.max(tq, E.e[0].tq, E.e[1].tq); });
ok(lo > 90, 'NR bei OEI ' + lo); ok(tq > 55 && tq < 123.5, 'Drehmoment bei OEI ' + tq);

// Autorotation: die Rotoren drehen weiter, die Landung ist am Boden
E = M.newState(); M.runSeq(E, 'auto'); let low = 1e9, up = 0; run(E, 90, E => { if (E.fly) { low = Math.min(low, E.nr); up = Math.max(up, E.nr); } });
ok(low > 60 && up < 111, `NR in der Autorotation ${low} bis ${up}`); ok(!E.fly && !E.e[0].run && !E.e[1].run, 'gelandet, beide Triebwerke aus');

// Feuer
E = M.warmFlight(M.newState()); M.runSeq(E, 'fire'); let burn = false; run(E, 40, E => { burn = burn || E.e[0].fire; }); ok(burn && !E.e[0].fire && E.e[0].bottle, 'Feuer entsteht und wird gelöscht'); ok(E.e[1].run, 'das andere Triebwerk läuft weiter');

// Kraftstoff: Zusatztanks füllen nach, die Querleitung gleicht aus. Hydraulik: Systeme getrennt. Strom: ohne Generatoren nur die Batterie, mit APU wieder Drehstrom
E = M.warmFlight(M.newState()); E.tank = [[60, 420, 60], [300, 800, 300]]; E.fuelX = 150; run(E, 5); ok(E.tank[0][0] < 1 && E.tank[1][1] > 750, 'Zusatztanks leeren sich zuerst'); E.xf = true; run(E, 60); near(E.tank[0][1], E.tank[1][1], 15, 'Querleitung gleicht aus'); ok(E.e[0].run && E.e[1].run, 'beide laufen weiter');
E = M.warmFlight(M.newState()); run(E, 3); E.hydOn[0] = false; run(E, 5); ok(E.hyd[0] < 5 && E.hyd[1] > 200 && E.hyd[2] > 200, 'System 1 aus, die anderen haben Druck');
E = M.warmFlight(M.newState()); run(E, 2); E.gen = [false, false]; run(E, 2); ok(E.ac === 0 && E.volts > 20 && E.volts < 26, 'nur die Batterie'); E.apu = true; run(E, 9); ok(E.ac === 115 && E.genOn[2], 'APU-Generator übernimmt');

// Aussenlast: hebt erst ab, wenn die Seile straff sind; an zwei Haken bleibt sie gerade
E = M.warmFlight(M.newState()); E.load = 1; E.h = 6; E.coll = M.collFor(1, 100, E.mass); run(E, 0.05); ok(E.lifted === 0, 'Seile noch lose'); E.h = 9; run(E, 0.05); ok(E.lifted === 1 && M.gross(E) === 21000, 'Last hängt');
E = M.newState(); M.runSeq(E, 'lct'); run(E, 40); ok(E.ias > 138 && E.lct > 0.8, 'LCT nach dem Beschleunigen ' + E.lct);
for (const k of ['nr', 'yaw', 'rol', 'h', 'coll', 'lct']) ok(Number.isFinite(E[k]), k + ' ist eine Zahl');

// Lektionen: vollständig, Fragen richtig aufgebaut, Bauteile und Abläufe bekannt
const L = M.LESSONS.filter(l => l.t); ok(L.length === 25, 'Anzahl Lektionen ' + L.length);
const KEYS = Object.keys(new Function('return {' + js('50-lauf.js').match(/const ACT = \{([\s\S]*?)\n\};/)[1] + '}')());
L.forEach(l => {
  ok(l.b && l.x && l.s && l.set && l.set.cam, l.t + ': Text, Prüfungstipp und Kamera');
  ok(l.q && l.q.a.length >= 3 && l.q.c >= 0 && l.q.c < l.q.a.length && l.q.why && new Set(l.q.a).size === l.q.a.length, l.t + ': Frage');
  [...(l.set.labels || []), ...(l.set.hide || []), ...(l.set.show || []), ...(l.set.ghost || [])].forEach(i => ok(M.INFO[i], l.t + ': unbekanntes Bauteil ' + i));
  (l.acts || []).forEach(([t, c]) => { const [k, a] = c.split(':'); ok(t && KEYS.includes(k), l.t + ': Knopf ' + c); if (k === 'seq') ok(M.SEQ[a] || a === 'flight' || a === 'cruise', l.t + ': Ablauf ' + a); if (k === 'part' || k === 'ghost') ok(M.INFO[a], l.t + ': Bauteil ' + a); });
});
for (const i in M.INFO) ok(M.INFO[i].n && M.INFO[i].d && M.INFO[i].a && M.INFO[i].a.length === 3, i + ': Name, Erklärung, Ankerpunkt');
const all = js('40-texte.js').replace(/^parts\.forEach.*$/m, '') + js('45-lektionen.js'); ok(!/[–—]/.test(all.replace(/\d–\d/g, '')), 'keine Gedankenstriche in den Texten');

console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `alle ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
