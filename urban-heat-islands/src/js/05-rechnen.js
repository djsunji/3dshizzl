// Rechenkern des Modells «Urban Heat Islands» (auch mit node prüfbar, siehe ../pruefen.js). Zwei Luftsäulen, eine über dem Land und eine über
// der Stadt, werden über einen ganzen Tag gerechnet: Strahlung, Verdunstung, Wärme im Boden, Durchmischung nach der Schichtung. Beide haben
// dasselbe Wetter, nur die Oberfläche ist anders. Die Wärmeinsel entsteht daraus von selbst; der Wind bläst sie aus, weil er Landluft
// über die Stadt trägt. Einheiten: m, s, °C, W/m²; Zeit h von Mittag zu Mittag (12 … 36, 24 = Mitternacht, 28 = 04:00 Ortszeit).
const UH = (() => {
  const D2R = Math.PI / 180, KT = 0.514444, G0 = 9.80665, SIG = 5.67e-8, CP = 1206;            // CP: J je m³ und K
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  /* ---------- Jahreszeit und Sonne (London, 51,5° Nord; Ortszeit = Sonnenzeit + 1 h im Sommer) ---------- */
  const LAT = 51.5 * D2R, SEASON = { sum: { n: 'July', dec: 21, noon: 13, T0: 21.5, deep: 18, td: 11.5, qf: 0.8 }, win: { n: 'January', dec: -21, noon: 12, T0: 4.5, deep: 5.5, td: 1.2, qf: 1.5 } };
  function sun(h, se) { const o = SEASON[se || 'sum'], H = (h - o.noon) / 24 * 2 * Math.PI, d = o.dec * D2R, sl = Math.sin(LAT), cl = Math.cos(LAT); return { x: -Math.cos(d) * Math.sin(H), y: sl * Math.sin(d) + cl * Math.cos(d) * Math.cos(H), z: -(cl * Math.sin(d) - sl * Math.cos(d) * Math.cos(H)) }; }
  const half = se => Math.acos(-Math.tan(LAT) * Math.tan(SEASON[se].dec * D2R)) / Math.PI * 12, sunset = se => SEASON[se].noon + half(se), sunrise = se => SEASON[se].noon + 24 - half(se);
  /* ---------- Oberflächen ---------- */
  // alb: Rückstrahlung, ev: Anteil der Energie, der Wasser verdunstet, cg: Wärmespeicher (J/m²K, wirksame Schicht), z0: Rauigkeit (m), svf: Himmel, den die Fläche sieht
  const svfOf = hw => Math.cos(Math.atan(2 * hw));                                            // Strassenmitte einer langen Schlucht
  const RURAL = { alb: 0.21, ev: 0.55, cg: 0.80e5, z0: 0.1, svf: 1, qf: 0 };
  const LOOK = { std: { alb: 0.14, ev: 0.16 }, white: { alb: 0.34, ev: 0.16 }, green: { alb: 0.17, ev: 0.38 }, both: { alb: 0.34, ev: 0.38 } };   // gewohnt, helle Dächer, mehr Bäume, beides
  // P: Einwohner. Kleine Orte sind weniger dicht gebaut
  function cityOf(P, hw, look) { const q = clamp(Math.log10(P / 1000) / Math.log10(9000), 0, 1), L = LOOK[look || 'std'], h = hw * lerp(0.35, 1, q), sv = svfOf(h);
    return { alb: lerp(RURAL.alb, L.alb, lerp(0.45, 1, q)) * lerp(1.12, 0.88, clamp(h / 2, 0, 1)), ev: lerp(RURAL.ev, L.ev, lerp(0.35, 1, q)), cg: lerp(1.0e5, 2.2e5, q), z0: lerp(0.3, 1.2, q), svf: 0.12 + 0.88 * sv, qf: lerp(3, 20, q), R: 22000 * Math.sqrt(P / 9e6) * lerp(1.9, 1, q), hw: h, q }; }
  /* ---------- Säulen ---------- */
  const NZ = 100, DZ = 20, ZM = i => (i + 0.5) * DZ, KA = 0.4, DT = 60;
  const _c = new Float64Array(NZ), _k = new Float64Array(NZ + 1);
  function step(C, P, W, el, cl, se, other) {   // C: { th, Ts }, P: Oberfläche, W: Wind über der Reibungsschicht (m/s)
    const th = C.th, stadt = P.R > 0, dl = Math.log(ZM(0) / P.z0 + 1), U1 = Math.max(stadt ? 0.9 : 0.55, W * 0.42 * Math.pow(0.1 / P.z0, 0.06)), Rib = G0 / 290 * (th[0] - C.Ts) * ZM(0) / (U1 * U1), fs = Rib > 0 ? Math.max(0.10, Math.pow(1 - 4 * Math.min(Rib, 0.25), 2)) : Math.sqrt(1 - 16 * Math.max(Rib, -6));
    const Ch = KA * KA / (dl * (dl + 2.3)) * fs, sw = el > 0 ? 900 * el * (1 - 0.70 * cl) * (0.6 + 0.4 * smooth(0, 0.3, el)) : 0, lw = 88 * (1 - 0.84 * cl) * P.svf + 4.6 * (C.Ts - th[0]) * P.svf, Rn = sw * (1 - P.alb) - lw, H = CP * Ch * U1 * (C.Ts - th[0]);
    const av = Math.max(0, Rn), LE = av * P.ev * 0.82, qf = P.qf * SEASON[se].qf, Hq = H + qf;
    C.Ts += DT * ((Rn - H - LE) / (P.cg * (C.Ts < SEASON[se].td ? 1.6 : 1)) - 7.27e-5 * (C.Ts - SEASON[se].deep) * 1.1); C.b = { sw: sw * (1 - P.alb), in: sw, lw, Rn, H: Hq, LE, S: Rn - H - LE, qf };
    // Durchmischung: am Tag (und über der Stadt auch nachts) bis zur Höhe, bei der die aufsteigende Luft nicht mehr wärmer ist
    let hb = 0; if (Hq > 3) { const tp = th[0] + 0.25 + Hq / 150; while (hb < NZ - 2 && th[hb] < tp) hb++; } const hm = Math.max(P.z0 > 0.5 ? 60 : 30, el < 0.05 ? Math.min(hb * DZ, lerp(260, 1900, smooth(-0.12, 0.05, el))) : hb * DZ), ws3 = Math.max(0, G0 / 290 * Hq / CP * hm), us = KA * U1 / dl;
    for (let i = 1; i < NZ; i++) { const z = i * DZ, S = W * 0.55 / (z + 25) * Math.exp(-z / 500), dT = th[i] - th[i - 1], Ri = G0 / 290 * dT / DZ / (S * S + 2e-6), l = KA * z / (1 + KA * z / 40), f = Ri < 0 ? 3 : Ri < 0.25 ? (1 - 4 * Ri) ** 2 : 0.0; let k = l * l * S * f + 0.012 + 0.008 * W; if (Hq > 3 && z < hm) k = Math.max(k, KA * Math.cbrt(us ** 3 + 0.6 * ws3) * z * (1 - z / hm) ** 2); _k[i] = Math.min(150, k); }
    const night = el < 0.05 ? 1 : 0; for (let i = 0; i < NZ; i++) th[i] -= DT / 3600 * (0.05 + night * (1 - cl) * 0.27 * (stadt ? 1.5 * P.svf : 1) * Math.exp(-ZM(i) / 145));
    if (!stadt && C.Ts < th[0]) for (let i = 0; i < 6; i++) th[i] += (C.Ts - th[i]) * DT / 3600 * 0.55 * Math.exp(-ZM(i) / 34) * (1 - 0.8 * cl);
    if (stadt) for (let i = 0; i < NZ; i++) { const U = Math.max(1.0, W * (0.42 + 0.58 * Math.min(1, ZM(i) / 250))); th[i] += (other[i] - th[i]) * Math.min(0.5, DT * U / P.R * 1.15); }   // Landluft kommt nach
    th[0] += Hq / CP * DT / DZ;
    const r = DT / (DZ * DZ); let bp = 1 + _k[1] * r; _c[0] = -_k[1] * r / bp; th[0] /= bp; for (let i = 1; i < NZ; i++) { const a = -_k[i] * r, c = i < NZ - 1 ? -_k[i + 1] * r : 0, b = 1 - a - c, m = b - a * _c[i - 1]; _c[i] = c / m; th[i] = (th[i] - a * th[i - 1]) / m; } for (let i = NZ - 2; i >= 0; i--) th[i] -= _c[i] * th[i + 1];
    C.hm = hm;
  }
  // Luft auf 2 m: zwischen Oberfläche und unterster Schicht
  const t2 = (C, k) => lerp(C.th[0], C.Ts, C.Ts > C.th[0] ? k : k * 0.55);
  const cache = new Map();
  function day(o) {   // o: { kt, cl, P, hw, look, se }
    const key = [o.kt, o.cl, o.P, o.hw, o.look, o.se].join('|'); if (cache.has(key)) return cache.get(key);
    const se = o.se || 'sum', s = SEASON[se], W = o.kt * KT, city = cityOf(o.P, o.hw, o.look), th0 = i => s.T0 + Math.max(0, ZM(i) - 700) * 0.0042, mk = () => ({ th: Float64Array.from({ length: NZ }, (_, i) => th0(i)), Ts: s.T0 }), A = mk(), B = mk(), OUT = [];
    const n = 72 * 60; for (let k = 0; k <= n; k++) { const h = -36 + k * DT / 3600, el = sun(h, se).y;
      if (h >= 12 - 1e-6 && k % 10 === 0) OUT.push({ r: { th: Float32Array.from(A.th), Ts: A.Ts, hm: A.hm, b: A.b, t: t2(A, 0.16) }, c: { th: Float32Array.from(B.th), Ts: B.Ts, hm: B.hm, b: B.b, t: t2(B, 0.24 * city.q + 0.08) } });
      step(A, RURAL, W, el, o.cl, se); step(B, city, W, el, o.cl, se, A.th);
      for (const C of [A, B]) for (let i = NZ - 1; i > 0; i--) if (ZM(i) > 900 || i > NZ - 12) C.th[i] += (th0(i) - C.th[i]) * 0.0009;                                                                          // die Grosswetterlage hält die Luft oben
    }
    OUT.city = city; if (cache.size > 60) cache.clear(); cache.set(key, OUT); return OUT;
  }
  const hh = h => ((h - 12) % 24 + 24) % 24 + 12;
  // Zustand zur Zeit h: Temperaturen auf 2 m und das Profil. T(z) in °C (nicht potentiell)
  function at(o, h) {
    const D = day(o), q = clamp((hh(h) - 12) * 6, 0, D.length - 1.001), i = Math.floor(q), f = q - i, m = (k, g) => lerp(D[i][k][g], D[i + 1][k][g], f), bal = k => { const a = D[i][k].b, b = D[i + 1][k].b, r = {}; for (const n in a) r[n] = lerp(a[n], b[n], f); return r; };
    const pr = k => z => { const y = clamp(z / DZ - 0.5, 0, NZ - 1.001), j = Math.floor(y), g = y - j, c = lerp(lerp(D[i][k].th[j], D[i][k].th[j + 1], g), lerp(D[i + 1][k].th[j], D[i + 1][k].th[j + 1], g), f); return lerp(m(k, 't'), c, smooth(1, 10, z)) - 0.0098 * z; };
    const r = pr('r'), c = pr('c'), tr = m('r', 't'), tc = m('c', 't'); let top = 0; for (let z = 20; z < 1900; z += 10) if (c(z) - r(z) > 0.25) top = z; else break;
    return { h: hh(h), tr, tc, d: tc - tr, Tsr: m('r', 'Ts'), Tsc: m('c', 'Ts'), r, c, top, hmr: m('r', 'hm'), hmc: m('c', 'hm'), br: bal('r'), bc: bal('c'), city: D.city };
  }
  function peak(o) { let b = { d: -9 }; for (let h = 12; h <= 36; h += 1 / 6) { const a = at(o, h); if (a.d > b.d) b = { d: a.d, h, tr: a.tr, tc: a.tc }; } return b; }
  /* ---------- Oke: Faustformeln ---------- */
  const okeWind = (P, ms) => 0.25 * Math.pow(P, 0.25) / Math.sqrt(ms), okeCanyon = hw => 7.45 + 3.97 * Math.log(hw), okeEU = P => 2.01 * Math.log10(P) - 4.06;
  /* ---------- Oberflächen im Wärmebild: jede Fläche rechnet ihre eigene Temperatur in derselben Luft ---------- */
  const SURF = { road: { n: 'Asphalt', alb: 0.09, ev: 0, cg: 2.3e5, sv: 0.6 }, roof: { n: 'Dark roof', alb: 0.12, ev: 0, cg: 0.62e5, sv: 1 }, white: { n: 'White roof', alb: 0.68, ev: 0, cg: 0.62e5, sv: 1 }, wall: { n: 'Brick wall', alb: 0.27, ev: 0, cg: 2.6e5, sv: 0.45, k: 0.5 }, grass: { n: 'Grass', alb: 0.22, ev: 0.74, cg: 0.8e5, sv: 1 }, tree: { n: 'Tree crown', alb: 0.18, ev: 0.72, cg: 0.45e5, sv: 0.8, h: 2.4 }, water: { n: 'Water', alb: 0.07, ev: 0.35, cg: 40e5, sv: 1 } };
  const sc = new Map();
  function surf(o) { const key = 's' + [o.kt, o.cl, o.P, o.hw, o.look, o.se].join('|'); if (sc.has(key)) return sc.get(key); const D = day(o), se = o.se || 'sum', R = {}; if (sc.size > 60) sc.clear();
    for (const k in SURF) { const q = SURF[k], L = []; let T = k === 'water' ? (se === 'sum' ? 19 : 6.5) : SEASON[se].deep; const h0 = 7 + 2.2 * Math.sqrt(o.kt * KT + 0.5), hc = h0 * (q.h || 1);
      for (let p = 0; p < 2; p++) for (let i = 0; i < D.length; i++) { const h = 12 + i / 6, el = sun(h, se).y, ta = k === 'grass' ? D[i].r.t : lerp(D[i].r.t, D[i].c.t, 0.9), sw = el > 0 ? 900 * el * (1 - 0.7 * o.cl) * (0.6 + 0.4 * smooth(0, 0.3, el)) * (q.k || 1) : 0; if (k === 'water') { if (p) L.push(T + 0.4 * Math.sin((h - 12) / 24 * 2 * Math.PI)); continue; } if (p) L.push(T);
        for (let j = 0; j < 10; j++) { const Rn = sw * (1 - q.alb) - q.sv * (72 * (1 - 0.84 * o.cl) + 4.8 * (T - ta)); T += 60 * ((Rn - Math.max(0, Rn) * q.ev - hc * (T - ta)) / q.cg - (k === 'water' ? 0 : 3e-5 * (T - SEASON[se].deep))); } }
      R[k] = Float32Array.from(L); }
    sc.set(key, R); return R; }
  function surfAt(o, h) { const R = surf(o), q = clamp((hh(h) - 12) * 6, 0, 143.999), i = Math.floor(q), f = q - i, r = {}; for (const k in R) r[k] = lerp(R[k][i], R[k][Math.min(i + 1, R[k].length - 1)], f); return r; }
  /* ---------- Taupunkt, Nebel, Reif, Wolken ---------- */
  const tdR = o => SEASON[o.se || 'sum'].td + (o.dt || 0), tdC = (o, h) => tdR(o) - 1.0 * smooth(9, 14, hh(h) % 24) * (1 - smooth(18, 23, hh(h) % 24 < 12 ? 24 : hh(h) % 24)) * (o.se === 'win' ? 0.3 : 1);
  const windZ = (z, stadt) => stadt ? Math.pow(clamp(z / 510, 0.0005, 1), 0.40) : Math.pow(clamp(z / 270, 0.0005, 1), 0.16);   // Anteil am freien Wind (Potenzgesetz nach Davenport)
  const fogOf = (t, td) => smooth(0.25, -0.75, t - td);                                         // 0 kein, 1 dichter Nebel
  const lcl = (t, td) => Math.max(0, 125 * (t - td));                                          // Höhe der Quellwolkenbasis (m)
  /* ---------- Stadtwind ---------- */
  function breeze(a, o) { const day = clamp(a.br.Rn / 250, 0, 1), dm = lerp(Math.max(0, a.d) * 0.6, 0.55, day), hz = Math.max(100, lerp(Math.min(400, a.top || 100), Math.max(a.hmc, 300), day)), k = lerp(0.17, 0.33, day); return k * Math.sqrt(G0 / 290 * dm * hz) * clamp(1 - (o.kt - 5) / 10, 0, 1); }   // m/s, verschwindet bei Wind
  /* ---------- Flug ---------- */
  const isa = ft => 15 - 0.0019812 * ft, da = (pa, t) => pa + 118.8 * (t - isa(pa)), tof = dT => 1 + dT * 0.01;                // Dichtehöhe; Startstrecke: je 10 °C mehr rund 10 % (UK CAA, Safety Sense Leaflet 7)
  return { clamp, lerp, smooth, KT, SEASON, sun, sunset, sunrise, svfOf, RURAL, cityOf, day, at, peak, hh, okeWind, okeCanyon, okeEU, SURF, surfAt, tdR, tdC, fogOf, windZ, lcl, breeze, isa, da, tof, LOOK };
})();
if (typeof module !== 'undefined') module.exports = UH;
