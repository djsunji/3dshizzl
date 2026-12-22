// Der Abgasturbolader, aufgeschnitten: Achse z, Verdichter bei +z, Turbine bei −z, Radius der Räder 1. Die Hälfte mit x < 0 ist weggeschnitten.
// Beide Räder sitzen auf einer Welle und drehen von +z gesehen gegen den Uhrzeigersinn.
const TU = { Rc: 1.62, zC: 1.14, zT: -1.14 };
/* Rad: Schaufeln zwischen Naben- und Aussenlinie; hub, shr: [[r, z], …]; wrap(u): Drehwinkel entlang des Wegs */
function wheelMesh(hub, shr, n, wrap, mat, o) {
  o = o || {}; const g = new T.Group(), M0 = 18, K = 5, pick = (L, u) => { const x = u * (L.length - 1), i = Math.min(L.length - 2, x | 0), w = x - i; const c = (a, b, d, e, t) => 0.5 * ((2 * b) + (-a + d) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (-a + 3 * b - 3 * d + e) * t * t * t), P = k => L[clamp(i + k, 0, L.length - 1)]; return [c(P(-1)[0], P(0)[0], P(1)[0], P(2)[0], w), c(P(-1)[1], P(0)[1], P(1)[1], P(2)[1], w)]; };
  const blade = (a0, u0) => { const pos = [], idx = [], th = o.th || 0.022; for (const s of [-1, 1]) for (let i = 0; i <= M0; i++) for (let k = 0; k <= K; k++) { const u = lerp(u0, 1, i / M0), h = pick(hub, u), q = pick(shr, u), v = k / K, r = lerp(h[0], q[0], v), z = lerp(h[1], q[1], v), a = a0 + wrap(u, v) + s * th * (1 - 0.55 * v) * Math.sin(Math.PI * clamp(i / M0, 0.12, 0.9)) / Math.max(0.35, r); pos.push(r * Math.cos(a), r * Math.sin(a), z); }
    const W = K + 1, b = (M0 + 1) * W; for (let i = 0; i < M0; i++) for (let k = 0; k < K; k++) { const p = i * W + k; idx.push(p, p + 1, p + W, p + 1, p + W + 1, p + W, b + p, b + p + W, b + p + 1, b + p + 1, b + p + W, b + p + W + 1); }
    for (let i = 0; i < M0; i++) { const p = i * W + K; idx.push(p, b + p, p + W, b + p, b + p + W, p + W); } for (const i of [0, M0]) for (let k = 0; k < K; k++) { const p = i * W + k; idx.push(p, b + p, p + 1, b + p, b + p + 1, p + 1); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setIndex(idx); G.computeVertexNormals(); const m = new T.Mesh(G, mat); m.castShadow = true; return m; };
  for (let i = 0; i < n; i++) { g.add(blade(i / n * TAU, 0)); if (o.split) g.add(blade((i + 0.5) / n * TAU, 0.34)); }
  const pr = []; for (let i = 0; i <= 24; i++) { const h = pick(hub, i / 24); pr.push([h[0], h[1]]); } const e = pr[pr.length - 1], s = pr[0], back = o.back; pr.push([e[0], back], [0, back], [0, s[1]]);
  add(g, rev(pr, mat, { seg: 56, crease: 40 }), null, [Math.PI / 2, 0, 0]); return g;
}
// Im gedrehten Drehkörper (rotation.x = 90°) wird y zu z: Profile stehen als [r, z]
const zrev = (parent, prof, mat, o) => add(parent, rev(prof, mat, Object.assign({}, o)), null, [Math.PI / 2, 0, 0]);
const HUBC = [[0.2, 2.02], [0.23, 1.7], [0.34, 1.35], [0.62, 1.1], [1.0, 1.02]], SHRC = [[0.7, 1.96], [0.71, 1.68], [0.76, 1.44], [0.86, 1.29], [1.0, 1.2]];
const HUBT = [[1.0, -1.02], [0.62, -1.1], [0.36, -1.35], [0.25, -1.72], [0.22, -2.05]], SHRT = [[1.0, -1.28], [0.86, -1.37], [0.78, -1.52], [0.76, -1.74], [0.76, -1.95]];
const shrAt = (L, z) => { z = Math.abs(z); const A = L.map(p => [p[0], Math.abs(p[1])]).sort((a, b) => a[1] - b[1]); if (z <= A[0][1]) return A[0][0]; for (let i = 1; i < A.length; i++) if (z <= A[i][1]) return lerp(A[i - 1][0], A[i][0], (z - A[i - 1][1]) / (A[i][1] - A[i - 1][1])); return A[A.length - 1][0]; };
/* Schnecke: Querschnitt wächst mit dem Winkel (gegen den Uhrzeigersinn ab +x), am dicken Ende geht das Rohr tangential weg: dir +1 nach oben (Verdichter), −1 kommt von unten (Turbine) */
function volute(zc, amin, amax, dir, grow) { return (x, y, z, wall) => {
  const r = Math.hypot(x, y); let a = Math.atan2(y, x) / TAU; if (a < 0) a += 1; const k = dir > 0 ? a : 1 - a, rad = lerp(amin, amax, Math.pow(k, 0.85)) + wall, Rc = TU.Rc + (rad - wall - amin) * 0.35;
  const d1 = Math.hypot(r - Rc, z - zc) - rad, Rz = TU.Rc + (amax - amin) * 0.35, yy = y * dir, d2 = Math.max(Math.hypot(x - Rz, z - zc) - (amax + wall), -yy - 0.02, yy - grow); return smin(d1, d2, 0.12); }; }
const EXIT = TU.Rc + (0.5 - 0.24) * 0.35;                                  // x des tangentialen Rohrs
function housing(kind) {
  const c = kind === 'c', zs = c ? 1 : -1, zc = c ? TU.zC : TU.zT, vo = volute(zc, 0.24, 0.5, c ? 1 : -1, 2.5), L = c ? SHRC : SHRT, end = c ? 3.0 : 2.75, thr = c ? 0.13 : 0.16;
  const f = (x, y, z) => {
    const r = Math.hypot(x, y), q = z * zs, zz = q - 1.0;
    const outer = smin(smin(vo(x, y, z, thr), Math.max(r - (0.86 + thr), 1.2 - q, q - end), 0.25), Math.max(r - 1.62, 0.93 - q, q - 1.36), 0.14), fl = Math.max(r - 1.16, end - 0.16 - q, q - end), fy = c ? y : -y;
    const sh = r - (q > 2.0 ? lerp(0.74, 0.84, clamp((q - 2) / 0.6, 0, 1)) : shrAt(L, q) + 0.035), inner = Math.min(vo(x, y, z, 0), Math.max(sh, 1.0 - q), Math.max(r - 1.5, 1.0 - q, q - (c ? 1.19 : 1.27)), Math.max(Math.hypot(x - EXIT, z - zc) - 0.5, -fy));
    return Math.max(Math.min(outer, fl), -inner, 0.93 - q);
  };
  const zlo = c ? 0.5 : -3.1, zhi = c ? 3.15 : -0.5; const g = cast(f, [-0.1, -2.75, zlo], [2.75, 2.75, zhi], 0.045, c ? MATS.comp : MATS.turb, 0, 0, 1);
  add(g, rev([[0.5, -0.08], [0.8, -0.08], [0.8, 0.08], [0.5, 0.08]], c ? MATS.comp : MATS.turb, { seg: 40 }), [EXIT, c ? 2.42 : -2.42, zc]); bolts(g, [0, 1, 2, 3, 4, 5].map(i => [EXIT + 0.7 * Math.cos(i * 60 * DEG), c ? 2.42 : -2.42, zc + 0.7 * Math.sin(i * 60 * DEG)]), [0, 1, 0], 0.055, 0.26); return g;
}
let geoC = null, geoT = null;
function makeTurbo(only) {
  const g = new T.Group(), spin = new T.Group(); g.add(spin); const U = { g, spin };
  const cw = wheelMesh(HUBC, SHRC, 6, (u, v) => -1.15 * Math.pow(u, 1.0) + 0.0 * v, MATS.wheel, { split: true, back: 0.96 }); spin.add(cw);
  geoC = geoC || housing('c'); g.add(geoC.clone());
  add(g, rev([[0.86, 0], [1.0, 0], [1.0, 0.12], [0.86, 0.12]], MATS.bolt, { seg: 40 }), [0, 0, 3.0], [Math.PI / 2, 0, 0]);
  zrev(spin, [[0, 2.02], [0.13, 2.02], [0.13, 2.14], [0.09, 2.24], [0, 2.24]], MATS.bolt, { seg: 6 });
  if (only === 'c') return U;
  const tw = wheelMesh(HUBT, SHRT, 11, (u, v) => 0.95 * u * u, MATS.inconel, { back: -0.96, th: 0.03 }); spin.add(tw); geoT = geoT || housing('t'); g.add(geoT.clone());
  // Welle, Lagerbuchsen, Dichtungen
  zrev(spin, [[0, -1.0], [0.2, -1.0], [0.2, -0.86], [0.15, -0.82], [0.15, 0.8], [0.11, 0.86], [0.11, 1.0], [0, 1.0]], MATS.shaft, { seg: 32 });
  for (const z of [-0.5, 0.42]) zrev(g, [[0.165, z - 0.16], [0.25, z - 0.16], [0.25, z + 0.16], [0.165, z + 0.16]], M.bronze, { seg: 36, a0: 0, len: Math.PI });
  zrev(g, [[0.17, 0.68], [0.42, 0.68], [0.42, 0.76], [0.17, 0.76]], M.bronze, { seg: 36, len: Math.PI });
  // Lagergehäuse: Guss, unten Ölrücklauf, oben Zulauf mit Bohrungen zu beiden Lagern
  const f = (x, y, z) => { const r = Math.hypot(x, y), az = Math.abs(z); const o = smin(smin(Math.max(r - 0.62, az - 0.9), Math.max(r - 1.42, 0.7 - az, az - 0.93), 0.22), Math.max(Math.hypot(x, z) - 0.3, Math.abs(y) - 1.0), 0.12), o2 = Math.min(o, Math.max(Math.abs(x) - 0.42, Math.abs(z) - 0.42, Math.abs(Math.abs(y) - 1.02) - 0.07));
    const bore = Math.max(r - 0.262, az - 0.78), hole = Math.max(r - 0.16, az - 1.2), cav = smin(Math.max(Math.hypot(y + 0.02, x) - 0.44, Math.abs(z + 0.03) - 0.24), Math.max(Math.hypot(x, z + 0.03) - 0.2, y), 0.1), gal = Math.min(Math.max(Math.hypot(x, z + 0.03) - 0.075, -y), sCap(x, y, z, [0, 0.62, -0.03], [0, 0.22, -0.5], 0.05), sCap(x, y, z, [0, 0.62, -0.03], [0, 0.22, 0.42], 0.05)); return Math.max(o2, -Math.min(bore, hole, cav, gal)); };
  g.add(cast(f, [-0.1, -1.25, -1.05], [1.55, 1.55, 1.05], 0.04, MATS.iron, 0, 0, 1, MATS.cutB));
  add(g, rev([[0.86, 0], [1.0, 0], [1.0, 0.12], [0.86, 0.12]], MATS.bolt, { seg: 40 }), [0, 0, -2.87], [Math.PI / 2, 0, 0]);
  // Öl im Lager
  U.oilF = [flow(g, [way([[0, 1.35, -0.03], [0, 0.62, -0.03], [0, 0.2, -0.5], [-0.02, -0.2, -0.5], [0, -0.42, -0.1], [0, -1.3, -0.03]], 0.12), way([[0, 1.35, -0.03], [0, 0.62, -0.03], [0, 0.2, 0.42], [-0.02, -0.2, 0.42], [0, -0.42, 0.04], [0, -1.3, -0.03]], 0.12)], { n: 26, size: 0.06, v: 1.4, col: FL.oil })];
  // Luft und Abgas durch die Räder: axial hinein, mit dem Rad gedreht, in der Schnecke herum und tangential hinaus (Turbine umgekehrt)
  const path = (k, a1, L, c) => { const P = [], lane = 0.45 + 0.12 * (k % 3); for (let i = 0; i <= 5; i++) P.push(V(Math.cos(a1 - 1.6) * lane, Math.sin(a1 - 1.6) * lane, 3.3 - i * 0.26)); for (let i = 0; i <= 8; i++) { const u = i / 8, r = lerp(lane, 1.2, Math.pow(u, 1.8)), z = lerp(1.95, 1.12, Math.pow(u, 0.7)), a = a1 - 1.6 + 1.4 * u; P.push(V(Math.cos(a) * r, Math.sin(a) * r, z)); } const n = Math.max(3, Math.round((TAU - a1) / 0.22)); for (let i = 1; i <= n; i++) { const a = a1 - 0.2 + (TAU - a1 + 0.2) * i / n; P.push(V(Math.cos(a) * TU.Rc, Math.sin(a) * TU.Rc, 1.14)); } P.push(V(EXIT, 1.0, 1.14), V(EXIT, 2.5, 1.14)); return P; };
  const crv = P => new T.CatmullRomCurve3(P, false, 'centripetal'), A = [0.5, 1.6, 2.7, 3.8, 4.9];
  U.cF = flow(g, A.map((a, k) => crv(path(k, a))), { n: 90, size: 0.075, v: 3, rad: 0.1, seed: 5 });
  U.tF = flow(g, A.map((a, k) => crv(path(k, a).map(p => V(p.x, -p.y, -p.z)).reverse().map(p => p))), { n: 100, size: 0.075, v: 3, rad: 0.1, seed: 9 });
  return U;
}
