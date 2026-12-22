// Prüft Rechenkern, Lektionen und Texte ohne Browser: node f-22/src/pruefen.js
const fs = require('fs'), path = require('path');
const js = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const M = new Function(js('00-rechnen.js') + js('40-texte.js').replace(/^parts\.forEach.*$/m, '') + js('45-lektionen.js') + '\nreturn { newState, stepSim, runSeq, idleState, flyState, coldState, clOf, CLMAX, cdParts, milThr, abThr, isaRho, sound, casOf, tasOfCas, machOf, AC, TANKS, KT, FT, G0, SEQ, INFO, LESSONS, normRec, caretRec, cabin, TV_ALPHA };')();
let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const run = (E, sec, each) => { for (let i = 0; i < sec * 60; i++) { M.stepSim(E, 1 / 60); if (each) each(E); } return E; };

// Kenndaten und Atmosphäre
near(M.TANKS.reduce((a, b) => a + b, 0), 8200, 0.1, 'Kraftstoff kg'); near(M.isaRho(0), 1.225, 0.001, 'Dichte auf Meereshöhe'); near(M.sound(0), 340.3, 0.3, 'Schallgeschwindigkeit'); near(M.isaRho(11000), 0.364, 0.003, 'Dichte in 11 km');
near(M.casOf(M.tasOfCas(150, 5000), 5000), 150, 0.05, 'Umrechnung CAS und TAS hin und zurück');

// Auftrieb: mit Wirbeln mehr und später überzogen, Klappen heben den Beiwert
let mW = 0, mO = 0, aW = 0, aO = 0; for (let a = 0; a < 50; a += 0.5) { const w = M.clOf(a, 'AUTO'), o = M.clOf(a, 'AUTO', false); ok(w >= o, 'Wirbel nehmen keinen Auftrieb bei ' + a); if (w > mW) { mW = w; aW = a; } if (o > mO) { mO = o; aO = a; } }
ok(mW > mO * 1.3 && aW > aO, `CLmax mit Wirbeln ${mW.toFixed(2)} bei ${aW}°, ohne ${mO.toFixed(2)} bei ${aO}°`); ok(M.clOf(8, 'FULL') > M.clOf(8, 'HALF') && M.clOf(8, 'HALF') > M.clOf(8, 'AUTO'), 'Klappen heben CL');

// Lastvielfaches: oben begrenzt der Rechner, unten der Flügel
let E = M.flyState(M.newState(), { kt: 450, ft: 5000, g: 9, bank: 83, thr: 150 }); E.gCmd = 12; run(E, 4); near(E.gz, 9, 0.05, 'Begrenzung bei 450 kt'); ok(E.lim, 'Begrenzer meldet sich');
E = M.flyState(M.newState(), { kt: 150, ft: 5000, g: 9, thr: 150 }); run(E, 4); ok(E.gz > 1.4 && E.gz < 3, 'bei 150 kt begrenzt der Flügel: ' + E.gz.toFixed(2));
E = M.flyState(M.newState(), { kt: 420, ft: 5000, g: 2, bank: 60 }); run(E, 3); near(E.rad, E.tas * E.tas / (M.G0 * Math.tan(Math.PI / 3)), 30, 'Kurvenradius bei 60°');

// Anflug bei 12°: Fahrt wächst mit der Wurzel der Masse
const v = m => Math.sqrt(2 * m * M.G0 / (M.AC.S * M.clOf(12, 'FULL') * 1.225)) / M.KT; near(v(28800) / v(20000), 1.2, 1e-9, 'Wurzelgesetz'); ok(v(25000) > 120 && v(25000) < 145, 'Anfluggeschwindigkeit ' + v(25000));

// Überschall: mit Nachbrenner Mach 2, ohne Nachbrenner über Mach 1,5 im Gleichgewicht; Wellenwiderstand
let E1 = M.flyState(M.newState(), { mach: 0.85, ft: 40000 }); M.runSeq(E1, 'accel'); run(E1, 40); ok(E1.M > 1.95 && E1.M < 2.35, 'höchste Machzahl ' + E1.M.toFixed(2));
E1 = M.flyState(M.newState(), { mach: 0.85, ft: 40000 }); M.runSeq(E1, 'cruise'); run(E1, 46); ok(E1.M > 1.5 && E1.M < 1.85 && E1.e[0].ab < 0.01, 'Überschall ohne Nachbrenner Mach ' + E1.M.toFixed(2)); near(E1.Th / E1.D.sum, 1, 0.05, 'Schub gleich Widerstand');

// Hoher Anstellwinkel: mit Schubvektor 60°, ohne höchstens 28°
E1 = M.flyState(M.newState(), { kt: 150, ft: 15000, man: 'alpha', alpha: 15, thr: 100 }); E1.aCmd = 60; run(E1, 8); near(E1.alpha, 60, 0.5, 'Anstellwinkel mit Schubvektor'); E1.tvOn = false; run(E1, 6); near(E1.alpha, M.TV_ALPHA, 0.5, 'Anstellwinkel ohne Schubvektor'); near(E1.tv, 0, 0.01, 'Düse steht gerade');

// Stösse: Tabellenwerte für den senkrechten Stoss, Schrägstoss verliert weniger; Kabine
near(M.normRec(2), 0.7209, 0.0005, 'senkrechter Stoss Mach 2'); near(M.normRec(1.5), 0.9298, 0.0005, 'senkrechter Stoss Mach 1,5'); for (let m = 1.45; m < 2.4; m += 0.05) ok(M.caretRec(m) > M.normRec(m) && M.caretRec(m) < 1, 'Schrägstoss besser bei Mach ' + m.toFixed(2)); near(M.cabin(1000).ft, 1000 / M.FT, 20, 'Kabine unter 8000 ft wie aussen'); near(M.cabin(5000).ft, 8000, 20, 'Kabine in 16 400 ft'); ok(M.cabin(16764).ft > 18000 && M.cabin(16764).ft < 23000, 'Kabine in 55 000 ft: ' + M.cabin(16764).ft.toFixed(0));
const F = { clean: 1, gear: 0, sbk: 0, flap: 'AUTO' }, cd = m => { const c = M.cdParts(F, 0.2, m); return c.zero + c.par; }; ok(cd(1.05) > cd(0.8) * 1.6, 'Wellenwiderstand'); const G = M.cdParts({ clean: 1, gear: 1, sbk: 1, flap: 'FULL' }, 0.2, 0.3); ok(G.add > 0.1, 'Fahrwerk, Luftbremse und Klappen kosten Widerstand');

// Anlassen: nacheinander, Temperatur bleibt unter der Grenze; Abstellen
E = M.newState(); let hot = 0, both = false; M.runSeq(E, 'start'); run(E, 60, E => { hot = Math.max(hot, E.e[0].egt, E.e[1].egt); both = both || (E.e[0].crank && E.e[1].crank); }); ok(E.e[0].run && E.e[1].run, 'beide Triebwerke laufen'); ok(!both, 'nie beide zugleich angelassen'); ok(hot > 450 && hot < 850, 'höchste EGT beim Anlassen ' + hot.toFixed(0)); near(E.volts, 270, 2, 'Bordnetz'); near(E.hyd[0], 4000, 25, 'Hydraulik 1'); near(E.hyd[1], 4000, 25, 'Hydraulik 2');
M.runSeq(E, 'stop'); run(E, 60); ok(!E.e[0].run && !E.e[1].run && E.hyd[0] < 100, 'Triebwerke aus, kein Druck');

// Nachbrenner: Schub, Durchfluss, Düse
E = M.idleState(M.newState()); const nI = E.e[0].noz; E.thr = [100, 100]; run(E, 12); const nM = E.e[0].noz, tM = E.e[0].thr, fM = E.e[0].ff; E.thr = [150, 150]; run(E, 6); const nA = E.e[0].noz;
near(E.e[0].thr, 156, 1, 'Schub mit Nachbrenner kN'); near(tM, 116, 1.5, 'Schub MIL kN'); ok(E.e[0].ff > 3 * fM, 'mehr als dreifacher Durchfluss'); ok(nI > nM + 30 && nA > nM + 30, `Düse Leerlauf ${nI.toFixed(0)}, MIL ${nM.toFixed(0)}, Nachbrenner ${nA.toFixed(0)}`);

// Steuerung: Ausschläge innerhalb der Grenzen, Vorzeichen; ohne Druck keine Bewegung
E = M.idleState(M.newState()); const lim = E => [0, 1].every(i => E.stab[i] >= -30 && E.stab[i] <= 25 && Math.abs(E.ail[i]) <= 25 && E.fla[i] >= -20 && E.fla[i] <= 35 && Math.abs(E.tv) <= 20 && Math.abs(E.rud[i]) <= 30); let inL = true; M.runSeq(E, 'check'); run(E, 14, E => { inL = inL && lim(E); }); ok(inL, 'Ruder bleiben in den Grenzen');
E.stX = -1; run(E, 1); ok(E.ail[0] < E.ail[1] && E.stab[0] < E.stab[1], 'Knüppel links: links Hinterkante hoch'); E.stX = 0; E.hydOn = [false, false]; run(E, 4); const a0 = E.ail.slice(); E.stX = 1; run(E, 2); ok(a0.every((q, i) => q === E.ail[i]), 'ohne Hydraulik steht das Querruder');
E = M.idleState(M.newState()); E.hydOn = [false, true]; run(E, 4); const s0 = E.stab[0]; E.stY = 1; run(E, 2); ok(E.stab[0] < s0 - 10, 'ein System allein bewegt die Ruder');

// Ein Triebwerk aus, Fahrwerk, Kraftstoff, Strom
E = M.flyState(M.newState(), { kt: 350, ft: 15000 }); M.runSeq(E, 'fail'); run(E, 25); ok(!E.e[0].run && E.e[1].run && E.hyd[1] > 3900 && E.hyd[0] < 100 && E.volts > 265, 'Triebwerk 1 aus, Seite 2 trägt alles');
E = M.idleState(M.newState()); E.gearTo = 0; run(E, 3); ok(E.gear === 1, 'Fahrwerk bleibt am Boden ausgefahren'); E = M.flyState(M.newState(), { kt: 220, ft: 3000, gear: 1 }); E.gearTo = 0; run(E, 7); ok(E.gear === 0, 'Fahrwerk fährt in 6 s ein');
E = M.flyState(M.newState(), { kt: 350, ft: 15000, thr: 150 }); E.fuel = M.TANKS.slice(); E.fuelX = 60; const s1 = E.fuel.reduce((a, b) => a + b, 0); run(E, 8); ok(E.fuel.reduce((a, b) => a + b, 0) < s1 - 100 && E.fuel[1] === M.TANKS[1] && E.fuel[2] === M.TANKS[2], 'Entnahmetanks bleiben voll'); ok(E.fuel.every(f => f >= 0), 'kein negativer Inhalt'); near(E.fuel[0] - E.fuel[3], M.TANKS[0] - M.TANKS[3], 60, 'vorderer und hinterer Tank leeren sich gleichmässig');
E = M.idleState(M.newState()); E.gen = [false, true]; run(E, 3); near(E.volts, 270, 1, 'ein Generator genügt'); E.gen = [false, false]; run(E, 3); near(E.volts, 220, 1, 'Batterie');
for (const s of Object.keys(M.SEQ)) { E = ['start'].includes(s) ? M.newState() : ['stop', 'check', 'ab'].includes(s) ? M.idleState(M.newState()) : M.flyState(M.newState(), { kt: 350, ft: 15000 }); M.runSeq(E, s); run(E, 60); ok(!E.seq, 'Ablauf endet: ' + s); for (const k of ['tas', 'alt', 'alpha', 'gz', 'bank', 'pit', 'volts']) ok(Number.isFinite(E[k]), s + ': ' + k + ' ist eine Zahl'); }

// Lektionen: vollständig, Fragen richtig aufgebaut, Bauteile, Abläufe, Flugzustände und Meldungen bekannt
const L = M.LESSONS.filter(l => l.t); ok(L.length === 25, 'Anzahl Lektionen ' + L.length); const lauf = js('50-lauf.js');
const KEYS = Object.keys(new Function('return {' + lauf.match(/const ACT = \{([\s\S]*?)\n\};/)[1] + '}')()), FLY = Object.keys(new Function('return {' + lauf.match(/const FLY = \{([\s\S]*?)\n\};/)[1] + '}')()), NOTES = lauf.match(/const NOTES = \{([\s\S]*?)\n\};/)[1];
L.forEach(l => {
  ok(l.b && l.x && l.s && l.set && l.set.cam, l.t + ': Text, Prüfungstipp und Kamera'); ok(l.set.run === 'off' || l.set.run === 'idle' || FLY.includes(l.set.run), l.t + ': Zustand ' + l.set.run);
  ok(l.q && l.q.a.length >= 3 && l.q.c >= 0 && l.q.c < l.q.a.length && l.q.why && new Set(l.q.a).size === l.q.a.length, l.t + ': Frage');
  [...(l.set.labels || []), ...(l.set.hide || []), ...(l.set.ghost || []), ...(l.set.show || [])].forEach(i => ok(M.INFO[i], l.t + ': unbekanntes Bauteil ' + i));
  (l.acts || []).forEach(([t, c]) => { const [k, a] = c.split(':'); ok(t && KEYS.includes(k), l.t + ': Knopf ' + c); if (k === 'seq') ok(M.SEQ[a], l.t + ': Ablauf ' + a); if (k === 'run') ok(FLY.includes(a) || a === 'idle' || a === 'off', l.t + ': Zustand ' + a); if (k === 'part') ok(M.INFO[a], l.t + ': Bauteil ' + a); });
});
Object.values(M.SEQ).forEach(s => s.forEach(q => ok(new RegExp('\\b' + q[1] + ':').test(NOTES), 'Meldung ' + q[1])));
for (const i in M.INFO) ok(M.INFO[i].n && M.INFO[i].d && M.INFO[i].a && M.INFO[i].a.length === 3, i + ': Name, Erklärung, Ankerpunkt');
const all = js('40-texte.js') + js('45-lektionen.js') + NOTES; ok(!/[–—]/.test(all.replace(/\d–\d/g, '')), 'keine Gedankenstriche in den Texten');

console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `alle ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
