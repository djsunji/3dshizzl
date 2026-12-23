// Rechnungen (auch mit node prüfbar): Flug der A321neo in sechs Freiheitsgraden (aus fly-by-wire/src/js/05-rechnen.js, hier erweitert um
// Machzahl, CAS, Überziehen im Reiseflug, Strömungsabriss mit schwacher Rollwirkung, Störklappen und Last am Seitenleitwerk),
// dazu die Fluglagen (SCN), der Pilot mit richtiger und falscher Technik (pilotStep), die Beurteilung und die Fragen zum Erkennen.
// Lehrmodell: Beiwerte, Anstellwinkelgrenzen und Reglerwerte sind plausible Lehrwerte, keine Herstellerdaten.
// Achsen: Welt x nach vorn (Kurs 0), y nach oben, z nach rechts. Körper x Nase, y oben, z rechter Flügel.
// Raten: p rechts rollen, q Nase hoch, r Nase rechts → Drehvektor im Körper (p, −r, q).
const G0 = 9.80665, KT = 0.514444, FT = 0.3048, RD = Math.PI / 180, RHO0 = 1.225;
const lim_ = (v, a, b) => v < a ? a : v > b ? b : v;
const sgn_ = v => v < 0 ? -1 : 1;
// Normatmosphäre bis über die Tropopause: Temperatur, Druck, Dichte, Schallgeschwindigkeit; Machzahl und CAS
const P0 = 101325, tempAt = h => h < 11000 ? 288.15 - 0.0065 * Math.max(0, h) : 216.65;
const pAt = h => h < 11000 ? P0 * Math.pow(tempAt(h) / 288.15, 5.25588) : 22632 * Math.exp(-(h - 11000) / 6341.6);
const rhoAt = h => pAt(h) / (287.053 * tempAt(h)), sndAt = h => Math.sqrt(1.4 * 287.053 * tempAt(h));
const casOf = (V, h) => { const M = V / sndAt(h), qc = pAt(h) * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return 340.294 * Math.sqrt(5 * (Math.pow(qc / P0 + 1, 2 / 7) - 1)) / KT; };
const tasOf = (kt, h) => { const qc = P0 * (Math.pow(1 + 0.2 * (kt * KT / 340.294) ** 2, 3.5) - 1); return sndAt(h) * Math.sqrt(5 * (Math.pow(qc / pAt(h) + 1, 2 / 7) - 1)); };

/* ---------- Flugzeug ---------- */
const AF = { m: 72000, S: 122.6, b: 35.8, c: 4.19, Iy: 5.65e6, CLa: 5.7, A: 10.45, e: 0.8, Cma: -1.15, Cmq: -30, Cmde: 1.3, Cmih: 3.4,
  T0: 285000, zT: 1.5, VMO: 350, MMO: 0.82, DE_UP: 30, DE_DN: 17, DIR_UP: 14, DIR_DN: 9, IH_MIN: -4, IH_MAX: 13.5 };
// Klappenstufen: Auftrieb bei α = 0, Überziehwinkel, αprot, αfloor, αmax, Stall-Warnung (Alternate/Direct), Lastgrenzen, Pitch-Grenzen
const CF = {
  0: { n: 'CLEAN', CL0: 0.17, CD0: 0.020, st: 13, prot: 8.5, floor: 9.5, max: 11, sw: 10.5, np: 2.5, nn: -1, th: 30, thLow: 25, pd: 30 },
  2: { n: 'CONF 2', CL0: 0.72, CD0: 0.045, st: 15.5, prot: 10.5, floor: 11.7, max: 13.2, sw: 12.8, np: 2, nn: 0, th: 30, thLow: 25, pd: 25 },
  5: { n: 'CONF FULL', CL0: 1.10, CD0: 0.085, st: 16, prot: 10.5, floor: 11.7, max: 13.4, sw: 13, np: 2, nn: 0, th: 25, thLow: 20, pd: 25 },
};
// Beiwerte bei einer Machzahl: der Überziehwinkel sinkt, die Auftriebssteigung wächst
const CFM = {};
function cfAt(conf, M) {
  const i = lim_(Math.round(M * 200), 0, 200), key = conf * 1000 + i; if (CFM[key]) return CFM[key];
  const c = CF[conf], m = i / 200, k = 1 - 0.55 * lim_((m - 0.35) / 0.45, 0, 1), o = Object.assign({}, c, { M: m, CLa: AF.CLa * (1 + 0.35 * Math.min(1.1, m / 0.78) ** 2), w: 2.5 * k });
  for (const q of ['st', 'prot', 'floor', 'max', 'sw']) o[q] = c[q] * k; return CFM[key] = o;
}
// Auftriebsbeiwert: linear, gerundetes Maximum, nach dem Überziehen Abfall
function clOf(cf, a) {
  const CLA = cf.CLa || AF.CLa, st = cf.st * RD, lin = cf.CL0 + CLA * a, am = -11 * RD;
  if (a < am) { const m = cf.CL0 + CLA * am; return m + (a - am) * 0.5; }
  const w = (cf.w || 2.5) * RD; if (a < st - w) return lin;
  const pk = cf.CL0 + CLA * (st - w / 2);
  if (a < st) { const u = (a - (st - w)) / w; return cf.CL0 + CLA * ((st - w) + w * (u - u * u / 2)); }
  return Math.max(0.75 * pk, pk - (a - st) * 2.6);
}
const cdOf = (cf, a, cl, gear, sb) => cf.CD0 + cl * cl / (Math.PI * AF.A * AF.e) + (gear ? 0.018 : 0) + (sb || 0) * 0.035 + (cf.M > 0.79 ? 12 * (cf.M - 0.79) ** 2 : 0) + Math.max(0, a - (cf.st - 1.5) * RD) * 2.2;
// Fahrt (kt, CAS) für n g bei einem Anstellwinkel ('sw', 'st', …) in der Höhe h: der Winkel hängt von der Machzahl ab, darum schrittweise
const _spd = {};
function vAt(conf, which, h, n) {
  h = Math.max(0, h || 0); n = n || 1; const key = conf + which + Math.round(h / 60) + '|' + Math.round(n * 20); if (_spd[key]) return _spd[key];
  let V = 110; for (let i = 0; i < 14; i++) { const c = cfAt(conf, V / sndAt(h)), v = Math.sqrt(2 * AF.m * G0 * n / (rhoAt(h) * AF.S * clOf(c, c[which] * RD))); V += (v - V) * 0.6; }
  return _spd[key] = casOf(V, h);
}
const speeds = (conf, h, n) => ({ vs: vAt(conf, 'st', h, n), vsw: vAt(conf, 'sw', h, n), vls: vAt(conf, 'st', h, 1) * (conf ? 1.23 : 1.28) });
// Höchste Fahrt (kt): VMO oder MMO, was zuerst kommt
const vmoAt = h => Math.min(AF.VMO, casOf(AF.MMO * sndAt(h), h));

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
  const h0 = s.pos[1], rho = rhoAt(h0), V = tasOf(o.kt || 250, h0), q = 0.5 * rho * V * V, cf = cfAt(s.conf, V / sndAt(h0));
  const ph = s.phiRef, gam = (o.gam || 0) * RD, n = o.n !== undefined ? o.n : Math.cos(gam) / Math.max(0.3, Math.cos(ph));
  const a = o.aoa !== undefined ? o.aoa * RD : lim_((AF.m * G0 * Math.min(n, 2.4) / (q * AF.S) - cf.CL0) / cf.CLa, -8 * RD, (cf.st - 3) * RD);
  // Lage: erst entlang der Bahn mit Querlage, dann um die Querachse auf den Anstellwinkel
  const R0 = matOf(0, gam, ph); s.v = [R0[0] * V, R0[3] * V, R0[6] * V]; s.R = rotStep(R0, [0, 0, a], 1);
  const cl = clOf(cf, a); s.thr = lim_(q * AF.S * cdOf(cf, a, cl, s.gear, 0) + AF.m * G0 * Math.sin(gam), 0, thrMax(s));
  if (s.thrMode === 'idle') s.thr = idleT(s);
  s.lever = s.thr / thrMax(s);
  const om = o.bank && Math.abs(o.bank) < 60 && o.gam === undefined ? G0 / V * n * Math.sin(ph) : 0; s.w = [(o.p || 0) * RD, -om * Math.cos(ph), om * Math.sin(ph) + (o.q || 0) * RD];
  s.a = a; s.b = 0; s.V = V; s.q0 = q; s.qt = 0;
  const E0 = eulerOf(s.R); s.cf = cf; s.M = V / sndAt(h0); s.ih = o.ih !== undefined ? o.ih : trimFor(s, a, q); s.ph = E0.ph; s.th = E0.th; s.gam = gam; s.kt = o.kt || 250; s.vd = 0; s.p = (o.p || 0) * RD; s.n = q * AF.S * cl / (AF.m * G0); s.n0 = 1; s.vv = s.v[1]; s.fin = 0; s.L = s.law;
  return s;
}
const thrMax = s => { const m = Math.min(1, s.M || 0.4); return AF.T0 * rhoAt(s.pos[1]) / RHO0 * (1 - 0.55 * m + 0.3 * m * m); }, idleT = s => 0.035 * thrMax(s);
const cmRest = (s, a, q, qr, V) => AF.Cma * (a - 2 * RD) + AF.Cmq * qr * AF.c / (2 * V) + s.thr * AF.zT / (q * AF.S * AF.c) * 0.7 - Math.max(0, a - (s.cf.st - 0.5) * RD) * 1.6 + (s.gear ? -0.01 : 0);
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
  const h = s.pos[1], rho = rhoAt(h), R = s.R;
  const ub = [R[0] * s.v[0] + R[3] * s.v[1] + R[6] * s.v[2], R[1] * s.v[0] + R[4] * s.v[1] + R[7] * s.v[2], R[2] * s.v[0] + R[5] * s.v[1] + R[8] * s.v[2]];
  const V = Math.max(25, Math.hypot(ub[0], ub[1], ub[2])), a = Math.atan2(-ub[1], ub[0]), b = Math.asin(lim_(ub[2] / V, -1, 1)), qd = 0.5 * rho * V * V, qS = qd * AF.S;
  const mach = V / sndAt(h), cf = cfAt(s.conf, mach); s.cf = cf; s.M = mach;
  const kt = casOf(V, h), E = eulerOf(R), th = E.th, ph = E.ph, gam = Math.asin(lim_(s.v[1] / V, -1, 1)), aph = Math.abs(ph);
  const p = s.w[0], r = -s.w[1], q = s.w[2], W = AF.m * G0, cl = clOf(cf, a) - s.sb * 0.09, nT = s.thr * Math.sin(a) / W, n = qS * cl / W + nT;
  const cph = Math.cos(ph), cg = Math.cos(gam);
  const ra = h - (s.elev || 0);                                      // Höhe der Räder über Grund (m)
  // Abnormal attitude law: weit ausserhalb des normalen Bereichs
  if (s.law !== 'mech' && s.law !== 'direct' && !s.ground) {
    if (!s.abn && (aph > 125 * RD || th > 50 * RD || th < -30 * RD || a > 40 * RD || kt < 60 || kt > 440 || mach > 0.91)) s.abn = true;
    if (s.abn && aph < 45 * RD && Math.abs(th) < 20 * RD && kt > 90 && a < cf.sw * RD) { s.abn = false; s.abnDone = true; s.law = 'altnp'; }
  }
  const L = lawNow(s), ap = cf.prot * RD, am = cf.max * RD, sy = lim_(st.y || 0, -1, 1), sx = lim_(st.x || 0, -1, 1);
  const trimOn = Math.abs(st.trim || 0) > 0.01; s.dirLim = L === 'direct';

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
  const VMO = vmoAt(h), over = kt - VMO, vdk = s.vd / KT;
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
    const n0 = L === 'abn' ? cg * cph : nHold; s.n0 = n0;
    let nUp = 9, nc = sy >= 0 ? n0 + sy * (cf.np - Math.min(n0, cf.np - 0.1)) : n0 + sy * (n0 - cf.nn);
    if (L === 'normal') {
      // High speed protection
      const pred = over + 4 * vdk;
      if (s.hs ? kt < VMO - 0.5 && pred < 0 : over > 6 || (over > -2 && pred > 16)) s.hs = !s.hs;
      if (s.hs) { const tgt = 16 * Math.max(0, -sy) - 1, e = over - tgt + 5 * vdk, nh = n0 + lim_(e * 0.05, -0.5, 0.75); s.hsOn = true; noTrim = true; if (sy <= 0) nc = Math.max(nh, sy < -0.02 ? nc : nh); else nc = Math.max(nc, nh); }
      // Pitch attitude protection
      const low = lim_((speeds(s.conf, h).vls + 25 - kt) / 25, 0, 1), thM = (cf.th + (cf.thLow - cf.th) * low) * RD, kq = 0.9;
      const cb = Math.max(0.35, cph), nU = (cg + V / G0 * kq * (thM - th)) / cb, nD = (cg + V / G0 * kq * (-15 * RD - th)) / cb;
      nUp = nU; if (nc > nU) { nc = nU; if (th > thM - 4 * RD) s.attP = 'up'; } if (nc < nD) { nc = nD; if (th < -11 * RD) s.attP = 'dn'; }
    }
    if (L === 'alt') {
      // Low speed stability: sanft Nase tief, High speed stability: sanft Nase hoch; beide lassen sich überdrücken
      const vl = speeds(s.conf, h).vsw + 8 * 1; const nn = Math.sqrt(Math.max(0.3, n));
      if (kt < vl * Math.max(1, nn)) { s.lss = lim_((vl * Math.max(1, nn) - kt) * 0.05 - vdk * 0.12, 0, 0.45); nc -= s.lss; }
      if (over > 0) { s.hss = lim_(over * 0.03 + Math.max(0, vdk) * 0.12, 0, 0.5); nc += s.hss; }
    }
    if (nc >= cf.np - 0.01 || nc <= cf.nn + 0.01) s.nLimP = true;
    nc = L === 'abn' ? nc : lim_(nc, cf.nn, cf.np); s.nc = nc;
    ac = ((nc - nT) * W / qS - cf.CL0 + s.sb * 0.09) / cf.CLa;
    if (L === 'normal') {
      const aCap = ap + Math.max(0, sy) * (am - ap);
      // Einmal aktiv, bleibt der Schutz, bis der Knüppel nach vorn geht: der Knüppel führt dann α zwischen α prot und α max
      if (a > ap - 0.15 * RD) s.aLat = true; if (sy < -0.05 || kt > speeds(s.conf, h).vls * 1.3 * Math.sqrt(Math.max(1, n)) || s.hs) s.aLat = false;
      if (s.aLat) ac = Math.min(aCap, ((Math.min(cf.np, nUp) - nT) * W / qS - cf.CL0 + s.sb * 0.09) / cf.CLa); else if (ac > aCap) ac = aCap;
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
  s.autoTrim = auto && s.act.ths !== false && !noTrim && !trimOn && n > 0.5;
  if (auto) { if (s.autoTrim) { const e = s.de * AF.Cmde / AF.Cmih / RD; let d = lim_(e * 0.6, -0.5, 0.5); if (d > 0 && (noTrimUp || n > 1.3 || aph > 33.5 * RD)) d = 0; s.ih = lim_(s.ih + d * dt, AF.IH_MIN, AF.IH_MAX); } }
  if (trimOn && s.act.ths !== false && L !== 'normal') s.ih = lim_(s.ih + st.trim * 0.35 * dt, AF.IH_MIN, AF.IH_MAX);

  /* ----- Rollen und Gieren ----- */
  const pm = lim_((s.conf ? 25 : 30) * lim_(kt / (s.conf ? 140 : 250), 0.45, 1.05), 5, 40) * RD, fa = rollPower(s.act) * (1 - 0.72 * lim_((a / RD - cf.sw + 3) / (cf.st - cf.sw + 5), 0, 1));     // nahe am Überziehen wirken die Querruder schwach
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
  s.fin = k2 * (2.4 * b + 1.5 * s.dr) / 0.335;                       // Seitenkraft am Leitwerk, Anteil der Bruchlast (Lehrwert)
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
  s.vv = s.v[1]; s.v = [s.v[0] + A[0] * dt, s.v[1] + A[1] * dt, s.v[2] + A[2] * dt];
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
  s.stall = a > cf.st * RD; s.sw = L !== 'normal' && a > cf.sw * RD && !s.ground; s.ospd = over > 4; s.buf = lim_((a / RD - cf.sw + 0.6) / 2.5, 0, 1); s.F = [Lf, D];
  return s;
}
// Rollwirkung der noch steuerbaren Flächen (1 = alle): Querruder je 0.3, Rollspoiler 2 bis 5 zusammen 0.4
function rollPower(act) { let k = 0; k += act.ailL === false ? 0 : 0.3; k += act.ailR === false ? 0 : 0.3; for (let i = 2; i <= 5; i++) k += act['sp' + i] === false ? 0 : 0.1; return Math.max(0.12, k); }

/* ---------- Die Fluglagen ---------- */
// call: richtige Ansage. ini: Zustand bei t = 0. thr: Schubhebel (0 … 1) oder 'auto'. ev(s, t): Störung von aussen.
const SCN = {
  high: { n: 'Nose high', s: 'Pitch 40°, speed dropping', call: 'high', ini: { ft: 15000, kt: 195, gam: 34, aoa: 6, bank: 8 }, lever: 0.75 },
  hightrim: { n: 'Nose high, trimmed up', s: 'TOGA, stabiliser nose up', call: 'high', ini: { ft: 9000, kt: 178, gam: 18, aoa: 8.5, ih: 5, law: 'direct' }, lever: 1, trimmed: true },
  low: { n: 'Nose low, banked', s: 'Pitch −20°, bank 75°', call: 'low', ini: { ft: 20000, kt: 290, gam: -21, aoa: 3, bank: 75, p: 3 }, lever: 0.6 },
  inv: { n: 'Almost inverted', s: 'Bank 140° after a wake', call: 'low', ini: { ft: 18000, kt: 250, gam: -9, aoa: 3, bank: 140, p: 10 }, lever: 0.55 },
  lowstall: { n: 'Nose low and stalled', s: 'Pitch −10°, 45° bank', call: 'low', ini: { ft: 17000, kt: 150, gam: -26, aoa: 17, bank: 48, p: 4 }, lever: 0.3, stalled: true },
  dive: { n: 'Steep dive', s: 'Wings level, close to VMO', call: 'low', ini: { ft: 22000, kt: 300, gam: -24, aoa: 1 }, lever: 0.7 },
  stall: { n: 'Stall, medium level', s: 'Pitch 12°, no sink at first', call: 'stall', ini: { ft: 14000, kt: 142, gam: -5, aoa: 16 }, lever: 0.25, stalled: true },
  cruise: { n: 'Stall at cruise level', s: 'FL370, thin air', call: 'stall', ini: { ft: 37000, kt: 176, gam: -5, aoa: 12 }, lever: 0.7, stalled: true },
  wake: { n: 'Wake turbulence', s: 'Rolled by a heavy ahead', call: 'low', ini: { ft: 9000, kt: 210, gam: 0 }, lever: 0.35, wake: true, level: true },
  decay: { n: 'Speed decay', s: 'Idle thrust, level flight', call: 'none', ini: { ft: 10000, kt: 215 }, lever: 0, level: true, holdAlt: true },
};
SCN.free = { n: 'Practice', s: '', call: '', ini: { ft: 18000, kt: 250 }, lever: 0.5 };
function startScn(id, over) {
  const c = SCN[id], o = Object.assign({ law: 'altnp', thr: 'man', afloor: false }, c.ini, over || {}), s = newPlane(o);
  s.lever = c.lever; s.thr = idleT(s) + (thrMax(s) - idleT(s)) * c.lever; s.act = {}; s.scn = id; s.t = 0; s.asym = 0; s.dist = 0; s.athr = true; s.vt = o.kt; return s;
}
// Störungen, die zur Lage gehören: Wirbelschleppe rollt das Flugzeug
function scnEvent(s, id, t) { s.asym = id === 'wake' && t > 1.2 && t < 5.2 ? 58 * RD * Math.sin(Math.PI * (t - 1.2) / 4) : 0; }

// Zufällige Lage für die Übung: { k: Ansage, act: erster Griff ('push', 'pull', 'left', 'right', 'none'), ini }
function randomState(R) {
  const u = (a, b) => a + (b - a) * R(), sg = () => R() < 0.5 ? -1 : 1, r = R(), ft = Math.round(u(13, 24)) * 1000; let k, act, ini;
  if (r < 0.26) { const p = u(30, 52); k = 'high'; act = 'push'; ini = { ft, kt: u(150, 215), aoa: u(3, 6), bank: R() < 0.5 ? u(-6, 6) : sg() * u(15, 45) }; ini.gam = p - ini.aoa; }
  else if (r < 0.56) { const b = sg() * u(48, 150), p = -u(4, 26); k = 'low'; act = b > 0 ? 'left' : 'right'; ini = { ft: ft + 4000, kt: u(215, 285), aoa: 2.5, bank: b, gam: p }; }
  else if (r < 0.68) { k = 'low'; act = 'pull'; ini = { ft: ft + 3000, kt: u(270, 310), aoa: 1, bank: u(-5, 5), gam: -u(14, 26) }; }
  else if (r < 0.84) { k = 'stall'; act = 'push'; ini = { ft, kt: u(138, 150), aoa: u(14.5, 17), bank: u(-15, 15), gam: -u(5, 14) }; }
  else { k = 'none'; act = 'none'; ini = { ft, kt: u(240, 290), aoa: 3, bank: sg() * u(0, 32), gam: u(-7, 9) }; }
  return { k, act, ini };
}
// Lagen zum Anhalten (Lektion 1): Pitch und Querlage an den Grenzen
const POSES = {
  norm: { kt: 250, gam: 0, bank: 25 }, up: { kt: 210, aoa: 5, gam: 21 }, down: { kt: 280, aoa: 1.5, gam: -12.5 }, bank: { kt: 250, gam: 0, bank: 50, aoa: 5 }, slow: { kt: 148, aoa: 11.8, gam: -3, conf: 0 },
};

/* ---------- Der Pilot: richtige und falsche Techniken ---------- */
// ok: nach Lehrbuch. Die anderen zeigen je einen Fehler.
const TECH = {
  ok: 'By the book', late: 'Five seconds late', pull: 'Pull first, then roll', nounload: 'Roll without unloading', long: 'Roll the long way', hold: 'Hold the nose up', bank: 'Push and bank', pushonly: 'Push only, thrust stays',
  back: 'Stick back', thrust: 'Thrust only', early: 'Pull up too early', slowpush: 'Half-hearted push', noslow: 'Leave thrust on', none: 'Hands off',
};
const newPilot = tech => ({ tech: tech || 'ok', ph: 'see', t: 0, y: 0, x: 0, lat: '', done: false, low: 0, i: 0 });
// Lastvielfaches nd in einen Knüppelweg umrechnen
function stickFor(s, P, nd, dt) {
  if (s.L === 'direct') { P.i = lim_(P.i + (nd - s.n) * dt * 0.5, -1, 1); return lim_((nd - s.n) * 0.9 + P.i - s.w[2] * 1.2, -1, 1); }
  const n0 = s.n0 || 1, np = 2.5, nn = -1; return lim_(nd >= n0 ? (nd - n0) / Math.max(0.2, np - n0) : (nd - n0) / Math.max(0.2, n0 - nn), -1, 1);
}
// Ein Schritt des Piloten: gibt { x, y, lever, sb, trim, say, step } zurück. step: 1 erkennen, 2 trennen, 3 Nicken, 4 Rollen, 5 Schub, 6 abfangen
function pilotStep(s, P, dt) {
  P.t += dt; const T = P.tech, D = RD, C = SCN[s.scn] || {}, o = { x: 0, y: 0, lever: s.lever, sb: 0, trim: 0, step: 1, say: 'Recognise and confirm' };
  const react = T === 'late' ? 6 : C.level && !C.holdAlt ? 3.2 : 1.6, sw = s.cf.sw * D, a = s.a, ph = s.ph, aph = Math.abs(ph), th = s.th, gam = s.gam, vsw = vAt(s.conf, 'sw', s.pos[1], 1), vmo = vmoAt(s.pos[1]);
  if (C.holdAlt) return decayPilot(s, P, o, vsw);
  if (P.t < react || T === 'none') { P.y = P.x = 0; return o; }
  if (P.t < react + 0.7) { s.athr = false; o.step = 2; o.say = 'Autopilot and autothrust off'; if (T !== 'back') return o; }
  const pullN = Math.max(0.6, Math.min(2.1, 0.86 * clOf(s.cf, s.cf.sw * D) * 0.5 * rhoAt(s.pos[1]) * s.V * s.V * AF.S / (AF.m * G0)));   // höchste Last ohne Stall-Warnung
  // Welche Phase? Zuerst überzogen, dann Nase hoch, dann Nase tief, dann stabilisieren
  if (a > sw * 0.99) P.stl = true; else if (P.stl && a < sw - 2.2 * s.cf.st / 13 * D && s.t > 0) P.stl = false;
  if (th > 22 * D || gam > 14 * D && s.kt < vsw * 1.45) P.hi = true; else if (P.hi && (th < 0 || gam < 1 * D && s.kt > vsw * 1.25)) P.hi = false;
  let nd = 1, x = 0;
  const lvl = () => lim_(-ph / (28 * D) - s.p * 0.6, -1, 1);
  if (C.trimmed && s.ih > 3) o.trim = T === 'pushonly' || T === 'bank' || T === 'hold' ? 0 : -1;
  if (P.stl && T !== 'thrust' && T !== 'back') {
    nd = T === 'slowpush' ? 0.85 : 0.25; o.step = 3; o.say = 'Nose down: reduce angle of attack'; x = a < sw + 2 * D ? lvl() * 0.6 : 0; P.was = true;
    if (T === 'pull') nd = 1.4;
  } else if (T === 'back') { o.y = 0.75; o.x = lvl(); o.step = 3; o.lever = 1; o.say = 'Holding the stick back'; return o; }
  else if (T === 'thrust') { o.y = lim_((13 * D - th) * 3 - s.w[2] * 2, -0.3, 0.8); o.x = lvl(); o.lever = 1; o.step = 5; o.say = 'Thrust only, nose stays up'; return o; }
  else if (P.hi) {
    o.step = 3; o.say = 'Nose down: push'; nd = 0.3; P.was = true;
    if (T === 'hold') { nd = Math.min(1, pullN); o.say = 'Holding the attitude'; }
    P.slow = s.w[2] > -1.6 * D && P.t > react + 1.8 ? (P.slow || 0) + dt : P.slow || 0;
    if (C.trimmed && T !== 'pushonly' && T !== 'hold') {
      if (T !== 'bank' && P.t > react + 2) { o.lever = 0.3; o.step = 5; o.say = 'Reduce thrust, trim nose down'; }
      if (T === 'bank' || P.slow > 6) { P.bank = true; }
    }
    if (T === 'bank') { P.bank = true; if (C.trimmed && P.t > react + 4) { o.trim = -1; o.lever = 0.4; } }
    if (P.bank && th > 8 * D) { const bt = 55 * D; x = lim_((bt - ph) / (25 * D) - s.p * 0.8, -1, 1); o.step = 4; o.say = 'Roll, up to 60°, to lower the nose'; } else x = P.bank || aph > 12 * D ? lvl() : 0;
    if (T === 'pushonly' || T === 'hold') o.lever = s.lever;
  } else {
    const lowN = gam < -4 * D || aph > 25 * D;
    if (aph > 22 * D && T !== 'pull' && !(T === 'back')) {
      const dir = T === 'long' && !P.rolled ? sgn_(ph) : -sgn_(ph); if (T === 'long' && aph > 172 * D) P.rolled = true;
      x = T === 'long' && !P.rolled ? dir : lim_(dir * Math.min(1, aph / (32 * D)) - s.p * 0.25, -1, 1);
      nd = T === 'nounload' ? Math.min(2, pullN) : aph > 88 * D ? 0.3 : aph > 55 * D ? 0.9 : Math.min(1.35, pullN); o.step = 4; o.say = T === 'nounload' ? 'Rolling while pulling' : aph > 88 * D ? 'Unload and roll to wings level' : 'Roll to wings level';
    } else {
      x = lvl(); const wait = P.was && s.kt < vsw * (s.pos[1] > 9000 ? 1.22 : 1.22) && T !== 'early';
      if (T === 'pull' && aph > 20 * D) { nd = pullN; x = P.t > react + 6 ? -sgn_(ph) * 0.6 : 0; o.step = 6; o.say = 'Pulling while banked'; }
      else if (wait) { const g = (s.pos[1] > 9000 ? -13 : -9) * D; nd = Math.min(pullN, Math.cos(gam) + lim_((g - gam) * 6, -0.6, 0.9)); o.step = 5; o.say = 'Wait for speed: slightly nose low'; }
      else if (Math.abs(gam) > 2 * D || !P.fin) { nd = Math.cos(gam) + lim_((0.5 * D - gam) * 7, -0.6, T === 'early' ? 1.6 : 1.1); if (T !== 'early') nd = Math.min(nd, pullN); else nd = gam < -3 * D ? Math.max(nd, 1.9) : nd; o.step = 6; o.say = 'Recover to level flight'; if (Math.abs(gam) < 2 * D && aph < 5 * D) P.fin = true; }
      else { nd = Math.cos(gam) + lim_((0.3 * D - gam) * 4, -0.3, 0.3); o.step = 6; o.say = 'Stable. Check speed and thrust'; }
    }
    // Schub und Widerstand nach der Fahrt
    if (T !== 'noslow' && (s.kt > vmo * (s.pos[1] > 9000 ? 0.95 : 0.87) && gam < -4 * D)) { o.lever = 0; o.sb = s.kt > vmo * 0.92 || gam < -14 * D ? 1 : 0; if (o.step === 6) o.say = 'Idle, speed brakes, raise the nose'; }
    else if (s.kt < vsw * 1.35) o.lever = s.pos[1] > 9000 ? 0.98 : 0.92;
    else if (T !== 'noslow') { const vt = Math.min(vmo - 40, Math.max(vsw * 1.55, 250 * (s.pos[1] > 9000 ? 0.95 : 1))); o.lever = lim_((s.pos[1] > 9000 ? 0.75 : 0.38) + (vt - s.kt) / 90, 0.05, 1); }
  }
  // Der Schub steht erst nach dem Drücken an: beim Überziehen nicht sofort TOGA
  if (P.stl && o.step === 3 && T !== 'slowpush') o.lever = Math.max(s.lever, 0.45);
  if (o.lever !== undefined) o.lever = lim_(o.lever, 0, 1);
  o.y = stickFor(s, P, nd, dt); o.x = x; P.nd = nd; return o;
}
// Fahrtverlust im Horizontalflug: der gute Pilot sieht die sinkende Fahrt, der andere hält nur die Höhe
function decayPilot(s, P, o, vsw) {
  const T = P.tech, hold = Math.cos(s.gam) + lim_(((3048 - s.pos[1]) * 0.004 - s.vv * 0.09), -0.5, 0.5), out = T !== 'ok' ? 99 : 9;
  if (P.t < out) { o.y = stickFor(s, P, hold, 0.01); o.say = 'Holding altitude, thrust idle'; o.lever = 0; if (T !== 'ok' && s.a > (s.cf.sw + 1.5) * RD) o.say = 'Still pulling to hold altitude'; return o; }
  s.athr = false; o.lever = s.kt < 228 ? 0.85 : 0.35; o.y = stickFor(s, P, hold, 0.01); o.step = 5; o.say = '“Speed!” Thrust up before the warning'; return o;
}
// Pilot auf das Flugzeug übertragen (Hände bewegen sich mit endlicher Geschwindigkeit)
function flyPilot(s, P, dt) {
  const o = pilotStep(s, P, dt), k = 1 - Math.exp(-dt / 0.16); P.x += (o.x - P.x) * k; P.y += (o.y - P.y) * k;
  if (o.lever !== undefined) s.lever += lim_(o.lever - s.lever, -1.2 * dt, 1.2 * dt); s.sb += lim_(o.sb - s.sb, -0.8 * dt, 0.6 * dt); P.step = o.step; P.say = o.say; P.trim = o.trim;
  return { x: P.x, y: P.y, trim: o.trim };
}

/* ---------- Beurteilung ---------- */
const newLog = s => ({ h0: s.pos[1], hMin: s.pos[1], hMax: s.pos[1], ktMax: s.kt, ktMin: s.kt, nMax: 1, nMin: 1, aMax: s.a, aRel: -99, phMax: 0, fin: 0, rollG: 0, ok: 0, rec: 0, t: 0, stallT: 0, warned: false, second: false, off: 0, over: 0, cleared: false });
function logStep(L, s, dt) {
  L.t += dt; const h = s.pos[1], D = RD, vsw = vAt(s.conf, 'sw', h, 1), warn = s.a > s.cf.sw * D;
  L.hMin = Math.min(L.hMin, h); L.hMax = Math.max(L.hMax, h); L.ktMax = Math.max(L.ktMax, s.kt); L.ktMin = Math.min(L.ktMin, s.kt); L.nMax = Math.max(L.nMax, s.n); L.nMin = Math.min(L.nMin, s.n); L.aMax = Math.max(L.aMax, s.a);
  L.phMax = Math.max(L.phMax, Math.abs(s.ph)); L.fin = Math.max(L.fin, Math.abs(s.fin)); L.over = Math.max(L.over, s.kt - vmoAt(h)); if (Math.abs(s.da) > 0.35) L.rollG = Math.max(L.rollG, s.n);
  if (warn) { L.stallT += dt; if (L.cleared) L.second = true; L.warned = true; L.cl = 0; } else { L.cl = (L.cl || 0) + dt; if (L.cl > 1.2 && L.warned) L.cleared = true; }
  if (!s.athr && !L.off) L.off = L.t;
  const good = Math.abs(s.ph) < 12 * D && s.gam > -3 * D && s.gam < 7 * D && Math.abs(s.th) < 16 * D && s.kt > vsw * 1.08 && s.kt < vmoAt(h) + 4 && s.a < s.cf.sw * D * 0.96;
  L.ok = good ? L.ok + dt : 0; if (!L.rec && L.ok > 2.2 && L.t > (SCN[s.scn].holdAlt ? 16 : SCN[s.scn].level ? 7 : 3) && !(SCN[s.scn].holdAlt && s.lever < 0.3)) L.rec = L.t; return L;
}
// Schlussblatt: was gelungen ist. ref: Höhenverlust nach Lehrbuch (ft), tries: Versuche bei der Ansage (0 = nicht gefragt)
function judge(L, id, ref, tries) {
  const C = SCN[id], o = [], lost = Math.max(0, lostFt(L)), rec = !!L.rec && !L.crash, f = v => v.toLocaleString('en-US');
  if (tries) o.push([tries === 1, tries === 1 ? 'Situation called at the first look' : 'Call needed ' + tries + ' tries']);
  if (!C.holdAlt) o.push([L.off > 0 && L.off < 8, L.off ? 'Autothrust off after ' + Math.max(1, Math.round(L.off)) + ' s' : 'Autothrust stayed on']);
  if (C.stalled) o.push([L.stallT < 7, 'Stall warning for ' + Math.round(L.stallT) + ' s']); else o.push([L.stallT < 0.4, L.stallT < 0.4 ? 'No stall warning' : 'Stall warning for ' + Math.max(1, Math.round(L.stallT)) + ' s']);
  if (C.stalled || (L.second && L.stallT > 1)) o.push([!L.second, L.second ? (C.stalled ? 'Pulled into a second stall' : 'Stall warning came back') : 'No second stall']);
  if (Math.abs(C.ini.bank || 0) > 60) o.push([L.phMax < 172 * RD, L.phMax < 172 * RD ? 'Rolled the short way' : 'Rolled through inverted']);
  o.push([L.nMax < 2.55 && L.nMin > -1.05, 'Load factor ' + L.nMin.toFixed(1).replace('-', '−') + ' to ' + L.nMax.toFixed(1) + ' g']);
  o.push([L.over < 4, L.over < 4 ? 'Speed stayed below VMO/MMO' : 'VMO/MMO exceeded by ' + Math.round(L.over) + ' kt']);
  o.push([rec && lost <= Math.max(400, ref * 1.35), rec ? 'Height lost ' + f(lost) + ' ft (by the book ' + f(Math.max(0, ref)) + ' ft)' : L.crash ? 'Too low: not recovered' : 'Not stable again within the time']);
  return { rec, lost, list: o, ok: o.every(q => q[0]) };
}
const lostFt = L => Math.round((L.h0 - L.hMin) / FT / 10) * 10;
// Lage ohne Vorgeschichte benennen: 'stall', 'high', 'low' oder 'none' (Grenzen 25° hoch, 10° tief, 45° Querlage)
function callOfState(q) { if (q.stalled) return 'stall'; if (q.th > 25) return 'high'; if (q.th < -10 || Math.abs(q.ph) > 45) return q.th > 10 ? 'high' : 'low'; return 'none'; }

function run(s, st, T, dt) { dt = dt || 1 / 120; const N = Math.round(T / dt); for (let i = 0; i < N; i++) step(s, typeof st === 'function' ? st(s.t, s) : st, dt); return s; }
// Eine Lage mit einer Technik ganz durchfliegen (für die Prüfung und für die Wegansicht)
function flyScn(id, tech, T, every) {
  const s = startScn(id), P = newPilot(tech), L = newLog(s), dt = 1 / 120, path = []; let k = 0;
  for (let t = 0; t < (T || 60); t += dt) { scnEvent(s, id, t); const st = flyPilot(s, P, dt); step(s, st, dt); logStep(L, s, dt); if (every && k++ % Math.round(every / dt) === 0) path.push([t, s.pos[1] / FT, s.kt, s.th / RD, s.ph / RD, s.gam / RD, s.a / RD, s.n, s.lever, P.step, s.M, s.ih, P.y, s.L]); if (s.pos[1] < 60) { L.crash = true; break; } if (L.rec && L.t > L.rec + 3) break; }
  return { s, L, path };
}
if (typeof module !== 'undefined') module.exports = { G0, KT, FT, RD, AF, CF, cfAt, clOf, casOf, tasOf, vAt, vmoAt, speeds, sndAt, rhoAt, matOf, eulerOf, rotStep, newPlane, step, run, lawNow, LAWN, thrMax, SCN, TECH, startScn, scnEvent, randomState, POSES, newPilot, pilotStep, flyPilot, newLog, logStep, lostFt, callOfState, flyScn, judge };
