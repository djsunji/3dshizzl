// Rechenkern ohne Bild (auch mit node prüfbar, siehe pruefen.js): ein Hubschrauber in sechs Freiheitsgraden im schnellen Vorwärtsflug, dem kurz die Last vom Rotor genommen wird.
// Kern ist die Rotorebene: sie folgt dem Cyclic und hinkt jeder Drehung des Rumpfs nach (Zeitkonstante tau). Ein halbstarrer Rotor bewegt den Rumpf nur über
// Schub x Hebelarm x Neigung. Ohne Schub bleibt nur, was am Heck zieht: Heckrotor über dem Schwerpunkt und beim alten Leitwerk der Abtrieb auf der rechten Seite.
// Wegrollen, Wirkungslosigkeit des Knüppels, Wippwinkel und Mastberührung entstehen aus diesen Gleichungen, sie werden nicht vorgegeben.
// Achsen: x vorn, y rechts, h oben; th > 0 Nase hoch, ph > 0 rechts geneigt, ps > 0 nach rechts gedreht; a > 0 Rotorebene nach hinten, b > 0 nach rechts (gegen den Mast, rad).
// Steuer in Grad an der Taumelscheibe: sb Cyclic vorn, sa Cyclic rechts (Abweichung von der Trimmlage), th0 Blatthebel.
const G = 9.81, KTM = 0.514444, FTM = 0.3048, D2 = Math.PI / 180, RHO = 1.19;
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// Wippwinkel: Berührung des Gummianschlags und Metall auf Mast, gemessen am R66 (University of Maryland, 2018); BOOM: Blatt am Heckausleger, wenn die Ebene nach hinten kippt (Lehrwert)
const ST1 = 7.4, ST2 = 15.1, BOOM = 13;
const ART = {
  // htr und yst sind Lehrwerte, etwas grösser als am Modell gemessen (0.6 m und 0.46 m), damit das Rollen so rasch wird wie in den Unfalldaten
  // cg: Schwerpunkt über den Kufen, hub: Nabe; I: Trägheiten; hz, ht: Heckrotor und Leitwerk gegen den Schwerpunkt; K: Federmoment der Nabe je rad (halbstarr 0)
  r44: { n: 'R44', R: 5.03, Om: 42.7, sig: 0.0322, cg: 1.35, hub: 3.15, Ix: 380, Iy: 1500, Iz: 1350, f: 0.85, tau: 0.065, K: 0, htr: 1.0, ltr: 6.05, fin: 0.45, Sst: 0.43, yst: 0.62, xst: 5.9, cst: 0.45, fus: 0.62, nv: 5, nr: 45, m: 998, m0: 750, m1: 1134, vne: 130, la: 8.5, lb: 17 },
  h145: { n: 'H145', R: 5.4, Om: 40.2, sig: 0.0766, cg: 1.75, hub: 3.33, Ix: 3600, Iy: 12500, Iz: 10500, f: 1.6, tau: 0.05, K: 105000, htr: 0.75, ltr: 6.7, fin: 0.5, Sst: 0.9, yst: 0, xst: 5.4, cst: 0.3, fus: 1.4, nv: 22, nr: 260, m: 3500, m0: 2600, m1: 3800, vne: 140, la: 7, lb: 12 },
};
const DEF = { heli: 'r44', kind: 'push', kt: 100, mass: 0, stab: 'old', amp: 6, react: 'none', delay: 0.5, h0: 450, T: 9, rot: 1 };
const T0 = 2;   // Beginn der Störung (s)
/* Kräfte und Momente am Hubschrauber. s: Zustand, c: { sb, sa } in Grad, e: Festwerte des Flugs */
function matR(ph, th, ps) { const cf = Math.cos(ph), sf = Math.sin(ph), ct = Math.cos(th), st = Math.sin(th), cp = Math.cos(ps), sp = Math.sin(ps); return [ct * cp, sf * st * cp - cf * sp, cf * st * cp + sf * sp, ct * sp, sf * st * sp + cf * cp, cf * st * sp - sf * cp, -st, sf * ct, cf * ct]; }   // Rumpf (x vorn, y rechts, z unten) nach Welt (x, y, unten)
function kraft(s, c, e, w, out) {
  const A = e.A, M = matR(s.ph, s.th, s.ps), wx = s.vx, wy = s.vy, wz = -(s.vh - w);   // Luftgeschwindigkeit in der Welt, z nach unten
  const u = M[0] * wx + M[3] * wy + M[6] * wz, v = M[1] * wx + M[4] * wy + M[7] * wz, q = M[2] * wx + M[5] * wy + M[8] * wz, tip = A.Om * A.R, ar = Math.PI * A.R * A.R;
  const nx = -Math.sin(s.a), ny = Math.sin(s.b), nz = -Math.sqrt(Math.max(0.2, 1 - nx * nx - ny * ny));   // Achse der Rotorebene im Rumpf
  const mu = Math.hypot(u, v) / tip, vn = u * nx + v * ny + q * nz, lam = (vn + s.vi) / tip, k = RHO * ar * tip * tip;
  let ct = A.sig * 5.7 / 2 * (e.th0 / 3 * (1 + 1.5 * mu * mu) - lam / 2), cm = A.sig * 0.155; ct = cm * Math.tanh(ct / cm);   // Abriss begrenzt den Schub
  const T = k * ct, vz = T / (2 * RHO * ar * Math.max(3, Math.hypot(u, v, vn + s.vi)));
  const V2 = u * u + v * v + q * q, V = Math.sqrt(V2), qd = 0.5 * RHO, al = Math.atan2(q, Math.max(5, u)), P = k * tip * (A.sig * 0.0095 / 8 * (1 + 4.65 * mu * mu)) + T * (vn + s.vi), Q = Math.max(0, P / A.Om);   // Freilauf: der Motor kann nur ziehen
  // Leitwerk: Abtrieb (positiv nach unten); altes nur rechts, neues beidseits
  const dn = qd * V2 * A.Sst * clampR(A.cst - 1.6 * (al - e.al0) + 0.0, -0.4, 0.9), yst = e.stab === 'old' ? A.yst : 0;
  const h = A.hub - A.cg, bs = Math.hypot(s.a, s.b) / D2, Ks = A.K ? 0 : 600 * clampR((bs - ST1) / Math.max(bs, 1), 0, 1), K = A.K + Ks, d = e.rot;
  const X = T * nx - qd * V * u * A.f, Y = T * ny - qd * V * v * 2.2 + e.Ttr * d, Z = T * nz - qd * V * q * 1.4 + dn;
  const Lmr = T * h * Math.sin(s.b) + K * s.b, Ltr = e.Ttr * A.htr * d, Lst = dn * yst, Mm = T * h * Math.sin(s.a) + K * s.a;
  const L = Lmr + Ltr + Lst - A.Ix * 0.12 * s.p - qd * V * v * 0.25, m = Mm + dn * A.xst - qd * V2 * A.fus + e.M0 - qd * V * A.Sst * 3.2 * A.xst * A.xst * s.q * 0.55, N = (Q - e.Ttr * A.ltr - e.fin * V2) * d + qd * V * (v * A.nv - s.r * A.nr);
  out = out || {}; out.X = (M[0] * X + M[1] * Y + M[2] * Z) / e.m; out.Y = (M[3] * X + M[4] * Y + M[5] * Z) / e.m; out.H = -(M[6] * X + M[7] * Y + M[8] * Z) / e.m - G; out.L = L; out.M = m; out.N = N; out.T = T; out.Q = Q; out.vz = vz; out.Lmr = Lmr; out.Ltr = Ltr; out.Lst = Lst; out.n = -Z / (e.m * G); out.ny = Y / (e.m * G); out.V = V; out.mu = mu; out.lam = lam;
  // Lage, der die Rotorebene zustrebt: Fahrtwind hebt sie vorn an, der Cyclic neigt sie
  const fb = u >= 0 ? mu * (8 / 3 * e.th0 - 2 * lam) : 0; out.as = fb - (e.sb0 + c.sb) * D2; out.bs = (e.sa0 + c.sa) * D2 * 1; return out;
}
// Trimm: Geradeausflug, Hebel, Cyclic, Lage und Heckrotor so, dass sich alles aufhebt
const TRIMM = new Map();
function trimm(o) {
  const A = ART[o.heli], m = o.mass || A.m, V = o.kt * KTM, key = [o.heli, m, o.kt, o.stab, o.rot].join(); if (TRIMM.has(key)) return TRIMM.get(key);
  const e = { A, m, stab: o.stab, rot: o.rot, th0: 0.16, sb0: 0, sa0: 0, Ttr: 200, M0: 0, al0: 0, V2: Math.max(100, V * V), fin: 0 }, s = { ph: 0, th: 0, ps: 0, vx: V, vy: 0, vh: 0, vi: 2, a: 0, b: 0, p: 0, q: 0, r: 0 }, c = { sb: 0, sa: 0 }, f = {};
  // Unbekannte: th, ph, th0, a, b
  const X = [0, 0, 0.16, 0, 0], set = () => { s.th = X[0]; s.ph = X[1]; e.th0 = X[2]; s.a = X[3]; s.b = X[4]; e.al0 = X[0]; }, res = () => { set(); for (let i = 0; i < 25; i++) { kraft(s, c, e, 0, f); s.vi += (f.vz - s.vi) * 0.6; } const Q = f.Q; e.Ttr = (1 - A.fin * clampR(V / 50, 0, 1)) * Q / A.ltr; e.fin = (Q - e.Ttr * A.ltr) / Math.max(1, V * V); kraft(s, c, e, 0, f); return [f.X, f.Y, f.H, f.M / 3000, f.L / 1000]; };
  for (let it = 0; it < 40; it++) { const r0 = res(), J = [], n = 5; if (Math.max(...r0.map(Math.abs)) < 1e-8) break; for (let j = 0; j < n; j++) { const x = X[j]; X[j] = x + 1e-5; const r = res(); X[j] = x; J.push(r.map((v, i) => (v - r0[i]) / 1e-5)); }
    const a = r0.map((v, i) => [...J.map(c => c[i]), -v]); for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(a[k][i]) > Math.abs(a[p][i])) p = k; [a[i], a[p]] = [a[p], a[i]]; for (let k = 0; k < n; k++) if (k !== i) { const q = a[k][i] / a[i][i]; for (let l = i; l <= n; l++) a[k][l] -= q * a[i][l]; } } for (let i = 0; i < n; i++) X[i] += clampR(a[i][n] / a[i][i], -0.1, 0.1); }
  res(); e.sb0 = 0; e.sa0 = 0; kraft(s, c, e, 0, f); e.sb0 = (f.as - s.a) / D2; e.sa0 = s.b / D2; e.s0 = Object.assign({}, s); e.res = res(); TRIMM.set(key, e); return e;
}
/* Luftbewegung: ein Buckel aufwärts, dahinter ein Loch, fest im Raum (Turbulenz hinter einem Hügel). amp in Knoten, x ab dem Ort bei T0 */
const GU = { a: 14, b: 62, c: 150 };
function luftW(o, x) { if (o.kind !== 'gust') return 0; const q = o.amp * KTM, h = (a, b) => x > a && x < b ? Math.sin(Math.PI * (x - a) / (b - a)) ** 2 : 0; return q * (0.7 * h(0, 80) - 1.1 * h(52, 235) + 0.4 * h(225, 310)); }
function neu(o, e) { return Object.assign({}, e.s0, { t: 0, x: 0, y: 0, h: o.h0, sb: 0, sa: 0, dc: 0, fl: 0, fv: 0 }); }
const _f = {};
/* Ein Rechenschritt; c: { sb, sa } gewünschter Knüppel (Grad ab Trimm), die Hand braucht etwas Zeit */
function step(s, e, o, c, h) {
  const A = e.A, k = Math.min(1, h / 0.05); s.sb += (clampR(c.sb, -A.lb, A.lb) - s.sb) * k; s.sa += (clampR(c.sa, -A.la, A.la) - s.sa) * k; s.dc += ((c.dc || 0) - s.dc) * Math.min(1, h / 0.15);
  const w = luftW(o, s.x - o.kt * KTM * T0), th0 = e.th0; e.th0 = th0 + s.dc * D2; const f = kraft(s, s, e, w, _f); e.th0 = th0;
  s.vi += (f.vz - s.vi) * Math.min(1, h / 0.12); s.a += ((f.as - s.a) / A.tau - s.q) * h; s.b += ((f.bs - s.b) / A.tau - s.p) * h;
  s.p += f.L / A.Ix * h; s.q += f.M / A.Iy * h; s.r += f.N / A.Iz * h;
  const sf = Math.sin(s.ph), cf = Math.cos(s.ph), ct = Math.max(0.15, Math.cos(s.th)), tt = Math.sin(s.th) / ct, pd = (s.q * sf + s.r * cf); s.ph += (s.p + tt * pd) * h; s.th = clampR(s.th + (s.q * cf - s.r * sf) * h, -1.45, 1.45); s.ps += pd / ct * h;
  s.vx += f.X * h; s.vy += f.Y * h; s.vh += f.H * h; s.x += s.vx * h; s.y += s.vy * h; s.h += s.vh * h; s.t += h; s.Th = f.T; s.n = f.n; s.w = w; s.Lmr = f.Lmr; s.Ltr = f.Ltr; s.Lst = f.Lst; s.V = f.V; s.Q = f.Q;
  // Loser Gegenstand auf dem Sitz: hebt ab, sobald weniger als 0 g anliegt, bleibt sonst liegen
  s.fv += (0.12 - f.n) * G * 0.35 * h; s.fl += s.fv * h; if (s.fl < 0) { s.fl = 0; s.fv = Math.max(0, s.fv); } if (s.fl > 0.42) { s.fl = 0.42; s.fv = Math.min(0, s.fv); }
  s.te = Math.hypot(s.a, s.b) / D2; return s;
}
// Was reisst: Spindel am Mast, Blatt am Heckausleger, Boden
function bruch(s, A) { if (s.h < 2) return 'ground'; if (Math.abs(s.ph) > 200 * D2 || Math.abs(s.th) > 1.3) return 'upset'; if (A.K) return null; if (s.te >= ST2) return 'bump'; if (s.a / D2 > BOOM) return 'boom'; return null; }
const wi = v => Math.atan2(Math.sin(v), Math.cos(v));
/* Pilot: fliegt bis T0 geradeaus, macht dann die Bewegung der Lage und reagiert delay Sekunden nach dem Beginn des Wegrollens */
function pilot(s, e, o, M) {
  const A = e.A, t = s.t - T0, d = o.rot, ro = wi(s.ph - e.s0.ph), kk = A.K ? 0.34 : 1, amp = o.amp * kk, hold = (g, z) => ({ sb: clampR(g * (60 * (s.th - e.s0.th) + 22 * s.q), -5, 5), sa: clampR(-g * (26 * (ro - (z || 0)) + 9 * s.p), -5, 5) });
  if (M.on === undefined && t > 0.05 && (A.K ? s.n < 0.5 : s.n < 0.8 && Math.abs(ro) > 6 * D2)) M.on = s.t;
  const re = M.on !== undefined && o.react !== 'none' && s.t >= M.on + o.delay; let c;
  if (!re) {
    if (A.K && o.kind !== 'gust' && t > (o.kind === 'climb' ? 3.2 : 1.7)) return hold(1);
    if (o.kind === 'push') c = t < 0 ? hold(1) : { sb: amp * (sst(0, 0.3, t) - 0.75 * sst(1.7, 2.6, t)), sa: 0 };
    else if (o.kind === 'climb') c = t < 0 ? hold(1) : { sb: t < 1.9 ? -0.62 * amp * sst(0, 0.5, t) : lerpR(-0.62 * amp, amp, sst(1.9, 2.4, t)) - 0.75 * amp * sst(3.6, 4.5, t), sa: t < 1.9 ? hold(1).sa : 0 };
    else if (o.kind === 'coll') { c = hold(1); c.dc = -2.3 * sst(0, 2.4, t); }
    else c = t < 0 ? hold(1) : { sb: 0, sa: 0 };
    if (A.K && t >= 0) c.sa = hold(1).sa; return c;
  }
  if (M.re === undefined) { M.re = s.t; M.sb = s.sb; } const r = s.t - M.re;
  if (o.react === 'left' && A.K) return { sb: hold(1).sb, sa: hold(1, -0.35 * d * (1 - sst(1.6, 2.6, r))).sa };   // gelenkloser Kopf: er rollt nach links, auch ohne Schub
  if (o.react === 'left') return { sb: M.sb, sa: -d * A.la * sst(0, 0.25, r) };                            // gegen das Rollen, der Reflex
  if (o.react === 'full' && r < 0.8) return { sb: lerpR(M.sb, -A.lb, sst(0, 0.12, r)), sa: 0 };            // ruckartig ganz nach hinten
  // Richtig: sanft nach hinten, bis der Rotor wieder trägt, erst dann ausrollen und abfangen
  if (M.load === undefined && s.n > 0.6 && r > 0.15) { M.load = s.t; if (M.zi === undefined) M.zi = s.sb; } if (M.load === undefined) { M.zi = Math.max(-5.2, M.sb - (M.sb + 3.4) * sst(0, 0.55, r) - 2.2 * sst(0.7, 1.6, r)); return { sb: M.zi, sa: 0 }; }
  const l = s.t - M.load, g = sst(0, 0.7, l), aus = Math.cos(ro) > 0.8 ? 1 : 0; M.lv = (M.lv || 0) + (aus - (M.lv || 0)) * 0.004;
  const nz = 1.15, zug = clampR(-3 * (nz - s.n) + 5 * s.q, -5, 3), lag = clampR(60 * (s.th - e.s0.th - 0.03) + 24 * s.q, -4, 3);
  return { sb: lerpR(M.zi, lerpR(zug, lag, M.lv), g), sa: g * clampR(-9 * clampR(ro, -0.6, 0.6) - 5 * s.p, -5, 5) };
}
const CHAN = ['x', 'y', 'h', 'vx', 'vy', 'vh', 'V', 'th', 'ph', 'ps', 'p', 'q', 'r', 'a', 'b', 'Th', 'n', 'sb', 'sa', 'dc', 'w', 'Lmr', 'Ltr', 'Lst', 'fl', 'te', 'Q'];
function flight(o0) {
  const o = Object.assign({}, DEF, o0), e = trimm(o), s = neu(o, e), M = {}, dt = 1 / 60, sub = 8, R = { o, e, T: [], M, dt, end: null }; for (const c of CHAN) R[c] = []; step(s, e, o, { sb: 0, sa: 0 }, 1e-6); s.t = 0;
  const rec = () => { R.T.push(s.t); for (const c of CHAN) R[c].push(s[c]); }; rec();
  while (s.t < o.T - 1e-6 && !R.end) { for (let i = 0; i < sub && !R.end; i++) { step(s, e, o, pilot(s, e, o, M), dt / sub); if (M.low === undefined && s.n < 0.5 && s.t > T0) M.low = s.t; if (M.st1 === undefined && s.te > ST1 && s.t > T0 && !e.A.K) M.st1 = s.t; R.end = bruch(s, e.A); } rec(); }
  M.end = s.t; R.N = R.T.length; R.tEnd = s.t; R.broke = !!R.end; const post = [];
  if (R.end === 'bump') nachher(R, s, e, post);
  const ro = R.ph.map(p => p - e.s0.ph); R.gMin = Math.min(...R.n); R.gMax = Math.max(...R.n); R.phm = Math.max(...ro.slice(0, R.N).map(Math.abs)) / D2; R.tem = Math.max(...R.te.slice(0, R.N)); R.pm = Math.max(...R.p.slice(0, R.N).map(Math.abs)) / D2; R.loss = Math.max(0, o.h0 - Math.min(...R.h.slice(0, R.N)));
  if (!R.end) R.end = Math.abs(wi(ro[R.N - 1])) < 0.5 && R.phm < 150 && R.n[R.N - 1] > 0.6 ? 'ok' : 'upset'; R.L = R.T.length; return R;
}
// Nach dem Bruch: der Rumpf fällt ohne Rotor weiter, nur fürs Bild (2.5 s)
function nachher(R, s, e) {
  const dt = R.dt; for (let i = 0; i < 150; i++) { const f = 1 - 0.25 * dt; s.vx *= f; s.vy *= f; s.vh += (-G - 0.02 * s.vh * Math.abs(s.vh) * 0.3) * dt; s.p *= 1 - 0.15 * dt; s.q += (-0.5 - s.q) * 0.5 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.h += s.vh * dt; s.ph += s.p * dt; s.th = clampR(s.th + s.q * dt, -1.4, 1.4); s.t += dt; s.Th = 0; s.n = 0; s.Lmr = 0; if (s.h < 3) break; R.T.push(s.t); for (const c of CHAN) R[c].push(s[c]); }
}
function stateAt(R, t) { const L = R.T.length, i = clampR(t / R.dt, 0, L - 1.0001), j = Math.floor(i), f = i - j, o = {}; for (const c of CHAN) o[c] = lerpR(R[c][j], R[c][Math.min(L - 1, j + 1)], f); return o; }
// Steuerwirkung: Rollmoment je Grad Neigung der Rotorebene (Nm) bei Lastvielfachem n
const wirkung = (heli, n, m) => { const A = ART[heli]; return ((m || A.m) * G * n * (A.hub - A.cg) + A.K) * D2; };
// Wert nach t Sekunden ab T0 in einem Ablauf ohne Reaktion (für die Kurven über der Geschwindigkeit)
const nach = (o, t, c) => { const R = flight(Object.assign({}, o, { react: 'none', T: T0 + 4 })), i = Math.min(R.N - 1, Math.round((T0 + t) / R.dt)); return R[c][i]; };
if (typeof module !== 'undefined') module.exports = { ART, DEF, T0, ST1, ST2, BOOM, G, KTM, FTM, D2, trimm, kraft, step, neu, pilot, bruch, flight, stateAt, luftW, wirkung, nach, CHAN, wi };
