// Prüft Rechnung, Fälle, Lektionen und Fragen. Aufruf: node pio/src/pruefen.js
const fs = require('fs'), path = require('path'), LW = require('./js/05-rechnen.js'), rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER', t); } };
const run = (k, o) => LW.run(Object.assign({}, LW.CASE[k].c, o));
// Grenze des geschlossenen Kreises: mehr Verzögerung heisst weniger erlaubte Verstärkung und langsameres Schwingen
for (const ac of ['a321', 'f22']) for (const ax of ['pitch', 'roll']) {
  let p = null; for (let d = 0; d <= 0.4001; d += 0.05) { const c = LW.critical(ac, ax, d); ok(isFinite(c.K) && c.K > 0.3 && c.K < 6, `${ac} ${ax} Grenze bei ${d}`); ok(c.hz > 0.2 && c.hz < 1.2, `${ac} ${ax} Frequenz ${c.hz}`); const l = LW.loop(ac, ax, d, c.w); ok(Math.abs(l[1] + Math.PI) < 1e-3, '180° an der Grenze'); if (p) ok(c.K < p.K && c.hz < p.hz, 'fällt mit der Verzögerung'); p = c; }
}
// Werte, die in den Lektionen stehen
const c0 = LW.critical('a321', 'pitch', 0), c1 = LW.critical('a321', 'pitch', 0.1); ok(Math.abs(c0.K - 2.6) < 0.06, 'Grenze ×2,6'); ok(Math.abs(1 - c1.K / c0.K - 0.34) < 0.05, '0,1 s kosten ein Drittel');
// Die Zeitrechnung bestätigt die Karte: 25 % unter der Grenze klingt es ab, 25 % darüber wächst es
for (const d of [0, 0.1, 0.2, 0.3]) for (const ax of ['pitch', 'roll']) { const k = LW.critical('a321', ax, d).K, A = ax === 'roll' ? 'ph' : 'th', amp = (R, a, b) => Math.max(...R.tr.filter(o => o.t > a && o.t < b).map(o => Math.abs(A === 'th' ? o.th - o.tg : o.ph))), lo = LW.run({ task: ax, K: k * 0.75, Td: d, gust: 1 }), hi = LW.run({ task: ax, K: k * 1.25, Td: d, gust: 1 }); ok(amp(lo, 14, 18) < amp(lo, 4, 8), `${ax} ${d}: darunter klingt es ab`); ok(amp(hi, 14, 18) > amp(hi, 4, 8), `${ax} ${d}: darüber wächst es`); }
// Fälle
const R = {}; for (const k in LW.CASE) for (const re of ['fight', 'free', 'soft', 'ga']) { const f = run(k), r = R[k + '.' + re] = re === 'fight' ? f : run(k, { react: re, tr: f.pio ? f.pio + (re === 'ga' ? 0.7 : 1.3) : 8 }); ok(r.tr.every(o => Object.values(o).every(v => typeof v !== 'number' || isFinite(v))), `${k}.${re}: Zahlen`); ok(r.T > 10, `${k}.${re}: Dauer`); }
const CAT = { ok: 0, bobble: 0, tight: 1, delay: 1, sens: 1, small: 0, big: 2, mode: 3, land: 0, landpio: 1, roll: 0, toronto: 1, yf22: 3 }; for (const k in CAT) ok(LW.category(R[k + '.fight']) === CAT[k], `${k}: Kategorie ${LW.category(R[k + '.fight'])}`);
for (const k of ['tight', 'delay', 'sens', 'big', 'mode', 'toronto', 'yf22']) { const m = R[k + '.fight'].pm; ok(m.lag > 145 && m.lag < 215, `${k}: Verspätung ${m.lag}`); ok(m.hz > 0.2 && m.hz < 0.8, `${k}: Frequenz ${m.hz}`); }
const end = (r, w) => { const T = Math.min(r.T, r.td[0] ? r.td[0].t : 99); return Math.max(...r.tr.filter(o => o.t > T - w && !o.gnd).map(o => Math.abs(r.A === 'ph' ? o.ph : o.th - o.tg))) / LW.DEG; };
for (const k of ['tight', 'delay', 'sens', 'big', 'mode']) for (const re of ['free', 'soft']) ok(end(R[`${k}.${re}`], 3) < 0.5 * end(R[k + '.fight'], 3), `${k}.${re}: beruhigt sich`);
ok(R['small.fight'].sat < 0.05 && R['big.fight'].satP > 0.8, 'Klippe: kleine Böe ohne, grosse mit Ruderrate'); ok(LW.CASE.big.c.gust === 2 * LW.CASE.small.c.gust && LW.CASE.big.c.K === LW.CASE.small.c.K, 'Klippe: nur die Böe ist verschieden');
ok(R['land.fight'].td[0].fpm < 400, 'normale Landung weich'); ok(R['landpio.fight'].td[0].fpm > 600, 'PIO beim Abfangen: hart'); ok(!R['landpio.ga'].td.length && !R['toronto.ga'].td.length, 'Durchstarten berührt nicht'); ok(R['landpio.ga'].tr.slice(-1)[0].h > 60, 'Durchstarten steigt'); ok(R['landpio.fight'].tr.every(o => o.th / LW.DEG < 9.7 || !o.gnd), 'kein Heckaufsetzer');
{ const y = R['yf22.fight'], z = y.tr.filter(o => o.t > 2.5 && o.t < y.td[0].t); let c = 0; for (let i = 1; i < z.length; i++) if (z[i].sy * z[i - 1].sy < 0) c++; ok(y.td[0].t > 9 && y.td[0].t < 15 && c >= 7 && c <= 14, `YF-22: ${c / 2} Schwingungen bis zum Boden`); ok(y.satP > 0.6, 'YF-22 an der Ruderrate'); ok(y.tr.slice(-1)[0].x < LW.RWY.len, 'YF-22 bleibt auf der Piste'); }
ok(run('tight', { gust: 0 }).max < 0.05, 'ohne Auslöser keine PIO');
// Lektionen
const src = rd('js/60-lektionen.js'), LES = new Function(src.slice(0, src.indexOf('let LES =')) + 'return LESSONS;')().filter(l => !l.g), html = rd('page.html'); ok(LES.length === 24, 'vierundzwanzig Lektionen');
const VAL = { view: v => /^(side|chase|tail|pilot|seq)$/.test(v), cs: v => v in LW.CASE, react: v => /^(fight|free|soft|ga)$/.test(v), rate: v => /^0\.(5|25)$/.test(v), K: v => +v > 0 && +v <= 5, Td: v => +v >= 0 && +v <= 0.4, G: v => +v > 0 && +v <= 4, R: v => +v > 0, gust: v => +v >= 0 && +v <= 8, tab: v => html.includes(`data-panel="${v}"`), fly: v => /^(pitch|roll|land)$/.test(v), ap: v => /^(ok|delay|sens|rate|sw)$/.test(v), new: v => v === '1' }, act = g => { const i = g.indexOf(':'), f = VAL[g.slice(0, i)]; return !!f && f(g.slice(i + 1)); };
for (const l of LES) { ok(l.t && l.s && l.b && l.x && l.q && l.acts.length >= 3, l.t + ': vollständig'); ok(l.q.a.length === 4 && l.q.a[l.q.c] && l.q.why && new Set(l.q.a).size === 4, l.t + ': Frage'); for (const [g, t] of l.acts) ok(t && act(g), l.t + ': Knopf ' + g); if (l.set.cs) ok(l.set.cs in LW.CASE, l.t + ': Fall'); ok(!/ß|—/.test(JSON.stringify(l)), l.t + ': Zeichen'); }
for (const m of html.matchAll(/data-g="([^"]+)"/g)) ok(act(m[1]), 'Menü ' + m[1]);
const u = rd('js/65-uebung.js'), QB = new Function(u.slice(u.indexOf('const QB = ['), u.lastIndexOf("$$('#prSeg")) + 'return QB;')(); ok(QB.length === 16, 'sechzehn Fragen'); for (const q of QB) { ok(q[1].length === 4 && new Set(q[1]).size === 4 && q[2], q[0]); if (q[3]) ok(q[3].split('|').every(act), q[0] + ': Vorführung'); }
// Übungsfälle: jede Art muss sich mit den Zufallswerten finden lassen
const prCase = new Function('LW', u.slice(u.indexOf('const rnd1'), u.indexOf('function prNew')) + 'return prCase;')(LW); for (let w = 0; w < 4; w++) for (let i = 0; i < 12; i++) ok(LW.category(prCase(w)) === w, 'Übungsfall ' + w);
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
