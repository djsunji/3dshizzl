#!/usr/bin/env node
// Prüft Rechnung, Abläufe, Aufgaben, Tafel und Lektionsdaten von Coffin Corner (ohne Browser). Aufruf: node coffin-corner/src/pruefen.js
const M = require('./js/05-rechnen.js'), fs = require('fs'), path = require('path');
const { AC, FT, RUN, TASK } = M, A = AC.a321, U = AC.u2; let ok = 0, bad = 0;
const t = (n, c, v) => { if (c) ok++; else { bad++; console.log('✗ ' + n + (v !== undefined ? '  (' + v + ')' : '')); } };
const near = (n, v, w, d) => t(`${n}: ${w}`, Math.abs(v - w) <= d, v);
const src = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), win = (a, ft, m, b, cg) => M.window_(a, ft * FT, m, M.nOf(b || 0), cg), wide = w => w ? w.khi - w.klo : 0;

/* ---------- Atmosphäre und Fahrt ---------- */
for (const ft of [0, 20000, 36000, 50000, 70000]) { near(`Druck und Höhe ${ft} ft`, M.hOfP(M.pAt(ft * FT)) / FT, ft, 1); for (const v of [0.4, 0.6, 0.8]) near(`Mach und CAS ${ft} ft M ${v}`, M.machOf(M.casOf(v, ft * FT), ft * FT), v, 1e-6); }
near('Druck in 11 km (Pa)', M.pAt(11000), 22632, 5);
/* ---------- Fenster: Grenzen liegen auf der Kurve, werden enger mit Höhe, Masse, Last ---------- */
for (const [k, a] of Object.entries(AC)) for (let m = a.m0; m <= a.m1; m += (a.m1 - a.m0) / 6) {
  let last = 1e9; const top = M.ceilOf(a, m, 1) / FT; for (let ft = a.f0; ft < top - 50; ft += 1000) {
    const w = M.window_(a, ft * FT, m, 1); t(`${k} ${m.toFixed(1)} t ${ft} ft: Fenster`, w && w.lo < a.top.M && w.hi > a.top.M); if (!w) continue;
    for (const q of [w.lo, w.hi]) if (q < 0.9) near(`${k}: Grenze auf der Kurve`, M.nMax(a, ft * FT, m, q), 1, 0.01); t(`${k}: enger mit der Höhe`, wide(w) < last); last = wide(w);
    const h = M.window_(a, ft * FT, m * 1.05, 1), g = M.window_(a, ft * FT, m, 1.1); t(`${k}: enger mit Masse`, wide(h) < wide(w)); t(`${k}: enger mit Last`, wide(g) < wide(w));
  }
  t(`${k}: über der Gipfelhöhe kein Fenster`, !M.window_(a, (top + 60) * FT, m, 1)); near(`${k}: Fenster schliesst an der Gipfelhöhe (kt)`, wide(M.window_(a, (top - 5) * FT, m, 1)), 0, 6);
}
/* ---------- Zahlen in den Lektionen ---------- */
{
  const W = [[29000, 161], [33000, 121], [35000, 99], [37000, 76], [39000, 52]]; W.forEach(([ft, k]) => near(`Breite 78 t ${ft} ft`, wide(win(A, ft, 78)), k, 1)); near('FL350 langsam', win(A, 35000, 78).klo, 186, 1); near('FL350 schnell', win(A, 35000, 78).khi, 285, 1); near('FL400 langsam', win(A, 40000, 78).klo, 201, 1); near('FL400 schnell', win(A, 40000, 78).khi, 239, 1);
  [[65, 109, 44800], [78, 76, 41000], [90, 40, 38000]].forEach(([m, k, c]) => { near(`${m} t FL370 Breite`, wide(win(A, 37000, m)), k, 1); near(`${m} t Gipfelhöhe`, M.ceilOf(A, m, 1) / FT, c, 60); });
  [[25, 53], [30, 40]].forEach(([b, k]) => near(`${b}° Querlage FL370`, wide(win(A, 37000, 78, b)), k, 1)); t('40° Querlage FL370: kein Fenster', !win(A, 37000, 78, 40)); [[17, 40300], [25, 41000], [37, 42000]].forEach(([cg, c]) => near(`Schwerpunkt ${cg} %`, M.ceilOf(A, 78, 1, cg) / FT, c, 60));
  near('1.3 g Gipfelhöhe', M.ceilOf(A, 78, 1.3) / FT, 35500, 60); near('10 % weniger Masse', (M.ceilOf(A, 70.2, 1) - M.ceilOf(A, 78, 1)) / FT, 2200, 60); near('Schubgrenze ISA', M.thrCeil(A, 78, 500, 0) / FT, 38500, 80); near('Schubgrenze ISA +20', M.thrCeil(A, 78, 500, 20) / FT, 32200, 80);
  near('Green dot FL370 82 t', M.casOf(M.greenDot(A, 37000 * FT, 82), 37000 * FT), 248, 1); near('M .78 FL370', M.casOf(0.78, 37000 * FT), 252, 1); for (const [i, v] of [[0, 447], [20, 467]]) near(`TAS ISA +${i}`, 0.78 * M.sndAt(37000 * FT, i) / M.KT, v, 1);
  [[60000, 73], [70000, 18], [70500, 15], [71000, 10]].forEach(([ft, k]) => near(`U-2A ${ft} ft`, wide(win(U, ft, 6.4)), k, 1)); near('U-2A 20° Querlage', wide(win(U, 70000, 6.4, 20)), 7, 1);
  t('Drei Gipfelhöhen: 65 t Zulassung, 78 t Aerodynamik, warm Schub', M.recMax(A, 65, 0).by === 'cert' && M.recMax(A, 78, 0).by === 'aero' && M.recMax(A, 78, 20).by === 'thrust');
  const c = M.chWin(350, 75, M.nOf(30)); near('Tafel 30° langsam', c.lo, 0.61, 0.005); near('Tafel 30° schnell', c.hi, 0.82, 0.005); near('Tafel Querlage FL350', M.bankOf(M.nMax(A, 35000 * FT, 75, 0.78)), 42, 0.6); near('Tafel Querlage FL370', M.bankOf(M.nMax(A, 37000 * FT, 75, 0.78)), 36, 0.6); t('Tafel 1.3 g: FL350 geht, FL370 nicht', M.chWin(350, 75, 1.3).hi > 0.78 && !M.chWin(370, 75, 1.3));
}
/* ---------- Vorführungen ---------- */
const R = {}; for (const k in RUN) { const s = M.newSim(RUN[k].ini), x = R[k] = { lo: 0, hi: 0, stall: 0, max: 0, h0: s.ft, hMin: 1e9 }; for (let T = 0; T < RUN[k].end; T += 1 / 60) { M.runStep(s, RUN[k], 1 / 60); if (s.side) x[s.side] += 1 / 60; if (s.stall) x.stall += 1 / 60; x.max = Math.max(x.max, s.M); x.hMin = Math.min(x.hMin, s.ft); } x.s = s; t(k + ': Zahlen endlich', isFinite(s.M + s.h + s.n)); }
t('slow: nur langsames Schütteln, danach frei', R.slow.lo > 3 && !R.slow.hi && !R.slow.s.side); t('fast: nur schnelles Schütteln, danach frei', R.fast.hi > 2 && !R.fast.lo && !R.fast.s.side); t('climb: frei bis über FL400', !R.climb.lo && !R.climb.hi && R.climb.s.ft > 40000); t('corner: Böe berührt die Grenze', R.corner.lo + R.corner.hi > 1); t('turn: 40° schüttelt', R.turn.lo + R.turn.hi > 5);
t('gust: FL370 schüttelt, FL330 nicht', R.gust.lo + R.gust.hi > 0.5 && R.gustlow.lo + R.gustlow.hi < 0.05); t('warm: Fahrt fällt', R.warm.s.M < 0.755); t('warmfix: Fahrt kommt zurück', R.warmfix.s.M > 0.775); t('shear: über MMO, unter .83', R.shear.max > 0.824 && R.shear.max < 0.83, R.shear.max); t('stall: reisst ab und erholt sich', R.stall.stall > 2 && !R.stall.s.stall); near('stall: Höhenverlust', R.stall.h0 - R.stall.hMin, 7000, 700); t('u2edge: beide Seiten', R.u2edge.lo > 2 && R.u2edge.hi > 2);
/* ---------- Aufgaben: ohne Eingriff nicht geschafft, mit Eingriff schon ---------- */
const good = { warm: (s, T) => { if (T > 20) s.tFt = 32000; }, turb: s => { s.tFt = 33000; s.tM = 0.76; }, shear: (s, T) => { s.tM = T > 5 && T < 16 ? 0.74 : T > 32 && T < 44 ? 0.81 : 0.77; }, turn: s => { s.tB = 15; }, u2: s => { s.tFt = 68500; s.tM = 0.68; } };
for (const id in TASK) for (const g of [false, true]) { const s = M.newTask(id); let T = 0; while (!s.task.done && T < 400) { if (g) good[id](s, T); M.taskStep(s, 1 / 60); T += 1 / 60; } const j = M.judge(s); t(`Aufgabe ${id} ${g ? 'gut geflogen' : 'ohne Eingriff'}`, j.ok === g, JSON.stringify(j.list)); }
/* ---------- Tafelaufgaben ---------- */
let sd = 5; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 1500; i++) { const q = M.chTask(rnd); t('Tafelaufgabe', q && q.opt.filter(o => o.ok).length === 1 && new Set(q.opt.map(o => o.t)).size === 4 && q.opt.every(o => !/NaN|-/.test(o.t)), q && q.q + JSON.stringify(q.opt)); }
/* ---------- Lektionen, Fragen, Übung ---------- */
{
  const g = {}; new Function('g', src('60-lektionen.js').split('const lessonItems')[0] + src('65-uebung.js').match(/const DR = [\s\S]*?\n\];/)[0] + src('65-uebung.js').match(/const QB = [\s\S]*?\n\];/)[0] + ';g.L = LESSONS; g.Q = QB; g.D = DR;')(g); const L = g.L.filter(l => !l.g); console.log(`${L.length} Lektionen, ${g.Q.length} Fragen, ${g.D.length} Kurzfragen`);
  const keys = ['ac', 'ft', 'M', 'm', 'bank', 'cg', 'isa', 'show'], views = ['win', 'env', 'wing', 'chart'];
  const code = (n, c) => { const [k, v] = c.split(/:(.*)/), p = v.split(','); const pose = () => p.every(x => keys.includes(x.split('=')[0]) && (/^(ac|show)=/.test(x) || isFinite(+x.split('=')[1]))); t(`${n}: ${c}`, { win: pose, env: pose, wing: pose, run: () => RUN[p[0]] && (!p[1] || views.includes(p[1])), task: () => TASK[p[0]], chart: () => M.CH.fl.includes(+p[1]) && M.CH.ms.includes(+p[2]) && ['range', 'limit'].includes(p[0]) && isFinite(+p[3]), view: () => views.includes(v), gust: () => +v > 0, slow: () => +v, tab: () => ['env', 'fly', 'chart', 'practice'].includes(v) }[k]()); };
  L.forEach((l, i) => { const n = 'Lektion ' + (i + 1); t(n + ' vollständig', l.t && l.s && l.b && l.x && l.q && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.acts.length); t(n + ' ohne Gedankenstrich', !/[–—]/.test(JSON.stringify(l))); code(n, l.set); l.acts.forEach(a => code(n, a[0])); });
  g.Q.forEach((q, i) => { t(`Frage ${i + 1}`, new Set(q[1]).size === 4 && q[2]); code(`Frage ${i + 1}`, q[3]); });
  const W = o => { const q = Object.assign({ ft: 37000, m: 78, bank: 0, cg: 25 }, o); return wide(M.window_(A, q.ft * FT, q.m, M.nOf(q.bank) + (q.gust ? 0.35 : 0), q.cg)); }; g.D.forEach((d, i) => { const a = W(d[3]), b = W(d[4]); t(`Kurzfrage ${i + 1}: ${d[1]}`, d[1] === 'same' ? Math.abs(a - b) < 0.1 : d[1] === 'less' ? b < a - 1 : b > a + 1, a + ' → ' + b); });
}
console.log(bad ? `${bad} Fehler, ${ok} in Ordnung` : `Alle ${ok} Prüfungen in Ordnung`); process.exit(bad ? 1 : 0);
