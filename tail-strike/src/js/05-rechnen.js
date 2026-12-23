// Rechnungen für Tail Strike & Bounced Landing (070), ohne Bild: im Browser und mit node (pruefen.js) nutzbar.
// Der Rechenkern (sechs Freiheitsgrade, Federbeine, Reifen, Bodeneffekt, Heckberührung) kommt aus seitenwind/src/js/05-rechnen.js. Neu sind
// der Start mit der Rotation (takeoff), die Landung mit Hüpfer, Ziehen, Drücken und Durchstarten (land), die Pitchgrenze zu jedem Zeitpunkt
// (limitAt) und die Bewertung von Hand geflogener Starts und Hüpfer. Beiwerte sind Lehrwerte, keine Herstellerdaten.
// SI innen. Welt: x = Pistenrichtung ab der Schwelle 27, y = oben, z = rechts. Winkel in rad: psi Nase rechts, th Nase hoch, ph rechts hängend.
const LW = (() => {
  const G = 9.80665, KT = 0.514444, FT = 0.3048, DEG = Math.PI / 180, RHO = 1.225;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sgn = v => v < 0 ? -1 : 1;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const RWY = { len: 2800, w: 45, hdg: 270 }, FPM = FT / 60;

  /* ---------- Geschwindigkeiten (Lehrwerte) ---------- */
  const SURF = { dry: { n: 'Dry', mu: 0.62, br: 0.42, max: 38 }, wet: { n: 'Wet', mu: 0.34, br: 0.26, max: 38 }, slip: { n: 'Slippery', mu: 0.115, br: 0.115, max: 15 } };
  const vref = m => 135 * Math.sqrt(m / 71000);                              // VLS in Landekonfiguration (Lehrwert)
  const apprCor = head => clamp(head / 3, 5, 15);                            // Zuschlag: ein Drittel des Gegenwinds, 5 bis 15 kt
  const vapp = (m, head) => vref(m) + apprCor(head);
  const vrot = m => 147 * Math.sqrt(m / 89000);                              // VR in Startkonfiguration
  const MTO = 89000;

  /* ---------- Masse des Flugzeugs (aus dem Modell a321neo/ gemessen) ---------- */
  // Nullpunkt: am Boden zwischen den Hauptfahrwerken bei ganz eingefedertem Bein. EXT: so viel länger ist das Bein in der Luft.
  const AC = { m: 71000, S: 122.6, b: 35.8, c: 4.19, Ix: 2.4e6, Iy: 5.65e6, Iz: 7.6e6, xg: 1.28, hg: 3.3, zm: 3.795, xn: 16.9, EXT: 0.33, xc: 19.4, CL0: 1.215, CLa: 5.7, CD0: 0.103, T0: 285000, Tidle: 14000 };
  const TAILP = [-12.25, 2.094], ENGP = [[6.1, 0.49, 6.0], [5.53, 0.58, 6.24]], TIPP = [[-3.06, 3.97, 16.96], [-4.31, 4.07, 17.06]], FLAPP = [[-4.25, 2.67, 11.75]];
  // Höhe eines Punkts, wenn der Nullpunkt auf H steht
  const hp = (p, H, th, ph) => { const y = p[0] * Math.sin(th) + p[1] * Math.cos(th); return H + y * Math.cos(ph) - (p[2] || 0) * Math.sin(ph); };
  // Flugzeug steht mit Pitch und Querlage (Grad) auf dem tieferen Rad, Bein ganz ausgefahren (ext = 1) oder eingefedert (0): Abstände in m
  function clear(thD, phD, ext) {
    const th = thD * DEG, ph = Math.abs(phD) * DEG, H = (ext ? AC.EXT * ext : 0) + (AC.zm + 0.46) * Math.sin(ph), low = L => Math.min(...L.map(p => hp(p, H, th, ph)));
    const o = { tail: hp(TAILP, H, th, ph), eng: low(ENGP), tip: Math.min(low(TIPP), low(FLAPP)) }; o.min = Math.min(o.tail, o.eng, o.tip); o.who = o.min === o.tail ? 'tail' : o.min === o.eng ? 'eng' : 'tip'; return o;
  }
  // Grenzen: Pitch bis zur Heckberührung, Querlage bis Triebwerk oder Flügel (Grad)
  const solve = f => { let a = 0, b = 40; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; } return a; };
  const pitchLimit = ext => solve(t => clear(t, 0, ext).tail), bankLimit = (thD, ext) => solve(p => { const c = clear(thD, p, ext); return Math.min(c.eng, c.tip, c.tail); });

  // Pitch, bei dem das Heck jetzt aufsetzen würde: Nullpunkt steht auf H (m über dem Boden). In der Luft wächst der Platz.
  const limitAt = H => solve(t => hp(TAILP, Math.max(0, H), t * DEG, 0));

  /* ---------- Zustand ---------- */
  // o: { cross, head (kt), gust (kt über dem Mittel), surf, kt (IAS), h (m), m, z (m neben der Achse) }
  function newPlane(o) {
    o = Object.assign({ cross: 0, head: 0, gust: 0, surf: 'dry', h: 90, z: 0 }, o); const m = o.m || AC.m, va = o.kt || vapp(m, o.head);
    const s = { t: 0, o, m, vapp: va, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, psi: 0, th: 0, ph: 0, r: 0, q: 0, p: 0, T: 0, lev: 0.2, conf: 5, gear: 1, spo: 0, rev: 0, brk: 0, dr: 0, sx: 0, sy: 0, gl: 0, gr: 0, gn: 0, gT: 0, air: true, g: 1, tail: 9, ev: [], td: [], hMax: 0, tAir: 0, tl: 0 };
    const w = wind(s, o.h), V = va * KT, gam = -3 * DEG, vh = Math.sqrt(V * V - w.z * w.z);   // Spur auf der Achse
    s.vx = (vh - w.x * -1) ; s.vx = vh + w.x; s.vy = Math.tan(gam) * s.vx; s.vz = 0; s.psi = Math.atan2(-w.z, vh); s.z = o.z - AC.xc * 0 + 0;
    const a = (m * G * Math.cos(gam) / (0.5 * RHO * V * V * AC.S) - AC.CL0) / AC.CLa; s.th = a + Math.asin(s.vy / V); s.y = o.h + AC.hg + AC.xg * s.th; s.x = (15.2 - o.h) / Math.tan(3 * DEG); s.z = o.z - (AC.xc - AC.xg) * Math.sin(s.psi);
    s.T = Math.max(AC.Tidle, 0.5 * RHO * V * V * AC.S * 0.225 + m * G * Math.sin(gam)); s.lev = s.T / AC.T0; s.V = V; s.b = 0; s.H = o.h; s.kt = va; s.Tr = s.T; return s;
  }
  // Wind in der Höhe h (m): am Boden schwächer; Böen als feste Folge von Schwankungen
  function wind(s, h) {
    const o = s.o, k = Math.pow(clamp(h, 2, 90) / 10, 0.08), t = s.t, gu = o.gust ? o.gust * (0.55 * Math.sin(t * 0.9 + 1) + 0.3 * Math.sin(t * 2.1) + 0.25 * Math.sin(t * 3.7 + 2)) : 0, tot = Math.hypot(o.cross, o.head) || 1, f = k * (1 + gu / tot);
    return { x: -o.head * KT * f, z: o.cross * KT * f };                      // bläst nach hinten und (von links) nach rechts
  }
  const tyre = (c, v) => c <= 0 ? 0 : Math.max(0, 330e3 * Math.pow(c / 0.24, 1.4) + (c > AC.EXT ? 2.2e6 * (c - AC.EXT) : 0) + v * (v > 0 ? 105e3 : 60e3) * Math.min(1, c / 0.14));
  const ev = (s, k, o) => { if (s.ev.some(e => e.k === k)) return; s.ev.push(Object.assign({ k, t: s.t, x: s.x }, o)); };

  /* ---------- Ein Schritt ---------- */
  // c: { x: Stick rechts (−1 … 1), y: Stick ziehen, ped: Pedal rechts, lev: 'app' | 'idle' | 'toga', brk: 0 … 1 (Verzögerung), rev: 0 … 1, th: Pitch-Vorgabe (rad, nur Skript), qmax }
  function step(s, c, dt) {
    const m = s.m, W = m * G, cs = Math.cos(s.psi), sn = Math.sin(s.psi), w = wind(s, s.H), ax = s.vx - w.x, ay = s.vy, az = s.vz - w.z, V = Math.max(1, Math.hypot(ax, ay, az)), qS = 0.5 * RHO * V * V * AC.S;
    const chi = Math.atan2(az, Math.max(1, ax)), be = chi - s.psi, ga = Math.asin(clamp(ay / V, -1, 1)), al = s.th - ga, gnd = s.gl + s.gr > 0;
    s.sx += (clamp(c.x || 0, -1, 1) - s.sx) * Math.min(1, dt * 9); s.sy += (clamp(c.y || 0, -1, 1) - s.sy) * Math.min(1, dt * 9); s.dr += clamp(clamp(c.ped || 0, -1, 1) - s.dr, -dt * 1.9, dt * 1.9);
    /* Auftrieb, Widerstand, Bodeneffekt */
    const he = Math.max(0.3, s.H + 3.2), sg = Math.exp(-2.48 * Math.pow(2 * he / AC.b, 0.768)), kf = s.kf || (s.conf >= 4.5 ? 1 : 0.88);
    let cl = (AC.CL0 * kf + AC.CLa * al) * (1 + 0.09 * sg); const st = 15 * DEG; if (al > st) cl -= (al - st) * 9; cl = clamp(cl, -0.6, 2.75); const clC = cl; cl *= 1 - 0.78 * s.spo;
    const cd = AC.CD0 - (s.conf < 4.5 ? 0.022 : 0) - 0.018 * (1 - s.gear) + clC * clC / (Math.PI * 10.45 * 0.8) * (1 - sg) + 0.09 * s.spo, L = qS * cl, D = qS * cd;
    /* Schub: Automatik hält Vapp, bis die Hebel im Leerlauf stehen */
    let Tc = AC.Tidle; if (c.lev === 'toga') Tc = AC.T0 * (1 - 0.25 * V / 80); else if (c.lev === 'to') Tc = AC.T0 * (s.flex || 1) * (1 - 0.25 * V / 80); else if (c.lev === 'app') Tc = clamp(s.Tr + (s.vapp * KT - V) * 16000 - (s.dV || 0) * 9000, AC.Tidle, 150e3);
    const up = Tc > s.T, tau = up ? (s.T < 40e3 ? 2.6 : 1.1) : 1.0; s.T += (Tc - s.T) * Math.min(1, dt / tau); s.idle = c.lev === 'idle';
    s.rev += ((c.rev || 0) * (gnd && s.idle ? 1 : 0) - s.rev) * Math.min(1, dt / 1.3); const Tn = s.T * (1 - s.rev) - s.rev * 95e3 * clamp(V / 60, 0.2, 1);
    /* Fahrwerk: Höhe des Nullpunkts, Federn, Reifen */
    const sth = Math.sin(s.th), cth = Math.cos(s.th), H = s.y - AC.hg * cth - AC.xg * sth, vH = s.vy + (AC.hg * sth - AC.xg * cth) * s.q, sp = Math.sin(s.ph), hN = H + AC.xn * sth, vN = vH + AC.xn * cth * s.q;
    const cL = AC.EXT - (H + AC.zm * sp), cR = AC.EXT - (H - AC.zm * sp), vL = -(vH + AC.zm * s.p), vR = -(vH - AC.zm * s.p), cN = AC.EXT - hN; const FL = s.gear > 0.9 ? tyre(cL, vL) : 0, FR = s.gear > 0.9 ? tyre(cR, vR) : 0, FN = s.gear > 0.9 && cN > 0 ? Math.max(0, 75e3 * Math.pow(cN / 0.24, 1.6) + (cN > AC.EXT ? 2.4e6 * (cN - AC.EXT) : 0) - vN * 42e3 * Math.min(1, cN / 0.05)) : 0;
    s.cL = clamp(cL, 0, AC.EXT); s.cR = clamp(cR, 0, AC.EXT); s.cN = clamp(cN, 0, AC.EXT);
    // Heck
    const ht = hp(TAILP, Math.max(H, 0), s.th, s.ph), vt = vH + TAILP[0] * s.q; let FT_ = 0; if (ht < 0) FT_ = Math.max(0, -ht * 6e6 - vt * 1.2e5);
    const su = SURF[s.o.surf], gs = Math.max(0.1, Math.hypot(s.vx, s.vz)), u = s.vx * cs + s.vz * sn, v0 = s.vz * cs - s.vx * sn, vm = v0 - AC.xg * s.r, vn = v0 + (AC.xn - AC.xg) * s.r, k0 = Math.max(4, Math.abs(u));
    let bk = 0, side = 0, sideN = 0; const Nm = FL + FR;
    if (Nm > 0) { bk = u > 0.3 ? Math.min(clamp(c.brk || 0, 0, 1) * 3.0 * m, su.br * Nm) : 0; const cap = Math.sqrt(Math.max(0, Math.pow(su.mu * Nm, 2) - bk * bk)) + 0.12 * su.mu * Nm; side = -cap * clamp(vm / k0 / 0.10, -1, 1); }
    if (FN > 0) { const steer = clamp(c.ped || 0, -1, 1) * 6 * DEG * clamp(1.25 - u / 75, 0.12, 1); sideN = -su.mu * FN * clamp((vn / k0 - steer) / 0.10, -1, 1); }
    // Umkehrschub auf schrägem Flugzeug zieht zur Seite (Kraft längs der Flugzeugachse), unten in Fx und Fz enthalten
    /* Kräfte in der Welt */
    const cpY = qS * -1.40 * be - qS * 0.25 * s.dr * 25 * DEG, ca = Math.cos(ga), ux = Math.cos(chi), uz = Math.sin(chi), fwd = Tn - bk - 0.018 * (Nm + FN) * (u > 0.3 ? 1 : 0);
    const Fx = fwd * cs * cth - D * ca * ux - L * Math.sin(ga) * ux - (cpY + side + sideN) * sn, Fz = fwd * sn * cth - D * ca * uz + L * Math.sin(s.ph) * cs + (cpY + side + sideN) * cs, Fy = L * ca * Math.cos(s.ph) - D * Math.sin(ga) + Tn * sth - W + FL + FR + FN + FT_;
    s.g = (Fy + W) / W; s.sideN = Nm > 1e4 ? Math.abs(side) / W : 0;
    /* Drehungen */
    s.tG = gnd ? s.tG + dt : 0; if (s.tG === undefined || isNaN(s.tG)) s.tG = 0; const gk = smooth(s.tG, 0.15, 0.9), auth = clamp(V / 70, 0, 1.3) ** 2;
    const Mz = qS * AC.b * (0.15 * be - 0.28 * s.r * AC.b / (2 * V) + 0.13 * s.dr * 25 * DEG * (1 - 0.35 * s.rev)) - side * AC.xg + sideN * (AC.xn - AC.xg) + (s.o.surf === 'slip' && Nm > 0 ? -s.r * 2.2e6 : 0);
    let pc = s.sx * 15 * DEG + 0.42 * s.r; const airR = AC.Ix * (pc - s.p) / 0.32, gndR = qS * AC.b * (0.075 * s.sx - 0.09 * be * (1 - 0.6 * s.spo) - 0.45 * s.p * AC.b / (2 * V));
    const Mx = lerp(airR, gndR, gk) + (FL - FR) * AC.zm - (side + sideN) * (AC.hg);
    let qc = c.th !== undefined ? clamp((c.th - s.th) * 1.9, -(c.qmax || 2.6) * DEG, (c.qmax || 2.6) * DEG) : s.sy * (c.k || 4.2) * DEG - (s.H < 9.1 && !gnd ? 0.28 * DEG : 0);
    const cap = 1.55e6 * auth, Mcmd = clamp(AC.Iy * (qc - s.q) / 0.30, -cap, cap), Mg = -(FL + FR) * (AC.xg * cth - AC.hg * sth * 0) + FN * (AC.xn - AC.xg) - FT_ * 13.4 - bk * AC.hg * 0.8 + s.spo * 2.4e5 * auth;
    const My = Mcmd + clamp(-Mg, -cap * 0.45, cap * 0.45) * (c.th !== undefined || !gnd ? 1 : 0.55) + Mg;
    s.r += Mz / AC.Iz * dt; s.p += Mx / AC.Ix * dt; s.q += My / AC.Iy * dt; s.psi += s.r * dt; s.ph += s.p * dt; s.th += s.q * dt;
    s.dV = (Fx * ux + Fz * uz) / m; s.vx += Fx / m * dt; s.vz += Fz / m * dt; s.vy += Fy / m * dt; if (s.vx < 0.05 && gnd) { s.vx = 0; s.vz = 0; s.r = 0; } s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.t += dt;
    /* Spoiler, Ereignisse */
    const both = cL > 0.03 || cR > 0.03; s.tB = both ? (s.tB || 0) + dt : 0; if (s.idle && s.tB > 0.1) s.arm = true; if (c.lev === 'toga') s.arm = false; s.spo += ((s.arm ? 1 : 0) - s.spo) * Math.min(1, dt / 0.35);
    s.H = s.y - AC.hg * Math.cos(s.th) - AC.xg * Math.sin(s.th); s.V = V; s.kt = V / KT; s.b = be; s.al = al; s.gl = FL; s.gr = FR; s.gn = FN; s.tail = ht; s.bk = bk / m; s.wx = w.x; s.wz = w.z; s.zc = s.z + (AC.xc - AC.xg) * Math.sin(s.psi); s.zm = s.z - AC.xg * Math.sin(s.psi); s.vs = s.vy;
    const on = Math.min(s.H - AC.EXT, 9) - AC.zm * Math.abs(Math.sin(s.ph)) < 0;
    if (on && s.air) { s.air = false; s.td.push({ t: s.t, x: s.x - AC.xg, z: s.zm, fpm: -vH / FPM, pitch: s.th / DEG, bank: s.ph / DEG, crab: s.psi / DEG, kt: s.kt, drift: s.vz, g: 1, side: 0, nose: cN > 0 && s.th < 0.6 * DEG, hop: s.hop || 0 }); s.hop = 0; }
    if (!on && !s.air && s.H > AC.EXT + 0.08) { s.air = true; s.hop = 0; }
    if (s.air && s.td.length) s.hop = Math.max(s.hop || 0, s.H - AC.EXT);
    if (s.td.length) { const d = s.td[s.td.length - 1]; if (s.t - d.t < 1.2) { d.g = Math.max(d.g, s.g); d.side = Math.max(d.side, s.sideN); } }
    if (ht < 0) ev(s, 'tail', { pitch: s.th / DEG }); if ((FN > 4.6e5 || (FN > 1.2e5 && FL + FR < 5e4 && s.t > (s.td[0] || {t: 0}).t + 0.2))) ev(s, 'nose', { n: FN }); s.gmax = Math.max(s.gmax || 1, s.g);
    const C1 = Math.min(...ENGP.concat(TIPP, FLAPP).map(p => hp(p, s.H, s.th, Math.abs(s.ph)))); if (C1 < 0) ev(s, 'scrape', { bank: s.ph / DEG });
    if (Math.abs(s.zm) + AC.zm + 0.7 > RWY.w / 2 && !s.air) ev(s, 'off', {}); if (!s.air && s.x > RWY.len) ev(s, 'end', {});
    return s;
  }

  /* ---------- Landung nach Skript ---------- */
  // flare: 'ok' | 'late' | 'firm' (etwas spät) | 'high'. idle: 'ok' | 'late' (Hebel erst nach dem Aufsetzen im Leerlauf). dv: Abweichung von Vapp in kt.
  // after (nach dem ersten Aufsetzen oder Hüpfer): 'hold' Pitch halten und landen, 'pull', 'push', 'back' (Stick bleibt nach dem Aufsetzen gezogen),
  // 'ga' durchstarten mit gehaltenem Pitch, 'gapull' durchstarten und sofort ziehen
  function pilot(s, c) {
    const h = s.H - AC.EXT, P = s.P || (s.P = {}), on = s.td.length > 0, u = { lev: 'app', ped: clamp(-s.psi * 15 - s.r * 20, -1, 1), x: clamp(-s.ph * 5 - s.p, -1, 1) }, tt = on ? s.t - s.td[0].t : 0;
    const hF = { late: 11, firm: 19, yank: 13, high: 62 }[c.flare] || 30;
    if (!P.fl && h < hF * FT) { P.fl = s.t; P.th0 = s.th; ev(s, 'flare', { h: h / FT }); }
    const hg = 15.2 - (s.x - AC.xg) * Math.tan(3 * DEG);
    if (!P.fl) { const vd = -s.vx * Math.tan(3 * DEG) + clamp((hg - h) * 0.35, -1.2, 1.2); P.i = clamp((P.i || 0) + (vd - s.vy) * 0.0035, -4, 4); P.thb = P.thb === undefined ? s.th : P.thb; u.th = P.thb + (vd - s.vy) * 0.018 + P.i * 0.02; u.qmax = 1.6; }
    else { const hi = c.flare === 'high', vd = hi ? -((c.hold ? 0.12 : 0.25) + 0.20 * Math.max(0, h)) : -(0.85 + 0.205 * Math.max(0, h)), e = vd - s.vy, top = (hi ? c.hold ? 11.6 : 8.6 : c.flare === 'yank' ? 7.6 : c.flare === 'late' ? 6.2 : c.flare === 'firm' ? 7.4 : c.dv < -8 ? 11 : 7.4) * DEG;
      P.fi = clamp((P.fi || 0) + e * 0.01, -2, 3); u.th = Math.min(top, Math.max(P.th0 - 0.3 * DEG, P.th0 + e * 0.032 + P.fi * 0.035)); u.qmax = c.flare === 'late' ? 1.9 : 1.5; if (hi && c.hold) u.th = clamp(u.th, P.th0, top); if (c.flare === 'yank') { u.th = top; u.qmax = 4.2; } }
    if (c.idle === 'late') { if (on && tt > ({ hold: 0.9, pull: 0.9 }[c.after] || 1.6)) u.lev = 'idle'; } else if (h < (c.flare === 'high' ? 42 : 21) * FT || on || P.id) { P.id = 1; u.lev = 'idle'; ev(s, 'idle', { h: h / FT }); }
    if (!on) return u;
    const first = s.td[0], last = s.td[s.td.length - 1], bounced = s.td.length > 1 || (s.air && s.hop > 0.12), ga = c.after === 'ga' || c.after === 'gapull';
    const roll = !s.air && c.roll && tt > 0.7;                                  // roll: durchstarten vom Boden aus, ohne Hüpfer
    if (roll && !P.bo) { P.bo = s.t; P.bth = s.th; }
    if (bounced && !P.bo) { P.bo = s.t; P.bth = Math.max(s.th, first.pitch * DEG); ev(s, 'bounce', {}); }
    if (P.bo && ga) {
      ev(s, 'ga', {}); u.lev = 'toga'; P.ga = 1;
      if (c.after === 'gapull') { P.cl = P.cl || s.t; u.th = 15 * DEG; u.qmax = 6; if (s.t > P.bo + 6) s.conf = 4; if (s.H > 25) s.gear = Math.max(0, s.gear - 0.0011); return u; }
      if (s.H > 3 && s.t > P.bo + 3.4 && s.kt > s.vapp - 6) { if (!P.cl) ev(s, 'climb', {}); P.cl = P.cl || s.t; } u.th = P.cl ? lerp(P.bth, 13 * DEG, smooth(s.t, P.cl, P.cl + 5)) : Math.min(P.bth, 7.2 * DEG); u.qmax = 2.2; if (P.cl && s.t > P.cl + 1) s.conf = 4; if (P.cl && s.H > 25) s.gear = Math.max(0, s.gear - 0.0011); return u;
    }
    if (c.after === 'back' && !P.dn) { u.th = 13 * DEG; u.qmax = 2.6; if (s.tail < 0.02) { P.dn = s.t; P.dth = s.th; } }
    else {
      const down = !s.air && s.t > last.t + 0.5;
      if (P.bo && !P.set) { if (down && s.spo > 0.5 && (c.after !== 'pull' || s.t > last.t + 1.6)) P.set = s.t; u.th = c.after === 'push' ? -6 * DEG : c.after === 'pull' && (P.pu || (s.vy < -0.25 && s.H < (s.kt < 130 ? 1.5 : 0.75))) ? (P.pu = 12.5 * DEG) : P.bth; u.qmax = c.after === 'push' ? 6 : c.after === 'pull' ? 7 : 2.2; if (c.after === 'pull' && s.tail < 0.02) P.set = s.t; }
      else if (!P.dn && ((down && s.spo > 0.5) || P.set)) { P.dn = s.t; P.dth = s.th; }
      if (!P.dn && !P.bo) u.th = first.pitch * DEG;
    }
    if (P.dn) { u.th = lerp(P.dth, -0.35 * DEG, smooth(s.t, P.dn, P.dn + 4)); u.qmax = 2; }
    if (s.gn > 0 && !P.nd && !s.air) { P.nd = s.t; ev(s, 'ndn', {}); }
    if (P.nd || (P.set && !s.air)) { u.brk = 0.5; u.rev = s.kt < 72 ? 0.1 : 1; }
    return u;
  }
  function land(c) {
    c = Object.assign({ head: 5, flare: 'ok', after: 'hold', idle: 'ok', dv: 0, surf: 'dry' }, c); const v = vapp(AC.m, c.head) + c.dv, s = newPlane({ head: c.head, surf: c.surf, h: c.h0 || 70, kt: v }), tr = [], dt = 0.01; s.vapp = v; let n = 0, tEnd = null;
    while (s.t < 90) {
      const u = pilot(s, c); if (n % 5 === 0) tr.push(snap(s, u)); step(s, u, dt); n++; if (!isFinite(s.y + s.th)) break;
      if (!s.air && s.vx < 0.4 && tEnd === null) { tEnd = s.t; ev(s, 'stop', {}); } if (tEnd !== null && s.t > tEnd + 2) break; if (s.P.ga && s.H > 100) break; if (s.H < -2) break;
    }
    return finish(s, tr, c);
  }

  /* ---------- Start ---------- */
  // o: { m (kg), flex (Schub), dv (kt neben VR), rate (°/s), calc (kg, mit denen VR gerechnet wurde), trim: true (Trimmung zu weit Nase hoch), shear (kt Gegenwind, der beim Rotieren verschwindet), kt0 }
  function newTakeoff(o) {
    o = Object.assign({ m: MTO, flex: 0.9, dv: 0, rate: 3, head: 5, kt0: 70, surf: 'dry' }, o); const s = newPlane({ head: o.head, m: o.m, surf: 'dry', h: 0, kt: o.kt0 });
    Object.assign(s.o, { shear: o.shear || 0 }); s.to = true; s.flex = o.flex; s.kf = 0.66; s.conf = 3; s.air = false; s.vy = 0; s.th = -0.35 * DEG; s.psi = 0; s.z = 0; s.vz = 0; s.vx = o.kt0 * KT - o.head * KT; s.H = 0.06; s.y = s.H + AC.hg + AC.xg * s.th; s.x = 330 + AC.xg;
    s.VR = vrot(o.calc || o.m); s.vapp = s.VR; s.T = AC.T0 * o.flex * 0.88; s.lev = 0; s.kt = o.kt0; s.tl = 0; return s;
  }
  // Skript für den Start: rollen, bei VR (+ dv) mit rate °/s drehen, bis 15° (Triebwerke laufen beide)
  function rotator(s, c) {
    const P = s.P || (s.P = {}), u = { lev: 'to', ped: clamp(-s.psi * 15 - s.r * 20, -1, 1), x: clamp(-s.ph * 5 - s.p, -1, 1) }, v = s.VR + (c.dv || 0), rate = c.trim ? 6.5 : c.rate || 3;
    if (s.kt >= s.VR) ev(s, 'vr', {});
    if (c.shear) s.o.head = lerp(s.o.head0 === undefined ? (s.o.head0 = s.o.head) : s.o.head0, s.o.head0 - c.shear, P.go ? smooth(s.t, P.go, P.go + 2.2) : 0);
    if (!P.go && s.kt >= (c.trim ? v - 13 : v)) { P.go = s.t; ev(s, 'rot', { kt: s.kt }); }
    if (!P.go) { u.th = -0.8 * DEG; u.qmax = 1; return u; }
    if (s.td.length === 0 && s.air && !P.up) { P.up = s.t; ev(s, 'lift', { pitch: s.th / DEG, kt: s.kt, x: s.x }); } if (!P.v2 && s.H - AC.EXT > 35 * FT) { P.v2 = s.t; ev(s, 'scr', {}); }
    const a = s.t - P.go, tgt = c.trim ? (a < 2.6 ? 1.3 * a : 3.4 + rate * (a - 2.6)) : rate * Math.max(0, a - 0.35); u.th = Math.min(P.up && c.rate > 5 ? 17 : 15, tgt + 1.2) * DEG; u.qmax = Math.max(rate, 1.3) * (c.trim && a < 2.6 ? 0.25 : 1.12); u.ff = 1;
    if (P.up && s.t > P.up + 2.5) s.gear = Math.max(0, s.gear - 0.0012); return u;
  }
  function takeoff(c) {
    c = Object.assign({ m: MTO, flex: 0.9, dv: 0, rate: 3 }, c); const s = newTakeoff(c), tr = [], dt = 0.01; let n = 0;
    while (s.t < 60) { const u = rotator(s, c); if (n % 5 === 0) tr.push(snap(s, u)); step(s, u, dt); n++; if (!isFinite(s.y + s.th) || s.H < -2 || s.H > 60 || s.x > 4600) break; }
    return finish(s, tr, c);
  }
  // Bild des Zustands für die Anzeige
  const snap = (s, u) => ({ t: s.t, x: s.x - AC.xg * Math.cos(s.psi), z: s.z - AC.xg * Math.sin(s.psi), h: Math.max(0, s.H), psi: s.psi, th: s.th, ph: s.ph, kt: s.kt, gs: s.vx / KT, vs: s.vy / FPM, vz: s.vz, b: s.b, conf: s.conf, gear: s.gear, spo: s.spo, rev: s.rev, brk: s.bk || 0, thr: clamp((s.T - AC.Tidle) / (AC.T0 * 0.75 - AC.Tidle), 0, 1), dr: s.dr, sx: s.sx, sy: u && u.th !== undefined ? clamp((u.th - s.th) * 14 , -1, 1) : s.sy, cL: s.air ? 0 : s.cL || 0, cR: s.air ? 0 : s.cR || 0, cN: s.cN || 0, g: s.g, tail: Math.max(0, s.tail), lim: limitAt(s.H), q: s.q, wz: s.wz || 0, wx: s.wx || 0, side: s.sideN || 0, idle: s.idle ? 1 : 0, air: s.air ? 1 : 0 });
  function finish(s, tr, c) {
    const e = k => s.ev.find(q => q.k === k), R = { c, tr, ev: s.ev, td: s.td, T: tr[tr.length - 1].t, stopX: s.x, vapp: s.vapp, gmax: s.gmax, ga: !!(s.P && s.P.ga) };
    R.hop = Math.max(0, ...s.td.map(d => d.hop || 0)); R.zMax = s.td.length ? tr.filter(q => q.t >= s.td[0].t).reduce((a, q) => Math.abs(q.z) > Math.abs(a) ? q.z : a, 0) : 0; R.sinkMax = Math.max(0, ...s.td.map(d => d.fpm)); R.e = e; R.bad = !!(e('tail') || e('nose') || e('scrape') || e('off') || e('end')); return R;
  }
  function at(tr, t) {
    let a = 0, b = tr.length - 1; if (t <= tr[0].t) return Object.assign({}, tr[0]); if (t >= tr[b].t) return Object.assign({}, tr[b]);
    while (b - a > 1) { const m = (a + b) >> 1; if (tr[m].t <= t) a = m; else b = m; } const p = tr[a], q = tr[b], u = (t - p.t) / (q.t - p.t), o = {}; for (const k in p) o[k] = lerp(p[k], q[k], u); return o;
  }
  /* ---------- Bewertung ---------- */
  const f = (n, v, ok, warn) => ({ n, v, c: ok ? 'ok' : warn ? 'warn' : 'bad' });
  // Start: kleinster Abstand des Hecks, bevor das Flugzeug 3 m hoch ist; mittlere Drehrate von 1° bis 8° Pitch
  function rotation(R) {
    const L = R.tr, i0 = L.findIndex(o => o.th > 1 * DEG), i1 = L.findIndex(o => o.th > 8 * DEG), lo = L.find(o => o.air), low = Math.min(...L.filter(o => o.h < 3).map(o => o.tail)); const a = L[i0], b = L[i1];
    return { rate: a && b && b.t > a.t ? 7 / (b.t - a.t) : 0, rate0: a, low, lift: lo || null, rotKt: i0 > 0 ? L[Math.max(0, i0 - 8)].kt : 0 };
  }
  function rateTo(R, vr) { const q = rotation(R), l = q.lift; return [f('Rotation starts at', q.rotKt ? Math.round(q.rotKt) + ' kt' : 'no rotation', q.rotKt >= vr - 3 && q.rotKt < vr + 8, q.rotKt >= vr - 7 && q.rotKt < vr + 15), f('Rate of rotation', q.rate ? q.rate.toFixed(1) + '°/s' : 'none', q.rate >= 2.2 && q.rate <= 4, q.rate >= 1.5 && q.rate <= 5), f('Pitch at lift-off', l ? (l.th / DEG).toFixed(1) + '°' : 'none', l && l.th < 9.5 * DEG, l && l.th < 11 * DEG), f('Smallest tail clearance', q.low < 0.02 ? 'contact' : q.low.toFixed(2) + ' m', q.low > 0.3, q.low > 0.02)]; }
  function rateBounce(R) { const p0 = R.td[0] ? R.td[0].pitch : 0, L = R.tr.filter(o => R.td[0] && o.t > R.td[0].t && o.t < R.td[0].t + 6), hi = Math.max(p0, ...L.map(o => o.th / DEG)), lo = Math.min(p0, ...L.filter(o => o.air).map(o => o.th / DEG)), d2 = R.td[1];
    return [f('Pitch at first touchdown', p0.toFixed(1) + '°', true), f('Highest pitch after it', hi.toFixed(1) + '°', hi < p0 + 1.2 && hi < 9, hi < 9.4), f('Lowest pitch in the air', lo.toFixed(1) + '°', lo > p0 - 1.6, lo > 2), f('Second touchdown', d2 ? Math.round(d2.fpm / 10) * 10 + ' ft/min' : 'none', !d2 || d2.fpm < 420, !d2 || d2.fpm < 600)]; }
  return { G, KT, FT, DEG, FPM, RWY, AC, MTO, SURF, TAILP, ENGP, TIPP, FLAPP, clamp, lerp, smooth, vref, vapp, vrot, clear, pitchLimit, bankLimit, limitAt, newPlane, newTakeoff, step, land, takeoff, pilot, rotator, snap, finish, at, rotation, rateTo, rateBounce, wind };
})();
if (typeof module !== 'undefined') module.exports = LW;
