// Prüft die Rechnungen und die Lektionen ohne Browser. Aufruf: node widerstand/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (t, c) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, e) => Math.abs(a - b) <= e;

// Körper im Rauchkanal
const B = (body, fr, wd) => ({ body, fr: fr || 3.7, wd: wd || 0.0058 }), d = (o, v) => R.body(o, v || 20).d;
ok('Reihenfolge der Körper', d(B('plate')) > d(B('cyl')) && d(B('cyl')) > d(B('cut')) && d(B('cut')) > d(B('strut')) && d(B('strut')) > d(B('flat')));
ok('Beiwerte', near(R.body(B('plate'), 20).cd, 2, 0.01) && near(R.body(B('cyl'), 20).cd, 1.2, 0.01) && near(R.body(B('strut'), 20).cd, 0.07, 0.01));
ok('doppelter Wind, vierfacher Widerstand', near(d(B('plate'), 30) / d(B('plate'), 15), 4, 1e-6));
{ let m = 9, best = 0; for (let f = 1; f <= 12; f += 0.1) { const c = R.body(B('strut', f), 20).cd; if (c < m) { m = c; best = f; } } ok('beste Schlankheit 3 bis 4.5', best >= 3 && best <= 4.5); }
{ const a = R.body(B('strut', 3.7), 20), b = R.body(B('strut', 8), 20); ok('länger: weniger Form, mehr Reibung', b.form < a.form && b.fric > a.fric); }
ok('Draht so schlecht wie Strebe', near(d(B('wire')) / d(B('strut')), 1, 0.05)); ok('Rechnung zum gleichwertigen Draht', near(R.wireEq(B('strut'), 20), 0.0058, 0.0002));

// Grenzschicht
const P = (surf, v, len) => R.plate({ surf, v: v || 20, len: len || 1.6 });
ok('poliert < normal < rauh', P('polished').d < P('normal').d && P('normal').d < P('rough').d); ok('Umschlag wandert nach vorn', P('normal', 30).xt < P('normal', 10).xt);
ok('Blasius', near(P('polished', 10).cf, 1.328 / Math.sqrt(P('polished', 10).re), 1e-4)); ok('doppelte Fläche', near(P('normal', 20, 1.6).A / P('normal', 20, 0.8).A, 2, 1e-9)); ok('und rund doppelte Reibung', near(P('normal', 20, 1.6).d / P('normal', 20, 0.8).d, 2.1, 0.3));

// Flügel und Rumpf
const J = o => R.joint(Object.assign({ cfg: 'both', pos: 'low', fil: 0, v: 40 }, o));
{ const w = J({ cfg: 'wing' }).d, b = J({ cfg: 'body' }).d, a = J({}); ok('Summe plus Interferenz', near(a.d - w - b, a.inter, 1e-6) && a.inter > 10); ok('Zahlen der Frage', Math.round(w) === 27 && Math.round(b) === 38 && Math.round(a.d) === 82); }
ok('tief > mittig > hoch', J({}).inter > J({ pos: 'mid' }).inter && J({ pos: 'mid' }).inter > J({ pos: 'high' }).inter); ok('Verkleidung hilft, zu gross schadet wieder', J({ fil: 0.7 }).inter < J({ fil: 0.35 }).inter && J({ fil: 0.7 }).inter < J({ fil: 1 }).inter);

// Flugzeuge
for (const id in R.AC) {
  const A = R.AC[id], o = { spats: true }, v = R.vmd(id, o), D = k => R.drag(id, k, o); ok(id + ': VMD im Bereich', v > A.kt[0] && v < A.kt[1] || id === 'c172'); ok(id + ': bei VMD beide gleich', near(D(v).dp / D(v).di, 1, 0.02)); ok(id + ': VMD ist das Minimum', D(v).d < D(v * 0.93).d && D(v).d < D(v * 1.07).d);
  ok(id + ': vierfach', near(D(120).dp / D(60).dp, 4, 1e-6)); ok(id + ': Schmutz kostet', R.drag(id, 100, { spats: true, dirt: true }).dp > D(100).dp);
  if (id !== 'c172') { const g = { spats: true, gear: true }; ok(id + ': Fahrwerk senkt VMD und hebt das Minimum', R.vmd(id, g) < v && R.drag(id, R.vmd(id, g), g).d > D(v).d); }
}
{ const a = R.drag('c172', 105, { spats: true }).dp, b = R.drag('c172', 105, { spats: false }).dp; ok('Radverkleidung rund 5 %', near(b / a - 1, 0.055, 0.015)); } ok('DA42: Fahrwerk mehr als die Hälfte', R.drag('da42', 110, { gear: true }).dp / R.drag('da42', 110, {}).dp > 1.5);

// Strömung: Körperwechsel ohne Notbremse, Wirbel hinter dem stumpfen, Ruhe hinter dem schlanken Körper; beide Gittergrössen (Computer, Handy)
for (const [nx, ny, s] of [[212, 85, 88], [288, 116, 120]]) {
  const F = R.flow(nx, ny, s, 0.12), wake = b => { F.clear(); F.set([[R.outline(b), 0, 0, R.slide(b)]]); let m = 0, u = 0; for (let i = 0; i < 1500; i++) { F.step(); if (i > 900 && i % 20 === 0) for (let x = Math.round(F.OX + 0.3 * s); x < nx * 0.85; x++) { const k = Math.round(F.OY) * nx + x; m = Math.max(m, Math.abs(F.uy[k])); u = Math.max(u, F.ux[k]); } } ok(nx + ' ' + b.body + ': stabil', F.stops === 0 && Number.isFinite(m) && u < 0.33); return m / 0.12; };
  { F.clear(); F.set([]); for (let i = 0; i < 2500; i++) F.step(); let m = 0; for (let k = 0; k < nx * ny; k++) m = Math.max(m, Math.abs(F.uy[k])); ok(nx + ': leerer Kanal bleibt ruhig', m < 0.004); }
  const p = wake(B('plate')), c = wake(B('cyl')), t = wake(B('strut')), f = wake(B('flat')); ok(nx + ': Wirbel hinter Platte und Stange', p > 0.3 && c > 0.3); ok(nx + ': Strebe und Platte längs fast ohne Nachlauf (' + [p, c, t, f].map(x => x.toFixed(2)) + ')', t < 0.3 * c && f < 0.3 * c);
}

// Lektionen: Fragen, Knöpfe, Platzhalter, Schilder, Ansichten
const rd = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = rd('60-lektionen.js'), start = rd('70-start.js'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('for (const l of LESSONS)')) + 'return LESSONS;')().filter(l => !l.g);
const lv = src.slice(src.indexOf('const LV'), src.indexOf('const lesVal')), num = src.slice(src.indexOf('const NUM'), src.indexOf('const NUM') + 600), parts = Object.values(R.PART);
ok('Anzahl Lektionen', L.length === 23);
for (const l of L) {
  ok(l.t + ': Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.x); const views = start.slice(start.indexOf('\n  ' + l.set.place + ': {'), start.indexOf('\n  ' + l.set.place + ': {') + 2000), hasView = v => new RegExp('\\b' + v + ': \\[\'').test(views); ok(l.t + ': Ansicht', hasView(l.set.view));
  ok(l.t + ': Knöpfe', l.acts.length >= 3 && l.acts.every(a => { const [k, v] = a[0].split(':'); return k === 'view' ? hasView(v) : ['ac', 'vm'].includes(k) || new RegExp('\\b' + k + ': \'').test(num); }));
  for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(l.t + ': Wert ' + m[1], new RegExp('\\b' + m[1] + ': \\(').test(lv)); for (const s of l.labels) ok(l.t + ': Schild ' + s, start.includes("label('" + s + "'") || parts.includes(s));
}
console.log(bad ? bad + ' Fehler von ' + n : 'alles gut: ' + n + ' Prüfungen'); process.exit(bad ? 1 : 0);
