// Rechenkern: Wind mit Mitteln und Böen, Feuchte, Luftdruck, Wolkenhöhenmesser, Sicht und RVR, Wetterballon, Messungen im Flugzeug, METAR.
// Läuft auch ohne Browser (pruefen.js). Masse: m, s, °C, hPa, Richtungen in Grad rechtweisend (woher der Wind kommt), Zeiten in s.
const WM = (() => {
  const DEG = Math.PI / 180, KT = 1.94384, FT = 3.28084, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, u) => a + (b - a) * u, smooth = (v, a, b) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const ELEV = 490, RWY = 50, HALF = 1350, SITES = { tdz: -1050, mid: 0, end: 1050 }, GARD = { x: -1000, z: -160 };   // Piste 05, Schwelle bei x = −1350, Messstellen 300 m hinter der Schwelle, Mitte, Ende
  const dirV = h => [Math.cos((h - RWY) * DEG), Math.sin((h - RWY) * DEG)];           // Richtung in der Welt (x, z): Piste zeigt nach +x
  const hash = n => { let x = Math.imul((n | 0) ^ 0x5bd1e995, 0x27d4eb2d); x ^= x >>> 15; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; return (x >>> 0) / 4294967296; };
  const vnoise = (t, s) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(hash(i * 7 + s * 1013), hash((i + 1) * 7 + s * 1013), u) * 2 - 1; };

  /* ---------- Wind ---------- */
  const WX = {
    fair: { n: 'Steady wind', d: 230, s: 9, g: 0.13, dd: 9 },
    gusty: { n: 'Gusty wind', d: 240, s: 15, g: 0.58, dd: 14 },
    light: { n: 'Light and variable', d: 200, s: 2, g: 0.45, dd: 85 },
    front: { n: 'Cold front passes', d: 200, s: 9, g: 0.16, dd: 9, d2: 290, s2: 21, g2: 0.30, at: 900 },
  };
  // Wind im Moment t: Stärke in kt und Richtung
  function gustWind(wx, t) {
    const w = WX[wx], k = w.at ? smooth(t, w.at - 12, w.at + 25) : 0, s0 = lerp(w.s, w.s2 || w.s, k), g = lerp(w.g, w.g2 || w.g, k), d0 = lerp(w.d, w.d2 || w.d, k);
    const n = 0.55 * vnoise(t / 47, 1) + 0.34 * vnoise(t / 13, 2) + 0.20 * vnoise(t / 4.1, 3), burst = Math.pow(Math.max(0, vnoise(t / 31, 4)), 3) * 0.9;
    return { s: Math.max(0, s0 * (1 + g * (n * 1.25 + burst))), d: d0 + w.dd * (0.7 * vnoise(t / 61, 5) + 0.45 * vnoise(t / 11, 6)) };
  }
  const T0 = 1800;                                                                    // Messreihe beginnt 30 min vor t = 0
  function windSeries(wx) {
    const N = T0 + 1801, s = new Float64Array(N), d = new Float64Array(N), S = [0], X = [0], Y = [0], m3 = new Float64Array(N);
    for (let i = 0; i < N; i++) { const w = gustWind(wx, i - T0); s[i] = w.s; d[i] = w.d; S.push(S[i] + w.s); X.push(X[i] + w.s * Math.sin(w.d * DEG)); Y.push(Y[i] + w.s * Math.cos(w.d * DEG)); }
    for (let i = 0; i < N; i++) { const a = Math.max(0, i - 2); m3[i] = (S[i + 1] - S[a]) / (i + 1 - a); }
    // Mittel über die letzten win Sekunden; Böe = grösstes 3-s-Mittel der letzten 10 min; Richtungsspanne im selben Fenster wie das Mittel
    const mean = (t, win) => { const i = clamp(Math.round(t) + T0, 0, N - 1), a = Math.max(0, i + 1 - win), x = X[i + 1] - X[a], y = Y[i + 1] - Y[a]; return { s: (S[i + 1] - S[a]) / (i + 1 - a), d: (Math.atan2(x, y) / DEG + 360) % 360 }; };
    const range = (t, win) => { const i = clamp(Math.round(t) + T0, 0, N - 1); let mn = 1e9, mx = -1e9, g = 0, lo = 1e9; for (let j = Math.max(0, i + 1 - win); j <= i; j++) { g = Math.max(g, m3[j]); lo = Math.min(lo, m3[j]); const e = (d[j] + d[Math.max(0, j - 1)] + d[Math.max(0, j - 2)]) / 3; mn = Math.min(mn, e); mx = Math.max(mx, e); } return { g, lo, d0: mn, d1: mx }; };
    // sprunghafte Änderung (30° und 10 kt, mindestens 2 min): das METAR nimmt nur die Zeit danach
    const win = t => { const w = WX[wx]; if (!w.at || t < w.at + 120) return 600; return clamp(Math.round(t - w.at - 20), 120, 600); };
    return { s, d, m3, at: t => { const i = clamp(Math.round(t) + T0, 0, N - 1); return { s: s[i], d: d[i], m3: m3[i] }; }, mean, range, win };
  }
  const p2 = v => String(Math.round(v)).padStart(2, '0'), p3 = v => String(Math.round(v)).padStart(3, '0');
  const r10 = d => { const r = Math.round(((d % 360) + 360) % 360 / 10) * 10; return r === 0 ? 360 : r; };
  // Windgruppe: win 600 s (METAR) oder 120 s (Turm, Platzmeldung)
  function windGroup(W, t, win) {
    const m = W.mean(t, win), q = W.range(t, win), g = W.range(t, Math.min(600, Math.max(win, W.win(t)))).g, sp = Math.round(m.s), span = q.d1 - q.d0; if (sp < 1) return { txt: '00000KT', m, g, span };
    const vrb = span >= 180 || (span >= 60 && sp < 3), gst = Math.round(g) - sp >= 10; let txt = (vrb ? 'VRB' : p3(r10(m.d))) + p2(sp) + (gst ? 'G' + p2(g) : '') + 'KT'; if (!vrb && span >= 60) txt += ' ' + p3(r10(q.d0)) + 'V' + p3(r10(q.d1));
    return { txt, m, g, gst, span, vrb, q };
  }

  /* ---------- Temperatur und Feuchte (Magnus), Psychrometer belüftet ---------- */
  const es = T => 6.112 * Math.exp(17.62 * T / (243.12 + T)), dew = (T, rh) => { const g = Math.log(Math.max(rh, 0.1) / 100) + 17.62 * T / (243.12 + T); return 243.12 * g / (17.62 - g); };
  function wet(T, rh, p) { const e = es(T) * rh / 100; let a = -60, b = T; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (es(m) - 0.000662 * p * (T - m) > e) b = m; else a = m; } return (a + b) / 2; }
  const rhOf = (T, Td) => 100 * es(Td) / es(T);
  const tt = v => (Math.round(v) < 0 || Object.is(Math.round(v), -0) && v < 0 ? 'M' : '') + p2(Math.abs(Math.round(v)));

  /* ---------- Luftdruck ---------- */
  const qnh = (qfe, el) => { const h = Math.pow(qfe / 1013.25, 0.190263) * 288.15 / 0.0065; return 1013.25 * Math.pow((h + el * 1.0) * 0.0065 / 288.15, 5.25588); };
  const qfeOf = (q, el) => { let a = 700, b = 1100; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (qnh(m, el) > q) b = m; else a = m; } return (a + b) / 2; };

  /* ---------- Wolkenhöhenmesser ---------- */
  const CL = 299792458, echo = h => 2 * h / CL;                                       // Laufzeit hin und zurück
  const WC = [12, 260];                                                               // Zug der Wolken: m/s, woher
  const cloudOff = t => { const [x, z] = dirV(WC[1]), d = WC[0] * (t + 12000); return [d * x, d * z]; };      // Verschiebung des Wolkenfelds (Punkt am Boden wandert gegen den Wind)
  const cv = (n3, x, z, k) => 0.45 * n3(x * 0.000105, z * 0.000105, 0.21 + k) + 0.25 * n3(x * 0.00031, z * 0.00031, 0.63 + k) + 0.30 * n3(x * 0.0000237 + 0.37, z * 0.0000237, 0.44 + k);
  // Schwelle für die gewünschte Bedeckung aus der Verteilung des Felds
  function threshold(n3, okta, k) { if (okta <= 0) return 2; if (okta >= 8) return -0.4; const L = []; for (let i = 0; i < 90; i++) for (let j = 0; j < 90; j++) L.push(cv(n3, i * 1310.7, j * 977.3, k)); L.sort((a, b) => a - b); return L[Math.floor(L.length * (1 - okta / 8))]; }
  // Messungen alle 15 s über 30 min; die letzten 10 min zählen doppelt
  function oktas(hit, t) { let w = 0, h = 0; for (let s = 0; s < 1800; s += 15) { const k = s < 600 ? 2 : 1; w += k; if (hit(t - s)) h += k; } return h ? clamp(Math.ceil(h / w * 8 - 1e-9), 1, 8) : 0; }
  const amt = o => o <= 0 ? '' : o <= 2 ? 'FEW' : o <= 4 ? 'SCT' : o <= 7 ? 'BKN' : 'OVC', hft = ft => p3(Math.floor(ft / 100 + 1e-6));

  /* ---------- Sicht ---------- */
  const LUM = { bright: [1e-3, 'Bright day'], day: [1e-4, 'Normal day'], dusk: [1e-5, 'Twilight'], night: [8e-7, 'Night'] };
  const sigma = mor => -Math.log(0.05) / mor, trans = (mor, b) => Math.exp(-sigma(mor) * b), morOf = (tr, b) => Math.log(0.05) * b / Math.log(tr);
  function allard(I, sg, et) { let a = 1, b = 30000; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (I * Math.exp(-sg * m) / (m * m) > et) a = m; else b = m; } return (a + b) / 2; }
  const I0 = 10000;
  function rvr(mor, lum, li) { const L = li > 0 ? allard(I0 * li / 100, sigma(mor), LUM[lum][0]) : 0, k = lum === 'night' || lum === 'dusk' ? 0 : mor; return { v: Math.max(L, k), light: L, by: L > k ? 'lights' : 'markings' }; }
  const step = v => v < 400 ? Math.floor(v / 25 + 1e-6) * 25 : v < 800 ? Math.floor(v / 50 + 1e-6) * 50 : Math.floor(v / 100 + 1e-6) * 100;
  const rvrTxt = v => v > 2000 ? 'P2000' : v < 50 ? 'M0050' : String(step(v)).padStart(4, '0');
  const visStep = v => v < 800 ? Math.floor(v / 50) * 50 : v < 5000 ? Math.floor(v / 100) * 100 : v < 10000 ? Math.floor(v / 1000) * 1000 : 9999;
  const PAT = { even: 'Even fog', patch: 'Fog patches', lift: 'Fog thins', thick: 'Fog thickens' };
  // MOR an der Stelle x zur Zeit t: gleichmässig, Schwaden die mit 2 m/s ziehen, auflösend, dichter werdend
  function mor(o, x, t) {
    if (o.pat === 'patch') { const u = (x - 2 * t) / 520; return clamp(o.mor * Math.exp(1.05 * vnoise(u, 11) + 0.42 * vnoise(u * 2.7, 12) + 0.25), 40, 9000); }
    const w = 1 + 0.05 * vnoise(t / 40 + x, 13); if (o.pat === 'lift') return o.mor * w * Math.exp(1.3 * smooth(t, 250, 850)); if (o.pat === 'thick') return o.mor * w * Math.exp(-1.2 * smooth(t, 250, 850)); return o.mor * w;
  }
  const rvrAt = (o, x, t) => rvr(mor(o, x, t), o.lum, o.li).v;
  const rvrMean = (o, x, t, win) => { let s = 0, n = 0; for (let k = 0; k < win; k += win > 100 ? 15 : 5) { s += rvrAt(o, x, t - k); n++; } return s / n; };
  // Tendenz: zweite 5 min gegen erste 5 min, ab 100 m
  const tend = (o, x, t) => { const a = rvrMean(o, x, t - 300, 300), b = rvrMean(o, x, t, 300); return b - a >= 100 ? 'U' : a - b >= 100 ? 'D' : 'N'; };

  /* ---------- Atmosphäre für den Aufstieg: Höhe über Meer in m ---------- */
  const ATM = {
    sum: { n: 'Summer day', T: [[0, 25], [490, 23], [1900, 9.5], [2300, 8.5], [5000, -9], [11600, -56], [13500, -57], [20000, -56], [36000, -36]], H: [[0, 55], [490, 55], [1500, 88], [1850, 97], [2250, 97], [2450, 48], [5000, 38], [8000, 45], [10800, 30], [12500, 6], [36000, 2]], cl: [1750, 2250, 4] },
    win: { n: 'Winter inversion', T: [[0, 1.5], [490, 0], [1050, -4], [1250, 4.5], [2500, -2], [5000, -17], [10200, -57], [14000, -59], [20000, -61], [36000, -44]], H: [[0, 88], [490, 92], [800, 99], [1040, 99], [1180, 30], [3000, 20], [7000, 40], [9500, 35], [11500, 5], [36000, 2]], cl: [760, 1080, 8] },
  };
  const JET = { weak: { n: 'Weak wind', W: [[0, 180, 3], [490, 200, 4], [2000, 250, 10], [5500, 270, 18], [10500, 280, 32], [15000, 280, 16], [20000, 270, 8], [36000, 260, 14]] }, jet: { n: 'Jet stream', W: [[0, 220, 6], [490, 230, 9], [2000, 260, 22], [5500, 270, 46], [10500, 275, 105], [15000, 275, 44], [20000, 270, 20], [36000, 265, 34]] } };
  const tab = (L, h, j) => { let i = 0; while (i < L.length - 2 && h > L[i + 1][0]) i++; const a = L[i], b = L[i + 1]; return lerp(a[j], b[j], clamp((h - a[0]) / (b[0] - a[0]), 0, 1)); };
  function atmos(sea, jet) {
    const A = ATM[sea], P = [qfeOf(sea === 'win' ? 1028 : 1018, ELEV)], dh = 50; for (let h = ELEV; h < 37000; h += dh) { const T = tab(A.T, h + dh / 2, 1) + 273.15; P.push(P[P.length - 1] * Math.exp(-9.80665 * dh / (287.05 * T))); }
    const p = h => { const u = clamp((h - ELEV) / dh, 0, P.length - 1.001), i = Math.floor(u); return P[i] * Math.pow(P[i + 1] / P[i], u - i); };
    return { T: h => tab(A.T, h, 1), rh: h => tab(A.H, h, 1), Td: h => dew(tab(A.T, h, 1), tab(A.H, h, 1)), p, wd: h => tab(JET[jet].W, h, 1), ws: h => tab(JET[jet].W, h, 2), cl: A.cl, rho: h => p(h) * 100 / (287.05 * (tab(A.T, h, 1) + 273.15)) };
  }

  /* ---------- Wetterballon ---------- */
  const GAS = { less: { n: 'Less gas', d: 1.5, w: 4.7 }, norm: { n: 'Normal filling', d: 1.6, w: 5.2 }, more: { n: 'More gas', d: 1.95, w: 6.3 } }, BURST = 8;   // Durchmesser am Boden, Steigen in m/s, Durchmesser beim Platzen
  const LAUNCH = { x: -940, z: -236 }, HOLD = 20;                                      // Start 20 s nach Beginn
  function sonde(o) {
    const A = atmos(o.sea, o.jet), G = GAS[o.gas], p0 = A.p(ELEV), t0 = A.T(ELEV) + 273.15, D = h => G.d * Math.cbrt(p0 / A.p(h) * (A.T(h) + 273.15) / t0), P = [], dt = 4; let x = LAUNCH.x, z = LAUNCH.z, h = ELEV, t = 0, tb = 0;
    for (; t < HOLD; t += dt) P.push([t, x, 0, z]);
    while (D(h) < BURST && h < 36500) { P.push([t, x, h - ELEV, z]); const [a, b] = dirV(A.wd(h) + 180), v = A.ws(h) / KT; x += a * v * dt; z += b * v * dt; h += G.w * dt; t += dt; }
    tb = t; const hb = h;
    while (h > ELEV) { P.push([t, x, h - ELEV, z]); const v = A.ws(h) / KT, [a, b] = dirV(A.wd(h) + 180), w = Math.min(70, 5 * Math.sqrt(1.2 / A.rho(h))); x += a * v * dt; z += b * v * dt; h -= w * dt; t += dt; }
    P.push([t, x, 0, z]);
    const at = s => { const u = clamp(s / dt, 0, P.length - 1.001), i = Math.floor(u), f = u - i, a = P[i], b = P[i + 1]; return { x: lerp(a[1], b[1], f), y: lerp(a[2], b[2], f), z: lerp(a[3], b[3], f) }; };
    const e = P[P.length - 1], drift = Math.hypot(e[1] - LAUNCH.x, e[3] - LAUNCH.z);
    // Wind aus dem GPS: Verschiebung in 30 s
    const gps = s => { const a = at(Math.max(0, s - 15)), b = at(s + 15), dx = b.x - a.x, dz = b.z - a.z; return { s: Math.hypot(dx, dz) / 30 * KT, d: (Math.atan2(dz, dx) / DEG + RWY + 180 + 720) % 360 }; };
    return { A, G, P, at, tb, hb, T: t, D, drift, gps, tLand: t };
  }

  /* ---------- Flugzeug als Messstation: A321neo steigt von Piste 05 weg, dreht nach rechts über die Alpen ---------- */
  function amdar(o) {
    const A = atmos(o.sea, o.jet), P = [], R = [], dt = 2; let x = 900, z = 0, h = ELEV, v = 0, hd = RWY + 180, t = 0, pl = 0, tc = 1e9, cr = 0; const FLc = 10360;    // FL340
    const tas = h => { const T = A.T(h) + 273.15, a = Math.sqrt(401.87 * T), ias = h < 3500 ? 128.6 : 149, r = Math.sqrt(1.225 / A.rho(h)); return Math.min(ias * r * 0.99, 0.78 * a); };
    for (; t <= 1380; t += dt) {
      const gnd = h <= ELEV + 0.1, T = A.T(h), a = Math.sqrt(401.87 * (T + 273.15)), Vt = gnd ? v : tas(h) * smooth(h, ELEV - 900, ELEV + 700), M = Vt / a; if (gnd) v += 1.9 * dt; const air = !gnd || v > 78;
      const w = A.ws(h) / KT, [wx, wz] = dirV(A.wd(h) + 180), [hx, hz] = dirV(hd), gx = hx * Vt + (gnd ? 0 : wx * w), gz = hz * Vt + (gnd ? 0 : wz * w), vs = !air ? 0 : h >= FLc ? 0 : lerp(14, 6.2, smooth(h, 1500, FLc)) * smooth(FLc - h, -40, 400);
      const s = { t, x, y: h - ELEV, z, hd, vs, V: gnd ? Vt + w * Math.cos((A.wd(h) - hd) * DEG) : Vt, gs: Math.hypot(gx, gz), gx, gz, T, M, tat: (T + 273.15) * (1 + 0.2 * M * M) - 273.15, wd: A.wd(h), ws: A.ws(h), p: A.p(h), h }; P.push(s);
      if (air && !pl) { pl = s.p; R.push(s); } else if (pl && h < FLc - 5 && pl - s.p >= (s.p > 700 ? 10 : 50)) { pl = s.p; R.push(s); } else if (h >= FLc - 5) { if (tc > 1e8) { tc = t; R.push(s); } else if (t - tc >= 180) { tc = t; R.push(s); } }
      x += gx * dt; z += gz * dt; h = Math.min(FLc, h + vs * dt); if (h > 1400) hd = Math.max(130, hd - 1.0 * dt);      // Start gegen den Wind auf Piste 23, dann nach links Richtung Alpen
    }
    const at = s => { const u = clamp(s / dt, 0, P.length - 1.001), i = Math.floor(u), f = u - i, a = P[i], b = P[i + 1], r = {}; for (const k in a) r[k] = lerp(a[k], b[k], f); return r; };
    return { A, P, R, at, T: 1380 };
  }

  /* ---------- METAR aus den Messwerten ---------- */
  function metar(o) {                                                                  // o: W, t, vis, rvr, wx, clouds[[okta, ft]], T, Td, q
    const L = o.clouds.filter(c => c[0] > 0), cl = o.vv !== undefined ? 'VV' + hft(o.vv) : L.length ? L.map(c => amt(c[0]) + hft(c[1])).join(' ') : 'NSC', cav = o.vis >= 10000 && !o.wx && !L.some(c => c[1] < 5000);
    return ['METAR', 'LSXX', o.time || '231150Z', 'AUTO', windGroup(o.W, o.t, o.W.win(o.t)).txt, cav ? 'CAVOK' : [visTxt(o.vis), o.rvr, o.wx, cl].filter(Boolean).join(' '), tt(o.T) + '/' + tt(o.Td), 'Q' + String(Math.floor(o.q + 1e-6)).padStart(4, '0')].join(' ') + '=';
  }
  const visTxt = v => String(visStep(v)).padStart(4, '0');
  return { DEG, KT, FT, clamp, lerp, smooth, ELEV, RWY, HALF, SITES, GARD, dirV, vnoise, WX, gustWind, windSeries, windGroup, es, dew, wet, rhOf, tt, qnh, qfeOf, echo, WC, cloudOff, cv, threshold, oktas, amt, hft, LUM, sigma, trans, morOf, allard, rvr, step, rvrTxt, visStep, visTxt, PAT, mor, rvrAt, rvrMean, tend, ATM, JET, atmos, GAS, BURST, LAUNCH, HOLD, sonde, amdar, metar, p3, r10, I0 };
})();
if (typeof module !== 'undefined') module.exports = WM;
