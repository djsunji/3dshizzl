// Rechnungen (auch mit node prüfbar): Längsbewegung mit verstellbarer Höhenflosse. Boeing 737-200 (Seile, Hydraulik, Trimmräder) und
// Airbus A321neo (Trimmung durch die Computer). Dazu das Gleichgewicht im Horizontalflug (solve), die Trimmung mit ihren Schaltern und
// Störungen, die Kraft am Horn, die Last auf der Spindel, der Pilot mit richtiger und falscher Technik und die Beurteilung.
// Lehrmodell: Beiwerte, Kräfte und Raten sind gerundete Lehrwerte, keine Herstellerdaten.
// Flosse: tu = Trimmung in Grad, + = Nase hoch (Vorderkante der Flosse nach unten). Einheiten der 737-Skala: tu + 4.
// Höhenruder: de in Grad, + = Hinterkante hoch (Nase hoch).
const G0 = 9.80665, KT = 0.514444, FT = 0.3048, RD = Math.PI / 180, RHO0 = 1.225, P0 = 101325;
const lim_ = (v, a, b) => v < a ? a : v > b ? b : v, sgn_ = v => v < 0 ? -1 : 1, ss_ = (x, a, b) => { const u = lim_((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const tempAt = h => h < 11000 ? 288.15 - 0.0065 * Math.max(0, h) : 216.65, pAt = h => h < 11000 ? P0 * Math.pow(tempAt(h) / 288.15, 5.25588) : 22632 * Math.exp(-(h - 11000) / 6341.6);
const rhoAt = h => pAt(h) / (287.053 * tempAt(h)), sndAt = h => Math.sqrt(1.4 * 287.053 * tempAt(h));
const casOf = (V, h) => { const M = V / sndAt(h), qc = pAt(h) * (Math.pow(1 + 0.2 * M * M, 3.5) - 1); return 340.294 * Math.sqrt(5 * (Math.pow(qc / P0 + 1, 2 / 7) - 1)) / KT; };
const tasOf = (kt, h) => { const qc = P0 * (Math.pow(1 + 0.2 * (kt * KT / 340.294) ** 2, 3.5) - 1); return sndAt(h) * Math.sqrt(5 * (Math.pow(qc / pAt(h) + 1, 2 / 7) - 1)); };

/* ---------- Flugzeuge ---------- */
// VE = Leitwerksvolumen × Wirkungsgrad, at = Auftriebssteigung des Leitwerks, ed = Abwind je Grad, e0 = Abwind bei α = 0 (°), tau = Wirkung des Ruders
const AC = {
  b732: { n: 'Boeing 737-200', m: 46000, S: 91, c: 3.41, A: 8.83, e: 0.8, Iy: 1.5e6, CLa: 5.5, xac: 0.16, VE: 1.178, SE: 0.303, lt: 13.5, at: 3.9, ed: 0.55, e0: 3.0, tau: 0.5, cg: 0.22, cgR: [0.12, 0.30],
    TMIN: -4.2, TMAX: 12.9, UP: 20, DN: 15, off: 4, T0: 124000, zT: 1.1, VMO: 350, MMO: 0.84, st: 14 },
  a321: { n: 'Airbus A321neo', m: 72000, S: 122.6, c: 4.19, A: 10.45, e: 0.82, Iy: 5.2e6, CLa: 5.7, xac: 0.19, VE: 1.05, SE: 0.24, lt: 18.3, at: 3.9, ed: 0.52, e0: 3.0, tau: 0.5, cg: 0.27, cgR: [0.17, 0.38],
    TMIN: -4, TMAX: 13.5, UP: 30, DN: 17, off: 0, T0: 285000, zT: 1.6, VMO: 350, MMO: 0.82, st: 13 },
};
const CONF = { 0: { n: 'Flaps up', CL0: 0.20, CD0: 0.021, Cm: -0.13, e: 0 }, 5: { n: 'Flaps 5', CL0: 0.50, CD0: 0.036, Cm: -0.19, e: 0.4 }, 30: { n: 'Flaps 30', CL0: 1.05, CD0: 0.095, Cm: -0.42, e: 1.0 } };
const kF = q => 5 + 3.2 * q / 1000;                       // Kraft am Horn je Grad Ruder (N/°): das künstliche Gefühl wächst mit dem Staudruck
const FMAX = { one: 334, two: 600, long: 44.5 };          // CS 25.143(d): kurz mit zwei Händen, auf Dauer; two = zwei Piloten zusammen (Lehrwert)
const RATE = { clean: 0.2, flaps: 0.4, ap: 0.1, crank: 0.15, turns: 14.7 };   // °/s elektrisch, Autopilot, von Hand; Umdrehungen des Rads je Grad
const thrMax = s => { const h = s.pos[1], M = Math.min(1, s.M || 0.4); return s.A.T0 * Math.pow(rhoAt(h) / RHO0, 0.85) * (1 - 0.5 * M + 0.2 * M * M); }, idleT = s => 0.04 * thrMax(s);
// Kompressibilität: Druckpunkt wandert über Mach 0.76 nach hinten (Mach tuck), Widerstand steigt
const tuck = M => M > 0.74 ? -6 * (M - 0.74) ** 1.5 : 0, cdM = M => M > 0.78 ? 14 * (M - 0.78) ** 2 : 0;

// Beiwerte: α und Raten in rad, tu und de in Grad
function coef(A, c, a, qr, V, tu, de, cg, M) {
  const st = A.st * RD, w = 3 * RD; let cl = c.CL0 + A.CLa * a;
  if (a > st - w) { const u = a - (st - w), pk = c.CL0 + A.CLa * (st - w); cl = a < st ? pk + A.CLa * (u - u * u / (2 * w)) : Math.max(0.62 * (pk + A.CLa * w / 2), pk + A.CLa * w / 2 - (a - st) * 2.4); }
  if (a < -10 * RD) cl = c.CL0 - A.CLa * 10 * RD + (a + 10 * RD) * 0.5;
  const at = a * (1 - A.ed) - (A.e0 + c.e + tu + A.tau * de) * RD + qr * A.lt / V, clt = A.at * lim_(at, -0.3, 0.3);
  const cm = c.Cm + cl * (cg - A.xac) - A.VE * clt + (M < 0 ? 0 : tuck(M)) - Math.max(0, a - st) * 1.1 - qr * A.c / V * 4;
  return { cl, clt, CL: cl + A.SE * clt, cm, at };
}
// Gleichgewicht bei Fahrt kt (CAS), n g: Anstellwinkel, Ruderausschlag, Kraft. Gegeben tu, gesucht de (oder umgekehrt mit free = 'tu')
function solve(A, o) {
  const h = o.h === undefined ? 3048 : o.h, c = CONF[o.conf || 0], V = tasOf(o.kt, h), rho = rhoAt(h), q = 0.5 * rho * V * V, M = o.noTuck ? -1 : V / sndAt(h), cg = o.cg === undefined ? A.cg : o.cg, W = A.m * G0 * (o.n || 1);
  let tu = o.tu === undefined ? 0 : o.tu, de = o.de || 0, a = 0.05; const free = o.tu === undefined ? 'tu' : 'de';
  const D0 = q * A.S * (c.CD0 + (W / (q * A.S)) ** 2 / (Math.PI * A.A * A.e)), Tm = (o.T === undefined ? D0 : o.T) * A.zT / (q * A.S * A.c);
  for (let i = 0; i < 40; i++) {
    const f = coef(A, c, a, 0, V, tu, de, cg, M); a = lim_(a + (W / (q * A.S) - f.CL) / A.CLa * 0.8, -0.2, A.st * RD); const d = (coef(A, c, a, 0, V, tu, de, cg, M).cm + Tm) / (A.VE * A.at * RD);
    if (free === 'tu') tu = lim_(tu - d, -12, 24); else de = lim_(de - d / A.tau, -60, 60);
  }
  const f = coef(A, c, a, 0, V, tu, de, cg, M), Lt = q * A.S * A.SE * f.clt;
  return { A, tu, de, a, V, q, M, kt: o.kt, h, cg, conf: o.conf || 0, F: de * kF(q), Lt, Lw: q * A.S * f.cl, W: A.m * G0, CDt: dragTrim(A, f, tu, de), stall: a > A.st * RD, ok: de < A.UP && de > -A.DN };
}
// Zusätzlicher Widerstand durch das Leitwerk: Abtrieb muss der Flügel mittragen, ein ausgeschlagenes Ruder knickt das Profil
const dragTrim = (A, f, tu, de) => 2 * f.CL * -A.SE * f.clt / (Math.PI * A.A * A.e) + A.SE * (f.clt * f.clt / 11 + 0.00028 * de * de);

/* ---------- Zustand ---------- */
function newPlane(id, o) {
  o = o || {}; const A = AC[id], h = (o.ft === undefined ? 10000 : o.ft) * FT, kt = o.kt || 250, conf = o.conf || 0, V = tasOf(kt, h), gam = (o.gam || 0) * RD, rho = rhoAt(h), q = 0.5 * rho * V * V;
  const s = { id, A, conf, cg: o.cg || A.cg, pos: [0, h, 0], V, gam, qr: 0, t: 0, M: V / sndAt(h), kt, lever: 0.5, gear: !!o.gear, de: 0, tu: 0, wheel: 0, F: 0, n: 1, rate: 0, vd: 0, vv: 0, Lt: 0,
    ap: !!o.ap, apTrim: 0, fault: o.fault || '', fdir: o.fdir || 0, ft0: o.ft0 === undefined ? 3 : o.ft0, cutMain: false, cutAp: false, colSw: o.colSw === undefined ? false : o.colSw, hold: false, two: !!o.two, stopped: false,
    machTrim: o.machTrim !== false, mt: 0, law: o.law || (id === 'a321' ? 'normal' : 'cable'), nc: 1, msg: '', apOff: 0, auto: 0, broken: false, brk: 0 };
  const D = q * A.S * (CONF[conf].CD0 + (s.gear ? 0.02 : 0) + (A.m * G0 / (q * A.S)) ** 2 / (Math.PI * A.A * A.e)), T = D + A.m * G0 * Math.sin(gam); s.thr = lim_(T, idleT(s), thrMax(s)); s.lever = lim_((s.thr - idleT(s)) / (thrMax(s) - idleT(s)), 0, 1);
  const nt = s.machTrim; if (nt && id !== 'a321') s.mt = -tuck(s.M) / (A.VE * A.at * A.tau * RD); const r = solve(A, { kt, h, conf, cg: s.cg, T: s.thr, n: Math.cos(gam), tu: o.tu, noTuck: nt }); s.a = r.a; s.tu = r.tu; s.de = o.tu === undefined ? 0 : lim_(r.de, -A.DN, A.UP); s.tuT = solve(A, { kt, h, conf, cg: s.cg, T: s.thr, noTuck: nt }).tu; s.h0 = h; s.q = q; s.th = s.gam + s.a; s.F = s.de * kF(q); s.effort = 0; s.y = 0; fill(s); return s;
}
// Lage als Drehmatrix (Körper → Welt), Querlage immer null
function fill(s) { const c = Math.cos(s.th), n = Math.sin(s.th); s.R = [c, -n, 0, n, c, 0, 0, 0, 1]; s.v = [s.V * Math.cos(s.gam), s.V * Math.sin(s.gam), 0]; s.units = s.tu + 4; }
const vmoAt = s => Math.min(s.A.VMO, casOf(s.A.MMO * sndAt(s.pos[1]), s.pos[1]));
// Fahrt mit Stall-Warnung (kt) bei 1 g
const VSW = {};
function vswAt(A, conf, h) { const k = A.n + conf + Math.round(h / 100); if (VSW[k]) return VSW[k]; const cl = CONF[conf].CL0 + A.CLa * (A.st - 3) * RD; return VSW[k] = casOf(Math.sqrt(2 * A.m * G0 / (rhoAt(h) * A.S * cl)), h); }

/* ---------- Ein Schritt ---------- */
// u: { y: Säule −1 … 1 (ziehen +), sw: Trimmschalter am Horn (Nase hoch +1), crank: Trimmrad von Hand (Nase hoch +1), grab: Rad festhalten, lever }
function step(s, u, dt) {
  const A = s.A, h = s.pos[1], rho = rhoAt(h), V = Math.max(40, s.V), q = 0.5 * rho * V * V, M = V / sndAt(h), c = CONF[s.conf], kf = kF(q), W = A.m * G0;
  s.t += dt; s.q = q; s.M = M; s.kt = casOf(V, h); s.Fmax = s.two ? FMAX.two : FMAX.one;
  const on = s.fault && s.t > s.ft0, ab = s.id === 'a321';
  /* Ruder */
  let dc;
  if (ab) dc = airbus(s, u, dt, q, V);
  else if (s.ap) dc = autopilot(s, dt, q, V);
  else { const y = lim_(u.y || 0, -1, 1), full = y > 0 ? A.UP : A.DN; dc = lim_(y * full, -Math.min(A.DN, s.Fmax / kf), Math.min(A.UP, s.Fmax / kf)); }
  s.de += lim_((lim_(dc, -A.DN, A.UP) - s.de) * Math.min(1, dt / 0.09), -38 * dt, 38 * dt); s.F = ab ? 0 : s.de * kf;
  // Mach-Trimmung der 737: ein eigener Stellmotor schiebt die Nullstellung des Höhenruders, das Horn bleibt fast kraftlos
  const mtT = s.machTrim && !ab ? -tuck(M) / (A.VE * A.at * A.tau * RD) : 0; s.mt += (mtT - s.mt) * Math.min(1, dt / 0.8);
  /* Trimmung: wer dreht die Spindel? */
  const elec = s.conf ? RATE.flaps : RATE.clean, opp = d => s.de * d < -2.2; let r = 0, who = ''; s.colStop = false;
  if (!ab) {
    if (on && s.fdir) {
      const live = s.fault === 'ap' ? s.ap && !s.cutAp : s.fault === 'main' ? !s.cutMain : s.fault === 'stuck';
      if (live) { r = s.fdir * elec; who = 'fault'; if (s.colSw && !s.ap && opp(s.fdir) && s.fault !== 'stuck') { r = 0; s.colStop = true; } }
    }
    if (!r && s.ap && !s.cutAp && s.fault !== 'ap' && s.apTrim) { r = s.apTrim * RATE.ap; who = 'ap'; }
    // Der Trimmschalter am Horn übersteuert den falschen Befehl, solange er gedrückt ist
    if (u.sw && !s.cutMain && !s.ap && s.fault !== 'jam') { if (s.fault === 'stuck' && on) { } else if (!(s.colSw && opp(u.sw))) { r = u.sw * elec; who = 'main'; } }
    if (s.ap && u.sw) dropAp(s, 'switch');
    // Hand am Rad: hält den Motor an (Rutschkupplung), kurbeln dreht gegen die Last auf der Spindel
    s.effort = q / 1000 * Math.abs(s.de) / 75; const cap = s.two ? 1.3 : 1;
    if (u.grab || u.crank) { if (r) r = 0; s.hold = true; who = 'hand'; if (u.crank && s.fault !== 'jam') r = u.crank * RATE.crank * (s.two ? 1.25 : 1) * lim_(1.15 - s.effort / cap, 0, 1); } else s.hold = false;
  } else { r = s.auto; who = r ? 'auto' : ''; if (u.crank) { r = u.crank * 0.6; who = 'hand'; } }
  if (s.fault === 'jam') { r = 0; }
  if (s.broken) { r = 0; }
  const t0 = s.tu; if (!s.broken) s.tu = lim_(s.tu + r * dt, A.TMIN, A.TMAX); s.rate = (s.tu - t0) / dt; s.who = s.rate || who === 'hand' ? who : ''; s.atStop = s.tu <= A.TMIN + 1e-6 || s.tu >= A.TMAX - 1e-6; s.wheel += (s.tu - t0) * RATE.turns;
  if (s.fault === 'nut' && on) { s.broken = true; s.brk = Math.min(1, s.brk + dt / 1.6); s.tu = lim_(s.tu - 6 * dt, -12, A.TMAX); s.rate = s.tu > -12 ? -6 : 0; }
  /* Schub: Triebwerke folgen den Hebeln träge */
  if (u.lever !== undefined && u.lever !== null) s.lever += lim_(u.lever - s.lever, -0.6 * dt, 0.6 * dt); if (s.athr) athr(s, dt);
  const Tm = thrMax(s), Ti = idleT(s), Tc = Ti + (Tm - Ti) * s.lever; s.thr += lim_(Tc - s.thr, -Tm * 0.25 * dt, Tm * 0.16 * dt);
  /* Kräfte in der Symmetrieebene */
  const a = s.a, f = coef(A, c, a, s.qr, V, s.tu, s.de + s.mt, s.cg, M), qS = q * A.S, L = qS * f.CL;
  const D = qS * (c.CD0 + (s.gear ? 0.02 : 0) + f.CL * f.CL / (Math.PI * A.A * A.e) + cdM(M) + Math.max(0, a - (A.st - 1.5) * RD) * 2 + 0.00028 * A.SE * s.de * s.de + (s.sb || 0) * 0.04);
  const Vd = (s.thr * Math.cos(a) - D) / A.m - G0 * Math.sin(s.gam), gd = (L + s.thr * Math.sin(a) - W * Math.cos(s.gam)) / (A.m * V), Mo = qS * A.c * f.cm + s.thr * A.zT;
  s.n = (L + s.thr * Math.sin(a)) / W; s.Lt = qS * A.SE * f.clt; s.Lw = qS * f.cl; s.D = D; s.vd = Vd;
  s.qr += Mo / A.Iy * dt; s.V = Math.max(40, s.V + Vd * dt); s.gam += gd * dt; s.th += s.qr * dt; s.a = s.th - s.gam; if (s.a > 0.7) s.a = 0.7, s.th = s.gam + 0.7; if (s.a < -0.5) s.a = -0.5, s.th = s.gam - 0.5;
  s.vv = s.V * Math.sin(s.gam); s.pos[0] += s.V * Math.cos(s.gam) * dt; s.pos[1] += s.vv * dt; s.sw = s.a > (A.st - 3) * RD; fill(s); return s;
}
function dropAp(s, why) { if (!s.ap) return; s.ap = false; s.apOff = s.t; s.apWhy = why; s.y = lim_(s.de / (s.de > 0 ? s.A.UP : s.A.DN), -1, 1); }
// Autopilot hält Höhe oder Bahn mit dem Höhenruder und trimmt nach, wenn das Ruder länger ausgeschlagen bleibt
function autopilot(s, dt, q, V) {
  const gT = s.gamT !== undefined ? s.gamT * RD : lim_((s.h0 - s.pos[1]) * 0.0009, -0.06, 0.06), k = 10000 / q; s.ai = lim_((s.ai || 0) + (gT - s.gam) * dt * 45 * k, -12, 12);
  const dc = s.ai + (gT - s.gam) * 95 * k - s.qr * 95 * k; s.apTrim = Math.abs(s.de) > 0.5 ? sgn_(s.de) : Math.abs(s.de) < 0.15 ? 0 : s.apTrim;
  const LIM = 6.5; if (Math.abs(dc) > LIM + 2 && s.t > 2) { dropAp(s, 'limit'); s.apJump = s.de; } return lim_(dc, -LIM, LIM);
}
const athr = (s, dt) => { const e = (s.vt || 250) - s.kt; s.lever = lim_(s.lever + (e * 0.004 - s.vd * 0.05) * dt * 4, 0, 0.95); };
// Airbus: der Stick verlangt Lastvielfaches, das Höhenruder folgt schnell, danach nimmt die Flosse ihm die Arbeit ab (Autotrim).
// Direct law: Stick = Ruder, keine Autotrim. Im normal law hört die Autotrim unter 0.5 g und beim Anstellwinkelschutz auf.
function airbus(s, u, dt, q, V) {
  const y = lim_(u.y || 0, -1, 1), k = 10000 / q;
  if (s.law === 'direct') { s.auto = 0; return y > 0 ? y * 22 : y * s.A.DN; }
  const hold = s.gT !== undefined ? 1 + lim_((s.gT * RD - s.gam) * 9 - (s.n - 1) * 0.1, -0.25, 0.25) : Math.cos(s.gam), nc = y >= 0 ? hold + y * 1.5 : hold + y * 1.6; s.nc += (nc - s.nc) * Math.min(1, dt / 0.35);
  const qT = G0 / V * (s.nc - Math.cos(s.gam)) + (s.nc - s.n) * 0.045; s.ai = lim_((s.ai || 0) + (qT - s.qr) * dt * 210 * k, -25, 25); const d = lim_(s.ai + (qT - s.qr) * 80 * k, -s.A.DN, s.A.UP);
  s.auto = s.n > 0.5 && s.law !== 'abn' ? lim_(s.de * 0.35, -0.5, 0.5) : 0; if (Math.abs(s.de) < 0.15) s.auto = 0; if (s.tu >= s.A.TMAX && s.auto > 0) s.auto = 0; s.ai -= s.auto * dt / s.A.tau; return d;
}

/* ---------- Die Vorführungen ---------- */
// ini: Zustand; fault: 'main' (elektrische Trimmung), 'ap' (Autopilot), 'stuck' (Schütz klebt), 'jam' (Flosse sitzt fest), 'nut' (Spindelmutter bricht)
const SCN = {
  nd: { n: 'Nose-down runaway', s: '250 kt, level at 10,000 ft', ini: { ft: 10000, kt: 250, fault: 'main', fdir: -1 } },
  nu: { n: 'Nose-up runaway', s: 'Climb, 230 kt', ini: { ft: 9000, kt: 230, gam: 4, fault: 'main', fdir: 1 } },
  apnd: { n: 'Autopilot trims wrong', s: 'Autopilot engaged, trim runs nose down', ini: { ft: 11000, kt: 270, ap: true, fault: 'ap', fdir: -1 } },
  stuck: { n: 'Switches do not help', s: 'Stuck relay: only the hand on the wheel stops it', ini: { ft: 11000, kt: 250, fault: 'stuck', fdir: -1 } },
  fast: { n: 'Runaway at high speed', s: '320 kt, thrust still set', ini: { ft: 14000, kt: 320, fault: 'main', fdir: -1 } },
  heavy: { n: 'The wheel is too heavy', s: 'Far out of trim, 300 kt', ini: { ft: 17000, kt: 280, fault: 'main', fdir: -1, ft0: 1 } },
  col: { n: 'Column stops the trim', s: 'Pulling against it opens a switch', ini: { ft: 10000, kt: 250, fault: 'main', fdir: -1, colSw: true } },
};
const RUNS = {
  hands: { n: 'Trim holds a speed', ini: { ft: 10000, kt: 250 }, end: 150 }, handsup: { n: 'Trimmed nose up', ini: { ft: 10000, kt: 250 }, end: 150 },
  mach: { n: 'Mach trim on', ini: { ft: 33000, kt: 278, gam: -2 }, end: 42 }, machoff: { n: 'Mach trim off', ini: { ft: 33000, kt: 278, gam: -2, machTrim: false }, end: 42 },
  jackup: { n: 'Trim nose up', ini: { ft: 10000, kt: 250 }, end: 999 }, nut: { n: 'The nut fails', ini: { ft: 18000, kt: 270, fault: 'nut', ft0: 5 }, end: 15 },
  abnorm: { n: 'Autotrim', ac: 'a321', ini: { ft: 10000, kt: 250 }, end: 34 }, abslow: { n: 'Slowing down', ac: 'a321', ini: { ft: 9000, kt: 192 }, end: 70 }, abfix: { n: 'With manual trim', ac: 'a321', ini: { ft: 9000, kt: 192 }, end: 70 },
  apfight: { n: 'Pushing against the autopilot', ini: { ft: 7000, kt: 165, conf: 30, gam: -3, gear: true }, end: 62 },
};
const TECH = { ok: 'By the book', late: 'Ten seconds late', hold: 'Column only', none: 'Hands off', coaster: 'Relax and crank' };
function startScn(id, over) { const C = SCN[id], s = newPlane('b732', Object.assign({}, C.ini, over || {})); s.scn = id; return s; }
const newPilot = tech => ({ tech: tech || 'ok', t: 0, i: 0, y: 0, step: 0, say: '', rc: 0, w: 0 });
// Säule für ein Lastvielfaches nd (Regler mit Integral: gleicht die laufende Trimmung aus)
function column(s, P, nd, dt) {
  const k = 10000 / s.q, m = s.Fmax / kF(s.q); P.i = lim_(P.i + (nd - s.n) * dt * 5 * k, -Math.min(s.A.DN, m), Math.min(s.A.UP, m)); const d = P.i + (nd - s.n) * 1.6 * k - (s.qr - G0 / s.V * (nd - Math.cos(s.gam))) * 70 * k; return lim_(d / (d > 0 ? s.A.UP : s.A.DN), -1, 1);
}
const toGam = (s, g, up) => Math.cos(s.gam) + lim_((g * RD - s.gam) * 7, -0.5, up || 0.6);
// Pilot in der Störung. step: 1 erkennen, 2 halten, 3 Autopilot aus, 4 Schub, 5 Trennschalter, 6 Rad festhalten, 7 von Hand trimmen, 8 fertig
function pilotStep(s, P, dt) {
  P.t += dt; const T = P.tech, o = { y: 0, sw: 0, crank: 0, grab: false, lever: undefined }, on = s.t > s.ft0, te = s.t - s.ft0, late = T === 'late' ? 10 : s.scn === 'heavy' ? 12 : 3, up = s.fdir > 0;
  const say = (k, t) => { P.step = k; P.say = t; };
  if (!on) { say(0, s.ap ? 'Autopilot flying' : 'In trim, hands light'); if (!s.ap) o.y = column(s, P, toGam(s, P.g0 === undefined ? (P.g0 = s.gam / RD) : P.g0), dt); return o; }
  if (T === 'none') { say(1, 'Nobody reacts'); return o; }
  if (te < late) { say(1, s.ap ? 'The trim wheel keeps turning' : 'The wheel turns and does not stop'); if (!s.ap) o.y = lim_((s.gam - (P.g0 || 0) * RD) * -0.5, -0.15, 0.15) * (te > 1.5 ? 1 : 0); return o; }
  const k = te - late; if (k > 3.5) s.two = true;
  // Autopilot aus, Säule fest halten
  if (s.ap) { say(3, 'Autopilot off'); if (k > 0.8) { dropAp(s, 'pilot'); P.i = s.de; } return o; }
  let g = 0; if (T === 'coaster' && P.rc) g = P.rc === 1 ? 9 : 0;
  o.y = column(s, P, toGam(s, up ? (s.kt < 200 ? -3 : 0) : Math.min(3, (s.h0 - s.pos[1]) / 150), 0.9), dt); say(2, 'Hold the column firmly');
  if (T === 'hold') { say(2, 'Holding, but the trim keeps running'); return o; }
  if (!up && s.kt > Math.min(265, s.kt0 || 265)) o.lever = 0.02; else if (up) o.lever = s.kt < 200 ? 0.75 : 0.45; else if (P.fin || s.kt < 245) o.lever = 0.5;
  if (k < 2.2) say(4, up ? 'Hold the nose down, watch the speed' : 'Thrust back, control the speed');
  if (k < 2.8) return o;
  if (!s.cutMain) { say(5, 'Stab trim cutout switches: CUTOUT'); if (k > 3.6) { s.cutMain = s.cutAp = true; } return o; }
  if (s.fault === 'stuck' && !P.held) { say(6, s.t - (P.tc || (P.tc = s.t)) < 2 ? 'Still turning!' : 'Grasp the wheel and hold it'); if (s.t - P.tc > 2.4) o.grab = true; if (s.t - P.tc > 4.4) P.held = true; return o; }
  s.stopped = true; if (k < 5.2 && !P.held) { say(5, 'Check: the wheel has stopped'); return o; }
  /* Von Hand trimmen */
  const F = Math.abs(s.F), want = sgn_(s.de);
  // Achterbahn: wie weit die Flosse noch weg ist, sagt der Soll-Wert für diese Fahrt (die Kraft täuscht, solange der Pilot nachlässt)
  const gap = T === 'coaster' && !P.fin ? solve(s.A, { kt: s.kt, h: s.pos[1], conf: s.conf, cg: s.cg, T: s.thr, noTuck: true }).tu - s.tu : 0;
  if (T === 'coaster' && !P.fin) { if (Math.abs(gap) < 0.25) P.fin = true; } else P.fs = (P.fs || 0) + (s.de - (P.fs || 0)) * Math.min(1, dt / 0.8);
  if (T !== 'coaster' && Math.abs(P.fs) < 0.45 || P.fin) { P.fin = true; P.fh = (P.fh || 0) + dt; say(8, 'In trim. Do not switch the trim back on'); o.grab = s.fault === 'stuck'; if (T !== 'coaster' && Math.abs(P.fs) > 0.9) P.fin = false; return o; }
  if (T === 'coaster') {
    // Nase über den Horizont ziehen, dann nachlassen und kurbeln, wieder von vorn
    if (!P.rc) P.rc = 1; P.rt = (P.rt || 0) + dt;
    if (P.rc === 1) { say(7, 'Raise the nose above the horizon'); o.y = column(s, P, toGam(s, 9, 0.7), dt); if (s.gam > 6 * RD || P.rt > 11) { P.rc = 2; P.rt = 0; } }
    else { say(7, 'Relax the column and crank'); o.y = column(s, P, Math.max(0.3, 1 - P.rt * 0.5), dt); o.crank = sgn_(gap); if (s.gam < -2.5 * RD || P.rt > 14) { P.rc = 1; P.rt = 0; } }
    return o;
  }
  o.crank = want; say(7, s.effort > (s.two ? 1.05 : 0.8) ? 'The wheel will not turn' : 'Trim by hand with the wheel'); return o;
}
// Hände brauchen Zeit: Säule folgt mit Verzögerung
function flyPilot(s, P, dt) { const o = pilotStep(s, P, dt); P.y += (o.y - P.y) * (1 - Math.exp(-dt / 0.12)); if (s.ap) P.y = lim_(s.de / (s.de > 0 ? s.A.UP : s.A.DN), -1, 1); o.y = P.y; P.o = o; return o; }

/* ---------- Feste Abläufe (Lektionen) ---------- */
function startRun(id) { const r = RUNS[id], s = newPlane(r.ac || 'b732', r.ini); s.run = id; s.scn = ''; if (id === 'abslow' || id === 'abfix') { s.gT = 0; s.lever = 0; } if (id === 'abnorm') s.athr = true, s.vt = 250; if (id === 'mach' || id === 'machoff') { s.lever = Math.min(1, s.lever + 0.3); } if (id === 'apfight') { s.athr = true; s.vt = 150; } return s; }
function runInput(s, P, dt) {
  const t = s.t, o = { y: 0, sw: 0, crank: 0, grab: false }; P.say = ''; P.step = 0;
  switch (s.run) {
    case 'hands': P.say = t < 2.4 ? 'A short pull' : 'Hands off: back to the trim speed'; if (t < 2.4) o.y = 0.1; else o.y = lim_(-s.gam * 0.35, -0.02, 0.02); break;
    case 'handsup': P.say = t < 4 ? 'Trim a little nose up' : 'A slower trim speed'; if (t < 4 && s.tu - s.tuT < 0.45) o.sw = 1; o.y = lim_(-s.gam * 0.6, -0.05, 0.05); break;
    case 'mach': case 'machoff': P.say = s.M > 0.76 ? (s.run === 'mach' ? 'Mach trim lifts the elevator a little' : 'Nose drops, speed rises: Mach tuck') : 'Speed is building up'; break;
    case 'jackup': o.sw = S_ROT.dir || 0; P.say = o.sw > 0 ? 'Trim nose up: leading edge moves down' : o.sw < 0 ? 'Trim nose down: leading edge moves up' : 'Stabiliser held by the screw'; if (o.sw > 0 && s.tu > s.tuT + 2.6 || o.sw < 0 && s.tu < s.tuT - 2.6) S_ROT.dir = -S_ROT.dir; o.y = column(s, P, toGam(s, 0), dt); break;
    case 'nut': P.say = t < 5 ? 'Worn nut, still holding' : s.brk < 1 ? 'The threads shear off' : 'Nothing holds the stabiliser'; if (t > 6.5) o.y = column(s, P, 1.5, dt); s.two = true; break;
    case 'abnorm': P.say = t < 4 ? 'Straight and level' : t < 11 ? 'Stick back: the elevators move first' : t < 20 ? 'Stick released: the stabiliser has taken over' : 'Elevators back to neutral'; if (t > 4 && t < 9) o.y = 0.12; if (t > 14 && t < 18) o.y = -0.12; break;
    case 'abslow': case 'abfix': {
      if (!s.ev) { if (s.kt < 168) { s.ev = t; s.law = 'direct'; P.d0 = s.de; } P.say = t < 5 ? 'Thrust idle, holding altitude' : 'Speed falls, the stabiliser trims nose up'; }
      else { const e = t - s.ev; o.lever = 1; P.say = e < 3 ? 'Direct law: autotrim has stopped' : s.run === 'abfix' ? (s.tu > 0.5 ? 'USE MAN PITCH TRIM: wheel forward' : 'Trimmed, normal climb') : s.kt < 150 ? 'Stall: the stabiliser is still nose up' : 'Full thrust, stabiliser still nose up';
        if (s.run === 'abfix') { if (e > 1.5 && s.tu > 0.4) o.crank = -1; P.i = P.i || 0; P.up = P.up || s.kt > 190; const gT = (P.up ? 4 : -3) * RD; P.i = lim_(P.i + (gT - s.gam) * dt * 6, -14, 14); const d = P.i + (gT - s.gam) * 34 - s.qr * 48; o.y = lim_(d / (d > 0 ? 22 : s.A.DN), -1, 0.6); } else o.y = -0.08 * ss_(e, 2, 5); }
      break; }
    case 'apfight': {
      // Der Autopilot will steigen und trimmt Nase hoch, der Pilot drückt dagegen; beim Trennen steigt das Flugzeug weg
      if (t < 3) { P.say = 'Approach, autopilot in go-around mode'; s.athr = true; } else if (t < 31) P.say = 'Pilot pushes, autopilot trims nose up'; else if (t < 33) P.say = 'Autopilot off, thrust up'; else P.say = s.sw ? 'Stall' : 'The nose rises and cannot be held';
      s.fi = lim_((s.fi || 0) + (-3 * RD - s.gam) * dt * 45, -15, 8); const d = s.fi + (-3 * RD - s.gam) * 90 - s.qr * 95; if (t > 3 && t < 31) { s.tu = Math.min(s.A.TMAX, s.tu + 0.31 * dt); s.wheel += 0.31 * dt * RATE.turns; s.force = 'ap'; } else s.force = '';
      o.y = lim_(d / (d > 0 ? s.A.UP : s.A.DN), -1, 1); if (t > 31) { s.athr = false; o.lever = 1; } break; }
  }
  return o;
}
const S_ROT = { dir: 1 };

/* ---------- Beurteilung ---------- */
const newLog = s => ({ h0: s.pos[1], hMin: s.pos[1], hMax: s.pos[1], ktMax: s.kt, ktMin: s.kt, nMin: 1, nMax: 1, Fmax: 0, tu0: s.tu, mis: 0, cut: 0, ap: 0, stop: 0, stall: 0, over: 0, ok: 0, rec: 0, t: 0, crash: false });
function logStep(L, s, dt) {
  L.t = s.t; const h = s.pos[1]; L.hMin = Math.min(L.hMin, h); L.hMax = Math.max(L.hMax, h); L.ktMax = Math.max(L.ktMax, s.kt); L.ktMin = Math.min(L.ktMin, s.kt); L.nMax = Math.max(L.nMax, s.n); L.nMin = Math.min(L.nMin, s.n);
  L.Fmax = Math.max(L.Fmax, Math.abs(s.F)); L.mis = Math.max(L.mis, Math.abs(s.tu - L.tu0)); L.over = Math.max(L.over, s.kt - vmoAt(s)); if (s.sw) L.stall += dt;
  if (s.cutMain && !L.cut) L.cut = s.t - s.ft0; if (s.t > s.ft0 && s.who === 'fault') { L.run = s.t; L.stop = 0; } else if (L.run && !L.stop) L.stop = s.t - s.ft0;
  const good = L.run && s.who !== 'fault' && !s.colStop && Math.abs(s.F) < 45 && Math.abs(s.gam) < 5 * RD && !s.ap && !s.sw; L.ok = good ? L.ok + dt : 0; if (!L.rec && L.ok > 2.5) L.rec = s.t; return L;
}
// Ende der Vorführung: zu tief oder weit über der Höchstfahrt
const tooFar = s => s.pos[1] < 3600 * FT || s.kt > vmoAt(s) + 45;
const lostFt = L => Math.round((L.h0 - L.hMin) / FT / 10) * 10, gainFt = L => Math.round((L.hMax - L.h0) / FT / 10) * 10;
function judge(L, s, ref) {
  const o = [], f = v => Math.round(v).toLocaleString('en-US'), rec = !!L.rec && !L.crash, lost = Math.max(0, lostFt(L));
  o.push([L.stop > 0 && L.stop < 12, L.stop ? 'Trim stopped after ' + Math.round(L.stop) + ' s' : 'Trim never stopped']);
  o.push([s.cutMain && s.cutAp, s.cutMain && s.cutAp ? 'Both cutout switches used' : 'Cutout switches still on NORMAL']);
  o.push([L.mis < 3.4, 'Stabiliser moved ' + L.mis.toFixed(1) + '° out of trim']);
  o.push([L.over < 3 && L.stall < 0.5, L.over >= 3 ? 'VMO exceeded by ' + f(L.over) + ' kt' : L.stall >= 0.5 ? 'Stall warning' : 'Speed stayed in the safe range']);
  o.push([L.Fmax < 450, 'Highest column force ' + f(L.Fmax) + ' N']);
  o.push([rec && lost < Math.max(500, ref * 1.6), rec ? 'Height lost ' + f(lost) + ' ft (by the book ' + f(Math.max(0, ref)) + ' ft)' : L.crash ? 'Too low: not recovered' : 'Not back in trim within the time']); return { rec, lost, list: o, ok: o.every(q => q[0]) };
}
// Eine Lage ganz durchfliegen (Prüfung, Vergleichswerte)
function flyScn(id, tech, T, over) { const s = startScn(id, over), P = newPilot(tech), L = newLog(s), dt = 1 / 60, path = []; let k = 0; for (let t = 0; t < (T || 90); t += dt) { step(s, flyPilot(s, P, dt), dt); logStep(L, s, dt); if (k++ % 60 === 0) path.push([t, s.pos[1] / FT, s.kt, s.gam / RD, s.a / RD, s.tu, s.de, s.F, s.n, s.lever, s.effort, P.say]); if (tooFar(s)) { L.crash = true; break; } if (L.rec && L.t > L.rec + 4) break; } return { s, L, P, path }; }
function flyRun(id, T) { const s = startRun(id), P = newPilot(), L = newLog(s), dt = 1 / 60, path = []; let k = 0; for (let t = 0; t < (T || RUNS[id].end); t += dt) { step(s, runInput(s, P, dt), dt); logStep(L, s, dt); if (k++ % 60 === 0) path.push([t, s.pos[1] / FT, s.kt, s.gam / RD, s.a / RD, s.tu, s.de, s.F, s.n, s.M, s.law, P.say]); } return { s, L, P, path }; }
if (typeof module !== 'undefined') module.exports = { G0, KT, FT, RD, AC, CONF, kF, FMAX, RATE, solve, newPlane, step, SCN, RUNS, TECH, startScn, startRun, newPilot, flyPilot, runInput, flyScn, flyRun, newLog, logStep, judge, lostFt, gainFt, tooFar, vswAt, vmoAt, casOf, tasOf, S_ROT };
