// Rechenkern für Abnormal Gear Landing (070), ohne Bild: im Browser und mit node (pruefen.js) nutzbar. Braucht LW (seitenwind/).
// Landung einer A321neo, der ein oder mehrere Fahrwerksbeine fehlen: Anflug nach Vorgabe, ab dem Aufsetzen Kräfte an jedem Punkt,
// der den Boden berühren kann (Räder, Gondeln, Rumpfunterseite, Heck, Flügel). Dazu Ausfahren von Hand und normal, Warten, Notrutschen.
// Reibung, Ruderkräfte, Zeiten und Verbrauch sind Lehrwerte, keine Herstellerdaten.
// Welt und Winkel wie in LW: x = Landerichtung, y oben, z rechts; psi Nase rechts, th Nase hoch, ph rechts hängend (rad).
const AG = (() => {
  const { clamp, lerp, smooth, AC } = LW, G = 9.80665, KT = 0.514444, FT = 0.3048, DEG = Math.PI / 180, RHO = 1.225;
  const RWY = 2800, ZFW = 62, BURN = 2.4;                                    // Piste (m), Masse ohne Treibstoff (t), Verbrauch im Warten (t/h)
  // Welche Beine stehen: l, r Hauptfahrwerk, n Bugfahrwerk; skew: Bugräder quer
  const GEAR = {
    down: { n: 'All down', l: 1, r: 1, nw: 1 }, nose: { n: 'Nose gear up', l: 1, r: 1, nw: 0 }, skew: { n: 'Nose wheels turned 90°', l: 1, r: 1, nw: 1, skew: 1 },
    left: { n: 'Left main gear up', l: 0, r: 1, nw: 1 }, right: { n: 'Right main gear up', l: 1, r: 0, nw: 1 }, mains: { n: 'Both main gears up', l: 0, r: 0, nw: 1 }, up: { n: 'All up', l: 0, r: 0, nw: 0 },
  };
  // wie in LW: Höhe eines Punkts, wenn der Nullpunkt auf H steht; Kraft eines Hauptfahrwerks bei Einfederung c und Geschwindigkeit v
  const hp = (p, H, th, ph) => H + (p[0] * Math.sin(th) + p[1] * Math.cos(th)) * Math.cos(ph) - p[2] * Math.sin(ph);
  const tyre = (c, v) => c <= 0 ? 0 : Math.max(0, 330e3 * Math.pow(c / 0.24, 1.4) + (c > AC.EXT ? 2.2e6 * (c - AC.EXT) : 0) + v * (v > 0 ? 105e3 : 60e3) * Math.min(1, c / 0.14));
  /* ---------- Punkte, die ohne Rad aufsetzen (am Modell a321neo/ gemessen) ---------- */
  const PTS = [
    ...[-1, 1].flatMap(s => [[3.6, 0.6], [5.5, 0.47], [6.8, 0.47]].map(q => ({ k: s < 0 ? 'nacL' : 'nacR', p: [q[0], q[1], 5.75 * s] }))),
    ...[-0.6, 3.5].map(x => ({ k: 'belly', p: [x, 1.44, 0] })), ...[[16.0, 1.75], [17.53, 1.823], [18.57, 1.902], [19.61, 1.987]].map(q => ({ k: 'noseB', p: [q[0], q[1], 0] })),
    ...[[-9.0, 1.77], [-9.61, 1.805], [-10.78, 1.919], [-11.66, 2.043], [-12.55, 2.188], [-13.72, 2.424]].map(q => ({ k: 'tailB', p: [q[0], q[1], 0] })),
    ...[-1, 1].flatMap(s => [{ k: 'flap', p: [-3.43, 2.325, 9.03 * s] }, { k: 'flap', p: [-4.25, 2.665, 11.72 * s] }, { k: 'tip', p: [-4.3, 4.0, 17 * s] }]),
  ];
  const KS = ['nacL', 'nacR', 'belly', 'noseB', 'tailB', 'flap', 'tip'], MU = { nacL: 0.25, nacR: 0.25, belly: 0.27, noseB: 0.25, tailB: 0.27, flap: 0.25, tip: 0.25 };
  const EL = 3.2e6, RO = 0.15, XG = 1.8, CR = 0.14;                          // CR: so weit drückt sich die Gondel ein (m). Kraft des Höhenruders bei 70 m/s (Nm), Wirkung der Querruder
  const DEF = { gear: 'left', spo: 0, rev: 0, off: 'ok', hold: 'ok', wind: 0, fuel: 3, aft: 0, brk: 'ok' };
  const full = c => Object.assign({}, DEF, c), mass = f => (ZFW + f) * 1000, vapp = m => LW.vref(m) + 5;
  const side = g => g === 'left' ? -1 : g === 'right' ? 1 : 0, isNose = g => g === 'nose' || g === 'skew', both = g => g === 'mains' || g === 'up';
  // Tiefster Punkt über dem Boden, wenn der Nullpunkt auf 0 steht (Beine ganz ausgefahren)
  function low(g, th, ph) { let m = 9; for (const q of PTS) m = Math.min(m, hp(q.p, 0, th, ph)); if (g.l) m = Math.min(m, hp([0, 0, -AC.zm], 0, th, ph) - AC.EXT); if (g.r) m = Math.min(m, hp([0, 0, AC.zm], 0, th, ph) - AC.EXT); if (g.nw) m = Math.min(m, hp([AC.xn, 0, 0], 0, th, ph) - AC.EXT); return m; }

  /* ---------- Landung ---------- */
  const TH0 = 5.6 * DEG, H0 = 46, FPM0 = 140;
  function start(c) {
    c = full(c); const g = GEAR[c.gear], m = mass(c.fuel), va = vapp(m), xg = XG - (c.aft ? 0.35 : 0), hc = -low(g, TH0, 0);
    // Anflug: Gleitweg 3°, ab 12 m abfangen bis 140 ft/min; rückwärts gerechnet, damit das Aufsetzen bei 420 m liegt
    const v0 = va * KT, vt = (va - 4) * KT, sg = v0 * Math.tan(3 * DEG), s1 = FPM0 * FT / 60, hF = 12, k = (sg - s1) / hF, tF = Math.log(sg / s1) / k, tG = (H0 - hF) / sg, T = tG + tF;
    return { c, g, m, xg, va, hc, t: 0, T, tG, tF, sg, s1, k, hF, v0, vt, x: 420 - tG * v0 - tF * (v0 + vt) / 2, z: 0, H: H0 + hc, th: 3.2 * DEG, ph: 0, psi: 0, u: v0, w: 0, vy: -sg, q: 0, p: 0, r: 0, el: 0, sx: 0, dr: 0, sp: 0, rv: 0, nL: 0.45, nR: 0.45, onL: 1, onR: 1, brL: 0, brR: 0, cL: 0, cR: 0, cN: 0, N: {}, air: 1, a: 0, metal: 0, dist: 0, hyd: 1, held: 1, ev: [], td: [], zMax: 0, fire: 0, hot: 0, imp: 0 };
  }
  const ev = (s, k, o) => { if (!s.ev.some(e => e.k === k)) s.ev.push(Object.assign({ k, t: s.t, x: s.x, kt: s.u / KT }, o)); };
  // i: { el Höhenruder −1 … 1 (Nase hoch +), ail −1 … 1 (rechts +), ped −1 … 1, bL, bR Bremsen 0 … 1, spo, rev, offL, offR }
  function step(s, i, dt) {
    const { c, g, m } = s, W = m * G;
    if (i.offL && s.onL) { s.onL = 0; ev(s, i.offR ? 'offB' : 'offL'); s.tOff = s.tOff || s.t; } if (i.offR && s.onR) { s.onR = 0; ev(s, 'offB'); s.tOff = s.tOff || s.t; }
    const spool = (n, on) => n + ((on ? s.air ? 0.45 : 0.25 : 0) + (on && s.rv > 0.3 ? 0.4 : 0) - n) * Math.min(1, dt / (on ? 1.6 : 2.6)); s.nL = spool(s.nL, s.onL); s.nR = spool(s.nR, s.onR);
    if (s.air && !s.td.length) {                                             // Anflug und Abfangen: vorgegebener Weg
      s.t += dt; const u = s.t - s.tG; let h; if (u < 0) { h = H0 - s.sg * s.t; s.vy = -s.sg; } else { const e = Math.exp(-s.k * u); s.vy = -s.sg * e; h = s.hF - s.sg * (1 - e) / s.k; s.u = lerp(s.v0, s.vt, clamp(u / s.tF, 0, 1)); s.th = lerp(3.2 * DEG, TH0, smooth(u, 0, s.tF * 0.9)); }
      s.x += s.u * dt; s.H = Math.max(0, h) + s.hc; s.alt = Math.max(0, h);
      if (h <= 0 || s.t >= s.T) { s.alt = 0; s.H = s.hc; s.air = 0; s.vy = -s.s1; s.td.push({ t: s.t, x: s.x, z: 0, fpm: s.s1 / FT * 60, kt: s.u / KT }); ev(s, 'td'); }
      return s;
    }
    s.t += dt; const V = Math.max(0.5, s.u), cp = Math.cos(s.psi), sn = Math.sin(s.psi), wz = -c.wind * 15 * KT * (side(c.gear) || 1), vz = s.w, be = Math.atan2(vz - wz, Math.max(8, V)) - s.psi, qd = 0.5 * RHO * V * V, qS = qd * AC.S;
    s.hyd = s.tOff !== undefined && !s.onL && !s.onR ? 1 - 0.6 * smooth(s.t - s.tOff, 28, 40) : 1; if (s.pre) s.hyd = 0.4;
    const lim = (a, b, rt) => a + clamp(b - a, -rt * dt, rt * dt); s.el = lim(s.el, clamp(i.el, -1, 1), 2.2); s.sx = lim(s.sx, clamp(i.ail, -1, 1), 2.4); s.dr = lim(s.dr, clamp(i.ped, -1, 1), 2); s.brL = lim(s.brL, clamp(i.bL, 0, 1), 1.6); s.brR = lim(s.brR, clamp(i.bR, 0, 1), 1.6);
    s.sp = lim(s.sp, i.spo ? 1 : 0, 2.5); s.rv = lim(s.rv, i.rev && s.onL && s.onR ? 1 : 0, 0.8);
    /* Luft: Auftrieb fällt mit Fahrt, Pitch und Spoilern */
    const ga = s.vy / V, al = s.th - ga, cl = clamp(AC.CL0 + AC.CLa * al, -0.4, 2.6) * (1 - 0.78 * s.sp), L = qS * cl, D = qS * (AC.CD0 + cl * cl / 33 + 0.09 * s.sp);
    const thr = 21000 * (s.nL + s.nR) * (1 - s.rv) - s.rv * 95000 * clamp(V / 60, 0.1, 1);
    /* Kontaktpunkte */
    let Fy = L - W, Mp = 0, Mr = 0, My = 0, Fx = thr - D, Fz = 0; const sth = Math.sin(s.th), cth = Math.cos(s.th), N = {}; for (const k of KS) N[k] = 0;
    const put = (p, F, fx, fz) => { const X = p[0] - s.xg; Fy += F; Mp += F * X * cth + fx * (AC.hg - 0.3); Mr -= F * p[2]; Fx += fx; Fz += fz; My += fz * X - fx * p[2]; Mr -= fz * AC.hg; };
    for (const q of PTS) { const p = q.p, h = hp(p, s.H, s.th, s.ph), v = s.vy + (p[0] - s.xg) * s.q * cth - p[2] * s.p; if (h >= 0) continue; const nac = q.k[0] === 'n' && q.k[1] === 'a', F = nac ? clamp(Math.min(-h * 1.5e6, 45e3) + Math.max(0, -h - CR) * 5e6 - v * 5e4, 0, 3e6) : clamp(-h * 5e6 - v * 2.4e5, 0, 4e6); if (F <= 0) continue; if (!N[q.k] && !s.seen?.[q.k]) { (s.seen = s.seen || {})[q.k] = 1; ev(s, q.k, { v: -v }); if (v < s.imp) s.imp = v; }
      N[q.k] += F; const vx = V - s.r * p[2], vl = vz * cp - V * sn + (p[0] - s.xg) * s.r, vv = Math.hypot(vx, vl) + 0.4, f = MU[q.k] * F; put(p, F, -f * vx / vv, -f * vl / vv); }
    const wheel = (p, br, nose) => { const h = hp(p, s.H, s.th, s.ph), cc = AC.EXT - h; if (cc <= 0) return 0; const v = -(s.vy + (p[0] - s.xg) * s.q * cth - p[2] * s.p), F = nose ? Math.max(0, 75e3 * Math.pow(cc / 0.24, 1.6) + (cc > AC.EXT ? 2.4e6 * (cc - AC.EXT) : 0) + v * 4.2e4 * Math.min(1, cc / 0.05)) : tyre(cc, v); if (F <= 0) return [cc, 0];
      const vl = vz * cp - V * sn + (p[0] - s.xg) * s.r, k0 = Math.max(4, V); let fx = -0.016 * F, fz = 0; if (nose && g.skew) { fx = -0.42 * F * V / (V + 0.5); } else { const st = nose ? s.dr * 6 * DEG * clamp(1.25 - V / 75, 0.12, 1) * (s.nws === 0 ? 0 : 1) : 0, b = nose ? 0 : Math.min(br * 3.0 * m / 2, 0.42 * F) * (V > 0.4 ? 1 : V / 0.4); fx -= b; const cap = Math.sqrt(Math.max(0, (0.62 * F) ** 2 - b * b)); fz = -cap * clamp((vl / k0 - st) / 0.1, -1, 1); } put(p, F, fx, fz); return [cc, F]; };
    const wl = g.l ? wheel([0, 0, -AC.zm], s.brL) || [0, 0] : [0, 0], wr = g.r ? wheel([0, 0, AC.zm], s.brR) || [0, 0] : [0, 0], wn = g.nw ? wheel([AC.xn, 0, 0], 0, 1) || [0, 0] : [0, 0]; s.cL = clamp(wl[0], 0, AC.EXT); s.cR = clamp(wr[0], 0, AC.EXT); s.cN = clamp(wn[0], 0, AC.EXT); s.FN = wn[1]; if (wn[1] > 0) ev(s, 'noseT');
    /* Ruder: Höhenruder gegen das Kippen nach vorn, Querruder gegen das Kippen zur Seite */
    const au = (V / 70) ** 2 * s.hyd; s.cap = EL * au; s.capR = qS * AC.b * RO * s.hyd; s.lw = L / W; Mp += s.el * s.cap - s.q * 2.4e6 * (V / 70) - qS * AC.c * 1.1 * (al - 8 * DEG); Mr += s.sx * s.capR - s.p * 3.2e6 * (V / 70);
    My += qS * AC.b * (0.19 * be + 0.13 * s.dr * 25 * DEG * s.hyd * (1 - 0.35 * s.rv) - 0.28 * s.r * AC.b / (2 * V)); Fz -= qS * 0.4 * be; if (s.rv > 0.1 && (N.nacL || N.nacR)) My += (N.nacL ? -1 : 1) * 1.5e5 * s.rv;
    s.q += Mp / AC.Iy * dt; s.p += Mr / AC.Ix * dt; s.r += My / AC.Iz * dt; const a = Fx / m; if (s.u > 0) s.u = Math.max(0, s.u + a * dt); s.a = -a; s.vy += Fy / m * dt; s.w += Fz / m * dt; if (s.u < 0.6) { s.w *= 1 - dt * 6; s.r *= 1 - dt * 6; if (s.u < 0.25) s.u = Math.max(0, s.u - dt); }
    s.th += s.q * dt; s.ph += s.p * dt; s.psi += s.r * dt; s.x += s.u * dt; s.z += s.w * dt; const yc = (s.yc === undefined ? s.H + s.xg * sth + AC.hg * cth : s.yc) + s.vy * dt; s.yc = yc; s.H = yc - s.xg * Math.sin(s.th) - AC.hg * Math.cos(s.th);
    s.N = N; s.dist += s.u * dt; s.alt = 0; const met = N.nacL + N.nacR + N.belly + N.noseB + N.tailB + N.flap + N.tip; s.met = met; s.pdM = Math.max(s.pdM || 0, Math.abs(s.dr)); if (met > 0 && s.u > 0.3) { s.metal += s.u * dt; if (!s.ev.some(e => e.k === 'metal')) ev(s, 'metal', { v: Math.max(0, ...s.ev.filter(e => e.v).map(e => e.v)) }); }
    // Triebwerk läuft noch, wenn die Gondel schleift: Treibstoff wird gefördert, Brandgefahr
    if ((N.nacL && s.onL) || (N.nacR && s.onR)) { s.hot += dt; if (s.hot > 1.2) { s.fire = Math.min(1, s.fire + dt / 3); ev(s, 'fire'); } } else if (s.fire) s.fire = Math.min(1, s.fire + dt / 6);
    if (Math.abs(s.z) > Math.abs(s.zMax)) s.zMax = s.z; if (Math.abs(s.z) + AC.zm > 22.5) ev(s, 'off'); if (s.x > RWY) ev(s, 'end'); return s;
  }
  /* ---------- Pilot nach Skript ---------- */
  // Bremsen: 'ok' sanft, solange etwas in der Luft gehalten wird; 'hard' voll ab dem Aufsetzen. hold: 'ok' | 'drop' sofort loslassen | 'long' halten, bis das Ruder nicht mehr reicht
  function pilot(s) {
    const c = s.c, gk = c.gear, sd = side(gk), P = s.P || (s.P = {}), tt = s.td.length ? s.t - s.td[0].t : -1, i = { el: 0, ail: 0, ped: 0, bL: 0, bR: 0, spo: c.spo && tt > 0.3, rev: c.rev && tt > 1.2 && s.u > 36, offL: 0, offR: 0 };
    if (c.off === 'early') { i.offL = i.offR = 1; s.pre = 1; }
    if (tt < 0) { if (c.off === 'ok' && both(gk) && s.alt < 6) i.offL = i.offR = 1; if (c.off === 'ok' && sd && s.alt < 6) i[sd < 0 ? 'offL' : 'offR'] = 1; return i; }
    const met = s.met > 0, nose = isNose(gk);
    /* Nase; hold 'live': s.hv 1 … 0 kommt vom Regler der Übung */
    const need = s.m * G * (s.xg * clamp(1 - (s.lw === undefined ? 1 : s.lw), 0, 1) + s.brL * 0.25), cap = s.cap || EL; let tgt = 0, rate = c.hold === 'live' && nose ? 7 : 1.6;
    if (nose) { if (c.hold === 'ok') { if (!P.dn && (cap < need * 1.45 || s.u < 47)) { P.dn = s.t; P.th = s.th; ev(s, 'lower'); } tgt = P.dn ? P.th - (s.t - P.dn) * 1.15 * DEG : 4.6 * DEG; } else tgt = c.hold === 'live' ? lerp(-8, 4.6, s.hv) * DEG : c.hold === 'drop' ? -9 * DEG : 4.6 * DEG; }
    else if (both(gk)) tgt = TH0; else { tgt = Math.max(-0.6 * DEG, TH0 - tt * 1.6 * DEG); }
    const qc = clamp((tgt - s.th) * 1.6, -rate * DEG, rate * DEG), hold = (qc - s.q) * 16e6 + need; i.el = clamp(hold / cap, -1, 1);
    if (nose && c.hold === 'drop') i.el = -0.12; if (nose && met) i.el = 0;
    /* Flügel */
    if (sd) { const cR = s.capR || 1e6, w = -sd; if (c.hold === 'ok') { if (!P.dn && (s.wing > 0.86 || s.u < 46)) { P.dn = s.t; P.ph = s.ph; ev(s, 'lower'); } }
      const pt = c.hold === 'live' ? sd * lerp(8, 0, s.hv) * DEG : P.dn ? P.ph + sd * (s.t - P.dn) * 1.0 * DEG : 0; i.ail = clamp(((pt - s.ph) * 26e6 - s.p * 14e6) / cR + (P.ai = clamp((P.ai || 0) + (pt - s.ph) * 0.12, -1.2, 1.2)), -1, 1); s.wing = lerp(s.wing || 0, Math.abs(i.ail), 0.02); if (c.hold === 'drop') i.ail = tt < 0.6 ? w * 0.3 : 0; }
    /* Richtung: Pedale, dazu die Bremse auf der Gegenseite */
    const ps = both(gk) ? clamp(-s.z * 0.02 - s.w * 0.09, -0.16, 0.16) : clamp(-s.z * 0.011 - s.w * 0.02, -0.05, 0.05), e = ps - s.psi; P.i = clamp((P.i || 0) + e * 0.02, -0.7, 0.7); i.ped = clamp(e * 14 - s.r * 16 + P.i, -1, 1);
    const db = clamp((e * 10 - s.r * 14 + P.i * 0.8), -1, 1); let b = c.brk === 'hard' ? 1 : nose ? s.N.noseB && (P.tn = P.tn || s.t) && s.t > P.tn + 0.8 ? 0.62 : tt > 3 ? 0.2 : 0 : both(gk) ? 0 : sd ? met ? 0.45 : tt > 2.5 ? 0.12 : 0 : tt > 1 ? 0.62 : 0; if (gk === 'skew' && s.FN > 0) b = c.brk === 'hard' ? 1 : 0.62;
    const kb = nose ? b * 0.9 : 0.9; i.bL = clamp(b - Math.max(0, db) * kb, 0, 1); i.bR = clamp(b - Math.max(0, -db) * kb, 0, 1); if (met && sd) { if (sd < 0) i.bR = clamp(b + db * 0.8, 0, 1); else i.bL = clamp(b - db * 0.8, 0, 1); }
    /* Triebwerke */
    if (c.off === 'ok' && nose && (P.dn || s.u < 45 || (c.hold === 'drop' && tt > 1.2))) i.offL = i.offR = 1; if (c.off === 'ok' && sd && met) i.offL = i.offR = 1; if (c.off === 'late' && s.u < 1) i.offL = i.offR = 1; if (gk === 'down' && s.u < 0.5) i.offL = i.offR = 0;
    return i;
  }
  const KEEP = ['t', 'x', 'z', 'th', 'ph', 'psi', 'cL', 'cR', 'cN', 'el', 'sx', 'dr', 'brL', 'brR', 'nL', 'nR', 'onL', 'onR', 'fire', 'metal', 'met', 'alt', 'air', 'a', 'hyd'];
  const snap = s => { const o = {}; for (const k of KEEP) o[k] = s[k] || 0; o.h = s.H; o.spo = s.sp; o.rev = s.rv; o.gs = s.u / KT; o.vz = s.w; for (const k of KS) o['N' + k] = s.N[k] || 0; o.capP = s.cap ? clamp(s.cap / Math.max(1, s.m * G * s.xg * (1 - s.lw)), 0, 3) : 3; o.wing = s.wing || 0; return o; };
  // ganze Landung; o.on(s, i) darf die Eingaben ändern
  function land(c) { const s = start(c), tr = [snap(s)], dt = 1 / 400; let k = 0, tS = 0; for (; k < 400 * 130; k++) { step(s, pilot(s), dt); if (k % 20 === 19) tr.push(snap(s)); if (s.u < 0.05 && s.td.length) { if (!tS) { tS = s.t; ev(s, 'stop'); } if (s.t > tS + 6) break; } } return pack(s, tr); }
  function pack(s, tr) { const e = k => s.ev.find(q => q.k === k), st = e('stop'), me = e('metal'); return { tr, ev: s.ev, td: s.td, e, T: s.t, c: s.c, stop: st ? st.x : s.x, roll: (st ? st.x : s.x) - (s.td[0] ? s.td[0].x : 0), zMax: s.zMax, ped: s.pdM || 0, metal: s.metal, vm: me ? me.kt : 0, imp: -s.imp, fire: !!e('fire'), off: !!e('off'), over: !!e('end'), va: s.va, m: s.m }; }
  // Urteil: [Farbe, Titel, Satz]
  function judge(R) {
    const g = R.c.gear; if (R.off) return ['bad', 'Off the side of the runway', 'The scraping side pulled the aircraft off the centreline.']; if (R.over) return ['bad', 'Off the end of the runway', 'Too much speed was left.'];
    if (R.fire) return ['bad', 'Fire at the engine', 'The engine was still running when the nacelle touched the runway.']; if (R.imp > HARD) return ['bad', 'It fell onto the runway', `The metal hit the ground at ${R.imp.toFixed(1)} m/s. Lower it while the controls still work.`];
    if (R.c.off === 'early') return ['warn', 'Engines off too early', 'The hydraulic pressure was falling before touchdown. The controls got weak.']; if (g !== 'down' && !both(g) && R.vm > R.va * 0.88) return ['warn', 'On the metal too fast', `Contact at ${Math.round(R.vm)} kt means a long scrape.`];
    return ['ok', g === 'down' ? 'Normal landing' : 'Good abnormal landing', g === 'down' ? 'All three legs carry the load.' : `First metal contact at ${Math.round(R.vm)} kt, ${Math.round(R.metal / 10) * 10} m of scraping.`];
  }
  const HARD = 1.35;
  return { G, KT, FT, DEG, RWY, ZFW, BURN, GEAR, PTS, KS, DEF, HARD, full, mass, vapp, side, isNose, both, low, hp, start, step, pilot, snap, land, pack, judge };
})();
if (typeof module !== 'undefined') module.exports = AG;
