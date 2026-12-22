// Rechenkern ohne Bild (auch mit node prüfbar, siehe pruefen.js). Ein Hubschrauber mit Rotorschub aus Einstellwinkel und Durchströmung, Drehzahl aus
// Motorleistung und Leistungsbedarf, Heckrotor mit eigener Durchströmung, Lage aus Momenten am Rotorkopf. Wirbelring, Gieren, Überziehen der Blätter,
// Low-g und Überrollen entstehen aus diesen Gleichungen; ein «Pilot» steuert die Übungen, von Hand fliegt derselbe step().
// Masse, Drehzahlen und Leistung: R44 II (Flughandbuch). Durchströmung im Sinkflug: Messkurve nach Leishman (Kap. 2), Grenzen des Wirbelrings im Sinn von
// Johnson (NASA TP-2005-213477). Trägheiten, Dämpfung, Wirkung des Wirbelrings auf den Schub und der Abzug am Heckrotor sind Lehrwerte.
// Koordinaten: x nach vorn bei Kurs 0, z nach rechts, h nach oben (m). psi Nase nach rechts, pit Nase hoch, rol nach rechts (rad).
const G = 9.81, RHO0 = 1.225, KTM = 0.514444, FTM = 0.3048, FPM = 196.85, HP = 745.7, D2 = Math.PI / 180;
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const HK = { R: 5.029, chord: 0.262, n: 2, om100: 41.89, J: 440, a: 5.73, cd0: 0.0095, tw: -6 * D2, mtom: 1134, me: 683, f: 0.72, fz: 2.4, top: 245, mcp: 205, gross: 290,
  Rt: 0.737, chT: 0.13, omT: 249, lt: 5.9, htr: 0.95, hh: 1.8, Ixx: 560, Iyy: 1700, Izz: 1500, th0: 1.5 * D2, th1: 14 * D2, tee: 10 * D2, kq: 0.063, spur: 1.09, hub: 3.15, cg: 1.35 };
HK.A = Math.PI * HK.R * HK.R; HK.sig = HK.n * HK.chord / (Math.PI * HK.R); HK.At = Math.PI * HK.Rt * HK.Rt; HK.sigT = 2 * HK.chT / (Math.PI * HK.Rt);
function atmo(pa, oat) {
  const de = Math.pow(1 - 6.87559e-6 * pa, 5.25588), th = (oat + 273.15) / 288.15, sig = de / th;
  return { pa, oat, de, th, sig, rho: RHO0 * sig, da: (1 - Math.pow(sig, 1 / 4.25588)) / 6.87559e-6, snd: 340.3 * Math.sqrt(th) };
}
const vhOf = (T, rho) => Math.sqrt(Math.max(50, T) / (2 * rho * HK.A));

/* ---------- Durchströmung ---------- */
// x = Steiggeschwindigkeit längs der Rotorachse / vh (negativ: Sinken), m = Geschwindigkeit in der Rotorebene / vh. Ergebnis: induzierte Geschwindigkeit / vh
function vrsD(x, m) { return Math.hypot((x + 1.0) / 0.58, m / 0.95); }             // 1 = Grenze des Wirbelrings, 0 = Mitte
const vrsI = (x, m) => clampR(1.45 * (1 - Math.pow(vrsD(x, m), 2)), 0, 1);
function fMom(x, m) {                                                              // Impulstheorie (Glauert), Arbeitszweig
  let f = 1; for (let i = 0; i < 24; i++) f = 0.5 * (f + 1 / Math.sqrt(m * m + (x + f) * (x + f) + 1e-4)); return f;
}
function fInd(x, m) {
  if (x >= 0) return fMom(x, m);
  const ax = x <= -2 ? -x / 2 - Math.sqrt(Math.max(0, x * x / 4 - 1)) : 1 - 1.125 * x - 1.372 * x * x - 1.718 * x * x * x - 0.655 * x * x * x * x, w = sst(0.45, 1.25, m);
  return w >= 1 ? fMom(x, m) : lerpR(ax, fMom(Math.max(x, -1.2), Math.max(m, 0.6)), w);
}
// Zustand der Strömung für Text und Karte
function regime(x, m) { if (vrsD(x, m) < 1) return 'vrs'; if (m > 0.95) return x < -0.55 * m ? 'auto' : 'fwd'; if (x > -0.42) return x > 0.05 ? 'climb' : 'hover'; return x < -1.9 ? 'wind' : 'turb'; }
/* Bodeneffekt nach Cheeseman und Bennett */
const geK = (h, u, vh) => { const z = Math.max(h, 0) + HK.hub; return 1 - Math.pow(HK.R / (4 * z), 2) * 1.9 / (1 + Math.pow(u / vh, 2)); };

/* ---------- Kräfte am Hauptrotor ---------- */
const omg = nr => Math.max(5, nr) / 100 * HK.om100, thOf = c => lerpR(HK.th0, HK.th1, c), cOf = th => (th - HK.th0) / (HK.th1 - HK.th0), AST = 9 * D2;
// Schub (N) aus Einstellwinkel th bei 75 % Radius, Durchströmung lam·Vt = Vc + vi, Fahrt Vt2 in der Ebene; I = Stärke des Wirbelrings
function thrust(at, nr, th, Vc, vi, u, I) {
  const Ut = omg(nr) * HK.R, mu = u / Ut, lam = (Vc + vi) / Ut, k = at.rho * HK.A * Ut * Ut * HK.sig * HK.a / 2, thr = 6.6 * D2, the = I > 0 ? thr + (th - thr) * (th > thr ? 1 - 1.12 * I : 1) : th;
  const al = the - lam / 0.75, st = al > AST ? Math.max(0.3, 1 - (al - AST) / (7 * D2)) : al < -AST ? 0.4 : 1;
  return { T: k * (the / 3 * (1 + 1.5 * mu * mu) - lam / 2) * st * (1 - 0.1 * I), al, st: al > AST ? clampR((al - AST) / (4 * D2), 0, 1) : 0 };
}
// Leistung (hp) für Schub T: induziert, Steigen (mit Fahrtwiderstand über die Neigung), Profil, Heckrotor und Getriebe
function powerOf(at, nr, T, Vc, vi, u, st, al) {
  const Ut = omg(nr) * HK.R, mu = u / Ut, cl = HK.a * al, prof = at.rho * HK.A * Ut * Ut * Ut * HK.sig / 8 * (HK.cd0 + 0.011 * Math.pow(Math.max(0, cl) / 1.0, 2) * 0.5 + 0.12 * st) * (1 + 4.65 * mu * mu);
  const ind = 1.13 * T * vi, ax = T * Vc, base = Math.max(0, ind + ax) + prof; return { P: Math.max(-200, (ind + ax + prof + base * (0.1 * (1 - 0.55 * sst(0, 30, u)) + 0.035)) / HP), ind: ind / HP, prof: prof / HP, ax: ax / HP };
}
const pMax = (at, nr) => Math.min(HK.top, HK.gross * Math.pow(at.sig, 1.12)) * clampR(nr / 102, 0, 1.03);
/* Gleichgewicht im Geradeausflug: Einstellwinkel, Durchströmung und Leistung bei Fahrt u und Steigen w (m/s) */
function trim(at, m, u, w, h, nr) {
  nr = nr || 102; const D = 0.5 * at.rho * HK.f * u * u, W = m * G, T = Math.hypot(W, D), tl = Math.atan2(D, W), Vc = u * Math.sin(tl) + (w || 0) * Math.cos(tl), ue = u * Math.cos(tl), vh = vhOf(T, at.rho), x = Vc / vh, mm = ue / vh, I = vrsI(x, mm);
  const vi = vh * fInd(x, mm) * (h === undefined ? 1 : geK(h, u, vh)), Ut = omg(nr) * HK.R, k = at.rho * HK.A * Ut * Ut * HK.sig * HK.a / 2, mu = ue / Ut, th = (T / k + (Vc + vi) / Ut / 2) * 3 / (1 + 1.5 * mu * mu), al = th - (Vc + vi) / Ut / 0.75;
  return Object.assign({ T, tl, Vc, vi, vh, x, m: mm, I, th, coll: cOf(th), al }, powerOf(at, nr, T, Vc, vi, ue, al > AST ? 1 : 0, al));
}
const hoverP = (at, m, h) => trim(at, m, 0, 0, h).P;

/* ---------- Blattelemente: Anstellwinkel über die Rotorscheibe ---------- */
// psi 0 hinten, 90° vorlaufend (rechts bei Drehung gegen den Uhrzeigersinn von oben). Zyklik so, dass die Scheibe im Gleichgewicht ist (Momente null).
const BET = { nr: 14, na: 36 };
function betTrim(at, m, u, nr, nz) {
  const t = trim(at, m * (nz || 1), u, 0, undefined, nr), Ut = omg(nr) * HK.R, mu = u * Math.cos(t.tl) / Ut, lam = (t.Vc + t.vi) / Ut, k = at.rho * HK.A * Ut * Ut * HK.sig * HK.a / 2, CT = t.T / k, tw = r => HK.tw * (r - 0.75);
  // Gleichungen: Mittel (Auftrieb) = CT, sin-Moment = 0; Unbekannt th0, B1 (th = th0 + tw − B1 sin psi)
  let a = 0, b = 0, c = 0, a2 = 0, b2 = 0, c2 = 0; const NR = 24, NA = 48;
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const r = (i + 0.5) / NR * 0.97 + 0.03, s = Math.sin((j + 0.5) / NA * 2 * Math.PI), U = r + mu * s, q = U * Math.abs(U), w = 1 / NR / NA; a += q * w; b += q * s * w; c += (q * tw(r) - Math.abs(U) * lam) * w; a2 += q * r * s * w; b2 += q * r * s * s * w; c2 += (q * tw(r) - Math.abs(U) * lam) * r * s * w; }
  // a·th0 − b·B1 = CT − c ; a2·th0 − b2·B1 = −c2
  const det = -a * b2 + a2 * b, th0 = ((CT - c) * -b2 - -b * -c2) / det, B1 = (a * -c2 - a2 * (CT - c)) / det;
  return { mu, lam, th0, B1, Ut, u: u * Math.cos(t.tl), at, tw, P: t.P };
}
function aoaAt(B, r, psi) { const s = Math.sin(psi), U = r + B.mu * s; if (U <= 0.02) return -99; return (B.th0 + B.tw(r) - B.B1 * s - B.lam / U) / D2; }
const machAt = (B, r, psi) => Math.abs(r + B.mu * Math.sin(psi)) * B.Ut / B.at.snd;
const STALL = 10.2;                                                                  // Grad, Lehrwert für das Profil
function stallFrac(B) { let n = 0, w = 0; for (let i = 0; i < BET.nr; i++) for (let j = 0; j < BET.na; j++) { const r = 0.45 + 0.55 * (i + 0.5) / BET.nr, p = (j + 0.5) / BET.na * 2 * Math.PI, a = aoaAt(B, r, p); if (Math.sin(p) < 0) { w += r; if (a > STALL) n += r; } } return n / w; }
// Fahrt (kt, angezeigt), bei der ein fester Teil der rücklaufenden Seite überzogen ist. Geeicht an der Zulassung des R44 II: 130 kt bis 998 kg auf Meereshöhe
const RBS0 = 0.075;
function vStall(m, pa, oat, nr) { const at = atmo(pa, oat); let a = 40, b = 220; for (let i = 0; i < 22; i++) { const c = (a + b) / 2; if (stallFrac(betTrim(at, m, c * KTM, nr || 102)) > RBS0) b = c; else a = c; } return a * Math.sqrt(at.sig); }

/* ---------- Heckrotor und Gieren ---------- */
// Sektoren des Windes relativ zur Nase nach FAA AC 90-95 (Hauptrotor von oben gegen den Uhrzeigersinn)
const SEKT = { disc: [285, 315], cock: [120, 240], ring: [210, 330] };
const inS = (b, s) => { b = ((b % 360) + 360) % 360; return b >= s[0] && b <= s[1]; };
const weichS = (b, s) => { b = ((b % 360) + 360) % 360; return sst(s[0] - 14, s[0] + 8, b) * (1 - sst(s[1] - 8, s[1] + 14, b)); };
// Schub des Heckrotors (N, nach rechts): ped −1 … 1 (+ = linkes Pedal, mehr Schub), wr = Luftgeschwindigkeit des Hecks nach rechts
function tailT(at, nr, ped, wr, vtr, beta, V) {
  const Ut = HK.omT * nr / 100 * HK.Rt, k = at.rho * HK.At * Ut * Ut * HK.sigT * HK.a / 2, th = (7.5 + 11.5 * ped) * D2; let v = vtr, T = 0; const u = Math.abs(V * Math.cos(beta * D2));
  T = k * (th / 3 - (wr + v) / Ut / 2); const vh = Math.sqrt(Math.max(20, Math.abs(T)) / (2 * at.rho * HK.At)), x = wr / vh, mm = u / vh, I = vrsI(x, mm); let tgt = vh * fInd(clampR(x, -1.9, 9), mm) * Math.sign(T || 1);
  const disc = weichS(beta, SEKT.disc) * sst(4, 7, V) * (1 - sst(16, 21, V));
  return { T: T * (1 - 0.22 * I) * (1 - 0.3 * disc), vi: tgt, I, disc };
}

/* ---------- Ein Schritt ---------- */
const NEW = () => ({ t: 0, x: 0, z: 0, h: 300, vx: 0, vy: 0, vz: 0, psi: 0, r: 0, pit: 0, q: 0, rol: 0, p: 0, nr: 102, vi: 7.5, vt: 11, I: 0, T: 11000, n: 1, P: 150, Pm: 245, coll: 0.5, a1: 0, b1: 0, ca: 0, cb: 0, ped: 0, Ttr: 600, It: 0, dsc: 0, st: 0, sf: 0, sfT: 0, tee: 0, bump: false, gnd: false, vTD: 0, Vc: 0, u: 0, beta: 0, V: 0, xr: 0, mr: 0 });
// c: coll 0..1, pit und rol gewünschte Lage (rad), ped −1..1 oder r gewünschte Drehrate (rad/s). o: at, m, wx, wz (Windvektor m/s), free (Zyklik direkt: lon, lat in rad)
function step(s, c, o, dt) {
  const at = o.at, W = o.m * G, cp = Math.cos(s.psi), sp = Math.sin(s.psi); s.t += dt;
  const ax = s.vx - o.wx, az = s.vz - o.wz, U = ax * cp + az * sp, Wr = -ax * sp + az * cp, V = Math.hypot(ax, az); s.V = V; s.u = U; s.beta = V > 0.6 ? ((Math.atan2(Wr, U) / D2) % 360 + 360) % 360 : 0;
  // Steuerung: Blatthebel und Zyklik mit begrenzter Geschwindigkeit; Lageregler wie ein Pilot
  s.coll += clampR(clampR(c.coll, 0, 1) - s.coll, -0.7 * dt, 0.7 * dt);
  const hT = Math.max(0.55 * W, s.T) * HK.hh; let ta, tb;
  if (c.lon !== undefined) { ta = c.lon; tb = c.lat; } else { ta = -(clampR(2.4 * (c.pit - s.pit), -0.7, 0.7) - s.q) * 0.3; tb = (clampR(2.4 * (c.rol - s.rol), -0.9, 0.9) - s.p) * 0.2 - s.Ttr * HK.htr / hT; }
  const lim = 9 * D2; s.ca += clampR(clampR(ta, -lim, lim) - s.ca, -0.9 * dt, 0.9 * dt); s.cb += clampR(clampR(tb, -lim, lim) - s.cb, -0.9 * dt, 0.9 * dt);
  const kq = HK.kq * 102 / Math.max(50, s.nr); s.a1 = s.ca + kq * s.q; s.b1 = s.cb - kq * s.p; s.tee = Math.hypot(s.a1, s.b1); if (s.tee > HK.tee) s.bump = true;
  // Hauptrotor
  const tf = -s.pit + s.a1, tr = s.rol + s.b1, nf = Math.sin(tf), nr = Math.sin(tr), nu = Math.sqrt(Math.max(0.02, 1 - nf * nf - nr * nr)) * (Math.abs(s.rol) > Math.PI / 2 ? -1 : 1), Vc = U * nf + Wr * nr + s.vy * nu, Vp = Math.sqrt(Math.max(0, V * V + s.vy * s.vy - Vc * Vc));
  const vh = vhOf(Math.max(0.35 * W, s.T), at.rho), xr = Vc / vh, mr = Vp / vh, It = vrsI(xr, mr) * sst(78, 90, s.nr); s.xr = xr; s.mr = mr; s.Vc = Vc; s.I += (It - s.I) * (1 - Math.exp(-dt / (It > s.I ? 0.9 : 0.45)));
  const bu = s.I * (0.6 * Math.sin(s.t * 13.1) + 0.5 * Math.sin(s.t * 8.7 + 1) + 0.4 * Math.sin(s.t * 21.3 + 2)), F = thrust(at, s.nr, thOf(s.coll), Vc, s.vi * (1 + 0.28 * s.I), Vp, s.I); s.st = F.st; const T = Math.max(-0.2 * W, F.T * (1 + 0.09 * bu)); s.T = T;
  const tgt = vhOf(Math.max(60, T), at.rho) * fInd(clampR(xr, -6, 6), mr) * geK(s.h, V, vh); s.vi += (tgt - s.vi) * (1 - Math.exp(-dt / 0.16)); s.n = T / W;
  // Leistung und Drehzahl
  const pw = powerOf(at, s.nr, Math.max(0, T), Vc, s.vi, Vp, F.st, F.al), ptr = 0; s.P = pw.P + ptr; s.Pm = o.off ? 0 : pMax(at, s.nr); const gov = clampR(s.P + (102 - s.nr) * 34, 0, s.Pm); s.Pe = gov;
  s.nr = clampR(s.nr + (gov - s.P) * HP / (HK.J * omg(s.nr)) / HK.om100 * 100 * dt, 20, 116);
  // Überzogene Rückseite im Schnellflug: nur alle 0.15 s rechnen
  if (s.t - s.sfT > 0.15) { s.sfT = s.t; s.sf = V > 30 ? stallFrac(betTrim(at, o.m * clampR(s.n, 0.3, 2.2), V, Math.max(60, s.nr))) : 0; }
  const rb = sst(0.1, 0.32, s.sf), rbB = rb * Math.sin(s.t * 27);
  // Gieren
  const wt = Wr - HK.lt * s.r, Q = Math.max(0, s.Pe) * HP / omg(s.nr) * 0.86; let ped = c.ped;
  if (ped === undefined) { const e = (c.r || 0) - s.r, ff = (Q / HK.lt - 600) / 900; ped = clampR(s.ip + ff - e * 1.1, c.pmin === undefined ? -1 : c.pmin, c.pmax === undefined ? 1 : c.pmax); s.ip = clampR((s.ip || 0) - e * 0.9 * dt, -1, 1); }
  s.ped += clampR(ped - s.ped, -(c.prate || 2) * dt, (c.prate || 2) * dt); const tt = tailT(at, s.nr, s.ped, wt, s.vt, s.beta, V); s.vt += (tt.vi - s.vt) * (1 - Math.exp(-dt / 0.12)); s.Ttr = tt.T; s.It = tt.I; s.dsc = tt.disc;
  const fin = 0.5 * at.rho * 0.95 * Math.hypot(U, wt) * wt;
  s.r += (Q - HK.lt * tt.T + HK.lt * fin - 260 * s.r) / HK.Izz * dt; s.psi += s.r * dt;
  // Lage
  s.q += (-T * HK.hh * Math.sin(s.a1) + rb * 560 + rbB * 260) / HK.Iyy * dt; s.p += (T * HK.hh * Math.sin(s.b1) + tt.T * HK.htr - rb * 420 + s.I * 500 * Math.sin(s.t * 5.1)) / HK.Ixx * dt; s.q *= 1 - 0.1 * dt; s.p *= 1 - 0.1 * dt; s.pit += s.q * dt; s.rol += s.p * dt;
  // Bewegung
  const Df = 0.5 * at.rho * HK.f * V * U, Dr = 0.5 * at.rho * 2.4 * V * Wr, Fx = T * nf - Df, Fz = T * nr + tt.T - fin - Dr, Fy = T * nu - W - 0.5 * at.rho * HK.fz * s.vy * Math.abs(s.vy);
  s.vx += (Fx * cp - Fz * sp) / o.m * dt; s.vz += (Fx * sp + Fz * cp) / o.m * dt; s.vy += Fy / o.m * dt; s.x += s.vx * dt; s.z += s.vz * dt; s.h += s.vy * dt;
  if (s.h <= 0) { if (!s.gnd) s.vTD = -s.vy; s.gnd = true; s.h = 0; s.vy = Math.max(0, s.vy); s.vx *= 1 - 3 * dt; s.vz *= 1 - 3 * dt; s.pit *= 1 - 5 * dt; s.rol *= 1 - 5 * dt; s.q = s.p = 0; s.r *= 1 - 6 * dt; } else if (s.h > 0.3) s.gnd = false;
  return s;
}
/* Regler des «Piloten» */
const trimS = (s, o, w) => { const t = trim(o.at, o.m, Math.max(0, s.u), w || 0); return t.coll; };
const collVs = (s, o, vs) => trimS(s, o, 0) + 0.075 * (vs - s.vy) + (s.ic = clampR((s.ic || 0) + 0.03 * (vs - s.vy) / 60, -0.25, 0.25));
const pitU = (s, o, u, g) => { const e = u - s.u, D = 0.5 * o.at.rho * HK.f * s.u * Math.abs(s.u); return clampR(-Math.atan(D / (o.m * G)) - (g || 0.045) * e, -0.3, 0.3); };
const rolW = (s, o, wr) => { const cp = Math.cos(s.psi), sp = Math.sin(s.psi), W = -(s.vx - o.wx) * sp + (s.vz - o.wz) * cp; return clampR(-s.Ttr / (o.m * G) + 0.06 * (wr - W), -0.32, 0.32); };
const hub0 = (s, o) => Math.max(0.55 * o.m * G, s.T) * HK.hh;
// Ort halten: Lage aus Abweichung und Geschwindigkeit über Grund
function haltOrt(s, o, x, z) { const cp = Math.cos(s.psi), sp = Math.sin(s.psi), ex = clampR(0.035 * (x - s.x), -0.12, 0.12) - 0.06 * s.vx, ez = clampR(0.035 * (z - s.z), -0.12, 0.12) - 0.06 * s.vz, wf = -o.wx * 0.0012 * Math.abs(o.wx), wl = -o.wz * 0.004 * Math.abs(o.wz); const f = ex + wf, g = ez + wl; return { pit: clampR(-(f * cp + g * sp), -0.25, 0.25), rol: clampR(-f * sp + g * cp - s.Ttr / (o.m * G), -0.25, 0.25) }; }

const sanft = (s, c) => Math.min(c, s.coll + (s.nr < 100.5 || (s.Pe || 0) > 0.97 * s.Pm ? -0.0015 : 0.003));
/* ---------- Übungen: der Pilot führt sie vor ---------- */
// react: was der Pilot tut. Der Zeitpunkt der Störung tOn und der Reaktion tRe kommt aus dem Flug selbst.
const KIND = {
  vrs: { h: 1100, max: 34, react: ['none', 'pull', 'fwd', 'vui', 'auto'] }, lte: { h: 500, max: 30, react: ['none', 'small', 'full'] }, rbs: { h: 1500, max: 34, react: ['none', 'fwd', 'low'] },
  lowg: { h: 1500, max: 18, react: ['none', 'left', 'aft'] }, rpm: { h: 420, max: 26, react: ['pull', 'low'] }, roll: { h: 0, max: 14, react: ['left', 'low'] }, hold: { h: 1400, max: 60, react: [] },
};
const CHAN = ['x', 'z', 'h', 'vx', 'vy', 'vz', 'psi', 'r', 'pit', 'rol', 'nr', 'vi', 'I', 'g', 'P', 'Pm', 'coll', 'a1', 'b1', 'ped', 'Ttr', 'It', 'dsc', 'st', 'sf', 'tee', 'Vc', 'u', 'beta', 'V', 'xr', 'mr', 'ca', 'cb', 'p', 'q', 'vt', 'ip'];
const FDEF = { kind: 'vrs', mass: 1088, pa: 1000, oat: 15, react: 'none', wind: 0, wdir: 0, vs: -900, kt: 0, rate: 0.2, kt1: 118 };
function flight(o0) {
  const o = Object.assign({}, FDEF, o0), K = KIND[o.kind], at = atmo(o.pa, o.oat), w = o.wind * KTM, wa = o.wdir * D2, e = { at, m: o.mass, wx: -w * Math.cos(wa), wz: -w * Math.sin(wa) }, dt = 1 / 120, SUB = 4, R = { o, at, T: [], PH: [], dt: dt * SUB, tOn: null, tRe: null, tOut: null, tEnd: null, end: null };
  for (const c of CHAN) R[c] = [];
  const s = NEW(); s.h = (o.h0 === undefined ? K.h : o.h0) * FTM; s.ip = 0; let ph = 'fly', hOn = 0;
  const rec = () => { R.T.push(s.t); R.PH.push(ph); for (const c of CHAN) R[c].push(c === 'g' ? s.n : c === 'P' ? s.Pe === undefined ? s.P : s.Pe : s[c] === undefined ? 0 : s[c]); };
  if (o.kind === 'hold') return holdF(o, at, R, rec, s);
  if (o.kind === 'roll') return rollF(o, at, R, rec, s, dt, SUB, p => { ph = p; });
  const V0 = o.kind === 'rbs' ? o.kt * KTM || 100 * KTM : o.kind === 'lowg' ? 90 * KTM : 0, t0 = trim(at, o.mass, V0 || Math.hypot(e.wx, e.wz), 0); s.coll = t0.coll; s.vi = t0.vi; s.T = t0.T; s.P = t0.P; s.vx = V0; s.pit = V0 ? -t0.tl : 0; s.rol = -0.05; { const Q = t0.P * HP / omg(102) * 0.86; s.ped = 0; s.ip = 0; s.Ttr = Q / HK.lt; }
  // Vorlauf, damit Regler und Strömung eingeschwungen sind
  { const h0 = s.h; for (let i = 0; i < 1200; i++) { const a = o.kind === 'lte' || o.kind === 'vrs' || o.kind === 'rpm' ? haltOrt(s, e, 0, 0) : { pit: pitU(s, e, V0), rol: rolW(s, e, 0) }; step(s, Object.assign({ coll: collVs(s, e, clampR(0.5 * (h0 - s.h), -2, 2)), r: -clampR(s.psi, -0.5, 0.5) }, a), e, dt); } s.t = 0; s.sfT = 0; s.x = 0; s.z = 0; s.h = h0; s.psi = 0; s.bump = false; s.I = 0; }
  const N = Math.round(K.max / dt); let c0 = s.coll, cR = 0, uR = 0, hR = 0, ped0 = 0, pTurn = 0, tOK = 0;
  const on = () => { if (R.tOn === null) { R.tOn = s.t; hOn = s.h; ph = 'on'; } }, re = () => { if (R.tRe === null) { R.tRe = s.t; hR = s.h; cR = s.coll; ped0 = s.ped; ph = 'react'; } }, out = () => { if (R.tOut === null) { R.tOut = s.t; ph = 'out'; } };
  for (let i = 0; i <= N; i++) {
    if (i % SUB === 0) rec();
    const t = s.t, c = {}; let a;
    if (o.kind === 'vrs') {
      a = haltOrt(s, e, 0, 0); c.r = -clampR(s.psi, -0.4, 0.4);
      if (R.tOn === null) { const v = t < 2 ? 0 : lerpR(0, o.vs / FPM, sst(2, 7, t)); c.coll = collVs(s, e, v); c0 = s.coll; if (s.I > 0.35) on(); else if (t > 14 && s.I < 0.05) ph = 'desc'; }
      else if (R.tRe === null) { c.coll = c0; if (s.t > R.tOn + 3 && o.react !== 'none') re(); }
      else if (o.react === 'pull') { c.coll = cR + 0.3 * sst(0, 1.5, t - R.tRe); if (s.I < 0.05 && s.vy > -1.5) out(); }
      else if (o.react === 'fwd') { const k = t - R.tRe; if (R.tOut === null) { a = { pit: -14 * D2 * sst(0, 0.8, k), rol: a.rol }; c.coll = cR - 0.05; if (s.V > 13 && s.I < 0.08) out(); } else { a = { pit: pitU(s, e, 28, 0.02), rol: rolW(s, e, 0) }; c.coll = sanft(s, collVs(s, e, 3)); } }
      else if (o.react === 'vui') { if (R.tOut === null) { a = { pit: a.pit, rol: 17 * D2 }; c.coll = Math.min(0.86, cR + 0.24); if (s.I < 0.06 && s.vy > -3) out(); } else { a = { pit: pitU(s, e, 14, 0.018), rol: clampR(rolW(s, e, 0), -0.16, 0.16) }; c.coll = sanft(s, collVs(s, e, 3)); } }
      else { const k = t - R.tRe; if (R.tOut === null) { a = { pit: -12 * D2 * sst(0, 1, k), rol: a.rol }; c.coll = Math.max(0.06, cR - 0.6 * k); if (s.V > 20) out(); } else { a = { pit: pitU(s, e, 30), rol: rolW(s, e, 0) }; c.coll = sanft(s, collVs(s, e, t - R.tOut < 3 ? -4 : 3)); } }
    } else if (o.kind === 'lte') {
      a = haltOrt(s, e, 0, 0); c.coll = collVs(s, e, clampR(0.4 * (K.h * FTM - s.h), -2, 2));
      // Langsame Drehung nach rechts mit Pedal. Erst wenn der Wind in den Heckrotorsektoren stark genug ist, dreht die Nase von selbst schneller.
      if (R.tOn === null) { if (t < 1.5) c.r = -clampR(s.psi, -0.4, 0.4); else { c.r = o.rate; c.prate = 0.3; if (s.V > 11 * KTM && s.beta < 318 && s.beta > 200) { on(); pTurn = s.ped - 0.02; } else if (Math.abs(s.psi) > 2 * Math.PI) { R.end = 'ok'; } } }
      else if (R.tRe === null) { c.ped = pTurn; c.prate = 0.3; if (s.r > 0.8 || t > R.tOn + 4) re(); }
      else if (o.react === 'full') { c.ped = R.tOut === null ? 1 : undefined; c.prate = 3; if (R.tOut === null) { a = { pit: -7 * D2, rol: -0.05 }; if (Math.abs(s.r) < 0.12) out(); } else { c.r = 0; a = { pit: pitU(s, e, 22), rol: rolW(s, e, 0) }; } }
      else c.ped = o.react === 'small' ? ped0 + 0.12 : ped0;
      if (R.tRe !== null && o.react !== 'full') a = { pit: clampR(a.pit, -0.12, 0.12), rol: clampR(a.rol, -0.15, 0.15) };
    } else if (o.kind === 'rbs') {
      const ut = V0 + (o.kt1 / Math.sqrt(at.sig) * KTM - V0) * sst(1, 15, t); a = { pit: pitU(s, e, ut, 0.02), rol: rolW(s, e, 0) }; c.r = -clampR(s.psi, -0.3, 0.3); if (R.tOn === null) { c.coll = collVs(s, e, -2.2 * sst(1, 5, t)); c0 = c.coll; if (s.sf > 0.12) on(); }
      else { c.coll = c0; if (R.tRe === null) { c.lon = 0; c.lat = -s.Ttr * HK.htr / hub0(s, e); if (o.react !== 'none' && t > R.tOn + 2) re(); }
        else if (o.react === 'fwd') { c.lon = 0.7 * D2; c.lat = -s.Ttr * HK.htr / hub0(s, e); }
        else if (R.tOut === null) { c.coll = cR - 0.17 * sst(0, 1.2, t - R.tRe); a = { pit: Math.min(s.pit, 2 * D2), rol: s.rol * (s.sf > 0.1 ? 0.8 : 0) }; if (s.sf < 0.03 && Math.abs(s.rol) < 0.1) out(); } else { a.pit = pitU(s, e, 42, 0.012); a.rol = clampR(a.rol, -0.15, 0.15); c.coll = sanft(s, collVs(s, e, 0)); } }
    } else if (o.kind === 'lowg') {
      c.r = -clampR(s.psi, -0.3, 0.3); a = { pit: pitU(s, e, V0), rol: rolW(s, e, 0) }; c.coll = c0;
      if (t > 1.5 && t < 3) a.pit = 9 * D2; if (t >= 3 && R.tRe === null) { a.pit = -9 * D2; c.coll = c0 - 0.2 * sst(3, 3.7, t); if (s.n < 0.5) on(); if (R.tOn !== null) { c.lon = clampR(-0.35 * s.q + 0.5 * (s.pit + 8 * D2), -0.07, 0.07); c.lat = -2 * D2; if (t > R.tOn + 0.8 && o.react !== 'none') re(); } }
      if (R.tRe !== null) { if (o.react === 'left') { c.lon = 3 * D2; c.lat = -9 * D2; } else if (s.n < 0.85 && R.tOut === null) { c.lon = -4.5 * D2; c.lat = -2.2 * D2; } else { out(); a = { pit: t - R.tOut < 3 ? 3 * D2 : pitU(s, e, V0 * 0.8), rol: rolW(s, e, 0) }; c.coll = t - R.tOut < 4 ? c0 : collVs(s, e, 0); } }
      if (s.bump) { R.end = 'bump'; }
    } else if (o.kind === 'rpm') {
      a = haltOrt(s, e, 0, 0); c.r = -clampR(s.psi, -0.4, 0.4); if (R.tOn === null) { c.coll = t < 2 ? collVs(s, e, 0) : Math.max(s.coll, collVs(s, e, 3.2)); if (s.nr < 96) on(); }
      else if (t < R.tOn + 1) c.coll = s.coll + 0.02; else { re(); if (o.react === 'pull') c.coll = cR + 0.09 * (t - R.tRe); else { a = { pit: R.tOut === null ? -8 * D2 : pitU(s, e, 25), rol: a.rol }; c.coll = R.tOut === null ? cR - 0.42 * sst(0, 0.8, t - R.tRe) : sanft(s, collVs(s, e, 1.5)); if (s.nr > 100) out(); } }
    }
    step(s, Object.assign(c, a), e, dt);
    if (o.kind === 'vrs' || o.kind === 'rpm') { const fl = o.floor === undefined ? 24 : o.floor; if (s.h < fl && s.vy < -1) R.end = 'low'; } if (s.nr < 58 || (o.kind === 'rpm' && s.st > 0.95 && s.vy < -7)) R.end = R.end || 'stall'; if (Math.abs(s.rol) > 70 * D2 || Math.abs(s.pit) > 50 * D2) R.end = R.end || 'upset';
    if (R.tOn !== null && ((o.kind === 'vrs' && o.react === 'none' && t > R.tOn + 16) || (o.kind === 'rbs' && o.react !== 'low' && t > R.tOn + 9))) R.end = 'cut'; if (R.tOut !== null && t > R.tOut + (o.kind === 'lte' ? 7 : 9)) R.end = 'ok'; if (R.end) { R.tEnd = s.t; rec(); break; }
  }
  R.n = R.T.length; if (R.tEnd === null) R.tEnd = s.t; R.hOn = hOn; R.hRe = hR; { const a = R.tRe === null ? 0 : R.T.findIndex(q => q >= R.tRe), hm = Math.min(...R.h.slice(Math.max(0, a))); R.loss = R.tRe === null ? null : R.h[a] - hm; R.vsMax = Math.min(...R.vy); R.rMax = Math.max(...R.r.map(Math.abs)); R.gMin = Math.min(...R.g); }
  return R;
}
/* Beharrungszustand zum Betrachten: feste Sinkrate und Fahrt, Strömung und Leistung aus dem Gleichgewicht */
function holdF(o, at, R, rec, s) {
  // Ohne Fahrt, mit Wind: Schweben über einem Punkt, der Wind kommt aus wdir. Mit Fahrt: Geradeausflug, der Wind trägt den Hubschrauber zusätzlich
  const wn = o.wind * KTM, wa = o.wdir * D2, st = !o.kt && !o.vs && o.wind > 0, u = st ? wn * Math.cos(wa) : o.kt * KTM / Math.sqrt(at.sig), V = st ? wn : u, w = o.vs / FPM, t = trim(at, o.mass, V, w, o.h0 !== undefined && o.vs === 0 ? o.h0 * FTM : undefined), B = V > 15 ? stallFrac(betTrim(at, o.mass, V, 102)) : 0, Q = Math.max(0, t.P) * HP / omg(102) * 0.86 / HK.lt;
  const gx = st ? 0 : u - wn * Math.cos(wa), gz = st ? 0 : -wn * Math.sin(wa), pit = st ? t.tl * -Math.cos(wa) : -t.tl, rol = -0.045 * (1 - sst(0, 25, V)) + (st ? t.tl * Math.sin(wa) : 0);
  Object.assign(s, { vx: gx, vz: gz, vy: w, vi: t.vi, I: t.I, n: 1, T: t.T, P: Math.max(0, t.P), coll: clampR(t.coll, 0, 1), pit, rol, sf: B, Vc: t.Vc, u, V, beta: st ? ((o.wdir % 360) + 360) % 360 : 0, xr: t.x, mr: t.m, nr: 102, Pm: pMax(at, 102), Ttr: Q }); s.Pe = s.P;
  // Heckrotor: Pedal, das den nötigen Schub beim Wind von der Seite gibt
  { const wr = st ? wn * -Math.sin(wa) : 0; let a = -1, b = 1, vi = 11, r = null; for (let i = 0; i < 26; i++) { const c = (a + b) / 2; for (let k = 0; k < 14; k++) { r = tailT(at, 102, c, wr, vi, s.beta, V); vi += (r.vi - vi) * 0.35; } if (r.T > Q) b = c; else a = c; } s.ped = (a + b) / 2; s.vt = vi; s.It = r.I; s.dsc = r.disc; }
  const T1 = o.vs < 0 ? Math.min(45, (s.h - 60) / -w) : 45, dt = R.dt; for (let i = 0; i * dt <= T1; i++) { const b = t.I; s.rol = rol + b * 0.03 * (Math.sin(s.t * 5.1) + 0.6 * Math.sin(s.t * 8.3)); s.pit = pit + b * 0.025 * Math.sin(s.t * 6.7 + 1); rec(); s.t += dt; s.x += gx * dt; s.z += gz * dt; s.h += w * dt; }
  R.n = R.T.length; R.tEnd = R.T[R.n - 1]; R.end = 'ok'; R.loss = null; R.tr = t; return R;
}
/* Überrollen am Boden: Drehung um die rechte Kufe, der Schub hebt die linke Seite */
function rollM(phi, T, b1, m) { return T * (HK.spur * Math.cos(b1) + HK.hub * Math.sin(b1)) - m * G * (HK.spur * Math.cos(phi) - HK.cg * Math.sin(phi)) + 600 * 1.93; }
function rollCrit(m, T, b1) { for (let p = 0; p < 60; p += 0.25) if (rollM(p * D2, T, b1, m) > 0) return p; return 60; }
function rollF(o, at, R, rec, s, dt, SUB, setPh) {
  const m = o.mass, Ip = 700 + m * (HK.spur * HK.spur + HK.cg * HK.cg); let phi = 0, p = 0, T = 0.2 * m * G, b1 = 1.2 * D2, ang = (o.ang || 8) * D2; s.h = 0; s.nr = 102; s.coll = 0.2;
  const N = Math.round(KIND.roll.max / dt); for (let i = 0; i <= N; i++) {
    const t = s.t; s.rol = phi; s.p = p; s.T = T; s.n = T / (m * G); s.b1 = b1; s.cb = b1; s.tee = Math.abs(b1); s.vi = vhOf(T, at.rho) * 0.8; s.P = s.Pe = 40 + 135 * Math.pow(T / (m * G), 1.5); s.Pm = pMax(at, 102); s.coll = clampR(0.12 + 0.42 * T / (m * G), 0, 1); s.Ttr = 600 * T / (m * G); s.Pe = s.P;
    s.z = HK.spur * (1 - Math.cos(phi)); s.h = 0; if (i % SUB === 0) rec();
    if (R.tRe === null) { const tt = t < 1.5 ? 0.2 : 0.2 + 0.72 * sst(1.5, 5, t); T += clampR(tt * m * G - T, -4000 * dt, 4000 * dt); if (phi > 2.5 * D2 && R.tOn === null) { R.tOn = t; setPh('on'); } if (phi > ang) { R.tRe = t; R.tr0 = T; setPh('react'); } }
    else if (o.react === 'low') { T += clampR(0.12 * m * G - T, -13000 * dt, 0); b1 += clampR(-2 * D2 - b1, -0.5 * dt, 0.5 * dt); if (phi <= 0.004 && R.tOut === null && t > R.tRe + 0.3) { R.tOut = t; setPh('out'); } }
    else b1 += clampR(-9 * D2 - b1, -0.6 * dt, 0.6 * dt);
    let M = rollM(phi, T, b1, m); if (phi <= 0 && M < 0) { M = 0; p = 0; } p += M / Ip * dt; phi += p * dt; if (phi < 0) { phi = 0; p = -p * 0.12; if (p < 0.03) p = 0; } s.t += dt;
    if (phi > 38 * D2) { R.end = 'rolled'; break; } if (R.tOut !== null && t > R.tOut + 2.5) { R.end = 'ok'; break; } if (R.tRe !== null && o.react === 'left' && phi < 0.004 && t > R.tRe + 1) { R.tOut = t; }
  }
  s.rol = phi; rec(); R.n = R.T.length; R.tEnd = R.T[R.n - 1]; R.loss = null; return R;
}
// Zustand zur Zeit t (linear zwischen den Stützstellen)
function stateAt(R, t) { const q = clampR(t / R.dt, 0, R.n - 1), i = Math.min(R.n - 2, Math.floor(q)), f = i < 0 ? 0 : Math.min(1, q - i), o = { ph: R.PH[Math.max(0, Math.round(q))] }; for (const c of CHAN) { const a = R[c]; let d = (a[i + 1] - a[i]); if (c === 'beta') { if (d > 180) d -= 360; else if (d < -180) d += 360; } o[c] = R.n < 2 ? a[0] : a[i] + d * f; } return o; }
if (typeof module !== 'undefined') module.exports = { HK, atmo, vhOf, fInd, fMom, vrsD, vrsI, regime, trim, thrust, powerOf, pMax, hoverP, betTrim, aoaAt, machAt, stallFrac, vStall, tailT, inS, SEKT, NEW, step, flight, stateAt, KIND, rollCrit, rollM, collVs, haltOrt, D2, KTM, FTM, FPM, STALL };
