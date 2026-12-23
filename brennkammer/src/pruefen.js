// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node brennkammer/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } }, near = (a, b, d) => Math.abs(a - b) <= d;
// Betriebspunkte
{ const to = R.state({}), id = R.state({ pw: 7 }), le = R.state({ dome: 'lean' }); check('Zahlen', Object.values(to).filter(v => typeof v === 'number').every(Number.isFinite)); check('Anteile der Luft ergeben 100 %', ['rich', 'lean'].every(d => near(Object.values(R.SHARE[d]).reduce((a, b) => a + b), 1, 1e-9)));
  check('Flammenzone 1800 bis 2000 °C', to.TP - 273 > 1800 && to.TP - 273 < 2000, to.TP); check('vor der Turbine rund 1300 °C', near(to.T4 - 273, 1310, 30), to.T4); check('an der Düse rund 1200 °C', near(to.TS - 273, 1200, 40), to.TS); check('Flammenzone nahe 15:1', near(1 / (to.phiP * R.FST), 15, 2), 1 / (to.phiP * R.FST));
  check('Leerlauf magerer', id.afr > 1.5 * to.afr && id.afr < 130); check('NOx am Start höher, CO im Leerlauf höher', to.nox > 4 * id.nox && id.co > 8 * to.co); check('magere Kammer: halbes NOx, kühlere Flamme', near(le.nox / to.nox, 0.5, 0.05) && le.TP < to.TP); check('fast alles verbrannt', to.eta > 0.995); }
for (let pw = 7; pw <= 100; pw += 3) { const s = R.state({ pw }); check('stabil am Boden bei ' + pw, !s.out && s.ph - s.lim.lo > 0.08, s.ph - s.lim.lo); let q = 1e9; for (let x = 5; x <= 7.2; x += 0.2) { const t = R.along(s, x).T; check('Beimischung kühlt', t <= q + 1e-6); q = t; } }
// Grenzen der Flamme
for (const [n, o, w] of [['Hebel zu schnell', { fu: 0.3 }, 'weak'], ['mit Regelung', { fu: 0.5 }, ''], ['wenig Treibstoff', { fu: 0.4 }, ''], ['viel zu viel', { fu: 3.1 }, 'rich'], ['Reiseflug', { pw: 80, alt: 35000 }, ''], ['Leerlauf oben', { pw: 7, alt: 35000 }, ''], ['Leerlauf oben, ein Viertel weniger', { pw: 7, alt: 35000, fu: 0.75 }, 'weak'], ['Regen im Leerlauf', { pw: 7, alt: 10000, wet: 1 }, 'weak'], ['Regen mit mehr Schub', { pw: 60, alt: 10000, wet: 1 }, '']]) check(n, R.state(o).out === w, R.state(o).out);
for (let L = 0; L < 1; L += 0.05) check('Schleife wird enger', R.limits(L + 0.05).hi - R.limits(L + 0.05).lo < R.limits(L).hi - R.limits(L).lo);
// Wand
{ const w = o => R.wallMax(o).max; check('ohne Kühlung schmilzt die Wand', w({ mode: 'none' }) > R.MELT); check('Film hält', w({ mode: 'film' }) < R.LIMIT); check('feine Löcher kühler', w({ mode: 'eff' }) < w({ mode: 'film' })); for (const mode of ['film', 'eff']) check('Keramik 50 bis 100 °C', near(w({ mode }) - w({ mode, coat: true }), 75, 25)); check('verstopft: Loch', w({ mode: 'film', block: true }) > R.MELT); }
// Einspritzdüsen
{ check('ein Drittel Fluss, ein Neuntel Druck', near(R.noz('sim', 100).dp / R.noz('sim', 33.33).dp, 9, 0.1)); check('ein Loch: grosse Tropfen bei wenig Fluss', !R.noz('sim', 12).ok && R.noz('sim', 100).ok); for (const t of ['dup', 'air']) for (const q of [12, 20, 33, 50, 100]) check(t + ' fein bei ' + q, R.noz(t, q).ok); }
// Ring
{ const go = (ign, fuel) => { const r = R.ring(); let t = 0; while (t < 30 && r.lit.some(x => x < 0.95)) { R.ringStep(r, { fuel, ign }, 0.02); t += 0.02; } return t; }; check('zwei Zündkerzen schneller als eine', go(2, true) < go(1, true)); check('eine genügt', go(1, true) < 10); check('ohne Zündung dunkel', go(0, true) >= 30); const s = R.state({}), a = R.pattern(s, -1, 0), b = R.pattern(s, 4, 0.35); check('schlechte Düse: heisse Stelle, Mittel fast gleich', b.max > a.max + 200 && b.mean < a.mean + 30); }

// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = read('60-lektionen.js'), st = read('70-start.js'), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8'), LE = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(x => x.t);
const VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('function buildViews')) + 'return VIEWS;')(), names = {}, keys = new Set([...st.slice(st.indexOf('function act('), st.indexOf('function isActive')).matchAll(/k === '(\w+)'/g)].map(x => x[1])); for (const x of st.matchAll(/L0\('(\w+)', \[[^\]]*\], '([^']+)'/g)) (names[x[1]] = names[x[1]] || []).push(x[2].toLowerCase());
const TABS = ['lessons', 'cha', 'wal', 'fue', 'typ']; check('26 Lektionen', LE.length === 26, LE.length);
for (const x of LE) {
  check(x.t + ': vollständig', x.b && x.x && x.acts.length && x.q.a.length === 4 && x.q.c >= 0 && x.q.c < 4 && x.q.why); check(x.t + ': Watch beginnt mit einem Absatz', x.b.startsWith('<p>')); check(x.t + ': Antworten verschieden', new Set(x.q.a).size === 4); const md = x.set.mode; check(x.t + ': Ansicht', VIEWS[md].some(v => v[0] === x.set.view), x.set.view);
  for (const q of x.labels) check(x.t + ': Schild ' + q, names[md].some(y => y.startsWith(q.toLowerCase())));
  for (const [c] of x.acts) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); check(x.t + ': Knopf ' + c, keys.has(k)); if (k === 'view') check(x.t + ': Ansicht ' + v, VIEWS[md].some(y => y[0] === v)); if (k === 'tab') check(x.t + ': Reiter ' + v, TABS.includes(v)); }
}
for (const x of page.matchAll(/data-act="(\w+):/g)) check('Menüknopf ' + x[1], keys.has(x[1]));
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
