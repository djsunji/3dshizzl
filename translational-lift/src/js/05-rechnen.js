// Rechenkern ohne Bild (auch mit node prüfbar): Rotor im Vorwärtsflug, Blatt für Blatt gerechnet, dazu Anfahren und Anflug in der Zeit.
// Winkel: psi = Azimut in Drehrichtung ab dem Heck (90° = vorlaufende Seite). beta: Blatt nach oben +. theta: Einstellwinkel.
// Rumpf: x nach vorn, z nach rechts; A und B = Neigung der Rotorebene gegen die Nabe (A + : vorn hoch, B + : rechts hoch); pit Nase hoch +, rol nach rechts +.
const G = 9.81, RHO0 = 1.225, KTM = 0.514444, FTM = 0.3048, FPM = 196.85, HPW = 745.7, RAD = Math.PI / 180, ACL = 5.7;
const clampR = (x, a, b) => Math.min(b, Math.max(a, x)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// N Blätter, R Radius, c Tiefe, om Drehzahl (rad/s), m Masse, I Trägheit eines Blatts, mb Blattmasse, e gleichwertiger Schlaggelenkabstand, dir +1 gegen den Uhrzeigersinn, tw Verwindung (rad je Radius),
// h Nabe über dem Schwerpunkt, Ix/Iy Rumpf, f Widerstandsfläche (m²), cd Profilwiderstand, stop Durchhang (°), nz Schwenken (hier nicht gebraucht), z0 Nabe über dem Boden auf den Kufen
// Masse, Radius, Tiefe und Drehzahl stehen im Flughandbuch und in der Musterzulassung; I, e, tw, h, Ix, Iy, f, cd sind Lehrwerte.
const HD = {
  r44: { id: 'r44', n: 'Robinson R44', k: 'R44', N: 2, R: 5.03, c: 0.254, om: 42.7, m: 1088, I: 200, mb: 23, e: 0, nz: 0, dir: 1, tw: -6 * RAD, h: 1.85, Ix: 420, Iy: 1500, f: 0.95, cd: 0.0105, stop: 1.4, z0: 3.15 },
  h125: { id: 'h125', n: 'Airbus H125', k: 'H125', N: 3, R: 5.345, c: 0.35, om: 40.8, m: 2100, I: 320, mb: 34, e: 0.052, nz: 0.62, dir: -1, tw: -9 * RAD, h: 1.75, Ix: 1100, Iy: 4000, f: 1.0, cd: 0.0105, stop: 2.4, z0: 3.14 },
};
const area = H => Math.PI * H.R * H.R, nu2 = H => 1 + 1.5 * H.e / (1 - H.e);
/* ---------- Durchfluss ---------- */
// Mittlere induzierte Geschwindigkeit nach Glauert (m/s): T Schub, Vx in der Scheibe, Vz durch die Scheibe (von oben +), ige Faktor der Bodennähe
function vind(H, T, Vx, Vz, ige) { const q = Math.max(0, T) / (2 * RHO0 * area(H)); let v = Math.sqrt(q); for (let i = 0; i < 9; i++) { const w = Vz + v, h = Math.max(0.3, Math.hypot(Vx, w)), f = v * h - q; v = Math.max(0, v - f / Math.max(0.3, h + v * w / h)); } return v * (ige === undefined ? 1 : ige); }
// Bodeneffekt (Cheeseman und Bennett), klingt mit der Fahrt aus. z = Rotor über Boden
const igeF = (H, z, V) => { const q = H.R / (4 * Math.max(z, H.R * 0.45)); return 1 - q * q * 1.15 / (1 + Math.pow((V || 0) / 7.5, 2)); };
// Ungleicher Abwind (Drees): Anteil kx nach hinten mehr, ky seitlich. mu, lam = Fahrt und Durchfluss durch die Blattspitzengeschwindigkeit
function drees(mu, lam) { const ch = Math.atan2(mu, Math.max(1e-5, lam)), s = Math.sin(ch); return { kx: s < 1e-3 ? 0 : 4 / 3 * (1 - Math.cos(ch) - 1.8 * mu * mu) / s, ky: -2 * mu, chi: ch }; }
/* ---------- Blattschnitt ---------- */
const STALL = 13 * RAD;
function clOf(a) { const s = Math.sign(a), b = Math.abs(a); return s * (b < STALL ? ACL * b : Math.max(0.55, ACL * STALL - 4.2 * (b - STALL))); }
/* c: Zustand aus rotor(). r = Anteil am Radius, p = Azimut. Liefert Luft und Kräfte an dieser Stelle */
function schnitt(c, r, p) {
  const s = Math.sin(p), q = Math.cos(p), H = c.H, b = c.b0 + c.bc * q + c.bs * s, db = -c.bc * s + c.bs * q, UT = c.vt * (r + c.mu * s), vi = c.vi * (1 + (c.kx * q + c.ky * s) * r), fl = c.vt * r * db, UP = c.Vz + vi + fl + c.vt * c.mu * b * q, th = c.th0 + H.tw * (r - 0.75) + c.tc * q + c.ts * s;
  const rev = UT < 0, ph = Math.atan2(UP, Math.abs(UT)), a = rev ? 0 : th - ph, tip = 1 - 0.75 * sst(0.94, 1.0, r), cut = r < 0.12 ? 0 : 1, qd = 0.5 * RHO0 * H.c * UT * UT * tip * cut, L = rev ? -qd * clOf(th + ph) * 0.8 : qd * clOf(a);
  return { UT, UP, vi, fl, th, ph, a, L, rev, b, db };
}
const NRAD = 14, NPSI = 24, _RR = [...Array(NRAD)].map((_, i) => 0.12 + 0.88 * (i + 0.5) / NRAD);
/* Kräfte über Radius und Umlauf summiert: T Schub, Mc/Ms/M0 = Blattmoment um das Schlaggelenk (Mittel, Kosinus, Sinus), roll = Rollmoment der Luftkräfte (rechts +) */
function summe(c) {
  const H = c.H, dr = 0.88 / NRAD * H.R; let T = 0, M0 = 0, Mc = 0, Ms = 0; for (let j = 0; j < NPSI; j++) { const p = j / NPSI * 2 * Math.PI; let F = 0, M = 0; for (const r of _RR) { const L = schnitt(c, r, p).L * dr; F += L; M += L * r * H.R; } T += F; M0 += M; Mc += 2 * M * Math.cos(p); Ms += 2 * M * Math.sin(p); }
  return { T: T / NPSI * H.N, M0: M0 / NPSI, Mc: Mc / NPSI, Ms: Ms / NPSI };
}
/* Eingeschwungener Rotor. o: { m Masse, kt Fahrt, mode: 'none' (Blätter starr, Cyclic Mitte), 'free' (Blätter schlagen, Cyclic Mitte), 'trim' (Cyclic hält die Scheibe bei A, B),
   A, B (Neigung gegen die Nabe, rad), coll (fester Einstellwinkel statt festem Schub), z Rotor über Boden, uni (gleichmässiger Abwind), g Lastvielfaches } */
function rotor(H, o) {
  const V = Math.max(0, o.kt) * KTM, W = (o.m || H.m) * G * (o.g || 1), vt = H.om * H.R, al = o.mode === 'trim' ? 0.5 * RHO0 * V * V * H.f / W : 0, w1 = H.I * H.om * H.om, v2 = nu2(H), Wb = H.mb * G * H.R * 0.5, ige = o.z ? igeF(H, o.z, V) : 1;
  const c = { H, V, vt, mu: V / vt, W, al, tc: 0, ts: 0, b0: 0.05, bc: 0, bs: 0, th0: o.coll || 0.15, mode: o.mode }; if (o.mode === 'trim') { c.bc = -(o.A || 0); c.bs = H.dir * (o.B || 0); }
  let T = W; const inf = () => { const vz0 = V * al; c.vi = vind(H, T, V, vz0, ige); c.Vz = vz0; const d = drees(c.mu, (vz0 + c.vi) / vt); c.kx = o.uni ? 0 : d.kx; c.ky = o.uni ? 0 : d.ky; c.chi = d.chi; };
  const X = o.mode === 'none' ? [] : o.mode === 'free' ? ['bc', 'bs'] : ['tc', 'ts'], U = o.coll === undefined ? ['th0', ...X] : X;
  const res = () => { const s = summe(c); c.b0 = clampR((s.M0 - Wb) / (w1 * v2), -0.03, 0.25); c.S = s; const r = []; if (o.coll === undefined) r.push((s.T - T) / T); if (X.length) r.push((s.Mc - w1 * (v2 - 1) * c.bc) / 4e3, (s.Ms - w1 * (v2 - 1) * c.bs) / 4e3); return r; };
  inf(); res();
  for (let it = 0; it < 26; it++) {
    if (o.coll !== undefined) { T = lerpR(T, c.S.T, 0.5); inf(); } const r0 = res(), n = U.length; if (Math.max(...r0.map(Math.abs), 0) < 2e-5 && it > (o.coll === undefined ? 3 : 14)) break; if (!n) continue; const J = [];
    for (let k = 0; k < n; k++) { const u = U[k], x = c[u], b = c.b0; c[u] = x + 1e-3; const r1 = res(); c[u] = x; c.b0 = b; J.push(r1.map((v, i) => (v - r0[i]) / 1e-3)); }
    const M = r0.map((v, i) => [...J.map(q => q[i]), -v]); for (let i = 0; i < n; i++) { let pi = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[pi][i])) pi = j;[M[i], M[pi]] = [M[pi], M[i]]; for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k]; } }
    for (let i = 0; i < n; i++) c[U[i]] += clampR(M[i][n] / M[i][i], -0.06, 0.06);
  }
  res(); c.T = c.S.T; c.A = -c.bc; c.B = H.dir * c.bs; c.roll = -H.dir * H.N / 2 * c.S.Ms; c.uKt = o.kt; return c;
}
// Reverse-Flow-Gebiet: Kreis mit Durchmesser mu·R auf der rücklaufenden Seite
const revR = c => c.mu * c.H.R;
/* ---------- Leistung (W) ---------- */
function power(H, m, kt, z, vc) {
  const V = kt * KTM, W = m * G, al = 0.5 * RHO0 * V * V * H.f / W, vi = vind(H, W, V, V * al + (vc || 0), z ? igeF(H, z, V) : 1), vt = H.om * H.R, sig = H.N * H.c / (Math.PI * H.R), mu = V / vt;
  const ind = 1.15 * W * vi, pro = sig * H.cd / 8 * (1 + 4.65 * mu * mu) * RHO0 * area(H) * vt ** 3, par = 0.5 * RHO0 * V ** 3 * H.f, st = W * (vc || 0), rot = ind + pro + par + st; return { ind, pro, par, tot: rot * 1.1, vi };
}
/* ---------- Anfahren und Anflug: Zustand x, h, z (Meter), u, w, v (m/s), pit, rol ---------- */
let TAB = null;
// Neigung der Scheibe bei ruhigem Cyclic über der Fahrt (aus rotor()), einmal gerechnet
function tab() { if (TAB) return TAB; const H = HD.r44, A = [], B = []; for (let k = 0; k <= 24; k++) { const c = rotor(H, { kt: k * 4, mode: 'free' }); A.push(c.A); B.push(c.B); } const f = Q => kt => { const x = clampR(kt / 4, 0, 23.999), i = Math.floor(x); return lerpR(Q[i], Q[i + 1], x - i); }; return (TAB = { A: f(A), B: f(B) }); }
// Schub bei gegebenem Einstellwinkel (Blattelement, gleichmässiger Durchfluss)
function schub(H, th, V, Vz, z, T) { const vt = H.om * H.R, sig = H.N * H.c / (Math.PI * H.R), mu = V / vt, ige = igeF(H, z, V), q = RHO0 * area(H) * vt * vt, n = T ? 8 : 24; if (!T) T = H.m * G; for (let i = 0; i < n; i++) { const lam = (Vz + vind(H, T, V, Vz, ige)) / vt; T = lerpR(T, Math.max(0, sig * ACL / 2 * (th / 3 * (1 + 1.5 * mu * mu) - lam / 2) * q), 0.4); } return T; }
// Umkehrung: Einstellwinkel für einen verlangten Schub
function collFor(H, T, V, Vz, z) { const vt = H.om * H.R, sig = H.N * H.c / (Math.PI * H.R), mu = V / vt, lam = (Vz + vind(H, T, V, Vz, igeF(H, z, V))) / vt; return 3 / (1 + 1.5 * mu * mu) * (2 * T / (RHO0 * area(H) * vt * vt) / (sig * ACL) + lam / 2); }
const PMAX = 245 * HPW;                                                                // Startleistung der R44 II
const ETL0 = 16, ETL1 = 24;                                                            // FAA: zwischen 16 und 24 kt
/* o.kind 'take' oder 'land'; o.pil:
     take: 'ok' (Steuer führen mit), 'coll' (Kollektiv bleibt stehen, Cyclic führt), 'fixed' (nach dem Anfahren bleiben beide Steuer stehen)
     land: 'ok' (Kollektiv kommt rechtzeitig), 'late' (Kollektiv bleibt stehen, bis es sinkt)
   o.wind: Gegenwind in kt (Rückenwind negativ), o.m Masse */
const FCH = ['x', 'z', 'h', 'u', 'w', 'v', 'pit', 'rol', 'ias', 'coll', 'cx', 'cy', 'vi', 'P', 'gz', 'A', 'B'];
function flight(o) {
  const H = Object.assign({}, HD.r44, { m: o.m || HD.r44.m }), Tb = tab(), W = H.m * G, wd = (o.wind || 0) * KTM, land = o.kind === 'land', dt = 1 / 60, R = { o, dt, T: [], M: {}, end: null }, kap = 16 / (RHO0 * ACL * H.c * H.R ** 4 / H.I) / H.om; for (const k of FCH) R[k] = [];
  const s = { x: land ? -430 : 0, z: 0, h: land ? 46 : 1.1, u: land ? 27 - wd : 0, w: 0, v: 0, pit: 0, rol: 0, q: 0, p: 0 }; let ci = 0, cx = 0, cy = 0, coll = 0, hold = null, i = 0; const tm = land ? 38 : o.pil === 'fixed' ? 20 : 19;
  const V0 = s.u + wd; coll = collFor(H, W, Math.abs(V0), 0, s.h + H.z0); { const al = 0.5 * RHO0 * V0 * V0 * H.f / W; s.pit = -al; }
  let T = W, hart = 0;
  for (let t = 0; t <= tm && !hart; t += dt, i++) {
    const ua = s.u + wd, V = Math.abs(ua), k = V / KTM, sg = ua < 0 ? -1 : 1, zr = s.h + H.z0;
    // Neigung der Scheibe gegen die Nabe: Cyclic (cx vorn +, cy rechts +), Rückneigung und Querkippen aus der Fahrt, Drehdämpfung
    const A = -cx + sg * Tb.A(k) * T / W - kap * s.q, B = -cy + Tb.B(k) * T / W * (ua < 0 ? 0.6 : 1) + kap * s.p * 1;
    // Wunsch des Piloten
    let pw = 0, rw = 0, vw = 0; const D = 0.5 * RHO0 * V * ua * H.f / W;
    if (!land) { pw = t < 1.5 ? 0 : k < 45 ? -8.5 * RAD * sst(1.5, 3.2, t) : lerpR(-8.5 * RAD, -2.2 * RAD, sst(45, 60, k)); if (o.pil === 'fixed') pw = -5.5 * RAD * sst(1.5, 3, t); vw = t < 1.5 ? 0 : s.h < 2 && k < 14 ? clampR((1.0 - s.h) * 0.9, -0.4, 0.4) : 3.2 * sst(14, 45, k); }
    else { const dist = -s.x, a = 0.85, uw = dist > 12 ? Math.min(27 - wd, Math.sqrt(2 * a * (dist - 5.5))) : 0.3 * dist, br = dist > 12 && uw < 27 - wd - 0.01, hw = 1.2 + 44.8 * Math.pow(clampR(dist / 430, 0, 1), 1.15); pw = clampR((s.u - uw) * 0.13 + (br ? a / G : 0) - D, -6 * RAD, 12 * RAD); vw = clampR((hw - s.h) * 0.7 - Math.max(0, s.u) * (dist > 0 ? 44.8 * 1.15 / 430 * Math.pow(clampR(dist / 430, 0.001, 1), 0.15) : 0), -4, 1.2); }
    if (o.pil === 'fixed' && !land && hold === null && k > 9) hold = { cx, cy, coll, t };
    const lz = -0.05 * s.z - 0.16 * s.v; rw = clampR(lz, -0.12, 0.12);
    if (!hold) { const ncx = -(-(sg * Tb.A(k) * T / W)) - (pw - s.pit) * 0.45 + s.q * 0.22, ncy = Tb.B(k) * T / W + (rw - s.rol) * 0.4 - s.p * 0.16; const la = Math.min(1, dt * 9); cx += (clampR(ncx, -0.24, 0.24) - cx) * la; cy += (clampR(ncy, -0.2, 0.2) - cy) * la; }
    else { if (R.M.hold === undefined) R.M.hold = t; }
    // Kollektiv
    if (!hold) {
      let fest = (!land && o.pil === 'coll' && t > 1.5) || (land && o.pil === 'late' && k < 25 && !R.M.pull); if (land && o.pil === 'late' && k < 25 && !R.M.stop) R.M.stop = t; if (land && o.pil === 'late' && R.M.stop && !R.M.pull && s.h < 0.9) R.M.pull = t;
      if (!fest) { const Tw = W * (1 + clampR((vw - s.w) * 0.9, -2.6, 2.6) / G) / Math.max(0.8, Math.cos(s.pit) * Math.cos(s.rol)); let c1 = collFor(H, Tw, V, ua * -Math.sin(s.pit) + s.w, zr); const P = power(H, H.m, k, zr, s.w); if (P.tot > PMAX) c1 = Math.min(c1, coll); coll += clampR(c1 - coll, -0.12 * dt * (R.M.pull ? 0.55 : 1), 0.12 * dt * (R.M.pull ? 0.45 : 1)); }
    }
    const tp = s.pit + A, tr = s.rol - B, Vz = -ua * Math.sin(tp) + s.w * Math.cos(tp); T += (schub(H, coll, V, Vz, zr, Math.max(500, T)) - T) * Math.min(1, dt * 12); const vi = vind(H, T, V, Vz, igeF(H, zr, V));
    // Bewegung: Schub steht senkrecht auf der Scheibe
    const ax = -T * Math.sin(tp) / H.m - 0.5 * RHO0 * V * ua * H.f / H.m, az = T * Math.sin(tr) / H.m - 0.35 * s.v, ay = T * Math.cos(tp) * Math.cos(tr) / H.m - G - 0.12 * s.w; s.u += ax * dt; s.v += az * dt; s.w += ay * dt; s.x += s.u * dt; s.z += s.v * dt; s.h += s.w * dt;
    s.q += (T * H.h * Math.sin(A) / H.Iy - 0.45 * s.q) * dt; s.p += (-T * H.h * Math.sin(B) / H.Ix - 0.45 * s.p) * dt; s.pit += s.q * dt; s.rol += s.p * dt;
    if (s.h < 0) { if (s.w < -1.6) { hart = -s.w; } s.h = 0; if (s.w < 0) { R.vTD = Math.max(R.vTD || 0, -s.w); s.w = 0; } }
    const M = R.M; if (!land) { if (t > 1.5 && M.go === undefined) M.go = 1.5; if (k > 11 && M.tr === undefined) M.tr = t; if (k > ETL0 && M.e0 === undefined) M.e0 = t; if (k > ETL1 && M.e1 === undefined) M.e1 = t; } else { if (k < ETL1 && M.e1 === undefined) M.e1 = t; if (k < ETL0 && M.e0 === undefined) M.e0 = t; }
    const Pz = power(H, T / G, k, zr, s.w).tot; R.T.push(t); const val = { x: s.x, z: s.z, h: s.h, u: s.u, w: s.w, v: s.v, pit: s.pit, rol: s.rol, ias: k, coll, cx, cy, vi, P: Pz, gz: T / W, A, B }; for (const c of FCH) R[c].push(val[c]);
    if (Math.abs(s.rol) > 24 * RAD || Math.abs(s.pit) > 34 * RAD) { R.end = 'upset'; break; }
  }
  R.n = R.T.length; R.tEnd = R.T[R.n - 1]; if (hart) { R.end = 'hard'; R.vTD = hart; } if (!R.end) R.end = 'ok'; return R;
}
function stateAt(R, t) { const x = clampR(t / R.dt, 0, R.n - 1), i = Math.min(R.n - 1, Math.floor(x)), j = Math.min(R.n - 1, i + 1), f = x - i, o = {}; for (const c of FCH) o[c] = lerpR(R[c][i], R[c][j], f); return o; }
if (typeof module !== 'undefined') module.exports = { HD, RAD, KTM, FTM, FPM, HPW, G, STALL, ETL0, ETL1, PMAX, nu2, area, vind, igeF, drees, clOf, schnitt, summe, rotor, revR, power, tab, schub, collFor, flight, stateAt, FCH };
