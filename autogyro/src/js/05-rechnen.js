// Rechenkern ohne Bild (auch mit node prüfbar, siehe pruefen.js): Tragschrauber AutoGyro MTOsport mit Rotax 914 in der Längsebene.
// Der Rotor wird aus Blattelementen gerechnet: Schub, Widerstand in der Scheibe und Drehmoment. Er hat keinen Antrieb, seine Drehzahl folgt allein
// aus dem Luftmoment. Das Schlagen (Teetering) kippt die Scheibe gegen den Kopf nach hinten, bis beide Blätter gleich viel tragen.
// Flughandbuch MTOsport 2010 (RSUK0043): Rotor 8.4 m, 500 kg, 367 U/min im Reiseflug, 200 U/min zum Start, 30–35 mph kleinste Fahrt im Horizontalflug,
// geringstes Sinken bei 40 mph rund 800 ft/min, bestes Gleiten 60 mph 1 : 4 (Motor steht), VNE 120 mph. Daran geeicht: Einstellwinkel, Profil- und Rumpfwiderstand.
// Lehrwerte: Trägheiten, Lage der Schublinie, Leitwerk, Fahrwerk, Grenzen beim Aufsetzen, Sperrkurve.
// Koordinaten: x nach vorn, h nach oben (m, Räder am Boden = 0), pit Nase hoch (rad), del Kopf nach hinten gegen den Rumpf (Knüppel).
const G = 9.81, RHO0 = 1.225, KTM = 0.514444, FTM = 0.3048, FPM = 196.85, D2 = Math.PI / 180, RPM = 60 / (2 * Math.PI);
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const AG = { R: 4.2, c: 0.2, n: 2, a: 5.73, th: 4.7 * D2, cd0: 0.0102, cd2: 0.006, J: 175, tip: 0.97, f: 0.7, m: 500, Iyy: 330,
  P: 84500, T0: 2450, eta: 0.66, yh: 1.44, xh: -0.12, St: 0.62, lt: 2.35, cg: 1.14, xm: -0.26, xn: 1.42, xs: -2.75, ys: -0.62, dmin: -1.5 * D2, dmax: 17 * D2 };
AG.A = Math.PI * AG.R * AG.R; AG.sig = AG.n * AG.c / (Math.PI * AG.R);
// Grenzen und Marken der Drehzahl (U/min) und der Fahrt (kt)
const LIM = { green: 200, blue: 550, red: 610, fly: 280, pre: 200, vne: 104, vmin: 30, vy: 56, vbg: 52, vms: 35, vapp: 52 };
function atmo(pa, oat) { const de = Math.pow(1 - 6.87559e-6 * pa, 5.25588), th = (oat + 273.15) / 288.15, sig = de / th; return { pa, oat, sig, rho: RHO0 * sig }; }
const vhOf = (T, rho) => Math.sqrt(Math.max(40, T) / (2 * rho * AG.A));

/* ---------- Durchströmung (wie autorotation/): x = Steigen längs der Rotorachse / vh, m = Fahrt in der Scheibe / vh ---------- */
function fMom(x, m) { let f = 1; for (let i = 0; i < 20; i++) f = 0.5 * (f + 1 / Math.sqrt(m * m + (x + f) * (x + f) + 1e-4)); return f; }
function fInd(x, m) {
  if (x >= 0) return fMom(x, m); const ax = x <= -2 ? -x / 2 - Math.sqrt(Math.max(0, x * x / 4 - 1)) : 1 - 1.125 * x - 1.372 * x * x - 1.718 * x * x * x - 0.655 * x * x * x * x, w = sst(0.45, 1.25, m);
  return w >= 1 ? fMom(x, m) : lerpR(ax, fMom(Math.max(x, -1.2), Math.max(m, 0.6)), w);
}
/* ---------- Blattelemente ---------- */
const ASTA = 13;                                                                     // Stallwinkel des Profils (Grad)
function pol(al) { const d = Math.abs(al) / D2, o = Math.max(0, d - ASTA), cl = AG.a * al, L = o ? Math.sign(al) * Math.max(0.75 * Math.sin(2 * Math.min(d, 90) * D2) + 0.12, Math.abs(AG.a * ASTA * D2) * (1 - o / 9)) : cl; return [L, Math.min(1.7, AG.cd0 + AG.cd2 * L * L + (o ? 0.03 + 0.014 * o : 0))]; }
// Ein Schnitt: r Anteil am Radius, psi 0 hinten, 90° vorlaufend. B: { mu, lam (Luft von unten, + treibt), B1 } bezogen auf die Blattspitze
function sect(B, r, psi) {
  const s = Math.sin(psi), UT = r + B.mu * s, UP = B.lam, th = (B.th || AG.th) - B.B1 * s; if (UT <= 0.02) { const q = UT * UT; return { z: 'rev', UT, UP, th, phi: 0, al: 0, L: 0, D: 0, Fx: -q * 0.02, Fz: 0, q }; }
  const phi = Math.atan2(UP, UT), al = th + phi, q = UT * UT + UP * UP, [cl, cd] = pol(al), L = q * cl, D = q * cd, Fx = L * Math.sin(phi) - D * Math.cos(phi), Fz = L * Math.cos(phi) + D * Math.sin(phi);
  return { z: Math.abs(al) > ASTA * D2 ? 'stall' : Fx > 0 ? 'drive' : 'driven', UT, UP, th, phi, al, cl, cd, L, D, Fx, Fz, q };
}
const RIN = 0.14, NR = 11, NA = 16, SPS = [...Array(NA)].map((_, j) => Math.sin((j + 0.5) / NA * 2 * Math.PI));
// Summe über die Scheibe: u Fahrt in der Scheibe, w Luft von unten (ohne Abwind), om Drehzahl (rad/s). Liefert T, H (nach hinten), Q (+ treibt an), B1
function rotor(rho, u, w, om, s, it) {
  om = Math.max(1, om); const Ut = om * AG.R, mu = u / Ut, k = 0.5 * rho * AG.c * AG.n * AG.R * Ut * Ut; let vi = s.vi, B1 = s.B1, T = 0, H = 0, Q = 0;
  for (let i = 0; i < (it || 1); i++) {
    const lam = (w - vi) / Ut; let t = 0, h = 0, q = 0, mb = 0, mk = 0; const dr = (1 - RIN) / NR;
    for (let a = 0; a < NR; a++) { const r = RIN + (a + 0.5) * dr, tl = r > AG.tip - dr / 2 ? 0.72 : 1; for (let j = 0; j < NA; j++) {
      const sn = SPS[j], UT = r + mu * sn; if (UT <= 0.02) { const d = -UT * UT * 0.03; h -= d * sn; q -= d * r; continue; }
      const phi = Math.atan2(lam, UT), al = AG.th - B1 * sn + phi, U2 = UT * UT + lam * lam, [cl0, cd] = pol(al), cl = cl0 * tl, sp = Math.sin(phi), cp = Math.cos(phi), Fx = U2 * (cl * sp - cd * cp), Fz = U2 * (cl * cp + cd * sp);
      t += Fz; q += Fx * r; h -= Fx * sn; mb += Fz * r * sn; mk += U2 * r * sn * sn; } }
    const W = dr / NA; T = k * t * W; H = k * h * W; Q = k * q * W * AG.R; const dB = clampR(mb / (AG.a * mk), -0.06, 0.06); B1 = clampR(B1 + dB * (it ? 0.8 : s.kB || 0.3), -0.35, 0.35);
    const vh = vhOf(Math.abs(T), rho), vz = vh * fInd(clampR(-w / vh, -8, 6), u / vh) * Math.sign(T || 1); vi += (vz - vi) * (it ? 0.55 : s.kV || 0.2);
  }
  s.vi = vi; s.B1 = B1; s.T = T; s.H = H; s.Q = Q; s.mu = mu; s.lam = (w - vi) / Ut; return s;
}
// Drehzahl, bei der sich das Luftmoment aufhebt (von oben gesucht: das stabile Gleichgewicht)
function rotorEq(rho, V, al, s0) {
  const u = V * Math.cos(al), w = V * Math.sin(al), f = om => rotor(rho, u, w, om, { vi: s0 && s0.vi || 2, B1: s0 && s0.B1 || 0.03 }, 14); let hi = 85, lo = 0; for (let o = 78; o >= 10; o -= 7) { if (f(o).Q > 0) { lo = o; break; } hi = o; } if (!lo) return null;
  for (let i = 0; i < 15; i++) { const c = (lo + hi) / 2; if (f(c).Q > 0) lo = c; else hi = c; } const r = f((lo + hi) / 2); r.om = (lo + hi) / 2; return r;
}
const bodyD = (rho, V) => 0.5 * rho * AG.f * V * V;
const thrMax = (rho, V) => Math.min(AG.T0 * Math.pow(rho / RHO0, 0.8), AG.P * AG.eta * (1 + 0.0) / Math.max(8, V) * Math.pow(rho / RHO0, 0.9), AG.T0 - 15 * V);
/* Stetiger Flug mit Fahrt V (m/s): 'level' sucht den nötigen Schub, 'glide' das Sinken ohne Schub. nz Lastvielfaches (Kurve) */
const TC = new Map();
function trim(at, m, V, art, nz) {
  nz = nz || 1; const key = [at.pa, at.oat, m, V.toFixed(2), art, nz.toFixed(3)].join(); if (TC.has(key)) return TC.get(key); const W = m * G * nz, rho = at.rho; let lo = 0.5 * D2, hi = 88 * D2, r = null, a = 0;
  const F = al => { r = rotorEq(rho, V, al, r); if (!r) return -1; const L = r.T * Math.cos(al) - r.H * Math.sin(al), D = r.T * Math.sin(al) + r.H * Math.cos(al) + bodyD(rho, V); return art === 'glide' ? Math.hypot(L, D) - W : L - W; };
  // ab klein suchen, wo die Kraft reicht
  let p = lo, ok = false; for (let q = 1.5 * D2; q <= hi; q += (q < 0.4 ? 1.5 : 4) * D2) { if (F(q) > 0) { lo = p; hi = q; ok = true; break; } p = q; } if (!ok) { TC.set(key, null); return null; }
  for (let i = 0; i < 13; i++) { a = (lo + hi) / 2; if (F(a) > 0) hi = a; else lo = a; } a = (lo + hi) / 2; F(a); const L = r.T * Math.cos(a) - r.H * Math.sin(a), D = r.T * Math.sin(a) + r.H * Math.cos(a) + bodyD(rho, V), gl = art === 'glide' ? Math.atan2(D, L) : 0;
  const o = { V, al: a, gl, A: a - gl, om: r.om, rpm: r.om * RPM, B1: r.B1, vi: r.vi, T: r.T, H: r.H, mu: r.mu, lam: r.lam, Dr: r.T * Math.sin(a) + r.H * Math.cos(a), Db: bodyD(rho, V), Th: art === 'glide' ? 0 : D, P: art === 'glide' ? 0 : D * V, vs: -V * Math.sin(gl), Vh: V * Math.cos(gl), nz };
  o.fpm = -o.vs * FPM * nz; o.gr = o.Vh / Math.max(0.01, -o.vs); o.Tm = thrMax(rho, V); o.can = o.Th <= o.Tm; TC.set(key, o); return o;
}
// Senkrechtes Sinken: Luft genau von unten
function vert(at, m) { let lo = 5, hi = 22; for (let i = 0; i < 18; i++) { const V = (lo + hi) / 2, r = rotorEq(at.rho, V, Math.PI / 2 - 0.001); if (r && r.T + bodyD(at.rho, V) * 1.6 > m * G) hi = V; else lo = V; } const V = (lo + hi) / 2, r = rotorEq(at.rho, V, Math.PI / 2 - 0.001); return Object.assign({}, r, { V, al: Math.PI / 2, gl: Math.PI / 2, A: 0, rpm: r.om * RPM, vs: -V, Vh: 0, fpm: V * FPM, gr: 0, Th: 0, P: 0, nz: 1, Db: 0, Dr: r.T, Tm: 0, can: true }); }

/* ---------- Kräfte auf den Rumpf ---------- */
// Lage des Rumpfs im Gleichgewicht: die Rotorkraft zieht, mit Schub und Leitwerk zusammen, durch den Schwerpunkt
const tailM = (rho, V, al, q) => { const a = clampR(al - 0.01 + q * AG.lt / Math.max(6, V), -0.35, 0.35); return -0.5 * rho * V * V * AG.St * 2.6 * a * AG.lt; };
function pitTrim(at, t, zt) { const Fx = -t.T * Math.sin(t.A) - t.H * Math.cos(t.A), Fy = t.T * Math.cos(t.A) - t.H * Math.sin(t.A), M = p => (AG.xh * Math.cos(p) - AG.yh * Math.sin(p)) * Fy - (AG.xh * Math.sin(p) + AG.yh * Math.cos(p)) * Fx - t.Th * (zt || 0) + tailM(at.rho, t.V, p + t.gl, 0); let lo = -0.6, hi = 0.6; for (let i = 0; i < 24; i++) { const c = (lo + hi) / 2; if (M(c) > 0) lo = c; else hi = c; } return (lo + hi) / 2; }

/* ---------- Ein Schritt (1/60 s, der Rumpf in vier Teilschritten) ---------- */
const NEW = () => ({ t: 0, x: 0, h: 0, vx: 0, vy: 0, pit: 0, q: 0, om: 0, rpm: 0, vi: 1, B1: 0, T: 0, H: 0, Q: 0, mu: 0, lam: 0, del: 0, thr: 0, Th: 0, ne: 0, g: 1, V: 0, al: 0, A: 0, gnd: 1, nose: 1, vTD: 0, gTD: 0, tTD: 0, pTD: 0, st: 0, idel: 0, ithr: 0 });
// o: at, m, wx (Wind längs), zt (Schublinie über dem Schwerpunkt), off (Motor steht), pre (Moment des Vorrotators), brk (Radbremse)
function step(s, c, o, dt) {
  const rho = o.at.rho, W = o.m * G; s.t += dt; s.del += clampR(clampR(c.del, AG.dmin, AG.dmax) - s.del, -(c.rate || 0.9) * dt, (c.rate || 0.9) * dt); s.thr += clampR((o.off ? 0 : clampR(c.thr, 0, 1)) - s.thr, -1.6 * dt, 0.8 * dt);
  s.ne += ((o.off ? 0 : 0.27 + 0.73 * Math.sqrt(s.thr)) - s.ne) * (1 - Math.exp(-dt / (o.off ? 0.5 : 0.35)));
  // Rotor: Anströmung am Kopf, Scheibe = Rumpf + Knüppel + Schlagen
  const hx = AG.xh * Math.cos(s.pit) - AG.yh * Math.sin(s.pit), hy = AG.xh * Math.sin(s.pit) + AG.yh * Math.cos(s.pit), wk = (o.wx || 0) * (0.6 + 0.4 * sst(0, 25, s.h)), ux = s.vx - hy * s.q - wk, uy = s.vy + hx * s.q;
  s.A = s.pit + s.del + s.B1; const cA = Math.cos(s.A), sA = Math.sin(s.A), ip = ux * cA + uy * sA, up = ux * sA - uy * cA; s.kV = 1 - Math.exp(-dt / 0.12); s.kB = 1 - Math.exp(-dt * Math.max(2, s.om) * 0.45);
  if (s.om > 1.5) rotor(rho, Math.abs(ip), up, s.om, s, 0); else { s.T = s.H = 0; s.Q = -2; s.B1 *= 0.9; }
  if (s.gnd && s.om < 5) s.B1 = clampR(s.B1, -0.02, 0.02); const pre = o.pre && !s.pre0 ? o.pre : 0; s.om = Math.max(0, s.om + (s.Q + pre - (o.rb ? 260 : 3)) / AG.J * dt); s.rpm = s.om * RPM;
  const Va = Math.hypot(s.vx - wk, s.vy); s.V = Va; const Dh = 0.5 * rho * AG.f * Va, Df = 0.5 * rho * AG.f * (Math.abs(s.vy) > 5 && Va < 14 ? 1.7 : 1) * Va; s.Th = o.off ? -0.04 * rho * Va * Va * 2 : s.thr * thrMax(rho, Math.max(0, s.vx - wk)) - (s.thr < 0.02 ? 0.02 * Va * Va : 0);
  const Rx = -s.T * sA - s.H * cA, Ry = s.T * cA - s.H * sA; s.g = Ry / W; let N1 = 0, N2 = 0, N3 = 0; const n = 4, d = dt / n;
  for (let i = 0; i < n; i++) {
    const cp = Math.cos(s.pit), sp = Math.sin(s.pit), rx = AG.xh * cp - AG.yh * sp, ry = AG.xh * sp + AG.yh * cp, gam = Math.atan2(s.vy, Math.max(0.5, s.vx - wk)), V = Math.hypot(s.vx - wk, s.vy); s.al = s.pit - gam;
    let Fx = Rx + s.Th * cp - Dh * (s.vx - wk), Fy = Ry + s.Th * sp - Df * s.vy - W, M = rx * Ry - ry * Rx - s.Th * (o.zt || 0) + (V > 2 ? tailM(rho, V, clampR(s.al, -1.2, 1.2), s.q) : 0) - 60 * s.q;
    // Räder: Haupträder, Bugrad, Sporn als Federn mit Dämpfer
    const rad = (x, y, k, b) => { const px = x * cp - y * sp, py = x * sp + y * cp, z = s.h + AG.cg + py; if (z > 0) return 0; const vz = s.vy + px * s.q, N = clampR(-k * z - b * vz, 0, 30000), v = s.vx - py * s.q, R = -N * clampR(v / 0.3, -1, 1) * (o.brk && x < 0 && x > -1 ? 0.35 * o.brk : 0.022); Fx += R; Fy += N; M += px * N - py * R; return N; };
    N1 = rad(AG.xm, -AG.cg, 42000, 4200); N2 = rad(AG.xn, -AG.cg, 15000, 1500); N3 = rad(AG.xs, AG.ys, 25000, 1500);
    s.vx += Fx / o.m * d; s.vy += Fy / o.m * d; s.q += M / AG.Iyy * d; s.q = clampR(s.q, -4, 4); s.pit += s.q * d; s.x += s.vx * d; s.h += s.vy * d;
  }
  if (N1 > 0 && !s.gnd) { if (!s.tTD || s.t - s.tTD > 3) { s.tTD = s.t; s.vTD = -s.vyL; s.gTD = s.vx; s.pTD = s.pit; } } s.vyL = s.vy; s.gnd = N1 > 0 ? 1 : 0; s.nose = N2 > 0 ? 1 : 0; s.tail = N3 > 0 ? 1 : s.tail || 0; s.st = Math.abs(s.B1); return s;
}
// Knüppel für eine gewünschte Lage: Grundstellung + Abweichung − Drehrate, die Grundstellung lernt nach
function lage(s, pd, dt) { const e = clampR(pd - s.pit, -0.3, 0.3); s.idel = clampR(s.idel + 0.35 * e * dt, -0.05, 0.32); return s.idel + 0.42 * e - 0.2 * s.q; }
// Lage für eine gewünschte Fahrt (m/s) im Gleiten oder Horizontalflug
const pitV = (s, P, v) => clampR(P.p0 + 0.028 * (s.V - v) + 0.045 * (s.dV || 0), -0.24, 0.33);
// Senkrechte Geschwindigkeit führen: Die Scheibe bekommt den Winkel, der bei dieser Fahrt trägt, dazu etwas mehr oder weniger für vz
const ATAB = new Map(); function aTab(at, m, V) { const k = [at.pa, at.oat, m].join(); let L = ATAB.get(k); if (!L) { L = []; for (let v = 8; v <= 36; v += 2) { const t = trim(at, m, v, 'level'); L.push(t ? t.al : 0.6); } ATAB.set(k, L); } const q = clampR((V - 8) / 2, 0, L.length - 1.001), i = Math.floor(q); return lerpR(L[i], L[i + 1], q - i); }
function trage(s, o, vz, mx) { const gam = Math.atan2(s.vy, Math.max(3, s.vx - (o.wx || 0))), Ad = Math.min(mx || 0.5, aTab(o.at, o.m, s.V) * (1 + clampR(0.34 * (vz - s.vy), -0.45, 0.75)) + gam); return clampR(s.pit + 2.2 * (Ad - s.A), -0.22, 0.32); }
const schub = (s, P, hz, dt) => { const e = clampR(0.55 * (hz - s.h), -2.5, 2.5) - s.vy; s.ithr = clampR(s.ithr + 0.05 * e * dt, 0, 1); return s.ithr + 0.16 * e; };

/* ---------- Flüge ---------- */
const CHAN = ['x', 'h', 'vx', 'vy', 'pit', 'q', 'om', 'rpm', 'vi', 'B1', 'T', 'H', 'Q', 'mu', 'lam', 'del', 'thr', 'Th', 'ne', 'g', 'V', 'al', 'A', 'gnd', 'nose', 'psi', 'rol', 'z'];
const FDEF = { kind: 'level', kt: 60, m: 450, pa: 0, oat: 15, wind: 0, h0: 500, act: 'ok', bank: 0, zt: 0 };
const ACTS = { takeoff: ['ok', 'flap', 'early'], land: ['ok', 'noflare', 'high', 'slow'], push: ['ok', 'hard', 'close'] };
const ihas = kt => kt * KTM;
function urteil(s) { const v = s.vTD * FPM; return v > 900 ? 'crash' : v > 420 ? 'hard' : 'ok'; }   // Lehrwerte
function startFlug(s, o, t, e) { const p = pitTrim(o.at, t, e.zt); Object.assign(s, { h: o.h0 * FTM, vx: t.Vh + (e.wx || 0), vy: t.vs, pit: p, del: t.A - p - t.B1, om: t.om, rpm: t.rpm, vi: t.vi, B1: t.B1, T: t.T, H: t.H, thr: t.Tm ? t.Th / t.Tm : 0, Th: t.Th, V: t.V, gnd: 0, nose: 0, A: t.A, g: 1, vyL: t.vs, ne: 0.27 + 0.73 * Math.sqrt(t.Tm ? clampR(t.Th / t.Tm, 0, 1) : 0) }); s.idel = s.del; s.ithr = s.thr; return p; }
function flight(o0) {
  const o = Object.assign({}, FDEF, o0), at = o.at = atmo(o.pa, o.oat), e = { at, m: o.m, wx: -o.wind * KTM, zt: o.zt }, dt = 1 / 60, SUB = 2, R = { o, at, T_: null, T: [], PH: [], dt: dt * SUB, M: {}, end: null }, es = Math.sqrt(at.sig); for (const c of CHAN) R['c_' + c] = [];
  const s = NEW(), M = R.M; let ph = 'fly', N = 0; const rec = () => { R.T.push(s.t); R.PH.push(ph); for (const c of CHAN) R['c_' + c].push(s[c] || 0); }, set = p => { ph = p; M[p] = s.t; };
  if (['level', 'glide', 'vert'].includes(o.kind)) return holdF(o, at, R, rec, s);
  const P = { p0: 0 }; let c = { del: 0, thr: 0 }, ende = null, v0 = 0, last = 0; const Vt = ihas(o.kt) / es, lv = v => trim(at, o.m, v, 'level'), gl = v => trim(at, o.m, v, 'glide');
  if (o.kind === 'takeoff') { s.del = 0; s.pit = 0; s.om = 0; ph = 'pre'; M.pre = 0; N = 60; }
  else { const t = o.kind === 'fail' ? gl(Vt) : lv(Vt); startFlug(s, o, t, e); P.p0 = s.pit; N = { land: 30 + o.h0 / 12, slow: 44, rpm: 16, push: 12, fail: 60 }[o.kind]; }
  if (o.kind === 'rpm') { s.om *= o.f || 1; s.rpm = s.om * RPM; }
  const V1 = ihas(o.kt) / es, hf = o.hF === undefined ? 11 : o.hF; R.tF = null;
  for (let i = 0; i < N * 60; i++) {
    if (i % SUB === 0) rec(); const t = s.t; s.dV = (s.dV || 0) * 0.92 + (s.V - v0) / dt * 0.08; if (i === 0) s.dV = 0; v0 = s.V;
    if (o.kind === 'takeoff') {
      const ziel = o.act === 'flap' ? 75 : o.pre === undefined ? LIM.pre : o.pre, vr = Math.hypot(s.vx); P.p0 = 0.02;
      if (ph === 'pre') { e.brk = 1; e.pre = s.rpm < ziel ? 520 : 0; c = { del: -0.02, thr: 0.12 }; if (s.rpm >= ziel - 0.5) { M.rel = t; e.pre = 0; set('roll'); } }
      else if (ph === 'roll') { e.brk = 0; c = { del: AG.dmax, thr: t - M.roll < 0.8 ? 0.12 : 1, rate: 0.4 }; if (s.pit > 0.12) { set('balance'); s.idel = s.del; } if (s.B1 > 9.5 * D2 && s.V > 3) { ende = 'flap'; } }
      else if (ph === 'balance') { c = { del: Math.max(lage(s, 0.15, dt), 5 * D2), thr: 1 }; if (!s.gnd && s.h > 0.25) set('accel'); }
      else if (ph === 'accel') { if (o.act === 'early') { const v = ihas(22.5); if (!P.e0) { P.e0 = 1; P.p0 = pitTrim(at, lv(ihas(30) / es) || lv(ihas(36) / es), 0) + 0.05; P.xe = 0; } P.xe = clampR(P.xe + 0.05 * (s.V - v) * dt, -0.15, 0.35); c = { del: lage(s, clampR(P.p0 + 0.03 * (s.V - v) + 0.05 * s.dV + P.xe - 0.02 * clampR(s.vy, -1, 2), 0, 0.6), dt), thr: 1 }; if (t - M.accel > 14) ende = 'early'; }
        else { c = { del: lage(s, trage(s, e, clampR(0.5 * (4 - s.h), -0.25, 0.8)), dt), thr: 1 }; if (s.V > ihas(54)) { set('climb'); P.pa = s.pit; } } }
      else if (ph === 'climb') { if (P.pc === undefined) P.pc = pitTrim(at, lv(ihas(56)), 0) + 0.1; P.p0 = lerpR(P.pa, P.pc, sst(0, 2.5, t - M.climb)); c = { del: lage(s, pitV(s, P, ihas(56)), dt), thr: 1 }; if (s.h > 60) ende = 'ok'; }
    } else if (o.kind === 'land') {
      if (ph === 'fly') { c = { del: lage(s, P.p0, dt), thr: schub(s, P, o.h0 * FTM, dt) }; if (t > 2.5) { e.off = true; R.tF = t; set('fail'); P.sp = o.act === 'slow' ? ihas(24) / es : ihas(o.kg || 52) / es; const g = gl(P.sp); P.p0 = pitTrim(at, g, 0); } }
      else if (ph === 'fail') { c = { del: s.idel - 0.2 * s.q, thr: 0 }; if (t - R.tF > 0.8) { if (o.act === 'ok' && s.h < 20 && s.V > 26) { set('flare'); M.hflare = s.h; P.sanft = 1; } else set('glide'); } }
      else if (ph === 'glide') { c = { del: lage(s, pitV(s, P, P.sp), dt), thr: 0 }; const hz = o.act === 'high' ? 16 : o.act === 'slow' ? 4 : hf; if (o.act !== 'noflare' && s.h < hz) { set('flare'); M.hflare = s.h; P.pf = s.pit; } }
      else if (ph === 'flare') { const hz = o.act === 'high' ? 10 : 0.3, vz = o.act === 'high' && s.h < 10.5 ? 0 : P.sanft ? -clampR(0.3 * (s.h - hz) + 0.2, 0.25, 3) : -clampR(0.5 * (s.h - hz) + 0.3, 0.3, 5); c = { del: lage(s, trage(s, e, vz, o.act === 'high' ? 0.45 : 0.36), dt), thr: 0 }; }
      if (s.gnd && s.tTD && ph !== 'down') { if (R.end === null) { R.end = urteil(s); R.tTD = s.tTD; R.vT = s.vTD * FPM; R.gT = s.gTD / KTM; } if (R.end === 'crash' || s.V < 14 || ph !== 'flare') set('down'); } if (ph === 'down') { c = { del: s.vx > 7 ? s.del - 0.4 * s.q * dt + 0.1 * (0.12 - s.pit) * dt : s.vx > 1.6 ? Math.min(AG.dmax, s.del + 0.25 * dt) : Math.max(-0.02, s.del - 0.5 * dt), thr: 0 }; e.brk = t - M.down > 0.7 ? 1 : 0; if (R.end === 'crash') ende = 'crash'; else if (Math.abs(s.vx) < 0.15 && t - M.down > 1.5) ende = R.end; }
    } else if (o.kind === 'slow') {
      if (t < 2) c = { del: lage(s, P.p0, dt), thr: schub(s, P, o.h0 * FTM, dt) };
      else if (ph === 'fly') set('back'); if (ph === 'back') { const k = t - M.back; P.pb = Math.min(0.36, P.p0 + 0.02 * k + 0.0016 * k * k); if (s.V < 9) P.pb = lerpR(P.pb, 0.16, sst(9, 4, s.V)); c = { del: lage(s, P.pb, dt), thr: 0 }; if (s.vx < 1.2 || k > 16) set('vert'); }
      else if (ph === 'vert') { c = { del: lage(s, clampR(0.05 + 0.06 * s.vx, -0.1, 0.3), dt), thr: 0 }; if (t - M.vert > 7) { set('dive'); P.p0 = pitTrim(at, gl(ihas(45)), 0); } }
      else if (ph === 'dive') { const k = t - M.dive; c = { del: lage(s, s.vx < 15 && k < 7 ? -0.42 * sst(0, 1, k) : pitV(s, P, ihas(45)), dt), thr: 0 }; if (k > 9) { set('level'); P.p1 = lv(ihas(55)); P.p0 = pitTrim(at, P.p1, 0); P.h = s.h; s.ithr = 0.6; } }
      else if (ph === 'level') { P.h = Math.min(P.h, s.h); c = { del: lage(s, pitV(s, P, ihas(55)), dt), thr: schub(s, P, P.h - 3, dt) }; }
    } else if (o.kind === 'rpm') { c = { del: lage(s, P.p0 + clampR(-0.012 * s.vy, -0.05, 0.05), dt), thr: s.ithr }; }
    else if (o.kind === 'push') {
      if (!M.push) { c = { del: lage(s, P.p0, dt), thr: schub(s, P, o.h0 * FTM, dt) }; if (t > 2.5) { set('push'); P.d0 = s.del; P.p = P.p0; } }
      else { const k = t - M.push, gr = o.act === 'ok' ? 0.035 : 0.16, len = o.act === 'ok' ? 0.9 : 1.25; if (k < len) c = { del: P.d0 - gr * sst(0, 0.25, k), thr: s.ithr, rate: 1.6 }; else { if (ph === 'push') { set('back'); s.idel = P.d0; } const z = k - len; c = o.act === 'close' ? { del: z < 1.6 ? P.d0 - 0.01 - 0.12 * s.q : lage(s, lerpR(s.pit, P.pg === undefined ? (P.pg = pitTrim(at, gl(ihas(55)), 0)) : P.pg, 0.35), dt), thr: 0, rate: 0.6 } : { del: lage(s, o.act === 'ok' ? P.p0 : P.p0 + 0.04, dt), thr: s.ithr, rate: 0.9 }; } }
      if (Math.abs(s.B1) > 10.5 * D2 || s.pit < -65 * D2 || (s.rpm < 150 && s.g < 0.3)) ende = 'strike'; else if (t > 11) ende = 'ok';
    }
    step(s, c, e, dt); if (!isFinite(s.x + s.h + s.om + s.pit)) { ende = 'nan'; } if (s.h < -1.5) ende = 'crash'; if (ende) { R.end = R.end || ende; if (ende === 'crash' || ende === 'strike' || ende === 'flap') R.end = ende; rec(); break; }
  }
  if (!R.end) R.end = 'ok'; return fertig(R, s);
}
function fertig(R, s) { for (const c of CHAN) { if (c === 'T') R.Tr = R.c_T; else R[c] = R['c_' + c]; delete R['c_' + c]; } R.n = R.T.length; R.tEnd = R.T[R.n - 1]; if (s) { R.vTD = R.vT === undefined ? s.vTD * FPM : R.vT; R.gTD = R.gT === undefined ? s.gTD / KTM : R.gT; } R.rMin = Math.min(...R.rpm); R.gMin = Math.min(...R.g); return R; }
/* Beharrungszustand: Horizontalflug, Gleiten oder senkrechtes Sinken, auch in der Kurve */
function holdF(o, at, R, rec, s) {
  const u = o.kt * KTM / Math.sqrt(at.sig), nz = o.bank ? 1 / Math.cos(o.bank * D2) : 1, t = o.kind === 'vert' ? vert(at, o.m) : trim(at, o.m, u, o.kind, nz); R.tr = t; if (!t) { R.none = true; R.end = 'ok'; rec(); rec(); return fertig(R); }
  const p = o.kind === 'vert' ? 0.0 : pitTrim(at, t, o.zt), w = t.vs * nz, om = o.bank ? G * Math.tan(o.bank * D2) / Math.max(8, u) : 0; Object.assign(s, { h: o.h0 * FTM, pit: p, om: t.om, rpm: t.rpm, vi: t.vi, B1: t.B1, T: t.T, H: t.H, mu: t.mu, lam: t.lam, del: clampR((o.kind === 'vert' ? 0 : t.A) - p - t.B1, AG.dmin, AG.dmax), thr: t.Tm ? clampR(t.Th / t.Tm, 0, 1) : 0, Th: t.Th, V: t.V, al: p + t.gl, A: t.A, g: nz, gnd: 0, nose: 0, rol: o.bank * D2, psi: 0, z: 0 }); s.ne = 0.27 + 0.73 * Math.sqrt(s.thr);
  const dt = R.dt, T1 = w < -0.05 ? Math.min(40, (s.h - 25) / -w) : 40; for (let i = 0; i * dt <= T1; i++) { s.vx = t.Vh * Math.cos(s.psi) - o.wind * KTM; s.vz = t.Vh * Math.sin(s.psi); s.vy = w; rec(); s.t += dt; s.psi += om * dt; s.x += s.vx * dt; s.z += s.vz * dt; s.h += w * dt; } R.end = 'ok'; return fertig(R);
}
function stateAt(R, t) { const q = clampR(t / R.dt, 0, R.n - 1), i = Math.max(0, Math.min(R.n - 2, Math.floor(q))), f = Math.min(1, q - i), o = { ph: R.PH[Math.max(0, Math.min(R.n - 1, Math.round(q)))] }; for (const c of CHAN) { const a = c === 'T' ? R.Tr : R[c]; o[c] = R.n < 2 ? a[0] : a[i] + (a[i + 1] - a[i]) * f; } return o; }
if (typeof module !== 'undefined') module.exports = { AG, LIM, atmo, rotor, rotorEq, trim, vert, sect, thrMax, pitTrim, flight, stateAt, step, NEW, lage, D2, KTM, FTM, FPM, RPM, G };
