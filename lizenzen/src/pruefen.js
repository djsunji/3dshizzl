// Prüft Rechenkern und Lektionen: node lizenzen/src/pruefen.js
const fs = require('fs'), path = require('path'), A = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`);
const rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), D = d => A.plan(Object.assign({}, A.D0, d)), H = (h, m) => h * 60 + (m || 0);

// ORO.FTL.205 Tabelle 2: Meldezeit und Werte für 1–2, 3, 4 … 10 Sektoren, jede Minute des Tages
const T2 = [[360, 810, 780], [810, 840, 765], [840, 870, 750], [870, 900, 735], [900, 930, 720], [930, 960, 705], [960, 990, 690], [990, 1020, 675], [1020, 1740, 660], [300, 315, 720], [315, 330, 735], [330, 345, 750], [345, 360, 765]];
for (const [a, b, v] of T2) for (let m = a; m < b; m++) for (let s = 1; s <= 10; s++) eq(A.base(m, s), Math.max(540, v - 30 * Math.max(0, s - 2)), `Höchst-FDP ${A.clk(m)}, ${s} Sektoren`);
for (let m = 0; m < 1440; m += 5) for (let s = 1; s <= 8; s++) { const e = A.extended(m, s), b = A.base(m, s); ok(e === 0 || e >= b && e <= b + 60, `Verlängerung ${A.clk(m)}, ${s}: ${e} zu ${b}`); }
eq(A.extended(420, 2), 840, 'Verlängerung 07:00'); eq(A.extended(420, 6), 0, 'Verlängerung mit 6 Sektoren'); eq(A.extended(1140, 1), 0, 'Verlängerung ab 19:00'); eq(A.extended(360, 1), 0, 'Verlängerung 06:00');

// Pläne: Zeiten passen zusammen, der Entscheid folgt aus FDP und Grenze
for (let rep = 240; rep <= 1320; rep += 60) for (let sec = 1; sec <= 8; sec++) for (const blk of [40, 90, 180]) for (const delay of [0, 60, 180]) { const p = D({ rep, sec, blk, delay }), t = `${A.clk(rep)} ${sec}×${blk} +${delay}`;
  eq(p.legs.length, sec, t); eq(p.fdp, p.planned + delay, t + ' Verspätung'); eq(p.end, p.legs[sec - 1][1], t + ' Ende'); for (let i = 1; i < sec; i++) ok(p.legs[i][0] >= p.legs[i - 1][1], t + ' Reihenfolge'); eq(p.v, p.planned > p.max ? 'no' : p.fdp <= p.max ? 'ok' : p.fdp <= p.max + 120 ? 'disc' : 'no', t + ' Entscheid'); ok(p.rest >= 720 && p.rest >= p.duty, t + ' Ruhe'); ok(p.duty === p.fdp + A.POST, t + ' Dienst'); }
eq(D({ away: 1, sec: 2, blk: 60 }).rest, 600, 'Ruhe auswärts'); eq(D({ rep: 930, sec: 2, sby: 420 }).max, D({ rep: 930, sec: 2 }).max - 150, 'Bereitschaft 8½ h'); eq(D({ rep: 930, sec: 2, sby: 600 }).max, D({ rep: 930, sec: 2 }).max, 'Bereitschaft 5½ h');
eq(D({ sec: 2, brk: 209 }).max, 780, 'Pause unter 3 h'); eq(D({ sec: 2, brk: 210 }).max, 870, 'Pause 3 h');
for (const [c, f, v] of [[3, 1, 16], [3, 2, 15], [3, 3, 14], [4, 1, 17], [4, 2, 16], [4, 3, 15]]) { eq(D({ crew: c, fac: f, sec: 1, blk: 500 }).max, H(v), `${c} Piloten, Klasse ${f}`); eq(D({ crew: c, fac: f, sec: 1, blk: 600 }).max, H(v + 1), `${c} Piloten, Klasse ${f}, über 9 h`); eq(D({ crew: c, fac: f }).disc, 180, 'Ermessen verstärkt'); } eq(D({ crew: 3, sec: 4, blk: 60 }).v, 'no', 'verstärkt, 4 Sektoren');
eq(A.wocl(300, 420), 60, 'WOCL 05:00–07:00'); eq(A.wocl(1380, 1860), 240, 'WOCL über Nacht'); for (const k in A.DUTY) eq(D(A.DUTY[k][2]).v, 'ok', 'Vorlage ' + k);
for (const sec of [1, 4, 8]) for (const blk of [30, 300, 840]) for (const ta of [25, 120]) for (const delay of [0, 360]) { const d = A.cap(Object.assign({}, A.D0, { sec, blk, ta, delay })); ok(D(d).duty <= 1410 && d.blk >= 30, `Obergrenze ${sec}×${blk}`); }
// Zahlen, die in den Lektionen stehen
eq(D({ rep: 315, sec: 4 }).max, H(11, 15), '05:15 mit 4 Sektoren'); eq(A.base(480, 4), H(12), '08:00 mit 4 Sektoren'); const G = { rep: 390, sec: 4, blk: 100, ta: 50 }; for (const [d, v] of [[0, 'ok'], [120, 'disc'], [300, 'no']]) eq(D({ ...G, delay: d }).v, v, 'Gewitter +' + d); eq(D({ ...A.DUTY.long[2], crew: 2 }).v, 'no', 'Langstrecke zu zweit');

// Medicals: jedes Alter
for (let a = 16; a < 80; a++) { eq(A.c1(a, 0), a >= 60 ? 6 : 12, 'Klasse 1, ' + a); eq(A.c1(a, 1), a >= 40 ? 6 : 12, 'Klasse 1 allein, ' + a); const c = A.c2(a), l = A.lapl(a); ok(a < 40 ? c <= 60 && a * 12 + c <= 504 : a < 50 ? c <= 24 && a * 12 + c <= 612 : c === 12, 'Klasse 2, ' + a); ok(c >= 12 && l >= c, 'LAPL, ' + a); }
eq(A.c2(30), 60, 'Klasse 2 mit 30'); eq(A.c2(39), 36, 'Klasse 2 mit 39'); eq(A.c2(45), 24, 'Klasse 2 mit 45'); eq(A.reval(12, 11, 12, 1.5), 24, 'rechtzeitig'); eq(A.reval(12, 9, 12, 1.5), 21, 'zu früh');

// Darf ich heute fliegen?
const WANT = { ok: ['', '', '', ''], c2: ['med', 'med', 'med', ''], med: ['med', 'med', 'med', ''], rat: ['rat', 'rat', 'rat', 'rat'], ldg: ['rec', 'rec', 'rec', 'rec'], cold: ['fit', 'fit', 'fit', 'fit'], cpl: ['', 'lic', '', ''], mpl: ['', 'lic', 'lic', 'lic'], ppl: ['lic,med', 'lic,med', 'lic,med', ''], a61: ['', '', 'age', ''], a66: ['age', 'age', 'age', ''] };
for (const p in A.PIL) ['foa', 'pic', 'sp', 'pvt'].forEach((f, i) => eq(Object.keys(A.check(A.PIL[p][2], f)).sort().join(), WANT[p][i], p + ' als ' + f)); eq(Object.keys(A.PIL).length, Object.keys(WANT).length, 'Piloten');

// Laufbahn und 1500 Stunden
for (let i = 0; i < A.STOPS.length; i++) { const s = A.STOPS[i], a = A.at(i * A.SEC); ok(Math.abs(a.age - s.age) < 1e-9 && Math.abs(a.x - s.x) < 1e-9, 'Station ' + s.id); eq(A.stopNow(i * A.SEC), i, 'steht bei ' + s.id); if (i) ok(s.age > A.STOPS[i - 1].age && s.x > A.STOPS[i - 1].x && s.h > A.STOPS[i - 1].h, 'Reihenfolge ' + s.id); }
eq(A.NEED.map(q => q[2]).join(), '1500,500,250,200,75,100', 'FCL.510.A'); for (const [k] of A.NEED) ok(A.doneAt(k) <= A.doneAt('tot') + 1e-9 && A.doneAt(k) < 30, 'voll: ' + k);

// Dienstplan: rollende Summen gegen direkte Addition
for (const k in A.ROST) { const R = A.ROST[k][2]; eq(R.length, 42, k); for (let i = 0; i < 42; i++) { const s = A.sums(R, i); for (const [q, w, c] of [['d7', 7, 0], ['d14', 14, 0], ['d28', 28, 0], ['b28', 28, 1]]) eq(s[q], R.slice(Math.max(0, i - w + 1), i + 1).reduce((a, b) => a + b[c], 0), `${k} ${q} Tag ${i + 1}`); } }
eq(A.firstOver(A.ROST.norm[2]), null, 'normaler Monat'); eq(A.firstOver(A.ROST.week[2])[1], 'd7', 'schwere Woche'); eq(A.firstOver(A.ROST.creep[2])[1], 'd14', 'langsam zu viel'); eq(A.firstOver(A.ROST.fly[2])[1], 'b28', 'viel Block'); eq(A.sums(A.ROST.creep[2], 6).d7, 58, '58 Stunden'); eq(A.sums(A.ROST.creep[2], 13).d14, 116, '116 Stunden'); eq(A.sums(A.ROST.creep[2], 27).d28, 232, '232 Stunden');
const Y = A.YEAR.hump[2]; ok(A.ysum(Y, 11).cal < 900 && A.ysum(Y, 23).cal < 900, 'beide Jahre unter 900'); ok(A.ysum(Y, 17).roll > 1000, 'Juni über 1000'); let first = 0; while (A.ysum(Y, first).roll <= 1000) first++; ok(first >= 14 && first <= 16, 'im Frühling: Monat ' + first); for (let i = 0; i < 24; i++) ok(A.ysum(A.YEAR.even[2], i).roll <= 900, 'gleichmässig');
eq(A.CASES.map(A.answer).join(), 'ok,no,ok,ok,no,no,disc,no,ok,ok,no,ok,no,no', 'Übungsfälle');

// Lektionen, Knöpfe, Ansichten, Beschriftungen
const src = rd('js/60-lektionen.js'), st = rd('js/70-start.js'), page = rd('page.html'), L = new Function(src.slice(0, src.indexOf('const lessonItems')) + 'return LESSONS;')().filter(l => !l.g), VIEWS = new Function(st.slice(st.indexOf('const VIEWS'), st.indexOf('const views =')) + 'return VIEWS;')(), TABS = ['lessons', 'career', 'valid', 'duty', 'practice'];
eq(L.length, 27, 'Lektionen'); for (const t of TABS) ok(page.includes(`data-panel="${t}"`) && page.includes(`data-tab="${t}"`), 'Reiter ' + t);
const names = [...A.STOPS.map(s => s.t), ...Object.values(A.CARD).map(c => c[0]), ...A.NEED.map(q => q[1]), ...Object.values(A.RHY).map(r => r[0]), 'Class 1', 'Class 2', 'LAPL medical', 'Exam in time', 'Exam too early', 'Exam too late', 'Age', '7 days', '14 days', '28 days'], inD = v => { const i = v.indexOf('='); return v.slice(0, i) in A.D0 && Number.isFinite(+v.slice(i + 1)); };
const good = { view: () => true, tab: v => TABS.includes(v), run: v => v === '0', t: v => +v >= 0 && +v <= 40, stop: v => !!A.STOPS[v], pil: v => { const [a, b] = v.split('.'); return a in A.PIL && (!b || b in A.FLT); }, flt: v => v in A.FLT, age: v => +v >= 16 && +v < 80, sp: v => v === '0' || v === '1', skip: v => v === '0' || v in A.RHY, duty: v => { const [a, b] = v.split('.'); return a in A.DUTY && (!b || inD(b)); }, d: inD, m: v => ['rep', 'end', 'off', 'next'].includes(v), ros: v => v in A.ROST, yr: v => v in A.YEAR, day: v => +v >= 0 && +v < 42 };
for (const l of L) { ok(l.t && l.s && l.b && l.x && l.q && l.labels.length && l.acts.length >= 3, l.t + ': vollständig'); ok(/^<p>/.test(l.b) && l.b.includes('<ul>'), l.t + ': Watch und Try it'); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.a[l.q.c] && l.q.why, l.t + ': Frage'); ok(!/ß|—/.test(JSON.stringify(l)), l.t + ': Zeichen');
  const V = VIEWS[l.set.mode]; ok(V && V.some(v => v[0] === l.set.view), l.t + ': Ansicht'); for (const b of l.labels) ok(names.includes(b) || st.includes(`'${b}'`), l.t + ': Beschriftung ' + b);
  for (const [a, t] of l.acts) { const i = a.indexOf(':'), k = a.slice(0, i), v = a.slice(i + 1); ok(t && good[k] && good[k](v), l.t + ': ' + a); if (k === 'view') ok(V.some(q => q[0] === v), l.t + ': ' + a + ' am Ort'); } }
for (const f of ['page.html', 'js/05-rechnen.js', 'js/70-start.js']) ok(!/—/.test(rd(f)), 'Gedankenstrich in ' + f);
console.log(bad ? bad + ' Fehler' : 'alles gut', '(' + n + ' Prüfungen)'); process.exit(bad ? 1 : 0);
