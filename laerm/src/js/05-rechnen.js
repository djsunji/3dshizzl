// Rechnungen für Noise Abatement (070), ohne Bild: im Browser und mit node (pruefen.js) nutzbar.
// Abflug eines A321neo als Punktmasse (Schub, Widerstand nach Klappen, Steigen und Beschleunigen) nach NADP 1, NADP 2 oder
// eigenen Höhen, Anflug im kontinuierlichen Sinkflug (CDO) oder mit Horizontalstück, dazu der Lärm am Boden:
// Triebwerk (nach Schub) und Zelle (nach Fahrt, Klappen, Fahrwerk), Abnahme mit der Distanz und seitliche Dämpfung
// nach SAE AIR 5662. Gerundete Lehrwerte, Boden eben auf Höhe des Flugplatzes.
// Einheiten innen SI; x = Start- und Landerichtung ab Anfang der Piste 27, z = rechts, h = Höhe über dem Flugplatz.
const NA = (() => {
  const G = 9.80665, KT = 0.514444, FT = 0.3048, NM = 1852, DEG = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const RWY = { len: 2800, w: 45, elev: 0 };
  // A321neo, gerundet: Flügelfläche, Startschub ruhend (beide Triebwerke, voll, reduziert, Steigschub)
  const AC = { S: 122.6, T0: { toga: 294e3, flex: 238e3, clb: 188e3 }, k: 0.0385, cd0: 0.021, gear: 0.022, m: 83000, mL: 73500, v2: 148, vzf: 205, vapp: 142 };
  // Klappenstufen wie im 3D-Modell: 0 eingefahren, 1, 1+F, 2, 3, 4 = Full (Zusatzwiderstand, Zusatzlärm in dB)
  const CONF = [{ n: 'Clean', cd: 0, db: 0 }, { n: 'Slats 1', cd: 0.008, db: 2 }, { n: '1+F', cd: 0.016, db: 3 }, { n: '2', cd: 0.03, db: 4.5 }, { n: '3', cd: 0.042, db: 6 }, { n: 'Full', cd: 0.062, db: 8 }];
  const confAt = c => { const i = clamp(Math.floor(c), 0, 5), j = Math.min(5, i + 1), u = c - i; return { cd: lerp(CONF[i].cd, CONF[j].cd, u), db: lerp(CONF[i].db, CONF[j].db, u) }; };
  const sigma = h => Math.pow(1 - 2.25577e-5 * h, 4.2559);
  const thrust = (T0, v, h) => { const M = v / 340; return T0 * (1 - 0.9 * M + 0.5 * M * M) * Math.pow(sigma(h), 0.7); };
  function drag(m, ias, conf, gear) { const q = 0.5 * 1.225 * ias * ias, cl = m * G / (q * AC.S), cd = AC.cd0 + confAt(conf).cd + gear * AC.gear + AC.k * cl * cl; return q * AC.S * cd; }

  /* ---------- Lärm ---------- */
  const D0 = 305;                                          // Bezugsdistanz 1000 ft
  const T_REF = 200e3;
  const engineDb = T => 82 + 27 * Math.log10(Math.max(T, 22e3) / T_REF);               // dB(A) in 1000 ft
  const airframeDb = (ias, conf, gear) => { const a = 58 + 50 * Math.log10(Math.max(ias, 30 * KT) / (160 * KT)) + confAt(conf).db; return gear > 0.01 ? add(a, 68 + 40 * Math.log10(Math.max(ias, 30 * KT) / (140 * KT)) + 6 * (gear - 1)) : a; };
  function add(a, b) { return 10 * Math.log10(Math.pow(10, a / 10) + Math.pow(10, b / 10)); }
  const spread = d => 22 * Math.log10(Math.max(d, 25) / D0) + 0.002 * (Math.max(d, 25) - D0);
  // Seitliche Dämpfung: l = Distanz am Boden quer zum Weg, b = Höhenwinkel in Grad
  function lateral(l, b) { const g = l < 914 ? 1.089 * (1 - Math.exp(-0.00274 * l)) : 1; const a = b <= 0 ? 10.86 : b < 50 ? 1.137 - 0.0229 * b + 9.72 * Math.exp(-0.142 * b) : 0; return g * Math.max(0, a); }
  // Quellstärke eines Zustands (dB(A) in 1000 ft)
  function source(s) { const e = engineDb(s.T), a = s.h > 0.5 ? airframeDb(s.ias, s.conf, s.gear) : 0; return { e, a, L: add(e, a) }; }
  // Pegel im Moment an einem Punkt am Boden
  function levelAt(s, x, z) { const l = Math.hypot(s.x - x, s.z - z), d = Math.hypot(l, s.h); return source(s).L - spread(d) - lateral(l, Math.atan2(s.h, l) / DEG); }
  // Grösster Pegel eines ganzen Fluges an einem Punkt und wann (nächster Punkt jedes Wegstücks)
  function peakAt(tr, x, z, step) {
    let L = -99, t = 0; step = step || 1;
    for (let i = 0; i + step < tr.length; i += step) {
      const a = tr[i], b = tr[i + step], dx = b.x - a.x, dz = b.z - a.z, dh = b.h - a.h, q = dx * dx + dz * dz + dh * dh;
      const u = q > 0 ? clamp(((x - a.x) * dx + (z - a.z) * dz - a.h * dh) / q, 0, 1) : 0;
      const px = a.x + dx * u - x, pz = a.z + dz * u - z, h = a.h + dh * u, l = Math.hypot(px, pz), d = Math.hypot(l, h);
      if (d > 9000) continue;
      const v = lerp(a.L, b.L, u) - spread(d) - lateral(l, Math.atan2(h, l) / DEG);
      if (v > L) { L = v; t = lerp(a.t, b.t, u); }
    }
    return { L, t };
  }
  // Ereignispegel (SEL): Energie des ganzen Vorbeiflugs in einer Sekunde
  function selAt(tr, x, z) { let e = 0; for (let i = 1; i < tr.length; i++) { const a = tr[i]; if (Math.hypot(a.x - x, a.z - z) > 9000) continue; e += Math.pow(10, levelAt(a, x, z) / 10) * (a.t - tr[i - 1].t); } return 10 * Math.log10(e || 1e-9); }

  /* ---------- Weg über Grund: gerade oder mit Kurve um Moosegg (Noise Preferential Route) ---------- */
  const NPR = { s0: 8200, turn: 20 * DEG, R: 4300 };        // Beginn der Kurve, 20° nach rechts, Radius bei etwa 15° Querlage
  function ground(s, route) {
    if (route !== 'npr' || s < NPR.s0) return { x: s, z: 0, yaw: 0, bank: 0 };
    const a = Math.min(NPR.turn, (s - NPR.s0) / NPR.R), arc = NPR.R * NPR.turn, rest = Math.max(0, s - NPR.s0 - arc);
    const ds = s - NPR.s0;
    return { x: NPR.s0 + NPR.R * Math.sin(a) + rest * Math.cos(NPR.turn), z: NPR.R * (1 - Math.cos(a)) + rest * Math.sin(NPR.turn), yaw: a, bank: 15 * smooth(ds, 0, 250) * (1 - smooth(ds, arc - 250, arc)) };
  }

  /* ---------- Abflug ---------- */
  // p: { kind '1' | '2' | 'own', thr 'flex' | 'toga', cut (ft), acc (ft), route, m }
  // Regel für beide NADP: frühestens in 800 ft beginnen, V2 + 10 bis 20 kt halten, in 3000 ft endet das Verfahren.
  function departure(p) {
    const m = p.m || AC.m, kind = p.kind, cutH = (kind === 'own' ? p.cut : 800) * FT, accH = (kind === 'own' ? p.acc : kind === '1' ? 3000 : 800) * FT;
    const v2 = AC.v2 * Math.sqrt(m / AC.m), vc = v2 + 15, vHold = AC.vzf + 15, topH = 3000 * FT;
    const T0 = AC.T0[p.thr || 'flex'], dt = 0.5, tr = [], E = [], ev = (k, b, sub) => E.push({ k, t, x: 0, z: 0, s0: s, h, b, s: sub });
    let t = 0, s = 0, h = 0, v = 0, conf = 3, gear = 1, phase = 'roll', tLof = 0, tCut = null, tAcc = null, th = 0, wNoFl = null;
    const push = (T, gam) => { const g = ground(s, p.route), ias = v; const o = { t, s, x: g.x, z: g.z, yaw: g.yaw, bank: g.bank, h, v: v / KT, ias, conf, gear, T, gam, th, phase }; o.L = source(o).L; tr.push(o); };
    const vr = (v2 - 3) * KT;
    while (s < 26000 && t < 600) {
      const cutU = tCut === null ? 0 : smooth(t, tCut, tCut + 5);
      const T = thrust(lerp(T0, AC.T0.clb, cutU), v, h) * (phase === 'roll' ? smooth(t, 0, 5) * 0.75 + 0.25 : 1);
      if (phase === 'roll') {
        const a = (T - drag(m, Math.max(v, 40), 3, 1) * Math.min(1, v * v / 1600) * 0.55 - 0.02 * m * G) / m;
        push(T, 0); v += a * dt; s += v * dt; t += dt;
        if (v >= vr) { phase = 'rot'; tLof = t + 3; ev('rot', 'Rotate', ''); }
        continue;
      }
      const D = drag(m, v, conf, gear), ex = (T - D) / (m * G);
      let gam, acc;
      if (t < tLof) { gam = 0; acc = ex * G * 0.8; if (t + dt >= tLof) ev('lof', 'Lift-off', ''); }
      else {
        const vk = v / KT;
        let vt = vc;                                                    // Zielfahrt der Phase
        if (h >= accH && tAcc === null) { tAcc = t; ev('acc', accH < topH - 1 ? 'Lower the nose, accelerate' : 'Accelerate', ''); }
        if (tAcc !== null) vt = h < topH && accH < topH - 1 ? vHold : 250;
        if (h >= topH && !E.some(e => e.k === 'end')) ev('end', '3,000 ft', 'procedure ends');
        // Schub zurück: NADP 1 und eigene Wahl nach Höhe, NADP 2 mit dem ersten Einfahren der Klappen
        if (tCut === null && (kind === '2' ? conf < 2.99 : h >= cutH)) { tCut = t; ev('cut', 'Climb thrust', ''); }
        if (vk < vt - 0.5) { const share = tAcc === null ? 0.5 : 0.55; acc = ex * G * share * Math.min(1, (vt - vk) / 4 + 0.15); gam = Math.asin(clamp(ex - acc / G, 0, 0.3)); }
        else { acc = 0; gam = Math.asin(clamp(ex, 0, 0.3)); }
        gam *= smooth(t, tLof, tLof + 5);
        // Klappen nach Fahrt: 2 → 1+F → 1 → 0
        const ct = tAcc === null ? 3 : vk < 168 ? 3 : vk < 188 ? 2 : vk < AC.vzf ? 1 : 0;
        if (ct < conf) conf = Math.max(ct, conf - dt / 5);
        if (conf <= 0.001 && wNoFl === null) { wNoFl = t; ev('clean', 'Flaps and slats up', ''); }
        gear = 1 - smooth(t, tLof + 4, tLof + 13);
      }
      th = lerp(th, gam / DEG + (t < tLof ? 10 * smooth(t, tLof - 3, tLof) : (conf > 2 ? 6 : conf > 0.5 ? 5 : 4)), 0.25);
      push(T, gam); v += acc * dt; const gs = v / Math.sqrt(sigma(h)); s += gs * Math.cos(gam) * dt; h += gs * Math.sin(gam) * dt; t += dt;
    }
    for (const e of E) { const g = ground(e.s0, p.route); e.x = g.x; e.z = g.z; }
    return { kind: 'dep', p, tr, E, T: tr[tr.length - 1].t, v2, vc };
  }
  // Was zu den Regeln passt (eigene Höhen)
  function verdict(cut, acc) {
    if (cut < 800) return { ok: false, b: 'Not allowed', s: 'No power reduction below 800 ft above the aerodrome.' };
    if (acc < 800) return { ok: false, b: 'Not allowed', s: 'No acceleration for noise abatement below 800 ft either.' };
    if (acc >= 2950) return { ok: true, b: 'NADP 1 type', s: 'Flaps stay out up to 3,000 ft: relief close to the airport.' };
    return { ok: true, b: 'NADP 2 type', s: 'Acceleration and flap retraction start below 3,000 ft: relief further away.' };
  }

  /* ---------- Anflug auf Piste 27 (Schwelle x = 0) ---------- */
  const A0 = 26;                                            // Beginn, NM vor der Schwelle
  const tan3 = Math.tan(3 * DEG);
  const LEVEL = { h: 4000, from: 18 };                      // Horizontalstück des Stufenanflugs
  const pathCdo = D => Math.min(7500 * FT, 50 * FT + D * NM * tan3);
  const pathStep = D => Math.min(50 * FT + D * NM * tan3, D <= LEVEL.from ? LEVEL.h * FT : lerp(LEVEL.h, 6500, (D - LEVEL.from) / (A0 - LEVEL.from)) * FT);
  const table = (P, D) => { if (D >= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (D >= P[i][0]) { const a = P[i - 1], b = P[i]; return lerp(a[1], b[1], (a[0] - D) / (a[0] - b[0])); } return P[P.length - 1][1]; };
  // Fahrt (kt), Klappenstufe und Fahrwerk nach Distanz zur Schwelle; late = Low power, low drag; early = früh voll ausgefahren
  const SCH = {
    late: { v: [[26, 250], [17, 250], [13.5, 215], [9, 180], [6.5, 170], [5, 158], [3.6, 142], [0, 140]], c: [[14, 0], [13.3, 1], [9.4, 1], [8.8, 3], [5.9, 3], [5.5, 4], [5.3, 4], [4.9, 5]], g: [[6.6, 0], [6.1, 1]] },
    early: { v: [[26, 250], [19, 250], [16.5, 200], [14, 165], [12, 145], [0, 140]], c: [[19, 0], [18.3, 1], [16.6, 1], [15.8, 3], [14.4, 3], [14, 4], [13.4, 4], [12.8, 5]], g: [[15, 0], [14.4, 1]] },
  };
  // Stufenanflug: früher auf 210 kt, im Horizontalflug mit Klappen 1 und gleichbleibender Fahrt
  SCH.stepLate = { v: [[26, 250], [21, 250], [18, 210], [12.4, 210], [9, 180]].concat(SCH.late.v.slice(4)), c: [[20, 0], [19.3, 1]].concat(SCH.late.c.slice(2)), g: SCH.late.g };
  function approach(p) {
    const m = AC.mL, f = p.prof === 'step' ? pathStep : pathCdo, Q = p.prof === 'step' && p.cfg !== 'early' ? SCH.stepLate : SCH[p.cfg || 'late'], dD = 0.02, tr = [], E = []; let t = 0;
    const st = D => { const h = f(D), ias = table(Q.v, D) * KT; return { h, ias, tas: ias / Math.sqrt(sigma(h)) }; };
    for (let D = A0; D > 0; D -= dD) {
      const a = st(D), b = st(Math.max(0, D - dD)), ds = dD * NM, dt = ds / a.tas, conf = table(Q.c, D), gear = table(Q.g, D);
      const slope = (a.h - b.h) / ds, dec = (a.tas - b.tas) / dt;
      const need = drag(m, a.ias, conf, gear) - m * G * slope - m * dec, T = Math.max(need, 14e3);
      const o = { t, s: -D * NM, x: -D * NM, z: 0, yaw: 0, bank: 0, h: a.h, v: a.ias / KT, ias: a.ias, conf, gear, T, gam: -slope, th: -Math.atan(slope) / DEG + (conf > 3.5 ? 5.4 : conf > 1.5 ? 6 : 3 + (250 - a.ias / KT) * 0.05), phase: 'app' };
      o.L = source(o).L; tr.push(o); t += dt;
    }
    // Abfangen, Aufsetzen, Ausrollen
    const l = tr[tr.length - 1]; let x = 0, v = l.ias, h = l.h;
    while (v > 12 && x < 2700) { const air = h > 0; const u = clamp(x / 420, 0, 1); h = air ? 50 * FT * Math.pow(1 - u, 1.6) : 0; if (u >= 1) h = 0; const o = { t, s: x, x, z: 0, yaw: 0, bank: 0, h, v: v / KT, ias: v, conf: 5, gear: 1, T: air ? 22e3 : 26e3, gam: 0, th: h > 0 ? 3 + 2 * u : 5 * (1 - smooth(x, 420, 700)), phase: h > 0 ? 'app' : 'gnd' }; o.L = source(o).L; tr.push(o); v -= (h > 0 ? 0.5 : 1.9) * 0.5; x += v * 0.5; t += 0.5; }
    const at = (D, k, b, s) => { const o = tr.find(q => q.x >= -D * NM); E.push({ k, t: o.t, x: o.x, z: 0, h: o.h, b, s }); };
    if (p.prof === 'step') { at(LEVEL.from, 'level', 'Level at 4,000 ft', 'engines spool up'); at((LEVEL.h - 50) * FT / tan3 / NM, 'gs', 'Glide path from below', ''); }
    else at((7500 - 50) * FT / tan3 / NM, 'tod', 'Continuous descent', 'idle or near idle');
    at(p.cfg === 'early' ? 14.4 : 6.1, 'gear', 'Gear down', p.cfg === 'early' ? 'early' : 'about 2,000 ft'); at(p.cfg === 'early' ? 12.8 : 4.9, 'full', 'Landing flaps', '');
    at(0, 'thr', 'Threshold', '50 ft'); E.sort((a, b) => a.t - b.t);
    return { kind: 'arr', p, tr, E, T: tr[tr.length - 1].t };
  }

  /* ---------- Spur ablesen ---------- */
  function at(tr, t) {
    let a = 0, b = tr.length - 1; if (t <= tr[0].t) return Object.assign({}, tr[0]); if (t >= tr[b].t) return Object.assign({}, tr[b]);
    while (b - a > 1) { const m = (a + b) >> 1; if (tr[m].t <= t) a = m; else b = m; }
    const p = tr[a], q = tr[b], u = (t - p.t) / (q.t - p.t), o = {}; for (const k in p) o[k] = typeof p[k] === 'number' ? lerp(p[k], q[k], u) : p[k]; return o;
  }
  const evOf = (R, k) => R.E.find(e => e.k === k);
  // Netz am Boden: je Punkt grösster Pegel und Zeit
  function grid(R, r) {
    const L = new Float32Array(r.nx * r.nz), TT = new Float32Array(r.nx * r.nz), tr = R.tr;
    // Spur ausdünnen: alle rund 250 m, Knicke im Schub bleiben (Zeitschritt höchstens 3 s)
    const q = [tr[0]]; for (const o of tr) { const p = q[q.length - 1]; if (Math.hypot(o.x - p.x, o.z - p.z) >= 250 || Math.abs(o.L - p.L) > 0.6) q.push(o); } q.push(tr[tr.length - 1]);
    for (let j = 0, k = 0; j < r.nz; j++) for (let i = 0; i < r.nx; i++, k++) { const p = peakAt(q, r.x0 + (i + 0.5) * r.dx, r.z0 + (j + 0.5) * r.dz); L[k] = p.L; TT[k] = p.t; }
    return { L, T: TT };
  }

  /* ---------- Dörfer mit Messstelle (erfunden) ---------- */
  const VIL = {
    birch: { n: 'Birchwil', x: 6500, z: 0, m: 'dep', s: '6.5 km from brake release', big: 60 },
    hof: { n: 'Hofmatt', x: 2700, z: 1250, m: 'dep', s: 'beside the runway end', big: 34 },
    moos: { n: 'Moosegg', x: 21000, z: 0, m: 'dep', s: '21 km from brake release', big: 80 },
    erl: { n: 'Erlenau', x: -4 * NM, z: 0, m: 'arr', s: '4 NM before the threshold', big: 50 },
    riet: { n: 'Rietdorf', x: -9.5 * NM, z: 0, m: 'arr', s: '9.5 NM before the threshold', big: 60 },
    hoch: { n: 'Hochfeld', x: -16 * NM, z: 0, m: 'arr', s: '16 NM before the threshold', big: 70 },
  };
  // Bezugspunkte der Lärmzulassung (Annex 16)
  const CERT = [{ n: 'Flyover', s: '6.5 km from brake release', x: 6500, z: 0 }, { n: 'Lateral', s: '450 m beside the centre line', x: 2900, z: 450 }, { n: 'Approach', s: '2,000 m before the threshold', x: -2000, z: 0 }];
  return { G, KT, FT, NM, DEG, RWY, AC, CONF, VIL, CERT, NPR, A0, LEVEL, departure, approach, verdict, at, evOf, grid, peakAt, selAt, levelAt, source, engineDb, airframeDb, spread, lateral, add, ground, thrust, drag, pathCdo, pathStep };
})();
if (typeof module !== 'undefined') module.exports = NA;
