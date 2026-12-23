#!/usr/bin/env node
// Prüft Luftdaten, Piloten, Pitch-und-Schub-Tabelle, Übung und Lektionen von Unreliable Airspeed (ohne Browser).
// Aufruf: node unreliable-airspeed/src/pruefen.js
const fs = require('fs'), path = require('path'), repo = path.join(__dirname, '..', '..');
const src = f => fs.readFileSync(path.join(__dirname, 'js', f), 'utf8'), m = { exports: {} };
new Function('module', require('./flug-auszug.js')(repo) + src('06-luftdaten.js') + '\nObject.assign(module.exports, { newAir, stepAir, startScn, stepAll, levelFor, n1Of, vRef, vmoAt, vAt, stickFor, holdPitch, tasOf, casOf, matOf, SCN, TECH, okOf, flyScn, randomPanel, readPanel, judge, FT, KT, RD });')(m);
const M = m.exports; let ok = 0, bad = 0;
const t = (n, c, v) => { if (c) ok++; else { bad++; console.log('✗ ' + n + (v !== undefined ? '  (' + v + ')' : '')); } };

/* ---------- Luftdaten: die Regeln der Prüfung müssen aus den Drücken folgen ---------- */
// Kapitän gestört, dann mit fester wirklicher Fahrt steigen, sinken oder die Fahrt ändern
function probe(pit, st, fpm, ktRate, T) {
  const s = M.startScn('free', { ft: 10000, kt: 250 }); s.air.sys[0].pit = pit; s.air.sys[0].st = st; let kt = 250; const dt = 1 / 60;
  for (let i = 0; i < T / dt; i++) { kt += ktRate * dt; s.kt = kt; s.pos[1] += fpm * M.FT / 60 * dt; s.V = M.tasOf(kt, s.pos[1]); s.M = s.V / 330; M.stepAir(s.air, s, dt); }
  return { y: s.air.sys[0], f: s.air.sys[1], kt, ft: s.pos[1] / M.FT };
}
{ const a = probe('ok', 'ok', 1500, 0, 60); t('Frei: Fahrt stimmt im Steigen', Math.abs(a.y.kt - 250) < 2, a.y.kt); t('Frei: Höhe stimmt', Math.abs(a.y.h / M.FT - a.ft) < 60, a.y.h / M.FT + ' / ' + a.ft); }
t('Drain offen: Fahrt fällt auf null', probe('drain', 'ok', 0, 0, 30).y.kt < 30); t('Drain offen: Höhe bleibt richtig', (a => Math.abs(a.y.h / M.FT - a.ft) < 60)(probe('drain', 'ok', 1500, 0, 30)));
t('Beides zu: steigt im Steigflug', probe('all', 'ok', 2000, 0, 60).y.kt > 280); t('Beides zu: fällt im Sinkflug', probe('all', 'ok', -2000, 0, 60).y.kt < 220); t('Beides zu: im Horizontalflug eingefroren', Math.abs(probe('all', 'ok', 0, 1, 40).y.kt - 250) < 3);
{ const k = (probe('all', 'ok', 2000, 0, 60).y.kt - 250) / 2; t('Beides zu: 20 bis 30 kt je 1,000 ft', k > 18 && k < 30, k); }
t('Statik zu: zu wenig im Steigflug', probe('ok', 'taped', 1500, 0, 60).y.kt < 240); t('Statik zu: zu viel im Sinkflug', probe('ok', 'taped', -1500, 0, 60).y.kt > 260); t('Statik zu: Höhe steht', Math.abs(probe('ok', 'taped', 1500, 0, 60).y.h / M.FT - 10000) < 40);
t('Statik zu, gleiche Höhe: Fahrt stimmt', Math.abs(probe('ok', 'taped', 0, 0, 30).y.kt - 250) < 2); t('Die anderen Systeme bleiben gesund', Math.abs(probe('all', 'taped', 2000, 0, 60).f.kt - 250) < 2);

/* ---------- Pitch und Schub ---------- */
{ const L = M.levelFor(10000, 250); t('FL100, 250 kt: etwa 4°', Math.abs(L.th - 3.7) < 0.3, L.th); t('FL100, 250 kt: etwa 50 % N1', Math.abs(M.n1Of(L.lever) - 50) < 2.5, M.n1Of(L.lever)); }
{ const L = M.levelFor(35000, 262); t('FL350: etwa 3°', Math.abs(L.th - 3) < 0.3, L.th); }
for (const ft of [5000, 10000, 20000, 30000]) t(`FL${ft / 100}: mehr Pitch bei weniger Fahrt`, M.levelFor(ft, 220).th > M.levelFor(ft, 280).th + 1);
// Merkwerte 10°/CLB und 5°/CLB: bleiben zwischen Überziehwarnung und VMO
for (const [th, ft] of [[10, 5000], [10, 8000], [5, 12000], [5, 20000]]) {
  const s = M.startScn('free', { ft, kt: 250 }); s.ap = s.athr = false; s.lever = 0.8; let y = 0; for (let i = 0; i < 120 * 60; i++) { y += (M.stickFor(s, M.holdPitch(s, th)) - y) * 0.05; M.stepAll(s, { x: 0, y }, 1 / 120); }
  t(`${th}° und CLB ab ${ft} ft: sicher`, s.kt > M.vAt(0, 'sw', s.pos[1], 1) * 1.15 && s.kt < M.vmoAt(s.pos[1]) && s.vv > 0, s.kt);
}

/* ---------- Alle Situationen: Lehrbuch geht gut, der Fehler nicht ---------- */
const R = {}; for (const id of Object.keys(M.SCN)) if (id !== 'free') { R[id] = M.flyScn(id, M.okOf(id), 0, 0).L; R[id + '!'] = M.flyScn(id, M.SCN[id].bad, 0, 0).L; const L = R[id]; t(`${id}: nach Lehrbuch sicher`, L.rec > 0 && !L.crash && L.stallT < 0.3 && L.over < 3, JSON.stringify(L)); t(`${id}: Knöpfe haben Namen`, M.TECH[M.okOf(id)] && M.TECH[M.SCN[id].bad]); }
t('Startabbruch unter 100 kt, mehr als halbe Piste übrig', R.covers.vStop < 100 && R.covers.stop < 1500, R.covers.vStop + ' ' + R.covers.stop); t('Zu spät bemerkt: fliegt sicher weiter', R['covers!'].rec > 0 && !R['covers!'].crash);
t('Fahrt nachfliegen: überzogen', R['climb!'].stallT > 5); t('Autopilot folgt zwei falschen: unter 175 kt', R['two!'].ktMin < 175, R['two!'].ktMin); t('Ziehen auf FL350: steigt über 4,000 ft und überzieht', (R['cruise!'].hMax - R['cruise!'].h0) / M.FT > 4000 && R['cruise!'].stallT > 5); t('Nase tief: über VMO', R['drain!'].over > 40); t('Höhenmesser geglaubt: Boden', R['static!'].crash);

/* ---------- Übungstafeln ---------- */
let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, cnt = {};
for (let i = 0; i < 400; i++) { const p = M.randomPanel(rnd); cnt[p.a] = (cnt[p.a] || 0) + 1; t(`Tafel ${i}: eindeutig`, p.kt.every((k, j) => p.good.includes(j) === Math.abs(k - p.v) < 12) && p.good.length === { none: 3, all: 0, two: 1 }[p.a] || ['capt', 'fo', 'stby'].includes(p.a) && p.good.length === 2, JSON.stringify(p)); }
t('Übung: alle Antworten kommen vor', ['capt', 'fo', 'stby', 'two', 'all', 'none'].every(k => cnt[k] > 15), JSON.stringify(cnt));

/* ---------- Lektionen und Fragen ---------- */
{
  const g = {}, u = src('65-uebung.js'); new Function('g', src('60-lektionen.js').split('const lessonItems')[0] + u.slice(u.indexOf('const QB')) + ';g.L = LESSONS; g.Q = QB;')(g);
  const L = g.L.filter(l => !l.g), VIEW = ['behind', 'side', 'nose', 'probe', 'seat', 'path']; console.log(L.length + ' Lektionen, ' + g.Q.length + ' Fragen');
  const code = (n, c) => { const [k, v] = c.split(/:(.*)/), [a, b, d] = v.split(','); t(`${n}: ${c}`, { scn: () => a === 'cruise0' || M.SCN[a] && (!b || M.TECH[b]), cmp: () => M.SCN[a], hand: () => M.SCN[a], bench: () => ['ok', 'drain', 'all', 'ice', 'cover'].includes(a) && ['ok', 'taped'].includes(b), pp: () => +a < 16 && +b <= 1 && +d >= 5000, view: () => VIEW.includes(a), slow: () => +a, vv: () => !isNaN(+a), acc: () => !isNaN(+a), q: () => ['kt', 'h', 'th', 'a', 'n1'].includes(a), truth: () => a === '1', tab: () => ['fly', 'probes', 'power', 'practice'].includes(a) }[k]()); };
  L.forEach((l, i) => { const n = 'Lektion ' + (i + 1); t(n + ' vollständig', l.t && l.s && l.b && l.x && l.q && new Set(l.q.a).size === 4 && l.q.c === 0 && l.q.why && l.acts.length); t(n + ' ohne Gedankenstrich', !/[–—]/.test(JSON.stringify(l))); t(n + ' Ansicht', VIEW.includes(l.view)); code(n, l.set); l.acts.forEach(a => code(n, a[0])); });
  g.Q.forEach((q, i) => { t(`Frage ${i + 1}: vier verschiedene Antworten`, new Set(q[1]).size === 4 && q[2]); if (q[3]) code(`Frage ${i + 1}`, q[3]); });
}
console.log(bad ? `${bad} Fehler, ${ok} in Ordnung` : `Alle ${ok} Prüfungen in Ordnung`); process.exit(bad ? 1 : 0);
