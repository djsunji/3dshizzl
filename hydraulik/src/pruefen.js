// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node hydraulik/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } }, near = (a, b, d) => Math.abs(a - b) <= d;
// Pascal
for (const f of [50, 100, 200]) { const r = R.pascal(f, 1); check('Kraft mal Weg gleich', near(r.f1 * r.d1, r.f2 * r.d2, 1e-6)); check('neunfache Kraft', r.f2 === 9 * f); }
// Verstellpumpe
const P = (need, o) => R.pump(Object.assign({ need }, o)); check('ohne Verbrauch 3,000 psi', P(0).p === 3000 && P(0).q === 0); check('Abregeln ab 2,850', near(P(140).p, 2850, 1)); check('zu viel Verbrauch: Druck fällt', P(200).p < 1500 && near(P(200).q, 140, 0.1), P(200).p);
let l = -1; for (let q = 0; q <= 140; q += 10) { const a = P(q).tilt; check('Winkel wächst mit dem Durchfluss ' + q, a >= l); l = a; } check('ausgeschaltet: kein Druck im System', P(60, { on: false }).sys === 0 && P(60, { on: false }).rpm > 0); check('Welle gebrochen', P(60, { shear: true }).p === 0); check('halbe Drehzahl, halbe Fördermenge', near(P(500, { rpm: 1900 }).q, 70, 0.1)); check('kW', near(R.kW(3000, 140), 48.3, 0.5), R.kW(3000, 140));
// Speicher
check('3,000 psi: Gas auf einen Drittel', near(R.accV(3000, 1000), 2 / 3, 1e-9)); check('Gas = Öl', near(R.oilP(0.5, 1000), R.gasP(0.5, 1000), 1e-9)); check('leer: Öl 0, Gas Vorfüllung', R.oilP(0, 1000) === 0 && R.gasP(0, 1000) === 1000); check('Bremsungen', R.strokes(1000) === 8, R.strokes(1000)); check('zu viel Vorfüllung: weniger', R.strokes(2000) < R.strokes(1000)); let m = 0, n = 0; for (let t = 0; t < 2; t += 0.005) { m = Math.max(m, R.surge(t, false)); n = Math.max(n, R.surge(t, true)); } check('Druckstoss rund 4,400', near(m, 4400, 80), m); check('gedämpft unter 3,200', n < 3200, n);
// Behälter
check('Meereshöhe ohne Luftdruck', !R.reservoir({ ft: 0, qty: 0.8 }).bubbles); check('30,000 ft ohne: Kavitation', R.reservoir({ ft: 30000, qty: 0.8 }).bubbles); check('40,000 ft mit 50 psi: gut', !R.reservoir({ ft: 40000, qty: 0.8, air: true }).bubbles); check('40,000 ft 2.7 psi', near(R.amb(40000), 2.72, 0.15), R.amb(40000)); check('unter dem Standrohr', R.reservoir({ ft: 0, qty: 0.22, air: true }).dry);
// Zahnradpumpe: pendelt zwischen 2,600 und 3,000
{ const s = { v: 0, open: false }; let cyc = 0, w = false, lo = 9e9, hi = 0; for (let i = 0; i < 12000; i++) { R.gearStep(s, 0.02, {}); if (s.open !== w) { w = s.open; cyc++; } if (cyc > 1) { lo = Math.min(lo, s.p); hi = Math.max(hi, s.p); } } check('schaltet hin und her', cyc >= 4, cyc); check('Grenzen', near(lo, 2600, 60) && near(hi, 3000, 60), [lo, hi]); for (let i = 0; i < 3000; i++) R.gearStep(s, 0.02, { stuck: true }); check('klemmt: Überdruckventil', s.rel && near(s.p, 3450, 10), s.p); }
// Ventile
check('Überdruckventil', R.relief(3000, false) === 0 && R.relief(3600, false) > 0.5 && R.relief(3300, true) > 0 && R.relief(3100, true) === 0); check('Vorrang', R.priority(3000) === 1 && R.priority(1500) === 0); check('Minderer', R.reduce(3000) === 1000 && R.reduce(600) === 600); check('Filter: Knopf vor Umgehung', R.filter(75).pop && !R.filter(75).byp && R.filter(95).byp > 0 && !R.filter(10).pop);
// Zylinder
const a = R.jack('da', 1, 3000, 20), b = R.jack('da', -1, 3000, 20); check('12,000 lbf', a.f === 12000); check('Einfahren schwächer und schneller', b.f < a.f && b.v > a.v); check('Gleichgang', R.jack('eq', 1, 3000, 20).f === R.jack('eq', -1, 3000, 20).f);
// Servosteuerung
{ let s = 0; for (let i = 0; i < 200; i++) s = R.servo(s, 0.8, 3000, 0.02); check('läuft dem Schieber nach', near(s, 0.8, 0.01), s); let q = 0; for (let i = 0; i < 400; i++) q = R.servo(q, 0.8, 0, 0.02); check('ohne Druck: bleibt um den Anschlag zurück', near(q, 0.8 - R.SV.e, 0.01), q); check('kleiner Weg ohne Druck: nichts', R.servo(0, 0.2, 0, 1) === 0); }
// Kreislauf
const run = (o, t, s) => { s = s || R.newCir(); for (let i = 0; i < t * 50; i++) R.cirStep(s, 0.02, o); return s; }; { let s = run({ pump: true, sel: 0 }, 10); check('Ruhe 3,000 psi', near(s.p, 3000, 25) && s.q < 0.02, [s.p, s.q]); s = run({ pump: true, sel: 1 }, 1, s); check('Zylinder läuft, Pumpe fördert', s.x > 0.2 && s.q > 0.1 && s.p > 2700, [s.x, s.q, s.p]); s = run({ pump: true, sel: 1 }, 6, s); check('ausgefahren', s.x === 1);
  s = run({ pump: true, sel: 0, fault: 'pump' }, 8); check('Pumpe weg: Speicher hält', s.p > 2800, s.p); s = run({ pump: true, sel: 1, fault: 'pump' }, 8, s); check('eine Bewegung geht', s.x === 1 && s.p > 1000, [s.x, s.p]); s = run({ pump: true, sel: -1, fault: 'pump' }, 12, s); check('die zweite nicht mehr ganz', s.x > 0 && s.p < 100, [s.x, s.p]);
  s = R.newCir(); let hi = 0, op = 0; for (let i = 0; i < 1000; i++) { R.cirStep(s, 0.02, { pump: true, sel: 0, fault: 'comp' }); hi = Math.max(hi, s.p); if (s.rel > 0) op++; } check('Regler klemmt: Überdruckventil hält unter 3,700', hi < 3700 && op > 100, [hi, op]); s = run({ pump: true, sel: 0, fault: 'leak' }, 8); check('Leck: Menge fällt, Druck bleibt', s.qty < 0.85 && s.p > 2800, [s.qty, s.p]); s = run({ pump: true, sel: 0, fault: 'leak' }, 50, s); check('Leck: am Ende kein Druck', s.p < 100 && s.qty > 0.1, [s.qty, s.p]); }

// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = read('60-lektionen.js'), st = read('70-start.js'), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8'), L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(x => x.t);
const VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('function buildViews')) + 'return VIEWS;')(), names = [...st.matchAll(/(?:label\(|(?:L0|vl|cr)\('\w+', (?:\[[^\]]*\], )?)'([^']+)'/g)].map(x => x[1].toLowerCase()), keys = new Set([...st.slice(st.indexOf('function act('), st.indexOf('function isActive')).matchAll(/k === '(\w+)'/g)].map(x => x[1]));
const TABS = ['lessons', 'sup', 'val', 'act', 'cir']; check('30 Lektionen', L.length === 30, L.length);
for (const x of L) {
  check(x.t + ': vollständig', x.b && x.x && x.acts.length && x.q.a.length === 4 && x.q.c >= 0 && x.q.c < 4 && x.q.why); check(x.t + ': Antworten verschieden', new Set(x.q.a).size === 4); const md = x.set.mode; check(x.t + ': Ansicht', md === 'val' || VIEWS[md].some(v => v[0] === x.set.view), x.set.view);
  for (const q of x.labels) check(x.t + ': Schild ' + q, names.some(y => y.startsWith(q.toLowerCase())));
  for (const [c] of x.acts) { const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); check(x.t + ': Knopf ' + c, keys.has(k)); if (k === 'view') check(x.t + ': Ansicht ' + v, VIEWS[md].some(y => y[0] === v)); if (k === 'tab') check(x.t + ': Reiter ' + v, TABS.includes(v)); }
}
for (const x of page.matchAll(/data-act="(\w+):/g)) check('Menüknopf ' + x[1], keys.has(x[1]));
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
