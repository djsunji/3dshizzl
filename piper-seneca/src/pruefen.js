// Prüft den Rechenkern (js/00-rechnen.js) ohne Browser: Motor, Propeller, Steigraten, VMCA, Motorausfall, Segelstellung, Fahrwerk, Kraftstoff, Elektrik, Unterdruck.
// Sollwerte mit Quelle: Flughandbuch und EASA-Kennblatt IM.A.090 der Seneca V.
// Aufruf: node piper-seneca/src/pruefen.js
const fs = require('fs'), path = require('path');
const K = new Function(fs.readFileSync(path.join(__dirname, 'js', '00-rechnen.js'), 'utf8') + '\nreturn { EN, AC, PR, atm, mapOf, rocOf, vmca, arms, windmill, newState, warmGround, warmFlight, stepSim, runSeq, pistonD, volPh, phaseOf, lobePsi };')();
const { EN, PR } = K;
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('  FEHLER: ' + m); } };
const near = (a, b, t, m) => ok(Math.abs(a - b) <= t, m + ' (ist ' + (+a.toFixed(3)) + ', soll ' + b + ' ± ' + t + ')');
const run = (E, s, f) => { for (let i = 0; i < s * 60; i++) { K.stepSim(E, 1 / 60); if (f) f(E, i / 60); } return E; };

/* Motor */
near(EN.Vd * 6 * 61023.7, 360, 2, 'Hubraum cubic inches'); near(K.volPh(180) / K.volPh(0), 7.5, 1e-9, 'Verdichtung');
const order = [1, 2, 3, 4, 5, 6].sort((a, b) => EN.fire[a - 1] - EN.fire[b - 1]); ok(order.join('-') === '1-6-3-2-5-4', 'Zündfolge ' + order.join('-'));
for (let c = 0; c < 6; c++) near(K.pistonD(c, EN.fire[c]), EN.L + EN.r, 1e-9, 'Kolben ' + (c + 1) + ' beim Zünden im oberen Totpunkt');
near(K.mapOf(1, 2600, 29.92).map, 38, 0.1, 'Ladedruck am Boden'); near(K.mapOf(1, 2600, K.atm(18000).hg).map, 38, 0.1, 'Ladedruck auf 18 000 ft'); ok(K.mapOf(1, 2600, K.atm(25000).hg).map < 34, 'über der Volldruckhöhe fällt der Ladedruck'); ok(K.mapOf(1, 2600, K.atm(10000).hg, false).map < 21, 'ohne Lader höchstens Umgebungsdruck');
ok(K.mapOf(1, 2600, 29.92).wg < K.mapOf(1, 2600, K.atm(15000).hg).wg, 'Wastegate schliesst mit der Höhe');

/* Leistung: 1462 ft/min und 250 bis 253 ft/min bei 2155 kg auf Meereshöhe; Abzüge aus dem Handbuch */
const oei = K.rocOf({ n: 1 }), d = o => K.rocOf(Object.assign({ n: 1 }, o)) - oei;
near(K.rocOf({}), 1462, 40, 'Steigrate mit zwei Motoren'); near(oei, 250, 15, 'Steigrate mit einem Motor'); near(d({ gear: 1 }), -200, 25, 'Fahrwerk'); near(d({ gear: 1, flap: 25 }), -300, 25, 'Fahrwerk und Klappen 25°'); near(d({ gear: 1, flap: 40 }), -350, 25, 'Fahrwerk und volle Klappen'); near(d({ feather: false }), -200, 25, 'mitdrehender Propeller');
near(K.rocOf({ n: 1, alt: 16500 }), 50, 30, 'Dienstgipfelhöhe mit einem Motor'); let best = 0, bv = 0; for (let v = 70; v < 120; v++) { const r = K.rocOf({ n: 1, ias: v }); if (r > best) { best = r; bv = v; } } ok(best - oei < 40, 'bei 88 KIAS fast beste Steigrate, Bestwert bei ' + bv);

/* VMCA 66 KIAS, kein kritischer Motor bei gegenlaufenden Propellern */
near(K.vmca({}), 66, 1, 'VMCA links'); near(K.vmca({ dead: 1 }), K.vmca({}), 0.01, 'VMCA rechts gleich'); ok(K.vmca({ same: true }) > K.vmca({ same: true, dead: 1 }) + 4, 'gleichlaufend: links ist kritisch');
ok(K.vmca({ bank: 0 }) > K.vmca({}) + 8, 'Querlage senkt VMCA'); ok(K.vmca({ feather: true }) < K.vmca({}), 'Segelstellung senkt VMCA'); ok(K.vmca({ map: 25 }) < K.vmca({}), 'weniger Leistung senkt VMCA'); const a = K.arms(1, false); near(a[0], a[1], 1e-9, 'Hebelarme gleich');

/* Boden: anlassen, prüfen, abstellen */
let E = K.newState(); K.runSeq(E, 'start'); run(E, 25); ok(E.e.every(e => e.running) && !E.seq, 'beide Motoren laufen'); near(E.volts, 28, 0.5, 'Bordspannung'); ok(E.e.every(e => e.oilP > 10 && e.oilP < 100), 'Öldruck im Leerlauf'); near(E.suction, 4.6, 0.8, 'Unterdruck im Leerlauf');
K.runSeq(E, 'runup'); run(E, 40); ok(!E.seq && E.res.r > 20 && E.res.r < 150 && E.res.l > 20 && E.res.l < 150, 'Magnetprüfung ' + JSON.stringify(E.res)); ok(E.res.r1 < E.res.r0 - 150, 'Drehzahl fällt bei der Segelprüfung');
E.gearSel = 'UP'; run(E, 3); ok(E.gear === 1 && E.horn, 'am Boden fährt das Fahrwerk nicht ein, Hupe'); E.gearSel = 'DN'; K.runSeq(E, 'stop'); run(E, 25); ok(E.e.every(e => !e.running && e.rpm < 1 && e.beta < 20), 'abgestellt, Blätter nicht in Segelstellung'); ok(!E.master, 'Batterie aus');

/* Motorausfall im Steigflug */
E = K.newState(); K.warmFlight(E, { ias: 88, alt: 1000, thr: 1, cowl: 0.5 }); near(E.e[0].rpm, 2600, 15, 'Regler hält 2600'); ok(Math.abs(E.yaw) < 0.02, 'kein Ruder nötig'); K.runSeq(E, 'oei'); run(E, 3); const wm = E.e[0].rpm; ok(!E.e[0].running && wm > 900 && E.e[0].T < 0, 'Propeller dreht mit und bremst'); ok(E.yaw > 0.3, 'rechtes Seitenruder');
run(E, 40); ok(E.e[0].feathered && E.e[0].beta > 78, 'Segelstellung'); near(E.roc, 235, 40, 'Steigrate danach'); ok(E.bank > 1 && E.bank < 4, 'Querlage zum laufenden Motor ' + E.bank.toFixed(1)); ok(Math.abs(E.beta) < 1.5, 'kaum Schieben'); K.runSeq(E, 'unfeather'); run(E, 40); ok(E.e[0].running && E.e[0].hp > 200 && !E.seq, 'wieder angelassen');
K.warmFlight(E, { ias: 88, alt: 2000, thr: 1, dead: 0, cowl: 0.5 }); E.iasT = 70; run(E, 12); ok(!E.out, 'bei 70 KIAS noch steuerbar'); E.iasT = 60; run(E, 12); ok(E.out && E.bank < -10, 'unter VMCA kippt es zum toten Motor'); E.e[1].thr = 0.25; E.iasT = 85; run(E, 12); ok(!E.out && Math.abs(E.bank) < 5, 'Leistung zurück, Nase tief: gefangen');
K.warmFlight(E, { ias: 88, alt: 2000, thr: 1, dead: 0, feather: true, cowl: 0.5 }); E.ctrl = 'bank'; E.bankSet = 0; run(E, 6); const lev = E.roc; ok(Math.abs(E.beta) > 2, 'Flügel waagrecht: es schiebt'); E.bankSet = 2.5; run(E, 6); ok(E.roc > lev + 20 && Math.abs(E.beta) < 1, '2,5° Querlage steigt besser');

/* Fahrwerk */
K.warmFlight(E, { ias: 100, alt: 3000, thr: 0.5, gear: 1 }); ok(E.gearGreen, 'drei Grüne'); E.gearSel = 'UP'; run(E, 3); ok(E.gearRed && E.pumpRun, 'rot während der Bewegung'); run(E, 5); ok(E.gear === 0 && !E.gearRed, 'eingefahren'); E.hydFail = true; run(E, 10); ok(E.gear < 1 && !E.gearGreen, 'bei 100 KIAS verriegelt es nicht'); E.iasT = 82; run(E, 12); ok(E.gearGreen, 'unter 85 KIAS verriegelt');

/* Kraftstoff, Elektrik, Unterdruck */
K.warmFlight(E, { ias: 120, alt: 6000, thr: 0.6, prop: 0.7, dead: 0, feather: true }); let L = E.fuelL, R = E.fuelR; run(E, 5); ok(E.fuelR < R && E.fuelL === L, 'rechter Motor aus dem rechten Tank'); R = E.fuelR; E.e[1].sel = 'XFEED'; run(E, 5); ok(E.fuelL < L && E.fuelR === R, 'Crossfeed aus dem linken Tank'); E.e[1].sel = 'OFF'; run(E, 5); ok(!E.e[1].running, 'ohne Kraftstoff steht der Motor');
K.warmFlight(E, { ias: 120, alt: 6000, thr: 0.6 }); near(E.e[0].amps, E.e[1].amps, 1, 'Last geteilt'); E.e[0].altFail = true; run(E, 2); ok(E.volts > 27 && E.e[1].amps > 20, 'ein Generator genügt'); E.e[1].altFail = true; run(E, 2); ok(E.lowBus && E.amps < -10, 'LO BUS, Batterie entlädt');
E.e[0].vacFail = true; run(E, 3); near(E.suction, 5, 0.3, 'eine Unterdruckpumpe genügt'); E.e[1].vacFail = true; run(E, 4); ok(E.suction < 0.2, 'beide ausgefallen');
console.log(bad ? bad + ' von ' + n + ' Prüfungen falsch' : 'Alle ' + n + ' Prüfungen in Ordnung'); process.exit(bad ? 1 : 0);
