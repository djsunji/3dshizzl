#!/usr/bin/env node
// Prüft Flugphysik, Piloten und Lektionsdaten von Stabiliser Trim & Runaway (ohne Browser). Aufruf: node trimmung/src/pruefen.js
const M = require('./js/05-rechnen.js'), fs = require('fs'), path = require('path');
const { FT } = M; let ok = 0, bad = 0;
const t = (n, c, v) => { if (c) ok++; else { bad++; console.log('✗ ' + n + (v !== undefined ? '  (' + v + ')' : '')); } };
const near = (n, v, w, d) => t(n + ' etwa ' + w, Math.abs(v - w) <= d, v);
const src = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');

/* ---------- Fahrt und Gleichgewicht ---------- */
for (const h of [0, 3000, 6000, 11000]) for (const kt of [160, 250, 320]) t(`CAS hin und zurück ${h} m ${kt} kt`, Math.abs(M.casOf(M.tasOf(kt, h), h) / M.KT - kt) < 0.1 || Math.abs(M.casOf(M.tasOf(kt, h), h) - kt) < 0.1);
const bal = (kt, o) => { const q = Object.assign({ kt, h: 10000 * FT, conf: 0, cg: 0.22 }, o), r = M.solve(M.AC.b732, q), u = M.newPlane('b732', { kt, ft: q.h / FT, conf: q.conf, cg: q.cg, tu: r.tu }).units; return Object.assign(r, { u, F: q.tu === undefined ? 0 : r.de * M.kF(r.q) }); };
near('250 kt: Einheiten', bal(250).u, 3.6, 0.15); near('200 kt: Einheiten', bal(200).u, 4.6, 0.15); near('300 kt: Einheiten', bal(300).u, 3.0, 0.15);
{ let last = 99; for (let kt = 170; kt <= 340; kt += 5) { const r = bal(kt); t(`${kt} kt: schneller heisst weniger Nase-hoch-Trimmung`, r.u < last, r.u); last = r.u; t(`${kt} kt: Flügel trägt Gewicht und Leitwerkslast`, Math.abs(r.Lw + r.Lt - r.W) < r.W * 0.02, r.Lw + r.Lt - r.W); } }
near('300 kt mit Trimmung für 250 kt: drücken', Math.abs(bal(300, { tu: -0.4 }).F), 56, 4); near('200 kt mit Trimmung für 250 kt: ziehen', Math.abs(bal(200, { tu: -0.4 }).F), 51, 4);
t('Drücken und Ziehen haben verschiedene Vorzeichen', bal(300, { tu: -0.4 }).F * bal(200, { tu: -0.4 }).F < 0);
{ const f = bal(250, { cg: 0.12 }), a = bal(250, { cg: 0.30 }); t('Schwerpunkt vorn: mehr Trimmung, mehr Abtrieb am Leitwerk', f.u > a.u + 0.8 && f.Lt < a.Lt - 15000, f.Lt + ' / ' + a.Lt); near('Schwerpunkt vorn: Einheiten', f.u, 4.3, 0.15); near('Schwerpunkt hinten: Einheiten', a.u, 3.1, 0.15); }
for (const [cg, u] of [[0.12, 7.5], [0.22, 5.6], [0.30, 4.1]]) near(`Start, Klappen 5, ${cg * 100} %`, bal(150, { h: 3000 * FT, conf: 5, cg }).u, u, 0.2);
near('Klemmt bei 3.6 Einheiten, 160 kt', Math.abs(bal(160, { h: 3000 * FT, conf: 5, tu: -0.4 }).F), 52, 4); { const a = Math.abs(bal(160, { h: 3000 * FT, conf: 5, tu: -2.5 }).F), b = Math.abs(bal(190, { h: 3000 * FT, conf: 5, tu: -2.5 }).F); near('Klemmt bei 1.5 Einheiten, 160 kt', a, 129, 8); t('Mit mehr Fahrt weniger Kraft', b < a, b); }

/* ---------- Nach Lehrbuch endet jede Störung gut ---------- */
const R = {}, fly = (i, k, o) => { const n = i + k + JSON.stringify(o || 0); return R[n] || (R[n] = Object.assign(M.flyScn(i, k, 110, o), {})); }, L = (i, k, o) => fly(i, k, o).L;
for (const id of Object.keys(M.SCN)) { const l = L(id, 'ok'); t(`${id}: wieder in Trimmung`, l.rec > 0 && !l.crash, l.rec); t(`${id}: zwischen 0 und 2.5 g`, l.nMax < 2.5 && l.nMin > 0, l.nMin + ' / ' + l.nMax); t(`${id}: kein Strömungsabriss`, !(l.stall > 0.5), l.stall); t(`${id}: höchstens zwei Piloten`, l.Fmax < 600, l.Fmax); }
for (const id of ['nd', 'apnd', 'stuck', 'fast', 'col']) t(`${id}: unter 150 ft Höhenverlust`, M.lostFt(L(id, 'ok')) <= 150, M.lostFt(L(id, 'ok')));

/* ---------- Was die Lektionen behaupten ---------- */
t('Zehn Sekunden später: vielfacher Höhenverlust', M.lostFt(L('nd', 'late')) > 6 * M.lostFt(L('nd', 'ok')), M.lostFt(L('nd', 'late'))); t('Zehn Sekunden später: über 222 N', L('nd', 'late').Fmax > 222, L('nd', 'late').Fmax); t('Niemand reagiert: Sturz', L('nd', 'none').crash);
{ const s = [220, 270, 320].map(kt => L('nd', 'late', { kt, ft: 14000 })), f = s.map(l => l.Fmax), h = s.map(M.lostFt), m = s.map(l => l.mis); t('Schneller: mehr Höhe', h[0] < h[1] && h[1] < h[2] && h[2] > 2.5 * h[0], h); t('Schneller: mehr Kraft', f[0] < f[1] && f[1] < f[2], f); t('Schneller: gleicher Trimmweg', Math.max(...m) - Math.min(...m) < 0.3, m); }
t('Nase hoch ohne Reaktion: Strömungsabriss', L('nu', 'none').stall > 0.5 || L('nu', 'none').ktMin < 110, L('nu', 'none').ktMin); t('Relais klemmt, nur Säule: nie in Trimmung', !(L('stuck', 'hold').rec > 0)); t('Säulenschalter: weniger Verlust als ohne', M.lostFt(L('col', 'ok')) <= M.lostFt(L('nd', 'ok')), M.lostFt(L('col', 'ok')));
t('Rad zu schwer: über 334 N', L('heavy', 'ok').Fmax > 334, L('heavy', 'ok').Fmax); t('Rad zu schwer: langsamer werden geht schneller als nachlassen und drehen', L('heavy', 'ok').rec < L('heavy', 'coaster').rec, L('heavy', 'ok').rec + ' / ' + L('heavy', 'coaster').rec); t('Nachlassen und drehen gelingt auch', L('heavy', 'coaster').rec > 0);
const X = {}; for (const k of Object.keys(M.RUNS)) X[k] = M.flyRun(k, Math.min(70, M.RUNS[k].end));
t('Ohne Machtrimmung: Sturz', X.machoff.L.ktMax > X.mach.L.ktMax + 15 && M.lostFt(X.machoff.L) > 2 * M.lostFt(X.mach.L), M.lostFt(X.machoff.L) + ' / ' + M.lostFt(X.mach.L)); t('Hände weg: schwingt um 250 kt', X.hands.L.ktMin > 215 && X.hands.L.ktMax < 285, X.hands.L.ktMin + ' / ' + X.hands.L.ktMax); t('Mutter bricht: Sturz trotz vollem Zug', M.lostFt(X.nut.L) > 800 && X.nut.L.Fmax > 500, M.lostFt(X.nut.L));
t('Direct law ohne Trimmen: Strömungsabriss', X.abslow.L.stall > 0.5 || X.abslow.L.ktMin < 125, X.abslow.L.ktMin); t('Direct law mit Trimmen: bleibt schnell', X.abfix.L.ktMin > 150, X.abfix.L.ktMin); t('Gegen den Autopiloten: Fahrt fällt', X.apfight.L.ktMin < 130, X.apfight.L.ktMin); t('Spindel hoch und runter: Höhe bleibt', M.lostFt(X.jackup.L) < 200 && M.gainFt(X.jackup.L) < 200);

/* ---------- Lektionen und Fragen ---------- */
{
  const g = {}, u = src('65-uebung.js'); new Function('g', 'M', src('60-lektionen.js').split('const lessonItems')[0].split('\nfunction ')[0] + '\n' + u.slice(u.indexOf('const QB')).split('\n];')[0] + '\n];g.L = LESSONS; g.Q = QB;')(g, M);
  const Ls = g.L.filter(l => !l.g), CMP = new Function('return ' + src('10-basis.js').match(/CMP = (\{[\s\S]*?\n\})/)[1])(), views = ['behind', 'side', 'tail', 'jack', 'cockpit', 'path']; console.log(Ls.length + ' Lektionen, ' + g.Q.length + ' Fragen');
  const code = (n, c) => { const [k, v] = c.split(/:(.*)/), [a, b] = v.split(','); t(`${n}: ${c}`, { scn: () => M.SCN[a] && (!b || M.TECH[b]), cmp: () => CMP[a], run: () => M.RUNS[a], hand: () => a === 'rnd' || M.SCN[a], view: () => views.includes(a), slow: () => +a > 0, tab: () => ['fly', 'bal', 'cmp', 'practice'].includes(a), bal: () => v.split(',').every(p => /^(kt|cg|conf|tu)=-?[\d.]+$|^by=(trim|elev)$/.test(p)) }[k]()); };
  t('24 Lektionen', Ls.length === 24); t('16 Fragen', g.Q.length === 16);
  Ls.forEach((l, i) => { const n = 'Lektion ' + (i + 1); t(n + ' vollständig', l.t && l.s && l.b && l.x && l.q && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.acts.length > 1); t(n + ' ohne Gedankenstrich', !/[–—]/.test(JSON.stringify(l))); t(n + ': Ansicht', views.includes(l.set.view), l.set.view); t(n + ': Text knapp', l.b.replace(/<[^>]+>/g, '').length < 760, l.b.length); l.acts.forEach(a => code(n, a[0])); });
  g.Q.forEach((q, i) => { t(`Frage ${i + 1}: vier verschiedene Antworten`, new Set(q[1]).size === 4 && q[2]); t(`Frage ${i + 1} ohne Gedankenstrich`, !/[–—]/.test(JSON.stringify(q))); if (q[3]) { code(`Frage ${i + 1}`, q[3][0]); t(`Frage ${i + 1}: Ansicht`, views.includes(q[3][1])); } });
}
console.log(bad ? `${bad} Fehler, ${ok} in Ordnung` : `Alle ${ok} Prüfungen in Ordnung`); process.exit(bad ? 1 : 0);
