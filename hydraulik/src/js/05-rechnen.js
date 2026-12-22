// Rechenkern (ohne three.js, auch mit node prüfbar): Kraft und Weg nach Pascal, Verstellpumpe mit Druckregler, Zahnradpumpe mit Umlaufventil,
// Druckspeicher, Behälter und Kavitation, Ventile, Arbeitszylinder, Servosteuerung mit Rückführung, ganzer Kreislauf.
// Drücke in psi, Durchfluss in l/min, Flächen in in², Kräfte in lbf, Zeiten in s.
const R = (function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const P0 = 3000;                                                         // Systemdruck der meisten Verkehrsflugzeuge

  /* ---------- Pascal ---------- zwei Kolben, Flächen 1 und 9 in² */
  const PAS = { a1: 1, a2: 9, stroke: 1.8 };
  const pascal = (f, x) => ({ p: f / PAS.a1, f1: f, f2: f / PAS.a1 * PAS.a2, d1: x * 9, d2: x * 9 * PAS.a1 / PAS.a2 });   // Weg in inch: 9 in am kleinen, 1 in am grossen

  /* ---------- Verstellpumpe ---------- Regler: ab 2,850 psi schwenkt die Schrägscheibe zurück, bei 3,000 psi fördert sie nichts mehr */
  const PU = { q: 140, rpm: 3800, p1: 2850, p0: P0, tilt: 18, n: 9, off: 600, leak: 4 };
  // o: { need: gewünschter Durchfluss l/min, rpm, on: Schalter der Pumpe, shear: Welle gebrochen, stuck: Scheibe klemmt auf voll }
  function pump(o) {
    const rpm = o.shear ? 0 : o.rpm === undefined ? PU.rpm : o.rpm, max = PU.q * rpm / PU.rpm;
    if (max < 1) return { p: 0, q: 0, max: 0, a: 1, tilt: PU.tilt, drain: 0, rpm, sys: 0, state: 'dead' };
    if (o.on === false) return { p: PU.off, q: 0, max, a: 0.02, tilt: PU.tilt * 0.02, drain: PU.leak, rpm, sys: 0, state: 'off' };
    const need = clamp(o.need, 0, 400);
    if (need <= max) { const a = need / max; return { p: lerp(PU.p0, PU.p1, a), q: need, max, a: Math.max(0.02, a), tilt: PU.tilt * Math.max(0.02, a), drain: PU.leak, rpm, sys: lerp(PU.p0, PU.p1, a), state: a < 0.03 ? 'idle' : 'reg' }; }
    const p = PU.p1 * Math.pow(max / need, 2); return { p, q: max, max, a: 1, tilt: PU.tilt, drain: PU.leak, rpm, sys: p, state: 'max' };
  }
  const kW = (p, q) => p * 6894.76 * q / 60000 / 1000;

  /* ---------- Druckspeicher ---------- Gasvolumen ohne Öl = 1, Druck mal Volumen bleibt gleich */
  const AC = { pre: 1000, use: 0.075 };
  const gasP = (v, pre) => pre / Math.max(0.05, 1 - v);                      // v: eingefülltes Öl als Anteil des Gasvolumens
  const accV = (p, pre) => p <= pre ? 0 : 1 - pre / p;
  const oilP = (v, pre) => v <= 0 ? 0 : gasP(v, pre) * clamp(v / 0.004, 0, 1);  // ohne Öl kein Öldruck, auch wenn das Gas noch drückt
  function strokes(pre, p) { let v = accV(p === undefined ? P0 : p, pre), n = 0; while (v >= AC.use - 1e-9) { v -= AC.use; n++; } return n; }
  // Druckstoss, wenn ein Ventil schlagartig schliesst (t in s nach dem Schliessen)
  const surge = (t, acc) => t < 0 ? P0 : P0 + (acc ? 170 : 1500) * Math.exp(-t / (acc ? 0.5 : 0.9)) * Math.sin(t * (acc ? 6 : 26));

  /* ---------- Behälter ---------- */
  const RS = { reg: 50, cav: 7.5, stand: 0.32 };
  const amb = ft => 14.696 * Math.pow(1 - 6.8756e-6 * ft, 5.2559);
  function reservoir(o) { const a = amb(o.ft), pin = a + (o.air ? RS.reg : 0), dry = o.qty < RS.stand; return { amb: a, pin, dry, cav: dry ? 1 : clamp((RS.cav - pin) / 3, 0, 1), bubbles: !dry && pin < RS.cav }; }

  /* ---------- Zahnradpumpe mit Umlaufventil (automatic cut-out) ---------- schaltet bei 3,000 ab und bei 2,600 wieder zu */
  const GP = { out: 3000, in: 2600, q: 0.16 };
  function gearStep(s, dt, o) { while (dt > 0.02) { gearStep1(s, 0.02, o); dt -= 0.02; } return gearStep1(s, dt, o); }
  function gearStep1(s, dt, o) {                                             // s: { v, open }
    const pre = 1500, need = o.need ? 0.09 : 0.006, p = oilP(s.v, pre); if (o.stuck) s.open = false; else if (p >= GP.out) s.open = true; else if (p < GP.in) s.open = false;
    const qp = s.open || o.run === false ? 0 : GP.q; let v = s.v + (qp - need) * dt; s.rel = false; const lim = accV(3450, pre); if (v > lim) { v = lim; s.rel = true; } s.v = Math.max(0, v); s.p = oilP(s.v, pre); s.gas = gasP(s.v, pre); s.pumpP = o.run === false ? 0 : s.open ? 80 : Math.max(s.p, 100); return s;
  }

  /* ---------- Ventile ---------- */
  const VA = { rel: 3450, reseat: 3200, pri: 2000, red: 1000, pop: 70, byp: 85 };
  const relief = (p, was) => p >= VA.rel ? clamp(0.25 + (p - VA.rel) / 250, 0, 1) : was && p > VA.reseat ? 0.2 : 0;
  const priority = p => smooth(p, VA.pri - 150, VA.pri + 150);
  const reduce = p => Math.min(p, VA.red);
  const filter = c => ({ dp: 5 + 95 * Math.pow(c / 100, 2), pop: c >= VA.pop, byp: c >= VA.byp ? clamp((c - VA.byp) / 10 + 0.35, 0, 1) : 0 });

  /* ---------- Arbeitszylinder ---------- Kolben 4 in², Stange 1.5 in² */
  const JA = { A: 4, rod: 1.5, stroke: 10 };
  function jack(kind, dir, p, q) {                                          // dir +1 ausfahren, −1 einfahren; q l/min
    const full = kind === 'eq' ? JA.A - JA.rod : JA.A, ann = JA.A - JA.rod, area = dir >= 0 ? full : ann, spring = 1200;
    if (kind === 'sa') return dir > 0 ? { area: JA.A, f: Math.max(0, p * JA.A - spring), v: q * 61.024 / 60 / JA.A } : { area: 0, f: spring, v: 6 };
    return { area, f: p * area, v: q * 61.024 / 60 / area };
  }

  /* ---------- Servosteuerung ---------- u: Steuerung, s: Gehäuse (mit dem Ruder verbunden), e = u − s: Ventilschieber gegen das Gehäuse */
  const SV = { e: 0.34, max: 1.1, rate: 3.2 };
  function servo(s, u, p, dt) {
    const e = clamp(u - s, -SV.e, SV.e);
    if (p > 200) return clamp(s + Math.sign(e) * Math.min(Math.abs(u - s), SV.rate * Math.pow(Math.abs(e) / SV.e, 0.8) * Math.sqrt(p / P0) * dt), -SV.max, SV.max);
    const d = u - s; return Math.abs(d) > SV.e ? s + Math.sign(d) * Math.min(Math.abs(d) - SV.e, 0.9 * dt) : s;   // ohne Druck: erst der Anschlag des Schiebers, dann zieht der Pilot das Gehäuse mit
  }

  /* ---------- Ganzer Kreislauf ---------- */
  const newCir = () => ({ v: 0.655, x: 0, qty: 1, p: 2900, q: 0, qj: 0, rel: 0, hot: 0 });
  // o: { pump: läuft, sel: −1/0/1, fault: ''|'comp'|'leak'|'pump' }
  function cirStep(s, dt, o) { while (dt > 0.01) { cirStep1(s, 0.01, o); dt -= 0.01; } return cirStep1(s, dt, o); }
  function cirStep1(s, dt, o) {
    const pre = AC.pre, p = oilP(s.v, pre), sup = s.qty > RS.stand, run = o.pump && o.fault !== 'pump' && sup;
    s.a = !run ? (o.fault === 'comp' ? 1 : 0.02) : o.fault === 'comp' ? 1 : clamp((P0 - p) / 150, 0.02, 1); s.q = run ? 0.42 * s.a : 0; if (run && s.a <= 0.021) s.q = 0;
    const go = o.sel > 0 && s.x < 1 || o.sel < 0 && s.x > 0; s.qj = go && p > 100 ? 0.3 * Math.sqrt(p / P0) : 0; const take = Math.min(s.qj * dt, s.v + s.q * dt); if (dt > 0) s.qj = take / dt; s.x = clamp(s.x + Math.sign(o.sel) * take / 0.4, 0, 1);
    s.rel = relief(p, s.rel > 0); const qr = s.rel > 0 ? 0.42 * clamp(s.rel * 1.6, 0, 1) : 0, ql = o.fault === 'leak' && p > 50 ? 0.05 : 0;
    s.qr = qr; s.ql = ql; s.v = clamp(s.v + (s.q - qr - ql) * dt - take, 0, 0.72); s.qty = clamp(s.qty - ql * dt * 0.55, 0.12, 1); s.hot = clamp(s.hot + (qr > 0 ? 0.06 : -0.03) * dt, 0, 1); s.p = oilP(s.v, pre); s.gas = gasP(s.v, pre); s.run = run; return s;
  }
  return { clamp, lerp, smooth, P0, PAS, pascal, PU, pump, kW, AC, gasP, accV, oilP, strokes, surge, RS, amb, reservoir, GP, gearStep, VA, relief, priority, reduce, filter, JA, jack, SV, servo, newCir, cirStep };
})();
if (typeof module !== 'undefined') module.exports = R;
