// Prüft die Rechnungen, die Zahlen in den Texten und die Lektionen ohne Browser. Aufruf: node adverse-yaw/src/pruefen.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js'), D = R.RAD;
let n = 0, bad = 0; const ok = (t, c) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, near = (a, b, e) => Math.abs(a - b) <= e;
const W = (o, a, p, nz) => R.wing(o, R.deflect(o, a), { kt: o.kt, n: nz || 1, p: p || 0 }), roll = (ac, kt, type, co, T) => R.run({ ac, kt, type: type || 'equal' }, !!co, 30, T || 7), degs = o => R.rate(o, 1) / D;
// Flügel: Symmetrie, Auftrieb, Wendemomente
for (const ac of ['ask', 'c172', 'b779']) {
  const a = R.AC[ac], o = { ac, kt: a.def, type: 'equal' }, w = W(o, 0), S = w.L.reduce((s, v) => s + v * a.dy, 0), qS = 0.5 * 1.225 * (o.kt * R.KT) ** 2;
  ok(ac + ': Auftrieb trägt das Gewicht', near(qS * S / (a.m * R.G), 1, 0.03)); ok(ac + ': gerade Flügel, keine Momente', Math.abs(w.Cl) < 1e-6 && Math.abs(w.Cn) < 1e-6);
  const r = W(o, 1), l = W(o, -1); ok(ac + ': Steuer rechts rollt rechts', r.Cl > 0); ok(ac + ': links spiegelbildlich', near(r.Cl, -l.Cl, 1e-9) && near(r.Cn, -l.Cn, 1e-9)); ok(ac + ': Rolldämpfung', W(o, 0, 0.15).Cl < 0);
  ok(ac + ': rollender Flügel giert zurück', W(o, 0, 0.15).nR < 0); ok(ac + ': Rollrate wächst mit der Fahrt', degs({ ...o, kt: a.def * 1.4 }) > degs(o)); const u = R.fresh(); for (let i = 0; i < 1500; i++) R.step(o, u, { a: 0, d: 0, co: false }, 0.02); ok(ac + ': bleibt ruhig', Math.abs(u.ph) < 1e-6 && Math.abs(u.be) < 1e-6);
}
{ const w = W({ ac: 'ask', kt: 45, type: 'equal' }, 1); ok('gesenktes Querruder kostet induzierten Widerstand: Nase nach links', w.nI < 0); }
// Negatives Wendemoment: Grösse, Fahrt, Bauart, Seitenruder
for (const [ac, V] of [['ask', [42, 55, 80]], ['c172', [58, 75, 100]]]) { const b = V.map(k => roll(ac, k).be); ok(ac + ': Nase zuerst nach links', b.every(v => v > 0)); ok(ac + ': langsam schlimmer', b[0] > b[1] && b[1] > b[2]); }
for (const [ac, kt] of [['ask', 50], ['ask', 72], ['c172', 65]]) { const e = roll(ac, kt).be, d = roll(ac, kt, 'diff').be, f = roll(ac, kt, 'frise').be, r = Math.abs(roll(ac, kt, 'diff', true).be); ok(ac + kt + ': Differential hilft', d < e); ok(ac + kt + ': Frise hilft', f < e); ok(ac + kt + ': beide heben es nicht auf', d > 1 && f > 1); ok(ac + kt + ': Seitenruder am besten', r < d && r < f && r < 3); }
{ const k = R.AC.c172.vs / R.AC.ask.vs; for (const v of [47, 61]) ok('Segler giert mehr als die Cessna, ' + v, roll('ask', v).be > roll('c172', v * k).be + 1); ok('61 kt sind 70 % über der Abreissfahrt', near(61 / 36, 1.7, 0.01)); ok('47 kt sind 30 % darüber', near(47 / 36, 1.3, 0.01)); }
ok('mit Seitenruder rollt der Segler schneller', roll('ask', 45, 'equal', true, 12).t < roll('ask', 45, 'equal', false, 12).t);
ok('Cessna rollt schneller als der Segler', degs({ ac: 'c172', kt: 65 }) > 1.3 * degs({ ac: 'ask', kt: 65, type: 'diff' })); { const p = k => degs({ ac: 'ask', kt: k, type: 'equal' }); ok('doppelte Fahrt, etwa doppelte Rollrate', near(p(90) / p(45), 2, 0.15)); }
ok('Ausschläge im Text: 24° hoch, 11° runter', JSON.stringify(R.AC.ask.defl.diff) === '[24,11]'); ok('Cessna 20° und 15°', JSON.stringify(R.AC.c172.defl.diff) === '[20,15]');
// Nahe am Strömungsabriss (Cessna, 48 kt): linker Flügel hängt, Steuer rechts
{ const go = push => { const o = { ac: 'c172', kt: 48, type: 'diff', nmax: 1 }, s = R.fresh(); s.ph = -14 * D; let min = 0; for (let i = 0; i < 200; i++) { o.CL = R.cl1(R.AC.c172, 48) * (push ? 0.62 : 1); R.step(o, s, { a: push ? R.bankTo(s, 0) : 1, co: push, d: 0 }, 0.02); min = Math.min(min, s.ph); if (min < -1.2) break; } return [min / D, s.ph / D]; }; ok('Querruder allein: Flügel fällt', go(false)[0] < -55); ok('zuerst drücken: Flügel kommt hoch', Math.abs(go(true)[1]) < 5); }
// Boeing 777-9: Mischer, Sperre, Spoiler
{ const o = (x) => Object.assign({ ac: 'b779', kt: 280, type: 'equal' }, x), d = (x, a) => R.deflect(o(x), a);
  ok('Spoiler nur auf der sinkenden Seite', d({}, 1).sR === 30 && d({}, 1).sL === 0 && d({}, -1).sL === 30 && d({}, -1).sR === 0); { const m = d({ brk: 0.5 }, 1); ok('Mischer: rechts höher, links tiefer', m.sR > 15 && m.sL < 15); ok('halbe Bremsen, geradeaus: beide 15°', d({ brk: 0.5 }, 0).sR === 15 && d({ brk: 0.5 }, 0).sL === 15); }
  ok('Sperre über 240 kt', R.LOCK === 240 && d({}, 1).aR === 0 && d({ kt: 230 }, 1).aR < 0); const sp = k => W(o({ kt: k, out: false, inn: false }), 1, R.rate(o({ kt: k, out: false, inn: false }), 1)); ok('nur Spoiler, 280 kt: Nase in die Kurve', sp(280).Cn > 0); ok('150 kt: Rest bleibt negativ', sp(150).Cn < 0);
  ok('Querruder allein giert zurück', W(o({ kt: 150, sp: false }), 1).Cn < 0); ok('alle zusammen rollen am schnellsten', R.rate(o({ kt: 150 }), 1) > R.rate(o({ kt: 150, sp: false }), 1) && R.rate(o({ kt: 150 }), 1) > R.rate(o({ kt: 150, out: false, inn: false }), 1)); }
// Schnitt: Ruder nach unten gibt mehr Auftrieb, Strömung weit weg ungestört
ok('Profil: Ruder nach unten hebt', R.foil(3, 15).cl > R.foil(3, 0).cl && R.foil(3, 0).cl > R.foil(3, -15).cl); { const v = R.foil(3, 10).v(-30, 5); ok('weit weg fast ungestört', near(Math.hypot(...v), 1, 0.02)); }
// Lektionen: Fragen, Knöpfe, Platzhalter, Schilder
const rd = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), src = rd('60-lektionen.js'), start = rd('70-start.js'), L = new Function(src.slice(src.indexOf('const LESSONS'), src.indexOf('const lessonItems')) + 'return LESSONS;')().filter(l => !l.g), page = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
const keys = [...src.slice(src.indexOf('function lesVal')).matchAll(/case '(\w+)'/g)].map(m => m[1]), KN = ['ac', 'rk', 'way', 'jet', 'co', 'slow', 'roll', 'demo', 'type', 'kt', 'brk', 'ba', 'tab'], PLACE = {};
{ const t = start.slice(start.indexOf('const VIEWS'), start.indexOf('// Kamera so weit weg')), i = t.indexOf('  bench: {'); for (const [p, q] of [['sky', t.slice(0, i)], ['bench', t.slice(i)]]) PLACE[p] = [...q.matchAll(/\b(\w+): \['/g)].map(m => m[1]); }
ok('Anzahl Lektionen', L.length === 22); ok('Anzahl auf der Seite', page.includes('22 lessons') || !/\d+ lessons/.test(page));
for (const l of L) {
  ok(l.t + ': Frage', l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.x); ok(l.t + ': Knöpfe', l.acts.length >= 3); for (const m of l.b.matchAll(/data-v="(\w+)"/g)) ok(l.t + ': Wert ' + m[1], keys.includes(m[1])); ok(l.t + ': kein Gedankenstrich', !/[–—]/.test(l.t + l.b + l.x + l.q.q + l.q.a.join('') + l.q.why)); ok(l.t + ': Ansicht', PLACE[l.set.place].includes(l.set.view));
  if (l.set.kt && !['drop', 'push'].includes(l.set.demo)) ok(l.t + ': Fahrt im Bereich', l.set.kt >= R.AC[l.set.ac].vmin && l.set.kt <= R.AC[l.set.ac].vmax);
  for (const [c] of l.acts) { const [k, v] = c.split(':'); ok(l.t + ': Knopf ' + c, k === 'view' ? PLACE[l.set.place].includes(v) : KN.includes(k)); if (k === 'kt') ok(l.t + ': ' + c, +v >= R.AC[l.set.ac].vmin && +v <= R.AC[l.set.ac].vmax); }
  for (const s of l.labels) ok(l.t + ': Schild ' + s, start.includes("'" + s + "'"));
}
console.log(bad ? bad + ' Fehler von ' + n : 'alles gut: ' + n + ' Prüfungen'); process.exit(bad ? 1 : 0);
