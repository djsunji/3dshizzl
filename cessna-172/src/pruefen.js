// Prüft den Rechenkern (js/00-rechnen.js) ohne Browser: Kurbeltrieb, Steuerzeiten, Nockenwelle, Arbeitsdiagramm und Motorlauf.
// Aufruf: node cessna-172/src/pruefen.js
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'js', '00-rechnen.js'), 'utf8');
const K = new Function(src + '\nreturn { EN, STROKES, pinYZ, pistonD, rodAngle, phaseOf, strokeOf, volPh, valveLift, lobePsi, plugMag, cylPressure, newState, warmIdle, stepSim, runSeq, rpmFor, mod, TANK };')();
const { EN } = K;
let n = 0, bad = 0;
function ok(c, msg) { n++; if (!c) { bad++; console.log('  FEHLER: ' + msg); } }
function near(a, b, tol, msg) { ok(Math.abs(a - b) <= tol, msg + ' (ist ' + (+a.toFixed(4)) + ', soll ' + b + ' ± ' + tol + ')'); }
function run(E, s, f) { for (let i = 0; i < s * 60; i++) { if (f) f(E, i / 60); K.stepSim(E, 1 / 60); } return E; }

console.log('Kurbeltrieb');
for (let c = 0; c < 4; c++) {
  near(K.pistonD(c, EN.fire[c]), EN.L + EN.r, 1e-9, 'Zylinder ' + (c + 1) + ' steht beim Zünden im oberen Totpunkt');
  near(K.pistonD(c, EN.fire[c] + 180), EN.L - EN.r, 1e-9, 'Zylinder ' + (c + 1) + ' steht 180° später im unteren Totpunkt');
  near(K.pistonD(c, EN.fire[c] + 360), EN.L + EN.r, 1e-9, 'Zylinder ' + (c + 1) + ' ist nach 360° wieder oben (Ladungswechsel)');
  const p = K.pinYZ(c, 77), d = K.pistonD(c, 77);
  near(Math.hypot(p[0], EN.side[c] * d - p[1]), EN.L, 1e-9, 'Pleuellänge von Zylinder ' + (c + 1) + ' bleibt gleich');
  const a = K.rodAngle(c, 77);
  near(-EN.L * Math.sin(a), 0 - p[0], 1e-9, 'Pleuel ' + (c + 1) + ' zeigt zum Kolbenbolzen (y)');
  near(EN.L * Math.cos(a), EN.side[c] * d - p[1], 1e-9, 'Pleuel ' + (c + 1) + ' zeigt zum Kolbenbolzen (z)');
}
near(K.pinYZ(0, 10)[0], -EN.r * Math.sin(10 * Math.PI / 180), 1e-12, 'Zapfen 1 geht nach dem OT rechts nach unten: Uhrzeigersinn von hinten');
ok([0, 1, 2, 3].map(c => EN.fire[c]).sort((a, b) => a - b).join() === '0,180,360,540', 'gleichmässige Zündabstände von 180°');
ok([0, 180, 360, 540].map(t => 1 + EN.fire.indexOf(t)).join('-') === '1-3-2-4', 'Zündfolge 1-3-2-4');
near(EN.Vd * 4 * 61023.7, 361, 1.5, 'Hubraum 361 cubic inches');
near(K.volPh(180) / K.volPh(0), EN.cr, 1e-9, 'Verdichtungsverhältnis');

console.log('Steuerzeiten und Nockenwelle');
ok(K.STROKES[K.strokeOf(90)] === 'Power' && K.STROKES[K.strokeOf(270)] === 'Exhaust' && K.STROKES[K.strokeOf(450)] === 'Induction' && K.STROKES[K.strokeOf(630)] === 'Compression', 'Reihenfolge der vier Takte');
ok(K.valveLift('in', 344) === 0 && K.valveLift('in', 350) > 0 && K.valveLift('in', 599) > 0 && K.valveLift('in', 601) === 0, 'Einlass öffnet 15° vor OT und schliesst 60° nach UT');
ok(K.valveLift('ex', 124) === 0 && K.valveLift('ex', 130) > 0 && K.valveLift('ex', 374) > 0 && K.valveLift('ex', 376) === 0, 'Auslass öffnet 55° vor UT und schliesst 15° nach OT');
ok(K.valveLift('in', 360) > 0 && K.valveLift('ex', 360) > 0, 'Überschneidung im OT des Ladungswechsels');
ok(K.valveLift('in', 0) === 0 && K.valveLift('ex', 0) === 0 && K.valveLift('in', 695) === 0, 'beide Ventile zu beim Zünden');
near(K.valveLift('in', EN.inMid), EN.lift, 1e-12, 'voller Einlasshub in der Mitte der Öffnung');
near(K.lobePsi(0, 'in'), K.lobePsi(1, 'in'), 1e-9, 'Zylinder 1 und 2 teilen sich einen Einlassnocken');
near(K.lobePsi(2, 'in'), K.lobePsi(3, 'in'), 1e-9, 'Zylinder 3 und 4 teilen sich einen Einlassnocken');
for (let c = 0; c < 4; c++) for (const kind of ['in', 'ex']) {
  const th = EN.fire[c] + (kind === 'in' ? EN.inMid : EN.exMid);           // Kurbelwinkel beim grössten Hub
  const dir = K.mod(K.lobePsi(c, kind) - th / 2, 360);                      // Richtung der Nockenspitze dann
  near(Math.min(Math.abs(dir - (EN.side[c] > 0 ? 0 : 180)), 360 - Math.abs(dir - (EN.side[c] > 0 ? 0 : 180))), 0, 1e-9, 'Nocken ' + kind + ' Zylinder ' + (c + 1) + ' zeigt beim grössten Hub auf seinen Stössel');
}
ok(K.plugMag(0, false) === 'R' && K.plugMag(1, true) === 'R' && K.plugMag(1, false) === 'L' && K.plugMag(0, true) === 'L', 'rechter Magnet: unten rechts und oben links');
for (let ph = 0; ph < 720; ph += 5) ok(EN.L + EN.r + EN.crown - (K.pistonD(0, ph) + EN.crown) + (EN.Vc / EN.A) - Math.max(K.valveLift('in', ph), K.valveLift('ex', ph)) > 0.001, 'Ventil trifft den Kolben nicht bei ' + ph + '°');

console.log('Arbeitsdiagramm');
let pmax = 0, at = 0; for (let ph = 0; ph < 720; ph += 1) { const p = K.cylPressure(ph, 0.96, 1); if (p > pmax) { pmax = p; at = ph; } }
ok(pmax > 40 && pmax < 65, 'Spitzendruck bei Vollgas 40 bis 65 bar (ist ' + pmax.toFixed(1) + ')');
ok(at >= 5 && at <= 25, 'Spitzendruck 5 bis 25° nach OT (ist ' + at + '°)');
near(K.cylPressure(450, 0.4, 1), 0.4, 1e-9, 'beim Ansaugen herrscht Saugrohrdruck');
ok(K.cylPressure(700, 0.96, 0) < K.cylPressure(700, 0.96, 1) + 1e-9 && K.cylPressure(20, 0.96, 0) < 20, 'ohne Verbrennung nur Verdichtungsdruck');
for (let ph = 1; ph < 720; ph++) ok(Math.abs(K.cylPressure(ph, 0.96, 1) - K.cylPressure(ph - 1, 0.96, 1)) < 6, 'Druckverlauf ohne Sprung bei ' + ph + '°');

console.log('Motorlauf');
for (const sys of ['inj', 'carb']) {
  let E = K.newState(); E.sys = sys;
  run(E, 3); ok(E.rpm === 0 && !E.running && E.volts === 0, sys + ': alles aus, nichts läuft');
  K.runSeq(E, 'start'); run(E, 22);
  ok(E.running && !E.starter && E.key === 'BOTH' && !E.seq, sys + ': Anlassen führt zu einem laufenden Motor, Anlasser aus');
  ok(E.rpm > 900 && E.rpm < 1100, sys + ': rund 1000 RPM nach dem Anlassen (ist ' + E.rpm.toFixed(0) + ')');
  ok(E.oilP > 25 && E.volts > 27.5 && !E.lowVolts && E.amps > 0, sys + ': Öldruck da, Generator lädt');
  E.thr = 0; run(E, 6); ok(E.rpm > 560 && E.rpm < 720, sys + ': Leerlauf 560 bis 720 RPM (ist ' + E.rpm.toFixed(0) + ')');
  const idle = E.rpm; E.mix = 0.74; run(E, 4); ok(E.rpm > idle + 5 && E.rpm < idle + 60, sys + ': Abmagern im Leerlauf hebt die Drehzahl leicht (um ' + (E.rpm - idle).toFixed(0) + ')');
  E.mix = 1; E.thr = 1; run(E, 8); ok(E.rpm > 2300 && E.rpm < 2400, sys + ': Standdrehzahl bei Vollgas 2300 bis 2400 (ist ' + E.rpm.toFixed(0) + ')');
  ok(E.ff > 13 && E.ff < 17, sys + ': Durchfluss bei Vollgas 13 bis 17 gal/h (ist ' + E.ff.toFixed(1) + ')');
  const egtRich = E.egt; E.thr = 0.8; run(E, 6); const r0 = E.rpm, e0 = E.egt; E.mix = 0.76; run(E, 6);
  ok(E.rpm > r0, sys + ': bestes Leistungsgemisch bringt mehr Drehzahl'); ok(E.egt > e0, sys + ': Abmagern hebt die EGT');
  E.mix = 0.585; run(E, 6); const peak = E.egt; E.mix = 0.45; run(E, 6); ok(E.egt < peak && E.rpm < r0, sys + ': magerer als Peak fallen EGT und Leistung');
  ok(egtRich < peak, sys + ': Peak EGT liegt über der EGT bei vollem Gemisch');
  E.thr = 0.8; E.mix = 0.585; run(E, 6); ok(!E.deto, sys + ': Reiseleistung am Peak EGT ohne Klopfwarnung'); E.thr = 1; run(E, 5); ok(E.deto, sys + ': Vollgas am Peak EGT zeigt Klopfgefahr'); E.mix = 1; run(E, 5); ok(!E.deto, sys + ': Vollgas mit vollem Gemisch ohne Klopfwarnung');
  E.mix = 1; K.runSeq(E, 'mag'); run(E, 30);
  ok(!E.seq && E.res.r > 50 && E.res.r < 150 && E.res.l > 50 && E.res.l < 150 && Math.abs(E.res.r - E.res.l) < 50, sys + ': Magnetcheck, Abfall 50 bis 150 RPM je Magnet (R ' + (E.res.r || 0).toFixed(0) + ', L ' + (E.res.l || 0).toFixed(0) + ')');
  if (sys === 'carb') ok(E.res.h > 40 && E.res.h < 160, 'carb: Vergaservorwärmung senkt die Drehzahl (um ' + (E.res.h || 0).toFixed(0) + ')');
  E.key = 'OFF'; run(E, 6); ok(!E.running && E.rpm < 1, sys + ': Zündung aus stellt den Motor ab');
  E = K.warmIdle(K.newState()); E.sys = sys; run(E, 5); ok(E.running && E.rpm > 900 && E.rpm < 1100, sys + ': Ausgangslage warmer Leerlauf ist stabil (ist ' + E.rpm.toFixed(0) + ')');
  E.alt = false; run(E, 3); ok(E.lowVolts && E.amps < 0 && E.volts < 24.5, sys + ': Generator aus, die Batterie speist, LOW VOLTS');
  E.alt = true; run(E, 3); ok(!E.lowVolts && E.amps > 0, sys + ': Generator wieder ein, die Batterie lädt');
  E.sel = 'OFF'; run(E, 8); ok(!E.running, sys + ': Wahlschalter OFF, der Motor stirbt ab');
  E = K.warmIdle(K.newState()); E.sys = sys; E.sel = 'LEFT'; E.fuelL = 0.2; E.thr = 0.6; run(E, 40); ok(!E.running && E.fuelR > 70, sys + ': gewählter Tank leer, der Motor stirbt, der andere Tank bleibt voll');
  E = K.warmIdle(K.newState()); E.sys = sys; E.flapTo = 30; run(E, 8); near(E.flap, 30, 1e-9, sys + ': Klappen fahren elektrisch auf 30°');
  E.master = false; E.flapTo = 0; run(E, 4); near(E.flap, 30, 1e-9, sys + ': ohne Strom bleiben die Klappen stehen');
  ok(E.running, sys + ': der Motor läuft ohne Bordnetz weiter (Magnetzündung)');
  K.runSeq(E, 'stop'); run(E, 16); ok(!E.running && E.rpm < 1 && E.key === 'OFF' && !E.master && E.mix === 0 && !E.seq, sys + ': Abstellen mit dem Gemischhebel, dann alles aus');
}
{
  const E = K.warmIdle(K.newState()); E.sys = 'carb'; E.thr = 0.45; run(E, 6); const r0 = E.rpm;
  E.icing = true; run(E, 14); ok(E.ice > 0.4 && E.rpm < r0 - 80, 'Vereisung: Eis wächst, die Drehzahl fällt (um ' + (r0 - E.rpm).toFixed(0) + ')');
  const r1 = E.rpm; E.heat = true; run(E, 0.8); ok(E.rpm < r1, 'Vorwärmung senkt die Drehzahl zuerst weiter');
  run(E, 14); ok(E.ice === 0 && E.rpm > r1, 'dann schmilzt das Eis und die Drehzahl steigt');
  E.heat = false; E.icing = false; run(E, 6); near(E.rpm, r0, 15, 'ohne Eis und Vorwärmung wieder die alte Drehzahl');
  const I = K.warmIdle(K.newState()); I.icing = true; I.thr = 0.45; run(I, 20); ok(I.ice === 0, 'Einspritzung: kein Vergasereis');
  const N = K.newState(); N.sys = 'inj'; N.master = true; N.key = 'BOTH'; N.mix = 0; N.starter = true; run(N, 6); ok(!N.running && N.rpm > 100, 'Anlasser dreht, aber ohne Kraftstoff springt nichts an');
  N.starter = false; N.master = false; run(N, 3); ok(N.rpm === 0, 'ohne Anlasser bleibt der Motor stehen');
  const F = K.newState(); K.runSeq(F, 'start'); F.sel = 'OFF'; run(F, 1.5); F.sel = 'OFF'; run(F, 0.2); ok(F.sel !== 'OFF', 'der Anlassablauf öffnet den Wahlschalter');
}
{
  /* Anlassen des Einspritzmotors wie im Flughandbuch der 172S: mit reichem Gemisch vorpumpen, mit Gemisch auf idle cut-off anlassen, beim Anspringen reich */
  const A = K.newState(); A.sys = 'inj'; let mixA = -1, primeA = 0, pumpA = null;
  K.runSeq(A, 'start'); run(A, 22, e => { if (e.starter && mixA < 0) { mixA = e.mix; primeA = e.prime; pumpA = e.pump; } });
  ok(mixA === 0 && primeA > 0.5 && pumpA === false, 'inj: der Anlasser dreht mit Gemisch auf idle cut-off, vorgepumpt, Pumpe aus (Gemisch ' + mixA + ', vorgepumpt ' + primeA.toFixed(2) + ')');
  ok(A.running && A.mix === 1 && A.rpm > 900 && A.rpm < 1100 && !A.seq, 'inj: nach dem Anspringen Gemisch reich und rund 1000 RPM');
  const B = K.newState(); B.sys = 'inj'; B.master = true; B.key = 'BOTH'; B.thr = 0.1; B.mix = 1; B.pump = true; run(B, 3);
  B.pump = false; B.mix = 0; B.key = 'START'; B.starter = true; let fired = false;
  run(B, 3, e => { if (e.running && !fired) { fired = true; e.starter = false; e.key = 'BOTH'; } });
  ok(fired, 'inj: vorgepumpt springt der Motor auch mit Gemisch auf idle cut-off an');
  run(B, 5); ok(!B.running, 'inj: bleibt das Gemisch auf idle cut-off, stirbt er nach wenigen Sekunden wieder ab');
  const C = K.newState(); C.sys = 'carb'; let mixC = -1; K.runSeq(C, 'start'); run(C, 22, e => { if (e.starter && mixC < 0) mixC = e.mix; });
  ok(mixC === 1 && C.running && C.mix === 1, 'carb: der Vergasermotor wird mit reichem Gemisch angelassen');
}
near(K.rpmFor(1), 2350, 2, 'Gleichgewicht bei voller Leistung im Stand');

console.log(bad ? bad + ' von ' + n + ' Prüfungen fehlgeschlagen' : 'alle ' + n + ' Prüfungen bestanden');
process.exit(bad ? 1 : 0);
