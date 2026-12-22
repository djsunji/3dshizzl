// Rechnungen für Reduced Thrust & Take-off Optimisation (032), ohne Bild: im Browser und mit node (pruefen.js) nutzbar.
// A321neo mit gerundeten Lehrwerten (keine Herstellerdaten): Startschub nach Temperatur (flat rated), Zapfluft und Derate, Startlauf
// nach Fahrt integriert (Tabellen in kt), Startabbruch, Steiggradienten, Hindernis, Bremsenergie und Reifen. Daraus je Grenze die grösste
// Startmasse (RTOM), die grösste angenommene Temperatur (Flex) und die beste Wahl von Klappen, Zapfluft und V2/VSR.
// Regeln: CS 25.105–25.121, CAT.POL.A.205/210, AMC 25-13. Einheiten innen SI, Fahrt in kt CAS, Masse in kg, Hindernishöhe in ft.
const RT = (() => {
  const G = 9.80665, KT = 0.514444, FT = 0.3048, RHO0 = 1.225;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const AC = {
    S: 122.6, mtom: 89000, oew: 50100, T0: 143000,
    lapse: [0.0017, 0.0000045],              // Schub fällt mit der Fahrt
    slope: 0.009, dTref: 15,                 // über ISA + 15 °C (TREF) 0,9 % Schub je °C weniger
    mct: 0.9, k: 0.042, clG: 0.62, mu: 0.02,
    vmcg: 109, vmca: 112, vmbe: 176, tyre: 195, gear: 0.016, oei: 0.007,
    maxRed: 0.40,                            // Flex: höchstens 40 % weniger (AMC 25-13), FAA AC 25-13: 25 %
  };
  // Startklappen: Auftrieb (auf VSR bezogen), Nullwiderstand ohne Fahrwerk, Stufe im 3D-Modell
  const FLAP = { 1: { n: '1+F', cl: 2.22, cd0: 0.034, idx: 2 }, 2: { n: '2', cl: 2.42, cd0: 0.0420, idx: 3 }, 3: { n: '3', cl: 2.62, cd0: 0.0510, idx: 4 } };
  const CLEAN = { cl: 1.45, cd0: 0.020 };
  // Piste 27: ganze Länge oder ab der Einmündung B oder C (700 und 1150 m nach dem Anfang). Freifläche (clearway) 200 m, kein Stopway
  const RWY = { len: 2800, w: 45, clear: 200, elev: 1400, B: 700, C: 1150 };
  const OBX = 6500;                          // Hindernis: Mast 6,5 km nach dem Anfang der Piste
  const startX = c => RWY[c.pos] || 0;
  const decl = c => { const t = RWY.len - startX(c); return { tora: t, asda: t, toda: t + RWY.clear }; };
  // Zapfluft (Anteil des Startschubs)
  const BLEED = { packs: 0.025, eai: 0.012, wai: 0.030 };
  const bleedK = c => 1 - (c.packs ? BLEED.packs : 0) - (c.ai > 0 ? BLEED.eai : 0) - (c.ai > 1 ? BLEED.wai : 0);
  const SFC = { dry: { n: 'Dry', brk: 0.40, roll: 0, rev: 0, scr: 35 }, wet: { n: 'Wet', brk: 0.235, roll: 0, rev: 1, scr: 15 }, snow: { n: 'Snow', brk: 0.085, roll: 0.006, rev: 1, scr: 15 } };

  const defaults = () => ({ m: 72000, oat: 15, qnh: 1013, wind: 0, pos: 'A', sfc: 'dry', flap: 2, ratio: 1.13, packs: true, ai: 0, der: 0, ob: 200 });
  const elevP = c => RWY.elev + (1013.25 - c.qnh) * 27.3;                                  // Druckhöhe des Platzes
  function atm(c, T) { const h = elevP(c) * FT, Ti = 288.15 - 0.0065 * h, d = Math.pow(Ti / 288.15, 5.2559); return { d, s: d * 288.15 / (T + 273.15), dev: T + 273.15 - Ti }; }
  const tref = c => 15 - 0.0065 * elevP(c) * FT + AC.dTref;
  // Startschub je Triebwerk ohne Fahrt bei Temperatur T; frac = Anteil des vollen (ungedrosselten) Startschubs bei OAT
  function rated(c, T) { const a = atm(c, T); return AC.T0 * Math.pow(a.d, 0.82) * (1 - AC.slope * Math.max(0, a.dev - AC.dTref)) * (1 - c.der / 100) * bleedK(c); }
  const lapse = v => 1 - AC.lapse[0] * v + AC.lapse[1] * v * v;
  const reduction = (c, T) => 1 - rated(c, Math.max(T, c.oat)) / rated(c, c.oat);
  // grösste erlaubte angenommene Temperatur (TMAXFLEX): 40 % weniger als der volle Schub bei OAT
  function tmax(c, lim) { lim = lim || AC.maxRed; let a = c.oat, b = 110; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (reduction(c, m) > lim) b = m; else a = m; } return Math.floor(a); }
  const vsr = (m, cl) => Math.sqrt(2 * m * G / (RHO0 * AC.S * cl)) / KT;
  // Kleinste Fahrten für Seitenruder: sie gehören zum grössten Schub, den man wählen könnte. Flex: voller Schub. Derate: gedrosselter Schub
  function vmc(c) { const f = Math.sqrt(rated(c, c.oat) / AC.T0); return { g: AC.vmcg * f, a: AC.vmca * f }; }
  function speeds(c, m) { const F = FLAP[c.flap], vs = vsr(m, F.cl), q = vmc(c), v2 = Math.max(c.ratio * vs, 1.10 * q.a); return { vs, v2, vr: Math.max(v2 - 4, 1.05 * q.a), vmcg: q.g, vmca: q.a }; }

  /* ---------- Startlauf in Tabellen über der Fahrt (1 kt) ---------- */
  // Tt: Temperatur, nach der der Schub gesetzt ist (Flex). Ta: Temperatur der Luft. Beide gleich = Rechnung nach Tabelle.
  function roll(c, m, Tt, Ta, fr) {
    const a = atm(c, Ta), sq = Math.sqrt(a.s), rho = RHO0 * a.s, F = FLAP[c.flap], W = m * G, s = SFC[c.sfc], th = rated(c, Tt) * (fr || 1), w = c.wind * KT, N = 176;
    const X = { A: [0], O: [0], S: [0] }, Tm = { A: [0], O: [0], S: [0] }, acc = { A: [], O: [], S: [] };
    for (let i = 0; i < N; i++) {
      const v = i + 0.5, tas = v * KT / sq, q = 0.5 * rho * tas * tas, L = q * AC.S * AC.clG, D = q * AC.S * (F.cd0 + AC.gear + AC.k * AC.clG * AC.clG), t = th * lapse(tas / KT), mu = AC.mu + s.roll;
      const aA = (2 * t - D - mu * Math.max(0, W - L)) / m, aO = (t - D - q * AC.S * AC.oei - mu * Math.max(0, W - L)) / m;
      // Bremsen: Spoiler draussen, Auftrieb fast weg; Umkehrschub (ein Triebwerk) nur auf nasser und verschneiter Piste gerechnet
      const Ls = L * 0.15, muB = s.brk - (c.sfc === 'wet' ? 0.0006 * v : 0), rv = s.rev && v > 60 ? 0.22 * AC.T0 : 0;
      const aS = (q * AC.S * (F.cd0 + AC.gear + 0.05) + (AC.mu + muB) * Math.max(0, W - Ls) + rv) / m;
      const dv = KT / sq;
      for (const [k, ac] of [['A', aA], ['O', aO], ['S', aS]]) { const dt = dv / Math.max(ac, 0.02); acc[k].push(ac); Tm[k].push(Tm[k][i] + dt); X[k].push(X[k][i] + Math.max(0, tas - w) * dt); }
    }
    const at = (A, v) => { const u = clamp(v, 0, N - 0.001), i = Math.floor(u); return A[i] + (A[i + 1] - A[i]) * (u - i); };
    const g = v => v * KT / sq - w;                                          // Fahrt über Grund (m/s)
    return { X, Tm, acc, at, sq, g, rho, a: (k, v) => acc[k][clamp(Math.floor(v), 0, N - 1)] * sq / KT };
  }
  // Steiggradient (brutto) mit n Triebwerken
  // ge: Bodeneffekt, bis 35 ft fällt der induzierte Widerstand um rund 40 %
  function grad(c, m, Tt, Ta, n, v, o) {
    o = o || {}; const a = atm(c, Ta), F = o.clean ? CLEAN : FLAP[c.flap], q = 0.5 * RHO0 * (v * KT) * (v * KT), cl = m * G / (q * AC.S), cd = F.cd0 + (o.gear ? AC.gear : 0) + (n < 2 ? AC.oei : 0) + AC.k * (o.ge ? 0.6 : 1) * cl * cl;
    return (n * rated(c, Tt) * (o.fr || 1) * lapse(v / Math.sqrt(a.s)) * (o.mct ? AC.mct : 1) - q * AC.S * cd) / (m * G);
  }
  // Luftstrecke: Drehen (2,5 s), Übergang in den Steigwinkel (3 s), Steigen bis zur Höhe scr (ft)
  const ROT = 2.5, TRN = 3;
  function airborne(gs, gam, scr) { const h = scr * FT, vz = gs * Math.max(gam, 0.002), h3 = vz * TRN / 2; const t = h <= h3 ? Math.sqrt(2 * h * TRN / vz) : TRN + (h - h3) / vz; return { t, x: t * gs }; }

  // Alle Strecken bei Masse m: v1 = null sucht den erlaubten Bereich
  function field(c, m, Tt, Ta, sp) {
    const R = roll(c, m, Tt, Ta), s = SFC[c.sfc], { vr, v2 } = sp, { at, X, g } = R;
    const g1 = Math.max(0.001, grad(c, m, Tt, Ta, 1, v2, { gear: 1, ge: 1 })), gA = Math.max(0.001, grad(c, m, Tt, Ta, 2, v2 + 10, { gear: 1, ge: 1 }));
    const lofA = at(X.A, vr) + g(vr + R.a('A', vr) * ROT / 2) * ROT, sA = airborne(g(v2 + 8), gA, 35), aeo = { lof: lofA, vlof: vr + R.a('A', vr) * ROT, scr: lofA + sA.x };
    const vlofO = Math.min(v2, vr + R.a('O', vr) * ROT), airO = airborne(g(v2), g1, s.scr);
    // VEF 1 s vor V1; in dieser Sekunde läuft das Triebwerk aus
    const ef = v1 => v1 - 0.5 * (R.a('A', v1) + R.a('O', v1));
    const go = v1 => { const vef = ef(v1), x1 = at(X.A, vef) + g((vef + v1) / 2), xr = x1 + at(X.O, vr) - at(X.O, v1), lof = xr + g((vr + vlofO) / 2) * ROT, scr = lof + airO.x; return { vef, x1, xr, lof, scr, tod: scr, tor: s.scr === 15 ? scr : (lof + scr) / 2 }; };
    const stop = v1 => { const vef = ef(v1), x1 = at(X.A, vef) + g((vef + v1) / 2), xA = at(X.A, v1); return Math.max(x1, xA) + g(v1) * (2 + 0.9) + at(X.S, v1); };   // + 2 s (CS 25.109) + 0,9 s bis die Bremsen greifen
    return { R, go, stop, aeo, g1, gA, tod115: 1.15 * aeo.scr, tor115: 1.15 * (aeo.lof + aeo.scr) / 2, vlofO, vlofA: aeo.vlof };
  }
  const vmbe = (c, m) => AC.vmbe * Math.sqrt(AC.mtom / m) * Math.sqrt(atm(c, c.oat).s) * (1 - 0.001 * Math.max(0, c.oat - 15)) + c.wind * 0.5;
  // Erlaubter V1-Bereich auf der Piste
  function v1range(c, m, Tt, Ta, sp, D) {
    D = D || field(c, m, Tt, Ta, sp); const d = decl(c), lo0 = Math.min(sp.vmcg + R1(D, sp), sp.vr), hi0 = Math.min(sp.vr, vmbe(c, m));
    if (hi0 < lo0) return { D, lo: lo0, hi: hi0, ok: false, why: 'brake' };
    if (D.tod115 > d.toda || D.tor115 > d.tora) return { D, lo: lo0, hi: lo0, ok: false, why: 'aeo' };
    let hi = lo0; if (D.stop(lo0) > d.asda) return { D, lo: lo0, hi: lo0, ok: false, why: 'stop' };
    if (D.stop(hi0) <= d.asda) hi = hi0; else { let a = lo0, b = hi0; for (let i = 0; i < 14; i++) { const q = (a + b) / 2; if (D.stop(q) <= d.asda) a = q; else b = q; } hi = a; }
    const okGo = v => { const q = D.go(v); return q.tod <= d.toda && q.tor <= d.tora; };
    if (!okGo(hi)) return { D, lo: hi, hi, ok: false, why: 'go' };
    let lo = lo0; if (!okGo(lo0)) { let a = lo0, b = hi; for (let i = 0; i < 14; i++) { const q = (a + b) / 2; if (okGo(q)) b = q; else a = q; } lo = b; }
    return { D, lo, hi, ok: true };
  }
  const R1 = (D, sp) => 0.5 * (D.R.a('A', sp.vmcg) + D.R.a('O', sp.vmcg));   // V1 liegt mindestens 1 s über VMCG (VEF ≥ VMCG)
  // Netto-Bahn über dem Mast: ab dem Ende der Startstrecke in 35 ft, 0,8 % weniger als brutto
  function obstacle(c, m, Tt, Ta, sp, D, v1) {
    const w = (sp.v2 * KT / D.R.sq - c.wind * KT) / (sp.v2 * KT / D.R.sq), g1 = Math.max(0, D.g1 - 0.008) / w, g2 = Math.max(-0.02, grad(c, m, Tt, Ta, 1, sp.v2) - 0.008) / w;
    const x0 = startX(c) + D.go(v1).scr, d1 = Math.min(500, OBX - x0), d2 = Math.max(0, OBX - x0 - d1), net = SFC[c.sfc].scr + (g1 * d1 + g2 * d2) / FT;
    return { net, need: c.ob + 35, x0, d1, g1, g2, gross: SFC[c.sfc].scr + ((g1 * w + 0.008) * d1 + (g2 * w + 0.008) * d2) / w / FT };
  }

  /* ---------- Grenzen ---------- */
  const LIM = [
    { k: 'field', n: 'Runway', s: 'TODA, TORA, ASDA' }, { k: 'climb', n: 'Climb', s: '2nd segment 2.4 %' }, { k: 'obst', n: 'Obstacle', s: 'net path + 35 ft' },
    { k: 'brake', n: 'Brakes', s: 'V1 ≤ VMBE' }, { k: 'tyre', n: 'Tyres', s: 'VLOF ≤ 195 kt GS' }, { k: 'struct', n: 'Structure', s: 'MTOM' }];
  // Ein Zustand geprüft: Schub nach Tt, Luft nach Ta (Rechnung: beide gleich)
  function check(c, m, Tt, Ta, only) {
    const sp = speeds(c, m), o = {}, w = k => !only || only === k;
    let V = null; if (w('field') || w('obst') || w('brake')) V = v1range(c, m, Tt, Ta, sp);
    if (w('field')) o.field = V.ok || V.why === 'brake';
    if (w('climb')) { const g1 = grad(c, m, Tt, Ta, 1, sp.v2, { gear: 1 }), g2 = grad(c, m, Tt, Ta, 1, sp.v2), gf = grad(c, m, Tt, Ta, 1, Math.max(1.18 * vsr(m, CLEAN.cl), sp.v2), { clean: 1, mct: 1 }); o.climb = g1 > 0 && g2 >= 0.024 && gf >= 0.012; }
    if (w('obst')) { const q = obstacle(c, m, Tt, Ta, sp, V.D, clamp((V.lo + V.hi) / 2, sp.vmcg, sp.vr)); o.obst = q.net >= q.need; }
    if (w('brake')) o.brake = vmbe(c, m) >= Math.min(sp.vr, Math.max(V.lo, sp.vmcg));
    if (w('tyre')) { const D = V ? V.D : field(c, m, Tt, Ta, sp); o.tyre = D.R.g(D.vlofA) / KT <= AC.tyre; }
    if (w('struct')) o.struct = m <= AC.mtom;
    o.ok = Object.values(o).every(Boolean); return o;
  }
  const M0 = 52000, M1 = 125000;
  function bis(f, a, b, n) { if (!f(a)) return null; if (f(b)) return b; for (let i = 0; i < (n || 13); i++) { const q = (a + b) / 2; if (f(q)) a = q; else b = q; } return a; }
  // Grösste Masse je Grenze bei Temperatur T
  function limits(c, T) { T = T === undefined ? c.oat : T; const o = {}; for (const l of LIM) o[l.k] = l.k === 'struct' ? AC.mtom : bis(m => check(c, m, T, T, l.k)[l.k], M0, M1) || 0; let mn = 1e9, k = ''; for (const l of LIM) if (o[l.k] < mn) { mn = o[l.k]; k = l.k; } return { by: o, rtom: mn, first: k }; }
  const rtom = (c, T) => bis(m => check(c, m, T, T).ok, M0, AC.mtom) || 0;
  // Flex erlaubt? (Regeln nach AMC 25-13 und Betriebshandbuch)
  function flexBan(c) { return c.sfc === 'snow' ? 'contaminated runway' : c.skid ? 'anti-skid inoperative' : c.shear ? 'windshear reported' : ''; }
  // Grösste angenommene Temperatur für die wirkliche Masse; T <= OAT oder TREF heisst voller Schub
  function flex(c, m) {
    m = m || c.m; const tr = tref(c), hi = tmax(c), full = check(c, m, c.oat, c.oat);
    if (!full.ok) return { ok: false, T: null, bad: Object.keys(full).filter(k => k !== 'ok' && !full[k]) };
    const b = bis(T => check(c, m, T, T).ok, c.oat, hi, 11), T = Math.floor(b + 1e-6), ban = flexBan(c), use = !ban && T > Math.max(tr, c.oat);
    let next = null; if (b < hi) { const q = check(c, m, b + 1.2, b + 1.2); next = Object.keys(q).filter(k => k !== 'ok' && !q[k])[0] || 'field'; } else next = 'cap';
    return { ok: true, T, use, ban, tr, hi, by: next, red: use ? reduction(c, T) : 0 };
  }
  // Startdaten für die Anzeige und den Flug: T = gesetzter Schub, Rechnung mit T als Lufttemperatur
  function plan(c, Tset) {
    const f = flex(c), T = Tset === undefined ? (f.use ? f.T : c.oat) : Tset, sp = speeds(c, c.m), V = v1range(c, c.m, T, T, sp), d = decl(c), v1 = V.ok ? pickV1(V) : clamp(V.hi, sp.vmcg, sp.vr);
    const q = V.D.go(v1), ob = obstacle(c, c.m, T, T, sp, V.D, v1);
    return { c, T, f, sp, v1, V, vr: sp.vr, v2: sp.v2, d, need: { tod: Math.max(q.tod, V.D.tod115), tor: Math.max(q.tor, V.D.tor115), asd: V.D.stop(v1) }, go: q, D: V.D, ob, g2: grad(c, c.m, T, T, 1, sp.v2), ok: check(c, c.m, T, T) };
  }
  // V1 im erlaubten Bereich: möglichst dort, wo Weiterflug und Abbruch gleich viel Reserve haben
  function pickV1(V) { let a = V.lo, b = V.hi; for (let i = 0; i < 12; i++) { const q = (a + b) / 2; if (V.D.go(q).tod - RWY.clear > V.D.stop(q)) a = q; else b = q; } return (a + b) / 2; }
  // Beste Einstellung: Klappen und V2/VSR (und Zapfluft, wenn frei) für die grösste Flex-Temperatur oder die grösste Masse
  const RAT = [1.13, 1.16, 1.19, 1.22, 1.25, 1.28, 1.31, 1.34];
  function optimise(c, goal) {
    let best = null; const all = [];
    for (const fl of [1, 2, 3]) { let b = null; for (const r of RAT) { const q = Object.assign({}, c, { flap: fl, ratio: r }); const v = goal === 'mass' ? rtom(q, q.oat) : (() => { const f = flex(q); return f.ok ? f.T : -99; })(); if (!b || v > b.v + (goal === 'mass' ? 60 : 0.4)) b = { flap: fl, ratio: r, v }; } all.push(b); if (!best || b.v > best.v) best = b; }
    return { best, all };
  }

  /* ---------- Der Flug als Spur ---------- */
  // o: { Tt gesetzter Schub, Ta Luft, fail: 'none' | 'go' | 'stop', v1, fr: zusätzlicher Schubfaktor (falsche Eingabe), toga: Zeit ab der voller Schub gesetzt wird }
  function flight(c, o) {
    const m = c.m, Tt = o.Tt, Ta = o.Ta === undefined ? c.oat : o.Ta, sp = o.sp || speeds(c, m), fr = o.fr || 1, R0 = roll(c, m, Tt, Ta, fr), RF = o.togaV ? roll(c, m, Ta, Ta) : null, tr = [], ev = [], x0 = startX(c);
    const v1 = o.v1 || sp.vr - 4, dt = 0.1, s = SFC[c.sfc]; let t = 0, x = x0, h = 0, v = 0, ph = 'roll', gam = 0, th = 0, tf = null, ts = null, tr0 = null, tl = null, tg = null, gear = 1, brk = 0, toga = 0, x1s = null;
    const vef = o.fail === 'go' || o.fail === 'stop' ? v1 - 0.5 * (R0.a('A', v1) + R0.a('O', v1)) : 1e9, E = (k) => ev.push({ k, t, x, h, v });
    const N = clamp(rated(c, Tt) * fr / rated(Object.assign({}, c, { der: 0 }), c.oat), 0, 1);
    while (t < (o.tEnd || 140) && x < (o.xEnd || 9500)) {
      if (tf === null && v >= vef) { tf = t; E('fail'); }
      const el = tf === null ? 1 : Math.max(0, 1 - (t - tf) / 1.0);                           // linkes Triebwerk
      if (RF && !toga && v >= o.togaV) { toga = t; E('toga'); }
      const R = toga && t > toga + 1.5 ? RF : R0, lev = toga ? clamp(N + (1 - N) * (t - toga) / 3, N, 1) : N;
      tr.push({ t, x, h, v, gam: Math.atan(gam) * 180 / Math.PI, th, gear, brk, eng: [ph === 'stop' ? 0.05 : lev * el + 0.05 * (1 - el), ph === 'stop' ? (s.rev && v > 40 ? 0.35 : 0.05) : lev], lev: ph === 'stop' ? 0 : lev, gs: Math.max(0, R.g(v)), rev: ph === 'stop' && s.rev && v > 40 ? 1 : 0 });
      const spool = clamp((t + 1.2) / 5, 0.25, 1);
      if (ph === 'roll') {
        if (!ev.some(e => e.k === 'v1') && v >= v1) { E('v1'); if (o.fail === 'stop') { ph = 'stop'; ts = t; } }
        if (ph === 'roll') { const a = (el * R.a('A', v) + (1 - el) * R.a('O', v)) * spool; v += a * dt; if (v >= sp.vr) { ph = 'rot'; tr0 = t; E('vr'); } }
      } else if (ph === 'rot') {
        v += (tf === null ? R.a('A', v) : R.a('O', v)) * dt * 0.9; th = Math.min(9.5, (t - tr0) * 3.6); if (t - tr0 >= ROT) { ph = 'air'; tl = t; E('lof'); }
      } else if (ph === 'stop') {
        const u = t - ts; brk = clamp(u / 0.9, 0, 1); v = Math.max(0, v - R.a('S', v) * dt * brk * brk); if (v <= 0.3) { v = 0; x = x; tr.push(Object.assign({}, tr[tr.length - 1], { v: 0, gs: 0, x })); E('stopped'); break; }
      } else {
        const vt = sp.v2 + (tf === null ? 10 : 0), o1 = { gear: gear > 0.3 ? 1 : 0, fr: toga ? 1 : fr, ge: h < 35 * FT ? 1 : 0 }, gT = Tt && !toga ? Tt : Ta, gG = grad(c, m, gT, Ta, 1, v, o1), g2 = grad(c, m, gT, Ta, 2, v, o1);
        const ex = lerp(gG, g2, el), a = clamp((vt - v) * 0.5, -0.8, Math.max(0.2, ex * G / KT * 0.35)); v += a * dt; const gt = Math.max(0.004, ex - a * KT / G); gam = h < 12 ? Math.min(gt, 0.2) * clamp((t - tl + dt / 2) / TRN, 0, 1) : gam + (Math.min(gt, 0.2) - gam) * Math.min(1, dt);
        th += (Math.atan(gam) * 180 / Math.PI + 7.6 - th) * dt * 0.8;
        if (h > 12 && tg === null) { tg = t + 0.3; E('gear'); } if (tg !== null) gear = clamp(1 - (t - tg) / 6, 0, 1);
      }
      const h0 = h; x += Math.max(0, R.g(v)) * dt * (ph === 'air' ? Math.cos(Math.atan(gam)) : 1); if (ph === 'air') h += R.g(v) * gam * dt; t += dt;
      if (h0 < 35 * FT && h >= 35 * FT) E('scr');
      if (x > OBX && !ev.some(e => e.k === 'mast')) E('mast');
    }
    return { tr, ev, T: tr[tr.length - 1].t, sp, v1, N };
  }
  function at(tr, t) { let a = 0, b = tr.length - 1; if (t <= tr[0].t) return tr[0]; if (t >= tr[b].t) return tr[b]; while (b - a > 1) { const q = (a + b) >> 1; if (tr[q].t <= t) a = q; else b = q; }
    const p = tr[a], q = tr[b], u = (t - p.t) / (q.t - p.t || 1), o = {}; for (const k in p) o[k] = Array.isArray(p[k]) ? p[k].map((z, i) => lerp(z, q[k][i], u)) : lerp(p[k], q[k], u); return o; }
  const evOf = (F, k) => F.ev.find(e => e.k === k);

  /* ---------- Triebwerk: N1 und EGT aus Schubanteil und Lufttemperatur (Lehrwerte, Form nach der Ähnlichkeit) ---------- */
  function engine(fr, oat) { const q = (oat + 273.15) / 288.15; return { n1: 95.5 * Math.pow(clamp(fr, 0.03, 1), 0.42) * Math.pow(q, 0.5) / Math.pow(1.05, 0.5), egt: 1195 * (0.52 + 0.48 * clamp(fr, 0.03, 1)) * Math.pow(q, 0.95) - 273 }; }
  const EGTMAX = 1060;

  return { G, KT, FT, AC, FLAP, RWY, OBX, SFC, LIM, BLEED, EGTMAX, RAT, defaults, elevP, atm, tref, tmax, rated, reduction, vsr, vmc, vmbe, speeds, decl, startX, field, v1range, grad, obstacle, check, limits, rtom, flex, flexBan, plan, optimise, flight, at, evOf, engine, clamp };
})();
if (typeof module !== 'undefined') module.exports = RT;
