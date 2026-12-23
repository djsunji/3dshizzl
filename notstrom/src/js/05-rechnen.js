// Rechenkern ohne Browser: Stromnetz der A320-Familie mit Ablauf der Ausfälle, Stauturbine (RAT), Batterien und die Cessna 172.
// Der Ablauf entsteht nur aus einer Liste von Ereignissen [[Sekunde, Code], …]. So lässt sich die Zeitleiste ziehen, und jeder Eingriff
// hängt ein Ereignis an und rechnet neu. Lehrwerte sind mit «LW» markiert.
const R = (function () {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const L = { gen: 90, eg: 5, ratMin: 140, ratAuto: 100, essOff: 50, egOn: 8, apu: 50, trSwap: 5, batAh: 23, batMin: 26, startMin: 3.5, egStall: 125 };

  /* ---------- Verbraucher: Schiene, kVA (LW), Name ---------- */
  const LOADS = [
    { id: 'galF', b: 'ac1', k: 18, n: 'Forward galley', gal: 1 }, { id: 'cab', b: 'ac1', k: 7, n: 'Cabin lights' }, { id: 'blue', b: 'ac1', k: 8, n: 'Blue hydraulic pump' }, { id: 'fuel', b: 'ac1', k: 6, n: 'Fuel pumps' },
    { id: 'galA', b: 'ac2', k: 24, n: 'Aft galley', gal: 1 }, { id: 'fo', b: 'ac2', k: 2, n: 'First officer’s screens' }, { id: 'sd', b: 'ac2', k: 1, n: 'Lower ECAM screen' }, { id: 'win', b: 'ac2', k: 11, n: 'Window heat' },
    { id: 'pfd', b: 'ess', k: 0.6, n: 'Captain’s PFD, upper ECAM' }, { id: 'pit', b: 'ess', k: 1.0, n: 'Captain’s pitot heat' }, { id: 'nd', b: 'shed', k: 0.4, n: 'Captain’s ND' },
    { id: 'as', b: 'dc1', k: 3, n: 'Anti-skid' }, { id: 'ap', b: 'dc2', k: 3, n: 'Autopilot, VHF 2' }, { id: 'vhf', b: 'dce', k: 1.2, n: 'VHF 1, flight controls' }, { id: 'fms', b: 'dsh', k: 0.6, n: 'Trim, second radios' },
  ];
  /* Netz im Beharrungszustand. s: Quellen g1 g2 ga ext eg (Spannung liegt an), b1 b2, tr1 tr2 (heil), lock1 lock2 (Schiene gesperrt), feed: auto | man,
     alt: Taste AC ESS FEED auf ALTN, kt, gnd. Ergebnis: je Schiene die Quelle, die sie speist, und die Lage der Schütze */
  function net(s) {
    const K = {}, B = {}, any = s.ext ? 'ext' : s.ga ? 'ga' : null;
    B.ac1 = s.lock1 ? null : s.g1 ? 'g1' : any || (s.g2 ? 'g2' : null); B.ac2 = s.lock2 ? null : s.g2 ? 'g2' : any || (s.g1 ? 'g1' : null);
    K.gl1 = B.ac1 === 'g1' || B.ac2 === 'g1'; K.gl2 = B.ac2 === 'g2' || B.ac1 === 'g2'; K.agl = B.ac1 === 'ga' || B.ac2 === 'ga'; K.xgl = B.ac1 === 'ext' || B.ac2 === 'ext';
    K.btc1 = !!B.ac1 && B.ac1 !== 'g1' || B.ac2 === 'g1'; K.btc2 = !!B.ac2 && B.ac2 !== 'g2' || B.ac1 === 'g2'; K.gc1 = B.ac1 === 'g1'; K.gc2 = B.ac2 === 'g2';
    const eg = !!s.eg, auto = s.feed !== 'man', bat = !!(s.b1 || s.b2);
    B.ess = eg ? 'eg' : (s.alt ? B.ac2 : B.ac1 || (auto ? B.ac2 : null)); K.eg = eg; K.e1 = !eg && !!B.ess && !s.alt && !!B.ac1; K.e2 = !eg && !!B.ess && !K.e1;
    const allAc = !B.ac1 && !B.ac2 && !eg, onBat = allAc && bat; B.shed = B.ess;                      // die abwerfbaren Schienen hängen nie an der Batterie
    K.inv = onBat && !!s.b1 && (s.kt === undefined || s.kt >= L.essOff); if (K.inv) B.ess = 'b1';
    // Gleichstrom
    const t1 = B.ac1 && s.tr1 !== false ? B.ac1 : null, t2 = B.ac2 && s.tr2 !== false ? B.ac2 : null; K.tr1 = !!t1; K.tr2 = !!t2; B.dc1 = t1 || (t2 && s.swap ? t2 : null); B.dc2 = t2 || (t1 && s.swap ? t1 : null); K.x = !!(B.dc1 && B.dc2) && !(t1 && t2);
    const useE = eg || (!t1 || !t2) && !!B.shed; K.tre = useE; K.dcb1 = !!t1 || !!B.dc1; K.dcb2 = !t1 && !!t2 || !!B.dc2 && !t2; K.r1 = !t1 && !!B.dc1; K.r2 = !t2 && !!B.dc2;    // r1, r2: die Schiene bezieht über DC BAT
    B.dcb = B.dc1 || B.dc2 || (onBat && s.kt < L.ratAuto && s.b1 ? 'b1' : null); K.dce = !useE && !!B.dcb && !!t1; B.dce = useE ? B.shed : t1 ? t1 : null; B.dsh = B.dce;
    K.b2e = onBat && !!s.b2; if (K.b2e) B.dce = 'b2'; else if (onBat) B.dce = 'b1'; if (onBat) B.dsh = null; K.b1 = onBat && !!s.b1; K.b2 = K.b2e;
    if (!B.dce && !B.ac1 && s.feed === 'man') B.dsh = null;
    // Lasten: Küchen fallen weg, wenn ein Generator allein ist
    const one = [B.ac1, B.ac2].filter(Boolean), single = one.length === 2 && one[0] === one[1] && !s.gnd || one.length === 1, on = {}, kva = { g1: 0, g2: 0, ga: 0, ext: 0, eg: 0, b1: 0, b2: 0 };
    for (const l of LOADS) { on[l.id] = !!B[l.b] && !(l.gal && single); if (on[l.id]) kva[B[l.b]] += l.k; } if (s.gear2 && !B.ac1 && !B.ac2) on.as = false;
    B.tie = K.agl ? 'ga' : K.xgl ? 'ext' : K.btc1 && K.btc2 ? B.ac1 || B.ac2 : null; return { B, K, on, kva, onBat, single, allAc, n: LOADS.filter(l => on[l.id]).length };
  }

  /* ---------- Ablauf ---------- */
  const SC = {
    norm: { T: 40, ev: [], kt: 280, ft: 35000 }, gen1: { T: 40, ev: [[6, 'g1x']], kt: 280, ft: 35000 }, apu: { T: 90, ev: [[6, 'g1x'], [16, 'apu']], kt: 280, ft: 35000 }, both: { T: 60, ev: [[6, 'g1x'], [20, 'g2x']], kt: 280, ft: 35000 },
    casc: { T: 90, ev: [[0, 'ga0'], [8, 'g1x'], [22, 'g2x'], [36, 'gax'], [66, 'egx']], kt: 260, ft: 25000 }, bat: { T: 60, ev: [[0, 'dead'], [0, 'egbad']], kt: 250, ft: 15000 },
    land: { T: 80, ev: [[0, 'emer'], [0, 'gear']], v: t => t < 24 ? 140 : Math.max(0, 140 - (t - 24) * 2.9), ft: 0 }, old: { T: 60, ev: [[0, 'old'], [0, 'emer'], [14, 'gear']], kt: 160, ft: 2500 }, new: { T: 60, ev: [[0, 'emer'], [14, 'gear']], kt: 160, ft: 2500 },
    tr: { T: 50, ev: [[8, 'tr1x']], kt: 280, ft: 35000 }, tr12: { T: 50, ev: [[8, 'tr1x'], [24, 'tr2x']], kt: 280, ft: 35000 },
    feed: { T: 60, ev: [[0, 'man'], [0, 'g1off'], [0, 'ga0'], [12, 'l1x']], kt: 280, ft: 32000 }, feedA: { T: 60, ev: [[0, 'g1off'], [0, 'ga0'], [12, 'l1x']], kt: 280, ft: 32000 },
  };
  const NOTE = { g1x: 'GEN 1 fails', g2x: 'GEN 2 fails', gax: 'APU generator fails', egx: 'Emergency generator fails', ego: 'Emergency generator repaired', apu: 'APU start', g1o: 'GEN 1 back on', g2o: 'GEN 2 back on', gao: 'APU generator on', gear: 'Landing gear down', gup: 'Landing gear up', tr1x: 'TR 1 fails', tr2x: 'TR 2 fails', l1x: 'Fault: AC BUS 1 locked out', altn: 'AC ESS FEED to ALTN', rat: 'RAT extended by hand' };
  function run(k, extra) {
    const c = SC[k], ev = c.ev.concat(extra || []).sort((a, b) => a[0] - b[0]), s = { g1: true, g2: true, ga: false, eg: false, b1: true, b2: true, feed: 'auto', gnd: false };
    let rat = 0, ratCmd = false, ratT = 0, apuT = -1, gear = 0, gearC = 0, old = false, egOk = true, j = 0, trT = 0, minB = L.batMin, T = c.T; const tr = [], notes = [], dt = 0.1; if (extra && extra.length) T = Math.max(T, ev[ev.length - 1][0] + 45);
    for (const [t, e] of ev) if (e === 'apu') T = Math.max(T, t + L.apu + 12);
    const settle = { emer: 1, dead: 1 }; let prev = null, gap = 0;
    const step0 = e => { if (e === 'emer') { s.g1 = s.g2 = false; rat = 1; ratCmd = true; ratT = 99; } if (e === 'dead') { s.g1 = s.g2 = false; rat = 1; ratCmd = true; ratT = 99; } if (e === 'egbad') egOk = false; if (e === 'old') old = true; if (e === 'ga0') s.ga = true; if (e === 'g1off') s.g1 = false; if (e === 'man') s.feed = 'man'; };
    for (let i = 0; i <= Math.round(T / dt); i++) {
      const t = i * dt, kt = c.v ? c.v(t) : c.kt; s.kt = kt; s.gnd = false;
      while (j < ev.length && ev[j][0] <= t + 1e-6) {
        const e = ev[j++][1]; step0(e); if (e === 'gear' && t === 0) gear = 1;
        if (e === 'g1x') s.g1 = false; if (e === 'g2x') s.g2 = false; if (e === 'g1o') s.g1 = true; if (e === 'g2o') s.g2 = true; if (e === 'gax') { s.ga = false; apuT = -1; } if (e === 'gao') s.ga = true; if (e === 'egx') egOk = false; if (e === 'ego') egOk = true; if (e === 'apu') apuT = t; if (e === 'gear') gearC = 1; if (e === 'gup') gearC = 0; if (e === 'tr1x') { s.tr1 = false; trT = t; } if (e === 'tr2x') { s.tr2 = false; trT = t; } if (e === 'l1x') s.lock1 = true; if (e === 'altn') s.alt = true; if (e === 'rat') ratCmd = true;
        if (NOTE[e]) notes.push([t, e, NOTE[e]]);
      }
      gear += clamp(gearC - gear, -dt / 6, dt / 6); if (apuT >= 0 && !s.ga && t - apuT >= L.apu) { s.ga = true; apuT = -1; notes.push([t, 'apuon', 'APU generator on line']); }
      const lost = !(s.g1 || s.g2 || s.ga || s.ext) || !!(s.lock1 && s.lock2); if (lost && kt > L.ratAuto && !ratCmd) { ratCmd = true; notes.push([t + 0.1, 'rato', 'RAT extends by itself']); }
      if (ratCmd) { ratT += dt; rat = clamp(rat + dt / 2, 0, 1); }
      const gearCut = old && gear > 0.5, was = s.eg; s.eg = ratCmd && ratT >= L.egOn && egOk && !gearCut && kt >= L.ratAuto; if (s.eg !== was && t > 0.05) notes.push([t, s.eg ? 'egon' : 'egoff', s.eg ? 'Emergency generator on line' : kt < L.ratAuto ? 'Below 100 kt: batteries take over' : 'Emergency generator off line']);
      s.swap = t - trT >= L.trSwap; const n = net(s), key = JSON.stringify(n.B); if (prev !== null && key !== prev.key) gap = 0.3; const flick = gap > 0 ? prev.B : null; if (gap > 0) gap -= dt;      // kurzer Unterbruch beim Umschalten
      const dip = {}; if (flick) for (const q in n.B) if (n.B[q] !== flick[q] && n.B[q]) dip[q] = 1;
      if (n.onBat) minB = Math.max(0, minB - dt / 60 - (apuT >= 0 && t - apuT < 20 ? dt / 20 * L.startMin : 0));
      if (prev === null || key !== prev.key) prev = { key, B: Object.assign({}, prev ? prev.now : n.B), now: n.B }; if (!flick) prev.B = n.B;
      if (t > 0.05 && c.v) { const p = tr[tr.length - 1]; if (p && p.kt >= L.essOff && kt < L.essOff && !notes.some(n => n[1] === 'k50')) notes.push([t, 'k50', 'Below 50 kt: screens go dark']); }
      if (i % 2 === 0) tr.push({ t, kt, ft: c.ft, g1: s.g1, g2: s.g2, ga: s.ga, eg: s.eg, egOk, b1: s.b1, b2: s.b2, tr1: s.tr1 !== false, tr2: s.tr2 !== false, lock1: !!s.lock1, alt: !!s.alt, feed: s.feed, rat, old, gear, apuT: apuT >= 0 ? t - apuT : -1, minB, B: n.B, K: n.K, on: n.on, kva: n.kva, onBat: n.onBat, single: n.single, lost, dip, n: n.n });
    }
    void settle; notes.sort((a, b) => a[0] - b[0]); return { tr, notes, T, at: t => tr[clamp(Math.round(t / 0.2), 0, tr.length - 1)] };
  }

  /* ---------- Stauturbine: Leistung der Luft wächst mit der dritten Potenz der Fahrt (LW: bei 140 kt reicht es gerade) ---------- */
  function rat(o) {
    const kt = o.kt, air = Math.pow(kt / L.ratMin, 3), spin = clamp(kt / 125, 0, 1), stall = kt < L.egStall, cut = o.type === 'old' && o.gear, ok = !stall && !cut, rpm = stall ? spin * 0.8 : 1, pitch = clamp(lerp(12, 42, smooth(kt, 110, 340)), 12, 42);
    const psi = stall ? 2500 * Math.pow(kt / L.egStall, 2) * 0.55 : kt < L.ratMin ? lerp(1700, 2500, (kt - L.egStall) / (L.ratMin - L.egStall)) : 2500, kva = ok ? kt < L.ratMin ? L.eg * smooth(kt, L.egStall - 5, L.ratMin) : L.eg : 0;
    return { air, rpm, psi, kva, pitch, stall, cut, ok: ok && kt >= L.ratMin, weak: !stall && kt < L.ratMin };
  }

  /* ---------- Batterien ---------- */
  // cap: Zustand (0.8 = 80 % der Nennkapazität), chg: Ladung, starts: Startversuche der APU, inv: Umformer an (Wechselstrom für den Schirm). LW: Last 85 A
  function battery(o) {
    const ah = 2 * L.batAh * o.cap * o.chg, load = o.inv === false ? 45 : 85, start = L.startMin * 85 / 60, use = Math.max(0, ah * 0.8 - o.starts * start), min = use / load * 60; return { ah, load, use, min, start, v: m => { const u = clamp(m / Math.max(0.1, min), 0, 1.2); return u >= 1 ? Math.max(0, 21 - 60 * (u - 1)) : 25.4 - 1.2 * u - 3.2 * Math.pow(u, 9); }, left: m => clamp(1 - m / Math.max(0.1, min), 0, 1) };
  }
  // Vorschrift: 60 Minuten, davon 30 im Instrumentenflug; Rechnung nach AMC 25.1351(d): 80 % Kapazität, 90 % Ladung, 5 Minuten bis zur Reaktion
  const RULE = { cap: 0.8, chg: 0.9, react: 5, tot: 60, imc: 30 };

  /* ---------- Cessna 172 mit 28-Volt-Generator (60 A) und 24-Volt-Batterie (LW: 13 Ah nutzbar 80 %) ---------- */
  const CL = [['pfd', 'Flight display (PFD)', 5, 'e'], ['adc', 'Air data and attitude', 5, 'e'], ['com1', 'COM 1, NAV 1', 4, 'e'], ['mfd', 'Second display (MFD)', 5, 'a'], ['xpdr', 'Transponder, COM 2', 4, 'a'], ['bcn', 'Beacon and strobes', 5, 'm'], ['nav', 'Navigation lights', 3, 'm'], ['land', 'Landing and taxi light', 7, 'm'], ['pit', 'Pitot heat', 4, 'm'], ['pump', 'Fuel pump', 3, 'm']];
  const CB = { ah: 13, use: 0.8, sby: 30 };
  function cessna(o) {
    const on = o.on, amp = CL.reduce((a, l) => a + (on[l[0]] ? l[2] : 0), 0) + 2, min = CB.ah * CB.use / amp * 60, m = o.alt ? 0 : o.m, dead = !o.alt && m >= min, sby = dead && m - min < CB.sby, u = clamp(m / min, 0, 1), v = o.alt ? 28 : dead ? 0 : 24.4 - 0.9 * u - 3.2 * Math.pow(u, 7);
    return { amp, min, dead, sby, v, bat: dead ? 0 : 1 - u, a: o.alt ? 3 : dead ? 0 : -amp, low: v < 24.5, left: Math.max(0, min - m), live: l => dead ? sby && l[3] === 'e' : on[l[0]] };
  }
  return { clamp, lerp, smooth, L, LOADS, SC, NOTE, net, run, rat, battery, RULE, CL, CB, cessna };
})();
if (typeof module !== 'undefined') module.exports = R;
