// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node engine-oil/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } }, near = (a, b, d) => Math.abs(a - b) <= d;
// Zähigkeit: Datenblatt Mobil Jet Oil II
for (const [t, v] of [[-40, 11000], [40, 27.6], [100, 5.1]]) check('Zähigkeit bei ' + t, near(R.visc(t) / v, 1, 0.01), R.visc(t));
for (let t = -40; t < 200; t += 5) { check('wärmer ist dünner', R.visc(t + 5) < R.visc(t), t); check('Film wird dünner', R.film(t + 5, 100) < R.film(t, 100), t); }
check('rund 2000-mal dicker', near(R.visc(-40) / R.visc(100), 2150, 200)); check('Film trennt bei 100 °C', R.touch(100, 100) === 'full'); check('heiss oder langsam berührt Metall', R.touch(200, 100) !== 'full' && R.touch(100, 8) !== 'full');
// Kugel und Welle
{ const s = R.ball('steel', 100), c = R.ball('cer', 100); check('Stahlkugel 21 g, rund 130 kg', near(s.m * 1000, 21, 0.6) && near(s.kg, 130, 3), s.kg); check('Keramik rund 53 kg', near(c.kg, 53, 1.5), c.kg); check('doppelt so schnell, vierfache Kraft', near(s.N / R.ball('steel', 50).N, 4, 1e-6)); check('Welle wächst rund 6 mm bei 400 °C', near(R.grow(400), 6.2, 0.2)); }
// Ohne Öl
{ const a = R.dry(0), b = R.dry(R.SEIZE); check('Start mit vollem Spiel', a.clear === 100 && !a.stuck); check('fest ohne Spiel', b.stuck && b.clear < 5, b.clear); check('nach 14 s noch nicht fest', !R.dry(14).stuck && R.dry(14).clear > 40); }
// Quetschöl
{ check('Öl dämpft die schlimmste Drehzahl', R.orbit(62, false).F > 4 * R.orbit(62, true).F); let m = 0, at = 0; for (let n = 10; n <= 120; n++) if (R.orbit(n, false).F > m) { m = R.orbit(n, false).F; at = n; } check('am stärksten bei 62 %', near(at, 62, 1), at); }
// Lagerkammer
for (let n = 60; n <= 100; n += 2) { check('gesund: Luft strömt hinein bei ' + n, R.sump('ok', n).d > 10 && !R.sump('ok', n).leak); check('zu: Öl läuft hinaus bei ' + n, R.sump('vent', n).leak > 0); check('überflutet', R.sump('flood', n).leak > 0); check('verschlissen: Kammer mit mehr Druck', R.sump('worn', n).in > R.sump('ok', n).in); }
check('ohne Hilfsluft leckt es nur unten', R.sump('weak', 62).leak > 0 && !R.sump('weak', 80).leak && !R.sump('weak', 100).leak);
// Tank, Kühler, Verbrauch
for (const n of [60, 80, 100]) { const c = R.heat('cold', n), h = R.heat('hot', n); check('Lager gleich kühl', c.feed === h.feed); check('heisser Tank heisser', h.tank > c.tank + 30); check('unter 155 °C', h.back < 155, h.back); }
check('Leck: 3,4 Stunden', near(R.until('leak'), 3.39, 0.02)); check('normal über 80 Stunden', R.until('ok') > 80); check('nie negativ', R.left('leak', 12) === 0);
// Verschleiss: Labor vor Magnet vor Cockpit
{ const f = k => { for (let h = 0; h <= 200; h++) if (R.wear(h)[k]) return h; }; check('Reihenfolge', f('lab') < f('mag') && f('mag') < f('gau')); for (let h = 0; h < 200; h += 5) check('nur schlimmer', R.wear(h + 5).fe >= R.wear(h).fe && R.wear(h + 5).chips >= R.wear(h).chips && R.wear(h + 5).vib >= R.wear(h).vib); }
// Eastern 855
{ const st = m => R.e855(m).e.map(e => e.st).join(); check('Start', st(5) === 'runs,runs,runs'); check('09:15', R.clock(19) === '09:15' && st(19) === 'runs,low oil,runs', st(19)); check('09:23 alles auf null', R.clock(27) === '09:23' && R.e855(27).e.every(e => e.q === 0)); check('09:29', st(33) === 'low oil,shut down,failed', st(33)); check('09:34 Gleitflug', R.clock(38) === '09:34' && R.e855(38).n === 0); check('09:39 eins läuft', st(43) === 'failed,restarted,failed', st(43)); check('Landung 09:46', R.clock(50) === '09:46' && R.e855(50).alt === 0); check('4000 ft beim Neustart', near(R.e855(42.3).alt, 4000, 50)); }

// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = read('60-lektionen.js'), st = read('70-start.js'), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8'), LE = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(x => x.t);
const VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('function buildViews')) + 'return VIEWS;')(), keys = new Set([...st.slice(st.indexOf('function act('), st.indexOf('function isActive')).matchAll(/k === '(\w+)'/g)].map(x => x[1])), names = {};
for (const x of st.matchAll(/L0\('(\w+)', \[([^\]]*)\], '([^']+)'/g)) (names[x[1]] = names[x[1]] || []).push([x[3], x[2]]); names.e855.push(['Engine 1', ''], ['Engine 2', ''], ['Engine 3', '']);
const DRAW = new Set([...st.slice(st.indexOf('const DRAW'), st.indexOf('const chart =')).matchAll(/(\w+): \[draw/g)].map(x => x[1])), TABS = ['lessons', 'eng', 'brg', 'sum', 'chk']; check('29 Lektionen', LE.length === 29, LE.length);
for (const x of LE) {
  check(x.t + ': vollständig', x.b && x.x && x.acts.length && x.q.a.length === 4 && x.q.c >= 0 && x.q.c < 4 && x.q.why); check(x.t + ': Watch beginnt mit einem Absatz', x.b.startsWith('<p>')); check(x.t + ': Antworten verschieden', new Set(x.q.a).size === 4); const md = x.set.mode; check(x.t + ': Ansicht', VIEWS[md].some(v => v[0] === x.set.view), x.set.view);
  for (const q of x.labels) check(x.t + ': Schild ' + q, names[md].some(y => y[0] === q)); check(x.t + ': Diagramm', !x.set.ch || DRAW.has(x.set.ch)); for (const c of x.b.matchAll(/data-ch="(\w+)"/g)) check(x.t + ': Diagramm im Text', c[1] === x.set.ch, c[1]);
  for (const [c] of x.acts) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); check(x.t + ': Knopf ' + c, keys.has(k)); if (k === 'view') check(x.t + ': Ansicht ' + v, VIEWS[md].some(y => y[0] === v)); if (k === 'tab') check(x.t + ': Reiter ' + v, TABS.includes(v)); }
}
for (const x of page.matchAll(/data-act="(\w+):/g)) check('Menüknopf ' + x[1], keys.has(x[1]));
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
