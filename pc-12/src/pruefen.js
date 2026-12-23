// Prüft Rechenkern, Lektionen und Texte ohne Browser: node pc-12/src/pruefen.js
const fs = require('fs'), path = require('path');
const js = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const M = new Function(js('00-rechnen.js') + js('40-texte.js').replace(/^parts\.forEach.*$/m, '') + js('45-lektionen.js') + '\nreturn { newState, stepSim, runSeq, idleState, coldState, flyState, runwayState, drag, vStall, vmo, pMax, thrustOf, hpFor, bestGlide, cgState, groundEff, isaT, isaP, isaRho, casOf, tasOfCas, machOf, massOf, fuelSum, AC, PROP, PWR, TANK, KT, FT, NM, G0, PI, DPMAX, SEQ, INFO, LESSONS, CAMS };')();
let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const run = (E, sec, each) => { for (let i = 0; i < sec * 60; i++) { M.stepSim(E, 1 / 60); if (each) each(E); } return E; };
const clean = { flap: 0, gear: 0, ice: 0 };

// Kenndaten und Atmosphäre
near(M.AC.b * M.AC.b / M.AC.S, M.AC.AR, 0.02, 'Streckung'); near(M.TANK * 2 / 1522, 0.806, 0.01, 'Dichte des Kraftstoffs'); near(M.PROP.r * 2, 2.67, 0.005, 'Propeller m'); near(M.isaRho(0), 1.225, 0.001, 'Dichte auf Meereshöhe'); near(M.casOf(M.tasOfCas(80, 8000), 8000), 80, 0.05, 'CAS und TAS hin und zurück');
near(M.vmo(0), 240, 0.1, 'VMO am Boden'); ok(M.vmo(30000 * M.FT) < 200, 'MMO begrenzt in FL300');

// Überziehen, Widerstand, Leistung
near(M.vStall(4500, 40), 66, 2, 'Überziehgeschwindigkeit mit Klappen 40°'); { let a = 999; [0, 15, 30, 40].forEach(f => { const v = M.vStall(4740, f); ok(v < a, 'Klappen ' + f + '° senken die Überziehgeschwindigkeit'); a = v; }); } ok(M.vStall(4500, 0, 1) > M.vStall(4500, 0) + 8, 'Eis erhöht die Überziehgeschwindigkeit'); ok(M.vStall(4500, 0, 0, 2) > M.vStall(4500, 0) * 1.4, 'Lastvielfaches 2');
{ let best = 0; for (let cl = 0.2; cl < 1.25; cl += 0.005) best = Math.max(best, cl / M.drag(clean, cl).sum); near(best, 16.3, 0.8, 'beste Gleitzahl'); } near(M.bestGlide(4740), 118, 6, 'beste Gleitgeschwindigkeit'); ok(M.groundEff(1) < 0.6 && M.groundEff(40) > 0.98, 'Bodeneffekt');
near(M.pMax(0), 1200, 0.1, 'Leistung am Boden'); ok(M.pMax(30000 * M.FT) < 900, 'Leistung fällt in der Höhe'); ok(M.thrustOf(1200, 30, 1.225) > M.thrustOf(1200, 120, 1.225) * 1.8, 'Schub fällt mit der Fahrt');

// Zustände: der Flug bleibt stehen
[['Reise', { ft: 28000, kt: 170 }], ['tief', { ft: 8000, kt: 150 }], ['Klappen', { ft: 4000, kt: 95, flap: 15 }]].forEach(q => { const E = M.newState(); M.flyState(E, q[1]); run(E, 15); near(E.alt / M.FT, q[1].ft, 60, q[0] + ' Höhe'); near(E.cas, q[1].kt, 3, q[0] + ' Fahrt'); near(E.e.np, 1700, 25, q[0] + ' Drehzahl'); ok(!E.shake && !E.stall, q[0] + ' ohne Schütteln'); });
{ const E = M.newState(); M.flyState(E, { ft: 30000, kt: 160 }); near(E.cab / M.FT, 10000, 1000, 'Kabinenhöhe in FL300 ft'); }

// Abläufe
const go = (E, name, sec, each) => { const s = new Set(); M.runSeq(E, name); run(E, sec, e => { if (e.note) s.add(e.note.k); if (each) each(e); }); return s; }, all = (s, list, t) => list.forEach(k => ok(s.has(k), t + ': Meldung ' + k));
{ const E = M.newState(); let hot = 0; all(go(E, 'start', 40, e => { hot = Math.max(hot, e.e.itt); }), ['st1', 'st2', 'st3', 'st4', 'st5'], 'Start'); ok(E.e.run && E.e.ng > 60 && E.e.np > 900, 'Triebwerk im Leerlauf'); ok(hot > 600 && hot < 1000, 'Spitze der ITT ' + hot); all(go(E, 'stop', 60), ['sd1', 'sd2', 'sd3'], 'Abstellen'); ok(!E.e.run && E.e.ng < 5, 'Triebwerk steht'); near(E.e.beta, M.PROP.feather, 2, 'Propeller auf Segelstellung'); }
{ const E = M.newState(); M.runwayState(E, 'takeoff'); let lo = 0; all(go(E, 'takeoff', 36, e => { if (!lo && e.h > 0.05) lo = e.cas; }), ['to1', 'to2', 'to3', 'to4', 'to5', 'to6'], 'Startlauf'); near(lo, 88, 6, 'Abheben kt'); ok(E.gear < 0.05 && E.h > 60, 'Fahrwerk drin, gestiegen'); }
{ const E = M.newState(); M.runwayState(E, 'land'); let td = 0; all(go(E, 'landing', 45, e => { if (!td && e.h <= 0) td = e.cas; }), ['la1', 'la2', 'la3', 'la4', 'la5', 'la6', 'la7'], 'Landung'); near(td, 72, 9, 'Aufsetzen kt'); near(E.tas, 0, 0.3, 'steht'); }
{ const E = M.newState(); M.flyState(E, { ft: 9000, kt: 120, pax: 6, fuel: 390 }); all(go(E, 'stall', 50), ['sl1', 'sl2', 'sl3', 'sl5'], 'Überziehen'); const F = M.newState(); M.flyState(F, { ft: 9000, kt: 120, pax: 6, fuel: 390 }); F.pushOn = false; const s = go(F, 'stall', 55); all(s, ['sl1', 'sl4', 'sl5'], 'ohne Pusher'); ok(!s.has('sl3'), 'ohne Pusher keine Meldung vom Pusher'); }
{ const E = M.newState(); M.flyState(E, { ft: 28000, kt: 165, pax: 6, fuel: 390 }); all(go(E, 'glide', 90), ['gl1', 'gl2', 'gl3', 'gl4', 'gl5'], 'Gleitflug'); near(E.e.beta, 80, 3, 'Segelstellung im Gleitflug'); near((E.dist - E.x0) / (E.a0 - E.alt), 16, 2, 'erflogene Gleitzahl'); }
{ const E = M.newState(); M.flyState(E, { ft: 30000, kt: 160 }); let v = 0; all(go(E, 'decomp', 90, e => { v = Math.max(v, e.cas - M.vmo(e.alt)); }), ['dc1', 'dc2', 'dc3', 'dc4'], 'Druckverlust'); ok(v < 6, 'VMO im Notabstieg höchstens knapp überschritten: ' + v); ok(E.alt < 3300, 'unter 10 000 ft'); }
{ const E = M.newState(); M.flyState(E, { ft: 5000, kt: 108 }); all(go(E, 'freefall', 18), ['ff1', 'ff2', 'ff3'], 'Notausfahren'); near(E.gear, 1, 0.01, 'Fahrwerk draussen'); }
{ const E = M.newState(); M.idleState(E); all(go(E, 'check', 12), ['fc1', 'fc2', 'fc3', 'fc4', 'fc5', 'fc6', 'fc7'], 'Steuerprobe'); }
{ const E = M.newState(); M.flyState(E, { ft: 12000, kt: 160, icing: 1 }); run(E, 30); const a = E.ice; ok(a > 0.8, 'Eis wächst'); E.boots = true; run(E, 12); ok(E.ice < 0.35, 'Matten werfen das Eis ab'); }

// Schwerpunkt: die Beladungen der Lektion
const src = js('50-lauf.js'), LOADS = new Function(src.match(/const LOADS = \{.*\};/)[0] + 'return LOADS;')(), want = { empty: 1, four: 1, eight: 1, bags: 0, front: 0, heavy: null };
Object.keys(want).forEach(k => { if (want[k] === null) return; const E = M.newState(), q = LOADS[k]; E.pax = q[0]; E.cargo = q[1]; E.fuel = [q[2], q[2]]; ok(M.cgState(E).ok === !!want[k], 'Schwerpunkt ' + k); });

// Lektionen und Texte
const acts = new Set([...src.slice(src.indexOf('const ACT = {'), src.indexOf('function vCruise')).matchAll(/(?:^|[,{]|\n)\s*(\w+)\([\w, ]*\) \{/g)].map(m => m[1])), runs = new Set(['off', 'idle', 'takeoff', 'land', ...[...src.slice(src.indexOf('const FLY = {'), src.indexOf('function setRun')).matchAll(/(\w+): \{ ft/g)].map(m => m[1])]);
const partsSrc = fs.readdirSync(path.join(__dirname, 'js')).filter(f => /^(1|2|3)/.test(f)).map(js).join(''), ids = new Set([...partsSrc.matchAll(/part\('([\w-]+)'/g)].map(m => m[1])), grps = new Set([...partsSrc.matchAll(/part\('[\w-]+', '(\w+)'/g)].map(m => m[1]));
Object.keys(M.INFO).forEach(k => { ok(ids.has(k), 'Text ohne Teil: ' + k); ok(M.INFO[k].n && M.INFO[k].d, 'Text vollständig: ' + k); }); ids.forEach(k => ok(M.INFO[k], 'Teil ohne Text: ' + k));
const L = M.LESSONS.filter(l => !l.g); ok(L.length === 27, 'Zahl der Lektionen: ' + L.length); const texts = [];
L.forEach(l => {
  ok(l.t && l.s && l.b && l.x && l.q && l.set && l.set.cam, 'Lektion vollständig: ' + l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why, 'Frage: ' + l.t); ok((l.acts || []).length <= 5, 'höchstens fünf Knöpfe: ' + l.t); ok(runs.has(l.set.run), 'Zustand in ' + l.t + ': ' + l.set.run);
  (l.acts || []).map(a => a[1]).concat(l.set.then || []).forEach(a => { const q = a.split(':'); ok(acts.has(q[0]), 'Befehl in ' + l.t + ': ' + a); if (q[0] === 'cam') ok(M.CAMS[q[1]], 'Kamera ' + a); if (q[0] === 'seq') ok(M.SEQ[q[1]], 'Ablauf ' + a); if (q[0] === 'run') ok(runs.has(q[1]), 'Zustand ' + a); if (q[0] === 'load') ok(LOADS[q[1]], 'Beladung ' + a); });
  ['labels', 'show', 'hide', 'ghost'].forEach(k => (typeof l.set[k] === 'string' ? [] : l.set[k] || []).forEach(i => ok(ids.has(i), k + ' in ' + l.t + ': ' + i))); (l.set.only || []).forEach(g => ok(grps.has(g), 'Gruppe in ' + l.t + ': ' + g));
  texts.push(l.t, l.s, l.b, l.x, l.q.q, ...l.q.a, l.q.why);
});
const page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8'); [...page.matchAll(/data-f="(\w+)"/g)].forEach(m => ok(runs.has(m[1]), 'Fly-Knopf ' + m[1])); texts.push(page.replace(/<script[\s\S]*?<\/script>/g, ''));
Object.values(M.INFO).forEach(i => texts.push(i.n, i.d, ...(i.f || []).flat())); texts.push(src.slice(src.indexOf('const NOTES'), src.indexOf('function noteText'))); texts.forEach(t => ok(!/[—–]/.test(t), 'Gedankenstrich: ' + t.slice(0, 60)));
const nk = new Set([...src.slice(src.indexOf('const NOTES'), src.indexOf('function noteText')).matchAll(/(\w+): (?:v =>|['"])/g)].map(m => m[1])); Object.values(M.SEQ).flat().forEach(q => { if (q[1]) ok(nk.has(q[1]), 'Meldung fehlt: ' + q[1]); });
console.log(bad ? bad + ' von ' + n + ' Prüfungen schlagen fehl' : 'alle ' + n + ' Prüfungen gut'); process.exit(bad ? 1 : 0);
