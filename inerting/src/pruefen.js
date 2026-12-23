// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node inerting/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } }, near = (a, b, d) => Math.abs(a - b) <= d;
// Zündbereich: 14 CFR 25 Anhang N mit mittlerem Flammpunkt 120 °F
check('untere Grenze am Boden 110 °F', near(R.C2F(R.lfl(0)), 110, 0.01)); check('obere Grenze am Boden 183.5 °F', near(R.C2F(R.ufl(0)), 183.5, 0.01));
for (let h = 0; h < 40000; h += 1000) { check('Grenzen fallen mit der Höhe ' + h, R.lfl(h + 1000) < R.lfl(h) && R.ufl(h + 1000) < R.ufl(h) && R.ufl(h) > R.lfl(h)); check('Sauerstoffgrenze fällt nie ' + h, R.o2Lim(h + 1000) >= R.o2Lim(h)); }
for (const [h, v] of [[0, 12], [10000, 12], [25000, 13.25], [40000, 14.5]]) check('Sauerstoffgrenze ' + h, near(R.o2Lim(h), v, 1e-9), R.o2Lim(h));
// Versuche der Lektionen
for (const [T, h, o, k] of [[50, 0, 20.9, 'burns'], [20, 0, 20.9, 'lean'], [90, 0, 20.9, 'rich'], [35, 0, 20.9, 'lean'], [35, 15000, 20.9, 'burns'], [50, 0, 9, 'inert'], [30, 40000, 14, 'inert'], [55, 5000, 14, 'burns']]) check(`Mischung ${T} °C ${h} ft ${o} %`, R.mix(T, h, o) === k, R.mix(T, h, o));
check('inert: kein Druck', R.peak(50, 0, 9) === 0); check('Boden: Scheibe platzt', R.peak(50, 0, 20.9) > R.STRONG, R.peak(50, 0, 20.9)); check('weniger Sauerstoff, weniger Druck', R.peak(50, 0, 14) < R.peak(50, 0, 20.9));
{ const run = o => { const s = R.newBox(); R.fire(s, o); let p = 0; for (let i = 0; i < 300; i++) { R.boxStep(s, 0.02, o); p = Math.max(p, s.p); } return { s, p }; }; const a = run({ tf: 50, hf: 0, ox: 20.9 }), b = run({ tf: 50, hf: 0, ox: 9 }); check('Explosion öffnet die Scheibe', a.s.open && a.s.front === 1); check('danach ist der Druck weg', a.s.p < 1, a.s.p); check('inert: Scheibe bleibt zu', !b.s.open && b.p === 0); }
// Luftzerleger
{ const a = R.asm(40, 70, 'low'), b = R.asm(40, 70, 'mid'), c = R.asm(40, 70, 'high'); check('wenig Fluss: rund 3 %', near(a.y, 3, 0.8), a.y); check('mittel dazwischen', b.y > a.y && b.y < c.y); check('viel Fluss: rund 11 %, unter 12 %', near(c.y, 11.2, 0.7) && c.y < 12, c.y);
  for (const x of [a, b, c]) check('Stoffbilanz', near(x.F, x.q + x.W, 1e-6) && near(x.F * 20.9, x.q * x.y + x.W * x.yW, 0.02)); check('kalt: mehr Sauerstoff', R.asm(40, 20, 'mid').y > b.y); check('wenig Druck: weniger Gas', R.asm(15, 70, 'mid').q < b.q * 0.5); }
// Flug im Mitteltank
{ const n = R.flight({ sys: 'norm', heat: true }), l = R.flight({ sys: 'low', heat: true }), o = R.flight({ sys: 'off', heat: true }), k = R.flight({ sys: 'off', heat: false });
  for (const a of n.A) check('normal: jede Kammer unter der Grenze, Minute ' + a.t, Math.max(...a.y) <= a.lim, a.y); check('nur wenig Fluss: Kammer 3 im Anflug rund 19 %', near(l.at(130).y[2], 19, 1), l.at(130).y); check('Kammer 1 rund 3 %', near(l.at(130).y[0], 3, 0.8), l.at(130).y[0]); check('Mittel rund 11 %', near(l.at(130).av, 11, 1.2), l.at(130).av);
  check('Ausfall: brennbar über einen grossen Teil', o.share > 0.25, o.share); check('ohne Heizung kaum', k.share < 0.03, k.share); check('normal nie brennbar', n.share === 0); check('Steigflug: Gas geht hinaus', n.at(45).vent > 0); check('Sinkflug normal: fast keine Luft herein', n.at(120).vent > -0.03, n.at(120).vent); check('Sinkflug mit wenig Fluss: Luft herein', l.at(120).vent < -0.03, l.at(120).vent);
  for (const f of [n, l, o]) for (const a of f.A) if (a.t % 5 === 0) check('Sauerstoff bleibt zwischen 0 und 20.9 %', a.y.every(v => v >= 0 && v <= 20.9)); }
{ const s = R.flight({ sys: 'shut', heat: true }), p = R.flight({ sys: 'purge', heat: true }); check('offener Tank bleibt gefährlich', Math.min(...s.at(60).y) < 19.5, s.at(60).y); check('Hangar beginnt bei rund 7 %', near(s.at(0).av, 7, 0.01)); check('mit Gebläse: nach einer Stunde genug', Math.min(...p.at(60).y) >= 19.5, p.at(60).y); check('Gebläse: Kammer 3 zuletzt', p.at(20).y[2] < p.at(20).y[0]); }
// TWA 800
{ const a = R.twa(R.TW.spk + 1, false), b = R.twa(R.TW.spk + 1, true); check('13 700 ft beim Funken', a.h === 13700); check('Tank im gemessenen Bereich 39 bis 53 °C', a.T >= 39 && a.T <= 53, a.T); check('Luft: Explosion', a.hit); check('Druck über der Festigkeit des Tanks', a.pk > 20, a.pk); check('Stickstoff: nichts', b.safe && !b.hit); check('am Gate 150 min', near(R.twa(7.999, false).min, 150, 0.1)); }

// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = read('60-lektionen.js'), st = read('70-start.js'), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8'), L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(x => x.t);
const VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('function buildViews')) + 'return VIEWS;')(), names = [...st.matchAll(/(?:label\(|(?:L0|vl|cr)\('\w+', (?:\[[^\]]*\], )?)'([^']+)'/g)].map(x => x[1].toLowerCase()), keys = new Set(['tab', 'view', 'mode', ...[...st.slice(st.indexOf('const ACT = {'), st.indexOf('const to = (m')).matchAll(/(?:^|[{,;] |\n  )(\w+): (?:v|\(\)) =>/g)].map(x => x[1])]);
const TABS = ['lessons', 'fire', 'tank', 'sys', 'air']; check('22 Lektionen', L.length === 22, L.length);
for (const x of L) {
  check(x.t + ': vollständig', x.b && x.x && x.acts.length && x.q.a.length === 4 && x.q.c >= 0 && x.q.c < 4 && x.q.why); check(x.t + ': Watch beginnt mit einem Absatz', x.b.startsWith('<p>')); check(x.t + ': Antworten verschieden', new Set(x.q.a).size === 4); const md = x.set.mode; check(x.t + ': Ansicht', VIEWS[md].some(v => v[0] === x.set.view), x.set.view);
  for (const q of x.labels) check(x.t + ': Schild ' + q, names.some(y => y.startsWith(q.toLowerCase())));
  for (const [c] of x.acts) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); check(x.t + ': Knopf ' + c, keys.has(k)); if (k === 'view') check(x.t + ': Ansicht ' + v, VIEWS[md].some(y => y[0] === v)); if (k === 'tab') check(x.t + ': Reiter ' + v, TABS.includes(v)); }
}
for (const x of page.matchAll(/data-act="(\w+):/g)) check('Menüknopf ' + x[1], keys.has(x[1]));
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
