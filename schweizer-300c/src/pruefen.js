// Prüft den Rechenkern (js/00-rechnen.js) ohne Browser: Masse, Anlassen, Einkuppeln, Freilauf, Schweben, Drehmoment, Autorotation, Bodenresonanz.
// Aufruf: node schweizer-300c/src/pruefen.js
const fs = require('fs'), path = require('path');
const K = new Function(fs.readFileSync(path.join(__dirname, 'js', '00-rechnen.js'), 'utf8') + '\nreturn { EN, H3, AR, PULLEY, BEVEL, TAILUP, newState, warm, stepSim, runSeq, autoStart, bladeSpeed, flapAt, cyclicPitchAt, groundGain, volPh, phaseOf, mod };')();
const { H3, AR, EN } = K;
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('  FEHLER: ' + m); } };
const near = (a, b, t, m) => ok(Math.abs(a - b) <= t, m + ' (ist ' + (+a.toFixed(3)) + ', soll ' + b + ' ± ' + t + ')');
const run = (E, s, f) => { for (let i = 0; i < s * 60; i++) { K.stepSim(E, 1 / 60); if (f) f(E, i / 60); } return E; };

near(H3.ratio, 6.794, 0.01, 'Untersetzung Motor zu Rotor'); near(K.PULLEY * K.BEVEL, H3.ratio, 1e-9, 'Riemen mal Kegelräder');
near(H3.rpmE / K.PULLEY * K.TAILUP, H3.rpmT, 1e-6, 'Heckrotordrehzahl'); near(H3.tipSpeed, 201.7, 0.5, 'Blattspitzengeschwindigkeit m/s');
near(EN.Vd * 4 * 61023.7, 361, 1.5, 'Hubraum cubic inches'); near(K.volPh(180) / K.volPh(0), 10, 1e-9, 'Verdichtung');
near(K.bladeSpeed(1, 90, 80) - K.bladeSpeed(1, 270, 80), 160, 1e-6, 'vorlaufend minus rücklaufend = zweimal Fahrt');
for (const al of [0, 0.7, 2, 4]) near(K.cyclicPitchAt(al, 0.1, 0.05), K.flapAt(al + Math.PI / 2, 0, 0.1, 0.05), 1e-9, 'Blatt schlägt 90° nach der Einstellwinkeländerung');
ok(K.flapAt(0, 0, 0.1, 0) < 0 && K.flapAt(-Math.PI / 2, 0, 0, 0.1) < 0, 'Scheibe neigt sich nach vorn und nach rechts');
ok(K.groundGain(0.5) > K.groundGain(3) && K.groundGain(10) < 0.01, 'Bodeneffekt nimmt mit der Höhe ab');

let E = K.newState(); K.runSeq(E, 'start'); run(E, 14);
ok(E.running && !E.seq, 'Motor springt an'); near(E.rpm, 1400, 60, 'Leerlauf'); near(E.nrRpm, 0, 0.5, 'Rotor steht ohne Kupplung');
K.runSeq(E, 'engage'); let tl = null, stall = 9, top = 0; run(E, 45, (e, t) => { top = Math.max(top, e.nrRpm); if (e.locked && tl === null) tl = t; stall = Math.min(stall, e.ne); });
ok(tl > 4 && tl < 25, 'Kupplung greift nach ' + tl + ' s'); ok(stall > 0.3, 'Motor stirbt beim Einkuppeln nicht ab (' + stall.toFixed(2) + ')');
ok(top < 490, 'kein Überdrehen beim Hochlaufen ' + top.toFixed(0)); near(E.nrRpm, 471, 5, 'volle Rotordrehzahl'); near(E.rpm, 3200, 35, 'volle Motordrehzahl'); ok(!E.seq, 'Ablauf Einkuppeln fertig');
K.runSeq(E, 'mag'); run(E, 20); ok(!E.seq && E.res.r > 15 && E.res.r < 180 && E.res.l > 15 && E.res.l < 180, 'Magnetprüfung ' + JSON.stringify(E.res));
run(E, 5); K.runSeq(E, 'split'); let gap = 0; run(E, 14, e => { gap = Math.max(gap, e.nr - e.ne); }); ok(gap > 0.1, 'Nadeln trennen sich ' + gap.toFixed(2)); run(E, 6); near(E.nr, 1, 0.02, 'Nadeln wieder zusammen'); ok(E.locked, 'wieder gekoppelt');
E.hover = 1.2; run(E, 15); near(E.h, 1.2, 0.15, 'Schweben auf 1,2 m'); ok(E.nr > 0.96, 'Drehzahl im Schweben ' + E.nr.toFixed(3)); const cIGE = E.coll, mIGE = E.map * 29.53, pIGE = E.preq;
ok(Math.abs(E.vpsi) < 0.02, 'Kurs bleibt'); ok(mIGE > 19 && mIGE < 26, 'Ladedruck im Schweben ' + mIGE.toFixed(1));
E.hover = 12; run(E, 30); near(E.h, 12, 0.6, 'Schweben auf 12 m'); ok(E.coll > cIGE + 0.02 && E.preq > pIGE, 'ausserhalb des Bodeneffekts mehr Blatt und Leistung'); ok(E.nr > 0.95, 'Drehzahl bei 12 m ' + E.nr.toFixed(3));
E.hover = 1.5; run(E, 25); E.ped = 0.5; run(E, 2); ok(E.vpsi > 0.2, 'Pedal links: Nase nach links'); E.ped = 0; run(E, 6);
E.pedAuto = false; run(E, 2); ok(E.vpsi < -0.3, 'ohne Heckrotorschub dreht die Nase nach rechts ' + E.vpsi.toFixed(2)); E.pedAuto = true; run(E, 5);
E.hover = 0; run(E, 12); ok(E.h === 0 && E.coll < 0.02, 'gelandet, Blatt unten'); near(E.nr, 1, 0.03, 'Drehzahl am Boden');
E.resOn = true; run(E, 9); ok(E.reson > 0.5, 'Bodenresonanz schaukelt sich auf ' + E.reson.toFixed(2)); E.hover = 1.2; run(E, 8); ok(E.reson === 0 && !E.resOn, 'Abheben beendet sie');
E.hover = 0; run(E, 12); K.runSeq(E, 'stop'); run(E, 45); ok(!E.running && !E.master && !E.seq, 'abgestellt'); run(E, 40); ok(E.nr < 0.02, 'Rotor steht');

E = K.newState(); K.autoStart(E); let nmin = 9, nmax = 0, split = false; run(E, AR.tEnd, e => { nmin = Math.min(nmin, e.nrRpm); nmax = Math.max(nmax, e.nrRpm); if (!e.locked && e.nr > e.ne + 0.2) split = true; });
near(AR.table.top, 100, 6, 'Ausgangshöhe der Autorotation'); ok(AR.table.len > 380 && AR.table.len < 430, 'Strecke ' + AR.table.len.toFixed(0));
run(E, 0.2); near(E.h, 0, 1e-9, 'am Boden'); ok(nmax < H3.nMaxOff, 'Rotordrehzahl unter 504: ' + nmax.toFixed(0)); let lo = 9e9; for (let t = 0; t < AR.tLevel; t += 0.1) lo = Math.min(lo, AR.nr(t) * H3.rpmR); ok(lo > H3.nMinOff, 'über 390 bis zum Abfangen: ' + lo.toFixed(0)); ok(split, 'Freilauf trennt');
ok(AR.W(AR.tEnd) < 0.8, 'sanftes Aufsetzen');
console.log(bad ? bad + ' von ' + n + ' Prüfungen falsch' : 'Alle ' + n + ' Prüfungen in Ordnung'); process.exit(bad ? 1 : 0);
