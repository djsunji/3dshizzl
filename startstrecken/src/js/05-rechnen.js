// Rechnungen ohne Bild: Atmosphäre, Schub, Startlauf mit und ohne Triebwerksausfall, Startabbruch, V1 und Bahnlängen,
// Steigsegmente und Landung. Alles in SI (m, s, N, kg); Fahrt in kt nur für die Anzeige. Auch mit node prüfbar:
//   node -e "const P=require('./startstrecken/src/js/05-rechnen.js'); console.log(P.takeoff(P.defaults()))"
// Flugzeug: Airbus A321neo in der Gewichtsvariante mit 89 t MTOM, zwei LEAP-1A mit je 143 kN (typische, gerundete Lehrwerte,
// keine Herstellerdaten; Widerstand und Schubabfall so gewählt, dass die Lektionen auf der 2200-m-Piste aufgehen).
// Startklappen: Schlüssel 1, 2, 4 = CONF 1+F, CONF 2, CONF 3 (idx = Stufe im Aussenmodell). Regeln nach CS-25.105–.125 und Teil-CAT (CAT.POL.A.205–.235), wie im ATPLReady-Stoff 032.
const PERF = (function () {
  const G = 9.80665, KT = 0.514444, FT = 0.3048, RHO0 = 1.225;
  const AC = {
    S: 122.6, b: 35.8, mtom: 89000, mlm: 79200, oew: 50100,
    T0: 143000,            // Startschub je Triebwerk, Stand, Meereshöhe, bis ISA+15 °C (flat rated)
    lapse: [0.0017, 0.0000045], // Schub fällt mit der Fahrt: 1 − a·V + b·V² (V in kt)
    mct: 0.9,              // maximaler Dauerschub (MCT) im Verhältnis zum Startschub
    k: 0.046,              // induzierter Widerstand CDi = k·CL² (Streckung 10,5, Oswald 0,8)
    clG: 0.62,             // Auftrieb im Rollen (Klappen gesetzt, Rumpf waagrecht)
    mu: 0.02,              // Rollreibung
    vmcg: 109, vmca: 112, vmcl: 113, // Mindestgeschwindigkeiten (kt CAS)
    vmbe: 180,             // grösste Geschwindigkeit, aus der die Bremsen noch anhalten (kt), bei MTOM
    tyre: 195,             // Reifengeschwindigkeit (kt Grund)
    gearDrag: 0.016, oeiDrag: 0.009, // Fahrwerk draussen; Ausfall: Seitenruder, Schieben, stehender Fan
  };
  // Startklappen: CLmax (bezogen auf VSR), CD0 mit eingefahrenem Fahrwerk
  const FLAP = { 1: { cl: 2.22, cd0: 0.036, idx: 2 }, 2: { cl: 2.4, cd0: 0.041, idx: 3 }, 4: { cl: 2.58, cd0: 0.05, idx: 4 } };
  const CLEAN = { cl: 1.45, cd0: 0.020 }, LAND = { cl: 3.15, cd0: 0.090, idx: 6 };
  // Pistenmasse: Startrichtung 27 (in der Rechnung x = 0 am Anfang der Piste)
  const RWY = { len: 2200, w: 45, dt: 250, stop: 200, clear: 300, resa: 240, elev: 1400 };
  const DECL = { tora: 2200, toda: 2500, asda: 2400, lda: 1950 };

  function atm(elevFt, oat) {
    const h = elevFt * FT, Tisa = 288.15 - 0.0065 * h, d = Math.pow(Tisa / 288.15, 5.2559), T = oat + 273.15;
    return { delta: d, sigma: d * 288.15 / T, isaDev: T - Tisa, T };
  }
  // Startschub je Triebwerk bei Fahrt vkt (TAS): flat rated bis ISA+15, darüber ~0,9 % je °C weniger
  function thrust(cond, vkt, mctOn) {
    const a = atm(cond.elev, cond.oat), over = Math.max(0, a.isaDev - 15);
    const t = AC.T0 * Math.pow(a.delta, 0.82) * (1 - 0.009 * over) * (1 - AC.lapse[0] * vkt + AC.lapse[1] * vkt * vkt);
    return (mctOn ? AC.mct : 1) * t;
  }
  const vsr = (m, cl, sigma) => Math.sqrt(2 * m * G / (RHO0 * AC.S * cl)); // EAS in m/s (≈ CAS am Boden)

  function defaults() { return { m: 83000, oat: 15, elev: RWY.elev, wind: 0, slope: 0, wet: false, flap: 1, v1: null, accFt: 1000 }; }

  // Geschwindigkeiten (kt CAS)
  function speeds(c) {
    const F = FLAP[c.flap], vs = vsr(c.m, F.cl) / KT;
    const v2min = Math.max(1.13 * vs, 1.10 * AC.vmca);
    return { vsr: vs, v2: v2min, vmcg: AC.vmcg, vmca: AC.vmca, vmu: vs * 1.04, vmbe: AC.vmbe - (c.m - AC.mtom) / 1000 * -0.8 - Math.max(0, c.oat - 15) * 0.25 - c.elev / 1000 * 1.2 };
  }

  /* ---------- Startlauf: ein Ablauf in Schritten von 0,05 s ----------
     o = { eng: 2 | 'fail', vef (kt CAS), go: true | false (weiter oder abbrechen), vr (kt), screen (ft) }
     Schreibt eine Spur { t, x, h, v (CAS kt), gs (m/s), th (Längsneigung °), gam (°), thr [links, rechts], brk, spd, gear, ev } */
  function run(c, o) {
    const a = atm(c.elev, c.oat), sq = Math.sqrt(a.sigma), F = FLAP[c.flap], m = c.m, W = m * G;
    const wind = c.wind * KT, rho = RHO0 * a.sigma, sl = c.slope / 100; // Wind: + Gegenwind; Neigung: + bergauf
    const dt = 0.05, tr = [], ev = [];
    let t = 0, x = 0, h = 0, tas = 0, gam = 0, th = 0, cl = AC.clG, phase = 'roll', failT = null, stopT = null, rotT = null, lofT = null;
    let thrL = 1, thrR = 1, brk = 0, spd = 0, gearT = null, vMax = 0;
    const cas = () => tas * sq / KT;
    const screen = (o.screen || 35) * FT;
    const aoaV2 = (F.cl / 1.13 / 1.13 - AC.clG) / 0.105, thOf = () => o.thMax || aoaV2 + (failT !== null ? 2.5 : 6.5);
    for (let i = 0; i < 4000; i++) {
      const vkt = tas / KT, vcas = cas();
      // Triebwerksausfall: das linke Triebwerk läuft in rund 1,5 s aus
      if (o.vef && failT === null && phase !== 'stop' && vcas >= o.vef) { failT = t; ev.push({ k: 'fail', t, x, v: vcas }); }
      if (failT !== null) thrL = Math.max(-0.03, 1 - (t - failT) / 1.5);
      // Abbruch: erste Handlung 1 s nach dem Ausfall (bei V1), Schub weg, Bremsen voll, Spoiler nach 1 s mehr
      if (o.go === false && stopT === null && failT !== null && t >= failT + (o.react || 1)) { stopT = t; phase = 'stop'; ev.push({ k: 'v1', t, x, v: vcas }); }
      if (o.go === false && o.vstop && stopT === null && vcas >= o.vstop) { stopT = t; phase = 'stop'; ev.push({ k: 'v1', t, x, v: vcas }); }
      if (phase === 'stop') {
        const u = t - stopT; thrR = Math.max(0, 1 - u / 0.8); if (failT === null) thrL = thrR; brk = Math.min(1, u / 0.6); spd = clampN((u - 1) / 0.8, 0, 1);
      }
      if (phase === 'roll' && o.go !== false && vcas >= o.vr) { phase = 'rot'; rotT = t; ev.push({ k: 'vr', t, x, v: vcas }); }
      if (o.go && failT !== null && !ev.some(e => e.k === 'v1') && t >= failT + 1) ev.push({ k: 'v1', t, x, v: vcas });
      if (!o.vef && o.v1 && !ev.some(e => e.k === 'v1') && vcas >= o.v1) ev.push({ k: 'v1', t, x, v: vcas });
      // Kräfte
      const q = 0.5 * rho * tas * tas, Tn = thrust(c, vkt) * (Math.max(0, thrL) + thrR) + thrust(c, vkt) * Math.min(0, thrL);
      const gearDown = gearT === null || t < gearT + 7, gd = gearDown ? AC.gearDrag : 0;
      const cd0 = (phase === 'stop' ? F.cd0 + 0.03 * spd : F.cd0) + gd + (failT !== null ? AC.oeiDrag : 0);
      if (phase === 'roll' || phase === 'rot' || phase === 'stop') {
        if (phase === 'rot') { th = Math.min(thOf(), (t - rotT) * (o.rate || 3)); cl = Math.min(F.cl, AC.clG + th * 0.105); }
        else { cl = AC.clG * (1 - 0.85 * spd); th = 0; }
        const L = q * AC.S * cl, D = q * AC.S * (cd0 + AC.k * cl * cl), N = Math.max(0, W - L);
        let mu = AC.mu;
        if (phase === 'stop') mu = AC.mu + brk * (c.wet ? Math.max(0.1, 0.24 - 0.0006 * vkt) : 0.42);
        const rev = phase === 'stop' && c.wet && o.rev !== false && vkt > 60 ? 0.3 * AC.T0 * Math.max(0, thrR > 0 ? 0 : 1) * (failT !== null ? 1 : 2) * Math.min(1, (t - stopT - 1.5) / 2) : 0;
        const acc = (Tn - D - mu * N - Math.max(0, rev)) / m - G * sl;
        tas = Math.max(0, tas + acc * dt);
        if (phase === 'rot' && L >= W) { phase = 'air'; lofT = t; ev.push({ k: 'lof', t, x, v: vcas }); gam = 0; }
        if (phase === 'stop' && tas <= 0.05) { tr.push(snap()); ev.push({ k: 'stopped', t, x, v: 0 }); break; }
      } else {
        // In der Luft: Längsneigung bis zur Steigfluglage und halten; Anstellwinkel = Neigung − Bahnwinkel
        const thMax = thOf();
        th = Math.min(thMax, th + (o.rate || 3) * dt);
        const aoa = th - gam / Math.PI * 180;
        cl = Math.min(F.cl, AC.clG + aoa * 0.105);
        const L = q * AC.S * cl, D = q * AC.S * (cd0 + AC.k * cl * cl);
        const dv = (Tn - D) / m - G * Math.sin(gam), dg = (L - W * Math.cos(gam)) / (m * Math.max(tas, 30));
        tas = Math.max(30, tas + dv * dt); gam = Math.max(0, gam + dg * dt);
        if (gearT === null && h > 10 * FT && gam > 0.005) { gearT = t + 2; ev.push({ k: 'gear', t: t + 2, x: 0, v: vcas }); }
        h += tas * Math.sin(gam) * dt;
        if (!ev.some(e => e.k === 'screen') && h >= screen) ev.push({ k: 'screen', t, x, v: vcas, h });
        if (h >= (o.hEnd || screen) && t > (o.tMin || 0)) { tr.push(snap()); break; }
      }
      vMax = Math.max(vMax, vcas);
      const gs = tas * Math.cos(gam) - wind;
      x += gs * dt; t += dt;
      if (i % 2 === 0) tr.push(snap());
    }
    for (const e of ev) if (e.k === 'gear') { const s = at(tr, e.t); e.x = s.x; }
    return { tr, ev, vMax, T: t, dist: x };
    function snap() { return { t, x, h, v: cas(), gs: tas * Math.cos(gam) - wind, th, gam: gam / Math.PI * 180, thr: [Math.max(0, thrL), thrR], brk, spd, gear: gearT === null ? 1 : clampN(1 - (t - gearT) / 7, 0, 1) }; }
  }
  function clampN(v, a, b) { return Math.max(a, Math.min(b, v)); }
  // Spur an der Zeit t (lineare Mitte)
  function at(tr, t) {
    if (!tr.length) return null; if (t <= tr[0].t) return tr[0]; const L = tr[tr.length - 1]; if (t >= L.t) return L;
    let lo = 0, hi = tr.length - 1; while (hi - lo > 1) { const md = (lo + hi) >> 1; if (tr[md].t <= t) lo = md; else hi = md; }
    const A = tr[lo], B = tr[hi], u = (t - A.t) / (B.t - A.t || 1), r = {};
    for (const k in A) r[k] = Array.isArray(A[k]) ? A[k].map((v, i) => v + (B[k][i] - v) * u) : typeof A[k] === 'number' ? A[k] + (B[k] - A[k]) * u : A[k];
    return r;
  }
  const evOf = (R, k) => R.ev.find(e => e.k === k);

  // VR so, dass mit einem Triebwerk V2 bei 35 ft (nass 15 ft) erreicht wird, nicht unter 1,05 VMCA und nicht unter V1
  function findVr(c, sp, v1) {
    let lo = Math.max(1.05 * AC.vmca, sp.v2 - 25), hi = sp.v2 + 2;
    for (let k = 0; k < 18; k++) {
      const vr = (lo + hi) / 2, R = run(c, { vef: Math.min(v1 || vr, vr) - 3, go: true, vr, screen: 35 }), s = evOf(R, 'screen');
      if (s && s.v >= sp.v2) hi = vr; else lo = vr;
    }
    return Math.max(hi, v1 || 0, 1.05 * AC.vmca);
  }

  // Ausfallgeschwindigkeit, damit die Besatzung nach 1 s bei V1 handelt
  function vefFor(c, v1) { const R = run(c, { eng: 2, vstop: v1, go: false, vr: 999 }); const e = evOf(R, 'v1'); const s = at(R.tr, e.t - 1); return s.v; }

  // Bahnlängen für ein V1: weiter mit einem Triebwerk (TOD, TOR), Abbruch (ASD), alle Triebwerke ×1,15
  function distances(c, v1, vr, base) {
    const scr = c.wet ? 15 : 35, vef = vefFor(c, v1);
    const goR = run(c, { vef, go: true, vr, screen: scr });
    const sGo = evOf(goR, 'screen'), lGo = evOf(goR, 'lof');
    const stR = run(c, { vef, go: false, vr });
    const st2 = run(c, { vstop: v1, go: false, vr: 999 }); // alle Triebwerke, Abbruch bei V1
    const v1ms = v1 * KT / Math.sqrt(atm(c.elev, c.oat).sigma) - c.wind * KT;
    const asd = Math.max(stR.dist, st2.dist) + 2 * v1ms; // + 2 s bei V1 (CS 25.109)
    const todOei = sGo ? sGo.x : Infinity, torOei = c.wet ? todOei : (lGo && sGo ? (lGo.x + sGo.x) / 2 : Infinity);
    const B = base || aeo(c, vr);
    return { v1, vef, vr, todOei, torOei, asd, asdOei: stR.dist + 2 * v1ms, asdAeo: st2.dist + 2 * v1ms, tod: Math.max(todOei, B.tod115), tor: Math.max(torOei, B.tor115), goR, stR, st2, B };
  }
  function aeo(c, vr) {
    const R = run(c, { eng: 2, go: true, vr, screen: 35, hEnd: 35 * FT });
    const s = evOf(R, 'screen'), l = evOf(R, 'lof');
    return { R, tod: s.x, tod115: 1.15 * s.x, tor115: 1.15 * (l.x + s.x) / 2, lof: l.x };
  }

  // Ganze Startberechnung: VR, V2, Bereich für V1, ausgeglichenes V1, Grenzen
  function takeoff(c) {
    const sp = speeds(c), vr0 = findVr(c, sp, null), B = aeo(c, vr0);
    const hiV1 = Math.min(vr0, sp.vmbe), loV1 = AC.vmcg;
    const curve = [];
    for (let v = Math.floor(loV1 - 8); v <= Math.ceil(vr0); v += 3) curve.push(distances(c, Math.min(v, vr0), vr0, B));
    // ausgeglichenes V1: TOD (weiter) = ASD (Abbruch)
    let a = loV1 - 10, b = vr0, bal = null;
    for (let k = 0; k < 14; k++) { const md = (a + b) / 2, d = distances(c, md, vr0, B); if (d.todOei > d.asd) a = md; else b = md; }
    bal = (a + b) / 2;
    // erlaubter Bereich: TOD ≤ TODA, TOR ≤ TORA, ASD ≤ ASDA, VMCG ≤ V1 ≤ VR, V1 ≤ VMBE
    const ok = d => d.tod <= DECL.toda && d.tor <= DECL.tora && d.asd <= DECL.asda;
    let rLo = null, rHi = null;
    for (let v = Math.ceil(loV1); v <= Math.floor(hiV1); v += 1) { const d = distances(c, v, vr0, B); if (ok(d)) { if (rLo === null) rLo = v; rHi = v; } }
    const v1Bal = clampN(bal, loV1, hiV1);
    return { sp, vr: vr0, v2: sp.v2, B, curve, balV1: bal, v1Bal, range: rLo === null ? null : [rLo, rHi], loV1, hiV1 };
  }

  /* ---------- Steigflug nach dem Start mit einem Triebwerk: vier Segmente ----------
     Ab dem Ende der Startstrecke (35 ft): 1. Fahrwerk fährt ein (V2), 2. bis zur Beschleunigungshöhe (V2, Startklappen),
     3. waagrecht beschleunigen und Klappen einfahren bis VFTO, 4. Endsegment mit MCT bis 1500 ft. Brutto und netto (−0,8 %). */
  function climb(c, x0, eng) {
    const a = atm(c.elev, c.oat), F = FLAP[c.flap], m = c.m, W = m * G, rho = RHO0 * a.sigma, sq = Math.sqrt(a.sigma);
    const sp = speeds(c), v2 = sp.v2 * KT / sq, vfto = Math.max(1.18 * vsr(m, CLEAN.cl) / KT, sp.v2 + 20) * KT / sq;
    const ne = eng || 1, wind = c.wind * KT;
    const grad = (v, cd0, cl, mct) => { const q = 0.5 * rho * v * v, cL = W / (q * AC.S), D = q * AC.S * (cd0 + AC.k * cL * cL); return (ne * thrust(c, v / KT, mct) - D) / W; };
    const oei = ne === 1 ? AC.oeiDrag : 0;
    const g1 = grad(v2, F.cd0 + AC.gearDrag + oei), g2 = grad(v2, F.cd0 + oei), gF = grad(vfto, CLEAN.cd0 + oei, 0, true);
    const seg = [];
    const accH = c.accFt * FT;
    // 1. Segment: Fahrwerk fährt in rund 9 s ein (ab dem Abheben; ab 35 ft noch etwa 6 s)
    let x = x0, h = 35 * FT;
    const t1 = 6, d1 = (v2 - wind) * t1; seg.push({ k: 1, x0: x, h0: h, x1: x + d1, h1: h + d1 * Math.max(0, g1), g: g1 }); x += d1; h += d1 * Math.max(0, g1);
    const d2 = Math.max(0, (accH - h) / Math.max(g2, 0.002)) * (1 - wind / v2); seg.push({ k: 2, x0: x, h0: h, x1: x + d2, h1: Math.max(h, accH), g: g2 }); x += d2; h = Math.max(h, accH);
    // 3. Segment: waagrecht beschleunigen, mittlere Beschleunigung aus dem Gradienten (dV/dt = g·γ)
    const vm = (v2 + vfto) / 2, g3 = (grad(vm, (F.cd0 + CLEAN.cd0) / 2 + oei)), d3 = (vfto * vfto - v2 * v2) / (2 * G * Math.max(g3, 0.004)) * (1 - wind / vm);
    seg.push({ k: 3, x0: x, h0: h, x1: x + d3, h1: h, g: 0, acc: g3 }); x += d3;
    const hF = Math.max(1500 * FT, h), d4 = (hF - h) / Math.max(gF, 0.002) * (1 - wind / vfto);
    seg.push({ k: 4, x0: x, h0: h, x1: x + d4, h1: hF, g: gF }); x += d4;
    // netto: Gradient −0,8 % (zwei Triebwerke), im waagrechten Teil gleich viel weniger Beschleunigung
    const net = []; let nx = x0, nh = 35 * FT;
    for (const s of seg) {
      if (s.k === 3) { const d = (vfto * vfto - v2 * v2) / (2 * G * Math.max(s.acc - 0.008, 0.002)) * (1 - wind / vm); net.push({ k: 3, x0: nx, h0: nh, x1: nx + d, h1: nh, g: 0 }); nx += d; continue; }
      const gn = s.g - 0.008, dh = s.h1 - s.h0;
      const d = s.k === 1 ? s.x1 - s.x0 : gn > 0 ? dh / gn : 99999;
      net.push({ k: s.k, x0: nx, h0: nh, x1: nx + d, h1: nh + d * Math.max(0, gn) * (s.k === 1 ? 1 : 1), g: gn }); nx += d; nh = s.k === 1 ? nh + d * Math.max(0, gn) : nh + Math.min(dh, d * Math.max(0, gn));
    }
    return { seg, net, g1, g2, gF, v2: v2 / KT * sq, vfto: vfto / KT * sq, min: ne === 1 ? [0, 0.024, 0, 0.012] : null };
  }
  // Höhe einer Bahn (Segmente) an x
  function hAt(segs, x) { for (const s of segs) if (x <= s.x1) return x <= s.x0 ? s.h0 : s.h0 + (s.h1 - s.h0) * (x - s.x0) / (s.x1 - s.x0 || 1); const L = segs[segs.length - 1]; return L.h1 + (x - L.x1) * Math.max(0, L.g); }

  /* ---------- Landung ----------
     Über der Schwelle 50 ft mit VREF, 3° Gleitweg, Abfangen, Aufsetzen, 1 s ausrollen, dann bremsen.
     how: 'demo' (Nachweis: grösste Bremsung von Hand, ohne Umkehrschub) | 'line' (Alltag: Autobremse mittel, Umkehrschub) */
  function landing(c, how) {
    const a = atm(c.elev, c.oat), sq = Math.sqrt(a.sigma), m = c.m, W = m * G, rho = RHO0 * a.sigma, wind = c.wind * KT, sl = c.slope / 100;
    const vs0 = vsr(m, LAND.cl) / KT, vref = Math.max(1.23 * vs0, AC.vmcl);
    const tr = [], ev = [], dt = 0.05;
    let x = -50 * FT / Math.tan(3 * Math.PI / 180) * 0 , h = 50 * FT, tas = vref * KT / sq, gam = -3 * Math.PI / 180, t = 0, phase = 'air', th = 2.5, tdT = null, brk = 0, spd = 0, rev = 0;
    x = 0; // Schwelle bei x = 0 (Pistenrahmen: an der versetzten Schwelle)
    ev.push({ k: 'thr', t: 0, x: 0, v: vref });
    for (let i = 0; i < 4000; i++) {
      const vkt = tas / KT, q = 0.5 * rho * tas * tas;
      if (phase === 'air') {
        // Abfangen ab 30 ft: Sinkflug geht weich gegen 2 ft/s, Fahrt nimmt ab
        const vz0 = tas * Math.sin(gam), vz = h > 30 * FT ? vz0 : -(0.9 + (h / (30 * FT)) * (Math.abs(vz0) - 0.9));
        if (h <= 30 * FT && !ev.some(e => e.k === 'flare')) ev.push({ k: 'flare', t, x, v: vkt * sq });
        h = Math.max(0, h + vz * dt); tas -= (h > 30 * FT ? 0.15 : 0.9) * dt; th = h > 30 * FT ? 2.5 : 2.5 + (1 - h / (30 * FT)) * 3.5;
        if (h <= 0.01) { phase = 'gnd'; tdT = t; ev.push({ k: 'td', t, x, v: vkt * sq }); }
      } else {
        const u = t - tdT; spd = clampN(u / 0.8, 0, 1); th = Math.max(0, 6 - u * 2.2);
        brk = how === 'demo' ? clampN((u - 1) / 0.5, 0, 1) : clampN((u - 1.5) / 1.5, 0, 1);
        rev = how === 'line' && vkt > 60 ? clampN((u - 1.5) / 2, 0, 1) : how === 'line' ? Math.max(0, rev - dt) : 0;
        const cl = 0.25 * (1 - spd) + 0.05, L = q * AC.S * cl, D = q * AC.S * (LAND.cd0 + 0.04 * spd + AC.k * cl * cl), N = Math.max(0, W - L);
        const muB = c.wet ? Math.max(0.1, 0.24 - 0.0006 * vkt) : 0.42;
        const dec = how === 'demo' ? (AC.mu + brk * muB) * N + D : Math.min((AC.mu + brk * muB) * N + D, D + AC.mu * N + brk * 0.17 * W) + rev * 0.3 * AC.T0 * 2;
        tas = Math.max(0, tas - (dec / m + G * sl) * dt);
        if (tas <= 0.05) { tr.push(snap()); ev.push({ k: 'stopped', t, x, v: 0 }); break; }
      }
      x += (tas * Math.cos(gam) - wind) * dt; t += dt;
      if (i % 2 === 0) tr.push(snap());
    }
    const d = x, req = d / 0.6, reqW = req * 1.15;
    return { tr, ev, vref, vs0, dist: d, air: evOf({ ev }, 'td').x, req, reqWet: reqW, T: t };
    function snap() { return { t, x, h, v: tas * sq / KT, gs: tas - wind, th, gam: phase === 'air' && h > 30 * FT ? -3 : 0, brk, spd, rev, gear: 1, thr: [0, 0] }; }
  }

  return { G, KT, FT, AC, FLAP, CLEAN, LAND, RWY, DECL, atm, thrust, speeds, run, at, evOf, findVr, vefFor, distances, aeo, takeoff, climb, hAt, landing, defaults };
})();
if (typeof module !== 'undefined') module.exports = PERF;
