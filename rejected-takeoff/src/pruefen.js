// Prüft die Rechnungen und die Zahlen in den Lektionen ohne Browser. Aufruf: node rejected-takeoff/src/pruefen.js
const J = require('./js/06-rto.js'), fs = require('fs'), path = require('path'); let n = 0, bad = 0;
const ok = (b, t) => { n++; if (!b) { bad++; console.log('FEHLER', t); } }, near = (a, b, d, t) => ok(a !== null && a !== undefined && Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);
const C = c => Object.assign(J.defaults(), c || {}), F = (o, c) => J.sim(C(c), Object.assign(J.opt(), o || {})), H = (o, c) => J.heat(F(o, c).per, { T0: 100, worn: false, fan: false });
const B = F();
// Grundfall
near(B.p.v1, 128, 0.6, 'V1'); near(B.vAct, B.p.v1, 0.6, 'erste Handlung bei V1'); near(B.left, 147, 10, 'Rest bei V1'); near(B.ke / 1e6, 182, 3, 'Energie'); near(B.per / 1e6, 42, 1, 'je Bremse');
near(B.T - J.evOf(B, 'act').t, 17.5, 2.5, 'unter 20 s');
// Reaktion
near(F({ react: 3 }).vEnd, 25, 3, '3 s: 25 kt am Ende'); near(F({ react: 3 }).vAct - B.p.v1, 3, 0.8, '3 kt über V1'); ok(!F({ react: 2 }).off && F({ react: 4 }).off, '2 s reicht, 4 s nicht');
// tiefe Fahrt
{ const a = F({ ev: 'door', vE: 55 }); near(a.vAct, 60, 1.6, 'Tür: Handlung 60 kt'); ok(a.left > 1200, 'über 1200 m'); ok(!a.tr.some(q => q.sp > 0), 'unter 72 kt keine Störklappen'); ok(F({ vE: 97 }).tr.some(q => q.sp > 0.99), 'bei 100 kt schon'); ok(F({ ev: 'door', vE: 55, brk: 'man' }).stop < a.stop, 'Pedale sofort kürzer'); }
// Weiterstarten
near(F({ dec: 'go' }).scr, 2975, 25, 'weiter bei V1'); ok(F({ dec: 'go', vE: 132 }).scr < 3000 && F({ vE: 132 }).off, '132 kt: weiter geht, halten nicht'); ok(F({ dec: 'go', vE: 100 }).scr === null, '100 kt weiter: geht nicht');
// Bremshilfen
near(F({ spl: false }).vEnd, 26, 3, 'ohne Störklappen'); near(F({ spl: false, brk: 'man' }).left, 65, 5, 'ohne Störklappen, Pedale'); near(F({ brk: 'half' }).vEnd, 70, 3, 'halber Druck'); near(F({ brk: 'fade' }).vEnd, 58, 3, 'früh gelöst'); ok(F({ brk: 'late' }).off, 'spät'); ok(F({ skid: false, brk: 'man' }).vEnd > 50, 'ohne Anti-skid');
{ const a = F({ ev: 'tyre', vE: 105, rev: 2 }), b = F({ ev: 'tyre', vE: 105, rev: 0 }); near(a.Er / a.Et, 0.1, 0.025, 'Umkehrschub ein Zehntel'); ok(a.stop < b.stop, 'Umkehrschub kürzer'); }
{ const w = { sfc: 'wet' }; near(F({ dryV1: true, rev: 1 }, w).vEnd, 70, 3, 'nass mit trockener V1'); near(F({ rev: 1 }, w).p.v1, 116, 0.7, 'nasse V1'); ok(!F({ rev: 1 }, w).off && F({ rev: 0 }, w).off, 'nass: Umkehrschub gehört dazu'); }
// nicht flugfähig, RESA, EMAS
{ const a = F({ ev: 'jam', rev: 2 }), b = F({ ev: 'jam', dec: 'go' }), e = F({ ev: 'jam', rev: 2, end: 'emas' }); ok(a.vEnd < b.vEnd - 50 && b.scr === null, 'Höhenruder'); ok(e.stop !== null && a.stop === null, 'EMAS hält'); }
near(F({ react: 4 }).vEnd, 56, 3, '4 s: 55 kt'); near(-F({ react: 4 }).left, 130, 8, 'RESA 130 m'); near(-F({ react: 4, end: 'emas' }).left, 85, 6, 'EMAS 85 m');
// Energie und Wärme
near(F({ vE: 97 }).ke / 1e6, 113, 3, '100 kt'); near(F({ vE: 57 }).ke / 1e6, 43, 2, '60 kt'); { const a = { pos: 'A', m: 89000, wind: -10, oat: 35 }; near(F({}, a).per / 1e6, 67, 1.5, '67 MJ'); ok(H({}, a).Tm > 1300 && !F({}, a).off, 'über 1300 °C, Piste reicht'); }
near(H({}, { pos: 'A', m: 89000 }).melt, 8, 0.8, 'Sicherung nach 8 min'); { const h = H(); ok(h.sen > 650 && h.tS > 5 && h.tS < 7, 'Anzeige über 650 °C nach 6 min'); near(h.cool, 29, 2, 'halbe Stunde'); const k = J.heat(B.per, { T0: 100, fan: true }); ok(k.cool < h.cool, 'Lüfter schneller'); ok(J.heat(B.per, { T0: 300 }).Tm > h.Tm, 'heisser Start'); }
// Gitter: Energie bleibt erhalten, später handeln heisst weiter rollen, bei V1 reicht die Piste immer
for (const pos of ['A', 'B', 'C']) for (const m of [60000, 72000, 79000]) for (const wind of [-10, 0, 20]) for (const oat of [0, 15, 35]) { const c = { pos, m, wind, oat }, a = F({}, c), t = JSON.stringify(c); if (a.p.v1 < 90) continue; ok(!a.off, t + ' Halt bei V1 auf der Piste'); near(a.Et / a.ke, 1, 0.09, t + ' Energie'); ok(F({ react: 2.5 }, c).tr.slice(-1)[0].x > a.stop, t + ' später ist weiter'); }
// Entscheidungsregel und Übungsfälle
ok(J.right('door', 80, 128) === 'stop' && J.right('window', 115, 128) === 'go' && J.right('tyre', 118, 128) === 'go' && J.right('tyre', 85, 128) === 'stop' && J.right('fire', 120, 128) === 'stop' && J.right('fire', 131, 128) === 'go' && J.right('jam', 143, 128) === 'stop', 'Regel');
{ let s = 7, last = ''; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, seen = new Set(); for (let i = 0; i < 160; i++) { const q = J.randomCase(R, last); ok(q.id !== last, 'nie zweimal gleich'); last = q.id; seen.add(q.id); const o = { ev: q.ev, vE: q.vE, rev: 2, dec: 'go' }, g = F(o), e = J.evOf(g, 'event'); ok(q.ev === 'none' ? !e : !!e, q.id + ' Störung kommt'); if (!e) { ok(J.judge(g, false).ok, 'nichts: weiter'); continue; } const h = F(Object.assign({}, o, { actT: e.t + 0.8 })), a = J.judge(h, true), b = J.judge(g, false); ok(a.ok !== b.ok || a.late, q.id + ' genau eine Wahl richtig'); near(a.rt, 0.8, 0.05, 'Reaktionszeit'); if (a.ok && q.ev !== 'jam') ok(!h.off, q.id + ' richtiger Halt bleibt auf der Piste'); if (b.ok) ok(g.scr !== null, q.id + ' richtiges Weiterstarten fliegt'); } ok(seen.size === 11, 'alle Fälle'); }
// Lektionen: Aufbau
{ const t = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(t.slice(t.indexOf('const LESSONS'), t.indexOf('let LES =')) + 'return LESSONS;')().filter(l => !l.g); ok(L.length === 23, '23 Lektionen'); for (const l of L) { ok(l.b && l.x && l.acts.length >= 3 && l.q.a.length === 4 && l.q.c === 0 && l.q.why && new Set(l.q.a).size === 4, l.t); ok(!/—/.test(l.b + l.x + l.q.why), l.t + ': Gedankenstrich'); } }
console.log(`${n} Prüfungen, ${bad} Fehler`); process.exit(bad ? 1 : 0);
