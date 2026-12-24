#!/usr/bin/env node
// Prüft Flugrechnung, Piloten und Lektionsdaten von Thrust Line & Pitch (ohne Browser). Aufruf: node thrust-line/src/pruefen.js
const M = require('./js/05-rechnen.js'), fs = require('fs'), path = require('path');
const { FT, RD, AC } = M; let ok = 0, bad = 0;
const t = (n, c, v) => { if (c) ok++; else { bad++; console.log('✗ ' + n + (v !== undefined ? '  (' + v + ')' : '')); } };
const near = (n, v, w, d) => t(n + ' etwa ' + w, Math.abs(v - w) <= d, v);
const src = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');

/* ---------- Gleichgewicht ---------- */
for (const h of [0, 3000, 6000, 11000]) for (const kt of [60, 160, 320]) t(`CAS hin und zurück ${h} m ${kt} kt`, Math.abs(M.casOf(M.tasOf(kt, h), h) - kt) < 0.1);
const W = A => A.m * M.G0;
for (const id in AC) {
  const A = AC[id];
  for (const conf of [0, 1]) for (const k of [1, 1.15, 1.3]) { const r = M.solve(A, { kt: A.kt[conf] * k, conf }), n = `${A.n}, ${r.kt.toFixed(0)} kt`; t(n + ': Momente im Gleichgewicht', Math.abs(r.f.Mo) < r.f.B * 0.02, r.f.Mo); t(n + ': Kräfte im Gleichgewicht', Math.abs(r.f.L + r.T * Math.sin(r.a) - W(A)) < W(A) * 0.01); t(n + ': Trimmung im Bereich', r.tu > A.TMIN && r.tu < A.TMAX, r.tu); }
  // voller Schub bei gleicher Trimmung: Vorzeichen des nötigen Ruders
  const kt = A.kt[0], l = M.solve(A, { kt }), f = M.solve(A, { kt, tu: l.tu, T: l.f.Tm }), z = M.solve(A, { kt, tu: l.tu, T: 0 });
  if (id === 'a321' || id === 'c172') { t(A.n + ': voller Schub, drücken', f.de < -0.3, f.de); t(A.n + ': Leerlauf, ziehen', z.de > 0, z.de); } else { t(A.n + ': voller Schub, ziehen', f.de > 0, f.de); t(A.n + ': Leerlauf, drücken', z.de < 0, z.de); }
}
{ // Fahrt: Ruder wirkt mit dem Quadrat, der Schub nicht
  const A = AC.a321, a = M.solve(A, { kt: 140, T: 150000 }), b = M.solve(A, { kt: 280, T: 150000 }); near('Halbe Fahrt: Ruderwirkung ein Viertel', a.f.B / b.f.B, 0.25, 0.02); near('Schubmoment bleibt gleich', a.f.MT / b.f.MT, 1, 0.001);
  const x = M.solve(A, { kt: 230, T: 80000 }).f, y = M.solve(A, { kt: 230, T: 160000 }).f; near('Doppelter Schub, doppeltes Moment', y.MT / x.MT, 2, 0.001);
  const nz = a2 => { const r = M.solve(A, { kt: a2, conf: 1, T: M.thrMax(A, M.tasOf(a2, 8000 * FT), 8000 * FT) }); return r.f.MN; }; t('Gondeln: bei grossem Anstellwinkel mehr Nase hoch', nz(130) > nz(180) && nz(130) > 0, nz(130) + ' / ' + nz(180));
  const e = (T, tr) => { const l = M.solve(A, { kt: 135, conf: 1 }); return M.solve(A, { kt: 135, conf: 1, tu: l.tu + tr, T: T * l.f.Tm }); }; t('Trimmung hoch und voller Schub: Ruder reicht nicht', !e(1, 9).ok, e(1, 9).de); t('Voller Schub, ausgetrimmt: Ruder reicht', e(1, 0).ok, e(1, 0).de); t('Halber Schub braucht weniger Ruder', e(0.5, 9).de > e(1, 9).de);
}
{ // PC-24: die abgelenkte Düse verkürzt den Hebelarm
  const A = AC.pc24, q = o => { const l = M.solve(A, { kt: 105, conf: 1 }); return Math.abs(M.solve(A, Object.assign({ kt: 105, conf: 1, T: l.f.Tm }, o)).f.arm); }; near('Arm gerade', q({ straight: true }), 0.8, 0.03); near('Arm abgelenkt', q({}), 0.5, 0.05);
}
{ // Lake: Schub fällt mit der Fahrt, das kopflastige Moment auch
  const A = AC.lake, m = kt => { const l = M.solve(A, { kt }); return l.f.Tm * A.zT; }; t('Hohe Linie: schneller heisst weniger kopflastig', m(110) > m(65), m(65) + ' / ' + m(110)); const C = AC.c172, w = kt => M.thrMax(C, M.tasOf(kt, 0), 0); t('Propellerschub fällt mit der Fahrt', w(110) < w(65));
}

/* ---------- Nur der Schub ändert sich ---------- */
const d = (r, ac, T, o) => { const x = M.flyRun(r, ac, T || 9, o); return (x.s.th - x.s.th0) / RD; };
t('A321neo, voller Schub: Nase hoch', d('up', 'a321') > 3); t('A321neo, Leerlauf: Nase tief', d('down', 'a321') < -0.7); t('Lake, volle Leistung: Nase tief', d('up', 'lake', 7) < -3); t('Lake, Leerlauf: Nase hoch', d('down', 'lake', 6) > 0.7); t('Cessna, volle Leistung: Nase hoch', d('up', 'c172', 8) > 2.5); t('Cessna, Leerlauf: Nase tief', d('down', 'c172', 6) < -0.7);
{ const p = M.flyRun('up', 'pc24', 9).L; t('PC-24: wenig, zuerst Nase tief', p.dMax < 0 && p.dMax > -3, p.dMax); }
{ const s = [170, 230, 290].map(kt => d('up', 'a321', 9, { kt })); t('Langsam steigt die Nase am meisten', s[0] > s[1] && s[1] > s[2], s); }
t('Gerade Düse taucht mehr', d('up', 'pc24', 7, { conf: 1, straight: true }) < d('up', 'pc24', 7, { conf: 1 }) - 0.2);
t('Normal law: Nase bleibt fast stehen', Math.abs(M.flyRun('fbw', 'a321').L.dMax) < 3, M.flyRun('fbw', 'a321').L.dMax); t('Normal law: Bahn bleibt', Math.abs(M.flyRun('fbw', 'a321').s.gam / RD) < 1);
t('Schub weg im Steigflug: A321neo Nase tief', d('climbcut', 'a321', 8) < -4); t('Schub weg im Steigflug: Lake Nase hoch', d('climbcut', 'lake', 8) > 3);
{ const l = M.flyRun('long', 'lake').s, a = M.flyRun('long', 'a321').s, av = ac => { const p = M.flyRun('long', ac, 200).path.slice(-90); return p.reduce((s, q) => s + q[2], 0) / p.length; }; t('Lake wird schneller', av('lake') > AC.lake.kt[0] + 3, av('lake')); t('A321neo wird langsamer', av('a321') < AC.a321.kt[0] - 3, av('a321')); t('Beide steigen', l.pos[1] > AC.lake.ft * FT && a.pos[1] > AC.a321.ft * FT); }

/* ---------- Vorführungen ---------- */
const R = {}, F = (i, k) => R[i + k] || (R[i + k] = M.flyScn(i, k, 110)), J = (i, k) => { const x = F(i, k); return M.judge(x.L, x.s); };
for (const id in M.SCN) for (const k of M.SCN[id].t) { const j = J(id, k); if (k === 'ok') t(`${id}: nach Lehrbuch alles erfüllt`, j.ok, JSON.stringify(j.list.filter(q => !q[0]))); else t(`${id}, ${k}: nicht alles erfüllt`, !j.ok); }
near('Durchstarten: höchste Lage', F('ga', 'ok').L.thMax, 17, 3); t('Durchstarten ohne Hand: weit über 30°', F('ga', 'none').L.thMax > 30); t('Durchstarten spät: dazwischen', F('ga', 'late').L.thMax > F('ga', 'ok').L.thMax + 4); t('Lake ohne Hand: mehr Höhe verloren', M.lostFt(F('galake', 'none').L) > M.lostFt(F('galake', 'ok').L) + 50, M.lostFt(F('galake', 'none').L));
t('Voller Schub und Trimmung hoch: Ruder am Anschlag, Abriss', F('trim', 'full').L.stop > 3 && F('trim', 'full').L.stall > 1 && F('trim', 'full').L.thMax > 30, F('trim', 'full').L.thMax);
{ const a = F('stall', 'ok').L, b = F('stall', 'thrust').L; t('Schub zuerst: etwa doppelt so lange am Abriss', b.stall > 1.7 * a.stall, a.stall + ' / ' + b.stall); t('Schub zuerst: weniger Höhe verloren', M.lostFt(b) < M.lostFt(a), M.lostFt(a) + ' / ' + M.lostFt(b)); }
t('Nur Schub: gedämpft ruhig', F('tot', 'ok').L.rec > 0); t('Nur Schub: allein gelassen schwingt sie weiter', !F('tot', 'none').L.rec);

/* ---------- Lektionen und Fragen ---------- */
{
  const g = {}, u = src('65-uebung.js'); new Function('g', 'M', src('60-lektionen.js').split('const lessonItems')[0].split('\nfunction ')[0] + '\n' + u.slice(u.indexOf('const QB')).split('\n];')[0] + '\n];g.L = LESSONS; g.Q = QB;')(g, M);
  const Ls = g.L.filter(l => !l.g), CMP = new Function('return ' + src('10-basis.js').match(/CMP = (\{[\s\S]*?\n\})/)[1])(), views = ['side', 'arm', 'behind', 'tail', 'path', 'quart']; console.log(Ls.length + ' Lektionen, ' + g.Q.length + ' Fragen');
  const code = (n, c) => { const [k, v] = c.split(/:(.*)/), [a, b] = v.split(','), f = { scn: () => M.SCN[a] && (!b || M.SCN[a].t.includes(b)), cmp: () => CMP[a], run: () => M.RUNS[a] && AC[b], hand: () => M.SCN[a], view: () => views.includes(a), slow: () => +a > 0, tab: () => ['fly', 'lab', 'cmp', 'practice'].includes(a), lab: () => v.split(',').every(p => /^(T|kt|cg|conf|tr|straight)=-?[\d.]+$/.test(p) || (/^ac=/.test(p) && AC[p.slice(3)])) }[k]; t(`${n}: ${c}`, f && f()); };
  t('23 Lektionen', Ls.length === 23); t('16 Fragen', g.Q.length === 16);
  Ls.forEach((l, i) => { const n = 'Lektion ' + (i + 1); t(n + ' vollständig', l.t && l.s && l.b && l.x && l.q && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.acts.length > 1); t(n + ' ohne Gedankenstrich', !/[–—]/.test(JSON.stringify(l))); t(n + ': Ansicht', views.includes(l.set.view), l.set.view); t(n + ': Text knapp', l.b.replace(/<[^>]+>/g, '').length < 760, l.b.length); l.acts.forEach(a => code(n, a[0])); for (const k of ['run', 'scn', 'cmp']) if (l.set[k]) code(n, k + ':' + l.set[k]); });
  g.Q.forEach((q, i) => { t(`Frage ${i + 1}: vier verschiedene Antworten`, new Set(q[1]).size === 4 && q[2]); t(`Frage ${i + 1} ohne Gedankenstrich`, !/[–—]/.test(JSON.stringify(q))); if (q[3]) { code(`Frage ${i + 1}`, q[3][0]); if (q[3][1]) t(`Frage ${i + 1}: Ansicht`, views.includes(q[3][1]), q[3][1]); } });
}
console.log(bad ? `${bad} Fehler, ${ok} in Ordnung` : `Alle ${ok} Prüfungen in Ordnung`); process.exit(bad ? 1 : 0);
