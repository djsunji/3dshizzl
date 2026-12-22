// Rechnungen ohne Bild: Herzschlag, Blutdruck, Sauerstoff im Blut, Kohlenmonoxid, Herzkranzgefässe, Gehör, Druck im
// Mittelohr und G-Kräfte. Auch mit node prüfbar (koerper/src/pruefen.js). Lehrwerte, keine medizinische Rechnung.
const R = (function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const lerp = (a, b, u) => a + (b - a) * u;

  /* ---------- Herzschlag: Phase 0…1, Systole 0…0,36 ---------- */
  const SYS = 0.36;
  const vent = p => smooth(p, 0, 0.12) * (1 - smooth(p, SYS - 0.02, 0.52));                 // Kammern ziehen sich zusammen
  const atr = p => smooth(p, 0.82, 0.91) * (1 - smooth(p, 0.95, 1.0));                       // Vorhöfe
  const avOpen = p => smooth(p, 0.42, 0.5) * (1 - smooth(p, 0.965, 1.0));                    // Segelklappen
  const slOpen = p => smooth(p, 0.05, 0.1) * (1 - smooth(p, SYS - 0.03, SYS + 0.02));        // Taschenklappen
  const g = (p, m, s) => Math.exp(-((p - m) * (p - m)) / (2 * s * s));
  // EKG: P vor der Vorhofkontraktion, QRS am Anfang der Systole, T gegen ihr Ende
  const ecg = p => 0.14 * (g(p, 0.82, 0.022)) - 0.12 * g(p, 0.975, 0.007) + 1.0 * g(p, 0.995, 0.009) + 1.0 * g(p, -0.005, 0.009) - 0.22 * g(p, 0.018, 0.008) + 0.26 * g(p, 0.27, 0.036);
  // Druck in Aorta und linker Kammer (mmHg)
  function aorta(p, sys, dia) { if (p < 0.06) return dia + (sys - dia) * 0.02; if (p < 0.24) return lerp(dia, sys, Math.sin((p - 0.06) / 0.18 * Math.PI / 2)); const notch = sys - (sys - dia) * 0.42; if (p < SYS) return lerp(sys, notch, Math.pow((p - 0.24) / (SYS - 0.24), 1.6)); return dia + (notch + (sys - dia) * 0.05 - dia) * Math.exp(-(p - SYS) / 0.64 * 2.6) - (sys - dia) * 0.05 * Math.exp(-2.6) * (p - SYS) / 0.64; }
  function lv(p, sys, dia) { const e = 7; if (p < 0.06) return lerp(e, dia, p / 0.06); if (p < SYS) return aorta(p, sys, dia) + 2; if (p < 0.48) return lerp(aorta(SYS, sys, dia), 5, smooth(p, SYS, 0.48)); return 5 + 4 * g(p, 0.9, 0.04); }

  /* ---------- Kreislauf: Puls × Schlagvolumen, Druck = Fluss × Widerstand ---------- */
  const BODY = {
    rest: { hr: 70, sv: 70, r: 19.05, n: 'At rest' },
    run: { hr: 150, sv: 105, r: 6.9, n: 'Running' },
    stress: { hr: 105, sv: 72, r: 13.6, n: 'Stress' },
    high: { hr: 76, sv: 78, r: 21.4, n: 'High blood pressure' },
    faint: { hr: 48, sv: 45, r: 23.5, n: 'About to faint' },
  };
  function press(hr, sv, r) { const co = hr * sv / 1000, map = co * r, pp = sv * 40 / 70 * Math.sqrt(map / 93.3); return { co, map, sys: map + pp * 2 / 3, dia: map - pp / 3 }; }
  // Grenze aus Part-MED MED.B.010: dauernd über 160 mmHg systolisch oder 95 mmHg diastolisch → untauglich
  const bpClass = (s, d) => s > 160 || d > 95 ? 'unfit' : s >= 140 || d >= 90 ? 'high' : s < 90 || d < 55 ? 'low' : 'normal';

  /* ---------- Sauerstoff ---------- */
  const pAtm = ft => 760 * Math.pow(1 - 6.8756e-6 * ft, 5.2559);                              // mmHg, Normatmosphäre
  function pO2(ft) { const pb = pAtm(ft), co2 = lerp(40, 28, smooth(ft, 5000, 20000)); return Math.max(12, (pb - 47) * 0.2095 - co2 * 1.12 - 5); }  // arteriell: Alveolargas − 5
  const sat = p => 1 / (23400 / (p * p * p + 150 * p) + 1);                                   // Severinghaus
  // CO: besetzt den Anteil x der Plätze und schiebt die Kurve nach links (weniger Abgabe im Gewebe)
  function blood(o) {
    const hb = o.hb === undefined ? 15 : o.hb, x = clamp(o.co || 0, 0, 0.8), p = pO2(o.ft || 0), s = sat(p);
    const o2 = s * (1 - x), cap = 1.34 * hb;                                                  // ml O₂ je dl
    const flow = o.flow === undefined ? 1 : o.flow, use = o.block ? 1 : 5 / flow;              // Gewebe entnimmt rund 5 ml/dl
    const left = Math.max(0, cap * o2 - use);                                                 // ganz leer wird das Blut nie
    return { p, s, x, o2, empty: 1 - x - o2, content: cap * o2, norm: cap * o2 / (1.34 * 15 * sat(pO2(0))), ven: cap ? clamp(left / cap, 0.12 * o2, 1) : 0, deliver: cap * o2 * flow / (1.34 * 15 * sat(pO2(0))) };
  }
  // Höhe, in der ein Nichtraucher gleich wenig Sauerstoff im Blut hat
  function equivAlt(ft, co, hb) { const c = blood({ ft, co, hb }).content; let a = 0, b = 40000; if (blood({ ft: 0 }).content <= c) return 0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (blood({ ft: m }).content > c) a = m; else b = m; } return a; }
  // Undichter Auspuff an der Kabinenheizung: CO-Anteil steigt gegen einen Endwert; nach dem Abstellen Halbwertszeit
  const CO_T = 7200, CO_OFF = 3600;                                                           // s: 2 h, Heizung aus nach 1 h
  function coRun(t, o2) { const up = tt => 0.44 * (1 - Math.exp(-tt / 2700)); if (t <= CO_OFF) return up(t); const h = o2 ? 80 * 60 : 300 * 60; return up(CO_OFF) * Math.pow(0.5, (t - CO_OFF) / h); }
  const coSym = x => x < 0.1 ? 'Hardly any symptoms' : x < 0.2 ? 'Slight headache, tired' : x < 0.3 ? 'Throbbing headache, dizzy, poor judgement' : x < 0.4 ? 'Nausea, weak, vision blurred' : 'Collapse, unconscious';

  /* ---------- Herzkranzgefäss: Durchfluss über eine Engstelle (Widerstand ∝ 1/r⁴), Reserve ×4 ---------- */
  const coroMax = n => n >= 0.995 ? 0 : 1 / (0.25 + 0.003 * (Math.pow(1 - n, -4) - 1));      // grösster Fluss, 1 = Bedarf in Ruhe
  function coro(n, effort) { const need = effort ? 3 : 1, max = coroMax(n), q = Math.min(need, max); return { need, max, q, short: 1 - q / need, st: n >= 0.995 ? 'infarct' : q / need < 0.97 ? 'angina' : 'ok' }; }

  /* ---------- Gehör ---------- */
  const place = f => clamp(Math.log10(f / 165.4 + 0.88) / 2.1, 0, 1);                          // Greenwood: 0 = Spitze (tief), 1 = Basis (hoch)
  const freqAt = x => 165.4 * (Math.pow(10, 2.1 * x) - 0.88);
  // Hörschwelle eines gesunden Ohrs (dB SPL), Näherung nach Terhardt
  const thr = f => { const k = f / 1000; return 3.64 * Math.pow(k, -0.8) - 6.5 * Math.exp(-0.6 * (k - 3.3) * (k - 3.3)) + 1e-3 * Math.pow(k, 4); };
  const allowed = L => 8 * Math.pow(2, (85 - L) / 3);                                         // Stunden bis zur Tagesdosis von 85 dB(A) über 8 h
  const lex = (L, h) => L + 10 * Math.log10(Math.max(h, 1e-3) / 8);
  const FA = [250, 500, 1000, 2000, 3000, 4000, 6000, 8000];
  // Hörverlust (dB) je Fall: Alter (hohe Töne zuerst), Lärm (Kerbe um 4 kHz), Leitung (alle Töne ähnlich)
  function loss(kind, f) {
    const o = Math.log2(f / 1000);
    if (kind === 'age') return 6 + 46 * smooth(o, 0, 3.2);
    if (kind === 'noise') return 4 + 52 * Math.exp(-Math.pow((o - 2) / 0.78, 2)) + 12 * smooth(o, 1, 3);
    if (kind === 'cond') return 34 + 3 * Math.sin(o * 2);
    return 4 + 2 * Math.sin(o * 3);
  }
  const LIMIT = { 500: 35, 1000: 35, 2000: 35, 3000: 50 };                                    // MED.B.080
  const medOk = kind => Object.keys(LIMIT).every(f => loss(kind, +f) <= LIMIT[f]);

  /* ---------- Druck im Mittelohr: Steigen auf 8,000 ft Kabinenhöhe, Reise, Sinken ---------- */
  const BT = { up: 960, cr: 1500, down: 3100, T: 3300 };                                      // s: steigen 500 ft/min, sinken 300 ft/min
  const cabAlt = t => t < BT.up ? 8000 * t / BT.up : t < BT.cr ? 8000 : t < BT.down ? 8000 * (1 - (t - BT.cr) / (BT.down - BT.cr)) : 0;
  // kind: ok (schluckt), none (tut nichts), cold (Tube geschwollen); vals: Zeiten der Valsalva-Manöver
  function baro(kind, vals) {
    const run = [], dt = 2, ev = (vals || []).slice().sort((a, b) => a - b); let pm = pAtm(0), ei = 0, lock = false, open = -99, last = 0;
    for (let t = 0; t <= BT.T; t += dt) {
      const pc = pAtm(cabAlt(t)); let d = pm - pc;
      const upLim = kind === 'cold' ? 45 : 15;                                                 // Überdruck drückt die Tube von selbst auf
      if (d > upLim) { pm = pc + (kind === 'cold' ? 30 : 3); open = t; }
      if (kind === 'ok' && d < -15 && t - last > 20) { pm = pc - 1; open = t; last = t; }       // schlucken, gähnen
      while (ei < ev.length && ev[ei] <= t) { const w = kind === 'cold' ? -40 : -90; if (d > w && d < -2) { pm = pc + 2; open = t; } ei++; }
      d = pm - pc; lock = d <= -90;
      if (d < -190) pm = pc - 190;
      run.push({ t, alt: cabAlt(t), pc, pm, d: pm - pc, lock, open: t - open < 12, rate: t < BT.up ? 500 : t < BT.cr ? 0 : t < BT.down ? -300 : 0 });
    }
    return { run, dt, T: BT.T };
  }
  const barState = d => d <= -90 ? 'Tube pressed shut' : d <= -60 ? 'Severe pain' : d <= -30 ? 'Pain' : d <= -10 ? 'Pressure, dull hearing' : d >= 12 ? 'Fullness, about to pop' : 'Comfortable';

  /* ---------- G-Kräfte: Blutsäule vom Herzen zum Auge (30 cm), Reflex nach einigen Sekunden, Reserve des Gehirns ---------- */
  const H_EYE = 0.30, MMHG_M = 1060 * 9.81 / 133.32;                                          // 78 mmHg je Meter und je G
  const rpm = G => { const a = Math.sqrt(Math.max(0, G * G - 1)) * 9.81; return Math.sqrt(a / 8) * 60 / (2 * Math.PI); };   // Zentrifuge, Arm 8 m
  const CASES = {
    turn: { T: 40, g: t => 1 + 1 * smooth(t, 6, 10) - 1 * smooth(t, 32, 36), ac: 'c172' },     // 60° Querlage: 2 g
    gor: { T: 70, g: t => t < 4 ? 1 : Math.min(8, 1 + 0.1 * (t - 4)), stop: true },             // langsam: 0,1 g/s
    ror: { T: 60, g: t => t < 4 ? 1 : Math.min(7, 1 + 3 * (t - 4)), stop: true },              // schnell: 3 g/s
    hold: { T: 40, g: t => 1 + smooth(t, 3, 6) * 4 - smooth(t, 28, 32) * 4 },                   // 5 g halten
    neg: { T: 40, g: t => t < 8 ? Math.cos(Math.PI * smooth(t, 2, 8)) : t < 30 ? -1 - 2 * smooth(t, 10, 16) + 2 * smooth(t, 24, 29) : -Math.cos(Math.PI * smooth(t, 31, 37)) },
    own: { T: 45, own: true, stop: true },
  };
  // o: strain, suit, rec (zurückgelehnt), weak (Tagesform), G (eigener Wert), rate
  function gRun(k, o) {
    o = o || {}; const c = CASES[k], dt = 0.05, run = [];
    let refl = 0, vis = 1, res = 1, loc = -1, G = 1, hr = 70, first = {};
    const ang = o.rec ? 70 : 0, h = H_EYE * Math.cos(ang * Math.PI / 180) + (o.rec ? 0.0 : 0);
    for (let t = 0; t <= c.T + 1e-6; t += dt) {
      let gt = c.own ? (t < 3 ? 1 : t < 30 ? Math.min(o.G || 4, 1 + (o.rate || 1) * (t - 3)) : 1 + Math.max(0, (o.G || 4) - 1) * (1 - smooth(t, 30, 34))) : c.g(t);
      if (loc >= 0) gt = Math.max(1, run[Math.round(loc / dt)].G - 2.5 * (t - loc));            // bewusstlos: Zentrifuge hält an
      G = gt;
      const on = G > 1.6 ? 1 : 0;
      const need = clamp((Math.abs(G) - 1) * 10, 0, 22) * (G > 0 ? 1 : 0);
      refl += (need - refl) * dt / 5;                                                           // Barorezeptoren: volle Wirkung nach 6–12 s
      const strain = o.strain && G > 2 && loc < 0 ? 72 * smooth(G, 2, 4) * (0.9 + 0.1 * Math.cos(2 * Math.PI * t / 3)) : 0;
      const suit = o.suit && G > 2 ? 28 * smooth(G, 2, 4) : 0;
      const base = 120 - (o.weak ? 22 : 0);
      const pool = loc < 0 ? 5 * clamp(G - 1, 0, 4) * (o.suit ? 0.4 : 1) * Math.cos(ang * Math.PI / 180) : 0;                // Blut sackt in die Beine
      const ph = base + refl + strain + suit - pool, pe = ph - MMHG_M * h * G;
      const vt = smooth(pe, 14, 58);
      vis += (vt - vis) * dt / (vt < vis ? 1.7 : 1.0);
      if (pe < 10) res -= dt / 5.5; else res += dt / 4 * smooth(pe, 10, 40);
      res = clamp(res, 0, 1);
      if (res <= 0 && loc < 0) loc = t;
      let st = 'ok';
      if (loc >= 0 && t < loc + 12) { st = 'loc'; vis = 0; }
      else if (loc >= 0 && t < loc + 24) { st = 'conf'; vis = Math.min(vis, 0.25 + 0.75 * (t - loc - 12) / 12); }
      else if (vis < 0.06) st = 'black'; else if (vis < 0.55) st = 'tunnel'; else if (vis < 0.86) st = 'grey'; else if (G < -2.2) st = 'red';
      if (first[st] === undefined) first[st] = { t, G };
      hr += ((loc >= 0 ? 80 : clamp(70 + (G - 1) * 22 + (G < 0 ? (G - 1) * -6 : 0) - (G < 0 ? 45 : 0), 42, 175)) - hr) * dt / 3;
      run.push({ t, G, ph, pe, refl, vis, res, st, hr, red: smooth(-G, 1.8, 3), rpm: rpm(Math.max(1, Math.abs(G))) });
    }
    return { run, dt, T: c.T, first, loc };
  }
  function at(r, t) { const i = clamp(t / r.dt, 0, r.run.length - 1), a = Math.floor(i), b = Math.min(r.run.length - 1, a + 1), u = i - a, A = r.run[a], B = r.run[b], o = {}; for (const k in A) o[k] = typeof A[k] === 'number' ? lerp(A[k], B[k], u) : A[k]; return o; }
  const bmi = (kg, m) => kg / (m * m);
  return { clamp, smooth, lerp, SYS, vent, atr, avOpen, slOpen, ecg, aorta, lv, BODY, press, bpClass, pAtm, pO2, sat, blood, equivAlt, coRun, coSym, CO_T, CO_OFF, coroMax, coro, place, freqAt, thr, allowed, lex, FA, loss, LIMIT, medOk, BT, cabAlt, baro, barState, H_EYE, MMHG_M, rpm, CASES, gRun, at, bmi };
})();
if (typeof module !== 'undefined') module.exports = R;
