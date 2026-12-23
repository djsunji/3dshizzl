// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node brandschutz/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } }, near = (a, b, d) => Math.abs(a - b) <= d;
// Punktmelder: das Bimetall sieht die Temperatur, das Thermoelement die Geschwindigkeit
{
  const run = (sc, t) => { const s = R.newSpot(); let bi = null, tc = null; for (let i = 0; i < t * 20; i++) { R.spotStep(s, 0.05, sc); if (bi === null && s.closed) bi = s.t; if (tc === null && s.relay) tc = s.t; } return { bi, tc, s }; };
  const c = run('cold', 60), l = run('slow', 90), f = run('fire', 20); check('kalt: keiner meldet', c.bi === null && c.tc === null); check('langsam: nur der Schalter', l.bi > 20 && l.tc === null, [l.bi, l.tc]); check('Feuer: Thermoelement zuerst', f.tc !== null && f.bi !== null && f.tc < f.bi, [f.tc, f.bi]);
  const s = run('fire', 20).s; for (let i = 0; i < 600; i++) R.spotStep(s, 0.05, 'cold'); check('nach dem Abkühlen wieder bereit', !s.closed && !s.relay);
}
// Elektrische Schleife
{
  const L = (type, T, len, fault, chk) => R.loop({ type, T, len, fault: fault || '', chk: chk || 'rc' }); let r = 1e9; for (let T = 60; T <= 450; T += 10) { const q = L('therm', T, 0.5).r; check('Thermistor: Widerstand fällt ' + T, q <= r); r = q; }
  check('Salz: gleiche Temperatur für jede Länge', near(R.trip('salt', 0.05), R.trip('salt', 1), 10), [R.trip('salt', 0.05), R.trip('salt', 1)]); check('Thermistor: kurzes Stück muss heisser sein', R.trip('therm', 0.1) > R.trip('therm', 1) + 30); check('Lektion 5', !L('therm', 240, 0.1).fire && L('therm', 240, 1).fire && L('salt', 240, 0.1).fire);
  check('Bruch: meldet weiter, Test zeigt ihn', L('salt', 300, 0.1, 'cut').fire && L('salt', 300, 0.1, 'cut').open); check('Kurzschluss: Fehlalarm ohne Kapazität', L('therm', 60, 0.1, 'short', 'r').fire && !L('therm', 60, 0.1, 'short', 'rc').fire && L('therm', 60, 0.1, 'short', 'rc').fault); check('Kurzschluss: echtes Feuer wird erkannt', L('therm', 350, 0.1, 'short', 'rc').fire); check('Kapazität steigt nur mit Hitze', L('therm', 60, 0.1, 'short').cap < 1.1 && L('therm', 350, 0.1).cap > 3);
}
// Gasschleife
{ const g = sc => { const s = R.newGas(); for (let i = 0; i < 400; i++) R.gasStep(s, 0.05, sc); return s; }, n = g('norm'), a = g('all'), p = g('spot'), k = g('leak'), c = g('cold'); check('normal', !n.fire && !n.fault); check('alles heiss: Helium allein genügt', a.fire && a.h2 < 0.05); check('örtlich: Wasserstoff', p.fire && p.h2 > 0.5 && p.all < 100); check('Leck: Störung, kein Feuer', k.fault && !k.fire); check('−50 °C: keine Störung', !c.fault && !c.fire); for (let i = 0; i < 400; i++) R.gasStep(p, 0.05, 'norm'); check('Kern nimmt den Wasserstoff zurück', !p.fire && p.h2 < 0.05); }
// Doppelschleife: alle Fälle
for (const [a, b, q, f] of [['ok', 'ok', 0, 0], ['fire', 'ok', 0, 0], ['ok', 'fire', 0, 0], ['fire', 'fire', 0, 1], ['fire', 'fault', 0, 1], ['fault', 'fire', 0, 1], ['ok', 'fault', 0, 0], ['fault', 'fault', 0, 0], ['fault', 'fault', 1, 1]]) check('Logik ' + a + '/' + b + '/' + q, R.logic(a, b, !!q).fire === !!f);
// Rauchmelder
for (const k in R.SM) { check(k + ': saubere Luft', !R.smoke(k, 0).phA && !R.smoke(k, 0).ioA); check(k + ': mehr Teilchen, mehr Signal', R.smoke(k, 0.8).ph > R.smoke(k, 0.3).ph && R.smoke(k, 0.8).io < R.smoke(k, 0.3).io); } check('Schwelbrand: Streulicht besser', R.smoke('smoke', 0.5).phA && !R.smoke('smoke', 0.5).ioA); check('Flammen: Ionisation besser', R.smoke('flame', 0.5).ioA && !R.smoke('flame', 0.5).phA);
// Flasche
{ check('600 psi bei 21 °C', near(R.pBot(21), 600, 3), R.pBot(21)); let q = 0; for (let T = -40; T <= 95; T += 5) { check('Druck steigt mit der Temperatur ' + T, R.pBot(T) > q); q = R.pBot(T); } const run = (how, t, Tw) => { const s = R.newBot(); if (how) { s.how = how; s.t = 0; } for (let i = 0; i < t * 100; i++) R.botStep(s, 0.01, Tw || 21); return s; }; let s = run('squib', 1.2); check('Zündung: in gut einer Sekunde leer, gelb weg', s.m < 0.05 && s.yel && !s.red, s.m); s = run('', 12, 120); check('zu heiss: rot weg', s.how === 'relief' && s.red && !s.yel); s = run('leak', 12); check('Leck: beide Scheiben da, Druck weg', !s.red && !s.yel && s.low); s = run('', 12, -30); check('kalt ist kein Leck', !s.low && s.p < 450, s.p); }
// Zwei Flaschen, zwei Triebwerke
{ const run = scr => { const s = R.newSys(1), q = scr.slice(); while (s.t < 60) { while (q.length && s.t >= q[0][0]) R.sysAct(s, q.shift()[1]); R.sysStep(s, 0.02); } return s; }; check('ohne Feuerknopf keine Löschung', run([[1, 'ag1']]).m[0] === 1); let s = run([[2, 'pb'], [2.5, 'ag1']]); check('zu früh: brennt weiter', !s.out && s.m[0] === 0, s.best); s = run([[2, 'pb'], [2.5, 'ag1'], [32.5, 'ag2']]); check('zweite Flasche löscht', s.out && s.m[1] === 0); s = run([[2, 'pb'], [12, 'ag1']]); check('10 s gewartet: eine genügt', s.out && s.m[1] === 1 && s.best > 6, s.best); }
// Frachtraum
{ const a = R.cargo({ b2: true }), b = R.cargo({ b2: false }), v = R.cargo({ b2: true, vent: true }); check('zuerst über 5 %', Math.max(...a.C) > 5 && Math.max(...a.C) < 9, Math.max(...a.C)); check('mit Flasche 2 rund 2 h 45', near(a.end, 164, 3), a.end); check('ohne unter einer Stunde', b.end > 30 && b.end < 60, b.end); check('Lüftung: Minuten', v.end < 20, v.end); }
// Toilette
check('Spitze schmilzt bei 79 °C, nach dem Rauchalarm', near(R.lav(R.LVT.melt).tip, 79, 2) && R.LVT.al < R.LVT.melt); check('Flasche danach leer, Feuer aus', R.lav(40).m < 0.02 && R.lav(40).fire < 0.02, [R.lav(40).m, R.lav(40).fire]);

// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = read('60-lektionen.js'), st = read('70-start.js'), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8'), L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(x => x.t);
const VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('function buildViews')) + 'return VIEWS;')(), names = [...st.matchAll(/(?:label\(|(?:L0|vl|cr)\('\w+', (?:\[[^\]]*\], )?)'([^']+)'/g)].map(x => x[1].toLowerCase()), keys = new Set([...st.slice(st.indexOf('function act('), st.indexOf('function isActive')).matchAll(/k === '(\w+)'/g)].map(x => x[1]));
const TABS = ['lessons', 'heat', 'smk', 'bot', 'sys']; check('26 Lektionen', L.length === 26, L.length);
for (const x of L) {
  check(x.t + ': vollständig', x.b && x.x && x.acts.length && x.q.a.length === 4 && x.q.c >= 0 && x.q.c < 4 && x.q.why); check(x.t + ': Watch beginnt mit einem Absatz', x.b.startsWith('<p>')); check(x.t + ': Antworten verschieden', new Set(x.q.a).size === 4); const md = x.set.mode; check(x.t + ': Ansicht', VIEWS[md].some(v => v[0] === x.set.view), x.set.view);
  for (const q of x.labels) check(x.t + ': Schild ' + q, names.some(y => y.startsWith(q.toLowerCase())));
  for (const [c] of x.acts) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); check(x.t + ': Knopf ' + c, keys.has(k)); if (k === 'view') check(x.t + ': Ansicht ' + v, VIEWS[md].some(y => y[0] === v)); if (k === 'tab') check(x.t + ': Reiter ' + v, TABS.includes(v)); }
}
for (const x of page.matchAll(/data-act="(\w+):/g)) check('Menüknopf ' + x[1], keys.has(x[1]));
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
