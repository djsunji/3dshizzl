// Prüft den Rechenkern und die Lektionen ohne Browser. Aufruf: node antennen/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let ok = 0, bad = 0;
const check = (n, c, v) => { if (c) ok++; else { bad++; console.log('FEHLER', n, v === undefined ? '' : v); } }, near = (a, b, d) => Math.abs(a - b) <= d;

// Welle
check('150 MHz: 2 m', near(R.lambda(150), 2, 0.01)); check('300 kHz: 1000 m', near(R.lambda(0.3), 1000, 1)); check('Viertelwelle 127 MHz: 59 cm', near(R.lambda(127) / 4, 0.59, 0.005)); check('Viertelwelle 1090 MHz: 7 cm', near(R.lambda(1090) / 4, 0.069, 0.001));
for (const [f, b] of [[0.2, 'LF'], [0.5, 'MF'], [10, 'HF'], [118, 'VHF'], [332, 'UHF'], [1090, 'UHF'], [1575, 'UHF'], [9375, 'SHF']]) check('Band ' + f, R.band(f) === b, R.band(f));
check('gleiche Polarisation: alles', near(R.receive('v', 0), 1, 1e-9) && near(R.receive('h', 90), 1, 1e-9)); check('gekreuzt: nichts', near(R.receive('v', 90), 0, 1e-9)); for (const a of [0, 30, 90]) check('zirkular: 71 %', near(R.receive('c', a), 0.707, 0.001));

// Antennen
const P = (k, o) => R.pattern(k, o), cut = (k, o) => R.cut(P(k, o), o.steer);
check('Dipol 2.15 dBi', near(P('dipole', { L: 0.5 }).dbi, 2.15, 0.03)); check('Viertelwelle über Metall 5.15 dBi', near(P('mono', { L: 0.25 }).dbi, 5.15, 0.15), P('mono', { L: 0.25 }).dbi); check('Schleife 1.76 dBi', near(P('loop', {}).dbi, 1.76, 0.03));
check('Dipol: Null in der Achse', P('dipole', { L: 0.5 }).e([0, 1, 0]) < 1e-3); check('Schleife: Null quer', P('loop', {}).e([0, 0, 1]) < 1e-6);
check('Anpassung am besten bei λ/2', R.match(0.48) > 0.9 && R.match(0.5) > R.match(0.35) && R.match(0.5) > R.match(0.7) && R.match(0.2) < 0.1, [0.2, 0.35, 0.5, 0.7].map(R.match));
{ let last = 0; for (const n of [1, 2, 3, 5, 8]) { const g = P('yagi', { n }).dbi; check('Yagi ' + n + ': mehr Gewinn', g > last, g); last = g; } }
for (const D of [8, 10, 20]) check('Parabol: 70 λ/D', near(cut('dish', { D }).bw, 70 / D, 0.12 * 70 / D), [D, cut('dish', { D }).bw]);
check('Flachantenne: schwächere Nebenkeulen', cut('plate', { D: 8 }).sl < cut('dish', { D: 8 }).sl - 5); check('Gruppe: Nebenkeulen −13 dB', near(cut('array', { n: 8 }).sl, -13, 0.6)); check('Gruppe: mehr Elemente, schmaler', cut('array', { n: 16 }).bw < cut('array', { n: 8 }).bw * 0.6);
for (const s of [30, -50]) { const b = P('array', { n: 8, steer: s }).best; check('Schwenk ' + s, near(Math.atan2(b[2], b[0]) * 180 / Math.PI, s, 1), b); }

// Modulation
const Q = o => Object.assign({ kind: 'am', src: 'tone', n: 4, m: 1, dev: 8, pw: 10, prf: 2, bfo: true, off: 0 }, o);
check('AM, 2 kHz: 4 kHz breit', near(R.bandwidth(Q({})), 4, 0.01), R.bandwidth(Q({}))); check('SSB: halb so breit', near(R.bandwidth(Q({ kind: 'ssb' })), 2, 0.01), R.bandwidth(Q({ kind: 'ssb' }))); check('FM: breiter als AM', R.bandwidth(Q({ kind: 'fm' })) > R.bandwidth(Q({})));
check('Seitenbänder: ein Drittel', near(R.sideShare(1), 1 / 3, 0.001), R.sideShare(1));

// Lektionen
const read = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = read('60-lektionen.js'), st = read('70-start.js'), L = new Function(src.slice(0, src.indexOf('let LES')) + 'return LESSONS;')().filter(x => x.t);
const VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('const viewList')) + 'return VIEWS;')(), A = st.slice(st.indexOf('function act('), st.indexOf('function isActive')), keys = new Set([...A.matchAll(/k === '(\w+)'/g)].map(m => m[1])), ba = read('10-basis.js'), Z = new Function(ba.slice(ba.indexOf('const S0'), ba.indexOf('const S =')) + 'return S0;')();
const C = read('50-flugzeug.js'), all = src.length && (st + C + read('45-modulation.js') + read('05-rechnen.js')).toLowerCase(), ants = new Set(R.ANT.map(a => a.id).concat([...C.slice(C.indexOf('ANTC')).matchAll(/id: '(\w+)'/g)].map(m => m[1])));
check('28 Lektionen', L.length === 28, L.length); check('jeder Titel einmal', new Set(L.map(l => l.t)).size === L.length);
for (const l of L) {
  check(l.t + ': vollständig', l.b && l.x && l.acts.length && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why); check(l.t + ': Antworten verschieden', new Set(l.q.a).size === 4); check(l.t + ': kein Gedankenstrich', !/—/.test(JSON.stringify(l)));
  const vs = v => VIEWS[l.set.mode].some(x => x[0] === v); check(l.t + ': Ansicht', vs(l.set.view), l.set.view); for (const k in l.set) check(l.t + ': Zustand ' + k, k in Z || ['mode', 'view', 't'].includes(k)); if (l.set.ant) check(l.t + ': Antenne', ants.has(l.set.ant));
  for (const n of l.labels) check(l.t + ': Schild ' + n, all.includes("'" + n.toLowerCase()), n);
  for (const [c] of l.acts) { const [k, v] = c.split(':'); check(l.t + ': Knopf ' + c, keys.has(k) || k === 'tab' || k === 'view'); if (k === 'view') check(l.t + ': Ansicht ' + v, vs(v)); if (k === 'ant') check(l.t + ': Antenne ' + v, ants.has(v)); }
}
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
