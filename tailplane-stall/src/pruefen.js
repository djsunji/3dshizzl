#!/usr/bin/env node
// Prüft Flugphysik, Piloten, Strömung und Lektionsdaten von Tailplane Stall (ohne Browser). Aufruf: node tailplane-stall/src/pruefen.js
const M = require('./js/05-rechnen.js'), fs = require('fs'), path = require('path');
let ok = 0, bad = 0;
const t = (n, c, v) => { if (c) ok++; else { bad++; console.log('✗ ' + n + (v !== undefined ? '  (' + v + ')' : '')); } };
const near = (n, v, w, d) => t(n + ' etwa ' + w, Math.abs(v - w) <= d, v), src = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), at = o => M.solve(o).at;

/* ---------- Anströmwinkel des Leitwerks gegen die NASA-Flugversuche ---------- */
near('Klappen 0 auf 40 bei 90 kt', at({ kt: 90, f: 40 }) - at({ kt: 90, f: 0 }), -14, 2); near('Klappen 0 auf 10', at({ kt: 90, f: 10 }) - at({ kt: 90, f: 0 }), -7, 1.5); near('Klappen 30 auf 40', at({ kt: 90, f: 40 }) - at({ kt: 90, f: 30 }), -1, 0.8);
near('Schub, Klappen 40', at({ kt: 90, f: 40, CT: 0.1 }) - at({ kt: 90, f: 40, CT: 0 }), -3, 1); near('Schub, Klappen 10', at({ kt: 90, f: 10, CT: 0.1 }) - at({ kt: 90, f: 10, CT: 0 }), -7, 1);
for (const f of M.FL) { let l = 99; for (let kt = 65; kt <= 110; kt += 5) { const r = M.solve({ kt, f }); t(`Klappen ${f}, ${kt} kt: schneller heisst mehr Luft von oben`, r.at < l, r.at); l = r.at; t(`Klappen ${f}, ${kt} kt: sauberes Leitwerk hält`, !r.st && r.mar > 5, r.mar); t(`Klappen ${f}, ${kt} kt: Auftrieb trägt Gewicht und Leitwerk`, Math.abs(r.Lw + r.Lt - r.W) < 1); } }
for (const kt of [70, 85, 100]) { let l = 99; for (const k of ['clean', 'inter', 'boot', 'horn']) { const r = M.solve({ kt, f: 20, ice: k }); t(`${kt} kt ${k}: Eis rückt die Grenze heran`, r.mar < l, r.mar); l = r.mar; } }
{ const a = M.solve({ kt: 85, f: 20, cg: 0.15 }), b = M.solve({ kt: 85, f: 20, cg: 0.36 }), c = M.solve({ kt: 85, f: 40, cg: 0.15 }); t('Schwerpunkt vorn: mehr Abtrieb', a.Lt < b.Lt - 1500, a.Lt + ' / ' + b.Lt); t('Mehr Klappen: mehr Abtrieb', c.Lt < a.Lt - 800, c.Lt); t('Schwerpunkt vorn: Ruder weiter oben', a.de > b.de + 3); }
// Zahlen, die in den Lektionen stehen
near('Lektion: Klappen 0', at({ kt: 85, f: 0 }), 1, 0.6); near('Lektion: Klappen 20', at({ kt: 85, f: 20 }), -9, 0.6); near('Lektion: Klappen 40', at({ kt: 85, f: 40 }), -13, 0.6);
for (const [k, w] of [['clean', -22], ['inter', -19], ['boot', -13], ['horn', -10]]) near('Lektion: Grenze ' + k, M.solve({ kt: 85, f: 20, ice: k }).cr, w, 0.6);
{ const r = M.solve({ kt: 85, f: 30, ice: 'boot' }); t('Lektion: Blase ohne Abriss', r.bub > 0.6 && r.x < 0.05, r.bub + ' / ' + r.x); t('Lektion: Klappen 40 mit Hörnern abgerissen', M.solve({ kt: 85, f: 40, ice: 'horn' }).st); t('Lektion: Leerlauf hält, viel Leistung nicht', !M.solve({ kt: 80, f: 40, ice: 'boot', CT: 0 }).st && M.solve({ kt: 80, f: 40, ice: 'boot', CT: 0.2 }).st); t('Lektion: 110 kt an der Grenze', M.solve({ kt: 110, f: 20, ice: 'horn' }).mar < 0.5 && M.solve({ kt: 70, f: 20, ice: 'horn' }).mar > 3); }
t('Überziehfahrt sinkt mit Klappen und steigt mit Eis', M.vsOf(0) > M.vsOf(20) && M.vsOf(20) > M.vsOf(40) && M.vsOf(10, true) > M.vsOf(10) + 5);

/* ---------- Vorführungen ---------- */
const R = {}, L = (i, k, o) => { const n = i + k + JSON.stringify(o || 0); return (R[n] || (R[n] = M.flyScn(i, k, 60, o))).L; }, show = Object.keys(M.SCN).filter(k => !M.SCN[k].hide);
for (const id of show) { const l = L(id, 'ok'); t(`${id}: richtig abgefangen`, l.st > 0 && l.rec > 0 && !l.crash, l.rec); t(`${id}: unter 450 ft Verlust`, M.lostFt(l) <= 450, M.lostFt(l)); t(`${id}: Beurteilung gut`, M.judge(l, R[id + 'ok0'].s, M.lostFt(l)).ok, JSON.stringify(M.judge(l, R[id + 'ok0'].s, M.lostFt(l)).list.filter(q => !q[0]))); for (const k of ['late', 'wrong', 'none']) t(`${id} ${k}: schlechter als richtig`, L(id, k).crash || !L(id, k).rec || M.lostFt(L(id, k)) > M.lostFt(l), M.lostFt(L(id, k))); }
{ const l = L('power', 'ok'); near('NASA-Flug: steilste Lage', l.thMin / M.RD, -38, 4); t('NASA-Flug: Höhenverlust 100 bis 350 ft', M.lostFt(l) >= 100 && M.lostFt(l) <= 350, M.lostFt(l)); near('NASA-Flug: grösste Kraft', l.Fmax, 756, 110); }
t('Leitwerk: falsche Technik endet schlimm', L('flap', 'wrong').crash && M.lostFt(L('power', 'wrong')) > 1000); t('Flügel: falsche Technik endet schlimm', L('wing', 'wrong').crash); t('Leitwerk: keine Überziehwarnung vor dem Abriss', R.flapok0.path.filter(p => p[8] < 0.4 && p[0] < L('flap', 'ok').st).every(p => p[5] < 8));
for (const o of [{ kt: 90 }]) t('Übung: Klappen bei 90 kt reisst ab', L('flap', 'none', o).st > 0); for (const o of [{ f: 20, kt: 78 }, { ft: 3000 }, { f: 10, kt: 86 }]) { const l = L('wing', 'none', o); t('Übung: Flügel reisst ab ' + JSON.stringify(o), l.st > 0 && l.st < 40, l.st); }
// Vergleiche: nur Klappen 40 und nur das Eis nach dem Ausfall reissen ab
t('Klappen 10 und 20 halten, 40 nicht', !L('final', 'late', { tgt: 10 }).st && !L('final', 'late', { tgt: 20 }).st && L('final', 'late', { tgt: 40 }).st > 0); t('Ohne und mit wenig Eis hält es', !L('flap', 'late', { ice: 'clean' }).st && !L('flap', 'late', { ice: 'inter' }).st);
{ const P = k => M.flyRun(k).path, F = (k, a, b) => P(k).filter(p => p[0] > a && p[0] < b).map(p => p[10]); t('Drücken mit Eis: die Kraft kehrt sich um', Math.max(...F('push', 9, 11.2)) > 150 && Math.min(...F('push', 7.8, 11)) < 0, Math.max(...F('push', 9, 11.2))); t('Drücken ohne Eis: es bleibt beim Drücken', Math.max(...F('pushclean', 8.8, 11.1)) < 10, Math.max(...F('pushclean', 8.8, 11.1))); for (const k of ['flapseq', 'flapice', 'safe']) { const p = P(k), f = M.flyRun(k).L; t(k + ': kein Abriss', p.every(q => q[8] < 0.1)); t(k + ': Fahrt bleibt', p.every(q => Math.abs(q[2] - M.RUNS[k].ini.kt) < 4), f.ktMax); } }
// Zufällige Lagen: die Rechnung bleibt endlich
for (let i = 0; i < 120; i++) { const id = show[i % show.length], o = { kt: M.SCN[id].ini.kt + (i % 7) - 3, cg: 0.16 + (i % 5) * 0.03 }, r = M.flyScn(id, ['ok', 'late', 'wrong', 'none'][i % 4], 40, o); t(`${id} ${JSON.stringify(o)}: endlich`, [r.s.V, r.s.th, r.s.at, r.s.F, r.s.pos[1]].every(Number.isFinite)); }

/* ---------- Umströmung des Schnitts ---------- */
{
  const g = {}, b = src('32-bild.js'), pre = 'const DEG = Math.PI / 180, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u, TL = { t: 0.125, m: -0.018, uh: 0.6 };', th = src('30-flugzeug.js').match(/const thick = .*/)[0];
  new Function('g', pre + th + b.slice(b.indexOf('function panelSolve'), b.indexOf('/* ---------- Schnitt neben')) + ';g.S = tailShape; g.P = panelSolve;')(g); const v = [0, 0];
  for (const [de, bub, x, al] of [[0, 0, 0, 0], [-3, 0, 0, -9], [0, 1, 0, -12], [10, 1, 1, -17], [-14, 1, 1, -20], [24, 1, 1, -14]]) { const D = g.S(de, bub, x), f = g.P(D.P, D.te, al * Math.PI / 180); let worst = 0; for (let k = 0; k < D.P.length; k += 3) { const a = D.P[k], c = D.P[(k + 1) % D.P.length]; f((a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + (k < D.te ? 0.02 : -0.02), v); worst = Math.max(worst, Math.hypot(...v)); } t(`Strömung ${de}/${bub}/${x}: endlich und nicht zu schnell`, Number.isFinite(worst) && worst < 6, worst); f(-30, 0, v); t(`Strömung ${de}/${bub}/${x}: weit vorn ungestört`, Math.abs(v[0] - Math.cos(al * Math.PI / 180)) < 0.03); f(3, 0, v); }
  const D = g.S(-3, 0, 0), f = g.P(D.P, D.te, -9 * Math.PI / 180); f(0.3, -0.12, v); const lo = Math.hypot(...v); f(0.3, 0.12, v); t('Saugseite liegt unten', lo > Math.hypot(...v) + 0.1, lo);
}

/* ---------- Lektionen und Fragen ---------- */
{
  const g = {}, u = src('65-uebung.js'); new Function('g', 'M', src('60-lektionen.js').split('const lessonItems')[0] + '\n' + u.slice(u.indexOf('const QB')).split('\n];')[0] + '\n];g.L = LESSONS; g.Q = QB;')(g, M);
  const Ls = g.L.filter(l => !l.g), CMP = new Function('return ' + src('10-basis.js').match(/CMP = (\{[\s\S]*?\n\})/)[1])(), views = ['behind', 'side', 'air', 'tail', 'tuft', 'path']; console.log(Ls.length + ' Lektionen, ' + g.Q.length + ' Fragen');
  const code = (n, c) => { const [k, v] = c.split(/:(.*)/), [a, b] = v.split(','); t(`${n}: ${c}`, { scn: () => M.SCN[a] && (!b || M.TECH[b]), cmp: () => CMP[a], run: () => M.RUNS[a], hand: () => a === 'rnd' || M.SCN[a], view: () => views.includes(a), slow: () => +a > 0, tab: () => ['fly', 'lab', 'cmp', 'practice'].includes(a), lab: () => v.split(',').every(p => /^(kt|cg|f|CT)=[\d.]+$|^ice=(clean|inter|boot|horn)$/.test(p)) }[k]()); };
  t('24 Lektionen', Ls.length === 24); t('16 Fragen', g.Q.length === 16);
  Ls.forEach((l, i) => { const n = 'Lektion ' + (i + 1); t(n + ' vollständig', l.t && l.s && l.b && l.x && l.q && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.acts.length > 1); t(n + ' ohne Gedankenstrich', !/[–—]/.test(JSON.stringify(l))); t(n + ': Ansicht', views.includes(l.set.view), l.set.view); t(n + ': Text knapp', l.b.replace(/<[^>]+>/g, '').length < 800, l.b.length); l.acts.forEach(a => code(n, a[0])); });
  g.Q.forEach((q, i) => { t(`Frage ${i + 1}: vier verschiedene Antworten`, new Set(q[1]).size === 4 && q[2]); t(`Frage ${i + 1} ohne Gedankenstrich`, !/[–—]/.test(JSON.stringify(q))); if (q[3]) { code(`Frage ${i + 1}`, q[3][0]); t(`Frage ${i + 1}: Ansicht`, views.includes(q[3][1])); } });
}
console.log(bad ? `${bad} Fehler, ${ok} in Ordnung` : `Alle ${ok} Prüfungen in Ordnung`); process.exit(bad ? 1 : 0);
