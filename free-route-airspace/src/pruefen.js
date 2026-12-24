// Prüft Rechenkern, Aufgaben, Fragen und die Aussagen der Lektionen ohne Browser. Aufruf: node free-route-airspace/src/pruefen.js
const fs = require('fs'), path = require('path'), FR = require('./js/05-rechnen.js'), Q = require('./js/06-fragen.js');
let ok = 0, bad = 0; const check = (n, c, x) => { if (c) ok++; else { bad++; console.log('FEHLER', n, x === undefined ? '' : x); } }, near = (n, a, b, d) => check(n, Math.abs(a - b) <= d, [a, b]);
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), ALL = eval(src.slice(src.indexOf('const LESSONS = [') + 16, src.indexOf('\n];') + 2)), LES = ALL.filter(l => l.t), les = t => LES.find(l => l.t === t);
const page = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), SOL = JSON.parse(page.match(/const FR_SOL = (\{.*?\});\n/)[1]), names = L => L.map(n => FR.byN[n]);
/* Karte und Staaten */
for (const p of [[-9, 38], [12, 48], [28, 44], [25, 60]]) { const q = FR.unproj(...FR.proj(...p)); near('Karte hin und zurück', q[0], p[0], 1e-6); near('Karte hin und zurück', q[1], p[1], 1e-6); }
for (const [k, lo, la] of [['CH', 8.2, 46.9], ['CZ', 15.5, 49.8], ['SK', 19.5, 48.7], ['HU', 19.5, 47], ['RO', 25, 45.8], ['BG', 25, 42.6], ['MD', 28.6, 47.2], ['RS', 20.8, 44.2], ['PT', -8, 39.5], ['TR', 33, 39], ['UA', 31, 49]]) check('Punkt liegt in ' + k, FR.atX(...FR.proj(lo, la)) === k, FR.atX(...FR.proj(lo, la)));
for (const k in FR.AP) check('Flughafen auf der Karte', Math.abs(FR.AP[k].p[0]) < FR.XW && Math.abs(FR.AP[k].p[1]) < FR.NW, k);
near('Grosskreis Zürich–Bukarest', FR.direct('buc'), 1389, 5);
for (const [k, f] of [['CZ', 95], ['SK', 245], ['HU', 95], ['RO', 105], ['BG', 175], ['MD', 95]]) check('Untergrenze ' + k, FR.floorOf(k) === f, FR.floorOf(k)); check('nur bei Nacht', FR.C.TR[1] === 'ngt'); check('Ukraine geschlossen', FR.C.UA[1] === 'shut');
near('Gebührensatz CH', FR.C.CH[3], 168.53, 1e-9); near('Gebührensatz BG', FR.C.BG[3], 31.87, 1e-9); near('Gewichtsfaktor', FR.WF, Math.sqrt(93.5 / 50), 0.005);
check('Jahre', FR.C.PT[4] === 2009 && FR.C.SK[4] === 2021 && FR.C.CZ[4] === 2023 && FR.C.RO[4] === 2019 && FR.C.AT[4] === 2018);
/* Strecken */
const O = {}; for (const id in FR.RT) { const a = FR.airway(id, 'calm', 350, []), f = FR.free(id, 'dist', 'calm', 350, []), d = FR.direct(id) / FR.NM; O[id] = [a, f]; const xa = (a.nm / d - 1) * 100, xf = (f.nm / d - 1) * 100; check('Luftstrassen 2.5 bis 6 % länger', xa > 2.5 && xa < 6, [id, xa]); check('frei unter 1.5 % länger', xf < 1.5 && xf > -0.2, [id, xf]); near('CO₂ = 3.16 × Treibstoff', f.co2, f.fuel * 3.16, 1); for (const w of ['calm', 'jet']) { const D = FR.free(id, 'dist', w, 350, []), T = FR.free(id, 'time', w, 350, []), K = FR.free(id, 'cost', w, 350, []); check('Ziel der Suche', D.nm <= T.nm + 1 && D.nm <= K.nm + 1 && T.h <= D.h + 0.004 && K.tot <= D.tot + 8, [id, w, D.nm, T.nm, K.nm, D.h, T.h, D.tot, K.tot]); } }
/* Aussagen der Lektionen */
check('frei folgt fast genau dem kürzesten Weg', O.buc[1].nm / (FR.direct('buc') / FR.NM) < 1.005);
{ const B = []; for (const q of O.buc[1].R) if (B[B.length - 1] !== q.k) B.push(q.k); check('sechs Länder', new Set(B).size === 6 && B[0] === 'CH' && B[B.length - 1] === 'RO', B); }
{ const T = { calm: 0 }, D = FR.free('lis', 'dist', 'jet', 350, []), F = FR.free('lis', 'time', 'jet', 350, []); check('Umweg lohnt sich gegen den Wind', F.nm - D.nm > 30 && (D.h - F.h) * 60 > 8, [F.nm - D.nm, (D.h - F.h) * 60]); }
{ const D = FR.free('sof', 'dist', 'calm', 350, []), K = FR.free('sof', 'cost', 'calm', 350, []); check('billiger über andere Staaten', D.eur - K.eur > 100 && K.nm - D.nm < 25, [D.eur - K.eur, K.nm - D.nm]); }
{ const hit = (o, t) => o.R.some(q => q.fl > t.b && q.fl < t.t && FR.inPoly(t.P, q.p[0], q.p[1])), K = FR.TRA.find(t => t.id === 'KILO'), L = FR.TRA.find(t => t.id === 'LIMA'), f = (fl, on) => FR.free('buc', 'dist', 'calm', fl, on); check('ohne Wissen läge KILO im Weg', hit(f(310, []), K)); check('FL310 geht um KILO', !hit(f(310, ['KILO']), K) && f(310, ['KILO']).nm > f(310, []).nm); near('FL350 geht über KILO', f(350, ['KILO']).nm, f(350, []).nm, 0.01); check('LIMA auch in FL390 im Weg', !hit(f(390, ['LIMA']), L) && L.t === 660); }
{ const a = FR.traffic('awy', 120), f = FR.traffic('fra', 120); check('frei: mehr Orte je Konflikt', f.S.length / f.X.length > a.S.length / a.X.length && f.S[0].n < a.S[0].n, [a.X.length, a.S.length, f.X.length, f.S.length]); check('gleiche Flüge', a.F.length === f.F.length); check('frei kürzer', f.km < a.km); }
/* Aufgaben */
const keys = c => c.E.map(e => e.k);
for (const k in FR.TASK) { const t = FR.TASK[k], c = FR.check(names(SOL[k].p), SOL[k].fl, t.on || [], k); check('Lösung ' + k, c.ok, keys(c)); }
for (const k of ['t1', 't2', 't3', 't4']) { const t = FR.TASK[k], c = FR.check(names([t.fr, t.to]), SOL[k].fl, t.on || [], k); check('Gerade genügt nicht ' + k, !c.ok, keys(c)); }
{ const t = FR.TASK.t4, a = FR.byN[t.fr].p, b = FR.byN[t.to].p, K = {}; for (let i = 0; i <= 200; i++) { const q = FR.atX(a[0] + (b[0] - a[0]) * i / 200, a[1] + (b[1] - a[1]) * i / 200); K[q] = (K[q] || 0) + 1; } check('Gerade von t4 führt durch Serbien', K.RS > 60, K); check('Start in Ungarn', FR.byN[t.fr].k === 'HU' || FR.byN[t.fr].o === 'HU', FR.byN[t.fr]); check('Ziel an der Grenze zu Griechenland', [FR.byN[t.to].k, FR.byN[t.to].o].includes('GR') || FR.byN[t.to].b === 'GR', FR.byN[t.to]); }
{ const e = FR.check(names(SOL.edge), 350, [], 't1'); check('Route am Rand: nur ein Fehler', e.E.length === 1 && e.E[0].k === 'edge', keys(e)); }
{ const c = FR.check(names(SOL.t1.p), 360, [], 't1'); check('FL360 nach Osten abgelehnt', c.E.length > 0 && c.E.every(e => /odd/i.test(e.x)), c.E); check('FL370 geht', FR.check(names(SOL.t1.p), 370, [], 't1').ok); check('FL380 nicht', !FR.check(names(SOL.t1.p), 380, [], 't1').ok); }
check('Item 15', /^N0450F350 [A-Z]{5}( DCT [A-Z]{5})+$/.test(FR.item15(names(SOL.t1.p), 350)), FR.item15(names(SOL.t1.p), 350));
check('keine Punkte zur Ukraine', !FR.PT.some(q => q.t && q.t !== 'I' && FR.SEE.includes(q.k) && (q.o === 'UA' || q.b === 'UA'))); check('Namen einmalig', new Set(FR.PT.map(q => q.n)).size === FR.PT.length);
/* Fragen */
const rnd = (s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(4711), DEFK = (fs.readFileSync(path.join(__dirname, 'js', '10-basis.js'), 'utf8').match(/DEF = \{([^}]*)\}/) || [, ''])[1];
for (let i = 0; i < 4000; i++) { const q = Q.makeQ(rnd); check('vier verschiedene Antworten', q.a.length === 4 && new Set(q.a).size === 4 && q.c >= 0, q); check('Begründung', q.why && !/undefined|NaN/.test(q.q + q.a + q.why), q); for (const k in q.show) check('Schlüssel', new RegExp('\\b' + k + ':').test(DEFK), k); }
/* Lektionen */
check('22 Lektionen', LES.length === 22); for (const l of LES) { check('Teile', l.b && l.x && l.q && l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.why && l.acts.length, l.t); check('kein Gedankenstrich', !/—/.test(JSON.stringify(l)), l.t); for (const k in l.set) check('Schlüssel der Lektion', new RegExp('\\b' + k + ':').test(DEFK), [l.t, k]); for (const [a] of l.acts) if (a.startsWith('sel:') && a.length > 4) check('Land gibt es', !!FR.C[a.slice(4)], a); }
{ const v = [...src.matchAll(/data-v="(\w+)"/g)].map(m => m[1]), h = src.slice(src.indexOf('function lesVals')); for (const k of v) check('Wert im Text wird gerechnet', new RegExp('\\b' + k + '\\b').test(h), k); }
console.log(ok + ' in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
