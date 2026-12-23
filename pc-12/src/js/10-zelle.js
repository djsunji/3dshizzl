/* PC-12, Teil 10: Zelle. Rumpf mit Triebwerkshaube, Scheiben, Türen, Seitenflosse mit Rückenflosse, T-Leitwerk, Kielflossen, innere Struktur, Lackierung.
   Veröffentlicht sind Länge 14,40 m, Spannweite 16,28 m, Höhe 4,26 m, Leitwerksspannweite 5,20 m, Kabine 5,16 x 1,52 x 1,47 m und die Türen. Der Umriss dazwischen ist aus einem Seitenfoto vermessen
   (Kamera zurückgerechnet), die Breiten sind angenähert. Querschnitte: [d, oben, unten, halbe Breite, Höhe der grössten Breite, Form oben, Form unten, Mitte quer]; Form 2 = Ellipse, grösser = kastiger. */
const coreC = curve([
  [0.66, 1.925, 1.415, 0.285, 1.655, 2, 2, 0], [0.75, 1.955, 1.41, 0.325, 1.655, 2.05, 2, 0], [0.9, 1.972, 1.385, 0.365, 1.655, 2.1, 2, 0], [1.1, 1.99, 1.27, 0.405, 1.645, 2.2, 2.1, 0], [1.4, 2.02, 1.09, 0.465, 1.62, 2.25, 2.3, 0], [1.8, 2.065, 0.975, 0.54, 1.60, 2.3, 2.4, 0], [2.3, 2.135, 0.92, 0.63, 1.60, 2.35, 2.5, 0],
  [2.75, 2.21, 0.905, 0.70, 1.62, 2.4, 2.6, 0], [2.96, 2.265, 0.90, 0.73, 1.64, 2.4, 2.6, 0], [3.2, 2.385, 0.90, 0.76, 1.66, 2.35, 2.7, 0], [3.5, 2.53, 0.90, 0.79, 1.70, 2.3, 2.7, 0], [3.8, 2.665, 0.90, 0.815, 1.73, 2.3, 2.7, 0], [4.1, 2.762, 0.90, 0.832, 1.75, 2.25, 2.7, 0], [4.5, 2.80, 0.90, 0.845, 1.76, 2.2, 2.7, 0],
  [6.6, 2.82, 0.90, 0.85, 1.76, 2.2, 2.7, 0], [8.4, 2.83, 0.905, 0.85, 1.77, 2.2, 2.6, 0], [9.0, 2.82, 0.96, 0.82, 1.79, 2.2, 2.5, 0], [9.6, 2.78, 1.08, 0.755, 1.83, 2.15, 2.3, 0], [10.2, 2.715, 1.235, 0.655, 1.89, 2.1, 2.2, 0], [11.0, 2.61, 1.42, 0.485, 1.96, 2, 2, 0], [11.8, 2.49, 1.585, 0.31, 2.02, 2, 2, 0], [12.5, 2.385, 1.72, 0.165, 2.05, 2, 2, 0], [12.95, 2.32, 1.80, 0.075, 2.06, 2, 2, 0]
]);
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
/* Punkt der Haut bei d und dem Winkel a (-90° unten, 0 grösste Breite, 90° oben), sd = Seite (+1 rechts), off nach aussen */
function skinP(C, d, a, sd, off) { const c = C(d), q = Math.sin(a), up = q >= 0, e = 2 / (up ? c[4] : c[5]); off = off || 0; return V(X(d), c[3] + spow(q, e) * ((up ? c[0] - c[3] : c[3] - c[1]) + off), (c[6] + spow(Math.max(0, Math.cos(a)), e) * (c[2] + off)) * (sd || 1)); }
function ringOf(C, d, m, sd, off, a0, a1) { const R = [], full = a0 == null; for (let k = 0; k < (full ? m : m + 1); k++) { const a = full ? k / m * TAU - PI / 2 : lerp(a0, a1, k / m), c = Math.cos(a); R.push(c >= 0 ? skinP(C, d, a, sd, off) : skinP(C, d, PI - a, -(sd || 1), off)); } return R; }
const halfAt = (C, d, y) => { const c = C(d), up = y >= c[3], h = up ? c[0] - c[3] : c[3] - c[1], n = up ? c[4] : c[5]; return c[2] * Math.pow(Math.max(0, 1 - Math.pow(clamp(Math.abs(y - c[3]) / h, 0, 1), n)), 1 / n); };
const topAt = (C, d, z) => { const c = C(d); return c[3] + (c[0] - c[3]) * Math.pow(Math.max(0, 1 - Math.pow(clamp(Math.abs(z) / c[2], 0, 1), c[4])), 1 / c[4]); };
/* Umkehrung: Winkel zur Höhe y oder oben zur Querlage z */
const aOfY = (d, y) => { const c = coreC(d), up = y >= c[3], h = up ? c[0] - c[3] : c[3] - c[1], n = up ? c[4] : c[5]; return (up ? 1 : -1) * Math.asin(Math.pow(clamp(Math.abs(y - c[3]) / h, 0, 1), n / 2)); };
const aOfZ = (d, z) => { const c = coreC(d); return Math.acos(Math.pow(clamp(z / c[2], 0, 1), c[4] / 2)); };
const span = (a, b, n, k) => { const r = []; for (let i = 0; i <= n; i++) r.push(lerp(a, b, k ? Math.pow(i / n, k) : i / n)); return r; };

/* ---------- Lackierung: Bild je Rumpfseite, längs d, hoch der Winkel a. Durchsichtige Stellen sind Fenster ---------- */
const TX = { d0: 0.6, d1: 13.0, w: TOUCH ? 2048 : 4096, h: TOUCH ? 512 : 1024 };
const SKU = d => (d - TX.d0) / (TX.d1 - TX.d0), SKV = a => a / PI + 0.5;
const rrect = (cx, cy, w, h, r, n) => { const P = []; n = n || 7; [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(q => { for (let i = 0; i <= n; i++) { const a = (q[2] + i / n) * PI / 2; P.push([cx + q[0] * (w / 2 - r) + r * Math.cos(a), cy + q[1] * (h / 2 - r) + r * Math.sin(a)]); } }); return P; };
/* Scheiben als Punkte [d, Winkel]. Windschutzscheibe: untere Kante, Holm zur Seitenscheibe, obere Kante */
const WS = [[2.985, PI / 2], [3.0, aOfZ(3.0, 0.2)], [3.05, aOfZ(3.05, 0.38)], [3.12, aOfZ(3.12, 0.53)], [3.17, aOfY(3.17, 2.17)], [3.2, aOfY(3.2, 2.135)], [3.4, aOfY(3.4, 2.145)], [3.52, aOfY(3.52, 2.28)], [3.66, aOfY(3.66, 2.45)], [3.75, aOfZ(3.75, 0.44)], [3.775, aOfZ(3.775, 0.3)], [3.78, PI / 2]];
const SIDEW = [[3.485, 2.15], [3.6, 2.125], [3.8, 2.12], [3.95, 2.135], [4.03, 2.19], [4.065, 2.29], [4.05, 2.4], [3.99, 2.485], [3.9, 2.52], [3.8, 2.52], [3.7, 2.42]].map(p => [p[0], aOfY(p[0], p[1])]);
const WIN = [5.32, 5.94, 6.76, 7.76], WY = 2.17, WINP = WIN.map(d => rrect(d, WY, 0.335, 0.455, 0.105).map(p => [p[0], aOfY(p[0], p[1])]));
const DOOR = { d0: 4.33, d1: 4.96, y0: 1.24, y1: 2.6 }, CDOOR = { d0: 7.13, d1: 8.52, y0: 1.23, y1: 2.6 }, EXIT = { d0: 5.98 - 0.36, d1: 5.98 + 0.32, y0: 1.86, y1: 2.42 };
const LINE_ = curve([[0.6, 1.36], [1.4, 1.40], [2.6, 1.50], [4.2, 1.62], [6.2, 1.70], [8.2, 1.76], [9.6, 1.90], [10.8, 2.12], [11.8, 2.38], [12.6, 2.62], [13.2, 2.8]]);          // Schwung der Lackierung: Oberkante des dunklen Felds
const hexOf = c => '#' + c.toString(16).padStart(6, '0');
function liveryTex(side) {
  const t = canvasTex(TX.w, TX.h, (g, W, H) => {
    const k = W / 4096, x = d => SKU(d) * W, y = a => H - SKV(a) * H, P = (L, close) => { g.beginPath(); L.forEach((p, i) => i ? g.lineTo(x(p[0]), y(p[1])) : g.moveTo(x(p[0]), y(p[1]))); if (close) g.closePath(); };
    const Y = L => L.map(p => [p[0], aOfY(p[0], p[1])]), ds = span(TX.d0, TX.d1, 160);
    g.fillStyle = hexOf(COL.white); g.fillRect(0, 0, W, H);
    const band = (o0, o1, c) => { P(ds.map(d => [d, aOfY(d, LINE_(d)[0] + o0(d))]).concat(ds.slice().reverse().map(d => [d, o1 ? aOfY(d, LINE_(d)[0] + o1(d)) : -PI / 2])), 1); g.fillStyle = c; g.fill(); };
    const grow = d => sstep(0.6, 6, d);
    band(d => 0, null, hexOf(COL.navy)); band(d => 0.028 + 0.05 * grow(d), d => 0.012, hexOf(COL.red)); band(d => 0.105 + 0.06 * grow(d), d => 0.09 + 0.045 * grow(d), hexOf(COL.silver));
    /* Blechstösse, Klappen, Nieten */
    const sm = (L, a, w) => { P(L); g.strokeStyle = 'rgba(38,46,56,' + a + ')'; g.lineWidth = w * k; g.stroke(); }, seam = (d, a, w) => sm([[d, -PI / 2], [d, PI / 2]], a, w);
    [1.0, 1.62].forEach(d => seam(d, 0.3, 1.8)); seam(2.6, 0.5, 2.6); [4.15, 5.1, 6.35, 7.02, 8.62, 9.35, 10.1, 10.9, 11.7, 12.4].forEach(d => seam(d, 0.17, 1.5));
    [2.52, 1.42].forEach(v => sm(Y(span(2.62, 10.4, 60).map(d => [d, v])), 0.1, 1.3)); sm(Y(span(0.8, 2.58, 20).map(d => [d, 1.6])), 0.32, 1.8);
    g.fillStyle = 'rgba(40,48,58,.16)'; for (let d = 2.5; d < 12.6; d += 0.035) [2.545, 1.395].forEach(v => g.fillRect(x(d), y(aOfY(d, v)), 1.6 * k, 1.6 * k)); [2.62, 4.17, 5.12, 6.37, 7.0, 8.64, 9.37, 10.12, 10.92, 11.72].forEach(d => { for (let a = -1.4; a < 1.5; a += 0.018) g.fillRect(x(d), y(a), 1.5 * k, 1.5 * k); });
    [1.75, 1.9, 2.05, 2.2, 2.35, 2.5].forEach(d => { const a = aOfY(d, 1.6); g.beginPath(); g.arc(x(d), y(a), 3 * k, 0, TAU); g.fillStyle = 'rgba(90,98,108,.7)'; g.fill(); });                                   // Verschlüsse der Haube
    /* Türen */
    const box = (q, r, a, w) => { const L = Y(rrect((q.d0 + q.d1) / 2, (q.y0 + q.y1) / 2, q.d1 - q.d0, q.y1 - q.y0, r)); L.push(L[0]); sm(L, a, w); };
    if (side < 0) { box(DOOR, 0.09, 0.8, 3.4); box(CDOOR, 0.1, 0.8, 3.4); } else box(EXIT, 0.1, 0.75, 3);
    { const L = Y(rrect(3.05, 1.55, 0.38, 0.3, 0.03)); L.push(L[0]); if (side < 0) sm(L, 0.3, 2); const Q = Y(rrect(9.7, 1.72, 0.42, 0.34, 0.04)); Q.push(Q[0]); sm(Q, 0.35, 2); }
    /* Scheiben: dunkler Rand, dann ausschneiden */
    const hole = (L, w, c) => { P(L, 1); g.strokeStyle = c || 'rgba(28,32,38,.95)'; g.lineWidth = w * k; g.lineJoin = 'round'; g.stroke(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(); g.globalCompositeOperation = 'source-over'; };
    const all = [WS, SIDEW].concat(WINP); all.forEach((L, i) => hole(L, i < 2 ? 11 : 9, i < 2 ? '#1b1f24' : '#b9bfc5'));
    { const e = [[2.985, PI / 2 + 0.3]].concat(WS, [[3.78, PI / 2 + 0.3]]); P(e, 1); g.globalCompositeOperation = 'destination-out'; g.fill(); g.globalCompositeOperation = 'source-over'; }
    /* Kennzeichen (erfunden) */
    const text = (s, d, yy, h, c, f) => { const a = aOfY(d, yy), px = h * (y(aOfY(d, yy - 0.05)) - y(aOfY(d, yy + 0.05))) / 0.1, sx = (W / (TX.d1 - TX.d0)) * h / px; g.save(); g.translate(x(d), y(a)); g.scale(sx * (side > 0 ? -1 : 1), 1); g.font = (f || '700') + ' ' + px * 1.38 + 'px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, 0, px * 0.05); g.restore(); };
    text('HB-FQQ', 9.72, 2.34, 0.235, hexOf(COL.navy)); text('PC-12 NGX', 3.62, 1.93, 0.075, hexOf(COL.navy), 'italic 700');
    if (side < 0) { text('RESCUE', 4.64, 2.68, 0.03, '#b02027'); } else text('EXIT', 5.98, 1.80, 0.035, '#b02027');
  });
  const w = TX.w >> 2, h = TX.h >> 2, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(t.image, 0, 0, w, h); const a = g.getImageData(0, 0, w, h).data; t.hole = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) t.hole[i] = a[i * 4 + 3] < 110 ? 1 : 0;
  return t;
}
function skinHole(tex, uv) { const w = TX.w >> 2, h = TX.h >> 2; return tex.hole[clamp(Math.floor((1 - uv.y) * h), 0, h - 1) * w + clamp(Math.floor(uv.x * w), 0, w - 1)] === 1; }          // für das Antippen: trifft der Strahl ein Fenster?
const SKIN = [1, -1].map(s => { const m = paint(0xffffff); m.map = liveryTex(s); m.alphaTest = 0.5; SKINS.push(m); return m; }), skinOf = s => SKIN[s > 0 ? 0 : 1];
const DECALS = [];
MAT.doorL = M(0xb9bdb6, { roughness: 0.8, side: T.DoubleSide }); MAT.trim = M(0xe9e3d6, { roughness: 0.8, side: T.DoubleSide }); MAT.panW = M(0x262b31, { roughness: 0.7, side: T.DoubleSide }); SKINS.push(MAT.doorL, MAT.trim, MAT.panW);                 // Innenseiten werden mit der Haut durchsichtig
/* Haut als Hülle: rings aus Winkeln a0..a1 einer Seite, mit Textur-Lage am Punkt */
const uvP = p => p.tu || [0.3, 0.95];
function skinLoft(ds, a0, a1, m, sd, off) {
  const R = ds.map(d => { const r = []; for (let k = 0; k <= m; k++) { const a = lerp(typeof a0 === 'function' ? a0(d) : a0, typeof a1 === 'function' ? a1(d) : a1, k / m), p = skinP(coreC, d, a, sd, off); p.tu = [SKU(d), SKV(a)]; r.push(p); } return r; }), g = loft(R, { open: true, uvf: uvP }), n = g.attributes.normal;
  if (sd > 0) for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (Math.abs(p.getZ(i)) < 1e-6) { const x = n.getX(i), y = n.getY(i), l = Math.hypot(x, y) || 1; n.setXYZ(i, x / l, y / l, 0); } } }
  if (sd > 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } }
  return g;
}

const P_COWL = part('cowling', 'airframe'), P_EXH = part('exhaust-stubs', 'engine'), P_FUS = part('fuselage', 'airframe'), P_WS = part('windshield', 'airframe'), P_WIN = part('cabin-windows', 'airframe'), P_DOOR = part('passenger-door', 'airframe'), P_CDOOR = part('cargo-door', 'airframe'), P_EXIT = part('emergency-exit', 'airframe'), P_FIN = part('fin', 'airframe'), P_STAB = part('stabiliser', 'airframe'), P_STRK = part('ventral-fins', 'airframe'), P_STRUC = part('structure', 'airframe');
const airfoil = c => 5 * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c * c * c - 0.1036 * c * c * c * c);          // halbe Dicke, bezogen auf die Dicke
/* Seitenflosse mit Rückenflosse und Ruder. y = Höhe, Kanten: finLE, Ruderachse, finTE */
const finLEc = curve([[1.9, 9.9], [2.70, 9.95], [2.86, 10.35], [3.0, 11.3], [3.1, 12.0], [3.17, 12.27], [3.3, 12.42], [3.92, 12.99], [4.12, 13.17]]), finLE = y => finLEc(y)[0], finH = y => 12.92 + 0.532 * (y - 1.92), finTE = y => 13.55 + 0.4 * (y - 1.83);
function finHalf(d, y) { const m0 = 12.27 - (3.16 - y) * 0.95, te = finTE(y), c = te - m0, f = (d - m0) / c, a = f > 0 ? airfoil(clamp(f, 0, 1)) * c * 0.125 : 0, q = clamp((d - finLE(y)) / 0.5, 0, 1); return Math.max(a, y < 3.35 ? 0.055 * Math.sqrt(q) * sstep(3.35, 3.0, y) : 0, 0.002); }
function finSeg(y0, y1, ny, f0, f1, nc, nose) {
  const R = []; for (let i = 0; i <= ny; i++) { const y = lerp(y0, y1, i / ny), a = f0(y), b = f1(y), r = [], N = nc, D = k => lerp(a, b, nose ? Math.pow(k / N, 1.8) : k / N), put = (d, s) => { const p = V(X(d), y, s * finHalf(d, y)); p.tu = [(d - 9.7) / 5, (y - 1.7) / 2.6]; r.push(p); };
    for (let k = 0; k <= N; k++) put(D(k), 1); for (let k = N; k >= 0; k--) put(D(k), -1);
    if (!nose) { const t = finHalf(a, y), p = V(X(a) + t * 0.8, y, 0); p.tu = r[0].tu; r.push(p); } R.push(r); }
  return loft(R, { solid: true, capA: true, capB: true, uvf: uvP });
}
const finTex = canvasTex(TOUCH ? 1024 : 2048, TOUCH ? 512 : 1024, (g, W, H) => {
  const x = d => (d - 9.7) / 5 * W, y = v => H - (v - 1.7) / 2.6 * H, k = W / 2048; g.fillStyle = hexOf(COL.white); g.fillRect(0, 0, W, H);
  const L = o => { const r = []; for (let d = 11.8; d <= 14.75; d += 0.05) r.push([d, LINE_(Math.min(d, 13.2))[0] + Math.max(0, d - 13.2) * 0.34 + o]); return r; }, band = (a, b, c) => { g.beginPath(); a.forEach((p, i) => i ? g.lineTo(x(p[0]), y(p[1])) : g.moveTo(x(p[0]), y(p[1]))); (b ? b.slice().reverse() : [[14.75, 1.6], [11.8, 1.6]]).forEach(p => g.lineTo(x(p[0]), y(p[1]))); g.closePath(); g.fillStyle = c; g.fill(); };
  band(L(0), null, hexOf(COL.navy)); band(L(0.078), L(0.012), hexOf(COL.red)); band(L(0.165), L(0.135), hexOf(COL.silver));
  const cx = 13.28, cy = 3.42, s = 0.24; g.fillStyle = '#d3202c'; g.fillRect(x(cx - s), y(cy + s), x(cx + s) - x(cx - s), y(cy - s) - y(cy + s)); g.fillStyle = '#fff'; const u = s * 2 / 32; g.fillRect(x(cx - 3 * u), y(cy + 10 * u), x(cx + 3 * u) - x(cx - 3 * u), y(cy - 10 * u) - y(cy + 10 * u)); g.fillRect(x(cx - 10 * u), y(cy + 3 * u), x(cx + 10 * u) - x(cx - 10 * u), y(cy - 3 * u) - y(cy + 3 * u));
  g.strokeStyle = 'rgba(38,46,56,.28)'; g.lineWidth = 1.6 * k; [2.9, 3.4, 3.88].forEach(v => { g.beginPath(); g.moveTo(x(finLE(v)), y(v)); g.lineTo(x(finH(v)), y(v)); g.stroke(); });
});
MAT.fin = paint(0xffffff); MAT.fin.map = finTex; MAT.finC = MAT.fin.clone(); SKINS.push(MAT.fin);
/* Höhenflosse auf der Seitenflosse */
const STAB = { y: 4.115, z1: 2.6, le: z => 13.03 + 0.17 * z, te: z => 14.25 + 0.025 * z, hc: 0.66 };
const stabP = (s, z, c, side) => { const a = STAB.le(z) + 0.18 * Math.pow(clamp((z - 2.3) / 0.3, 0, 1), 2.5), b = STAB.te(z); return V(X(lerp(a, b, c)), STAB.y + side * airfoil(clamp(c, 0, 1)) * (b - a) * 0.115 * Math.sqrt(clamp((STAB.z1 + 0.02 - z) / 0.1, 0.12, 1)), s * z); };
function stabSeg(s, z0, z1, c0, c1, n, mats) { const R = [], N = 14; n = n || 12; for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n), r = [], C = k => lerp(c0, c1, c0 ? k / N : (k / N) * (k / N)); for (let k = 0; k <= N; k++) r.push(stabP(s, z, C(k), 1)); for (let k = N; k >= 0; k--) r.push(stabP(s, z, C(k), -1)); if (c0) { const a = stabP(s, z, c0, 1), b = stabP(s, z, c0, 0); r.push(V(a.x + (a.y - b.y) * 0.8, b.y, a.z)); } R.push(r); } return loft(R, { solid: true, capA: true, capB: true, mats: mats }); }

function bladeP(pts, th, mat) { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); g.translate(0, 0, -th / 2); return new T.Mesh(g, mat); }
/* Die ganze Höhenflosse lässt sich zum Trimmen um eine Achse hinten kippen: Untergruppen, die sich gemeinsam drehen */
const TRIMS = [];
function trimGroup(host) { const a = new T.Group(), b = new T.Group(); a.position.set(X(13.9), STAB.y, 0); b.position.set(-X(13.9), -STAB.y, 0); a.add(b); a.userData.keep = true; host.add(a); TRIMS.push(a); return b; }
const COWL_END = 2.6;
const FLR = 1.19;                                                                                          // Kabinenboden
/* Türblätter: Ausschnitt der Haut mit eigener Achse */
const inBox = (q, d, y) => d > q.d0 && d < q.d1 && y > q.y0 && y < q.y1;
const DRS = {};
const TSTAB = trimGroup(P_STAB.g);
(function () {
  [1, -1].forEach(s => {
    const mt = skinOf(s);
    P_COWL.g.add(new T.Mesh(skinLoft(span(0.66, COWL_END, 40), -PI / 2, PI / 2, 52, s), mt));
    /* Rumpf mit genauen Linien an den Türen */
    const seg = span;
    P_FUS.g.add(new T.Mesh(skinLoft(seg(COWL_END + 0.006, 4.33, 34), -PI / 2, PI / 2, 60, s), mt)); P_FUS.g.add(new T.Mesh(skinLoft(seg(4.96, 7.13, 30), -PI / 2, PI / 2, 60, s), mt)); P_FUS.g.add(new T.Mesh(skinLoft(seg(8.52, 12.95, 60), -PI / 2, PI / 2, 60, s), mt));
    [[DOOR, 10], [CDOOR, 18]].forEach(q => { const D = q[0], L = span(D.d0, D.d1, q[1]); if (s > 0) P_FUS.g.add(new T.Mesh(skinLoft(L, -PI / 2, PI / 2, 60, s), mt)); else { P_FUS.g.add(new T.Mesh(skinLoft(L, -PI / 2, d => aOfY(d, D.y0), 16, s), mt)); P_FUS.g.add(new T.Mesh(skinLoft(L, d => aOfY(d, D.y1), PI / 2, 20, s), mt)); } });
    /* Glas knapp unter der Haut */
    const gl = (host, d0, d1, a0, a1, n, m) => { const q = new T.Mesh(skinLoft(span(d0, d1, n), a0, a1, m, s, -0.008), MAT.glass); q.renderOrder = 4; host.add(q); };
    gl(P_WS.g, 2.97, 4.09, d => aOfY(d, 2.09), PI / 2, 26, 22);
    WIN.forEach((d, i) => { if (s < 0 && i === 3) return; gl(P_WIN.g, d - 0.18, d + 0.18, q => aOfY(q, WY - 0.24), q => aOfY(q, WY + 0.24), 4, 8); });
    /* Scheibenwischer */
    { const f = (d, z, o) => V(X(d), topAt(coreC, d, z) + o, s * z), a = f(2.93, 0.13, 0.02), b = f(3.2, 0.20, 0.022), c = f(3.02, 0.30, 0.016), e = f(3.45, 0.12, 0.016); P_WS.g.add(rod(a, b, 0.008, MAT.black, 8)); P_WS.g.add(new T.Mesh(sweep(span(0, 1, 8).map(t => f(lerp(3.04, 3.44, t), lerp(0.28, 0.13, t), 0.013)), 0.007, 6), MAT.black)); P_WS.g.add(ball(0.018, MAT.black, a.x, a.y, a.z)); }
  });
  /* Mittelholm der Windschutzscheibe, Holm zur Seitenscheibe liegt in der Haut */
  P_WS.g.add(new T.Mesh(surf((u, v) => { const d = lerp(2.97, 3.79, u), z = lerp(-0.026, 0.026, v); return V(X(d), topAt(coreC, d, z) + 0.006, z); }, 20, 3, { out: V(0, 1, 0) }), MAT.black));
  /* Notausstieg rechts über dem Flügel: Rahmen und Griff */
  { const e = EXIT, f = (d, y, o) => V(X(d), y, halfAt(coreC, d, y) + (o || 0)); P_EXIT.g.add(new T.Mesh(surf((u, v) => f(lerp(e.d0 + 0.01, e.d1 - 0.01, u), lerp(e.y0 + 0.01, e.y1 - 0.01, v), -0.04), 14, 12, { out: V(0, 0, 1) }), new T.MeshBasicMaterial({ visible: false })));
    const L = rrect(5.96, 2.14, 0.7, 0.58, 0.1).map(p => f(p[0], p[1], -0.022)); L.push(L[0].clone()); P_EXIT.g.add(new T.Mesh(sweep(L, 0.014, 6), MAT.alu)); P_EXIT.g.add(rod(f(5.90, 1.905, 0.006), f(6.02, 1.905, 0.006), 0.009, MAT.redS, 8)); }
  /* Passagiertür: unten angeschlagen, mit Treppe und sechs Bolzen. Frachttor: oben angeschlagen */
  const leaf = (D, host, hy, n, m) => {
    const f = (d, y, o) => V(X(d), y, -(halfAt(coreC, d, y) + (o || 0))), h = hinge(f(D.d0, hy), f(D.d1, hy), V(0, 0, -1)); D.f = f; DRS[host.id] = h; host.g.add(h.g);
    const o = new T.Mesh(skinLoft(span(D.d0 + 0.006, D.d1 - 0.006, n), d => aOfY(d, D.y0 + 0.006), d => aOfY(d, D.y1 - 0.006), m, -1), skinOf(-1)); h.add(o);
    const i = surf((u, v) => f(lerp(D.d0 + 0.02, D.d1 - 0.02, u), lerp(D.y0 + 0.02, D.y1 - 0.02, v), -0.075), 10, 14, { out: V(0, 0, 1) }); return { h: h, f: f, inner: i };
  };
  { const D = DOOR, L = leaf(D, P_DOOR, D.y0, 10, 30), h = L.h, f = L.f; h.add(new T.Mesh(L.inner, MAT.doorL)); [[D.d0 + 0.02, 0], [D.d1 - 0.02, 0]].forEach(q => h.add(new T.Mesh(sweep(span(D.y0 + 0.02, D.y1 - 0.02, 16).map(y => f(q[0], y, -0.04)), 0.03, 6), MAT.alu)));
    [0.24, 0.5, 0.76, 1.02].forEach((t, i) => { const y = D.y0 + t, z = f(4.64, y).z; const st = new T.Group(); st.position.set(X(4.645), y, z + 0.13); st.rotation.x = -128 * D2R; st.add(box(0.5, 0.03, 0.2, MAT.alu, 0, 0, 0)); st.add(box(0.48, 0.006, 0.18, MAT.dark, 0, 0.018, 0)); h.add(st); });                               // Stufen: Trittflächen stehen bei geöffneter Tür waagrecht
    [1.55, 1.95, 2.3].forEach(y => [[D.d0, 1], [D.d1, -1]].forEach(q => h.add(rod(V(X(q[0] + q[1] * 0.05), y, f(q[0], y).z + 0.04), V(X(q[0] - q[1] * 0.022), y, f(q[0], y).z + 0.04), 0.013, MAT.chrome, 12))));
    h.add(box(0.17, 0.03, 0.014, MAT.polish, X(4.64), 1.98, f(4.64, 1.98).z - 0.004)); [1, -1].forEach(k => h.add(new T.Mesh(sweep([V(X(4.645 + k * 0.27), 1.5, f(4.64, 1.5).z + 0.06), V(X(4.645 + k * 0.27), 1.9, f(4.64, 1.9).z + 0.34), V(X(4.645 + k * 0.27), 2.4, f(4.64, 2.4).z + 0.4)], 0.012, 6), MAT.steel))); }
  { const D = CDOOR, L = leaf(D, P_CDOOR, D.y1, 18, 30), h = L.h, f = L.f, hw = [7.76, WY]; h.add(new T.Mesh(surf((u, v) => f(lerp(D.d0 + 0.02, D.d1 - 0.02, u), lerp(D.y0 + 0.02, 1.9, v), -0.075), 12, 10, { out: V(0, 0, 1) }), MAT.doorL)); h.add(new T.Mesh(surf((u, v) => f(lerp(8.0, D.d1 - 0.02, u), lerp(1.9, D.y1 - 0.02, v), -0.075), 8, 8, { out: V(0, 0, 1) }), MAT.doorL)); h.add(new T.Mesh(surf((u, v) => f(lerp(D.d0 + 0.02, 7.55, u), lerp(1.9, D.y1 - 0.02, v), -0.075), 8, 8, { out: V(0, 0, 1) }), MAT.doorL));
    const gq = new T.Mesh(skinLoft(span(7.58, 7.94, 4), d => aOfY(d, WY - 0.24), d => aOfY(d, WY + 0.24), 8, -1, -0.008), MAT.glass); gq.renderOrder = 4; h.add(gq); [D.d0 + 0.02, D.d1 - 0.02].forEach(d => h.add(new T.Mesh(sweep(span(D.y0 + 0.02, D.y1 - 0.02, 16).map(y => f(d, y, -0.04)), 0.028, 6), MAT.alu)));
    h.add(box(0.2, 0.03, 0.014, MAT.polish, X(7.82), 1.40, f(7.82, 1.40).z - 0.004)); }
  /* Rahmen der Türöffnungen */
  [[DOOR, P_DOOR], [CDOOR, P_CDOOR]].forEach(q => { const D = q[0], L = rrect((D.d0 + D.d1) / 2, (D.y0 + D.y1) / 2, D.d1 - D.d0 + 0.03, D.y1 - D.y0 + 0.03, 0.06).map(p => D.f(p[0], p[1], -0.035)); L.push(L[0].clone()); P_STRUC.g.add(new T.Mesh(sweep(L, 0.022, 6), MAT.alu)); });

  /* ---------- Triebwerkshaube: Stirnring, Lufteinlauf unter dem Propeller, Auspuffstutzen ---------- */
  { const a = ringOf(coreC, 0.66, 64, 1), b = a.map(p => V(X(0.70), AXIS + (p.y - AXIS) * 0.80, p.z * 0.80)), c = a.map(p => V(X(0.80), AXIS + (p.y - AXIS) * 0.78, p.z * 0.78)); a.forEach((p, i) => { p.tu = [SKU(0.66), 0.9]; }); P_COWL.g.add(new T.Mesh(loft([a, b, c], {}), MAT.black)); a.push(a[0].clone()); P_COWL.g.add(new T.Mesh(sweep(a, 0.012, 8), MAT.skin)); }
  const chin = curve([[0.74, 1.41, 1.215, 0.2, 1.32, 2.4, 2.4, 0], [0.84, 1.43, 1.19, 0.228, 1.32, 2.4, 2.4, 0], [1.1, 1.45, 1.145, 0.265, 1.31, 2.2, 2.4, 0], [1.5, 1.35, 1.035, 0.27, 1.21, 2, 2.3, 0], [2.0, 1.15, 0.935, 0.2, 1.06, 2, 2, 0], [2.3, 1.0, 0.922, 0.08, 0.96, 2, 2, 0]]);
  P_COWL.g.add(new T.Mesh(loft(span(0.745, 2.3, 28).map(d => ringOf(chin, d, 44, 1)), { solid: true }), MAT.navy));
  { const L = ringOf(chin, 0.745, 44, 1, -0.006); L.push(L[0].clone()); P_COWL.g.add(new T.Mesh(sweep(L, 0.021, 10), MAT.polish)); P_COWL.g.add(new T.Mesh(loft(span(0.75, 1.3, 8).map(d => ringOf(chin, d, 40, 1, -0.026)), {}), MAT.black)); P_COWL.g.add(new T.Mesh(loft([ringOf(chin, 1.28, 40, 1, -0.03), ringOf(chin, 1.29, 40, 1, -0.12)], { capB: true }), MAT.black)); }
  [1, -1].forEach(s => { const L = [], n = 22; for (let i = 0; i <= n; i++) { const t = i / n; L.push(V(X(lerp(1.06, 1.58, t)), 1.715 + 0.015 * t, s * lerp(0.30, 0.665, 1 - Math.pow(1 - t, 3)))); }
    const ex = o => loft(L.map((p, i) => { const q = L[Math.min(i + 1, n)].clone().sub(L[Math.max(i - 1, 0)]).normalize(), side = V(-q.z, 0, q.x), r = [], w = lerp(0.11, 0.095, i / n) - o, h = lerp(0.105, 0.115, i / n) - o; for (let k = 0; k < 30; k++) { const a = k / 30 * TAU; r.push(p.clone().addScaledVector(side, spow(Math.cos(a), 0.85) * w).add(V(0, spow(Math.sin(a), 0.85) * h, 0))); } return r; }), {});
    MAT.exhaust = MAT.exhaust || M(0xb9a793, { roughness: 0.26, metalness: 1, side: T.DoubleSide }); P_EXH.g.add(new T.Mesh(ex(0), cutMat(MAT.exhaust))); P_EXH.g.add(new T.Mesh(ex(0.008), cutMat(MAT.soot)));
    P_COWL.g.add(new T.Mesh(surf((u, v) => { const d = lerp(0.93, 1.42, u), a = lerp(-0.17, 0.21, v) * Math.sin(PI * clamp(u * 0.85 + 0.1, 0, 1)) + 0.13, p = skinP(coreC, d, a, s, 0.003); return p; }, 14, 8, { out: V(0, 0, s) }), MAT.hotD));                                                   // Hitzeschild um den Stutzen
    { const D = 1.98, f = (u, v) => { const d = D + u * 0.2, y = 1.42 + (v - 0.5) * lerp(0.03, 0.12, u); return V(X(d), y, s * (halfAt(coreC, d, y) + 0.004)); }; P_COWL.g.add(new T.Mesh(surf(f, 8, 4, { out: V(0, 0, s) }), MAT.black)); } });                                                 // versenkter Kühllufteinlass

  /* ---------- Leitwerk ---------- */
  P_FIN.g.add(new T.Mesh(finSeg(1.98, 4.06, 46, finLE, y => finH(y) - 0.012, 30, true), MAT.fin)); 
  [1, -1].forEach(s => { TSTAB.add(new T.Mesh(stabSeg(s, 0.0, 2.6, 0, STAB.hc - 0.006, 22), MAT.skin)); TSTAB.add(new T.Mesh(stabSeg(s, 0, 0.1, STAB.hc - 0.006, 1, 2), MAT.skin)); });
  const bul = curve([[12.62, 0.01, 0.01, 0.01, 0, 2, 2, 0], [12.66, 0.055, 0.06, 0.06, 0, 2, 2, 0], [12.78, 0.105, 0.115, 0.11, 0, 2, 2, 0], [13.0, 0.135, 0.14, 0.13, 0, 2, 2, 0], [13.5, 0.14, 0.14, 0.12, 0, 2, 2, 0], [13.95, 0.105, 0.11, 0.085, 0, 2, 2, 0], [14.2, 0.05, 0.06, 0.03, 0, 2, 2, 0]]);
  P_STAB.g.add(new T.Mesh(loft(span(12.62, 14.2, 34, 1.4).map(d => { const c = bul(d), r = []; for (let k = 0; k < 30; k++) { const a = k / 30 * TAU, q = Math.sin(a); r.push(V(X(d), STAB.y - 0.005 + q * (q > 0 ? c[0] : c[1]), Math.cos(a) * c[2])); } return r; }), { solid: true, capA: true, capB: true }), MAT.skin));
  /* Kielflossen unter dem Heck, schräg nach aussen */
  [1, -1].forEach(s => { const R = [], n = 24; for (let i = 0; i <= n; i++) { const u = i / n, d = lerp(9.95, 12.05, u), a = aOfY(d, coreC(d)[1] + 0.12 + 0.05 * u), b = skinP(coreC, d, a, s, -0.03), h = 0.5 * Math.pow(u, 0.75) * (1 - 0.0 * u) + 0.02, e = V(b.x - 0.05 * u, b.y - h * 0.86, b.z + s * h * 0.42), t = 0.018 * Math.pow(Math.sin(PI * lerp(0.05, 0.8, u)), 0.5) + 0.003, r = []; for (let k = 0; k <= 5; k++) { const p = b.clone().lerp(e, k / 5); r.push(V(p.x, p.y + t * 0.4 * s * 0, p.z + t * (1 - 0.6 * k / 5))); } for (let k = 5; k >= 0; k--) { const p = b.clone().lerp(e, k / 5); r.push(V(p.x, p.y, p.z - t * (1 - 0.6 * k / 5))); } R.push(r); } P_STRK.g.add(new T.Mesh(loft(R, { solid: true, capA: true, capB: true }), MAT.navy)); });

  /* ---------- innere Struktur: Spanten, Gurte, Brandspant, Druckschott, Holme ---------- */
  const F = (d, r, mat) => { const p = ringOf(coreC, d, 48, 1, -0.035); p.push(p[0].clone()); P_STRUC.g.add(new T.Mesh(sweep(p, r, 6), mat)); };
  [2.95, 4.12, 4.25, 5.1, 5.63, 6.35, 7.03, 8.6, 9.0, 9.4, 9.9, 10.4, 10.9, 11.4, 11.9, 12.4].forEach(d => F(d, 0.013, MAT.alu)); [5.4, 6.42].forEach(d => F(d, 0.03, MAT.titan));
  const wall = (d, mat) => { const r = ringOf(coreC, d, 56, 1, -0.03); P_STRUC.g.add(new T.Mesh(loft([r, r.map(p => V(p.x - 0.02, p.y, p.z))], { solid: true, capA: true, capB: true }), mat)); }; wall(COWL_END, MAT.titan);
  P_STRUC.g.add(new T.Mesh(loft([0, 0.25, 0.5, 0.75, 1].map(t => { const c = coreC(8.9), r = []; for (let k = 0; k < 40; k++) { const p = ringOf(coreC, 8.9, 40, 1, -0.035)[k], q = Math.cos(t * PI / 2); r.push(V(X(8.88 + 0.28 * Math.sin(t * PI / 2)), 1.8 + (p.y - 1.8) * q, p.z * q)); } return r; }), {}), MAT.doorL));                                                                    // gewölbtes Druckschott hinten
  [1, -1].forEach(s => [[2.55, 3.75, 9.4], [2.0, 9.0, 12.2], [1.42, 2.6, 9.9]].forEach(w => P_STRUC.g.add(new T.Mesh(sweep(span(w[1], w[2], 26).map(d => V(X(d), w[0], s * (halfAt(coreC, d, w[0]) - 0.035))), 0.012, 5), MAT.alu))));
  P_STRUC.g.add(new T.Mesh(surf((u, v) => { const d = lerp(3.0, 8.85, u); return V(X(d), FLR - 0.02, lerp(-1, 1, v) * (halfAt(coreC, d, FLR) - 0.06)); }, 30, 2, { out: V(0, 1, 0) }), MAT.floor));
})();
/* Türen stellen: 0 zu, 1 offen */
function setDoors(E) { DRS['passenger-door'].pivot.rotation.z = -sstep(0, 1, E.door) * 128 * D2R; DRS['cargo-door'].pivot.rotation.z = sstep(0, 1, E.cdoor) * 96 * D2R; }
