// Prüft Rechenkern, Meldungen, Fragen und Lektionen ohne Browser. Aufruf: node sigwx/src/pruefen.js
const fs = require('fs'), path = require('path'), W = require('./js/05-rechnen.js');
let ok = 0, bad = 0; const check = (n, c, x) => { if (c) ok++; else { bad++; console.log('FEHLER', n, x === undefined ? '' : x); } }, near = (n, a, b, d) => check(n, Math.abs(a - b) <= d, [a, b]);
/* Karte */
for (const p of [[-3, 47], [8.5, 47.4], [-25, 37], [30, 60]]) { const q = W.unproj(...W.proj(...p)); near('Karte hin und zurück', q[0], p[0], 1e-6); near('Karte hin und zurück', q[1], p[1], 1e-6); }
{ const a = [5, 50], b = W.go(a, 90, 200); near('Weg 200 km', W.dist(a, b), 200, 0.01); }
/* Karten und Gebiete */
const S = W.SCN, f = (s, i) => S[s].by[i];
check('ISOL CB fehlt auf der Karte', !W.onChart(f('jan', 'c2'), 'swm', 'exam') && !W.onChart(f('sep', 'd3'), 'swh', 'exam'));
check('eingebettet steht auf der Karte', W.onChart(f('jan', 'c1'), 'swh', 'exam').code === 'OCNL EMBD CB' && W.onChart(f('jan', 'c1'), 'swh', 'exam').base === 'XXX');
check('seit 2025 kein EMBD, kein ISOL', W.onChart(f('jan', 'c1'), 'swh', 'new').code === 'OCNL CB' && !W.onChart(f('jan', 'c3'), 'swh', 'new'));
check('Vereisung nicht auf SWH', !W.onChart(f('jan', 'i1'), 'swh', 'exam') && W.onChart(f('jan', 'i1'), 'swm', 'exam').base === 'XXX');
check('XXX oben auf SWM', W.onChart(f('sep', 'd4'), 'swm', 'exam').top === 'XXX' && W.onChart(f('sep', 'd4'), 'swh', 'exam').top === '480');
for (const s in S) { const Z = S[s]; for (const q of Z.F) { if (q.k === 'jet') { check('Kern mindestens 80 kt', q.path.every(p => p[2] >= 80), q.id); check('Stationen mit Doppelstrich', q.lab.length > 1); continue; } check('Boden unter Decke', q.base < q.top || q.k === 'wind', q.id); check('Gebiet auf dem Blatt', q.P.every(p => Math.abs(p[0]) < W.XW && Math.abs(p[1]) < W.NW), q.id); if (q.at) check('Schild auf dem Blatt', Math.abs(q.L[0]) < W.XW * 0.97 && Math.abs(q.L[1]) < W.NW * 0.97, q.id); } for (const b of W.tropBox(s)) check('Tropopause plausibel', b.fl >= 220 && b.fl <= 540, [s, b.fl]); }
/* Strahlstrom */
near('80 kt am Rand der Schicht', 170 * Math.exp(-(((W.depth(170, 300, 80).t - 300) / W.UP) ** 2)), 80, 1e-6); check('unter 120 kt keine Schicht', W.layer(110, 330) === null); check('Fahne 115', JSON.stringify(W.barb(115)) === '{"f":2,"l":1,"h":1}');
{ const J = f('jan', 'jp'), p = J.st[4], w = W.wind('jan', 12, p[0], p[1], p[3]); near('Wind im Kern', w.kt, p[2], 6); check('kalte Seite tiefer', W.trop('jan', 12, p[0], p[1] + 400) < W.trop('jan', 12, p[0], p[1] - 400) - 60); }
/* Meldungen */
for (const m of W.MSG) {
  const F = W.FIR[m.fir], q = S[m.scn].by[m.f], t = W.text(m); check('Gültigkeit', m.b - m.a <= (m.k === 'GAMET' || m.wv ? 6 : 4), m.id); check('Zeit im Text', t.includes(`VALID ${S[m.scn].d}${W.hh(m.a)}/${S[m.scn].d}${W.hh(m.b)}`)); check('jedes Wort erklärt', W.tokens(m).every(k => k.w && k.w.length > 8), m.id); check('nicht MOV und FCST AT zugleich', !(/ MOV /.test(t) && /FCST AT/.test(t)), t);
  if (m.poly) { check('Eckpunkte', m.poly.length <= 7); for (const p of m.poly) { const [x, n] = W.proj(...p); check('Gebiet in der FIR', W.inPoly(F.P, x, n), [m.id, p]); check('Gebiet im Wetter', W.has(q, q.k === 'ash' ? 12 : m.a, x, n), [m.id, p]); } if (m.lv) { const T = m.lv[1]; check('Höhe wie im Himmel', T === q.top, m.id); } }
  if (process.argv.includes('--text')) console.log(t + '\n');
}
/* Strecken */
for (const id in W.RT) for (const fl of [100, 250, 350, 430]) { const q = W.fly(id, fl, 11); check('Flugzeit', q.end - 11 > 0.8 && q.end - 11 < 6, [id, q.end - 11]); check('Zeiten steigen', q.T.every((v, i) => !i || v > q.T[i - 1])); }
for (const id in W.RT) { const q = W.fly(id, 350, 11), c = W.clear(id, 11); console.log(id, Math.round(q.r.km / W.NM) + ' NM', (q.end - 11).toFixed(1) + ' h', 'Wind ' + Math.round(q.wc), 'FL350: ' + q.hits.map(h => h.f.id).join(','), '| nahe: ' + q.near.map(h => h.f.id).join(','), '| frei: ' + c.join(' ')); check('mindestens eine Fläche frei', c.length > 0 || q.near.some(h => h.f.top > 410), id); }
/* Fragen */
const Q = require('./js/06-fragen.js'), rnd = (s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(4711), DEFK = ['scn', 'chart', 'view', 'sel', 'mode', 'sig', 't', 'trop'];
for (let i = 0; i < 4000; i++) { const q = Q.makeQ(rnd); check('vier verschiedene Antworten', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0, q); check('Begründung', q.why && !/undefined|NaN/.test(q.q + q.a + q.why), q); for (const k in q.show) check('Schlüssel', DEFK.includes(k), k); if (q.show.sel && q.show.scn) check('Auswahl gibt es', !!S[q.show.scn].by[q.show.sel], q.show); if (q.show.sig) check('Meldung gibt es', W.MSG.some(m => m.id === q.show.sig)); }
/* Lektionen */
const LS = require('./js/60-lektionen.js').filter(l => !l.g); check('26 Lektionen', LS.length === 26, LS.length);
for (const l of LS) {
  check('Teile', l.t && l.s && l.b && l.x && l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.why && l.acts.length, l.t); let scn = l.set.scn || 'jan'; if (l.set.sig) scn = W.MSG.find(m => m.id === l.set.sig).scn; if (l.set.sel) check('Auswahl in der Wetterlage', !!S[scn].by[l.set.sel], l.t);
  for (const [c] of l.acts) { const [k, v] = c.split(':'); if (k === 'sel') check('Knopf: Auswahl', !!S[scn].by[v], [l.t, v]); else if (k === 'sig') check('Knopf: Meldung', W.MSG.some(m => m.id === v), [l.t, v]); else if (k === 'rt') check('Knopf: Strecke', !!W.RT[v]); else check('Knopf bekannt', ['view', 'chart', 'style', 'hour', 't', 'tab', 'fl'].includes(k), c); }
}
{ const L = W.clear('r1', 11), t = LS.find(l => l.set.rt === 'r1'); check('Text: FL400 und FL230 frei, FL350 nicht', L.includes(400) && L.includes(230) && !L.includes(350), L); check('r5 FL250 frei, r6 keine', W.clear('r5', 11).includes(250) && !W.clear('r6', 11).length); const q = [0, W.NS].map(i => W.trop('jan', 12, ...W.RT.r1.P[i])); console.log('Tropopause r1', q.map(Math.round).join(' bis ')); }
console.log(ok + ' Prüfungen in Ordnung' + (bad ? ', ' + bad + ' Fehler' : '')); if (bad) process.exit(1);
