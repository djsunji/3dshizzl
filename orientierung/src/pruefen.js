// Prüft den Rechenkern ohne Browser: node orientierung/src/pruefen.js
const R = require('./js/05-rechnen.js');
let bad = 0;
const ok = (cond, msg, val) => { console.log((cond ? '  ok   ' : '  FEHLER ') + msg + (val !== undefined ? '  (' + val + ')' : '')); if (!cond) bad++; };
const f = v => (Math.round(v * 10) / 10).toFixed(1);
const at = (r, t) => R.at(r, t);

console.log('Drehstuhl');
const sp = R.run('spin');
ok(at(sp, 8).pA[2] > 50, 'beim Anlaufen wird das Drehen gespürt', f(at(sp, 8).pA[2]) + ' °/s');
ok(Math.abs(at(sp, 45).pA[2]) < 1, 'nach 36 s gleichmässigem Drehen nichts mehr', f(at(sp, 45).pA[2]));
ok(at(sp, 53).pA[2] < -40, 'beim Anhalten: Drehen in die andere Richtung', f(at(sp, 53).pA[2]));
ok(Math.abs(at(sp, 89).pA[2]) < 2, 'am Ende ruhig', f(at(sp, 89).pA[2]));

console.log('Coriolis auf dem Stuhl');
const co = R.run('cor');
ok(Math.abs(at(co, 34).pA[0]) < 1 && Math.abs(at(co, 34).pA[1]) < 1, 'vor der Kopfbewegung ruhig');
const c36 = at(co, 36.5);
ok(Math.hypot(c36.p[0], c36.p[1], c36.p[2]) > 30, 'nach der Kopfbewegung starkes Taumeln', f(Math.hypot(c36.p[0], c36.p[1], c36.p[2])) + ' °/s');

console.log('Kippen und Beschleunigen');
const ti = R.run('tilt');
ok(Math.abs(at(ti, 39).fth - 20) < 2, 'gekippt: gefühlt wie wahr', f(at(ti, 39).fth));
const ac = R.run('accel');
ok(at(ac, 14.9).fth > 14, 'Beschleunigen fühlt sich wie Kippen nach hinten an', f(at(ac, 14.9).fth));
ok(Math.abs(at(ac, 14.9).th) < 0.1, '… obwohl der Stuhl gerade steht');
ok(Math.abs(at(ac, 25).fth) < 6, 'gleichmässige Fahrt: Gefühl klingt ab', f(at(ac, 25).fth));
ok(at(ac, 37.9).fth < -12, 'Bremsen fühlt sich wie Kippen nach vorn an', f(at(ac, 37.9).fth));
ok(Math.abs(R.tiltFor(3.6) - 20.15) < 0.2, 'Otolithen allein: 3,6 m/s² = 20°', f(R.tiltFor(3.6)));

console.log('Leans');
const le = R.run('leans');
ok(Math.abs(at(le, 34).fph) < 2 && at(le, 34).ph > 14, 'langsam auf 15° gerollt, gefühlt gerade', f(at(le, 34).ph) + ' / ' + f(at(le, 34).fph));
ok(at(le, 53).fph < -9 && Math.abs(at(le, 53).ph) < 0.1, 'nach dem Zurückrollen gefühlt links', f(at(le, 53).fph));
ok(Math.abs(at(le, 79).fph) < 3, 'klingt ab', f(at(le, 79).fph));

console.log('Friedhofsspirale');
const gs = R.run('spiral');
ok(at(gs, 6).fph < -15, 'Einrollen gespürt', f(at(gs, 6).fph));
ok(Math.abs(at(gs, 39).fph) < 4 && Math.abs(at(gs, 39).pA[2]) < 1.5, 'nach 30 s Kurve gefühlt gerade und ohne Drehen', f(at(gs, 39).fph) + ' / ' + f(at(gs, 39).pA[2]));
ok(at(gs, 60).h < at(gs, 40).h - 400, 'Spirale verliert Höhe', Math.round(at(gs, 40).h - at(gs, 60).h) + ' ft');
ok(at(gs, 66).fph > 8 || at(gs, 66).pA[2] > 2, 'nach dem Ausleiten gefühlt rechts', f(at(gs, 66).fph) + ' / ' + f(at(gs, 66).pA[2]));

console.log('Coriolis im Flug');
const cf = R.run('corfly');
let cfm = 0; for (let t = 35.5; t < 38; t += 0.1) cfm = Math.max(cfm, Math.abs(at(cf, t).pA[0]));
ok(cfm > 5, 'Kopf gesenkt: gefühltes Rollen', f(cfm) + ' °/s');

console.log('Somatogravic');
const s1 = R.run('somato', { feel: false }), s2 = R.run('somato', { feel: true });
ok(at(s1, 20).fth > 22, 'beim Durchstarten fühlt es sich steiler an', f(at(s1, 20).fth) + '° bei 15°');
ok(at(s1, 60).h > 2500, 'nach Instrumenten: steigt weg', Math.round(at(s1, 60).h) + ' ft');
let minH = 1e9; for (const p of s2.run) if (p.t > 6) minH = Math.min(minH, p.h);
ok(minH < 300 && minH > 50, 'nach Gefühl: sinkt gefährlich tief, dann GPWS', Math.round(minH) + ' ft, Warnung bei ' + f(s2.run.gp || 0) + ' s');
ok(at(s2, 61).h > minH + 500, 'nach der Warnung wieder im Steigflug', Math.round(at(s2, 61).h) + ' ft');

console.log('Auge');
ok(R.cones(0) > 140 && R.rods(0) < 2, 'Fovea: nur Zapfen');
ok(R.rods(18) > 150 && R.cones(18) < 10, 'bei 18°: Stäbchen am dichtesten');
ok(R.rods(-15) === 0 && R.cones(-15) === 0, 'Blinder Fleck: nichts');
ok(R.darkThr(0) > 4.5 && R.darkThr(30) < 0.5, 'Dunkelanpassung bis 30 min', f(R.darkThr(0)) + ' → ' + f(R.darkThr(30)));
let brk = 0; for (let t = 0; t < 30; t += 0.1) if (R.rodThr(t) < R.coneThr(t)) { brk = t; break; }
ok(brk > 6 && brk < 9, 'Knick (Stäbchen übernehmen) nach etwa 7 min', f(brk) + ' min');

console.log('Anflug');
ok(Math.abs(R.illusionAngle(0, 45) - 3) < 1e-9, 'flach und 45 m: 3°');
ok(R.illusionAngle(2, 45) < 2, 'ansteigende Piste: zu tief', f(R.illusionAngle(2, 45)) + '°');
ok(R.illusionAngle(-2, 45) > 4, 'abfallende Piste: zu hoch', f(R.illusionAngle(-2, 45)) + '°');
ok(R.illusionAngle(0, 30) < 2.5, 'schmale Piste: zu tief', f(R.illusionAngle(0, 30)) + '°');
ok(R.illusionAngle(0, 60) > 3.5, 'breite Piste: zu hoch', f(R.illusionAngle(0, 60)) + '°');
const h3 = R.apprH(4000, {}), hb = R.apprH(4000, { black: true });
ok(Math.abs(h3 - 4300 * Math.tan(3 * Math.PI / 180) / 0.3048) < 1, '3°-Weg bei 4 km', Math.round(h3) + ' ft');
ok(hb < h3 * 0.6, 'Black hole: weit unter dem Gleitweg', Math.round(hb) + ' ft statt ' + Math.round(h3));
ok(R.papi(4000, h3) === 2, 'PAPI auf dem Weg: 2 weiss, 2 rot', R.papi(4000, h3));
ok(R.papi(4000, hb) === 0, 'PAPI zu tief: 4 rot', R.papi(4000, hb));
ok(R.papi(4000, R.apprH(4000, { slope: -2 })) >= 3, 'PAPI bei abfallender Piste: zu hoch', R.papi(4000, R.apprH(4000, { slope: -2 })));

console.log(bad ? bad + ' Fehler' : 'alles gut');
process.exit(bad ? 1 : 0);
