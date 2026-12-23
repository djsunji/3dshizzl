#!/usr/bin/env node
// Prüft Flugphysik, Piloten und Lektionsdaten von Upset Recovery (ohne Browser). Aufruf: node upset-recovery/src/pruefen.js
const M = require('./js/05-rechnen.js'), fs = require('fs'), path = require('path');
const D = M.RD; let ok = 0, bad = 0;
const t = (n, c, v) => { if (c) ok++; else { bad++; console.log('✗ ' + n + (v !== undefined ? '  (' + v + ')' : '')); } };
const call = s => M.callOfState({ stalled: s.sw || s.a > s.cf.sw * D, th: s.th / D, ph: s.ph / D });
const src = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');
const fly = (id, tech) => { const L = M.flyScn(id, tech, 70, 0).L; return Object.assign(L, { ft: M.lostFt(L) }); };

/* ---------- Atmosphäre, Fahrt, Überziehen ---------- */
for (const h of [0, 3000, 6000, 11000]) for (const kt of [160, 250, 320]) t(`CAS hin und zurück ${h} m ${kt} kt`, Math.abs(M.casOf(M.tasOf(kt * M.KT, h), h) / M.KT - kt) < 0.1);
t('VMO unten 350 kt', Math.abs(M.vmoAt(1000) - 350) < 1); t('MMO oben: unter 350 kt', M.vmoAt(11277) < 275, M.vmoAt(11277));
t('Überziehen bei kleinerem Winkel mit hoher Machzahl', M.cfAt(0, 0.78).st < M.cfAt(0, 0.3).st - 3, M.cfAt(0, 0.78).st + ' / ' + M.cfAt(0, 0.3).st);
{ const a = M.vAt(0, 'st', 3000, 1), b = M.vAt(0, 'st', 3000, 2); t('Überziehfahrt wächst etwa mit √n', b / a > 1.38 && b / a < 1.55, b / a); }

/* ---------- Nach Lehrbuch: jede Lage wird abgefangen ---------- */
for (const id of Object.keys(M.SCN)) {
  if (id === 'free') continue; const L = fly(id, 'ok');
  t(`${id}: abgefangen`, L.rec > 0 && !L.crash); t(`${id}: höchstens 2.5 g`, L.nMax < 2.5, L.nMax); t(`${id}: nicht unter −1 g`, L.nMin > -1, L.nMin); t(`${id}: kein zweites Überziehen`, !L.second); t(`${id}: unter VMO`, L.over < 5, L.over);
  const s = M.startScn(id); t(`${id}: Ansage passt zur Lage`, id === 'wake' || call(s) === M.SCN[id].call || M.SCN[id].stalled, call(s) + ' / ' + M.SCN[id].call);
}
/* ---------- Fehler kosten Höhe oder enden schlecht (so sagen es die Lektionen) ---------- */
const R = {}, r = (i, k) => R[i + k] || (R[i + k] = fly(i, k));
t('Nose low: ziehen vor dem Rollen kostet mehr', r('low', 'pull').ft > r('low', 'ok').ft + 500); t('Nose low: später kostet mehr', r('low', 'late').ft > r('low', 'ok').ft + 1500);
t('Kopfüber: der lange Weg kostet mehr', r('inv', 'long').ft > r('inv', 'ok').ft + 1500); t('Kopfüber: Last beim Rollen nach Lehrbuch unter 1.67 g', r('inv', 'ok').rollG < 1.67, r('inv', 'ok').rollG); t('Kopfüber: beim Rollen ziehen überschreitet 1.67 g', r('inv', 'nounload').rollG > 1.67, r('inv', 'nounload').rollG);
t('Stall: nur Schub kostet mehr', r('stall', 'thrust').ft > r('stall', 'ok').ft + 2000); t('Stall: zu früh ziehen reisst wieder ab', r('stall', 'early').second); t('Reiseflug: kostet mehr als unten', r('cruise', 'ok').ft > 2 * r('stall', 'ok').ft); t('Reiseflug: Knüppel hinten bleibt überzogen', !r('cruise', 'back').rec && r('cruise', 'back').stallT > 20);
t('Nose high: Nase halten reisst ab', r('high', 'hold').stallT > 3); t('Nose high nach Lehrbuch: kein Überziehen', r('high', 'ok').stallT < 0.5); t('Falsch getrimmt: nur drücken reicht nicht', !r('hightrim', 'pushonly').rec); t('Sturz: mit Schub über VMO', r('dive', 'noslow').over > 15 && r('dive', 'ok').over < 1);
t('Fahrt schwindet: niemand schaut, Warnung', r('decay', 'none').stallT > 2);

/* ---------- Zufällige Lagen der Übung ---------- */
let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, cnt = {};
for (let i = 0; i < 160; i++) {
  const s = M.randomState(rnd); cnt[s.k + ':' + s.act] = (cnt[s.k + ':' + s.act] || 0) + 1; M.SCN.free.ini = s.ini; const p = M.newPlane(s.ini);
  t(`Zufall ${i}: Ansage`, call(p) === s.k, call(p) + ' / ' + s.k + ' ' + JSON.stringify(s.ini)); if (s.k === 'none') continue;
  const L = M.flyScn('free', 'ok', 80, 0).L; t(`Zufall ${i}: abgefangen`, L.rec > 0 && !L.crash, JSON.stringify(s.ini)); t(`Zufall ${i}: höchstens 2.6 g`, L.nMax < 2.6, L.nMax);
}
t('Übung: alle Ansagen kommen vor', ['high', 'low', 'stall', 'none'].every(k => Object.keys(cnt).some(c => c.startsWith(k + ':'))), JSON.stringify(cnt));

/* ---------- Feste Eingaben: Pedal, Knüppel, 0 g, Normal law ---------- */
{
  const a = src('50-ablauf.js'), RUNS = new Function(a.slice(a.indexOf('const RUNS'), a.indexOf('let SIMS')) + 'return RUNS;')(), X = {};
  for (const k of Object.keys(RUNS)) {
    const q = RUNS[k], s = M.newPlane(Object.assign({ law: 'altnp', thr: q.thr || 'auto' }, q.ini)); if (q.lever) { s.thrMode = 'man'; s.lever = q.lever; } const x = X[k] = { fin: 0, n: 9, ph: 0, a: 0 };
    for (let T = 0; T < q.end; T += 1 / 120) { let i = q.p.findIndex(p => p[0] > T); const B = i < 0 ? q.p[q.p.length - 1] : q.p[i], A = i < 1 ? B : q.p[i - 1], u = B[0] > A[0] ? (T - A[0]) / (B[0] - A[0]) : 0, v = j => A[j] + (B[j] - A[j]) * u; s.ped = v(3); M.step(s, { x: v(1), y: v(2) }, 1 / 120); x.fin = Math.max(x.fin, Math.abs(s.fin)); x.n = Math.min(x.n, s.n); x.ph = Math.max(x.ph, Math.abs(s.ph) / D); x.a = Math.max(x.a, s.a / D); }
    x.end = Math.abs(s.ph) / D;
  }
  t('Ein Pedaltritt bleibt unter der Bruchlast', X.rud1.fin > 0.4 && X.rud1.fin < 0.8, X.rud1.fin); t('Wechselnde Pedaltritte über der Bruchlast', X.rud2.fin > 1.05, X.rud2.fin); t('Knüppel allein: kaum Last am Leitwerk', X.ail.fin < 0.3, X.ail.fin); t('Knüppel allein: Flügel waagrecht', X.ail.end < 12, X.ail.end);
  t('Drücken bis etwa 0 g', X.push.n < 0.15 && X.push.n > -0.4, X.push.n); t('Normal law hält bei 67°', Math.abs(X.normal.ph - 67) < 2, X.normal.ph);
}
/* ---------- Lektionen und Fragen ---------- */
{
  const g = {}; new Function('g', 'M', src('60-lektionen.js').split('const lessonItems')[0] + src('65-uebung.js').slice(src('65-uebung.js').indexOf('const QB')) + ';g.L = LESSONS; g.Q = QB;')(g, M);
  const L = g.L.filter(l => !l.g), b = src('10-basis.js'), CMP = new Function('return ' + b.match(/const CMP = (\{[\s\S]*?\n\});/)[1])(), runs = src('50-ablauf.js'); console.log(L.length + ' Lektionen, ' + g.Q.length + ' Fragen');
  const code = (n, c) => { const [k, v] = c.split(/:(.*)/); const [a, b_] = v.split(','); t(`${n}: ${c}`, { scn: () => M.SCN[a] && (!b_ || M.TECH[b_]), cmp: () => CMP[a], pose: () => M.POSES[a], run: () => runs.includes('\n  ' + a + ': {'), hand: () => M.SCN[a], fly: () => M.SCN[a], view: () => ['behind', 'side', 'ahead', 'seat', 'path'].includes(a), slow: () => +a, tab: () => ['fly', 'cmp', 'practice'].includes(a) }[k]()); };
  L.forEach((l, i) => { const n = 'Lektion ' + (i + 1); t(n + ' vollständig', l.t && l.s && l.b && l.x && l.q && l.q.a.length === 4 && l.q.c === 0 && l.q.why && l.acts.length); t(n + ' ohne Gedankenstrich', !/[–—]/.test(JSON.stringify(l))); l.acts.forEach(a => code(n, a[0])); });
  g.Q.forEach((q, i) => { t(`Frage ${i + 1}: vier verschiedene Antworten`, new Set(q[1]).size === 4 && q[2]); if (q[3]) code(`Frage ${i + 1}`, q[3]); });
  for (const [v, w] of [[Math.cos(75 * D), 0.26], [Math.cos(60 * D), 0.5], [Math.SQRT1_2, 0.71], [2.5 * 2 / 3, 1.67], [140 * Math.SQRT2, 198]]) t('Zahl im Text ' + w, Math.abs(v - w) < Math.max(0.006, w * 0.002), v);
}
console.log(bad ? `${bad} Fehler, ${ok} in Ordnung` : `Alle ${ok} Prüfungen in Ordnung`); process.exit(bad ? 1 : 0);
