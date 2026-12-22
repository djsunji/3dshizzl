// Prüft die Rechnungen und die Lektionen ohne Browser. Aufruf: node blitzschlag/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (t, c) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, e) => Math.abs(a - b) <= e;
// Zeit und Weg
ok('Phasen in Reihenfolge', ['pol', 'lead', 'hit', 'sweep', 'hang', 'off'].every((p, i) => R.phase([1, 4, 6.5, 10, 15, 17][i]) === p));
{ let a = -1e9; for (let t = 0; t <= R.T0.end; t += 0.05) { const m = R.real(t); ok('Uhr läuft vorwärts ' + t.toFixed(2), m >= a - 1e-9); a = m; } }
for (const ms of [0.5, 20, 100, 200, 350, 500]) ok('Uhr umkehrbar ' + ms, near(R.real(R.shown(ms)), ms, 0.5 + ms * 0.01));
ok('45 m bei 250 kt in 0,35 s', near(45 / (250 * R.KT), 0.35, 0.005)); ok('am Heck ganz vorbei', near(R.passed(R.T0.hang), R.LEN, 0.6));
ok('Fusspunkte von vorn nach hinten', R.FEET.every((f, i) => !i || f.x > R.FEET[i - 1].x) && R.FEET[0].x < 1 && R.FEET[R.FEET.length - 1].x > 40 && R.FEET.length <= 20);
// Strom
ok('A 200 kA', R.COMP.A.peak === 200000); ok('D 100 kA', R.COMP.D.peak === 100000); ok('Dauerstrom 200 bis 800 A', R.amps(300) >= 200 && R.amps(300) <= 800); ok('nach dem Blitz kein Strom', R.amps(2000) < 1);
// Höhe und Temperatur
ok('0 °C auf 10 000 ft', R.temp(10) === 0); ok('+10 und −10 °C', R.temp(5) === 10 && R.temp(15) === -10); ok('Risiko am höchsten bei 0 °C', R.risk(10) > 0.6 && R.risk(25) < R.risk(10) && R.risk(36) < 0.25);
{ const s = R.BANDS.reduce((a, b) => a + (b.p !== undefined ? b.p : b), 0); ok('Anteile ergeben 100', near(s, 100, 0.01)); const v = R.BANDS.map(b => b.p !== undefined ? b.p : b); ok('rund 6 von 10 zwischen 5000 und 15 000 ft', near(v[1] + v[2], 60, 8)); }
// Aufladung
for (const r of ['snow', 'ice', 'rain']) ok('Entlader senken die Spannung ' + r, R.steady(r, 1) < 0.5 * R.steady(r, 0)); ok('Schnee lädt mehr als Regen', R.CH.snow > R.CH.rain); ok('mit Entladern kein Rauschen', R.noise(R.steady('snow', 1), 1) < 0.05); ok('ohne Entlader Rauschen', R.noise(R.steady('snow', 0), 0) > 0.3); ok('klare Luft', R.CH.clear === 0);
// Tankhaut, Kabel, Donner
ok('2,4 mm hält beim Wandern', !R.skin(2.4, 'sweep').through); ok('1,6 mm nicht', R.skin(1.6, 'sweep').through); ok('2,4 mm beim Verweilen nicht', R.skin(2.4, 'hang').through); ok('5 mm hält', !R.skin(5, 'hang').through);
{ let a = 0, b = 0; for (let m = 0; m < 0.2; m += 0.0005) { a = Math.max(a, R.wire(m, 'open')); b = Math.max(b, R.wire(m, 'shield')); } ok('offenes Kabel 1200 V', near(a, 1200, 30)); ok('geschirmt 60 V', near(b, 60, 5)); }
ok('Donner 3 s je km', near(R.thunder(3), 9, 0.3));
// Lektionen: Fragen, Knöpfe, Platzhalter
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('const lessonItems')) + 'return LESSONS;')().filter(l => !l.g), start = fs.readFileSync(path.join(__dirname, 'js', '70-start.js'), 'utf8') + fs.readFileSync(path.join(__dirname, 'js', '40-wolke.js'), 'utf8');
const vals = [...src.slice(src.indexOf('function lesVal')).matchAll(/case '(\w+)': return/g)].map(m => m[1]), known = ['view', 't', 'how', 'route', 'zones', 'kft', 'field', 'rain', 'wicks', 'elmo', 'fire', 'strap', 'tank', 'hang', 'layers', 'mat', 'find', 'step', 'km', 'away'];
ok('Anzahl Lektionen', L.length === 24);
for (const l of L) {
  ok(l.t + ': Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.x); ok(l.t + ': Knöpfe', l.acts.length >= 2 && l.acts.every(a => known.includes(a[0].split(':')[0]))); ok(l.t + ': kein Gedankenstrich', !/[—–] /.test(l.b + l.x + l.q.why));
  for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(l.t + ': Wert ' + m[1], vals.includes(m[1])); for (const t of l.labels) ok(l.t + ': Schild ' + t, start.includes(`'${t}'`) || /^Zone /.test(t));
}
console.log(bad ? bad + ' Fehler von ' + n : 'alles gut: ' + n + ' Prüfungen'); process.exit(bad ? 1 : 0);
