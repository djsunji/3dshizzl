// Rechnungen für Contaminated Runways & Braking (032/070), ohne Bild: im Browser und mit node (pruefen.js) nutzbar.
// Pistenzustand je Drittel, Pistenzustandscode (RWYCC) nach der Matrix des Global Reporting Format (ICAO Doc 9981, EASA),
// Pistenzustandsbericht (RCR wie im SNOWTAM), Bremsreibung, Aquaplaning (9·√p, 7.7·√p), Landung mit Autobrake und Umkehrschub,
// Seitenwind und Landestrecken (Abflug: ÷ 0.6, × 1.15; bei Ankunft: + 15 %), dazu der Startlauf auf kontaminierter Piste.
// Einheiten innen SI (m, s, kg, N); Geschwindigkeiten nach aussen in kt.
const RC = (() => {
  const G = 9.80665, KT = 0.514444, FT = 0.3048;
  // Piste 27/09: 2'800 m, keine versetzte Schwelle, kein Stopway (LDA = TORA = ASDA)
  const RWY = { len: 2800, w: 45, dt: 0, stop: 0, clear: 0, resa: 240, elev: 1400 };
  const DECL = { tora: 2800, toda: 2800, asda: 2800, lda: 2800 };
  // A321neo, gerundete Lehrwerte
  const AC = { name: 'A321neo', mlm: 79200, mtom: 89000, S: 122.6, psi: 200, cdL: 0.105, cdT: 0.045, thr0: 2 * 128000, vrefK: 137, mRef: 73500 };

  /* ---------- Beläge und die Matrix des Global Reporting Format ---------- */
  // dp: Tiefe wird gemeldet; c: Belag zählt als Kontamination (mehr als 25 % der Fläche → kontaminierte Piste)
  const CONT = {
    dry:       { n: 'Dry', r: 'DRY', dp: 0, c: 0 },
    wet:       { n: 'Wet (up to 3 mm water)', r: 'WET', dp: 0, c: 0 },
    slip:      { n: 'Slippery wet', r: 'SLIPPERY WET', dp: 0, c: 0 },
    frost:     { n: 'Frost', r: 'FROST', dp: 0, c: 1 },
    water:     { n: 'Standing water', r: 'STANDING WATER', dp: 1, c: 1 },
    slush:     { n: 'Slush', r: 'SLUSH', dp: 1, c: 1 },
    wetsnow:   { n: 'Wet snow', r: 'WET SNOW', dp: 1, c: 1 },
    drysnow:   { n: 'Dry snow', r: 'DRY SNOW', dp: 1, c: 1 },
    compact:   { n: 'Compacted snow', r: 'COMPACTED SNOW', dp: 0, c: 1 },
    snowcomp:  { n: 'Dry snow on compacted snow', r: 'DRY SNOW ON TOP OF COMPACTED SNOW', dp: 1, c: 1 },
    ice:       { n: 'Ice', r: 'ICE', dp: 0, c: 1 },
    wetice:    { n: 'Wet ice', r: 'WET ICE', dp: 0, c: 1 },
    watercomp: { n: 'Water on compacted snow', r: 'WATER ON TOP OF COMPACTED SNOW', dp: 0, c: 1 },
    snowice:   { n: 'Dry snow on ice', r: 'DRY SNOW ON TOP OF ICE', dp: 1, c: 1 },
  };
  // RWYCC eines Belags (Tiefe in mm, Temperatur in °C)
  function code(k, d, oat) {
    d = d || 0;
    switch (k) {
      case 'dry': return 6;
      case 'wet': case 'frost': return 5;
      case 'water': case 'slush': return d > 3 ? 2 : 5;
      case 'wetsnow': case 'drysnow': return d > 3 ? 3 : 5;
      case 'compact': return oat <= -15 ? 4 : 3;
      case 'slip': case 'snowcomp': return 3;
      case 'ice': return 1;
      default: return 0; // wetice, watercomp, snowice
    }
  }
  const BA = ['LESS THAN POOR', 'POOR', 'MEDIUM TO POOR', 'MEDIUM', 'GOOD TO MEDIUM', 'GOOD', '—'];
  const CODE_C = ['#7a1f2b', '#c42d3d', '#e0631f', '#e8a10c', '#9cbf1f', '#16a34a', '#1d6fe0'];
  // gemeldete Bedeckung: unter 10 % keine Meldung (Drittel gilt als RWYCC 6), sonst 25/50/75/100
  const covRep = p => p < 10 ? 0 : p <= 25 ? 25 : p <= 50 ? 50 : p <= 75 ? 75 : 100;
  // Ein Drittel: { k, d (mm), cov (%) } → Code, Bremswirkung, Text
  function third(t, oat) {
    const cr = t.k === 'dry' ? 0 : covRep(t.cov == null ? 100 : t.cov);
    const k = cr === 0 ? 'dry' : t.k, c = code(k, t.d, oat), C = CONT[k];
    return { k, c, ba: BA[c], cov: cr, d: C.dp && t.d > 0 ? t.d : null, r: C.r };
  }
  // Ganze Piste: kontaminiert, wenn mehr als 25 % der Fläche bedeckt sind (Kontaminanten, nicht «wet»)
  function runway(th, oat) {
    const R = th.map(t => third(t, oat));
    const area = R.reduce((a, t) => a + (CONT[t.k].c ? t.cov : 0), 0) / 3;
    const wet = R.some(t => t.k === 'wet' || t.k === 'slip');
    const state = area > 25 ? 'contaminated' : wet || area > 0 ? 'wet' : 'dry';
    // Bericht wie im SNOWTAM: Drittel ab der Schwelle mit der kleineren Nummer (09) → für Piste 27 umgekehrt
    const rev = R.slice().reverse(), d2 = d => d == null ? 'NR' : String(Math.round(d)).padStart(2, '0');
    const rcr = `09 ${rev.map(t => t.c).join('/')} ${rev.map(t => t.k === 'dry' ? 'NR' : t.cov).join('/')} ${rev.map(t => d2(t.d)).join('/')} ${rev.map(t => t.r).join('/')}`;
    return { th: R, area, state, rcr, worst: Math.min(...R.map(t => t.c)) };
  }

  /* ---------- Reibung, Aquaplaning ---------- */
  // Wirksame Bremsreibung des Flugzeugs (Antiskid, alle Räder) bei kleiner Fahrt; nasse Beläge verlieren mit der Fahrt
  const MU0 = [0.025, 0.055, 0.085, 0.12, 0.165, 0.23, 0.40];
  const WETLIKE = { wet: 1, slip: 1, water: 1, slush: 1, wetice: 0.5, watercomp: 0.5 };
  function mu(c, k, vms) { const m = MU0[c], w = WETLIKE[k] || 0, v = clamp01(vms / 75); return m * (1 - (w ? 0.38 * w : 0.08) * v); }
  function clamp01(x) { return Math.max(0, Math.min(1, x)); }
  const vpRot = psi => 9 * Math.sqrt(psi), vpNon = psi => 7.7 * Math.sqrt(psi);
  // Kann der Belag dynamisches Aquaplaning auslösen? (Wasser oder Schneematsch tiefer als 3 mm)
  const deep = t => (t.k === 'water' || t.k === 'slush') && (t.d || 0) > 3;
  // Verdrängungswiderstand (Wasser, Matsch, Schnee vor den Rädern) in m/s² bei Fahrt v
  const DISPK = { water: 0.018, slush: 0.022, wetsnow: 0.009, drysnow: 0.004, snowcomp: 0.003, snowice: 0.003 };
  function disp(t, vms, plane) { const k = DISPK[t.k] || 0; if (!k) return 0; const d = Math.min(t.d || 0, 30); return k * d * Math.pow(vms / 70, 2) * (plane ? 0.45 : 1); }
  // Luftdichte
  function atm(elevFt, oat) { const h = elevFt * FT, Tst = 288.15 - 0.0065 * h, p = 101325 * Math.pow(Tst / 288.15, 5.2559), rho = p / (287.05 * (oat + 273.15)); return { rho, sigma: rho / 1.225 }; }

  /* ---------- Seitenwind ---------- */
  // Lehrwerte (Schmalrumpf-Jet, Böen eingeschlossen); das Handbuch des Betreibers gilt
  const XWIND = [0, 15, 20, 25, 29, 38, 38];

  /* ---------- Landung ---------- */
  // c: { m, wind (Gegenwind kt, − Rückenwind), xw (Seitenwind kt), th: [3 Drittel ab der Schwelle 27], oat, elev, ab ('lo'|'med'|'max'), rev ('none'|'idle'|'max'), psi, fix }
  const AB = { lo: 1.7, med: 3.0, max: 99 };
  function landing(c) {
    const at = atm(c.elev == null ? RWY.elev : c.elev, c.oat == null ? 0 : c.oat), sq = Math.sqrt(at.sigma), m = c.m || AC.mRef;
    const rw = runway(c.th, c.oat), L3 = RWY.len / 3, psi = c.psi || AC.psi;
    const vref = AC.vrefK * Math.sqrt(m / AC.mRef), hw = (c.wind || 0) * KT, xw = (c.xw || 0) * KT;
    const tasR = vref * KT / sq, gsR = tasR - hw;
    // Luftstrecke: 50 ft über der Schwelle bis zum Aufsetzen, Fahrt fällt um 5 kt
    const tAir = 4.6, gsTd = gsR - 5 * KT, xTd = tAir * (gsR + gsTd) / 2;
    const tr = [], ev = [];
    const thAt = x => rw.th[Math.max(0, Math.min(2, Math.floor(x / L3)))], rawAt = x => c.th[Math.max(0, Math.min(2, Math.floor(x / L3)))];
    for (let i = 0; i <= 12; i++) { const u = i / 12, h = 50 * FT * Math.pow(1 - u, 1.6); tr.push({ t: tAir * u, x: xTd * (u * (gsR + (gsR + (gsTd - gsR) * u)) / 2) / ((gsR + gsTd) / 2), h, gs: gsR + (gsTd - gsR) * u, v: (gsR + (gsTd - gsR) * u + hw) * sq / KT, ab: 0, ar: 0, ad: 0, adp: 0, mu: 0, aq: 0, rev: 0, spd: 0, brk: 0, z: 0, yaw: 0, code: thAt(0).c }); }
    tr[tr.length - 1].x = xTd;
    ev.push({ k: 'thr', t: 0, x: 0, v: vref });
    ev.push({ k: 'td', t: tAir, x: xTd, v: (gsTd + hw) * sq / KT, gs: gsTd / KT });
    // Boden
    let t = tAir, x = xTd, gs = gsTd, z = 0, vz = 0, spun = false, aqOn = false, aqX0 = null, rev70 = false, drift = false, fixT = null;
    const vNon = vpNon(psi) * KT, vRot = vpRot(psi) * KT, aT = AB[c.ab || 'med'], dt = 0.05;
    const AQ = [];
    let ab = 0, ar = 0;
    for (let n = 0; n < 4000 && gs > 0.3; n++) {
      const tg = t - tAir, raw = rawAt(x), th = thAt(x), tas = gs + hw, ias = tas * sq / KT;
      // Räder: drehen sie? Beim Aufsetzen stehen sie: Aquaplaning über 7.7·√p; drehende Räder erst über 9·√p
      const dp = deep(raw);
      let aq;
      if (!spun) { aq = dp && gs > vNon; if (!aq) { spun = true; ev.push({ k: 'spin', t, x, gs: gs / KT, late: tg > 0.6 }); } }
      else aq = dp && gs > vRot;
      if (aq && !aqOn) { aqOn = true; aqX0 = x; ev.push({ k: 'aq', t, x, gs: gs / KT }); }
      if (!aq && aqOn) { aqOn = false; AQ.push([aqX0, x]); ev.push({ k: 'aqEnd', t, x, gs: gs / KT }); }
      // Spoiler 0 … 1 in 1 s, Bremsen ab 1.5 s, Umkehrschub ab 1.5 s offen, voll nach 2.5 s; bei 70 kt in den Leerlauf
      const spd = clamp01(tg / 1.0), bOn = clamp01((tg - 1.5) / 1.0);
      let rk = 0;
      if (c.rev === 'max') { if (ias < 70 && !rev70) { rev70 = true; ev.push({ k: 'rev70', t, x, gs: gs / KT }); } rk = rev70 ? 0.22 : clamp01((tg - 1.5) / 1.0); }
      else if (c.rev === 'idle') rk = 0.22 * clamp01((tg - 1.5) / 1.0);
      if (fixT !== null && t - fixT < 4) rk = Math.min(rk, 0.22);
      const revF = rk * (c.rev === 'none' ? 0 : 1);
      // Umkehrschub: am stärksten bei hoher Fahrt (Kraft je Gewicht)
      ar = revF * 0.135 * G * (0.35 + 0.65 * Math.pow(Math.min(1.1, tas / 72), 2)) * (AC.mRef / m);
      const ad = 0.5 * at.rho * tas * tas * AC.S * (AC.cdL * (0.75 + 0.25 * spd)) / m;
      const adp = disp(raw, gs, aq);
      const muNow = aq ? 0.02 : mu(th.c, th.k, gs), aMax = muNow * G * (0.82 + 0.18 * spd);
      let want = c.ab === 'max' ? aMax : Math.max(0, aT - ar - ad - adp);
      // Seitenwind: Reibungskreis; wer seitwärts rutscht, lässt die Bremsen los und nimmt den Umkehrschub in den Leerlauf (fix)
      const release = fixT !== null && t - fixT < 3.5;
      ab = bOn * Math.min(want, aMax) * (release ? 0 : 1);
      // Seitenkräfte: Wind auf Rumpf und Leitwerk (mit Wetterfahne und Umkehrschub schräg), dagegen Reifen und Seitenruder
      const xk = Math.abs(xw) / KT, side = xw ? Math.sign(xw) * (0.00042 * xw * xw + ar * 0.55 * clamp01(xk / 25)) : 0;
      const grip = muNow * G * Math.sqrt(Math.max(0, 1 - Math.pow(ab / Math.max(1e-6, aMax), 2))) * 0.9;
      const rud = 1.6 * Math.pow(Math.min(1, tas / 65), 2) * (1 - 0.55 * clamp01(ar / 1.0)); // Umkehrschub stört die Strömung am Seitenruder
      let aLat = 0; const avail = grip + rud;
      if (Math.abs(side) > avail) aLat = side - Math.sign(side) * avail;
      vz = aLat ? vz + aLat * dt : vz * Math.max(0, 1 - dt * (avail / 0.6));
      if (Math.abs(vz) > 0.25 && !drift) { drift = true; ev.push({ k: 'drift', t, x, gs: gs / KT }); }
      if (c.fix && drift && fixT === null && Math.abs(z) > 1.2) { fixT = t; ev.push({ k: 'fix', t, x, gs: gs / KT }); }
      z += vz * dt; if (Math.abs(z) > 45) { z = Math.sign(z) * 45; vz = 0; }
      const a = ab + ar + ad + adp;
      tr.push({ t, x, h: 0, gs, v: ias, ab, ar, ad, adp, mu: muNow, aq: aq ? 1 : 0, rev: revF, spd, brk: ab > 0.05 ? 1 : 0, z, yaw: Math.atan2(vz, Math.max(gs, 4)) - Math.sign(xw) * 0.16 * clamp01(Math.abs(vz) / 1.5), code: th.c, thIdx: Math.min(2, Math.floor(x / L3)) });
      gs = Math.max(0, gs - a * dt); x += gs * dt; t += dt;
    }
    if (aqOn) { AQ.push([aqX0, x]); }
    tr.push(Object.assign({}, tr[tr.length - 1], { t, x, gs: 0, v: 0, ab: 0, ar: 0, ad: 0, adp: 0, brk: 0 }));
    ev.push({ k: 'stopped', t, x, gs: 0 });
    const exc = Math.abs(z) > RWY.w / 2 - 4;
    return { tr, ev, vref, gsTd: gsTd / KT, xTd, dist: x, AQ, rw, T: t, z, exc, vNon: vpNon(psi), vRot: vpRot(psi), xwLim: XWIND[rw.worst], spunLate: ev.find(e => e.k === 'spin' && e.late) };
  }
  // Strecken nach den Regeln: Abflug (Part-CAT) und bei Ankunft (+ 15 %)
  const DRY = [{ k: 'dry' }, { k: 'dry' }, { k: 'dry' }], WET = [{ k: 'wet' }, { k: 'wet' }, { k: 'wet' }];
  function rules(c) {
    const base = Object.assign({}, c, { ab: 'max', rev: 'none', xw: 0, fix: false });
    const demo = landing(Object.assign({}, base, { th: DRY })).dist;            // nachgewiesen, trocken, ohne Umkehrschub
    const reqDry = demo / 0.6, reqWet = reqDry * 1.15;
    const rw = runway(c.th, c.oat);
    const cont = rw.state === 'contaminated' ? landing(Object.assign({}, base, { rev: 'max' })).dist : null; // kontaminiert: Umkehrschub angerechnet
    const reqCont = cont ? Math.max(reqWet, 1.15 * cont) : null;
    const req = rw.state === 'contaminated' ? reqCont : rw.state === 'wet' ? reqWet : reqDry;
    const now = landing(Object.assign({}, c, { xw: 0, fix: false })).dist;      // diese Landung, wie eingestellt
    const ldta = landing(Object.assign({}, c, { ab: 'max', rev: c.rev === 'none' ? 'none' : 'max', xw: 0, fix: false })).dist; // bei Ankunft: Leistung für den gemeldeten Zustand
    return { demo, reqDry, reqWet, cont, reqCont, req, state: rw.state, now, ldta, fald: ldta * 1.15, lda: DECL.lda };
  }

  /* ---------- Startlauf (beide Triebwerke) und Startabbruch ---------- */
  // c: { m, th, oat, elev, wind, psi, v1 (kt, optional) }
  function takeoff(c) {
    const at = atm(c.elev == null ? RWY.elev : c.elev, c.oat == null ? 0 : c.oat), sq = Math.sqrt(at.sigma), m = c.m || 83000;
    const L3 = RWY.len / 3, hw = (c.wind || 0) * KT, psi = c.psi || AC.psi, vRot = vpRot(psi) * KT;
    const vr = 146 * Math.sqrt(m / 83000), v2 = vr + 8, vlof = vr + 5;
    const rawAt = x => c.th[Math.max(0, Math.min(2, Math.floor(x / L3)))], rw = runway(c.th, c.oat), thAt = x => rw.th[Math.max(0, Math.min(2, Math.floor(x / L3)))];
    const thrust = tas => AC.thr0 * at.sigma * (1 - 0.28 * tas / 80);
    function accel(x, gs, aq) { const tas = gs + hw, raw = rawAt(x), dd = disp(raw, gs, aq); return (thrust(tas) - 0.5 * at.rho * tas * tas * AC.S * AC.cdT) / m - 0.018 * G - dd * 1.6; } // × 1.6: Aufprall der Gischt am Rumpf
    // bis V1 (oder VLOF) beschleunigen
    function run(vStop) {
      let t = 0, x = 0, gs = 0; const tr = [];
      while (gs + hw < vStop * KT / sq * (1 / 1) && t < 120) { const aq = deep(rawAt(x)) && gs > vRot; tr.push({ t, x, gs, v: (gs + hw) * sq / KT, aq: aq ? 1 : 0, mu: aq ? 0.02 : mu(thAt(x).c, thAt(x).k, gs), code: thAt(x).c }); const a = accel(x, gs, aq); gs += a * 0.05; x += gs * 0.05; t += 0.05; }
      return { t, x, gs, tr };
    }
    const go = run(vlof);
    const tod = go.x + (rw.state === 'contaminated' || rw.state === 'wet' ? 110 : 190);   // Luftstrecke bis 15 ft (nass/kontaminiert) oder 35 ft
    // Startabbruch bei V1: 2 s Reaktion, dann Bremsen (RTO, volle Reibung), Umkehrschub voll
    function stopFrom(v1) {
      const a = run(v1); let t = a.t, x = a.x, gs = a.gs; const tr = a.tr.slice(), E = [{ k: 'v1', t, x }];
      const tEng = t;
      while (gs > 0.3 && t < 200) {
        const tg = t - tEng, raw = rawAt(x), th = thAt(x), aq = deep(raw) && gs > vRot, tas = gs + hw;
        const bOn = Math.min(1, Math.max(0, (tg - 1) / 1)), rk = Math.min(1, Math.max(0, (tg - 1.5) / 1.5)) * ((tas * sq / KT) > 70 ? 1 : 0.22);
        const ar = rk * 0.135 * G * (0.35 + 0.65 * Math.pow(Math.min(1.1, tas / 72), 2)) * (AC.mRef / m);
        const muN = aq ? 0.02 : mu(th.c, th.k, gs), ab = bOn * muN * G;
        const ad = 0.5 * at.rho * tas * tas * AC.S * AC.cdL * 0.8 / m, adp = disp(raw, gs, aq);
        const thr = tg < 1.2 ? thrust(tas) / m * (1 - tg / 1.2) : 0;
        tr.push({ t, x, gs, v: tas * sq / KT, aq: aq ? 1 : 0, mu: muN, ab, ar, ad, adp, brk: ab > 0.05 ? 1 : 0, rev: rk, code: th.c });
        gs = Math.max(0, gs - (ab + ar + ad + adp - thr + 0.018 * G * (1 - bOn)) * 0.05); x += gs * 0.05; t += 0.05;
      }
      E.push({ k: 'stopped', t, x }); tr.push({ t, x, gs: 0, v: 0, aq: 0, mu: 0, code: thAt(x).c });
      return { x, t, tr, E, asd: x + 2 * v1 * KT };
    }
    // höchste V1, mit der der Abbruch noch auf der Piste endet (ASD mit 2 s bei V1 ≤ ASDA)
    let lo = 80, hi = vr;
    for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (stopFrom(mid).asd <= DECL.asda) lo = mid; else hi = mid; }
    const v1max = Math.min(vr, lo);
    const v1 = c.v1 || Math.min(vr - 2, v1max);
    const ab = stopFrom(v1);
    // Tiefe über den Grenzen: Wasser/Matsch mehr als 12.7 mm, nasser Schnee mehr als 25 mm, trockener mehr als 50 mm (typische Handbuchgrenzen)
    const lim = c.th.some(t => ((t.k === 'water' || t.k === 'slush') && t.d > 12.7) || (t.k === 'wetsnow' && t.d > 25) || (t.k === 'drysnow' && t.d > 50) || code(t.k, t.d, c.oat) === 0);
    return { vr, v2, vlof, go, tod, ab, v1, v1max, vRotKt: vpRot(psi), lim, rw };
  }

  function at(tr, t) {
    if (!tr.length) return null; if (t <= tr[0].t) return tr[0]; if (t >= tr[tr.length - 1].t) return tr[tr.length - 1];
    let lo = 0, hi = tr.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (tr[mid].t <= t) lo = mid; else hi = mid; }
    const a = tr[lo], b = tr[hi], u = (t - a.t) / Math.max(1e-9, b.t - a.t), o = {};
    for (const k in a) o[k] = typeof a[k] === 'number' && typeof b[k] === 'number' ? a[k] + (b[k] - a[k]) * u : a[k];
    return o;
  }
  const evOf = (R, k) => R.ev ? R.ev.find(e => e.k === k) : null;

  return { G, KT, FT, RWY, DECL, AC, CONT, BA, CODE_C, XWIND, MU0, code, covRep, third, runway, mu, vpRot, vpNon, deep, disp, atm, landing, rules, takeoff, at, evOf, AB };
})();
if (typeof module !== 'undefined') module.exports = RC;
