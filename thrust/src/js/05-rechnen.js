// Rechenkern: Schub, Strahl und Wirkungsgrade. Läuft im Browser und mit node (pruefen.js).
// Ein einziges einfaches Modell für alle Triebwerke: Der Kern macht aus Treibstoff Strahlenergie, der Fan verteilt sie auf mehr Luft.
//   Energie je kg Kernluft:  e = f · Hu · ηth,  Strahl:  Vj² = V² + 2 · e · ηü / (1 + B),  Schub:  F = m · (Vj − V)
const R = (function () {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const HU = 43.1e6, G0 = 9.80665, KT = 0.514444, FT = 0.3048;
  /* Normatmosphäre: h in ft */
  function atm(ft) { const h = ft * FT, t = h < 11000 ? 288.15 - 0.0065 * h : 216.65, d = h < 11000 ? Math.pow(t / 288.15, 5.25588) : 0.223361 * Math.exp(-(h - 11000) * G0 / (287.053 * 216.65)); return { T: t, th: t / 288.15, de: d, p: 101325 * d, rho: 1.225 * d / (t / 288.15), a: Math.sqrt(1.4 * 287.053 * t) }; }
  /* Wirkungsgrad des Vortriebs: genutzte Leistung durch Leistung, die im Strahl steckt */
  const etaP = (V, Vj) => V <= 0 ? 0 : 2 / (1 + Vj / V);
  /* Triebwerke. m0: Luft am Stand, B: Nebenstromverhältnis, f: Treibstoff je kg Kernluft, th: thermischer Wirkungsgrad des Kerns, tr: Verluste beim Übertragen auf den Fan (Lehrwerte, an Schub und Verbrauch der echten Triebwerke angepasst) */
  const ENG = {
    prop: { id: 'prop', name: 'Propeller', type: 'PW150A, Dash 8-400', prop: true, D: 4.11, P0: 3781e3, sfcP: 7.3e-8, eta: 0.90, V: 185, h: 25000, vmax: 215, hmax: 27000 },
    leap: { id: 'leap', name: 'High-bypass turbofan', type: 'LEAP-1A, A321neo', m0: 570, B: 11, f: 0.019, th: 0.53, tr: 0.87, D: 1.98, V: 231, h: 35000, vmax: 280, hmax: 41000, hot: 3 },
    jt8d: { id: 'jt8d', name: 'Low-bypass turbofan', type: 'JT8D-15, 737-200', m0: 144, B: 1.04, f: 0.0155, th: 0.39, tr: 0.94, D: 1.03, V: 224, h: 33000, vmax: 280, hmax: 37000, hot: 2.5 },
    oly: { id: 'oly', name: 'Turbojet', type: 'Olympus 593, Concorde', m0: 186, B: 0, f: 0.019, th: 0.36, thM: 0.11, tr: 1, D: 1.21, V: 590, h: 53000, vmax: 600, hmax: 60000 },
  };
  /* Höchste Geschwindigkeit im Schieber: Concorde darf erst in der Höhe schnell fliegen */
  const vlim = (k, h) => k === 'oly' ? lerp(280, 600, clamp((h - 20000) / 30000, 0, 1)) : ENG[k].vmax;
  /* Zustand eines Triebwerks bei Geschwindigkeit V (m/s) und Höhe h (ft), voller Schub für diese Höhe. n: Zahl zwischen 0 und 1 für weniger Leistung */
  function perf(k, V, h) {
    const e = typeof k === 'string' ? ENG[k] : k, A = atm(h || 0), M = V / A.a, r = 1 + 0.2 * M * M, th2 = A.th * r; let m, mc, Vj, F, wf, ep, P;
    if (e.prop) {
      P = e.P0 * Math.min(1, A.de / Math.sqrt(A.th) * Math.pow(r, 3) * 1.55); const S = Math.PI / 4 * e.D * e.D, q = P * e.eta * (1 - 0.45 * smooth(M, 0.6, 0.86)); let w = 40; for (let i = 0; i < 60; i++) { const g = A.rho * S * (V + w / 2) * w * (V + w / 2) - q, d = A.rho * S * ((V + w / 2) * (V + w / 2) + w * (V + w / 2)); w = Math.max(0.1, w - g / d); }
      m = A.rho * S * (V + w / 2); mc = m / 60; F = m * w; Vj = V + w; wf = e.sfcP * P; ep = V <= 0 ? 0 : F * V / P; const Pj = F * (V + w / 2); return pack({ e, A, M, V, Vj, m, mc, F, wf, ep, P, Pj, Vc: Vj, rho: A.rho, S });
    }
    const ram = A.de / Math.sqrt(A.th) * Math.pow(r, 3) * Math.min(1, Math.pow(th2, -(e.hot || 1))); m = e.m0 * ram; mc = m / (1 + e.B); const th = Math.min(0.58, e.th + (e.thM || 0) * M), E = e.f * HU * th; Vj = Math.sqrt(V * V + 2 * E * e.tr / (1 + e.B)); F = m * (Vj - V); wf = e.f * mc; ep = etaP(V, Vj);
    return pack({ e, A, M, V, Vj, m, mc, F, wf, ep, P: E * mc, Pj: m * (Vj * Vj - V * V) / 2, S: Math.PI / 4 * e.D * e.D });
  }
  function pack(q) {
    q.Q = q.wf * HU; q.use = q.F * q.V; q.left = q.m * (q.Vj - q.V) * (q.Vj - q.V) / 2; q.eo = q.use / q.Q; q.et = q.ep > 0 ? q.eo / q.ep : q.Pj / q.Q; q.gross = q.m * q.Vj; q.ram = q.m * q.V; q.sfc = q.wf / q.F * 1e6; q.rel = q.Vj - q.V; return q;
  }
  /* Gleicher Schub F mit Luftmenge m: nötiger Strahl und Verlust */
  const need = (F, m, V) => { const w = F / m; return { w, Vj: V + w, left: m * w * w / 2, use: F * V, ep: etaP(V, V + w) }; };
  /* Wurfwagen: n Kugeln je Sekunde, 1 kg jede, gleiche Kraft */
  const PUSH = 20, cart = n => ({ n, v: PUSH / n, F: PUSH, P: PUSH * PUSH / n / 2 });
  /* Konvergente Düse: Druck davor durch Aussendruck pr; je m² Austritt bei Pa = 1 bar, Gas von 850 K */
  const GA = 1.33, RG = 287, CRIT = Math.pow((GA + 1) / 2, GA / (GA - 1));
  function nozzle(pr) {
    pr = Math.max(1, pr); const pa = 1e5, T0 = 850, ch = pr >= CRIT, pe = ch ? pr * pa / CRIT : pa, Me = ch ? 1 : Math.sqrt(2 / (GA - 1) * (Math.pow(pr, (GA - 1) / GA) - 1)), Te = T0 / (1 + (GA - 1) / 2 * Me * Me), v = Me * Math.sqrt(GA * RG * Te), rho = pe / (RG * Te), m = rho * v, S = 0.35; return { pr, ch, M: Me, pe: pe / pa, v, m: m * S, mom: m * v * S, prs: (pe - pa) * S, F: (m * v + pe - pa) * S };
  }
  /* Fan-Grösse: gleicher Kern-Stand der Technik (LEAP), gleicher Startschub, Nebenstromverhältnis B. gear: Fan mit Getriebe */
  const FT0 = 143050, WREF = 2990;
  function size(B, gear) {
    const L = ENG.leap, dir = gear ? 0.955 - 0.0054 * B : 0.965 - 0.0062 * B - 0.0001 * B * B - 0.0011 * Math.pow(Math.max(0, B - 9), 1.75), tr = clamp(dir, 0.4, 1), e = Object.assign({}, L, { id: 'x', B, tr }), s = Math.sqrt(2 * e.f * HU * e.th * tr / (1 + B)); e.m0 = FT0 / s; e.D = 1.98 * Math.sqrt(e.m0 / REFM); const c = perf(e, 231, 35000), D = e.D, W = WREF * (0.5 + 0.5 * Math.pow(D / 1.98, 2.5)) * (gear ? 1.02 : 1), q = c.A.rho * 231 * 231 / 2, dn = q * 0.0032 * Math.PI * (D * 1.25) * (D * 1.6), dw = W * G0 / 19, net = c.F - dn - dw, sfcN = c.wf / net * 1e6, rpm = 400 / (Math.PI * D) * 60 * (gear ? 0.85 : 1);
    return { B, gear: !!gear, D, tr, e, c, W, dn, dw, net, sfc: c.sfc, sfcN, Vj0: s, rpm, tip: 400 * (gear ? 0.85 : 1), ep: c.ep, mc0: e.m0 / (1 + B), F0: FT0 };
  }
  let REFM = 1; REFM = (() => { const e = ENG.leap; return FT0 / Math.sqrt(2 * e.f * HU * e.th * (0.965 - 0.0062 * 11 - 0.0001 * 121 - 0.0011 * Math.pow(2, 1.75)) / 12); })();
  /* Gleicher Kern (gleicher Treibstoff), mehr Nebenstrom: Startschub */
  const sameCore = B => { const e = ENG.leap, mc = e.m0 / 12, s = Math.sqrt(2 * e.f * HU * e.th * clamp(0.954 - 0.0062 * B - 0.0001 * B * B, 0.4, 1) / (1 + B)); return { Vj: s, m: mc * (1 + B), F: mc * (1 + B) * s }; };
  /* Strahllärm: Fläche mal achte Potenz der Geschwindigkeit gegen ruhende Luft, in dB gegenüber b */
  const noise = (a, b) => 10 * Math.log10(a.m / a.Vj * Math.pow(a.rel, 8) / (b.m / b.Vj * Math.pow(b.rel, 8)));
  /* Echte Triebwerke für die Reihe: Durchmesser des Fans oder Propellers in m, B, Schaufeln, Startschub in kN */
  const ROW = [
    { id: 'oly', n: 'Olympus 593', ac: 'Concorde', D: 1.21, B: 0, F: 169, z: 31, y: 1969 }, { id: 'jt8d', n: 'JT8D-15', ac: '737-200', D: 1.03, B: 1, F: 69, z: 30, y: 1971 }, { id: 'cfm', n: 'CFM56-5B', ac: 'A321', D: 1.735, B: 5.5, F: 133, z: 36, y: 1993 },
    { id: 'leap', n: 'LEAP-1A', ac: 'A321neo', D: 1.98, B: 11, F: 143, z: 18, y: 2016 }, { id: 'pw', n: 'PW1100G', ac: 'A321neo', D: 2.06, B: 12.5, F: 147, z: 20, y: 2016, gear: 1 }, { id: 'ge9x', n: 'GE9X', ac: '777-9', D: 3.40, B: 9.9, F: 490, z: 16, y: 2020 }, { id: 'r408', n: 'R408 propeller', ac: 'Dash 8-400', D: 4.11, B: 0, F: 0, z: 6, y: 1999, prop: 1 },
  ];
  return { clamp, lerp, smooth, HU, KT, atm, etaP, ENG, perf, vlim, need, cart, PUSH, nozzle, CRIT, size, sameCore, noise, ROW, FT0 };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
