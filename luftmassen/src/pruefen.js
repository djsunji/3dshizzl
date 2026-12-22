// Prüft Rechenkern, Fragen und Lektionen ohne Browser. Aufruf: node luftmassen/src/pruefen.js
const fs = require('fs'), path = require('path'), W = require('./js/05-rechnen.js'), Q = require('./js/06-fragen.js');
let ok = 0, bad = 0; const check = (n, c, x) => { if (c) ok++; else { bad++; console.log('FEHLER', n, x === undefined ? '' : x); } }, near = (n, a, b, d) => check(n, Math.abs(a - b) <= d, [a, b]);
/* Karte */
for (const [lon, lat] of [[8.5, 47.4], [-65, 68], [45, 58], [5, 27]]) { const q = W.unproj(...W.proj(lon, lat)); near('Karte hin und zurück', q[0], lon, 1e-6); near('Karte hin und zurück', q[1], lat, 1e-6); }
near('Baffin Island bis Zürich über den Atlantik (km)', W.MASS.mP.len, 5100, 150);
/* Luftmassen: jeder Schritt vernünftig, und der Charakter stimmt */
for (const k in W.MASS) for (const mon of ['jan', 'jul']) { const R = W.run(k, mon); for (const s of R.steps) { check('Zustand ' + k + ' ' + mon, s.T.every(Number.isFinite) && s.vis > 0 && s.td <= s.T[0] + 0.01 && s.top >= s.base && s.top < 13, [s.kind, s.base, s.top, s.vis]); for (let i = 1; i < 20; i++) check('nirgends überadiabatisch', s.T[i - 1] - s.T[i] < 10.5 * (W.Z[i] - W.Z[i - 1]) + 0.6, [k, mon, i, s.T[i - 1], s.T[i]]); } }
const E = (k, m) => W.col(k, m, 1), A = (k, m) => W.col(k, m, 0), mid = (k, m, u) => W.col(k, m, u);
check('mP Januar: von unten geheizt, wärmer am Ende', mid('mP', 'jan', 0.4).dT > 3 && E('mP', 'jan').T[0] - A('mP', 'jan').T[0] > 15); check('mP Januar: Quellwolken wachsen', mid('mP', 'jan', 0.9).top > mid('mP', 'jan', 0.3).top + 2); check('mP: gute Sicht', mid('mP', 'jan', 0.7).vis > 30);
check('mT Januar: von unten gekühlt, Stratus, mässige Sicht', mid('mT', 'jan', 0.6).dT < 0 && mid('mT', 'jan', 0.6).kind === 'st' && mid('mT', 'jan', 0.6).vis < 8); check('mT stabiler als mP', mid('mT', 'jan', 0.85).lapse < mid('mP', 'jan', 0.85).lapse - 3);
check('rP: unten stabil, oben noch steil', W.col('rP', 'jan', 0.95).dT < 0 && W.col('rP', 'jan', 0.6).kind === 'cb'); check('cP Januar kalt und trocken', E('cP', 'jan').T[0] < E('mP', 'jan').T[0] && W.col('cP', 'jan', 0.5).q[0] < W.col('mP', 'jan', 0.9).q[0]);
check('cT Juli heiss, keine Wolken, Dunst', E('cT', 'jul').T[0] > 28 && W.run('cT', 'jul').steps.every(s => s.kind === 'clear') && E('cT', 'jul').vis < 12); check('mA: gute Sicht', mid('mA', 'jan', 0.6).vis > 40);
for (const k in W.MASS) for (const mon of ['jan', 'jul']) for (const s of W.run(k, mon).steps) if (s.kind === 'fog') check('Nebel heisst unter 1 km', s.vis < 1, s.vis);
/* Sicht */
near('Koschmieder: 5 % Kontrast an der Sichtweite', W.contrast(W.vis(0.6) * 0.6), 0.05, 0.001); check('Feuchte lässt Teilchen wachsen', W.grow(0.95, 0.65) > W.grow(0.6, 0.65)); for (let r = 40; r < 99; r++) check('Wachstum steigt immer', W.grow((r + 1) / 100, 0.5) >= W.grow(r / 100, 0.5));
near('senkrecht durch zwei Schichten', W.tau(1500, 0, 1500, 1000, 1, 0.1), 1.05, 1e-9); check('schräg dicker als senkrecht', W.tau(1500, 0, 9000, 1000, 1, 0.1) > 5 * W.tau(1500, 0, 1500, 1000, 1, 0.1)); check('bei gleicher Rate: Schnee vor Niesel vor Regen', W.snowB(1) > W.drizB(1) && W.drizB(1) > W.rainB(1));
/* Meldung */
for (const [m, r] of [[799, 750], [849, 800], [4999, 4900], [5000, 5000], [6999, 6000], [9999, 9000], [10000, 9999], [70, 50]]) check('Stufe ' + m, W.rep(m) === r, W.rep(m));
for (const [v, t] of [[[900, 1200, 3500, 9000, 12000, 10000, 8000, 3000], '8000 0900N'], [[8000, 8000, 8000, 8000, 8000, 8000, 8000, 8000], '8000'], [[12000, 12000, 12000, 1800, 12000, 12000, 12000, 12000], '9999 1800SE'], [[4100, 4100, 4000, 4100, 4100, 4200, 4100, 4100], '4100'], [[6000, 6000, 6000, 6000, 3000, 6000, 6000, 6000], '6000']]) check('METAR ' + t, W.prevailing(v).txt === t, W.prevailing(v).txt);
check('Codes', W.code(3, 1, '') === 'BR' && W.code(0.6, 1, '') === 'FG' && W.code(3, 0.6, '') === 'HZ' && W.code(4, 0.3, 'dust') === 'DU' && W.code(4, 0.5, 'smoke') === 'FU' && W.code(6, 0.99, '') === '');
/* Fragen */
let s = 5; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, seen = {};
for (let i = 0; i < 3000; i++) { const q = Q.makeQ(rnd); seen[q.type] = 1; check('vier verschiedene Antworten', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0 && q.why && q.show.mode, [q.q, q.a]); let m;
  if ((m = q.q.match(/NW is ([\d, ]+) m\./))) { const v = m[1].split(', ').map(Number), a = +q.a[q.c]; check('Nachrechnung vorherrschende Sicht', v.filter(x => x >= a).length >= 4 && v.filter(x => x > a).length < 4, [v, a]); }
  if ((m = q.q.match(/visibility is (\d+) m and you fly at (\d+) kt/))) near('Nachrechnung Flugzeit', +q.a[q.c].match(/\d+/)[0], m[1] / (m[2] * 1852 / 3600), 0.6); }
check('alle Themen', Object.keys(seen).length === 5, seen); check('keine Frage doppelt', new Set(Q.KNOW.map(k => k[1])).size === Q.KNOW.length);
/* Lektionen */
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), cut = src.indexOf('];\n', src.indexOf('LESSONS')) + 2, L = new Function(src.slice(0, cut) + '\nreturn LESSONS;')(), les = L.filter(l => !l.g); check('24 Lektionen in 5 Gruppen', les.length === 24 && L.length - les.length === 5, [les.length, L.length]);
const VIEWS = { map: ['all', 'regions', 'track', 'follow', 'cut', 'arrive'], vis: ['boards', 'side', 'cruise', 'over', 'final', 'short', 'tower', 'sun', 'sector'] }, OK = { view: v => [...VIEWS.map, ...VIEWS.vis].includes(v), mass: v => !!W.MASS[v], mon: v => v === 'jan' || v === 'jul', u: v => v >= 0 && v <= 1, split: v => v > 0 && v < 1, cmp: () => true, cause: v => ['polar', 'tropical', 'haze', 'mist', 'dust', 'smoke', 'rain', 'drizzle', 'snow'].includes(v), rh: v => v >= 40 && v < 100, lid: v => v >= 150 && v <= 3300, kmv: v => v > 0, sun: v => v === 'up' || v === 'down', sec: v => ['lake', 'half', 'low', 'even'].includes(v), tab: v => v === 'sight' };
for (const l of les) { check('vollständig: ' + l.t, l.t && l.s && l.b && l.x && l.acts.length && l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why); check('Ansicht: ' + l.t, VIEWS[l.set.mode].includes(l.set.view), l.set); for (const [c] of l.acts) { const i = c.indexOf(':'); check('Knopf ' + c, OK[c.slice(0, i)] && OK[c.slice(0, i)](c.slice(i + 1))); } }
/* Fertige Seite: frisch gebaut, Bilder da */
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'); for (const f of fs.readdirSync(path.join(__dirname, 'js'))) check('index.html aktuell: ' + f, html.includes(fs.readFileSync(path.join(__dirname, 'js', f), 'utf8').replace(/\n$/, ''))); for (const m of new Set(html.match(/[\w./-]+\.webp/g))) check('Bild ' + m, fs.existsSync(path.join(__dirname, '..', m)));
console.log(ok + ' Prüfungen bestanden' + (bad ? ', ' + bad + ' FEHLER' : '')); process.exit(bad ? 1 : 0);
