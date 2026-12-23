// Rechenkern (ohne three.js, auch mit node prüfbar): Tanks, Pumpen, Crossfeed, Lecks, Treibstoffprüfung und Flug bis zur Landung,
// Rollmoment bei ungleichen Flügeltanks, Zeitplan von Air Transat 236. Massen in kg, Zeit in min, Strecken in NM.
const FL = (function () {
  const cl = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, sm = (x, a, b) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // A321neo: 7.700 l je Flügel, 8.200 l im Mitteltank bei 0,8 kg/l. Verbrauch, Leckraten und Strecken sind Lehrwerte.
  const AC = { capW: 6150, capC: 6550, under: 250, xfer: 6000, burn: 1200, burn1: 1900, frf: 1200, low: 750, adv: 1500, v2: 450, v1: 380, vg: 400, fl2: 350, fl1: 250, m: 70000 };
  const TRIP = { dest: 1100, ax: 420, ay: 150 };
  const CASES = {
    ok: { n: 'Everything normal', leak: false }, line: { n: 'Leak at the pylon, before the flowmeter', leak: true, eng: true }, hp: { n: 'Leak in the engine, after the flowmeter', leak: true, eng: true },
    tank: { n: 'Leak in the wing tank', leak: true }, gauge: { n: 'Quantity gauge reads low', leak: false }, burn: { n: 'One engine burns more', leak: false }, xopen: { n: 'Crossfeed left open', leak: false }, eo: { n: 'One engine shut down', leak: false },
  };
  // side: betroffene Seite 0 links, 1 rechts. pump, eng: je Seite an oder aus. lp zu heisst: Triebwerk abgestellt, Ventil im Pylon geschlossen
  function make(o) {
    o = Object.assign({ case: 'ok', side: 0, L: 4600, R: 4600, C: 0, rate: 2600, xf: 0 }, o); const s = { case: o.case, side: o.side, rate: o.rate, q: [o.L, o.R], C: o.C, fu: [0, 0], off: [0, 0], pump: [1, 1], eng: [1, 1], cut: [0, 0], xf: o.xf ? 1 : 0, tr: [0, 0], t: 0, x: 0, y: 0, div: 0, rem: TRIP.dest, alt: AC.fl2 * 100, lost: 0, lostX: 0, xfT: 0, done: '', feed: [0, 0], leak: 0, ff: [0, 0], cross: 0, hist: [], hT: 0 };
    s.dep = o.L + o.R + o.C; if (o.case === 'xopen') s.xf = 1; if (o.case === 'eo') { s.eng[o.side] = 0; s.cut[o.side] = 1; } derive(s); s.hist.push(snap(s)); return s;
  }
  const altD = s => s.div ? s.rem : Math.hypot(s.x - TRIP.ax, TRIP.ay);
  function divert(s) { if (s.div || s.done) return; s.rem = altD(s); s.div = 1; }
  // Was die Anzeigen sagen: Tankanzeige (mit Fehler), Verbrauchszähler, fehlende Menge, Unterschied links − rechts
  function derive(s) { s.ind = [Math.max(0, s.q[0] - s.off[0]), Math.max(0, s.q[1] - s.off[1])]; s.fob = s.ind[0] + s.ind[1] + s.C; s.used = s.fu[0] + s.fu[1]; s.sum = s.fob + s.used; s.miss = s.dep - s.sum; s.imb = s.ind[0] - s.ind[1]; s.real = s.q[0] + s.q[1] + s.C; }
  const snap = s => ({ t: s.t, fob: s.fob, sum: s.sum, L: s.ind[0], R: s.ind[1], C: s.C });
  function step(s, dt) {
    while (dt > 1e-9 && !s.done) {
      const h = Math.min(dt, 0.1); dt -= h; s.t += h; const run = s.eng[0] + s.eng[1], sd = s.side, K = s.case, des = s.rem < 110 ? 0.55 : 1, b = [0, 1].map(i => s.eng[i] ? (run === 2 ? AC.burn * (K === 'burn' ? (i === sd ? 1.13 : 0.95) : 1) : AC.burn1) * des : 0);
      // Bedarf in jeder Leitung: Triebwerk und, solange das Ventil im Pylon offen ist, das Leck
      const want = b.slice(), press = i => s.pump[i] || (s.xf && s.pump[1 - i]); s.leak = 0; const open = !s.cut[sd] && (K === 'line' || K === 'hp');
      const lk = open ? s.rate * (press(sd) ? 1 : 0.3) : 0; want[sd] += lk; const take = [0, 0], has = i => s.q[i] > 0.01; s.cross = 0; const got = [1, 1];
      if (!s.xf) [0, 1].forEach(i => { if (has(i)) take[i] += want[i]; else if (want[i] > 0) got[i] = 0; });
      else { const T = want[0] + want[1]; let a = s.pump[0] && s.pump[1] ? (K === 'xopen' ? (sd ? 0.1 : 0.9) : 0.5) : s.pump[0] ? 1 : s.pump[1] ? 0 : 0.5; if (!has(0)) a = 0; if (!has(1)) a = has(0) ? 1 : -1; if (a < 0) got[0] = got[1] = 0; else { take[0] = T * a; take[1] = T * (1 - a); s.cross = take[0] - want[0]; } }      // cross > 0: von links nach rechts
      if (got[sd] && lk) { s.leak = lk; s.lost += lk * h / 60; if (s.xf) s.lostX += lk * h / 60 * take[1 - sd] / Math.max(1, take[0] + take[1]); }
      if (K === 'tank' && has(sd)) { s.leak = s.rate * Math.min(1, 0.35 + s.q[sd] / 4000); take[sd] += s.leak; s.lost += Math.min(s.q[sd], s.leak * h / 60); }
      [0, 1].forEach(i => { if (!got[i] && s.eng[i]) { s.eng[i] = 0; s.fo = (s.fo || 0) + 1; } s.feed[i] = take[i]; s.q[i] = Math.max(0, s.q[i] - take[i] * h / 60); const bb = got[i] ? b[i] : 0; s.ff[i] = bb + (K === 'hp' && i === sd && got[i] ? lk : 0); s.fu[i] += s.ff[i] * h / 60; });
      if (s.xf) s.xfT += h;
      // Mitteltank: Strahlpumpen füllen den Flügel nach, sobald 250 kg fehlen
      [0, 1].forEach(i => { if (s.C > 0 && s.q[i] < AC.capW - AC.under) s.tr[i] = 1; if (s.C <= 0 || s.q[i] >= AC.capW - 1) s.tr[i] = 0; if (s.tr[i]) { const m = Math.min(s.C, AC.xfer * h / 60, AC.capW - s.q[i]); s.C -= m; s.q[i] += m; } });
      if (K === 'gauge') s.off[sd] = 900 * sm(s.t, 6, 9);
      // Flug: Reiseflug, Sinken mit einem Triebwerk, Gleiten ohne
      const n = s.eng[0] + s.eng[1], v = n === 2 ? AC.v2 : n ? AC.v1 : AC.vg * (0.6 + 0.4 * s.alt / 35000); s.rem -= v * h / 60; if (!s.div) s.x += v * h / 60;
      const plan = s.rem < 110 ? Math.max(0, s.rem * 318) : 1e9, top = n === 2 ? AC.fl2 * 100 : n ? AC.fl1 * 100 : 0; if (n) s.alt = Math.min(plan, s.alt > top ? s.alt - 500 * h : s.alt); else s.alt -= 2000 * h;
      derive(s); s.hT += h; if (s.hT >= 0.5) { s.hT = 0; s.hist.push(snap(s)); }
      if (s.rem <= 0) s.done = 'land'; else if (s.alt <= 0) s.done = s.rem < 4 ? 'land' : 'ditch';
    } return s;
  }
  const act = {
    xf: (s, v) => { s.xf = v; }, pump: (s, i, v) => { s.pump[i] = v; },
    // Triebwerk aus: Ventil im Pylon zu. Wieder an nur, wenn die Leitung Treibstoff hat
    eng: (s, i, v) => { if (v) { if (s.q[i] > 5 || s.xf && s.q[1 - i] > 5) { s.eng[i] = 1; s.cut[i] = 0; } } else { s.eng[i] = 0; s.cut[i] = 1; } },
  };
  // Geplanter Treibstoff an Bord ohne Störung
  const planAt = (s, t) => Math.max(0, s.dep - 2 * AC.burn / 60 * t);
  // Reicht der Rest? Verbrauch bis zum Ziel mit den Triebwerken, die laufen; dead: Seite, deren Tank nicht zählt
  function reach(s, d, dead) { const n = s.eng[0] + s.eng[1], q = [s.q[0], s.q[1]]; if (dead === 0 || dead === 1) q[dead] = 0; const need = n === 2 ? d / AC.v2 * 2 * AC.burn : d / AC.v1 * AC.burn1; return { need, left: q[0] + q[1] + s.C - need }; }
  // Urteil über einen Übungsflug
  function judge(s, dg) {
    const c = CASES[s.case], L = [], add = (ok, y, n) => L.push([!!ok, ok ? y : n]), sn = ['left', 'right'][s.side], tr = s.case === 'tank' ? 'tank' : c.eng ? 'eng' : s.case === 'gauge' ? 'gauge' : 'none', kg = v => (Math.round(v / 10) * 10).toLocaleString('en-US') + ' kg';
    add(dg === tr, 'Right diagnosis', dg ? 'Wrong diagnosis. It was: ' + c.n.toLowerCase() : 'You gave no diagnosis. It was: ' + c.n.toLowerCase());
    if (c.leak) {
      if (c.eng) { add(s.lostX < 40, 'No good fuel fed into the leak', kg(s.lostX) + ' of good fuel fed into the leak'); add(s.cut[s.side] && !s.cut[1 - s.side], `Leak stopped with the ${sn} engine`, s.cut[1 - s.side] ? 'You shut down the good engine' : `The ${sn} engine was never shut down`); }
      else { add(s.xfT < 3, 'Crossfeed kept closed', 'Crossfeed open with a leak'); add(!s.cut[1 - s.side], 'Good engine kept running', 'You shut down the good engine'); }
      add(s.div, 'Diverted', 'Not diverted to the nearer airport');
    } else { add(!s.cut[0] && !s.cut[1], 'Both engines kept running', 'An engine was shut down for nothing'); if (s.case !== 'gauge') add(Math.abs(s.q[0] - s.q[1]) < 500, `Tanks level at landing (${kg(Math.abs(s.q[0] - s.q[1]))})`, `Tanks ${kg(Math.abs(s.q[0] - s.q[1]))} apart at landing`); }
    add(s.done === 'land' && s.real >= AC.frf, 'Landed with ' + kg(s.real), s.done !== 'land' ? 'You did not reach the airport' : `Landed with ${kg(s.real)}, less than the final reserve`); return { ok: L.every(x => x[0]), n: L.filter(x => !x[0]).length, list: L };
  }

  /* ---------- Rollen ---------- Schwerpunkt der Füllung: der Tank leert sich von aussen nach innen */
  const Z0 = 2, Z1 = 15.9, vol = u => u - 0.7 * u * u + 0.49 / 3 * u * u * u, mom = u => u * u / 2 - 1.4 * u * u * u / 3 + 0.49 * u ** 4 / 4;
  function uOf(f) { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (vol(m) / vol(1) < f) a = m; else b = m; } return (a + b) / 2; }
  const arm = q => { const u = uOf(cl(q / AC.capW, 0.001, 1)); return Z0 + (Z1 - Z0) * mom(u) / vol(u); };
  // kt: Fahrt in Bodennähe. use: Anteil des vollen Rollausschlags, der das Flugzeug waagrecht hält (+ nach rechts)
  function roll(L, R, kt) { const M = 9.81 * (L * arm(L) - R * arm(R)), q = 0.5 * 1.225 * (kt * 0.514444) ** 2; return { M, use: M / (q * 122.6 * 35.8 * 0.055), cg: -M / 9.81 / AC.m, armL: arm(L), armR: arm(R) }; }

  /* ---------- Air Transat 236, 24. August 2001 ---------- Minuten seit 04:00 UTC; Mengen aus dem Untersuchungsbericht (GPIAA 22/ACCID/2001) */
  const AT = {
    fob: [[8, 26.2], [38, 23.7], [71, 18.7], [90, 13.2], [93, 12.3], [96, 11.4], [108, 7.0], [114, 5.9], [118, 4.7], [119, 4.4], [128, 1.8], [133, 0.7], [141, 0.2], [146, 0], [165, 0]],
    pos: [[8, 45.0, -40.1], [38, 44.5, -33.92], [93, 42.73, -23.08], [105, 42.33, -20.95], [114, 41.52, -21.7], [133, 40.14, -24.42], [146, 39.38, -25.93], [165, 38.76, -27.09]],
    alt: [[8, 39], [133, 39], [146, 34.5], [151, 13 + 12], [157, 13], [165, 0.2]],
    ev: [[38, 'The leak starts', 'A fuel line on engine 2 cracks. 23.7 t on board.'], [64, 'Strange oil readings', 'Engine 2: low oil temperature, high pressure. Cold fuel rushes through the oil cooler.'], [93, 'Fuel advisory', 'The right wing is 3 t lighter. 12.3 t on board.'], [96, 'Crossfeed open', 'From memory. The left wing now feeds the leaking engine.'], [105, 'Diversion', 'Not enough fuel for Lisbon. Turn towards Lajes.'], [114, 'Crossfeed from the right', 'The crew now fears a leak in the wing. 5.9 t left.'], [133, 'Right engine out', 'FL390, about 150 NM from Lajes.'], [146, 'Left engine out', 'About 34,500 ft, 65 NM to go. The aircraft is a glider.'], [165, 'Touchdown at Lajes', 'After 19 minutes without engines. All 306 people survive.']],
    end: 165, t0: 8,
  };
  const tab = (T, t, k) => { k = k || 1; if (t <= T[0][0]) return T[0][k]; for (let i = 1; i < T.length; i++) if (t <= T[i][0]) return mix(T[i - 1][k], T[i][k], (t - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][k]; };
  const nm = (a, b, c, d) => { const r = Math.PI / 180, h = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 2 * Math.asin(Math.sqrt(h)) * 3440.065; };
  const LAJ = [38.76, -27.09];
  function at(t) { const la = tab(AT.pos, t, 1), lo = tab(AT.pos, t, 2), fob = tab(AT.fob, t), plan = t < 38 ? fob : 23.7 - (t - 38) / 60 * 5; return { t, la, lo, fob, plan, lost: plan - fob, alt: tab(AT.alt, t) * 1000, d: nm(la, lo, ...LAJ), leak: t >= 38 && t < 133, e2: t < 133, e1: t < 146, xf: t >= 96 && t < 114 ? 'LR' : t >= 114 && t < 133 ? 'RL' : '' }; }
  const utc = t => { const m = 240 + Math.floor(t + 0.001); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  return { cl, mix, sm, AC, TRIP, CASES, make, step, act, divert, altD, derive, planAt, reach, judge, uOf, arm, roll, AT, at, utc, nm, LAJ, Z0, Z1 };
})();
if (typeof module !== 'undefined') module.exports = FL;
