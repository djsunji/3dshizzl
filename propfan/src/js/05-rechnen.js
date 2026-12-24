// Rechenkern: Rotor mit Drall, Hülle, Blattspitzen, Lärm und Blattbruch. Läuft im Browser und mit node (pruefen.js).
// Rotor als Scheibe:  Schub F = m · w,  m = ρ · A · (V + w/2),  Leistung P = F · V / η.  Das Drehmoment Q = P / Ω bleibt als Drall in der Luft.
const R = (function () {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const HU = 43.1e6, G0 = 9.80665, KT = 0.514444, FT = 0.3048, TAU = Math.PI * 2;
  const tab = (P, x) => { let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const a = P[i - 1], b = P[i]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); };
  /* Normatmosphäre: h in ft */
  function atm(ft) { const h = ft * FT, t = h < 11000 ? 288.15 - 0.0065 * h : 216.65, d = h < 11000 ? Math.pow(t / 288.15, 5.25588) : 0.223361 * Math.exp(-(h - 11000) * G0 / (287.053 * 216.65)); return { T: t, rho: 1.225 * d / (t / 288.15), a: Math.sqrt(1.4 * 287.053 * t) }; }

  /* ---------- Vier Triebwerke. Veröffentlicht: D, z, rpm, F0, B (siehe README); Rest Lehrwerte ---------- */
  const ENG = {
    rise: { id: 'rise', n: 'Open Fan', full: 'CFM RISE Open Fan', D: 4.0, hub: 0.29, z: [12], vanes: 10, rpm: 1000, B: 70, F0: 130, drive: 'Gearbox', turn: '1 rotor + vanes', at: 'front' },
    ge36: { id: 'ge36', n: 'GE36', full: 'General Electric GE36 UDF', D: 3.56, D2: 3.25, hub: 0.425, z: [8, 8], rpm: 1393, B: 35, F0: 111, drive: 'No gearbox', turn: '2 rotors', at: 'rear' },
    d27: { id: 'd27', n: 'D-27', full: 'Progress D-27', D: 4.5, hub: 0.26, z: [8, 6], rpm: 1000, B: 0, F0: 119, drive: 'Gearbox', turn: '2 rotors', at: 'front' },
    leap: { id: 'leap', n: 'LEAP-1A', full: 'CFM LEAP-1A', D: 1.98, hub: 0.3, z: [18], rpm: 3860, B: 11, F0: 143, drive: 'No gearbox', turn: '1 fan in a cowl', at: 'front' },
  };
  const tip = (e, k) => Math.PI * (k ? e.D2 || e.D : e.D) * e.rpm / 60;

  /* ---------- Drall hinter dem Rotor. kind: one (ein Rotor), two (gegenläufig), vane (Leitschaufeln) ---------- */
  const FLY = { cruise: { n: 'Cruise', V: 231, h: 35000, F: 24e3, u: 240 }, to: { n: 'Take-off', V: 75, h: 0, F: 110e3, u: 215 } };
  const REC = { one: 0, two: 0.9, vane: 0.8 };                                  // zurückgewonnener Anteil des Dralls (Lehrwerte)
  function disc(fly, kind, D) {
    const f = FLY[fly], A = atm(f.h), d = D || 4, S = Math.PI / 4 * d * d * (1 - 0.29 * 0.29); let w = 10;
    for (let i = 0; i < 60; i++) { const g = A.rho * S * (f.V + w / 2) * w - f.F, q = A.rho * S * (f.V + w); w = Math.max(0.1, w - g / q); }
    const m = A.rho * S * (f.V + w / 2), om = f.u / (d / 2), rm = 0.72 * d / 2, Pj = f.F * (f.V + w / 2), P0 = Pj / 0.9, vt = P0 / om / (m * rm), ks = m * vt * vt / 2, left = ks * (1 - REC[kind]) , P = Pj / 0.9 - ks * REC[kind] * 0.9;
    return { f, w, m, om, rm, vt, ang: Math.atan2(vt, f.V + w) / Math.PI * 180, vt2: vt * (1 - REC[kind]), ang2: Math.atan2(vt * (1 - REC[kind]), f.V + w) / Math.PI * 180, P0, ks, left, share: ks / P0, back: (P0 - P) / P0, P, use: f.F * f.V };
  }
  /* Drallgeschwindigkeit am Radius r (m), stärker nahe der Nabe */
  const swirlAt = (q, r) => q.vt * clamp(q.rm / r, 0.6, 1.7);

  /* ---------- Hülle oder nicht: gleicher Kern, gleicher Nettoschub im Reiseflug, Durchmesser D ---------- */
  const FC = 23e3, WREF = 2990, ETC = 0.5636;
  function cowl(D, open) {
    const A = atm(35000), V = 231, q = A.rho * V * V / 2, S = Math.PI / 4 * D * D * 0.91;
    const dn = open ? 0 : q * 0.0032 * Math.PI * (D * 1.25) * (D * 1.6), W = open ? 1750 + 1250 * Math.pow(D / 3, 2.1) : WREF * (0.5 + 0.5 * Math.pow(D / 1.98, 2.5)), dw = W * G0 / 19, F = FC + dn + dw;
    let w = 30; const k = open ? 1 : 0.88; for (let i = 0; i < 60; i++) { const g = A.rho * S * k * (V + (open ? w / 2 : 0)) * w - F, d = A.rho * S * k * (V + (open ? w : 0)); w = Math.max(0.1, w - g / d); }
    const load = F / (A.rho * V * V * D * D), blade = open ? 0.895 - 0.62 * Math.pow(load, 1.15) * 1.3 : 0.905, ideal = 2 / (2 + w / V), eta = ideal * blade * FC / F, sfc = V / (ETC * eta * HU) * 1e6;
    return { D, open: !!open, w, m: A.rho * S * k * (V + (open ? w / 2 : 0)), dn, dw, W, ideal, blade, eta, sfc, load, dnp: dn / FC, dwp: dw / FC };
  }
  const best = open => { let b = null; for (let D = 1.5; D <= 5.01; D += 0.05) { const c = cowl(D, open); if (!b || c.sfc < b.sfc) b = c; } return b; };

  /* ---------- Vortriebswirkungsgrad über Mach (eingebaut). Stützpunkte: NASA TM 87030 (Turbofan 65 %, Propfan 75 % bei Mach 0,8) und NASA 19880013518 (SR-7A 79,3 %, gegenläufig rund 6 Punkte mehr) ---------- */
  const CUR = {
    prop: [[0.2, 0.60], [0.3, 0.74], [0.4, 0.83], [0.5, 0.87], [0.6, 0.87], [0.65, 0.845], [0.7, 0.77], [0.75, 0.66], [0.8, 0.54]],
    one: [[0.2, 0.55], [0.3, 0.68], [0.4, 0.76], [0.5, 0.80], [0.6, 0.815], [0.7, 0.81], [0.8, 0.793], [0.85, 0.755], [0.9, 0.67]],
    two: [[0.2, 0.60], [0.3, 0.73], [0.4, 0.82], [0.5, 0.862], [0.6, 0.878], [0.7, 0.872], [0.8, 0.853], [0.85, 0.81], [0.9, 0.72]],
    fan: [[0.2, 0.29], [0.3, 0.39], [0.4, 0.47], [0.5, 0.535], [0.6, 0.585], [0.7, 0.625], [0.8, 0.65], [0.85, 0.66], [0.9, 0.665]],
  };
  const cur = (k, M) => { const P = CUR[k]; if (M <= P[0][0]) return P[0][1] * M / P[0][0]; let i = 1; while (i < P.length - 1 && P[i][0] < M) i++; const a = P[i - 1], b = P[i], z = P[i - 2] || [2 * a[0] - b[0], 2 * a[1] - b[1]], e = P[i + 1] || [2 * b[0] - a[0], 2 * b[1] - a[1]], u = clamp((M - a[0]) / (b[0] - a[0]), 0, 1), h = b[0] - a[0], ma = (b[1] - z[1]) / (b[0] - z[0]) * h, mb = (e[1] - a[1]) / (e[0] - a[0]) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * ma + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * mb; };

  /* ---------- Blatt im schnellen Flug: Machzahl quer zur Vorderkante. u = r/R ---------- */
  const BL = { str: { n: 'Straight blade', sw: 0, ut: 183 }, mid: { n: 'Slightly swept', sw: 25, ut: 215 }, fan: { n: 'Propfan blade', sw: 45, ut: 244 } };
  const lam = (b, u) => b.sw * smooth(u, 0.2, 0.86), crit = (b, u) => b.sw >= 40 ? lerp(0.855, 0.90, u) : b.sw > 10 ? lerp(0.79, 0.89, u) : lerp(0.77, 0.88, u);
  function at(k, M, u) { const b = BL[k], a = atm(35000).a, mt = b.ut * u / a, hel = Math.sqrt(M * M + mt * mt), L = lam(b, u), eff = hel * Math.cos(L * Math.PI / 180); return { u, mt, hel, L, eff, crit: crit(b, u), over: eff - crit(b, u) }; }
  function bad(k, M) { let n = 0; for (let i = 0; i <= 100; i++) if (at(k, M, 0.28 + 0.72 * i / 100).over > 0) n++; return n / 101; }

  /* ---------- Lärm: Nachläufe des vorderen Rotors treffen den hinteren ---------- */
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  function hits(a, b) { const g = gcd(a, b); return { at: g, moments: 2 * a * b / g, all: 2 * a * b, arms: Math.abs(a - b) }; }
  /* Pegel des Wechselwirkungstons in dB gegenüber 8 + 8, Abstand 0,2 D, gleich lange Blätter (Lehrwert) */
  function level(a, b, s, clip) { const h = hits(a, b); return 10 * Math.log10(Math.pow(h.at / 8, 1) * Math.pow(64 / (a * b), 1)) - 34 * (s - 0.2) / 0.2 * 0.18 - (clip ? 4 : 0); }

  /* ---------- Blattbruch: ein Blatt mit Masse m löst sich, Schwerpunkt bei 60 % des Radius ---------- */
  function off(e, m) { const r = 0.6 * e.D / 2, v = r * e.rpm / 60 * TAU; return { m, r, v, E: m * v * v / 2 }; }
  const MB = 10.2;                                                              // GE36, vorderes Blatt: 22,5 lb
  return { clamp, lerp, smooth, tab, HU, KT, atm, ENG, tip, FLY, REC, disc, swirlAt, cowl, best, CUR, cur, BL, at, bad, hits, level, off, MB };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
