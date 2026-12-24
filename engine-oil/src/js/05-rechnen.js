// Rechenkern: Zähigkeit, Ölfilm, Kugelkräfte, Wellendehnung, Quetschöldämpfer, Lagerkammer, Wärme, Verbrauch, Späne, Eastern 855. Ohne THREE, mit node prüfbar (pruefen.js).
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  /* Zähigkeit in mm²/s nach Walther, Stützpunkte Mobil Jet Oil II: 27,6 bei 40 °C und 5,1 bei 100 °C und 11 000 bei −40 °C */
  const W = v => Math.log10(Math.log10(v + 0.7)), LT = t => Math.log10(t + 273.15), wB = (W(27.6) - W(5.1)) / (LT(100) - LT(40)), wA = W(27.6) + wB * LT(40);
  const cB = (W(11000) - W(27.6)) / (LT(40) - LT(-40)), cA = W(27.6) + cB * LT(40); // unter 40 °C durch den kalten Punkt des Datenblatts
  const visc = t => Math.pow(10, Math.pow(10, t < 40 ? cA - cB * LT(t) : wA - wB * LT(t))) - 0.7;
  /* Dicke des Ölfilms in Tausendstel-mm. Wächst mit Zähigkeit und Tempo (Exponent 0,67 wie bei Hamrock und Dowson), Bezugspunkt ist ein Lehrwert */
  const ROUGH = 0.35, film = (t, n) => 1.15 * Math.pow(visc(t) / 5.1 * Math.max(0, n) / 100, 0.67), touch = (t, n) => { const l = film(t, n) / ROUGH; return l > 3 ? 'full' : l > 1 ? 'mixed' : 'dry'; };
  /* Kugel im Lager Nr. 3 (Masse aus dem Modell): Fliehkraft, mit der sie auf den Aussenring drückt */
  const BALL = { d: 0.0172, r: 0.099, n: 16645, steel: 7800, cer: 3200 };
  const ball = (kind, pct) => { const m = BALL[kind] * Math.PI / 6 * BALL.d ** 3, w = BALL.n * pct / 100 * 2 * Math.PI / 60 * 0.45; return { m, N: m * w * w * BALL.r, kg: m * w * w * BALL.r / 9.81 }; };
  /* Welle: 1,35 m zwischen Lager 3 und 4, Stahl. Dehnung in mm */
  const grow = t => 1350 * 12e-6 * (t - 15);
  /* Lager ohne Öl: Temperatur nach t Sekunden, Spiel in %, fest ab SEIZE */
  const SEIZE = 40, dry = t => { const T = 120 + 14 * t + 0.08 * t * t; return { T, clear: clamp(100 - (T - 120) / 6.9, 0, 100), stuck: t >= SEIZE }; };
  /* Unwucht auf weichem Lager: Ausschlag in Hundertstel-mm und Kraft auf das Gehäuse, mit und ohne Öl im Spalt */
  const CRIT = 62, orbit = (n, on) => { const r = n / CRIT, z = on ? 0.32 : 0.055, d = Math.sqrt((1 - r * r) ** 2 + (2 * z * r) ** 2), a = r * r / d; return { a: 2.2 * a, F: a * Math.sqrt(1 + (2 * z * r) ** 2), ph: Math.atan2(2 * z * r, 1 - r * r) }; };
  /* Lagerkammer: Drücke in mbar über Umgebung. st: ok, weak (Luft im Leerlauf fehlt), worn (Dichtung verschlissen), vent (Entlüftung zu), flood (Rückförderung steht), coke (Düse zu) */
  const sump = (st, n) => {
    const k = clamp((n - 60) / 40, 0, 1), seal = st === 'weak' ? 14 + 520 * Math.pow(k, 1.3) : 75 + 459 * Math.pow(k, 1.2), wall = st === 'worn' ? 0.62 : 0.14; let in_ = 18 + wall * seal; if (st === 'vent') in_ = seal + 24;
    const d = seal - in_, lv = st === 'flood' ? 0.9 : st === 'vent' ? 0.3 : 0.12, leak = st === 'flood' ? 0.8 : d < 10 ? clamp((10 - d) / 25, 0.25, 1) : 0, jet = st === 'coke' ? 0.35 : 1, T = lerp(120, 155, k) + (st === 'flood' ? 55 : st === 'coke' ? 60 : st === 'worn' ? 14 : 0);
    return { seal, in: in_, d, lv, leak, jet, T, use: st === 'worn' ? 0.9 : leak ? 0.4 + 2.2 * leak : 0.15, air: st === 'worn' ? 3.2 : 1 };
  };
  /* Wärme: Öl nimmt q kW auf. Kalter Tank: Kühler im Rücklauf. Heisser Tank: Kühler in der Druckleitung */
  const heat = (ty, n) => { const k = clamp((n - 60) / 40, 0, 1), dT = lerp(38, 62, k), c = lerp(72, 88, k), h = c + dT; return { cool: c, hot: h, tank: ty === 'hot' ? h : c, feed: c, back: h, atTank: ty === 'hot' ? h : c, dT, air: ty === 'hot' ? 'little' : 'much', size: ty === 'hot' ? 80 : 100 }; };
  /* Verbrauch: Füllung in quarts nach h Stunden. Anzeige bis 17,1, Hinweis ab 1,45 quarts (A320neo) */
  const FULL = 17.1, ADV = 1.45, USE = { ok: 0.15, high: 0.6, leak: 4 }, left = (k, h) => Math.max(0, 15 - USE[k] * h), until = k => (15 - ADV) / USE[k];
  /* Ein Lager geht langsam kaputt: h Flugstunden nach dem ersten Riss */
  const HEND = 200, wear = h => { const s = Math.pow(clamp(h / HEND, 0, 1), 2.4); return { spall: s, fe: 1.5 + 11 * smooth(h, 5, 95) + 2 * smooth(h, 95, 200), cr: 0.4 + 2.6 * smooth(h, 10, 100), chips: Math.round(60 * Math.pow(clamp((h - 55) / 145, 0, 1), 1.8)), vib: 0.6 + 5.4 * Math.pow(clamp((h - 120) / 80, 0, 1), 2), T: 95 + 58 * Math.pow(clamp((h - 150) / 50, 0, 1), 2), lab: h >= 45, mag: h >= 85, gau: h >= 160 }; };
  /* Eastern 855, 5.5.1983: Minuten nach dem Start (08:56). Punkte aus dem NTSB-Bericht AAR-84/04, dazwischen gerade Linien */
  const at = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
  const Q1 = [[0, 19.5], [12, 18], [19, 15], [27, 0]], Q2 = [[0, 19.5], [12, 18], [19, 8], [27, 0]], ALT = [[0, 0], [12, 23000], [19, 15000], [22, 18000], [27, 16000], [32, 16000], [37, 13000], [42.3, 4000], [46, 3000], [50, 0]];
  const e855 = m => { const e = [1, 2, 3].map(i => { const q = at(i === 2 ? Q2 : Q1, m), run = i === 1 ? m < 37 : i === 2 ? m < 20 || m >= 42.3 : m < 32, low = i === 2 ? m >= 19 : m >= 26; return { q, run, low, st: i === 2 ? (m < 19 ? 'runs' : m < 20 ? 'low oil' : m < 42.3 ? 'shut down' : 'restarted') : run ? (low ? 'low oil' : 'runs') : 'failed' }; }); return { e, alt: at(ALT, m), n: e.filter(x => x.run).length }; };
  const clock = m => { const t = 8 * 60 + 56 + Math.round(m); return '0' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const psi = n => clamp((n - 8) * 0.68, 0, 70);
  return { clamp, lerp, smooth, visc, film, touch, ROUGH, BALL, ball, grow, dry, SEIZE, CRIT, orbit, sump, heat, FULL, ADV, USE, left, until, HEND, wear, e855, clock, at, ALT, psi };
})();
if (typeof module !== 'undefined') module.exports = R;
