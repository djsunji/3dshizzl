// Prüft Rechenkern und Lektionen: node luftfeuchte/src/pruefen.js
const fs = require('fs'), path = require('path'), H = require('./js/05-rechnen.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FEHLER:', t); } }, eq = (a, b, t) => ok(a === b, `${t}: ${a} statt ${b}`), near = (a, b, d, t) => ok(Math.abs(a - b) <= d, `${t}: ${a} statt ${b}`);

// Sättigung: Zahlen, die in den Lektionen stehen
for (const [T, w, d] of [[0, 3.8, 0.1], [10, 7.6, 0.1], [20, 14.7, 0.1], [30, 27.1, 0.2]]) near(H.ws(T, 1013), w, d, `Höchstmenge ${T} °C`);
near(H.es(0), 6.11, 0.01, 'Sättigungsdampfdruck 0 °C'); near(H.es(20), 23.4, 0.1, 'Sättigungsdampfdruck 20 °C'); ok(H.ei(-10) < H.es(-10), 'über Eis tiefer als über Wasser'); near(H.ws(20, 700) / H.ws(20, 1013), 1.45, 0.03, '700 hPa: rund 45 % mehr');
for (let T = -10; T <= 30; T++) { const q = H.ws(T + 10, 1013) / H.ws(T, 1013); ok(q > 1.7 && q < 2.4, `je 10 °C rund doppelt ab ${T}: ${q}`); }

// Kasten: Wasser geht nicht verloren, Td ≤ T, gesättigt genau dann, wenn Wasser ausscheidet
for (let T = -20; T <= 35; T++) for (let w = 0.1; w <= 30; w += 0.7) for (const p of [1013, 850, 700]) { const P = H.parcel(T, w, p), id = `${T} °C ${w.toFixed(1)} g ${p} hPa`; near(P.vap + P.liq, w, 1e-6, id + ' Wassermenge'); ok(P.td <= T + 0.02, id + ' Td ≤ T'); ok(P.rh <= 100.01, id + ' höchstens 100 %'); if (P.liq > 0.01) near(P.td, T, 0.03, id + ' gesättigt'); else near(H.rhOf(T, P.td), P.rh, 0.6, id + ' Taupunkt und Feuchte passen'); }
near(H.parcel(20, 7.6, 1013).td, 10, 0.1, 'Lektion Abkühlen'); near(H.parcel(25, 11, 1013).td, 15.4, 0.3, 'Lektion Flasche'); near(H.parcel(30, 0.5, 1013).rho, 1.16, 0.005, 'trockene Luft'); near(H.parcel(30, 27, 1013).rho, 1.146, 0.005, 'feuchte Luft ist leichter'); ok(H.parcel(22, 0.09, 800).rh < 1, 'Aussenluft in der Kabine unter 1 %'); { const a = H.tdE(H.eOf(6.5, 1013)), b = H.tdE(H.eOf(6.5, 700)); ok(b < a - 4 && b > a - 6, 'Taupunkt sinkt mit dem Druck'); }

// Psychrometer und Spiegel
for (let T = -5; T <= 40; T++) for (let rh = 10; rh <= 100; rh += 5) { const Td = H.dew(T, rh), Tw = H.wet(T, rh, H.PD); ok(T >= Tw - 0.02 && Tw >= Td - 0.02, `T ≥ Tw ≥ Td bei ${T} °C ${rh} %`); near(H.rhOf(T, Td), rh, 0.5, `Rückrechnung ${T} ${rh}`); if (rh === 100) { near(Tw, T, 0.05, 'gesättigt Tw'); near(Td, T, 0.05, 'gesättigt Td'); } near(H.psyWet(T, rh, 44), Tw, 0.35, `eingependelt ${T} ${rh}`); const m = H.mirror(T, rh, 44); near(m.Tm, m.D, 0.3, `Spiegel eingeregelt ${T} ${rh}`); if (m.frost) ok(m.D >= Td - 0.01, `Reifpunkt über dem Taupunkt ${T} ${rh}`); }
near(H.wet(25, 40, H.PD), 16.1, 0.2, 'Lektion Psychrometer');

// Zustandsänderungen
for (const [a, b] of [['melt', 'freeze'], ['evap', 'cond'], ['subl', 'depo']]) eq(H.PROC[a].q, -H.PROC[b].q, a + ' und ' + b); near(H.LS, H.LF + H.LV, 1, 'Sublimation = Schmelzen + Verdunsten'); near(H.LV / 1004, 2.5, 0.02, '1 g Wasser kühlt 1 kg Luft um 2,5 °C');

// Tag: Taupunkt nie über der Temperatur, höchste Feuchte morgens, tiefste am Nachmittag
for (const k of Object.keys(H.DAYS)) { const r = H.dayRun(k); let hi = [-1, 0], lo = [999, 0]; for (let t = 0; t <= 24; t += 0.1) { const o = r.at(t), id = k + ' ' + t.toFixed(1); ok(o.Td <= o.T + 0.05, id + ' Td ≤ T'); ok(o.fog >= 0 && o.fog <= 1 && o.dew >= 0 && o.dew <= 1 && o.cu >= 0, id + ' Grenzen'); if (o.rh > hi[0] + 1e-6) hi = [o.rh, o.h]; if (o.rh < lo[0]) lo = [o.rh, o.h]; } ok(lo[1] > 13 && lo[1] < 17, k + ' trockenste Stunde ' + lo[1]); if (k === 'fair') { near(lo[0], 40, 3, 'Nachmittag rund 40 %'); ok(hi[0] > 99, 'nachts gesättigt'); } }
{ const f = H.dayRun('fair'), m = H.dayRun('moist'), w = H.dayRun('frost'); near(f.at(18).base, 4500, 150, '12:00'); near(f.at(21).base, 5900, 150, '15:00'); eq(H.tt(m.at(0).T) + '/' + H.tt(m.at(0).Td), '21/15', 'feuchter Abend'); ok(H.visOf(m.at(10).rh, m.at(10).fog) < 1000, '04:00 Nebel'); ok(m.at(15).fog < 0.02, '09:00 aufgelöst'); ok(f.at(6).dew > 0.4 && f.at(6).rh < 95, 'Tau vor der Sättigung der Luft'); ok(w.at(8).Ts < 0 && w.at(8).dew > 0.9, 'Reif um 02:00'); }

// Aufsteigende Luft: 400 ft je °C, 3 und 0,5 °C je 1000 ft, darüber langsamer
for (let T = -5; T <= 36; T++) for (let s = 0; s <= 25; s++) { const b = H.lcl(T, T - s); near(b, 400 * s, 1e-6, `Untergrenze ${T}/${T - s}`); const q = H.lift(T, T - s, b); near(q.T, q.Td, 0.01, `gesättigt an der Untergrenze ${T}/${T - s}`); const u = H.lift(T, T - s, b + 1000); ok(q.T - u.T < 3 && q.T - u.T > 0.8, `feuchtadiabatisch ${T}/${T - s}: ${q.T - u.T}`); if (s > 3) { const v = H.lift(T, T - s, 1000); near(T - v.T, 3, 1e-6, 'trocken'); near(T - s - v.Td, 0.5, 1e-6, 'Taupunkt'); } }
eq(H.tt(-2), 'M02', 'METAR'); eq(H.tt(-0.4), 'M00', 'METAR'); eq(H.tt(8.8), '09', 'METAR');

// Lektionen: vollständig, vier verschiedene Antworten, Knöpfe mit bekanntem Kürzel
const src = fs.readFileSync(path.join(__dirname, 'js', '60-lektionen.js'), 'utf8'), L = new Function(src.slice(0, src.indexOf('\n];') + 3) + '\nreturn LESSONS;')().filter(l => l.t);
eq(L.length, 26, 'Zahl der Lektionen');
L.forEach((l, i) => { const id = 'Lektion ' + (i + 1); ok(l.q && l.q.a.length === 4 && l.q.c >= 0 && l.q.c < 4 && l.q.why, id + ' Frage'); eq(new Set(l.q.a).size, 4, id + ' Antworten verschieden'); ok(l.x && l.b && l.s && l.set && l.acts.length, id + ' vollständig');
  for (const [a, t] of l.acts) ok(t && /^(view|t|tab|T|w|p|pre|air|proc|mrh|mT|day|pan|can):/.test(a), id + ' Knopf ' + a); });
console.log(bad ? `${bad} von ${n} Prüfungen fehlgeschlagen` : `${n} Prüfungen bestanden`); process.exit(bad ? 1 : 0);
