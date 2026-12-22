/* Prüft den Rechenkern ohne Browser gegen Angaben des Flughandbuchs und Lehrwerte: node r44/src/pruefen.js */
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'js/00-rechnen.js'), 'utf8');
const X = new Function(src + '\nreturn {R44, omega, tipSpeed, vInd, kGround, power, thetaFor, collFor, relSpeed, aoa, autoSink, newState, stepSim, setMode, runNow, runSeq, horn, lamps, KT, FT, HP};')();
let bad = 0;
const ok = (n, v, a, b, u) => { const g = v >= a && v <= b; if (!g) bad++; console.log((g ? '  ok  ' : ' FEHL ') + n + ': ' + (Math.round(v * 1000) / 1000) + ' ' + (u || '') + '  [' + a + ' … ' + b + ']'); };
const { R44, KT, FT } = X;
ok('Spitzengeschwindigkeit bei 102 % (705 ft/s)', X.tipSpeed(102) / FT, 700, 708, 'ft/s');
ok('Heckrotor bei 102 % (614 ft/s)', R44.eng100 * 1.02 * R44.belt * R44.tgb * Math.PI * 2 / 60 * R44.Rt / FT, 605, 622, 'ft/s');
ok('Rotordrehzahl aus Motordrehzahl', R44.eng100 * R44.belt * R44.mgb, 398, 402, 'RPM');
ok('Schwebeleistung ausser Bodeneffekt', X.power(0).tot, 185, 215, 'hp');
ok('Schwebeleistung 0,6 m über Boden / ausser Bodeneffekt', X.power(0, 0.6).tot / X.power(0).tot, 0.78, 0.93);
let vy = 0, pm = 1e9; for (let k = 0; k < 130; k++) { const p = X.power(k * KT).tot; if (p < pm) { pm = p; vy = k; } }
ok('Fahrt der kleinsten Leistung (Vy 55)', vy, 50, 60, 'kt');
ok('Leistung bei 110 kt (Dauerleistung 205)', X.power(110 * KT).tot, 180, 210, 'hp');
ok('Sinkrate in der Autorotation bei 55 kt (1350)', X.autoSink(55 * KT, 90) / FT * 60, 1150, 1500, 'ft/min');
ok('Gleitzahl bei 90 kt, 90 % (4,7)', 90 * KT / X.autoSink(90 * KT, 90), 4.2, 5.6);
ok('Einstellwinkel im Schweben', X.thetaFor(0), 6, 9, '°');
ok('Rückanströmung bei 100 kt: innerer Anteil', 100 * KT / X.tipSpeed(102), 0.2, 0.28);
/* Anlassen: Motor vor dem Rotor, Rotor kommt mit der Kupplung, am Ende beide 102 % */
let E = X.newState(); X.runSeq(E, 'start'); let sawOnlyEng = false, clutchLit = false;
for (let i = 0; i < 60 * 60; i++) { X.stepSim(E, 1 / 60); if (E.eng > 50 && E.rot < 1) sawOnlyEng = true; if (X.lamps(E).clutch) clutchLit = true; }
ok('Motor läuft zuerst allein', +sawOnlyEng, 1, 1); ok('CLUTCH leuchtet beim Spannen', +clutchLit, 1, 1); ok('CLUTCH danach aus', +X.lamps(E).clutch, 0, 0);
ok('Motor nach dem Anlassen', E.eng, 101, 103, '%'); ok('Rotor nach dem Anlassen', E.rot, 101, 103, '%');
X.runSeq(E, 'stop'); let split = 0; for (let i = 0; i < 60 * 60; i++) { X.stepSim(E, 1 / 60); split = Math.max(split, E.rot - E.eng); }
ok('Abstellen: Nadeln trennen sich', split, 10, 110, '%'); ok('Rotor steht', E.rot, 0, 0.5, '%');
E = X.newState(); X.runNow(E); X.setMode(E, 'hover', 1.5); for (let i = 0; i < 900; i++) X.stepSim(E, 1 / 60);
ok('Schweben: Höhe', E.h, 1.4, 1.6, 'm'); ok('Schweben: Ladedruck', E.map, 20, 25, 'inHg'); ok('Schweben: linkes Pedal', E.ped, -0.4, -0.05); ok('Schweben: Zyklik links', E.lat, -0.3, -0.05);
E = X.newState(); X.setMode(E, 'auto'); let mn = 999, mx = 0, hn = false, td = 0, vd = 0, log = [];
for (let i = 0; i < 60 * 60 && E.phase !== 'down'; i++) { const v = E.vs; X.stepSim(E, 1 / 60); if (E.h > 3) { mn = Math.min(mn, E.rot); mx = Math.max(mx, E.rot); } if (X.horn(E)) hn = true; if (i % 120 === 0) log.push(E.phase + ' ' + (E.h / FT | 0) + 'ft ' + (E.V / KT | 0) + 'kt ' + (E.vs / FT * 60 | 0) + 'fpm ' + E.rot.toFixed(0) + '%'); td = E.rot; vd = v; }
console.log(log.join('\n'));
ok('Autorotation: tiefste Rotordrehzahl (über 80 %)', mn, 85, 97, '%'); ok('höchste Rotordrehzahl (unter 108 %)', mx, 98, 108, '%'); ok('LOW-RPM-Horn ertönt', +hn, 1, 1);
ok('Aufsetzen: Sinkrate', -vd, 0, 1.2, 'm/s'); ok('Aufsetzen: Rotordrehzahl', td, 60, 100, '%');
console.log(bad ? bad + ' Prüfungen fehlgeschlagen' : 'Alle Prüfungen bestanden'); process.exit(bad ? 1 : 0);
