// Rechenkern: Trudeln der Cessna 172S als starrer Körper mit sechs Freiheitsgraden. Jeder Flügel ist in Streifen geteilt, jeder Streifen
// hat seinen eigenen Anstellwinkel. Trudeln, Ausleiten und Sackflug sind nicht vorgegeben, sie ergeben sich aus der Rechnung.
// Ohne Browser prüfbar: node spin-recovery/src/pruefen.js
// Flugzeugachsen: x nach vorn, y nach rechts, z nach unten (m, kg, s, rad). Welt: N, E, h (m). Bild: x = E, y = h, z = −N.
const FTM = 0.3048, FTK = 0.0003048, KTM = 0.514444, G0 = 9.80665, _D = Math.PI / 180, RHO0 = 1.225;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), w180 = a => ((a + 180) % 360 + 360) % 360 - 180, w360 = a => (a % 360 + 360) % 360;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const sstep = (a, b, v) => { const u = _cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, _mix = (a, b, u) => a + (b - a) * u;
const sigma = ft => Math.pow(Math.max(0.3, 1 - 6.8756e-6 * ft), 4.2559), tasOf = (ias, ft) => ias / Math.sqrt(sigma(ft)), iasOf = (tas, ft) => tas * Math.sqrt(sigma(ft));

/* ---------- Flugzeug ---------- */
// cg: Schwerpunkt in % der Flügeltiefe. Handbuch 172S: Utility bis 25 % (40.5 in), Normal bis 36 % (47.3 in).
const AC = { S: 16.17, b: 11, c: 1.494, m: 998, Ix: 1285, Iy: 1825, Iz: 2667, de: [28, 23], dr: 17.7, da: [20, 15], P: 134200, nU: 4.4 };
const CG0 = 20, CGU = 25, CGN = 36;

/* ---------- Profil: Auftrieb und Widerstand über dem Anstellwinkel, auch weit nach dem Strömungsabriss ---------- */
// Beiwerte, so abgestimmt, dass Drehrate, Fahrt, Sinken und Höhenverlust zu einer leichten Hochdecker-Einmotorigen passen (Lehrwerte)
const TU = { kt: 0.387, kd: 0.1, cp: 0.011, sv: 2.142, te: 0.624, n0: 1.04, n1: 0.85, nb: 75, zw: -0.9, dih: 1.02, su: 0, s1: 80 };
const AST = 15.5 * _D, A0L = -2.2 * _D, CLA = 4.75;
const clAtt = a => CLA * (a - A0L), cnPl = a => { const b = Math.abs(a) / _D; return Math.sign(a) * (TU.n0 + (TU.n1 - TU.n0) * sstep(18, TU.nb, b) + 0.12 * sstep(45, 90, b)); }, clPl = a => cnPl(a) * Math.cos(a), cdPl = a => 0.03 + Math.abs(cnPl(a) * Math.sin(a));
const sep = a => { const b = Math.abs(a - 1 * _D); return sstep(12.5 * _D, 21 * _D, b); };                    // 0 anliegend, 1 abgelöst
function airfoil(a, dcl) { const s = sep(a), l = clAtt(a) + (dcl || 0), L = _mix(_cl(l, -1.7, 2.1), clPl(a) + (dcl || 0) * 0.3, s); const su = TU.su * s * (1 - sstep(25, TU.s1, Math.abs(a) / _D)) * (a > 0 ? 1 : 0);   // Sog an der Nase: der Flügel mit dem kleineren Anstellwinkel behält mehr davon
  return { cl: L + su * Math.sin(a), cd: _mix(0.034 + 0.055 * l * l, cdPl(a) + Math.abs(dcl || 0) * 0.12, s) - su * Math.cos(a), s, cp: _mix(0.25, 0.25 + TU.cp * Math.min(1, Math.abs(a) / (50 * _D)), s) }; }
const flat = (a, s0) => { const b = Math.abs(a), s = sstep(13 * _D, 20 * _D, b); return { cl: _mix(s0 * a, 1.05 * Math.sin(2 * a), s), cd: _mix(0.012 + 0.08 * a * a * 10, 0.02 + 1.4 * Math.sin(a) * Math.sin(a), s) }; };
const NS = 10, STRIPS = []; for (const sg of [-1, 1]) for (let i = 0; i < NS; i++) { const y = (i + 0.5) / NS * AC.b / 2, c = y < 2.7 ? 1.63 : 1.63 - (y - 2.7) / 2.8 * 0.5; STRIPS.push({ y: sg * y, sg, dS: c * AC.b / 2 / NS, c, tw: (1.5 - 3 * sstep(1.5, 5.5, y)) * _D, ail: y > 2.7 && y < 5.3 ? 1 : 0, flap: y < 2.7 ? 1 : 0 }); }

/* ---------- Kräfte und Momente ---------- */
// s: Zustand, c: Ruder −1…1 (el > 0 Ziehen, ai > 0 Rollen nach rechts, ru > 0 rechtes Pedal), th 0…1. o: cg, B (Rumpfmasse ×), flaps
function forces(s, c, o, out) {
  const rho = RHO0 * sigma(s.h / FTM), { u, v, w, p, q, r } = s, xcg = (0.25 - o.cg / 100) * AC.c; let X = 0, Yf = 0, Z = 0, L = 0, Mm = 0, N = 0, sw = 0; const zw = TU.zw;   // Flügel über dem Schwerpunkt
  const add = (fx, fy, fz, x, y, z) => { X += fx; Yf += fy; Z += fz; L += y * fz - z * fy; Mm += z * fx - x * fz; N += x * fy - y * fx; };
  for (let i = 0; i < STRIPS.length; i++) {
    const S = STRIPS[i], xx = -xcg, ul = u + q * zw - r * S.y, wl = w + p * S.y - q * xx, vl = v + r * xx - p * zw, V2 = ul * ul + wl * wl, ag = Math.atan2(wl, ul), beta = Math.atan2(vl, Math.max(5, ul)), al = ag + S.tw + S.sg * beta * 1.7 * _D * TU.dih;
    let d = 0; if (S.ail) d = -S.sg * c.ai * (S.sg * c.ai < 0 ? AC.da[1] : AC.da[0]) * _D * 0.42 * CLA * 0.6; if (S.flap && o.flaps) d += 0.75 * o.flaps;
    const A = airfoil(al, d), Q = 0.5 * rho * V2 * S.dS, ca = Math.cos(ag), sa = Math.sin(ag), cd = A.cd + (S.flap && o.flaps ? 0.07 * o.flaps : 0) + (S.ail && d > 0 ? 0.02 * d / 0.3 : 0), fx = Q * (A.cl * sa - cd * ca), fz = -Q * (A.cl * ca + cd * sa);
    add(fx, 0, fz, xx - (A.cp - 0.25) * S.c - 0.012 * 0, S.y, zw); Mm += Q * S.c * -0.04; sw += A.s * S.dS; if (out) out.strips[i] = { y: S.y, a: ag / _D, cl: A.cl, cd, s: A.s, fx, fz, V: Math.sqrt(V2) };
  }
  sw /= AC.S; const aB = Math.atan2(w, u), V = Math.hypot(u, v, w), xt = -4.55 - xcg, pw = c.th * AC.P * 0.72, qs = c.th > 0.05 ? pw / Math.max(18, V) / 2.9 * 0.55 : 0;   // Propellerstrahl am Leitwerk
  // Höhenleitwerk
  { const eps = 0.36 * _cl(aB + 2 * _D, -0.2, 0.3) * (1 - 0.75 * sw), wt = w - q * xt, V2 = u * u + wt * wt, ag = Math.atan2(wt, u), a = ag - eps - 2.6 * _D, de = -c.el * (c.el > 0 ? AC.de[0] : AC.de[1]) * _D, F = flat(a + TU.te * de, 3.7), k = 1 - (1 - TU.kt) * sw, Q = (0.5 * rho * V2 * k + qs) * 3.5, l = ag - eps; add(Q * (F.cl * Math.sin(l) - F.cd * Math.cos(l)), 0, -Q * (F.cl * Math.cos(l) + F.cd * Math.sin(l)), xt, 0, -0.1); L -= Q * F.cl * 0; const Vp = p * 1.7; L -= 0.5 * rho * Math.max(V, 5) * 3.5 * 1.9 * Vp * 0.55; }
  // Seitenleitwerk: der Nachlauf des Höhenleitwerks deckt es bei grossem Anstellwinkel zu
  { const zt = -0.95, vt = v + r * xt - p * zt, b = Math.atan2(vt, Math.max(4, Math.hypot(u, w) * 0.75 + u * 0.25)), sh = _mix(1, 0.34, sstep(24 * _D, 62 * _D, aB)), dr = c.ru * AC.dr * _D, F = flat(b + 0.62 * dr, 2.6), Q = (0.5 * rho * (u * u + vt * vt + 0.6 * w * w) * sh + qs) * TU.sv; add(-Q * F.cd * 0.6, -Q * F.cl, 0, xt - 0.15, 0, zt); }
  // Rumpf: Widerstand quer zur Strömung, dämpft das Gieren
  for (const [x, h, b] of [[1.6, 1.15, 1.0], [0.6, 1.4, 1.1], [-0.5, 1.4, 1.1], [-1.6, 1.1, 0.9], [-2.7, 0.75, 0.6], [-3.8, 0.55, 0.35], [-4.7, 0.6, 0.2]]) { const vl = v + r * x, wl = w - q * x, n = Math.hypot(vl, wl) + 0.12 * Math.abs(u); add(0, -0.5 * rho * h * 1.05 * TU.kd * vl * n, -0.5 * rho * b * 1.05 * 0.75 * wl * n, x - xcg, 0, 0.05); }
  // Schub, Drehmoment, Kreisel des Propellers (dreht von hinten gesehen rechts)
  const T = c.th < 0.03 ? -60 : Math.min(2300, pw / Math.max(20, u)); X += T; const rpm = 700 + 1900 * c.th, H = 1.35 * rpm / 60 * 2 * Math.PI; L -= pw / (rpm / 60 * 2 * Math.PI) * 0.7; N -= 1 * qs * 0.9; Mm -= H * r; N += H * q;
  if (out) { out.X = X; out.Y = Yf; out.Z = Z; out.L = L; out.M = Mm; out.N = N; out.sw = sw; out.T = T; }
  return [X, Yf, Z, L, Mm, N];
}
/* ---------- Lage: Drehmatrix R (Flugzeug → N, E, unten), Zeilen N, E, D ---------- */
const euler = (ph, th, ps) => { const a = Math.sin(ph), b = Math.cos(ph), c = Math.sin(th), d = Math.cos(th), e = Math.sin(ps), f = Math.cos(ps); return [d * f, a * c * f - b * e, b * c * f + a * e, d * e, a * c * e + b * f, b * c * e - a * f, -c, a * d, b * d]; };
function quatOf(ph, th, ps) { const a = Math.sin(ph / 2), b = Math.cos(ph / 2), c = Math.sin(th / 2), d = Math.cos(th / 2), e = Math.sin(ps / 2), f = Math.cos(ps / 2); return [b * d * f + a * c * e, a * d * f - b * c * e, b * c * f + a * d * e, b * d * e - a * c * f]; }
function matOf(Q) { const [a, b, c, d] = Q; return [a * a + b * b - c * c - d * d, 2 * (b * c - a * d), 2 * (b * d + a * c), 2 * (b * c + a * d), a * a - b * b + c * c - d * d, 2 * (c * d - a * b), 2 * (b * d - a * c), 2 * (c * d + a * b), a * a - b * b - c * c + d * d]; }

function inertia(o) { const B = o.B || 0; return B >= 0 ? { Ix: AC.Ix, Iy: AC.Iy + B * 1000, Iz: AC.Iz + B * 1000 } : { Ix: AC.Ix - B * 1000, Iy: AC.Iy, Iz: AC.Iz - B * 1000 }; }   // B > 0: Masse in Bug und Heck, B < 0: in den Flügelspitzen
function start(o) {
  const ft = o.ft || 8000, V = tasOf(o.ias || 62, ft) * KTM, a = (o.a0 === undefined ? 9 : o.a0) * _D, Q = quatOf((o.bank || 0) * _D, a + (o.gam || 0) * _D, (o.hdg || 0) * _D);
  return { u: V * Math.cos(a), v: 0, w: V * Math.sin(a), p: 0, q: 0, r: 0, Q, N: o.N || 0, E: o.E || 0, h: ft * FTM, t: 0, turns: 0, nz: 1, ny: 0, om: 0, c: { el: 0, ai: 0, ru: 0, th: 0.2 }, oc: {} };
}
// Ein Zeitschritt. want: gewünschte Ruder, die Hand bewegt sie mit endlicher Geschwindigkeit
const RATE = { el: 3.2, ai: 3.5, ru: 3.2, th: 1.4 };
function stepSim(s, want, o, dt) {
  for (const k in RATE) s.c[k] += _cl(want[k] - s.c[k], -RATE[k] * dt, RATE[k] * dt);
  const I = inertia(o), m = o.m || AC.m, F = forces(s, s.c, o), R = matOf(s.Q), g = G0, { u, v, w, p, q, r } = s;
  const ax = F[0] / m, ay = F[1] / m, az = F[2] / m; s.nz = -az / g; s.ny = ay / g; s.nx = ax / g;
  s.p += dt * (F[3] + (I.Iy - I.Iz) * q * r) / I.Ix; s.q += dt * (F[4] + (I.Iz - I.Ix) * p * r) / I.Iy; s.r += dt * (F[5] + (I.Ix - I.Iy) * p * q) / I.Iz;
  s.u += dt * (r * v - q * w + ax + g * R[6]); s.v += dt * (p * w - r * u + ay + g * R[7]); s.w += dt * (q * u - p * v + az + g * R[8]);
  const Q = s.Q, P = s.p, U = s.q, W = s.r, d = [-0.5 * (Q[1] * P + Q[2] * U + Q[3] * W), 0.5 * (Q[0] * P + Q[2] * W - Q[3] * U), 0.5 * (Q[0] * U - Q[1] * W + Q[3] * P), 0.5 * (Q[0] * W + Q[1] * U - Q[2] * P)]; let n = 0; for (let i = 0; i < 4; i++) { Q[i] += d[i] * dt; n += Q[i] * Q[i]; } n = Math.sqrt(n); for (let i = 0; i < 4; i++) Q[i] /= n;
  const vN = R[0] * s.u + R[1] * s.v + R[2] * s.w, vE = R[3] * s.u + R[4] * s.v + R[5] * s.w, vD = R[6] * s.u + R[7] * s.v + R[8] * s.w; s.N += vN * dt; s.E += vE * dt; s.h -= vD * dt; s.vD = vD; s.vN = vN; s.vE = vE;
  s.om = R[6] * P + R[7] * U + R[8] * W; s.turns += s.om * dt / (2 * Math.PI); s.t += dt; return s;   // om: Drehung um die Lotrechte, rechts positiv
}
const pitot = a => 1 - 0.17 * sstep(20, 45, Math.abs(a)) - 0.25 * sstep(45, 75, Math.abs(a));   // schräg angeströmtes Staurohr zeigt zu wenig
const look0 = s => { const R = matOf(s.Q), V = Math.hypot(s.u, s.v, s.w), ft = s.h / FTM; return { t: s.t, N: s.N, E: s.E, ft, V, ias: iasOf(V / KTM, ft) * pitot(Math.atan2(s.w, s.u) / _D), a: Math.atan2(s.w, s.u) / _D, b: Math.asin(_cl(s.v / Math.max(V, 1), -1, 1)) / _D, pitch: Math.asin(_cl(-R[6], -1, 1)) / _D, bank: Math.atan2(R[7], R[8]) / _D, hdg: w360(Math.atan2(R[3], R[0]) / _D), p: s.p / _D, q: s.q / _D, r: s.r / _D, om: s.om / _D, vs: -(s.vD || 0) / FTM * 60, nz: s.nz, ny: s.ny, turns: s.turns }; }, look = look0;

/* ---------- Pilot: Drehbuch aus echten Ruderausschlägen ---------- */
// plan: dir −1 links/1 rechts, feet 'yaw' | 'coord' (Füsse halten die Kugel in der Mitte), turns: Umdrehungen bis zum Ausleiten (99: nie),
// tech: Art des Ausleitens, cg, B, flaps, th (Leistung im Trudeln), ail (Querruder im Trudeln, + mit der Drehung), g: Lastvielfaches beim Abfangen
const PLAN0 = { dir: -1, feet: 'yaw', turns: 3, tech: 'pare', cg: CG0, B: 0, flaps: 0, th: 0, ail: 0, g: 2.4, ft: 8000, ias: 60, bank: 0, max: 40, hdg: 0, N: 0, E: 0 };
const TECH = {
  pare: 'Power idle, ailerons neutral, opposite rudder, stick forward', rudder: 'Rudder only, stick held back', elev: 'Stick forward only, no opposite rudder', centre: 'All controls to neutral',
  power: 'Opposite rudder and stick forward, but full power', with: 'Ailerons held with the spin', against: 'Ailerons held against the spin', hold: 'Opposite rudder kept in after the rotation stops', greedy: 'Pulls hard at once after the rotation stops', slow: 'Waits for the speed, then pulls gently',
};
function makePilot(P) {
  let ph = 'slow', tr = 0, tp = 0, t0 = 0, it = 0, stop = 0; const c = { el: 0, ai: 0, ru: 0, th: 0 }, d = P.dir;
  return { get ph() { return ph; }, step(s, l, dt) {
    const T = s.t, wing = () => { const b = l.bank; c.ai = Math.abs(b) > 100 ? _cl(Math.sign(b) * -1, -1, 1) : _cl(-b / 28 - l.p / 60, -1, 1); c.ru = _cl(-l.r / 60 + l.b / 14, -1, 1); };
    if (P.feet === 'kick') { c.th = 0; c.ru = 0; c.el = P.stalled ? _cl(T / 2.6, 0, 1) : 0.3; c.ai = T > 3 && T < 3.6 ? d * 0.6 : 0; return c; }
    if (ph === 'slow') { c.th = P.th * sstep(1.5, 3, T); c.el = _cl(T / 2.6, 0, 1); c.ai = P.bank ? _cl((P.bank * d - l.bank) / 20 - l.p / 40, -1, 1) : 0; if (T > 2.6) { ph = 'yaw'; } }
    if (ph === 'yaw') { c.el = 1; c.th = P.th; if (P.feet === 'coord') { c.ru = _cl(-l.r / 22 - l.p / 45 - (l.bank - P.bank * d) / 30, -1, 1); c.ai = 0; if (T > (P.rel || 5.6)) { ph = 'pull'; tp = T; } }
      else { c.ru = d; c.ai = T < 5.5 ? (P.cg > 28 ? 0.6 * d : 0) || P.ail * d : P.ail * d; if (Math.abs(s.turns) >= P.turns) { ph = 'rec'; tr = T; } } }
    if (ph === 'rec') { const u = T - tr, k = P.tech; c.th = k === 'power' ? 1 : 0; c.ai = k === 'with' ? d : k === 'against' ? -d : 0; c.ru = k === 'elev' ? d : k === 'centre' ? 0 : -d; c.el = k === 'rudder' ? 1 : k === 'centre' ? 0 : u > 0.45 ? -0.7 : 1;
      if (l.om * d < 25 && u > 0.5) { stop += dt; if (stop > 0.12) { ph = 'dive'; t0 = T; } } else stop = 0; }
    if (ph === 'dive') { const u = T - t0; if (P.tech === 'hold') { c.ru = -d; c.ai = 0; c.el = Math.min(1, u * 1.2); if (u > 7) { ph = 'pull'; tp = T; } } else { wing(); c.th = 0; c.el = P.tech === 'greedy' ? 1 : _cl(-0.12 - 0.02 * (l.a - 6), -0.4, 0.2); if (P.tech === 'greedy' ? u > 4 : u > (P.tech === 'slow' ? 2.2 : 0.35) && Math.abs(l.a) < 11) { ph = 'pull'; tp = T; } } }
    if (ph === 'pull') { wing(); const nT = _mix(1, P.g, sstep(0, 0.9, T - tp)), up = Math.abs(l.bank) < 75; it = _cl(it + (nT - l.nz) * dt * 0.35, -0.4, 0.7); c.el = up ? _cl(0.12 + it + (nT - l.nz) * 0.16 - Math.max(0, l.a - 11.5) * 0.14 - l.q / 130, -0.4, 0.75) : 0; c.th = 0; if (l.vs > -350) { ph = 'level'; it = 0; } }
    if (ph === 'level') { wing(); c.th = 0.75; const g = _cl(l.vs / 100, -20, 20); it = _cl(it - g * dt * 0.02, -0.5, 0.6); c.el = _cl(0.05 + it - g * 0.035 - l.q / 30 - Math.max(0, l.a - 11) * 0.1, -0.5, 0.7); }
    return c;
  } };
}
const DT = 0.01, OUT = 0.04, STEP = 4;
// Ganzer Ablauf als Liste von Bildern (alle 0.04 s) mit Ereignissen
function fly(plan) {
  const P = Object.assign({}, PLAN0, plan), s = start(P), pi = makePilot(P), L = [], ev = {}; s.c.th = 0.3; let i = 0, lev = 0, top = P.ft, l = null, nmax = 0, vmax = 0;
  while (s.t < P.max) {
    l = look0(s); const c = pi.step(s, l, DT); if (i % STEP === 0) L.push(snap(s, l, pi.ph)); stepSim(s, c, P, DT); i++;
    const p = pi.ph; if (!ev.yaw && p === 'yaw') { ev.yaw = s.t; top = l.ft; } if (!ev.stall && l.a > 16) ev.stall = s.t; if (!ev.inc && ev.yaw && Math.abs(l.om) > 25) ev.inc = s.t; if (!ev.dev && Math.abs(s.turns) >= 2) ev.dev = s.t; if (!ev.rec && p === 'rec') { ev.rec = s.t; ev.recT = Math.abs(s.turns); ev.recFt = l.ft; } if (!ev.stop && p === 'dive') { ev.stop = s.t; ev.stopT = Math.abs(s.turns); ev.stopFt = l.ft; } if (!ev.pull && p === 'pull') ev.pull = s.t; if (!ev.level && p === 'level') { ev.level = s.t; ev.levFt = l.ft; }
    if (ev.stop && s.t > ev.stop) { nmax = Math.max(nmax, l.nz); vmax = Math.max(vmax, l.ias); if (!ev.again && Math.abs(l.om) > 90 && l.a > 18 && s.t > ev.stop + 1) { ev.again = s.t; ev.againDir = Math.sign(l.om); } }
    if (ev.level && s.t > ev.level + 3) break; if (!isFinite(s.u) || P.floor && l.ft < P.floor) { ev.ground = s.t; break; }
  }
  return { P, L, ev, dur: (L.length - 1) * OUT, top, nmax, vmax, loss: ev.level ? top - ev.levFt : null, recTurns: ev.stop ? ev.stopT - ev.recT : null, recTime: ev.stop ? ev.stop - ev.rec : null };
}
const snap = (s, l, ph) => ({ t: s.t, N: s.N, E: s.E, h: s.h, u: s.u, v: s.v, w: s.w, p: s.p, q: s.q, r: s.r, Q: s.Q.slice(), c: { ...s.c }, turns: s.turns, nz: s.nz, ny: s.ny, om: s.om, vD: s.vD || 0, ph });
// Zustand zwischen zwei Bildern
function at(F, t) {
  const L = F.L, x = _cl(t / OUT, 0, L.length - 1.0001), i = Math.floor(x), k = x - i, a = L[i], b = L[Math.min(i + 1, L.length - 1)], o = { ph: a.ph, c: {}, Q: [] }; for (const f of ['t', 'N', 'E', 'h', 'u', 'v', 'w', 'p', 'q', 'r', 'turns', 'nz', 'ny', 'om', 'vD']) o[f] = _mix(a[f], b[f], k); for (const f in a.c) o.c[f] = _mix(a.c[f], b.c[f], k);
  const sg = a.Q[0] * b.Q[0] + a.Q[1] * b.Q[1] + a.Q[2] * b.Q[2] + a.Q[3] * b.Q[3] < 0 ? -1 : 1; let n = 0; for (let j = 0; j < 4; j++) { o.Q[j] = _mix(a.Q[j], b.Q[j] * sg, k); n += o.Q[j] * o.Q[j]; } n = Math.sqrt(n); for (let j = 0; j < 4; j++) o.Q[j] /= n; return o;
}

/* ---------- Kennwerte eines Ablaufs ---------- */
const lastOf = F => F.L[F.L.length - 1];
// Mittelwerte im voll ausgebildeten Trudeln (letzte 3 s vor dem Ausleiten, sonst am Ende)
function steadyOf(F) { const e = F.ev.rec || F.dur, a = Math.max(F.ev.yaw || 0, e - 3), W = F.L.filter(x => x.t >= a && x.t <= e).map(look), m = k => W.reduce((q, l) => q + l[k], 0) / Math.max(1, W.length); return { a: m('a'), om: m('om'), ias: m('ias'), vs: m('vs'), pitch: m('pitch'), n: m('nz') }; }
function phaseOf(F, t) { const e = F.ev; if (F.P.feet === 'kick') return t < 3 ? 'slow' : 'kick'; if (e.ground && t >= e.ground - 0.05) return 'low'; if (e.level && t >= e.level) return 'level'; if (e.again && t >= e.again && (!e.pull || t < e.pull)) return 'again'; if (e.stop && t >= e.stop) return 'pull'; if (e.rec && t >= e.rec) return 'rec'; if (e.dev && t >= e.dev) return 'dev'; if (e.inc && t >= e.inc && F.P.feet === 'yaw') return 'inc'; if (e.pull && t >= e.pull) return 'pull'; if (e.stall && t >= e.stall) return 'stall'; return 'slow'; }
const PHN = { slow: ['Slowing down', '#7f93ad'], stall: ['Stall', '#8b5cf6'], inc: ['Incipient spin', '#f59e0b'], dev: ['Developed spin', '#ef4444'], rec: ['Recovery inputs', '#16a34a'], pull: ['Dive and pull-out', '#0ea5e9'], level: ['Level flight', '#7f93ad'], again: ['Second spin', '#d6246e'], kick: ['Hands off after the push', '#f59e0b'], low: ['Too low', '#d6246e'] };

/* ---------- Aufstellungen: ein Flugzeug oder ein Vergleich nebeneinander ---------- */
const CO = ['#38a3ff', '#ffb21e', '#3ddc7f', '#ff5a8a'], HOME = { x: -4.55, z: 4.35 };
const VERGL = {
  yaw: S => [['Feet keep it straight', { feet: 'coord' }], ['Full left pedal', { turns: 1 }]],
  auto: S => [['Below the stall', { feet: 'kick', stalled: 0, max: 9 }], ['Stalled', { feet: 'kick', stalled: 1, max: 9 }]],
  turns: S => [['After ½ turn', { turns: 0.5 }], ['After 1 turn', { turns: 1 }], ['After 3 turns', { turns: 3 }], ['After 6 turns', { turns: 6 }]],
  early: S => [['At the first wing drop', { turns: 0.03 }], ['After ¼ turn', { turns: 0.25 }], ['After 1 turn', { turns: 1 }]],
  one: S => [['Rudder and stick', { tech: 'pare' }], ['Rudder only', { tech: 'rudder', max: 26 }], ['Stick only', { tech: 'elev', max: 26 }]],
  ail: S => [['Ailerons neutral', { tech: 'pare' }], ['Held with the spin', { tech: 'with' }]],
  power: S => [['Idle', { turns: 99, max: 18 }], ['Full power', { turns: 99, max: 18, th: 1 }]],
  after: S => [['Rudder to neutral', { tech: 'pare' }], ['Rudder held', { tech: 'hold', max: 32 }]],
  dive: S => [['Pull out at once', { tech: 'pare' }], ['Two seconds late', { tech: 'slow' }], ['Hard pull', { g: 3.9 }]],
  cg: S => [['Forward, 20 %', { cg: 20, turns: 4 }], ['Aft limit, 36 %', { cg: 36, turns: 4 }], ['Behind the limit, 48 %', { cg: 48, turns: 4 }]],
  mass: S => [['Weight in the wings', { B: -1.3, tech: 'elev' }], ['Weight in the fuselage', { B: 1.3, tech: 'elev', max: 26 }]],
  low: S => [['Ball centred', { feet: 'coord', bank: 25, ft: 2500, rel: 4.2 }], ['Skidding', { bank: 25, turns: 0.4, ft: 2500 }]],
};
const SEP = { yaw: 210, auto: 110, low: 170, early: 200 };   // seitlicher Abstand (m)
function fleet(S) {
  if (S.cmp) { const L = VERGL[S.cmp](S), n = L.length; return L.map(([name, p], i) => { const F = fly(Object.assign({ dir: S.dir, turns: 3, E: (i - (n - 1) / 2) * (SEP[S.cmp] || 260) }, p)); F.name = name; F.col = CO[i]; return F; }); }
  const F = fly({ dir: S.dir, turns: S.turns, tech: S.tech, cg: S.cg, B: S.B, th: S.th, ail: S.ail, flaps: S.flaps, max: S.turns > 50 ? 24 : 46, floor: 3600 }); F.name = 'Cessna 172'; F.col = '#e0257a'; return [F];
}

/* ---------- Selber fliegen ---------- */
const TASKS = { left: { n: 'Left spin', s: 'You know the direction' }, find: { n: 'Which way?', s: 'Find the direction first' }, low: { n: 'Early recovery', s: 'Spin has just started' }, enter: { n: 'Enter it yourself', s: 'Stall, pedal, recover' } };
function newMan(task, R) {
  const dir = task === 'left' ? -1 : R() < 0.5 ? -1 : 1; let s;
  if (task === 'enter') { s = start({ ft: 8000, ias: 62, a0: 8 }); s.c.th = 0.2; }
  else { const F = fly({ dir, turns: task === 'low' ? 0.6 : 2 + R() * 1.5, max: 20 }), i = Math.round(F.ev.rec / OUT), b = F.L[i]; s = { ...b, Q: b.Q.slice(), c: { ...b.c }, oc: {}, nx: 0 }; s.t = 0; s.turns = 0; }
  s.want = task === 'enter' ? { el: 0.1, ai: 0, ru: 0, th: 0 } : { el: 1, ai: 0, ru: dir, th: task === 'left' ? 0 : 0.5 }; if (task === 'find') s.c.th = 0.5;
  s.J = { task, dir: task === 'enter' ? 0 : dir, ft0: s.h / FTM, t0: 0, on: task !== 'enter', act: {}, stop: 0, stopT: 0, g: 0, v: 0, amax: 0, re: 0, done: false, still: 0, ok: false, spun: false }; s.o = { cg: CG0, B: 0, flaps: 0 }; return s;
}
// Hilfe: stehen Quer- und Seitenruder auf neutral, hält der «Assistent» nach dem Ende der Drehung die Flügel waagrecht
function manStep(s, dt, help) {
  const l = look0(s), J = s.J, w = { ...s.want }; if (help && (J.stop || !J.on) && Math.abs(l.om) < 80 && l.a < 17) { if (!s.want.ai) w.ai = _cl(-l.bank / 28 - l.p / 60, -1, 1); if (!s.want.ru) w.ru = _cl(-l.r / 60 + l.b / 14, -1, 1); }
  stepSim(s, w, s.o, dt); if (J.done) return;
  if (!J.on && Math.abs(l.om) > 60 && l.a > 18) { J.on = true; J.spun = true; J.dir = Math.sign(l.om); J.t0 = s.t; J.ft0 = l.ft; } if (!J.on) return;
  const d = J.dir, A = J.act, W = s.want; if (!A.p && W.th < 0.05) A.p = s.t; if (!A.r && W.ru * d < -0.8) { A.r = s.t; A.turn = Math.abs(s.turns); } if (!A.e && W.el < 0.05) A.e = s.t; if (W.ru * d > 0.5 && A.r && !J.stop) A.r = 0; if (Math.abs(W.ai) > 0.5 && !J.stop) A.a = true;
  if (!J.stop) { J.slow = l.om * d < 25 && s.t - J.t0 > 0.3 ? (J.slow || 0) + dt : 0; if (J.slow > 0.15) { J.stop = s.t; J.stopTurn = Math.abs(s.turns); } }
  else { J.g = Math.max(J.g, l.nz); J.v = Math.max(J.v, l.ias); if (l.a > 17 && s.t > J.stop + 0.7) J.amax = Math.max(J.amax, l.a); if (Math.abs(l.om) > 100 && l.a > 20 && s.t > J.stop + 1) { J.re++; J.dir = Math.sign(l.om); J.stop = 0; J.slow = 0; J.act = {}; J.t0 = s.t; } J.still = l.vs > -400 && Math.abs(l.bank) < 40 && l.a < 16 ? J.still + dt : 0; if (J.still > 0.4) { J.done = true; judge(s, l); } }
  if (l.ft < 2600 && !J.done) { J.done = true; J.low = true; judge(s, l); }
}
function judge(s, l) {
  const J = s.J, A = J.act, loss = J.ft0 - l.ft, t = J.stop - J.t0, order = !!A.r && (!A.e || A.r <= A.e + 0.05), R = J.rows = []; const lim = J.task === 'low' ? 1500 : 2300;
  if (J.low) { J.ok = false; R.push(['Result', 'no recovery before 2,600 ft', false]); return; }
  R.push(['Rotation stopped after', t.toFixed(1) + ' s', t < 6]); R.push(['Opposite rudder before stick forward', order ? 'yes' : 'no', order]); R.push(['Throttle idle', A.p !== undefined ? 'yes' : 'no', A.p !== undefined]); R.push(['Ailerons neutral until it stopped', A.a ? 'no' : 'yes', !A.a]);
  R.push(['Height lost', (Math.round(loss / 10) * 10).toLocaleString('en-US') + ' ft', loss < lim]); R.push(['Highest speed', Math.round(J.v) + ' kt', J.v < 163]); R.push(['Highest load factor', J.g.toFixed(1) + ' g', J.g < AC.nU]); R.push(['Stalled again', J.re ? 'yes, spun again' : J.amax ? 'yes, in the pull-out' : 'no', !J.re && !J.amax]); J.ok = R.every(r => r[2]); J.lim = lim;
}

/* ---------- Übungsfragen: [Thema, Frage, Antworten (die erste stimmt), Erklärung] ---------- */
const QBANK = [
  ['start', 'What does an aircraft need to enter a spin?', ['A stalled wing and yaw', 'High speed and bank', 'Full power and a high nose', 'A stalled tailplane'], 'No stall, no spin. No yaw, and the stalled aircraft only drops its nose.'],
  ['start', 'You stall and one wing drops. What must you prevent at once?', ['Yaw, with the rudder', 'The nose dropping', 'The loss of height, by pulling', 'The noise of the stall warning'], 'Rudder stops the yaw, stick forward ends the stall. Without yaw the spin cannot start.'],
  ['start', 'In a turn onto final the ball is on the outside. The wing stalls. What happens?', ['The aircraft rolls towards the inside of the turn', 'The aircraft rolls level', 'The nose rises', 'Nothing, a skid protects against a spin'], 'The aircraft skids, so it yaws into the turn. The inner wing drops: the start of a spin.'],
  ['start', 'Which wing drops at the start of a spin to the left?', ['The left wing', 'The right wing', 'Both at the same time', 'The one with more fuel'], 'The yaw to the left slows the left wing and speeds up the right one. The left wing drops.'],
  ['start', 'What is autorotation of a stalled wing?', ['Rolling that keeps itself going', 'A propeller turning without power', 'A turn at rate one', 'A roll started by the ailerons'], 'Beyond the stall the down-going wing gets less lift, not more. So the roll does not die out.'],
  ['wing', 'Which wing has the larger angle of attack in a spin?', ['The down-going inner wing', 'The up-going outer wing', 'Both have the same', 'It depends on the power'], 'It moves down, so the air meets it more from below.'],
  ['wing', 'Compare the drag of both wings in a spin.', ['The inner wing has the larger drag coefficient', 'The outer wing has the larger drag coefficient', 'Both coefficients are equal', 'Drag plays no part'], 'It is deeper in the stall. Its extra drag helps to keep the yaw going.'],
  ['wing', 'What damps a roll in normal flight?', ['The down-going wing gets more lift', 'The down-going wing gets less lift', 'The rudder', 'The propeller'], 'Its angle of attack grows, and below the stall more angle means more lift.'],
  ['wing', 'Are both wings stalled in a developed spin?', ['Yes, the inner one more deeply', 'No, only the inner wing', 'No, only the outer wing', 'No, none of them'], 'Both are beyond the stalling angle. The difference between them drives the rotation.'],
  ['phase', 'What are the phases of a spin in the right order?', ['Incipient, developed, recovery', 'Developed, incipient, recovery', 'Recovery, incipient, developed', 'Flat, steep, incipient'], 'The incipient spin comes first. It covers about the first two turns of a light aircraft.'],
  ['phase', 'What marks a developed spin?', ['Rotation, speed and sink rate are nearly steady', 'Speed rises all the time', 'The load factor rises all the time', 'The wings are no longer stalled'], 'Air forces and mass forces are in balance. It goes on until you change something.'],
  ['phase', 'How does the airspeed behave in a developed spin?', ['Low and nearly steady', 'Rises quickly', 'Falls to zero', 'Equal to VNE'], 'High drag of the stalled wings holds the speed. Rising speed points to a spiral dive.'],
  ['phase', 'Which instrument tells you the direction of a spin?', ['The turn needle or turn coordinator', 'The ball', 'The attitude indicator', 'The altimeter'], 'The ball is not reliable in a spin, and a gyro horizon may have toppled.'],
  ['phase', 'The nose is about 40° below the horizon and the flight path is almost vertical. The angle of attack is about', ['50°', '15°', '5°', '90°'], 'It is the angle between the nose and the path: 90° − 40° = 50°.'],
  ['phase', 'What is a flat spin?', ['A spin with a very large angle of attack and the nose near the horizon', 'A spin without loss of height', 'A spin with low rotation and high speed', 'A spin with the wings unstalled'], 'NASA calls it flat from about 65° angle of attack. The controls lose much of their effect.'],
  ['rec', 'What is the usual order of a spin recovery?', ['Power idle, ailerons neutral, opposite rudder, stick forward', 'Stick forward, power full, ailerons against', 'Ailerons against, stick back, rudder neutral', 'Flaps down, stick back, opposite rudder'], 'PARE. The handbook of your aircraft has the last word.'],
  ['rec', 'Which way do you push the rudder to stop a spin to the right?', ['Full left', 'Full right', 'Neutral', 'It does not matter'], 'Against the rotation, and all the way to the stop.'],
  ['rec', 'Why must the stick go forward?', ['To reduce the angle of attack below the stall', 'To gain speed before the rotation stops', 'To reduce the load factor to zero', 'To raise the nose'], 'The spin lives from the stalled wing. Only a smaller angle of attack ends it.'],
  ['rec', 'Why are the ailerons kept neutral?', ['Beyond the stall they can make the spin worse', 'They could break off', 'They move the centre of gravity', 'They increase thrust'], 'A lowered aileron on a stalled wing adds drag more than lift. The effect differs from type to type.'],
  ['rec', 'The rotation has stopped. What do you do with the rudder?', ['Centre it at once', 'Hold it until level flight', 'Push the other pedal fully', 'Pump it'], 'Held rudder yaws the aircraft the other way. A new stall then gives a spin in the opposite direction.'],
  ['rec', 'The rotation has stopped and the nose points steeply down. What next?', ['Ease out of the dive without delay, but smoothly', 'Full power', 'Pull the stick fully back', 'Lower the flaps'], 'Too late: the speed runs away. Too hard: the wing stalls again or the load limit is passed.'],
  ['rec', 'Why is the throttle closed first?', ['Power can make the spin faster and builds up speed in the dive', 'To save fuel', 'To warm the engine', 'To get more rudder effect'], 'The effect of power differs between types, and later it only adds speed.'],
  ['cg', 'How does an aft centre of gravity change a spin?', ['It becomes flatter and harder to stop', 'It becomes steeper and easier to stop', 'It cannot start any more', 'Nothing changes'], 'Tail and elevator work on a shorter arm and there is less moment to lower the nose.'],
  ['cg', 'The centre of gravity is behind the aft limit. What is the danger in a spin?', ['The elevator may not be able to lower the nose', 'The propeller stops', 'The ailerons reverse', 'The aircraft spins faster than sound'], 'That is one reason why spins are only allowed in a narrow loading range.'],
  ['cg', 'An aircraft carries much weight in its wings, for example in tip tanks. Which control matters most in the recovery, according to NASA?', ['Stick forward', 'Ailerons with the spin', 'Flaps', 'Throttle'], 'For wing-heavy aircraft the elevator is the main recovery control. Rudder against the spin is always used as well.'],
  ['cg', 'What does the rotating mass in nose and tail do in a spin?', ['It pulls the nose up towards the horizon', 'It pulls the nose down', 'It stops the rotation', 'It increases the lift'], 'Masses want to move away from the axis of rotation. In balance with the tail this sets the attitude.'],
  ['cg', 'May you spin a Cessna 172S with a passenger on the rear seat?', ['No, spins are only approved in the utility category with the rear seat empty', 'Yes, always', 'Yes, with flaps down', 'Yes, above 10,000 ft'], 'The utility category has a lower mass and a forward centre of gravity limit.'],
  ['cg', 'What does a normal category single-engine aircraft have to show, according to CS-23 and FAR 23.221?', ['Recovery from a one-turn or 3-second spin within one more turn', 'Recovery from six turns', 'That it cannot be stalled', 'Recovery without any loss of height'], 'It is a test of a margin for mistakes, not a permission to spin. (CS-23 up to Amendment 4.)'],
  ['height', 'How much height does a Cessna 172 need for a one-turn spin with recovery, by its handbook?', ['About 1,000 ft', 'About 100 ft', 'About 300 ft', 'About 5,000 ft'], 'A circuit is flown at about 1,000 ft. Turning onto final you are at half of that.'],
  ['height', 'When is a spin cheapest to stop?', ['Before it starts, at the first sign of stall or yaw', 'After one full turn', 'When it is fully developed', 'Near the ground'], 'Stick forward and rudder against the yaw at the stall cost about 200 to 350 ft.'],
  ['height', 'An aircraft sinks at 7,200 ft/min in a spin. How much height does it lose in 5 s?', ['600 ft', '120 ft', '1,440 ft', '3,600 ft'], '7,200 ÷ 60 = 120 ft each second, times 5 = 600 ft.'],
  ['height', 'Where do most deadly accidents after a spin entry begin?', ['Low, for example in the circuit', 'Above FL 100', 'In cruise', 'On the runway'], 'There the height is too small, however well you recover.'],
];
function makeQuestion(R, type, last) {
  const pool = QBANK.filter(x => (!type || x[0] === type) && x[1] !== last), q = pool[Math.floor(R() * pool.length)];
  const a = q[2].slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return { type: q[0], q: q[1], a, c: a.indexOf(q[2][0]), ok: q[2][0], why: q[3] };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { fly, at, makePilot, TECH, PLAN0, CG0, CGU, CGN, start, stepSim, look, look0, forces, airfoil, STRIPS, AC, TU, tasOf, iasOf, sigma, matOf, DT, OUT, steadyOf, phaseOf, PHN, VERGL, fleet, SEP, TASKS, rng, newMan, manStep, QBANK, makeQuestion, rng, lastOf, FTM };
