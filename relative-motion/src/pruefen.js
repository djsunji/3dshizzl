// Prüft Rechenkern und Fragen (js/05-rechnen.js, js/06-fragen.js) ohne Browser.   Aufruf: node relative-motion/src/pruefen.js
const fs = require('fs'), path = require('path'), rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
new Function('window', rd('../../mindesthoehen/alpen-data.js'))(globalThis);
const M = new Function(rd('js/05-rechnen.js') + rd('js/06-fragen.js').replace(/^if \(typeof module.*$/m, '') + '\nreturn { CASES, KEYS, defs, fly, rel, at, last, relV, colB, leadA, slowX, viewAng, HG, gFt, rng, makeQuestion, QT, w180, LEVEL: [LW, LA] };')();
const { fly, rel, at, last } = M; let ok = 0, bad = 0;
function check(n, c, i) { if (c) ok++; else { bad++; if (bad < 40) console.log('FEHLER', n, i === undefined ? '' : JSON.stringify(i)); } }
const near = (a, b, d) => Math.abs(a - b) <= d, txt = s => !/NaN|undefined|Infinity|− −/.test(s);
// von Hand gerechnete Werte
let F = fly('opp', { d: 150, a: 450, b: 480, w: 0 }); check('opp Zeit', near(F.tm / 60, 9.677, 0.01)); check('opp Ort', near(F.x, 72.58, 0.02));
F = fly('same', { d: 20, a: 480, b: 420 }); check('same', near(F.tm / 60, 20, 1e-6) && near(F.x, 160, 1e-6)); check('slowX', near(M.slowX(480, 420, 2), 112, 1e-6)); check('gap', near(fly('gap', { m: 5, a: 480, b: 440, d: 180 }).m1, 2.955, 0.01));
check('relV 90', near(M.relV(300, 400, 90), 500, 1e-9)); check('relV 180', near(M.relV(300, 400, 180), 700, 1e-9)); check('relV 0', near(M.relV(300, 400, 0), 100, 1e-9)); check('Peilung 90° gleich schnell', near(M.colB(400, 400, 90), 45, 1e-9)); check('Vorhalt', near(M.leadA(540, 420, 90), 51.06, 0.02)); check('Sehwinkel 36 m auf 1 NM', near(M.viewAng(36, 1), 1.114, 0.01));
// alle Fälle über das ganze Raster der Regler
// beim Fall «gap» darf der Vordere über den Kartenrand hinaus (verwischtes Umland)
const inMap = (p, k) => { const r = k === 'gap' ? 200 : k === 'cross' || k === 'cell' ? 60 : 0; return p.x > M.HG.x0 - r && p.x < M.HG.x0 + M.HG.nx * M.HG.d + r && p.z > M.HG.z0 - r && p.z < M.HG.z0 + M.HG.nz * M.HG.d + r; };
for (const k of M.KEYS) {
  const C = M.CASES[k], cnt = C.ins.length > 5 ? [0, 0.5, 1] : C.ins.length > 4 ? [0, 0.3, 0.5, 1] : [0, 0.2, 0.4, 0.6, 0.8, 1];
  let grid = C.ins.reduce((L, i) => { const s = [...new Set(cnt.map(u => Math.min(i.b, i.a + Math.round((i.b - i.a) * u / i.st) * i.st)))]; return L.flatMap(v => s.map(x => ({ ...v, [i.k]: x }))); }, [{}]); if (k === 'icpt') grid = grid.flatMap(v => [{ ...v, pure: 0 }, { ...v, pure: 1 }]);
  for (let v of grid) {
    const F = fly(k, v); v = F.v; const all = [...F.P, ...F.Q]; check(k + ' endlich', isFinite(F.T) && F.T > 0 && all.every(p => isFinite(p.x + p.z + p.h + p.e + p.n + p.trk)), v); check(k + ' Text', txt(F.txt + F.how.flat().join()), [v, F.txt, F.how]);
    check(k + ' auf der Karte', all.every(p => inMap(p, k)), [v, F.span]); if (k !== 'cell') check(k + ' über dem Boden', all.filter((_, i) => i % 8 === 0).every(p => p.h > M.gFt(p.x, p.z) + 400), [v, F.P[0].h]);
    if (k === 'opp') { check('opp trifft', near(rel(F, F.tm).d, 0, 0.01), v); check('opp Ort im Weg', near(at(F.P, F.tm).al, F.x, 0.01), v); check('Wind ändert die Zeit nicht', near(fly(k, { ...v, w: 0 }).tm, F.tm, 1e-6), v); }
    if (k === 'same' && isFinite(F.tm) && !F.far) check('same trifft', near(rel(F, F.tm).d, 0, 0.01), v);
    if (k === 'gap') check('gap Minuten', near(F.m1 * 60, F.T - F.tB, 1e-6), v);
    if (k === 'slow') { check('slow Ziel', near(last(F.P).al, 180, 0.01), v); const x = M.slowX(v.v0, Math.min(v.v1, v.v0 - 10), v.m); if (x < 180) check('slow Regel', near(fly(k, { ...v, x }).late, v.m, 0.001), v); }
    if (k === 'vert' && isFinite(F.tv) && F.tv < F.T) check('vert gleiche Höhe', near(rel(F, F.tv).dh, 0, 5), v);
    if (k === 'cross') {
      const L = [0.05, 0.3, 0.6, 0.9].map(u => rel(F, F.T * u)); if (!v.s && !F.act) { check('Kollision', F.hit, [v, F.cpa.d]); check('Peilung steht', L.every(q => near(q.brg, M.colB(v.a, v.b, v.ang), 0.15) || v.ang === 180), [v, L.map(q => q.brg)]); check('Annäherung = Relativgeschwindigkeit', L.every(q => near(q.vc, F.vr, 0.5)), v); }
      if (!F.act && v.s && v.ang > 25 && v.ang < 155) { check('vorn oder hinten', F.front === v.s < 0, [v, F.front]); const an = v.a * v.b * Math.abs(v.s) / 3600 * Math.sin(v.ang * Math.PI / 180) / F.vr; check('kleinster Abstand', near(F.cpa.d, an, 0.02), [v, F.cpa.d, an]); }
    }
    if (k === 'icpt' && F.ok) { check('Abfangen: Peilung steht', v.pure || near(rel(F, F.T * 0.1).tb, rel(F, F.T * 0.8).tb, 0.2) || rel(F, F.T * 0.8).d < 0.3, v); check('Vorhalt ist nie langsamer', F.tL <= F.tP + 3, [v, F.tL, F.tP]); if (F.T < 420) check('Abfangen trifft', F.cpa.d < v.d * 0.05 + 0.3, [v, F.cpa.d]); }
  }
}
// Drehung nach rechts gegen Verkehr von rechts geht hinten durch; früher ist besser
for (const ang of [60, 90, 120]) { let p = 1e9; for (const tt of [0, 30, 60, 90, 120]) { const F = fly('cross', { a: 300, b: 300, ang, s: 0, n: 180, turn: 20, tt }); check('rechts = der andere geht vorn durch', F.front, [ang, tt]); check('früher ist besser', F.cpa.d < p, [ang, tt]); p = F.cpa.d; } }
// Lektionen: Aufbau, Fälle, Knöpfe
const L = new Function('defs', 'Rahmen', rd('js/60-lektionen.js').split('/* ---- Bedienung')[0] + '\nreturn LESSONS;')(M.defs).filter(l => !l.g); check('mindestens 18 Lektionen', L.length >= 18, L.length);
for (const l of L) { check('Lektion ganz', l.t && l.s && l.b && l.x && l.q && l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.why && M.CASES[l.set.k], l.t); const C = M.CASES[l.set.k]; check('Ansicht', C.views.includes(l.set.view), l.t); for (const [k, v] of Object.entries(l.set.v || {})) { const i = C.ins.find(q => q.k === k); check('Eingabe im Regler', k === 'pure' || i && v >= i.a && v <= i.b, [l.t, k, v]); }
  for (const [a] of l.acts) for (const c of a.split('|')) { const [t, w] = [c.slice(0, c.indexOf(':')), c.slice(c.indexOf(':') + 1)]; if (t === 'view') check('Knopf Ansicht', C.views.includes(w), [l.t, a]); else if (t === 'in') for (const p of w.split(',')) { const [k, x] = p.split('='), i = C.ins.find(q => q.k === k); check('Knopf Eingabe', k === 'pure' || i && +x >= i.a && +x <= i.b, [l.t, a]); } else check('Knopf', t === 'show' || t === 'jump', [l.t, a]); } }
// Fragen
const R = M.rng(4711); let p = null; const judge = {}; for (const [t] of M.QT) for (let i = 0; i < 1500; i++) { const q = M.makeQuestion(R, t, p); check('Frage da', !!q, t); if (!q) continue; p = q; check('Frage ganz', q.a.length >= 3 && new Set(q.a).size === q.a.length && q.c >= 0 && txt(q.q + q.a + q.why), q); const F = fly(q.k, q.v); check('Fall der Frage', isFinite(F.T) && [...F.P, ...F.Q].every(p => inMap(p, q.k)) && txt(F.txt), q);
  if (q.type === 'line' && q.k === 'opp' && /When do they meet/.test(q.q)) check('Antwort = Rechnung', near(parseFloat(q.a[q.c].slice(6)), F.tm / 60, 0.06), [q.a[q.c], F.tm / 60]); if (q.type === 'line' && q.k === 'same') check('Antwort Einholen', near(parseFloat(q.a[q.c].replace('After ', '')), F.tm / 60, 0.06), [q, F.tm / 60]);
  if (q.type === 'judge') { const r = F.hit ? 'You collide' : F.front ? 'It passes in front of you' : 'It passes behind you'; judge[r] = (judge[r] || 0) + 1; check('Judge richtig', q.a[q.c] === r, [q, r]); } }
check('Judge ausgewogen', Object.keys(judge).length === 3 && Math.min(...Object.values(judge)) > 300, judge);
console.log(ok + ' Prüfungen in Ordnung, ' + bad + ' Fehler'); process.exit(bad ? 1 : 0);
