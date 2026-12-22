// Rechenkern: Druckarten, Bourdonrohr, Widerstandsfühler, Thermoelement, Stautemperatur, JT8D-Anzeigen, Drehzahl, Drehmoment, Schwingung, Tankmessung, Durchfluss, Radiohöhe. Ohne Browser prüfbar.
const R = (function () {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- Druck ---------- */
  const isa = ft => 29.92 * Math.pow(1 - 6.8756e-6 * ft, 5.2559);                 // inHg
  const PSI = 0.49115;                                                             // psi je inHg
  // Ladedruck (absolut), Öldruck (gegen Umgebung), Filter (Differenz). run: 0 aus, 1 Reiseleistung, 2 Vollgas; Saugmotor
  function press(alt, run, clog) {
    const amb = isa(alt), map = run === 0 ? amb : run === 1 ? Math.min(23, amb - 1) : amb - 0.7;
    const oil = run === 0 ? 0 : run === 1 ? 60 : 72, dp = run === 0 ? 0 : clog ? 14 : run === 1 ? 3 : 4;
    return { amb, ambPsi: amb * PSI, map, oil, oilAbs: oil + amb * PSI, dp, bypass: dp > 12 };
  }

  /* ---------- Halbleitersensor: Vollbrücke, 5 V, 100 mV bei vollem Druck ---------- */
  const cell = p => { const d = 0.02 * p / 100, ub = 5; return { r1: 1000 * (1 - d), r2: 1000 * (1 + d), mv: ub * d * 1000, code: Math.round(ub * d * 1000 / 100 * 4095) }; };

  /* ---------- Widerstandsfühler Pt100 in einer Brücke ---------- */
  const pt = t => 100 * (1 + 3.9083e-3 * t - 5.775e-7 * t * t);
  // f: ok | open | short. Anzeige am Rand der Skala bei Leitungsbruch und Kurzschluss
  const RT = { min: -50, max: 200 };
  function bulb(t, f) { const r = f === 'open' ? Infinity : f === 'short' ? 0 : pt(t); return { r, ind: f === 'open' ? RT.max + 12 : f === 'short' ? RT.min - 12 : t, ok: f === 'ok' }; }

  /* ---------- Thermoelement Chromel/Alumel: rund 41 µV je °C ---------- */
  const SEE = 0.041;
  function tc(hot, cold, comp) { const mv = SEE * (hot - cold); return { mv, ind: mv / SEE + (comp ? cold : 0), err: comp ? 0 : -cold }; }
  // Acht Sonden im Ring, parallel: Anzeige = Mittel der heilen Sonden
  const RING = [6, -4, 9, -7, 3, -9, 5, -3];
  function ring(t, brk) { const v = RING.map((d, i) => ({ t: t + d, ok: !(brk > 0 && (i === 2 || (brk > 1 && i === 5))) })), g = v.filter(x => x.ok); return { v, avg: g.reduce((a, x) => a + x.t, 0) / g.length, n: g.length }; }

  /* ---------- Luft: SAT und TAT ---------- */
  const tat = (sat, m, k) => (sat + 273.15) * (1 + 0.2 * (k === undefined ? 1 : k) * m * m) - 273.15;

  /* ---------- JT8D-9: Schubhebel 0 … 100 %. Lehrkurven zwischen Leerlauf und Start (EPR 2.04) ---------- */
  const IDLE = 1.04, TO = 2.04;
  const ofEpr = e => { const x = clamp((e - IDLE) / (TO - IDLE), 0, 1.1); return { epr: e, x, n1: 35 + 58 * Math.pow(x, 0.55), n2: 58 + 36 * Math.pow(x, 0.5), egt: 360 + 190 * Math.pow(x, 0.8), ff: 480 + 3400 * x }; };
  const iced = e => 1 + (e - 1) * (1.04 / 0.70);                                    // vereiste Pt2-Sonde: 1.70 wirklich, 2.04 angezeigt
  const uniced = e => 1 + (e - 1) * (0.70 / 1.04);
  // Vereist und Triebwerksenteisung aus: Anzeige zu hoch. Enteisung an: Sonde frei, EPR 0.08 kleiner
  function jt8d(thr, ice, ai) { const e = IDLE + (TO + (ai ? -0.08 : 0) - IDLE) * Math.pow(thr / 100, 1.3), r = ofEpr(e), bad = !!(ice && !ai); r.ind = bad ? iced(e) : e; r.bad = bad; r.dev = r.ind - e; return r; }
  const thrFor = ind => { const e = uniced(ind); return 100 * Math.pow((e - IDLE) / (TO - IDLE), 1 / 1.3); };   // Hebel für diese Anzeige bei vereister Sonde

  /* ---------- Drehzahl ---------- */
  const pulses = (teeth, rpm) => teeth * rpm / 60;                                 // Hz
  /* ---------- Drehmoment: Dash 8-400 (PW150A): 5,071 shp bei 1,020 rpm ---------- */
  const SHP = 745.7, TQ100 = 5071 * SHP / (1020 * Math.PI / 30) / 1000;             // kNm bei 100 %
  function torque(tq, np) { const k = TQ100 * tq / 100, kw = k * np * Math.PI / 30; return { knm: k, kw, shp: kw * 1000 / SHP, twist: 1.6 * tq / 100 }; }
  /* ---------- Schwingung: Fliehkraft der Unwucht wächst mit dem Quadrat der Drehzahl; Anzeige 0 … 10 ---------- */
  function vib(ub, n) { const q = Math.pow(n / 100, 2), a1 = 0.5 * q + (ub === 1 ? 6.4 * q : 0), a2 = 0.4 * q + (ub === 2 ? 5.6 * q : 0); return { n1: a1, n2: a2, f1: 86 * n / 100, f2: 205 * (0.6 + 0.4 * n / 100), max: Math.max(a1, a2) }; }

  /* ---------- Tank: Quader 8 × 2.6 (Breite × Höhe), Sonden bei x = −2.8, 0, 2.8; Schwimmer bei x = 2.0 ---------- */
  const TK = { w: 8, h: 2.6, vol: 6000, pr: [-2.8, 0, 2.8], fl: 2.0 };              // vol in Litern
  const dens = t => 0.800 - 0.00072 * (t - 15);                                    // kg je Liter, Jet A-1
  const KF = t => 1 + 1.1 * dens(t) / 0.8;                                         // Dielektrizitätszahl: rund 2.1, folgt der Dichte
  // Spiegel im Tank bei Querlage b (Grad, + = rechte Seite tief): Höhe y(x) = c − x·tan(b), Füllung als Anteil
  function level(fill, b) {
    const m = Math.tan(-b * Math.PI / 180), A = c => { let s = 0; const n = 200; for (let i = 0; i < n; i++) s += clamp(c + m * ((i + 0.5) / n - 0.5) * TK.w, 0, TK.h); return s / n / TK.h; };
    let lo = -8, hi = 11; for (let i = 0; i < 40; i++) { const c = (lo + hi) / 2; if (A(c) < fill) lo = c; else hi = c; } const c = (lo + hi) / 2; return x => clamp(c + m * x, 0, TK.h);
  }
  function tank(fill, b, t, water) {
    const y = level(fill / 100, b), d = dens(t), mass = TK.vol * fill / 100 * d, L = TK.pr.map(x => y(x) / TK.h), wet = L.reduce((a, x) => a + x, 0) / 3;
    const cap = L.map(l => 100 * (1 + (KF(t) - 1) * l) + (water ? 60 : 0)), full = 1.1;    // pF je Sonde; Wasser hebt die Kapazität stark
    const sum = cap.reduce((a, x) => a + (x - 100) / 100, 0) / 3, capKg = clamp(sum / full * TK.vol * 0.8, 0, 6400);
    return { y, d, mass, wet, L, cap, capKg, fl: y(TK.fl) / TK.h, floatL: TK.vol * y(TK.fl) / TK.h, litres: TK.vol * fill / 100 };
  }

  /* ---------- Durchfluss: Turbine misst Liter, Impuls misst Kilogramm. flow in % von 5,000 l/h ---------- */
  function flow(f, t) { const l = 50 * f, d = dens(t); return { l, d, kg: l * d, volKg: l * 0.8, err: l * (0.8 - d) }; }

  /* ---------- Radiohöhe: FMCW, 100 MHz in 5 ms auf und ab ---------- */
  const C0 = 299792458, FT = 0.3048, SW = { f0: 4250, band: 100, ramp: 0.005 };
  const beat = ft => 2 * ft * FT / C0 * SW.band * 1e6 / SW.ramp;                    // Hz
  const delay = ft => 2 * ft * FT / C0;                                            // s
  // Gelände in Fuss über der Schwelle, x in m bis zum Aufsetzpunkt (0 = Aufsetzen, + = davor)
  function ground(x, scn) {
    const g = (c, w, h) => h * Math.exp(-Math.pow((x - c) / w, 2));
    return scn === 'lvl' ? 40 + g(2350, 260, 470) + g(1500, 200, 300) + g(1130, 160, 210) + g(500, 260, 390) : (g(1750, 210, 105) - g(1130, 170, 62)) * smooth(x, 380, 700);
  }
  const XR = 2700, GS = Math.tan(3 * Math.PI / 180);                                // Beginn des Wegs, Gleitwinkel
  // p: 0 … 100 % des Wegs. Höhe der Räder: Anflug mit 3° und Abfangen, oder konstant 1,200 ft
  function fly(p, scn) {
    const x = scn === 'lvl' ? lerp(XR, 100, p / 100) : lerp(XR, -250, p / 100); let h, pitch = scn === 'lvl' ? 2 : 3;
    if (scn === 'lvl') h = 1200; else { const X0 = 260, hs = X0 * GS / FT * 0.62; h = x > X0 ? hs + (x - X0) * GS / FT : x > 0 ? hs * Math.pow(x / X0, 1.6) : 0; pitch = x > X0 ? 3 : x > 0 ? lerp(5.5, 3, x / X0) : lerp(5.5, 0, clamp(-x / 170, 0, 1)); }
    const gr = ground(x, scn), ra = Math.max(0, h - gr); return { x, h, gr, ra, pitch };
  }
  const CALLS = [500, 400, 300, 200, 100, 50, 40, 30, 20, 10];
  const callout = ra => { for (let i = CALLS.length - 1; i >= 0; i--) if (ra <= CALLS[i]) return CALLS[i]; return null; };
  return { clamp, lerp, smooth, isa, PSI, press, cell, pt, bulb, RT, tc, SEE, ring, tat, ofEpr, iced, uniced, jt8d, thrFor, pulses, torque, TQ100, vib, TK, dens, KF, level, tank, flow, beat, delay, SW, ground, fly, XR, GS, FT, CALLS, callout };
})();
if (typeof module !== 'undefined') module.exports = R;
