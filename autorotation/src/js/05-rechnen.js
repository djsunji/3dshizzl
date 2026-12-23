// Rechenkern ohne Bild (auch mit node prüfbar, siehe pruefen.js): R44 II ohne Motorleistung. Rotorschub aus Einstellwinkel und Durchströmung, Rotordrehzahl
// aus der Leistungsbilanz (negativer Bedarf treibt den Rotor), Freilauf, Heckrotor, Lage aus Momenten am Rotorkopf, Aufsetzen auf den Kufen.
// Rotorteil nach rotorgrenzen/src/js/05-rechnen.js. Ein «Pilot» führt die Flüge vor, von Hand fliegt derselbe step().
// Masse, Drehzahlen, Grenzen: Flughandbuch R44 II. Daran geeicht: geringstes Sinken rund 1,350 ft/min bei 55 kt und 90 %, bestes Gleiten 4.7 : 1 bei 90 kt und 90 % (gerechnet 4.9 : 1, die Kurve ist zwischen 75 und 95 kt sehr flach).
// Lehrwerte: Trägheiten, Dämpfung, Höhenverluste, Grenzen für harte Landungen, die gerechnete Sperrkurve (Height-Velocity).
// Koordinaten: x nach vorn bei Kurs 0, z nach rechts, h nach oben (m, Unterkante Kufen). psi Nase nach rechts, pit Nase hoch, rol nach rechts (rad).
const G = 9.81, RHO0 = 1.225, KTM = 0.514444, FTM = 0.3048, FPM = 196.85, HP = 745.7, D2 = Math.PI / 180;
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const HK = { R: 5.029, chord: 0.262, n: 2, om100: 41.89, J: 440, a: 5.73, cd0: 0.0102, tw: -6 * D2, mtom: 1134, me: 683, f: 0.7, fz: 2.4, top: 245, mcp: 205, gross: 290,
  Rt: 0.737, chT: 0.13, omT: 249, lt: 5.9, htr: 0.95, hh: 1.8, Ixx: 560, Iyy: 1700, Izz: 1500, th0: 1.5 * D2, th1: 14 * D2, tee: 10 * D2, kq: 0.063, cg: 1.35, tx: 6.5, ty: 0.86 };
HK.A = Math.PI * HK.R * HK.R; HK.sig = HK.n * HK.chord / (Math.PI * HK.R); HK.At = Math.PI * HK.Rt * HK.Rt; HK.sigT = 2 * HK.chT / (Math.PI * HK.Rt);
// Drehzahlgrenzen ohne Motorleistung (%), Warnhorn, Grenze des Rotorstalls: 80 % + 1 % je 1,000 ft (Flughandbuch)
const LIM = { lo: 90, hi: 108, horn: 97, stall: pa => 80 + pa / 1000, vne: 100 };
function atmo(pa, oat) {
  const de = Math.pow(1 - 6.87559e-6 * pa, 5.25588), th = (oat + 273.15) / 288.15, sig = de / th;
  return { pa, oat, de, th, sig, rho: RHO0 * sig, da: (1 - Math.pow(sig, 1 / 4.25588)) / 6.87559e-6, snd: 340.3 * Math.sqrt(th) };
}
const vhOf = (T, rho) => Math.sqrt(Math.max(50, T) / (2 * rho * HK.A));

/* ---------- Durchströmung: x = Steigen längs der Rotorachse / vh, m = Fahrt in der Rotorebene / vh ---------- */
function vrsD(x, m) { return Math.hypot((x + 1.0) / 0.58, m / 0.95); }
const vrsI = (x, m) => clampR(1.45 * (1 - Math.pow(vrsD(x, m), 2)), 0, 1);
function fMom(x, m) { let f = 1; for (let i = 0; i < 24; i++) f = 0.5 * (f + 1 / Math.sqrt(m * m + (x + f) * (x + f) + 1e-4)); return f; }
function fInd(x, m) {
  if (x >= 0) return fMom(x, m);
  const ax = x <= -2 ? -x / 2 - Math.sqrt(Math.max(0, x * x / 4 - 1)) : 1 - 1.125 * x - 1.372 * x * x - 1.718 * x * x * x - 0.655 * x * x * x * x, w = sst(0.45, 1.25, m);
  return w >= 1 ? fMom(x, m) : lerpR(ax, fMom(Math.max(x, -1.2), Math.max(m, 0.6)), w);
}
const geK = (h, u, vh) => { const z = Math.max(h, 0) + 3.15; return 1 - Math.pow(HK.R / (4 * z), 2) * 1.9 / (1 + Math.pow(u / vh, 2)); };   // Bodeneffekt

/* ---------- Kräfte am Hauptrotor ---------- */
const omg = nr => Math.max(5, nr) / 100 * HK.om100, thOf = c => lerpR(HK.th0, HK.th1, c), cOf = th => (th - HK.th0) / (HK.th1 - HK.th0), AST = 9 * D2;
function thrust(at, nr, th, Vc, vi, u, I) {
  const Ut = omg(nr) * HK.R, mu = u / Ut, lam = (Vc + vi) / Ut, k = at.rho * HK.A * Ut * Ut * HK.sig * HK.a / 2, al = th - lam / 0.75, st = al > AST ? Math.max(0.3, 1 - (al - AST) / (7 * D2)) : al < -AST ? 0.4 : 1;
  return { T: k * (th / 3 * (1 + 1.5 * mu * mu) - lam / 2) * st * (1 - 0.12 * I), al, st: al > AST ? clampR((al - AST) / (4 * D2), 0, 1) : 0 };
}
// Leistung (hp), die der Rotor braucht. Negativ: die Luft treibt ihn an
function powerOf(at, nr, T, Vc, vi, u, st, al) {
  const Ut = omg(nr) * HK.R, mu = u / Ut, cl = HK.a * al, prof = at.rho * HK.A * Ut * Ut * Ut * HK.sig / 8 * (HK.cd0 + 0.0055 * Math.pow(Math.max(0, cl), 2) + 0.12 * st) * (1 + 4.65 * mu * mu);
  const ind = (1.13 + 0.13 * sst(5, 22, u)) * T * vi, ax = T * Vc, base = Math.max(0, ind + ax) + prof, tail = base * (0.1 * (1 - 0.55 * sst(0, 30, u)) + 0.035); return { P: (ind + ax + prof + tail) / HP, ind: ind / HP, prof: (prof + tail) / HP, ax: ax / HP };
}
const pMax = (at, nr) => Math.min(HK.top, HK.gross * Math.pow(at.sig, 1.12)) * clampR(nr / 102, 0, 1.03);
/* Gleichgewicht im Geradeausflug bei Fahrt u, Steigen w (m/s), Lastvielfachem n */
function trim(at, m, u, w, h, nr, n) {
  nr = nr || 102; const D = 0.5 * at.rho * HK.f * u * u, W = m * G * (n || 1), T = Math.hypot(W, D), tl = Math.atan2(D, W), Vc = u * Math.sin(tl) + (w || 0) * Math.cos(tl), ue = Math.abs(u * Math.cos(tl) - (w || 0) * Math.sin(tl)), vh = vhOf(T, at.rho), x = Vc / vh, mm = ue / vh, I = vrsI(x, mm);
  const vi = vh * fInd(x, mm) * (h === undefined ? 1 : geK(h, u, vh)), Ut = omg(nr) * HK.R, k = at.rho * HK.A * Ut * Ut * HK.sig * HK.a / 2, mu = ue / Ut, th = (T / k + (Vc + vi) / Ut / 2) * 3 / (1 + 1.5 * mu * mu), al = th - (Vc + vi) / Ut / 0.75;
  return Object.assign({ T, tl, Vc, vi, vh, x, m: mm, I, th, coll: cOf(th), al }, powerOf(at, nr, T, Vc, vi, ue, al > AST ? 1 : 0, al));
}
/* Stetige Autorotation: Sinkrate, bei der der Rotor weder schneller noch langsamer wird. kt = wahre Fahrt.
   w liegt längs der Rotorachse; in der Kurve ist das wahre Sinken n-mal so gross (Achse um die Querlage geneigt) */
function auto(at, m, kt, nr, n) {
  let a = -32, b = -0.5; for (let i = 0; i < 34; i++) { const c = (a + b) / 2; if (trim(at, m, kt * KTM, c, undefined, nr, n).P > 0) b = c; else a = c; }
  const w = (a + b) / 2, t = trim(at, m, kt * KTM, w, undefined, nr, n); return Object.assign(t, { w, fpm: -w * FPM, gr: kt * KTM / -w, nr, kt });
}
// Drehzahl, die sich bei ganz gesenktem Blatthebel einstellt
function nrFree(at, m, kt, n) { let a = 60, b = 140; for (let i = 0; i < 30; i++) { const c = (a + b) / 2; if (auto(at, m, kt, c, n).coll > 0) a = c; else b = c; } return (a + b) / 2; }

/* ---------- Blattelemente in der Autorotation ---------- */
// psi 0 hinten, 90° vorlaufend (rechts). Je Schnitt: Einstellwinkel, Anströmung von unten, Auftrieb und Widerstand; quer zur Drehachse bleibt Fx (+ treibt an).
const RIN = 0.13, ASEC = 12.5;                                                        // Blattwurzel, Stallwinkel des Profils (Grad)
function bet(at, m, kt, w, nr, n) {
  const t = trim(at, m, kt * KTM, w, undefined, nr, n), Ut = omg(nr) * HK.R, mu = Math.abs(kt * KTM * Math.cos(t.tl) - w * Math.sin(t.tl)) / Ut, lam = (t.Vc + t.vi) / Ut, k = at.rho * HK.A * Ut * Ut * HK.sig * HK.a / 2, CT = t.T / k, tw = r => HK.tw * (r - 0.75);
  let a = 0, b = 0, c = 0, a2 = 0, b2 = 0, c2 = 0; const NR = 24, NA = 48;
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const r = (i + 0.5) / NR * 0.97 + 0.03, s = Math.sin((j + 0.5) / NA * 2 * Math.PI), U = r + mu * s, q = U * Math.abs(U), W = 1 / NR / NA; a += q * W; b += q * s * W; c += (q * tw(r) - Math.abs(U) * lam) * W; a2 += q * r * s * W; b2 += q * r * s * s * W; c2 += (q * tw(r) - Math.abs(U) * lam) * r * s * W; }
  const det = -a * b2 + a2 * b, th0 = ((CT - c) * -b2 - -b * -c2) / det, B1 = (a * -c2 - a2 * (CT - c)) / det;
  return { mu, lam, th0, B1, Ut, at, tw, tr: t, nr };
}
function sect(B, r, psi) {
  const s = Math.sin(psi), UT = r + B.mu * s, UP = -B.lam, th = B.th0 + B.tw(r) - B.B1 * s; if (UT <= 0.02) return { z: 'rev', UT, UP, th, phi: 0, al: 0, L: 0, D: 0, Fx: -1, Fz: 0 };
  const phi = Math.atan2(UP, UT), al = th + phi, ad = al / D2, q = UT * UT + UP * UP, over = Math.max(0, ad - ASEC), cl = HK.a * al * (over ? Math.max(0.45, 1 - over / 14) : 1), cd = HK.cd0 + 0.0055 * cl * cl + (over ? 0.035 + 0.012 * over : 0), L = q * cl, D = q * cd, Fx = L * Math.sin(phi) - D * Math.cos(phi), Fz = L * Math.cos(phi) + D * Math.sin(phi);
  return { z: over ? 'stall' : Fx > 0 ? 'drive' : 'driven', UT, UP, th, phi, al, cl, cd, L, D, Fx, Fz };
}
// Anteile am Radius bei psi: Ende des Stallbereichs, Ende des treibenden Bereichs
function zones(B, psi) { let a = RIN, b = RIN; for (let r = RIN; r <= 1; r += 0.004) { const z = sect(B, r, psi).z; if (z === 'stall' || z === 'rev') a = r; if (z === 'drive') b = r; } return [a, Math.max(a, b)]; }

/* ---------- Heckrotor: Schub (N, nach rechts), ped −1 … 1 (+ = linkes Pedal) ---------- */
function tailT(at, nr, ped, wr, vtr, V) {
  const Ut = HK.omT * nr / 100 * HK.Rt, k = at.rho * HK.At * Ut * Ut * HK.sigT * HK.a / 2, th = (7.5 + 11.5 * ped) * D2, T = k * (th / 3 - (wr + vtr) / Ut / 2), vh = Math.sqrt(Math.max(20, Math.abs(T)) / (2 * at.rho * HK.At));
  return { T, vi: vh * fInd(clampR(wr / vh, -0.4, 9), V / vh) * Math.sign(T || 1) };
}

/* ---------- Ein Schritt ---------- */
const NEW = () => ({ t: 0, x: 0, z: 0, h: 300, vx: 0, vy: 0, vz: 0, psi: 0, r: 0, pit: 0, q: 0, rol: 0, p: 0, nr: 102, ne: 102, vi: 7.5, vt: 11, I: 0, T: 11000, n: 1, P: 150, Pe: 150, Pm: 245, coll: 0.5, a1: 0, b1: 0, ca: 0, cb: 0, ped: 0, ip: 0, Ttr: 600, st: 0, rs: 0, tee: 0, gnd: false, tail: false, vTD: 0, gTD: 0, pTD: 0, zTD: 0, tTD: 0, Vc: 0, u: 0, beta: 0, V: 0, xr: 0, mr: 0 });
const tailH = (h, pit) => h + HK.ty - HK.tx * Math.sin(pit);                          // Höhe des Heckbügels über dem Boden
// o.J: Trägheit des Rotors, wenn sie von HK.J abweicht (Hilfe beim Selberfliegen). c: coll 0..1, pit und rol gewünschte Lage (rad), ped −1..1 oder r gewünschte Drehrate. o: at, m, wx, wz (Windvektor), off (Motor aus), rate (Blatthebel je s)
function step(s, c, o, dt) {
  const at = o.at, W = o.m * G, cp = Math.cos(s.psi), sp = Math.sin(s.psi); s.t += dt; const wk = o.wx || o.wz ? 0.55 + 0.45 * sst(0, 30, s.h) : 0;   // Wind nimmt am Boden ab
  const ax = s.vx - o.wx * wk, az = s.vz - o.wz * wk, U = ax * cp + az * sp, Wr = -ax * sp + az * cp, V = Math.hypot(ax, az); s.V = V; s.u = U; s.beta = V > 0.6 ? ((Math.atan2(Wr, U) / D2) % 360 + 360) % 360 : 0;
  const cr = o.rate || 0.9; s.coll += clampR(clampR(c.coll, 0, 1) - s.coll, -cr * dt, cr * dt);
  const hT = Math.max(0.55 * W, s.T) * HK.hh, ta = -(clampR(2.4 * (c.pit - s.pit), -0.8, 0.8) - s.q) * 0.3, tb = (clampR(2.4 * (c.rol - s.rol), -0.9, 0.9) - s.p) * 0.2 - s.Ttr * HK.htr / hT, lim = 9 * D2;
  s.ca += clampR(clampR(ta, -lim, lim) - s.ca, -0.9 * dt, 0.9 * dt); s.cb += clampR(clampR(tb, -lim, lim) - s.cb, -0.9 * dt, 0.9 * dt);
  const kq = HK.kq * 102 / Math.max(50, s.nr); s.a1 = s.ca + kq * s.q; s.b1 = s.cb - kq * s.p; s.tee = Math.hypot(s.a1, s.b1);
  // Hauptrotor
  const tf = -s.pit + s.a1, tr = s.rol + s.b1, nf = Math.sin(tf), nr = Math.sin(tr), nu = Math.sqrt(Math.max(0.02, 1 - nf * nf - nr * nr)), Vc = U * nf + Wr * nr + s.vy * nu, Vp = Math.sqrt(Math.max(0, V * V + s.vy * s.vy - Vc * Vc));
  const vh = vhOf(Math.max(0.35 * W, s.T), at.rho), xr = Vc / vh, mr = Vp / vh, It = vrsI(xr, mr) * (o.off ? 0.12 : 1); s.xr = xr; s.mr = mr; s.Vc = Vc; s.I += (It - s.I) * (1 - Math.exp(-dt / 0.7));
  // Rotorstall: fällt die Drehzahl in der Höhe zu tief, reisst die Strömung an allen Blättern ab und der Rotor kommt nicht zurück
  if (s.nr < LIM.stall(at.pa) - 3 && s.h > 5 && !s.gnd) s.rs = Math.max(s.rs, 0.02); if (s.rs > 0) s.rs = Math.min(1, s.rs + 0.7 * dt);
  const F = thrust(at, s.nr, thOf(s.coll), Vc, s.vi, Vp, s.I); if (s.rs) { F.T *= 1 - 0.72 * s.rs; F.st = Math.max(F.st, s.rs); } s.st = F.st; const T = clampR(F.T, -0.2 * W, 2.6 * W); s.T = T; s.n = T / W;
  s.vi += (vhOf(Math.max(60, T), at.rho) * fInd(clampR(xr, -6, 6), mr) * geK(s.h, V, vh) - s.vi) * (1 - Math.exp(-dt / 0.16));
  // Leistung, Rotordrehzahl, Motor und Freilauf
  s.P = powerOf(at, s.nr, Math.max(0, T), Vc, s.vi, Vp, F.st, F.al).P; s.Pm = o.off ? 0 : pMax(at, s.nr); s.Pe = o.off ? 0 : clampR(s.P + (102 - s.nr) * 34, 0, s.Pm);
  s.nr = clampR(s.nr + (s.Pe - s.P) * HP / ((o.J || HK.J) * omg(s.nr)) / HK.om100 * 100 * dt, 15, 125);
  if (o.off) s.ne = Math.max(0, s.ne - (s.ne * 0.9 + 6) * dt); else s.ne = s.Pe > 0 ? s.nr : Math.min(s.nr, 102);
  // Gieren: ohne Motormoment braucht der Heckrotor kaum noch Schub (rechtes Pedal)
  const wt = Wr - HK.lt * s.r, Q = s.Pe * HP / omg(s.nr) * 0.86; let ped = c.ped;
  if (ped === undefined) { const e = (c.r || 0) - s.r, ff = (Q / HK.lt - 600) / 900; ped = clampR(s.ip + ff - e * 1.1, -1, 1); s.ip = clampR(s.ip - e * 0.9 * dt, -1, 1); }
  s.ped += clampR(ped - s.ped, -(c.prate || 2.5) * dt, (c.prate || 2.5) * dt); const tt = tailT(at, s.nr, s.ped, wt, s.vt, V); s.vt += (tt.vi - s.vt) * (1 - Math.exp(-dt / 0.12)); s.Ttr = tt.T;
  const fin = 0.5 * at.rho * 0.95 * Math.hypot(U, wt) * wt; s.r += (Q - HK.lt * tt.T + HK.lt * fin - 260 * s.r) / HK.Izz * dt; s.psi += s.r * dt;
  // Lage und Bewegung
  s.q += -T * HK.hh * Math.sin(s.a1) / HK.Iyy * dt; s.p += (T * HK.hh * Math.sin(s.b1) + tt.T * HK.htr) / HK.Ixx * dt; s.q *= 1 - 0.1 * dt; s.p *= 1 - 0.1 * dt; s.pit += s.q * dt; s.rol += s.p * dt;
  const Df = 0.5 * at.rho * HK.f * V * U, Dr = 0.5 * at.rho * 2.4 * V * Wr, Fx = T * nf - Df, Fz = T * nr + tt.T - fin - Dr, Fy = T * nu - W - 0.5 * at.rho * HK.fz * s.vy * Math.abs(s.vy) * 0.35;
  s.vx += (Fx * cp - Fz * sp) / o.m * dt; s.vz += (Fx * sp + Fz * cp) / o.m * dt; s.vy += Fy / o.m * dt; s.x += s.vx * dt; s.z += s.vz * dt; s.h += s.vy * dt;
  // Boden: Aufsetzen merken, dann rutschen und zur Ruhe kommen
  if (!s.tail && !s.gnd && tailH(s.h, s.pit) < 0) { s.tail = true; if (!s.tTD) Object.assign(s, { vTD: -s.vy, gTD: Math.hypot(s.vx, s.vz), pTD: s.pit, zTD: s.rol }); }
  if (s.h <= 0) {
    if (!s.gnd && !s.tTD) { s.tTD = s.t; if (!s.tail) Object.assign(s, { vTD: -s.vy, gTD: Math.hypot(s.vx, s.vz), pTD: s.pit, zTD: s.rol }); } s.gnd = true; s.h = 0; s.vy = Math.max(0, s.vy);
    const g = Math.hypot(s.vx, s.vz), br = 0.38 * G * clampR(1 - T / W, 0.1, 1) * dt, k = g > br ? 1 - br / g : 0; s.vx *= k; s.vz *= k; s.pit += (0 - s.pit) * Math.min(1, 7 * dt); s.rol += (0 - s.rol) * Math.min(1, 7 * dt); s.q = s.p = 0; s.r *= 1 - Math.min(1, 6 * dt);
  } else if (s.h > 0.25) s.gnd = false;
  return s;
}
// Energie je Kilogramm in Metern Höhe: Lage, Bewegung, Drehung des Rotors
const energy = (s, m) => ({ h: s.h, v: (s.vx * s.vx + s.vy * s.vy + s.vz * s.vz) / 2 / G, r: 0.5 * HK.J * Math.pow(omg(s.nr), 2) / m / G });

/* ---------- Der Pilot ---------- */
const collTrim = (s, o, nr, n) => { const t = trim(o.at, o.m, Math.max(0, s.u), s.vy, undefined, clampR(nr, 60, 115), n); return t.coll; };
const collVs = (s, o, vs) => trim(o.at, o.m, Math.max(0, s.u), 0, s.h).coll + 0.075 * (vs - s.vy) + (s.ic = clampR((s.ic || 0) + 0.0005 * (vs - s.vy), -0.25, 0.25));
const pitU = (s, o, u, g) => clampR(-Math.atan(0.5 * o.at.rho * HK.f * s.u * Math.abs(s.u) / (o.m * G)) - (g || 0.035) * (u - s.u) + 0.03 * (s.uf || 0), -0.32, 0.3);
const rolW = (s, o, wr) => clampR(-s.Ttr / (o.m * G) + 0.06 * (wr - (-(s.vx - o.wx) * Math.sin(s.psi) + (s.vz - o.wz) * Math.cos(s.psi))), -0.3, 0.3);
// Blatthebel, der in der Autorotation die Drehzahl hält
const collNr = (s, o, nr) => clampR(collTrim(s, o, s.nr, clampR(s.n, 0.85, 1.6)) * 0.5 + 0.018 * (s.nr - nr) + 0.03 + (s.in = clampR((s.in || 0) + 0.00004 * (s.nr - nr), -0.05, 0.25)), 0, 0.6);

// Führt Lage und Blatthebel durch Einleitung, Gleiten, Abfangen (Flare), Aufrichten und Dämpfen. P: Plan, M: Merker (ph, tR …)
function pilot(s, e, P, M, dt) {
  const c = {}, V0 = (P.kt < 50 && s.h < 150 && P.flare ? 60 : P.kt) * KTM / Math.sqrt(e.at.sig), hf = s.h / FTM, sink = -s.vy; let pit = 0, coll = 0; const next = p => { M.ph = p; M[p] = s.t; M['h' + p] = s.h; };
  c.rol = rolW(s, e, 0); c.r = -clampR(s.psi - (P.turn || 0) * D2, -0.4, 0.4);
  if (M.ph === 'entry') { const k = s.t - M.entry; coll = P.low ? collNr(s, e, P.nr) : s.coll; pit = pitU(s, e, V0, 0.022); if (k > 2.5 && Math.abs(s.u - V0) < 3 && s.nr > 88) next('glide'); }
  if (M.ph === 'glide') { coll = P.low ? collNr(s, e, P.nr) : s.coll; pit = pitU(s, e, V0, 0.03); }
  if (!P.low) coll = P.keep;
  // Kurve: Querlage bis kurz vor dem Zielkurs
  if (P.turn && ['entry', 'glide'].includes(M.ph) && s.t > M.entry + (P.tw || 3)) { const left = P.turn * D2 - s.psi, dir = Math.sign(P.turn); if (left * dir > 0.02) { const bk = dir * Math.min((P.bank || 30) * D2, Math.abs(left) * 1.3 + 0.03); c.rol = bk + rolW(s, e, 0) * 0.4; c.r = G * Math.tan(s.rol) / Math.max(8, s.u); M.turning = Math.abs(bk) > 0.12; } else M.turning = false; }
  if (['entry', 'glide'].includes(M.ph)) { if (P.flare && hf < P.hF + Math.max(0, (sink - 7.5) * 5)) next('flare'); else if (!P.flare && hf < P.hC) next('cushion'); }
  // Flare: Nase so weit hoch, dass das Sinken bis hL ausläuft, dann auf dieser Höhe die Fahrt abbauen
  if (M.ph === 'flare') {
    const k = s.t - M.flare, vg = Math.hypot(s.vx, s.vz), room = Math.asin(clampR((s.h + HK.ty - 0.4) / HK.tx, -0.2, 0.9)), vt = -clampR(P.k1 * (s.h - P.hL * FTM) + 0.25, -0.6, 9), pm = P.pF * D2;
    M.fi = clampR((M.fi === undefined ? P.k3 : M.fi) + 0.06 * (vt - s.vy) * dt, -0.05, pm); pit = clampR(P.k2 * (vt - s.vy) + M.fi, -0.02, pm) * sst(0, 0.4, k); if (P.tuck !== false) pit = Math.min(pit, room);
    coll = clampR(0.04 + 0.08 * (s.nr - 102), 0, 0.6); if (vg < P.vL * KTM || (k > 1 && s.pit > 0.75 * Math.min(pm, room) && sink > 1.4 && hf < P.hL + 4) || hf < 3) next('level');
  }
  if (M.ph === 'level') { pit = 0.02; coll = clampR(0.04 + 0.08 * (s.nr - 102), 0, 0.6); if (hf < P.hC || (sink > 0.8 && s.h / sink < P.tC)) next('cushion'); }
  // Dämpfen: Sinken über die letzte Höhe gleichmässig abbauen, mit dem Einstellwinkel, der bei der fallenden Drehzahl dafür nötig ist
  if (M.ph === 'cushion') { pit = 0.02; if (P.pull === false) coll = 0.02; else { const vt = -Math.sqrt(0.12 + 2 * P.ac * Math.max(0, s.h)), n = sink > 0.4 ? 1 + P.ac / G : 1; coll = clampR(trim(e.at, e.m * n, Math.max(0, s.u), s.vy, s.h, Math.max(45, s.nr)).coll + P.kc * (vt - s.vy), 0, 1); } }
  if (s.gnd) { if (M.ph !== 'down') { next('down'); M.c1 = s.coll; } coll = Math.max(0, M.c1 - 0.45 * Math.max(0, s.t - M.down - 0.6)); pit = 0; c.rol = 0; c.r = 0; }
  c.pit = pit; c.coll = coll; return c;
}
const PLAN = { kt: 70, nr: 100, low: true, flare: true, hF: 55, pF: 27, hL: 10, vL: 24, hC: 4.3, tC: 1.16, ac: 2.5, kc: 0.2, k1: 0.15, k2: 0.11, k3: 0.22 };
/* Flüge: full (Reiseflug bis Landung), hover (Ausfall im Schweben), hold (stetige Autorotation oder Motorflug zum Betrachten) */
const CHAN = ['x', 'z', 'h', 'vx', 'vy', 'vz', 'psi', 'r', 'pit', 'rol', 'nr', 'ne', 'vi', 'I', 'g', 'P', 'Pm', 'coll', 'a1', 'b1', 'ped', 'Ttr', 'st', 'rs', 'Vc', 'u', 'beta', 'V', 'xr', 'mr', 'ca', 'cb', 'p', 'q', 'vt', 'ip'];
const FDEF = { kind: 'full', mass: 1088, pa: 0, oat: 15, wind: 0, wdir: 0, kt0: 90, h0: 700, tF: 3, delay: 1, kt: 70, nr: 100, act: 'ok', turn: 0 };
// act: was der Pilot anders macht
const ACTS = { ok: {}, keep: { low: false }, noflare: { flare: false }, high: { hF: 125, hL: 48, vL: 15 }, late: { hF: 17, pF: 26, tuck: false }, early: { early: true }, nopull: { pull: false }, noseup: { noseup: true }, dump: { dump: true } };
function sicher(s) {                                                                     // Urteil nach dem Aufsetzen (Lehrwerte)
  const v = s.vTD * FPM, g = s.gTD / KTM; if (s.tail) return 'tail'; if (v > 900) return 'crash'; if (v > 480) return 'hard'; if (g > 38) return 'fast'; return 'ok';
}
function flight(o0) {
  const o = Object.assign({}, FDEF, o0), at = atmo(o.pa, o.oat), w = o.wind * KTM, wa = o.wdir * D2, e = { at, m: o.mass, wx: -w * Math.cos(wa), wz: -w * Math.sin(wa), off: false }, dt = 1 / 120, SUB = 4, R = { o, at, T: [], PH: [], dt: dt * SUB, M: {}, tF: null, tEnd: null, end: null };
  for (const c of CHAN) R[c] = []; const s = NEW(), M = R.M; let ph = 'fly';
  const rec = () => { R.T.push(s.t); R.PH.push(ph); for (const c of CHAN) R[c].push(c === 'g' ? s.n : c === 'P' ? s.Pe : s[c]); };
  if (o.kind === 'hold') return holdF(o, at, R, rec, s);
  const V0 = (o.kind === 'hover' ? o.kt0 || 0 : o.kt0) * KTM / Math.sqrt(at.sig), t0 = trim(at, o.mass, V0, 0, o.h0 * FTM); Object.assign(s, { h: o.h0 * FTM, coll: t0.coll, vi: t0.vi, T: t0.T, P: t0.P, vx: V0 + e.wx, vz: e.wz, pit: -t0.tl, rol: -0.05, Ttr: t0.P * HP / omg(102) * 0.86 / HK.lt });
  const ruhe = () => { const h0 = o.h0 * FTM, hv = V0 < 3; return { pit: hv && !o.wind ? clampR(0.06 * s.vx + 0.02 * s.x, -0.1, 0.1) : hv ? clampR(0.06 * s.vx + 0.02 * s.x - e.wx * 0, -0.2, 0.2) : pitU(s, e, V0), rol: hv ? clampR(-s.Ttr / (o.mass * G) - 0.06 * s.vz - 0.02 * s.z, -0.2, 0.2) : rolW(s, e, 0), r: -clampR(s.psi, -0.5, 0.5), coll: collVs(s, e, clampR(0.6 * (h0 - s.h), -2, 2)) }; };
  for (let i = 0; i < 1800; i++) step(s, ruhe(), e, dt); Object.assign(s, { t: 0, x: 0, z: 0, h: o.h0 * FTM, psi: 0, vy: 0, tTD: 0, tail: false, gnd: false });
  const P = Object.assign({}, PLAN, { kt: o.kt, nr: o.nr, turn: o.turn, bank: o.bank, tw: o.tw }, ACTS[o.act], o.plan), N = Math.round((90 + o.h0 / 25) / dt); let c = ruhe();
  if (o.settle || (o.kind === 'hover' && o.settle === undefined && o.h0 <= 14 && V0 < 8)) M.low = true;
  for (let i = 0; i <= N; i++) {
    if (i % SUB === 0) rec(); const t = s.t;
    if (R.tF === null) { c = ruhe(); if (t >= o.tF) { R.tF = t; e.off = true; ph = 'fail'; M.c0 = s.coll; M.p0 = s.pit; } }
    else if (!M.ph) {                                                                    // Schrecksekunde: Hebel bleiben, wo sie sind; das Pedal folgt später
      c = { coll: M.c0, pit: M.p0, rol: rolW(s, e, 0), ped: s.ped }; if (t >= R.tF + (M.low ? 0.25 : o.delay)) { M.ph = M.low ? 'settle' : 'entry'; M[M.ph] = t; R.tR = t; P.keep = M.c0; e.rate = 0.9; R.nrR = s.nr; }
    } else if (M.ph === 'settle') { c = { coll: M.c0 - 0.04, pit: clampR(0.012 * (s.u - 4), 0.01, 0.09), rol: clampR(-s.Ttr / (o.mass * G) - 0.06 * s.vz, -0.1, 0.1), r: 0 }; if (s.vy < -0.5 || s.h < 1) { M.ph = 'cushion'; M.cushion = t; } }
    else c = pilot(s, e, P, M, dt);
    if (P.early && M.flare && !s.gnd) { M.ph = 'cushion'; M.cushion = M.cushion || t; c.coll = Math.min(1, M.c1 = (M.c1 || s.coll) + 0.5 * dt); c.pit = 0.05; }   // statt des Flare schon jetzt ziehen
    if (P.noseup && M.level && !s.gnd) c.pit = M.pl = M.pl || s.pit; if (P.dump && !s.gnd) c.coll = 0.02;
    if (M.ph) ph = M.ph; step(s, c, e, dt);
    if (s.rs > 0 && !R.stall) { R.stall = s.t; R.hS = s.h; }
    if (s.gnd && !R.tTD) { R.tTD = s.t; R.end = R.stall ? 'stall' : sicher(s); R.vTD = s.vTD * FPM; R.gTD = s.gTD / KTM; R.pTD = s.pTD / D2; R.nrTD = s.nr; if (['crash', 'stall'].includes(R.end)) { rec(); break; } }
    if (R.tTD && Math.hypot(s.vx, s.vz) < 0.05 && s.t > R.tTD + 2.5) { rec(); break; }
  }
  R.n = R.T.length; R.tEnd = s.t; const iF = R.T.findIndex(q => q >= R.tF); R.nrMin = Math.min(...R.nr.slice(iF, R.tTD ? R.T.findIndex(q => q >= R.tTD - 1.8) : R.n)); R.nrMax = Math.max(...R.nr); R.xF = R.x[iF]; R.zF = R.z[iF]; const iT = R.tTD ? Math.min(R.n - 1, R.T.findIndex(q => q >= R.tTD)) : R.n - 1; R.xT = R.x[iT < 0 ? R.n - 1 : iT]; R.zT = R.z[iT < 0 ? R.n - 1 : iT]; R.dist = Math.hypot(R.xT - R.xF, R.zT - R.zF);
  return R;
}
/* Beharrungszustand: pw = mit Motor (Horizontal- oder Schwebeflug), sonst Autorotation bei fester Fahrt und Drehzahl */
function holdF(o, at, R, rec, s) {
  const u = o.kt * KTM / Math.sqrt(at.sig), nz = o.bank ? 1 / Math.cos(o.bank * D2) : 1, t = o.pw ? trim(at, o.mass, u, 0) : auto(at, o.mass, u / KTM, o.nr, nz), w = o.pw ? 0 : t.w * nz, bk = (o.bank || 0) * D2, om = bk ? G * Math.tan(bk) / Math.max(8, u) : 0, wx = -o.wind * KTM * Math.cos(o.wdir * D2), wz = -o.wind * KTM * Math.sin(o.wdir * D2);
  const Q = o.pw ? t.P * HP / omg(102) * 0.86 / HK.lt : 0; let a = -1, b = 1, vi = 5; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; let r; for (let k = 0; k < 12; k++) { r = tailT(at, o.pw ? 102 : o.nr, c, 0, vi, u); vi += (r.vi - vi) * 0.35; } if (r.T > Q) b = c; else a = c; }
  Object.assign(s, { h: o.h0 * FTM, vy: w, vi: t.vi, I: 0, n: nz, T: t.T, P: Math.max(0, t.P), Pe: o.pw ? t.P : 0, Pm: o.pw ? pMax(at, 102) : 0, coll: clampR(t.coll, 0, 1), pit: -t.tl, rol: bk || (o.pw ? -0.045 * (1 - sst(0, 25, u)) : 0), nr: o.pw ? 102 : o.nr, ne: o.pw ? 102 : 0, Vc: t.Vc, u, V: u, xr: t.x, mr: t.m, Ttr: Q, ped: (a + b) / 2, vt: vi, r: om });
  const T1 = w < 0 ? Math.min(40, (s.h - 25) / -w) : 40, dt = R.dt; for (let i = 0; i * dt <= T1; i++) { s.vx = u * Math.cos(s.psi) + wx; s.vz = u * Math.sin(s.psi) + wz; rec(); s.t += dt; s.psi += om * dt; s.x += s.vx * dt; s.z += s.vz * dt; s.h += w * dt; }
  R.n = R.T.length; R.tEnd = R.T[R.n - 1]; R.end = 'ok'; R.tF = o.pw ? null : 0; R.tr = Object.assign(t, { fpm: -w * FPM, gr: u / Math.max(0.1, -w) }); return R;
}
// Zustand zur Zeit t (linear zwischen den Stützstellen)
function stateAt(R, t) { const q = clampR(t / R.dt, 0, R.n - 1), i = Math.min(R.n - 2, Math.floor(q)), f = i < 0 ? 0 : Math.min(1, q - i), o = { ph: R.PH[Math.max(0, Math.round(q))] }; for (const c of CHAN) { const a = R[c]; let d = (a[i + 1] - a[i]); if (c === 'beta') { if (d > 180) d -= 360; else if (d < -180) d += 360; } o[c] = R.n < 2 ? a[0] : a[i] + d * f; } return o; }

/* ---------- Sperrkurve (Height-Velocity): von hier gelingt dem besten von mehreren Plänen keine heile Landung ---------- */
const HVPL = []; for (const hF of [0, 25, 40, 60]) for (const kt of [55, 45, 65]) HVPL.push({ kt, hF });
// Sucht von (h ft, kt) aus einen Plan, der heil aufsetzt: Angaben für flight() oder null
function hvPlan(m, pa, oat, h, kt) {
  const b = { kind: 'hover', mass: m, pa, oat, h0: h, kt0: kt, tF: 0.2 }; if (h <= 16 && kt < 42) { const o = Object.assign({ settle: true }, b); if (flight(o).end === 'ok') return o; }
  for (const p of HVPL) { const o = Object.assign({ delay: lerpR(1, 0.6, sst(20, 50, kt)), kt: Math.max(p.kt, Math.min(kt, 70)), nr: 100, plan: { hF: p.hF ? Math.min(p.hF, h * 0.9) : h * 1.2 } }, b); if (flight(o).end === 'ok') return o; }
  return null;
}
const hvOk = (m, pa, oat, h, kt) => !!hvPlan(m, pa, oat, h, kt);
// Geglättete Sperrkurven aus hvOk: A = zu langsam, B = zu schnell und zu tief, je [kt, ft] rundum (Kontrolle in pruefen.js)
const HVC = [
  { n: '1,134 kg, sea level', m: 1134, pa: 0, oat: 15, A: [[0, 8], [10, 9.5], [20, 13], [30, 16.5], [37, 26], [41, 45], [40, 70], [36, 110], [30, 185], [20, 245], [10, 300], [0, 385]], B: [[40, 0], [42, 14], [50, 25], [60, 31], [80, 34], [100, 52], [115, 58], [115, 0]] },
  { n: '900 kg, sea level', m: 900, pa: 0, oat: 15, A: [[0, 16], [10, 16], [18, 28], [23, 60], [23, 110], [19, 180], [10, 215], [0, 260]], B: [[40, 0], [42, 13], [50, 21], [60, 21], [80, 26], [100, 46], [115, 52], [115, 0]] },
  { n: '1,020 kg, 5,000 ft', m: 1020, pa: 5000, oat: 5, A: [[0, 8], [10, 10], [20, 15], [30, 17], [38, 30], [42, 60], [41, 90], [36, 135], [30, 230], [20, 300], [15, 400], [12, 600], [12, 740], [0, 740]], B: [[36, 0], [38, 16], [50, 31], [60, 31], [80, 42], [100, 62], [115, 70], [115, 0]] },
];
if (typeof module !== 'undefined') module.exports = { HK, LIM, atmo, vhOf, trim, auto, nrFree, bet, sect, zones, NEW, step, pilot, PLAN, ACTS, flight, stateAt, energy, hvOk, hvPlan, HVC, tailH, pMax, D2, KTM, FTM, FPM, G };
