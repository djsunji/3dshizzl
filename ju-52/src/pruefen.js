// Prüft den Rechenkern (js/00-rechnen.js) ohne Browser: Sternmotor, Lader, Propeller, Steigraten, Motorausfall, Schwerpunkt, Überziehen, Start, Landung und die Abläufe am Boden.
// Sollwerte mit Quelle: Schlussbericht der SUST zur HB-HOT (Anlagen) und Flugzeug-Handbuch Ju 52/3m.
// Aufruf: node ju-52/src/pruefen.js
const fs = require('fs'), path = require('path');
const K = new Function(fs.readFileSync(path.join(__dirname, 'js', '00-rechnen.js'), 'utf8') + '\nreturn { EN, AC, PR, ORDER, LOBE, H_FULL, P_NOM, atm, tab, mapOf, pwrAt, gate, steady, windmill, rocOf, arms, yawMoment, rudderFor, stallV, loadN, massOf, setLoad, stabOf, aileronDroop, pistonD, knuckle, volPh, valveLift, lobeH, phaseOf, cylPressure, brakesOf, newState, warmGround, warmFlight, startRun, runSeq, stepSim };')();
const { EN, AC } = K;
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('  FEHLER: ' + m); } };
const near = (a, b, t, m) => ok(Math.abs(a - b) <= t, m + ' (ist ' + (+a.toFixed(3)) + ', soll ' + b + ' ± ' + t + ')');
const run = (E, s, f) => { for (let i = 0; i < s * 60; i++) { K.stepSim(E, 1 / 60); if (f) f(E, i / 60); } return E; };

/* Motor: 27,7 Liter, Zündfolge, Nockentrommel */
near(EN.Vd * 9 * 1000, 27.7, 0.1, 'Hubraum in Litern'); near(K.volPh(180) / K.volPh(0), 6.93, 0.05, 'Verdichtung');
const order = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort((a, b) => EN.fire[a - 1] - EN.fire[b - 1]); ok(order.join('-') === '1-3-5-7-9-2-4-6-8', 'Zündfolge ' + order.join('-'));
for (let c = 0; c < 9; c++) { let hi = 0, at = 0, lo = 9; for (let t = 0; t < 360; t++) { const d = K.pistonD(c, EN.fire[c] - 180 + t); if (d > hi) { hi = d; at = t - 180; } if (d < lo) lo = d; } ok(Math.abs(at) <= 4, 'Zylinder ' + (c + 1) + ' zündet im oberen Totpunkt (' + at + '°)'); near(hi - lo, 0.162, 0.006, 'Hub Zylinder ' + (c + 1)); }
for (let c = 0; c < 9; c++) for (const k of ['in', 'ex']) { let e = 0; for (let t = 0; t < 1440; t += 5) { const l = K.valveLift(k, K.phaseOf(c, t)) / EN.lift, h = K.lobeH(k, c * 40 + t / 8); e = Math.max(e, Math.abs(l - h)); } ok(e < 0.02, 'Nocken und Ventil passen zusammen, Zylinder ' + (c + 1) + ' ' + k + ' (' + e.toFixed(2) + ')'); }
let pm = 0, pa = 0; for (let a = 0; a < 720; a++) { const p = K.cylPressure(a, 1.03, 1); if (p > pm) { pm = p; pa = a; } } ok(pa > 5 && pa < 30 && pm > 25 && pm < 60, 'Höchstdruck ' + pm.toFixed(0) + ' bar bei ' + pa + '°');

/* Leistung über der Höhe */
near(K.pwrAt(0, true), 660, 1, 'Leistung am Boden mit Anschlag'); near(K.pwrAt(0, false), 725, 1, 'Startleistung'); near(K.pwrAt(900, true), 660, 7, 'Nennleistung auf 900 m'); ok(K.pwrAt(3000, true) < 560, 'darüber fällt die Leistung'); ok(K.gate(0, 1) < 0.95 && K.gate(900, 0.92) === 1, 'Anschlag bis 900 m');

/* Steigen 1939: 3,55 m/s auf 1000 m bei 155 km/h und Klappen 11° */
near(K.rocOf({ ias: 155, alt: 1000, flap: 11, m: 9500 }), 3.55, 0.7, 'Steigrate mit drei Motoren');
const r3 = K.rocOf({ ias: 145, alt: 1000 }), r2 = K.rocOf({ ias: 145, alt: 1000, dead: 0 }); ok(r2 < r3 * 0.5, 'ein Motor weniger kostet mehr als die Hälfte des Steigens (' + r3.toFixed(2) + ' → ' + r2.toFixed(2) + ')');
ok(K.windmill(145 / 3.6, 1.1, 0).T < 0, 'der tote Propeller bremst'); const st = v => K.steady(v / 3.6, 0.8, K.atm(1000), 0).rpm; ok(st(230) > st(170) && st(170) > st(120), 'fester Propeller: Drehzahl steigt mit der Fahrt');

/* Motorausfall aussen */
const E = K.newState(); K.warmFlight(E, { ias: 145, alt: 1000, dead: 0, thr: 1 }); run(E, 8); const rudToe = Math.abs(E.rud); ok(rudToe > 2 && rudToe < 31 && Math.abs(E.beta) < 6, 'Ruder hält die Richtung (' + rudToe.toFixed(1) + '°)'); E.toe = false; run(E, 8); ok(Math.abs(E.rud) > rudToe * 1.08, 'ohne Schrägstellung braucht es mehr Ruder'); E.toe = true; E.ctrl = 'free'; E.yaw = 0; run(E, 4); ok(E.beta > 5 || E.beta < -5, 'ohne Ruder schiebt es');
K.warmFlight(E, { ias: 145, alt: 1000, dead: 1, thr: 1 }); run(E, 5); ok(Math.abs(E.rud) < rudToe * 0.5, 'Ausfall des mittleren Motors giert kaum');

/* Überziehen */
near(K.stallV(9200, 0), 107, 3, 'Überziehgeschwindigkeit bei 9200 kg'); near(K.stallV(9200, 0, K.loadN(60)) / K.stallV(9200, 0), Math.SQRT2, 0.001, 'Faktor bei 60°'); near(107 * Math.SQRT2, 151, 0.5, 'Antwort in der Lektion');
K.warmFlight(E, { ias: 145, alt: 1500, thr: 1 }); run(E, 2); ok(!E.stall, 'waagrecht nicht überzogen'); E.bankT = 60; run(E, 6); ok(E.stall, 'bei 60° und 145 km/h überzogen'); E.bankT = 0; E.iasT = 160; run(E, 8); ok(!E.stall && Math.abs(E.bank) < 5, 'abgefangen');

/* Schwerpunkt */
for (const k of ['full', 'front', 'back', 'empty']) { K.setLoad(E, k); ok(E.m <= AC.mMax, 'Masse ' + k + ' ' + E.m.toFixed(0) + ' kg'); console.log('  Beladung ' + k + ': ' + E.m.toFixed(0) + ' kg, Schwerpunkt ' + E.cg.toFixed(3) + ' m'); }
K.setLoad(E, 'full'); ok(E.cg > AC.cgF && E.cg < AC.cgA, 'volle Kabine in den Grenzen'); K.setLoad(E, 'back'); ok(E.cg > AC.cgA, 'neun hinten: hinter der Grenze'); K.setLoad(E, 'full'); E.shift = 0.4; ok(K.massOf(E).cg > E.cg + 0.03, 'alle rücken nach hinten'); E.shift = 0;

/* Klappen, Querruder, Höhenflosse */
near(K.stabOf(42), -3.5, 1e-9, 'Höhenflosse gekoppelt'); near(K.aileronDroop(42), 14.5, 1e-9, 'Querruder gehen mit');

/* Boden: anlassen, Magnetprüfung, Bremsen, abstellen */
const G = K.newState(); K.runSeq(G, 'start'); run(G, 40); ok(G.e.every(e => e.running) && !G.seq, 'alle drei Motoren laufen'); ok(G.e.every(e => e.oilP > 2), 'Öldruck');
K.runSeq(G, 'runup'); run(G, 45); ok(!G.seq && G.res.a > 10 && G.res.a < 50 && G.res.c > 10 && G.res.c < 50, 'Magnetprüfung unter 50 U/min: ' + G.res.a.toFixed(0) + ' und ' + G.res.c.toFixed(0));
G.e[0].thr = -0.25; ok(K.brakesOf(G)[0] === 1 && K.brakesOf(G)[1] === 0, 'linker Hebel bremst links'); G.e[0].thr = 0.1; G.e[1].thr = -0.25; ok(K.brakesOf(G).join() === '1,1', 'mittlerer Hebel bremst beide'); G.e[1].thr = 0.1; K.runSeq(G, 'stop'); run(G, 30); ok(G.e.every(e => !e.running && e.rpm < 1), 'abgestellt');

/* Start und Landung */
K.startRun(E, 'to', {}); let lift = 0; run(E, 60, e => { if (e.run && e.run.lift && !lift) lift = e.run.lift; }); near(lift, 320, 90, 'Startrollstrecke'); ok(E.fly, 'nach dem Start im Flug'); ok(Math.abs(E.psi) < 3, 'geradeaus');
K.startRun(E, 'to', { swing: true }); let psi = 0; run(E, 25, e => { psi = Math.min(psi, e.psi); }); ok(psi < -30, 'ohne Ruder bricht es nach links aus (' + psi.toFixed(0) + '°)'); ok(!E.fly, 'dieser Start wird abgebrochen');
const ld = s => { K.startRun(E, 'ld', { style: s }); const o = { v: 0, d0: 0 }; run(E, 90, e => { if (e.run && e.run.st === 'roll' && !o.v) { o.v = e.ias; o.d0 = e.dist; } }); o.d = E.dist - o.d0; return o; }, t3 = ld('three'), t2 = ld('wheel'); near(t3.v, 106, 6, 'Aufsetzen auf drei Punkten'); ok(t2.v > t3.v + 2, 'Radlandung schneller'); ok(t2.d > t3.d * 1.1, 'Radlandung rollt länger (' + t3.d.toFixed(0) + ' und ' + t2.d.toFixed(0) + ' m)'); ok(E.ias < 1, 'steht am Ende');
console.log(bad ? bad + ' von ' + n + ' Prüfungen falsch' : 'Alle ' + n + ' Prüfungen in Ordnung'); process.exit(bad ? 1 : 0);
