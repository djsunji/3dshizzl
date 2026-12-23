// Rechenkern ohne Bild (auch mit node prüfbar): Massen und Hebelarme der R44 und der H145, Schwerpunkt längs und quer, Grenzen,
// Hängelage unter dem Rotor, nötiger Steuerknüppel im Schweben und im Reiseflug, dazu der Schwebeflug als Rechnung mit Kufen am Boden.
// Arme in mm hinter der Bezugsebene (STA 0), quer in mm von der Mittelebene, rechts positiv. Massen in kg. Winkel im Bogenmass, wo nichts steht.
const D2 = Math.PI / 180, G = 9.80665, KTM = 0.514444, RHO = 1.225;
const clampR = (x, a, b) => Math.min(b, Math.max(a, x)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const FUEL = 0.72, JET = 0.8;                                                        // kg je Liter
// xm: Rotormast (mm), H: Rotornabe über dem Schwerpunkt (m), K: Rückstellmoment des Rotorkopfs (N·m je rad), stop: Anschläge des Steuerknüppels (Grad)
const TYP = {
  r44: { n: 'Robinson R44', xm: 2540, H: 1.8, K: 0, cg: 1.35, R: 5.03, I: [560, 1700], f: 0.7, pw: 142e3, om: 41.9, lt: 5.9, htr: 0.6, stab: 4, vmax: 120,
    stop: { f: 14, a: 14, l: 8, r: 6.5 }, sk: [0.95, -1.25, 0.95], bem: [683, 2697, 5], mtom: 1134, mmin: 726,
    fwd: [[726, 2337], [1043, 2337], [1134, 2362]], aft: [[726, 2604], [953, 2604], [1043, 2546], [1134, 2489]], lat: x => x <= 2540 ? 76 : lerpR(76, 38, clampR((x - 2540) / 64, 0, 1)),
    items: [
      { id: 'pf', n: 'Pilot, front right', s: 'Pilot', max: 136, x: 1257, y: 310, k: 'p' }, { id: 'pl', n: 'Passenger, front left', s: 'Front left', max: 136, x: 1257, y: -264, k: 'p' },
      { id: 'ar', n: 'Passenger, aft right', s: 'Aft right', max: 136, x: 2019, y: 310, k: 'p' }, { id: 'al', n: 'Passenger, aft left', s: 'Aft left', max: 136, x: 2019, y: -310, k: 'p' },
      { id: 'bf', n: 'Bags under front left seat', s: 'Front bags', max: 23, x: 1118, y: -292, k: 'b' }, { id: 'ba', n: 'Bags under aft left seat', s: 'Aft bags', max: 23, x: 2019, y: -310, k: 'b' }],
    tanks: [{ id: 'aux', n: 'Auxiliary tank', full: 46.3, x: 2591, y: 330 }, { id: 'main', n: 'Main tank', full: 80.3, x: 2692, y: -343 }], burn: 41, rho: FUEL },
  h145: { n: 'Airbus H145', xm: 4500, H: 1.9, K: 150e3, cg: 1.5, R: 5.4, I: [2800, 9500], f: 1.5, pw: 520e3, om: 40, lt: 6.3, htr: 0.4, stab: 1.5, vmax: 130,
    stop: { f: 12, a: 12, l: 8, r: 8 }, sk: [1.7, -1.35, 1.2], bem: [2250, 4640, 0], mtom: 3800, mmin: 2000,
    fwd: [[2000, 4347], [2400, 4347], [3800, 4383]], aft: [[2000, 4700], [3800, 4550]], lat: (x, m) => m <= 3000 ? 100 : 80,
    items: [
      { id: 'pf', n: 'Pilot, front right', s: 'Pilot', max: 136, x: 2640, y: 400, k: 'p' }, { id: 'pl', n: 'Crew, front left', s: 'Front left', max: 136, x: 2640, y: -400, k: 'p' },
      { id: 'op', n: 'Hoist operator, right door', s: 'Hoist operator', max: 136, x: 3850, y: 560, k: 'o' }, { id: 'al', n: 'Paramedic, aft left', s: 'Paramedic', max: 136, x: 5050, y: -550, k: 'p' }, { id: 'ar', n: 'Passenger, aft right', s: 'Aft right', max: 136, x: 5050, y: 550, k: 'p' },
      { id: 'ho', n: 'Load on the hoist hook', s: 'Hoist load', max: 272, x: 3350, y: 1420, k: 'h' }],
    tanks: [{ id: 'main', n: 'Fuel', full: 723, x: 4330, y: 0 }], burn: 260, rho: JET },
};
const poly = (P, m) => { if (m <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (m <= P[i][0]) return lerpR(P[i - 1][1], P[i][1], (m - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
// Tankinhalt: der Zusatztank der R44 läuft in den Haupttank und ist zuerst leer
function tanks(t, kg) { const o = {}; let r = kg; for (let i = t.tanks.length - 1; i >= 0; i--) { const q = t.tanks[i]; o[q.id] = clampR(r, 0, q.full); r -= o[q.id]; } return o; }
const fuelMax = t => t.tanks.reduce((a, q) => a + q.full, 0);
// Zeilen des Ladeblatts: [Name, Masse, Arm längs, Arm quer]
function rows(ty, L, fuel) {
  const t = TYP[ty], R = [{ id: 'bem', n: 'Basic empty mass', s: 'Empty', m: t.bem[0], x: t.bem[1], y: t.bem[2] }], T = tanks(t, fuel);
  if (ty === 'r44' && L.doors) R.push({ id: 'dl', n: 'Left doors removed', s: 'Doors off', m: -6.6, x: 1575, y: -597 });
  for (const q of t.items) if (L[q.id]) R.push({ id: q.id, n: q.n, s: q.s, m: L[q.id], x: q.x, y: q.y, k: q.k });
  for (const q of t.tanks) if (T[q.id] > 0.05) R.push({ id: q.id, n: q.n, s: q.n, m: T[q.id], x: q.x, y: q.y, k: 'f' });
  return R;
}
function sum(R) { let m = 0, a = 0, b = 0; for (const r of R) { m += r.m; a += r.m * r.x; b += r.m * r.y; } return { m, Mx: a, My: b, x: a / m, y: b / m }; }
const limits = (ty, m, x) => { const t = TYP[ty]; return { fwd: poly(t.fwd, m), aft: poly(t.aft, m), lat: t.lat(x, m) }; };
function cgOf(ty, L, fuel) { const c = sum(rows(ty, L, fuel)), l = limits(ty, c.m, c.x), t = TYP[ty]; c.lim = l; c.bad = { m: c.m > t.mtom + 0.05, f: c.x < l.fwd - 0.05, a: c.x > l.aft + 0.05, l: c.y < -l.lat - 0.05, r: c.y > l.lat + 0.05 }; c.ok = !Object.values(c.bad).some(v => v); return c; }
/* ---------- Hängelage und Steuerknüppel ---------- */
// a: Neigung der Rotorebene gegen den Mast nach vorn, b: nach rechts. Der Rotorschub muss durch den Schwerpunkt gehen, der Kopf der H145 hilft mit einem Moment.
const HT = (t, m) => m * G * t.H + t.K;
const blow = (t, V) => 0.42 * V / (t.om * t.R);                                      // Die Rotorebene kippt mit der Fahrt nach hinten: so viel muss der Steuerknüppel nach vorn
const stabM = (t, V) => V > 0 ? t.stab * D2 * Math.pow(V / (110 * KTM), 2) : 0;       // Höhenflosse drückt das Heck hinunter
const Ttr = (t, V) => t.pw / t.om / t.lt * (1 - 0.45 * sst(5, 30, Math.abs(V)));      // Schub des Heckrotors nach rechts (N)
// V: Fahrt durch die Luft nach vorn (m/s), W: Luft von links nach rechts gesehen vom Hubschrauber (Seitwärtsfahrt nach rechts)
function trim(ty, m, x, y, V, U) {
  const t = TYP[ty], w = m * G, d = (t.xm - x) / 1000, k = HT(t, m), a = -d * w / k + stabM(t, V || 0), F = Ttr(t, V || 0), b = -(y / 1000 * w + t.htr * F) / k;
  const dr = 0.5 * RHO * (V || 0) * Math.abs(V || 0) * t.f / w; return { a, b, pit: a - dr, rol: -F / w - b, c1: a + blow(t, V || 0), c2: b + blow(t, U || 0), dr };
}
const trimOf = (ty, c, V, U) => trim(ty, c.m, c.x, c.y, V, U);
// Rest bis zum Anschlag in Grad: vorn, hinten, links, rechts
const rest = (ty, q) => { const s = TYP[ty].stop; return { f: s.f - q.c1 / D2, a: s.a + q.c1 / D2, l: s.l + q.c2 / D2, r: s.r - q.c2 / D2 }; };
// Höchste Fahrt, bei der der Steuerknüppel noch 10 % Reserve nach vorn hat (kt)
function vStick(ty, c, res) { const t = TYP[ty]; for (let v = 0; v <= t.vmax + 20; v++) if (trimOf(ty, c, v * KTM).c1 / D2 > t.stop.f * (1 - (res === undefined ? 0.1 : res))) return v; return null; }
// Verschieben und Zuladen
const shift = (m, d, M) => m * d / M, addCg = (M, x, m, xa) => (M * x + m * xa) / (M + m);

/* ---------- Schwebeflug als Rechnung: Höhe, Ort, Längs- und Querneigung, Kufen mit Federn ---------- */
const NEWS = () => ({ t: 0, x: 0, z: 0, h: 0, vx: 0, vz: 0, vh: 0, pit: 0, rol: 0, q: 0, p: 0, c1: 0, c2: 0, T: 0, a0: 0, b0: 0, u: 0, gnd: 4, ph: 'ground', sat: 0 });
// e: { ty, c (cgOf), wx, wz (Wind, Bewegung der Luft im Bild), mode 'ground' | 'hover' | 'fwd', V (m/s), hd (Höhe), hand: [vor, rechts] in rad oder null }
function step(s, e, dt) {
  const t = TYP[e.ty], m = e.c.m, W = m * G, d = (t.xm - e.c.x) / 1000, y = e.c.y / 1000, st = t.stop, u = s.vx - e.wx, v = s.vz - e.wz, TR = Ttr(t, u); s.u = u;
  // Blatthebel
  const up = e.mode !== 'ground'; let Tw; if (!up) Tw = s.gnd && s.vh > -0.4 ? Math.max(0, s.T - W * 0.6 * dt) : W * clampR(1 + 1.6 * (-0.45 - s.vh), 0.6, 1.2);
  else if (s.T < W * 0.985 && s.gnd) Tw = s.T + W * (s.T < W * 0.7 ? 0.45 : 0.16) * dt; else Tw = W * clampR(1 + (0.9 * clampR(e.hd - s.h, -1.5, 1.5) - 1.3 * s.vh) * 0.35, 0.5, 1.35) / Math.max(0.7, Math.cos(s.rol) * Math.cos(s.pit)); s.T += clampR(Tw - s.T, -W * 1.2 * dt, W * 1.2 * dt); if (s.T < 0) s.T = 0; const L = s.T / W;
  // Pilot: tastet sich an die Mitte heran, die der Schwerpunkt verlangt; der Stick hat Anschläge. Selbst geflogen (hand) dämpft eine Hilfe Drehung und Drift
  const q = trim(e.ty, m, e.c.x, e.c.y, u, v), near = sst(0.35, 0.95, L), ta = Math.min(1, dt / 0.45); s.a0 += (q.a * near - s.a0) * ta; s.b0 += (q.b * near - s.b0) * ta;
  let ax, az; if (e.mode === 'fwd') ax = clampR(0.5 * (e.V - s.vx), -1.1, 1.3); else ax = clampR(-0.3 * (s.x - (e.x0 || 0)) - 0.95 * s.vx, -1.6, 1.6); az = clampR(-0.3 * (s.z - (e.z0 || 0)) - 0.95 * s.vz, -1.4, 1.4);
  let c1, c2; const pd = s.a0 - q.dr - ax / G, rd = -TR / W - s.b0 + az / G * 1;
  if (e.hand) { c1 = e.hand[0] + 0.5 * (s.pit - q.pit) + 0.28 * s.q - 0.045 * s.vx; c2 = e.hand[1] - 0.5 * (s.rol - q.rol) - 0.24 * s.p - 0.045 * s.vz; }
  else { c1 = s.a0 + blow(t, u) + 0.5 * (s.pit - pd) * near + 0.25 * s.q; c2 = s.b0 + blow(t, v) - 0.5 * (s.rol - rd) * near - 0.2 * s.p; }
  const C1 = clampR(c1, -st.a * D2, st.f * D2), C2 = clampR(c2, -st.l * D2, st.r * D2), r = 1.6 * dt; s.sat = Math.abs(C1 - c1) + Math.abs(C2 - c2) > 0.004 ? s.sat + dt : 0; s.c1 += clampR(C1 - s.c1, -r, r); s.c2 += clampR(C2 - s.c2, -r, r);
  // Rotorebene gegen den Mast; beim Drehen des Rumpfs bleibt sie etwas zurück (Dämpfung)
  const a = s.c1 - blow(t, u) + 0.09 * s.q, b = s.c2 - blow(t, v) - 0.09 * s.p, kl = s.T * t.H + t.K * Math.min(1, L);
  let My = -kl * a - s.T * d + stabM(t, u) * HT(t, m), Mx = kl * b + s.T * y + t.htr * TR * Math.min(1, L); // My: Nase hoch, Mx: rechts hinunter
  const ft = a - s.pit, fr = b + s.rol; let Fx = s.T * Math.sin(ft) - 0.5 * RHO * u * Math.abs(u) * t.f, Fz = s.T * Math.sin(fr) + TR * Math.min(1, L) - 0.5 * RHO * v * Math.abs(v) * t.f * 3, Fy = s.T * Math.cos(ft) * Math.cos(fr) - W; s.gnd = 0;
  if (s.h < 0.6) for (const X of [t.sk[0] - d, t.sk[1] - d]) for (const Z of [t.sk[2] - y, -t.sk[2] - y]) {
    const p = -(s.h + X * Math.sin(s.pit) - Z * Math.sin(s.rol) + (t.cg - 0) * (2 - Math.cos(s.pit) - Math.cos(s.rol)) * 0); if (p <= 0) continue; s.gnd++; const k = W / 4 / 0.03, vp = -(s.vh + X * s.q - Z * s.p), N = Math.max(0, k * p + 0.7 * Math.sqrt(k * m) * 0.9 * vp), rx = clampR(-s.vx * 6, -1, 1) * 0.5 * N, rz = clampR(-s.vz * 6, -1, 1) * 0.5 * N;
    Fy += N; Fx += rx; Fz += rz; My += N * X + rx * t.cg; Mx += -N * Z - rz * t.cg;
  }
  s.vx += Fx / m * dt; s.vz += Fz / m * dt; s.vh += Fy / m * dt; s.q += My / t.I[1] * dt; s.p += Mx / t.I[0] * dt; s.x += s.vx * dt; s.z += s.vz * dt; s.h += s.vh * dt; s.pit += s.q * dt; s.rol += s.p * dt; s.t += dt; s.ph = s.gnd === 4 || (s.gnd && L < 0.9) ? 'ground' : s.gnd ? 'light' : 'air';
  if (s.h < -0.3) { s.h = -0.3; s.vh = Math.max(0, s.vh); }
}
const sim = (e, T, s, f) => { s = s || NEWS(); const n = Math.round(T * 240); for (let i = 0; i < n; i++) { step(s, e, 1 / 240); if (f) f(s); } return s; };
// Beispiele der Beladung
const CASES = {
  r44: {
    two: ['Two on board', { pf: 80, pl: 75 }, 100], four: ['Four on board', { pf: 80, pl: 65, ar: 65, al: 70 }, 90], heavy: ['Two heavy in front', { pf: 120, pl: 120 }, 126.6], light: ['Light pilot alone', { pf: 50 }, 126.6], solo: ['Pilot alone', { pf: 80 }, 100], right: ['All on the right', { pf: 136, ar: 136 }, 40], split: ['One on each side', { pf: 136, al: 136 }, 40], over: ['Too heavy', { pf: 95, pl: 95, ar: 95, al: 95, ba: 15 }, 126.6] },
  h145: { crew: ['Crew of four', { pf: 85, pl: 85, op: 85, al: 85 }, 450], hoist1: ['One person on the hook', { pf: 85, pl: 85, op: 85, al: 85, ho: 90 }, 450], hoist2: ['Heavy hoist load', { pf: 85, pl: 85, op: 85, al: 85, ho: 230 }, 450], front: ['Two heavy in front', { pf: 136, pl: 136 }, 723], full: ['Five and full tanks', { pf: 85, pl: 85, op: 85, al: 85, ar: 85 }, 723] },
};
if (typeof module !== 'undefined') module.exports = { D2, G, KTM, TYP, CASES, NEWS, tanks, fuelMax, rows, sum, limits, cgOf, trim, trimOf, rest, vStick, shift, addCg, step, sim, blow, stabM, poly, clampR };
