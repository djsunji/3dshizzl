// Prüft Rechenkern, Lektionen und Texte ohne Browser: node c-130/src/pruefen.js
const fs = require('fs'), path = require('path');
const js = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const M = new Function(js('00-rechnen.js') + js('40-texte.js').replace(/^parts\.forEach.*$/m, '') + js('45-lektionen.js') + '\nreturn { newState, stepSim, runSeq, idleState, flyState, coldState, rollState, isaRho, isaP, sound, casOf, tasOf, altOfP, propOf, betaOf, clMax, vStall, vmcaOf, bendOf, fuelOf, massOf, loadOf, cgOf, armOf, stOf, palPos, setFuel, AC, TANKS, FUELMAX, QUAD, CGF, CGA, KT, FT, G0, SEQ, INFO, LESSONS, CAMS };')();
let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const run = (E, sec, each) => { for (let i = 0; i < sec * 60; i++) { M.stepSim(E, 1 / 60); if (each) each(E); } return E; }, fly = o => M.flyState(M.newState(), o), all = (E, T) => { E.T = [T, T, T, T]; };

// Kenndaten und Atmosphäre
near(M.isaRho(0), 1.225, 0.001, 'Dichte auf Meereshöhe'); near(M.sound(0), 340.3, 0.3, 'Schallgeschwindigkeit'); near(M.isaP(24000 * M.FT) / 100, 393, 2, 'Druck in 24 000 ft'); near(M.altOfP(M.isaP(2500)), 2500, 1, 'Höhe aus Druck hin und zurück'); near(M.casOf(M.tasOf(100, 5000), 5000), 100, 0.01, 'CAS und TAS hin und zurück');
near(M.FUELMAX, 28500, 100, 'Kraftstoff kg'); near(M.AC.span * M.AC.span / M.AC.S, 10.1, 0.05, 'Streckung'); near(13820 / 1020, 13.54, 0.02, 'Untersetzung');

// Masse und Schwerpunkt: Beispiele aus den Lektionen, Grenzen, wandernde Palette
near((524 - 487.4) / 164.5 * 100, 22.2, 0.1, 'Aufgabe % MAC'); near(2500 * 8 / 50000, 0.4, 1e-9, 'Aufgabe Verschiebung'); near(M.stOf(M.AC.lemac), 487.4, 0.01, 'LEMAC als Station');
{ const cg = p => { const E = M.newState(); M.setFuel(E, 0.4); E.pal = p; return M.cgOf(E); }, a = cg([1, 1, 1, 0, 0, 0]), b = cg([0, 1, 1, 1, 0, 0]), c = cg([0, 0, 1, 1, 1, 0]); ok(a < b && b < c, 'Ladung hinten: Schwerpunkt hinten'); ok(b > M.CGF && b < M.CGA, 'mittlere Ladung in den Grenzen ' + b.toFixed(3)); ok(c > M.CGA, 'drei Paletten hinten: zu weit hinten ' + c.toFixed(3)); ok(a > M.CGF, 'drei vorn noch erlaubt ' + a.toFixed(3)); }
{ const E = M.newState(); E.pal = [1, 1, 1, 0, 0, 0]; const m = M.massOf(E), a = M.armOf(E); E.slideI = 2; E.slide = 5; near(M.armOf(E) - a, E.palM * 5 / m, 1e-6, 'Schwerpunkt wandert um Masse mal Weg durch Gesamtmasse'); }

// Triebwerk und Propeller: feste Drehzahl, Blattwinkel wächst mit Leistung und Fahrt, Grenzen
{ const E = fly({ kt: 210, ft: 8000, fuel: 0.4 }); E.hold = false; const L = []; for (const T of [34, 55, 75, 90]) { all(E, T); run(E, 6); L.push([E.e[0].beta, E.e[0].tq, E.e[0].tit]); near(E.e[0].rpm, 100, 0.5, 'Drehzahl bei Hebel ' + T); ok(E.e[0].beta >= 22.9, 'nie unter dem Anschlag'); } for (let i = 1; i < 4; i++) ok(L[i][0] >= L[i - 1][0] && L[i][1] > L[i - 1][1] && L[i][2] > L[i - 1][2], 'mehr Leistung: Winkel, Drehmoment und TIT steigen'); ok(L[3][2] <= M.AC.tit + 1, 'TIT an der Grenze ' + L[3][2]); }
{ const b = (kt, ft, f) => fly({ kt, ft, flap: f || 0, fuel: 0.4 }).e[0].beta, a = b(120, 1500, 0.5), c = b(210, 8000), d = b(200, 24000); ok(a < c && c < d, `Blattwinkel wächst mit der TAS ${a.toFixed(0)} ${c.toFixed(0)} ${d.toFixed(0)}`); }
{ const E = M.idleState(M.newState()); near(E.e[0].beta, 4, 1, 'Blattwinkel im Leerlauf am Boden'); all(E, 0); run(E, 6); near(E.e[0].beta, -7, 0.3, 'Blattwinkel Umkehr'); ok(E.Th < -80000, 'Umkehrschub kN ' + E.Th / 1000); }
{ const f = (nts, fth) => { const E = fly({ kt: 210, ft: 8000, fuel: 0.4 }); E.ntsOn = nts; E.e[0].fail = true; run(E, 4); if (fth) { E.e[0].fth = true; run(E, 8); } return E.e[0]; }, a = f(true), b = f(false), c = f(true, true); near(a.tq, -1260, 60, 'NTS-Drehmoment'); near(b.thr / a.thr, 5, 0.6, 'Bremse ohne NTS etwa fünfmal'); ok(-c.thr < -a.thr / 4, 'Segelstellung bremst kaum'); near(c.beta, 92.5, 0.1, 'Segelstellung'); ok(c.rpm < 3, 'Propeller steht'); }

// Gieren: Triebwerk 1 ist kritisch, die Nase dreht zum toten Triebwerk, unter VMCA reicht das Ruder nicht
{ const v = [0, 1, 2, 3].map(i => M.vmcaOf(i, 3300, 0)); ok(v[0] === Math.max(...v), 'Triebwerk 1 ist kritisch ' + v.map(q => q.toFixed(0))); ok(M.vmcaOf(0, 800, 0) < v[0], 'Segelstellung senkt VMCA'); ok(M.vmcaOf(0, 3300, 4000) < v[0], 'VMCA sinkt mit der Höhe');
  for (const [i, s] of [[0, -1], [3, 1]]) { const E = fly({ kt: 130, ft: 2000, flap: 0.5, fuel: 0.12, pal: [0, 1, 0, 0, 0, 0], T: 90 }); E.e[i].fail = true; run(E, 5); ok(E.yaw * s > 0, 'Nase giert zum Triebwerk ' + (i + 1)); ok(E.rud * s < 0, 'Ruder auf der anderen Seite'); ok(!E.lost && Math.abs(E.rud) < 35, 'bei 130 kt genügt das Ruder'); if (!i) { E.kTo = 88; run(E, 14); ok(E.lost, 'bei 88 kt genügt es nicht mehr'); ok(E.bank < -5, 'rollt zum toten Triebwerk'); } } }

// Auftrieb im Strahl, Überziehen
{ const f = T => fly({ kt: 112, ft: 3000, flap: 1, fuel: 0.12, pal: [0, 1, 0, 0, 0, 0], T }).blow; ok(f(88) > f(60) && f(60) > f(34), 'mehr Leistung: mehr Auftrieb'); ok(f(88) > 1.12 && f(88) < 1.6, 'Strahlauftrieb ' + f(88).toFixed(2)); ok(M.vStall(M.AC.mtow, 1, 1) < M.vStall(M.AC.mtow, 0, 1), 'Klappen senken VS'); near(M.vStall(M.AC.mtow, 0, 1), 130, 5, 'VS bei Höchstmasse kt'); }

// Anlassen in der Reihenfolge 3, 4, 2, 1; TIT unter der Grenze; Abstellen
{ let E = M.newState(), hot = 0; const ord = []; M.runSeq(E, 'start'); run(E, 90, E => E.e.forEach((e, i) => { hot = Math.max(hot, e.tit); if (e.crank && !ord.includes(i + 1)) ord.push(i + 1); })); ok(ord.join() === '3,4,2,1', 'Reihenfolge ' + ord); ok(E.e.every(e => e.run && e.rpm > 98), 'alle vier laufen'); ok(hot > 600 && hot < 830, 'höchste TIT beim Anlassen ' + hot.toFixed(0)); E.hyd.forEach((p, i) => near(p, 3000, 30, 'Hydraulik ' + i)); M.runSeq(E, 'stop'); run(E, 40); ok(E.e.every(e => !e.run) && E.hyd[0] < 300, 'aus, kein Druck'); }

// Kraftstoff: Aussentanks zuerst, nie negativ; Querspeisung gleicht aus; Biegemoment
{ const E = fly({ kt: 210, ft: 8000, fuel: 0.97 }); E.fuelX = 300; const m0 = E.fuel[0]; run(E, 15); ok(E.fuel[6] < 3000 && E.fuel[0] === m0, 'Aussentanks zuerst'); run(E, 600); ok(E.fuel.every(f => f >= 0) && M.fuelOf(E) < 50, 'leer, nie negativ'); }
{ const E = fly({ kt: 210, ft: 8000, fuel: 0.35 }); E.e[0].fail = E.e[0].fth = true; E.fuelX = 300; run(E, 15); const d = E.fuel[0] - E.fuel[3]; ok(d > 800, 'Tank 1 bleibt schwer ' + d); E.xfeed = true; run(E, 20); ok(Math.abs(E.fuel[0] - E.fuel[3]) < d / 3, 'Querspeisung gleicht aus ' + (E.fuel[0] - E.fuel[3]).toFixed(0)); }
{ const E = M.newState(); E.pal = [1, 1, 1, 1, 1, 1]; const b = k => { M.setFuel(E, k); return M.bendOf(E); }; ok(b(0.05) > b(0.5), 'leere Flügel biegen sich stärker'); const h = M.bendOf(E); E.pal = [0, 0, 0, 0, 0, 0]; ok(M.bendOf(E) < h, 'leerer Laderaum: weniger Biegung'); }

// Hydraulik und Steuerung: Vorzeichen, ein System genügt, Fahrwerk nur mit Utility
{ let E = M.idleState(M.newState()); E.stY = 1; run(E, 2); ok(E.elv < -10, 'Säule zurück: Hinterkante hoch'); E.hydOn = [false, true, true]; E.stY = -1; run(E, 6); ok(E.elv > 10, 'Booster allein genügt'); E = fly({ kt: 140, ft: 1500, flap: 0.5, fuel: 0.3 }); E.hydOn = [false, true, true]; run(E, 5); E.gearTo = 1; run(E, 15); ok(E.gear < 0.01, 'ohne Utility kein Fahrwerk'); E.hydOn = [true, true, true]; run(E, 20); ok(E.gear > 0.99, 'mit Utility fährt es aus'); E = M.idleState(M.newState()); E.gearTo = 0; run(E, 3); ok(E.gear === 1, 'am Boden bleibt es unten'); }

// Druckkabine, Zapfluft, Rampe am Boden mit APU
{ const E = fly({ kt: 200, ft: 24000, fuel: 0.5 }); near((E.cabP - M.isaP(E.alt)) / 6894.8, 7.5, 0.1, 'Differenzdruck psi'); near(M.altOfP(E.cabP) / M.FT, 3000, 1500, 'Kabinenhöhe'); E.press = false; run(E, 25); near(M.altOfP(E.cabP) / M.FT, 24000, 400, 'ohne Druck'); const F = fly({ kt: 210, ft: 8000, fuel: 0.4 }), t = F.e[0].tit; F.sw.ice = true; run(F, 15); ok(F.e[0].tit > t + 5, 'Enteisung hebt die TIT'); const G = M.newState(); G.rampTo = 1; run(G, 5); ok(G.ramp === 0, 'ohne Strom keine Rampe'); G.apuOn = true; run(G, 20); near(G.ramp, 1, 0.001, 'Rampe unten'); }

// Start und Landung: Zahlen, die in den Lektionen stehen
{ const to = s => { const E = M.newState(); M.runSeq(E, s); let q = null; run(E, 110, E => { if (E.fly && !q) q = [E.tas / M.KT, E.dist]; }); ok(!E.seq && E.gear < 0.01, s + ': Ablauf endet, Fahrwerk eingefahren'); return q; }, a = to('short'), b = to('takeoff'); ok(a[1] > 380 && a[1] < 620, 'Kurzstart m ' + a[1]); ok(b[1] > 900 && b[1] < 1500, 'schwerer Start m ' + b[1]); ok(a[0] > 90 && a[0] < 110 && b[0] > 115 && b[0] < 135, 'Abheben kt ' + a[0] + ' ' + b[0]); }
{ const stop = q => { const E = M.newState(); M.runSeq(E, q); run(E, 60); ok(E.v < 0.5, q + ': steht'); return E.dist; }, a = stop('land'), b = stop('norev'); ok(a < b * 0.65, `Bremsweg ${a.toFixed(0)} m, ohne Umkehrschub ${b.toFixed(0)} m`); }

// Abwurf: Schwerpunkt wandert nach hinten, die Nase geht hoch, danach weniger Masse
{ const E = fly({ kt: 130, ft: 1500, flap: 0.5, fuel: 0.3 }), m = M.massOf(E), c0 = E.cg, p0 = E.pit; let c = 0, p = 0; M.runSeq(E, 'drop'); run(E, 60, E => { c = Math.max(c, E.cg); p = Math.max(p, E.pit); }); ok(c > c0 + 0.05, 'Schwerpunkt nach hinten'); ok(p > p0 + 1, 'Nase hebt sich ' + (p - p0).toFixed(1)); near(m - M.massOf(E), 2500, 200, 'eine Palette weniger'); ok(E.ramp < 0.01 && !E.seq, 'Rampe wieder zu'); }
let E; for (const s of Object.keys(M.SEQ)) { E = ['start', 'start3', 'takeoff', 'short', 'land', 'norev'].includes(s) ? M.newState() : ['stop', 'check', 'power', 'rev'].includes(s) ? M.idleState(M.newState()) : fly({ kt: 130, ft: 2000, flap: 0.5, fuel: 0.3 }); M.runSeq(E, s); run(E, 110); ok(!E.seq, 'Ablauf endet: ' + s); for (const k of ['tas', 'alt', 'alpha', 'gz', 'bank', 'pit', 'volts', 'cg', 'yaw']) ok(Number.isFinite(E[k]), s + ': ' + k + ' ist eine Zahl'); }

// Lektionen: vollständig, Fragen richtig aufgebaut, Bauteile, Abläufe, Flugzustände und Meldungen bekannt
const L = M.LESSONS.filter(l => l.t); ok(L.length === 24, 'Anzahl Lektionen ' + L.length); const lauf = js('50-lauf.js');
const KEYS = Object.keys(new Function('return {' + lauf.match(/const ACT = \{([\s\S]*?)\n\};/)[1] + '}')()), FLY = Object.keys(new Function('return {' + lauf.match(/const FLY = \{([\s\S]*?)\n\};/)[1] + '}')()), NOTES = lauf.match(/const NOTES = \{([\s\S]*?)\n\};/)[1];
L.forEach(l => {
  ok(l.b && l.x && l.s && l.set && l.set.cam, l.t + ': Text, Prüfungstipp und Kamera'); ok(l.set.run === 'off' || l.set.run === 'idle' || ['landed', 'lineup', 'strip'].includes(l.set.run) || FLY.includes(l.set.run), l.t + ': Zustand ' + l.set.run);
  ok(l.q && l.q.a.length >= 3 && l.q.c >= 0 && l.q.c < l.q.a.length && l.q.why && new Set(l.q.a).size === l.q.a.length, l.t + ': Frage');
  [...(l.set.labels || []), ...(l.set.hide || []), ...(l.set.ghost || []), ...(l.set.show || [])].forEach(i => ok(M.INFO[i], l.t + ': unbekanntes Bauteil ' + i));
  (l.acts || []).forEach(([t, c]) => { const [k, a] = c.split(':'); ok(t && KEYS.includes(k), l.t + ': Knopf ' + c); if (k === 'seq') ok(M.SEQ[a], l.t + ': Ablauf ' + a); if (k === 'run') ok(FLY.includes(a) || ['idle', 'off', 'landed', 'strip', 'lineup'].includes(a), l.t + ': Zustand ' + a); if (k === 'cam') ok(M.CAMS[a], l.t + ': Ansicht ' + a); if (k === 'pal') ok(/^[01]{6}$/.test(a), l.t + ': Ladung ' + a); });
});
Object.values(M.SEQ).forEach(s => s.forEach(q => ok(new RegExp('\\b' + q[1] + ':').test(NOTES), 'Meldung ' + q[1])));
for (const i in M.INFO) ok(M.INFO[i].n && M.INFO[i].d && M.INFO[i].a && M.INFO[i].a.length === 3, i + ': Name, Erklärung, Ankerpunkt');
const texte = js('40-texte.js') + js('45-lektionen.js') + NOTES; ok(!/[–—]/.test(texte.replace(/\d–\d/g, '')), 'keine Gedankenstriche in den Texten');

console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `alle ${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
