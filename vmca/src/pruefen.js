#!/usr/bin/env node
// Prüft Flugphysik, Abläufe und Lektionsdaten von VMCA & Asymmetric Thrust (ohne Browser). Aufruf: node vmca/src/pruefen.js
const M = require('./js/05-rechnen.js'), fs = require('fs'), path = require('path');
let ok = 0, bad = 0; const t = (n, c, v) => { if (c) ok++; else { bad++; console.log('✗ ' + n + (v !== undefined ? '  (' + v + ')' : '')); } };
const src = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), near = (n, a, b, d) => t(n, Math.abs(a - b) <= d, a), { std, vmc, balance, vStall, AC } = M;

/* ---------- Mindestfahrten ---------- */
near('VMCA DA42 76 kt', M.PUB.da42, 76, 0); near('VMCA A321neo 112 kt', M.PUB.a321, 112, 0); near('DA42 Flügel waagrecht 86 kt', vmc(std('da42', { bank: 0 })), 86, 1);
for (const ac of ['da42', 'a321']) {
  const A = AC[ac], v = vmc(std(ac)); t(ac + ': über VMCA hält das Ruder', balance(std(ac), v + 1).ok); t(ac + ': darunter nicht', !balance(std(ac), v - 1).ok);
  for (const kt of [v + 2, v + 10, v + 30]) { const l = balance(std(ac), kt), r = balance(std(ac, { side: 1 }), kt); t(`${ac} ${kt.toFixed(0)}: Ruder zum laufenden Triebwerk`, l.dr > 0 && r.dr < 0); t(`${ac} ${kt.toFixed(0)}: Moment im Gleichgewicht`, Math.abs(l.n) < 0.01 * Math.abs(l.Nt), l.n / l.Nt); }
  const e0 = balance(std(ac, { bank: 0 }), v + 20); t(ac + ': waagrecht schiebt zum toten Triebwerk (Wind von links, links tot)', e0.b < -0.5 * M.RD, e0.b / M.RD); t(ac + ': weniger Ruder mit Querlage', balance(std(ac), v + 20).use < e0.use);
  t(ac + ': VMCA höchstens 1.13 VSR bei grösster Masse', v <= 1.13 * vStall(A, 'to', A.m1, 1) + (ac === 'da42' ? 8 : 0), v);
}
const z = [1.5, 2, 2.5, 3].map(b => Math.abs(balance(std('da42', { bank: b }), 90).b / M.RD)); t('Schieben fast null bei 2–3° Querlage', Math.min(...z) < 0.6, z.map(x => x.toFixed(1)).join());
t('Links kritisch bei der DA42', vmc(std('da42')) > vmc(std('da42', { side: 1 })) + 3); near('Kein kritisches Triebwerk bei der A321neo', vmc(std('a321', { side: 1 })), vmc(std('a321')), 0.1);
t('Hoch oben: Überziehen vor VMCA', vStall(AC.da42, 'to', 1900, 1) > vmc(std('da42', { h: 18000, bank: 5 }))); t('85 t: Überziehen vor VMCA', vStall(AC.a321, 'to', 85000, 1) > 112); near('VMCG um 111 kt', M.vmcg(), 111, 2);
M.FACT.forEach(f => (f.ac === 'both' ? ['da42', 'a321'] : [f.ac]).forEach(ac => { const [a, b] = M.factV(f, ac), d = b - a, r = d > 0.7 ? 'up' : d < -0.7 ? 'down' : 'same'; t(`Übung ${f.k} ${ac}`, r === f.r, `${a.toFixed(1)} → ${b.toFixed(1)}`); }));

/* ---------- Abläufe, beide Seiten ---------- */
const R = (id, k, sd) => { const r = M.runScn(id, k, sd), H = r.H; return { r, s: r.s, P: r.P, off: Math.max(...H.map(h => Math.abs(h.psi))), z: Math.max(...H.map(h => Math.abs(h.z))) / M.FT, hit: !!r.s.hit, ft: H.map(h => h.ft), kt: H.map(h => h.kt), end: H[H.length - 1] }; };
for (const sd of [0, 1]) {
  const n = ' Seite ' + sd; let q = R('cut', 'ok', sd); t('Ausfall im Flug gehalten' + n, q.off < 20 && Math.abs(q.end.psi) < 3, q.off); q = R('cut', 'none', sd); t('Ohne Hände: Spirale zum toten Triebwerk' + n, (sd ? 1 : -1) * q.end.ph > 65, q.end.ph);
  q = R('feath', 'ok', sd); t('Segelstellung: steigt besser' + n, q.end.vv > R('feath', 'none', sd).end.vv + 0.7); q = R('slow', 'ok', sd); t('VMCA erreicht und abgefangen' + n, q.P.at && q.P.why === 'vmc' && !q.hit && q.end.kt > 85 && Math.abs(q.end.psi) < 8, q.P.vAt); q = R('slow', 'hold', sd); t('Festhalten: Kontrolle verloren' + n, Math.abs(q.end.ph) > 80, q.end.ph);
  for (const id of ['high', 'heavy']) { q = R(id, 'ok', sd); t(id + ': Überziehen zuerst' + n, q.P.why === 'stall' && !q.hit); } q = R('gnd', 'ok', sd); t('Piste: über VMCG unter 30 ft' + n, q.z < 30, q.z); t('Piste: zu langsam über 30 ft' + n, R('gnd', 'lo', sd).z > 30); q = R('gnd', 'stop', sd); t('Piste: Abbruch' + n, q.z < 30 && q.s.V < 3, q.z);
  for (const id of ['to', 'tod', 'ga']) { q = R(id, 'ok', sd); t(id + ': steigt, Kurs gehalten' + n, !q.hit && q.end.ft > 250 && Math.abs(q.end.psi) < 5, q.end.ft); } t('A321neo hält V2' + n, Math.abs(R('to', 'ok', sd).end.kt - 143) < 4); t('DA42 auf der blauen Linie' + n, Math.abs(R('tod', 'ok', sd).end.kt - 85) < 3); q = R('ga', 'slow', sd); t('Unter VMCL läuft der Kurs weg' + n, q.off > 12, q.off);
}
/* ---------- Lektionen und Fragen ---------- */
{
  const g = {}; new Function('g', 'M', src('60-lektionen.js').split('const lessonItems')[0] + src('65-uebung.js').slice(src('65-uebung.js').indexOf('const QB')) + ';g.L = LESSONS; g.Q = QB;')(g, M);
  const L = g.L.filter(l => !l.g), VW = ['top', 'behind', 'ahead', 'tail', 'seat'], LB = src('70-start.js'); console.log(L.length + ' Lektionen, ' + g.Q.length + ' Fragen');
  const scn = (n, a, b) => { t(`${n}: Ablauf ${a},${b || 'ok'}`, M.SCN[a] && (!b || M.TECH[b])); }, bal = (n, v) => v.split(';').forEach(p => { const [k, x] = p.split('='); t(`${n}: ${p}`, k === 'ac' ? AC[x] : k === 'x' ? ['bank', 'h', 'lv', 'cg', 'm'].includes(x) : ['kt', 'bank', 'lv', 'cg', 'h', 'm', 'side', 'feath'].includes(k) && isFinite(+x)); });
  const code = (n, c) => { const [k, v] = c.split(/:(.*)/), [a, b] = v.split(','); if (k === 'scn') scn(n, a, b); else if (k === 'bal') bal(n, v); else t(`${n}: ${c}`, { hand: () => M.SCN[a], view: () => VW.includes(a), slow: () => +a, tab: () => ['fly', 'vmca', 'practice'].includes(a) }[k]()); };
  L.forEach((l, i) => { const n = 'Lektion ' + (i + 1), s = l.set; t(n + ' vollständig', l.t && l.s && l.b && l.x && l.q && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.acts.length); t(n + ' ohne Gedankenstrich', !/—| – /.test(JSON.stringify(l))); if (s.scn) scn(n, s.scn, s.tech); if (s.bal) bal(n, s.bal); if (s.hand) scn(n, s.hand); t(n + ' Ansicht', VW.includes(s.view)); (s.labels || l.labels).forEach(b => t(`${n} Beschriftung ${b}`, LB.includes(`label('${b}'`))); l.acts.forEach(a => code(n, a[0])); });
  g.Q.forEach((q, i) => { t(`Frage ${i + 1}: vier verschiedene Antworten`, new Set(q[1]).size === 4 && q[2]); if (q[3]) code(`Frage ${i + 1}`, q[3]); });
}
console.log(bad ? `${bad} Fehler, ${ok} in Ordnung` : `Alle ${ok} Prüfungen in Ordnung`); process.exit(bad ? 1 : 0);
