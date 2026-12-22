/* F-35B, Teil 10: Zelle. Bug mit Seitenkante, breiter Rumpf mit Rücken über dem Hubgebläse, Einläufe ohne Grenzschichtplatte (Beule am Rumpf), Y-förmiger Luftkanal zum einen Triebwerk, Kanzel, Seitenflossen und innere Struktur.
   Länge 15,60 m, Spannweite 10,70 m, Höhe 4,36 m, Flügelfläche 42,7 m². Umrisse aus Rissen gemessen, Innenformen geschätzt.
   d = Abstand von der Bugspitze nach hinten. Querschnitt [oben, Kante, unten, halbe Breite an der Kante, halbe Breite des Buckels, Form des Buckels, halbe Breite unten, Kastenform unten 0..1]. */
const bodyC = curve([
  [0, 1.759, 1.757, 1.755, 0.005, 0.005, 0.6, 0.004, 0], [0.05, 1.786, 1.757, 1.719, 0.042, 0.042, 0.6, 0.02, 0], [0.15, 1.842, 1.76, 1.68, 0.112, 0.112, 0.6, 0.05, 0], [0.3, 1.916, 1.765, 1.59, 0.188, 0.188, 0.6, 0.09, 0], [0.5, 2.0, 1.775, 1.489, 0.277, 0.277, 0.6, 0.13, 0], [0.8, 2.092, 1.79, 1.405, 0.392, 0.392, 0.6, 0.19, 0], [1.2, 2.21, 1.81, 1.30, 0.487, 0.487, 0.6, 0.26, 0.05],
  [1.6, 2.32, 1.83, 1.25, 0.548, 0.548, 0.58, 0.32, 0.15], [1.85, 2.41, 1.84, 1.232, 0.582, 0.582, 0.56, 0.35, 0.22], [2.1, 2.45, 1.85, 1.22, 0.612, 0.612, 0.55, 0.38, 0.3], [2.5, 2.48, 1.865, 1.204, 0.66, 0.66, 0.55, 0.43, 0.42], [3.0, 2.53, 1.88, 1.176, 0.715, 0.715, 0.55, 0.49, 0.55], [3.5, 2.63, 1.89, 1.153, 0.78, 0.78, 0.55, 0.55, 0.68], [3.9, 2.80, 1.90, 1.135, 0.83, 0.83, 0.53, 0.59, 0.78],
  [4.23, 3.08, 1.905, 1.12, 0.865, 0.865, 0.5, 0.62, 0.85], [4.6, 3.072, 1.91, 1.10, 0.91, 0.91, 0.5, 0.65, 0.9], [5.2, 3.035, 1.92, 1.07, 0.98, 0.98, 0.5, 0.68, 1], [6.0, 2.995, 1.93, 0.97, 1.05, 1.05, 0.5, 0.7, 1], [6.8, 2.955, 1.93, 0.93, 1.05, 1.05, 0.5, 0.7, 1]
]);
const wideC = curve([      // Rumpf mit Schulter und Einläufen; vor d = 6 nur aussen als Einlaufverkleidung gebaut
  [5.0, 3.05, 2.06, 1.10, 1.685, 1.12, 0.62, 1.32, 1], [5.5, 3.0, 2.045, 1.047, 1.708, 1.16, 0.64, 1.36, 1], [6.0, 2.995, 2.03, 0.97, 1.73, 1.20, 0.66, 1.40, 1], [6.5, 2.95, 2.02, 0.92, 1.75, 1.24, 0.68, 1.43, 1], [7.1, 2.945, 2.01, 0.925, 1.775, 1.27, 0.70, 1.45, 1], [8.0, 2.875, 2.0, 0.93, 1.80, 1.30, 0.72, 1.46, 1], [9.0, 2.84, 2.0, 0.90, 1.80, 1.32, 0.74, 1.46, 1], [10.0, 2.816, 2.0, 0.905, 1.80, 1.32, 0.74, 1.44, 1], [11.0, 2.788, 2.0, 0.913, 1.78, 1.28, 0.72, 1.40, 1],
  [11.7, 2.77, 2.0, 0.93, 1.76, 1.22, 0.70, 1.32, 0.95], [12.2, 2.74, 2.0, 0.995, 1.74, 1.14, 0.66, 1.20, 0.85], [12.8, 2.69, 1.99, 1.095, 1.71, 1.04, 0.6, 1.0, 0.7], [13.35, 2.60, 1.97, 1.205, 1.68, 0.92, 0.52, 0.8, 0.55]
]);
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
const humpY = (c, z) => c[1] + (c[0] - c[1]) * Math.pow(Math.max(0, 1 - Math.pow(z / c[4], 2)), c[5]);
const topAt = (C, d, z) => humpY(C(d), Math.min(Math.abs(z), C(d)[3]));
const sideAt = (C, d, y) => { const c = C(d), t = clamp((c[1] - y) / (c[1] - c[2]), 0, 1), e = c[3] * Math.sqrt(Math.max(0, 1 - t * t)); return lerp(e, lerp(c[3], c[6], t), c[7]); };          // halbe Breite unterhalb der Kante
const deckY = (d, z) => Math.max(d < 6.8 ? (Math.abs(z) < bodyC(d)[3] ? topAt(bodyC, d, z) : -9) : -9, d > 6 ? topAt(wideC, d, z) : -9);
const bellyY = d => (d > 6 ? wideC : bodyC)(d)[2];
/* Rechte Hälfte des Querschnitts von oben Mitte über die Kante nach unten Mitte: [y, z] */
const NT = 22, NSD = 10, NB = 14;
function halfOf(C, d, off) {
  const c = C(d), R = [], o = off || 0;
  for (let i = 0; i <= NT; i++) { const z = c[3] * Math.sin(i / NT * PI / 2); R.push([humpY(c, z) + (i === NT ? 0 : o), z + (i === NT ? o * 1.5 : 0)]); }
  for (let i = 1; i <= NSD; i++) { const t = i / NSD, a = t * PI / 2 * 0.8, ey = c[1] - (c[1] - c[2]) * Math.sin(a) / Math.sin(PI * 0.4) * 0.955, ez = c[3] * Math.cos(a); R.push([lerp(ey, lerp(c[1], c[2], t), c[7]) - o * t, lerp(ez, lerp(c[3], c[6], t), c[7]) + o]); }
  for (let i = 1; i <= NB; i++) { const f = 1 - i / NB, z0 = R[NT + NSD][1], y0 = R[NT + NSD][0]; R.push([lerp(c[2] - o, y0, Math.pow(f, 3)), z0 * f]); }
  return R;
}
function ringOf(C, d, off) { const h = halfOf(C, d, off), R = h.map(q => V(X(d), q[0], q[1])); for (let i = h.length - 2; i > 0; i--) R.push(V(X(d), h[i][0], -h[i][1])); return R; }
const span = (a, b, n, k) => { const r = []; for (let i = 0; i <= n; i++) r.push(lerp(a, b, k ? Math.pow(i / n, k) : i / n)); return r; };

/* ---------- Öffnungen des Hubsystems und der Waffenschächte in der Haut: [d0, d1, halbe Breite innen, aussen] ---------- */
const HOLE = { fan: [4.32, 5.94, 0.70], aux: [6.70, 7.94, 0.52], vane: [4.50, 5.72, 0.56], noz: [11.78, 13.36, 0.60], bay: [6.75, 10.65, 0.66, 1.30] };

/* ---------- Lackierung: ein dunkler Grauton, hellere Bänder über Kanten und Fugen. Eine Textur in der Draufsicht für das ganze Flugzeug ---------- */
const hexOf = c => '#' + c.toString(16).padStart(6, '0');
function weather(g, W, H, n) { for (let i = 0; i < n; i++) { const x = erand() * W, y = erand() * H, r = 10 + erand() * 70, q = g.createRadialGradient(x, y, 0, x, y, r), a = 0.02 + 0.03 * erand(); q.addColorStop(0, erand() < 0.55 ? 'rgba(36,42,46,' + a + ')' : 'rgba(210,216,220,' + a + ')'); q.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
const PT = { d0: 0, dl: 15.7, z: 5.5, W: TOUCH ? 2048 : 4096, H: TOUCH ? 718 : 1436 };
/* Flügel in der Draufsicht; h1 und h2: Gelenke der Vorderklappe und des Flaperons */
const WING = { z0: 1.70, zr: 2.38, z1: 5.343, zf: 1.84, za: 4.71, le: z => z >= 2.35 ? 7.96 + 0.669 * (z - 2.35) : z >= 2.17 ? lerp(7.85, 7.96, (z - 2.17) / 0.18) : lerp(7.12, 7.85, (z - 1.775) / 0.395), te: z => 12.835 - 0.247 * z, h1: z => 8.36 + 0.668 * (z - 2.36), h2: z => 10.94 + (4.71 - z) * 0.2483, y: z => 2.0 - (z - 1.8) * 0.004 };
const STABP = [[12.78, 1.72], [14.05, 3.63], [14.95, 3.63], [15.6, 1.0], [14.23, 0.86], [14.0, 1.72]];                      // Höhenleitwerk in der Draufsicht
const planTex = canvasTex(PT.W, PT.H, (g, W, H) => {
  const x = d => d / PT.dl * W, y = z => H - z / PT.z * H, k = W / 4096, P = l => l.map(p => [x(p[0]), y(p[1])]);
  g.fillStyle = hexOf(COL.g1); g.fillRect(0, 0, W, H); weather(g, W, H, 170);
  const poly = l => { g.beginPath(); P(l).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  const line = (pts, a, w, c) => { g.strokeStyle = c || 'rgba(28,33,37,' + (a || 0.45) + ')'; g.lineWidth = (w || 2.2) * k; g.beginPath(); P(pts).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
  /* hellere Bänder: über Fugen und Kanten liegt ein aufgespritzter Belag */
  const E1 = hexOf(COL.edge), Wg = WING, band = (pts, w) => { line(pts, 1, w * W / PT.dl / k, E1); };
  g.globalAlpha = 0.75; g.fillStyle = E1;
  poly([[Wg.le(2.35), 2.35], [Wg.le(5.343), 5.343], [Wg.le(5.343) + 0.26, 5.343], [Wg.le(2.35) + 0.30, 2.35]]); g.fill(); poly([[Wg.te(1.8), 1.8], [Wg.te(5.343), 5.343], [Wg.te(5.343) - 0.18, 5.343], [Wg.te(1.8) - 0.2, 1.8]]); g.fill();
  poly([[12.78, 1.72], [14.05, 3.63], [14.95, 3.63], [15.6, 1.0], [15.3, 1.0], [14.76, 3.42], [14.17, 3.42], [13.04, 1.72]]); g.fill();
  const zig = (d0, z0, z1, n, w) => { const l = []; for (let i = 0; i <= n; i++) l.push([d0 + (i % 2 ? 0.13 : 0), lerp(z0, z1, i / n)]); band(l, w || 0.09); line(l, 0.34, 1.6); };
  [[1.55, 0, 0.55, 3], [4.26, 0, 0.9, 5], [6.35, 0, 1.75, 9], [8.35, 0, 1.8, 9], [10.75, 0, 1.8, 9], [12.0, 0, 1.75, 8]].forEach(q => zig(q[0], q[1], q[2], q[3]));
  band([[6.35, 1.26], [12.0, 1.26]], 0.07); line([[6.35, 1.26], [12.0, 1.26]], 0.25, 1.6);
  g.globalAlpha = 1;
  /* Fugen der grossen Klappen auf Rücken und Bauch */
  { const h = HOLE.fan; line([[h[0], h[2]], [h[1] - 0.12, h[2]], [h[1], h[2] - 0.16], [h[1] - 0.12, h[2] - 0.32], [h[1], 0.2], [h[1] - 0.10, 0]], 0.6, 2.6); const a = HOLE.aux; line([[a[0], 0], [a[0] + 0.1, 0.17], [a[0], 0.34], [a[0] + 0.12, a[2]], [a[1] - 0.12, a[2]], [a[1], 0.34], [a[1] - 0.1, 0.17], [a[1], 0]], 0.6, 2.6); }
  line([[Wg.h1(2.38), 2.38], [Wg.h1(5.34), 5.34]], 0.55); line([[Wg.h2(1.84), 1.84], [Wg.h2(4.71), 4.71], [Wg.te(4.71), 4.71]], 0.6); line([[13.0, 1.72], [14.0, 1.72]], 0.4);
  [2.9, 3.8].forEach(z => line([[Wg.h1(z), z], [Wg.h2(z), z]], 0.16, 1.5));
  const hexa = (d, z, a, b, al) => { g.fillStyle = 'rgba(52,58,62,' + al + ')'; poly([[d - a, z], [d - a * 0.5, z + b], [d + a * 0.5, z + b], [d + a, z], [d + a * 0.5, z - b], [d - a * 0.5, z - b]]); g.fill(); g.strokeStyle = 'rgba(30,36,40,.5)'; g.lineWidth = 1.6 * k; g.stroke(); };
  hexa(9.93, 0.74, 0.22, 0.15, 0.2); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) hexa(11.9 + i * 0.1, 1.40 + j * 0.10 + (i % 2) * 0.05, 0.055, 0.045, 0.75); hexa(6.35, 0.0, 0.12, 0.08, 0.5); hexa(9.2, 3.2, 0.14, 0.08, 0.2); hexa(3.35, 0.68, 0.14, 0.05, 0.3);
  g.save(); g.fillStyle = '#b8b48e'; const u = P([[9.36, 3.02], [9.83, 3.72], [9.89, 3.69], [9.42, 2.99]]); g.beginPath(); u.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.fill(); g.restore();                    // Formationslichter
  const st = g.createLinearGradient(x(12.4), 0, x(13.4), 0); st.addColorStop(0, 'rgba(50,44,38,0)'); st.addColorStop(1, 'rgba(50,44,38,.4)'); g.fillStyle = st; g.fillRect(x(12.4), y(1.0), x(1.0), y(0) - y(1.0));
});
const planUV = p => [(NX - p.x) / PT.dl, Math.abs(p.z) / PT.z];
const texMat = (t, r) => { const m = new T.MeshStandardMaterial({ map: t, roughness: r || 0.5, metalness: 0.2, envMapIntensity: 0.6, side: T.DoubleSide }); SKINS.push(m); return m; };
MAT.body = texMat(planTex); MAT.plan = MAT.body; MAT.edge = paint(COL.edge); SKINS.push(MAT.edge);

/* ---------- Schriften und Hoheitszeichen: dünne Flächen dicht über der Haut ---------- */
const DECALS = [];
function decalMat(w, h, draw) { const m = new T.MeshStandardMaterial({ map: canvasTex(w, h, draw), transparent: true, roughness: 0.55, envMapIntensity: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false, side: T.DoubleSide }); DECALS.push(m); return m; }
/* P(u, v) liefert Punkte auf der Haut; die Fläche wird leicht abgehoben */
function decal(host, P, out, mat) { const m = new T.Mesh(surf(P, 16, 12, { out: out }), mat); m.renderOrder = 1; m.raycast = function () {}; host.add(m); return m; }
const textMat = (t, w, h, col) => decalMat(w, h, (g, W, H) => { g.fillStyle = col || '#33393d'; g.font = '700 ' + Math.round(H * 0.92) + 'px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W / 2, H * 0.54, W * 0.98); });
const STAR = decalMat(512, 256, (g, W, H) => { const c = '#363d42', o = '#7f8689', R = 74, cx = W / 2, cy = H / 2; g.fillStyle = c; g.fillRect(cx - R * 2.06, cy - R * 0.3, R * 4.12, R * 0.62); g.beginPath(); g.arc(cx, cy, R + 7, 0, TAU); g.fill(); g.fillStyle = o; [-1, 1].forEach(q => { const x0 = q < 0 ? cx - R * 1.98 : cx + R * 0.94; g.fillRect(x0, cy - R * 0.22, R * 1.04, R * 0.12); g.fillRect(x0, cy + R * 0.12, R * 1.04, R * 0.12); }); g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? R * 0.382 : R, a = -PI / 2 + i * PI / 5; g[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)); } g.fill(); });

/* ---------- Seitenflosse: aus vier gemessenen Ecken, rund 24° nach aussen geneigt ---------- */
const CANO = new T.Group();
const FIN = { r: [11.5, 13.8, 2.10, 1.40], t: [13.42, 14.81, 4.36, 2.25], cr0: 0.81, cr1: 0.727, cant: Math.atan2(0.85, 2.26) };          // [Vorderkante, Hinterkante, y, z] unten und oben, Ruderachse als Anteil der Tiefe
const finCr = u => lerp(FIN.cr0, FIN.cr1, u);
const airfoil = c => 5 * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c * c * c - 0.1036 * c * c * c * c);          // halbe Dicke, bezogen auf die Dicke
const finN = s => V(0, -Math.sin(FIN.cant), s * Math.cos(FIN.cant)).multiplyScalar(s);
function finP(s, u, c, side) { const a = FIN.r, b = FIN.t, le = lerp(a[0], b[0], u), te = lerp(a[1], b[1], u), p = V(X(lerp(le, te, c)), lerp(a[2], b[2], u), s * lerp(a[3], b[3], u)); if (side) p.addScaledVector(finN(s), side * airfoil(c) * (te - le) * lerp(0.05, 0.036, u)); return p; }
function finSeg(s, u0, u1, c0, c1, m) { const R = [], N = 14, nu = m || 14, F = (c, u) => typeof c === 'function' ? c(u) : c; for (let i = 0; i <= nu; i++) { const u = lerp(u0, u1, i / nu), a = F(c0, u), b = F(c1, u), r = []; for (let k = 0; k <= N; k++) { const f = k / N; r.push(finP(s, u, lerp(a, b, a ? f : f * f), 1)); } for (let k = N; k >= 0; k--) { const f = k / N; r.push(finP(s, u, lerp(a, b, a ? f : f * f), -1)); } R.push(r); } return loft(R, { solid: true, capA: true, capB: true, uvf: p => [(NX - p.x - 11.4) / 3.5, (p.y - 2.0) / 2.4] }); }
function finMat() { return texMat(canvasTex(1024, 704, (g, W, H) => { const x = d => (d - 11.4) / 3.5 * W, y = h => H - (h - 2.0) / 2.4 * H; g.fillStyle = hexOf(COL.g1); g.fillRect(0, 0, W, H); weather(g, W, H, 50); g.strokeStyle = hexOf(COL.edge); g.globalAlpha = 0.8; g.lineWidth = 34; [[11.5, 2.1, 13.42, 4.36], [13.8, 2.1, 14.81, 4.36], [13.3, 4.33, 14.9, 4.33]].forEach(l => { g.beginPath(); g.moveTo(x(l[0]), y(l[1])); g.lineTo(x(l[2]), y(l[3])); g.stroke(); }); g.globalAlpha = 1; g.strokeStyle = 'rgba(28,33,37,.4)'; g.lineWidth = 2; [[[12.5, 2.9], [13.6, 2.9]], [[13.1, 3.6], [14.0, 3.6]]].forEach(l => { g.beginPath(); g.moveTo(x(l[0][0]), y(l[0][1])); g.lineTo(x(l[1][0]), y(l[1][1])); g.stroke(); }); })); }
/* halbe Dicke des Flügels in Metern an der Stelle z, Tiefenanteil c: rund 6 % innen, 4,5 % an der Spitze */
const wingT = (z, c) => airfoil(clamp(c, 0, 1)) * (WING.te(z) - WING.le(z)) * lerp(0.060, 0.045, clamp((z - 1.75) / 3.6, 0, 1));
function bladeP(pts, th, mat) { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); g.translate(0, 0, -th / 2); return new T.Mesh(g, mat); }
const P_FUS = part('fuselage', 'airframe'), P_RAD = part('radome', 'airframe'), P_CHINE = part('chines', 'airframe'), P_INT = part('intakes', 'airframe'), P_BUMP = part('intake-bump', 'airframe'), P_DUCT = part('intake-ducts', 'airframe'), P_AFT = part('aft-fuselage', 'airframe'), P_CAN = part('canopy', 'airframe'), P_FIN = part('fins', 'airframe'), P_STRUC = part('structure', 'airframe');
const hull = (C, ds, mat, o) => new T.Mesh(loft(ds.map(d => ringOf(C, d)), Object.assign({ solid: true, uvf: planUV }, o)), mat);

/* ---------- Einlauf: gepfeilte Lippe mit der Spitze aussen oben, innen ohne Platte an der Beule des Rumpfs ---------- */
/* Lippe als Linienzug [d, y, z]: innen oben, Spitze, aussen, unten aussen, unten innen */
const LIP = [[4.72, 2.16, 1.00], [4.22, 2.02, 1.47], [4.56, 1.93, 1.675], [4.74, 1.36, 1.24], [5.0, 1.30, 0.70]], LN = [8, 4, 12, 8];
const bumpZ = (d, y) => 0.15 * Math.exp(-Math.pow((d - 4.72) / 0.52, 2) - Math.pow((y - 1.72) / 0.32, 2));                                // Beule am Rumpf vor dem Einlauf
/* Linienzug auf gleich viele Punkte je Abschnitt teilen */
const lipLine = L => { const R = []; for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < LN[i]; k++) { const f = k / LN[i]; R.push(L[i].map((v, j) => lerp(v, L[i + 1][j], f))); } R.push(L[L.length - 1].slice()); return R; };
const LIPO = lipLine(LIP);
/* derselbe Linienzug auf der Verkleidung bei d = 6: Rumpfquerschnitt von der Schulter bis unten innen */
const C6 = (function () { const c = wideC(6.0), y = z => humpY(c, z); return lipLine([[6, y(0.98), 0.98], [6, y(1.47), 1.47], [6, c[1], c[3]], [6, c[2] + 0.02, c[6]], [6, c[2], 0.70]]).map(q => { if (q[1] > c[1] - 1e-6) q[1] = y(q[2]); return q; }); })();
const cowlP = (s, f, j) => { const a = LIPO[j], b = C6[j], e = sstep(0, 1, f); return V(X(lerp(a[0], b[0], f)), lerp(a[1], b[1], 0.35 * f + 0.65 * e), s * lerp(a[2], b[2], 0.35 * f + 0.65 * e)); };
/* Kanal: vom Umriss der Lippe über ein Oval zum halben Kreis vor dem Fan. [Mitte y, Mitte z, halbe Höhe, halbe Breite, Form] */
const ductC = curve([[5.0, 1.74, 1.22, 0.40, 0.42, 4], [5.6, 1.72, 1.24, 0.42, 0.37, 3], [6.2, 1.76, 1.12, 0.43, 0.36, 2.6], [6.9, 1.84, 0.86, 0.46, 0.36, 2.4], [7.6, 1.89, 0.52, 0.53, 0.38, 2.2], [8.25, 1.90, 0.30, 0.575, 0.36, 2]]), DM = 44;
const lipIn = (function () {                                                                                 // geschlossener Umriss an der Lippe, von der Mitte aus nach Winkeln abgetastet
  const L = LIPO.map(q => [q[0], q[1], q[2]]); for (let k = 1; k < 10; k++) { const f = k / 10, y = lerp(1.30, 2.16, f), d = lerp(5.0, 4.72, f); L.push([d, y, Math.max(0.7, sideAt(bodyC, d, y) - 0.01)]); }
  const cy = 1.74, cz = 1.24, out = []; for (let k = 0; k < DM; k++) { const a = k / DM * TAU, ca = Math.cos(a), sa = Math.sin(a); let best = null, bt = 0; for (let i = 0; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length], y1 = p[1] - cy, z1 = p[2] - cz, y2 = q[1] - cy, z2 = q[2] - cz, den = ca * (y2 - y1) - sa * (z2 - z1); if (Math.abs(den) < 1e-9) continue; const t = (z1 * (y2 - y1) - y1 * (z2 - z1)) / den, u = Math.abs(z2 - z1) > Math.abs(y2 - y1) ? (t * ca - z1) / (z2 - z1) : (t * sa - y1) / (y2 - y1); if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6 && t > bt) { bt = t; best = lerp(p[0], q[0], u); } } out.push([best == null ? 4.7 : best, cy + sa * bt * 0.965, cz + ca * bt * 0.965]); }
  return out;
})();
function ductRing(s, f) {                                                                                    // f 0 an der Lippe bis 1 vor dem Fan
  const d = lerp(4.9, 8.27, f), c = ductC(Math.max(5, d)), R = []; for (let k = 0; k < DM; k++) {
    const a = k / DM * TAU, l = lipIn[k], e = 2 / c[4]; let y = c[0] + spow(Math.sin(a), e) * c[2], z = c[1] + spow(Math.cos(a), e) * c[3];
    const h = sstep(7.1, 8.25, d); if (h > 0) { y = lerp(y, 1.90 + 0.575 * Math.sin(a), h); z = lerp(z, Math.max(0.004, 0.575 * Math.cos(a)), h); } z = Math.max(z, 0.004);
    const g = sstep(0, 0.28, f), dd = lerp(l[0] + f * 3.4, d, g), w = f < 0.02 ? [lerp(l[1], y, g), lerp(l[2], z, g)] : inSkin(dd, lerp(l[1], y, g), lerp(l[2], z, g), c); R.push(V(X(dd), w[0], s * w[1]));
  } return R;
}
/* Kanalpunkt so weit zur Kanalmitte ziehen, dass er 4 cm unter der Aussenhaut liegt */
function inSkin(d, y, z, c) {
  const L = d >= 6 ? halfOf(wideC, d) : LIPO.map((q, j) => { const p = cowlP(1, clamp((d - q[0]) / (6 - q[0]), 0, 1), j); return [p.y, p.z]; }), cy = c[0], cz = c[1], dy = y - cy, dz = z - cz, r = Math.hypot(dy, dz); if (r < 1e-6) return [y, z]; let t = 9;
  for (let i = 0; i < L.length - 1; i++) { const p = L[i], q = L[i + 1], ey = q[0] - p[0], ez = q[1] - p[1], den = dy * ez - dz * ey; if (Math.abs(den) < 1e-12) continue; const u = ((p[0] - cy) * ez - (p[1] - cz) * ey) / den, v = ((p[0] - cy) * dz - (p[1] - cz) * dy) / den; if (u > 0 && v >= -0.001 && v <= 1.001) t = Math.min(t, u); }
  const k = Math.min(1, Math.max(0.3, t - 0.04 / r)); return [cy + dy * k, cz + dz * k];
}
(function () {
  /* halbe Breite der Kanzel und Höhe über alles */
  const cz = curve([[1.80, 0.03, 2.40], [1.95, 0.20, 2.49], [2.1, 0.31, 2.598], [2.5, 0.47, 2.867], [2.9, 0.575, 3.06], [3.4, 0.62, 3.128], [3.86, 0.625, 3.141], [4.05, 0.56, 3.128], [4.18, 0.40, 3.10], [4.26, 0.22, 3.09]]); P_CAN.cz = cz;
  /* Radom und Bug. Über dem Cockpit, über und unter dem Hubgebläse bleibt die Haut offen */
  P_RAD.g.add(hull(bodyC, span(0, 1.55, 28, 1.7), MAT.body));
  const ds = span(1.55, 4.24, 54).concat([4.32], span(4.38, 5.94, 26), span(6.0, 6.8, 10)), m = ringOf(bodyC, 3).length, hh = halfOf(bodyC, 3).length;
  const hole = (i, j) => { const d = (ds[i] + ds[i + 1]) / 2, k = j < hh - 1 ? j : m - 1 - j, h = halfOf(bodyC, d), z = (h[k][1] + h[k + 1][1]) / 2; if (k < NT) { if (d > 2.0 && d < 4.02 && z < Math.min(0.52, cz(d)[0] - 0.03)) return -1; if (d > HOLE.fan[0] && d < HOLE.fan[1] && z < HOLE.fan[2]) return -1; } else if (k >= NT + NSD && d > HOLE.vane[0] && d < HOLE.vane[1] && z < HOLE.vane[2]) return -1; if (d > 6.0) return -1; return 0; };
  P_FUS.g.add(new T.Mesh(loft(ds.map(d => ringOf(bodyC, d)), { uvf: planUV, mats: hole }), [MAT.body]));
  P_FUS.g.add(new T.Mesh(loft([0, 1].map(v => span(-1.0, 1.0, 60).map(z => V(X(6.0 + 0.02 * v), lerp(topAt(bodyC, 6.0, z), topAt(wideC, 6.0, z), v) - 0.002, z))), { open: true, uvf: planUV }), MAT.body));          // Naht zum breiten Rumpf schliessen
  /* Kante von der Nase bis zum Einlauf */
  [1, -1].forEach(s => P_CHINE.g.add(new T.Mesh(sweep(span(0.15, 4.5, 40).map(d => { const c = bodyC(d); return V(X(d), c[1], s * (c[3] + 0.002)); }), 0.010, 6), MAT.edge)));
  /* Einlaufkanal: vorn in der Farbe der Haut, nach innen dunkel */
  MAT.duct = new T.MeshStandardMaterial({ map: canvasTex(512, 8, (g, W, H) => { const l = g.createLinearGradient(0, 0, W, 0); [[4.2, '#565d61'], [5.0, '#43494d'], [6.2, '#25292c'], [7.4, '#1d2124'], [8.3, '#5c6266']].forEach(q => l.addColorStop(q[0] / PT.dl, q[1])); g.fillStyle = l; g.fillRect(0, 0, W, H); }), roughness: 0.6, metalness: 0.1, envMapIntensity: 0.25, side: T.DoubleSide });
  /* breiter Rumpf hinter den Einläufen */
  const wd = [6.0, 6.35].concat(span(6.70, 7.94, 14), span(8.05, 11.78, 34), span(11.88, 13.35, 16)), m2 = ringOf(wideC, 9).length, h2 = halfOf(wideC, 9).length;
  const open = (i, j) => { const d = (wd[i] + wd[i + 1]) / 2, k = j < h2 - 1 ? j : m2 - 1 - j, h = halfOf(wideC, d), z = (h[k][1] + h[k + 1][1]) / 2, dn = k >= NT + NSD; if (k < NT && d > HOLE.aux[0] && d < HOLE.aux[1] && z < HOLE.aux[2]) return -1; if (dn && d > HOLE.noz[0] && z < HOLE.noz[2]) return -1; if (dn && d > HOLE.bay[0] && d < HOLE.bay[1] && z > HOLE.bay[2] && z < HOLE.bay[3]) return -1; return d > 11.8 ? 1 : 0; };
  const wg = loft(wd.map(d => ringOf(wideC, d)), { uvf: planUV, mats: (i, j) => { const q = open(i, j); return q === 1 ? -1 : q; } }), ag = loft(wd.map(d => ringOf(wideC, d)), { uvf: planUV, mats: (i, j) => { const q = open(i, j); return q === 1 ? 0 : -1; } });
  P_FUS.g.add(new T.Mesh(wg, [MAT.body])); P_AFT.g.add(new T.Mesh(ag, [MAT.body]));
  /* Platte hinten um die Düse. Unten offen, damit die Düse nach unten schwenken kann */
  { const r = halfOf(wideC, 13.35).filter(q => q[0] > 1.62 || q[1] > 0.67), sh = new T.Shape(); r.forEach((p, i) => i ? sh.lineTo(p[1], p[0]) : sh.moveTo(p[1], p[0])); sh.lineTo(0.68, 1.62); for (let k = 0; k <= 16; k++) { const a = lerp(-0.42, PI / 2, k / 16); sh.lineTo(0.68 * Math.cos(a), 1.88 + 0.66 * Math.sin(a)); } const g1 = new T.ShapeGeometry(sh).rotateY(-PI / 2); [1, -1].forEach(s => { const m = mesh(g1.clone().scale(1, 1, s), MAT.nozS, X(13.34), 0, 0); P_AFT.g.add(m); }); }
  [1, -1].forEach(s => {
    /* Einlaufverkleidung und Lippe */
    P_INT.g.add(new T.Mesh(loft(span(0, 1, 18).map(f => LIPO.map((q, j) => cowlP(s, f, j))), { open: true, uvf: planUV }), MAT.body));
    P_INT.g.add(new T.Mesh(sweep(LIPO.map((q, j) => cowlP(s, 0, j)), 0.014, 8), MAT.edge)); P_INT.g.add(new T.Mesh(surf((u, v) => { const n = LIPO.length - 1, j = Math.min(n - 1, Math.floor(u * n)), f = u * n - j, a = cowlP(s, 0.0, j).lerp(cowlP(s, 0.0, j + 1), f), b = cowlP(s, 0.045, j).lerp(cowlP(s, 0.045, j + 1), f); return a.lerp(b, v).add(V(0, 0.002, s * 0.003)); }, 64, 1, { out: V(0, 0, s) }), MAT.edge));
    /* Kanal */
    P_DUCT.g.add(new T.Mesh(loft(span(0, 1, 40).map(f => ductRing(s, f)), { uvf: planUV }), MAT.duct));
    /* Beule: drückt die Luft am Rumpf vor dem Einlauf zusammen und schiebt die Grenzschicht zur Seite weg */
    P_BUMP.g.add(new T.Mesh(surf((u, v) => { const d = lerp(3.7, 5.35, u), y = lerp(1.26, 2.14, v), z = y < bodyC(d)[1] ? sideAt(bodyC, d, y) : bodyC(d)[3] * Math.pow(Math.max(0, 1 - Math.pow((y - bodyC(d)[1]) / (bodyC(d)[0] - bodyC(d)[1]), 1 / bodyC(d)[5])), 0.5); return V(X(d), y, s * (z + 0.003 + bumpZ(d, y) - 0.012 * (Math.pow(2 * v - 1, 8) + Math.pow(2 * u - 1, 8)))); }, 26, 18, { out: V(0, 0, s), uv: (u, v) => [lerp(3.7, 5.35, u) / PT.dl, 0.16] }), MAT.body));
    /* Träger des Höhenleitwerks neben der Düse */
    const bm = curve([[12.7, 2.30, 1.62, 0.86, 1.71], [13.35, 2.24, 1.68, 0.80, 1.69], [13.8, 2.17, 1.76, 0.78, 1.66], [14.24, 2.07, 1.93, 0.84, 1.55]]);
    P_AFT.g.add(new T.Mesh(loft(span(12.7, 14.24, 16).map(d => { const c = bm(d), ym = (c[0] + c[1]) / 2, zm = (c[2] + c[3]) / 2; const r = []; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; r.push(V(X(d), ym + spow(Math.sin(a), 0.75) * (c[0] - c[1]) / 2, s * (zm + spow(Math.cos(a), 0.6) * (c[3] - c[2]) / 2))); } return r; }), { solid: true, capA: true, capB: true, uvf: planUV }), MAT.body));
    /* Seitenflosse ohne das Ruder, mit Sockel */
    MAT.finM = MAT.finM || finMat(); P_FIN.g.add(new T.Mesh(finSeg(s, 0, 1, 0, finCr), MAT.finM)); P_FIN.g.add(new T.Mesh(finSeg(s, 0, 0.10, finCr, 1, 3), MAT.finM));
    P_FIN.g.add(new T.Mesh(loft(span(0, 1, 14).map(f => { const d = lerp(11.2, 13.95, f), w = 0.17 * Math.pow(Math.sin(PI * clamp(f, 0.02, 0.98)), 0.6), z = lerp(1.40, 1.44, f), r = []; for (let k = 0; k <= 10; k++) { const a = PI * k / 10; r.push(V(X(d), 2.02 + Math.sin(a) * w * 1.1, s * (z + Math.cos(a) * w))); } return r; }), { uvf: planUV }), MAT.body));
    const F = (u0, u1, c0, c1, k) => (a, b) => { const p = finP(s, lerp(u0, u1, b), lerp(c0, c1, k > 0 ? a : 1 - a), k * s); return p.addScaledVector(finN(s), k * s * 0.006); };
    MAT.tail = MAT.tail || textMat('VM', 256, 160); MAT.ser = MAT.ser || textMat('169 000', 512, 90); decal(P_FIN.g, F(0.60, 0.80, 0.24, 0.54, s), finN(s).multiplyScalar(s), MAT.tail); decal(P_FIN.g, F(0.16, 0.23, 0.40, 0.68, s), finN(s).multiplyScalar(s), MAT.ser);
    MAT.mar = MAT.mar || textMat('MARINES', 512, 100); decal(P_AFT.g, (u, v) => { const d = lerp(12.35, 13.35, s > 0 ? 1 - u : u), y = lerp(1.62, 1.82, v); return V(X(d), y, s * (sideAt(wideC, d, y) + 0.02)); }, V(0, 0, s), MAT.mar);
    /* Buckel auf der Schulter über den Fahrwerksschächten */
    P_FUS.g.add(new T.Mesh(surf((u, v) => { const d = lerp(8.5, 10.1, u), z = lerp(1.24, 1.60, v), h = 0.14 * Math.pow(Math.sin(PI * u), 0.7) * Math.pow(Math.sin(PI * v), 0.8); return V(X(d), topAt(wideC, d, z) - 0.006 + h, s * z); }, 26, 10, { out: V(0, 1, 0), uv: (u, v) => [lerp(8.5, 10.1, u) / PT.dl, lerp(1.24, 1.60, v) / PT.z] }), MAT.body));
  });
  [1, -1].forEach(s => decal(P_FUS.g, (u, v) => { const d = lerp(2.62, 3.28, s < 0 ? u : 1 - u), y = lerp(1.42, 1.75, v); return V(X(d), y, s * (sideAt(bodyC, d, y) + 0.012)); }, V(0, 0, s), STAR));

  /* Kanzel: Haube mit innerem Bogen, vorn angeschlagen; Rahmen mit gezackter Kante hinten */
  const ring = (d, off, n) => { const c = cz(d), y0 = topAt(bodyC, d, c[0]) - 0.012, R = []; for (let k = 0; k <= n; k++) { const a = PI * k / n; R.push(V(X(d), y0 + Math.pow(Math.sin(a), 0.86) * (c[1] - y0 + off), Math.cos(a) * (c[0] + off))); } return R; };
  CANO.position.set(X(1.95), 2.36, 0); P_CAN.g.add(CANO); const q = new T.Group(); q.position.copy(CANO.position).negate(); CANO.add(q);
  const gl = new T.Mesh(loft(span(1.81, 4.17, 46).map(d => ring(d, 0, 36)), { open: true }), MAT.glass); gl.renderOrder = 4; q.add(gl);
  q.add(new T.Mesh(loft(span(4.10, 4.26, 6).map(d => ring(d, 0.005, 36)), { open: true }), MAT.edge)); q.add(new T.Mesh(loft([ring(2.98, -0.012, 36), ring(3.05, -0.012, 36)], { open: true }), MAT.linerD)); q.add(new T.Mesh(loft([ring(2.98, -0.012, 36), ring(2.98, -0.05, 36)], { open: true }), MAT.linerD));
  const rim = s => span(1.82, 4.2, 50).map(d => { const c = cz(d); return V(X(d), topAt(bodyC, d, c[0]) - 0.004, s * c[0]); }); [1, -1].forEach(s => { q.add(new T.Mesh(surf((u, v) => { const d = lerp(1.83, 4.18, u), w = cz(d)[0], z = w + lerp(-0.045, 0.035, v); return V(X(d), topAt(bodyC, d, z) + 0.008, s * z); }, 60, 3, { out: V(0, 1, 0) }), MAT.edge)); q.add(new T.Mesh(sweep(rim(s), 0.016, 6), MAT.g2)); });

  /* Struktur: Spanten, Hauptspanten mit Flügelanschluss, Längsträger, Holme. Um Hubgebläse und Düse bleiben sie offen */
  const Fr = (C, d, r, mat) => { let p = ringOf(C, d, -0.05); const zm = C(d)[3] - 0.10; p.forEach(q => { q.z = clamp(q.z, -zm, zm); }); if (C === bodyC && d > 1.9 && d < 4.1) p = p.filter(q => q.y < C(d)[1] + 0.25 || Math.abs(q.z) > 0.6); else p.push(p[0].clone()); if (C === wideC && d > 11.8) p = p.filter(q => q.y > 1.7 || Math.abs(q.z) > 0.7); const segs = [[]]; p.forEach((q, i) => { if (i && q.distanceTo(p[i - 1]) > 0.9) segs.push([]); segs[segs.length - 1].push(q); }); segs.forEach(l => { if (l.length > 2) P_STRUC.g.add(new T.Mesh(sweep(l, r, 5), mat)); }); };
  [1.7, 2.2, 2.8, 3.4, 4.0, 4.27, 5.99].forEach(d => Fr(bodyC, d, 0.014, MAT.alu)); [6.5, 8.1].forEach(d => Fr(wideC, d, 0.018, MAT.alu)); [8.9, 9.7, 10.5, 11.3].forEach(d => { Fr(wideC, d, 0.034, MAT.titan); [1, -1].forEach(s => { const a = (d - 8.9) / 2.4, e = z => lerp(WING.h1(z) + 0.08, WING.h2(z) - 0.08, a); P_STRUC.g.add(rod(V(X(d), 1.99, s * 1.72), V(X(e(4.9)), WING.y(4.9), s * 4.9), 0.034, a > 0.2 && a < 0.8 ? MAT.titan : MAT.kase, 8, 0.015)); }); });
  [12.3, 13.1].forEach(d => Fr(wideC, d, 0.024, MAT.titan)); [1, -1].forEach(s => { P_STRUC.g.add(new T.Mesh(sweep(span(1.0, 5.9, 24).map(d => V(X(d), bodyC(d)[1] - 0.03, s * (bodyC(d)[3] - 0.06))), 0.016, 5), MAT.alu)); P_STRUC.g.add(rod(V(X(11.3), 1.9, s * 1.66), V(X(14.1), 2.0, s * 1.2), 0.04, MAT.titan, 8, 0.03)); [2.5, 3.4, 4.2].forEach(z => P_STRUC.g.add(rod(V(X(WING.h1(z)), WING.y(z), s * z), V(X(WING.h2(z)), WING.y(z), s * z), 0.011, MAT.kase, 6))); });
})();
