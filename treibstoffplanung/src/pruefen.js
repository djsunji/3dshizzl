// Prüft die Rechnungen ohne Browser: Treibstoffschichten, Contingency, Kreis, Entscheidungspunkt, Flug und Entscheid, Insel mit PNR,
// Übungsaufgaben und die festen Zahlen in den Lektionen. Aufruf: node treibstoffplanung/src/pruefen.js
const R = require('./js/05-rechnen.js'), fs = require('fs'), path = require('path');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FEHLER', m); } }, near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6), sum = L => Object.values(L).reduce((a, b) => a + b, 0);
for (const alt of ['LEVX', 'LEST', 'LPPT', 'none']) for (const con of ['five', 'three', 'twenty', 'rcf']) for (let wind = -60; wind <= 80; wind += 20) for (const extra of [0, 15, 30]) for (const disc of [0, 2000]) {
  const P = R.plan({ alt, con, wind, extra, disc }), id = [alt, con, wind, extra, disc].join('/');
  ok(near(sum(P.L), P.block, 1e-6), id + ' Summe'); ok(P.L.frf === 30 * R.NEO.hold, id + ' Final reserve'); ok(P.block < 13200, id + ' passt in die Skala');
  if (con !== 'rcf') ok(P.L.cont >= 5 * R.NEO.hold - 1e-9, id + ' mindestens 5 min'); if (con === 'five') ok(near(P.L.cont, Math.max(0.05 * P.L.trip, 190), 1e-6), id + ' 5 %'); if (con === 'rcf') ok(P.block + 1e-6 >= Math.max(P.rcf.f1, P.rcf.f2), id + ' grösserer Plan');
  // Alles verbrauchen: genau leer
  const spare = P.L.cont + P.L.extra + P.L.disc, F = alt === 'none' ? R.fly(P, { wind, hold: (spare + P.L.alt + P.L.frf) / R.NEO.hold }) : R.fly(P, { wind, end: 'altn', hold: spare / R.NEO.hold, last: 30 }); ok(near(F.land, P.L.add, 1e-6), id + ' Tank leer: ' + F.land);
  const G = R.fly(P, { wind }); ok(near(G.land, P.block - P.L.taxi - P.L.trip, 1e-6), id + ' normale Landung');
  let last = 1e9; for (let t = 0; t <= G.end; t += 3) { const q = R.at(G, t); ok(q.fob <= last + 1e-9, id + ' sinkt'); last = q.fob; ok(near(q.efob, G.land, 0.5), id + ' Erwartung wie geplant bei ' + t + ': ' + q.efob); ok(q.fl >= 0 && q.fl <= 361, id + ' Höhe'); }
}
const P = R.plan();
for (let w = -40; w <= 80; w += 10) for (const low of [false, true]) { const F = R.fly(P, { wind: w, low }), end = R.at(F, F.end); ok(near(end.efob, F.land, 1), 'Erwartung am Ende'); let prev = null; for (let t = 12; t < F.end; t += 2) { const e = R.at(F, t).efob; if (prev !== null && w >= 0) ok(e <= prev + 0.6, 'Erwartung sinkt bei Gegenwind ' + w + ' ' + t); prev = e; } }
for (let w = 0; w <= 30; w += 10) { const h = Math.floor(R.holdLeft(R.plan({ extra: 20 }), R.fly(R.plan({ extra: 20 }), { wind: w }))), Q = R.plan({ extra: 20 }), F = R.fly(Q, { wind: w, hold: h }); ok(F.land >= Q.L.alt + Q.L.frf - 1 && F.land < Q.L.alt + Q.L.frf + 39, 'letzte Minute ' + w); const D = R.fly(Q, { wind: w, hold: h, end: 'divert' }); ok(D.land >= Q.L.frf, 'Ausweichen nach der letzten Minute'); }
[[600, 170, '50'], [1000, 250, '25'], [2000, 500, '25'], [3000, 750, '25']].forEach(q => { const c = R.eraCircle(q[0]); ok(near(c.back, q[1]) && c.by === q[2] && near(c.r, 0.2 * q[0]), 'Kreis ' + q[0]); });
ok(R.ERAIN.filter(e => e.ok).map(e => e.k).join() === 'LEBB,LEXJ,LEVD,LEMD', 'Flugplätze im Kreis'); ok(P.crit.have > P.crit.need && P.L.add === 0, 'kein Additional fuel');
ok(R.judge(3000, 1500, 1140, false).k === 'ok' && R.judge(2000, 1500, 1140, false).k === 'below' && R.judge(1200, 1500, 1140, true).k === 'min' && R.judge(1100, 1500, 1140, true).k === 'mayday' && R.judge(2000, 1500, 1140, true).k === 'ok', 'Urteile');
let best = 0; for (let w = -100; w <= 100; w += 5) for (const xf of [0, 2000, 4000]) { const I = R.island(w, xf); ok(near(I.fob(I.pnr), I.homeNeed(I.pnr), 1), 'PNR Gleichgewicht ' + w); ok(I.pnr > 1000 && I.pnr < R.DI - 100, 'PNR auf der Strecke'); if (!xf && I.pnr > best) best = I.pnr; const F = R.flyIsland(w, true, xf); ok(F.land >= R.FRFI - 1, 'Umkehr mit Reserve ' + w + ' ' + F.land); }
ok(near(R.island(0).pnr, best, 6), 'PNR bei Windstille am weitesten: ' + R.island(0).pnr + ' ' + best); ok(R.island(0, 4000).pnr > R.island(0).pnr + 100, 'mehr Treibstoff schiebt den PNR'); ok(near(sum(R.island(25).L), R.island(25).block, 1e-6), 'Summe Insel');
for (let s = 1; s <= 300; s++) for (let i = 0; i < R.TASKS.length; i++) { const t = R.task(i, s); ok(t.a.length === 4 && new Set(t.a).size === 4 && t.c >= 0 && !/NaN|undefined/.test(JSON.stringify(t)), t.k + ' ' + s); }
R.CASES.forEach((c, i) => { const Q = R.plan(c.p), F = R.fly(Q, c.a), h = R.segOf(F, 'hold'), q = R.at(F, h.t0 + c.h); ok(c.h < c.a.hold, c.n + ' in der Warteschleife'); const e = q.efob, full = Q.L.alt + Q.L.frf, dv = R.fly(Q, Object.assign({}, c.a, { hold: c.h, end: 'divert' })).land;
  ok([e - 5 * 38 >= full, dv >= Q.L.frf && e < full + 190, R.judge(e, Q.L.alt, Q.L.frf, true).k === 'min', e < Q.L.frf && dv < Q.L.frf][i], c.n + ' ' + [e, full, dv].map(Math.round)); });
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), fmt = x => Math.round(x).toLocaleString('en-US'), kg10 = x => fmt(Math.round(x / 10) * 10);
const L = new Function(...Object.keys(R), 'fmt', 'kg10', 'chartTag', src + ';return LESSONS;')(...Object.values(R), fmt, kg10, k => k).filter(l => !l.g);
L.forEach(l => { ok(l.q && l.q.a.length === 4 && l.q.why && l.x && l.set && l.acts && l.b, l.t); ok(!/undefined|NaN|\[object/.test(JSON.stringify(l)), l.t + ' Platzhalter'); });
ok(kg10(P.block) === '8,480' && kg10(P.L.trip) === '5,380' && kg10(P.to) === '8,330', 'Zahlen in der Frage zu Taxi fuel');
const LX = R.fly(R.plan({ extra: 20 }), { wind: 10, hold: 24 }); ok(R.holdLeft(R.plan({ extra: 20 }), LX) >= 24, 'Lektion Warten: Zeit reicht'); const LH = R.fly(P, { wind: 20, hold: 14 }), h0 = R.segOf(LH, 'hold').t0; ok(R.at(LH, h0 + 5).efob < P.L.alt + P.L.frf, 'Lektion Entscheid: unter Alternate + Reserve'); ok(R.fly(P, { wind: 20, hold: 5, end: 'divert' }).land >= P.L.frf && LH.land >= P.L.frf, 'beide Wege sicher');
const LM = R.fly(P, { wind: 20, hold: 42 }); ok(LM.land >= P.L.frf && R.judge(LM.land, 0, P.L.frf, true).k === 'min', 'MINIMUM FUEL ' + LM.land); ok(R.fly(P, { wind: 20, hold: 60 }).land < P.L.frf, 'MAYDAY FUEL');
console.log(bad ? bad + ' von ' + n + ' Prüfungen fehlgeschlagen' : 'Alle ' + n + ' Prüfungen bestanden, ' + L.length + ' Lektionen'); process.exit(bad ? 1 : 0);
