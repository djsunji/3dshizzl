/* F/A-18C, Teil 10: Zelle. Rumpf, Radom, Kanzel, Strakes (LEX), Einläufe, Triebwerksgondeln, Rückenwulst, Seitenflossen und die innere Struktur.
   Umrisse in Metern über die Dreiseitenansicht der NASA (Dryden, F-18A, 1998) gelegt: Länge 17,07 m, Radstand 5,42 m, Spur 3,11 m, Flossen 20° nach aussen.
   Querschnitte: [d, oben, unten, halbe Breite, Höhe der grössten Breite, Form oben, Form unten, Mitte quer]; d = Abstand von der Bugspitze, Form 2 = Ellipse, grösser = kastiger. */
const coreC = curve([
  [0, 1.69, 1.67, 0.01, 1.68, 2, 2, 0], [0.12, 1.755, 1.61, 0.075, 1.68, 2, 2, 0], [0.35, 1.85, 1.555, 0.155, 1.695, 2, 2, 0], [0.7, 1.965, 1.50, 0.245, 1.715, 2, 2, 0], [1.2, 2.115, 1.435, 0.35, 1.75, 2, 2, 0], [1.756, 2.255, 1.385, 0.435, 1.79, 2, 2.05, 0],
  [2.4, 2.40, 1.36, 0.505, 1.86, 2, 2.2, 0], [3.0, 2.515, 1.355, 0.54, 1.94, 2.05, 2.5, 0], [3.4, 2.585, 1.355, 0.55, 2.0, 2.3, 2.7, 0], [4.0, 2.65, 1.355, 0.56, 2.05, 2.9, 3, 0], [4.8, 2.70, 1.355, 0.565, 2.08, 3.0, 3.2, 0], [5.8, 2.76, 1.36, 0.575, 2.1, 2.8, 3.2, 0], [6.4, 2.86, 1.365, 0.59, 2.1, 2.3, 3.2, 0],
  [6.85, 3.0, 1.37, 0.60, 2.1, 1.75, 3.2, 0], [7.5, 3.0, 1.37, 0.62, 2.1, 1.6, 3.2, 0], [8.4, 2.9, 1.36, 0.62, 2.1, 1.6, 3.2, 0], [8.9, 2.8, 1.32, 0.545, 2.05, 1.7, 3.1, 0], [9.6, 2.65, 1.27, 0.485, 2.0, 1.8, 3, 0], [10.6, 2.5, 1.22, 0.345, 1.9, 2.2, 3, 0], [11.6, 2.45, 1.21, 0.165, 1.88, 2.5, 3, 0], [12.4, 2.42, 1.22, 0.095, 1.88, 2.6, 3, 0], [14.0, 2.34, 1.36, 0.095, 1.88, 2.6, 2.6, 0], [15.3, 2.2, 1.56, 0.08, 1.88, 2.4, 2.4, 0], [15.95, 2.02, 1.76, 0.04, 1.88, 2, 2, 0]
]);
const spineC = curve([   // Rückenwulst hinter der Kanzel: läuft zwischen den Leitwerken spitz aus
  [6.7, 2.98, 2.2, 0.40, 2.45, 2, 2, 0], [7.0, 3.02, 2.2, 0.45, 2.45, 1.9, 2, 0], [8.0, 3.015, 2.2, 0.47, 2.42, 1.8, 2, 0], [9.2, 2.975, 2.2, 0.44, 2.4, 1.8, 2, 0], [10.6, 2.90, 2.2, 0.37, 2.4, 1.8, 2, 0], [11.85, 2.81, 2.1, 0.30, 2.35, 1.8, 2, 0], [13.0, 2.68, 2.1, 0.235, 2.3, 1.9, 2, 0], [14.2, 2.53, 2.05, 0.165, 2.22, 2, 2, 0], [15.2, 2.36, 1.95, 0.09, 2.1, 2, 2, 0], [15.8, 2.12, 1.95, 0.03, 2.0, 2, 2, 0]
]);
const nacC = curve([     // Gondel rechts: vorn der Einlauf in D-Form, hinten rund für die Düse
  [8.78, 2.19, 1.17, 0.345, 1.70, 3.4, 2.4, 0.885], [9.1, 2.24, 1.13, 0.375, 1.70, 3.4, 2.5, 0.875], [9.7, 2.32, 1.09, 0.42, 1.70, 3.2, 2.6, 0.835], [10.6, 2.40, 1.085, 0.475, 1.72, 3, 2.7, 0.765], [11.6, 2.44, 1.11, 0.50, 1.76, 2.9, 2.6, 0.685], [12.6, 2.45, 1.17, 0.50, 1.81, 2.7, 2.4, 0.60], [13.6, 2.44, 1.26, 0.485, 1.86, 2.5, 2.2, 0.525], [14.6, 2.40, 1.37, 0.465, 1.89, 2.2, 2.05, 0.485], [15.3, 2.36, 1.435, 0.447, 1.89, 2, 2, 0.472], [15.72, 2.325, 1.455, 0.43, 1.89, 2, 2, 0.47]
]);
const boomC = curve([    // Träger von Seitenflosse und Höhenleitwerk, aussen an der Gondel
  [11.2, 2.27, 2.05, 0.05, 2.16, 2, 2, 1.0], [11.8, 2.38, 1.95, 0.13, 2.16, 2, 2, 0.98], [12.8, 2.46, 1.78, 0.17, 2.12, 2.2, 2, 0.93], [14.0, 2.45, 1.66, 0.175, 2.04, 2.4, 2, 0.865], [15.2, 2.35, 1.62, 0.15, 1.95, 2.3, 2, 0.82], [15.9, 2.2, 1.70, 0.09, 1.93, 2, 2, 0.79], [16.15, 2.05, 1.80, 0.02, 1.92, 2, 2, 0.77]
]);
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
/* Ring eines Querschnitts, m Punkte, unten beginnend; sd spiegelt, off versetzt nach aussen */
function ringOf(C, d, m, sd, off, a0, a1) {
  const c = C(d), R = []; off = off || 0; const full = a0 == null;
  for (let k = 0; k < (full ? m : m + 1); k++) {
    const a = full ? k / m * TAU - PI / 2 : lerp(a0, a1, k / m), q = Math.sin(a), up = q >= 0, e = 2 / (up ? c[4] : c[5]);
    R.push(V(X(d), c[3] + spow(q, e) * ((up ? c[0] - c[3] : c[3] - c[1]) + off), (c[6] + spow(Math.cos(a), e) * (c[2] + off)) * (sd || 1)));
  }
  return R;
}
/* halbe Breite an der Höhe y */
const halfAt = (C, d, y) => { const c = C(d), up = y >= c[3], h = up ? c[0] - c[3] : c[3] - c[1], n = up ? c[4] : c[5]; return c[2] * Math.pow(Math.max(0, 1 - Math.pow(clamp(Math.abs(y - c[3]) / h, 0, 1), n)), 1 / n); };
const topAt = (C, d, z) => { const c = C(d); return c[3] + (c[0] - c[3]) * Math.pow(Math.max(0, 1 - Math.pow(clamp(Math.abs(z) / c[2], 0, 1), c[4])), 1 / c[4]); };
const span = (a, b, n, k) => { const r = []; for (let i = 0; i <= n; i++) r.push(lerp(a, b, k ? Math.pow(i / n, k) : i / n)); return r; };

/* Flügel als Trapez nach den Bezugsmassen der NASA (F-18 HARV): Fläche 37,16 m², Spannweite 11,43 m, Streckung 3,5, Zuspitzung 0,35, Vorderkante 26,7° gepfeilt, 3° nach unten geneigt.
   Daraus Tiefe in der Mitte 4,82 m und an der Spitze 1,69 m; die Hinterkante läuft leicht nach vorn. zf = Klappgelenk (gefaltet 8,38 m breit). h1, h2 = Gelenklinien von Vorder- und Hinterklappe.
   Profil NACA 65A005 an der Wurzel, 65A003.5 aussen; wingT = halbe Dicke in Metern an der Stelle z, Tiefenanteil c. */
const WING = { z0: 1.41, z1: 5.64, zf: 4.15, le: z => 8.02 + z * 0.5029, te: z => 12.836 - z * 0.0448, ch: z => 4.816 - z * 0.5477, h1: z => WING.le(z) + 0.21 * WING.ch(z), h2: z => WING.te(z) - 0.30 * WING.ch(z), y: z => 2.155 - (z - 1.41) * 0.0524 };
const WR = { le: WING.le(1.41), te: WING.te(1.41) };
const wingT = (z, c) => airfoil(clamp(c, 0, 1)) * WING.ch(z) * lerp(0.05, 0.035, clamp((z - 1.41) / 4.23, 0, 1));
/* ---------- Lackierung: zwei Grautöne, Blechstösse, Klappen, Warnschriften. Seitlich aufgelegt (d nach rechts, y nach oben) ---------- */
const PS = { d: 17.2, y0: 0.95, h: 2.2, W: TOUCH ? 2048 : 4096, H: TOUCH ? 512 : 1024 };
const hexOf = c => '#' + c.toString(16).padStart(6, '0');
function weather(g, W, H, n) { for (let i = 0; i < n; i++) { const x = erand() * W, y = erand() * H, r = 10 + erand() * 70, q = g.createRadialGradient(x, y, 0, x, y, r), a = 0.02 + 0.035 * erand(); q.addColorStop(0, erand() < 0.55 ? 'rgba(40,46,52,' + a + ')' : 'rgba(210,216,220,' + a + ')'); q.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
const sideTex = canvasTex(PS.W, PS.H, (g, W, H) => {
  const x = d => d / PS.d * W, y = v => H - (v - PS.y0) / PS.h * H, k = W / 4096;
  g.fillStyle = hexOf(COL.g1); g.fillRect(0, 0, W, H);
  g.fillStyle = hexOf(COL.g2); g.beginPath(); g.moveTo(x(2.0), 0); [[2.0, 2.42], [3.2, 2.42], [4.6, 2.5], [6.6, 2.52], [8.4, 2.44], [11, 2.45], [13, 2.4], [15, 2.3], [17.2, 2.2]].forEach(p => g.lineTo(x(p[0]), y(p[1]))); g.lineTo(W, 0); g.fill();          // Oberseite dunkler
  weather(g, W, H, 170);
  const line = (pts, a, w) => { g.strokeStyle = 'rgba(38,44,50,' + (a || 0.5) + ')'; g.lineWidth = (w || 2.2) * k; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(x(p[0]), y(p[1])) : g.moveTo(x(p[0]), y(p[1]))); g.stroke(); }, box_ = (a, b, c, d2, al) => line([[a, b], [c, b], [c, d2], [a, d2], [a, b]], al || 0.5, 2);
  [2.35, 3.2, 3.95, 4.8, 5.65, 6.55, 7.4, 8.05, 8.7, 9.9, 10.9, 11.9, 12.75, 13.6, 14.45, 15.25].forEach((d, i) => line([[d, 0.9], [d, 3.2]], i % 2 ? 0.28 : 0.42, 1.8));
  line([[1.8, 1.72], [8.7, 1.72]], 0.3, 1.6); line([[4.6, 2.12], [8.7, 2.12]], 0.3, 1.6); line([[9.9, 1.55], [15.5, 1.6]], 0.3, 1.6); line([[10.4, 2.1], [15.6, 2.06]], 0.25, 1.6);
  box_(2.35, 1.5, 3.1, 1.98); box_(3.3, 1.45, 3.95, 1.95); box_(4.05, 1.45, 4.75, 2.05); box_(4.85, 1.45, 5.6, 2.05); box_(5.75, 1.45, 6.5, 2.05); box_(6.65, 1.5, 7.35, 2.05); box_(12.9, 1.45, 13.5, 1.95); box_(13.7, 1.55, 14.3, 2.0); box_(9.95, 1.7, 10.8, 2.1); box_(2.5, 2.08, 2.95, 2.3);
  g.fillStyle = 'rgba(30,34,38,.55)'; for (let i = 0; i < 900; i++) { const d = 1.9 + i * 0.0152; [1.74, 2.14].forEach(v => { if (d > 8.7 && v < 2) return; g.fillRect(x(d), y(v), 1.6 * k, 1.6 * k); }); }          // Nietreihen
  g.fillStyle = 'rgba(28,32,36,.8)'; for (let i = 0; i < 7; i++) g.fillRect(x(12.25 + i * 0.07), y(2.33), 0.035 / PS.d * W, 0.12 / PS.h * H);                                                                             // Lüftungsschlitze
  for (let i = 0; i < 5; i++) g.fillRect(x(2.3 + i * 0.05), y(2.28), 0.02 / PS.d * W, 0.06 / PS.h * H);
  const st = g.createLinearGradient(x(14.6), 0, x(15.8), 0); st.addColorStop(0, 'rgba(50,44,40,0)'); st.addColorStop(1, 'rgba(50,44,40,.38)'); g.fillStyle = st; g.fillRect(x(14.6), 0, x(2.6), H);                                                              // Hitzespuren vor den Düsen
  g.fillStyle = '#c9a23a'; [[10.2, 2.0], [13.0, 2.02], [4.9, 1.38]].forEach(q => g.fillRect(x(q[0]), y(q[1]), 0.12 / PS.d * W, 0.014 / PS.h * H));
});
const sideUV = p => [(NX - p.x) / PS.d, (p.y - PS.y0) / PS.h];
/* Draufsicht für Flügel, Strakes und Höhenleitwerk: d nach rechts, Abstand von der Mitte nach oben */
const PT = { d0: 3.2, dl: 14, z: 5.9, W: TOUCH ? 1536 : 3072, H: TOUCH ? 648 : 1296 };
const planTex = canvasTex(PT.W, PT.H, (g, W, H) => {
  const x = d => (d - PT.d0) / PT.dl * W, y = z => H - z / PT.z * H, k = W / 3072;
  g.fillStyle = hexOf(COL.g2); g.fillRect(0, 0, W, H); weather(g, W, H, 130);
  const line = (pts, a, w) => { g.strokeStyle = 'rgba(38,44,50,' + (a || 0.45) + ')'; g.lineWidth = (w || 2.2) * k; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(x(p[0]), y(p[1])) : g.moveTo(x(p[0]), y(p[1]))); g.stroke(); };
  const fr = (f, z) => WING.le(z) + f * WING.ch(z); [0.36, 0.56].forEach(f => line([[fr(f, 1.4), 1.4], [fr(f, 5.62), 5.62]], 0.3)); [2.1, 2.95, 4.9].forEach(z => line([[fr(0.03, z), z], [fr(0.98, z), z]], 0.26, 1.8)); line([[WR.le + 0.2, 1.38], [WR.te, 1.38]], 0.4);
  [[5.0, 0.6, 5.7, 0.86], [6.0, 0.62, 6.8, 0.95], [7.0, 0.65, 7.8, 1.15], [8.5, 0.8, 9.2, 1.25], [10, 0.75, 11, 1.2]].forEach(b => line([[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]], [b[0], b[1]]], 0.3, 1.8));
  g.fillStyle = 'rgba(30,34,38,.4)'; for (let i = 0; i < 260; i++) { const z = 1.45 + i * 0.0155; g.fillRect(x(fr(0.34, z)), y(z), 1.7 * k, 1.7 * k); g.fillRect(x(fr(0.68, z)), y(z), 1.7 * k, 1.7 * k); }
  g.fillStyle = 'rgba(52,58,64,.5)'; g.beginPath(); g.moveTo(x(9.2), y(0.6)); g.lineTo(x(11.4), y(0.6)); g.lineTo(x(11.4), y(0.95)); g.lineTo(x(9.2), y(0.9)); g.fill();                                                 // begehbarer Bereich
});
const planUV = p => [(NX - p.x - PT.d0) / PT.dl, Math.abs(p.z) / PT.z];
const texMat = (t, r) => { const m = new T.MeshStandardMaterial({ map: t, roughness: r || 0.52, metalness: 0.06, envMapIntensity: 0.55, side: T.DoubleSide }); SKINS.push(m); return m; };
MAT.body = texMat(sideTex); MAT.plan = texMat(planTex); MAT.planLo = texMat(planTex); MAT.planLo.color = lin(0xf2f6fa).multiplyScalar(1.22);          // Unterseite heller

/* ---------- Schriften und Hoheitszeichen: dünne Flächen dicht über der Haut ---------- */
const DECALS = [];
function decalMat(w, h, draw) { const m = new T.MeshStandardMaterial({ map: canvasTex(w, h, draw), transparent: true, roughness: 0.55, envMapIntensity: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false, side: T.DoubleSide }); DECALS.push(m); return m; }
/* Schrift auf einem Rumpfkörper; auf beiden Seiten von aussen lesbar */
function decalOn(C, d0, d1, y0, y1, sd, mat, part_) {
  const g = surf((u, v) => { const d = lerp(d0, d1, u), y = lerp(y0, y1, v), c = C(d); return V(X(d), y, sd * (c[6] + halfAt(C, d, y) + 0.006)); }, 20, 10, { out: V(0, 0, sd), uv: (u, v) => [sd < 0 ? u : 1 - u, v] });
  const m = new T.Mesh(g, mat); m.renderOrder = 1; m.raycast = function () {}; part_.g.add(m); return m;
}
const ROUND = decalMat(256, 256, g => { g.fillStyle = hexOf(COL.red); g.beginPath(); g.arc(128, 128, 125, 0, TAU); g.fill(); g.fillStyle = '#e9e6e4'; g.fillRect(106, 46, 44, 164); g.fillRect(46, 106, 164, 44); });
const textMat = (t, w, h, col, f) => decalMat(w, h, (g, W, H) => { g.fillStyle = col || '#33393f'; g.font = f || '700 ' + Math.round(H * 0.92) + 'px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W / 2, H * 0.54, W * 0.98); });
const SERIAL = 'J-5011';

/* ---------- Seitenflosse: u von der Wurzel zur Spitze, c von der Vorder- zur Hinterkante; 20° nach aussen gestellt ---------- */
const CANO = new T.Group(), HOOK = new T.Group();
const FIN = { y0: 2.12, y1: 4.66, d0: [11.62, 14.4], d1: [13.86, 15.03], z0: 0.845, cant: 20 * D2R };
const airfoil = c => 5 * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c * c * c - 0.1036 * c * c * c * c);          // halbe Dicke, bezogen auf die Dicke
const finN = s => V(0, -Math.sin(FIN.cant), s * Math.cos(FIN.cant)).multiplyScalar(s);
function finP(s, u, c, side) { const h = (FIN.y1 - FIN.y0) * u, le = lerp(FIN.d0[0], FIN.d1[0], u), te = lerp(FIN.d0[1], FIN.d1[1], u), p = V(X(lerp(le, te, c)), FIN.y0 + h, s * (FIN.z0 + h * Math.tan(FIN.cant))); if (side) p.addScaledVector(finN(s), side * airfoil(c) * (te - le) * lerp(0.045, 0.03, u)); return p; }
function finSeg(s, cap, u0, u1, c0, c1) { const R = [], N = 14; for (let i = 0; i <= 12; i++) { const u = lerp(u0, u1, i / 12), r = []; for (let k = 0; k <= N; k++) { const f = k / N, c = lerp(c0, c1, c0 ? f : f * f); r.push(finP(s, u, c, 1)); } for (let k = N; k >= 0; k--) { const f = k / N, c = lerp(c0, c1, c0 ? f : f * f); r.push(finP(s, u, c, -1)); } R.push(r); } return loft(R, { solid: true, capA: true, capB: true, uvf: p => [(NX - p.x - 11.5) / 3.7, (p.y - 2) / 2.75] }); }
function finMat() { return texMat(canvasTex(1024, 768, (g, W, H) => { const x = d => (d - 11.5) / 3.7 * W, y = v => H - (v - 2) / 2.75 * H; g.fillStyle = hexOf(COL.g1); g.fillRect(0, 0, W, H); weather(g, W, H, 40); g.strokeStyle = 'rgba(38,44,50,.4)'; g.lineWidth = 2; [[[12.6, 2.4], [14.35, 4.6]], [[12.0, 2.9], [14.2, 2.9]], [[12.7, 3.45], [14.4, 3.45]], [[13.2, 4.05], [14.9, 4.05]]].forEach(l => { g.beginPath(); g.moveTo(x(l[0][0]), y(l[0][1])); g.lineTo(x(l[1][0]), y(l[1][1])); g.stroke(); }); })); }
function bladeP(pts, th, mat) { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); g.translate(0, 0, -th / 2); return new T.Mesh(g, mat); }
const SPAR = [];                                                                                         // Holme im Klappflügel: setzt 12-fluegel.js ein
const P_FUS = part('fuselage', 'airframe'), P_RAD = part('radome', 'airframe'), P_LEX = part('lex', 'airframe'), P_FENCE = part('lex-fences', 'airframe'), P_INT = part('intakes', 'airframe'), P_DUCT = part('intake-ducts', 'airframe'), P_AFT = part('aft-fuselage', 'airframe'), P_WS = part('windshield', 'airframe'), P_CAN = part('canopy', 'airframe'), P_FIN = part('fins', 'airframe'), P_STRUC = part('structure', 'airframe', { parent: root }), P_HOOK = part('hook', 'gear');
const hull = (C, ds, m, mat, sd, o) => new T.Mesh(loft(ds.map(d => ringOf(C, d, m, sd)), Object.assign({ solid: true, uvf: sideUV }, o)), mat);
(function () {
  /* Radom und Rumpf. Über dem Cockpit bleibt das Deck offen */
  P_RAD.g.add(hull(coreC, span(0, 1.756, 26, 1.7), 56, MAT.radome, 1));
  const ds = span(1.756, 3.36, 14).concat(span(3.4, 6.5, 40), span(6.55, 15.95, 60)), m = 72;
  const hole = (i, j) => { const d = (ds[i] + ds[i + 1]) / 2; if (d < 3.72 || d > 6.42) return 0; const p = ringOf(coreC, d, m, 1); const q = p[j], r = p[(j + 1) % m]; return (q.y + r.y) / 2 > coreC(d)[3] + 0.3 && Math.abs(q.z + r.z) / 2 < 0.41 ? -1 : 0; };
  P_FUS.g.add(new T.Mesh(loft(ds.map(d => ringOf(coreC, d, m, 1)), { uvf: sideUV, mats: hole, solid: false }), [MAT.body]));
  P_FUS.g.add(hull(spineC, span(6.7, 15.8, 50), 40, MAT.body, 1));
  P_RAD.g.add(mesh(new T.TorusGeometry(1, 0.006, 6, 60).rotateY(PI / 2), MAT.dark, X(1.756), (2.255 + 1.385) / 2, 0)); P_RAD.g.children[1].scale.set(1, 0.437, 0.437);
  /* blendfreies Feld vor der Frontscheibe */
  P_FUS.g.add(new T.Mesh(surf((u, v) => { const d = lerp(1.95, 3.34, u), z = lerp(-1, 1, v) * lerp(0.13, 0.30, u); return V(X(d), topAt(coreC, d, z) + 0.004, z); }, 24, 14, { out: V(0, 1, 0) }), MAT.antiGlare));
  /* Mündung der Bordkanone oben im Bug */
  [-0.02, 0.02].forEach(z => P_FUS.g.add(mesh(new T.CylinderGeometry(0.035, 0.035, 0.26, 14).rotateZ(PI / 2), MAT.soot, X(2.06), topAt(coreC, 2.06, 0) - 0.012, z)));

  /* Bauch zwischen den Gondeln: schliesst den Spalt zum schmalen Mittelrumpf */
  const BY = curve([[8.9, 1.315], [9.6, 1.262], [10.6, 1.212], [12.4, 1.205], [13.2, 1.25], [14, 1.35], [15.3, 1.55], [15.7, 1.66]]), belly = surf((u, v) => { const d = lerp(8.95, 15.7, u), y = BY(d)[0], c = nacC(d), w = Math.max(0.02, c[6] - halfAt(nacC, d, y) + 0.03); return V(X(d), y, lerp(-w, w, v)); }, 60, 8, { out: V(0, -1, 0), uv: (u, v) => [lerp(8.95, 15.7, u) / PS.d, 0.13] });
  P_AFT.g.add(new T.Mesh(belly, MAT.body));

  [1, -1].forEach(s => {
    /* Gondel aussen, Einlauflippe, Kanal bis zum Triebwerk */
    const nd = span(8.78, 9.7, 12, 1.3).concat(span(9.8, 15.72, 44)), front = nd.filter(d => d <= 10.6), back = [front[front.length - 1]].concat(nd.filter(d => d > 10.6));
    const skew = R => R.map(p => { const f = clamp((9.7 - (NX - p.x)) / 0.92, 0, 1), y = (p.y - 1.13) / 1.1; p.x += f * (y - 0.75) * 0.34; return p; });                                             // Lippe schräg: oben weiter vorn
    P_INT.g.add(new T.Mesh(loft(front.map(d => skew(ringOf(nacC, d, 56, s))), { solid: true, uvf: sideUV }), MAT.body));
    P_AFT.g.add(new T.Mesh(loft(back.map(d => ringOf(nacC, d, 56, s)), { solid: true, uvf: sideUV }), MAT.body));
    const duct = curve([[8.78, 2.175, 1.185, 0.332, 1.70, 3.4, 2.4, 0.885], [8.95, 2.15, 1.21, 0.315, 1.69, 3.2, 2.4, 0.88], [9.6, 2.07, 1.27, 0.325, 1.70, 2.8, 2.3, 0.83], [10.2, 2.07, 1.475, 0.33, 1.76, 2.5, 2.2, 0.765], [10.6, 2.075, 1.50, 0.335, 1.79, 2.3, 2.1, 0.70], [11.6, 2.14, 1.49, 0.345, 1.83, 2, 2, 0.565], [12.05, 2.2, 1.50, 0.34, 1.86, 2, 2, 0.535], [12.45, 2.255, 1.525, 0.365, 1.89, 2, 2, 0.47]]);
    P_DUCT.g.add(new T.Mesh(loft(span(8.78, 12.45, 34).map(d => skew(ringOf(duct, d, 48, s))), { uvf: sideUV }), MAT.duct));
    const lip = skew(ringOf(duct, 8.80, 48, s)); lip.push(lip[0].clone()); P_INT.g.add(new T.Mesh(sweep(lip, 0.012, 8), MAT.alu));
    /* Grenzschichtplatte zwischen Rumpf und Einlauf */
    const sp = bladeP([[X(8.25), 1.42], [X(8.18), 2.0], [X(8.32), 2.2], [X(8.84), 2.2], [X(8.84), 1.36], [X(8.6), 1.3]], 0.014, MAT.g1); sp.position.z = s * 0.545 + s * 0.02; P_INT.g.add(sp);
    P_INT.g.add(box(0.5, 0.55, 0.05, MAT.g2, X(8.6), 1.72, s * 0.535));
    P_AFT.g.add(new T.Mesh(loft(span(11.2, 16.15, 34).map(d => ringOf(boomC, d, 32, s).map(p => { const c = nacC(Math.min(d, 15.72)); p.z = s * Math.max(Math.abs(p.z), c[6] + halfAt(nacC, Math.min(d, 15.72), clamp(p.y, c[1], c[0])) - 0.02); return p; })), { solid: true, uvf: sideUV }), MAT.body));                     // innen an die Gondel gelegt, sonst ragt der Träger ins Triebwerk
    /* LEX und Rumpfdeck bis zur Flügelhinterkante. Aussenkante nach der Draufsicht */
    const EDGE = curve([[3.45, 0.50], [3.55, 0.62], [3.8, 0.745], [4.2, 0.85], [4.8, 0.905], [5.44, 0.945], [6.1, 1.02], [6.9, 1.15], [7.6, 1.275], [8.1, 1.36], [8.55, 1.405], [WR.le, 1.41], [WR.te, 1.41]]), YE = curve([[3.45, 2.335], [5, 2.33], [7, 2.27], [WR.le, 2.155], [WR.te, 2.12]]), YI = curve([[3.45, 2.35], [5, 2.37], [7, 2.36], [9, 2.31], [WR.te, 2.20]]);
    const tk = d => d < WR.le ? 0 : wingT(1.41, (d - WR.le) / (WR.te - WR.le)), ds2 = span(3.45, 4.2, 8).concat(span(4.3, WR.le, 26), span(WR.le + 0.05, WR.te, 26));
    const R = ds2.map(d => { const zi = d < 6.6 ? 0.47 : lerp(0.47, 0.3, clamp((d - 6.6) / 0.8, 0, 1)), ze = EDGE(d)[0], ye = YE(d)[0], yi = YI(d)[0], r = [], te = Math.max(tk(d), 0.006), ti = (0.055 + 0.03 * sstep(4, 7, d)) * (1 - sstep(11.4, WR.te, d) * 0.85), n = 14; for (let k = 0; k <= n; k++) { const f = k / n, z = lerp(zi, ze, f), t = lerp(ti, te, d < WR.le ? Math.pow(f, 2.2) : f); r.push(V(X(d), lerp(yi, ye, sstep(0, 1, f)) + t, s * z)); } for (let k = n; k >= 0; k--) { const f = k / n, z = lerp(zi, ze, f), t = lerp(ti, te, d < WR.le ? Math.pow(f, 2.2) : f); r.push(V(X(d), lerp(yi, ye, sstep(0, 1, f)) - t, s * z)); } return r; });
    P_LEX.g.add(new T.Mesh(loft(R, { solid: true, uvf: planUV, capA: true, capB: true }), MAT.plan));
    /* Zaun auf dem LEX, mildert das Schütteln der Seitenflossen */
    const fe = bladeP([[X(7.62), 2.28], [X(7.78), 2.55], [X(8.2), 2.55], [X(8.42), 2.26]], 0.014, MAT.g2); fe.position.z = s * 0.92; fe.rotation.x = 0; P_FENCE.g.add(fe); [7.75, 8.0, 8.25].forEach(d => P_FENCE.g.add(box(0.05, 0.02, 0.09, MAT.alu, X(d), YI(d)[0] + 0.035, s * 0.92)));
    /* Seitenflosse: Hinterkante ohne das Ruder (12-fluegel.js) */
    P_FIN.g.add(new T.Mesh(finSeg(s, 0, 0, 1, 0, 0.66), MAT.finM = MAT.finM || finMat()));
    P_FIN.g.add(new T.Mesh(finSeg(s, 1, 0.76, 1, 0.66, 1), MAT.finM));
    [[0.80, 0.055, 0.36], [0.86, 0.05, 0.42], [0.945, 0.042, 0.30]].forEach(q => { const a = finP(s, q[0], 1, 0), b = a.clone(), f = a.clone(); b.x -= 0.09; f.x += q[2]; P_FIN.g.add(rod(b, f, q[1], MAT.g2, 14, q[1] * 0.6)); P_FIN.g.add(mesh(new T.SphereGeometry(q[1], 14, 10), MAT.radome, b.x, b.y, b.z)); });          // Antennen an der Hinterkante
    const cg = finP(s, 0.47, 0.40, s), n = finN(s).multiplyScalar(s), up = V(0, Math.cos(20 * D2R), s * Math.sin(20 * D2R)), rd = new T.Mesh(new T.CircleGeometry(0.31, 40), ROUND); rd.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(up.clone().cross(n), up, n)); rd.position.copy(cg).addScaledVector(n, 0.012); rd.raycast = function () {}; rd.renderOrder = 1; P_FIN.g.add(rd);
    /* Kennzeichen hinten, dreistellige Nummer am Bug, Schriftzug */
    decalOn(boomC, 12.55, 13.55, 2.0, 2.235, s, MAT.serM = MAT.serM || textMat(SERIAL, 512, 120), P_AFT);
    decalOn(coreC, 2.98, 3.42, 1.98, 2.22, s, MAT.numM = MAT.numM || textMat(SERIAL.slice(-3), 256, 140), P_FUS);
    decalOn(nacC, 9.75, 10.35, 1.5, 1.68, s, MAT.danM = MAT.danM || decalMat(512, 154, (g, W, H) => { g.strokeStyle = g.fillStyle = '#a83a3c'; g.lineWidth = 8; g.beginPath(); g.moveTo(26, 12); g.lineTo(W - 26, 12); g.lineTo(W - 26, H - 12); g.lineTo(26, H - 12); g.closePath(); g.stroke(); g.font = '700 74px "Barlow Condensed",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JET INTAKE', W / 2, H / 2 + 5); }), P_INT);
    const tri = decalMat(128, 128, g => { g.strokeStyle = '#a83a3c'; g.lineWidth = 9; g.beginPath(); g.moveTo(14, 18); g.lineTo(114, 18); g.lineTo(64, 110); g.closePath(); g.stroke(); }); decalOn(coreC, 4.55, 4.72, 2.13, 2.28, s, tri, P_FUS);
  });

  /* Kanzel: Frontscheibe fest, Haube hinten angeschlagen */
  const canC = curve([[3.30, 2.60, 2.50, 0.10, 2.52, 2, 2, 0], [3.5, 2.735, 2.5, 0.27, 2.55, 2, 2, 0], [3.9, 2.935, 2.52, 0.375, 2.58, 2, 2, 0], [4.3, 3.12, 2.54, 0.425, 2.61, 2.05, 2, 0], [4.62, 3.245, 2.56, 0.445, 2.64, 2.1, 2, 0], [5.1, 3.335, 2.6, 0.452, 2.67, 2.1, 2, 0], [5.6, 3.315, 2.62, 0.445, 2.69, 2.1, 2, 0], [6.15, 3.21, 2.66, 0.42, 2.72, 2.1, 2, 0], [6.6, 3.09, 2.7, 0.375, 2.75, 2, 2, 0], [6.95, 3.0, 2.72, 0.30, 2.78, 2, 2, 0]]), A0 = -0.12, A1 = PI + 0.12;
  const gl = (d0, d1, n) => { const m = new T.Mesh(loft(span(d0, d1, n).map(d => ringOf(canC, d, 40, 1, 0, A0, A1)), { open: true }), MAT.glass); m.renderOrder = 4; return m; };
  const arch = (d, r, off) => new T.Mesh(sweep(ringOf(canC, d, 40, 1, off || 0, A0, A1), r, 8), MAT.g2), rail = (a, b, s, r) => new T.Mesh(sweep(span(a, b, 26).map(d => ringOf(canC, d, 1, s, 0.0, A0, A0 + 0.01)[0]), r, 8), MAT.g2);
  P_WS.g.add(gl(3.33, 4.62, 18)); P_WS.g.add(arch(4.60, 0.028)); [1, -1].forEach(s => P_WS.g.add(rail(3.33, 4.6, s, 0.03))); P_WS.g.add(new T.Mesh(sweep(ringOf(canC, 3.34, 20, 1, 0, A0, A1), 0.022, 8), MAT.g2));
  CANO.position.set(X(6.95), 2.8, 0); P_CAN.g.add(CANO); const q = new T.Group(); q.position.set(-X(6.95), -2.8, 0); CANO.add(q);
  q.add(gl(4.64, 6.95, 30)); q.add(arch(4.67, 0.03)); q.add(arch(6.35, 0.022)); [1, -1].forEach(s => q.add(rail(4.66, 6.93, s, 0.034)));
  q.add(new T.Mesh(loft(span(6.5, 6.97, 8).map(d => ringOf(canC, d, 40, 1, 0.004, A0, A1)), { open: true }), MAT.g2));
  { const pts = [-0.6, 0, 0.6].map(a => a); pts.forEach(a => { const m = mesh(new T.SphereGeometry(0.02, 8, 6), MAT.dark, X(4.72), 2.62 + 0.6 * Math.cos(a), 0.39 * Math.sin(a)); q.add(m); }); }          // Spiegel und Griffe am Bogen
  /* Abdeckung hinter dem Sitz */
  P_FUS.g.add(new T.Mesh(surf((u, v) => { const d = lerp(6.35, 6.98, u), z = lerp(-0.36, 0.36, v) * (1 - 0.15 * u); return V(X(d), lerp(2.72, 2.92, sstep(0, 0.9, u)) - 0.6 * z * z, z); }, 10, 12, { out: V(0, 1, 0) }), MAT.antiGlare));

  /* Fanghaken unter dem Heck */
  HOOK.position.set(X(13.15), 1.30, 0); P_HOOK.g.add(HOOK); HOOK.add(rod(V(0, 0, 0), V(-2.2, 0.02, 0), 0.038, MAT.white, 14, 0.032)); for (let i = 0; i < 5; i++) HOOK.add(mesh(new T.CylinderGeometry(0.0385, 0.0385, 0.17, 14).rotateZ(PI / 2), MAT.dark, -0.4 - i * 0.38, 0.004 + i * 0.003, 0)); HOOK.add(box(0.16, 0.10, 0.10, MAT.steel, -2.24, 0.0, 0)); HOOK.add(rod(V(-2.24, -0.04, 0), V(-2.12, -0.11, 0), 0.03, MAT.steel, 10));

  /* Struktur: Spanten, drei Hauptspanten mit Flügelanschluss, Längsträger, Holme */
  const F = (C, d, s, r, mat) => { const p = ringOf(C, d, 40, s, -0.035); p.push(p[0].clone()); P_STRUC.g.add(new T.Mesh(sweep(p, r, 5), mat)); };
  [2.35, 3.2, 3.95, 4.8, 5.65, 6.55, 7.4, 8.05, 8.7].forEach(d => F(coreC, d, 1, 0.012, MAT.alu)); [9.9, 10.55, 11.2].forEach(d => { F(coreC, d, 1, 0.026, MAT.titan); [1, -1].forEach(s => { F(nacC, d, s, 0.026, MAT.titan); const k = (d - 9.9) / 1.3, sp = z => V(X(lerp(WING.h1(z) + 0.1, WING.h2(z) - 0.1, k)), WING.y(z), s * z); P_STRUC.g.add(rod(V(X(d), 2.14, s * 0.5), sp(1.41), 0.03, MAT.titan, 8)); P_STRUC.g.add(rod(sp(1.41), sp(WING.zf - 0.02), 0.03, MAT.titan, 8, 0.018)); SPAR.push([sp(WING.zf + 0.02), sp(5.52), s]); }); });          // Holme zwischen den Scharnierlinien von Vorflügel und Klappe
  [12.0, 12.8, 13.6, 14.4, 15.2].forEach(d => [1, -1].forEach(s => F(nacC, d, s, 0.013, d > 13 ? MAT.titan : MAT.alu)));
  [1, -1].forEach(s => { [[1.45, 0.9], [2.4, 0.8]].forEach(q => P_STRUC.g.add(new T.Mesh(sweep(span(2.0, 9.8, 26).map(d => V(X(d), clamp(q[0], coreC(d)[1] + 0.05, 9), s * (halfAt(coreC, d, q[0]) - 0.04))), 0.013, 5), MAT.alu))); });
})();
