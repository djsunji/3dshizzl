// Prüft die Rechnungen und die Lektionen ohne Browser. Aufruf: node runway-debris/src/pruefen.js
const fs = require('fs'), path = require('path'), FOD = require('./js/05-fod.js'); let n = 0, bad = 0;
const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b}`);
/* Startlauf gegen die Angaben im Unfallbericht */
near(FOD.pos(FOD.HIT), 1722, 0.5, 'Ort des Streifens'); near(FOD.run(FOD.HIT).v, 175, 0.1, 'Fahrt am Streifen'); near(FOD.run(32.7).v, 150, 0.1, 'V1'); near(FOD.pos(40.9), 1885, 8, 'erster Russ'); near(FOD.pos(40), 1800, 8, 'Tankstück'); near(FOD.pos(51), 2900, 10, 'Abheben'); near(FOD.pos(43.1), 2090, 12, 'Bugräder heben ab');
for (let t = 0; t < 60; t += 0.25) { const a = FOD.run(t), b = FOD.run(t + 0.25); ok(b.x > a.x, 'vorwärts bei ' + t); ok(b.v >= a.v - 1e-9, 'Fahrt wächst bei ' + t); ok(b.h >= a.h, 'Höhe bei ' + t); ok(Math.abs(a.z) < 22.5, 'auf der Piste bei ' + t); }
/* Reifen */
for (const o of FOD.KINDS) for (const kt of [60, 100, 140, 175]) { const a = FOD.strike(o, kt, 'old'), b = FOD.strike(o, kt, 'new'); ok(b.E <= a.E, o + ' neuer Reifen'); ok(a.sev !== 'burst' || a.kg === 4.5, o + ' Stück'); ok(kt > 60 || a.sev !== 'burst', o + ' bei 60 kt'); }
ok(FOD.strike('strip', 175, 'old').sev === 'burst' && FOD.strike('strip', 60, 'old').sev === 'cut', 'Streifen'); ok(FOD.strike('wrench', 175, 'old').sev === 'cut', 'Schlüssel'); near(FOD.strike('strip', 175, 'old').E, 45, 1, 'Energie'); near(FOD.strike('strip', 175, 'old').car, 28, 0.6, 'Autovergleich'); ok(FOD.strike('strip', 115, 'old').sev === 'cut' && FOD.strike('strip', 125, 'old').sev === 'burst', 'Grenze um 120 kt');
{ const q = FOD.frag(94.5, 1, [2, 2.5, 0]); near(q.vf, 140.8, 0.5, 'Tempo des Stücks'); ok(q.tr > 0 && q.ti > q.tr && q.ti < 0.1, 'Ablauf des Stücks'); }
/* Sog */
for (const o of FOD.KINDS) { ok(FOD.PWR.idle.r * FOD.lift[o] < FOD.PWR.taxi.r * FOD.lift[o], o); ok(FOD.EDM[o].length === 3, o + ' Schaden'); } ok(FOD.suck('bolt', 'toga', 3) && !FOD.suck('bolt', 'taxi', 3) && !FOD.suck('bolt', 'idle', 3), 'Bolzen, 3 m'); near(FOD.PWR.toga.r * FOD.lift.bolt, 4.9, 0.1, 'Reichweite Bolzen');
/* Suche */
for (let s = 1; s <= 40; s++) for (const dark of [false, true]) { const F = (m, kmh, pass) => FOD.find({ m, kmh, pass, dark, seed: s }), a = F('car', 90, 1), b = F('car', 50, 1), c = F('car', 50, 2), r = F('radar', 50, 1), k = F('cam', 50, 1); ok(a.n <= b.n, s + ' langsamer findet mehr'); ok(r.closed === 0 && k.closed === 0 && b.closed > 0, s + ' Sperrzeit'); ok(b.late === null, s + ' eine Fahrt verpasst den neuen Streifen'); ok(r.late !== null && r.late - 75 <= FOD.SCAN, s + ' Radar findet ihn'); for (const R of [a, b, c, r, k]) for (const o of R.L) ok(o.at === null || o.at >= o.t0 && o.at <= R.T, s + ' Zeit'); }
{ let one = 0, two = 0; for (let s = 1; s <= 40; s++) { one += FOD.find({ m: 'car', kmh: 50, pass: 1, seed: s }).n; two += FOD.find({ m: 'car', kmh: 50, pass: 2, seed: s }).n; } ok(two > one * 1.2, 'zwei Fahrten im Mittel besser: ' + one / 40 + ' / ' + two / 40); }
{ const v = (k, p) => FOD.find({ m: 'car', kmh: k, pass: p, seed: 5 }).n; ok(v(90, 1) <= 7 && v(90, 1) >= 5 && v(50, 1) > v(90, 1) && v(50, 2) >= 11, 'Lektion «Slower and twice»: ' + [v(90, 1), v(50, 1), v(50, 2)]); }
/* Räumen */
ok(!FOD.takes('mag', 'strip') && !FOD.takes('mag', 'cap') && !FOD.takes('mag', 'wire') && FOD.takes('mag', 'bolt') && FOD.takes('mag', 'wrench'), 'Magnet'); ok(FOD.clean('hand').n === 8 && FOD.clean('swp').n === 7 && !FOD.takes('swp', 'rubber'), 'Hand und Kehrmaschine');
/* Übung */
for (const c of FOD.CASE) { ok(c.a.length === 3 && c.no.length === 3 && c.no[c.c] === '' && c.no.filter(x => x).length === 2 && c.w && FOD.OBJ[c.o], c.id); }
/* Lektionen */
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('let LES')) + '; return LESSONS;')().filter(l => !l.g), st = fs.readFileSync(path.join(__dirname, 'js', '70-start.js'), 'utf8'), VI = {}; for (const m of st.match(/const VIEWS = .*/)[0].matchAll(/\['(\w+)', '[^']*', '[^']*', '(\w+)'\]/g)) VI[m[1]] = m[2];
ok(L.length === 22, '22 Lektionen');
const KEY = { o: v => FOD.OBJ[v], eo: v => FOD.OBJ[v], kt: v => +v > 0, ty: v => /^(old|new)$/.test(v), p: v => FOD.PWR[v], d: v => +v > 0, m: v => FOD.METH[v], kmh: v => +v > 0, pass: v => /^[12]$/.test(v), tool: v => FOD.TOOL[v], view: v => VI[v], t: v => +v >= 0, case: v => v === 'next' || FOD.CASE.some(c => c.id === v), tab: v => v === 'decide' };
L.forEach((l, i) => { const w = `${i + 1} ${l.t}`; ok(l.s && l.b && l.x && l.set && l.labels, w); ok(l.acts.length >= 2 && l.acts.length <= 4, w + ' Knöpfe'); ok(l.q && l.q.a.length === 4 && l.q.a[l.q.c] && l.q.why && new Set(l.q.a).size === 4, w + ' Frage'); if (l.set.mode !== 'case') ok(VI[l.set.view] === l.set.mode, w + ' Ansicht'); for (const [c, n] of l.acts) { ok(n, w); for (const p of c.split('|')) { const [k, v] = p.split(':'); ok(KEY[k] && KEY[k](v), w + ' ' + p); } } ok(!/—/.test(l.b + l.x), w + ' Gedankenstrich'); });
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
