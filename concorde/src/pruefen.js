// Prüft Rechenkern, Lektionen und Texte ohne Browser: node concorde/src/pruefen.js
const fs = require('fs'), path = require('path');
const js = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const M = new Function(js('00-rechnen.js') + js('40-texte.js').replace(/^parts\.forEach.*$/m, '') + js('45-lektionen.js') + '\nreturn { newState, stepSim, runSeq, idleState, flyState, coldState, clOf, alphaOf, cd0Of, acOf, isaRho, isaP, sound, tatOf, casOf, altOfP, profAlt, wedge, normal, recov, rampAt, SHARE, fuelOf, massOf, cgOf, setFuel, AC, TANKS, TK, KT, FT, G0, D2R, SEQ, INFO, LESSONS };')();
let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const run = (E, sec, each) => { for (let i = 0; i < sec * 60; i++) { M.stepSim(E, 1 / 60); if (each) each(E); } return E; }, fly = o => M.flyState(M.newState(), o);

// Kenndaten und Atmosphäre
near(M.TANKS.reduce((a, b) => a + b, 0), 94470, 1, 'Kraftstoff kg'); near(M.isaRho(0), 1.225, 0.001, 'Dichte auf Meereshöhe'); near(M.sound(0), 340.3, 0.3, 'Schallgeschwindigkeit'); near(M.isaP(60000 * M.FT) / 100, 71.7, 1, 'Druck in 60 000 ft');
near(M.tatOf(2, 12000) + 273.15, 390, 1, 'TAT bei Mach 2'); near(M.casOf(0.5, 0) / 340.294, 0.5, 1e-6, 'CAS auf Meereshöhe'); near(M.casOf(2, 51300 * M.FT) / M.KT, 525, 12, 'CAS bei Mach 2 in kt'); near(M.altOfP(M.isaP(1829)), 1829, 1, 'Höhe aus Druck hin und zurück');
{ const E = M.newState(); M.setFuel(E, 1); near(M.cgOf(E), 0.54, 0.001, 'Schwerpunkt mit vollen Tanks'); near(M.massOf(E), 185470, 200, 'Masse mit vollen Tanks'); }

// Steigprofil: Mach 0,95 in 28 000 ft, Mach 1,7 in 43 000 ft, Mach 2 über 50 000 ft, immer steigend
near(M.profAlt(0.95) / M.FT, 28000, 1, 'Höhe bei Mach 0,95'); near(M.profAlt(1.7) / M.FT, 43000, 1, 'Höhe bei Mach 1,7'); near(M.profAlt(2) / M.FT, 51300, 1, 'Höhe bei Mach 2'); for (let m = 0.65, h = 0; m < 2.1; m += 0.05) { ok(M.profAlt(m) > h, 'Profil steigt bei Mach ' + m.toFixed(2)); h = M.profAlt(m); }

// Auftrieb und Widerstand: Wirbel bringen Auftrieb, Buckel bei Mach 1, Druckpunkt wandert nach hinten
for (let a = 1; a < 20; a++) ok(M.clOf(a, 0.4) > M.clOf(a, 0.4, false), 'Wirbel heben bei ' + a + '°'); near(M.clOf(M.alphaOf(0.3, 0.4), 0.4), 0.3, 1e-4, 'Anstellwinkel zum Beiwert');
ok(M.cd0Of(1.1) > 1.8 * M.cd0Of(0.8) && M.cd0Of(1.1) > M.cd0Of(2), 'Wellenwiderstand am grössten bei Mach 1,1'); ok(M.acOf(2) > M.acOf(0.8) + 0.04, 'Druckpunkt wandert nach hinten');

// Einlauf: gerader Stoss und Keil nach Tabelle, mit Rampen viel mehr Gesamtdruck; Anteile ergeben 100 %
near(M.normal(2).M, 0.5774, 0.001, 'Mach hinter dem geraden Stoss'); near(M.normal(2).pr, 0.7209, 0.001, 'Gesamtdruck hinter dem geraden Stoss'); near(M.wedge(2, 10 * M.D2R).b / M.D2R, 39.3, 0.2, 'Stosswinkel am Keil 10° bei Mach 2'); ok(M.wedge(1.2, 10 * M.D2R) === null, 'Stoss löst bei Mach 1,2 ab');
ok(M.recov(2, 1).p > 0.93 && M.recov(2, 1).p > M.recov(2, 0).p + 0.03, 'Rampen heben den Druckrückgewinn'); ok(M.recov(2, 1).s.length === 4, 'vier schräge Stösse'); ok(M.rampAt(1.3) === 0 && M.rampAt(2) === 1, 'Rampenweg'); [0, 1, 2, 3].forEach(i => near(M.SHARE.inlet[i][1] + M.SHARE.engine[i][1] + M.SHARE.nozzle[i][1], 100, 0.01, 'Schubanteile Stützstelle ' + i));

// Reiseflug: Zahlen, die in den Lektionen stehen
let E = fly({ M: 2, prof: true, fuel: 0.55, cg: 0.59 }); near(E.tas / M.KT, 1150, 6, 'TAS kt'); ok(E.L / E.D.sum > 6.5 && E.L / E.D.sum < 8.5, 'Gleitzahl bei Mach 2'); near(E.growth, 0.12, 0.05, 'Längung in m'); ok(E.e.every(e => e.ab < 0.01), 'Mach 2 ohne Nachbrenner'); near(M.altOfP(E.cabP) / M.FT, 5000, 1200, 'Kabinenhöhe ft'); near((E.cabP - M.isaP(E.alt)) / 6894.8, 10.7, 0.15, 'Differenzdruck psi'); near(E.Th, E.D.sum, E.D.sum * 0.05, 'Schub gleich Widerstand');
{ const f = fly({ M: 2, prof: true, fuel: 0.55, cg: 0.545 }); ok(f.D.trim > E.D.trim + 5000 && f.trim < E.trim - 2, 'Schwerpunkt vorn kostet Trimmwiderstand'); }
{ const A = fly({ M: 0.245, ft: 900, man: 'approach', gear: 1, nose: 12.5, fuel: 0.13 }); ok(A.alpha > 9 && A.alpha < 15, 'Anstellwinkel im Anflug ' + A.alpha.toFixed(1)); near(A.cas, 160, 6, 'Anfluggeschwindigkeit'); }

// Triebwerksausfall bei Mach 2: Klappe öffnet, Rampen senken sich, kleines Gieren, danach läuft es wieder
E = fly({ M: 2, prof: true, fuel: 0.5 }); M.runSeq(E, 'fail'); let yaw = 0, door = 0; const d0 = E.e[0].door; run(E, 25, E => { yaw = Math.max(yaw, Math.abs(E.yaw)); door = Math.max(door, Math.abs(E.e[0].door - d0)); }); ok(yaw > 0.3 && yaw < 2.5, 'Gieren ' + yaw.toFixed(2)); ok(door > 0.5, 'Klappe bewegt sich'); ok(!E.seq && E.e[0].run && Math.abs(E.yaw) < 0.2, 'Triebwerk läuft wieder');

// Beschleunigen und Verzögern: Kraftstoff nach hinten und wieder nach vorn, Schwerpunkt in den Grenzen
E = fly({ M: 0.95, prof: true, fuel: 0.75, cg: 0.555 }); let cgW = false; M.runSeq(E, 'accel'); const t11 = E.fuel[12] + 0, sum0 = M.fuelOf(E); run(E, 40, E => { cgW = cgW || !!E.warn.cg; }); near(E.M, 2, 0.02, 'Endgeschwindigkeit'); ok(!cgW, 'Schwerpunkt bleibt beim Beschleunigen in den Grenzen'); ok(E.cg > 0.572, 'Schwerpunkt hinten ' + E.cg.toFixed(3)); ok(M.fuelOf(E) < sum0, 'Kraftstoff wird verbraucht'); ok(E.fuel.every((f, i) => f >= 0 && f <= M.TANKS[i] + 1), 'kein Tank läuft über'); const cg2 = E.cg; M.runSeq(E, 'decel'); run(E, 30); near(E.M, 0.95, 0.02, 'wieder Mach 0,95'); ok(E.cg < cg2 - 0.01, 'Schwerpunkt wieder vorn');

// Anlassen in der Reihenfolge 3, 2, 4, 1, nie zwei zugleich; Abstellen
E = M.newState(); let hot = 0, two = false; const ord = []; M.runSeq(E, 'start'); run(E, 80, E => { E.e.forEach((e, i) => { hot = Math.max(hot, e.egt); if (e.crank && !ord.includes(i + 1)) ord.push(i + 1); }); two = two || E.e.filter(e => e.crank && !e.run && e.n2 < 50).length > 1; }); ok(ord.join() === '3,2,4,1', 'Reihenfolge ' + ord); ok(!two, 'nie zwei zugleich'); ok(E.e.every(e => e.run && e.n2 > 60), 'alle vier laufen'); ok(hot > 300 && hot < 800, 'höchste EGT beim Anlassen ' + hot.toFixed(0)); E.hyd.forEach((p, i) => near(p, 4000, 30, 'Hydraulik ' + i));
M.runSeq(E, 'stop'); run(E, 70); ok(E.e.every(e => !e.run) && E.hyd.every(p => p < 200), 'Triebwerke aus, kein Druck');

// Nachbrenner: Schub, Durchfluss, Düse
E = M.idleState(M.newState()); E.thr = [100, 100, 100, 100]; run(E, 12); const nM = E.e[0].noz, fM = E.e[0].ff; near(E.e[0].thr, 139.4, 2, 'Schub trocken kN'); E.rht = true; run(E, 6); near(E.e[0].thr, 169.2, 2, 'Schub mit Nachbrenner kN'); ok(E.e[0].ff > 1.5 * fM && E.e[0].noz > nM, 'Durchfluss und Düse');

// Steuerung und Hydraulik: Vorzeichen, Grenzen, ohne Druck keine Bewegung
E = M.idleState(M.newState()); E.stX = -1; run(E, 2); ok(E.elv[0] < E.elv[5], 'Rad links: links Hinterkante hoch'); E.stX = 0; E.stY = 1; run(E, 2); ok(E.elv.every(v => v < -5), 'Säule zurück: alle Hinterkanten hoch'); E.stY = 0; run(E, 2);
[[false, true, true], [true, false, true]].forEach(h => { const E = M.idleState(M.newState()); E.hydOn = h; run(E, 5); E.stY = 1; run(E, 2); ok(E.elv.every(v => v < -5), 'ein ausgefallenes System genügt nicht zum Stillstand'); }); E.hydOn = [false, false, false]; run(E, 8); const a0 = E.elv.slice(); E.stY = 1; run(E, 2); ok(a0.every((q, i) => Math.abs(q - E.elv[i]) < 0.01), 'ohne Druck stehen die Ruder');
E = M.idleState(M.newState()); let inL = true; M.runSeq(E, 'check'); run(E, 16, E => { inL = inL && E.elv.every(v => Math.abs(v) <= 25) && Math.abs(E.rud) <= 30.01; }); ok(inL, 'Ruder bleiben in den Grenzen');

// Fahrwerk, Nase, Kraftstoff, Start und Landung
E = M.idleState(M.newState()); E.gearTo = 0; run(E, 4); ok(E.gear === 1, 'Fahrwerk bleibt am Boden ausgefahren'); E.noseTo = 12.5; run(E, 12); near(E.nose, 12.5, 0.01, 'Nase 12,5°'); ok(E.vis > 0.99, 'Visier unten'); E.noseTo = 0; run(E, 14); ok(E.nose < 0.01 && E.vis < 0.01, 'Nase und Visier oben');
E = fly({ M: 0.5, ft: 5000, thr: 100, fuel: 0.2 }); E.fuelX = 5000; run(E, 60); ok(E.fuel.every(f => f >= 0) && M.fuelOf(E) < 20, 'Tanks leer, nie negativ'); ok(!E.e[0].run, 'ohne Kraftstoff steht das Triebwerk');
E = M.newState(); M.runSeq(E, 'takeoff'); let lo = null; run(E, 90, E => { if (E.fly && !lo) lo = [E.v / M.KT || E.tas / M.KT, E.dist]; }); ok(lo && lo[0] > 200 && lo[0] < 225, 'Abheben kt ' + (lo && lo[0])); ok(lo && lo[1] > 1500 && lo[1] < 2600, 'Startrollstrecke m ' + (lo && lo[1])); ok(!E.seq && E.gear < 0.01, 'Fahrwerk nach dem Start eingefahren');
const stop = q => { const E = M.newState(); M.runSeq(E, q); run(E, 90); ok(E.v < 0.5, q + ': steht'); return E.dist; }, d1 = stop('land'), d2 = stop('norev'); ok(d1 < d2 * 0.92, `Bremsweg mit Umkehrschub ${d1.toFixed(0)} m, ohne ${d2.toFixed(0)} m`);
for (const s of Object.keys(M.SEQ)) { E = ['start', 'takeoff', 'land', 'norev'].includes(s) ? M.newState() : ['stop', 'check', 'reheat', 'nose'].includes(s) ? M.idleState(M.newState()) : fly({ M: ['accel', 'roll'].includes(s) ? 0.95 : 2, prof: true, fuel: 0.5 }); M.runSeq(E, s); run(E, 90); ok(!E.seq, 'Ablauf endet: ' + s); for (const k of ['tas', 'alt', 'alpha', 'gz', 'bank', 'pit', 'volts', 'cg', 'yaw']) ok(Number.isFinite(E[k]), s + ': ' + k + ' ist eine Zahl'); }

// Lektionen: vollständig, Fragen richtig aufgebaut, Bauteile, Abläufe, Flugzustände und Meldungen bekannt
const L = M.LESSONS.filter(l => l.t); ok(L.length === 25, 'Anzahl Lektionen ' + L.length); const lauf = js('50-lauf.js');
const KEYS = Object.keys(new Function('return {' + lauf.match(/const ACT = \{([\s\S]*?)\n\};/)[1] + '}')()), FLY = Object.keys(new Function('return {' + lauf.match(/const FLY = \{([\s\S]*?)\n\};/)[1] + '}')()), NOTES = lauf.match(/const NOTES = \{([\s\S]*?)\n\};/)[1];
L.forEach(l => {
  ok(l.b && l.x && l.s && l.set && l.set.cam, l.t + ': Text, Prüfungstipp und Kamera'); ok(l.set.run === 'off' || l.set.run === 'idle' || ['landed', 'lineup', 'power'].includes(l.set.run) || FLY.includes(l.set.run), l.t + ': Zustand ' + l.set.run);
  ok(l.q && l.q.a.length >= 3 && l.q.c >= 0 && l.q.c < l.q.a.length && l.q.why && new Set(l.q.a).size === l.q.a.length, l.t + ': Frage');
  [...(l.set.labels || []), ...(l.set.hide === 'ENG' ? [] : l.set.hide || []), ...(l.set.ghost || []), ...(l.set.show || [])].forEach(i => ok(M.INFO[i], l.t + ': unbekanntes Bauteil ' + i));
  (l.acts || []).forEach(([t, c]) => { const [k, a] = c.split(':'); ok(t && KEYS.includes(k), l.t + ': Knopf ' + c); if (k === 'seq') ok(M.SEQ[a], l.t + ': Ablauf ' + a); if (k === 'run') ok(FLY.includes(a) || ['idle', 'off', 'power', 'landed', 'lineup'].includes(a), l.t + ': Zustand ' + a); if (k === 'part') ok(M.INFO[a], l.t + ': Bauteil ' + a); });
});
Object.values(M.SEQ).forEach(s => s.forEach(q => ok(new RegExp('\\b' + q[1] + ':').test(NOTES), 'Meldung ' + q[1])));
for (const i in M.INFO) ok(M.INFO[i].n && M.INFO[i].d && M.INFO[i].a && M.INFO[i].a.length === 3, i + ': Name, Erklärung, Ankerpunkt');
const all = js('40-texte.js') + js('45-lektionen.js') + NOTES; ok(!/[–—]/.test(all.replace(/\d–\d/g, '')), 'keine Gedankenstriche in den Texten');

console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `alle ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
