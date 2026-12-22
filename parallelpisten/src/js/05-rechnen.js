// Rechenkern des Modells «Parallel Runways» (auch mit node prüfbar, siehe ../pruefen.js): Flugplatz Waldau (erfunden) mit zwei parallelen
// Pisten 27L und 27R, Abstand und Versatz verstellbar; Regeln nach ICAO Doc 9643 (SOIR, 2. Ausgabe), Doc 4444 Kap. 6.7 und
// EASA ATS.TR.255; Flüge als Zeitreihe für alle Flugzeuge (Anflüge, Abweichung, Break-out, Staffelung über Eck, Starts), Übungsfragen.
// Bild und Rechnung: 1 Einheit = 1 km, x nach Osten, z nach Süden (Nord = −z), Höhen in ft. Richtungen rechtweisend.
const NMK = 1.852, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444, D2R = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360;
const w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
const r3 = a => String(Math.round(w360(a)) % 360 || 360).padStart(3, '0');
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Flugplatz ---------- */
const THR_FT = 1400, TCH = 50, GPA = 3, RWY_LEN = 2.6;
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 };
const THR = THR27, RWY_TRK = 270;                            // für das Gelände: Schwelle und Richtung der Piste 27L
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }
// Schwelle je Piste; sp und stg in m, stg > 0: 27R liegt näher bei den anfliegenden Flugzeugen
const thrOf = (rwy, sp, stg) => (rwy === 'L' ? { x: THR27.x, z: 0 } : { x: THR27.x + (stg || 0) / 1000, z: -sp / 1000 });
const gsFt = nm => THR_FT + TCH + nm * 6076.12 * Math.tan(GPA * D2R);          // Höhe auf dem 3°-Weg
const gsNm = ft => (ft - THR_FT - TCH) / (6076.12 * Math.tan(GPA * D2R));      // Entfernung, in der diese Höhe den Weg trifft

/* ---------- Regeln ---------- */
const NTZ_W = 610, SP = { ind: 1035, dep: 915, to: 760, seg: 760 };
const LOW_FT = THR_FT + 3000, HIGH_FT = THR_FT + 4000;
// Staffelung über Eck auf benachbarten Endanflügen (NM) nach Abstand der Pistenachsen (m)
const diagMin = sp => (sp < 915 ? null : sp > 2529 ? 2 : sp > 1097 ? 1.5 : 1);
// nötiger Abstand für getrennten Betrieb (eine Piste nur Landungen, eine nur Starts): 30 m je 150 m Versatz, nie unter 300 m
const segNeed = stg => Math.max(300, 760 - Math.sign(stg) * Math.floor(Math.abs(stg) / 150) * 30);
const allowed = (sp, stg) => ({ ind: sp >= SP.ind, dep: sp >= SP.dep, to: sp >= SP.to, seg: sp >= segNeed(stg || 0) });
// Überwachung für unabhängige Anflüge: SSR-Genauigkeit (Grad, 1 Sigma) und Erneuerung (s)
const surv = sp => (sp < 1035 ? null : sp < 1310 ? { acc: 0.06, upd: 2.5 } : { acc: 0.3, upd: 5 });
const innerNoz = sp => (sp - NTZ_W) / 2;                      // m, innere Hälfte der NOZ
const wakeSingle = sp => sp < 760;

/* ---------- Flug als Zeitreihe ---------- */
const DT = 0.5;
const PHN = { vec: 'Vectors to final', loc: 'On the localizer', gs: 'On the glide path', land: 'Landing', dev: 'Deviating', brk: 'Break-out', ga: 'Missed approach', back: 'Turning back', hold: 'Holding short', line: 'Lining up', roll: 'Take-off', climb: 'Climbing out' };
const VAPP = { A321: 138, A359: 140 };
function fly(mode, o) {
  o = Object.assign({ sp: 1035, stg: 0, dev: 0, devNm: 7, react: 8, brkT: null, wob: false, brk: true, over: false, gaBoth: false, gap: 1, ga: false, div: 15, mixed: false }, o);
  const P = {}, EV = [], AC = [], mk = (t, n) => { if (P[n] === undefined) P[n] = t; }, say = (t, c, s, b) => EV.push({ t, c, s, b });
  const add = a => { const h = thrOf(a.rwy, o.sp, o.stg); AC.push(Object.assign({ m: 'air', bank: 0, vs: 0, kt: 180, trk: 270, hdg: null, alt: LOW_FT, gs: false, ph: 'loc', est: false, on: true, thr: h, vapp: VAPP[a.type], maxBank: 25, S: [] }, a, a.nm !== undefined ? { x: h.x + a.nm * NMK } : {}, a.dz !== undefined ? { z: h.z + a.dz } : a.z === undefined ? { z: h.z } : {})); return AC[AC.length - 1]; };
  let tick = () => {}, end = 400;
  const nmOf = a => (a.x - a.thr.x) / NMK, crossOf = a => a.z - a.thr.z;       // > 0: südlich der Achse
  if (mode === 'ind') {
    const A = add({ id: 'A', type: 'A321', rwy: 'L', nm: 18.2, dz: o.over ? 2.8 : 2.2, trk: o.over ? 315 : 300, hdg: o.over ? 315 : 300, alt: LOW_FT, ft: LOW_FT, ph: 'vec', late: o.over });
    const B = add({ id: 'B', type: 'A359', rwy: 'R', nm: 18.2, dz: -2.2, trk: 240, hdg: 240, alt: HIGH_FT, ft: HIGH_FT, ph: 'vec' });
    let tN = null, tB = null; mk(0, 'vec');
    tick = t => {
      for (const a of [A, B]) if (a.ph === 'vec' && (a.late ? crossOf(a) < -0.12 : Math.abs(crossOf(a)) < 0.62)) { a.hdg = null; a.ph = 'loc'; if (a === A) { mk(t, 'loc'); if (o.over) say(t, 'amber', 'A321neo', 'Through the localizer, 1,000 ft below the A350'); } }
      if (A.est && B.est) mk(t, 'est'); if (B.gs) mk(t, 'gs'); if (A.gs) mk(t, 'gsA');
      const d = nmOf(A);
      if (o.dev && d < o.devNm && A.est && B.est && P.dev === undefined) { mk(t, 'dev'); B.hdg = 270 - o.dev; B.ph = 'dev'; B.maxBank = 20; }
      if (o.wob && d < o.devNm && P.wob === undefined) { mk(t, 'wob'); B.hdg = 262; B.ph = 'dev'; }
      if (P.wob !== undefined && B.ph === 'dev' && t > P.wob + 10) { B.hdg = null; B.ph = 'gs'; }
      if (P.dev !== undefined || P.wob !== undefined) {
        if (P.adv === undefined && crossOf(B) > 0.09) { mk(t, 'adv'); say(t, 'amber', 'ATC to the A350', 'Radar indicates you are deviating left of the final approach path'); }
        if (tN === null && B.z > -(o.sp + NTZ_W) / 2000) { tN = t; mk(t, 'ntz'); say(t, 'red', 'Monitor', 'A350 enters the NTZ'); }
        if (tB === null && A.m === 'air' && (o.brkT !== null ? t >= o.brkT : tN !== null && o.brk && t >= tN + o.react)) { tB = t; mk(t, 'brk'); A.hdg = 270; A.alt = THR_FT + 4000; A.gs = false; A.climb = 2200; A.ph = 'brk'; A.maxBank = 27; if (o.brkT === null) say(t, 'red', 'ATC to the A321neo', 'Break-out alert, turn left immediately heading 225, climb to 5,400 ft'); }
        if (tB !== null && A.ft >= THR_FT + 400) A.hdg = 225;   // unter 400 ft zuerst nur steigen
        if (P.back === undefined && B.ph === 'dev' && P.dev !== undefined && (tB !== null ? t >= tB + 9 : P.dev !== undefined && B.z > A.z + 0.5)) { mk(t, 'back'); B.hdg = 315; B.alt = THR_FT + 3000; B.gs = false; B.ph = 'back'; B.maxBank = 25; }
      }
      if (o.gaBoth && d < 0.55) { mk(t, 'ga'); for (const a of [A, B]) if (a.ph === 'gs') { a.ph = 'ga'; a.gs = false; a.alt = THR_FT + 4000; a.climb = 2300; a.hdg = 270; a.tGa = t; a.ktT = 165; } }
      if (o.gaBoth && B.ph === 'ga' && B.ft > THR_FT + 700) B.hdg = 300;
      if (P.back !== undefined) end = Math.min(end, P.back + 45); if (P.ga !== undefined) end = Math.min(end, P.ga + 75);
      if (P.dev === undefined && P.ga === undefined && !A.on && !B.on) end = Math.min(end, t + 2);
    };
    end = 520;
  } else if (mode === 'dep') {
    const dm = diagMin(o.sp) || 1, along = Math.sqrt(Math.max(0.05, dm * dm - (o.sp / 1852) ** 2)), k = 3600 / 138;
    // Versatz: L nach R braucht je nach Lage der Schwelle mehr oder weniger Zeit, R nach L umgekehrt
    const st = (o.stg || 0) / 1852, lead = Math.max(0.3, along - st + 0.1) * k * o.gap, same = Math.max(lead + Math.max(0.3, along + st + 0.1) * k * o.gap, 3.12 * k * Math.min(1, o.gap)), V0 = 165, T0 = [0, lead, same, same + lead];
    T0.forEach((d, i) => { const nm = 9.2 + d * V0 / 3600; add({ id: 'ABCD'[i], type: i % 2 ? 'A359' : 'A321', rwy: i % 2 ? 'R' : 'L', nm, ft: Math.min(i % 2 ? HIGH_FT : LOW_FT, gsFt(nm)), alt: i % 2 ? HIGH_FT : LOW_FT, kt: V0, est: true, fast: V0 }); });
    mk(0, 'loc'); tick = t => { if (nmOf(AC[0]) < 4) mk(t, 'gs'); if (!AC[0].on) mk(t, 'second'); if (!AC[3].on) end = Math.min(end, t + 1); }; end = 600;
  } else if (mode === 'seg') {
    const B = add({ id: 'B', type: 'A359', rwy: 'R', nm: 4.2, ft: gsFt(4.2), kt: 150, gs: true, est: true, ph: 'gs' }), A = add({ id: 'A', type: 'A321', rwy: 'L', nm: 0, m: 'hold', kt: 0, ft: THR_FT, ph: 'hold', div: 30 });
    add({ id: 'D', type: 'A359', rwy: 'R', nm: 8.4, ft: gsFt(8.4), kt: 160, gs: true, est: true, ph: 'gs' });
    mk(0, 'gs'); A.t0 = 8;
    tick = t => {
      if (nmOf(B) < 1.4 && A.m === 'ready') { A.m = 'roll'; mk(t, 'roll'); A.ph = 'roll'; }
      if (o.ga && nmOf(B) < 0.62 && B.ph === 'gs') { mk(t, 'ga'); B.ph = 'ga'; B.gs = false; B.alt = THR_FT + 4000; B.climb = 2300; B.hdg = 270; B.ktT = 165; say(t, 'amber', 'A350-900', 'Going around, straight ahead'); }
      if (A.ph === 'climb') mk(t, 'climb');
    }; end = 175;
  } else if (mode === 'to') {
    const A = add({ id: 'A', type: 'A321', rwy: 'L', nm: 0, m: 'roll', kt: 0, ft: THR_FT, ph: 'roll', div: o.div }), B = add({ id: 'B', type: 'A359', rwy: 'R', nm: 0, m: 'roll', kt: 0, ft: THR_FT, ph: 'roll', div: 0 });
    A.x -= 0.06; B.x -= 0.06; mk(0, 'roll'); tick = t => { if (A.ph === 'climb' && B.ph === 'climb') mk(t, 'climb'); }; end = 118;
  } else {
    // gemischt: 27R nur Landungen (halb gemischt) oder auch Starts (gemischt); 27L Landung, Start, Landung
    add({ id: 'A', type: 'A321', rwy: 'L', nm: 3.2, ft: gsFt(3.2), kt: 145, gs: true, est: true, ph: 'gs' });
    const C = add({ id: 'C', type: 'A321', rwy: 'L', nm: 0, m: 'hold', kt: 0, ft: THR_FT, ph: 'hold', div: 30 });
    add({ id: 'E', type: 'A321', rwy: 'L', nm: 9.9, ft: gsFt(9.9), kt: 160, gs: true, est: true, ph: 'gs' });
    add({ id: 'B', type: 'A359', rwy: 'R', nm: 5.2, ft: gsFt(5.2), kt: 150, gs: true, est: true, ph: 'gs' });
    const D = o.mixed ? add({ id: 'D', type: 'A359', rwy: 'R', nm: 0, m: 'hold', kt: 0, ft: THR_FT, ph: 'hold', div: 0 }) : null;
    add({ id: 'F', type: 'A359', rwy: 'R', nm: o.mixed ? 12 : 9.4, ft: gsFt(o.mixed ? 12 : 9.4) > HIGH_FT ? HIGH_FT : gsFt(o.mixed ? 12 : 9.4), kt: 160, gs: true, est: true, ph: 'gs' });
    C.after = AC[0]; if (D) D.after = AC[3]; mk(0, 'gs');
    tick = t => { for (const a of [C, D]) if (a) { if (a.m === 'hold' && a.t0 === undefined && a.after.m === 'gnd') a.t0 = t + 3; if (a.m === 'ready' && !a.after.on) { a.m = 'roll'; a.ph = 'roll'; if (a === C) mk(t, 'roll'); else mk(t, 'roll2'); } } };
    end = o.mixed ? 325 : 265;
  }
  // Wartepunkt: neben der Piste auf dem Rollweg, 27L von Norden, 27R von Süden
  for (const a of AC) if (a.m === 'hold') { a.sd = a.rwy === 'L' ? -1 : 1; a.x = a.thr.x - 0.02; a.z = a.thr.z + a.sd * 0.125; a.trk = a.sd < 0 ? 180 : 0; }
  const step = (a, t, dt) => {
    const nm = nmOf(a), cr = crossOf(a);
    if (a.m === 'hold') { if (a.t0 !== undefined && t >= a.t0) { a.m = 'line'; a.ph = 'line'; a.w = 0; } return; }
    if (a.m === 'line') {   // geradeaus, dann Viertelkreis (45 m) auf die Mittellinie, 12 kt
      a.w += 0.0062 * dt; const L1 = 0.08, r = 0.045, q = a.w - L1, x0 = a.thr.x - 0.02, z0 = a.thr.z + a.sd * 0.125;
      if (q <= 0) { a.z = z0 - a.sd * a.w; return; }
      const b = Math.min(Math.PI / 2, q / r); a.x = x0 - r * (1 - Math.cos(b)); a.z = a.thr.z + a.sd * r * (1 - Math.sin(b)); a.trk = w360((a.sd < 0 ? 180 : 0) - a.sd * b / D2R);
      if (b >= Math.PI / 2) { const o2 = q - r * Math.PI / 2; a.x -= o2; a.trk = 270; a.z = a.thr.z; if (o2 > 0.02) a.m = 'ready'; } return;
    }
    if (a.m === 'ready') return;
    if (a.m === 'roll') { a.kt += (a.type === 'A321' ? 4.4 : 4.0) * dt; if (a.kt >= 150) { a.m = 'air'; a.ph = 'climb'; a.hdg = 270; a.alt = THR_FT + 5000; a.climb = 2600; a.ktT = 172; } }
    else if (a.m === 'gnd') { a.kt = Math.max(28, a.kt - 3.1 * dt); if (a.kt <= 28.01 && a.on) a.on = false; }
    else {
      if (a.ph === 'climb' && a.div && a.ft > THR_FT + 400) a.hdg = 270 - a.div;
      const des = a.hdg === null ? 270 + clampN(cr / 0.42 * 30, -30, 30) : a.hdg, err = w180(des - a.trk), bt = clampN(err * 1.6, -a.maxBank, a.maxBank);
      a.bank += clampN(bt - a.bank, -6 * dt, 6 * dt); a.trk = w360(a.trk + G0 * Math.tan(a.bank * D2R) / (a.kt * KT) / D2R * dt);
      if (a.hdg === null && !a.est && Math.abs(cr) < 0.06 && Math.abs(w180(a.trk - 270)) < 5) a.est = true;
      const h = gsFt(nm); if (!a.gs && a.est && a.ph === 'loc' && a.hdg === null && a.ft >= h - 40) { a.gs = true; a.ph = 'gs'; }
      const agl = a.ft - THR_FT, vT = a.gs ? (agl < 45 && a.ph === 'gs' ? -clampN(agl * 14 + 130, 150, 700) : clampN(-a.kt * 101.27 * Math.tan(GPA * D2R) + (h - a.ft) * 6, -1500, 200)) : clampN((a.alt - a.ft) * 5, -1000, a.climb || 1200);
      a.vs += clampN(vT - a.vs, -260 * dt, 260 * dt); a.ft += a.vs / 60 * dt;
      const kT = a.ktT || (a.ph === 'brk' || a.ph === 'back' ? 170 : nm > 11.5 && !a.fast ? 180 : nm > 4.8 ? a.fast ? Math.min(a.fast, 160) : 160 : a.vapp); a.kt += clampN(kT - a.kt, -1 * dt, 1.4 * dt);
      if (a.gs && a.ft <= THR_FT) { a.ft = THR_FT; a.vs = 0; a.bank = 0; a.trk = 270; a.m = 'gnd'; a.ph = 'land'; }
    }
    const d = dirT(a.trk), v = a.kt * KT / 1000 * dt; a.x += d.x * v; a.z += d.z * v;
  };
  let t = 0; const sub = 5;
  for (; t <= end + 1e-6; t += DT) {
    tick(t); for (const a of AC) a.S.push([a.x, a.z, a.ft, a.trk, a.bank, a.kt, a.vs, a.ph, a.on ? 1 : 0, a.est ? 1 : 0, a.gs ? 1 : 0]);
    for (let i = 0; i < sub; i++) for (const a of AC) step(a, t + i * DT / sub, DT / sub);
  }
  const R = { mode, o, AC, P, EV, end: (AC[0].S.length - 1) * DT, NM: a => nmOf(a) };
  // geringster Abstand A–B nach der Abweichung
  if (P.dev !== undefined) { let b = { d: 1e9 }; for (let i = Math.round(P.dev / DT); i < AC[0].S.length; i++) { const p = AC[0].S[i], q = AC[1].S[i], h = Math.hypot(p[0] - q[0], p[1] - q[1]) * 1000, v = Math.abs(p[2] - q[2]), d = Math.hypot(h, v * 0.3048); if (d < b.d) b = { d, h, v, t: i * DT }; } R.cpa = b; }
  if (mode === 'dep') { let m = 1e9; for (let i = 0; i < AC[0].S.length; i++) for (let k = 0; k < 3; k++) { const g = diagOf(R, k, i * DT); if (g !== null) m = Math.min(m, g); } R.minDiag = m; }
  return R;
}
const LERP = (a, b, u) => a + (b - a) * u;
function at(a, t) {
  const n = a.S.length, f = clampN(t / DT, 0, n - 1), i = Math.min(n - 2, Math.floor(f)), u = f - i, p = a.S[i], q = a.S[i + 1], s = u < 0.5 ? p : q;
  return { x: LERP(p[0], q[0], u), z: LERP(p[1], q[1], u), ft: LERP(p[2], q[2], u), trk: w360(p[3] + w180(q[3] - p[3]) * u), bank: LERP(p[4], q[4], u), kt: LERP(p[5], q[5], u), vs: LERP(p[6], q[6], u), ph: s[7], on: !!s[8], est: !!s[9], gs: !!s[10], nm: (LERP(p[0], q[0], u) - a.thr.x) / NMK };
}
const inAir = s => s.ft > THR_FT + 1 && s.on;
// Abstand über Eck zwischen Flugzeug k und k + 1 (benachbarte Endanflüge), solange beide fliegen; sonst null
function diagOf(R, k, t) { const a = at(R.AC[k], t), b = at(R.AC[k + 1], t); return inAir(a) && inAir(b) ? Math.hypot(a.x - b.x, a.z - b.z) / NMK : null; }
function sepOf(a, b) { return { h: Math.hypot(a.x - b.x, a.z - b.z) / NMK, v: Math.abs(a.ft - b.ft) }; }

/* ---------- Übungsfragen ---------- */
// [Thema, Frage, [richtig, falsch, falsch, falsch], Begründung]
const QBANK = [
  ['mode', 'Two parallel approaches run at the same time and no surveillance separation is prescribed between aircraft on the adjacent centre lines. What is this called?', ['Independent parallel approaches', 'Dependent parallel approaches', 'Segregated parallel operations', 'Semi-mixed operations'], 'Independent means that no separation minimum is applied between the two approach streams. A monitored NTZ protects them instead.'],
  ['mode', 'One runway is used only for arrivals, the parallel runway only for departures. What is this called?', ['Segregated parallel operations', 'Mixed operations', 'Dependent parallel approaches', 'Independent parallel departures'], 'Segregated operations: one runway for approaches, the other for departures.'],
  ['mode', 'Up to which angle between the extended centre lines are runways called near-parallel?', ['15°', '5°', '30°', '45°'], 'Near-parallel runways do not cross and their extended centre lines converge or diverge by 15° or less.'],
  ['mode', 'One runway handles arrivals only, the parallel runway handles arrivals and departures. What is this called?', ['Semi-mixed operations', 'Segregated operations', 'Mixed operations', 'Near-parallel operations'], 'Semi-mixed: one runway has a single task, the other one is mixed. Mixed: both runways do both.'],
  ['mode', 'What is the difference between dependent and independent parallel approaches?', ['Dependent: separation minima apply between aircraft on adjacent approaches', 'Dependent: only one runway has an ILS', 'Independent: the pilots keep their own separation', 'Independent: only allowed in VMC'], 'In dependent approaches a diagonal surveillance distance is kept between the two streams.'],
  ['dist', 'What is the minimum distance between the centre lines for independent parallel instrument approaches?', ['1,035 m', '760 m', '915 m', '610 m'], '1,035 m (3,400 ft), with suitable surveillance. 915 m is for dependent approaches, 760 m for departures and segregated operations.'],
  ['dist', 'What is the minimum distance between the centre lines for dependent parallel approaches?', ['915 m', '1,035 m', '760 m', '300 m'], '915 m (3,000 ft).'],
  ['dist', 'What is the minimum distance between the centre lines for independent parallel departures?', ['760 m', '915 m', '1,035 m', '1,525 m'], '760 m (2,500 ft), and the tracks must diverge right after take-off.'],
  ['dist', 'What is the minimum distance between the centre lines for segregated parallel operations with runways that are not staggered?', ['760 m', '1,035 m', '915 m', '300 m'], '760 m (2,500 ft). Only stagger towards the arriving aircraft allows less, down to 300 m.'],
  ['dist', 'Segregated operations: the arrival runway is staggered 300 m towards the arriving aircraft. What is the minimum distance now?', ['700 m', '760 m', '820 m', '460 m'], '30 m less for each 150 m of stagger: 2 × 30 = 60 m, so 760 − 60 = 700 m.'],
  ['dist', 'Segregated operations: the arrival runway is staggered 450 m away from the arriving aircraft. What distance should the centre lines have?', ['850 m', '670 m', '760 m', '915 m'], '30 m more for each 150 m: 3 × 30 = 90 m, so 760 + 90 = 850 m.'],
  ['dist', 'What is the lowest distance to which stagger can reduce the spacing for segregated operations?', ['300 m', '150 m', '610 m', '760 m'], 'The reduction stops at 300 m.'],
  ['ntz', 'What is the minimum width of the no transgression zone?', ['610 m', '300 m', '760 m', '1,035 m'], 'The NTZ is at least 610 m (2,000 ft) wide and lies in the middle between the extended centre lines.'],
  ['ntz', 'Where does the NTZ begin, seen from the runway?', ['At the nearer threshold', '1 NM before the threshold', 'At the outer marker', '400 ft above the threshold'], 'It runs from the nearer threshold out to the point where the 1,000 ft vertical separation is reduced.'],
  ['ntz', 'Two runways are 1,235 m apart. How wide is the inner part of each NOZ, between the centre line and a 610 m wide NTZ?', ['About 310 m', 'About 610 m', 'About 150 m', 'About 1,035 m'], '(1,235 − 610) / 2 = 312 m on each side.'],
  ['ntz', 'What is the normal operating zone (NOZ)?', ['Airspace on both sides of the ILS course in which normal approaches stay', 'The airspace between the two runways that nobody may enter', 'The obstacle free zone of the runway', 'The holding area for the approach'], 'The NOZ surrounds the final approach course. The NTZ lies between the two NOZ.'],
  ['ntz', 'Which conditions must be met before 1,000 ft vertical separation between two parallel approaches may be given up?', ['Both aircraft are established on their final approach courses', 'Both aircraft have each other in sight on TCAS', 'Both aircraft are below 2,000 ft', 'One aircraft has landed'], 'Until both are established, 1,000 ft vertically or 3 NM horizontally is required.'],
  ['ntz', 'What is the largest intercept angle when vectoring for independent parallel approaches?', ['30°', '45°', '15°', '60°'], 'The final vector meets the localizer at 30° or less, with at least 1 NM straight and level flight before it.'],
  ['ntz', 'How long must the aircraft fly level on the final approach course before the glide path intercept?', ['At least 2 NM', 'At least 5 NM', 'At least 0.5 NM', 'No level flight is needed'], 'At least 3.7 km (2.0 NM) established and level before the glide path.'],
  ['brk', 'An aircraft enters the NTZ. What does the controller do with the threatened aircraft on the other approach?', ['Instructs it to climb and turn away immediately', 'Asks it to report the traffic in sight', 'Tells it to continue and land', 'Clears it to the holding'], 'This is the break-out: an immediate climb and turn to an assigned heading and altitude.'],
  ['brk', 'What is the largest track change in a break-out where obstacle surfaces (PAOAS) are used?', ['45°', '30°', '90°', '15°'], 'The heading instruction must not differ by more than 45° from the final approach track.'],
  ['brk', 'Below which height above the threshold is no break-out heading given where PAOAS criteria are applied?', ['400 ft', '1,000 ft', '200 ft', '2,000 ft'], 'No heading instruction below 120 m (400 ft) above the threshold elevation.'],
  ['brk', 'During a break-out the controller says "turn left, climb", and TCAS gives an RA "descend". What do you do?', ['Follow the RA vertically and continue the turn', 'Follow the controller in both', 'Ignore both and continue on the ILS', 'Follow the RA and stop the turn'], 'The RA has priority in the vertical. It says nothing about the turn, so keep turning and report it to ATC.'],
  ['brk', 'When may the flight path monitoring of independent approaches end?', ['When visual separation is applied or the aircraft has landed', 'At 1,000 ft above the runway', 'When the glide path is intercepted', 'At the outer marker'], 'Or, after a missed approach, when the aircraft is at least 1 NM beyond the departure end of the runway and adequate separation exists.'],
  ['brk', 'By how much must the missed approach tracks of independent parallel approaches diverge?', ['At least 30°', 'At least 10°', 'At least 90°', 'They may be parallel'], 'At least 30°. The same value applies to dependent approaches.'],
  ['diag', 'How is the distance measured between aircraft on adjacent dependent approaches?', ['Diagonally between successive aircraft', 'Along the runway centre line only', 'Vertically only', 'As time over the threshold'], 'The minimum applies diagonally between successive aircraft on the two courses.'],
  ['diag', 'Centre lines 2,700 m apart, dependent approaches. Which diagonal distance applies?', ['2.0 NM', '1.0 NM', '1.5 NM', '3.0 NM'], 'More than 2,529 m: 2.0 NM (3.7 km).'],
  ['diag', 'What is the normal minimum distance between two aircraft on the same localizer course?', ['3 NM', '1 NM', '5 NM', '2 NM'], '3 NM (5.6 km), or 2.5 NM where prescribed, or more for wake turbulence.'],
  ['dpt', 'By how much must the tracks of independent parallel departures diverge immediately after take-off?', ['At least 15°', 'At least 45°', 'At least 5°', 'Not at all'], 'At least 15°. With RNAV or RNP departures 10° can be enough.'],
  ['dpt', 'Segregated operations: how far must the departure track diverge from the missed approach track of the other runway?', ['At least 30°', 'At least 15°', 'At least 10°', 'At least 90°'], 'At least 30° immediately after take-off, because a go-around may happen at any time.'],
  ['dpt', 'How soon after take-off must radar identify the aircraft in independent parallel departures?', ['Within 1 NM of the end of the runway', 'Within 5 NM of the end of the runway', 'At 5,000 ft', 'Radar is not needed'], 'Suitable surveillance must identify the aircraft within 1 NM (1.9 km) of the end of the runway.'],
];
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function makeQuestion(R, type, last) {
  let pool = QBANK.filter(q => (!type || q[0] === type) && q[1] !== last); const q = pool[Math.floor(R() * pool.length)], order = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return { type: q[0], q: q[1], a: order.map(i => q[2][i]), c: order.indexOf(0), why: q[3] };
}
if (typeof module !== 'undefined') module.exports = { NMK, FTK, w180, THR_FT, THR27, LOW_FT, HIGH_FT, NTZ_W, SP, thrOf, gsFt, gsNm, diagMin, segNeed, allowed, surv, innerNoz, fly, at, diagOf, sepOf, inAir, DT, PHN, QBANK, makeQuestion, rng };
