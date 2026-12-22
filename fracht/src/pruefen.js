// Prüft Rechenkern, Aufgaben und Lektionen: node fracht/src/pruefen.js
const fs = require('fs'), path = require('path'), A = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`), near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), fl = p => A.floor(Object.assign({ m: 1000, l: 1, w: 1, turn: 0, plk: 'none' }, p));

// Boden: Definitionen, Drehen, Bohlen
for (const m of [300, 1000, 2500, 6000]) for (const l of [0.6, 1.2, 2.4, 3.2]) for (const w of [0.6, 1, 1.6]) {
  const a = fl({ m, l, w }), b = fl({ m, l, w, turn: 1 }), al = fl({ m, l, w, plk: 'along' }), ac = fl({ m, l, w, plk: 'across' }), k = `${m} ${l}×${w}`;
  near(a.area, m / (l * w), 1e-6, 'Bodenlast ' + k); near(a.run, m / l, 1e-6, 'Streckenlast ' + k); near(b.area, a.area, 1e-6, 'gedreht ' + k); near(b.run, m / w, 1e-6, 'gedreht Strecke ' + k);
  ok(m < 1000 || al.run < a.run && al.area < a.area, 'Bohlen längs ' + k); ok(m < 1000 || ac.run >= a.run && ac.area < a.area, 'Bohlen quer ' + k); ok(al.m > m, 'Bohlen wiegen ' + k);
}
near(A.minArea(1100), 1.503, 0.001, 'Mindestfläche'); near(A.maxMass(1.5, 1.2), 1317.6, 0.01, 'Höchstmasse'); near(68 / 0.09290304, 732, 1, 'kg/ft²'); near(150 * 0.45359237 / 0.09290304, 732, 1, 'lb/ft²'); near(2100 / 39.37, 53, 0.5, 'kg/in');
// Frachtraum: Pläne tun, was ihr Name sagt; kein Platz wird doppelt vergeben
const P = k => A.hold(A.PLAN[k].rows); ok(P('mix').ok && P('ld3').ok && P('gap').ok, 'erlaubte Pläne'); ok(P('full').okU && !P('full').okC, 'full nur am Raumlimit'); eq(Math.round(P('full').m), 41288, 'full Masse'); ok(!P('over').okU && P('over').okC, 'over an der Einheit'); eq(P('over').L.filter(q => !q.okM).length, 1, 'over genau eine');
for (const k in A.PLAN) { const h = P(k); ok(h.okL, k + ' passt'); h.L.reduce((a, q) => { near(q.x1, a, 1e-9, k + ' lückenlos'); return q.x0; }, A.LIM.len); const o = A.order(A.PLAN[k].rows); eq(new Set(o).size, h.L.filter(q => !q.gap).length, k + ' Reihenfolge'); }
eq(26, P('ld3').L.length * 2, '26 LD3'); ok(!A.canAdd(A.PLAN.ld3.rows, 'ake'), 'voll ist voll');
{ const s = A.slide(A.PLAN.gap.rows); near(s.mom, 42780, 1, 'Moment'); }
// Zurren: Winkel, Zahl der Gurte, Reissen genau dann, wenn es nicht reicht
for (const where in A.WHERE) for (const dir in A.DIR) for (const m of [600, 1000, 2400]) for (const ang of [30, 45, 60]) for (let i = 1; i <= 8; i++) { const p = { tm: m, ang, n: i, where, dir }, q = A.tie(p).dir[dir], b = A.breakT(p); eq(b === null, q.ok, `reisst ${where} ${dir} ${m} ${ang} ${i}`); if (dir === 'fwd') eq(q.ok, i >= A.straps(m, A.WHERE[where].g.fwd, ang), `Zahl ${where} ${m} ${ang} ${i}`); for (let t = 0; t < 6; t += 0.5) ok(A.shift(p, t) >= 0 && (b !== null || A.shift(p, t) === 0), 'Weg'); }
near(A.STRAP * Math.cos(30 * A.DEG), 1964, 1, 'Gurt 30°'); near(A.STRAP * Math.cos(60 * A.DEG), 1134, 1, 'Gurt 60°'); eq(A.straps(1000, 9, 30), 5, 'fünf Gurte');
// Aufgaben: viele Läufe, vier verschiedene Antworten, Zustand im Rahmen der Regler
const lim = { m: [200, 6000], l: [0.6, 3.2], w: [0.6, 3.2], tm: [200, 3000], n: [1, 8] };
for (const k in A.TASKS) for (let i = 0; i < 3000; i++) { const t = A.task(k, Math.random); if (new Set(t.a).size !== 4 || t.a.some(s => /NaN|Inf|undefined/.test(s)) || !t.why || t.v[0] <= 0) { ok(false, k + ': ' + t.q + ' ' + t.a.join(' | ')); break; } n++; for (const s in lim) if (t.set[s] !== undefined && (t.set[s] < lim[s][0] || t.set[s] > lim[s][1])) { ok(false, `${k}: ${s} = ${t.set[s]}`); i = 1e9; } }

// Lektionen: vollständig, Knöpfe gültig, Zahlen im Text gleich wie im Modell
const L = new Function(rd('js/60-lektionen.js') + 'return LESSONS;')().filter(l => !l.g), st = rd('js/70-start.js'), page = rd('page.html'), VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('function buildViews')) + 'return VIEWS;')();
eq(L.length, 22, 'Lektionen'); const TABS = ['lessons', 'ulds', 'hold', 'floor', 'tie', 'practice']; for (const t of TABS) ok(page.includes(`data-panel="${t}"`) && page.includes(`data-tab="${t}"`), 'Reiter ' + t);
const VAL = { uld: ['bulk', ...Object.keys(A.ULD)], rho: ['90', '167', '350', '900'], plan: Object.keys(A.PLAN), plk: Object.keys(A.PLK), where: Object.keys(A.WHERE), turn: ['0', '1'] };
const good = (k, v, m) => k === 'view' ? VIEWS[m].some(w => w[0] === v) : k === 'tab' ? TABS.includes(v) : k === 'test' ? m === 'tie' && v in A.DIR : k === 'load' ? m === 'hold' : k === 'run' ? m === 'hold' && '01'.includes(v) : k === 'go' ? v.split(',').every(p => { const [a, b] = p.split('='); return VAL[a] ? VAL[a].includes(b) : ['m', 'l', 'w', 'tm', 'n', 'ang'].includes(a) && +b > 0; }) : false;
for (const l of L) {
  ok(l.t && l.s && l.b && l.x && l.q && l.labels.length && l.acts.length >= 2, l.t + ': vollständig'); ok(/^<p>/.test(l.b) && l.b.includes('<ul>'), l.t + ': Watch und Try it'); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.a[l.q.c] && l.q.why, l.t + ': Frage'); ok(!/ß|—|→/.test(JSON.stringify(l)), l.t + ': Zeichen'); ok(VIEWS[l.set.mode].some(v => v[0] === l.set.view), l.t + ': Ansicht');
  for (const b of l.labels) ok(st.includes(`'${b}`) || ['Bulk', 'LD3', 'LD6', 'PAG', 'PMC', 'Base', 'Too heavy', 'Straps torn', 'g ', 'g forward', 'g aft'].some(x => b.startsWith(x)), l.t + ': Beschriftung ' + b);
  for (const [a, t] of l.acts) { const i = a.indexOf(':'); ok(t && good(a.slice(0, i), a.slice(i + 1), l.set.mode), l.t + ': ' + a); }
}
{ // «Two limits at once»: jeder Knopf zeigt, was er verspricht
  const l = L.find(q => q.t === 'Two limits at once'), W = { 'Both too high': [false, false], 'Only area is met': [true, false], 'Only running is met': [false, true], 'Both met': [true, true] };
  for (const [a, t] of l.acts) { const p = Object.fromEntries(a.slice(3).split(',').map(x => { const [k, v] = x.split('='); return [k, +v]; })), q = fl(p); ok(q.okA === W[t][0] && q.okR === W[t][1], `Knopf ${t}: ${Math.round(q.area)} kg/m², ${Math.round(q.run)} kg/m`); }
}
{ const f = (s, a, r) => { const q = fl(L.find(l => l.t === s).set); near(q.area, a, 1, s); near(q.run, r, 1, s); }; f('Area load', 583, 583); f('Running load', 714, 1714); f('Two limits at once', 813, 2600); f('Turn the crate', 714, 2000); f('Planks spread the load', 1333, 1333); near(A.ULD.ake.mgw - A.ULD.ake.tare, 1506, 0, 'LD3 Ladung'); near((A.ULD.ake.mgw - A.ULD.ake.tare) / A.ULD.ake.vol, 335, 1, 'LD3 Dichte'); }
for (const [t, w] of [['Why tie down at all?', false], ['The angle of the strap', true], ['1.5 g or 9 g', false], ['Bagram 2013', false]]) { const s = Object.assign({ ang: 30 }, L.find(l => l.t === t).set); eq(A.tie(s).dir[s.dir].ok, w, t); }
{ const u = A.tie({ tm: 2000, ang: 60, n: 2, where: 'low' }).dir.fwd; ok(!u.ok, '60° reisst'); } ok(A.tie({ tm: 2400, ang: 30, n: 2, where: 'low' }).dir.aft.ok, 'Bagram mit zwei Gurten');
for (const f of ['page.html', 'js/05-rechnen.js']) ok(!/—/.test(rd(f)), 'Gedankenstrich in ' + f);
console.log(bad ? bad + ' Fehler' : 'alles gut', '(' + n + ' Prüfungen)'); process.exit(bad ? 1 : 0);
