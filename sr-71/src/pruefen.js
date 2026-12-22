// Prüft Rechenkern, Lektionen und Texte ohne Browser: node sr-71/src/pruefen.js
const fs = require('fs'), path = require('path');
const js = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const M = new Function(js('00-rechnen.js') + js('40-texte.js').replace(/^parts\.forEach.*$/m, '') + js('45-lektionen.js') + '\nreturn { newState, stepSim, runSeq, idleState, flyState, coldState, rollState, clOf, alphaOf, cd0Of, acOf, cdParts, isaRho, isaP, sound, tatOf, easOf, tasOfEas, profAlt, coneShock, spikeAt, SPK, SHARE, fuelOf, massOf, cgOf, setFuel, skinOf, HOT, AC, TANKS, KT, FT, G0, D2R, SEQ, INFO, LESSONS };')();
let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const run = (E, sec, each) => { for (let i = 0; i < sec * 60; i++) { M.stepSim(E, 1 / 60); if (each) each(E); } return E; };

// Kenndaten und Atmosphäre
near(M.TANKS.reduce((a, b) => a + b, 0), 36415, 1, 'Kraftstoff kg'); near(M.isaRho(0), 1.225, 0.001, 'Dichte auf Meereshöhe'); near(M.sound(0), 340.3, 0.3, 'Schallgeschwindigkeit'); near(M.isaRho(80000 * M.FT), 0.0432, 0.002, 'Dichte in 80 000 ft');
near(M.easOf(M.tasOfEas(200, 20000), 20000), 200, 1e-6, 'Umrechnung EAS und TAS hin und zurück'); near(M.tatOf(2, 12000) + 273.15, 390, 1, 'TAT bei Mach 2'); near(M.tatOf(3.2, 24000), 400, 15, 'TAT bei Mach 3,2');

// Steigprofil: 33 000 ft bis Mach 0,9, Sinken durch Mach 1, danach stetig höher; im Reiseflug etwa 80 000 ft
near(M.profAlt(0.9) / M.FT, 33000, 1, 'Höhe bei Mach 0,9'); ok(M.profAlt(1.25) < M.profAlt(0.9), 'Sinkflug durch Mach 1'); near(M.profAlt(3.2) / M.FT, 80000, 1500, 'Höhe bei Mach 3,2');
for (let m = 1.25, h = 0; m < 3.3; m += 0.05) { ok(M.profAlt(m) > h, 'Profil steigt bei Mach ' + m.toFixed(2)); h = M.profAlt(m); }

// Auftrieb und Widerstand: Chines bringen Auftrieb, Buckel bei Mach 1, Druckpunkt wandert nach hinten
for (let a = 1; a < 20; a++) ok(M.clOf(a, 0.4) > M.clOf(a, 0.4, false), 'Chines heben bei ' + a + '°'); near(M.clOf(M.alphaOf(0.3, 0.4), 0.4), 0.3, 1e-4, 'Anstellwinkel zum Beiwert');
ok(M.cd0Of(1.1) > 2 * M.cd0Of(0.8) && M.cd0Of(1.1) > M.cd0Of(3.2), 'Wellenwiderstand am grössten bei Mach 1,1'); ok(M.acOf(3.2) > M.acOf(0.8) && M.acOf(1.3) > M.acOf(3.2), 'Druckpunkt');

// Einlauf: Kegelstoss wird flacher und trifft bei Mach 3,2 mit dem Kegel hinten die Lippe; Anteile ergeben 100 %
let bl = 9; for (const m of [1.4, 1.8, 2.2, 2.6, 3.2]) { const b = M.coneShock(m); ok(b < bl && b > Math.asin(1 / m), 'Stosswinkel bei Mach ' + m); bl = b; } near((M.SPK.tip - M.SPK.travel) * Math.tan(M.coneShock(3.2)), M.SPK.lip, 0.03, 'Stoss trifft die Lippe');
ok(M.spikeAt(1.5) === 0 && M.spikeAt(3.2) === 1, 'Kegelweg'); [0, 1, 2, 3].forEach(i => near(M.SHARE.inlet[i][1] + M.SHARE.engine[i][1] + M.SHARE.ejector[i][1], 100, 0.01, 'Schubanteile Stützstelle ' + i));

// Reiseflug: Zahlen, die in den Lektionen stehen
let E = M.flyState(M.newState(), { M: 3.2, prof: true, thr: 125, fuel: 0.5 }); run(E, 6); near(E.cas, 350, 12, 'KEAS'); near(1000 / E.tas, 1.05, 0.05, 'Sekunden je Kilometer'); ok(E.e[0].byp > 0.95, 'Bleed Bypass offen'); near(E.growth, 0.07, 0.02, 'Längung in m'); ok(E.leak < 0.05, 'Tanks dicht');
E.bankTo = 30; run(E, 10); near(E.rad, E.tas * E.tas / (M.G0 * Math.tan(E.bank * M.D2R)), 1, 'Kurvenradius'); near(E.rad / 1000, 160, 12, 'Radius bei 30° in km');

// Unstart links: Nase nach links, ohne Dämpfung stärker, beide Kegel fahren vor und der Einlauf fängt sich wieder
const yaw = sas => { const E = M.flyState(M.newState(), { M: 3.2, prof: true, thr: 125 }); E.sas = sas; M.runSeq(E, 'unstart'); let y = 0, s = 1; run(E, 20, E => { y = Math.min(y, E.yaw); s = Math.min(s, E.e[1].spike); }); ok(s < 0.2 && E.e[1].spike > 0.98 && !E.e[0].uns, 'Kegel vor und wieder zurück'); return y; }; const yS = yaw(true), yN = yaw(false); ok(yS < -2 && yN < yS * 1.4, `Gieren ${yS.toFixed(1)}° und ohne SAS ${yN.toFixed(1)}°`);

// Beschleunigen bis Mach 3,2, dabei Kraftstoff nach hinten; Trimmung
E = M.flyState(M.newState(), { M: 0.9, prof: true, thr: 100, fuel: 0.9, cg: 0.2 }); M.runSeq(E, 'accel'); run(E, 60); near(E.M, 3.2, 0.03, 'Endgeschwindigkeit'); ok(E.cg > 0.23, 'Schwerpunkt hinten: ' + E.cg.toFixed(3));
const tr = cg => run(M.flyState(M.newState(), { M: 3.2, prof: true, thr: 125, cg }), 3); ok(tr(0.17).trim < tr(0.248).trim - 1 && tr(0.17).D.trim > tr(0.248).D.trim, 'Schwerpunkt vorn kostet Trimmwiderstand');

// Anlassen: nacheinander, je ein Schuss TEB, Temperatur im Rahmen; Abstellen
E = M.newState(); let hot = 0, both = false; M.runSeq(E, 'start'); run(E, 70, E => { hot = Math.max(hot, E.e[0].egt, E.e[1].egt); both = both || E.e[0].crank && E.e[1].crank; }); ok(E.e[0].run && E.e[1].run, 'beide Triebwerke laufen'); ok(!both, 'nie beide zugleich angelassen'); ok(hot > 300 && hot < 830, 'höchste EGT beim Anlassen ' + hot.toFixed(0)); ok(E.e.every(e => e.teb === 15), 'ein Schuss TEB je Triebwerk'); E.hyd.forEach((p, i) => near(p, 3000, 20, 'Hydraulik ' + i));
M.runSeq(E, 'stop'); run(E, 60); ok(!E.e[0].run && !E.e[1].run && E.hyd.every(p => p < 100), 'Triebwerke aus, kein Druck');

// Nachbrenner: Schub, Durchfluss, Düse
E = M.idleState(M.newState()); E.thr = [100, 100]; run(E, 12); const nM = E.e[0].noz, fM = E.e[0].ff; near(E.e[0].thr, M.AC.mil, 3, 'Schub MIL kN'); E.thr = [150, 150]; run(E, 6); near(E.e[0].thr, M.AC.ab, 2, 'Schub mit Nachbrenner kN'); ok(E.e[0].ff > 2 * fM && E.e[0].noz > nM + 50, 'Durchfluss und Düse');

// Steuerung und Hydraulik: Vorzeichen, ein System genügt, ohne A und B keine Bewegung
E = M.idleState(M.newState()); E.stX = -1; run(E, 1); ok(E.elv[0] < E.elv[3], 'Knüppel links: links Hinterkante hoch'); E.stX = 0; E.hydOn = [false, true, true, true]; run(E, 4); E.stY = 1; run(E, 2); ok(E.elv.every(v => v < -20), 'System B allein bewegt die Ruder'); E.stY = 0; run(E, 2); E.hydOn = [false, false, true, true]; run(E, 5); const a0 = E.elv.slice(); E.stY = 1; run(E, 2); ok(a0.every((q, i) => q === E.elv[i]), 'ohne A und B stehen die Ruder');
E = M.idleState(M.newState()); let inL = true; M.runSeq(E, 'check'); run(E, 16, E => { inL = inL && E.elv.every(v => v >= -35 && v <= 20) && E.rud.every(v => Math.abs(v) <= 20); }); ok(inL, 'Ruder bleiben in den Grenzen');

// Fahrwerk, Kraftstoff, Landung
E = M.idleState(M.newState()); E.gearTo = 0; run(E, 3); ok(E.gear === 1, 'Fahrwerk bleibt am Boden ausgefahren');
E = M.flyState(M.newState(), { M: 0.5, ft: 5000, thr: 100 }); E.fuelX = 5000; run(E, 60); ok(E.fuel.every(f => f >= 0) && M.fuelOf(E) < 10, 'Tanks leer, nie negativ'); ok(!E.e[0].run, 'ohne Kraftstoff steht das Triebwerk');
const stop = q => { const E = M.newState(); M.runSeq(E, q); run(E, 80); ok(E.v < 0.5, q + ': steht'); return E.dist; }, d1 = stop('land'), d2 = stop('nochute'); ok(d1 < d2 * 0.85, `Bremsweg mit Schirm ${d1.toFixed(0)} m, ohne ${d2.toFixed(0)} m`);
for (const s of Object.keys(M.SEQ)) { E = s === 'start' ? M.newState() : ['stop', 'check', 'ab'].includes(s) ? M.idleState(M.newState()) : M.flyState(M.newState(), { M: ['roll', 'fail'].includes(s) ? 0.8 : s === 'accel' ? 0.9 : 3.2, prof: true, thr: 110 }); M.runSeq(E, s); run(E, 70); ok(!E.seq, 'Ablauf endet: ' + s); for (const k of ['tas', 'alt', 'alpha', 'gz', 'bank', 'pit', 'volts', 'cg', 'yaw']) ok(Number.isFinite(E[k]), s + ': ' + k + ' ist eine Zahl'); }

// Lektionen: vollständig, Fragen richtig aufgebaut, Bauteile, Abläufe, Flugzustände und Meldungen bekannt
const L = M.LESSONS.filter(l => l.t); ok(L.length === 23, 'Anzahl Lektionen ' + L.length); const lauf = js('50-lauf.js');
const KEYS = Object.keys(new Function('return {' + lauf.match(/const ACT = \{([\s\S]*?)\n\};/)[1] + '}')()), FLY = Object.keys(new Function('return {' + lauf.match(/const FLY = \{([\s\S]*?)\n\};/)[1] + '}')()), NOTES = lauf.match(/const NOTES = \{([\s\S]*?)\n\};/)[1];
L.forEach(l => {
  ok(l.b && l.x && l.s && l.set && l.set.cam, l.t + ': Text, Prüfungstipp und Kamera'); ok(l.set.run === 'off' || l.set.run === 'idle' || l.set.run === 'landed' || FLY.includes(l.set.run), l.t + ': Zustand ' + l.set.run);
  ok(l.q && l.q.a.length >= 3 && l.q.c >= 0 && l.q.c < l.q.a.length && l.q.why && new Set(l.q.a).size === l.q.a.length, l.t + ': Frage');
  [...(l.set.labels || []), ...(l.set.hide === 'ENG' ? [] : l.set.hide || []), ...(l.set.ghost || []), ...(l.set.show || [])].forEach(i => ok(M.INFO[i], l.t + ': unbekanntes Bauteil ' + i));
  (l.acts || []).forEach(([t, c]) => { const [k, a] = c.split(':'); ok(t && KEYS.includes(k), l.t + ': Knopf ' + c); if (k === 'seq') ok(M.SEQ[a], l.t + ': Ablauf ' + a); if (k === 'run') ok(FLY.includes(a) || a === 'idle' || a === 'off', l.t + ': Zustand ' + a); if (k === 'part') ok(M.INFO[a], l.t + ': Bauteil ' + a); });
});
Object.values(M.SEQ).forEach(s => s.forEach(q => ok(new RegExp('\\b' + q[1] + ':').test(NOTES), 'Meldung ' + q[1])));
for (const i in M.INFO) ok(M.INFO[i].n && M.INFO[i].d && M.INFO[i].a && M.INFO[i].a.length === 3, i + ': Name, Erklärung, Ankerpunkt');
const all = js('40-texte.js') + js('45-lektionen.js') + NOTES; ok(!/[–—]/.test(all.replace(/\d–\d/g, '')), 'keine Gedankenstriche in den Texten');

console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `alle ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
