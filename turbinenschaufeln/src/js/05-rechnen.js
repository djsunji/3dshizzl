// Rechenkern (ohne three.js, auch mit node prüfbar).
//  1. Form der Schaufel: Profil, Wanddicke, Kammern.
//  2. Wärme durch die Wand: heisses Gas, Film, Keramik, Metall, Kühlluft als Reihe von Widerständen; Verteilung über die ganze Oberfläche.
//  3. Ein einzelnes Filmloch: Strahl bleibt an der Wand oder hebt ab.
//  4. Kriechen: Lebensdauer nach Larson-Miller (Temperatur und Spannung), Dehnung in drei Phasen, drei Gefüge.
//  5. Triebwerk: Temperaturen, Drehzahl, EGT und Verbrauch an Lebensdauer je nach Schub.
// Temperaturen in °C, Spannung in MPa, Längen der Schaufel in cm. h: Höhe 0 (Fuss) bis 1 (Spitze). u: 0 Nase bis 1 Hinterkante. s: +1 Saugseite, −1 Druckseite.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, D2 = Math.PI / 180;
  const smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };

  /* ---------- Form ---------- */
  const BH = 4.6, CH = 3.9, NT = 80;                                                     // Höhe, Länge der Skelettlinie
  const table = (k1, k2, c) => { const P = [[0, 0, k1 * D2]]; let x = 0, y = 0; for (let i = 1; i <= NT; i++) { const u = (i - 0.5) / NT, a = lerp(k1, k2, Math.pow(u, 0.85)) * D2; x += Math.cos(a) * c / NT; y += Math.sin(a) * c / NT; P.push([x, y, lerp(k1, k2, Math.pow(i / NT, 0.85)) * D2]); } const mx = P[NT][0] * 0.46, my = P[34][1] * 0.72; P.forEach(p => { p[0] -= mx; p[1] -= my; }); return P; };
  const TB = [table(46, -62, CH), table(34, -66, CH * 0.94)], half = u => 0.21 * CH * 5 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4) + 0.03 * u;
  const wallT = u => lerp(0.125, 0.05, smooth(u, 0.45, 0.92));                            // Wanddicke
  // Punkt der Schaufel: [axial, Umfang]; d = Abstand nach innen von der Aussenhaut, s = 0: Mitte
  function pt(u, s, d, h) { const q = clamp(u, 0, 1) * NT, i = Math.min(NT - 1, q | 0), f = q - i, o = [0, 0]; for (const [t, w] of [[TB[0], 1 - h], [TB[1], h]]) { const a = t[i], b = t[i + 1], x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), g = lerp(a[2], b[2], f), r = s * Math.max(0.004, half(u) * lerp(1, 0.9, h) - (d || 0)); o[0] += w * (x - Math.sin(g) * r); o[1] += w * (y + Math.cos(g) * r); } return o; }
  // Trennwände im Inneren: [u0, u1, h0, h1]. Dazwischen liegen die Kammern
  const WALLS = [[0.125, 0.155, 0, 1], [0.30, 0.335, 0, 1], [0.475, 0.51, 0, 0.87], [0.65, 0.685, 0.13, 1]], IN0 = 0.035, IN1 = 0.95;
  // Reihen der Filmlöcher: Seite, u, Zahl, Versatz, erreichte Wirkung
  const ROWS = [[-1, 0.004, 13, 0, 0.42], [-1, 0.045, 13, 0.5, 0.42], [1, 0.035, 13, 0.5, 0.42], [1, 0.16, 15, 0, 0.62], [-1, 0.27, 15, 0, 0.6], [-1, 0.57, 15, 0.5, 0.6]], HY = [0.07, 0.95];
  const holeH = (r, i) => lerp(HY[0], HY[1], (i + 0.25 + 0.5 * r[3]) / r[2]);
  const blocked = (r, h) => r[1] < 0.3 && r[0] < 0 && h > 0.44 && h < 0.72;               // Störung «Löcher verstopft»

  /* ---------- Wärme ---------- */
  const MELT = 1300, TCAIR = 650, TGAS = 1500, HG = 4000, HC = 2400, RM = 4e-5, RTBC = 1.5e-4, ETA = 0.35, WARM = 150;
  // lv: 0 keine Kühlung, 1 innen, 2 dazu Film, 3 dazu Keramik. o: { hg, hc: Faktoren, eta, air: Kühlluft als Anteil }
  function wall(tg, tc, lv, o) {
    o = o || {}; const air = o.air === undefined ? 1 : o.air; if (!lv || air <= 0) return { taw: tg, ts: tg, tm: tg, ti: tg, q: 0, tx: tg, eta: 0 };
    const hg = HG * (o.hg || 1), hc = HC * (o.hc || 1) * Math.pow(air, 0.8), eta = lv > 1 ? (o.eta === undefined ? ETA * Math.pow(air, 0.45) : o.eta) : 0, tx = Math.min(tg, tc + WARM), taw = tg - eta * (tg - tx), rt = lv > 2 ? RTBC : 0;
    const q = (taw - tc) / (1 / hg + rt + RM + 1 / hc), ts = taw - q / hg, tm = ts - q * rt; return { taw, ts, tm, ti: tm - q * RM, q, tx, eta };
  }
  const fHg = (s, u) => 0.82 + 0.95 * Math.exp(-u / 0.045) + (s > 0 ? 0.32 * Math.exp(-(((u - 0.42) / 0.16) ** 2)) : 0.36 * smooth(u, 0.45, 1));
  const fHc = u => 0.95 + 0.85 * Math.exp(-u / 0.06) + 0.3 * smooth(u, 0.66, 0.8);
  // Wirkung des Films an einem Ort: Summe der Streifen hinter den Löchern
  function film(s, u, h, flt) {
    let e = 0; for (const r of ROWS) { let du = r[0] === s ? u - r[1] : r[1] < 0.02 ? u + r[1] : -1; if (du < 0 || du > 0.75) continue; const n = r[2], p = (HY[1] - HY[0]) / n, i0 = Math.round((h - HY[0]) / p - 0.25 - 0.5 * r[3]), w = p * (0.19 + 0.95 * du), a = r[4] * Math.exp(-du / 0.34) * smooth(du, -0.004, 0.012); for (let i = i0 - 1; i <= i0 + 1; i++) { if (i < 0 || i >= n) continue; const y = holeH(r, i); if (flt === 'dust' && blocked(r, y)) continue; e += a * Math.exp(-(((h - y) / w) ** 2)); } } return Math.min(0.72, e);
  }
  const spall = (s, u, h) => { const x = s * u; return smooth(1 - Math.hypot((x + 0.06) / 0.13, (h - 0.58) / 0.15) + 0.7 * (noise(x * 34 + 9, h * 22) - 0.5), 0.05, 0.12); };   // Störung «Keramik abgeplatzt»
  const gasAt = (tg, h) => tg - 0.12 * tg * Math.min(1.2, ((h - 0.6) / 0.6) ** 2);
  function local(tg, tc, lv, s, u, h, flt, eta, air) {
    const g = gasAt(tg, h); if (!lv) return { ts: g, tm: g, c: 0 }; const dust = flt === 'dust' ? smooth(0.17 - Math.abs(h - 0.58), 0, 0.06) * (1 - smooth(s * u, 0.03, 0.1)) * (1 - smooth(u, 0.3, 0.42)) : 0, sp = lv > 2 && flt === 'spall' ? spall(s, u, h) : 0; const a = Math.pow(air === undefined ? 1 : air, 0.45), o = { hg: fHg(s, u), hc: fHc(u) * (1 - 0.3 * dust), eta: lv > 1 ? eta * a : 0, air }, w = wall(g, tc + 55 * h, lv, o); if (sp < 0.01) return { ts: w.ts, tm: w.tm, c: lv > 2 ? 1 : 0 }; const b = wall(g, tc + 55 * h, 2, o); return { ts: lerp(w.ts, b.ts, sp), tm: lerp(w.tm, b.tm, sp), c: 1 - sp };
  }

  /* ---------- ein Filmloch: M = Ausblasrate (Kühlluft gegen Gas), Längen in Lochdurchmessern ---------- */
  const lift = (M, fan) => fan ? smooth(M, 1.7, 3.2) : smooth(M, 0.55, 1.35);
  function jet(x, M, fan) { const l = lift(M, fan), on = clamp(M / 0.5, 0, 1); if (x < 0) return { y: 0, d: 0.4, a: 0 }; const d = (fan ? 0.42 : 0.48) + 0.05 * x, y = 0.1 + (1.0 + 1.7 * Math.min(1.4, M)) * l * (1 - Math.exp(-x / 3)); return { y, d, a: on * (fan ? 0.82 : 0.74) / (1 + 0.055 * x) }; }
  const effAt = (x, y, M, fan) => { const j = jet(x, M, fan); return j.a * Math.exp(-(((y - j.y) / j.d) ** 2)); };
  const effMean = (M, fan) => { let s = 0; for (let x = 0.5; x < 12; x += 0.5) s += effAt(x, 0, M, fan); return s / 23; };

  /* ---------- Kriechen ---------- */
  const SIG = 155, RPM = 16645, LMC = 20, GR = { sx: 1, ds: 1 / 3, eq: 1 / 9 };
  const lmp = s => 28162 - 13300 * Math.log10(s / 248);                                   // CMSX-4: rund 275 h bei 982 °C und 248 MPa, flacher bei kleiner Last
  const life = (t, n, g, sig) => Math.pow(10, lmp((sig || SIG) * n * n) / (t + 273.15) - LMC) * GR[g || 'sx'];
  const EF = { sx: 0.16, ds: 0.11, eq: 0.05 };                                            // Dehnung beim Bruch
  const strain = (x, g) => { x = clamp(x, 0, 1); const e = EF[g || 'sx']; return 0.0025 * (1 - Math.exp(-x * 30)) + 0.0125 * x + (e - 0.015) * Math.pow(x, 9); };
  const phase = x => x >= 1 ? 4 : x > 0.72 ? 3 : x > 0.09 ? 2 : 1;
  // über die Höhe: Last nimmt nach aussen ab, die Temperatur hat ihre Spitze über der Mitte
  const spanS = (h, n) => SIG * n * n * (1 - h) / 0.6, spanT = (h, t) => t + 230 * (1 / 9 - ((h - 0.6) / 0.6) ** 2), spanL = (h, t, n) => h > 0.97 ? 1e30 : Math.pow(10, lmp(spanS(h, n)) / (spanT(h, t) + 273.15) - LMC);
  const MASS = 0.06, RAD = 0.245, load = n => MASS * RAD * (RPM * n * 2 * Math.PI / 60) ** 2;            // Fliehkraft in N

  /* ---------- Triebwerk: p = Schubstufe 0 (Leerlauf) bis 1 (Startschub), w = Alter 0 bis 1 ---------- */
  function eng(p, w) { w = w || 0; const tg = 800 + 700 * Math.pow(p, 0.9) + 105 * w * p, tc = 250 + 400 * Math.pow(p, 0.7) + 12 * w * p, n = 0.68 + 0.32 * Math.pow(p, 0.6), egt = 480 + 440 * Math.pow(p, 0.9) + 122 * w * p, h = wall(tg, tc, 3); return { tg, tc, n, egt, tm: h.tm, ts: h.ts, margin: 1060 - (920 + 122 * w), life: life(h.tm, n) }; }
  const use = (p, w) => eng(1, 0).life / eng(p, w).life;                                 // Verbrauch je Stunde, Startschub neu = 1
  // Kreisprozess, einfach gerechnet: nutzbare Arbeit je Kilogramm Luft (kJ/kg)
  function work(t4) { const T0 = 288, pr = 40, k = Math.pow(pr, 0.2857), T3 = T0 * (1 + (k - 1) / 0.86), T4 = t4 + 273.15; return Math.max(0, 1.12 * T4 * 0.9 * (1 - Math.pow(pr * 0.95, -0.245)) - 1.005 * (T3 - T0)); }
  // Kühlluft: Metalltemperatur gegen Verlust (Lehrwert: 4 % Turbinenarbeit bei normaler Menge)
  const loss = air => 4 * air;
  return { clamp, lerp, smooth, noise, hash, BH, CH, pt, half, wallT, WALLS, IN0, IN1, ROWS, HY, holeH, blocked, MELT, TCAIR, TGAS, wall, film, spall, local, gasAt, lift, jet, effAt, effMean, SIG, RPM, GR, EF, lmp, life, strain, phase, spanS, spanT, spanL, MASS, RAD, load, eng, use, work, loss };
})();
if (typeof module !== 'undefined') module.exports = R;
