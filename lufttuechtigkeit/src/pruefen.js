// Prüft Rechenkern und Lektionen: node lufttuechtigkeit/src/pruefen.js
const fs = require('fs'), path = require('path'), A = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`), near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), D = Object.keys(A.DEF), F = Object.keys(A.COND);

// Defekte: vollständig, und der Entscheid stimmt für jeden Defekt mit jeder einzelnen Bedingung
const NO = { pack: ['edto'], apu: ['edto'], nav: ['night'], wai: ['ice'], radar: ['storm'], wiper: ['rain'] }, LIM = ['pack', 'apu', 'brake', 'seat', 'cdl'];
for (const k of D) { const e = A.DEF[k]; ok(e.n && e.s && e.rem && ['mel', 'cdl', 'none', 'nsr'].includes(e.k), k + ' vollständig'); if (e.k === 'mel') ok('ABCD'.includes(e.ri) && /^\d\d-\d\d-\d\d$/.test(e.ref), k + ' Frist und Nummer'); if (typeof e.inst === 'number') ok(e.req <= e.inst, k + ' verlangt');
  for (const f of ['', ...F]) { const v = A.judge([k], f ? { [f]: 1 } : {}).v, w = k === 'leak' || (NO[k] || []).includes(f) ? 'no' : LIM.includes(k) || k === 'rev' && f === 'short' ? 'lim' : 'go'; eq(v, w, k + ' bei ' + (f || 'nichts')); } }
// Zwei Defekte: nie besser als der schlechtere von beiden; beide Recorder zusammen nie
const RK = { go: 0, lim: 1, no: 2 };
for (const a of D) for (const b of D) if (a !== b) for (const f of ['', ...F]) { const c = f ? { [f]: 1 } : {}, v = A.judge([a, b], c).v; ok(RK[v] >= Math.max(RK[A.judge([a], c).v], RK[A.judge([b], c).v]), a + '+' + b); eq(v, A.judge([b, a], c).v, 'Reihenfolge ' + a + '+' + b); }
eq(A.judge(['cvr', 'fdr'], {}).v, 'no', 'beide Recorder'); ok(A.judge(['rev', 'brake'], {}).lim.length > 1, 'Umkehrer und Bremse');
eq(A.CASES.map(c => A.judge(c.d, c.f).v).join(), 'go,no,lim,no,no,go,no,no,lim,go,no,lim', 'Übungsfälle');

// Fristen: der Tag der Entdeckung (Montag, 4. Januar) zählt nicht
eq(A.date(0), 'Mon 4 Jan', 'Tag null'); eq(A.date(A.total('B')), 'Thu 7 Jan', 'B'); eq(A.date(A.total('C')), 'Thu 14 Jan', 'C'); eq(A.date(A.total('D')), 'Tue 4 May', 'D'); for (const c of 'BCD') eq(A.total(c, 1), 2 * A.RI[c], 'Verlängerung ' + c); eq(A.total('A', 1), 8, 'A ohne Verlängerung');

// Papiere: welche fallen, in welcher Reihenfolge, und keines ohne Grund
const W = { ok: '', arc: 'arc', crs: 'crs', mod: 'arc,coa,crs', reg: 'arc,coa,crs,reg', tc: 'arc,coa,crs,tc', ptf: 'arc' };
for (const c in A.CAS) { const f = A.falls(c); eq(f.slice().sort().join(), W[c], 'fallen bei ' + c); let last = A.tilt(c, 0); for (const k in last) eq(last[k], 0, c + ' Anfang ' + k); for (let t = 0; t <= 9; t += 0.05) { const a = A.tilt(c, t); for (const k in a) { ok(a[k] >= last[k] - 1e-6 && a[k] <= Math.PI / 2 + 1e-9, `${c} ${k} bei ${t.toFixed(2)}`); if (!f.includes(k)) eq(a[k], 0, c + ' steht ' + k); } last = a; } for (const k of f) ok(last[k] > 0.5, c + ' gefallen ' + k); }
// Zurückstossen: rückwärts am Schlepper, dann Stand, dann eigene Kraft vorwärts
const P = A.PU; near(A.pushX(P.t1), -46, 0.01, 'Ende Zurückstossen'); eq(A.pushX(P.t1 + 5), A.pushX(P.own - 1), 'steht'); ok(A.pushX(P.own + 5) > A.pushX(P.own), 'rollt vorwärts'); for (let t = P.t0; t < P.t1; t += 0.5) ok(A.pushX(t + 0.5) <= A.pushX(t), 'rückwärts ' + t);

// Lektionen, Knöpfe, Ansichten, Beschriftungen
const src = rd('js/60-lektionen.js'), st = rd('js/70-start.js'), page = rd('page.html'), L = new Function(src.slice(0, src.indexOf('const lessonItems')) + 'return LESSONS;')().filter(l => !l.g), VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('const views =')) + 'return VIEWS;')();
eq(L.length, 22, 'Lektionen'); const TABS = ['lessons', 'dispatch', 'papers', 'calendar', 'practice'], names = [...D.map(k => A.DEF[k].n), ...Object.values(A.PAP).map(p => p[0])];
for (const t of TABS) ok(page.includes(`data-panel="${t}"`) && page.includes(`data-tab="${t}"`), 'Reiter ' + t);
const good = (k, v) => k === 'view' ? Object.values(VIEWS).some(q => q.some(w => w[0] === v)) : k === 'tab' ? TABS.includes(v) : k === 't' ? +v >= 0 && +v <= P.T : k === 'cas' ? v in A.CAS : k === 'cat' ? 'ABCD'.includes(v) : k === 'fl' ? v === 'none' || v in A.COND : k === 'set' ? ['chain', 'board', 'team'].includes(v) : k === 'fix' || k === 'ext' || k === 'play' ? v === '0' || v === '1' : k === 'go2' ? v.split('.')[0].split('+').every(d => D.includes(d)) && (!v.includes('.') || v.split('.')[1] in A.COND) : false;
for (const l of L) { ok(l.t && l.s && l.b && l.x && l.q && l.labels.length && l.acts.length >= 2, l.t + ': vollständig'); ok(/^<p>/.test(l.b) && l.b.includes('<ul>'), l.t + ': Watch und Try it'); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.a[l.q.c] && l.q.why, l.t + ': Frage'); ok(!/ß|—/.test(JSON.stringify(l)), l.t + ': Zeichen');
  ok(VIEWS[l.set.mode] && VIEWS[l.set.mode].some(v => v[0] === l.set.view), l.t + ': Ansicht'); for (const k of ['def', 'def2']) if (l.set[k]) ok(D.includes(l.set[k]), l.t + ': Defekt'); for (const b of l.labels) ok(names.includes(b) || st.includes(`'${b}`) || rd('js/45-papiere.js').includes(`'${b}'`), l.t + ': Beschriftung ' + b);
  for (const [a, t] of l.acts) { const i = a.indexOf(':'); ok(t && good(a.slice(0, i), a.slice(i + 1)), l.t + ': ' + a); if (a.startsWith('view:')) ok(VIEWS[l.set.mode].some(v => v[0] === a.slice(5)), l.t + ': ' + a + ' am Ort'); } }
for (const f of ['page.html', 'js/05-rechnen.js']) ok(!/—/.test(rd(f)), 'Gedankenstrich in ' + f);
const DV = rd('js/40-defekte.js'); for (const k of D) { ok(new RegExp(`\\b${k}: \\{ p: V`).test(DV), 'Ort für ' + k); ok(new RegExp(`\\b${k}: \\[`).test(DV.slice(DV.indexOf('const MECH'))), 'Techniker für ' + k); }
console.log(bad ? bad + ' Fehler' : 'alles gut', '(' + n + ' Prüfungen)'); process.exit(bad ? 1 : 0);
