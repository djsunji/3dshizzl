// Prüft den Rechenkern (js/05-rechnen.js), die Lektionen und die Zahlen in ihren Texten ohne Browser.
// Aufruf: node polar-grid/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, i) => { if (c) ok++; else { bad++; console.log('FEHLER', n, i === undefined ? '' : i); } }, near = (a, b, d) => Math.abs(a - b) <= d, dA = (a, b) => Math.abs(R.n180(a - b));
// Magnetfeld gegen pygeomag 1.1.0 mit WMM2025, Stand 2026,97: [Ort, Variation, H in nT, Inklination]
for (const [p, d, h, i] of [[[60.3, 24.96], 10.56, 14708, 73.8], [[80, 0], 2.32, 6511, 83.2], [[75, -60], -33.43, 5882, 84.0], [[70, -100], 0.18, 4922, 85.1], [[64, -150], 13.88, 13474, 76.0], [[90, 0], 18.14, 1797, 88.2], [[47.46, 8.55], 3.67, 21540, 63.6], [[-62, 160], 57.53, 8229, -82.7]]) { const f = R.field(p); check('WMM ' + p, near(f.d, d, 0.1) && near(f.h, h, 6) && near(f.i, i, 0.1), [f.d, f.h, f.i]); }
for (const k of ['n', 's']) { const p = R.MAGP[k], h = R.field(p).h; check('Magnetpol ' + k, h < 120, h); for (const [a, b] of [[0.6, 0], [-0.6, 0], [0, 4], [0, -4]]) check('Minimum ' + k, R.field([p[0] + a, p[1] + b]).h > h); }
check('Zonen', R.zone(1999) === 'out' && R.zone(2000) === 'caution' && R.zone(6000) === 'ok' && R.zone(R.field([90, 0]).h) === 'out');
// Regeln für das Gitter, hin und zurück
check('Nord, West plus', R.toGrid(40, [75, -60]) === 100); check('Nord, Ost minus', R.toGrid(40, [75, 60]) === 340); check('Süd, West minus', R.toGrid(200, [-80, -70]) === 130); check('Süd, Ost plus', R.toGrid(200, [-80, 70]) === 270); check('Bezug 60° W', R.toGrid(20, [78, -100], -60) === 60); check('Bezug 90° W', R.toGrid(50, [75, -120], -90) === 80);
for (let la = -88; la <= 88; la += 16) for (let lo = -170; lo <= 180; lo += 35) for (let tt = 0; tt < 360; tt += 45) { check('hin und zurück', dA(R.toTrue(R.toGrid(tt, [la, lo], 30), [la, lo], 30), tt) < 1e-9); if (Math.abs(la) > 60) { const q = R.destOf([la, lo], tt, 1); check('Regel gegen Ebene', dA(R.planeCourse([la, lo], q, Math.sign(la)), R.toGrid(tt, [la, lo])) < 0.3, [la, lo, tt]); } }
// Strecken
for (let h = 2.4; h < 5.9; h += 0.05) { const s = R.stateAt('AY73', h); check('Gitterkurs 345° über den Pol', dA(s.gt, 345) < 0.1, [h, s.gt]); check('rechtweisend 000° oder 180°', Math.min(dA(s.tt, 0), dA(s.tt, 180)) < 0.6, [h, s.tt]); }
check('Pol zwischen 3,6 und 3,75 h', R.stateAt('AY73', 3.6).ll[1] > 0 && R.stateAt('AY73', 3.75).ll[1] < 0); check('AY73 rund 12,5 h', near(R.ROUTES.AY73.T, 12.5, 0.3)); check('QF28 bis 74° S', near(Math.min(...[...Array(200)].map((_, i) => R.stateAt('QF28', i / 15).ll[0])), -74, 0.3));
{ const a = R.stateAt('QF28', 4.1), m = R.stateAt('QF28', 6.6), b = R.stateAt('QF28', 9.1); check('QF28 Text', Math.round(a.tt) === 215 && Math.round(b.tt) === 334 && Math.round(a.ll[1]) === -95 && Math.round(b.ll[1]) === 168, [a.tt, b.tt]); for (let h = 4.1; h < 9.1; h += 0.1) check('QF28 Gitter 118 bis 142', R.stateAt('QF28', h).gt > 117 && R.stateAt('QF28', h).gt < 142.6, R.stateAt('QF28', h).gt); check('Süden', m.ll[0] < -73.5); }
check('Variation Svalbard 13° O, nach dem Pol 140° W', near(R.stateAt('AY73', 2.3).var, 13, 1) && near(R.stateAt('AY73', 3.8).var, -140, 3)); { const g = [70, -45]; check('Grivation Grönland 20° O', near(R.griv(g), 20, 1) && near(R.field(g).d, -25, 1)); }
// Kreisel
const run = o => R.gyroRun(Object.assign({ ref: 'grid', nut: 66, real: 0, fix: 0 }, o)), off = o => Math.abs(run(o).end.off);
check('Erddrehung', near(R.earthRate(90), 15, 1e-9) && near(R.earthRate(30), 7.5, 1e-9) && near(R.earthRate(66), 13.7, 0.05)); check('ohne Korrektur 190 NM rechts', near(run({ nut: null }).end.off, 190, 5)); check('auf rechtweisend 130 NM', near(off({ ref: 'true' }), 130, 6)); check('auf Gitter unter 10 NM', off({}) < 10); check('3°/h: 35 NM', near(off({ real: 3 }), 35, 3));
check('Transport 9°/h', near(run({ ref: 'true' }).sumT / R.ROUTES.YRB.T, 9, 2.6), run({ ref: 'true' }).sumT / R.ROUTES.YRB.T); check('Transport Gitter unter 1°/h', Math.abs(run({}).sumT / R.ROUTES.YRB.T) < 1); check('Kontrollen helfen', off({ real: 3, fix: 30 }) < off({ real: 3, fix: 60 }) && off({ real: 3, fix: 60 }) < off({ real: 3 }));
// Sonne
for (let u = 0; u < 24; u++) check('Sonne am Pol 15° × UTC', dA(R.planeCourse([89.99, R.subSun(true, u)[1] + 180], [89.99, R.subSun(true, u)[1]], 1), R.sunGrid(u)) < 0.01, u);
// Gerade A – B: höchste Breite
check('Gerade 75° N, ±60°: 82,4° N', near(90 - 2 * Math.atan(Math.tan(7.5 * R.RAD) * 0.5) / R.RAD, 82.5, 0.1));
// Aufgaben
let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 1400; i++) { const t = R.QTYPES[i % 7], q = R.makeQuestion(rnd, t); check('Aufgabe ' + t, q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && !/NaN|undefined|360°/.test(q.q + q.a + q.why), q); if (/grid|south|datum/.test(t)) check('Lösung ' + t, q.a[q.c] === R.p3(R.toGrid(q.tt, q.ll, q.lon0)), q); if (t === 'true') check('Lösung true', q.a[q.c] === R.p3(q.tt), q); }
// Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(l => l.t), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
check('18 Lektionen', L.length === 18, L.length); check('Titel eindeutig', new Set(L.map(l => l.t)).size === L.length);
for (const l of L) { check(l.t + ': vollständig', l.s && l.set && l.b && l.acts.length && l.x && l.q.why); check(l.t + ': vier verschiedene Antworten', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0); for (const a of l.acts) { const [k, v] = a[0].split(':'); check(l.t + ': Knopf ' + a[0], /^(view|tab|at|run|pos|chart|route|map|lon0|nut|ref|fix|real|season)$/.test(k) && v !== undefined); if (k === 'tab') check('Reiter ' + v, page.includes('data-tab="' + v + '"')); } check(l.t + ': kein ß', !/ß/.test(l.b)); }
console.log(ok + ' Prüfungen gut' + (bad ? ', ' + bad + ' FEHLER' : '')); process.exit(bad ? 1 : 0);
