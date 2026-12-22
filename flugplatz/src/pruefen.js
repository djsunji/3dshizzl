// Prüft den Rechenkern: node flugplatz/src/pruefen.js
const R = require('./js/05-rechnen.js'); let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } }, near = (a, b, e, t) => ok(Math.abs(a - b) <= e, t + ': ' + a + ' statt ' + b);
// Referenzcode an den Grenzen
for (const [m, c] of [[799, 1], [800, 2], [1199, 2], [1200, 3], [1799, 3], [1800, 4]]) ok(R.codeNumber(m) === c, 'Codezahl ' + m);
for (const [m, c] of [[14.9, 'A'], [15, 'B'], [24, 'C'], [35.8, 'C'], [36, 'D'], [52, 'E'], [64.8, 'E'], [65, 'F'], [79.8, 'F']]) ok(R.codeLetter(m) === c, 'Buchstabe ' + m);
ok(R.rwyWidth(4, 8.9) === 45 && R.rwyWidth(3, 5) === 30 && R.rwyWidth(1, 4) === 18 && R.rwyWidth(4, 4) === null, 'Pistenbreite');
// Höhen der Flächen
const B = R.BASE, d = R.dims('P1', 4), id = (x, z, c, o) => { const L = R.olsAt(x, z, c || B, o); return L[0] ? L[0].id : null; }, at = (x, z, i, c, o) => { const q = R.olsAt(x, z, c || B, o).find(s => s.id === i); return q ? q.h : null; };
near(R.appH(d, 3000), 60, 1e-6, 'Anflug 3000'); near(R.appH(d, 6600), 150, 1e-6, 'Anflug 6600'); near(R.appH(d, 15000), 150, 1e-6, 'Anflug 15000'); ok(d.app.len === 15000, 'Länge');
near(R.appHalf(d, 15000) * 2, 4780, 1e-6, 'Breite aussen'); near(R.appS(d, 45), 2250, 1e-6, 'Anflug erreicht 45 m');
near(at(0, 210, 'tr'), 10.01, 0.02, 'Übergang'); near(at(0, 2000, 'ihs'), 45, 0, 'IHF'); near(at(0, 5000, 'con'), 95, 1e-6, 'Kegel'); near(at(0, 5999, 'con'), 145, 0.1, 'Kegel oben'); ok(id(0, 6100) === null, 'ausserhalb');
ok(id(0, 100) === 'strip', 'Streifen'); ok(id(2360, 0) === 'app' && id(5200, 0) === 'ihs', 'Anflug unter, dann über der IHF'); near(at(-1360 - 1000, 0, 'toc'), 20, 1e-6, 'Abflug');
near(at(-1600 - 1000, 0, 'toc', { ...B, cwy: 300 }), 20, 1e-6, 'Abflug nach Freifläche'); near(at(1360 + 900, 0, 'iapp', B, true), 18, 1e-6, 'Innerer Anflug'); near(at(-500 - 600, 0, 'balk', B, true), 19.98, 0.01, 'Durchstartfläche'); near(at(0, 90, 'itr', B, true), 9.99, 0.02, 'Innere Übergangsfläche');
// für alle Arten: sortiert, stetig (Anschluss Übergang–IHF, IHF–Kegel), symmetrisch
for (const type of R.TYPES) for (const num of [1, 2, 3, 4]) { const c = { ...B, type, num }, q = R.dims(type, num);
  ok(q.strip.half * 2 === q.app.w, 'Innerer Rand = Streifenbreite ' + type + num);
  for (let x = -18000; x <= 18000; x += 450) for (let z = 0; z <= 6000; z += 170) { const L = R.olsAt(x, z, c, true), M = R.olsAt(x, -z, c, true); if (L.some((s, i) => i && s.h < L[i - 1].h) || L.length !== M.length || L.some(s => !(s.h >= 0))) ok(false, 'Fläche ' + type + num + ' ' + x + '/' + z); else n++; }
  const zi = q.strip.half + 45 / q.tr; near(R.olsAt(0, zi - 0.01, c).find(s => s.id === 'tr').h, 45, 0.02, 'Übergang bis 45'); near(R.olsAt(0, q.ihs.r + 0.01, c).find(s => s.id === 'con').h, 45, 0.02, 'Kegel ab 45'); }
// Hindernis
let a = R.assess({ x: 1610, z: 0, h: 4 }, B, 0); ok(a.kind === 'ok' && a.g.id === 'app', 'Lastwagen auf der Strasse'); near(a.g.h, 5, 1e-6, 'Lastwagen'); a = R.assess({ x: 1510, z: 0, h: 4 }, B, 0); ok(a.kind === 'bad' && /RESA/.test(a.verdict), 'Lastwagen in der RESA'); ok(R.assess({ x: 1500, z: 100, h: 1 }, B, 0).kind === 'ok', 'neben der RESA');
ok(R.assess({ x: 0, z: 5000, h: 120 }, B, 0).kind === 'warn', 'Kegel: Studie'); ok(R.assess({ x: 0, z: 250, h: 30 }, B, 0).kind === 'bad', 'Übergang: verboten'); ok(R.assess({ x: 0, z: 9000, h: 160 }, B, 0).kind === 'warn' && R.assess({ x: 0, z: 9000, h: 100 }, B, 0).kind === 'ok', 'aussen 150 m');
// Fahrten
for (const kt of [20, 30, 40, 50, 60, 70, 80]) for (const e of [false, true]) { const F = R.fly('over', { kt, emas: e }); near(-F.last.x - R.EH, R.stopDist(kt, e), 4, 'Überrollen ' + kt + e); }
ok(R.overResult(50, false, 240, B).zone === 'resa' && R.overResult(50, false, 60, B).zone === 'beyond' && R.overResult(70, true, 90, B).zone === 'resa', 'Bilanz');
let F = R.fly('veer'); console.log('Abkommen: seitlich', F.last.z.toFixed(0), 'm, x', F.last.x.toFixed(0)); ok(F.last.z > 40 && F.last.z < 72, 'im planierten Teil');
F = R.fly('app'); console.log('Landung bis x', F.last.x.toFixed(0), F.end.toFixed(0) + ' s'); ok(F.last.x > -1000 && F.last.x < 300, 'Landung'); ok(F.P.every(p => { if (p.h < 1 || p.x < 1360) return true; const L = R.olsAt(p.x, 0, B).find(s => s.id === 'app'); return p.h > L.h; }), 'Anflug über der Fläche');
F = R.fly('balk'); { const q = F.P.filter(p => p.x < -500).map(p => p.h - (at(p.x, 0, 'balk', B, true) || 0)); ok(Math.min(...q) > 5, 'Durchstarten über der Fläche ' + Math.min(...q)); }
F = R.fly('to'); { const q = F.P.filter(p => p.x < -1360).map(p => p.h - at(p.x, 0, 'toc')); console.log('Start: kleinster Abstand zur Abflugfläche', Math.min(...q).toFixed(0)); ok(Math.min(...q) > 5, 'Start'); }
F = R.fly('under'); ok(F.P.some(p => p.ph === 'edge') && F.last.x > -1200, 'Untersch.'); for (const k of ['app', 'balk', 'over', 'under', 'veer', 'to', 'hold', 'park']) { const G = R.fly(k); ok(G.P.every(p => ['x', 'z', 'h', 'v', 'hdg', 'pit'].every(f => Number.isFinite(p[f]))), 'Zahlen ' + k); }
// Fragen: vier verschiedene Antworten, genau eine richtig
const r = R.rng(5); for (const t of [null, 'code', 'area', 'ols', 'ofz', 'obst']) for (let i = 0; i < 300; i++) { const q = R.makeQuestion(r, t, null); ok(q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.why, 'Frage ' + q.q + JSON.stringify(q.a)); if (t) ok(q.type === t, 'Thema'); }
console.log(n + ' Prüfungen, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
