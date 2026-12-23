// Prüft Rechenkern, Lektionstexte und Knöpfe ohne Browser. Aufruf: node treibstoffablass/src/pruefen.js
const fs = require('fs'), path = require('path'), J = require('./js/05-rechnen.js'), A = J.AC; let n = 0, bad = 0;
const ok = (b, t) => { n++; if (!b) { bad++; console.log('FEHLER', t); } }, near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${(+a).toFixed(2)} statt ${b} ± ${d}`);
// Massen und Fahrwerk
near(A.MTOW, 351.5, 0.05, 'MTOW'); near(A.MLW, 266.3, 0.05, 'MLW'); near(A.MLW - A.ZFW, 31.3, 0.05, 'Fuel to remain'); near(J.sinkLim(A.MLW), 600, 1, '10 ft/s bei MLW'); near(J.sinkLim(A.MTOW), 360, 1, '6 ft/s bei MTOW'); near(J.sinkLim(340), 392, 3, 'Grenze bei 340 t'); near(J.sinkE(300, 400) / J.sinkE(300, 200), 4, 1e-6, 'doppelte Sinkrate, vierfache Energie');
// Ablassen
for (const t of [290, 320, 345, 351]) near(J.sum(J.load(t)), t - A.ZFW, 0.01, `Betankung ${t} t`);
{ const k = J.load(345), o = { arm: 1, l: 1, r: 1, tgt: 0, burn: 0, one: false }; near(J.tankStep(k, o, 0.01).q, 2.6, 0.01, 'Menge mit Mitteltank'); for (let i = 0; i < 9000; i++) J.tankStep(k, o, 0.02); near(k.l, A.MIN, 0.06, 'Rest links'); near(k.r, A.MIN, 0.06, 'Rest rechts'); near(k.c, 0, 0.02, 'Mitteltank leer'); }
{ const k = J.load(345), o = { arm: 0, l: 1, r: 1, tgt: 0, burn: 0, one: false }; near(J.tankStep(k, o, 1).q, 0, 1e-9, 'ohne ARM fliesst nichts'); }
// Verdunsten (Umweltbundesamt, 5.000 ft)
for (const [t, s] of [[20, 0.04], [10, 0.12], [0, 0.32], [-10, 0.59]]) near(J.ground(1524, t), s, 0.015, `Anteil am Boden bei ${t} °C`); for (const t of [-10, 5, 20]) ok(J.ground(610, t) > J.ground(1829, t) && J.ground(1829, t) > J.ground(3048, t), 'höher ist weniger'); near(J.fallTime(610), 12, 1, 'Fallzeit aus 2.000 ft');
// Staffelung (Doc 4444)
for (const [a, s, h, w] of [[-5, 8, 0, 0], [-5, 12.5, 0, 1], [13, 0, 0, 1], [-20, 0, 0, 0], [-20, 0, 1000, 1], [-20, 0, -2000, 0], [-20, 0, -3000, 1], [-56, 0, 0, 1], [5, 0, 0, 0]]) ok(J.sep(a, s, h).ok === !!w, `Staffelung ${a}/${s}/${h}`);
// Steigen
ok(J.climb(A.MTOW, 'app', 0).ok && J.climb(A.MTOW, 'land', 0).ok, 'erfüllt die Gradienten'); near(J.climb(300, 'app', 0).need, 2.1, 1e-9, 'Approach Climb'); near(J.climb(300, 'land', 0).need, 3.2, 1e-9, 'Landing Climb'); ok(!J.climb(340, 'app', 1).ok, 'heiss und hoch reicht nicht');
// Landungen
{ const a = J.land({ W: 266.3, sink: 180, flap: 25, brk: 'ab', wet: false, rev: true }), b = J.land({ W: 340, sink: 180, flap: 25, brk: 'ab', wet: false, rev: true }), c = J.land({ W: 340, sink: 480, flap: 25, brk: 'ab', wet: false, rev: true });
  near(a.Vref, 155, 1, 'Vref 266 t'); near(b.Vref, 175, 1, 'Vref 340 t'); near(a.stop.x, 2050, 40, 'Halt 266 t'); near(b.stop.x, 2500, 40, 'Halt 340 t'); near(b.share / a.share, 1.85, 0.25, 'Bremsenergie etwa doppelt'); ok(!a.over && b.over && !b.hard && c.hard, 'Übergewicht und hart'); }
for (const W of [230, 290, 351]) for (const flap of [25, 30]) for (const brk of ['ab', 'max']) for (const wet of [false, true]) for (const rev of [false, true]) { const R = J.land({ W, sink: 300, flap, brk, wet, rev }); ok(R.stop && !R.out && (R.share < 1 || (W === 351 && brk === 'max' && !rev)) && R.tr.every(o => Object.values(o).every(v => typeof v !== 'number' || isFinite(v))), `Landung ${W}/${flap}/${brk}/${wet}/${rev}`); }
// Ganze Flüge
const F = p => J.flight({ tow: 345, plan: p }), j = F('jett'), b = F('burn'), w = F('now'); near((j.e('mlw').t - j.e('on').t) / 60, 27, 1, 'Ablassen dauert'); near(j.dumped, 71, 1, 'abgelassen'); near(j.e('td').t / 60, 48, 1.5, 'zurück mit Ablassen'); near(b.e('td').t / 3600, 7.9, 0.2, 'zurück nach Verbrennen'); near(w.e('td').t / 60, 12, 1, 'sofort zurück'); near(w.W, 341, 1, 'Gewicht sofort'); ok(j.W < A.MLW && b.W < A.MLW, 'unter MLW gelandet');
for (const tow of [290, 320, 351]) for (const p of ['jett', 'burn', 'now']) { const R = J.flight({ tow, plan: p }); ok(R.e('stop') && R.tr.every((o, i) => isFinite(o.x + o.z + o.h + o.W) && (!i || o.t >= R.tr[i - 1].t)), `Flug ${tow}/${p}`); }
// Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), LES = new Function(src.slice(0, src.indexOf('let LES =')) + 'return LESSONS;')().filter(l => !l.g); ok(LES.length === 25, 'fünfundzwanzig Lektionen');
for (const l of LES) { ok(l.t && l.s && l.b && l.x && l.q && l.acts.length >= 3, l.t + ': vollständig'); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.a[l.q.c] && l.q.why, l.t + ': Frage'); ok(l.acts.every(a => /^(tab|rate|view|plan|tow|ev|arm|noz|rem|fill|h|temp|place|tr|cfg|cw|hot|lw|sink|flap|brk|wet|rev|lat):[\w.-]+$/.test(a[0])), l.t + ': Knöpfe'); ok(!/ß|—/.test(JSON.stringify(l)), l.t + ': Zeichen'); }
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
