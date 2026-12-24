// Rechnungen (auch mit node prüfbar): Längsbewegung von vier Flugzeugen, bei denen der Schub nicht durch den Schwerpunkt geht.
// Airbus A321neo (Triebwerke unter dem Flügel), Pilatus PC-24 (am Heck, etwas über dem Schwerpunkt, Düse lenkt den Strahl ab), Cessna 172
// (Propeller vorn, Strahl über dem Leitwerk) und Lake LA-4-200 (Druckpropeller hoch über dem Rumpf).
// Lehrmodell: Beiwerte, Hebelarme, Schub und Raten sind gerundete Lehrwerte, keine Herstellerdaten.
// Vorzeichen: Moment + = Nase hoch. zT + = Schublinie unter dem Schwerpunkt. de + = Hinterkante hoch (Nase hoch). tu + = Trimmung Nase hoch.
const G0 = 9.80665, KT = 0.514444, FT = 0.3048, RD = Math.PI / 180, RHO0 = 1.225, P0 = 101325;
const lim_ = (v, a, b) => v < a ? a : v > b ? b : v, sgn_ = v => v < 0 ? -1 : 1, ss_ = (x, a, b) => { const u = lim_((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const tempAt = h => h < 11000 ? 288.15 - 0.0065 * Math.max(0, h) : 216.65, pAt = h => h < 11000 ? P0 * Math.pow(tempAt(h) / 288.15, 5.25588) : 22632 * Math.exp(-(h - 11000) / 6341.6);
const rhoAt = h => pAt(h) / (287.053 * tempAt(h)), sndAt = h => Math.sqrt(1.4 * 287.053 * tempAt(h));
const casOf = (V, h) => { const M = V / sndAt(h), qc = pAt(h) * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return 340.294 * Math.sqrt(5 * (Math.pow(qc / P0 + 1, 2 / 7) - 1)) / KT; };
const tasOf = (kt, h) => { const qc = P0 * (Math.pow(1 + 0.2 * (kt * KT / 340.294) ** 2, 3.5) - 1); return sndAt(h) * Math.sqrt(5 * (Math.pow(qc / pAt(h) + 1, 2 / 7) - 1)); };

/* ---------- Flugzeuge ---------- */
// zT Hebelarm der Schublinie (m), xE Abstand der Düse hinter dem Schwerpunkt (m, für die abgelenkte Düse), nz Ablenkung der Düse (°),
// md Luftdurchsatz aller Triebwerke bei vollem Schub (kg/s), xN Einlauf vor dem Schwerpunkt (m): schräg angeblasen gibt er eine Kraft nach oben.
// Ad Propellerkreis (m²), kw Anteil des Leitwerks im Strahl, kd zusätzlicher Abwind durch den Strahl (° je Schubbeiwert). sp Hochlaufen (1/s).
// tab: Trimmung über das Höhenruder (Trimmklappe), sonst über die ganze Höhenflosse. cf[0] Reise, cf[1] Landung.
const AC = {
  a321: { n: 'Airbus A321neo', s: 'Engines below the wing', m: 72000, S: 122.6, c: 4.19, A: 10.45, e: 0.82, Iy: 5.2e6, CLa: 5.7, xac: 0.19, SE: 0.25, lt: 18.3, at: 3.9, ed: 0.52, e0: 3.0, tau: 0.5, cg: 0.27, st: 13,
    TMIN: -4, TMAX: 13.5, UP: 30, DN: 17, RT: 0.7, jet: true, T0: 262000, zT: 1.5, md: 900, xN: 6.5, sp: [0.2, 0.3], cf: [{ n: 'Flaps up', CL0: 0.2, CD0: 0.021, Cm: -0.13, e: 0 }, { n: 'Flaps 3', CL0: 1.28, CD0: 0.082, Cm: -0.42, e: 1.1 }], kt: [230, 140], VMO: 350, ft: 8000 },
  pc24: { n: 'Pilatus PC-24', s: 'Engines at the tail', m: 7200, S: 30.9, c: 2.0, A: 9.35, e: 0.8, Iy: 62000, CLa: 5.3, xac: 0.16, SE: 0.27, lt: 7.6, at: 3.8, ed: 0.38, e0: 1.6, tau: 0.5, cg: 0.27, st: 13,
    TMIN: -4, TMAX: 12, UP: 25, DN: 15, RT: 0.7, jet: true, T0: 30400, zT: -0.79, xE: 5.9, nz: 3, md: 95, xN: -3.1, sp: [0.3, 0.4], cf: [{ n: 'Flaps up', CL0: 0.12, CD0: 0.024, Cm: -0.09, e: 0 }, { n: 'Flaps 15', CL0: 0.6, CD0: 0.052, Cm: -0.2, e: 0.4 }], kt: [170, 105], VMO: 290, ft: 8000 },
  c172: { n: 'Cessna 172', s: 'Propeller in front', m: 1050, S: 16.2, c: 1.49, A: 7.45, e: 0.75, Iy: 1825, CLa: 4.9, xac: 0.10, SE: 0.225, lt: 4.6, at: 3.6, ed: 0.42, e0: 2.0, tau: 0.52, cg: 0.27, st: 15,
    TMIN: -8, TMAX: 8, UP: 28, DN: 23, RT: 0.9, tab: true, T0: 2700, zT: 0.05, Ad: 2.92, kw: 0.5, kd: 6, md: 0, xN: 0, sp: [1.1, 1.3], cf: [{ n: 'Flaps up', CL0: 0.28, CD0: 0.031, Cm: -0.05, e: 0 }, { n: 'Flaps 20', CL0: 0.75, CD0: 0.052, Cm: -0.15, e: 1.6 }], kt: [90, 65], VMO: 158, ft: 3500 },
  lake: { n: 'Lake LA-4-200', s: 'Pusher propeller high above the hull', m: 1150, S: 15.8, c: 1.4, A: 8.5, e: 0.72, Iy: 2300, CLa: 4.9, xac: 0.10, SE: 0.225, lt: 4.3, at: 3.6, ed: 0.40, e0: 1.6, tau: 0.52, cg: 0.25, st: 15,
    TMIN: -8, TMAX: 9, UP: 28, DN: 20, RT: 0.9, tab: true, T0: 2900, zT: -1.2, Ad: 2.63, kw: 0.18, kd: 0, md: 0, xN: 0, sp: [1.1, 1.3], cf: [{ n: 'Flaps up', CL0: 0.28, CD0: 0.036, Cm: -0.06, e: 0 }, { n: 'Flaps 20', CL0: 0.7, CD0: 0.06, Cm: -0.15, e: 1.2 }], kt: [85, 65], VMO: 126, ft: 3000 },
};
for (const k in AC) { const A = AC[k]; A.id = k; A.VE = A.SE * A.lt / A.c; }
// Schub in N: Strahltriebwerke mit Höhe und Fahrt, Propeller fallen mit der Fahrt ab
const thrMax = (A, V, h) => A.jet ? (M => A.T0 * Math.pow(rhoAt(h) / RHO0, 0.85) * (1 - 0.72 * M + 0.32 * M * M))(Math.min(1, V / sndAt(h))) : A.T0 * Math.pow(rhoAt(h) / RHO0, 0.8) * lim_(1 - V / 165, 0.1, 1);
const idleT = (A, V, h) => A.jet ? 0.045 * thrMax(A, V, h) : -0.035 * A.T0 * V / 40;
// Hebelarm der Schublinie. Bei der PC-24 zeigt der Strahl bei viel Schub und kleiner Fahrt rund 3° nach oben: die Linie rückt näher an den Schwerpunkt
const nozAng = (A, T, Tm, M) => A.nz ? A.nz * ss_(T / Tm, 0.1, 0.55) * (1 - 0.8 * ss_(M, 0.35, 0.65)) : 0;
const armOf = (A, noz) => A.zT + (A.xE || 0) * Math.tan((noz || 0) * RD);

/* ---------- Kräfte und Momente ---------- */
// α und Raten in rad, tu und de in Grad. Liefert alle Anteile getrennt, damit das Bild sie zeigen kann.
function forces(A, o) {
  const { a, qr, V, h, tu, de, T, cg } = o, c = A.cf[o.conf], rho = rhoAt(h), q = 0.5 * rho * V * V, qS = q * A.S, st = A.st * RD, w = 3 * RD, M = V / sndAt(h);
  let cl = c.CL0 + A.CLa * a;
  if (a > st - w) { const u = a - (st - w), pk = c.CL0 + A.CLa * (st - w); cl = a < st ? pk + A.CLa * (u - u * u / (2 * w)) : Math.max(0.62 * (pk + A.CLa * w / 2), pk + A.CLa * w / 2 - (a - st) * 2.4); }
  if (a < -10 * RD) cl = c.CL0 - A.CLa * 10 * RD + (a + 10 * RD) * 0.5;
  // Leitwerk: Abwind des Flügels, Strahl des Propellers (mehr Staudruck, mehr Abwind)
  const CT = Math.max(0, T) / qS, dq = A.Ad ? A.kw * Math.max(0, T) / A.Ad : 0, qt = q + dq, eP = A.kd ? A.kd * CT * (1 + 0.3 * o.conf) : 0;
  const at0 = a * (1 - A.ed) - (A.e0 + c.e + tu + A.tau * de) * RD + qr * A.lt / V, at = at0 - eP * RD, clt = A.at * lim_(at, -0.3, 0.3), clt0 = A.at * lim_(at0, -0.3, 0.3);
  const Lt = qt * A.S * A.SE * clt, Lt0 = q * A.S * A.SE * clt0, Lw = qS * cl;
  const Tm = thrMax(A, V, h), noz = o.straight ? 0 : nozAng(A, T, Tm, M), arm = armOf(A, noz);
  // Einlauf: die Luft wird aus der Anströmung in die Triebwerksachse gelenkt
  const N = A.md ? A.md * rho / RHO0 * (0.35 + 0.65 * lim_(T / Tm, 0, 1)) * V * Math.sin(a) : 0;
  const MT = T * arm, MS = -(Lt - Lt0) * A.lt, MN = N * A.xN, MW = qS * A.c * (c.Cm + cl * (cg - A.xac) - Math.max(0, a - st) * 1.1 - qr * A.c / V * 4), Mt = -Lt0 * A.lt;
  const L = Lw + Lt + N, CL = (Lw + Lt) / qS, D = qS * (c.CD0 + (o.gear ? 0.018 : 0) + CL * CL / (Math.PI * A.A * A.e) + Math.max(0, a - (A.st - 1.5) * RD) * 2 + 0.00028 * A.SE * de * de + (M > 0.78 ? 14 * (M - 0.78) ** 2 : 0));
  return { q, qt, qS, M, L, Lw, Lt, D, N, MT, MS, MN, MW, Mt, Mo: MT + MS + MN + MW + Mt, arm, noz, Tm, at, cl, B: qt * A.S * A.SE * A.at * A.tau * RD * A.lt };   // B = Moment je Grad Höhenruder
}
// Grenzen des Höhenruders: bei der Trimmklappe steckt die Trimmung schon im Ruder
const elUp = (A, tu) => A.UP - (A.tab ? tu / A.tau : 0), elDn = (A, tu) => A.DN + (A.tab ? tu / A.tau : 0), elev = s => s.de + (s.A.tab ? s.tu / s.A.tau : 0);
// Momentengleichgewicht bei Fahrt kt und Schub T (T fehlt: so viel, wie der Horizontalflug braucht). tu fehlt: ausgetrimmt, sonst hält das Ruder
function solve(A, o) {
  const h = o.h === undefined ? A.ft * FT : o.h, V = tasOf(o.kt, h), W = A.m * G0, cg = o.cg === undefined ? A.cg : o.cg, conf = o.conf || 0, level = o.T === undefined, free = o.tu === undefined ? 'tu' : 'de', gT = (o.gam || 0) * RD;
  let a = 0.05, tu = o.tu || 0, de = 0, T = level ? W * 0.08 : o.T, gam = gT, f;
  for (let i = 0; i < 90; i++) {
    f = forces(A, { a, qr: 0, V, h, tu, de, T, cg, conf, gear: o.gear, straight: o.straight });
    if (level) T += ((f.D + W * Math.sin(gT)) / Math.cos(a) - T) * 0.6; else gam = Math.asin(lim_((T * Math.cos(a) - f.D) / W, -0.9, 0.9));
    a = lim_(a + (W * Math.cos(gam) - T * Math.sin(a) - f.L) / (f.qS * A.CLa) * 0.6, -0.2, A.st * RD); const d = f.Mo / f.B * 0.8;
    if (free === 'tu') tu = lim_(tu - d * A.tau, -14, 26); else de = lim_(de - d, -70, 70);
  }
  return { A, a, V, h, tu, de, T, gam, cg, conf, kt: o.kt, f, up: elUp(A, tu), dn: elDn(A, tu), ok: de <= elUp(A, tu) && de >= -elDn(A, tu) };
}

/* ---------- Zustand ---------- */
function newPlane(id, o) {
  o = o || {}; const A = AC[id], conf = o.conf || 0, h = (o.ft === undefined ? A.ft : o.ft) * FT, kt = o.kt || A.kt[conf], cg = o.cg || A.cg, r = solve(A, { kt, h, conf, cg, gam: o.gam || 0, gear: o.gear, straight: o.straight });
  // tkt: die Trimmung stammt von einer anderen (kleineren) Fahrt, das Ruder hält den Unterschied
  let tu = r.tu, de = 0; if (o.tkt) { tu = solve(A, { kt: o.tkt, h, conf, cg, gear: o.gear, straight: o.straight }).tu; de = solve(A, { kt, h, conf, cg, T: r.T, tu, gear: o.gear, straight: o.straight }).de; } if (o.tu !== undefined) { tu = o.tu; de = solve(A, { kt, h, conf, cg, T: r.T, tu, gear: o.gear }).de; }
  const Tm = thrMax(A, r.V, h), Ti = idleT(A, r.V, h), s = { id, A, conf, cg, gear: !!o.gear, straight: !!o.straight, pos: [0, h, 0], V: r.V, gam: r.gam, a: r.a, qr: 0, t: 0, kt, tu, de, dc: de, thr: r.T, lever: lim_((r.T - Ti) / (Tm - Ti), 0, 1), n: 1, vd: 0, vv: 0, sw: false, auto: 0, h0: h, kt0: kt, buf: 0 };
  s.th = s.gam + s.a; s.th0 = s.th; s.T0 = r.T; s.lv0 = s.lever; s.f = r.f; s.gam0 = s.gam; fill(s); if (o.dgam) { s.gam += o.dgam * RD; s.th += o.dgam * RD; fill(s); } return s;
}
function fill(s) { const c = Math.cos(s.th), n = Math.sin(s.th); s.R = [c, -n, 0, n, c, 0, 0, 0, 1]; s.vv = s.V * Math.sin(s.gam); }
const VSW = {};
// Fahrt mit Überziehwarnung bei 1 g (kt)
function vswAt(A, conf, h) { const k = A.id + conf + Math.round(h / 100); if (VSW[k]) return VSW[k]; const cl = A.cf[conf].CL0 + A.CLa * (A.st - 3.5) * RD; return VSW[k] = casOf(Math.sqrt(2 * A.m * G0 / (rhoAt(h) * A.S * cl)), h); }

/* ---------- Ein Schritt ---------- */
// u: { de: verlangtes Höhenruder (°), trim: Trimmschalter (−1, 0, 1), lever: Schubhebel 0 … 1 }
function step(s, u, dt) {
  const A = s.A; s.t += dt; if (u.trim) s.tu = lim_(s.tu + u.trim * A.RT * dt, A.TMIN, A.TMAX); if (u.auto) s.tu = lim_(s.tu + u.auto * dt, A.TMIN, A.TMAX);
  const up = elUp(A, s.tu), dn = elDn(A, s.tu), dc = lim_(u.de || 0, -dn, up); s.dc = dc; s.stop = (u.de || 0) < -dn + 0.2 ? -1 : (u.de || 0) > up - 0.2 ? 1 : 0; s.de += lim_((dc - s.de) * Math.min(1, dt / 0.08), -45 * dt, 45 * dt);
  const h = s.pos[1], V = Math.max(A.jet ? 35 : 12, s.V); if (u.lever !== undefined && u.lever !== null) s.lever += lim_(u.lever - s.lever, -0.9 * dt, 0.9 * dt);
  const Tm = thrMax(A, V, h), Ti = idleT(A, V, h), Tc = Ti + (Tm - Ti) * s.lever, k = s.thr / Tm, sp = A.jet ? A.sp[0] * (0.35 + 1.3 * ss_(k, 0.05, 0.4)) : A.sp[0]; s.thr += lim_(Tc - s.thr, -Tm * A.sp[1] * dt, Tm * sp * dt);
  const f = forces(A, { a: s.a, qr: s.qr, V, h, tu: s.tu, de: s.de, T: s.thr, cg: s.cg, conf: s.conf, gear: s.gear, straight: s.straight }), W = A.m * G0, noz = f.noz * RD;
  const Vd = (s.thr * Math.cos(s.a) - f.D) / A.m - G0 * Math.sin(s.gam), gd = (f.L + s.thr * Math.sin(s.a) - s.thr * Math.sin(noz) - W * Math.cos(s.gam)) / (A.m * V);
  s.f = f; s.n = (f.L + s.thr * Math.sin(s.a)) / W; s.vd = Vd; s.qr += f.Mo / A.Iy * dt; s.V = Math.max(A.jet ? 35 : 12, s.V + Vd * dt); s.gam += gd * dt; s.th += s.qr * dt; s.a = s.th - s.gam;
  if (s.a > 0.6) { s.a = 0.6; s.th = s.gam + 0.6; s.qr = Math.min(s.qr, gd); } if (s.a < -0.4) { s.a = -0.4; s.th = s.gam - 0.4; s.qr = Math.max(s.qr, gd); }
  s.pos[0] += s.V * Math.cos(s.gam) * dt; s.pos[1] += s.V * Math.sin(s.gam) * dt; s.kt = casOf(s.V, s.pos[1]); s.sw = s.a > (A.st - 3.5) * RD; fill(s); return s;
}

/* ---------- Regler für die Piloten ---------- */
const Bq = s => Math.max(1e-3, s.f.B / s.A.Iy);           // rad/s² je Grad Ruder
const newPilot = tech => ({ tech: tech || 'ok', i: 0, y: 0, say: '', step: 0, trim: 0, z: {} });
// Höhenruder für eine Längsneigung θ (rad): Lage, Rate und Integral
function holdPitch(s, P, th, dt, k) { k = k || 1; const b = Bq(s), w = s.A.jet ? 1.3 : 2.6, e = lim_(th - s.th, -0.12, 0.12); if (P.i0 === undefined) { P.i0 = 1; P.i = s.de; P.m = s.f.MT; } P.i -= (s.f.MT - P.m) / s.f.B * 0.85; P.m = s.f.MT; P.i = lim_(P.i + e * w * w * w * 0.45 * k / b * dt, -elDn(s.A, s.tu), elUp(s.A, s.tu)); return P.i + (e * w * w - s.qr * 1.7 * w) * k / b; }
// … und für einen Bahnwinkel γ
function holdPath(s, P, g, dt) { const e = lim_(g - s.gam, -0.2, 0.2); P.ig = lim_((P.ig || 0) + e * 0.25 * dt, -0.2, 0.2); if (P.th0 === undefined) P.th0 = s.th; return holdPitch(s, P, P.th0 + e * 1.1 + (P.ig += 0) * 2.2, dt); }
// Trimmen: der Pilot nimmt die Kraft weg, sobald das Ruder länger ausgeschlagen bleibt
function trimOut(s, P) { const d = s.de; P.trim = Math.abs(d) > 1.2 ? sgn_(d) : Math.abs(d) < 0.35 ? 0 : P.trim; return P.trim; }

/* ---------- Vorführungen mit Pilot ---------- */
// ini: Zustand, at: Zeitpunkt des Schubwechsels. tech: 'ok' (richtig), dazu typische Fehler
const SCN = {
  ga: { n: 'Go-around, engines below', s: 'A321neo in direct law, 140 kt', ac: 'a321', ini: { conf: 1, gam: -3, ft: 3000, gear: true }, at: 3, t: ['ok', 'late', 'none'], th: 15, end: 30 },
  galake: { n: 'Go-around, engine above', s: 'Lake amphibian, 65 kt', ac: 'lake', ini: { conf: 1, gam: -3, ft: 1500 }, at: 3, t: ['ok', 'late', 'none'], th: 9, end: 30 },
  trim: { n: 'Slow, trimmed nose up', s: 'A321neo, 130 kt, then full thrust', ac: 'a321', ini: { conf: 1, ft: 3500, kt: 130, tu: 9.0, gear: true }, at: 3, t: ['ok', 'full'], end: 34 },
  stall: { n: 'Stall recovery', s: 'A321neo, idle thrust, slowing down', ac: 'a321', ini: { conf: 0, ft: 20000, kt: 158, tkt: 140 }, at: 0, t: ['ok', 'thrust'], end: 50 },
  tot: { n: 'Throttles only', s: 'No elevator, only thrust', ac: 'a321', ini: { conf: 0, ft: 8000, kt: 215, dgam: 6 }, at: 0, t: ['ok', 'none', 'wrong'], end: 170 },
};
const TECH = { ok: 'By the book', late: 'Late reaction', none: 'Hands off', full: 'Full thrust stays on', thrust: 'Thrust first', wrong: 'Thrust the wrong way' };
function startScn(id) { const C = SCN[id], s = newPlane(C.ac, C.ini); s.scn = id; return s; }
function pilotStep(s, P, dt) {
  const T = P.tech, C = SCN[s.scn], o = { de: 0, trim: 0, lever: undefined }, t = s.t, e = t - C.at, z = P.z, say = (k, x) => { P.step = k; P.say = x; }; if (P.d0 === undefined) P.d0 = s.de; o.de = P.d0;
  if (s.scn === 'ga' || s.scn === 'galake') {
    const low = s.scn === 'ga'; if (e < 0) { say(0, 'Approach, 3° down'); o.de = holdPath(s, P, -3 * RD, dt); return o; } o.lever = 1; if (!z.h) { z.h = 1; P.i0 = undefined; z.d = s.de; }
    if (T === 'none') { say(1, low ? 'Nobody holds the nose' : 'Nobody holds the nose'); o.de = z.d; return o; }
    if (T === 'late' && e < (low ? 9 : 3)) { say(1, 'Full thrust, no reaction'); o.de = z.d; return o; }
    const tg = C.th * RD, r = low ? 2.4 * RD : 5 * RD; z.th = z.th === undefined ? s.th : z.th + lim_(tg - z.th, -r * dt, r * dt); o.de = holdPitch(s, P, z.th, dt, 1.2);
    if (e < 2) say(2, low ? 'Thrust up: be ready to push' : 'Power up: be ready to pull'); else if (Math.abs(s.de) > 1.2 && e < 14) { say(3, s.de < 0 ? 'Push, and trim nose down' : 'Pull, and trim nose up'); } else say(4, `Pitch ${C.th}°, climbing`); if (e > 3) o.trim = trimOut(s, P); return o;
  }
  if (s.scn === 'trim') {
    if (e < 0) { say(0, 'Slow, stabiliser far nose up'); o.de = holdPath(s, P, 0, dt); o.lever = s.lv0; return o; } if (!z.h) { z.h = 1; z.th = s.th; }
    z.th += lim_((T === 'ok' ? 5 : 8) * RD - z.th, -3 * RD * dt, 3 * RD * dt); o.de = holdPitch(s, P, z.th, dt, 1.6);
    if (T === 'full') { o.lever = 1; if (s.th > 14 * RD) o.de = -60; say(s.stop < 0 ? 2 : 1, s.sw && s.kt < 118 ? 'Stall: the speed is gone' : s.stop < 0 ? 'Elevator at its stop, nose still rising' : 'Full thrust'); return o; }
    o.lever = s.kt < 150 && !z.f ? 0.62 : 0.55; if (s.kt > 140) z.f = 1; o.trim = s.de < -1 ? -1 : 0; say(e < 3 ? 1 : Math.abs(s.de) > 1.2 ? 3 : 4, e < 3 ? 'Some thrust, not all of it' : Math.abs(s.de) > 1.2 ? 'Push and trim nose down' : 'In trim, speed rising'); return o;
  }
  if (s.scn === 'stall') {
    if (!z.st) { say(0, s.sw ? 'Stall warning' : 'Idle thrust, speed is falling'); o.lever = 0; o.de = holdPath(s, P, 0, dt); if (s.a > (s.A.st - 1.2) * RD) { z.st = s.t; z.th = s.th; } return o; }
    const k = s.t - z.st;
    if (T === 'thrust') { o.lever = 1; if (k < 12) { say(2, 'Full thrust first, nobody pushes'); o.de = z.d === undefined ? (z.d = s.de) : z.d; } else { say(3, s.sw ? 'Too late: nose high, no speed' : 'Pushing now'); z.t2 = z.t2 === undefined ? s.th : z.t2 + lim_((s.kt > 178 ? 5 : -5) * RD - z.t2, -3 * RD * dt, 2 * RD * dt); o.de = holdPitch(s, P, z.t2, dt); if (s.kt > 178) { o.lever = 0.7; o.trim = trimOut(s, P); } } if (!s.sw && k > 14 && s.kt > 175) say(4, 'Recovered'); return o; }
    if (!z.ok) { say(1, 'Nose down: reduce the angle of attack'); z.th = Math.max(-3 * RD, z.th - 5 * RD * dt); o.de = holdPitch(s, P, z.th, dt, 1.5); if (s.a < (s.A.st - 6) * RD && k > 2) { z.ok = s.t; } return o; }
    const j = s.t - z.ok; o.lever = s.kt > 205 ? Math.min(0.5, s.lv0) : lim_(j / 6, 0, 0.8); z.th += lim_((s.kt > 178 ? 5 : s.kt > 163 ? 2 : -2) * RD - z.th, -1.5 * RD * dt, 1.5 * RD * dt); o.de = holdPitch(s, P, z.th, dt, 1.2); if (s.kt > 170) o.trim = trimOut(s, P); say(s.kt > 178 && s.gam > -0.5 * RD ? 4 : 2, s.kt > 178 && s.gam > -0.5 * RD ? 'Recovered' : 'Angle is small: now add thrust smoothly'); return o;
  }
  if (s.scn === 'tot') {
    // Phygoide dämpfen: Schub gegen die Bewegung der Bahn (Nase sinkt: Schub vor, Nase steigt: Schub zurück)
    o.de = 0; const gd = (s.gam - (z.g || s.gam)) / dt; z.g = s.gam; z.gd = (z.gd || 0) + (gd - (z.gd || 0)) * Math.min(1, dt / 0.4); if (T === 'none') { say(1, 'Nobody touches the thrust'); o.lever = s.lv0; return o; }
    const sg = T === 'wrong' ? -1 : 1; o.lever = lim_(s.lv0 - sg * (z.gd * 9 + s.gam * 1.6), 0, 1); const d = o.lever - s.lv0; say(Math.abs(s.gam) < 0.7 * RD && t > 60 && T === 'ok' ? 4 : 2, Math.abs(s.gam) < 0.7 * RD && t > 60 && T === 'ok' ? 'Steady again' : Math.abs(d) < 0.03 ? 'Wait' : T === 'wrong' ? (d > 0 ? 'Thrust up while the nose rises' : 'Thrust back while the nose falls') : d > 0 ? 'Nose is falling: thrust up' : 'Nose is rising: thrust back'); return o;
  }
  return o;
}
function flyPilot(s, P, dt) { const o = pilotStep(s, P, dt); P.o = o; return o; }

/* ---------- Feste Abläufe: Ruder bleibt stehen, nur der Schub ändert sich ---------- */
const RUNS = {
  up: { n: 'Full thrust', end: 14 }, down: { n: 'Thrust to idle', end: 14 }, long: { n: 'More thrust, long', end: 110 }, fbw: { n: 'Normal law', end: 24 }, climbcut: { n: 'Thrust lost in the climb', end: 11 },
};
const T_ON = 3;
function startRun(id, ac, over) { const A = AC[ac], o = Object.assign({}, id === 'climbcut' ? { conf: 1, gam: ac === 'a321' ? 9 : 6, ft: A.jet ? 4000 : 1800 } : {}, over || {}), s = newPlane(ac, o); s.run = id; s.scn = ''; return s; }
const upLever = s => s.id === 'pc24' ? 1 : 1;
function runInput(s, P, dt) {
  const t = s.t, o = { de: 0, trim: 0, lever: s.lv0 }, d = s.th - s.th0, nose = d > 0.7 * RD ? 'Nose rises' : d < -0.7 * RD ? 'Nose drops' : ''; P.step = 0; P.say = 'In trim, thrust as needed'; if (P.d0 === undefined) P.d0 = s.de; o.de = P.d0;
  if (t < T_ON) return o; P.step = 1;
  switch (s.run) {
    case 'up': o.lever = upLever(s); P.say = nose || 'Full thrust, controls do not move'; break;
    case 'down': case 'climbcut': o.lever = 0; P.say = nose || (s.run === 'down' ? 'Idle, controls do not move' : 'The engines stop'); break;
    case 'long': o.lever = Math.min(1, s.lv0 + (s.A.jet ? 0.16 : 0.3)); P.say = t < 45 ? 'More thrust, trim not touched' : s.vv > 0 ? 'Climbing at a new speed' : 'Settling'; break;
    case 'fbw': {
      o.lever = 1; const g = holdPath(s, P, s.gam0, dt); o.de = g; o.auto = lim_(s.de * 0.3, -0.5, 0.5); if (Math.abs(s.de) < 0.1) o.auto = 0; P.i -= o.auto * dt / s.A.tau; P.say = Math.abs(s.de) > 0.8 ? 'Computers push for the pilot' : t < 7 ? 'Full thrust, stick not touched' : 'The path stays the same'; break; }
  }
  return o;
}

/* ---------- Beurteilung ---------- */
const newLog = s => ({ h0: s.pos[1], hMin: s.pos[1], hMax: s.pos[1], ktMin: s.kt, ktMax: s.kt, thMax: s.th / RD, thMin: s.th / RD, dMax: 0, stall: 0, stop: 0, deMax: 0, deMin: 0, ok: 0, rec: 0, t: 0, gOsc: 0, crash: false });
function logStep(L, s, dt) {
  L.t = s.t; const h = s.pos[1], d = (s.th - s.th0) / RD; L.hMin = Math.min(L.hMin, h); L.hMax = Math.max(L.hMax, h); L.ktMin = Math.min(L.ktMin, s.kt); L.ktMax = Math.max(L.ktMax, s.kt); L.thMax = Math.max(L.thMax, s.th / RD); L.thMin = Math.min(L.thMin, s.th / RD); if (Math.abs(d) > Math.abs(L.dMax)) L.dMax = d;
  L.deMax = Math.max(L.deMax, s.de); L.deMin = Math.min(L.deMin, s.de); if (s.sw) L.stall += dt; if (s.stop) L.stop += dt; L.gOsc = Math.max(Math.abs(s.gam / RD), L.gOsc * Math.exp(-dt / 14)); return L;
}
const tooFar = s => Math.abs(s.th) > 1.05 || Math.abs(s.gam) > 0.9 || s.pos[1] < 300 * FT || s.kt > s.A.VMO * 1.12;
const lostFt = L => Math.round((L.h0 - L.hMin) / FT / 10) * 10;
// Fliegt die Hand: ist das Ziel erreicht?
function goal(s, L, dt) {
  const C = SCN[s.scn], on = s.t > C.at + 5; let g = false;
  if (s.scn === 'ga' || s.scn === 'galake') g = on && s.gam > 2.5 * RD && Math.abs(s.th / RD - C.th) < 4 && !s.sw; else if (s.scn === 'trim') g = on && s.kt > 138 && s.th < 16 * RD && s.gam > -1 * RD && !s.sw; else if (s.scn === 'stall') g = L.stall > 0.3 && s.kt > 172 && s.gam > -1 * RD && !s.sw; else if (s.scn === 'tot') g = s.t > 25 && L.gOsc < 1.4;
  if (s.scn !== 'tot') g = g && Math.abs(s.de) < 3;   // erst ausgetrimmt ist es fertig
  L.ok = g ? L.ok + dt : 0; if (!L.rec && L.ok > (s.scn === 'tot' ? 3 : 4)) L.rec = s.t; return L.rec;
}
function judge(L, s) {
  const o = [], f = v => Math.round(v).toLocaleString('en-US'), id = s.scn, rec = !!L.rec && !L.crash, C = SCN[id];
  if (id === 'ga') { o.push([L.thMax < 21, `Highest pitch ${f(L.thMax)}°` + (L.thMax < 21 ? '' : ', the nose went too high')]); o.push([L.ktMin > 125, `Lowest speed ${f(L.ktMin)} kt`]); }
  if (id === 'galake') { o.push([lostFt(L) <= 80, `Height lost ${f(Math.max(0, lostFt(L)))} ft`]); o.push([L.thMin > -7, `Lowest pitch ${f(L.thMin).replace('-', '−')}°`]); }
  if (id === 'trim') { o.push([L.thMax < 18, `Highest pitch ${f(L.thMax)}°`]); o.push([L.stop < 3, L.stop < 3 ? 'Elevator hardly at its stop' : `Elevator ${f(L.stop)} s at its stop`]); o.push([L.ktMin > 98, `Lowest speed ${f(L.ktMin)} kt`]); }
  if (id === 'stall') { o.push([L.stall < 12, `Stall warning for ${f(L.stall)} s`]); o.push([lostFt(L) < 1500, `Height lost ${f(Math.max(0, lostFt(L)))} ft`]); }
  if (id === 'tot') { o.push([L.rec > 0 && L.rec < 110, L.rec ? `Steady after ${f(L.rec)} s` : 'Still swinging']); o.push([L.ktMin > 160 && L.ktMax < 290, `Speed between ${f(L.ktMin)} and ${f(L.ktMax)} kt`]); }
  if (id !== 'tot') o.push([Math.abs(s.de) < 3, Math.abs(s.de) < 3 ? 'In trim at the end' : 'Still out of trim at the end']); if (id !== 'tot' && id !== 'galake') o.push([L.stall < (id === 'stall' ? 12 : 0.5), L.stall < 0.5 ? 'No stall warning' : id === 'stall' ? 'Stall ended' : 'Stall warning']);
  return { rec, list: o, ok: rec && o.every(q => q[0]) };
}
function flyScn(id, tech, T) { const s = startScn(id), P = newPilot(tech), L = newLog(s), dt = 1 / 60, path = []; let k = 0; for (let t = 0; t < (T || SCN[id].end); t += dt) { step(s, flyPilot(s, P, dt), dt); logStep(L, s, dt); goal(s, L, dt); if (k++ % 60 === 0) path.push([t, s.pos[1] / FT, s.kt, s.th / RD, s.gam / RD, s.a / RD, s.tu, s.de, s.thr / s.f.Tm, s.stop, P.say]); if (tooFar(s)) { L.crash = true; break; } } return { s, L, P, path }; }
function flyRun(id, ac, T, over) { const s = startRun(id, ac, over), P = newPilot(), L = newLog(s), dt = 1 / 60, path = []; let k = 0; for (let t = 0; t < (T || RUNS[id].end); t += dt) { step(s, runInput(s, P, dt), dt); logStep(L, s, dt); if (k++ % 60 === 0) path.push([t, s.pos[1] / FT, s.kt, s.th / RD, s.gam / RD, s.a / RD, s.tu, s.de, s.thr / s.f.Tm, s.f.MT, P.say]); } return { s, L, P, path }; }
if (typeof module !== 'undefined') module.exports = { G0, KT, FT, RD, AC, SCN, RUNS, TECH, T_ON, thrMax, idleT, armOf, nozAng, forces, solve, newPlane, step, startScn, startRun, newPilot, flyPilot, runInput, newLog, logStep, judge, goal, tooFar, lostFt, flyScn, flyRun, vswAt, casOf, tasOf, elUp, elDn, elev };
