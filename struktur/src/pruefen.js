// Prüft die Rechnungen und die Lektionen ohne Browser. Aufruf: node struktur/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (t, c) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, e) => Math.abs(a - b) <= e;
const b = o => R.root(R.bending(Object.assign({ n: 1, zfm: 75.6, fuel: 21.4 }, o))) / R.rootLimit, tip = o => R.deflect(R.bending(Object.assign({ n: 1, zfm: 75.6, fuel: 21.4 }, o))).pop();
ok('sichere Last bei 2,5 g', near(b({ n: 2.5 }), 1, 0.001)); ok('Bruchlast 1,5-fach', near(b({ n: 3.75 }), 1.5, 0.002)); ok('−1 g kehrt das Moment um', near(b({ n: -1 }), -0.4, 0.01));
ok('gleiche Masse ohne Flügeltreibstoff biegt mehr', b({ n: 2.5, zfm: 97, fuel: 0 }) > 1.05); ok('MZFM bleibt unter der Grenze', b({ n: 2.5, fuel: 0 }) <= 1); ok('Boden: Spitze hängt', tip({ ground: true }) < 0); ok('Spitze 1 g', near(tip({}), 1.2, 0.01));
for (const m of [75.6, 85, 97]) ok('Moment an der Wurzel am grössten ' + m, (M => R.S0.every((s, i) => s < R.ROOT || M[i] <= R.root(M) + 1e-6))(R.bending({ n: 1, zfm: m, fuel: 0 })));
ok('n für schwere Flugzeuge', R.nLimit(97000) === 2.5); ok('n für leichte Flugzeuge', near(R.nLimit(1000), 3.8, 0.01));
{ let mx = -9, mn = 9; for (let t = 0; t < 60; t += 0.02) { const g = R.gust(t); mx = Math.max(mx, g); mn = Math.min(mn, g); } ok('Böen unter der sicheren Last', mx < 2 && mn > 0); }
ok('Umfang = 2 × längs', near(R.hoop(8.1), 2 * R.longi(8.1), 1e-9)); ok('Umfangsspannung rund 92 MPa', near(R.hoop(8.1), 92, 1));
ok('Flug: Druck am Boden null', R.flight(0).dp === 0 && R.flight(120).dp === 0); ok('Flug: Reise 8,1 psi', near(R.flight(60).dp, 8.1, 0.01));
{ let p = 0; const nc = R.nOf(R.aCrit(8.1), 8.1); for (let i = 0; i <= 100; i++) { const a = R.aOf(nc * i / 100, 8.1); ok('Riss wächst', a >= p); p = a; } ok('zweite Hälfte wächst schneller', R.aOf(nc * 0.98, 8.1) - R.aOf(nc / 2, 8.1) > 5 * (R.aOf(nc / 2, 8.1) - R.A0)); ok('kritisch knapp unter einem Spantfeld', 2 * R.aCrit(8.1) < R.BAY && 2 * R.aCrit(8.1) > 0.8 * R.BAY); }
ok('weniger Druck, längeres Leben', R.plan(7, 'visual').nc > 1.4 * R.plan(8.1, 'visual').nc); ok('Wirbelstrom früher', R.plan(8.1, 'eddy').nd < R.plan(8.1, 'visual').nd); ok('zwei Prüfungen im Fenster', near(R.plan(8.1, 'visual').step * 2, R.plan(8.1, 'visual').win, 1)); ok('viele Risse versagen früher', R.nLink(8.1) < R.nOf(R.aCrit(8.1), 8.1));
ok('Stahl hat eine Dauerfestigkeit', R.snN(350, 'st') === Infinity); ok('Aluminium nicht', R.snN(100, 'al') < Infinity); ok('weniger Spannung, mehr Lastwechsel', R.snN(200, 'al') > 3 * R.snN(250, 'al'));
ok('elastisch: nichts bleibt', R.setOf(0.3) < 1e-9); ok('plastisch: bleibt', R.setOf(5) > 4); ok('Zugfestigkeit bei 13 %', near(R.sigma(13), 470, 0.1));
{ const c = R.concept, D = R.CON; ok('Safe-Life: Wechsel', c(20500).sl.k === 1); ok('Fail-Safe: gebrochen und ersetzt', c(29000).fs.broken && c(33000).fs.fixed); ok('Riss bei Prüfung 2 noch unter 25 mm', c(32000).dt.a * 2000 < 25); ok('bei Prüfung 3 gut sichtbar', c(39900).dt.a * 2000 > 60); ok('repariert', c(D.dtFix).dt.fixed); }
// Lektionen: Fragen, Knöpfe, Platzhalter
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('const lessonItems')) + 'return LESSONS;')().filter(l => !l.g);
const keys = [...src.slice(src.indexOf('function lesVal')).matchAll(/case '(\w+)': return|case '(\w+)': \{/g)].map(m => m[1] || m[2]);
ok('Anzahl Lektionen', L.length === 24);
for (const l of L) { ok(l.t + ': Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.x); ok(l.t + ': Knöpfe', l.acts.length >= 3); for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(l.t + ': Wert ' + m[1], keys.includes(m[1])); ok(l.t + ': keine Gedankenstriche', !/—/.test(l.b + l.x)); }
console.log(bad ? bad + ' Fehler von ' + n : 'alles gut: ' + n + ' Prüfungen'); process.exit(bad ? 1 : 0);
