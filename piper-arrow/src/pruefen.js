// Prüft den Rechenkern (js/00-rechnen.js) ohne Browser: Kurbeltrieb, Steuerzeiten, Nockenwelle, Arbeitsdiagramm, Motorlauf, Propellerregler, Fahrwerk und Flug.
// Aufruf: node piper-arrow/src/pruefen.js
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'js', '00-rechnen.js'), 'utf8');
const K = new Function(src + '\nreturn { EN, STROKES, pinYZ, pistonD, rodAngle, phaseOf, strokeOf, volPh, valveLift, lobePsi, plugMag, cylPressure, newState, warmIdle, stepSim, runSeq, cruise, selectGear, propeller, govRpm, gearDown, gearUp, padX, PR, GR, THR_1000, THR_2000, mod, TANK };')();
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
near(EN.cr, 8.7, 1e-9, 'Verdichtung 8.7 : 1 (Musterzulassungsblatt)');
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
ok(pmax > 40 && pmax < 68, 'Spitzendruck bei Vollgas 40 bis 68 bar (ist ' + pmax.toFixed(1) + ')');
ok(at >= 5 && at <= 25, 'Spitzendruck 5 bis 25° nach OT (ist ' + at + '°)');
near(K.cylPressure(450, 0.4, 1), 0.4, 1e-9, 'beim Ansaugen herrscht Saugrohrdruck');
ok(K.cylPressure(700, 0.96, 0) < K.cylPressure(700, 0.96, 1) + 1e-9 && K.cylPressure(20, 0.96, 0) < 20, 'ohne Verbrennung nur Verdichtungsdruck');
for (let ph = 1; ph < 720; ph++) ok(Math.abs(K.cylPressure(ph, 0.96, 1) - K.cylPressure(ph - 1, 0.96, 1)) < 6, 'Druckverlauf ohne Sprung bei ' + ph + '°');

const key = E => E.note && E.note.k;
console.log('Motorlauf');
{
  const E = K.newState(); run(E, 3); ok(E.rpm === 0 && !E.running && E.volts === 0, 'alles aus, nichts läuft');
  let mixA = -1, primeA = 0; K.runSeq(E, 'start'); run(E, 22, e => { if (e.starter && mixA < 0) { mixA = e.mix; primeA = e.prime; } });
  ok(mixA === 0 && primeA > 0.5, 'der Anlasser dreht mit Gemisch auf idle cut-off, vorgepumpt');
  ok(E.running && !E.starter && E.key === 'BOTH' && !E.seq && E.mix === 1 && !E.pump, 'Anlassen führt zu einem laufenden Motor, Anlasser und Pumpe aus');
  ok(E.rpm > 950 && E.rpm < 1100, 'rund 1000 RPM nach dem Anlassen (ist ' + E.rpm.toFixed(0) + ')');
  ok(E.oilP > 25 && E.volts > 13.5 && !E.lowVolts && E.amps > 0, 'Öldruck da, Generator lädt');
  E.thr = 0; run(E, 6); ok(E.rpm > 600 && E.rpm < 800, 'Leerlauf 600 bis 800 RPM (ist ' + E.rpm.toFixed(0) + ')');
  K.runSeq(E, 'mag'); run(E, 25); ok(!E.seq && E.res.l > 40 && E.res.l < 175 && E.res.r > 40 && E.res.r < 175 && Math.abs(E.res.l - E.res.r) < 50, 'Magnetcheck innerhalb 175 / 50 RPM');
  K.runSeq(E, 'prop'); run(E, 25); ok(!E.seq && E.res.p > 100 && E.beta < K.PR.lo + 0.01, 'Propellercheck: RPM fällt um ' + E.res.p.toFixed(0) + ', danach wieder kleine Steigung');
  E.thr = 1; run(E, 8); near(E.rpm, 2700, 25, 'Vollgas im Stand: Regler hält 2700 RPM'); ok(E.mp > 28.5 && E.mp < 30, 'Ladedruck bei Vollgas nahe Umgebungsdruck'); near(E.hpow, 200, 12, 'rund 200 hp');
  E.key = 'OFF'; run(E, 8); ok(!E.running && E.rpm < 1, 'Zündung aus stellt den Motor ab'); near(E.mp, 29.9, 0.3, 'stehender Motor: Ladedruckanzeige zeigt Umgebungsdruck');
}
{
  let E = K.warmIdle(K.newState()); run(E, 5); E.alt = false; run(E, 3); ok(E.lowVolts && E.amps < 0 && E.volts < 12.8, 'Generator aus, die Batterie speist');
  E.alt = true; run(E, 3); ok(!E.lowVolts && E.amps > 0, 'Generator wieder ein, die Batterie lädt');
  E.master = false; E.flapTo = 40; run(E, 5); near(E.flap, 40, 1e-9, 'Klappen gehen ohne Strom (Handhebel)'); ok(E.running, 'der Motor läuft ohne Bordnetz weiter');
  E.epOK = false; run(E, 4); ok(!E.running, 'Tiefdecker: ohne Motorpumpe und ohne Strom kein Kraftstoff');
  E = K.warmIdle(K.newState()); E.sel = 'LEFT'; E.fuelL = 0.2; E.thr = 0.6; run(E, 40); ok(!E.running && E.fuelR > 90 && key(E) === 'starve', 'gewählter Tank leer, der Motor stirbt, der andere bleibt voll');
  E = K.warmIdle(K.newState()); E.sel = 'OFF'; run(E, 8); ok(!E.running, 'Wahlschalter OFF, der Motor stirbt ab');
  E = K.warmIdle(K.newState()); K.runSeq(E, 'stop'); run(E, 18); ok(!E.running && E.key === 'OFF' && !E.master && !E.seq, 'Abstellen mit dem Gemischhebel, dann alles aus');
}
console.log('Propeller und Regler');
{
  const a = K.propeller(2400, 40, 20, 3), b = K.propeller(2400, 60, 20, 3); ok(b.al < a.al, 'bei fester Steigung nimmt der Anstellwinkel mit der Fahrt ab');
  let E = K.cruise(K.newState(), 125, 0.62, 0.67); near(E.rpm, K.govRpm(0.67), 10, 'Reiseflug: Regler hält die gewählte Drehzahl'); const b0 = E.beta, m0 = E.mp;
  E.v = 155; run(E, 1.5); ok(E.beta > b0 + 0.5, 'schneller: grössere Steigung'); near(E.rpm, K.govRpm(0.67), 40, 'schneller: Drehzahl bleibt');
  E.v = 95; run(E, 1.5); ok(E.beta < b0 - 0.5, 'langsamer: kleinere Steigung');
  E = K.cruise(K.newState(), 125, 0.62, 0.67); E.prop = 0.3; run(E, 5); ok(E.mp > m0 + 0.4, 'nur Propellerhebel zurück: Ladedruck steigt');
  E = K.cruise(K.newState(), 125, 0.62, 0.67); E.oilOK = false; run(E, 8); ok(E.beta < K.PR.lo + 0.01 && E.rpm > 2750 && E.over, 'ohne Öldruck kleine Steigung und Überdrehzahl');
  E.thr = 0; run(E, 4); ok(E.rpm < 2750 || E.v > 100, 'Gas zurück senkt die Drehzahl');
}
console.log('Fahrwerk');
{
  let E = K.cruise(K.newState(), 95, 0.5, 1); near(E.hp, 1800, 1, 'eingefahren: 1800 psi'); let t = 0, pmin = 9e9, pumped = false;
  run(E, 120, e => { pmin = Math.min(pmin, e.hp); if (e.hpump) pumped = true; }); ok(pmin > 1480 && pumped && K.gearUp(E), 'kleine Leckage: Pumpe läuft unter 1500 psi kurz nach, Fahrwerk bleibt drin');
  K.selectGear(E, 'DN'); run(E, 12, () => { if (!K.gearDown(E)) t += 1 / 60; }); ok(t > 5.5 && t < 8 && K.gearDown(E) && !E.hpump, 'Ausfahren in rund 7 s (ist ' + t.toFixed(1) + '), Pumpe aus');
  run(E, 10); ok(E.hp === 0 && K.gearDown(E), 'verriegelt ohne Druck');
  E = K.cruise(K.newState(), 95, 0.5, 1); E.leak = true; run(E, 20); ok(K.gearDown(E) && E.gsel === 'UP', 'Leck: das Fahrwerk fällt von selbst heraus');
  E = K.cruise(K.newState(), 85, 0.3, 1); E.hydOK = false; K.selectGear(E, 'DN'); run(E, 10); ok(K.gearUp(E), 'Pumpe defekt: der eingeschlossene Druck hält das Fahrwerk drin'); E.emer = true; run(E, 20); ok(K.gearDown(E) && key(E) === 'gemok', 'Nothebel: Freifall und drei grüne');
  E = K.cruise(K.newState(), 125, 0.62, 0.67); E.hydOK = false; E.emer = true; run(E, 20); ok(E.gn < 0.9 && E.gl > 0.99 && E.unsafe, 'zu schnell: das Bugrad verriegelt nicht');
  E = K.cruise(K.newState(), 105, 0.4, 1); E.ext = 'auto'; E.thr = 0; run(E, 40); ok(K.gearDown(E) && E.gsel === 'UP', 'automatische Ausfahrhilfe bei wenig Fahrt und Leistung');
  E = K.cruise(K.newState(), 100, 0.5, 1); run(E, 1); ok(E.horn === '', 'Reiseleistung: kein Horn'); E.thr = 0.1; run(E, 2); ok(E.horn === 'mp', 'Gas zurück mit eingefahrenem Fahrwerk: Horn'); E.thr = 0.5; E.flapTo = 25; run(E, 3); ok(E.horn === 'flap', 'Klappen über 10°: Horn'); K.selectGear(E, 'DN'); run(E, 10); ok(E.horn === '', 'Fahrwerk unten: Horn still');
  E = K.warmIdle(K.newState()); E.thr = 0; K.selectGear(E, 'UP'); run(E, 5); ok(K.gearDown(E) && E.horn === 'ground' && !E.hpump, 'am Boden sperrt der squat switch das Einfahren, Horn');
}
console.log('Start und Landung');
{
  const E = K.warmIdle(K.newState()); run(E, 3); K.runSeq(E, 'takeoff'); let x1 = 0; run(E, 45, e => { if (e.h === 0) x1 = K.padX(e); });
  ok(!E.seq && E.h === 1 && K.gearUp(E) && !E.pump && E.rpm < 2650, 'Start läuft durch: in der Luft, Fahrwerk drin, Steigleistung'); ok(x1 > -230 && x1 < 205, 'abgehoben noch über der Piste (Platzmitte bei ' + x1.toFixed(0) + ' m)');
  run(E, 20); K.runSeq(E, 'landing'); let td = null, h = 0, horn = false; run(E, 75, e => { if (h > 0 && e.h === 0 && td === null) td = K.padX(e); h = e.h; if (e.horn && K.gearDown(e)) horn = true; });
  ok(!E.seq && E.h === 0 && E.v === 0 && K.gearDown(E) && key(E) === 'la6', 'Landung läuft durch'); ok(td !== null && td < 225 && td > -100, 'aufgesetzt auf der Piste (Platzmitte bei ' + (td || 0).toFixed(0) + ' m)'); ok(K.padX(E) > -230, 'angehalten auf der Piste'); ok(!horn, 'kein Horn mit ausgefahrenem Fahrwerk');
}

console.log(bad ? bad + ' von ' + n + ' Prüfungen fehlgeschlagen' : 'alle ' + n + ' Prüfungen bestanden');
process.exit(bad ? 1 : 0);
