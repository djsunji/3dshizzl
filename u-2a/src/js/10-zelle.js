/* U-2A, Teil 10: Zelle. Rumpf, Einläufe mit Kanälen, Frontscheibe und Haube, abnehmbares Heck mit Seiten- und Höhenflosse, innere Struktur, Lackierung.
   Veröffentlicht sind Länge 15,11 m, Spannweite 24,4 m, Höhe 4,6 m und die Flächen von Flügel und Leitwerk. Die Lage von Haube, Einläufen, Flügel, Trennstelle, Bremsklappen, Leitwerk und Fahrwerk
   folgt dem Riss «General Configuration» aus dem Flughandbuch (abgedruckt in NASA SP-2014-620, «Unlimited Horizons», S. 213) und den Fotos darin; die Querschnitte dazwischen sind angenähert.
   Querschnitte: [d, oben, unten, halbe Breite, Höhe der grössten Breite, Form oben, Form unten, Mitte quer]; d = Abstand von der Bugspitze, Form 2 = Ellipse, grösser = kastiger. */
const coreC = curve([
  [0, 1.92, 1.87, 0.025, 1.895, 2, 2, 0], [0.12, 1.985, 1.80, 0.085, 1.89, 2, 2, 0], [0.5, 2.12, 1.65, 0.2, 1.875, 2, 2, 0], [1.0, 2.24, 1.50, 0.31, 1.86, 2, 2, 0], [1.7, 2.355, 1.335, 0.41, 1.83, 2.2, 2.1, 0], [2.3, 2.42, 1.225, 0.47, 1.80, 2.6, 2.2, 0], [3.0, 2.45, 1.125, 0.52, 1.76, 2.6, 2.3, 0], [3.8, 2.465, 1.03, 0.545, 1.72, 2.4, 2.4, 0],
  [5.0, 2.49, 0.93, 0.6, 1.67, 2.1, 2.4, 0], [6.0, 2.515, 0.88, 0.7, 1.655, 2.1, 2.4, 0], [6.6, 2.52, 0.88, 0.745, 1.66, 2.1, 2.4, 0], [8.0, 2.50, 0.915, 0.75, 1.68, 2.1, 2.3, 0], [9.5, 2.44, 0.985, 0.735, 1.70, 2.05, 2.15, 0], [11.0, 2.35, 1.08, 0.66, 1.71, 2, 2.05, 0], [12.2, 2.265, 1.17, 0.575, 1.72, 2, 2, 0], [13.5, 2.15, 1.29, 0.455, 1.72, 2, 2, 0], [14.5, 2.06, 1.385, 0.36, 1.72, 2, 2, 0], [15.05, 2.02, 1.42, 0.31, 1.72, 2, 2, 0]
]);
/* Einlauf rechts: schmale, hohe Öffnung gleich hinter der Haube (die U-2A hatte kleinere Einläufe als die U-2C), mit Spalt für die Grenzschicht; die Verkleidung läuft an der Flügelwurzel in den Rumpf aus */
const INL = 3.78;
const nacC = curve([
  [INL, 2.07, 1.17, 0.165, 1.62, 2.5, 2.5, 0.745], [4.0, 2.11, 1.13, 0.185, 1.62, 2.5, 2.5, 0.73], [4.6, 2.16, 1.08, 0.205, 1.62, 2.3, 2.3, 0.70], [5.4, 2.18, 1.06, 0.20, 1.62, 2.2, 2.2, 0.675], [6.2, 2.15, 1.08, 0.15, 1.62, 2.1, 2.1, 0.675], [7.0, 2.06, 1.17, 0.09, 1.62, 2, 2, 0.70], [7.8, 1.9, 1.35, 0.03, 1.62, 2, 2, 0.73]
]);
const ductC = curve([[INL + 0.01, 2.04, 1.20, 0.143, 1.62, 2.5, 2.5, 0.747], [4.1, 2.03, 1.21, 0.15, 1.62, 2.3, 2.3, 0.715], [4.8, 2.04, 1.24, 0.17, 1.64, 2, 2, 0.56], [5.5, 2.10, 1.27, 0.21, 1.68, 2, 2, 0.38], [EX0D, 2.17, 1.27, 0.225, 1.72, 2, 2, 0.235]]);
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
/* halbe Breite an der Höhe y, Oberkante an der Stelle z */
const halfAt = (C, d, y) => { const c = C(d), up = y >= c[3], h = up ? c[0] - c[3] : c[3] - c[1], n = up ? c[4] : c[5]; return c[2] * Math.pow(Math.max(0, 1 - Math.pow(clamp(Math.abs(y - c[3]) / h, 0, 1), n)), 1 / n); };
const topAt = (C, d, z) => { const c = C(d); return c[3] + (c[0] - c[3]) * Math.pow(Math.max(0, 1 - Math.pow(clamp(Math.abs(z) / c[2], 0, 1), c[4])), 1 / c[4]); };
const span = (a, b, n, k) => { const r = []; for (let i = 0; i <= n; i++) r.push(lerp(a, b, k ? Math.pow(i / n, k) : i / n)); return r; };

/* ---------- Lackierung: dunkles Mitternachtsblau mit Blechstössen und Klappen. Seitlich aufgelegt (d nach rechts, y nach oben) ---------- */
const PS = { d: 15.2, y0: 0.8, h: 1.8, W: TOUCH ? 2048 : 4096, H: TOUCH ? 256 : 512 };
const hexOf = c => '#' + c.toString(16).padStart(6, '0');
function weather(g, W, H, n) { for (let i = 0; i < n; i++) { const x = erand() * W, y = erand() * H, r = 10 + erand() * 70, q = g.createRadialGradient(x, y, 0, x, y, r), a = 0.03 + 0.05 * erand(); q.addColorStop(0, erand() < 0.5 ? 'rgba(8,10,16,' + a + ')' : 'rgba(120,140,170,' + a * 0.7 + ')'); q.addColorStop(1, 'rgba(60,70,90,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
const SEAM = a => 'rgba(116,134,162,' + a + ')';
const sideTex = canvasTex(PS.W, PS.H, (g, W, H) => {
  const x = d => d / PS.d * W, y = v => H - (v - PS.y0) / PS.h * H, k = W / 4096;
  g.fillStyle = hexOf(COL.g1); g.fillRect(0, 0, W, H); weather(g, W, H, 150);
  const line = (pts, a, w) => { g.strokeStyle = SEAM(a || 0.34); g.lineWidth = (w || 2) * k; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(x(p[0]), y(p[1])) : g.moveTo(x(p[0]), y(p[1]))); g.stroke(); }, box_ = (a, b, c, e) => line([[a, b], [c, b], [c, e], [a, e], [a, b]], 0.42, 2);
  [0.9, 1.75, 2.45, 3.75, 4.95, 5.6, 6.3, 7.0, 7.7, 8.4, 9.1, 10.3, 11.0, 11.7, 12.4, 13.1, 13.8, 14.6].forEach((d, i) => line([[d, 0.8], [d, 2.6]], i % 2 ? 0.2 : 0.3, 1.7)); line([[JOINT, 0.8], [JOINT, 2.6]], 0.75, 4);
  line([[1.0, 1.64], [15, 1.72]], 0.2, 1.5); line([[3.75, 2.18], [14.4, 2.0]], 0.18, 1.5); line([[3.75, 1.2], [14.4, 1.5]], 0.18, 1.5);
  box_(1.1, 1.45, 1.65, 1.8); box_(8.3, 1.25, 9.0, 1.6); box_(11.1, 1.5, 11.6, 1.85); box_(13.0, 1.55, 13.4, 1.85);
  g.fillStyle = SEAM(0.22); for (let i = 0; i < 1100; i++) { const d = 0.9 + i * 0.0127; [1.22, 1.68, 2.15].forEach(v => g.fillRect(x(d), y(v), 1.5 * k, 1.5 * k)); }          // Nietreihen
  const st = g.createLinearGradient(x(14.2), 0, x(15.1), 0); st.addColorStop(0, 'rgba(70,62,54,0)'); st.addColorStop(1, 'rgba(84,72,60,.55)'); g.fillStyle = st; g.fillRect(x(14.2), 0, x(1), H);                                                                            // Hitzespuren vor der Düse
});
const sideUV = p => [(NX - p.x) / PS.d, (p.y - PS.y0) / PS.h];
/* Draufsicht für den Flügel: Abstand von der Mitte nach rechts, d nach oben */
const PT = { z: 12.3, d0: 5.9, dl: 3.6, W: TOUCH ? 2048 : 4096, H: TOUCH ? 600 : 1200 };
const planTex = canvasTex(PT.W, PT.H, (g, W, H) => {
  const x = z => z / PT.z * W, y = d => H - (d - PT.d0) / PT.dl * H, k = W / 4096; g.fillStyle = hexOf(COL.g1); g.fillRect(0, 0, W, H); weather(g, W, H, 170);
  const line = (pts, a, w) => { g.strokeStyle = SEAM(a); g.lineWidth = w * k; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(x(p[0]), y(p[1])) : g.moveTo(x(p[0]), y(p[1]))); g.stroke(); }, c = f => [[0.6, lerp(WING.le(0.6), WING.te(0.6), f)], [12.2, lerp(WING.le(12.2), WING.te(12.2), f)]];
  line(c(0.13), 0.42, 2.2); line(c(0.42), 0.28, 1.8); line(c(0.765), 0.4, 2); for (let z = 1.4; z < 12; z += 0.85) line([[z, WING.le(z)], [z, WING.te(z)]], z > 6 && z < 6.7 ? 0.45 : 0.2, 1.7);
  g.strokeStyle = SEAM(0.5); g.lineWidth = 2.4 * k; [1.9, 6.7].forEach(z => { g.beginPath(); g.arc(x(z), y(WING.le(z) + 0.9), 13 * k, 0, TAU); g.stroke(); });                                        // Tankdeckel
  g.fillStyle = SEAM(0.2); for (let i = 0; i < 700; i++) { const z = 0.7 + i * 0.0163; [0.11, 0.44].forEach(f => g.fillRect(x(z), y(lerp(WING.le(z), WING.te(z), f)), 1.6 * k, 1.6 * k)); }
});
const planUV = p => [Math.abs(p.z) / PT.z, (NX - p.x - PT.d0) / PT.dl];
const texMat = (t, r) => { const m = new T.MeshStandardMaterial({ map: t, roughness: r || 0.5, metalness: 0.12, envMapIntensity: 0.75, side: T.DoubleSide }); SKINS.push(m); return m; };
MAT.body = texMat(sideTex); MAT.plan = texMat(planTex);
const CTLM = [MAT.body, MAT.plan].map(m => { const c = m.clone(); c.color.multiplyScalar(1.15); return c; }); MAT.bodyC = CTLM[0]; MAT.planC = CTLM[1];          // Ruder und Klappen: bleiben sichtbar, wenn die Haut durchsichtig ist
const DECALS = [];

const P_FUS = part('fuselage', 'airframe'), P_INT = part('intakes', 'airframe'), P_DUCT = part('intake-ducts', 'airframe'), P_WS = part('windshield', 'airframe'), P_CAN = part('canopy', 'airframe');
const TAILG = new T.Group(); root.add(TAILG);                                                           // das ganze Heck: lässt sich nach hinten abziehen
const P_TAIL = part('tail-unit', 'airframe', { parent: TAILG }), P_JOINT = part('tail-joint', 'airframe'), P_STRUC = part('structure', 'airframe');
const CANO = new T.Group(), CRADLE = new T.Group();
const airfoil = c => 5 * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c * c * c - 0.1036 * c * c * c * c);          // halbe Dicke, bezogen auf die Dicke
/* Seitenflosse: u von der Wurzel zur Spitze, c von der Vorder- zur Hinterkante */
/* Flosse stark verjüngt, das Seitenruder ein schmaler Streifen von gleichbleibender Tiefe (4,6 m² Flosse, 0,9 m² Ruder). c bis 0,68 = Flosse, darüber Ruder */
const FIN = { y0: 2.0, y1: 4.6, d0: [12.5, 14.92], d1: [14.2, 15.04], rud: 0.46 };
function finP(u, c, side) { const le = lerp(FIN.d0[0], FIN.d1[0], u) + 0.16 * Math.pow(u, 14), te = lerp(FIN.d0[1], FIN.d1[1], u), hf = 1 - FIN.rud / (te - le), f = c <= 0.68 ? c / 0.68 * hf : hf + (c - 0.68) / 0.32 * (1 - hf); return V(X(lerp(le, te, f)), lerp(FIN.y0, FIN.y1, u), side * airfoil(clamp(f, 0, 1)) * (te - le) * 0.085); }
function finSeg(u0, u1, c0, c1) { const R = [], N = 14; for (let i = 0; i <= 14; i++) { const u = lerp(u0, u1, i / 14), r = []; for (let k = 0; k <= N; k++) { const f = k / N; r.push(finP(u, lerp(c0, c1, c0 ? f : f * f), 1)); } for (let k = N; k >= 0; k--) { const f = k / N; r.push(finP(u, lerp(c0, c1, c0 ? f : f * f), -1)); } R.push(r); } return loft(R, { solid: true, capA: true, capB: true, uvf: p => [(NX - p.x) / PS.d, 0.45] }); }
/* Höhenflosse: Spannweite 6,36 m, Fläche mit Rudern 8,4 m² */
const STAB = { y: 1.98, z0: 0.24, z1: 3.18, le: z => 12.56 + 0.275 * z, te: z => 14.42 - 0.07 * z, hc: 0.74 };
const stabP = (s, z, c, side) => { const a = STAB.le(z), b = STAB.te(z); return V(X(lerp(a, b, c)), STAB.y + side * airfoil(clamp(c, 0, 1)) * (b - a) * 0.085 * Math.sqrt(clamp((STAB.z1 + 0.04 - z) / 0.16, 0.2, 1)), s * z); };
function stabSeg(s, z0, z1, c0, c1) { const R = [], N = 12; for (let i = 0; i <= 12; i++) { const z = lerp(z0, z1, i / 12), r = []; for (let k = 0; k <= N; k++) { const f = k / N; r.push(stabP(s, z, lerp(c0, c1, c0 ? f : f * f), 1)); } for (let k = N; k >= 0; k--) { const f = k / N; r.push(stabP(s, z, lerp(c0, c1, c0 ? f : f * f), -1)); } R.push(r); } return loft(R, { solid: true, capA: true, capB: true, uvf: p => [(NX - p.x) / PS.d, 0.45] }); }
function bladeP(pts, th, mat) { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); g.translate(0, 0, -th / 2); return new T.Mesh(g, mat); }
const hull = (C, ds, m, mat, sd, o) => new T.Mesh(loft(ds.map(d => ringOf(C, d, m, sd)), Object.assign({ solid: true, uvf: sideUV }, o)), mat);
const COCK = { d0: 2.12, d1: 3.62, zw: 0.375 };                                                         // Ausschnitt des Cockpits
(function () {
  /* Rumpf bis zur Trennstelle, oben das Cockpit und unten der Fahrwerkschacht offen */
  const ds = span(0, 0.9, 14, 1.7).concat(span(1.0, 2.05, 8), span(2.12, 3.62, 24), span(3.7, 4.9, 8), span(4.96, 6.9, 28), span(7.0, JOINT, 18)), m = 80;
  const hole = (i, j) => { const d = (ds[i] + ds[i + 1]) / 2, p = ringOf(coreC, d, m, 1), q = p[j], r = p[(j + 1) % m], y = (q.y + r.y) / 2, z = Math.abs(q.z + r.z) / 2; if (d > COCK.d0 && d < COCK.d1 && y > 1.9 && z < COCK.zw) return -1; if (d > WELL.d0 && d < WELL.d1 && y < 1.3 && z < WELL.w) return -1; return 0; };
  P_FUS.g.add(new T.Mesh(loft(ds.map(d => ringOf(coreC, d, m, 1)), { uvf: sideUV, mats: hole, solid: false }), [MAT.body]));
  /* blendfreies Feld vor der Frontscheibe */
  P_FUS.g.add(new T.Mesh(surf((u, v) => { const d = lerp(0.95, 1.9, u), z = lerp(-1, 1, v) * lerp(0.12, 0.25, u); return V(X(d), topAt(coreC, d, z) + 0.004, z); }, 16, 12, { out: V(0, 1, 0) }), MAT.antiGlare));
  /* Heck */
  P_TAIL.g.add(hull(coreC, span(JOINT + 0.012, 15.05, 56), 72, MAT.body, 1, { solid: false })); const er = ringOf(coreC, 15.05, 48, 1, -0.006); er.push(er[0].clone()); P_TAIL.g.add(new T.Mesh(sweep(er, 0.012, 8), MAT.titan));
  P_TAIL.g.add(new T.Mesh(finSeg(0, 1, 0, 0.68), MAT.body)); P_TAIL.g.add(new T.Mesh(finSeg(0.945, 1, 0.68, 1), MAT.body)); P_TAIL.g.add(new T.Mesh(finSeg(0, 0.065, 0.68, 0.99), MAT.body));
  P_TAIL.g.add(new T.Mesh(surf((u, v) => { const d = lerp(11.5, 12.95, u), y = topAt(coreC, d, 0); return V(X(d), y - 0.03 + (0.06 + 0.3 * u * u) * (1 - v * v), v * 0.085 * Math.sqrt(u + 0.02)); }, 18, 10, { v0: -1, v1: 1, out: V(0, 1, 0), uv: (u, v) => [lerp(0.76, 0.85, u), 0.8] }), MAT.body));                                     // Übergang vor der Flosse
  [1, -1].forEach(s => P_TAIL.g.add(new T.Mesh(stabSeg(s, STAB.z0, STAB.z1, 0, STAB.hc - 0.008), MAT.body))); [1, -1].forEach(s => { P_TAIL.g.add(new T.Mesh(stabSeg(s, 3.11, STAB.z1, STAB.hc - 0.008, 1), MAT.body)); P_TAIL.g.add(new T.Mesh(stabSeg(s, STAB.z0, 0.39, STAB.hc - 0.008, 1), MAT.body)); });
  /* Bock unter dem abgenommenen Heck */
  CRADLE.visible = false; [11.0, 13.6].forEach(d => { const y = coreC(d)[1]; [1, -1].forEach(s => { CRADLE.add(rod(V(X(d), y + 0.03, s * 0.16), V(X(d), 0.12, s * 0.62), 0.028, MAT.yel, 10)); }); CRADLE.add(rod(V(X(d), 0.14, -0.64), V(X(d), 0.14, 0.64), 0.026, MAT.yel, 10)); CRADLE.add(rod(V(X(d), y + 0.0, -0.24), V(X(d), y + 0.0, 0.24), 0.05, MAT.rubber, 10)); [1, -1].forEach(s => CRADLE.add(mesh(new T.CylinderGeometry(0.075, 0.075, 0.05, 18).rotateX(PI / 2), MAT.rubber, X(d), 0.075, s * 0.62))); }); [1, -1].forEach(s => CRADLE.add(rod(V(X(11.0), 0.14, s * 0.62), V(X(13.6), 0.14, s * 0.62), 0.024, MAT.yel, 10))); P_TAIL.g.add(CRADLE);

  /* Trennstelle: zwei Ringe, drei Bolzen */
  const J = (d, host, mat) => { const p = ringOf(coreC, d, 64, 1, -0.03); p.push(p[0].clone()); host.add(new T.Mesh(sweep(p, 0.02, 8), mat)); }; J(JOINT - 0.02, P_JOINT.g, MAT.titan); J(JOINT + 0.035, P_TAIL.g, MAT.titan);
  { const c = coreC(JOINT); [PI / 2, PI / 2 + TAU / 3, PI / 2 - TAU / 3].forEach(a => { const y = c[3] + Math.sin(a) * ((Math.sin(a) > 0 ? c[0] - c[3] : c[3] - c[1]) - 0.075), z = Math.cos(a) * (c[2] - 0.075); P_JOINT.g.add(rod(V(X(JOINT - 0.12), y, z), V(X(JOINT + 0.13), y, z), 0.016, MAT.redS, 12)); P_JOINT.g.add(mesh(new T.CylinderGeometry(0.03, 0.03, 0.03, 6).rotateZ(PI / 2), MAT.redS, X(JOINT - 0.12), y, z)); P_JOINT.g.add(box(0.1, 0.07, 0.07, MAT.steel, X(JOINT - 0.06), y, z)); }); }

  [1, -1].forEach(s => {
    /* Einlauf: Verkleidung, Lippe, Kanal, Grenzschichtspalt */
    P_INT.g.add(hull(nacC, span(INL, 4.6, 10, 1.4).concat(span(4.7, 7.8, 28)), 48, MAT.body, s, { solid: true })); const li = ringOf(nacC, INL + 0.005, 48, s, -0.012); li.push(li[0].clone()); P_INT.g.add(new T.Mesh(sweep(li, 0.014, 8), MAT.g2));
    /* Lufthutze für den Ölkühler unten an der Rumpfseite */
    { const a = -0.82, P = (d, t, f) => { const c = coreC(d), e = 2 / c[5], y = c[3] + spow(Math.sin(a), e) * (c[3] - c[1]), z = spow(Math.cos(a), e) * c[2]; return V(X(d), y + Math.sin(a) * 0.075 * f * Math.sin(t) + Math.cos(a) * 0.085 * Math.cos(t), s * (z + Math.cos(a) * 0.075 * f * Math.sin(t) - Math.sin(a) * 0.085 * Math.cos(t))); };
      const R = span(8.78, 9.2, 10).map(d => { const u = (d - 8.78) / 0.42, f = u < 0.3 ? 1 : lerp(1, 0.08, Math.pow((u - 0.3) / 0.7, 1.4)), r = []; for (let k = 0; k <= 12; k++) r.push(P(d, -0.15 + k / 12 * (PI + 0.3), f)); return r; });
      P_FUS.g.add(new T.Mesh(loft(R, { open: true, uvf: sideUV }), MAT.body)); const fr = R[0], cp = fr[0].clone().add(fr[12]).multiplyScalar(0.5), fg = new T.BufferGeometry().setFromPoints(fr.slice(0, 12).flatMap((p, k) => [cp, p, fr[k + 1]])); fg.computeVertexNormals(); P_FUS.g.add(new T.Mesh(fg, MAT.black)); }
    P_DUCT.g.add(new T.Mesh(loft(span(INL + 0.01, EX0D, 30).map(d => ringOf(ductC, d, 40, s)), {}), MAT.duct));
    P_INT.g.add(new T.Mesh(surf((u, v) => { const d = lerp(INL - 0.1, 4.6, u), y = lerp(1.2, 2.04, v); return V(X(d), y, s * (halfAt(coreC, d, y) + 0.012)); }, 10, 10, { out: V(0, 0, s) }), MAT.linerD));
  });

  /* Frontscheibe fest, Haube links angeschlagen */
  /* Frontscheibe als flacher Keil (rund 27° geneigt), dahinter die niedrige Haube mit fast ebener Oberkante, nur etwa 0,35 m über dem Rand; gemessen an Fotos der U-2A und U-2D von der Seite */
  const CZ = 0.36, sill = d => topAt(coreC, d, CZ) - 0.012, CT = 2.665;
  const canC = curve([[1.86, 0.02, 0.1, 2.8], [1.98, 0.075, 0.2, 2.8], [2.15, 0.165, 0.285, 2.9], [2.32, 0.255, 0.335, 3.0], [2.46, 0.33, 0.355, 3.0], [2.56, CT, CZ, 2.7], [2.9, CT + 0.01, CZ, 2.6], [3.3, CT + 0.005, CZ, 2.6], [3.62, CT - 0.015, 0.355, 2.5], [3.9, 2.62, 0.3, 2.3], [4.3, 2.545, 0.2, 2.1], [4.7, 2.5, 0.08, 2]]
    .map(q => { const d = q[0], hw = q[2], sl = d > 3.62 ? topAt(coreC, d, hw) - 0.012 : sill(d) + (hw < CZ ? topAt(coreC, d, hw) - topAt(coreC, d, CZ) : 0), top = q[1] < 1 ? sl + q[1] : q[1]; return [d, top, sl - 0.1, hw, sl, q[3], 2, 0]; })), A0 = -0.05, A1 = PI + 0.05;
  const gl = (d0, d1, n) => { const q = new T.Mesh(loft(span(d0, d1, n).map(d => ringOf(canC, d, 40, 1, 0, A0, A1)), { open: true }), MAT.glass); q.renderOrder = 4; return q; };
  const arch = (d, r, off) => new T.Mesh(sweep(ringOf(canC, d, 40, 1, off || 0, A0, A1), r, 8), MAT.g2), rail = (a, b, s, r) => new T.Mesh(sweep(span(a, b, 26).map(d => ringOf(canC, d, 1, s, 0, A0, A0 + 0.01)[0]), r, 8), MAT.g2);
  P_WS.g.add(gl(1.87, 2.54, 18)); P_WS.g.add(arch(2.535, 0.024)); [1, -1].forEach(s => { P_WS.g.add(rail(1.87, 2.535, s, 0.022)); P_WS.g.add(new T.Mesh(sweep(span(1.88, 2.53, 14).map(d => ringOf(canC, d, 1, s, 0, 0.98, 0.99)[0]), 0.017, 8), MAT.g2)); });
  const HP = V(X(3.0), sill(3.0), -0.375); CANO.position.copy(HP); P_CAN.g.add(CANO); const q = new T.Group(); q.position.copy(HP).negate(); CANO.add(q);
  q.add(gl(2.575, 3.62, 24)); q.add(arch(2.585, 0.024)); q.add(arch(3.61, 0.024)); [1, -1].forEach(s => q.add(rail(2.585, 3.61, s, 0.028)));
  { const my = CT - 0.01; q.add(box(0.05, 0.05, 0.1, MAT.g2, X(2.64), my + 0.035, -0.13)); q.add(box(0.004, 0.04, 0.085, MAT.chrome, X(2.667), my + 0.037, -0.13)); q.add(rod(V(X(2.64), my - 0.01, -0.13), V(X(2.64), my + 0.02, -0.13), 0.008, MAT.g2, 8)); }          // Rückspiegel links oben auf der Haube
  q.add(new T.Mesh(loft(span(2.66, 3.55, 14).map(d => ringOf(canC, d, 20, 1, -0.008, 0.82, PI - 0.82)), { open: true }), MAT.white));                                                                          // weisser Sonnenschutz innen
  P_CAN.fix = new T.Mesh(loft(span(3.62, 4.7, 18).map(d => ringOf(canC, d, 36, 1, 0, A0, A1)), { open: true, uvf: sideUV }), MAT.body); P_FUS.g.add(P_CAN.fix);                                             // Rücken hinter der Haube
  [1, -1].forEach(s => P_FUS.g.add(new T.Mesh(surf((u, v) => { const d = lerp(COCK.d0, COCK.d1, u), z = lerp(COCK.zw - 0.03, 0.44, v); return V(X(d), topAt(coreC, d, z) + 0.004, s * z); }, 20, 3, { out: V(0, 1, 0) }), MAT.g2)));

  /* Struktur: dünne Spanten und Gurte, drei starke Ringe tragen den Flügel um das Triebwerk herum */
  const F = (d, r, mat, host) => { const p = ringOf(coreC, d, 48, 1, -0.03); p.push(p[0].clone()); (host || P_STRUC.g).add(new T.Mesh(sweep(p, r, 5), mat)); };
  [0.9, 1.7, 3.75, 4.4, 4.95, 5.5, 9.1].forEach(d => F(d, 0.011, MAT.alu)); [6.3, 7.7, 8.9].forEach(d => F(d, 0.026, MAT.titan)); [10.3, 11.0, 11.7, 12.4, 13.1, 13.8, 14.5].forEach(d => F(d, 0.011, MAT.alu, P_TAIL.g));
  [1, -1].forEach(s => { [[1.35, 1.2, JOINT - 0.1], [2.12, 3.8, JOINT - 0.1]].forEach(w => P_STRUC.g.add(new T.Mesh(sweep(span(w[1], w[2], 26).map(d => V(X(d), w[0], s * (halfAt(coreC, d, w[0]) - 0.035))), 0.012, 5), MAT.alu)));
    [0.14, 0.42, 0.72].forEach((f, i) => { const at = z => V(X(lerp(WING.le(z), WING.te(z), f)), WING.y(z) + camb(z, f), s * z); P_STRUC.g.add(new T.Mesh(sweep([0.7, 2, 4, 6, 8, 10, 12].map(at), u => lerp([0.035, 0.045, 0.026][i], 0.01, u), 8), i === 1 ? MAT.titan : MAT.alu)); });
    for (let z = 1.0; z < 12; z += 0.85) P_STRUC.g.add(new T.Mesh(sweep(span(0.05, 0.74, 10).map(c => { const a = WING.le(z), b = WING.te(z); return V(X(lerp(a, b, c)), WING.y(z) + camb(z, c) + airfoil(c) * (b - a) * 0.08, s * z); }).concat(span(0.74, 0.05, 10).map(c => { const a = WING.le(z), b = WING.te(z); return V(X(lerp(a, b, c)), WING.y(z) + camb(z, c) - airfoil(c) * (b - a) * 0.08, s * z); })), 0.007, 4), MAT.alu)); });
})();
function setTail(k) { TAILG.position.x = -5.2 * k; CRADLE.visible = k > 0.01; }
