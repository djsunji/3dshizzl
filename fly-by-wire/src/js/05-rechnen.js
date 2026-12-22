// Rechnungen (auch mit node prüfbar): Flug der A321neo in sechs Freiheitsgraden und die Fly-by-Wire-Regelgesetze
// Normal, Alternate (mit und ohne reduzierte Schutzfunktionen), Direct, Abnormal attitude und Mechanical backup;
// dazu die Zuordnung der Ausfälle (ELAC, SEC, FAC, ADR, IR, Hydraulik) zu Gesetz und Rudern.
// Lehrmodell: Beiwerte, Anstellwinkelgrenzen und Reglerwerte sind plausible Lehrwerte, keine Herstellerdaten.
// Achsen: Welt x nach vorn (Kurs 0), y nach oben, z nach rechts. Körper x Nase, y oben, z rechter Flügel.
// Raten: p rechts rollen, q Nase hoch, r Nase rechts → Drehvektor im Körper (p, −r, q).
const G0 = 9.80665, KT = 0.514444, FT = 0.3048, RD = Math.PI / 180, RHO0 = 1.225;
const lim_ = (v, a, b) => v < a ? a : v > b ? b : v;
const sgn_ = v => v < 0 ? -1 : 1;
const rhoAt = h => RHO0 * Math.pow(Math.max(0.2, 1 - 2.25577e-5 * Math.max(0, h)), 4.2559);

/* ---------- Flugzeug ---------- */
const AF = { m: 72000, S: 122.6, b: 35.8, c: 4.19, Iy: 5.65e6, CLa: 5.7, A: 10.45, e: 0.8, Cma: -1.15, Cmq: -30, Cmde: 1.3, Cmih: 3.4,
  T0: 285000, zT: 1.5, VMO: 350, DE_UP: 30, DE_DN: 17, DIR_UP: 14, DIR_DN: 9, IH_MIN: -4, IH_MAX: 13.5 };
// Klappenstufen: Auftrieb bei α = 0, Überziehwinkel, αprot, αfloor, αmax, Stall-Warnung (Alternate/Direct), Lastgrenzen, Pitch-Grenzen
const CF = {
  0: { n: 'CLEAN', CL0: 0.17, CD0: 0.020, st: 13, prot: 8.5, floor: 9.5, max: 11, sw: 10.5, np: 2.5, nn: -1, th: 30, thLow: 25, pd: 30 },
  2: { n: 'CONF 2', CL0: 0.72, CD0: 0.045, st: 15.5, prot: 10.5, floor: 11.7, max: 13.2, sw: 12.8, np: 2, nn: 0, th: 30, thLow: 25, pd: 25 },
  5: { n: 'CONF FULL', CL0: 1.10, CD0: 0.085, st: 16, prot: 10.5, floor: 11.7, max: 13.4, sw: 13, np: 2, nn: 0, th: 25, thLow: 20, pd: 25 },
};
// Auftriebsbeiwert: linear, gerundetes Maximum, nach dem Überziehen Abfall
function clOf(cf, a) {
  const st = cf.st * RD, lin = cf.CL0 + AF.CLa * a, am = -11 * RD;
  if (a < am) { const m = cf.CL0 + AF.CLa * am; return m + (a - am) * 0.5; }
  const w = 2.5 * RD; if (a < st - w) return lin;
  const pk = cf.CL0 + AF.CLa * (st - w / 2);
  if (a < st) { const u = (a - (st - w)) / w; return cf.CL0 + AF.CLa * ((st - w) + w * (u - u * u / 2)); }
  return Math.max(0.75 * pk, pk - (a - st) * 2.6);
}
const cdOf = (cf, a, cl, gear, sb) => cf.CD0 + cl * cl / (Math.PI * AF.A * AF.e) + (gear ? 0.018 : 0) + (sb || 0) * 0.03 + Math.max(0, a - (cf.st - 1.5) * RD) * 1.3;
// Fahrt (kt, EAS) für 1 g bei einem Anstellwinkel (Grad)
function vAt(cf, aDeg, n) { return Math.sqrt(2 * AF.m * G0 * (n || 1) / (RHO0 * AF.S * clOf(cf, aDeg * RD))) / KT; }
const speeds = cf => ({ vs: vAt(cf, cf.st), vprot: vAt(cf, cf.prot), vmax: vAt(cf, cf.max), vsw: vAt(cf, cf.sw), vls: vAt(cf, cf.st) * (cf === CF[0] ? 1.28 : 1.23) });

/* ---------- Drehungen (Matrix Körper → Welt, zeilenweise) ---------- */
// ψ rechts herum (von oben), θ Nase hoch, φ rechts
function matOf(psi, th, ph) {
  const cs = Math.cos(psi), ss = Math.sin(psi), ct = Math.cos(th), st = Math.sin(th), cp = Math.cos(ph), sp = Math.sin(ph);
  const f = [ct * cs, st, ct * ss], r0 = [-ss, 0, cs], u0 = [-st * cs, ct, -st * ss];
  const u = [0, 1, 2].map(i => u0[i] * cp + r0[i] * sp), r = [0, 1, 2].map(i => r0[i] * cp - u0[i] * sp);
  return [f[0], u[0], r[0], f[1], u[1], r[1], f[2], u[2], r[2]];
}
function eulerOf(R) {
  const th = Math.asin(lim_(R[3], -1, 1)), psi = Math.atan2(R[6], R[0]), ph = Math.atan2(-R[5], R[4]);
  return { th, psi, ph };
}
function rotStep(R, w, dt) {                     // R ← R · exp(w dt), danach wieder rechtwinklig machen
  const a = Math.hypot(w[0], w[1], w[2]) * dt; if (a < 1e-12) return R;
  const k = 1 / (a / dt), x = w[0] * k, y = w[1] * k, z = w[2] * k, c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  const E = [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
  const O = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) O[i * 3 + j] = R[i * 3] * E[j] + R[i * 3 + 1] * E[3 + j] + R[i * 3 + 2] * E[6 + j];
  let n = Math.hypot(O[0], O[3], O[6]); O[0] /= n; O[3] /= n; O[6] /= n;
  let d = O[0] * O[1] + O[3] * O[4] + O[6] * O[7]; O[1] -= d * O[0]; O[4] -= d * O[3]; O[7] -= d * O[6];
  n = Math.hypot(O[1], O[4], O[7]); O[1] /= n; O[4] /= n; O[7] /= n;
  O[2] = O[3] * O[7] - O[6] * O[4]; O[5] = O[6] * O[1] - O[0] * O[7]; O[8] = O[0] * O[4] - O[3] * O[1];
  return O;
}

/* ---------- Zustand ---------- */
// o: { kt, ft, conf, gear, law, bank, pitch, gam, thr: 'auto'|'idle'|'man' }
function newPlane(o) {
  o = o || {};
  const s = { conf: o.conf || 0, gear: !!o.gear, law: o.law || 'normal', thrMode: o.thr || 'auto', vt: o.vt || o.kt || 250, lever: 0.5, sb: 0,
    pos: [0, (o.ft === undefined ? 10000 : o.ft) * FT, 0], w: [0, 0, 0], de: 0, da: 0, dr: 0, ih: 0, thr: 0, t: 0, ped: 0,
    phiRef: (o.bank || 0) * RD, afloor: false, afArm: o.afloor !== false, hs: false, aoaP: false, abn: false, abnDone: false, flare: null, ground: false, td: 0, n: 1, qdot: 0,
    fails: o.fails || {}, act: {}, drop: 1, sAp: 0, yref: 0, rf: 0, msg: '' };
  const cf = CF[s.conf], rho = rhoAt(s.pos[1]), V = (o.kt || 250) * KT / Math.sqrt(rho / RHO0), q = 0.5 * rho * V * V;
  const ph = s.phiRef, gam = (o.gam || 0) * RD, n = Math.cos(gam) / Math.max(0.3, Math.cos(ph));
  const a = lim_((AF.m * G0 * Math.min(n, 2.4) / (q * AF.S) - cf.CL0) / AF.CLa, -8 * RD, (cf.st - 3) * RD);
  if (o.pitch !== undefined) { s.R = matOf(0, o.pitch * RD, ph); }
  else s.R = matOf(0, gam + a * Math.cos(ph), ph);
  const f = [Math.cos(a) * V, -Math.sin(a) * V, 0];
  s.v = [s.R[0] * f[0] + s.R[1] * f[1], s.R[3] * f[0] + s.R[4] * f[1], s.R[6] * f[0] + s.R[7] * f[1]];
  const cl = clOf(cf, a); s.thr = lim_(q * AF.S * cdOf(cf, a, cl, s.gear, 0) + AF.m * G0 * Math.sin(gam), 0, thrMax(s));
  if (s.thrMode === 'idle') s.thr = idleT(s);
  s.lever = s.thr / thrMax(s);
  const om = o.bank ? G0 / V * n * Math.sin(ph) : 0; s.w = [0, -om * Math.cos(ph), om * Math.sin(ph)];
  s.a = a; s.b = 0; s.V = V; s.q0 = q; s.qt = 0;
  s.ih = trimFor(s, a, q); s.ph = ph; s.th = eulerOf(s.R).th; s.gam = gam; s.kt = o.kt || 250; s.vd = 0; s.p = 0;
  return s;
}
const thrMax = s => AF.T0 * Math.pow(rhoAt(s.pos[1]) / RHO0, 0.8), idleT = s => 0.035 * thrMax(s);
const cmRest = (s, a, q, qr, V) => AF.Cma * (a - 2 * RD) + AF.Cmq * qr * AF.c / (2 * V) + s.thr * AF.zT / (q * AF.S * AF.c) * 0.7 - Math.max(0, a - (CF[s.conf].st - 0.5) * RD) * 1.6 + (s.gear ? -0.01 : 0);
const trimFor = (s, a, q) => lim_(-cmRest(s, a, q, 0, s.V || 100) / AF.Cmih / RD, AF.IH_MIN, AF.IH_MAX);

/* ---------- Welches Gesetz gilt gerade? ---------- */
// law: gewählt; wirksam: Alternate wird mit Fahrwerk unten zu Direct, Abnormal attitude überstimmt
function lawNow(s) {
  if (s.law === 'mech') return 'mech';
  if (s.abn) return 'abn';
  if ((s.law === 'alt' || s.law === 'altnp') && s.gear && !s.abnDone) return 'direct';
  return s.law;
}
const LAWN = { normal: 'Normal law', alt: 'Alternate law', altnp: 'Alternate law, no stabilities', direct: 'Direct law', mech: 'Mechanical backup', abn: 'Abnormal attitude law' };

/* ---------- Ein Schritt ---------- */
// st: { x: rechts +1, y: ziehen +1 }, trim: Trimmrad (−1 … 1, nur Direct und Mechanical), ped: Pedale rechts +1
function step(s, st, dt) {
  const cf = CF[s.conf], h = s.pos[1], rho = rhoAt(h), R = s.R;
  const ub = [R[0] * s.v[0] + R[3] * s.v[1] + R[6] * s.v[2], R[1] * s.v[0] + R[4] * s.v[1] + R[7] * s.v[2], R[2] * s.v[0] + R[5] * s.v[1] + R[8] * s.v[2]];
  const V = Math.max(25, Math.hypot(ub[0], ub[1], ub[2])), a = Math.atan2(-ub[1], ub[0]), b = Math.asin(lim_(ub[2] / V, -1, 1)), qd = 0.5 * rho * V * V, qS = qd * AF.S;
  const kt = V * Math.sqrt(rho / RHO0) / KT, E = eulerOf(R), th = E.th, ph = E.ph, gam = Math.asin(lim_(s.v[1] / V, -1, 1)), aph = Math.abs(ph);
  const p = s.w[0], r = -s.w[1], q = s.w[2], W = AF.m * G0, cl = clOf(cf, a), nT = s.thr * Math.sin(a) / W, n = qS * cl / W + nT;
  const cph = Math.cos(ph), cg = Math.cos(gam);
  const ra = h - (s.elev || 0);                                      // Höhe der Räder über Grund (m)
  // Abnormal attitude law: weit ausserhalb des normalen Bereichs
  if (s.law !== 'mech' && s.law !== 'direct' && !s.ground) {
    if (!s.abn && (aph > 125 * RD || th > 50 * RD || th < -30 * RD || a > 40 * RD || kt < 60 || kt > 440)) s.abn = true;
    if (s.abn && aph < 45 * RD && Math.abs(th) < 20 * RD && kt > 90 && a < cf.sw * RD) { s.abn = false; s.abnDone = true; s.law = 'altnp'; }
  }
  const L = lawNow(s), ap = cf.prot * RD, am = cf.max * RD, sy = lim_(st.y || 0, -1, 1), sx = lim_(st.x || 0, -1, 1);
  const trimOn = Math.abs(st.trim || 0) > 0.01;

  /* ----- Schub ----- */
  const Tm = thrMax(s), Ti = idleT(s);
  if (L === 'normal' && s.afArm && !s.gearTouch && a > cf.floor * RD && ra > 100 * FT) s.afloor = true;
  let Tc;
  if (s.afloor) Tc = Tm;
  else if (s.thrMode === 'idle') Tc = Ti; else if (s.thrMode === 'toga') Tc = Tm;
  else if (s.thrMode === 'man') Tc = Ti + (Tm - Ti) * s.lever;
  else { s.ie = lim_((s.ie || 0) + (s.vt - kt) * dt * 700, -90000, 90000); Tc = lim_(qS * cdOf(cf, a, cl, s.gear, s.sb) + W * Math.sin(gam) + (s.vt - kt) * 9000 + s.ie * 0.2, Ti, Tm * 0.93); }
  if (s.ground || (s.gear && s.thrMode === 'auto' && ra < 20 * FT)) Tc = Ti;
  s.thr += lim_(Tc - s.thr, -Tm * 0.28 * dt, Tm * 0.22 * dt);

  /* ----- Nicken ----- */
  const VMO = AF.VMO, over = kt - VMO, vdk = s.vd / KT;
  const pathRate = G0 / V * (n - cg * cph);                           // Anteil der Bahn an der Nickrate
  let mode = 'g', ac = null, noTrimUp = false, noTrim = false;
  const cmR = cmRest(s, a, qd, q, V) + AF.Cmih * s.ih * RD;
  let deC = 0;
  // Flare mode ab 50 ft (nur Normal law, Fahrwerk unten)
  if (L === 'normal' && s.gear && !s.ground && ra < 50 * FT) { if (!s.flare) s.flare = { th0: th, t30: null }; if (s.flare.t30 === null && ra < 30 * FT) s.flare.t30 = s.t; }
  else if (ra > 60 * FT) s.flare = null;
  s.hsOn = false; s.aoaP = false; s.attP = ''; s.nLimP = false; s.lss = 0; s.hss = 0;
  if (L === 'mech') deC = 0;
  else if (s.ground) deC = sy * 0.5;
  else if (L === 'direct') { deC = (sy > 0 ? sy * AF.DIR_UP / AF.DE_UP : sy * AF.DIR_DN / AF.DE_DN); s.nLimP = false; }
  else if (s.flare) {
    const red = s.flare.t30 === null ? 0 : lim_((s.t - s.flare.t30) / 8, 0, 1), thR = s.flare.th0 + (-2 * RD - s.flare.th0) * red;
    s.flare.thR = thR; const thC = thR + sy * 9 * RD, qdes = 2.6 * ((thC - th) * 1.4 - q);
    deC = (qdes * AF.Iy / (qS * AF.c) - cmR) / AF.Cmde; mode = 'flare'; noTrim = true;
  } else {
    // Lastvielfaches als Sollwert: Knüppel neutral = Bahn halten (Querlage bis 33° ausgeglichen)
    const comp = Math.max(Math.cos(33 * RD), Math.abs(cph)) * sgn_(cph), nHold = Math.abs(cph) < 0.2 && L !== 'normal' ? cg * cph : cg / (cph > 0 ? comp : -1.2) * (cph > 0 ? 1 : -1 * Math.max(0, -cph) * 0);
    const n0 = L === 'abn' ? cg * cph : nHold;
    let nUp = 9, nc = sy >= 0 ? n0 + sy * (cf.np - Math.min(n0, cf.np - 0.1)) : n0 + sy * (n0 - cf.nn);
    if (L === 'normal') {
      // High speed protection
      const pred = over + 4 * vdk;
      if (s.hs ? kt < VMO - 0.5 && pred < 0 : over > 6 || (over > -2 && pred > 16)) s.hs = !s.hs;
      if (s.hs) { const tgt = 16 * Math.max(0, -sy) - 1, e = over - tgt + 5 * vdk, nh = n0 + lim_(e * 0.05, -0.5, 0.75); s.hsOn = true; noTrim = true; if (sy <= 0) nc = Math.max(nh, sy < -0.02 ? nc : nh); else nc = Math.max(nc, nh); }
      // Pitch attitude protection
      const low = lim_((speeds(cf).vls + 25 - kt) / 25, 0, 1), thM = (cf.th + (cf.thLow - cf.th) * low) * RD, kq = 0.9;
      const cb = Math.max(0.35, cph), nU = (cg + V / G0 * kq * (thM - th)) / cb, nD = (cg + V / G0 * kq * (-15 * RD - th)) / cb;
      nUp = nU; if (nc > nU) { nc = nU; if (th > thM - 4 * RD) s.attP = 'up'; } if (nc < nD) { nc = nD; if (th < -11 * RD) s.attP = 'dn'; }
    }
    if (L === 'alt') {
      // Low speed stability: sanft Nase tief, High speed stability: sanft Nase hoch; beide lassen sich überdrücken
      const vl = speeds(cf).vsw + 8 * 1; const nn = Math.sqrt(Math.max(0.3, n));
      if (kt < vl * Math.max(1, nn)) { s.lss = lim_((vl * Math.max(1, nn) - kt) * 0.05 - vdk * 0.12, 0, 0.45); nc -= s.lss; }
      if (over > 0) { s.hss = lim_(over * 0.03 + Math.max(0, vdk) * 0.12, 0, 0.5); nc += s.hss; }
    }
    if (nc >= cf.np - 0.01 || nc <= cf.nn + 0.01) s.nLimP = true;
    nc = L === 'abn' ? nc : lim_(nc, cf.nn, cf.np); s.nc = nc;
    ac = ((nc - nT) * W / qS - cf.CL0) / AF.CLa;
    if (L === 'normal') {
      const aCap = ap + Math.max(0, sy) * (am - ap);
      // Einmal aktiv, bleibt der Schutz, bis der Knüppel nach vorn geht: der Knüppel führt dann α zwischen α prot und α max
      if (a > ap - 0.15 * RD) s.aLat = true; if (sy < -0.05 || kt > speeds(cf).vls * 1.3 * Math.sqrt(Math.max(1, n)) || s.hs) s.aLat = false;
      if (s.aLat) ac = Math.min(aCap, ((Math.min(cf.np, nUp) - nT) * W / qS - cf.CL0) / AF.CLa); else if (ac > aCap) ac = aCap;
      if (s.aLat || a > ap - 0.4 * RD) { s.aoaP = s.aLat; noTrimUp = true; }
    } else ac = Math.min(ac, (cf.st + 7) * RD);
    ac = Math.max(ac, -9 * RD);
    // Führungsmodell zweiter Ordnung
    s.acf = s.acf === undefined ? a : s.acf + (ac - s.acf) * (1 - Math.exp(-dt / 0.18));
    const w0 = 2.1, adot = q - pathRate;
    deC = ((w0 * w0 * (s.acf - a) - 1.9 * w0 * adot) * AF.Iy / (qS * AF.c) - cmR) / AF.Cmde;
  }
  // Ausschlag in Bogenmass: + = Hinterkante hoch (Nase hoch)
  if (L === 'direct' || s.ground) deC = deC > 0 ? deC * AF.DE_UP * RD : deC * AF.DE_DN * RD;
  deC = lim_(deC, -AF.DE_DN * RD, AF.DE_UP * RD);
  const EL = s.act.elevL === false, ER = s.act.elevR === false, eff = 1 - (EL ? 0.5 : 0) - (ER ? 0.5 : 0);
  s.de += lim_((deC - s.de) * Math.min(1, dt / 0.06), -40 * RD * dt, 40 * RD * dt);
  // Trimmung: automatisch (Normal, Alternate) oder am Rad
  const auto = (L === 'normal' || L === 'alt' || L === 'altnp') && !s.ground;
  s.autoTrim = auto && s.act.ths !== false && !noTrim && n > 0.5;
  if (auto) { if (s.autoTrim) { const e = s.de * AF.Cmde / AF.Cmih / RD; let d = lim_(e * 0.6, -0.5, 0.5); if (d > 0 && (noTrimUp || n > 1.3 || aph > 33.5 * RD)) d = 0; s.ih = lim_(s.ih + d * dt, AF.IH_MIN, AF.IH_MAX); } }
  if (trimOn && s.act.ths !== false && (L === 'direct' || L === 'mech' || L === 'abn')) s.ih = lim_(s.ih + st.trim * 0.35 * dt, AF.IH_MIN, AF.IH_MAX);

  /* ----- Rollen und Gieren ----- */
  const pm = lim_((s.conf ? 25 : 30) * lim_(kt / (s.conf ? 140 : 250), 0.45, 1.05), 5, 40) * RD, fa = rollPower(s.act);
  const lat = L === 'normal' && !s.ground;
  let daC = 0;
  if (L === 'mech') daC = 0;
  else if (lat) {
    const mx = (s.aoaP ? 45 : s.hsOn ? 40 : 67) * RD; s.bankLim = mx;
    let pc;
    if (Math.abs(sx) > 0.03) { pc = sx * 15 * RD; const room = mx - ph * sgn_(sx), cap = 0.9 * room; if (pc * sgn_(sx) > cap) pc = cap * sgn_(sx); s.phiRef = ph; s.hold = 0; }
    else {
      const free = s.hsOn ? 0 : 33 * RD; s.hold = (s.hold || 0) + dt; if (s.hold < 0.5) s.phiRef = ph;
      const ref = Math.abs(s.phiRef) > free ? free * sgn_(s.phiRef) : s.phiRef; pc = lim_(1.1 * (ref - ph), -8 * RD, 8 * RD); if (Math.abs(ph) > mx) { const back = lim_(0.9 * (mx * sgn_(ph) - ph), -15 * RD, 15 * RD); if (Math.abs(back) > Math.abs(pc)) pc = back; }
    }
    const kin = Math.tan(lim_(th, -1.2, 1.2)) * (q * Math.sin(ph) + r * cph);
    daC = (pc - kin + (s.drag || 0)) / (pm * Math.max(0.3, fa));
  } else { daC = sx; s.bankLim = 0; }
  s.da += lim_((lim_(daC, -1, 1) - s.da) * Math.min(1, dt / 0.08), -3 * dt, 3 * dt);
  const k2 = qd / (0.5 * RHO0 * (250 * KT) ** 2);
  // Seitenruder: Normal: Kurvenkoordination und Dämpfung; Alternate: nur Dämpfung (±5°); Direct: nur Pedale
  const rC = G0 / V * Math.sin(ph) * Math.cos(th); s.rf += (r - s.rf) * dt / 3;
  let drC = (s.ped || 0) * 10 * RD;
  if (L === 'normal') drC += lim_(2.4 * (rC - r) + 1.6 * b + 0.1 * s.da, -12 * RD, 12 * RD);
  else if (L === 'alt' || L === 'altnp') drC += lim_(-2.0 * (r - s.rf), -5 * RD, 5 * RD);
  if (s.act.rud === false) drC = 0;                                // ohne Hydraulik steht das Seitenruder neutral
  s.dr += (drC - s.dr) * Math.min(1, dt / 0.1);
  // Nach dem Überziehen kippt eine Fläche ab
  const over_ = lim_((a - (cf.st + 0.8) * RD) / (4 * RD), 0, 1);
  if (over_ > 0 && Math.abs(ph) > 2 * RD) s.drop = s.drop0 || sgn_(ph); else if (over_ <= 0) s.drop0 = 0;
  const pss = s.da * pm * fa - b * 1.25 * Math.min(1.5, k2 + 0.3) + r * 0.35 + over_ * 16 * RD * s.drop + (s.asym || 0);
  const pd = (pss - p) / 0.42 * lim_(kt / 200, 0.4, 1.3);
  const rd = 2.4 * k2 * b - (0.10 + 0.12 * Math.sqrt(k2)) * r - (r - rC) * 0.02 + 1.5 * k2 * s.dr - 0.04 * k2 * s.da - 0.05 * p;
  const de_ = s.de * eff, cm = cmRest(s, a, qd, q, V) + AF.Cmih * s.ih * RD + AF.Cmde * de_;
  let qdt = qS * AF.c * cm / AF.Iy;

  /* ----- Kräfte und Bewegung ----- */
  const D = qS * cdOf(cf, a, cl, s.gear, s.sb), Lf = qS * cl, ca = Math.cos(a), sa = Math.sin(a), Yf = -qS * 0.8 * b;
  const F = [Lf * sa - D * ca + s.thr, Lf * ca + D * sa, Yf];
  const A = [0, 3, 6].map(i => (R[i] * F[0] + R[i + 1] * F[1] + R[i + 2] * F[2]) / AF.m); A[1] -= G0;
  s.w = [p + pd * dt, -(r + rd * dt), q + qdt * dt];
  s.v = [s.v[0] + A[0] * dt, s.v[1] + A[1] * dt, s.v[2] + A[2] * dt];
  s.R = rotStep(R, s.w, dt);
  s.pos = [s.pos[0] + s.v[0] * dt, s.pos[1] + s.v[1] * dt, s.pos[2] + s.v[2] * dt];
  s.t += dt;
  // Boden
  if (s.runway && s.pos[1] <= (s.elev || 0)) {
    if (!s.ground) { s.ground = true; s.td = -s.v[1] / FT * 60; s.tdT = s.t; s.gearTouch = true; s.flare = null; }
    s.pos[1] = s.elev || 0; const g = Math.hypot(s.v[0], s.v[2]), dec = Math.max(0, g - 2.2 * dt * (g > 30 ? 1 : 0)), e2 = eulerOf(s.R), t2 = e2.th + (0 - e2.th) * Math.min(1, dt * 0.5);
    s.v = [Math.max(28, dec), 0, 0]; s.w = [0, 0, 0]; s.R = matOf(e2.psi * (1 - dt), Math.max(0, t2), e2.ph * (1 - 3 * dt)); s.sb = Math.min(1, s.sb + dt);
  }
  s.vd = lim_(s.vd + ((A[0] * s.v[0] + A[1] * s.v[1] + A[2] * s.v[2]) / V * Math.sqrt(rho / RHO0) - s.vd) * Math.min(1, dt / 0.25), -9, 9);
  s.a = a; s.b = b; s.V = V; s.kt = kt; s.th = th; s.ph = ph; s.psi = E.psi; s.gam = gam; s.n = n; s.p = p; s.mode = s.ground ? 'ground' : mode; s.ra = ra; s.L = L;
  s.stall = a > cf.st * RD; s.sw = L !== 'normal' && a > cf.sw * RD && !s.ground; s.ospd = over > 4;
  return s;
}
// Rollwirkung der noch steuerbaren Flächen (1 = alle): Querruder je 0.3, Rollspoiler 2 bis 5 zusammen 0.4
function rollPower(act) { let k = 0; k += act.ailL === false ? 0 : 0.3; k += act.ailR === false ? 0 : 0.3; for (let i = 2; i <= 5; i++) k += act['sp' + i] === false ? 0 : 0.1; return Math.max(0.12, k); }
// Lange Zeit in festen Schritten
function run(s, st, T, dt) { dt = dt || 1 / 120; const N = Math.round(T / dt); for (let i = 0; i < N; i++) step(s, typeof st === 'function' ? st(s.t, s) : st, dt); return s; }

/* ---------- Ausfälle → Gesetz und Ruder ---------- */
// f: Menge der ausgefallenen Teile: E1 E2 S1 S2 S3 F1 F2 A1 A2 A3 I1 I2 I3 G B Y EM (Notstrom)
const FPARTS = [
  ['Flight control computers', [['E1', 'ELAC 1'], ['E2', 'ELAC 2'], ['S1', 'SEC 1'], ['S2', 'SEC 2'], ['S3', 'SEC 3'], ['F1', 'FAC 1'], ['F2', 'FAC 2']]],
  ['Air data and inertial reference', [['A1', 'ADR 1'], ['A2', 'ADR 2'], ['A3', 'ADR 3'], ['I1', 'IR 1'], ['I2', 'IR 2'], ['I3', 'IR 3']]],
  ['Hydraulics and electrics', [['G', 'Green'], ['B', 'Blue'], ['Y', 'Yellow'], ['EM', 'Emergency electrics']]],
];
function surfOf(f) {
  const has = k => !f[k], a = {};
  a.ailL = (has('E1') && has('B')) || (has('E2') && has('G')); a.ailR = (has('E1') && has('G')) || (has('E2') && has('B'));
  const e1 = has('E1') || has('S1'), e2 = has('E2') || has('S2');
  a.elevL = (e1 && has('B')) || (e2 && has('G')); a.elevR = (e1 && has('B')) || (e2 && has('Y'));
  a.sp1 = has('S3') && has('G'); a.sp2 = has('S3') && has('Y'); a.sp3 = has('S1') && has('B'); a.sp4 = has('S1') && has('Y'); a.sp5 = has('S2') && has('G');
  a.ths = has('G') || has('Y'); a.rud = has('G') || has('B') || has('Y');
  a.yd = (has('F1') && has('G')) || (has('F2') && has('Y'));
  return a;
}
function lawOf(f) {
  const n = L => L.filter(k => f[k]).length, a = surfOf(f), why = [], by = f.B && f.Y && !f.G;
  if (n(['G', 'B', 'Y']) === 3) return { law: 'none', act: a, why: ['All three hydraulic systems lost: no surface can move'] };
  if (!a.elevL && !a.elevR) return { law: 'mech', act: a, why: ['Both elevators lost: only the trim wheel and the rudder pedals are left'] };
  if (n(['I1', 'I2', 'I3']) === 3) return { law: 'direct', act: a, why: ['Three IRs lost: the computers no longer know rate and attitude'] };
  if (n(['A1', 'A2', 'A3']) === 3) why.push(['altnp', 'Three ADRs lost: no speed, no angle of attack protection']);
  if (f.G && f.B) why.push(['altnp', 'Green and blue hydraulics lost']);
  if (n(['E1', 'E2']) === 2) why.push(['alt', 'Both ELACs lost: the SECs fly the elevators']);
  if (n(['S1', 'S2', 'S3']) === 3) why.push(['alt', 'All three SECs lost: no spoilers']);
  if (n(['F1', 'F2']) === 2) why.push(['alt', 'Both FACs lost: no yaw damper']);
  if (n(['A1', 'A2', 'A3']) === 2) why.push(['alt', 'Two ADRs lost']);
  if (n(['I1', 'I2', 'I3']) === 2) why.push(['alt', 'Two IRs lost']);
  if (f.G && f.Y) why.push(['alt', 'Green and yellow hydraulics lost: the stabiliser cannot move']);
  if (f.EM) why.push(['alt', 'Emergency electrical configuration']);
  if (f.E1 && (f.G || f.Y) && !f.E2) why.push(['alt', 'ELAC 1 and green or yellow hydraulics lost']);
  if (f.E2 && f.B && !f.E1) why.push(['alt', 'ELAC 2 and blue hydraulics lost']);
  if (a.elevL !== a.elevR && !why.length && !(by && !f.E1 && !f.E2 && !f.S1 && !f.S2)) why.push(['alt', 'One elevator lost']);
  if (why.length) return { law: why.some(w => w[0] === 'altnp') ? 'altnp' : 'alt', act: a, why: why.map(w => w[1]) };
  const k = Object.keys(f).filter(x => f[x]).length;
  return { law: 'normal', act: a, why: [k === 0 ? 'Everything works' : by ? 'Blue and yellow lost: green alone still keeps normal law' : k === 1 ? 'One failure: another unit takes over' : 'Enough units are left for normal law'] };
}
if (typeof module !== 'undefined') module.exports = { G0, KT, FT, RD, AF, CF, clOf, vAt, speeds, matOf, eulerOf, rotStep, newPlane, step, run, lawNow, LAWN, surfOf, lawOf, FPARTS, rollPower, thrMax };
