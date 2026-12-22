// Prüft Rechenkern und Lektionen: node notfall/src/pruefen.js
const fs = require('fs'), path = require('path'), N = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`), near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b} ± ${d}`);

// Ausrüstung
[[6, 0], [7, 1], [30, 1], [31, 2], [60, 2], [61, 3], [180, 3], [200, 3], [201, 4], [300, 4], [301, 5], [400, 5], [401, 6], [501, 7], [601, 8]].forEach(([s, e]) => eq(N.extinguishers(s), e, 'Feuerlöscher bei ' + s));
eq(N.axes(200), 1, 'Äxte 200'); eq(N.axes(201), 2, 'Äxte 201'); eq(N.megaphones(60), 0, 'Megafone 60'); eq(N.megaphones(61), 1, 'Megafone 61'); eq(N.megaphones(99), 1, 'Megafone 99'); eq(N.megaphones(100), 2, 'Megafone 100');
eq(N.raftDist(180, true), 360, 'Flösse 180 kt'); eq(N.raftDist(450, true), 400, 'Flösse 450 kt'); eq(N.raftDist(180, false), 90, 'Flösse 180 kt ohne OEI'); eq(N.raftDist(300, false), 100, 'Flösse 300 kt ohne OEI');

// Rauch
const sm = (src, act, recirc, div) => N.smoke({ src, act, recirc, div });
for (const src in N.SRC) for (const r of [true, false]) {
  const f = sm(src, 'fast', r, 17), s = sm(src, 'slow', r, 17), k = sm(src, 'none', r, 17), id = src + ' Umluft ' + r;
  ok(f.safe && f.un === null, id + ': rasch bekämpft überlebt'); ok(!k.safe, id + ': nicht bekämpft endet schlecht'); ok(k.un >= 5.5 && k.un <= 12.5, id + ': unbewohnbar nach ' + k.un); ok(k.lost >= 8 && k.lost <= 12, id + ': ausser Kontrolle nach ' + k.lost); ok(s.at(6).m > f.at(6).m, id + ': spät ist schlimmer');
  ok(f.at(15).m < 0.03, id + ': Kabine wird wieder klar');
}
for (const a of ['fast', 'slow']) ok(sm('lav', a, true, 15).at(5).z[0] > sm('lav', a, false, 15).at(5).z[0] + 0.01, 'Umluft bringt Rauch nach vorn ' + a);
ok(sm('bin', 'slow', false, 15).at(5).z[0] < 0.03, 'ohne Umluft bleibt es vorn klar');

// Räumung
const ev = o => N.evac(Object.assign({ fire: 'none', from: 0, kt: 5, gear: 'ok' }, o)), un = r => r.ex.filter(e => e.why).map(e => e.id).join(' ');
eq(N.SEATS.length, N.NPAX, 'Sitze'); ok(N.NPAX > 200 && N.NPAX <= 300, 'Sitzzahl passt zu vier Löschern');
const h = ev({ open: ['1L', '2R', '3L', '4R'] }), all = ev({}), two = ev({ open: ['1L', '1R'] });
ok(h.total > 70 && h.total <= 90, 'halbe Ausgänge unter 90 s: ' + h.total); ok(all.total < h.total * 0.68 && all.total > 35, 'alle Türen: ' + all.total); ok(two.total > 120, 'zwei Türen: ' + two.total);
for (const r of [h, all, two]) { eq(r.pax.length, N.NPAX, 'alle hinaus'); eq(new Set(r.pax.map(p => p.i)).size, N.NPAX, 'jeder einmal'); eq(r.use.reduce((a, e) => a + e.cnt, 0), N.NPAX, 'Summe der Türen'); for (const e of r.use) { const t = r.pax.filter(p => p.e === e.id).map(p => p.out).sort((a, b) => a - b); ok(t.every((x, i) => !i || x - t[i - 1] >= 1 / e.rate - 1e-6), 'Abstand an ' + e.id); } }
eq(un(ev({ fire: 'engL', from: 0, kt: 15 })), '2L 3L 4L', 'Wind von vorn'); eq(un(ev({ fire: 'engL', from: 90, kt: 12 })), '2L', 'Wind von rechts'); eq(un(ev({ fire: 'engL', from: 180, kt: 15 })), '1L 2L', 'Wind von hinten');
ok(/\dR/.test(un(ev({ fire: 'engL', from: 270, kt: 15 }))), 'Wind von links bringt Rauch nach rechts');
for (const f in N.FIRES) for (let w = 0; w < 360; w += 15) { const r = ev({ fire: f, from: w, kt: 14 }), v = N.windVec(w); ok(r.use.length >= 3, f + ' ' + w + ': genug Türen'); ok(r.as.x * v.x + r.as.z * v.z < 1e-6 + (Math.abs(r.as.x * v.x) < 1 ? 0 : 0), f + ' ' + w + ': Sammelplatz gegen den Wind'); ok(Math.hypot(r.as.x, r.as.z) >= 99, f + ' ' + w + ': 100 m'); }
const sl = (id, g) => N.slide(N.EXITS.find(e => e.id === id), g);
ok(sl('4L', 'nose').k === 'steep' && sl('1L', 'nose').k === 'shallow', 'Bugrad: hinten steil, vorn flach'); near(sl('4R', 'nose').h, 4.8, 0.25, 'Schwelle hinten'); ok(N.EXITS.every(e => sl(e.id, 'ok').k === 'ok'), 'normal alle gut'); ok(sl('2L', 'main').h < sl('2R', 'main').h, 'links tiefer');
ok(ev({ gear: 'nose' }).total > all.total, 'mit Schaden langsamer');

// Notwasserung
const di = (hdg, o) => N.ditch(Object.assign({ hdg, swFrom: 300, swH: 2.5, windFrom: 350, wind: 15, sec: false }, o)), be = o => N.bestHdg(Object.assign({ swFrom: 300, swH: 2.5, windFrom: 350, wind: 15, sec: false }, o));
eq(be(), 30, 'bester Kurs'); eq(di(30).level, 'good', '030'); ok(di(30).hw > 0 && di(210).hw < 0, 'Gegenwind auf 030'); eq(di(300).level, 'bad', '300'); eq(di(120).level, 'bad', '120'); ok(di(120).impact < di(300).impact, 'mit der Dünung weniger schlimm');
const st = { swH: 3, wind: 38 }; eq(be(st), 350, 'starker Wind: in den Wind'); ok(di(350, st).impact < di(30, st).impact && di(30, st).impact < di(300, st).impact, 'Reihenfolge bei 38 kt'); eq(di(350, st).level, 'good', '350 bei 38 kt');
for (let s = 0; s < 360; s += 30) for (let w = 0; w < 360; w += 30) for (const k of [0, 8, 15, 25, 32, 40]) { const o = { swFrom: s, windFrom: w, wind: k }, b = N.ditch(Object.assign({ hdg: be(o), swH: 2 }, o)); ok(b.level !== 'bad', `Empfehlung ${s}/${w}/${k}: ${b.impact.toFixed(2)}`); if (k < 30) ok(b.along && b.hw > -0.01, `entlang mit Gegenwind ${s}/${w}/${k}`); }
for (const l of ['good', 'hard', 'bad']) { const r = N.ditchEvac(l), a = r.ex.filter(e => e.n === 4); eq(r.pax.length, N.NPAX, l + ' alle hinaus'); eq(r.rafts.length, l === 'good' ? 4 : 2, l + ' Flösse'); ok(a.every(e => e.use === (l === 'good')), l + ' hintere Türen'); ok(r.rafts.every(e => e.cnt <= N.RAFT.over), l + ' Flösse nicht überfüllt'); }

// Lektionen
global.NF = N; const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), L = new Function('NF', src.slice(0, src.indexOf('];') + 2) + '\nreturn LESSONS;')(N).filter(l => l.t);
eq(L.length, 20, 'Zahl der Lektionen');
L.forEach((l, i) => { const id = 'Lektion ' + (i + 1); ok(l.q && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why, id + ' Frage'); eq(new Set(l.q.a).size, 4, id + ' Antworten verschieden'); ok(l.x && l.b && l.s, id + ' Texte'); ok(l.acts.length >= 3, id + ' Knöpfe'); ok(!/undefined|NaN/.test(l.b + l.x), id + ' Werte'); ok((l.b.match(/<(p|ul|li|b)>/g) || []).length === (l.b.match(/<\/(p|ul|li|b)>/g) || []).length, id + ' HTML');
  for (const [a, t] of l.acts) ok(t && /^(act|src|rec|view|t|tab|open|fire|gear|wfrom|hdg|sec|wkt):/.test(a), id + ' Knopf ' + a); });
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
