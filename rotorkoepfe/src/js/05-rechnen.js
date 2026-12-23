// Rechenkern ohne Bild (auch mit node prüfbar): Schlagen, Schwenken und Verstellen der Blätter für fünf Rotorköpfe, Antwort des Rumpfs, Bodenresonanz.
// Winkel: psi = Azimut in Drehrichtung ab dem Heck (90° = vorlaufende Seite). beta: Blatt nach oben +. zeta: Blatt bleibt zurück (lag) +. theta: Einstellwinkel.
// Rumpf: x nach vorn, z nach rechts; A und B = Neigung der Rotorebene (A + : vorn hoch, B + : rechts hoch), th Nase hoch +, ph nach rechts rollen +.
const G = 9.81, RHO0 = 1.225, KTM = 0.514444, RAD = Math.PI / 180, ACL = 5.7;
const clampR = (x, a, b) => Math.min(b, Math.max(a, x)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// N Blätter, R Radius, c Tiefe, om Drehzahl (rad/s), m Masse, I Massenträgheit eines Blatts um das Schlaggelenk, mb Blattmasse, e Schlaggelenkabstand (Anteil von R, bei biegsamen Köpfen der gleichwertige),
// nz Eigenfrequenz des Schwenkens (je Umdrehung, 0 = kein Schwenkgelenk), dz Dämpfung dazu, dir +1 gegen den Uhrzeigersinn, h Nabe über dem Schwerpunkt, Ix/Iy Rumpf, P Schwebeleistung (W), f Widerstandsfläche (m²)
// stop: Durchhang am Anschlag (°). Herkunft: Masse, Radius, Tiefe, Drehzahl aus den Modellen im Repo (Handbücher, EASA TCDS); I, e, nz, dz, h, Ix, Iy sind Lehrwerte (UH-60: NASA GenHel).
const HD = {
  h300: { id: 'schweizer-300c', n: 'Schweizer 300C', k: '300C', typ: 'Fully articulated', kurz: 'Articulated', N: 3, R: 4.09, c: 0.171, om: 49.3, m: 930, I: 81, mb: 14.5, e: 0.015, nz: 0.30, dz: 0.22, dir: 1, h: 1.55, Ix: 330, Iy: 1000, P: 130e3, f: 0.9, stop: 2.2, sm: 0.055 },
  r44: { id: 'r44', n: 'Robinson R44', k: 'R44', typ: 'Teetering (semi-rigid)', kurz: 'Teetering', N: 2, R: 5.03, c: 0.254, om: 42.7, m: 1134, I: 200, mb: 23, e: 0, nz: 0, dz: 0, dir: 1, h: 1.85, Ix: 420, Iy: 1500, P: 145e3, f: 0.8, stop: 1.4, sm: 0.05 },
  h125: { id: 'h125', n: 'Airbus H125', k: 'H125', typ: 'Starflex (hinges replaced by a flexible star)', kurz: 'Starflex', N: 3, R: 5.345, c: 0.35, om: 40.8, m: 2250, I: 320, mb: 34, e: 0.052, nz: 0.62, dz: 0.05, dir: -1, h: 1.75, Ix: 1100, Iy: 4000, P: 390e3, f: 1.0, stop: 2.4, sm: 0.05 },
  h145: { id: 'h145', n: 'Airbus H145', k: 'H145', typ: 'Bearingless (hingeless)', kurz: 'Bearingless', N: 5, R: 5.4, c: 0.31, om: 40.1, m: 3800, I: 300, mb: 31, e: 0.095, nz: 0.68, dz: 0.04, dir: 1, h: 1.8, Ix: 2100, Iy: 7000, P: 700e3, f: 1.3, stop: 1.6, sm: 0.05 },
  uh60: { id: 'uh-60', n: 'Sikorsky UH-60L', k: 'UH-60', typ: 'Fully articulated, elastomeric bearings', kurz: 'Elastomeric', N: 4, R: 8.18, c: 0.527, om: 27.02, m: 8000, I: 2050, mb: 105, e: 0.0466, nz: 0.27, dz: 0.3, dir: 1, h: 2.0, Ix: 7632, Iy: 54200, P: 1350e3, f: 2.6, stop: 2.8, sm: 0.05 },
};
const KEYS_H = ['h300', 'r44', 'h125', 'h145', 'uh60'];
/* ---------- Kennwerte ---------- */
const nu2 = H => 1 + 1.5 * H.e / (1 - H.e);                                       // Quadrat der Schlageigenfrequenz je Umdrehung
const lock = (H, rho) => (rho || RHO0) * ACL * H.c * Math.pow(H.R, 4) / H.I;      // Lock-Zahl: Luftkraft gegen Trägheit
const lagOf = H => Math.atan2(lock(H) / 8, nu2(H) - 1);                           // Nacheilung (Phase lag) der Blattantwort im Schwebeflug, rad
const hubK = (H, nr) => H.N / 2 * H.I * H.om * H.om * (nr === undefined ? 1 : nr * nr) * (nu2(H) - 1);   // Nabenmoment je rad Neigung der Rotorebene, Nm
const thrK = (H, mass, g) => mass * G * g * H.h;                                  // Moment aus dem geneigten Schub, Nm je rad
const cfOf = (H, nr) => H.mb * H.om * H.om * nr * nr * H.R * 0.5;                 // Fliehkraft eines Blatts, N
/* Konuswinkel im Gleichgewicht von Auftrieb, Fliehkraft und Blattgewicht; unter etwa 25 % Drehzahl liegt das Blatt am Anschlag */
function coneOf(H, mass, nr, g) {
  const L = mass * G * g / H.N * 0.72 * H.R, W = H.mb * G * H.R * 0.5, k = H.I * H.om * H.om * nr * nr * nu2(H);
  return clampR((L - W) / Math.max(k, 1), -H.stop * RAD, 14 * RAD);
}
/* Anlassen und Abstellen: Kollektiv unten, kein Auftrieb; die Fliehkraft hebt die hängenden Blätter */
const droopOf = (H, nr) => coneOf(H, 0, Math.max(nr, 0.001), 0);
/* ---------- Kollektiv und Durchfluss für Masse, Drehzahl und Fahrt ---------- */
function colOf(H, u) {
  const nr = u.nr === undefined ? 1 : u.nr, om = H.om * nr, vt = om * H.R, T = u.mass * G * u.g, A = Math.PI * H.R * H.R, ct = T / (RHO0 * A * vt * vt), sig = H.N * H.c / (Math.PI * H.R), mu = (u.v || 0) / vt;
  const al = 0.5 * RHO0 * (u.v || 0) ** 2 * H.f / Math.max(1, T); let li = Math.sqrt(Math.max(0, ct) / 2); for (let i = 0; i < 60; i++) { const l = mu * al + li; li = lerpR(li, ct / (2 * Math.max(1e-4, Math.hypot(mu, l))), 0.35); }
  const lam = mu * al + li, th0 = (2 * ct / (sig * ACL) + lam / 2) / (1 / 3 + mu * mu / 2);
  return { mu, lam, th0, ct, sig, om, vt, al };
}
/* Luftkraftmoment am Blatt (durch gamma geteilt), b = Schlagwinkel, bp = Schlaggeschwindigkeit je rad, beide gegen die Ebene der Taumelscheibe in Ruhe */
function aero(c, psi, th, b, bp) {
  const s = Math.sin(psi), q = Math.cos(psi), m = c.mu;
  return th * (1 / 8 + m * s / 3 + m * m * s * s / 4) - c.lam * (1 / 6 + m * s / 4) - bp * (1 / 8 + m * s / 6) - b * m * q * (1 / 6 + m * s / 4);
}
/* ---------- Eingeschwungener Zustand eines Blatts bei festem Rumpf: Tabelle über den Umlauf ---------- */
const NT = 72;
function steady(H, u, tc, ts) {
  const c = colOf(H, u), g = lock(H), v = nu2(H), nT = 14, dp = 2 * Math.PI / NT, W = H.mb * G * H.R * 0.5 / (H.I * c.om * c.om);
  let b = coneOf(H, u.mass, u.nr === undefined ? 1 : u.nr, u.g), bp = 0; const f = (p, x, y) => -v * x - W + g * aero(c, p, c.th0 + tc * Math.cos(p) + ts * Math.sin(p), x, y), T = [];
  for (let i = 0; i < NT * nT; i++) {
    const p = i * dp; if (i >= NT * (nT - 1)) T.push(b);
    const k1 = bp, l1 = f(p, b, bp), k2 = bp + dp / 2 * l1, l2 = f(p + dp / 2, b + dp / 2 * k1, k2), k3 = bp + dp / 2 * l2, l3 = f(p + dp / 2, b + dp / 2 * k2, k3), k4 = bp + dp * l3, l4 = f(p + dp, b + dp * k3, k4);
    b += dp / 6 * (k1 + 2 * k2 + 2 * k3 + k4); bp += dp / 6 * (l1 + 2 * l2 + 2 * l3 + l4);
  }
  let b0 = 0, bc = 0, bs = 0; T.forEach((x, i) => { b0 += x / NT; bc += 2 * x * Math.cos(i * dp) / NT; bs += 2 * x * Math.sin(i * dp) / NT; });
  return { T, b0, bc, bs, A: -bc, B: H.dir * bs, c };
}
/* Zyklische Verstellung (tc, ts), die die Rotorebene um A und B gegen die Welle neigt (linear, deshalb drei Läufe) */
function cycFor(H, u, A, B) {
  const o = steady(H, u, 0, 0), d = 0.02, p = steady(H, u, d, 0), q = steady(H, u, 0, d), a = (p.A - o.A) / d, b = (q.A - o.A) / d, e = (p.B - o.B) / d, f = (q.B - o.B) / d, D = a * f - b * e, x = A - o.A, y = B - o.B;
  return [(x * f - b * y) / D, (a * y - e * x) / D];
}
/* ---------- Bewegung in der Zeit ---------- */
function newRot(H) { return { H, psi: 0, e: Array(H.N).fill(0.05), de: Array(H.N).fill(0), z: Array(H.N).fill(0), dz: Array(H.N).fill(0), ph: 0, th: 0, p: 0, q: 0, A: 0, B: 0, b0: 0.05, x: 0, vx: 0, t: 0 }; }
const psiOf = (r, i) => r.psi + i * 2 * Math.PI / r.H.N;
const attAt = (r, dx, dz) => r.th * dx - r.ph * dz;
const betaOf = (r, i) => { const p = psiOf(r, i); return r.e[i] - attAt(r, -Math.cos(p), r.H.dir * Math.sin(p)); };
/* u: { mass, g, nr, v, tc, ts, free (Rumpf dreht frei), c (aus colOf) }. dt = Sekunden; die Schrittweite wird innen begrenzt */
function stepRot(r, u, dt) {
  const H = r.H, om = H.om * u.nr, n = Math.max(1, Math.ceil(om * dt / 0.045)), h = dt / n, N = H.N, v = nu2(H), g = lock(H), c = u.c || (u.c = colOf(H, u)), W = H.mb * G * H.R * 0.5 / (H.I * om * om), Kh = H.I * om * om * (v - 1), ct = coneOf(H, u.mass, u.nr, u.g), qz = H.nz ? H.P * u.mass / H.m * u.g / (u.nr * H.om) / (N * H.I * om * om) : 0;
  for (let j = 0; j < n; j++) {
    const dp = om * h; let mp = 0, mr = 0, sA = 0, sB = 0, s0 = 0; const ac = [];
    for (let i = 0; i < N; i++) {
      const p = psiOf(r, i), s = Math.sin(p), q = Math.cos(p), dx = -q, dz = H.dir * s, dx1 = s, dz1 = H.dir * q, b = r.e[i] - attAt(r, dx, dz), ba = r.de[i] - attAt(r, dx1, dz1), bs = ba - (r.q * dx - r.p * dz) / om;
      const th = c.th0 + u.tc * q + u.ts * s; ac[i] = -r.e[i] - (v - 1) * b - W + g * aero(c, p, th, b, ba);
      mp += Kh * b * dx; mr -= Kh * b * dz; const y = b - r.b0; sA += (y * dx + bs * dx1) / N; sB += (y * dz + bs * dz1) / N; s0 += b / N;
      if (H.nz) { const az = -H.nz * H.nz * r.z[i] - 2 * H.dz * H.nz * r.dz[i] - 2 * b * bs + qz; r.dz[i] += az * dp; r.z[i] += r.dz[i] * dp; }
    }
    if (N === 2) { const a = (ac[0] - ac[1]) / 2, m = (r.e[0] + r.e[1]) / 2, m1 = m + (ct - m) * Math.min(1, dp * 0.5), d = (r.de[0] - r.de[1]) / 2 + a * dp, y = (r.e[0] - r.e[1]) / 2 + d * dp; r.de[0] = d; r.de[1] = -d; r.e[0] = m1 + y; r.e[1] = m1 - y; }
    else for (let i = 0; i < N; i++) { r.de[i] += ac[i] * dp; r.e[i] += r.de[i] * dp; }
    const k = Math.min(1, dp * 0.4); r.A += (sA - r.A) * k; r.B += (sB - r.B) * k; r.b0 += (s0 - r.b0) * k;
    if (u.free) { const Th = u.mass * G * u.g * H.h; r.q += (mp + Th * r.A) / H.Iy * h; r.p += (mr - Th * r.B) / H.Ix * h; r.th += r.q * h; r.ph += r.p * h; }
    r.psi += dp; r.t += h; if (r.psi > 2e4 * Math.PI) r.psi -= 2e4 * Math.PI;
  }
  return r;
}
/* ---------- Rumpfantwort als Kurve: Steuerausschlag, der die Rotorebene um 'tilt' nach rechts neigt ---------- */
function respond(H, o) {
  const u = { mass: o.mass || H.m, g: o.g === undefined ? 1 : o.g, nr: 1, v: 0, tc: 0, ts: 0, free: true }, r = newRot(H), cy = cycFor(H, Object.assign({}, u, { g: 1 }), 0, -(o.tilt || 3 * RAD)), T = [], dt = 0.01;
  settle(r, u); r.ph = r.th = r.p = r.q = 0; for (let t = 0; t <= (o.t || 2) + 1e-9; t += dt) { T.push([t, r.ph / RAD, r.p / RAD, -r.B / RAD]); [u.tc, u.ts] = t >= 0.1 ? cy : [0, 0]; stepRot(r, u, dt); }
  return T;
}
function settle(r, u, rev) { const f = u.free; u.free = false; r.q = r.p = 0; stepRot(r, u, (rev || 14) * 2 * Math.PI / (r.H.om * u.nr)); u.free = f; return r; }
/* ---------- Bodenresonanz: seitliche Rumpfbewegung x auf Kufen oder Rädern, Blätter schwenken ----------
   Gekoppelt über die Fliehkräfte der Blattschwerpunkte. gear: 'ok' | 'soft' (weiches Fahrwerk trifft die Schwenkfrequenz), damp: Faktor auf die Schwenkdämpfer */
const KZ = H => H.nz || 1.4;
function newRes(H) { return { H, psi: 0, z: Array(H.N).fill(0), dz: Array(H.N).fill(0), x: 0, vx: 0, t: 0, nr: 1, amp: 0, air: 0 }; }
const resOm = H => H.om * (1 - KZ(H)) * 0.94;                                      // Eigenfrequenz des Rumpfs auf dem Fahrwerk, rad/s: nahe der langsamen Schwenkform bei Betriebsdrehzahl
function stepRes(r, u, dt) {
  const H = r.H, S = H.mb * H.R * 0.5, M = H.mb * H.N / H.sm, wx = Math.abs(H.nz ? resOm(H) : 0.35 * H.om), n = Math.max(1, Math.ceil(H.om * dt / 0.03)), h = dt / n;
  for (let j = 0; j < n; j++) {
    const om = H.om * r.nr, Kx = M * wx * wx * (r.air ? 0.03 : 1), Cx = 2 * (H.nz ? 0.06 : 0.05) * M * wx * (r.air ? 6 : 1), wz = KZ(H) * om, cz = 2 * (H.nz ? H.dz * u.damp + (r.air ? 0.06 : 0) : 0.05) * KZ(H) * H.om; let b = 0; const q = [];
    for (let i = 0; i < H.N; i++) { const p = r.psi + i * 2 * Math.PI / H.N, s = Math.sin(p), k = Math.cos(p); q[i] = -cz * r.dz[i] - wz * wz * r.z[i]; b += (q[i] - om * om * r.z[i]) * k - 2 * om * r.dz[i] * s; }
    let sk = 0; for (let i = 0; i < H.N; i++) { const k = Math.cos(r.psi + i * 2 * Math.PI / H.N); sk += k * k; }
    const ax = (-Cx * r.vx - Kx * r.x + S * b) / (M - S * S / H.I * sk);
    for (let i = 0; i < H.N; i++) { const k = Math.cos(r.psi + i * 2 * Math.PI / H.N); let az = q[i] + S / H.I * ax * k; if (Math.abs(r.z[i]) > 0.3) az -= (r.z[i] - Math.sign(r.z[i]) * 0.3) * 9 * om * om + r.dz[i] * om; r.dz[i] += az * h; r.z[i] += r.dz[i] * h; }
    if (Math.abs(r.x) > 0.3) r.vx *= 1 - Math.min(0.5, 20 * h); r.vx += ax * h; r.x += r.vx * h; r.psi += om * h; r.t += h; r.nr += (u.nr - r.nr) * Math.min(1, h * 0.9);
    r.amp = Math.max(Math.abs(r.x), r.amp * (1 - 1.5 * h));
  }
  return r;
}
const hitRes = r => { r.vx += 0.55; };
if (typeof module !== 'undefined') module.exports = { HD, KEYS_H, nu2, lock, lagOf, hubK, thrK, coneOf, droopOf, cfOf, colOf, steady, cycFor, newRot, stepRot, settle, respond, betaOf, psiOf, newRes, stepRes, hitRes, resOm, RAD, KTM, G, NT, attAt };
