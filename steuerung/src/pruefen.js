// Prüft die Rechnungen und die Lektionen ohne Browser. Aufruf: node steuerung/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (t, c) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, e) => Math.abs(a - b) <= e;
// Handkraft und Ruderausgleich
const P = (kind, o) => R.stick(Object.assign({ kind, kt: 100, e: 10, back: 0.14, tab: 0 }, o)).P, plain = P('plain');
ok('doppelte Fahrt, vierfache Kraft', near(P('plain', { kt: 200 }) / plain, 4, 0.01)); ok('Drücken kehrt die Kraft um', near(P('plain', { e: -10 }), -plain, 0.5)); ok('mehr Ausschlag, mehr Kraft', P('plain', { e: 15 }) > P('plain', { e: 5 }));
for (const k of ['horn', 'inset', 'internal', 'balance', 'servo', 'spring', 'power']) ok(k + ' macht leichter', P(k) > 0 && P(k) < plain); ok('Gegenausgleich macht schwerer', P('anti') > plain); ok('Scharnier zu weit hinten: Kraft falsch herum', P('inset', { back: 0.28 }) < 0);
ok('Federruder hilft mit der Fahrt mehr', P('spring', { kt: 140 }) / P('plain', { kt: 140 }) < P('spring', { kt: 60 }) / P('plain', { kt: 60 })); ok('getrimmt: keine Kraft', near(P('trim', { trim: R.trimFor(10, R.coef('trim')) }), 0, 0.5)); ok('Trimmklappe nach unten für Nase hoch', R.trimFor(10, R.coef('trim')) > 0); ok('zu weit getrimmt', P('trim', { trim: 18 }) < 0);
ok('Cessna langsam getrimmt', Math.abs(R.c172P(0.35, 0.78, 80)) < 3); ok('Cessna schnell getrimmt', Math.abs(R.c172P(-0.2, -0.44, 115)) < 3); ok('Cessna ungetrimmt: ziehen', R.c172P(0.35, 0, 80) > 50);
// Negatives Wendemoment und Rollen
ok('Nase schwenkt weg vom Rollen', R.adverse('equal', 1, 80) < 0 && R.adverse('equal', -1, 80) > 0); ok('Differenzierung hilft, Frise mehr', Math.abs(R.adverse('frise', 1, 80)) < Math.abs(R.adverse('diff', 1, 80)) && Math.abs(R.adverse('diff', 1, 80)) < Math.abs(R.adverse('equal', 1, 80))); ok('langsam stärker', Math.abs(R.adverse('equal', 1, 65)) > Math.abs(R.adverse('equal', 1, 110)));
{ const s = { ph: 0, p: 0, ps: 0, r: 0, th: 0, hd: 0 }; for (let i = 0; i < 30; i++) R.c172Step(s, { a: 1, e: 0, r: 0, kt: 80, type: 'equal' }, 1 / 30); ok('rollt nach rechts, Nase zuerst links', s.ph > 0 && s.ps < 0); }
{ const s = { ph: 0, p: 0, ps: 0, r: 0, th: 0, hd: 0 }; for (let i = 0; i < 45; i++) R.c172Step(s, { a: 0, e: 0, r: 1, kt: 80, type: 'diff' }, 1 / 30); ok('Seitenruder: gieren, dann rollen in dieselbe Richtung', s.ps > 0 && s.ph > 0); }
// Querruderumkehr
const J = (kt, o) => R.roll747(Object.assign({ kt, a: 1, lock: 'off', spo: false, inn: false }, o)); ok('200 kt richtig herum', J(200).p > 0); ok('Umkehrgeschwindigkeit 400 kt', near(J(400).p, 0, 0.01)); ok('darüber falsch herum', J(450).p < 0);
ok('aussen gesperrt über 240 kt', J(300, { lock: 'auto' }).locked && !J(200, { lock: 'auto' }).locked); ok('innen und Spoiler rollen richtig', J(340, { lock: 'auto', spo: true, inn: true }).p > J(340, { lock: 'auto', inn: true }).p);
// Divergenz und Flattern
ok('Verdrehung wächst', R.divTwist(120) < R.divTwist(300) && R.divTwist(300) < R.divTwist(380) && R.divTwist(380) < R.divTwist(410));
const W = (stiff, cg) => R.vFlutter(R.wingPar({ stiff, cg }), 900), A = o => R.vFlutter(R.ailPar(Object.assign({ bal: 1 }, o)), 320);
ok('halbe Steifigkeit: 400 bis 480 kt', W(0.5, 0) > 400 && W(0.5, 0) < 480); ok('volle Steifigkeit höher', W(1, 0) > W(0.5, 0) + 100); ok('Masse hinten senkt, vorn hebt', W(0.5, 0.1) < W(0.5, 0) && W(0.5, -0.1) > W(0.5, 0));
ok('ohne Gewichte flattert es bei 140 kt', A({ bal: 0 }) < 140); ok('halbe Gewichte dazwischen', A({ bal: 0.5 }) > A({ bal: 0 }) && A({ bal: 0.5 }) < 140); ok('voll ausgeglichen: kein Flattern', A({}) === Infinity); ok('Spiel holt es zurück', A({ play: true }) > 150 && A({ play: true }) < 190); ok('Eis holt es zurück', A({ ice: true }) <= 150);
for (const [t, p, lim, V0, V1] of [['Flügel', R.wingPar({ stiff: 0.5, cg: 0 }), { y: 1, a: 0.1 }, 300, 500], ['Querruder', R.ailPar({ bal: 0 }), { y: 1, a: 0.3 }, 90, 140]]) { const run = V => { const s = { y: 0.02, v: 0, a: 0, w: 0 }; let m = 0; for (let i = 0; i < 1200; i++) { R.fStep(s, p, V, 1 / 60, lim, 0); if (i > 900) m = Math.max(m, Math.abs(s.y)); } return m; }; ok(t + ': klingt ab', run(V0) < 0.01); ok(t + ': wächst und bleibt begrenzt', run(V1) > 0.02 && run(V1) < 3); }
// Lektionen: Fragen, Knöpfe, Platzhalter
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('const lessonItems')) + 'return LESSONS;')().filter(l => !l.g), start = fs.readFileSync(path.join(__dirname, 'js', '70-start.js'), 'utf8');
const val = src.slice(src.indexOf('function lesVal'), src.indexOf('function lesAfter')), keys = [...val.matchAll(/case '(\w+)':/g)].map(m => m[1]), labels = [...start.matchAll(/^label\('([^']+)'/gm)].map(m => m[1]);
const ACT = ['tab', 'view', 'kind', 'back', 'ta', 'tabz', 'demo', 'type', 'ct', 'tail', 'lock', 'kick', 'cf', 'ckt', 'kt', 'el', 'jkt', 'wkt', 'fkt', 'dkt', 'bal', 'stiff', 'cg', 'co', 'spo', 'inn'];
ok('Anzahl Lektionen', L.length === 24);
for (const l of L) { ok(l.t + ': Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.x); ok(l.t + ': Knöpfe', l.acts.length >= 3 && l.acts.every(a => ACT.includes(a[0].split(':')[0]))); for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(l.t + ': Wert ' + m[1], keys.includes(m[1])); for (const s of l.labels) ok(l.t + ': Schild ' + s, labels.includes(s)); ok(l.t + ': keine Gedankenstriche', !/—/.test(JSON.stringify(l))); }
console.log(bad ? bad + ' Fehler von ' + n : 'alles gut: ' + n + ' Prüfungen'); process.exit(bad ? 1 : 0);
