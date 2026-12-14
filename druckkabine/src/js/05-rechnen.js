// Rechnungen ohne Bild: Normatmosphäre, Druckregelung der Kabine (Massenbilanz mit Ausflussventil, Sicherheitsventilen,
// Packs und Lecks), Druckabfall durch ein Loch, Notabstieg, Sauerstoff im Körper und Zeit bis zur Bewusstlosigkeit.
// Auch mit node testbar: node -e "const R=require('./05-rechnen.js'); …"
const R = (function () {
  const FT = 0.3048, PSI = 68.9476;                       // 1 psi = 68.9476 hPa
  /* ---------- Normatmosphäre (ISA): Druck in hPa aus Höhe in ft und zurück ---------- */
  function pAt(hft) {
    const h = hft * FT;
    if (h <= 11000) return 1013.25 * Math.pow(1 - 2.25577e-5 * h, 5.25588);
    return 226.32 * Math.exp(-(h - 11000) / 6341.6);
  }
  function altAt(p) {
    if (p >= 226.32) return (1 - Math.pow(p / 1013.25, 1 / 5.25588)) / 2.25577e-5 / FT;
    return (11000 - 6341.6 * Math.log(p / 226.32)) / FT;
  }
  const tAt = hft => Math.max(216.65, 288.15 - 0.0019812 * hft);   // Aussentemperatur in K

  /* ---------- Kabine: Werte dieses Modells ---------- */
  const CAB = {
    V: 310,            // Druckkörper des A321 (Kabine, Cockpit, Frachträume) in m³
    T: 295,            // Kabinentemperatur in K (die Packs halten sie)
    inflow: 1.6,       // beide Packs zusammen in kg/s
    leak: 0.0026,      // Undichtigkeiten in m² (immer offen)
    ofv: 0.087,        // Ausflussventil ganz offen in m²
    maxDp: 8.4,        // grösster normaler Differenzdruck in psi (über FL370), darunter 7.8
    relief: 8.8,       // Sicherheitsventil öffnet bei psi
    negRelief: -0.5,   // Unterdruck-Ventil öffnet bei psi
    maxCab: 8000,      // höchste Kabinenhöhe im Normalbetrieb (CS 25.841)
    up: 600, down: 400 // Kabinen-Steig- und Sinkrate höchstens (ft/min)
  };
  const Rg = 287.05, Cd = 0.8, G = 1.4;
  // Massenstrom durch eine Öffnung (kg/s), von Druck pi (hPa) nach po (hPa), Temperatur Ti; negativ = herein
  function orifice(A, pi, po, Ti) {
    if (A <= 0) return 0;
    let s = 1; if (po > pi) { const t = pi; pi = po; po = t; s = -1; }
    const P1 = pi * 100, r = po / pi, rc = 0.5283;
    let m;
    if (r <= rc) m = Cd * A * P1 * Math.sqrt(G / (Rg * Ti)) * Math.pow(2 / (G + 1), (G + 1) / (2 * (G - 1)));
    else m = Cd * A * P1 * Math.sqrt(2 * G / (Rg * Ti * (G - 1)) * (Math.pow(r, 2 / G) - Math.pow(r, (G + 1) / G)));
    return s * m;
  }
  const dpPsi = (pc, po) => (pc - po) / PSI;
  // Soll-Kabinenhöhe zur Flughöhe (Plan der Druckregelung): etwa 21 % der Flughöhe, höchstens 8000 ft und höchstens der grösste Differenzdruck
  function cabSched(h, lfe) {
    let c = Math.min(CAB.maxCab, h * 0.21);
    const lim = h > 37000 ? CAB.maxDp : 7.8;
    const pMin = pAt(h) + lim * PSI; if (pAt(c) > pMin) c = altAt(pMin);
    return Math.max(c, lfe === undefined ? -200 : lfe);
  }

  /* ---------- Simulation: Zeitschritte mit Massenbilanz ---------- */
  // prof(t) → { h, phase }; opt: { packs(t)→0..1, stuck: null|'closed'|'open', hole(t)→m², lfe, holeKind }
  function simulate(prof, Tend, opt) {
    opt = opt || {};
    const dt = opt.dt || 0.05, out = [], step = opt.every || 1;
    let h0 = prof(0).h, pc = opt.ca0 !== undefined ? pAt(opt.ca0) : pAt(h0), T = CAB.T, target = altAt(pc), ofvPos = opt.ca0 !== undefined ? 0.1 : 1, k = 0, fog = 0;
    for (let t = 0; t <= Tend + 1e-9; t += dt, k++) {
      const pr = prof(t), h = pr.h, po = pAt(h), To = tAt(h);
      const packs = opt.packs ? opt.packs(t) : 1, hole = opt.hole ? opt.hole(t) : 0;
      const min = packs * CAB.inflow;
      const m = pc * 100 * CAB.V / (Rg * T);
      // Ziel der Regelung, mit begrenzter Kabinenrate
      let goal;
      if (pr.phase === 'ground') goal = altAt(po);                    // am Boden: Ventil offen, Kabine = Platz
      else if (pr.phase === 'preTO') goal = altAt(po) - 150;           // vor dem Start leicht vordrücken
      else goal = cabSched(h, pr.phase === 'desc' || pr.phase === 'app' ? opt.lfe : pr.phase === 'climb' ? (opt.dep === undefined ? -200 : opt.dep - 150) : undefined);
      const rate = goal > target ? CAB.up : CAB.down;
      target += clamp(goal - target, -rate / 60 * dt, rate / 60 * dt);
      if (pr.phase === 'ground') target = altAt(po);
      const pT = pAt(target);
      // gewünschte Änderung der Masse → nötige Öffnung des Ausflussventils
      const mDes = (pT - pc) * 100 * CAB.V / (Rg * T) / 2;                   // in 2 s ans Ziel
      const leakOut = orifice(CAB.leak + hole, pc, po, pc > po ? T : To);
      const full = orifice(CAB.ofv, pc, po, T);
      let want = full > 1e-6 ? (min - leakOut - mDes) / full : 0;
      if (pr.phase === 'ground') want = 1;
      want = clamp(want, 0, 1);
      if (opt.stuck === 'closed' && t >= (opt.stuckAt || 0)) want = 0;
      if (opt.stuck === 'dumpAt' && t >= opt.stuckAt) want = t >= opt.dumpAt ? 1 : 0;
      if (opt.stuck === 'open' && t >= (opt.stuckAt || 0)) want = 1;
      ofvPos += clamp(want - ofvPos, -dt * 0.8, dt * 0.8);           // Ventilmotor: ganz auf/zu in gut 1 s
      if (opt.stuck === 'closed' && t >= (opt.stuckAt || 0)) ofvPos = 0;
      if (opt.stuck === 'dumpAt' && t >= opt.stuckAt && t < opt.dumpAt) ofvPos = 0;
      let mOut = leakOut + ofvPos * full;
      // Sicherheitsventile: Überdruck und Unterdruck
      let relief = 0, neg = 0;
      const dpNow = dpPsi(pc, po);
      if (dpNow > CAB.relief) relief = clamp((dpNow - CAB.relief) / 0.15, 0, 1);
      if (dpNow < CAB.negRelief) neg = clamp((CAB.negRelief - dpNow) / 0.15, 0, 1);
      mOut += relief * orifice(0.05, pc, po, T) + neg * orifice(0.05, pc, po, To);
      // Temperatur: schnelle Entleerung kühlt (adiabatisch), die Packs wärmen wieder auf
      const mNew = Math.max(1e-3, m + (min - mOut) * dt);
      const frac = (m - mNew) / m;                                          // Anteil, der in diesem Schritt hinausgeht
      const T1 = T; if (frac > 0) T = T * Math.pow(1 - frac, (G - 1));     // isentrope Abkühlung der Restluft
      const cool = (T1 - T) / dt;                                           // K/s durch die Ausdehnung
      T += (CAB.T - T) * Math.min(1, dt / (packs > 0 ? 20 : 60)) * (hole > 0.02 ? 0.2 : 1);
      T += (To - T) * Math.min(1, dt * hole * 0.6);                         // durchs grosse Loch kommt Aussenluft
      T = Math.max(To, T);
      pc = mNew * Rg * T / (CAB.V * 100);
      // Nebel: wenn die Luft schnell abkühlt, kondensiert der Wasserdampf für einige Sekunden
      fog = Math.max(fog * Math.exp(-dt / 5), pc > po * 1.05 ? clamp((cool - 1.5) / 8, 0, 1) : 0);
      if (k % step === 0) out.push({ t, h, ca: altAt(pc), pc, po, dp: dpPsi(pc, po), ofv: ofvPos, relief, neg, T: T - 273.15, fog, packs, hole, phase: pr.phase });
    }
    // Kabinen-Steigrate (ft/min) aus den Punkten
    for (let i = 0; i < out.length; i++) { const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)]; out[i].vs = b.t > a.t ? (b.ca - a.ca) / (b.t - a.t) * 60 : 0; }
    return out;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function at(run, t) {
    if (!run.length) return null; const dt = run.length > 1 ? run[1].t - run[0].t : 1;
    const i = clamp(Math.floor(t / dt), 0, run.length - 1), j = Math.min(run.length - 1, i + 1), u = clamp((t - run[i].t) / dt, 0, 1);
    const a = run[i], b = run[j], o = {};
    for (const k in a) o[k] = typeof a[k] === 'number' ? a[k] + (b[k] - a[k]) * u : a[k];
    return o;
  }

  /* ---------- Flugprofile ---------- */
  // Normaler Flug: Rollen, Start, Steigflug auf FL370, Reiseflug, Sinkflug, Landung (Plätze auf 1400 ft)
  function normalProfile(cruise, lfe) {
    cruise = cruise || 37000; lfe = lfe === undefined ? 1400 : lfe;
    const dep = 1400, tTO = 120, climb = (cruise - dep) / 2400 * 60, tC = tTO + climb, cr = 18 * 60, tD = tC + cr, desc = (cruise - lfe) / 2000 * 60, tL = tD + desc, tEnd = tL + 120;
    const f = t => {
      if (t < tTO - 40) return { h: dep, phase: 'ground' };
      if (t < tTO) return { h: dep, phase: 'preTO' };
      if (t < tC) { const u = (t - tTO) / climb; return { h: dep + (cruise - dep) * (u * 1.25 - 0.25 * u * u * 1), phase: 'climb' }; }
      if (t < tD) return { h: cruise, phase: 'cruise' };
      if (t < tL) { const u = (t - tD) / desc; return { h: cruise + (lfe - cruise) * u, phase: u > 0.85 ? 'app' : 'desc' }; }
      return { h: lfe, phase: t < tL + 30 ? 'app' : 'ground' };
    };
    f.marks = { tTO, tC, tD, tL, tEnd };
    return f;
  }
  // Notabstieg: Reiseflug, ab tStart mit vs (ft/min) auf 10 000 ft (sanft ein- und auslaufend)
  function descentProfile(cruise, tStart, vs, floor) {
    floor = floor || 10000; vs = vs || 6000;
    const T = (cruise - floor) / vs * 60 + 20;
    const f = t => {
      if (tStart === null || t < tStart) return { h: cruise, phase: 'cruise' };
      const u = clamp((t - tStart) / T, 0, 1), e = u < 0.08 ? (u / 0.08) * (u / 0.08) * 0.04 : u > 0.9 ? 1 - (1 - u) * (1 - u) / 0.1 * 0.5 * 0.1 * 10 * 0.1 : 0.04 + (u - 0.08) / 0.82 * 0.91;
      return { h: cruise + (floor - cruise) * clamp(e, 0, 1), phase: u >= 1 ? 'level' : 'desc' };
    };
    f.T = T;
    return f;
  }

  /* ---------- Druckabfall: drei Fälle ---------- */
  const DECO = {
    slow: { n: 'Slow decompression', hole: 0.0138, where: 'Door seal leaking', kind: 'seal' },
    rapid: { n: 'Rapid decompression', hole: 0.09, where: 'Cabin window lost', kind: 'window' },
    explosive: { n: 'Explosive decompression', hole: 2.2, where: 'Cargo door lost', kind: 'door' },
  };
  const CRUISE = 37000, T0 = 6;          // Ereignis bei 6 s
  function decoRun(key) {
    const d = DECO[key];
    // erste Rechnung ohne Abstieg: wann sieht die Besatzung den Druckabfall?
    const ca0 = cabSched(CRUISE);
    const flat = simulate(() => ({ h: CRUISE, phase: 'cruise' }), 240, { hole: t => t >= T0 ? d.hole : 0, every: 2, ca0 });
    let tWarn = null; for (const p of flat) if (p.ca >= 10000) { tWarn = p.t; break; }
    // Masken auf (5 s), Lage erkennen, Abstieg beginnt
    const tMask = (tWarn === null ? 200 : tWarn) + 5, tDesc = tMask + (key === 'slow' ? 20 : 12);
    const prof = descentProfile(CRUISE, tDesc, 6000, 10000);
    const Tend = tDesc + prof.T + 40;
    const run = simulate(prof, Tend, { hole: t => t >= T0 ? d.hole : 0, every: 2, ca0 });
    let tDrop = null, tEq = null, maxCa = 0;
    for (const p of run) { if (tDrop === null && p.ca >= 14000) tDrop = p.t; if (tEq === null && p.t > T0 && p.dp < 0.3) tEq = p.t; maxCa = Math.max(maxCa, p.ca); }
    return { run, T: Tend, tEvent: T0, tWarn, tMask, tDesc, tDrop, tEq, maxCa, d };
  }


  /* ---------- Druckregelung: drei Fälle für den Reiter «Pressure» ---------- */
  const PRESS = {
    normal: { n: 'Normal flight', s: 'Climb, cruise FL370, descent' },
    closed: { n: 'Outflow valve stuck', s: 'Closed in cruise: safety valves' },
    packs: { n: 'Both packs lost', s: 'No air comes in' },
  };
  function pressRun(key) {
    const LFE = 1400;
    if (key === 'normal') { const base = normalProfile(CRUISE, LFE), M = base.marks; const run = simulate(base, M.tEnd, { lfe: LFE, dep: 1400, every: 10 }); return { run, T: M.tEnd, marks: M }; }
    const ca0 = cabSched(CRUISE), tS = 20;
    if (key === 'closed') {
      // Ventil bleibt zu: der Druck steigt, bis das Sicherheitsventil öffnet; nach 2 min schaltet die Besatzung einen Pack aus
      const tPack = tS + 150, Tend = tS + 330;
      const run = simulate(() => ({ h: CRUISE, phase: 'cruise' }), Tend, { every: 4, ca0, stuck: 'closed', stuckAt: tS, packs: t => t < tPack ? 1 : 0.5 });
      let tRel = null; for (const p of run) if (tRel === null && p.relief > 0.02) tRel = p.t;
      return { run, T: Tend, tS, tRel, tPack };
    }
    // beide Packs fallen aus: die Kabine steigt durch die Lecks, ab 10 000 ft Warnung, Notabstieg mit 4000 ft/min
    const flat = simulate(() => ({ h: CRUISE, phase: 'cruise' }), 600, { every: 4, ca0, packs: t => t < tS ? 1 : 0 });
    let tW = null; for (const p of flat) if (tW === null && p.ca >= 10000) tW = p.t;
    const tD = (tW === null ? 400 : tW) + 25, dp = descentProfile(CRUISE, tD, 4000, 10000), Tend = tD + dp.T + 90;
    const run = simulate(dp, Tend, { every: 4, ca0, packs: t => t < tS ? 1 : 0 });
    let tNeg = null; for (const p of run) if (tNeg === null && p.neg > 0.02) tNeg = p.t;
    return { run, T: Tend, tS, tW, tD, tNeg };
  }

  /* ---------- Mensch: Sauerstoff, Sättigung, TUC ---------- */
  const mmHg = hpa => hpa * 0.750062;
  // Alveolärer Sauerstoff-Partialdruck (mmHg): Alveolargasgleichung, CO₂ sinkt mit der Höhe (schnelleres Atmen)
  function pAO2(hft, fio2) {
    const pb = mmHg(pAt(hft)), co2 = fio2 >= 0.99 ? 40 : Math.max(26, 40 - hft / 1000 * 0.55);
    return Math.max(0, fio2 * (pb - 47) - co2 * (fio2 >= 0.99 ? 1 : (1 / 0.85 - fio2 * (1 / 0.85 - 1))));
  }
  // Höhe, in der Luft den gleichen alveolären Druck gibt
  function eqAlt(pa) {
    if (pa >= pAO2(0, 0.21)) return 0;
    let a = 0, b = 50000; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (pAO2(m, 0.21) > pa) a = m; else b = m; }
    return (a + b) / 2;
  }
  // Sättigung (SpO₂ in %) über der gleichwertigen Höhe, Stufen wie im EASA-Stoff 040
  const SAT = [[0, 98], [5000, 95], [10000, 90], [15000, 80], [20000, 70], [23000, 60], [30000, 45], [40000, 30], [50000, 20]];
  function spo2(eq) { for (let i = 1; i < SAT.length; i++) if (eq <= SAT[i][0]) { const [a, sa] = SAT[i - 1], [b, sb] = SAT[i]; return sa + (sb - sa) * (eq - a) / (b - a); } return 20; }
  function stage(eq) {
    if (eq < 10000) return { k: 'ind', n: 'Indifferent stage', s: 'No symptoms you notice. Night vision gets worse from about 5,000 ft.' };
    if (eq < 15000) return { k: 'comp', n: 'Compensatory stage', s: 'Breathing and pulse rise. Judgement and performance start to suffer, often unnoticed.' };
    if (eq < 20000) return { k: 'dist', n: 'Disturbance stage', s: 'Clear symptoms: poor judgement, euphoria, tunnel vision, blue lips and nails, slow thinking.' };
    return { k: 'crit', n: 'Critical stage', s: 'Within minutes or seconds: confusion, loss of control, unconsciousness.' };
  }
  // TUC (Zeit bis zur Handlungsunfähigkeit) aus dem EASA-Lernziel 040.02.01.02.29, dazwischen gerechnet
  const TUC = [[18000, 1800, '20–30 min'], [20000, 1800, '30 min'], [25000, 240, '3–5 min'], [30000, 90, '1–2 min'], [35000, 60, '30–90 s'], [40000, 17, '15–20 s'], [43000, 10, '9–12 s'], [50000, 10, '9–12 s']];
  function tuc(eq) {
    if (eq < 18000) return { s: Infinity, txt: 'no limit' };
    for (let i = 1; i < TUC.length; i++) if (eq <= TUC[i][0]) {
      const [a, sa, ta] = TUC[i - 1], [b, sb, tb] = TUC[i], u = (eq - a) / (b - a);
      return { s: Math.exp(Math.log(sa) + (Math.log(sb) - Math.log(sa)) * u), txt: u < 0.5 ? ta : tb };
    }
    return { s: 10, txt: '9–12 s' };
  }
  // Eingeschlossenes Gas (Boyle): Volumen gegenüber Meereshöhe
  const gasX = hft => 1013.25 / pAt(hft);

  return { PRESS, pressRun, FT, PSI, pAt, altAt, tAt, CAB, orifice, cabSched, simulate, at, normalProfile, descentProfile, DECO, CRUISE, T0, decoRun, pAO2, eqAlt, spo2, stage, TUC, tuc, gasX, mmHg };
})();
if (typeof module !== 'undefined') module.exports = R;
