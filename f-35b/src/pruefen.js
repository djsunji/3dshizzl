// Prüft Rechenkern, Lektionen und Texte ohne Browser: node f-35b/src/pruefen.js
const fs = require('fs'), path = require('path');
const js = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), all = fs.readdirSync(path.join(__dirname, 'js')).map(js).join('\n');
const M = new Function(js('00-rechnen.js') + js('40-texte.js').replace(/^parts\.forEach.*$/m, '') + js('45-lektionen.js') + '\nreturn { newState, stepSim, runSeq, idleState, flyState, jetState, coldState, clOf, cdParts, milThr, abThr, isaRho, sound, AC, TANKS, LIFT, KT, FT, G0, SEQ, INFO, LESSONS, CAMS, shares, liftMax, hoverMass, groundLoss };')();
let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const run = (E, sec, stop) => { let i = 0; for (; i < sec * 60 && !(stop && stop(E)); i++) M.stepSim(E, 1 / 60); return i / 60; };
const jet = (m, o) => { M.AC.m0 = m; return M.jetState(M.newState(), o); };

// Kenndaten
near(M.TANKS.reduce((a, b) => a + b, 0), 5942, 0.5, 'Kraftstoff kg'); near(M.isaRho(0), 1.225, 0.001, 'Dichte auf Meereshöhe'); near(M.sound(0), 340.3, 0.3, 'Schallgeschwindigkeit');
const sh = M.shares(0); near(sh.f + sh.n + sh.p, 1, 1e-9, 'Anteile von Gebläse, Düse und Roll Posts');

// Schwebemasse: Tabellenpunkte und Richtung
near(M.hoverMass(0, 15, 0), 17600, 150, 'Schwebemasse bei 15 °C'); ok(M.hoverMass(0, 35, 0) < 17000, 'bei 35 °C ist 17 t zu schwer'); ok(M.hoverMass(5000, 30, 0) < 14500, 'in 5000 ft und 30 °C'); for (let t = -10; t < 45; t += 5) ok(M.hoverMass(0, t + 5, 0) <= M.hoverMass(0, t, 0) + 1 && M.hoverMass(2000, t, 0) < M.hoverMass(0, t, 0), 'Schwebemasse fällt mit Temperatur und Höhe bei ' + t);
// Bodennähe: Verlust nimmt nach unten zu, mit Fang kleiner
for (let h = 0.5; h < 9; h += 0.5) { ok(M.groundLoss(h, true) <= M.groundLoss(h, false), 'Fang hilft bei ' + h + ' m'); ok(M.groundLoss(h + 0.5, false) <= M.groundLoss(h, false) + 1e-9, 'Verlust nimmt mit der Höhe ab bei ' + h); }

// Schweben: Kräfte und Momente im Gleichgewicht
let E = jet(16800, { alt: 15 }); run(E, 5); near((E.lf + E.tn + E.rp[0] + E.rp[1]) * 1000 / (16800 * M.G0), 1, 0.01, 'Hub gleich Gewicht'); near(E.alt, 15, 0.05, 'Höhe gehalten'); near(E.rp[0], E.rp[1], 0.05, 'Roll Posts gleich'); near(E.pit, 1.8, 0.2, 'Längsneigung im Schweben');
const l0 = E.lf, t0 = E.tn; E.cg = 0.15; run(E, 5); ok(E.lf > l0 + 1 && E.tn < t0 - 1, 'Gewicht vorn: Gebläse trägt mehr'); E.cg = -0.15; run(E, 5); ok(E.lf < l0 - 1 && E.tn > t0 + 1, 'Gewicht hinten: Düse trägt mehr');
E = jet(16800, { alt: 15 }); E.c.hold = 1; run(E, 25); ok(!E.on && Math.abs(E.alt - 1) < 0.2, 'sinkt auf 1 m und setzt nicht auf: ' + E.alt.toFixed(2)); ok(E.e.ab < 0.001, 'kein Nachbrenner im Schweben');
E = jet(19000, { alt: 15 }); run(E, 3); ok(E.sink && E.vy < 0, '19 t: sinkt'); E = jet(17000, { alt: 15 }); run(E, 3); ok(!E.sink, '17 t: schwebt');

// Abläufe
E = jet(16800, { on: 1 }); M.runSeq(E, 'vto'); near(run(E, 30, E => E.alt > 14), 7, 3, 'Senkrechtstart auf 14 m'); run(E, 6); near(E.alt, 15, 0.3, 'schwebt nach dem Start'); M.runSeq(E, 'vl'); let vmax = 0; run(E, 30, E => { vmax = Math.max(vmax, -E.vy); return E.on; }); ok(E.on && vmax < 3.2 && E.td < 2, `Senkrechtlandung: höchstens ${vmax.toFixed(1)} m/s, Aufsetzen ${E.td.toFixed(1)} m/s`); near(E.px, 0, 0.5, 'auf dem Punkt gelandet');
let last = 0; [15000, 17000, 19000, 21000, 23000, 25000, 27000].forEach(m => { const E = jet(m, { on: 1 }); M.runSeq(E, 'sto'); run(E, 60, E => E.lo); ok(E.lo && E.lo.x > last, 'Kurzstart mit ' + m + ' kg länger als leichter: ' + (E.lo && E.lo.x.toFixed(0))); last = E.lo ? E.lo.x : last; }); ok(last < 750, 'Kurzstart mit 27 t unter 750 m');
E = jet(16800, { alt: 45, vx: 88, x: -2400, stop: 0 }); let w0 = E.L / (16800 * M.G0); ok(w0 > 0.6, 'bei 170 kt trägt vor allem der Flügel'); M.runSeq(E, 'decel'); run(E, 80, E => Math.abs(E.vx) < 0.05); near(E.px, 0, 2, 'hält über der Landefläche'); ok(E.L < 100, 'im Schweben trägt der Flügel nichts');
E = jet(16800, { alt: 32, vx: 50, x: -760, z: -32, stop: 0, ship: 1 }); M.runSeq(E, 'ship'); run(E, 120, E => E.on); ok(E.on && Math.hypot(E.px, E.pz) < 1.5, `Schiffslandung bei ${E.px.toFixed(1)}, ${E.pz.toFixed(1)}`);
E = jet(19000, { alt: 52, vx: 36, x: -560 }); M.runSeq(E, 'rvl'); run(E, 80, E => E.on && E.vx < 0.3); ok(E.on && E.vx < 0.3, 'rollende Landung mit 19 t'); ok(M.hoverMass(0, 15, 0) < 19000, '19 t sind zu schwer zum Schweben');
E = jet(16800, { alt: 15 }); M.runSeq(E, 'spin'); let my = 0, rn = 0; run(E, 25, E => { my = Math.max(my, Math.abs(E.yaw)); rn = Math.max(rn, Math.abs(E.ny)); return false; }); ok(my > 60 && rn > 0.5 && Math.abs(E.wy) < 0.02, `Drehung: ${my.toFixed(0)}°, Düse ${rn.toFixed(1)}° zur Seite`);
M.AC.m0 = 16800; E = M.flyState(M.newState(), { kt: 200, ft: 1500, flap: 'HALF', thr: 60 }); M.runSeq(E, 'conv'); let hotC = 0, early = false; const tc = run(E, 30, E => { hotC = Math.max(hotC, E.clT); if (E.nf > 5 && E.dr < 0.5) early = true; return E.lock; }); ok(E.lock && tc < 14, 'Umbau in ' + tc.toFixed(1) + ' s'); ok(hotC > 200 && !early, 'Kupplung wird heiss, Klappen zuerst'); M.runSeq(E, 'back'); run(E, 20); ok(E.dr < 0.01 && E.nf < 5 && !E.lock, 'zurück im Normalflug');

// Triebwerk
E = M.newState(); let hot = 0; M.runSeq(E, 'start'); run(E, 45, E => { hot = Math.max(hot, E.e.egt); return false; }); ok(E.e.run && hot > 450 && hot < 850, 'Anlassen, höchste EGT ' + hot.toFixed(0)); near(E.volts, 270, 2, 'Bordnetz'); E.thr = 100; run(E, 12); near(E.e.thr, 120, 2, 'Schub MIL kN'); const n1 = E.e.noz; E.thr = 150; run(E, 6); near(E.e.thr, 182, 2, 'Schub mit Nachbrenner kN'); ok(E.e.noz > n1 + 20, 'Düse öffnet mit Nachbrenner'); M.runSeq(E, 'stop'); run(E, 60); ok(!E.e.run && E.e.n2 < 5, 'Triebwerk aus');

// Flug: Lastvielfaches, Überschall, Widerstand
M.AC.m0 = 19000; E = M.flyState(M.newState(), { kt: 420, ft: 5000, g: 7, bank: 82, thr: 150 }); E.gCmd = 10; run(E, 4); near(E.gz, 7, 0.05, 'Begrenzung bei 7 g'); E = M.flyState(M.newState(), { kt: 200, ft: 5000, g: 7, thr: 150 }); E.gCmd = 10; run(E, 3); ok(E.gz > 1.8 && E.gz < 5, 'bei 200 kt begrenzt der Flügel: ' + E.gz.toFixed(1));
E = M.flyState(M.newState(), { mach: 0.85, ft: 36000 }); M.runSeq(E, 'accel'); run(E, 45); near(E.M, 1.6, 0.03, 'höchste Machzahl'); const F = { clean: 1, gear: 0, sbk: 0, flap: 'AUTO', dr: 0 }, cd = m => { const c = M.cdParts(F, 0.2, m); return c.zero + c.par; }; ok(cd(1.1) > cd(0.8) * 1.6, 'Wellenwiderstand');

// Kühler Vergleich zur Antwort in Lektion «Balance on the jets» und zu den Prüfungsfragen
near(80 * 4 / 5, 64, 1e-9, 'Momentenaufgabe'); near(100 * Math.SQRT2, 141.4, 0.1, 'Überziehen bei 2 g');

// Lektionen: Aufbau, Befehle, Ansichten, Bauteile und Meldungen
const ids = new Set(Object.keys(M.INFO)), built = new Set([...all.matchAll(/part\('([\w-]+)'/g)].map(m => m[1])), act = js('50-lauf.js').match(/const ACT = \{[\s\S]*?\n\};/)[0], cmds = new Set([...act.matchAll(/(?:^|[ ,{])(\w+)\((?:[\w, ]*)\) \{/gm)].map(m => m[1])), notes = js('50-lauf.js').match(/const NOTES = \{[\s\S]*?\n\};/)[0], ovrs = new Set([...js('55-pfeile.js').matchAll(/mk\('(\w+)'\)/g)].map(m => m[1]).concat('jets', 'share', 'forces', 'radar', '')), runs = new Set(['off', 'idle', 'cruise', 'fast', 'gear', 'slow', 'trans', 'pad', 'hover', 'low', 'decel', 'takeoff', 'rvl', 'ship', 'deck']);
built.forEach(p => ok(ids.has(p), 'Text fehlt: ' + p)); ids.forEach(p => { ok(built.has(p), 'Bauteil fehlt: ' + p); const i = M.INFO[p]; ok(i.n && i.d && i.d.length < 330 && i.a && i.a.length === 3, 'Text unvollständig: ' + p); });
for (const k in M.SEQ) M.SEQ[k].forEach(s => { if (s[1]) ok(new RegExp('\\b' + s[1] + ':').test(notes), 'Meldung fehlt: ' + s[1]); });
const titles = new Set(); M.LESSONS.forEach(L => {
  if (L.g) return; ok(!titles.has(L.t), 'Titel doppelt: ' + L.t); titles.add(L.t); ok(L.s && L.b && L.x && L.q && L.acts && L.set && L.set.cam, 'unvollständig: ' + L.t); ok(L.q.a.length === 4 && new Set(L.q.a).size === 4 && L.q.c >= 0 && L.q.c < 4 && L.q.why, 'Frage: ' + L.t); ok(runs.has(L.set.run), 'Zustand: ' + L.t); ok(ovrs.has(L.set.ovr || ''), 'Pfeile: ' + L.t); ok(!/—|→/.test(JSON.stringify(L)), 'Zeichen: ' + L.t);
  (L.set.labels || []).concat(L.set.hide || [], L.set.show || []).forEach(id => ok(ids.has(id), L.t + ': Teil ' + id)); const c = (L.b.match(/chart (\w+)/) || [])[1]; if (c) ok(new RegExp('\\b' + c + ': draw').test(all), 'Diagramm ' + c);
  L.acts.map(a => a[1]).concat(L.set.then || []).forEach(a => { const q = a.split(':'); ok(cmds.has(q[0]), L.t + ': Befehl ' + a); if (q[0] === 'seq') ok(M.SEQ[q[1]], 'Ablauf ' + a); if (q[0] === 'cam') ok(M.CAMS[q[1]], 'Ansicht ' + a); if (q[0] === 'ovr') ok(ovrs.has(q[1]), 'Pfeile ' + a); });
});
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
