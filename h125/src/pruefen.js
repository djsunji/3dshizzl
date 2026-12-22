// Prüft den Rechenkern der H125 ohne Browser: node h125/src/pruefen.js
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'js', '00-rechnen.js'), 'utf8');
const { H, KT, newState, setMode, stepSim, runSeq, bladePitch, flap } = new Function(src + '\nreturn { H, KT, newState, setMode, stepSim, runSeq, bladePitch, flap };')();
let bad = 0; const ok = (n, v, a, b) => { const g = v >= a && v <= b; if (!g) bad++; console.log((g ? 'ok    ' : 'FEHLER') + ' ' + n + ': ' + (+v).toFixed(2) + ' (' + a + ' bis ' + b + ')'); };
const run = (E, s, f) => { for (let i = 0; i < s * 60; i++) { if (f) f(E); stepSim(E, 1 / 60); } return E; };
let E = newState(); runSeq(E, 'start'); run(E, 40); ok('Anlassen: Rotordrehzahl', E.nr, 380, 400); ok('Anlassen: N1', E.ng, 70, 90);
runSeq(E, 'stop'); run(E, 60); ok('Abstellen: Rotor steht', E.nr, 0, 1);
const tq = {}; [1, 3, 15].forEach(h => { E = setMode(newState(), 'hover', h); tq[h] = E.tq; ok('Schweben ' + h + ' m: Drehmoment', E.tq, 45, 85); ok('Schweben ' + h + ' m: Höhe', E.agl, h - 0.2, h + 0.2); });
ok('Bodeneffekt spart Drehmoment', tq[15] - tq[1], 5, 25);
const p = {}; [0, 65, 120, 136].forEach(v => { E = setMode(newState(), 'cruise', v); run(E, 4); p[v] = E.tq; }); ok('Leistungsminimum bei mittlerer Fahrt (0 kt − 65 kt)', p[0] - p[65], 15, 50); ok('136 kt über 65 kt', p[136] - p[65], 25, 60); ok('136 kt unter Dauerleistung', p[136], 60, H.mcp);
E = setMode(newState(), 'cruise', 65); E.engFail = true; E.hold = null; run(E, 1, e => { e.coll = Math.max(0, e.coll - 0.7 / 60); }); run(E, 14, e => { e.coll = Math.max(0, e.coll - 0.7 / 60); }); ok('Autorotation: Rotordrehzahl', E.nr, H.nrMinOff, H.nrMaxOff); ok('Autorotation: Sinken m/s', -E.vc, 6, 13);
E = setMode(newState(), 'cruise', 65); E.engFail = true; E.hold = null; run(E, 3.5); ok('Ohne Reaktion: Drehzahl bricht ein', E.nr, 200, 319);
E = setMode(newState(), 'hover', 3); E.pedFix = E.Tt; E.hold = 12; run(E, 2.5); ok('Pedale fest, mehr Leistung: Nase nach links', E.yaw, 0.2, 4);
E = setMode(newState(), 'hover', 3); E.trFail = true; run(E, 2); ok('Heckrotor ausgefallen: dreht nach links', E.yaw, 0.8, 9);
/* Knüppel nach vorn: grösster Blattwinkel rechts (270), höchster Punkt hinten (0), Scheibe vorn tief */
let mx = -9, a = 0; for (let i = 0; i < 360; i += 10) { const v = bladePitch(0.5, 1, 0, i); if (v > mx) { mx = v; a = i; } } ok('Knüppel vorn: grösster Blattwinkel bei', a, 270, 270);
E = setMode(newState(), 'flt'); E.bench = true; E.lon = 1; run(E, 2); ok('Knüppel vorn: hinten höher als vorn', flap(E, 0) - flap(E, 180), 5, 14);
console.log(bad ? bad + ' Fehler' : 'Alles in Ordnung'); process.exit(bad ? 1 : 0);
