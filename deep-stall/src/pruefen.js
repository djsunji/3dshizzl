#!/usr/bin/env node
// Prüft Nickmoment, Flugphysik, Piloten, Beurteilung und Lektionsdaten von Deep Stall & T-Tail (ohne Browser). Aufruf: node deep-stall/src/pruefen.js
const M = require('./js/05-rechnen.js'), fs = require('fs'), path = require('path');
let ok = 0, bad = 0;
const t = (n, c, v) => { if (c) ok++; else { bad++; console.log('✗ ' + n + (v !== undefined ? '  (' + v + ')' : '')); } }, near = (n, v, w, d) => t(n + ' etwa ' + w, Math.abs(v - w) <= d, v), src = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8');

/* ---------- Tabellen gegen den Windkanal (NASA, Schwerpunkt 40 %) ---------- */
for (const k in M.TB) t('Tabelle ' + k + ' vollständig', M.TB[k].length === M.AT.length && M.TB[k].every(Number.isFinite));
for (const [a, d, s, w] of [[35, 0, 0, 0.005], [35, -20, 0, -0.14], [35, 20, 0, 0.21], [45, 0, 0, -0.27], [50, 20, 0, -0.14], [35, 0, 10, 0.22], [35, -20, 10, 0.03], [30, -20, 0, -0.19], [55, -20, 0, -0.60], [22, 20, 0, 0.47]]) near(`Nickmoment α ${a}, Ruder ${d}, Trimmung ${s}`, M.cmOf('T', a, d, s, 0.40), w, 0.048);
near('Wirkungsgrad T-Leitwerk 35°', M.effOf('T', 35), 0.30, 0.04); near('Wirkungsgrad tiefes Leitwerk 35°', M.effOf('L', 35), 0.70, 0.02); t('T-Leitwerk bei 10° voll wirksam', M.effOf('T', 10) > 0.97);
t('Schwerpunkt vorn: mehr nach unten', M.cmOf('T', 35, 0, 0, 0.25) < M.cmOf('T', 35, 0, 0, 0.40) - 0.1); t('Tiefes Leitwerk: losgelassen senkt sich die Nase', [18, 25, 35, 45].every(a => M.cmOf('L', a, 0, 0, 0.40) < -0.15));
t('Gefangen nur mit Trimmung oder Hilfsruder', !M.escape('T', 0, 0.40, 'hyd').locked && M.escape('T', 10, 0.40, 'hyd').locked && M.escape('T', 3, 0.40, 'tab').locked && !M.escape('T', 10, 0.25, 'hyd').locked && !M.escape('L', 10, 0.40, 'hyd').locked);
{ const g = M.glide('T', 40, 4500); near('Sinkflug bei 40°: Lage fast waagrecht', g.th / M.RD, 0, 5); near('Sinkflug bei 40°: ft/min', -g.vv / M.FT * 60, 10500, 1500); near('Widerstand gleich Auftrieb bei 45°', M.cdOf(45, M.clOf(45)) / M.clOf(45), 1, 0.12); }
near('Überziehfahrt CRJ900', M.vsOf(M.PL.T), 139, 3);

/* ---------- Vorführungen ---------- */
const R = {}, F = (i, k, o) => { const n = i + k + JSON.stringify(o || 0); return R[n] || (R[n] = M.flyScn(i, k, 130, o)); }, L = (i, k, o) => F(i, k, o).L, lost = (i, k, o) => M.lostFt(L(i, k, o));
for (const id in M.SCN) { const l = L(id, 'ok'), s = F(id, 'ok').s; t(id + ': Ereignis tritt ein', l.ev > 0); if (id === 'tab') t('tab: ohne Schirm gefangen', !l.rec); else { t(id + ': richtig abgefangen', l.rec > 0 && !l.crash, l.rec); if (M.SCN[id].ini.pus !== false) t(id + ': Beurteilung gut', M.judge(l, s, M.lostFt(l)).ok, JSON.stringify(M.judge(l, s, M.lostFt(l)).list)); t(id + ': spät kostet mehr', !L(id, 'late').rec || lost(id, 'late') > M.lostFt(l), lost(id, 'late')); } t(id + ': falsche Technik endet schlimm', !L(id, 'wrong').rec); }
// Zahlen, die in den Lektionen stehen
near('Rüttler sofort', lost('shaker', 'ok'), 650, 100); near('Drücker machen lassen', lost('pusher', 'ok'), 600, 100); t('Drei Sekunden dagegen: über 40° und Tausende Fuss', L('pusher', 'late').aMax > 40 * M.RD && lost('pusher', 'late') > 2000, L('pusher', 'late').aMax / M.RD);
{ const l = L('deep', 'none'), p = F('deep', 'none').path.filter(q => q[0] > l.ev + 45); t('Losgelassen: gefangen', !l.rec); t('Gefangen: um 40°', p.every(q => q[5] > 33 && q[5] < 47), p[0][5]); t('Gefangen: Lage fast waagrecht', p.every(q => Math.abs(q[4]) < 8), p[0][4]); near('Gefangen: Sinken', -p[p.length - 1][9], 10000, 1200); }
t('Rüttler vor Drücker vor Abriss', M.ASHAKE < M.APUSH && M.APUSH < M.ASTALL); t('Schwerpunkt 25 %: kommt von selbst heraus, 40 % nicht', L('deep', 'none', { cg: 0.25 }).rec > 0 && !L('deep', 'none', { cg: 0.40 }).rec); t('Tiefes Leitwerk kommt von selbst heraus', L('low', 'none').rec > 0); t('Hydraulik kommt heraus, Hilfsruder nicht', L('deep', 'late').rec > 0 && !L('tab', 'late').rec); t('Schirm rettet und wird gekappt', L('chute', 'ok').cut);
{ const s = M.startScn('trim'); s.noTrim = true; const P = M.newPilot('late'), l = M.newLog(s); for (let i = 0; i < 125 * 60; i++) { const u = M.flyPilot(s, P, 1 / 60); M.step(s, u, 1 / 60); M.logStep(l, s, u, 1 / 60); } t('Ohne Trimmen bleibt er gefangen, mit Trimmen nicht', !l.rec && L('trim', 'late').rec > 0); }
for (let i = 0; i < 48; i++) { const id = Object.keys(M.SCN)[i % 7], o = { cg: 0.25 + (i % 6) * 0.03, ft: 11000 + (i % 5) * 2000 }, r = F(id, Object.keys(M.TECH)[i % 4], o); t(`${id} ${JSON.stringify(o)}: endlich`, [r.s.V, r.s.th, r.s.a, r.s.pos[1]].every(Number.isFinite)); }

/* ---------- Lektionen, Fragen, Übung ---------- */
{
  const g = {}, u = src('65-uebung.js'); new Function('g', src('60-lektionen.js').split('const lessonItems')[0] + '\n' + u.slice(u.indexOf('const QB')) + ';g.L = LESSONS; g.Q = QB;')(g); g.P = new Function('return ' + u.match(/PSET = (\[[\s\S]*?\n?\s*\]);\nconst PANS/)[1])();
  const Ls = g.L.filter(l => !l.g), CMP = new Function('return ' + src('10-basis.js').match(/CMP = (\{[\s\S]*?\n\})/)[1])(), views = ['side', 'behind', 'wake', 'tail', 'nose', 'path']; console.log(Ls.length + ' Lektionen, ' + g.Q.length + ' Fragen');
  const code = (n, c) => { const [k, v] = c.split(/:(.*)/), [a, b] = v.split(','); t(`${n}: ${c}`, { scn: () => M.SCN[a] && (!b || M.TECH[b]), cmp: () => CMP[a], hand: () => a === 'rnd' || M.SCN[a], view: () => views.includes(a), slow: () => +a > 0, tab: () => ['fly', 'lab', 'cmp', 'practice'].includes(a), lab: () => v.split(',').every(p => /^(a|de|st|cg)=-?[\d.]+$|^pl=L$|^drv=tab$/.test(p)) }[k]()); };
  t('23 Lektionen', Ls.length === 23); t('16 Fragen', g.Q.length === 16);
  Ls.forEach((l, i) => { const n = 'Lektion ' + (i + 1); t(n + ' vollständig', l.t && l.s && l.b && l.x && l.q && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.acts.length > 1); t(n + ' ohne Gedankenstrich', !/[–—]/.test(JSON.stringify(l))); t(n + ': Ansicht', views.includes(l.set.view), l.set.view); t(n + ': Text knapp', l.b.replace(/<[^>]+>/g, '').length < 800, l.b.replace(/<[^>]+>/g, '').length); l.acts.forEach(a => code(n, a[0])); });
  g.Q.forEach((q, i) => { t(`Frage ${i + 1}: vier verschiedene Antworten`, new Set(q[1]).size === 4 && q[2]); t(`Frage ${i + 1} ohne Gedankenstrich`, !/[–—]/.test(JSON.stringify(q))); code(`Frage ${i + 1}`, q[3][0]); t(`Frage ${i + 1}: Ansicht`, views.includes(q[3][1])); });
  for (const k in CMP) { const c = CMP[k]; t('Vergleich ' + k, c.scn.length === c.t.length && c.nm.length === c.t.length && c.scn.every(s => M.SCN[s]) && c.t.every(s => M.TECH[s])); }
  // Übung: beim Anhalten zeigen die Instrumente, was gefragt ist
  g.P.forEach((p, i) => { const r = F(p.s, p.t, p.o), q = r.path.find(x => x[0] >= r.L.ev + p.stop) || r.path[r.path.length - 1]; t(`Übung ${i + 1} ${p.k}`, p.k === 'near' ? q[5] > 11.5 && q[5] < 15.5 && !q[12] : p.k === 'push' ? q[12] === 1 : q[5] > 28 && q[9] < -5000 && Math.abs(q[4]) < 16, q.slice(3, 13).map(x => +(+x).toFixed(1)).join(' ')); });
}
console.log(bad ? `${bad} Fehler, ${ok} in Ordnung` : `Alle ${ok} Prüfungen in Ordnung`); process.exit(bad ? 1 : 0);
