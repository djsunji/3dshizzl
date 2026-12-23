// Prüft Rechenkern und Lektionen: node wettermessung/src/pruefen.js
const fs = require('fs'), path = require('path'), W = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`), near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b}`);

// Wind: 2 und 10 Minuten, Böen ab 10 kt, nach der Front nur noch die Werte seit dem Wechsel
for (const wx of ['fair', 'gusty', 'light', 'front']) { const s = W.windSeries(wx); for (let t = 0; t <= 1800; t += 10) { const w = s.win(t), g = W.windGroup(s, t, w), id = wx + ' ' + t; ok(w >= 120 && w <= 600, id + ' Mittelungszeit'); eq(g.gst, /G\d\dKT/.test(g.txt), id + ' Böe in der Gruppe'); if (g.gst) ok(g.g - g.m.s >= 9.4, id + ' Böe mindestens 10 kt darüber'); ok(/^(VRB|\d\d0)\d\d(G\d\d)?KT( \d\d0V\d\d0)?$/.test(g.txt), id + ' ' + g.txt); } }
{ const s = W.windSeries('front'); eq(s.win(840), 600, 'vor der Front 10 min'); ok(s.win(1200) < 600, 'nach der Front kürzer'); const a = s.mean(960, 120), b = s.mean(960, 600); ok(a.s > b.s + 2, '2-Minuten-Mittel folgt schneller'); near(s.mean(1300, 120).d, 290, 12, 'nach der Front aus 290°'); near(s.mean(800, 600).d, 200, 10, 'vor der Front aus 200°'); }
eq(W.windGroup(W.windSeries('light'), 300, 600).txt.slice(0, 3), 'VRB', 'schwach und wechselnd');

// Temperatur und Feuchte
for (let T = -15; T <= 38; T++) for (let rh = 10; rh <= 100; rh += 5) { const Td = W.dew(T, rh), Tw = W.wet(T, rh, 960); ok(T >= Tw - 0.02 && Tw >= Td - 0.02, `T ≥ Tw ≥ Td bei ${T} °C ${rh} %`); near(W.rhOf(T, Td), rh, 0.5, `Rückrechnung ${T} ${rh}`); if (rh === 100) { near(Td, T, 0.05, 'gesättigt Td'); near(Tw, T, 0.05, 'gesättigt Tw'); } }
near(W.dew(20, 50), 9.3, 0.2, 'Taupunkt 20 °C 50 %'); eq(W.tt(-4.6), 'M05', 'Minuszeichen als M'); eq(W.tt(-0.4), 'M00', 'M00'); eq(W.tt(8.8), '09', 'zweistellig');

// Druck: ISA, 8,3 m je hPa in Platznähe
near(W.qnh(1013.25, 0), 1013.25, 0.01, 'Meereshöhe'); near(W.qnh(955.8, 490), 1013.25, 0.6, '490 m'); for (let q = 930; q <= 985; q++) { near(W.qfeOf(W.qnh(q, 490), 490), q, 0.01, 'QFE hin und zurück'); ok(W.qnh(q, 490) - q > 52 && W.qnh(q, 490) - q < 62, 'Abstand QNH − QFE ' + q); }

// Laser: 2500 ft → 5 Mikrosekunden
near(W.echo(2500 / W.FT) * 1e6, 5.08, 0.02, 'Laufzeit 2500 ft'); near(W.echo(150) * 1e6, 1, 0.001, '150 m je Mikrosekunde');
eq(W.oktas(() => true, 0), 8, 'immer Wolke'); eq(W.oktas(() => false, 0), 0, 'nie Wolke'); eq(W.oktas(t => t > -600, 0), 4, 'letzte 10 Minuten zählen doppelt'); eq(W.oktas(t => t <= -600, 0), 4, 'erste 20 Minuten zählen einfach'); [['FEW', 1, 2], ['SCT', 3, 4], ['BKN', 5, 7], ['OVC', 8, 8]].forEach(([a, x, y]) => { for (let o = x; o <= y; o++) eq(W.amt(o), a, o + ' Achtel'); }); eq(W.hft(2500), '025', 'Höhe in 100 ft'); eq(W.hft(800), '008', 'Höhe in 100 ft');

// MOR und RVR
for (const m of [50, 100, 300, 800, 2000]) near(Math.exp(-W.sigma(m) * m), 0.05, 0.001, 'MOR: 5 % übrig'); near(W.trans(300, 50), 0.607, 0.005, 'Transmission 50 m'); near(W.morOf(W.trans(300, 50), 50), 300, 1, 'zurück zur MOR');
for (const l of ['bright', 'day', 'dusk', 'night']) for (const li of [0, 10, 30, 100]) { let p = 0; for (let m = 50; m <= 3000; m += 25) { const r = W.rvr(m, l, li).v; ok(r >= p - 1e-6, `RVR wächst mit der MOR ${l} ${li} ${m}`); if (l === 'day' || l === 'bright') ok(r >= m - 1, `RVR nicht unter MOR ${l} ${li} ${m}`); p = r; } }
for (let m = 100; m <= 1000; m += 50) { ok(W.rvr(m, 'day', 100).v > W.rvr(m, 'day', 10).v - 1e-6, 'hellere Lichter ' + m); ok(W.rvr(m, 'night', 100).v > W.rvr(m, 'day', 100).v, 'nachts weiter ' + m); }
eq(W.step(387), 375, 'Stufe 25 m'); eq(W.step(779), 750, 'Stufe 50 m'); eq(W.step(1190), 1100, 'Stufe 100 m'); eq(W.rvrTxt(40), 'M0050', 'unter 50 m'); eq(W.rvrTxt(2500), 'P2000', 'über 2000 m'); eq(W.rvrTxt(560), '0550', 'abgerundet');
{ const o = p => ({ mor: 300, pat: p, lum: 'day', li: 100 }); eq(W.tend(o('even'), W.SITES.tdz, 300), 'N', 'gleichmässig'); eq(W.tend(o('lift'), W.SITES.tdz, 700), 'U', 'wird besser'); eq(W.tend(o('thick'), W.SITES.tdz, 700), 'D', 'wird schlechter'); }

// Atmosphäre, Ballon
for (const sea of ['sum', 'win']) for (const jet of ['weak', 'jet']) { const A = W.atmos(sea, jet); let p = 1e9; for (let h = 490; h <= 37000; h += 250) { ok(A.p(h) < p, sea + ' Druck fällt ' + h); p = A.p(h); ok(A.T(h) >= A.Td(h) - 0.01, sea + ' Td ≤ T ' + h); ok(A.ws(h) >= 0 && A.ws(h) < 160, 'Wind ' + h); } let g = null, prev = null; for (const gas of ['less', 'norm', 'more']) { const s = W.sonde({ sea, jet, gas }), id = [sea, jet, gas].join(' '); near(s.D(s.hb), W.BURST, 0.05, id + ' platzt bei 8 m'); ok(s.hb > 28000 && s.hb < 38000, id + ' Platzhöhe ' + s.hb); let y = -1; for (let t = W.HOLD + 5; t < s.tb; t += 60) { const q = s.at(t).y; ok(q > y, id + ' steigt ' + t); y = q; } if (prev) { ok(s.hb < prev.hb, id + ' mehr Gas platzt tiefer'); ok(s.tb < prev.tb, id + ' mehr Gas ist schneller oben'); } prev = s; if (gas === 'norm') g = s; } for (let t = 200; t < g.tb - 100; t += 300) { const h = g.at(t).y + 490, w = g.gps(t); near(w.s, A.ws(h), 5, `${sea} ${jet} GPS-Wind ${t}`); } }
{ const a = W.sonde({ sea: 'sum', jet: 'jet', gas: 'norm' }), b = W.sonde({ sea: 'sum', jet: 'weak', gas: 'norm' }); ok(a.drift > 150e3 && a.drift < 320e3, 'Drift im Strahlstrom ' + a.drift); ok(b.drift < a.drift * 0.6, 'Drift bei schwachem Wind'); const A = W.atmos('win', 'weak'); ok(A.T(1300) > A.T(1000) + 3, 'Inversion im Winter'); }

// Flugzeug: statische Temperatur unter Gesamttemperatur, Wind = GS − TAS
{ const a = W.amdar({ sea: 'sum', jet: 'jet' }); ok(a.R.length > 20 && a.R.length < 60, 'Zahl der Meldungen ' + a.R.length); for (let t = 40; t < a.T; t += 20) { const p = a.at(t); ok(p.tat > p.T, 'TAT > SAT ' + t); near((p.T + 273.15) * (1 + 0.2 * p.M * p.M), p.tat + 273.15, 0.6, 'Staupunkt ' + t); const D = Math.PI / 180, ax = p.V * Math.sin(p.hd * D) + p.ws / W.KT * Math.sin((p.wd + 180) * D), ay = p.V * Math.cos(p.hd * D) + p.ws / W.KT * Math.cos((p.wd + 180) * D); near(Math.hypot(ax, ay), p.gs, p.gs * 0.02 + 1, 'Winddreieck ' + t); } }

// Lektionen
const src = fs.readFileSync(path.join(__dirname, 'js/60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('\n];') + 3) + '\nreturn LESSONS;')().filter(l => l.t);
eq(L.length, 23, 'Zahl der Lektionen');
L.forEach((l, i) => { const id = 'Lektion ' + (i + 1); ok(l.q && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why, id + ' Frage'); eq(new Set(l.q.a).size, 4, id + ' Antworten verschieden'); ok(l.x && l.b && l.s && l.set && l.acts.length, id + ' vollständig');
  for (const [a, t] of l.acts) ok(t && /^(view|t|burst|tab|wx|temp|rh|qfe|base|ok|two|ob|mor|pat|lum|li|pos|sea|jet|gas):/.test(a), id + ' Knopf ' + a); });
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
