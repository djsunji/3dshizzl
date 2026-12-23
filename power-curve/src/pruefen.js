#!/usr/bin/env node
// Prüft Flugphysik, Abläufe und Lektionsdaten von Back Side of the Power Curve (ohne Browser). Aufruf: node power-curve/src/pruefen.js
const M = require('./js/05-rechnen.js'), fs = require('fs'), path = require('path');
let ok = 0, bad = 0; const t = (n, c, v) => { if (c) ok++; else { bad++; console.log('✗ ' + n + (v !== undefined ? '  (' + v + ')' : '')); } };
const src = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), near = (n, a, b, d) => t(n, Math.abs(a - b) <= d, a), { AC, std, drag, vmd, vmp, vStall, meets, leverLevel, power, thrust, FT } = M;

/* ---------- Die Kurve: Zahlen aus den Lektionen ---------- */
const c = o => std('c172', o), a = o => std('a321', o);
near('C172 VMD', vmd(c()), 70, 1); near('C172 VMP', vmp(c()), 63, 1); near('C172 Überziehen', vStall(c()), 52, 0.5); near('A321neo VMD', vmd(a()), 226, 1); near('A321neo VMP', vmp(a()), 186, 1);
near('A321neo Landestellung VMD', vmd(a({ cf: 1 })), 152, 1); near('… Überziehen', vStall(a({ cf: 1 })), 113, 1); near('… 1.23 VS', vStall(a({ cf: 1 })) * 1.23, 140, 1); near('55 t VMD', vmd(a({ m: 55000 })), 194, 1); near('93.5 t VMD', vmd(a({ m: 93500 })), 252, 1); near('45° VMD', vmd(c({ bank: 45 })), 83, 1); near('45° Überziehen', vStall(c({ bank: 45 })), 62, 0.5);
[[108, 86], [70, 56], [54, 72]].forEach(([v, l]) => near(`C172 ${v} kt Gas`, leverLevel(c(), v) * 100, l, 1)); { const m = meets(c(), 0.65); near('65 % langsam', m[0], 56, 0.5); near('65 % schnell', m[1], 88, 0.5); } near('Vollgas 1,000 ft', meets(c(), 1)[1], 119, 1); { const m = meets(c({ h: 12000 }), 1); near('12,000 ft unten', m[0], 55, 1); near('12,000 ft oben', m[1], 90, 1); } { const m = meets(a({ eng: 1, h: 25000 }), 1); near('Ein Triebwerk unten', m[0], 175, 1); near('… oben', m[1], 265, 1); }
for (const [n, k] of [['C172', c()], ['C172 Klappen', c({ cf: 1 })], ['A321neo', a()], ['A321neo Landestellung', a({ cf: 1 })]]) {
  const v = vmd(k), d = drag(k, v); t(n + ': VMD schädlich = induziert', Math.abs(d.p - d.i) < 0.03 * d.d, d.p / d.i); t(n + ': VS < VMP < VMD', vStall(k) < vmp(k) && vmp(k) < v - 2); t(n + ': links und rechts mehr', drag(k, v * 0.9).d > d.d && drag(k, v * 1.1).d > d.d); t(n + ': Leistung', power(k, vmp(k)) < power(k, v)); near(n + ': schädlich × 4', drag(k, 2 * v).p / d.p, 4, 1e-6); near(n + ': induziert × ¼', drag(k, 2 * v).i / d.i, 0.25, 0.01);
}
M.FACT.forEach(f => (f.ac === 'both' ? ['c172', 'a321'] : [f.ac]).forEach(ac => { const [x, y] = M.factV(f, ac), e = M.FW[f.w][3], r = y - x > e ? 'up' : y - x < -e ? 'down' : 'same'; t(`Übung ${f.k} ${ac}`, r === f.r, `${x.toFixed(2)} → ${y.toFixed(2)}`); }));

/* ---------- Abläufe ---------- */
const R = (id, k) => { const r = M.runScn(id, k), H = r.H; return { s: r.s, H, e: H[H.length - 1], ft: H.map(h => h.ft), kt: H.map(h => h.kt) }; }; let q = R('gust', 'front');
near('Vorderseite: Fahrt kommt zurück', q.e.kt, 95, 2.5); t('… nach einer Bö', Math.min(...q.kt) < 87); q = R('gust', 'back'); t('Rückseite: bis zum Überziehen', q.e.kt < 54, q.e.kt); t('… Höhe bleibt', Math.min(...q.ft) > 2980); q = R('gust', 'up'); t('Bö von vorn: läuft nach oben weg', q.e.kt > 75, q.e.kt); near('A321neo vorn', R('gust', 'jf').e.kt, 285, 4); t('A321neo hinten', R('gust', 'jb').e.kt < 165);
q = R('slow', 'ok'); t('Langsamflug: Höhe', Math.max(...q.ft.map(x => Math.abs(x - 3000))) < 15); { const lv = q.H.map(h => h.lv), m = Math.min(...lv), i = lv.indexOf(m); t('… Gas zurück und wieder vor', lv[0] > m + 0.1 && q.e.lv > m + 0.1 && i > 100 && i < lv.length - 60, m); }
q = R('sink', 'pull'); t('Nur ziehen: vor der Piste unten', q.s.hit && q.s.xHit < -60, q.s.xHit); { const v0 = q.H[20].vs, v1 = Math.min(...q.H.slice(120).map(h => h.vs)); t('… sinkt stärker als vorher', v1 < v0 - 80, v0 + ' → ' + v1); t('… steigt zuerst', Math.max(...q.H.slice(30, 90).map(h => h.vs)) > v0 + 100); }
for (const k of ['ok', 'thr']) { q = R('sink', k); const l = q.H.filter(h => h.x < -20).pop(); t('Tief im Anflug, ' + k + ': auf dem Gleitweg', Math.abs(l.ft - M.gpH(l.x) / FT) < 20, l.ft - M.gpH(l.x) / FT); }
q = R('mush', 'pull'); t('Vollgas, Nase hoch: sinkt weiter', q.e.vs < -80, q.e.vs); q = R('mush', 'flap'); t('Nase runter: steigt', q.e.vs > 150 && !q.s.hit, q.e.vs); { const i = q.H.findIndex(h => h.t >= 4); t('… um 70 ft Verlust', Math.abs(q.H[i].ft - Math.min(...q.ft) - 70) < 25, q.H[i].ft - Math.min(...q.ft)); }
t('Früh abgehoben: kriecht', R('lift', 'pull').e.ft < 40); t('Zuerst beschleunigen: steigt', R('lift', 'acc').e.ft > 100); near('A321neo 140 kt', R('decay', 'ok').e.kt, 140, 1.5); t('Zu spät sinkt tiefer als rechtzeitig', Math.min(...R('decay', 'late').ft) < Math.min(...R('decay', 'early').ft) - 100); t('Zu spät: unter 115 kt', Math.min(...R('decay', 'late').kt) < 115);
for (const id in M.SCN) t(id + ': Name, Dauer', M.SCN[id].n && M.SCN[id].end > 0);

/* ---------- Lektionen und Fragen ---------- */
{
  const g = {}; new Function('g', src('60-lektionen.js').split('const lessonItems')[0] + src('65-uebung.js').slice(src('65-uebung.js').indexOf('const QB')) + ';g.L = LESSONS; g.Q = QB;')(g);
  const L = g.L.filter(l => !l.g), VW = ['wall', 'side', 'behind', 'path', 'seat'], HD = ['hold', 'sink', 'mush', 'decay']; console.log(L.length + ' Lektionen, ' + g.Q.length + ' Fragen');
  const scn = (n, x, b) => { t(`${n}: Ablauf ${x},${b || 'ok'}`, M.SCN[x] && (!b || M.TECH[b])); }, bal = (n, v) => { const o = Object.fromEntries(v.split(';').map(p => p.split('='))); for (const k in o) t(`${n}: ${k}=${o[k]}`, k === 'ac' ? AC[o[k]] : k === 'y' ? 'DP'.includes(o[k]) : ['kt', 'bank', 'lv', 'h', 'm', 'cf', 'eng'].includes(k) && isFinite(+o[k])); if (o.ac && o.kt) { const k = std(o.ac, { m: +o.m || AC[o.ac].m, cf: +o.cf || 0, bank: +o.bank || 0, h: +o.h || 1000 }); t(`${n}: Fahrt über dem Überziehen, ${v}`, +o.kt >= vStall(k) && +o.kt <= M.vEnd(k)); } };
  const code = (n, x) => { const [k, v] = x.split(/:(.*)/), p = v.split(','); if (k === 'scn') scn(n, p[0], p[1]); else if (k === 'bal' || k === 'go') bal(n, v); else if (k === 'sweep') t(`${n}: ${x}`, AC[p[0]] && [1, 2].every(i => +p[i] >= vStall(std(p[0], { cf: +p[3] || 0 })) - 0.5)); else t(`${n}: ${x}`, { hand: () => HD.includes(v), view: () => VW.includes(v), slow: () => +v, tab: () => ['fly', 'curve', 'practice'].includes(v) }[k]()); };
  L.forEach((l, i) => { const n = 'Lektion ' + (i + 1), s = l.set; t(n + ' vollständig', l.t && l.s && l.b && l.x && l.q && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.acts.length); t(n + ' ohne Gedankenstrich', !/—| – /.test(JSON.stringify(l))); if (s.scn) scn(n, s.scn, s.tech); if (s.bal) bal(n, s.bal); if (s.sweep) code(n, 'sweep:' + s.sweep); if (s.hand) code(n, 'hand:' + s.hand); t(n + ' Ansicht', VW.includes(s.view)); l.acts.forEach(x => code(n, x[0])); });
  g.Q.forEach((x, i) => { t(`Frage ${i + 1}: vier verschiedene Antworten`, new Set(x[1]).size === 4 && x[2]); if (x[3]) code(`Frage ${i + 1}`, x[3]); });
}
console.log(bad ? `${bad} Fehler, ${ok} in Ordnung` : `Alle ${ok} Prüfungen in Ordnung`); process.exit(bad ? 1 : 0);
