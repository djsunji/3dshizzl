// Prüft die Rechnungen und die Zahlen in den Lektionen ohne Browser. Aufruf: node intersection-takeoff/src/pruefen.js
const IS = require('./js/06-isec.js'), fs = require('fs'), path = require('path'); let n = 0, bad = 0;
const ok = (b, t) => { n++; if (!b) { bad++; console.log('FEHLER', t); } }, near = (a, b, d, t) => ok(a !== null && a !== undefined && Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const D = c => Object.assign(IS.DAY(), c || {}), K = (c, al) => IS.calc(D(c), al !== false);
// Start von c.pos mit den Zahlen für c.num
const F = (c, num, ev, o) => { const q = D(c), al = !(o && o.al === false); return IS.sim(q, IS.calc(Object.assign({}, q, num ? { pos: num } : {}), al), { ev: ev || 'none', toga: o && o.toga || null }); };
// Aufrollen: Werte aus der Airbus-Tabelle und die der Lektionen
const lu = (ac, man, st, X, L, N, t) => { const l = IS.luOf(ac, man, st, X); near(l.L, L, 0.15, t + ' Hauptfahrwerk'); near(l.N, N, 0.15, t + ' Bugrad'); near(l.N - l.L, IS.AC[ac].WB, 0.01, t + ' Radstand'); return l; };
lu('a321', 'tight', 73.1, 3, 12.6, 29.5, 'A321 90°'); lu('a321', 'tight', 60, 3, 17.3, 34.2, 'A321 60°'); lu('a321', 'tight', 45, 3, 24.4, 41.3, 'A321 45°'); lu('a321', 'line', 73.1, 3, 82.5, 99.4, 'A321 gelbe Linie'); lu('a321', 'back', 73.1, 3, 21.0, 37.9, 'A321 180°');
ok(!lu('a350', 'tight', 64.2, 4, 24.3, 52.9, 'A350 90°').tight, 'A350: Abstand zum Rand reicht'); ok(IS.luOf('a350', 'tight', 72, 4).tight, 'A350 mit 72°: zu nah am Rand');
near(IS.STD.lt, 12.6, 0.1, 'Abzug TORA'); near(IS.STD.la, 29.5, 0.1, 'Abzug ASDA');
for (const ac of ['a321', 'a350']) { let l = 1e9; for (let st = 35; st <= IS.AC[ac].st; st += 2) { const v = IS.luOf(ac, 'tight', st, IS.AC[ac].X).L; ok(v < l, `${ac} ${st}°: mehr Lenkung kürzer`); l = v; } for (const man of ['tight', 'line', 'back']) { const T = IS.luOf(ac, man, IS.AC[ac].st, IS.AC[ac].X).tr, e = T[T.length - 1]; near(Math.min(Math.abs(e.a), Math.abs(e.a - 360)), 0, 0.5, ac + man + ' gerade'); near(e.z, 0, 0.8, ac + man + ' auf der Mittellinie'); } }
// Höchste Massen
const R = (pos, sfc, al) => IS.rtom(D({ pos, sfc }), al !== false).m / 1000;
[['A', 'dry', 89], ['B', 'dry', 86.4], ['C', 'dry', 75.7], ['A', 'wet', 89], ['B', 'wet', 81.5], ['C', 'wet', 71.5]].forEach(([p, s, m]) => near(R(p, s), m, 0.1, `höchste Masse ${p} ${s}`)); ok(R('C', 'dry', false) > 76, 'ohne Abzug scheinen 76 t zu gehen');
// Startdaten
{ const a = K({ pos: 'A' }), b = K(), c = K({ pos: 'C' }), l = K({ pos: 'C', m: 74000 }), w = K({ sfc: 'wet' }); near(a.flex, 47, 0, 'Flex A'); near(b.flex, 40, 0, 'Flex B'); near(w.flex, 31, 0, 'Flex B nass'); ok(l.ok && l.flex === null, 'C 74 t TOGA'); ok(!c.ok, 'C 78 t geht nicht');
  near(a.lo, 121, 1, 'V1 von A, tief'); near(a.hi, 145, 1, 'V1 von A, hoch'); near(b.v1, 135, 0.5, 'V1 von B'); ok(b.hi - b.lo < 1.5, 'B: ein einziger V1'); near(w.v1, 127, 0.6, 'V1 B nass'); near(a.vr, 145, 0.5, 'VR'); near(b.v2, 149, 0.5, 'V2'); near(a.vr, b.vr, 0.01, 'VR gleich'); }
// Starts
{ const g = F(), x = F({}, 'A'), s = F({}, null, 'stop'); near(g.endFt, 225, 3, 'B richtig'); near(x.endFt, 138, 3, 'B mit Zahlen für A'); near(g.lofLeft - x.lofLeft, 118, 10, 'später abgehoben'); near(s.stopLeft, 346, 5, 'Halt von B');
  const w = F({ sfc: 'wet' }, 'A', 'go'); ok(w.endFt === null || w.endFt <= 0, 'nass: am Pistenende am Boden'); near(w.vEnd, 147, 1.5, 'nass: 147 kt'); near(F({}, 'A', 'go').endFt, 10, 2, 'trocken 10 ft');
  const c = F({ pos: 'C' }, 'A'); near(c.endFt, 4, 1, 'C mit Zahlen für A'); near(c.lofLeft, 66, 4, 'C: 66 m'); ok(F({ pos: 'C' }, 'A', 'none', { toga: 'late' }).endFt > c.endFt + 10, 'TOGA hilft'); near(F({ pos: 'C', m: 76000, man: 'line' }, null, 'go', { al: false }).endFt, 2, 1, 'C 76 t ohne Abzug, gelbe Linie'); }
// Gitter: mit den richtigen Zahlen und Abzug reicht die Piste immer, zum Halten und zum Weiterstarten
for (const pos of IS.POS) for (const m of [62000, 70000, 78000, 85000]) for (const sfc of ['dry', 'wet']) for (const wind of [-10, 0, 15]) for (const oat of [0, 15, 35]) { const q = { pos, m, sfc, wind, oat }, k = K(q), t = JSON.stringify(q); if (!k.ok) { ok(R2(q) < m + 60, t + ' abgelehnt, aber unter der Grenze'); continue; } const s = F(q, null, 'stop'), g = F(q, null, 'go'); ok(!s.off && s.stopLeft >= 0, t + ' Halt'); ok(g.endFt > 0, t + ' weiter'); ok(F(q).endFt > g.endFt, t + ' zwei Triebwerke höher'); }
function R2(q) { return IS.rtom(D(q), true).m; }
// Wirbel: von B durch die Wirbel, von A darüber
{ const a = IS.wake('A', 120), b = IS.wake('B', 120), c = IS.wake('B', 180); ok(b.hit, 'von B in den Wirbel'); near(a.over, 44, 4, 'von A dort 44 m hoch'); ok(b.over < 1, 'von B dort noch am Boden'); ok(c.best.k < b.best.k, '3 min: schwächer'); }
// Übungsfälle: Musterantwort passt zur Rechnung
for (const e of IS.OFFER) { const o = IS.offer(e.id); ok(o.q.pos === e.off, e.id); if (e.best === 'yes') ok(o.right.ok && o.own && !e.now, e.id + ': Zahlen da und gültig'); if (e.best === 'no') ok(!o.right.ok, e.id + ': geht nicht'); if (e.best === 'wait') ok(!e.have.includes(e.off) || e.now, e.id + ': Zahlen fehlen oder veraltet'); ok(IS.judge(e, e.best) === 'ok' && (e.best === 'yes' || IS.judge(e, 'yes') === 'bad'), e.id + ': Urteil'); }
{ let s = 7, last = ''; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, seen = new Set(); for (let i = 0; i < 160; i++) { const id = IS.pick(r, last); ok(id !== last, 'nie zweimal gleich'); last = id; seen.add(id); } ok(seen.size === IS.OFFER.length, 'alle Fälle kommen vor'); }
near(IS.taxi(1150).s, 112, 4, 'Rollzeit 1150 m'); near(IS.taxi(1150).kg, 22, 3, 'Treibstoff');
// Lektionen: Aufbau
{ const t = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(t.slice(t.indexOf('const LESSONS'), t.indexOf('];\n', t.indexOf('const LESSONS')) + 2) + '\nreturn LESSONS;')().filter(l => !l.g); ok(L.length === 23, '23 Lektionen');
  const keys = /^(pos|m|oat|wind|sfc|man|num|al|ev|toga|cmp|ac|lm|st|X|lc|wpos|sep|view|ck|case|tab|std|t):/, views = 'over side chase end sign top near nose wside wover wchase cockpit'.split(' ');
  for (const l of L) { ok(l.t && l.s && l.b && l.x && l.q, l.t); ok(l.q.a.length === 4 && new Set(l.q.a).size === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why, l.t + ' Frage'); ok(l.acts.length >= 3 && l.acts.length <= 4, l.t + ' Knöpfe'); for (const [c, w] of l.acts) { ok(!/^[a-zA-Z]+:\S/.test(w), l.t + ': Text ' + w); for (const p of c.split('|')) { ok(keys.test(p), l.t + ': ' + p); if (/^view:/.test(p)) ok(views.includes(p.slice(5)), p); if (/^case:/.test(p) && p !== 'case:next') ok(IS.OFFER.some(e => e.id === p.slice(5)), p); } } ok(!/[äöüß—]/.test(l.t + l.s + l.b + l.x), l.t + ': Englisch, ohne Gedankenstrich'); } }
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
