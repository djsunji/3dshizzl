// Prüft Rechenkern, Lektionen und Texte ohne Browser: node u-2a/src/pruefen.js
const fs = require('fs'), path = require('path');
const js = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const M = new Function(js('00-rechnen.js') + js('40-texte.js').replace(/^parts\.forEach.*$/m, '') + js('45-lektionen.js') + '\nreturn { newState, stepSim, runSeq, idleState, coldState, flyState, runwayState, limits, ceilOf, midSpeed, groundEff, drag, maxThr, clLim, isaT, isaP, isaRho, sound, casOf, tasOfCas, massOf, fuelSum, setMass, AC, TANKS, KT, FT, NM, G0, PI, SEQ, INFO, LESSONS, CAMS };')();
let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const run = (E, sec, each) => { for (let i = 0; i < sec * 60; i++) { M.stepSim(E, 1 / 60); if (each) each(E); } return E; };

// Kenndaten und Atmosphäre
near(M.TANKS.reduce((a, b) => a + b, 0), 3968, 0.1, 'Kraftstoff kg'); near(M.AC.b * M.AC.b / M.AC.S, 10.67, 0.03, 'Streckung'); near(M.isaRho(0), 1.225, 0.001, 'Dichte auf Meereshöhe'); near(M.isaT(15000) - 273.15, -56.5, 0.05, 'Temperatur in 15 km');
near(M.isaP(70000 * M.FT) / 100, 44.4, 0.6, 'Druck in 70 000 ft hPa'); near(M.isaP(62000 * M.FT) / 100, 65, 1.2, 'Druck an der Armstrong-Linie hPa'); near(M.casOf(M.tasOfCas(110, 20000), 20000), 110, 0.05, 'Umrechnung CAS und TAS hin und zurück');

// Coffin Corner: Das Band wird mit der Höhe, der Masse und der Schräglage enger
const w = (m, ft, g) => { const L = M.limits(m, ft * M.FT, g); return L ? L.vb - L.vs : null; };
near(w(6700, 70000), 10, 3, 'Band in 70 000 ft kt'); for (let ft = 45000; ft < 70000; ft += 5000) ok(w(6700, ft) > w(6700, ft + 5000), 'Band wird bis ' + (ft + 5000) + ' ft enger'); ok(w(6000, 70000) > w(6700, 70000), 'leichter: breiteres Band'); ok(M.limits(6700, 70000 * M.FT, 1 / Math.cos(35 * M.PI / 180)) === null, '35° Schräglage in 70 000 ft geht nicht'); ok(M.limits(6700, 70000 * M.FT, 1 / Math.cos(10 * M.PI / 180)) !== null, '10° Schräglage geht');
{ let a = 99999; [5600, 6500, 8000, 9400].forEach(m => { const h = M.ceilOf(m) / M.FT; ok(h < a, 'Gipfelhöhe sinkt mit der Masse, ' + m + ' kg'); a = h; }); near(M.ceilOf(9400) / M.FT, 62500, 1500, 'Gipfelhöhe schwer'); near(M.ceilOf(5600) / M.FT, 73500, 1500, 'Gipfelhöhe leicht'); }

// Widerstand: Gleitzahl, VMD, Bodeneffekt
{ let best = 0, bc = 0; for (let cl = 0.2; cl < 1.1; cl += 0.005) { const c = M.drag({ flap: 0, gear: 0, sbk: 0, gust: 0 }, cl), g = cl / c.sum; if (g > best) { best = g; bc = cl; } } near(best, 25, 1.2, 'beste Gleitzahl'); const c = M.drag({ flap: 0, gear: 0, sbk: 0, gust: 0 }, bc); near(c.ind / c.zero, 1, 0.03, 'bei VMD ist der induzierte gleich dem schädlichen Widerstand'); }
ok(M.groundEff(2) < 0.7 && M.groundEff(30) > 0.98, 'Bodeneffekt'); [15, 35].forEach(f => ok(M.drag({ flap: f, gear: 0, sbk: 0, gust: 0 }, 0.6).sum > M.drag({ flap: 0, gear: 0, sbk: 0, gust: 0 }, 0.6).sum, 'Klappen ' + f + '° bremsen'));

// Zustände: stationärer Flug bleibt stehen, Schub gleich Widerstand
[['68 000 ft', { ft: 68000, t: 6.8 }], ['70 000 ft', { ft: 70000, t: 6.7 }], ['20 000 ft', { ft: 20000, t: 8.4, kt: 150 }], ['Sinkflug', { ft: 9000, t: 6.2, kt: 125 }]].forEach(q => { const E = M.newState(); M.flyState(E, q[1]); run(E, 20); near(E.alt / M.FT, q[1].ft, 30, q[0] + ' Höhe'); ok(E.lim === '', q[0] + ' ohne Schütteln'); near(E.Th / E.D, 1, 0.12, q[0] + ' Schub gleich Widerstand'); near(E.gz, 1, 0.02, q[0] + ' 1 g'); ok(E.e.run, q[0] + ' Triebwerk läuft'); });
{ const E = M.newState(); M.flyState(E, { ft: 70000, t: 6.7 }); near(E.cab, 28000, 600, 'Kabinenhöhe'); near(E.tas / M.KT, 395, 15, 'TAS in 70 000 ft'); }

// Abläufe
const notes = (E, sec) => { const s = new Set(); run(E, sec, e => { if (e.note) s.add(e.note.k); }); return s; }, all = (s, list, t) => list.forEach(k => ok(s.has(k), t + ': Meldung ' + k));
{ const E = M.newState(); M.runSeq(E, 'start'); all(notes(E, 60), ['st1', 'st2', 'st3', 'st4', 'st5'], 'Start'); ok(E.e.run && E.e.n2 > 55 && E.hyd > 2800, 'Triebwerk im Leerlauf'); M.runSeq(E, 'stop'); all(notes(E, 40), ['sd1', 'sd2', 'sd3'], 'Abstellen'); ok(!E.e.run && E.e.n2 < 5, 'Triebwerk steht'); }
{ const E = M.newState(); M.runwayState(E, 'takeoff'); M.runSeq(E, 'takeoff'); let lo = 0; const s = new Set(); run(E, 26, e => { if (e.note) s.add(e.note.k); if (!lo && e.h > 0) lo = e.cas; }); all(s, ['to1', 'to2', 'to3', 'to4', 'to5'], 'Startlauf'); near(lo, 100, 4, 'Abheben kt'); ok(E.pogo === 0 && E.gear < 0.05 && E.h > 60, 'Pogos weg, Fahrwerk drin, gestiegen'); }
{ const E = M.newState(); M.runwayState(E, 'land'); M.runSeq(E, 'landing'); let td = 0; const s = new Set(); run(E, 75, e => { if (e.note) s.add(e.note.k); if (!td && e.h <= 0) td = e.cas; }); all(s, ['la1', 'la2', 'la3', 'la4', 'la5', 'la6'], 'Landung'); near(td, 65, 8, 'Aufsetzen kt'); ok(E.tas === 0 && E.pogo === 1 && Math.abs(E.bank) < 1, 'steht, Pogos wieder drin'); }
{ const E = M.newState(); M.flyState(E, { ft: 70000, t: 6.7 }); M.runSeq(E, 'corner'); const l = new Set(); run(E, 40, e => l.add(e.lim)); ok(l.has('stall') && l.has('mach'), 'beide Grenzen gezeigt'); ok(E.lim === '', 'wieder in der Mitte'); }
{ const E = M.newState(); M.flyState(E, { ft: 62000, t: 9.2 }); M.runSeq(E, 'mission'); const a = E.alt; run(E, 53); near((E.alt - a) / M.FT, 6500, 1500, 'Steigflug in der Mission ft'); near(E.hours, 8.4, 0.8, 'Dauer h'); near(E.dist / M.NM, 3300, 350, 'Strecke NM'); }
{ const E = M.newState(); M.flyState(E, { ft: 70000, t: 6.7 }); M.runSeq(E, 'flameout'); run(E, 43.5); const nm = E.dist / M.NM, h = E.alt / M.FT; near(h, 34000, 3000, 'Höhe am Ende des Gleitens ft'); near(nm, 145, 15, 'Gleitstrecke NM'); run(E, 15); ok(E.e.run, 'Triebwerk wieder an'); }
{ const E = M.newState(); M.flyState(E, { ft: 68000, t: 6.8 }); M.runSeq(E, 'cabin'); run(E, 12); ok(E.cab > 60000 && E.suit > 0.95 && E.warn.cab, 'Kabine offen, Anzug fest'); }
{ const E = M.newState(); M.flyState(E, { ft: 15000, t: 8.4, kt: 150, wg: 5 }); let a = 1, b = 1; run(E, 20, e => { a = Math.min(a, e.gz); b = Math.max(b, e.gz); }); ok(a < 0.75 && b > 1.25 && b < 2.5, 'Böen: Lastvielfaches ' + a.toFixed(2) + ' bis ' + b.toFixed(2)); }
{ const E = M.newState(); M.flyState(E, { ft: 20000, t: 8.4, kt: 150 }); E.fuel = M.TANKS.slice(); E.fuelX = 200; E.auto = false; E.lev = 100; let innen = null; run(E, 60, e => { if (innen === null && e.fuel[1] < 1) innen = e.fuel[0]; }); ok(innen > 1100, 'erst laufen die äusseren Tanks leer'); }
{ const E = M.newState(); M.flyState(E, { ft: 68000, t: 7, wind: 45 }); near(E.drift, 6.6, 0.5, 'Drift in Grad'); }

// Lektionen und Texte
const src = js('50-lauf.js'), acts = new Set([...src.slice(src.indexOf('const ACT = {'), src.indexOf('function settle')).matchAll(/(?:^|[,{]|\n)\s*(\w+)\([\w, ]*\) \{/g)].map(m => m[1])), runs = new Set(['off', 'idle', 'takeoff', 'land', ...[...src.slice(src.indexOf('const FLY = {'), src.indexOf('function setRun')).matchAll(/(\w+): \{ ft/g)].map(m => m[1])]);
const partsSrc = ['10-zelle.js', '12-fluegel.js', '15-cockpit.js', '17-fahrwerk.js', '18-boden.js', '25-triebwerk.js', '30-systeme.js'].map(js).join(''), ids = new Set([...partsSrc.matchAll(/part\('([\w-]+)'/g)].map(m => m[1])), grps = new Set([...partsSrc.matchAll(/part\('[\w-]+', '(\w+)'/g)].map(m => m[1]));
Object.keys(M.INFO).forEach(k => { ok(ids.has(k), 'Text ohne Teil: ' + k); ok(M.INFO[k].n && M.INFO[k].d, 'Text vollständig: ' + k); }); ids.forEach(k => ok(M.INFO[k], 'Teil ohne Text: ' + k));
const L = M.LESSONS.filter(l => !l.g); ok(L.length === 22, 'Zahl der Lektionen: ' + L.length); const texts = [];
L.forEach(l => {
  ok(l.t && l.s && l.b && l.x && l.q && l.set && l.set.cam, 'Lektion vollständig: ' + l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why, 'Frage: ' + l.t); ok((l.acts || []).length <= 5, 'höchstens fünf Knöpfe: ' + l.t); ok(runs.has(l.set.run), 'Zustand in ' + l.t + ': ' + l.set.run);
  (l.acts || []).map(a => a[1]).concat(l.set.then || []).forEach(a => { const q = a.split(':'); ok(acts.has(q[0]), 'Befehl in ' + l.t + ': ' + a); if (q[0] === 'cam') ok(M.CAMS[q[1]], 'Kamera ' + a); if (q[0] === 'seq') ok(M.SEQ[q[1]], 'Ablauf ' + a); if (q[0] === 'run') ok(runs.has(q[1]), 'Zustand ' + a); });
  ['labels', 'show', 'hide', 'ghost'].forEach(k => (l.set[k] || []).forEach(i => ok(ids.has(i), k + ' in ' + l.t + ': ' + i))); (l.set.only || []).forEach(g => ok(grps.has(g), 'Gruppe in ' + l.t + ': ' + g));
  texts.push(l.t, l.s, l.b, l.x, l.q.q, ...l.q.a, l.q.why);
});
const page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8'); [...page.matchAll(/data-f="(\w+)"/g)].forEach(m => ok(runs.has(m[1]), 'Fly-Knopf ' + m[1]));
Object.values(M.INFO).forEach(i => texts.push(i.n, i.d, ...(i.f || []).flat())); texts.forEach(t => ok(!/[—–]/.test(t), 'Gedankenstrich: ' + t.slice(0, 60)));
const nk = new Set([...src.slice(src.indexOf('const NOTES'), src.indexOf('let LIM')).matchAll(/(\w+): (?:v =>|')/g)].map(m => m[1])); Object.values(M.SEQ).flat().forEach(q => ok(nk.has(q[1]), 'Meldung fehlt: ' + q[1]));
console.log(bad ? bad + ' von ' + n + ' Prüfungen schlagen fehl' : 'alle ' + n + ' Prüfungen gut'); process.exit(bad ? 1 : 0);
