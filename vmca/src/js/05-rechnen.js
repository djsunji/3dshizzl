// Rechnungen (auch mit node prüfbar): Flug mit ungleichem Schub in sechs Freiheitsgraden für zwei Flugzeuge, die A321neo (Strahltriebwerke,
// Zulassung CS-25) und die Diamond DA42 NG (Propeller, beide rechtsdrehend). Dazu das Gleichgewicht im Geradeausflug, daraus VMCA, VMCL und VMCG,
// der Pilot mit richtiger und falscher Technik, die Abläufe (SCN) und die Beurteilung.
// Lehrmodell: Beiwerte so gewählt, dass VMCA 76 kt (DA42) und 112 kt (A321neo) herauskommen; keine Herstellerdaten.
// Achsen: Welt x nach vorn (Kurs 0), y nach oben, z nach rechts. Körper x Nase, y oben, z rechter Flügel.
// Raten: p rechts rollen, q Nase hoch, r Nase rechts → Drehvektor im Körper (p, −r, q). Schiebewinkel b: + = Wind von rechts.
// Seitenruder dr und Pedal: + = rechts getreten. Triebwerk 0 = links, 1 = rechts. «side» = ausgefallenes Triebwerk.
const G0 = 9.80665, KT = 0.514444, FT = 0.3048, RD = Math.PI / 180, RHO0 = 1.225;
const lim_ = (v, a, b) => v < a ? a : v > b ? b : v;
const sgn_ = v => v < 0 ? -1 : 1, mix_ = (a, b, u) => a + (b - a) * u, sst_ = (a, b, x) => { const u = lim_((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const sigAt = h => Math.pow(Math.max(0.2, 1 - 2.25577e-5 * h), 4.2559);
const tasOf = (kt, h) => kt * KT / Math.sqrt(sigAt(h));               // Fahrt in Knoten (EAS, hier gleich IAS gesetzt) → m/s wahre Fahrt

/* ---------- Die zwei Flugzeuge ---------- */
// kf: Kraft des Seitenleitwerks je Bogenmass Anströmung (auf S bezogen), lf: Hebelarm (m) bei mittlerer Schwerpunktlage, tau: Wirkung des Ruders,
// ye: Abstand Triebwerk zur Mitte, pf: Schubmittelpunkt des Propellers rückt nach rechts (P-Faktor), cg: Schwerpunkt ändert den Arm um ± dl
const AC = {
  a321: { n: 'A321neo', jet: true, m: 72000, S: 122.6, b: 35.8, c: 4.19, Ix: 2.6e6, Iz: 7.4e6, ye: 5.75, pf: 0, T0: 143000,
    kf: 0.6196, lf: 17.6, dl: 0.5, tau: 0.52, drMax: 28 * RD, fst: 21 * RD, cyb: 0.70, cnb: 0.1828, clb: 0.13, clp: 0.45, clr: 0.16, cld: 0.085, cnda: 0.003, dead: [0.55, 0.55],
    AR: 10.45, e: 0.8, CLa: 5.7, qMax: 7, pMax: 15, react: 2.6, ha: 3.9, vfe: 0, vmcg: 109,
    cf: { to: { n: 'CONF 2', CL0: 0.86, CD0: 0.043, st: 16.4 }, clean: { n: 'Clean', CL0: 0.17, CD0: 0.020, st: 14 }, ld: { n: 'CONF FULL', CL0: 1.10, CD0: 0.080, st: 16.6 } }, cdg: 0.018, m0: 55000, m1: 93500 },
  da42: { n: 'DA42', jet: false, m: 1900, S: 16.29, b: 13.42, c: 1.27, Ix: 3600, Iz: 5400, ye: 1.72, pf: 0.10, P0: 123500,
    kf: 0.2724, lf: 4.35, dl: 0.2, tau: 0.52, drMax: 28 * RD, fst: 24 * RD, cyb: 0.50, cnb: 0.0441, clb: 0.085, clp: 0.50, clr: 0.13, cld: 0.095, cnda: 0.004, dead: [0.40, 0.018],
    AR: 11.06, e: 0.78, CLa: 5.3, qMax: 12, pMax: 60, react: 5, ha: 1.35, vyse: 85, vy: 90, vr: 76, slip: 0.20, tq: 513,
    cf: { to: { n: 'Flaps up', CL0: 0.32, CD0: 0.0295, st: 14.6 }, clean: { n: 'Flaps up', CL0: 0.32, CD0: 0.0295, st: 14.6 }, ld: { n: 'Flaps LDG', CL0: 0.85, CD0: 0.0745, st: 14.2 } }, cdg: 0.019, m0: 1550, m1: 1900 },
};
/* Schub eines Triebwerks in N: lv Hebel 0 … 1, V wahre Fahrt m/s, h Höhe m */
function thrOf(A, lv, V, h) {
  if (A.jet) { const M = V / 340 / Math.sqrt(1 - 2.25577e-5 * h); return A.T0 * mix_(0.05, 1, lv) * (1 - 0.95 * M + 0.5 * M * M) * Math.pow(sigAt(h), 0.85); }
  // Diesel mit Turbolader: volle Leistung bis etwa 10,000 ft, darüber mit der Dichte weniger
  const P = A.P0 * lv * Math.min(1, sigAt(h) / sigAt(3048)); if (P < 1) return 0; const st = 2550 * Math.pow(P / A.P0, 0.72), eta = 0.80 - 0.10 * sst_(60, 25, V);
  return Math.min(st * (1 - 0.0028 * V), eta * P / Math.max(V, 1));
}
const deadArea = (A, feath) => mix_(A.dead[0], A.dead[1], lim_(feath, 0, 1));
/* Auftrieb über dem Anstellwinkel (Bogenmass), nach dem Überziehen Abfall */
function clOf(A, f, a) { const w = 2.5 * RD, st = f.st * RD, am = -12 * RD; if (a < am) return f.CL0 + A.CLa * am + (a - am) * 0.5; if (a < st - w) return f.CL0 + A.CLa * a; if (a < st) { const u = (a - st + w) / w; return f.CL0 + A.CLa * (st - w + w * (u - u * u / 2)); } const pk = f.CL0 + A.CLa * (st - w / 2); return Math.max(0.72 * pk, pk - (a - st) * 2.4); }
const clMax = (A, f) => f.CL0 + A.CLa * (f.st * RD - 1.25 * RD);
const vStall = (A, conf, m, n) => Math.sqrt(2 * m * G0 * (n || 1) / (RHO0 * A.S * clMax(A, A.cf[conf]))) / KT;
/* Seitenleitwerk: Kraftbeiwert über der Anströmung, linear bis zum Abriss, dann Abfall */
function finOf(A, x) { const s = sgn_(x), u = Math.abs(x), a = A.fst - 4 * RD, k = u < a ? u : u < A.fst + 4 * RD ? a + (u - a) - (u - a) ** 2 / (16 * RD) : a + 4 * RD - (u - A.fst - 4 * RD) * 0.35; return s * A.kf * Math.max(0.3 * A.fst, k); }
const finLin = (A, x) => Math.abs(x) < A.fst - 4 * RD ? A.kf * x : finOf(A, x);
/* Seitenkraft und Giermoment als Beiwerte. cg: −1 vorn … +1 hinten */
const armOf = (A, cg) => A.lf - (cg || 0) * A.dl;
const cyOf = (A, b, dr, rl) => -A.cyb * b - finLin(A, b + A.tau * dr - (rl || 0));
const cnOf = (A, b, dr, cg, rl) => finLin(A, b + A.tau * dr - (rl || 0)) * armOf(A, cg) / A.b - A.cnb * b;
/* Giermoment der Triebwerke in Nm (+ Nase nach rechts). thr = Schub [links, rechts], dead = Widerstandsflächen */
const yawEng = (A, thr, dead, q) => thr[0] * (A.ye - A.pf) - thr[1] * (A.ye + A.pf) - q * dead[0] * A.ye + q * dead[1] * A.ye;

/* ---------- Gleichgewicht im Geradeausflug ---------- */
// c: { ac, side, lv (Hebel des laufenden Triebwerks), feath, cg, bank (+ zum laufenden Triebwerk), m, h (ft), conf }
// Querlage zählt hier zum laufenden Triebwerk hin positiv; gerechnet wird mit Vorzeichen s (+1: links ausgefallen)
function balance(c, kt, drFix) {
  const A = AC[c.ac], s = c.side ? -1 : 1, h = c.h * FT, V = tasOf(kt, h), q = 0.5 * RHO0 * (kt * KT) ** 2, qS = q * A.S, thr = [0, 0], dead = [0, 0]; thr[1 - c.side] = thrOf(A, c.lv, V, h); dead[c.side] = deadArea(A, c.feath);
  const Nt = yawEng(A, thr, dead, q), cw = c.m * G0 / qS * Math.sin(s * c.bank * RD);
  const bOf = dr => { let lo = -40 * RD, hi = 40 * RD; for (let i = 0; i < 26; i++) { const b = (lo + hi) / 2; if (cyOf(A, b, dr) + cw > 0) lo = b; else hi = b; } return (lo + hi) / 2; };
  const res = dr => { const b = bOf(dr); return { b, n: cnOf(A, b, dr, c.cg) * qS * A.b + Nt }; };
  const o = { A, V, q, thr, dead, Nt, s };
  const full = res(s * A.drMax); o.ok = s * full.n >= 0; o.margin = s * full.n / Math.max(1, Math.abs(Nt)); let dr = s * A.drMax;
  if (drFix !== undefined) dr = drFix; else if (o.ok) { let lo = -A.drMax, hi = A.drMax; for (let i = 0; i < 26; i++) { const d = (lo + hi) / 2; if (res(s * d).n * s < 0) lo = d; else hi = d; } dr = s * (lo + hi) / 2; }
  const e = res(dr); o.dr = dr; o.b = e.b; o.n = e.n; o.use = s * dr / A.drMax;
  o.Nr = finLin(A, A.tau * dr) * armOf(A, c.cg) * qS; o.Nb = e.n - Nt - o.Nr;                                // Anteil des Ruders, Rest: Windfahne aus dem Schieben
  // Querruder, das das Rollen aus Schieben und Propellerstrahl ausgleicht
  o.da = lim_((A.clb * o.b - rollEng(A, thr) / (qS * A.b)) / A.cld, -1.5, 1.5);
  o.cl = c.m * G0 * Math.cos(c.bank * RD) / qS; o.stall = o.cl > clMax(A, A.cf[c.conf || 'to']); return o;
}
// Rollmoment der Propeller: mehr Auftrieb hinter dem laufenden, dazu das Gegendrehmoment (rechtsdrehend: rollt nach links)
const rollEng = (A, thr) => A.jet ? 0 : A.slip * (thr[0] - thr[1]) * A.ye - A.tq * ((thr[0] > 1 ? 1 : 0) + (thr[1] > 1 ? 1 : 0)) * 0.6;
/* Mindestfahrt in Knoten: die kleinste Fahrt, bei der volles Seitenruder die Richtung hält */
function vmc(c) { let lo = 20, hi = 260; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (balance(c, m, 0).ok) hi = m; else lo = m; } return hi; }
const STD = { a321: { ac: 'a321', side: 0, lv: 1, feath: 0, cg: 1, bank: 5, m: 60000, h: 0, conf: 'to' }, da42: { ac: 'da42', side: 0, lv: 1, feath: 0, cg: 1, bank: 5, m: 1900, h: 0, conf: 'to' } };
const std = (ac, o) => Object.assign({}, STD[ac], o || {});
const PUB = { a321: Math.round(vmc(STD.a321)), da42: Math.round(vmc(STD.da42)) };                             // der «rote Strich»

/* ---------- Drehungen (Matrix Körper → Welt, zeilenweise) ---------- */
function matOf(psi, th, ph) {
  const cs = Math.cos(psi), ss = Math.sin(psi), ct = Math.cos(th), st = Math.sin(th), cp = Math.cos(ph), sp = Math.sin(ph);
  const f = [ct * cs, st, ct * ss], r0 = [-ss, 0, cs], u0 = [-st * cs, ct, -st * ss];
  const u = [0, 1, 2].map(i => u0[i] * cp + r0[i] * sp), r = [0, 1, 2].map(i => r0[i] * cp - u0[i] * sp);
  return [f[0], u[0], r[0], f[1], u[1], r[1], f[2], u[2], r[2]];
}
const eulerOf = R => ({ th: Math.asin(lim_(R[3], -1, 1)), psi: Math.atan2(R[6], R[0]), ph: Math.atan2(-R[5], R[4]) });
function rotStep(R, w, dt) {
  const n0 = Math.hypot(w[0], w[1], w[2]), a = n0 * dt; if (a < 1e-12) return R;
  const x = w[0] / n0, y = w[1] / n0, z = w[2] / n0, c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  const E = [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c], O = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) O[i * 3 + j] = R[i * 3] * E[j] + R[i * 3 + 1] * E[3 + j] + R[i * 3 + 2] * E[6 + j];
  let n = Math.hypot(O[0], O[3], O[6]); O[0] /= n; O[3] /= n; O[6] /= n; const d = O[0] * O[1] + O[3] * O[4] + O[6] * O[7]; O[1] -= d * O[0]; O[4] -= d * O[3]; O[7] -= d * O[6];
  n = Math.hypot(O[1], O[4], O[7]); O[1] /= n; O[4] /= n; O[7] /= n; O[2] = O[3] * O[7] - O[6] * O[4]; O[5] = O[6] * O[1] - O[0] * O[7]; O[8] = O[0] * O[4] - O[3] * O[1]; return O;
}

/* ---------- Zustand und ein Schritt ---------- */
// o: { ac, kt, ft, conf, gear, m, cg, lv: [links, rechts], gam, ground, side (ausgefallen, −1 = keins), feath }
function newPlane(o) {
  const A = AC[o.ac], s = { ac: o.ac, A, conf: o.conf || 'to', gear: o.gear ? 1 : 0, gearTo: o.gear ? 1 : 0, m: o.m || A.m, cg: o.cg || 0, w: [0, 0, 0], ground: !!o.ground, lv: (o.lv || [1, 1]).slice(), lever: 0, dead: [false, false], feath: [0, 0], featherTo: [0, 0], thr: [0, 0], dr: 0, da: 0, ped: 0, qc: 0, t: 0, dist: 0, buf: 0, stalled: false, brk: 0, spo: 0, nws: 0, p: 0, r: 0 };
  const h = o.ground ? A.ha : (o.ft === undefined ? 3000 : o.ft) * FT, V = tasOf(o.kt, h), q = 0.5 * RHO0 * (o.kt * KT) ** 2, f = A.cf[s.conf]; s.lever = Math.max(...s.lv);
  if (o.side >= 0) { s.dead[o.side] = true; s.lv[o.side] = 0; s.feath[o.side] = s.featherTo[o.side] = o.feath || 0; }
  s.thr = [0, 1].map(i => s.dead[i] ? 0 : thrOf(A, s.lv[i], V, h)); const D0 = q * A.S * (f.CD0 + A.cdg * s.gear + (s.m * G0 / (q * A.S)) ** 2 / (Math.PI * A.AR * A.e)) + q * (s.dead[0] || s.dead[1] ? deadArea(A, o.feath || 0) : 0);
  const gam = o.ground ? 0 : o.gam !== undefined ? o.gam * RD : Math.asin(lim_((s.thr[0] + s.thr[1] - D0) / (s.m * G0), -0.3, 0.3)); const a = o.ground ? 0 : lim_((s.m * G0 * Math.cos(gam) / (q * A.S) - f.CL0) / A.CLa, -0.1, (f.st - 1) * RD);
  s.pos = [0, h, 0]; s.v = [V * Math.cos(gam), V * Math.sin(gam), 0]; s.R = matOf(0, gam + a, 0); s.a = a; s.b = 0; s.V = V; s.kt = o.kt; s.gam = gam; s.n = 1; s.vd = 0; s.th = gam + a; s.ph = 0; s.psi = 0; s.q = q; s.vv = s.v[1]; s.Nt = 0; s.vs = vStall(A, s.conf, s.m, 1);
  // im Geradeausflug mit einem Triebwerk: gleich getrimmt beginnen
  if (o.side >= 0 && !o.ground) { const c = cfgOf(s, o.bank === undefined ? 5 : o.bank), e = balance(c, o.kt), ph = e.s * c.bank * RD; s.R = matOf(-e.b, gam + a, ph); s.ph = ph; s.psi = -e.b; s.b = e.b; s.dr = e.dr; s.ped = e.dr / A.drMax; s.da = e.da; }
  s.nose = s.R.slice(); return s;
}
// Einstellung für das Gleichgewicht aus dem fliegenden Zustand; bank: + zum laufenden Triebwerk
function cfgOf(s, bank) { const side = s.dead[0] ? 0 : s.dead[1] ? 1 : s.lv[0] < s.lv[1] ? 0 : 1; return { ac: s.ac, side, lv: s.lv[1 - side], feath: s.feath[side], cg: s.cg, bank, m: s.m, h: s.pos[1] / FT, conf: s.conf }; }
const liveBank = s => { const side = s.dead[0] ? 0 : 1; return (side ? -1 : 1) * s.ph / RD; };
const vmcNow = s => s.dead[0] || s.dead[1] ? vmc(cfgOf(s, lim_(liveBank(s), -6, 5))) : 0;
// st: { x: Querruder −1 … 1 (rechts +), y: ziehen + (Nickrate), ped: Pedal −1 … 1 (rechts +) }. Die A321neo hält ohne Knüppel Querlage und Lage (Normal law),
// die DA42 hat Stangen und Seile: ohne Hand rollt sie weg.
function step(s, st, dt) {
  const A = s.A, f = A.cf[s.conf], h = s.pos[1], R = s.R, W = s.m * G0, sr = Math.sqrt(sigAt(h));
  const u = R[0] * s.v[0] + R[3] * s.v[1] + R[6] * s.v[2], up = R[1] * s.v[0] + R[4] * s.v[1] + R[7] * s.v[2], sd = R[2] * s.v[0] + R[5] * s.v[1] + R[8] * s.v[2];
  const V = Math.max(4, Math.hypot(u, up, sd)), a = Math.atan2(-up, u), b = Math.asin(lim_(sd / V, -1, 1)), kt = V * sr / KT, q = 0.5 * RHO0 * (kt * KT) ** 2, qS = q * A.S, E = eulerOf(R), p = s.w[0], r = -s.w[1], qr = s.w[2];
  /* Triebwerke: Strahltriebwerk braucht Sekunden, der Ausfall geht schnell */
  for (let i = 0; i < 2; i++) { const t = s.dead[i] ? 0 : thrOf(A, s.lv[i], V, h), k = s.dead[i] ? 1.1 : A.jet ? (t > s.thr[i] ? 0.9 : 1.6) : 3; s.thr[i] += (t - s.thr[i]) * (1 - Math.exp(-k * dt)); s.feath[i] += lim_(s.featherTo[i] - s.feath[i], -dt / 5, dt / 4.5); }
  s.gear += lim_(s.gearTo - s.gear, -dt / 7, dt / 7); const dead = [0, 1].map(i => s.dead[i] ? deadArea(A, s.feath[i]) * (1 - s.thr[i] / Math.max(1, thrOf(A, 1, V, h))) : 0);
  /* Ruder */
  const dc = lim_(st.ped || 0, -1, 1) * A.drMax; s.ped = st.ped || 0; s.dr += lim_(dc - s.dr, -70 * RD * dt, 70 * RD * dt); let da;
  if (A.jet) { const back = Math.abs(E.ph) > 33 * RD && Math.abs(st.x || 0) < 0.05 ? -sgn_(E.ph) * (Math.abs(E.ph) - 33 * RD) * 0.6 : 0, pc = (st.x || 0) * A.pMax * RD + back; s.ia = lim_((s.ia || 0) + (pc - p) * dt * 2.2, -1, 1); da = lim_((pc - p) * 3.2 + s.ia, -1, 1); if (s.ground) { da = 0; s.ia = 0; } } else da = lim_(st.x || 0, -1, 1);
  s.da += lim_(da - s.da, -4 * dt, 4 * dt);
  /* Luftkräfte */
  const cl = clOf(A, f, a), over = Math.max(0, a - f.st * RD), ge = s.ground || h - A.ha < A.b * 0.6 ? 0.55 : 1, cd = f.CD0 + A.cdg * s.gear + ge * cl * cl / (Math.PI * A.AR * A.e) + over * 2.4 + 0.38 * b * b + (s.dr / A.drMax) ** 2 * 0.007 + s.spo * 0.06;
  const L = qS * cl * (1 - 0.75 * s.spo), D = qS * cd + q * (dead[0] + dead[1]), rl = r * A.lf / V, Y = qS * cyOf(A, b, s.dr, rl), Tt = s.thr[0] + s.thr[1]; s.stalled = over > 0; s.buf = lim_((a - (f.st - 1.5) * RD) / (3 * RD), 0, 1);
  // Kraftvektor im Körper: Auftrieb quer zur Strömung in der Symmetrieebene, Widerstand entlang der Strömung
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), F = [Tt - D * ca * cb + L * sa, D * sa * cb + L * ca, Y - D * sb]; s.n = (L * ca + D * sa) / W;
  /* Momente */
  const kst = s.stalled ? 0.25 : 1, side = s.dead[0] ? -1 : s.dead[1] ? 1 : (s.thr[1] > s.thr[0] ? -1 : 1), Nt = yawEng(A, s.thr, dead, q);
  let N = qS * A.b * (cnOf(A, b, s.dr, s.cg, rl) - 0.10 * r * A.b / (2 * V) - A.cnda * cl * s.da) + Nt;
  let Lr = qS * A.b * (-A.clb * b - A.clp * kst * p * A.b / (2 * V) + A.clr * (1 + cl) * r * A.b / (2 * V) + A.cld * (0.35 + 0.65 * kst) * s.da + side * Math.min(1, over / (3 * RD)) * 0.035) + rollEng(A, s.thr) * Math.min(1, 1.3 * q / (0.5 * RHO0 * 40 ** 2) + 0.2);
  /* Nicken: die Nickrate folgt dem Knüppel, dazu Ausgleich in der Kurve. Überzogen fällt die Nase. */
  let qc = lim_(st.y || 0, -1, 1) * A.qMax * RD + (s.ground ? 0 : G0 / V * Math.sin(E.ph) ** 2 / Math.max(0.35, Math.cos(E.ph)) * (Math.abs(E.ph) < 60 * RD ? 1 : 0)) - over * 2.2 - (Math.abs(E.ph) > 60 * RD ? 0.12 : 0);
  if (A.jet && !s.ground) { const pr = (f.st - (s.prot === false ? -20 : 3)) * RD; if (a > pr) qc = Math.min(qc, (pr - a) * 1.5); }
  s.w[2] += (qc - qr) * (1 - Math.exp(-A.react * dt));
  /* Boden: Reifen der Haupträder halten quer und stabilisieren den Kurs, das Bugrad ist frei (Annahme für VMCG) */
  if (s.ground) {
    const Fn = Math.max(0, W - F[1]), lg = A.jet ? 0.8 : 0.35, slip = Math.atan2(sd - r * lg, Math.max(5, u)), Ft = -Fn * lim_(slip * 9, -0.55, 0.55), brk = s.brk * 0.42 * Fn + 0.015 * Fn + s.nws * 0;
    F[2] += Ft; F[0] -= Math.min(brk, Math.max(0, u) * s.m * 4); N += -Ft * lg - Fn * r * A.lf * 0.02; s.w[1] -= N / A.Iz * dt; s.w[0] = 0;
    if (s.brk > 0) s.w[1] += lim_((0.4 * E.psi + r) * 1.2, -0.3, 0.3) * dt * Math.min(1, u / 20);
  } else { s.w[1] -= N / A.Iz * dt; s.w[0] += Lr / A.Ix * dt; }
  s.R = rotStep(R, s.w, dt); const Q = s.R, am = [0, 1, 2].map(i => (R[i * 3] * F[0] + R[i * 3 + 1] * F[1] + R[i * 3 + 2] * F[2]) / s.m); am[1] -= G0;
  const Vo = V; for (let i = 0; i < 3; i++) s.v[i] += am[i] * dt;
  if (s.ground) {
    const e = eulerOf(Q); let th = Math.max(0, e.th); if (e.th <= 0) s.w[2] = Math.max(0, s.w[2]); s.R = matOf(e.psi, th, 0);
    if (s.v[1] < 0) s.v[1] = 0; if (u < 0.4 && s.brk) { s.v = [0, 0, 0]; s.w = [0, 0, 0]; } s.pos[0] += s.v[0] * dt; s.pos[1] = A.ha; s.pos[2] += s.v[2] * dt; if (s.v[1] > 0.35 && th > 3 * RD) { s.ground = false; s.lift = s.t; }
  } else { for (let i = 0; i < 3; i++) s.pos[i] += s.v[i] * dt; if (s.pos[1] <= A.ha) { s.pos[1] = A.ha; s.hit = true; } }
  const e = eulerOf(s.R), V1 = Math.hypot(...s.v); s.vd += ((V1 - Vo) / dt * sr - s.vd) * (1 - Math.exp(-dt / 0.3)); s.a = a; s.b = b; s.V = V1; s.kt = kt; s.q = q; s.th = e.th; s.ph = e.ph; s.psi = e.psi; s.gam = Math.asin(lim_(s.v[1] / Math.max(1, V1), -1, 1)); s.vv = s.v[1]; s.p = p; s.r = r; s.Nt = Nt; s.Nr = qS * finLin(A, A.tau * s.dr) * armOf(A, s.cg); s.Yf = -qS * finLin(A, b + A.tau * s.dr); s.dArea = dead; s.dist += V1 * dt; s.t += dt;
  s.beta0 = Y / W; return s;                                                   // Seitenkraft in g: so weit steht die Kugel aus der Mitte
}

/* ---------- Der Pilot ---------- */
// Ziele: vt Fahrt (über die Nickrate), bt Querlage (Grad, Welt), ht Kurs (Bogenmass), feet: tritt das Seitenruder
function newPilot(tech) { return { tech, x: 0, y: 0, ped: 0, ih: 0, ix: 0, vt: 0, bt: 0, ht: 0, feet: true, hands: true, say: '', step: 0, k: 0 }; }
function fly(s, P, dt) {
  const A = s.A, wr = a => Math.atan2(Math.sin(a), Math.cos(a));
  if (P.feet) { const rt = lim_(0.45 * wr(P.ht - s.psi), -4 * RD, 4 * RD), e = rt - s.r; P.ih = lim_(P.ih + e * dt * (s.ground ? 14 : 9), -1, 1); const c = lim_(P.ih + e * (s.ground ? 12 : 6), -1, 1); P.ped += lim_(c - P.ped, -1.8 * dt, 1.8 * dt); } else { P.ped += lim_(0 - P.ped, -2 * dt, 2 * dt); P.ih = 0; }
  if (P.wrong) { P.ped += lim_(P.wrong - P.ped, -2 * dt, 2 * dt); }
  if (P.hands && !s.ground) { const e = P.bt * RD - s.ph; if (A.jet) P.x = lim_(e * 3.2, -1, 1); else { P.ix = lim_(P.ix + e * dt * 1.6, -0.9, 0.9); P.x = lim_(e * 2.6 + P.ix - (s.p || 0) * 0.9, -1, 1); } } else if (!P.hands) { P.x = 0; P.ix = 0; }
  if (P.pitchHold !== undefined) P.y = lim_((P.pitchHold * RD - s.th) * 1.1 / (A.qMax * RD), -1, 1);
  else if (P.hands) { const want = lim_(-(s.kt - P.vt) * 0.18, -(P.dec || 1.6), P.acc || 2.4) * KT, e = s.vd - want; P.y = lim_(e * 0.085 / (A.qMax * RD), -1, 1); if (s.a > (A.cf[s.conf].st - 1) * RD && P.keep) P.y = Math.max(P.y, 0.05); } else P.y = P.keep ? 0.25 : 0;
  if (P.hands && !P.keep && !P.deep && !s.ground) { const g = (A.cf[s.conf].st - 1.5) * RD; if (s.a > g) P.y = Math.min(P.y, (g - s.a) * 6); }
  return { x: P.x, y: P.y, ped: P.ped };
}

/* ---------- Abläufe ---------- */
// ini(side): Anfang; run(s, P, t, d): Pilot und Ereignisse. d.side = ausgefallenes Triebwerk, lb = Vorzeichen der Querlage zum laufenden Triebwerk
const cut = (s, i) => { s.dead[i] = true; s.lv[i] = 0; };
const lever = (s, v) => { s.lever = v; for (let i = 0; i < 2; i++) if (!s.dead[i]) s.lv[i] = v; };
const say_ = (P, k, t) => { P.step = k; P.say = t; };
const foot = i => i ? 'left' : 'right';                                       // Fuss auf der Seite des laufenden Triebwerks
function lost(s) { return s.dead[0] || s.dead[1] ? (s.dead[0] ? -1 : 1) * s.psi / RD : 0; }        // Drehung zum ausgefallenen Triebwerk in Grad
const SCN = {
  cut: { ac: 'da42', n: 'Engine failure in flight', s: 'At a safe speed', T0: 2.5, end: 22, ini: d => ({ ac: 'da42', kt: 105, ft: 3000, conf: 'to', lv: [0.75, 0.75] }), vt: 95,
    run(s, P, t, d) {
      const T0 = this.T0; P.vt = t < T0 ? 105 : this.vt; if (t >= T0 && !s.dead[d.side]) cut(s, d.side);
      if (t < T0) { say_(P, 0, 'Both engines running'); return; } const t1 = t - T0, live = 1 - d.side;
      if (P.tech === 'none') { P.feet = P.hands = false; say_(P, 1, t1 < 1.2 ? 'It yaws to the dead engine' : Math.abs(s.ph) < 20 * RD ? 'Sideslip makes it roll' : 'Spiral dive to the dead side'); if (Math.abs(s.ph) > 72 * RD) P.end = P.halt = true; return; }
      if (P.tech === 'wrong') { if (t1 < 1.1) { P.feet = P.hands = false; say_(P, 1, 'It yaws'); } else if (t1 < 2.6) { P.wrong = d.lb * -0.7; P.feet = false; P.hands = true; P.bt = 0; say_(P, 1, 'Wrong foot: the yaw gets worse'); } else { P.wrong = 0; P.feet = P.hands = true; P.bt = 4 * d.lb; lever(s, 1); say_(P, 2, 'Now the ' + foot(d.side) + ' foot'); } return; }
      if (t1 < 0.9) { P.feet = P.hands = false; say_(P, 1, 'It yaws to the ' + (d.side ? 'right' : 'left')); return; }
      P.feet = P.hands = true; const w = P.tech === 'level'; P.bt = w ? 0 : 4 * d.lb; lever(s, 1);
      if (t1 < 4) say_(P, 2, foot(d.side)[0].toUpperCase() + foot(d.side).slice(1) + ' rudder stops the yaw'); else if (t1 < 8) say_(P, 3, w ? 'Wings level, ball centred' : 'Small bank to the live engine'); else say_(P, 4, w ? 'It still slips sideways' : 'Dead foot, dead engine');
    } },
  feath: { ac: 'da42', n: 'Feather the propeller', s: 'Windmill against feathered', end: 26, ini: d => ({ ac: 'da42', kt: 85, ft: 3000, conf: 'to', lv: [1, 1], side: d.side, bank: 3 }),
    run(s, P, t, d) { P.vt = 85; P.bt = 3 * d.lb; if (P.tech === 'none') { say_(P, 1, 'Windmilling: much drag'); return; } if (t > 7) s.featherTo[d.side] = 1; say_(P, t < 7 ? 1 : t < 12 ? 2 : 4, t < 7 ? 'Windmilling: much drag' : t < 12 ? 'Blades turn edge-on' : 'Feathered: less drag, less rudder'); } },
  slow: { ac: 'da42', n: 'Slow down to VMCA', s: 'DA42, full power on one side', end: 60, ini: d => ({ ac: 'da42', kt: 92, ft: 4000, conf: 'to', cg: 1, lv: [1, 1], side: d.side, bank: d.tech === 'level' ? 0 : 5 }), v0: 92, rate: 1,
    run(s, P, t, d) {
      const lv = P.tech === 'level', bk = lv ? 0 : 5; P.bt = bk * d.lb; P.dec = 1.4; if (!P.rec) P.vt = Math.max(40, this.v0 - 1 - this.rate * Math.max(0, t - 2)); const off = lost(s); P.deep = !P.at;
      if (!P.at && (off > 6 || Math.abs(s.ph / RD - P.bt) > 14 || s.stalled)) { P.at = t; P.vAt = s.kt; P.why = s.stalled && off < 3 ? 'stall' : 'vmc'; }
      if (!P.at) { const u = Math.abs(s.dr) / s.A.drMax; say_(P, u > 0.985 ? 2 : 1, u > 0.985 ? 'Rudder at the stop: this is VMCA' : 'One knot per second slower'); return; }
      if (P.tech === 'hold') { P.keep = true; P.vt = Math.min(P.vt, P.vAt - 6); if (off > 25 || Math.abs(s.ph) > 35 * RD) P.hands = false; say_(P, 5, P.hands ? 'Full rudder is not enough' : 'Control lost'); if (Math.abs(s.ph) > 100 * RD) P.halt = true; if (t - P.at > 11 || P.halt) P.end = true; return; }
      if (t - P.at < 0.5) { say_(P, 5, P.why === 'stall' ? 'Stall warning first!' : 'Heading runs away'); return; }
      P.rec = true; P.acc = 3.4; if (P.tech !== 'nose') lever(s, t - P.at < 4 ? 0 : Math.min(1, s.lever + 0.004)); P.vt = this.v0; if (s.kt > this.v0 - 4 && s.lever > 0.98) { P.ok = (P.ok || 0) + 1 / 120; if (P.ok > 4) P.end = true; } say_(P, t - P.at < 5 ? 6 : 7, t - P.at < 5 ? (P.tech === 'nose' ? 'Nose down only: slower to work' : 'Thrust back, nose down') : 'Speed back above VMCA');
    } },
  heavy: { ac: 'a321', n: 'Heavy: stall comes first', s: 'A321neo, 85 t', end: 60, v0: 146, rate: 1, ini: d => ({ ac: 'a321', kt: 146, ft: 5000, conf: 'to', cg: 1, m: 85000, lv: [1, 1], side: d.side, bank: 3 }), run(s, P, t, d) { if (s.t < 0.1) s.prot = false; SCN.slow.run.call(this, s, P, t, d); } },
  high: { ac: 'da42', n: 'High up: stall comes first', s: 'DA42 at 17,000 ft', end: 60, v0: 82, rate: 1, ini: d => ({ ac: 'da42', kt: 82, ft: 17000, conf: 'to', cg: 1, lv: [1, 1], side: d.side, feath: 1, bank: 5 }), run(s, P, t, d) { SCN.slow.run.call(this, s, P, t, d); } },
  gnd: { ac: 'a321', n: 'Engine failure on the runway', s: 'VMCG: rudder only', rwy: true, end: 24, ini: d => ({ ac: 'a321', ground: true, kt: d.kf - 14, conf: 'to', cg: 1, m: 62000, lv: [1, 1], gear: true }), kf: { hi: 124, vmcg: 0, lo: 92, stop: 92 },
    run(s, P, t, d) {
      P.y = 0; P.pitchHold = 0; P.feet = true; P.ht = lim_(-s.pos[2] * 0.012, -0.12, 0.12); if (!P.tf && s.kt >= d.kf) { P.tf = t; cut(s, d.side); }
      if (!P.tf) { say_(P, 0, 'Take-off roll, ' + Math.round(s.kt) + ' kt'); return; } const u = t - P.tf; if (u < 0.6) { P.feet = false; say_(P, 1, 'Engine failure at ' + Math.round(d.kf) + ' kt'); return; }
      if (P.tech === 'stop') { if (s.kt < 45) P.feet = false; if (u > 1.1) { lever(s, 0); s.brk = 1; s.spo = 1; } say_(P, 6, u < 4 ? 'Thrust off: the yaw is gone' : 'Rejected take-off'); if (s.V < 2) P.end = true; return; }
      const dv = Math.abs(s.pos[2]) / FT; say_(P, dv > 30 ? 5 : 2, dv > 30 ? 'More than 30 ft off the centreline' : Math.abs(P.ped) > 0.97 ? 'Full rudder' : 'Rudder keeps it straight'); if (u > 7.5 || Math.abs(s.pos[2]) > 34) P.end = true;
    } },
  to: { ac: 'a321', n: 'Failure after lift-off', s: 'A321neo at V2', rwy: true, end: 48, vr: 134, v2: 143, ini: d => ({ ac: 'a321', ground: true, kt: 116, conf: 'to', cg: 0, m: 72000, lv: [1, 1], gear: true }),
    run(s, P, t, d) { toRun.call(this, s, P, t, d); } },
  tod: { ac: 'da42', n: 'Failure after lift-off', s: 'DA42, blue line 85 kt', rwy: true, end: 60, vr: 76, v2: 85, ini: d => ({ ac: 'da42', ground: true, kt: 56, conf: 'to', cg: 0, lv: [1, 1], gear: true }),
    run(s, P, t, d) { toRun.call(this, s, P, t, d); } },
  ga: { ac: 'a321', n: 'Go-around on one engine', s: 'A321neo, thrust from low to full', rwy: true, end: 34, ini: d => ({ ac: 'a321', kt: d.slow ? 108 : 132, ft: 700, x: -3900, conf: 'ld', cg: 1, m: d.slow ? 56000 : 66000, lv: [0.5, 0.5], side: d.side, bank: 1, gam: -3, gear: true }),
    run(s, P, t, d) {
      const v = d.slow ? 106 : 134, off = lost(s); if (t < 4) { P.vt = v; P.pitchHold = undefined; lever(s, d.slow ? 0.36 : 0.44); P.bt = 0; say_(P, 0, 'Approach with one engine'); return; }
      lever(s, 1); s.gearTo = t > 7 ? 0 : 1; P.vt = d.slow ? 106 : Math.max(134, 134); if (P.tech === 'none') { P.feet = t > 6.2; P.bt = t > 6.2 ? 5 * d.lb : 0; P.vt = 134; P.ht = 0; say_(P, P.feet ? 2 : 5, P.feet ? 'Late rudder: already off course' : 'Thrust up, no rudder: it swings'); return; }
      P.bt = 5 * d.lb; if (d.slow) { P.vt = 103; say_(P, off > 12 ? 5 : 2, off > 12 ? 'Below VMCL: heading runs away' : 'Full thrust below VMCL'); } else say_(P, t < 8 ? 2 : t < 14 ? 3 : 4, t < 8 ? 'TOGA and rudder together' : t < 14 ? 'Pitch, positive climb, gear up' : 'Climb straight ahead');
    } },
};
function toRun(s, P, t, d) {
  const jet = s.A.jet, v2 = this.v2; P.feet = true;
  if (s.ground) { P.ht = lim_(-s.pos[2] * 0.01, -0.05, 0.05); if (s.kt < this.vr) { P.pitchHold = 0; say_(P, 0, 'Take-off roll'); } else { P.pitchHold = jet ? 13 : 9; say_(P, 0, 'Rotate'); } return; }
  const air = t - s.lift; if (!P.tf && s.pos[1] - s.A.ha > (jet ? 22 : 30)) { P.tf = t; cut(s, d.side); } P.hands = true; P.ht = 0;
  if (!P.tf) { P.pitchHold = jet ? 13 : 9; P.bt = 0; say_(P, 0, 'Airborne'); return; } const u = t - P.tf; P.pitchHold = undefined; P.vt = v2;
  if (u < 0.8) { P.feet = P.tech !== 'none' ? false : false; P.pitchHold = jet ? 11 : 6; say_(P, 1, 'Engine failure!'); return; }
  if (P.tech === 'none') { P.feet = jet && u > 2.4; P.bt = P.feet ? 5 * d.lb : 0; say_(P, P.feet ? 2 : 5, P.feet ? 'Late rudder: already off course' : 'No rudder: sideslip and drag'); if (u > 3) s.gearTo = 0; return; }
  if (P.tech === 'slow') { P.vt = Math.max(60, v2 - 3 * u); P.dec = 2.2; P.deep = true; P.bt = 5 * d.lb; say_(P, 5, s.kt > PUB[s.ac] ? 'Nose too high: speed falls' : 'Below VMCA with full thrust'); if (u > 3) s.gearTo = 0; return; }
  P.bt = (u > 3 ? (jet ? 2 : 3) : 5) * d.lb; if (u > 3) s.gearTo = 0;
  if (jet) say_(P, u < 3 ? 2 : u < 9 ? 3 : 4, u < 3 ? 'Rudder, then small bank' : u < 9 ? 'Gear up, hold V2' : 'Hold V2, climb straight ahead');
  else { if (u > 10) s.featherTo[d.side] = 1; say_(P, u < 3 ? 2 : u < 7 ? 3 : u < 10 ? 4 : u < 15 ? 4 : 7, u < 3 ? 'Rudder, bank, nose down to 85 kt' : u < 7 ? 'Full power, gear up' : u < 10 ? 'Dead foot, dead engine: verify' : u < 15 ? 'Feather the dead engine' : 'Blue line, climb'); }
}
const TECH = { ok: 'By the book', none: 'No rudder', level: 'Wings level', hold: 'Keep pulling, keep thrust', wrong: 'Wrong foot', nose: 'Nose down only', slow: 'Speed falls', stop: 'Rejected take-off', lo: 'Too slow' };
/* Umstände einer Vorführung: Seite des Ausfalls, Technik und Fahrt */
let VG = 0;
function detail(id, tech, side) {
  const d = { side: side || 0, tech, lb: side ? -1 : 1 }; if (id === 'gnd') d.kf = tech === 'lo' || tech === 'stop' ? 90 : tech === 'at' ? vmcg() : 124; if (id === 'ga') d.slow = tech === 'slow'; return d;
}
function startScn(id, tech, side) { const d = detail(id, tech || 'ok', side), i = SCN[id].ini(d), s = newPlane(i); if (i.x) s.pos[0] = i.x; s.scn = id; s.d = d; return s; }
/* Ein Ablauf im Schnelldurchgang (für Prüfung und VMCG) */
function runScn(id, tech, side, T_, over) {
  const s = startScn(id, tech, side), P = newPilot(tech || 'ok'), dt = 1 / 120, H = []; if (over) Object.assign(s.d, over); if (over && over.kf) { const o = newPlane(SCN[id].ini(s.d)); o.scn = id; o.d = s.d; return loop(o); } return loop(s);
  function loop(s) { const n = Math.round((T_ || SCN[id].end) / dt); for (let i = 0; i < n; i++) { const t = i * dt; SCN[id].run(s, P, t, s.d); step(s, fly(s, P, dt), dt); if (i % 12 === 0) H.push({ t, kt: s.kt, ph: s.ph / RD, psi: s.psi / RD, b: s.b / RD, ped: s.ped, ft: s.pos[1] / FT, z: s.pos[2], vv: s.vv, th: s.th / RD, a: s.a / RD, say: P.say, st: s.stalled }); if (P.end || s.hit) break; } return { s, P, H }; }
}
/* VMCG: kleinste Ausfallgeschwindigkeit, bei der das Seitenruder allein die Ablage unter 30 ft hält */
function vmcg() { if (VG) return VG; let lo = 80, hi = 135; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2, r = runScn('gnd', 'ok', 0, 20, { kf: m }); if (Math.max(...r.H.map(h => Math.abs(h.z))) > 30 * FT) lo = m; else hi = m; } return VG = Math.round(hi); }

/* ---------- Übung «höher oder tiefer?»: eine Bedingung ändert sich ---------- */
const FACT = [
  { k: 'cg', ac: 'both', q: 'The centre of gravity moves aft', a: { cg: -1 }, b: { cg: 1 }, r: 'up', why: 'The arm from the centre of gravity to the fin gets shorter. The rudder moment falls, so more speed is needed.' },
  { k: 'cgf', ac: 'both', q: 'The centre of gravity moves forward', a: { cg: 1 }, b: { cg: -1 }, r: 'down', why: 'The rudder works with a longer arm.' },
  { k: 'alt', ac: 'both', q: 'You climb to 12,000 ft', a: { h: 0 }, b: { h: 12000 }, r: 'down', why: 'The live engine gives less thrust in thin air, so there is less yaw to hold.' },
  { k: 'hot', ac: 'both', q: 'Cold, dense air instead of thin air', a: { h: 8000 }, b: { h: 0 }, r: 'up', why: 'Dense air means more thrust on the live engine, so more yaw.' },
  { k: 'bank0', ac: 'both', q: 'You level the wings instead of banking 5° to the live engine', a: { bank: 5 }, b: { bank: 0 }, r: 'up', why: 'Without the help of the weight the aircraft sideslips to the dead engine, and the fin works against the rudder.' },
  { k: 'bankw', ac: 'both', q: 'You bank 3° towards the dead engine', a: { bank: 5 }, b: { bank: -3 }, r: 'up', why: 'The sideslip grows. This is the worst direction to bank.' },
  { k: 'thr', ac: 'both', q: 'You reduce the live engine to 60%', a: { lv: 1 }, b: { lv: 0.6 }, r: 'down', why: 'Less thrust, less yaw. That is why pulling back the live engine restores control.' },
  { k: 'fea', ac: 'da42', q: 'You feather the dead propeller', a: { feath: 0 }, b: { feath: 1 }, r: 'down', why: 'A feathered propeller has little drag, so less yaw towards the dead side.' },
  { k: 'crit', ac: 'da42', q: 'The right engine fails instead of the left (both turn clockwise)', a: { side: 0 }, b: { side: 1 }, r: 'down', why: 'The left engine is critical. If the right one fails, the live left engine pulls on a shorter arm.' },
  { k: 'critj', ac: 'a321', q: 'The right engine fails instead of the left', a: { side: 0 }, b: { side: 1 }, r: 'same', why: 'Jet engines pull along their own axis at the same distance. In this model neither one is critical.' },
  { k: 'm', ac: 'both', q: 'The aircraft is heavier, still with 5° bank', a: { m: 0 }, b: { m: 1 }, r: 'down', why: 'With bank, more weight gives a larger side component towards the live engine. But the stall speed rises.' },
  { k: 'm0', ac: 'both', q: 'The aircraft is heavier, with wings level', a: { m: 0, bank: 0 }, b: { m: 1, bank: 0 }, r: 'same', why: 'With wings level the weight has no side component. Yaw and rudder do not feel the mass.' },
];
function factV(f, ac) { const A = AC[ac], fix = o => { const c = std(ac, o); if (o.m !== undefined) c.m = o.m ? A.m1 : A.m0; return c; }; return [vmc(fix(f.a)), vmc(fix(f.b))]; }

if (typeof module !== 'undefined') module.exports = { G0, KT, FT, RD, AC, STD, PUB, std, thrOf, deadArea, clOf, clMax, vStall, balance, vmc, vmcg, vmcNow, newPlane, step, newPilot, fly, SCN, TECH, detail, startScn, runScn, FACT, factV, cfgOf, eulerOf, matOf, lost, liveBank };
