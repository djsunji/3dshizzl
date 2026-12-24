// Rechenkern ohne Bild (auch mit node prüfbar): drei Drehflügler im stetigen Flug (AW609, RACER, H145), der Conversion Corridor,
// Blattspitzen und Rücklaufseite, Leistung, ein Triebwerk, Gleiten, dazu der Zeitlauf einer Conversion mit Flugregler.
// Winkel in rad, wenn nichts anderes steht. Nacelle-Winkel (nac) in Grad: 90 = Mast senkrecht, 0 = Mast nach vorn.
const G = 9.81, RHO0 = 1.225, KTM = 0.514444, FTM = 0.3048, FPM = 196.85, RAD = Math.PI / 180, SHP = 745.7, SON = 340.3;
const clampR = (v, a, b) => Math.min(b, Math.max(a, v)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, v) => { const t = clampR((v - a) / (b - a || 1), 0, 1); return t * t * (3 - 2 * t); };
const tabR = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerpR(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
/* ---------- Die drei Muster ---------- */
// Echte Werte: Massen, Rotordurchmesser, Leistung. Lehrwerte: Flügelfläche, Widerstandsfläche f, Auftriebsbeiwerte, Blattflächen, Spitzengeschwindigkeiten.
const HD = {
  tilt: { n: 'Leonardo AW609', kurz: 'AW609', art: 'Tiltrotor', m: 7620, R: 3.95, nR: 2, N: 3, vt: 236, sig: 0.105, cd: 0.0105, P: 2 * 1940 * SHP, P1: 2492 * SHP, arm: 5.0, S: 18, b: 10, e: 0.85, f: 0.9, dl: 0.11, vne: 275 },
  comp: { n: 'Airbus RACER', kurz: 'RACER', art: 'Compound helicopter', m: 8000, R: 7.4, nR: 1, N: 5, vt: 213, sig: 0.075, cd: 0.0098, P: 2 * 1900e3, P1: 1900e3, arm: 4.35, S: 11, b: 8.7, e: 1.0, f: 1.35, dl: 0.04, Rp: 1.22, vne: 240 },
  heli: { n: 'Airbus H145', kurz: 'H145', art: 'Conventional helicopter', m: 3800, R: 5.4, nR: 1, N: 5, vt: 217, sig: 0.077, cd: 0.0098, P: 2 * 667e3, f: 1.45, dl: 0.03, vne: 140 },
};
const flaeche1 = H => Math.PI * H.R * H.R, scheibe1 = H => H.nR * flaeche1(H);
// Induzierte Geschwindigkeit: T Schub je Rotor (N), vt = Anströmung in der Scheibe, vn = Anströmung durch die Scheibe (+ in Schubrichtung geblasen)
function vind(T, A, vt, vn, rho) { const k = Math.max(0, T) / (2 * (rho || RHO0) * A); let v = Math.sqrt(k); for (let i = 0; i < 60; i++) { const n = k / Math.max(0.5, Math.hypot(vt, vn + v)); v += (n - v) * 0.5; } return v; }
/* ---------- Conversion Corridor: Form der XV-15 aus NASA TM-81244, Bild 14 (KCAS); unten auf 75° erweitert, weil mit 10 bis 20° Neigung beschleunigt wird ---------- */
const KMIN = [[0, 130], [15, 124], [30, 115], [45, 104], [60, 88], [70, 66], [75, 0], [95, 0]], KMAX = [[0, 170], [30, 170], [45, 155], [60, 143], [80, 117], [85, 95], [90, 95], [95, 20]];
const VLOCK = 275, vMin = nac => tabR(KMIN, nac), vMax = nac => nac < 1 ? VLOCK : tabR(KMAX, nac);
const korr = (kt, nac) => kt < vMin(nac) - 0.5 ? -1 : kt > vMax(nac) + 0.5 ? 1 : 0;                   // -1 zu langsam, +1 zu schnell
// Mitte des Korridors: Nacelle-Winkel zur Fahrt und zurück
const PLAN = [[0, 90], [25, 87], [50, 82], [80, 78], [110, 66], [130, 50], [145, 30], [155, 10], [162, 0]], nacOf = kt => tabR(PLAN, kt), VEQ = PLAN.map(p => [p[1], p[0]]).reverse(), vEq = nac => nac < 0.5 ? 240 : tabR(VEQ, nac);
/* ---------- Flügel ---------- */
const klappe = nac => clampR(nac / 90, 0, 1);                                                        // 0 eingefahren … 1 Schweben (Anteil), Auftriebsklappen im Übergang
const clMax = nac => 1.55 + 0.65 * sst(0, 25, nac), A0 = 4.6, clOf = (a, nac) => { const c0 = 0.4 + 0.5 * sst(0, 25, nac) * (1 - 0.4 * sst(70, 90, nac)), m = clMax(nac), c = c0 + A0 * a; if (c > m) { const u = (c - m) / A0; return Math.max(0.75, m - 3.2 * u); } return Math.max(-0.6, c); };
const abriss = (a, nac) => 0.4 + 0.5 * sst(0, 25, nac) * (1 - 0.4 * sst(70, 90, nac)) + A0 * a > clMax(nac);
const rpmOf = (kt, nac) => nac < 0.5 ? lerpR(1, 0.84, sst(160, 180, kt)) : 1;                          // 84 % erst mit verriegelten Gondeln
/* ---------- Tiltrotor im stetigen Flug (oder mit Beschleunigung ax, az in m/s²) ---------- */
const drag = (H, q, L) => q * H.f + (q > 1 ? L * L / (q * Math.PI * H.b * H.b * H.e) : 0);
// Kräfte senkrecht zur Schubachse müssen sich aufheben: daraus der Nickwinkel, danach der Schub längs der Achse
function tilt(kt, nac, o) {
  o = o || {}; const H = HD.tilt, m = o.m || H.m, W = m * G, V = kt * KTM, q = 0.5 * RHO0 * V * V, t = nac * RAD, ax = o.ax || 0, az = o.az || 0, gam = o.gam || 0, dl = H.dl * sst(60, 90, nac) * (1 - sst(20, 70, kt));
  const f = th => { const a = th - gam, L = q * H.S * clOf(a, nac), D = drag(H, q, L) + m * ax, b = t + th; return { r: (L - W - m * az) * Math.cos(b) + D * Math.sin(b), T: (W + m * az - L) * Math.sin(b) + D * Math.cos(b), L, D, a, b }; };
  let lo = -13 * RAD, hi = 13 * RAD; for (let i = 0; i < 42; i++) { const c = (lo + hi) / 2; f(c).r > 0 ? hi = c : lo = c; } const th = o.th === undefined ? (lo + hi) / 2 : o.th, s = f(th), T = Math.max(0, s.T) * (1 + dl), P = pRotor(H, T, V, s.b, rpmOf(kt, nac));
  const Lr = T / (1 + dl) * Math.sin(s.b); return { H, V, kt, nac, th, T, L: s.L, Lr, D: s.D, P: P.P, vi: P.vi, stall: abriss(s.a, nac), a: s.a, dl, W, share: clampR(s.L / Math.max(1, s.L + Math.max(0, Lr)), 0, 1), rpm: rpmOf(kt, nac), lim: P.P > H.P };
}
// Leistung aller Hubrotoren: Schub T (gesamt), b = Winkel der Schubachse über der Flugbahn
function pRotor(H, T, V, b, n, rho) {
  const A = flaeche1(H), vn = V * Math.cos(b), ve = Math.abs(V * Math.sin(b)), T1 = T / H.nR, vi = vind(T1, A, ve, vn, rho), vt = H.vt * n, mu = ve / vt, hel = 1 + (vn / vt) * (vn / vt), ind = 1.12 * T * vi, par = T * vn, pro = H.nR * (rho || RHO0) * A * H.sig * H.cd / 8 * vt * vt * vt * (1 + 4.65 * mu * mu) * hel; return { P: (ind + par + pro) * 1.03, ind, par, pro, vi };
}
/* ---------- RACER und H145 ---------- */
const slowOf = kt => 1 - 0.15 * sst(130, 200, kt);                                                    // Hauptrotor bis 15 % langsamer
const wingShare = kt => 0.5 * Math.pow(clampR(kt / 200, 0, 1), 1.7);                                   // Anteil des Flügels, im Reiseflug etwa die Hälfte
function comp(kt, o) {
  o = o || {}; const H = HD.comp, m = o.m || H.m, W = m * G, V = kt * KTM, q = 0.5 * RHO0 * V * V, n = o.n || slowOf(kt), sh = o.wing === 0 ? 0 : wingShare(kt), L = W * sh, D = drag(H, q, L), dl = H.dl * (1 - sst(20, 70, kt)), Tz = (W - L) * (1 + dl), push = o.push === undefined ? 1 : o.push;
  const b = Math.PI / 2 - Math.asin(clampR(D * (1 - push * sst(20, 80, kt)) / Math.max(1, Tz), -0.4, 0.4)), P = pRotor(H, Tz / Math.sin(b), V, b, n), Q = P.P / (H.vt * n / H.R);   // Drehmoment des Rotors
  // Drehmoment ausgleichen: Unterschied der beiden Propeller, der Heckausleger hilft im Abwind (Lehrwert 15 %)
  const Qp = Q * (1 - 0.15 * (1 - sst(20, 70, kt))) * (1 - 0.75 * sst(60, 180, kt)), dT = Qp / (2 * H.arm), Ts = D * push * sst(20, 80, kt), Tl = Ts / 2 + dT, Tr = Ts / 2 - dT, Ap = Math.PI * H.Rp * H.Rp, pp = T => { const v = vind(Math.abs(T), Ap, 0, V); return Math.abs(T) * ((T > 0 ? V : -V * 0.4) + v * 1.2) / 0.92 + 25e3; }, Pp = pp(Tl) + pp(Tr);
  return { H, V, kt, th: Math.PI / 2 - b > 0 ? -(Math.PI / 2 - b) : 0, T: Tz, L, D, P: P.P + Pp, Pr: P.P, Pp, vi: P.vi, W, share: sh, rpm: n, Tl, Tr, Q, lim: P.P + Pp > H.P };
}
function heli(kt, o) {
  o = o || {}; const H = HD.heli, W = (o.m || H.m) * G, V = kt * KTM, q = 0.5 * RHO0 * V * V, D = q * H.f, T = Math.hypot(W * (1 + H.dl * (1 - sst(20, 70, kt))), D), b = Math.PI / 2 - Math.atan2(D, W), P = pRotor(H, T, V, b, 1), st = 1 + 2.6 * sst(110, 160, kt);
  // Abriss am rücklaufenden Blatt lässt die Profilleistung stark steigen
  return { H, V, kt, th: -Math.atan2(D, W) * 0.7, T, L: 0, D, P: (P.ind + P.par + P.pro * st) * 1.03 * 1.07, vi: P.vi, W, share: 0, rpm: 1, lim: (P.ind + P.par + P.pro * st) * 1.1 > H.P };
}
const TYP = { tilt: (kt, nac, o) => tilt(kt, nac === undefined ? nacOf(kt) : nac, o), comp: (kt, n, o) => comp(kt, o), heli: (kt, n, o) => heli(kt, o) };
/* ---------- Blattspitzen ---------- */
// n: Anteil der Drehzahl. adv/ret: Spitzengeschwindigkeit vorlaufend und rücklaufend (m/s); beim Tiltrotor im Flugzeugmodus eine Schraubenlinie für alle Blätter
function tips(id, kt, nac, n) { const H = HD[id], V = kt * KTM, vt = H.vt * n, b = id === 'tilt' ? nac * RAD : Math.PI / 2, e = V * Math.sin(b), a = V * Math.cos(b); return { adv: Math.hypot(vt + e, a), ret: Math.hypot(vt - e, a), M: Math.hypot(vt + e, a) / SON, Mr: Math.hypot(vt - e, a) / SON }; }
// Günstigster Blattwinkel entlang des Radius für Schweben und Reiseflug (Anströmwinkel plus kleiner Anstellwinkel)
function twist(r, kt, vi, n) { const H = HD.tilt; return Math.atan2(kt * KTM + vi, H.vt * n * r) / RAD + 3.5; }
const TWIST = r => 40 * (1 - r);                                                                       // gebaute Verwindung, Grad gegen die Spitze (AW609: 40°)
/* ---------- Gleiten ohne Triebwerke ---------- */
function glide(kt) { const H = HD.tilt, W = H.m * G, V = kt * KTM, q = 0.5 * RHO0 * V * V, D = drag(H, q, W) + q * 0.12; return { ld: W / D, sink: V * D / W }; }
const AUTO = { kt: 80, sink: 3100 / FPM };                                                             // XV-15, NASA TM-81244: etwa 3100 ft/min bei 80 KIAS
/* ---------- Zeitlauf ---------- */
// kind: take (Schweben → Flugzeug), land (Flugzeug → Schweben). pil: ok, early (Gondeln zu früh ganz nach vorn), late (Gondeln bleiben bei 75°, Fahrt nimmt zu)
// Hand: hand(t, s) gibt den Schalter zurück, -1 nach vorn, +1 nach hinten, 0 halten
const FCH = ['x', 'h', 'u', 'w', 'th', 'nac', 'kt', 'Fs', 'L', 'P', 'share', 'rpm', 'ko', 'vi', 'dl'], DT = 0.02, RATE = 7.5;
const start0 = kind => kind === 'land' ? { x: 0, h: 150, u: 190 * KTM, w: 0, th: 2 * RAD, nac: 0, T: 9000, out: 0, t: 0, cap: 150 } : { x: 0, h: 15, u: 0, w: 0, th: 0, nac: 90, T: 0, out: 0, t: 0, cap: 15 };
function step(s, sw, dt, o) {
  const H = HD.tilt, m = H.m, W = m * G, land = o.kind === 'land'; s.t += dt; s.nac = clampR(s.nac + sw * RATE * dt, 0, 95);
  const V = Math.hypot(s.u, s.w), kt = s.u / KTM, gam = V > 4 ? Math.atan2(s.w, Math.max(1, s.u)) : 0, tz = o.veq !== undefined ? o.veq : vEq(s.nac) + (land ? 0 : 14), ax = clampR((tz - kt) * 0.14, land || tz < kt ? -1.7 : -1.2, 2.5) * (land ? 1 : sst(-0.5, 2, s.t));
  const hz = land ? s.hz : Math.max(15, 15 + 2.6 * Math.max(0, s.x - 250) * 0.06), vz = land ? 0 : clampR((hz - s.h) * 0.25, -3, 6), az = clampR((clampR((s.cap === 15 ? vz : (s.cap - s.h) * 0.2), -6, 6) - s.w) * 0.9, -2.5, 2.5);
  const z = tilt(Math.max(0, kt), s.nac, { ax, az, gam }), b = s.nac * RAD + s.th; s.th += clampR(z.th - s.th, -7 * RAD * dt, 7 * RAD * dt);
  // Schub, der bei der jetzigen Lage am besten passt, begrenzt durch die Leistung
  const q = 0.5 * RHO0 * V * V, a = clampR(s.th - gam, -0.3, 0.6), L = q * H.S * clOf(a, s.nac), D = drag(H, q, L); let T = clampR((W + m * az - L) * Math.sin(b) + (D + m * ax) * Math.cos(b), 0, 1.35 * W); const n = rpmOf(kt, s.nac); let P = pRotor(H, T, V, b, n); if (P.P > H.P) { let lo = 0, hi = T; for (let i = 0; i < 14; i++) { const c = (lo + hi) / 2; pRotor(H, c, V, b, n).P > H.P ? hi = c : lo = c; } T = lo; P = pRotor(H, T, V, b, n); }
  s.T += (T - s.T) * Math.min(1, dt * 6); if (s.t <= dt * 1.5) s.T = T; const cg = Math.cos(gam), sg = Math.sin(gam); s.u += ((s.T * Math.cos(b) - D * cg - L * sg) / m) * dt; s.w += ((s.T * Math.sin(b) + L * cg - D * sg) / m - G) * dt; if (!land && s.t < 1) s.u = Math.max(0, s.u); if (land && s.nac > 80 && s.u < 0) s.u = 0; s.x += s.u * dt; s.h += s.w * dt;
  if (s.h < 0) { s.h = 0; s.hit = Math.max(s.hit || 0, -s.w); s.w = Math.max(0, s.w); }
  const k2 = s.u / KTM; s.kt = k2; s.Fs = s.T; s.L = L; s.P = P.P; s.vi = P.vi; s.share = clampR(L * cg / Math.max(1, L * cg + s.T * Math.sin(b)), 0, 1); s.rpm = n; s.ko = korr(k2, s.nac); s.dl = z.dl; s.stall = abriss(a, s.nac); s.a = a; if (s.ko) s.out += dt; return s;
}
function flight(o) {
  const s = start0(o.kind), R = { o, dt: 0.1, T: [], M: {} }; for (const c of FCH) R[c] = []; s.hz = 150; const tm = o.kind === 'land' ? 75 : o.pil === 'early' ? 26 : 50; let next = 0; if (o.pil === 'early') { s.h = s.cap = 120; }
  for (let t = 0; t <= tm; t += DT) {
    const kt = s.u / KTM; let sw = 0, veq; if (o.kind === 'land') { const w = t < 2 ? 0 : s.nac < 1 ? (kt < 167 ? 30 : 0) : clampR(nacOf(Math.max(0, kt - 16)) + 7 * sst(120, 70, kt) * sst(4, 25, kt), 0, kt < 18 ? 94 : 90); sw = clampR((w - s.nac) * 0.8, -1, 1); veq = t < 2 ? 190 : Math.max(0, Math.min(vEq(Math.max(1, s.nac)) - 3, s.nac < 1 ? 160 : 999)); if (kt < 75) veq = 0; }
    else if (o.pil === 'early') sw = t > 2 ? -1 : 0; else if (o.pil === 'late') { const w = nacOf(kt + 14); sw = t < 2 ? 0 : clampR((Math.max(75, w) - s.nac) * 0.8, -1, 1); veq = s.nac < 76 ? 150 : undefined; }
    else { const w = nacOf(kt + 14); sw = t < 2 ? 0 : clampR(((t > 2 ? Math.min(77, w) : w) - s.nac) * 0.8, -1, 1); if (s.nac < 0.4) s.nac = 0; }
    step(s, sw, DT, { kind: o.kind, veq }); const M = R.M; if (o.kind !== 'land') { if (sw < 0 && M.go === undefined) M.go = t; if (s.share > 0.5 && M.half === undefined) M.half = t; if (s.nac < 0.5 && M.lock === undefined) M.lock = t; } else { if (sw > 0 && M.go === undefined) M.go = t; if (s.share < 0.5 && M.half === undefined) M.half = t; if (s.kt < 3 && M.hov === undefined) M.hov = t; } if (s.ko && M.out === undefined) M.out = t; if (s.stall && M.stall === undefined && t > 3) M.stall = t;
    if (t >= next - 1e-9) { R.T.push(t); for (const c of FCH) R[c].push(s[c]); next += R.dt; } if (s.hit) { R.end = 'ground'; break; } if (M.hov !== undefined && t > M.hov + 4) break; if (o.pil === 'late' && s.kt > 146) break; if (o.pil === 'ok' && o.kind !== 'land' && s.kt > 228) break;
  }
  R.n = R.T.length; R.tEnd = R.T[R.n - 1]; if (!R.end) R.end = R.M.out === undefined ? 'ok' : R.o.pil === 'early' ? 'slow' : 'fast'; return R;
}
function stateAt(R, t) { const x = clampR(t / R.dt, 0, R.n - 1), i = Math.min(R.n - 1, Math.floor(x)), j = Math.min(R.n - 1, i + 1), f = x - i, o = {}; for (const c of FCH) o[c] = c === 'ko' ? R.ko[i] : lerpR(R[c][i], R[c][j], f); return o; }
if (typeof module !== 'undefined') module.exports = { HD, G, RHO0, KTM, FTM, FPM, RAD, SHP, SON, flaeche1, scheibe1, vind, vMin, vMax, korr, nacOf, vEq, tilt, comp, heli, TYP, tips, twist, TWIST, glide, AUTO, slowOf, wingShare, step, start0, flight, stateAt, FCH };
