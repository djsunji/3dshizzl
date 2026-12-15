// Rechnungen ohne Bild: Normatmosphäre und Luftdaten (wie ein Air Data Computer), Flugbahn mit Autopilot,
// Autothrust und Flight Director (eigene Kürzel für die Betriebsarten; die Anzeige übersetzt sie in Airbus-Namen), Route und VNAV-Pfad des FMS,
// Laserkreisel und Trägheitsnavigation (Ausrichten, Drift), Fehler der Sonden.
// Auch mit node prüfbar: node cockpit-systeme/src/pruefen.js
const R = (function () {
  const FT = 0.3048, KT = 0.514444, NM = 1852, G0 = 9.80665, D2R = Math.PI / 180;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrap = a => { a = ((a % 360) + 360) % 360; return a; };          // 0 … 360
  const dAng = (a, b) => { let d = wrap(b - a); if (d > 180) d -= 360; return d; }; // b − a in −180 … 180

  /* ---------- Normatmosphäre (ISA) ---------- */
  function isa(hft) {
    const h = hft * FT;
    const T = h <= 11000 ? 288.15 - 0.0065 * h : 216.65;
    const p = h <= 11000 ? 1013.25 * Math.pow(T / 288.15, 5.25588) : 226.32 * Math.exp(-(h - 11000) / 6341.6);
    return { T, p, rho: p * 100 / (287.05 * T), a: 38.967854 * Math.sqrt(T) };   // a in kt
  }
  // Druckhöhe aus statischem Druck (hPa): das macht der ADC für die Höhenanzeige
  function altFromP(p) {
    if (p >= 226.32) return (1 - Math.pow(p / 1013.25, 1 / 5.25588)) * 288.15 / 0.0065 / FT;
    return (11000 - 6341.6 * Math.log(p / 226.32)) / FT;
  }
  const A0 = 661.47, P0 = 1013.25;
  // Staudruck qc (hPa) aus CAS (kt) und zurück: gilt in jeder Höhe, weil CAS auf Meereshöhe geeicht ist
  const qcFromCas = cas => P0 * (Math.pow(1 + 0.2 * Math.pow(cas / A0, 2), 3.5) - 1);
  const casFromQc = qc => qc <= 0 ? 0 : A0 * Math.sqrt(5 * (Math.pow(qc / P0 + 1, 2 / 7) - 1));
  const machFromQc = (qc, p) => qc <= 0 ? 0 : Math.sqrt(5 * (Math.pow(qc / p + 1, 2 / 7) - 1));
  // Alles, was der ADC aus Gesamtdruck pt, statischem Druck ps (hPa) und Gesamttemperatur TAT (K) rechnet
  function adc(pt, ps, tat) {
    const qc = Math.max(0, pt - ps), M = machFromQc(qc, ps), sat = tat / (1 + 0.2 * M * M);
    return { alt: altFromP(ps), cas: casFromQc(qc), M, sat, tas: M * 38.967854 * Math.sqrt(sat), qc };
  }
  // Umgekehrt: was die Sonden bei CAS und Höhe messen (ISA, Recovery-Faktor 1)
  function probes(hft, cas) {
    const s = isa(hft), qc = qcFromCas(cas), M = machFromQc(qc, s.p);
    return { ps: s.p, pt: s.p + qc, tat: s.T * (1 + 0.2 * M * M), sat: s.T, M, tas: M * s.a };
  }
  const tasFromCas = (cas, hft) => probes(hft, cas).tas;
  function casFromTas(tas, hft) { const s = isa(hft), M = tas / s.a; return casFromQc(s.p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1)); }

  /* ---------- Flugzeug (typische Werte für einen A321neo, keine Herstellerdaten) ---------- */
  // Klappenstufen wie am Hebel: 0, 1, 1+F, 2, 3, FULL
  const AC = {
    m: 75000, S: 122.6, cd0: 0.0254, k: 0.0347, cla: 6.3, a0: -1.5,
    tMax: 130000, clb: 0.8, idle: 0.045,        // Schub je Triebwerk am Boden (N), Steigschub, Leerlauf (Anteile)
    vmo: 350, mmo: 0.82, bankMax: 25,
    flaps: [{ n: '0', clmax: 1.72, cd: 0, da: 0 }, { n: '1', clmax: 2.08, cd: 0.0097, da: 1.5 }, { n: '1+F', clmax: 2.3, cd: 0.017, da: 2.5 }, { n: '2', clmax: 2.48, cd: 0.0267, da: 3.5 }, { n: '3', clmax: 2.73, cd: 0.0412, da: 4.5 }, { n: 'FULL', clmax: 2.97, cd: 0.0606, da: 6 }],
  };
  const W = () => AC.m * G0;
  // Überziehgeschwindigkeit (CAS, kt) für Klappen und Lastvielfaches: CAS-Rechnung mit Dichte auf Meereshöhe
  const vStall = (fl, n) => Math.sqrt(2 * W() * (n || 1) / (1.225 * AC.S * AC.flaps[fl].clmax)) / KT;
  function thrustMax(hft, M) { const s = isa(hft); return 2 * AC.tMax * Math.pow(s.rho / 1.225, 0.9) * (1 - 0.18 * M); }

  /* ---------- Schauplatz: erfundener Flugplatz mit Piste 09/27 (wie in startstrecken und piste) ---------- */
  // Ebene Koordinaten in m: E nach Osten, N nach Norden; Schwelle 27 bei (0, 0), Piste 3000 m nach Westen
  const ELEV = 1400, RWY = { len: 3000, w: 45, hdg: 270, tch: 50, gs: 3 };
  const LLZ = { E: -RWY.len - 300, N: 0 }, GSA = { E: -300, N: 120 };
  const gsAlt = E => ELEV + RWY.tch + Math.max(0, E) * Math.tan(RWY.gs * D2R) / FT;   // Gleitweg über Grund (MSL ft) an Ostkoordinate E
  // Wegpunkte (erfunden); alt = Höhenbeschränkung (ft), spd = Geschwindigkeit (kt)
  const WPT = {
    RW27: { E: 0, N: 0 }, FF27: { E: 14816, N: 0 }, CI27: { E: 26000, N: 0 },
    TOBLA: { E: 42000, N: 15000 }, ARBEN: { E: 70000, N: 36000 }, GEMSO: { E: 98000, N: 52000 },
    DW27: { E: -9000, N: 0 }, ROTEX: { E: -24000, N: 9000 }, BALMO: { E: -26000, N: 36000 }, KUNIG: { E: -6000, N: 62000 },
  };
  const ROUTES = {
    arr: { n: 'Arrival to RWY 27', legs: [['GEMSO', 15000, 280], ['ARBEN', 11000, 250], ['TOBLA', 7000, 220], ['CI27', 5000, 200], ['FF27', 4000, 170], ['RW27', ELEV + 50, 140]] },
    dep: { n: 'Departure RWY 27', legs: [['RW27', null], ['DW27', null], ['ROTEX', null], ['BALMO', null], ['KUNIG', null]] },
  };
  function route(id) {
    const r = ROUTES[id]; let s = 0;
    const L = r.legs.map(([n, alt, spd], i) => { const w = WPT[n]; const o = { n, E: w.E, N: w.N, alt: alt === undefined ? null : alt, spd: spd || null }; return o; });
    L.forEach((w, i) => { if (i) { const p = L[i - 1]; w.dist = Math.hypot(w.E - p.E, w.N - p.N); w.crs = wrap(Math.atan2(w.E - p.E, w.N - p.N) / D2R); } else { w.dist = 0; w.crs = null; } s += w.dist; w.s = s; });
    return { id, n: r.n, w: L, len: s };
  }
  // Geometrischer VNAV-Pfad: von jeder Höhenbeschränkung rückwärts mit 3°, höchstens die Reiseflughöhe
  function vnavPath(rt, sAlong, cruise) {
    let h = cruise;
    for (const w of rt.w) { if (w.alt === null || w.s < sAlong - 1) continue; h = Math.min(h, w.alt + (w.s - sAlong) * Math.tan(3 * D2R) / FT); }
    return h;
  }
  function todDist(rt, cruise) {   // Strecke entlang der Route bis zum Top of descent
    let lo = 0, hi = rt.len;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (vnavPath(rt, m, cruise) >= cruise - 1) lo = m; else hi = m; }
    return lo;
  }

  /* ---------- Simulation: Flugbahn mit AFCS ---------- */
  // Zustand: E, N (m), h (ft MSL), tas (m/s), hdg, bank, gam (rad), thr (0…1); Modi; Wahl am Guidance panel.
  // Ereignisse {t, a, v}: Knöpfe am Guidance panel und Eingriffe des Piloten (siehe act()).
  const SCN = {
    climb: { n: 'Open climb', T: 430, rt: 'dep',
      s0: { E: -6500, N: 0, h: 2600, cas: 180, hdg: 270, flaps: 1, gear: 0 },
      gp: { hdg: 270, alt: 6000, spd: 210, vs: 0 }, modes: { lat: 'LNAV', vert: 'FLCH', at: 'SPDe', ap: 1, atOn: 1, fd: 1 },
      ev: [[18, 'flaps', 0], [20, 'spd', 250], [168, 'alt', 12000], [172, 'FLCH']] },
    vs: { n: 'Climb with V/S: speed decays', T: 330, rt: null,
      s0: { E: -30000, N: 30000, h: 20000, cas: 280, hdg: 360, flaps: 0, gear: 0 },
      gp: { hdg: 360, alt: 20000, spd: 280, vs: 0 }, modes: { lat: 'HDG', vert: 'ALT', at: 'SPDt', ap: 1, atOn: 1, fd: 1 },
      ev: [[10, 'alt', 30000], [12, 'VS'], [13, 'vs', 3500], [172, 'FLCH']] },
    ils: { n: 'ILS approach RWY 27', T: 550, rt: 'arr', wind: [300, 20],
      s0: { E: 38000, N: 8000, h: 5000, cas: 200, hdg: 240, flaps: 2, gear: 0 },
      gp: { hdg: 240, alt: 4000, spd: 200, vs: 0 }, modes: { lat: 'HDG', vert: 'ALT', at: 'SPDt', ap: 1, atOn: 1, fd: 1 },
      ev: [[12, 'APP'], [30, 'VS'], [31, 'vs', -800], [95, 'spd', 180], [100, 'flaps', 3], [175, 'spd', 160], [176, 'gear', 1], [180, 'flaps', 5], [230, 'spd', 140], [238, 'alt', 6000]], minimums: ELEV + 200 },
    vnav: { n: 'Managed descent', T: 760, rt: 'arr',
      s0: { E: 110000, N: 59000, h: 15000, cas: 280, hdg: 241, flaps: 0, gear: 0 },
      gp: { hdg: 240, alt: 5000, spd: 280, vs: 0 }, modes: { lat: 'LNAV', vert: 'VALT', at: 'SPDt', ap: 1, atOn: 1, fd: 1, fmsSpd: 1 },
      ev: [] },
    free: { n: 'Free flight', T: 900, rt: 'arr',
      s0: { E: 40000, N: -12000, h: 8000, cas: 250, hdg: 300, flaps: 0, gear: 0 },
      gp: { hdg: 300, alt: 8000, spd: 250, vs: 0 }, modes: { lat: 'HDG', vert: 'ALT', at: 'SPDt', ap: 1, atOn: 1, fd: 1 },
      ev: [] },
    cruise: { n: 'Climb on autopilot', T: 420, rt: null,
      s0: { E: -20000, N: 20000, h: 9000, cas: 280, hdg: 45, flaps: 0, gear: 0 },
      gp: { hdg: 45, alt: 19000, spd: 280, vs: 2000 }, modes: { lat: 'HDG', vert: 'VS', vertArm: 'ASEL', at: 'SPDt', ap: 1, atOn: 1, fd: 1 },
      ev: [] },
  };
  // Ereignisse aus dem Szenario: [t, a, v] → {t, a, v}; das ILS hat bei den Minima «AP aus» und «A/T aus»
  function events(id) {
    const sc = SCN[id], ev = sc.ev.map(([t, a, v]) => ({ t, a, v }));
    if (id === 'ils') ev.push({ t: 0, a: 'auto:min' });
    return ev.sort((a, b) => a.t - b.t);
  }

  function simulate(id, evIn, opt) {
    opt = opt || {};
    const sc = SCN[id], rt = sc.rt ? route(sc.rt) : null, dt = 0.1, every = 0.5;
    const ev = (evIn || events(id)).slice().sort((a, b) => a.t - b.t);
    const s0 = sc.s0, wind = opt.wind !== undefined ? opt.wind : sc.wind || [0, 0];
    const st = {
      E: s0.E, N: s0.N, h: s0.h, tas: tasFromCas(s0.cas, s0.h) * KT, hdg: s0.hdg, bank: 0, gam: 0, thr: 0.5, flaps: s0.flaps, gear: s0.gear, onGnd: 0,
      gp: Object.assign({}, sc.gp), lat: sc.modes.lat, latArm: '', vert: sc.modes.vert, vertArm: sc.modes.vertArm || '', gsArm: 0, locArm: 0,
      at: sc.modes.at, ap: sc.modes.ap, atOn: sc.modes.atOn, fd: sc.modes.fd, fmsSpd: sc.modes.fmsSpd || 0,
      leg: 1, capVs: 0, altHold: s0.h, chg: { at: -99, lat: -99, vert: -99, ap: -99 }, apOff: -99, lim: 0, shaker: 0, retard: 0, minDone: 0, dct: null,
    };
    // Schub so setzen, dass der Flug am Anfang im Gleichgewicht ist
    { const f = forces(st); st.thr = cl((f.D + W() * Math.sin(st.gam)) / f.Tm, AC.idle, 1); }
    if (st.vert === 'FLCH' || st.vert === 'VS') st.vertArm = 'ASEL';
    const out = [], marks = [];
    let ei = 0, t = 0, next = 0, fdP = 0, fdR = 0;
    const log = (t, s) => marks.push([t, s]);
    function setMode(col, v, t) { if (col === 'lat' && st.lat !== v) { st.lat = v; st.chg.lat = t; } if (col === 'vert' && st.vert !== v) { st.vert = v; st.chg.vert = t; } if (col === 'at' && st.at !== v) { st.at = v; st.chg.at = t; } }
    function armAsel() { st.vertArm = Math.abs(st.gp.alt - st.h) > 50 ? 'ASEL' : ''; }
    function press(a, v, t) {
      const gp = st.gp;
      if (a === 'hdg') gp.hdg = wrap(v);
      else if (a === 'alt') { gp.alt = v; if (st.vert === 'ALT' || st.vert === 'VALT') { /* Höhe halten, bis ein Modus gedrückt wird */ } else if (/^(VS|FLCH)$/.test(st.vert)) armAsel(); }
      else if (a === 'spd') { gp.spd = v; st.fmsSpd = 0; }
      else if (a === 'vs') { gp.vs = v; }
      else if (a === 'flaps') st.flaps = cl(v, 0, 5);
      else if (a === 'gear') st.gear = v;
      else if (a === 'wind') { wind[0] = v[0]; wind[1] = v[1]; }
      else if (a === 'HDG') { setMode('lat', 'HDG', t); st.latArm = ''; st.locArm = 0; }
      else if (a === 'NAV') { if (!rt) return; const g = legGeo(); if (Math.abs(g.xtk) < 1500) { setMode('lat', 'LNAV', t); st.latArm = ''; } else { st.latArm = 'LNAV'; if (st.lat === 'ROLL') setMode('lat', 'HDG', t); } }
      else if (a === 'APP') { st.locArm = 1; st.gsArm = 1; st.latArm = 'LOC'; if (st.vert !== 'GS') st.vertArmGs = 1; }
      else if (a === 'FLCH') { setMode('vert', 'FLCH', t); setMode('at', 'SPDe', t); armAsel(); gp.spdLock = 0; }
      else if (a === 'VS') { setMode('vert', 'VS', t); gp.vs = Math.round(st.tas * Math.sin(st.gam) / FT * 60 / 100) * 100; setMode('at', st.atOn ? 'SPDt' : '', t); armAsel(); }
      else if (a === 'ALT') { setMode('vert', 'ALT', t); st.altHold = st.h; st.vertArm = ''; setMode('at', st.atOn ? 'SPDt' : '', t); }
      else if (a === 'VNAV') { if (!rt) return; setMode('vert', 'VPTH', t); st.fmsSpd = 1; setMode('at', st.atOn ? 'SPDt' : '', t); }
      else if (a === 'AP') { st.ap = v === undefined ? !st.ap : !!v; st.chg.ap = t; if (!st.ap) st.apOff = t; }
      else if (a === 'AT') { st.atOn = v === undefined ? !st.atOn : !!v; st.chg.at = t; if (!st.atOn) st.at = ''; else setMode('at', st.vert === 'FLCH' ? 'SPDe' : 'SPDt', t); }
      else if (a === 'FD') { st.fd = v === undefined ? !st.fd : !!v; }
      else if (a === 'dct') { const i = rt.w.findIndex(w => w.n === v); if (i > 0) { st.leg = i; st.dct = { E: st.E, N: st.N }; setMode('lat', 'LNAV', t); st.latArm = ''; } }
    }
    function legGeo() {
      if (!rt) return { xtk: 0, crs: st.hdg, toGo: 0, along: 0 };
      const i = Math.min(st.leg, rt.w.length - 1), b = rt.w[i], a = st.dct && st.leg === i ? st.dct : rt.w[i - 1];
      const dx = b.E - a.E, dy = b.N - a.N, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      const px = st.E - a.E, py = st.N - a.N, al = px * ux + py * uy, xtk = px * uy - py * ux;   // xtk > 0: rechts vom Kurs
      return { xtk, crs: wrap(Math.atan2(dx, dy) / D2R), toGo: L - al, along: rt.w[i].s - (L - al), L };
    }
    function forces(s) {
      const sa = isa(s.h), V = Math.max(30, s.tas), q = 0.5 * sa.rho * V * V, fl = AC.flaps[s.flaps];
      const nz = 1 / Math.cos(s.bank * D2R), CL = W() * nz * Math.cos(s.gam) / (q * AC.S);
      const CD = AC.cd0 + fl.cd + (s.gear ? 0.02 : 0) + AC.k * CL * CL, M = V / KT / sa.a;
      return { q, CL, D: q * AC.S * CD, Tm: thrustMax(s.h, M), M, sa };
    }
    const gsTan = Math.tan(RWY.gs * D2R);
    let lastRec = -1;
    while (t <= sc.T + 1e-9) {
      while (ei < ev.length && ev[ei].t <= t + 1e-9) { const e = ev[ei++]; if (e.a !== 'auto:min') press(e.a, e.v, t); }
      const f = forces(st), V = st.tas, cas = casFromTas(V / KT, st.h);
      const vsNow = V * Math.sin(st.gam) / FT * 60;
      // Wind und Bahn über Grund
      const wTo = (wind[0] + 180) * D2R, wv = wind[1] * KT;
      const wk = st.onGnd ? 0 : 1, ve = V * Math.cos(st.gam) * Math.sin(st.hdg * D2R) + wk * wv * Math.sin(wTo), vn = V * Math.cos(st.gam) * Math.cos(st.hdg * D2R) + wk * wv * Math.cos(wTo);
      const trk = wrap(Math.atan2(ve, vn) / D2R), gs = Math.hypot(ve, vn);
      // --- Seitenführung ---
      let bankCmd = 0, g = legGeo();
      if (st.latArm === 'LNAV' && rt) { const R = V * V / (G0 * Math.tan(AC.bankMax * D2R)), dTk = Math.abs(dAng(trk, g.crs)); if (Math.abs(g.xtk) < R * (1 - Math.cos(dTk * D2R)) + 300) { setMode('lat', 'LNAV', t); st.latArm = ''; } }
      // LOC: Abweichung als Winkel von der Antenne aus
      const dLlz = Math.hypot(st.E - LLZ.E, st.N - LLZ.N), locAng = Math.atan2(-(st.N - LLZ.N), st.E - LLZ.E) / D2R;   // > 0: Flugzeug südlich (links der Anfluglinie, Blick nach Westen)
      const locDots = cl(locAng / 1.25, -2.5, 2.5);   // 1 Punkt ≈ 1,25° (vereinfacht)
      const gsDev = st.E > -RWY.len ? (st.h - gsAlt(st.E)) * FT / Math.max(200, Math.hypot(st.E - GSA.E, st.N - GSA.N)) / D2R : 0;   // Grad über dem Pfad
      const gsDots = cl(-gsDev / 0.35, -2.5, 2.5);   // > 0: Pfad liegt höher, Flugzeug zu tief («fly up»)
      if (st.locArm && st.lat !== 'LOC') { const conv = dAng(trk, 270) * Math.sign(locAng); if (Math.abs(locAng) < 2.4 && (Math.abs(locAng) < 0.25 || Math.abs(dAng(trk, 270)) < 90) && st.E > -RWY.len) { setMode('lat', 'LOC', t); st.locArm = 0; st.latArm = ''; void conv; } }
      // Ohne LNAV schaltet das FMS weiter, sobald ein Wegpunkt querab liegt
      if (st.lat !== 'LNAV' && rt) while (g.toGo < 0 && st.leg < rt.w.length - 1) { st.leg++; st.dct = null; g = legGeo(); }
      if (st.lat === 'HDG') bankCmd = cl(1.4 * dAng(st.hdg, st.gp.hdg), -AC.bankMax, AC.bankMax);
      else if (st.lat === 'ROLL') bankCmd = 0;
      else if (st.lat === 'LNAV' && rt) {
        // Kurve vorwegnehmen: nächstes Bein, wenn die Kurve begonnen werden muss
        const nx = rt.w[st.leg + 1];
        if (nx) { const R = V * V / (G0 * Math.tan(AC.bankMax * D2R)), dc = Math.abs(dAng(g.crs, nx.crs)); if (g.toGo < R * Math.tan(dc / 2 * D2R) + gs * 2) { st.leg++; st.dct = null; g = legGeo(); } }
        else if (g.toGo < 0) { st.legDone = 1; }
        const tc = st.legDone ? g.crs : wrap(g.crs - cl(Math.atan2(g.xtk, 2200) / D2R * 1.6, -45, 45));
        bankCmd = cl(1.6 * dAng(trk, tc), -AC.bankMax, AC.bankMax);
      } else if (st.lat === 'LOC') {
        const yN = st.N - LLZ.N, tc = wrap(270 - cl(Math.atan2(yN, Math.max(1500, dLlz * 0.12)) / D2R * 1.8, -30, 30));
        bankCmd = cl(1.8 * dAng(trk, tc), -AC.bankMax, AC.bankMax); if (st.onGnd) bankCmd = 0;
      }
      // --- Höhenführung ---
      // FMS-Geschwindigkeit: 280 kt über FL105, sonst 250 kt; vor einem Wegpunkt mit Geschwindigkeitsbeschränkung diese
      let sel = st.gp.spd;
      if (st.fmsSpd && rt) { const w = rt.w[Math.min(st.leg, rt.w.length - 1)], pw = rt.w[st.leg - 1]; sel = st.h > 10500 ? 280 : 250; if (pw && pw.spd) sel = Math.min(sel, pw.spd); if (w.spd && g.toGo < 15000) sel = Math.min(sel, w.spd); }
      const tasSel = tasFromCas(sel, st.h) * KT;
      let gamCmd = st.gam;
      // GS einfangen (nur mit LOC aktiv)
      if (st.gsArm && st.lat === 'LOC' && st.vert !== 'GS' && st.E > 0 && Math.abs(gsDev) < 0.12) { setMode('vert', 'GS', t); st.gsArm = 0; st.vertArm = ''; setMode('at', st.atOn ? 'SPDt' : '', t); }
      // ASEL einfangen
      const dh = st.gp.alt - st.h;
      if (st.vertArm === 'ASEL' && /^(VS|FLCH)$/.test(st.vert) && Math.sign(dh) === Math.sign(vsNow) && Math.abs(dh) < Math.max(80, Math.abs(vsNow) * 0.12)) { st.capVs = vsNow; setMode('vert', 'ASEL', t); st.vertArm = ''; if (st.vert === 'ASEL' && st.at === 'SPDe') setMode('at', 'SPDt', t); }
      if (st.vert === 'ALT') { const v = cl((st.altHold - st.h) * 6, -800, 800); gamCmd = Math.asin(cl(v * FT / 60 / V, -0.3, 0.3)); }
      else if (st.vert === 'ASEL') { const v = Math.sign(dh) * Math.min(Math.abs(st.capVs), Math.abs(dh) * 8.3); gamCmd = Math.asin(cl(v * FT / 60 / V, -0.3, 0.3)); if (Math.abs(dh) < 15) { setMode('vert', 'ALT', t); st.altHold = st.gp.alt; } }
      else if (st.vert === 'VS') gamCmd = Math.asin(cl(st.gp.vs * FT / 60 / V, -0.3, 0.3));
      else if (st.vert === 'FLCH') {
        // Geschwindigkeit über das Höhenruder: so viel steigen oder sinken, dass die Fahrt zum Ziel läuft
        const exc = (st.thr * f.Tm - f.D) / W(), want = cl((tasSel - V) * 0.08, -1, 1) / G0;
        gamCmd = Math.asin(cl(exc - want, -0.2, 0.25));
        if (dh > 0) gamCmd = Math.max(gamCmd, 300 * FT / 60 / V * 0); if (dh < 0) gamCmd = Math.min(gamCmd, 0);
      } else if (st.vert === 'GS') {
        const v = -gs * gsTan / FT * 60 + cl((gsAlt(st.E) - st.h) * 4, -400, 400);
        gamCmd = Math.asin(cl(v * FT / 60 / V, -0.2, 0.1));
      } else if (st.vert === 'VALT' || st.vert === 'VPTH' || st.vert === 'VASEL') {
        const cr = SCN[id].s0.h, hp = vnavPath(rt, g.along, cr), floor = st.gp.alt;
        let target = Math.max(hp, floor);
        if (st.vert === 'VALT' && hp < st.h - 20 && st.h - floor > 50) setMode('vert', 'VPTH', t);
        if (st.vert === 'VPTH' && st.h - floor < 60 && hp < floor) setMode('vert', 'VALT', t);
        const slope = hp < cr - 1 && hp > floor ? -gs * Math.tan(3 * D2R) / FT * 60 : 0;
        const v = st.vert === 'VALT' ? cl((Math.max(floor, Math.min(st.h, hp)) - st.h) * 6, -800, 800) : slope + cl((target - st.h) * 5, -1000, 1000);
        gamCmd = Math.asin(cl(v * FT / 60 / V, -0.2, 0.2));
      }
      // Bodennähe: Abfangen und Aufsetzen
      const ra = st.h - ELEV;
      if (st.vert === 'GS' && ra < 40 && !st.onGnd) { st.flare = 1; }
      if (st.flare && !st.onGnd) gamCmd = Math.asin(cl(-(100 + Math.max(0, ra) * 12) * FT / 60 / V, -0.1, 0));
      // --- Schub ---
      let thrCmd = st.thr, limNow = 0;
      const clb = AC.clb;
      if (!st.atOn) { thrCmd = st.thr; }
      else if (st.at === 'SPDe') thrCmd = dh > 0 ? clb : AC.idle;
      else if (st.at === 'SPDt') {
        const Tn = f.D + W() * Math.sin(gamCmd) + AC.m * cl((tasSel - V) * 0.25, -2, 2);
        thrCmd = Tn / f.Tm; if (thrCmd > clb) { thrCmd = clb; limNow = 1; } thrCmd = Math.max(AC.idle, thrCmd);
      }
      // LIM erst, wenn der Schub mehr als 3 s an der Grenze steht
      st.limT = limNow ? (st.limT || 0) + dt : 0; st.lim = st.limT > 3 ? 1 : 0;
      if (st.flare && ra < 32 && st.atOn) { setMode('at', 'RETD', t); thrCmd = AC.idle; }
      if (st.onGnd) thrCmd = AC.idle;
      // Minima beim ILS: Pilot nimmt bei 200 ft über der Schwelle den Autopiloten heraus (CAT I, Handlandung)
      if (sc.minimums && !st.minDone && st.vert === 'GS' && st.h < sc.minimums) { st.minDone = 1; st.ap = 0; st.apOff = t; st.chg.ap = t; log(t, 'AP disconnected at minimums'); }
      if (sc.minimums && st.onGnd && st.atOn && t - st.tdT > 2) { st.atOn = 0; st.at = ''; st.chg.at = t; }
      // --- Bewegung ---
      st.thr += cl(thrCmd - st.thr, -0.12 * dt, 0.12 * dt) * (Math.abs(thrCmd - st.thr) > 0 ? 1 : 0);
      st.bank += cl(bankCmd - st.bank, -5 * dt, 5 * dt);
      const nzMax = 0.12 * G0 / Math.max(50, V);
      st.gam += cl(gamCmd - st.gam, -nzMax * dt, nzMax * dt);
      const T = st.thr * f.Tm, acc = (T - f.D) / AC.m - G0 * Math.sin(st.gam) - (st.onGnd ? 2.2 : 0);
      st.tas = Math.max(st.onGnd ? 0 : 40, V + acc * dt);
      st.hdg = wrap(st.hdg + (st.onGnd ? 0 : G0 * Math.tan(st.bank * D2R) / V / D2R * dt));
      st.E += ve * dt; st.N += vn * dt; st.h += V * Math.sin(st.gam) / FT * dt;
      if (st.h <= ELEV && st.E < 0 && !st.onGnd && st.flare) { st.onGnd = 1; st.tdT = t; st.h = ELEV; st.gam = 0; log(t, 'Touch-down'); }
      if (st.onGnd) { st.h = ELEV; st.gam = 0; st.bank = 0; st.hdg = wrap(st.hdg + dAng(st.hdg, 270) * 0.05); }
      // Grenzen und Warnungen
      const cas2 = casFromTas(st.tas / KT, st.h), vs1 = vStall(st.flaps, 1 / Math.cos(st.bank * D2R));
      st.shaker = !st.onGnd && cas2 < vs1 * 1.07 ? 1 : 0;
      // Flight Director: Befehle (Längsneigung und Querneigung), die der Pilot ohne AP fliegt
      const alpha = (f.CL / AC.cla) / D2R + AC.a0 - AC.flaps[st.flaps].da;
      fdP = (gamCmd / D2R + alpha); fdR = bankCmd;
      if (t >= next - 1e-9) {
        next += every;
        const cs = casFromTas(st.tas / KT, st.h), sa = isa(st.h), M = st.tas / KT / sa.a;
        out.push({
          t: Math.round(t * 10) / 10, E: st.E, N: st.N, h: st.h, cas: cs, tas: st.tas / KT, M, gs: gs / KT, hdg: st.hdg, trk, bank: st.bank, pitch: st.gam / D2R + alpha, aoa: alpha, gam: st.gam / D2R,
          vs: st.tas * Math.sin(st.gam) / FT * 60, thr: st.thr, n1: 22 + 73 * st.thr, ra, flaps: st.flaps, gear: st.gear, onGnd: st.onGnd,
          lat: st.lat, latArm: st.latArm, vert: st.vert, vertArm: st.vertArm + (st.gsArm && st.vert !== 'GS' ? (st.vertArm ? ' ' : '') + 'GS' : ''), at: st.atOn ? (st.lim && st.at === 'SPDt' ? 'LIM' : st.at) : '',
          ap: st.ap ? 1 : 0, atOn: st.atOn ? 1 : 0, fd: st.fd ? 1 : 0, chg: Object.assign({}, st.chg), apOff: st.apOff,
          sel: { hdg: st.gp.hdg, alt: st.gp.alt, spd: st.gp.spd, vs: st.gp.vs }, spdTgt: sel, fmsSpd: st.fmsSpd, fdP, fdR,
          leg: st.leg, xtk: g.xtk, toGo: g.toGo, along: g.along, locDots, gsDots, locOk: dLlz < 46000 && Math.abs(locAng) < 35 && st.E > LLZ.E + 500, gsOk: st.E > 0 && st.E < 18500 && Math.abs(st.N) < 6000,
          shaker: st.shaker, vs1, wind: wind.slice(), mach: M, lim: st.lim, tat: sa.T * (1 + 0.2 * M * M) - 273.15, sat: sa.T - 273.15,
        });
        lastRec = out.length - 1;
      }
      t += dt;
    }
    void lastRec;
    return { id, sc, rt, run: out, marks, T: sc.T, ev };
  }
  // Zustand zur Zeit t: Zahlen zwischen zwei Proben gemittelt, Modi aus der früheren
  function at(run, t) {
    const i = cl(Math.floor(t / 0.5), 0, run.length - 1), a = run[i], b = run[Math.min(run.length - 1, i + 1)], u = cl(t / 0.5 - i, 0, 1);
    const o = Object.assign({}, a);
    for (const k of ['E', 'N', 'h', 'cas', 'tas', 'M', 'gs', 'bank', 'pitch', 'aoa', 'gam', 'vs', 'thr', 'n1', 'ra', 'xtk', 'toGo', 'along', 'locDots', 'gsDots', 'fdP', 'fdR', 'tat', 'sat', 'mach']) o[k] = a[k] + (b[k] - a[k]) * u;
    for (const k of ['hdg', 'trk']) o[k] = wrap(a[k] + dAng(a[k], b[k]) * u);
    o.t = t; return o;
  }
  // Trend der Geschwindigkeit in 10 s (kt), aus dem Lauf
  function trend(run, t) { const a = at(run, Math.max(0, t - 1)), b = at(run, t); return (b.cas - a.cas) * 10; }

  /* ---------- Fehler der Luftdatensonden: was der ADC daraus rechnet ---------- */
  // fail: 'none' | 'pitot' (Staurohr und Ablauf zu) | 'static' (statische Öffnungen zu) | 'ads' (Rechner aus)
  function sensed(p, fail, pAtFail) {
    const pr = probes(p.h, p.cas);
    if (fail === 'pitot' && pAtFail) return adc(pAtFail.pt, pr.ps, pr.tat);
    if (fail === 'static' && pAtFail) { const a = adc(pr.pt, pAtFail.ps, pr.tat); a.vs = 0; return a; }
    if (fail === 'ads') return null;
    const a = adc(pr.pt, pr.ps, pr.tat); a.vs = p.vs; return a;
  }

  /* ---------- Trägheitsnavigation ---------- */
  const EARTH = 15.041;   // Erddrehung in °/h
  // Ausrichtzeit (min) nach Breite: typisch für ein Laser-IRS; über etwa 78° keine Ausrichtung möglich
  function alignTime(lat) { const a = Math.abs(lat); if (a > 78.25) return Infinity; if (a > 70.2) return 17; if (a > 60) return 12; return 10; }
  // Was die Kreisel am Boden messen: waagrechter Anteil der Erddrehung zeigt nach Norden, senkrechter ergibt die Breite
  const earthRate = lat => ({ hor: EARTH * Math.cos(lat * D2R), ver: EARTH * Math.sin(lat * D2R) });
  // Positionsfehler des IRS (NM) nach Stunden im NAV: Drift wächst, darüber die Schuler-Schwingung (84,4 min)
  function irsError(hours, rate) { rate = rate === undefined ? 1.2 : rate; return Math.max(0, rate * hours + 0.35 * Math.sin(2 * Math.PI * hours * 60 / 84.4)); }
  // Genauigkeit der FMS-Position (ANP, NM) je nach bester Quelle
  const ANP = { gnss: 0.05, dme: 0.25, vor: 1.0, irs: null };
  // Laserkreisel: Sagnac-Effekt. Frequenzunterschied Δf = 4·A·Ω/(λ·L); Lock-in unter etwa 0,1 °/s ohne Rüttelung (Dither)
  function sagnac(rateDegS, o) {
    o = o || {}; const A = o.A || 0.0043, L = o.L || 0.30, lam = 632.8e-9;   // Dreieck mit 10 cm Seite, Helium-Neon-Laser
    const om = rateDegS * D2R, df = 4 * A * om / (lam * L);
    const lock = o.dither ? 0 : 0.1;
    return { df: Math.abs(rateDegS) < lock ? 0 : df, locked: Math.abs(rateDegS) < lock && rateDegS !== 0, perDeg: 4 * A / (lam * L) * D2R };
  }

  /* ---------- Kostenindex: ECON-Geschwindigkeiten (anschaulich, keine Herstellerdaten) ---------- */
  function econ(ci) { const u = 1 - Math.exp(-ci / 45); return { mach: 0.72 + 0.08 * u, clb: Math.round(250 + 40 * u), des: Math.round(255 + 45 * u), fuel: 100 + 9 * u * u + 0.6 * u, time: 100 - 8 * u }; }

  return { FT, KT, NM, D2R, isa, altFromP, qcFromCas, casFromQc, machFromQc, adc, probes, tasFromCas, casFromTas, AC, vStall, thrustMax, ELEV, RWY, LLZ, GSA, gsAlt, WPT, ROUTES, route, vnavPath, todDist, SCN, events, simulate, at, trend, sensed, EARTH, alignTime, earthRate, irsError, ANP, sagnac, econ, wrap, dAng };
})();
if (typeof module !== 'undefined') module.exports = R;
