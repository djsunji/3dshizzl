/* F-22A, Teil 10: Zelle. Rumpf mit scharfer Seitenkante (Chine), Rautenflügel-Ansatz, schräg geschnittene Einläufe, S-förmige Kanäle, Triebwerksträger, Kanzel, Seitenflossen und die innere Struktur.
   Masse in Metern nach veröffentlichten Werten: Länge 18,92 m, Spannweite 13,56 m, Flügelfläche 78,04 m², Pfeilung vorn 42°, hinten 17° nach vorn, Seitenflossen 28° geneigt. Zwischenwerte nach Fotos geschätzt.
   d = Abstand von der Bugspitze nach hinten. Querschnitt [oben, Kante, unten, halbe Breite an der Kante, halbe Breite des Buckels, Form des Buckels, halbe Breite unten, Kastenform unten 0..1]. */
const bodyC = curve([      // Bug mit Kanzel, läuft hinter den Einläufen in den breiten Rumpf. Unter der Kante fällt die Haut schräg nach innen ab (Kastenform > 0), damit die Kante wirklich scharf ist und der Bug von vorn wie eine Raute aussieht
  [0, 2.142, 2.14, 2.138, 0.006, 0.006, 1, 0.003, 0.6], [0.12, 2.195, 2.143, 2.085, 0.062, 0.062, 1, 0.028, 0.6], [0.4, 2.29, 2.15, 1.995, 0.170, 0.170, 1, 0.075, 0.6], [0.8, 2.405, 2.17, 1.90, 0.302, 0.302, 1, 0.14, 0.6], [1.4, 2.555, 2.20, 1.785, 0.468, 0.468, 0.97, 0.235, 0.6], [2.1, 2.71, 2.235, 1.675, 0.632, 0.632, 0.92, 0.34, 0.62],
  [2.9, 2.87, 2.28, 1.565, 0.785, 0.785, 0.88, 0.45, 0.68], [3.6, 2.985, 2.32, 1.485, 0.89, 0.89, 0.88, 0.54, 0.78], [4.5, 3.065, 2.37, 1.40, 0.99, 0.99, 0.95, 0.62, 0.9], [5.4, 3.13, 2.42, 1.32, 1.055, 1.055, 1.1, 0.68, 1], [6.2, 3.20, 2.455, 1.24, 1.10, 1.10, 1.3, 0.72, 1], [7.0, 3.25, 2.47, 1.16, 1.13, 1.13, 1.45, 0.75, 1], [7.5, 3.20, 2.44, 1.2, 1.0, 1.0, 1.45, 0.7, 1]
]);
const wideC = curve([      // breiter Rumpf mit Schulter, Einläufen und Triebwerken; vor d = 7 nur aussen als Einlaufverkleidung gebaut
  [5.2, 3.0, 2.475, 1.36, 2.00, 1.1, 1.45, 1.47, 1], [6.2, 3.2, 2.475, 1.22, 2.06, 1.1, 1.45, 1.48, 1], [7.0, 3.25, 2.47, 1.13, 2.13, 1.13, 1.45, 1.48, 1], [7.8, 3.27, 2.46, 1.06, 2.23, 1.42, 1.45, 1.47, 1], [8.7, 3.245, 2.445, 1.02, 2.35, 1.80, 1.45, 1.45, 1], [9.8, 3.18, 2.43, 1.00, 2.36, 2.10, 1.42, 1.43, 1], [11.2, 3.07, 2.41, 1.00, 2.36, 2.24, 1.35, 1.42, 1], [12.6, 2.98, 2.39, 1.05, 2.36, 2.26, 1.25, 1.42, 1], [13.8, 2.91, 2.37, 1.19, 2.36, 2.24, 1.12, 1.42, 1], [14.9, 2.90, 2.35, 1.39, 2.34, 2.2, 1.0, 1.42, 1], [15.6, 2.83, 2.33, 1.48, 2.30, 2.14, 0.55, 1.42, 1], [16.25, 2.75, 2.30, 1.55, 2.02, 1.96, 0.36, 1.42, 1]
]);
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
const humpY = (c, z) => c[1] + (c[0] - c[1]) * Math.pow(Math.max(0, 1 - Math.pow(z / c[4], 2)), c[5]);
const topAt = (C, d, z) => humpY(C(d), Math.min(Math.abs(z), C(d)[3]));
const sideAt = (C, d, y) => { const c = C(d), t = clamp((c[1] - y) / (c[1] - c[2]), 0, 1), e = c[3] * Math.sqrt(Math.max(0, 1 - t * t)); return lerp(e, lerp(c[3], c[6], t), c[7]); };          // halbe Breite unterhalb der Kante
const deckY = (d, z) => Math.max(d < 7.5 ? (Math.abs(z) < bodyC(d)[3] ? topAt(bodyC, d, z) : -9) : -9, d > 7 ? topAt(wideC, d, z) : -9);
const bellyY = d => (d > 7 ? wideC : bodyC)(d)[2];
/* Rechte Hälfte des Querschnitts von oben Mitte über die Kante nach unten Mitte: [y, z, Bereich] */
const NT = 20, NSD = 10, NB = 8;
function halfOf(C, d, off) {
  const c = C(d), R = [], o = off || 0;
  for (let i = 0; i <= NT; i++) { const z = c[3] * Math.sin(i / NT * PI / 2); R.push([humpY(c, z) + (i === NT ? 0 : o), z + (i === NT ? o * 1.5 : 0)]); }
  for (let i = 1; i <= NSD; i++) { const t = i / NSD, a = t * PI / 2 * 0.8, ey = c[1] - (c[1] - c[2]) * Math.sin(a) / Math.sin(PI * 0.4) * 0.955, ez = c[3] * Math.cos(a); R.push([lerp(ey, lerp(c[1], c[2], t), c[7]) - o * t, lerp(ez, lerp(c[3], c[6], t), c[7]) + o]); }
  for (let i = 1; i <= NB; i++) { const f = 1 - i / NB, z0 = R[NT + NSD][1], y0 = R[NT + NSD][0]; R.push([lerp(c[2] - o, y0, Math.pow(f, 3)), z0 * f]); }
  return R;
}
function ringOf(C, d, off) { const h = halfOf(C, d, off), R = h.map(q => V(X(d), q[0], q[1])); for (let i = h.length - 2; i > 0; i--) R.push(V(X(d), h[i][0], -h[i][1])); return R; }
const span = (a, b, n, k) => { const r = []; for (let i = 0; i <= n; i++) r.push(lerp(a, b, k ? Math.pow(i / n, k) : i / n)); return r; };

/* ---------- Lackierung: heller Grauton, dunkle Flecken mit weichem Rand, helle Kanten. Eine Textur in der Draufsicht für das ganze Flugzeug ---------- */
const hexOf = c => '#' + c.toString(16).padStart(6, '0');
function weather(g, W, H, n) { for (let i = 0; i < n; i++) { const x = erand() * W, y = erand() * H, r = 10 + erand() * 70, q = g.createRadialGradient(x, y, 0, x, y, r), a = 0.02 + 0.035 * erand(); q.addColorStop(0, erand() < 0.55 ? 'rgba(40,46,52,' + a + ')' : 'rgba(210,216,220,' + a + ')'); q.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
/* weicher Fleck aus einem geschlossenen Linienzug */
function blob(g, P, col, soft) { g.save(); g.shadowColor = col; g.shadowBlur = soft; g.shadowOffsetX = 20000; g.fillStyle = col; g.beginPath(); const n = P.length, q = i => P[(i + n) % n]; g.moveTo((q(-1)[0] + q(0)[0]) / 2 - 20000, (q(-1)[1] + q(0)[1]) / 2); for (let i = 0; i < n; i++) g.quadraticCurveTo(q(i)[0] - 20000, q(i)[1], (q(i)[0] + q(i + 1)[0]) / 2 - 20000, (q(i)[1] + q(i + 1)[1]) / 2); g.fill(); g.restore(); }
const PT = { d0: 0, dl: 19, z: 6.9, W: TOUCH ? 2048 : 4096, H: TOUCH ? 744 : 1488 };
/* Flügel in der Draufsicht: Vorderkante 42°, Hinterkante 17° nach vorn, Spitze abgeschnitten. h1 und h2: Gelenke der Vorder- und Hinterklappen */
const WING = { z0: 1.75, zr: 2.42, z1: 6.76, zs: 4.62, za: 6.12, le: z => 6.5 + 0.9004 * z, te: z => z < 6.2 ? 16.35 - 0.3057 * z : lerp(14.455, 13.35, (z - 6.2) / 0.56), h1: z => 6.5 + 0.9004 * z + lerp(0.82, 0.48, (z - 2.4) / 4.4), h2: z => 16.35 - 0.3057 * z - lerp(1.42, 0.82, (z - 2.4) / 3.8), y: z => 2.435 - (z - 2.0) * 0.0568 };
const STABP = [[14.95, 1.95], [17.16, 4.36], [17.72, 4.42], [18.92, 3.2], [18.55, 1.95]];                      // Höhenleitwerk in der Draufsicht
const planTex = canvasTex(PT.W, PT.H, (g, W, H) => {
  const x = d => d / PT.dl * W, y = z => H - z / PT.z * H, k = W / 4096, P = l => l.map(p => [x(p[0]), y(p[1])]);
  g.fillStyle = hexOf(COL.g1); g.fillRect(0, 0, W, H);
  const poly = l => { g.beginPath(); P(l).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  /* dunkle Flecken wie beim Original: je ein grosser auf Flügel und Höhenleitwerk, ein Band über Rücken und Triebwerke. Jeder Fleck hat einen etwas helleren Hof */
  const D2 = hexOf(COL.dk), D1 = hexOf(COL.g2), s = 16 * k;
  const grow = (b, f) => { let cx = 0, cy = 0; b.forEach(q => { cx += q[0] / b.length; cy += q[1] / b.length; }); return b.map(q => [cx + (q[0] - cx) * f, cy + (q[1] - cy) * f]); };
  const SPOTS = [[[10.2, 2.75], [11.2, 3.75], [12.1, 4.8], [12.85, 5.75], [13.45, 5.95], [13.85, 5.3], [13.6, 4.5], [14.2, 3.7], [14.75, 2.95], [13.9, 2.5], [12.6, 2.95], [11.5, 2.45]], [[6.9, -0.5], [7.3, 0.55], [8.6, 0.95], [9.7, 0.6], [10.9, 1.1], [12.0, 0.75], [13.1, 1.25], [14.6, 1.45], [15.5, 1.0], [15.0, 0.3], [13.6, -0.5]], [[6.4, 1.45], [7.2, 2.05], [8.6, 2.2], [9.6, 1.8], [8.8, 1.4], [7.4, 1.25]], [[3.7, 0.7], [4.6, 1.1], [5.8, 1.15], [6.3, 0.75], [5.2, 0.62]], [[16.2, 2.45], [16.95, 3.45], [17.55, 3.85], [18.2, 3.3], [18.05, 2.5], [17.1, 2.2]], [[2.3, -0.2], [2.6, 0.42], [3.3, 0.6], [3.5, 0.2], [3.1, -0.2]]];
  SPOTS.forEach(b => blob(g, P(grow(b, 1.16)), D1, s * 1.3)); SPOTS.forEach(b => blob(g, P(grow(b, 0.9)), D2, s));
  weather(g, W, H, 150);
  const line = (pts, a, w) => { g.strokeStyle = 'rgba(38,44,50,' + (a || 0.45) + ')'; g.lineWidth = (w || 2.2) * k; g.beginPath(); P(pts).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
  /* helle Kanten, wie sie der Schutzbelag zeigt */
  const E1 = hexOf(COL.edge); g.fillStyle = E1; const Wg = WING;
  poly([[Wg.le(2.35), 2.35], [Wg.le(6.76), 6.76], [Wg.le(6.76) + 0.42, 6.76], [Wg.le(2.35) + 0.55, 2.35]]); g.fill(); poly([[Wg.te(2.4), 2.4], [Wg.te(6.2), 6.2], [13.35, 6.76], [13.1, 6.5], [Wg.te(6.0) - 0.25, 6.0], [Wg.te(2.4) - 0.3, 2.4]]); g.fill();
  poly([[14.95, 1.95], [17.16, 4.36], [17.72, 4.42], [18.92, 3.2], [18.55, 1.95], [18.28, 1.95], [18.6, 3.1], [17.65, 4.1], [17.3, 4.1], [15.35, 1.95]]); g.fill(); poly([[5.2, 1.1], [6.15, 2.0], [6.5, 2.0], [5.55, 1.1]]); g.fill(); poly([[6.05, 1.96], [8.7, 2.4], [8.7, 2.24], [6.05, 1.8]]); g.fill();
  poly([[0, 0], [0, 0.3], [1.95, 0.62], [2.2, 0.45], [2.0, 0.3], [2.25, 0.15], [2.05, 0]]); g.fillStyle = hexOf(COL.radome); g.fill(); line([[1.95, 0.7], [2.2, 0.45], [2.0, 0.3], [2.25, 0.15], [2.05, 0]], 0.5);          // gezackte Fuge des Radoms
  /* Fugen: an der Tarnkappenform ausgerichtet, also in den Richtungen von Vorder- und Hinterkante */
  [2.42, 3.4, 4.2, 5.2].forEach(z => line([[Wg.h1(z), z], [Wg.h2(z), z]], 0.22, 1.7)); line([[Wg.h1(2.4), 2.4], [Wg.h1(6.7), 6.7]], 0.5); line([[Wg.h2(2.4), 2.4], [Wg.h2(6.15), 6.15]], 0.55); line([[10.4, 2.45], [13.1, 5.45]], 0.2, 1.6); line([[13.6, 2.45], [12.9, 5.2]], 0.2, 1.6);
  const zig = (d0, z0, z1, n, a) => { const l = []; for (let i = 0; i <= n; i++) l.push([d0 + (i % 2 ? 0.16 : 0), lerp(z0, z1, i / n)]); line(l, a || 0.38, 1.9); };
  [[2.9, 0, 0.8, 4], [3.5, 0.5, 0.9, 2], [5.0, 0.55, 1.05, 2], [6.95, 0, 2.1, 8], [8.6, 0, 1.9, 7], [9.9, 0, 2.2, 8], [11.3, 0, 2.3, 8], [12.6, 0, 2.3, 8], [13.9, 0, 2.3, 8], [15.1, 0, 2.3, 8]].forEach(q => zig(q[0], q[1], q[2], q[3])); line([[7, 1.12], [16, 1.12]], 0.2, 1.6); line([[8.6, 2.36], [15.6, 2.36]], 0.4);
  const hexa = (d, z, a, b, al) => { g.fillStyle = 'rgba(56,62,66,' + al + ')'; poly([[d - a, z], [d - a * 0.5, z + b], [d + a * 0.5, z + b], [d + a, z], [d + a * 0.5, z - b], [d - a * 0.5, z - b]]); g.fill(); g.strokeStyle = 'rgba(38,44,50,.5)'; g.lineWidth = 1.6 * k; g.stroke(); };
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) hexa(9.9 + i * 0.2, 0.66 + j * 0.11 + (i % 2) * 0.055, 0.1, 0.045, 0.16); hexa(4.95, 0.86, 0.13, 0.06, 0.32); hexa(6.75, 1.62, 0.15, 0.07, 0.25); hexa(9.05, 1.95, 0.17, 0.08, 0.28); hexa(15.35, 1.72, 0.22, 0.13, 0.4);
  g.fillStyle = '#c9c08a'; [[9.0, 2.5, 0.42, 0.045], [12.9, 6.05, 0.42, 0.05]].forEach(q => g.fillRect(x(q[0]), y(q[1] + q[3]), q[2] / PT.dl * W, q[3] / PT.z * H));                                                 // Formationslichter
  const st = g.createLinearGradient(x(14.8), 0, x(16.4), 0); st.addColorStop(0, 'rgba(70,58,44,0)'); st.addColorStop(1, 'rgba(70,58,44,.34)'); g.fillStyle = st; g.fillRect(x(14.8), y(1.5), x(1.8), y(0) - y(1.5));
});
const planUV = p => [(NX - p.x) / PT.dl, Math.abs(p.z) / PT.z];
const texMat = (t, r) => { const m = new T.MeshStandardMaterial({ map: t, roughness: r || 0.4, metalness: 0.42, envMapIntensity: 0.85, side: T.DoubleSide }); SKINS.push(m); return m; };
MAT.body = texMat(planTex); MAT.plan = MAT.body;

/* ---------- Schriften und Hoheitszeichen: dünne Flächen dicht über der Haut ---------- */
const DECALS = [];
function decalMat(w, h, draw) { const m = new T.MeshStandardMaterial({ map: canvasTex(w, h, draw), transparent: true, roughness: 0.55, envMapIntensity: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false, side: T.DoubleSide }); DECALS.push(m); return m; }
/* P(u, v) liefert Punkte auf der Haut; die Fläche wird leicht abgehoben */
function decal(host, P, out, mat) { const m = new T.Mesh(surf(P, 16, 12, { out: out }), mat); m.renderOrder = 1; m.raycast = function () {}; host.add(m); return m; }
const textMat = (t, w, h, col) => decalMat(w, h, (g, W, H) => { g.fillStyle = col || '#4b5359'; g.font = '700 ' + Math.round(H * 0.92) + 'px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W / 2, H * 0.54, W * 0.98); });
const STAR = decalMat(512, 256, (g, W, H) => { const c = '#59616a', o = '#c3c8ca', R = 74, cx = W / 2, cy = H / 2; g.fillStyle = c; g.fillRect(cx - R * 2.06, cy - R * 0.3, R * 4.12, R * 0.62); g.beginPath(); g.arc(cx, cy, R + 7, 0, TAU); g.fill(); g.fillStyle = o; [-1, 1].forEach(q => { const x0 = q < 0 ? cx - R * 1.98 : cx + R * 0.94; g.fillRect(x0, cy - R * 0.22, R * 1.04, R * 0.12); g.fillRect(x0, cy + R * 0.12, R * 1.04, R * 0.12); }); g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? R * 0.382 : R, a = -PI / 2 + i * PI / 5; g[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)); } g.fill(); });

/* ---------- Seitenflosse: Trapez, Vorder- und Hinterkante mit 23° Pfeilung, 28° nach aussen geneigt ---------- */
const CANO = new T.Group();
const FIN = { y0: 2.52, y1: 5.08, d0: [12.6, 17.08], d1: [13.68, 16.0], z0: 1.80, cant: 28 * D2R, cr: 0.68 };
const airfoil = c => 5 * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c * c * c - 0.1036 * c * c * c * c);          // halbe Dicke, bezogen auf die Dicke
const finN = s => V(0, -Math.sin(FIN.cant), s * Math.cos(FIN.cant)).multiplyScalar(s);
const finTE = u => u < 0.93 ? lerp(FIN.d0[1], FIN.d1[1], u) : lerp(lerp(FIN.d0[1], FIN.d1[1], 0.93), 15.55, (u - 0.93) / 0.07);                      // Ecke oben hinten abgeschnitten
function finP(s, u, c, side) { const h = (FIN.y1 - FIN.y0) * u, le = lerp(FIN.d0[0], FIN.d1[0], u), te = finTE(u), p = V(X(lerp(le, te, c)), FIN.y0 + h, s * (FIN.z0 + h * Math.tan(FIN.cant))); if (side) p.addScaledVector(finN(s), side * airfoil(c) * (te - le) * lerp(0.05, 0.035, u)); return p; }
function finSeg(s, u0, u1, c0, c1, m) { const R = [], N = 14, nu = m || 14; for (let i = 0; i <= nu; i++) { const u = lerp(u0, u1, i / nu), r = []; for (let k = 0; k <= N; k++) { const f = k / N; r.push(finP(s, u, lerp(c0, c1, c0 ? f : f * f), 1)); } for (let k = N; k >= 0; k--) { const f = k / N; r.push(finP(s, u, lerp(c0, c1, c0 ? f : f * f), -1)); } R.push(r); } return loft(R, { solid: true, capA: true, capB: true, uvf: p => [(NX - p.x - 12.5) / 4.7, (p.y - 2.4) / 2.75] }); }
function finMat() { return texMat(canvasTex(1024, 640, (g, W, H) => { const x = d => (d - 12.5) / 4.7 * W, y = v => H - (v - 2.4) / 2.75 * H, le = v => 12.6 + (v - 2.52) / 2.56 * 1.08, te = v => 17.08 - (v - 2.52) / 2.56 * 1.08; g.fillStyle = hexOf(COL.g1); g.fillRect(0, 0, W, H); { const B = [[13.35, 2.85], [13.75, 3.85], [14.2, 4.6], [14.95, 4.55], [15.35, 3.8], [15.9, 3.1], [15.6, 2.7], [14.6, 2.6], [13.8, 2.6]].map(q => [x(q[0]), y(q[1])]), cx = x(14.6), cy = y(3.5); blob(g, B.map(q => [cx + (q[0] - cx) * 1.14, cy + (q[1] - cy) * 1.14]), hexOf(COL.g2), 16); blob(g, B.map(q => [cx + (q[0] - cx) * 0.92, cy + (q[1] - cy) * 0.92]), hexOf(COL.dk), 12); } weather(g, W, H, 40);
  g.fillStyle = hexOf(COL.edge); [[le, 0, 0.3], [te, -0.26, 0]].forEach(q => { g.beginPath(); g.moveTo(x(q[0](2.4) + q[1]), y(2.4)); g.lineTo(x(q[0](5.1) + q[1]), y(5.1)); g.lineTo(x(q[0](5.1) + q[2]), y(5.1)); g.lineTo(x(q[0](2.4) + q[2]), y(2.4)); g.fill(); }); g.fillRect(0, 0, W, y(4.93)); g.strokeStyle = 'rgba(38,44,50,.4)'; g.lineWidth = 2; [[[13.3, 2.9], [16.6, 2.9]], [[13.6, 3.6], [15.2, 3.6]]].forEach(l => { g.beginPath(); g.moveTo(x(l[0][0]), y(l[0][1])); g.lineTo(x(l[1][0]), y(l[1][1])); g.stroke(); }); })); }
/* halbe Dicke des Flügels in Metern an der Stelle z, Tiefenanteil c: 5,9 % an der Wurzel, 4,3 % an der Spitze */
const wingT = (z, c) => airfoil(clamp(c, 0, 1)) * (WING.te(Math.min(z, 6.2)) - WING.le(z)) * lerp(0.059, 0.043, clamp((z - 1.75) / 5, 0, 1));
function bladeP(pts, th, mat) { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); g.translate(0, 0, -th / 2); return new T.Mesh(g, mat); }
const P_FUS = part('fuselage', 'airframe'), P_RAD = part('radome', 'airframe'), P_CHINE = part('chines', 'airframe'), P_INT = part('intakes', 'airframe'), P_DUCT = part('intake-ducts', 'airframe'), P_AFT = part('aft-fuselage', 'airframe'), P_CAN = part('canopy', 'airframe'), P_FIN = part('fins', 'airframe'), P_STRUC = part('structure', 'airframe');
const hull = (C, ds, mat, o) => new T.Mesh(loft(ds.map(d => ringOf(C, d)), Object.assign({ solid: true, uvf: planUV }, o)), mat);
/* Kanal vom Einlauf zum Triebwerk: Parallelogramm wird Kreis, dazu ein Schwung nach oben über die Waffenschächte und nach innen. [Mitte z, Mitte y, halbe Breite, halbe Höhe, Neigung, Form] */
const ductC = curve([[5.2, 1.40, 1.92, 0.36, 0.52, 0.29, 8], [6.2, 1.38, 1.86, 0.37, 0.56, 0.27, 7], [7.35, 1.37, 1.97, 0.41, 0.45, 0.2, 5], [8.0, 1.32, 1.98, 0.43, 0.45, 0.15, 4.3], [8.8, 1.24, 2.02, 0.45, 0.48, 0.1, 3.5], [10.2, 1.05, 2.07, 0.50, 0.50, 0.03, 2.6], [11.6, 0.85, 2.08, 0.505, 0.50, 0, 2.1], [12.62, 0.78, 2.16, 0.49, 0.49, 0, 2]]);
function ductRing(d, s, m, off) { const c = ductC(d), R = []; for (let k = 0; k < m; k++) { const a = k / m * TAU + 0.001, y = spow(Math.sin(a), 2 / c[5]) * (c[3] + (off || 0)), z = spow(Math.cos(a), 2 / c[5]) * (c[2] + (off || 0)); R.push(V(X(d), c[1] + y, s * (c[0] + z + c[4] * y / c[3] * 0.92))); } return R; }
/* Einlauflippe schräg in zwei Richtungen: oben und innen am weitesten vorn */
const LIPD = 5.2; const skew = p => { const f = clamp((7.0 - (NX - p.x)) / 1.8, 0, 1), y = clamp((2.475 - p.y) / 1.15, 0, 1), z = clamp((Math.abs(p.z) + 0.29 * 1.5 * y - 1.15) / 0.86, 0, 1); p.x -= f * (0.72 * z + 0.62 * y); return p; };
(function () {
  /* halbe Breite und Höhe der Kanzel über der Länge */
  const cz = curve([[3.10, 0.03, 0.02], [3.3, 0.16, 0.14], [3.7, 0.33, 0.32], [4.2, 0.47, 0.49], [4.8, 0.55, 0.59], [5.3, 0.565, 0.60], [5.8, 0.53, 0.53], [6.25, 0.44, 0.39], [6.66, 0.28, 0.215], [7.0, 0.16, 0.10], [7.34, 0.02, 0.008]]);
  /* Radom und Bug. Über dem Cockpit bleibt das Deck offen */
  P_RAD.g.add(hull(bodyC, span(0, 2.05, 28, 1.6), MAT.body));
  const ds = span(2.05, 3.2, 12).concat(span(3.24, 6.44, 40), span(6.5, 7.5, 10)), m = ringOf(bodyC, 3).length;
  const hole = (i, j) => { const d = (ds[i] + ds[i + 1]) / 2; if (d < 3.5 || d > 6.0) return 0; const h = halfOf(bodyC, d), k = j < NT ? j : j >= m - NT ? m - 1 - j : -1; if (k < 0) return 0; return h[k + 1][1] < Math.min(0.5, cz(d)[0] - 0.015) ? -1 : 0; };
  P_FUS.g.add(new T.Mesh(loft(ds.map(d => ringOf(bodyC, d)), { uvf: planUV, mats: hole }), [MAT.body]));
  /* Kante von der Nase bis zum Flügel: eigener dünner Körper, damit man sie antippen kann */
  [1, -1].forEach(s => { const L1 = span(0.3, 5.3, 40).map(d => { const c = bodyC(d); return V(X(d), c[1], s * (c[3] + 0.003)); }), L2 = span(6.0, 8.72, 26).map(d => { const c = wideC(d); return V(X(d), c[1], s * (c[3] + 0.003)); }); [L1, L2].forEach(L => P_CHINE.g.add(new T.Mesh(sweep(L, 0.012, 6), MAT.edge = MAT.edge || (SKINS.push(MAT.edge = paint(COL.edge)), MAT.edge)))); });
  /* Einlaufkanal: vorn in der Farbe der Haut, nach innen dunkel (dort kommt kaum Licht hin) */
  MAT.duct = new T.MeshStandardMaterial({ map: canvasTex(512, 8, (g, W, H) => { const l = g.createLinearGradient(0, 0, W, 0); [[5.0, '#5c6265'], [5.8, '#43484b'], [7.6, '#24282b'], [9.5, '#1d2124'], [11, '#5c6266'], [12.7, '#6a7074']].forEach(q => l.addColorStop(q[0] / PT.dl, q[1])); g.fillStyle = l; g.fillRect(0, 0, W, H); }), roughness: 0.6, metalness: 0.1, envMapIntensity: 0.25, side: T.DoubleSide });
  /* breiter Rumpf hinter den Einläufen; die Schächte unten und die Unterseite schneidet 12-fluegel.js nicht aus, sie liegen als Klappen darauf */
  const wd = span(7.0, 12.6, 46), m2 = ringOf(wideC, 9).length, low = q => q >= NT + NSD + 1 && q <= m2 - (NT + NSD + 1) - 1;
  const bay = (i, j) => { const d = (wd[i] + wd[i + 1]) / 2; return d > 7.45 && d < 11.38 && low(j) ? -1 : 0; };
  P_FUS.g.add(new T.Mesh(loft(wd.map(d => ringOf(wideC, d)), { uvf: planUV, mats: bay }), [MAT.body]));
  P_AFT.g.add(hull(wideC, span(12.6, 16.25, 34), MAT.body));
  /* Platte hinten zwischen und um die Düsen: schliesst den Rumpf */
  { const r = ringOf(wideC, 16.25), hol = [1, -1].map(s => { const p = new T.Path(), z = s * ENG.z; [[z - 0.53, ENG.y - 0.49], [z + 0.53, ENG.y - 0.49], [z + 0.53, ENG.y + 0.49], [z - 0.53, ENG.y + 0.49]].forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); return p; }), sh = new T.Shape(); r.forEach((p, i) => i ? sh.lineTo(p.z, p.y) : sh.moveTo(p.z, p.y)); sh.holes = hol; P_AFT.g.add(mesh(new T.ShapeGeometry(sh).rotateY(-PI / 2).scale(1, 1, 1), MAT.nozS, X(16.24), 0, 0)); }
  /* Verkleidung zwischen den Düsen, läuft nach hinten flach aus */
  P_AFT.g.add(new T.Mesh(loft(span(0, 1, 10).map(f => { const d = lerp(16.2, 17.35, f), t = lerp(2.74, 2.30, f * f), b = lerp(1.62, 2.12, f), w = lerp(0.265, 0.2, f); return [[t, w], [t, -w], [b, -w], [b, w]].map(q => V(X(d), q[0], q[1])); }), { solid: true, capB: true }), MAT.nozS));
  [1, -1].forEach(s => {
    /* Einlaufverkleidung: aussen wie der breite Rumpf, innen eine schräge Wand mit Spalt zum Bug */
    const cowl = d => { const h = halfOf(wideC, d), zi = y => lerp(1.16, 0.80, (2.475 - y) / 1.2), R = []; h.forEach((q, i) => { if (i <= NT ? q[1] > zi(q[0]) : q[1] > zi(q[0]) + 0.01) R.push([q[0], q[1]]); }); return R; };
    const res = (L, n) => { const c = [0]; for (let i = 1; i < L.length; i++) c.push(c[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const out = []; let k = 0; for (let i = 0; i <= n; i++) { const t = c[c.length - 1] * i / n; while (k < c.length - 2 && c[k + 1] < t) k++; const f = (t - c[k]) / Math.max(1e-6, c[k + 1] - c[k]); out.push([lerp(L[k][0], L[k + 1][0], f), lerp(L[k][1], L[k + 1][1], f)]); } return out; };
    const cr = d => { const c = wideC(d), e = d, yb = c[2], top = res([[2.478, 1.165], [2.478, c[3] - 0.02], [2.475, c[3]]], 14), side = res([[2.47, c[3]], [yb + 0.03, c[6] + 0.015], [yb, c[6] - 0.03]], 14), bot = res([[yb, c[6] - 0.04], [yb, 0.81]], 8), inn = res([[yb + 0.01, 0.80], [2.47, 1.16]], 10); return top.concat(side, bot, inn).map(q => skew(V(X(e), q[0], s * q[1]))); };
    const cd = span(LIPD, 7.02, 24); P_INT.g.add(new T.Mesh(loft(cd.map(cr), { solid: true, uvf: planUV }), MAT.body));
    /* Lippe: Ring zwischen Verkleidung und Kanal */
    const n = cr(LIPD).length, dr = d => { const c = ductC(d), o = cr(d), cy = c[1], cz = s * c[0]; return o.map(p => { const q = p.clone(); const y0 = (p.y - cy), z0 = (p.z - cz); q.y = cy + y0 * 0.955; q.z = cz + z0 * 0.93; return q; }); };
    P_INT.g.add(new T.Mesh(loft([cr(LIPD), dr(LIPD)], { uvf: planUV }), MAT.edge));
    /* Kanal */
    P_DUCT.g.add(new T.Mesh(loft(span(LIPD, 6.4, 8).map(dr), { uvf: planUV }), MAT.duct)); const last = dr(6.4), mm = last.length;
    const morph = d => { const c = ductC(d); return last.map(p => { const c0 = ductC(6.4), y = (p.y - c0[1]) / c0[3], z = (Math.abs(p.z) - c0[0] - c0[4] * y * 0.92) / c0[2], a = Math.atan2(y, z), e = 2 / c[5], f = clamp((d - 6.4) / 2.6, 0, 1), sy = spow(Math.sin(a), e) * c[3], sz = spow(Math.cos(a), e) * c[2] + c[4] * sy / c[3] * 0.92; const q = V(X(d), c[1] + sy, s * (c[0] + sz)); const w = V(X(d), p.y + c[1] - c0[1], p.z + s * (c[0] - c0[0])); const x0 = lerp(p.x, X(6.4) , sstep(0, 0.4, f)); w.lerp(q, sstep(0, 1, f)).setX(x0 - (d - 6.4)); const y1 = Math.min(w.y, topAt(wideC, d, w.z) - 0.045 - 0.055 * (1 - sstep(10.2, 11.2, d))), y2 = d < 11.5 ? Math.max(y1, 1.50 - 0.5 * sstep(1.33, 1.5, Math.abs(w.z))) : y1; w.y = lerp(w.y, y2, sstep(6.4, 7.3, d)); return w; }); };          // unter der Haut und über dem Waffenschacht
    P_DUCT.g.add(new T.Mesh(loft(span(6.4, 12.6, 40).map(morph), { uvf: planUV }), MAT.duct));
    /* dunkler Abschluss im Spalt zwischen Bug und Einlauf */
    P_INT.g.add(new T.Mesh(surf((u, v) => { const y = lerp(1.2, 2.44, v); return V(X(6.72), y, s * lerp(sideAt(bodyC, 6.72, y) - 0.05, lerp(1.2, 0.85, (2.475 - y) / 1.2), u)); }, 2, 8, { out: V(1, 0, 0) }), MAT.bay));
    /* Träger des Höhenleitwerks neben den Düsen, läuft hinten spitz aus */
    const bm = curve([[15.0, 2.62, 1.50, 1.42, 2.30], [15.8, 2.60, 1.60, 1.42, 2.24], [16.4, 2.56, 1.72, 1.42, 2.04], [17.0, 2.46, 1.90, 1.46, 1.94], [17.45, 2.34, 2.08, 1.62, 1.90]]);
    P_AFT.g.add(new T.Mesh(loft(span(15.0, 17.45, 20).map(d => { const c = bm(d), ym = lerp(c[0], c[1], 0.38), r = [[c[1], c[2]], [c[1] + 0.02, (c[2] + c[3]) / 2], [ym - 0.12, c[3] - 0.03], [ym, c[3]], [ym + 0.06, c[3] - 0.03], [c[0] - 0.02, (c[2] + c[3]) / 2 + 0.08], [c[0], (c[2] + c[3]) / 2 - 0.1], [c[0], c[2]]]; return r.map(q => V(X(d), q[0], s * q[1])); }), { solid: true, capA: true, capB: true, uvf: planUV }), MAT.body));
    /* Seitenflosse ohne das Ruder (12-fluegel.js), mit Sockel */
    MAT.finM = MAT.finM || finMat(); P_FIN.g.add(new T.Mesh(finSeg(s, 0, 1, 0, FIN.cr), MAT.finM)); P_FIN.g.add(new T.Mesh(finSeg(s, 0, 0.075, FIN.cr, 1, 3), MAT.finM)); P_FIN.g.add(new T.Mesh(finSeg(s, 0.955, 1, FIN.cr, 1, 3), MAT.finM));
    const F = (u0, u1, c0, c1, k) => (a, b) => { const p = finP(s, lerp(u0, u1, b), lerp(c0, c1, k > 0 ? a : 1 - a), k * s); return p.addScaledVector(finN(s), k * s * 0.006); };
    MAT.tail = MAT.tail || textMat('FF', 256, 160, '#8f969b'); MAT.ser = MAT.ser || decalMat(512, 90, (g, W, H) => { const f = px => '700 ' + px + 'px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; g.fillStyle = '#8f969b'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = f(Math.round(H * 0.44)); g.fillText('AF', W * 0.2, H * 0.27); g.fillText('03', W * 0.2, H * 0.75); g.font = f(Math.round(H * 0.98)); g.fillText('042', W * 0.6, H * 0.54); }); /* 03-4042: der erste Raptor im Einsatzverband, Langley 2005. Schrift auf den Aussenseiten beider Flossen, von aussen lesbar */ { const G = (u0, u1, c0, c1) => (a, b) => finP(s, lerp(u0, u1, b), lerp(c0, c1, s > 0 ? 1 - a : a), s).addScaledVector(finN(s), s * 0.006), o = finN(s).multiplyScalar(s); decal(P_FIN.g, G(0.50, 0.70, 0.24, 0.48), o, MAT.tail); decal(P_FIN.g, G(0.38, 0.46, 0.18, 0.54), o, MAT.ser); }
  });
  /* Nur auf der Oberseite, deshalb als eigene dünne Flächen und nicht im Anstrich (der liegt oben und unten gleich): Abluftgitter der Grenzschicht oben auf den Einläufen, Nebenluftklappen dahinter, Abluftschlitze über den Triebwerken */
  { const rh = (g, W, H, fill, edge, lines) => { const q = [[W * 0.04, H * 0.94], [W * 0.3, H * 0.06], [W * 0.96, H * 0.06], [W * 0.7, H * 0.94]]; g.beginPath(); q.forEach((c, i) => i ? g.lineTo(c[0], c[1]) : g.moveTo(c[0], c[1])); g.closePath(); g.fillStyle = fill; g.fill(); if (lines) { g.save(); g.clip(); g.strokeStyle = 'rgba(14,16,18,.85)'; g.lineWidth = H * 0.035; for (let i = 1; i < lines; i++) { const x0 = W * 0.04 + i / lines * W * 0.66; g.beginPath(); g.moveTo(x0, H * 0.94); g.lineTo(x0 + W * 0.26, H * 0.06); g.stroke(); } g.restore(); g.beginPath(); q.forEach((c, i) => i ? g.lineTo(c[0], c[1]) : g.moveTo(c[0], c[1])); g.closePath(); } g.strokeStyle = edge; g.lineWidth = H * 0.03; g.stroke(); };
    const GRILL = decalMat(256, 256, (g, W, H) => rh(g, W, H, 'rgba(46,50,54,.96)', 'rgba(150,156,160,.7)', 9)), DOOR = decalMat(256, 256, (g, W, H) => rh(g, W, H, 'rgba(112,118,122,.4)', 'rgba(188,194,197,.9)', 0)), SLOT = decalMat(128, 64, (g, W, H) => rh(g, W, H, 'rgba(30,33,36,.95)', 'rgba(120,126,130,.5)', 0));
    /* u läuft nach rechts (+z), v nach vorn */
    const top = (d0, d1, z0, z1, mat, cowl) => decal(P_FUS.g, (u, v) => { const d = lerp(d1, d0, v), z = lerp(z0, z1, u); return cowl ? skew(V(X(d), 2.478, z)).setY(2.487) : V(X(d), topAt(wideC, d, z) + 0.009, z); }, V(0, 1, 0), mat);
    [1, -1].forEach(s => { const m = (a, b) => s > 0 ? [a, b] : [-a, -b]; let q = m(1.3, 1.78); top(5.98, 6.5, q[0], q[1], GRILL, true); q = m(1.42, 1.98); top(7.45, 8.2, q[0], q[1], DOOR); [[12.0, 0.42], [12.55, 0.42], [13.5, 0.9]].forEach(c => { q = m(c[1], c[1] + 0.22); top(c[0], c[0] + 0.3, q[0], q[1], SLOT); }); });
  }
  /* Hoheitszeichen auf der Einlaufseite */
  [1, -1].forEach(s => decal(P_FUS.g, (u, v) => { const d = lerp(7.1, 8.0, s < 0 ? u : 1 - u), y = lerp(1.68, 2.13, v); return V(X(d), y, s * (sideAt(wideC, d, y) + 0.012)); }, V(0, 0, s), STAR));          // beim Original sitzt es auf der Seite des Einlaufs, vor dem seitlichen Waffenschacht

  /* Kanzel: ein Stück ohne Bügel, goldgetönt, hinten angeschlagen; Rahmen mit gezackter Kante */
  const ring = (d, off, n) => { const c = cz(d), y0 = topAt(bodyC, d, c[0]) - 0.012, ym = bodyC(d)[0] + c[1] * 0.0 + c[1] - 0.0 - 0.02, R = []; for (let k = 0; k <= n; k++) { const a = PI * k / n; R.push(V(X(d), y0 + Math.pow(Math.sin(a), 0.92) * (ym - y0 + off), Math.cos(a) * (c[0] + off))); } return R; };
  CANO.position.set(X(6.66), 3.2, 0); P_CAN.g.add(CANO); const q = new T.Group(); q.position.copy(CANO.position).negate(); CANO.add(q);
  const gl = new T.Mesh(loft(span(3.11, 6.40, 46).map(d => ring(d, 0, 36)), { open: true }), MAT.glass); gl.renderOrder = 4; q.add(gl);
  q.add(new T.Mesh(loft(span(6.36, 6.66, 6).map(d => ring(d, 0.004, 36)), { open: true }), MAT.edge));
  /* feste Verkleidung hinter der Kanzel: führt deren Form spitz in den Rücken, vorn geschlossen (sonst sah man von hinten in ein offenes Rohr) */
  P_FUS.g.add(new T.Mesh(loft(span(6.66, 7.34, 12).map(d => ring(d, 0.004, 36)), { open: true, uvf: planUV }), MAT.body));
  { const R = ring(6.66, 0.002, 36), c0 = V(X(6.66), R[0].y, 0); [q, P_FUS.g].forEach((h, i) => h.add(new T.Mesh(surf((u, v) => c0.clone().lerp(R[Math.round(u * 36)], v), 36, 1, { out: V(i ? 1 : -1, 0, 0) }), MAT.antiGlare))); }
  const rim = s => span(3.12, 6.6, 50).map(d => { const c = cz(d); return V(X(d), topAt(bodyC, d, c[0]) - 0.004, s * c[0]); }); [1, -1].forEach(s => { q.add(new T.Mesh(surf((u, v) => { const d = lerp(3.12, 6.62, u), w = cz(d)[0], z = w + lerp(-0.05, 0.035 + 0.02 * (Math.floor(u * 10) % 2), v); return V(X(d), topAt(bodyC, d, z) + 0.008, s * z); }, 60, 3, { out: V(0, 1, 0) }), MAT.edge)); q.add(new T.Mesh(sweep(rim(s), 0.018, 6), MAT.g2)); });
  P_CAN.cz = cz;
  /* Deckel hinter dem Sitz */
  P_FUS.g.add(new T.Mesh(surf((u, v) => { const d = lerp(5.95, 6.62, u), z = lerp(-0.46, 0.46, v) * (1 - 0.3 * u); return V(X(d), topAt(bodyC, d, z) + 0.006 + 0.02 * u, z); }, 10, 12, { out: V(0, 1, 0) }), MAT.antiGlare));

  /* Struktur: Spanten, fünf Hauptspanten aus Titan mit Flügelanschluss, Längsträger, Holme */
  const Fr = (C, d, r, mat) => { let p = ringOf(C, d, C === wideC && d < 9 ? -0.03 : -0.055); const zm = C(d)[3] - 0.10; p.forEach(q => { q.z = clamp(q.z, -zm, zm); }); if (C === bodyC && d > 3.3 && d < 6.4) p = p.filter(q => q.y < C(d)[1] + 0.3 || Math.abs(q.z) > 0.6); else p.push(p[0].clone()); P_STRUC.g.add(new T.Mesh(sweep(p, r, 5), mat)); };
  [2.2, 2.9, 3.5, 4.3, 5.1, 5.9, 6.6].forEach(d => Fr(bodyC, d, 0.013, MAT.alu)); [7.5, 8.2].forEach(d => Fr(wideC, d, 0.015, MAT.alu)); [9.3, 10.4, 11.5, 12.6, 13.7].forEach(d => { Fr(wideC, d, 0.036, MAT.titan); [1, -1].forEach(s => { const a = (d - 9.3) / 4.4, e = z => lerp(WING.h1(z) + 0.1, WING.h2(z) - 0.1, a); P_STRUC.g.add(rod(V(X(d), 2.42, s * 2.0), V(X(e(5.9)), WING.y(5.9), s * 5.9), 0.04, a > 0.2 && a < 0.8 ? MAT.titan : MAT.kase, 8, 0.018)); }); });
  [14.6, 15.5].forEach(d => Fr(wideC, d, 0.024, MAT.titan)); [1, -1].forEach(s => { P_STRUC.g.add(new T.Mesh(sweep(span(1.6, 7.2, 24).map(d => V(X(d), bodyC(d)[1] - 0.03, s * (bodyC(d)[3] - 0.06))), 0.016, 5), MAT.alu)); P_STRUC.g.add(rod(V(X(12.6), 1.45, s * 1.42), V(X(17.2), 2.1, s * 1.7), 0.045, MAT.titan, 8, 0.03)); [3.2, 4.4, 5.4].forEach(z => P_STRUC.g.add(rod(V(X(WING.h1(z)), WING.y(z), s * z), V(X(WING.h2(z)), WING.y(z), s * z), 0.012, MAT.kase, 6))); });
})();
