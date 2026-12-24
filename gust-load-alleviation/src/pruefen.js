// Prüft die Rechnungen, die Zahlen in den Texten und die Lektionen ohne Browser. Aufruf: node gust-load-alleviation/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (t, c, w) => { n++; if (!c) { bad++; console.log('FEHLER:', t, w === undefined ? '' : w); } }, near = (a, b, e) => Math.abs(a - b) <= e;
const D = { t: 210, kt: 280, H: 200, k: 1, flex: true, ext: 0, on: true, ail: true, spo: true, ele: true, sen: 'nose', look: 80, act: 60, gust: 'one', n: 2.5 };
const F = o => R.flight(Object.assign({}, D, o)), off = o => F(Object.assign({ on: false }, o)), P = r => 100 * (1 + r.rel), save = o => 100 * (1 - F(o).dM / off(o).dM), N = r => 1 + r.dn;
const des = o => { const r = R.design(Object.assign({}, D, o)); return 100 * r.max / R.LIMIT; };
// Böe nach 25.341 und Flug ohne System
{ const r = off(); ok('Böe 13 m/s wahr', near(Math.abs(r.U), 13, 0.6), r.U); ok('Winkel um 4°', near(Math.abs(r.U) / R.tas(280) * 180 / Math.PI, 4.1, 0.15)); ok('1,88 g', near(N(r), 1.88, 0.015), N(r)); ok('173 %', near(P(r), 173, 1), P(r)); }
{ const d = v => off({ kt: v }).dn; ok('Mehrlast wächst etwa wie die Fahrt', near(d(330) / d(220), 1.5, 0.25), d(330) / d(220)); let l = 0; for (let v = 200; v <= 330; v += 10) { const p = P(off({ kt: v })); ok('schneller heisst mehr Biegung, ' + v, p > l); l = p; } }
{ const m = t => N(off({ t })); ok('leicht stärker als schwer', m(150) > m(210) && m(210) > m(280)); const h = H => P(off({ H })); ok('kurze Böe schwächer', h(30) < h(100) && h(100) < h(200)); ok('sehr lange nicht viel schlimmer', h(350) < h(200) + 8, [h(200), h(350)]); }
ok('weicher Flügel: beim Abfangen entlastet', P(off({ gust: 'pull', flex: false })) > P(off({ gust: 'pull' })) + 10); ok('in der Böe kein Gewinn', near(P(off({ flex: false })), P(off()), 5));
// System
ok('145 % mit System', near(P(F()), 145, 1), P(F())); ok('Querruder allein mehr als Spoiler allein', save({ spo: false }) > save({ ail: false })); ok('beide am besten', save() > save({ spo: false }));
ok('Lastvielfaches kaum anders', N(off()) - N(F()) < 0.08 && N(F()) < N(off())); { const a = save({ k: -1 }); ok('Abwindböe: weniger Gewinn', a < save() && a > 20, a); ok('Spoiler bleiben zu', Math.max(...F({ k: -1 }).s) < 0.01); }
{ const th = r => r.th, dif = (a, b) => th(a).reduce((s, v, i) => Math.abs(v - th(b)[i]) > Math.abs(s) ? v - th(b)[i] : s, 0), e0 = dif(F({ ele: false }), off()), e1 = dif(F(), off()); ok('ohne Höhenruder Nase bis 0,2° höher', e0 > 0.15 && e0 < 0.27, e0); ok('mit Höhenruder unter 0,1°', Math.abs(e1) < 0.1, e1); }
for (const H of [60, 100, 200, 350]) { const a = save({ H, sen: 'acc' }), b = save({ H }), c = save({ H, sen: 'lidar' }); ok('Beschleunigung < Nase < Laser, ' + H, a < b && b < c, [a, b, c]); }
ok('Laser zu nah', save({ H: 100, sen: 'lidar', look: 30 }) < 25); ok('Laser zu weit', save({ H: 100, sen: 'lidar', look: 200 }) < 40); ok('Laser 80 m', save({ H: 100, sen: 'lidar' }) >= 50);
{ const s = a => save({ act: a }); ok('Stellmotor 15 < 30 < 60', s(15) < s(30) && s(30) < s(60)); ok('über 60°/s nichts mehr', near(s(120), s(60), 1)); }
{ const a = F({ gust: 'pull' }), b = off({ gust: 'pull' }); ok('Abfangen 205 → 168 %', near(P(b), 205, 1) && near(P(a), 168, 1), [P(b), P(a)]); ok('gleiches Lastvielfaches', near(N(a), N(b), 0.01) && near(N(a), 2.5, 0.01)); ok('unter 1,3 g ruhig', Math.max(...F({ gust: 'pull', n: 1.25 }).a) < 0.3); }
{ const a = F({ gust: 'rough', k: 0.6 }), b = off({ gust: 'rough', k: 0.6 }); ok('Turbulenz: Schwingungen 25 % kleiner', near(1 - a.rM / b.rM, 0.25, 0.03)); ok('Schaden etwa ein Fünftel', near(R.damage(a) / R.damage(b), 0.21, 0.03)); }
ok('5,8 % Spannweite: 3 % Widerstand', near(100 * R.drag(0.058), 3, 0.15)); ok('länger ohne System über der Grenze', des({ ext: 0.1, on: false }) > 100); ok('mit System darunter', des({ ext: 0.12 }) < 100);
// Aufgaben: lösbar und nicht geschenkt
ok('Fahrt', P(off({ kt: 310 })) > 167.5 && P(off({ kt: 230 })) <= 167.5); ok('Fühler', save({ sen: 'acc', ail: false }) < 35 && save() >= 35); ok('Laser', save({ H: 100, sen: 'lidar', look: 220 }) < 49.5); ok('Stellmotor', save({ act: 35 }) >= 29.5 && save({ act: 15 }) < 29.5); ok('Spannweite', des({ ext: 0.1 }) <= 92 && des({ ext: 0.1, spo: false }) > 92 && des({ ext: 0.1, on: false }) > 92, [des({ ext: 0.1 }), des({ ext: 0.1, spo: false })]);
// Lektionen: Fragen, Knöpfe, Platzhalter, Schilder
const rd = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = rd('60-lektionen.js'), start = rd('70-start.js'), L = new Function(src.slice(src.indexOf('const HB'), src.indexOf('for (const l of LESSONS)')) + 'return LESSONS;')().filter(l => !l.g);
const keys = [...src.slice(src.indexOf('function lesVal')).matchAll(/case '(\w+)'/g)].map(m => m[1]), v0 = start.indexOf('const VIEWS'), VW = [...start.slice(v0, start.indexOf('\n};', v0)).matchAll(/^ {2}(\w+): \['/gm)].map(m => m[1]);
const K = [...Object.keys(D), 'rate', 'use', 'mass', 'stress', 'lift', 'ghost', 'air', 'sig'];
ok('Anzahl Lektionen', L.length === 22, L.length); ok('Ansichten', VW.length === 8, VW.join());
for (const l of L) { ok(l.t + ': Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.x); ok(l.t + ': Knöpfe', l.acts.length >= 3); for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(l.t + ': Wert ' + m[1], keys.includes(m[1])); ok(l.t + ': kein Gedankenstrich', !/[—–]/.test(JSON.stringify(l))); ok(l.t + ': Ansicht', VW.includes(l.set.view));
  for (const k in l.set) ok(l.t + ': Einstellung ' + k, k === 'view' || K.includes(k)); for (const [c] of l.acts) { const [k, v] = c.split(':'); ok(l.t + ': Knopf ' + c, k === 'view' ? VW.includes(v) : K.includes(k)); } for (const s of l.labels) ok(l.t + ': Schild ' + s, start.includes("label('" + s + "'") || s === 'Tip bends up'); }
console.log(bad ? bad + ' Fehler von ' + n : 'alles gut: ' + n + ' Prüfungen'); process.exit(bad ? 1 : 0);
