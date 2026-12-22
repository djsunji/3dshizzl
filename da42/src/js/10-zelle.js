/* Diamond DA42, Teil 10: Zelle. Rumpf mit Fronthaube und hinterer Tür, Flügel mit Klappen, Querrudern und Winglets, Holme, Motorgondeln, T-Leitwerk, Fahrwerk, Kabine.
   Ursprung: x = 0 beim Schwerpunkt (0,22 m hinter der Nase des inneren Flügels), y = 0 am Boden, z = 0 in der Flugzeugmitte. X vorn, Y oben, Z rechts.
   Spannweite, Länge, Höhe, Flächen, Spur und Radstand nach Flughandbuch und Datenblatt; die Umrisse dazwischen sind an einem frei verfügbaren 3D-Modell der DA42 ausgemessen. */
const HUB = { x: 1.07, y: 1.21, z: 1.72 };
Object.assign(MAT, {
  spin: paint(0xf4f5f7), lead: M(0x5b6068, { roughness: 0.5, metalness: 0.8 }), cyl: M(0xb9c0c7, { roughness: 0.25, metalness: 0.9, transparent: true, opacity: 0.38, depthWrite: false, side: T.DoubleSide }),
  kaseG: M(0x969da5, { roughness: 0.55, metalness: 0.6 }), headG: M(0xb9bfc5, { roughness: 0.5, metalness: 0.7 }), cooler: M(0x454d56, { roughness: 0.7, metalness: 0.5 }),
  carbon: M(0x2a2f36, { roughness: 0.45, metalness: 0.25 }), well: M(0x14171b, { roughness: 0.95, side: T.DoubleSide }), titan: M(0xaab1b8, { roughness: 0.55, metalness: 0.7, side: T.DoubleSide }), blue: paint(0x163f8e)
});

/* ---------- Flügel: Schnitte [z, Nase x, Hinterkante x, Höhe der Nase] ---------- */
const WS = [[0.40, 0.35, -1.40, 0.975], [0.62, 0.30, -1.413, 0.985], [2.2, -0.045, -1.308, 1.10], [6.45, -0.22, -1.117, 1.47], [6.8, -0.235, -1.10, 1.50]];
const FLAP1 = [0.64, 1.37, 0.72], FLAP2 = [2.22, 4.85, 0.72], AIL = [4.87, 6.40, 0.76], WTIP = 6.45;
function wingSec(z) { const a = Math.abs(z); let i = 1; while (i < WS.length - 1 && a > WS[i][0]) i++; const p = WS[i - 1], q = WS[i], t = clamp((a - p[0]) / (q[0] - p[0]), 0, 1); return { x: lerp(p[1], q[1], t), c: lerp(p[1] - p[2], q[1] - q[2], t), y: lerp(p[3], q[3], t) }; }
const FX = { m: 0.04, p: 0.45, t: 0.137 };
function foilY(f, x, up) {
  const yt = 5 * f.t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x), yc = f.m ? (x < f.p ? f.m / (f.p * f.p) * (2 * f.p * x - x * x) : f.m / ((1 - f.p) * (1 - f.p)) * (1 - 2 * f.p + 2 * f.p * x - x * x)) : 0;
  return yc + (up ? yt : -yt);
}
/* Punkt auf dem Flügel: z mit Vorzeichen, Tiefe xc (0 Nase bis 1 Hinterkante), k Dickenfaktor */
function wingPt(z, xc, up, k) { const s = wingSec(z); return V(s.x - s.c * xc, s.y + s.c * foilY(FX, xc, up) * (k == null ? 1 : k), z); }
/* Ring um den Abschnitt [a, b] eines Profils; pt(xc, up) liefert den Punkt. Bei a > 0 bekommt das Ruder eine runde Nase. */
function secRing(pt, a, b) {
  const r = [], n = 11, q = i => (1 - Math.cos(i / n * PI)) / 2; for (let i = 0; i <= n; i++) r.push(pt(lerp(b, a, q(i)), true));
  if (a > 0) { const u = pt(a, true), l = pt(a, false), d = u.distanceTo(l) * 0.45; [0.25, 0.5, 0.75].forEach(t => r.push(u.clone().lerp(l, t).add(V(d * (t === 0.5 ? 1 : 0.75), 0, 0)))); }
  for (let i = a > 0 ? 0 : 1; i <= n; i++) r.push(pt(lerp(a, b, q(i)), false)); return r;
}
const wingRing = (z, a, b, k) => secRing((x, u) => wingPt(z, x, u, k), a, b);

/* ---------- Rumpf: Schnitte [x, unten, oben, halbe Breite, Rundung unten, Rundung oben] ---------- */
const FUS = [
  [2.73, 1.065, 1.075, 0.01, 2, 2], [2.70, 1.03, 1.11, 0.068, 2, 2], [2.62, 0.99, 1.155, 0.135, 2.05, 2.05], [2.45, 0.95, 1.225, 0.218, 2.1, 2.1], [2.2, 0.919, 1.301, 0.296, 2.2, 2.1], [1.95, 0.898, 1.363, 0.354, 2.3, 2.1], [1.70, 0.885, 1.423, 0.405, 2.35, 2.15], [1.45, 0.872, 1.473, 0.448, 2.4, 2.15], [1.2, 0.857, 1.516, 0.486, 2.45, 2.2],
  [0.95, 0.843, 1.553, 0.517, 2.5, 2.25], [0.78, 0.826, 1.605, 0.535, 2.6, 2.3], [0.70, 0.82, 1.642, 0.542, 2.65, 2.4], [0.45, 0.806, 1.795, 0.565, 2.8, 2.7], [0.20, 0.791, 1.915, 0.584, 2.95, 3], [-0.05, 0.775, 1.972, 0.597, 3.1, 3.2], [-0.30, 0.766, 1.984, 0.6, 3.2, 3.3], [-0.80, 0.76, 1.973, 0.6, 3.2, 3.3], [-1.05, 0.76, 1.949, 0.6, 3.1, 3.2],
  [-1.30, 0.775, 1.909, 0.592, 3, 3], [-1.55, 0.794, 1.85, 0.567, 2.9, 2.8], [-1.80, 0.816, 1.779, 0.523, 2.7, 2.6], [-2.05, 0.843, 1.70, 0.455, 2.5, 2.4], [-2.30, 0.877, 1.624, 0.38, 2.4, 2.3], [-2.55, 0.914, 1.549, 0.31, 2.3, 2.2], [-2.80, 0.956, 1.477, 0.25, 2.2, 2.2], [-3.05, 0.998, 1.425, 0.208, 2.2, 2.2], [-3.30, 1.03, 1.39, 0.182, 2.2, 2.2],
  [-3.80, 1.062, 1.348, 0.152, 2.2, 2.2], [-4.30, 1.09, 1.315, 0.125, 2.2, 2.2], [-4.80, 1.118, 1.288, 0.095, 2.2, 2.2], [-5.03, 1.13, 1.275, 0.068, 2.2, 2.2], [-5.10, 1.145, 1.262, 0.03, 2, 2]
];
/* Brüstung: Unterkante von Haube und Tür */
const SILL = [[-1.72, 1.37], [-0.45, 1.375], [0.05, 1.395], [0.35, 1.425], [0.60, 1.48], [0.80, 1.60]];
function fusAt(x) { let i = 1; while (i < FUS.length - 1 && x < FUS[i][0]) i++; const a = FUS[i - 1], b = FUS[i], t = clamp((x - a[0]) / (b[0] - a[0]), 0, 1); return a.map((v, k) => lerp(v, b[k], t)); }
const HK = 22, HS = 10;                            // Punkte je Seite, davon bis zur Brüstung
/* halber Querschnitt als [z, y], k = 0 unten bis HK oben; HS liegt auf der Brüstung */
function fusHalfRing(x) {
  const f = fusAt(x), ym = lerp(f[1], f[2], 0.43), dn = ym - f[1], up = f[2] - ym, e1 = 2 / f[4], e2 = 2 / f[5];
  const ys = x > 0.8 ? lerp(f[2] - 0.002, lerp(ym, f[2], 0.2), sstep(0.8, 1.6, x)) : x < -1.72 ? lerp(1.37, lerp(ym, f[2], 0.2), sstep(-1.72, -2.4, x)) : Math.min(SILL.slice(1).reduce((r, p, i) => x >= SILL[i][0] ? lerp(SILL[i][1], p[1], clamp((x - SILL[i][0]) / (p[0] - SILL[i][0]), 0, 1)) : r, SILL[0][1]), f[2] - 0.002);
  const as = Math.asin(Math.pow(clamp((ys - ym) / up, 0, 1), f[5] / 2)), P = [];
  for (let k = 0; k <= HK; k++) { const a = k <= HS ? lerp(-PI / 2, as, Math.pow(k / HS, 0.9)) : lerp(as, PI / 2, (k - HS) / (HK - HS)), c = Math.max(Math.cos(a), 0), s = Math.sin(a); P.push(a < 0 ? [f[3] * Math.pow(c, e1), ym - dn * Math.pow(-s, e1)] : [f[3] * Math.pow(c, e2), ym + up * Math.pow(s, e2)]); }
  P[0][0] = P[HK][0] = 0; return P;
}
function fusRing(x, scale) { const h = fusHalfRing(x), f = fusAt(x), yc = (f[1] + f[2]) / 2, s = scale || 1, r = []; for (let j = 0; j < 2 * HK; j++) { const p = h[j <= HK ? j : 2 * HK - j]; r.push(V(x, yc + (p[1] - yc) * s, (j <= HK ? 1 : -1) * p[0] * s)); } return r; }
const cellK = j => j < HK ? j : 2 * HK - 1 - j;
const fusTop = x => fusAt(x)[2], fusBot = x => fusAt(x)[1];
function fusW(x, y) { const h = fusHalfRing(x); for (let k = 1; k <= HK; k++) if (y <= h[k][1]) return lerp(h[k - 1][0], h[k][0], (y - h[k - 1][1]) / Math.max(1e-6, h[k][1] - h[k - 1][1])); return 0; }

/* ---------- Lackierung und Fenster: eine Zeichnung von der Seite ---------- */
const TX = { x0: -5.3, x1: 2.8, y0: 0.7, y1: 2.05, w: 2048, h: 512 }, skinUV = p => [(p.x - TX.x0) / (TX.x1 - TX.x0), (p.y - TX.y0) / (TX.y1 - TX.y0)];
const CAN = [-0.42, 0.80], DOOR = [-1.70, -0.48];             // Fronthaube und hintere Tür in x
const GLASS = [
  [[[0.775, 1.62], [0.58, 1.505], [0.34, 1.448], [0.05, 1.418], [-0.36, 1.405], [-0.37, 1.70], [-0.335, 1.885], [-0.02, 1.90], [0.09, 1.95], [0.09, 2.04], [0.775, 2.04]], 0.05],
  [[[-0.545, 1.42], [-0.555, 1.68], [-0.60, 1.86], [-0.78, 1.885], [-1.05, 1.865], [-1.32, 1.80], [-1.52, 1.715], [-1.60, 1.63], [-1.48, 1.53], [-1.22, 1.45], [-0.85, 1.41]], 0.07]
];
function liveryTex(side) {
  const c = document.createElement('canvas'); c.width = TX.w; c.height = TX.h; const g = c.getContext('2d'), kx = TX.w / (TX.x1 - TX.x0), ky = TX.h / (TX.y1 - TX.y0), Q = p => [(p[0] - TX.x0) * kx, (TX.y1 - p[1]) * ky];
  const poly = (pts, r) => { const P = pts.map(Q), n = P.length, rad = r * kx; g.beginPath(); for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], d = P[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), ld = Math.hypot(d[0] - b[0], d[1] - b[1]), rr = Math.min(rad, la * 0.45, ld * 0.45); const p1 = [b[0] + (a[0] - b[0]) / la * rr, b[1] + (a[1] - b[1]) / la * rr], p2 = [b[0] + (d[0] - b[0]) / ld * rr, b[1] + (d[1] - b[1]) / ld * rr]; if (i) g.lineTo(p1[0], p1[1]); else g.moveTo(p1[0], p1[1]); g.quadraticCurveTo(b[0], b[1], p2[0], p2[1]); } g.closePath(); };
  g.fillStyle = '#f1f3f5'; g.fillRect(0, 0, TX.w, TX.h);
  /* Zierstreifen wie ab Werk: ein dunkelblaues Band, darunter zwei feine Linien, vorn und hinten spitz auslaufend */
  const band = (c, dy, w) => { const L = [[2.70, 1.068], [2.2, 1.112], [1.6, 1.150], [0.4, 1.196], [-1.0, 1.196], [-2.2, 1.236], [-3.4, 1.270], [-4.6, 1.262], [-5.2, 1.252]], n = L.length, tp = i => 0.25 + 0.75 * Math.min(1, i / 2, (n - 1 - i) / 2);
    g.fillStyle = c; poly(L.map((q, i) => [q[0], q[1] + dy + w * tp(i) / 2]).concat(L.slice().reverse().map((q, i) => [q[0], q[1] + dy - w * tp(n - 1 - i) / 2])), 0.6); g.fill(); };
  band('#163f8e', 0, 0.052); band('#8f9aa6', -0.050, 0.013); band('#5f86c4', -0.076, 0.009);
  /* Typenbezeichnung unter dem hinteren Fenster; auf der linken Seite gespiegelt gezeichnet, damit sie am Flugzeug richtig steht */
  { const q = Q([-1.13, 1.335]); g.save(); g.translate(q[0], q[1]); if (side < 0) g.scale(-1, 1); g.font = 'italic 700 ' + Math.round(0.062 * ky) + 'px Inter, "Segoe UI", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#56616d'; g.fillText('DA42 NG', 0, 0); g.restore(); }
  g.strokeStyle = 'rgba(52,64,78,.55)'; g.lineWidth = 1.7; g.lineJoin = 'round'; const ln = P => { g.beginPath(); P.map(Q).forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); };
  ln([[0.80, 1.60], [0.60, 1.48], [0.35, 1.425], [0.05, 1.395], [CAN[0], 1.375], [CAN[0], 2.05]]); ln([[1.75, 1.40], [1.75, 1.18], [1.15, 1.20], [1.15, 1.46]]);           // Haube, Gepäckklappe im Bug
  if (side < 0) ln([[DOOR[1], 2.05], [DOOR[1], 1.375], [DOOR[0], 1.37], [DOOR[0], 2.05]]);
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; GLASS.forEach(q => { poly(q[0], q[1]); g.fill(); });
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#20262d'; g.lineWidth = 3; GLASS.forEach(q => { poly(q[0], q[1]); g.stroke(); });
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; t.minFilter = T.LinearFilter; t.generateMipmaps = false;
  const d = g.getImageData(0, 0, TX.w, TX.h).data, mw = TX.w >> 2, mh = TX.h >> 2; t.hole = new Uint8Array(mw * mh); for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) t.hole[y * mw + x] = d[((y * 4 + 2) * TX.w + x * 4 + 2) * 4 + 3];
  return t;
}
/* Ist die Stelle uv der Zeichnung ein Fenster? Für das Antippen durch die Scheiben. */
function skinHole(tex, uv) { const w = TX.w >> 2, h = TX.h >> 2; return tex.hole[clamp(Math.floor((1 - uv.y) * h), 0, h - 1) * w + clamp(Math.floor(uv.x * w), 0, w - 1)] < 128; }
const SKIN = [1, -1].map(s => { const m = paint(0xffffff); m.map = liveryTex(s); m.alphaTest = 0.5; return m; });
MAT.tab = paint(0xe9edf0); SKINS.push(SKIN[0], SKIN[1], MAT.white, MAT.blue); const CTLS = [MAT.surf, MAT.tab];                       // Ruder bleiben in der Lektion über die Steuerung sichtbar
const GLASSES = [MAT.glass], DECALS = [];

/* ---------- Rumpf, Haube, Tür ---------- */
const P_FUS = part('fuselage', 'airframe'), P_CAN = part('canopy', 'airframe'), P_RDOOR = part('rear-door', 'airframe');
(function () {
  const xs = [2.73, 2.725, 2.70, 2.66, 2.62, 2.54, 2.45, 2.33, 2.2, 2.08, 1.95, 1.82, 1.70, 1.57, 1.45, 1.32, 1.2, 1.08, 0.95, 0.86, 0.80, 0.74, 0.68, 0.60, 0.52, 0.45, 0.35, 0.26, 0.16, 0.05, -0.08, -0.2, -0.32, CAN[0], DOOR[1], -0.56, -0.7, -0.85, -1.0, -1.15, -1.3, -1.45, -1.58, DOOR[0], -1.8, -1.92, -2.05, -2.18, -2.30, -2.42, -2.55, -2.67, -2.80, -2.92, -3.05, -3.18, -3.30, -3.55, -3.80, -4.05, -4.30, -4.55, -4.80, -4.95, -5.03, -5.10];
  const rings = xs.map(x => fusRing(x)), mid = i => (xs[i] + xs[i + 1]) / 2, side = j => j < HK ? 0 : 1, inCan = (x, q) => x < CAN[1] && x > CAN[0] && q >= HS, inDoor = (x, j) => x < DOOR[1] && x > DOOR[0] && j >= HK && cellK(j) >= HS && cellK(j) < HK - 2;
  const m = mesh(loft(rings, { mats: (i, j) => inCan(mid(i), cellK(j)) || inDoor(mid(i), j) ? -1 : side(j), capB: 0, uvf: skinUV }), SKIN); m.userData.keep = true; P_FUS.g.add(m);
  const inner = r => { const c = V(0, 0, 0); r.forEach(p => c.add(p)); c.multiplyScalar(1 / r.length); return r.map(p => p.clone().lerp(c, 0.012)); }, sub = (a, b) => { const I = xs.map((x, i) => i).filter(i => xs[i] <= a + 1e-6 && xs[i] >= b - 1e-6); return { x: I.map(i => xs[i]), r: I.map(i => rings[i]) }; };
  const D = sub(DOOR[1], DOOR[0]), gl = mesh(loft(D.r.map(inner), { mats: (i, j) => j < HK && cellK(j) >= HS && cellK(j) < HK - 2 ? 0 : -1 }), [MAT.glass]); gl.userData.keep = true; P_FUS.g.add(gl);           // rechtes hinteres Fenster
  /* Haube: schwenkt um ihre Vorderkante nach vorn oben */
  const C = sub(CAN[1], CAN[0]), hc = hinge(V(CAN[1], 1.60, -0.3), V(CAN[1], 1.60, 0.3)), up = (i, j) => cellK(j) >= HS;
  const cm = mesh(hc.add(loft(C.r, { mats: (i, j) => up(i, j) ? side(j) : -1, uvf: skinUV })), SKIN), cg = mesh(hc.add(loft(C.r.map(inner), { mats: (i, j) => up(i, j) ? 0 : -1 })), [MAT.glass]); cm.userData.keep = cg.userData.keep = true; hc.pivot.add(cm, cg);
  hc.add(mesh(sweep(C.r[C.r.length - 1].filter((p, j) => j >= HS && j <= 2 * HK - HS).map(p => p.clone().add(V(0.02, -0.012, 0)).multiply(V(1, 1, 0.985))), 0.016, 8), MAT.carbon)); P_CAN.g.add(hc.g); P_CAN.hinge = hc;
  /* Hintere Tür links, oben angeschlagen */
  const top = D.r[0][HK + 2], hd = hinge(V(DOOR[0], top.y, top.z), V(DOOR[1], top.y, top.z), V(0, 1, 0)), dj = j => inDoor((DOOR[0] + DOOR[1]) / 2, j);
  const dm = mesh(hd.add(loft(D.r, { mats: (i, j) => dj(j) ? 1 : -1, uvf: skinUV })), SKIN), dg = mesh(hd.add(loft(D.r.map(inner), { mats: (i, j) => dj(j) ? 0 : -1 })), [MAT.glass]); dm.userData.keep = dg.userData.keep = true; hd.pivot.add(dm, dg); P_RDOOR.g.add(hd.g); P_RDOOR.hinge = hd;
  /* Trittstufe und Lufteinlass am Rumpf */
  [1, -1].forEach(s => { P_FUS.g.add(rod(V(-1.62, 0.86, s * 0.47), V(-1.62, 0.62, s * 0.60), 0.012, MAT.steel, 10), box(0.17, 0.014, 0.10, MAT.dark, -1.62, 0.615, s * 0.625)); });
})();

/* ---------- Flügel ---------- */
const P_WINGS = part('wings', 'airframe'), P_SPAR = part('spars', 'airframe'), P_WLET = part('winglets', 'airframe'), P_FLAPS = part('flaps', 'ctl'), P_AILS = part('ailerons', 'ctl');
P_FLAPS.hinges = []; P_AILS.hinges = {};
[1, -1].forEach(s => {
  const seg = (zs, a, b, m) => P_WINGS.g.add(mesh(loft(zs.map(z => wingRing(s * z, a, b)), { capA: true, capB: true, solid: true }), m || MAT.white));
  seg([0.42, FLAP1[0]], 0, 1); seg([FLAP1[0], FLAP1[1]], 0, FLAP1[2]); seg([FLAP1[1], 1.8, FLAP2[0]], 0, 1); seg([FLAP2[0], 3.5, FLAP2[1]], 0, FLAP2[2]); seg([FLAP2[1], AIL[0]], 0, 1); seg([AIL[0], AIL[1]], 0, AIL[2]); seg([AIL[1], WTIP], 0, 1);
  /* Winglet: der Randbogen dreht sich nach oben und läuft schräg nach hinten aus */
  const W0 = wingSec(WTIP), st = [[6.45, W0.y, 0, W0.x, W0.c, 1], [6.53, W0.y + 0.012, 18, -0.27, 0.83, 1], [6.60, W0.y + 0.05, 45, -0.40, 0.70, 0.9], [6.645, W0.y + 0.13, 70, -0.56, 0.55, 0.8], [6.67, W0.y + 0.25, 80, -0.72, 0.42, 0.75], [6.70, W0.y + 0.62, 84, -1.10, 0.23, 0.7], [6.705, W0.y + 0.70, 85, -1.20, 0.15, 0.6], [6.707, W0.y + 0.72, 85, -1.26, 0.07, 0.4]];
  const rg = st.map(q => { const a = q[2] * D2R; return secRing((x, u) => { const h = q[4] * foilY(FX, x, u) * q[5]; return V(q[3] - q[4] * x, q[1] + h * Math.cos(a), s * (q[0] - h * Math.sin(a))); }, 0, 1); });
  P_WLET.g.add(mesh(loft(rg.slice(0, 4), { capA: true, solid: true }), MAT.white), mesh(loft(rg.slice(3), { capB: true, solid: true }), MAT.blue));
  /* Klappen und Querruder: Achse nach +Z, positive Drehung senkt die Hinterkante */
  const mov = (p, z0, z1, cut) => { const A = wingPt(s * (s > 0 ? z0 : z1), cut, true, 0.2), B = wingPt(s * (s > 0 ? z1 : z0), cut, true, 0.2), h = hinge(A, B); h.pivot.add(mesh(h.add(loft([wingRing(s * z0, cut, 1), wingRing(s * z1, cut, 1)], { capA: true, capB: true, solid: true })), MAT.surf)); p.g.add(h.g); return h; };
  P_FLAPS.hinges.push(mov(P_FLAPS, FLAP1[0] + 0.01, FLAP1[1] - 0.01, FLAP1[2]), mov(P_FLAPS, FLAP2[0] + 0.01, FLAP2[1] - 0.01, FLAP2[2])); P_AILS.hinges[s] = mov(P_AILS, AIL[0] + 0.01, AIL[1] - 0.01, AIL[2]);
  /* Holme: zwei Kastenträger, Gurte oben und unten */
  [[0.25, 0.30], [0.62, 0.65]].forEach(q => { const zs = [0.02, 0.62, 2.2, 4.4, 6.35], R = (z, k0, k1, u) => [wingPt(z, q[0], u, k0), wingPt(z, q[1], u, k0), wingPt(z, q[1], u, k1), wingPt(z, q[0], u, k1)].map(p => { p.z = z; return p; }); [true, false].forEach(u => P_SPAR.g.add(mesh(loft(zs.map(z => R(s * z, 0.93, 0.78, u)), { capA: true, capB: true, solid: true }), MAT.carbon)));
    P_SPAR.g.add(mesh(loft(zs.map(z => { const m = (q[0] + q[1]) / 2, w = 0.004; return [wingPt(s * z, m, true, 0.8).add(V(w, 0, 0)), wingPt(s * z, m, true, 0.8).add(V(-w, 0, 0)), wingPt(s * z, m, false, 0.8).add(V(-w, 0, 0)), wingPt(s * z, m, false, 0.8).add(V(w, 0, 0))]; }), { solid: true }), MAT.dark)); });
});

/* ---------- Motorgondeln: Schnitte [x, unten, oben, halbe Breite] um z = ±HUB.z ---------- */
const NAC = [[1.0, 1.045, 1.375, 0.165], [0.975, 0.985, 1.395, 0.205], [0.93, 0.87, 1.43, 0.262], [0.85, 0.765, 1.468, 0.318], [0.70, 0.725, 1.497, 0.365], [0.55, 0.716, 1.508, 0.385], [0.40, 0.722, 1.505, 0.387], [0.25, 0.738, 1.49, 0.375], [0.10, 0.755, 1.465, 0.35], [-0.05, 0.775, 1.435, 0.325], [-0.20, 0.80, 1.40, 0.312], [-0.35, 0.83, 1.36, 0.31], [-0.50, 0.862, 1.325, 0.312], [-0.65, 0.895, 1.292, 0.318], [-0.80, 0.93, 1.262, 0.328], [-0.95, 0.965, 1.234, 0.337], [-1.10, 0.995, 1.207, 0.337], [-1.25, 1.018, 1.18, 0.32], [-1.40, 1.035, 1.152, 0.285], [-1.55, 1.048, 1.125, 0.235], [-1.66, 1.058, 1.105, 0.185], [-1.70, 1.068, 1.095, 0.15]];
function nacRing(x, s, k) { let i = 1; while (i < NAC.length - 1 && x < NAC[i][0]) i++; const a = NAC[i - 1], b = NAC[i], t = clamp((x - a[0]) / (b[0] - a[0]), 0, 1), f = a.map((v, q) => lerp(v, b[q], t)), yc = (f[1] + f[2]) / 2, h = (f[2] - f[1]) / 2, e = 2 / 2.5, r = []; for (let j = 0; j < 40; j++) { const u = j / 40 * TAU, c = Math.cos(u), q = Math.sin(u); r.push(V(x, yc + Math.sign(q) * Math.pow(Math.abs(q), e) * h * (k || 1), s * HUB.z + Math.sign(c) * Math.pow(Math.abs(c), e) * f[3] * (k || 1))); } return r; }
const P_NAC = part('nacelles', 'airframe'), P_FIRE = part('firewalls', 'airframe');
[1, -1].forEach(s => {
  const g = P_NAC.g, zc = s * HUB.z; g.add(mesh(loft([nacRing(1.0, s, 0.86)].concat(NAC.map(q => nacRing(q[0], s))), { capB: true }), MAT.nac));
  /* Kühllufteinlass unter dem Spinner */
  const lip = (x, y, w, h, z) => { const r = []; for (let j = 0; j < 28; j++) { const u = j / 28 * TAU, c = Math.cos(u), q = Math.sin(u); r.push(V(x, y + Math.sign(q) * Math.pow(Math.abs(q), 0.7) * h, z + Math.sign(c) * Math.pow(Math.abs(c), 0.7) * w)); } return r; };
  g.add(mesh(loft([lip(0.74, 0.85, 0.235, 0.10, zc), lip(0.93, 0.878, 0.205, 0.088, zc), lip(0.99, 0.885, 0.19, 0.078, zc), lip(1.0, 0.885, 0.178, 0.068, zc), lip(0.96, 0.882, 0.168, 0.06, zc)]), MAT.nac)); g.add(mesh(loft([lip(0.96, 0.882, 0.168, 0.06, zc), lip(0.88, 0.875, 0.16, 0.055, zc)], { capB: true }), MAT.well)); { const r = lip(1.0, 0.885, 0.172, 0.063, zc); r.push(r[0].clone()); g.add(mesh(sweep(r, 0.007, 6), MAT.rubber)); }
  /* Kleine Hutze rechts an der unteren Haube: Luft für den Wärmetauscher der Kabinenheizung */
  g.add(mesh(loft([[0.50, 0.02, 0.05], [0.62, 0.05, 0.075], [0.74, 0.062, 0.082], [0.78, 0.058, 0.076]].map(q => { const r = []; for (let j = 0; j < 24; j++) { const u = j / 24 * TAU; r.push(V(q[0], 1.02 + Math.sin(u) * q[2], zc + 0.345 + Math.cos(u) * q[1])); } return r; })), MAT.nac)); { const r = []; for (let j = 0; j < 24; j++) { const u = j / 24 * TAU; r.push(V(0.768, 1.02 + Math.sin(u) * 0.071, zc + 0.345 + Math.cos(u) * 0.053)); } g.add(mesh(loft([r, r.map(p => p.clone().add(V(-0.004, 0, 0)))], { capA: true, capB: true }), MAT.well)); }
  P_FIRE.g.add(mesh(loft([nacRing(0.035, s, 0.965), nacRing(0.025, s, 0.965)], { capA: true, capB: true, solid: true }), M(0xb9bec4, { roughness: 0.34, metalness: 0.92, side: T.DoubleSide })));
});

/* ---------- Leitwerk ---------- */
const SYM = { m: 0, p: 0, t: 0.1 }, HT = { y: 2.42, z: 1.65, xh: -5.45 };
/* Höhenflosse [z, Nase, Hinterkante, Höhe]: die Enden hängen nach unten */
const HS_ = [[0, -4.86, -5.805, 2.42], [0.45, -4.95, -5.80, 2.42], [1.40, -5.18, -5.675, 2.42], [1.44, -5.21, -5.675, 2.412], [1.53, -5.36, -5.69, 2.365], [1.62, -5.53, -5.72, 2.30], [1.66, -5.63, -5.745, 2.265]];
function htSec(z) { const a = Math.abs(z); let i = 1; while (i < HS_.length - 1 && a > HS_[i][0]) i++; const p = HS_[i - 1], q = HS_[i], t = clamp((a - p[0]) / (q[0] - p[0]), 0, 1); return { x: lerp(p[1], q[1], t), c: lerp(p[1] - p[2], q[1] - q[2], t), y: lerp(p[3], q[3], t) }; }
const htPt = (z, x, u) => { const s = htSec(z); return V(s.x - s.c * x, s.y + s.c * foilY(SYM, x, u), z); }, htCut = z => (htSec(z).x - HT.xh) / htSec(z).c, htRing = (z, a, b) => secRing((x, u) => htPt(z, x, u), a, b);
const P_STAB = part('stabilizer', 'airframe'), P_ELEV = part('elevator', 'ctl'), P_TAB = part('trim-tab', 'ctl'), TABZ = 0.42, TABC = 0.9;
(function () {
  P_STAB.g.add(mesh(loft([-1.40, -0.45, 0, 0.45, 1.40].map(z => htRing(z, 0, htCut(z))), { capA: true, capB: true, solid: true }), MAT.white));
  [1, -1].forEach(s => P_STAB.g.add(mesh(loft([1.40, 1.44, 1.53, 1.62, 1.66].map(z => htRing(s * z, 0, 1)), { capA: true, capB: true, solid: true }), MAT.white)));
  const h = hinge(V(HT.xh, HT.y, -1.4), V(HT.xh, HT.y, 1.4)); P_ELEV.g.add(h.g); P_ELEV.hinge = h; const el = (z0, z1, b) => h.pivot.add(mesh(h.add(loft([htRing(z0, htCut(z0), b), htRing(z1, htCut(z1), b)], { capA: true, capB: true, solid: true })), MAT.surf));
  el(-1.385, -TABZ, 1); el(-TABZ, TABZ, TABC); el(TABZ, 1.385, 1);
  const tA = htPt(-TABZ, TABC, true).setY(HT.y).applyMatrix4(h.inv), tB = htPt(TABZ, TABC, true).setY(HT.y).applyMatrix4(h.inv), ht = hinge(tA, tB), tg = loft([htRing(-TABZ + 0.006, TABC, 1), htRing(TABZ - 0.006, TABC, 1)], { capA: true, capB: true, solid: true }); tg.applyMatrix4(h.inv); ht.pivot.add(mesh(ht.add(tg), MAT.tab)); P_TAB.g.add(ht.g); P_TAB.hinge = ht; h.pivot.add(P_TAB.g);
})();
const vHinge = y => -5.12 - 0.27 * (y - 1.25), vTE = y => -5.69 - 0.11 * (y - 1.25);
const vLE = y => tab([[1.24, -2.95], [1.38, -3.12], [1.42, -3.45], [1.47, -3.8], [1.51, -4.08], [1.55, -4.30], [1.61, -4.45], [1.70, -4.56], [2.42, -4.945]], y), vBot = y => tab([[0.828, -4.86], [0.85, -4.55], [0.90, -4.05], [0.96, -3.55], [1.0, -3.28], [1.12, -3.05]], y);
/* Seitenflosse: Schnitt in der Höhe y; die Dicke wächst nicht mit der langen Rückenflosse */
function finRing(y, le, a, b) { const L = le(y), c = L - vTE(y), k = Math.min(1, 1.0 / c); return secRing((x, u) => V(L - c * x, y, foilY(SYM, x, u) * c * k), a, b); }
const finCut = (y, le) => (le(y) - vHinge(y)) / (le(y) - vTE(y));
const P_FIN = part('fin', 'airframe'), P_VENT = part('ventral-fin', 'airframe'), P_RUD = part('rudder', 'ctl'), P_RTR = part('rudder-trim', 'ctl');
(function () {
  P_FIN.g.add(mesh(loft([1.24, 1.38, 1.42, 1.47, 1.51, 1.55, 1.61, 1.70, 1.95, 2.2, 2.42].map(y => finRing(y, vLE, 0, finCut(y, vLE))), { capA: true, capB: true, solid: true }), MAT.white));
  P_VENT.g.add(mesh(loft([0.828, 0.85, 0.90, 0.96, 1.0, 1.12].map(y => finRing(y, vBot, 0, finCut(y, vBot))), { capA: true, capB: true, solid: true }), MAT.white));
  const y0 = 0.875, y1 = 2.355, h = hinge(V(vHinge(y0), y0, 0), V(vHinge(y1), y1, 0)), le = y => vHinge(y) + 0.42, rr = (y, b) => { const L = le(y), c = L - vTE(y), a = (L - vHinge(y)) / c; return secRing((x, u) => V(L - c * x, y, foilY({ m: 0, p: 0, t: 0.085 }, x, u) * c), a, b == null ? 1 : b); }; const add = (Y, b) => h.pivot.add(mesh(h.add(loft(Y.map(y => rr(y, b)), { capA: true, capB: true, solid: true })), MAT.surf));
  add([y0, 1.25]); add([1.25, 1.62], 0.93); add([1.62, 2.0, y1]); P_RUD.g.add(h.g); P_RUD.hinge = h;
  const tr = y => { const L = le(y), c = L - vTE(y); return secRing((x, u) => V(L - c * x, y, foilY({ m: 0, p: 0, t: 0.085 }, x, u) * c), 0.93, 1); }, tp = mesh(h.add(loft([tr(1.255), tr(1.615)], { capA: true, capB: true, solid: true })), MAT.tab); P_RTR.g.add(tp); h.pivot.add(P_RTR.g);
})();

/* ---------- Fahrwerk: Haupträder nach innen in den Flügel, Bugrad nach vorn in den Rumpf ---------- */
const P_MAIN = part('main-gear', 'gear'), P_NOSE = part('nose-gear', 'gear'), P_GDOOR = part('gear-doors', 'gear'), P_BRK = part('brakes', 'gear'), P_GACT = part('gear-actuators', 'gear');
const GEAR = { mx: -0.28, mz: 1.475, py: 0.955, pz: 1.505, nx: 1.455, npx: 1.40, npy: 1.0, rm: 0.19, rn: 0.178, main: [], doors: [], act: [] };
function wheel(R, w, rim) {
  const g = new T.Group(); g.add(mesh(revolve([[rim, -w * 0.42], [R * 0.80, -w * 0.5], [R * 0.93, -w * 0.42], [R, -w * 0.16], [R, w * 0.16], [R * 0.93, w * 0.42], [R * 0.80, w * 0.5], [rim, w * 0.42]], { axis: 'z', seg: 40, crease: 50 }), MAT.rubber)); g.add(mesh(revolve([[0.018, -w * 0.25], [rim * 0.6, -w * 0.28], [rim * 1.02, -w * 0.44], [rim * 1.02, w * 0.44], [rim * 0.6, w * 0.28], [0.018, w * 0.25]], { axis: 'z', seg: 28 }), MAT.white2)); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; g.add(mesh(new T.CylinderGeometry(0.009, 0.009, w * 0.62, 8).rotateX(PI / 2), MAT.dark, Math.cos(a) * rim * 0.55, Math.sin(a) * rim * 0.55, 0)); } return g;
}
MAT.white2 = M(0xe9edf0, { roughness: 0.4, metalness: 0.2 });
(function () {
  [1, -1].forEach(s => {
    const h = new T.Group(); h.position.set(GEAR.mx, GEAR.py, s * GEAR.pz); P_MAIN.g.add(h); const wz = s * (GEAR.mz - GEAR.pz), wy = GEAR.rm - GEAR.py, kn = V(0.17, wy + 0.17, wz - s * 0.13);
    h.add(rod(V(-0.16, 0, 0), V(0.22, 0, 0), 0.028, MAT.dark, 16), rod(V(0.10, 0, 0), kn, 0.030, MAT.white2, 18), rod(V(-0.10, 0, 0), V(0.13, -0.26, -s * 0.06), 0.016, MAT.white2, 12));
    h.add(rod(kn.clone().add(V(0, 0, -s * 0.03)), kn.clone().add(V(0, 0, s * 0.03)), 0.036, MAT.alu, 16), rod(kn, V(0, wy, wz - s * 0.13), 0.026, MAT.white2, 14)); h.add(rod(V(0.0, -0.22, -s * 0.06), V(0.03, wy + 0.24, wz - s * 0.13), 0.024, MAT.dark, 14), rod(V(0.03, wy + 0.24, wz - s * 0.13), V(0.045, wy + 0.055, wz - s * 0.13), 0.013, MAT.chrome, 12), rod(V(0.10, -0.20, -s * 0.055), V(0.0, -0.22, -s * 0.06), 0.012, MAT.dark, 8));
    h.add(rod(V(0, wy, wz), V(0, wy, wz - s * 0.15), 0.016, MAT.steel, 12)); const w = wheel(GEAR.rm, 0.15, 0.085); w.position.set(0, wy, wz); h.add(w); GEAR.main.push({ g: h, s: s, w: w });
    /* Bremse in einem eigenen Teil, das sich mit dem Bein bewegt */
    const b = new T.Group(); b.position.copy(h.position); P_BRK.g.add(b); b.add(rod(V(0, wy, wz - s * 0.088), V(0, wy, wz - s * 0.098), 0.088, MAT.steel, 28), box(0.07, 0.07, 0.05, MAT.s_hyd, -0.085, wy + 0.03, wz - s * 0.093)); pipe(b, [V(-0.085, wy + 0.06, wz - s * 0.1), V(0.13, wy + 0.24, wz - s * 0.165), V(0.13, -0.2, -s * 0.085), V(0.05, 0, 0)], 0.005, MAT.s_hyd, { rad: 0.05 }); GEAR.main[GEAR.main.length - 1].b = b;
    /* Klappe am Bein, dunkler Schacht im Flügel */
    const d = new T.Group(); d.position.copy(h.position); P_GDOOR.g.add(d); { const D = []; for (let i = 0; i <= 6; i++) { const z = lerp(1.02, 1.49, i / 6), r = []; for (let k = 0; k <= 6; k++) { const x = GEAR.mx + 0.05 + lerp(0.215, -0.215, k / 6), sc = wingSec(z); r.push(wingPt(s * z, (sc.x - x) / sc.c, false).add(V(0, -0.007, 0))); } D.push(r); } const g = loft(D, { open: true }); g.translate(-d.position.x, -d.position.y, -d.position.z); g.rotateX(-s * PI / 2); d.add(mesh(g, MAT.white)); }                 // eingefahren liegt sie genau an der Flügelunterseite
    GEAR.main[GEAR.main.length - 1].d = d;
    const R = [], zz = [1.53, 1.30, 1.06, 0.98, 0.80, 0.66, 0.60], ww = [0.20, 0.20, 0.20, 0.21, 0.225, 0.17, 0.09]; zz.forEach((z, i) => { const xm = GEAR.mx + (i < 3 ? 0.05 : 0), r = []; for (let k = 0; k <= 8; k++) { const x = xm + lerp(ww[i], -ww[i], k / 8), sc = wingSec(z), p = wingPt(s * z, (sc.x - x) / sc.c, false); r.push(p.add(V(0, -0.003, 0))); } R.push(r); }); const wl = mesh(loft(R, { open: true }), MAT.well); P_WINGS.g.add(wl);
    GEAR.act.push({ a: V(GEAR.mx - 0.02, 1.03, s * 0.92), h: h, b: V(-0.08, -0.09, 0), L: 0.34 });
  });
  const n = new T.Group(); n.position.set(GEAR.npx, GEAR.npy, 0); P_NOSE.g.add(n); GEAR.nose = n; const ax = GEAR.nx - GEAR.npx, wy = GEAR.rn - GEAR.npy;
  n.add(rod(V(0, 0, -0.13), V(0, 0, 0.13), 0.022, MAT.dark, 14), rod(V(-0.01, 0.02, 0), V(0.0, -0.36, 0), 0.034, MAT.white2, 18)); const st = new T.Group(); n.add(st); GEAR.steer = st; st.add(rod(V(0, -0.34, 0), V(0.01, -0.52, 0), 0.024, MAT.chrome, 16), rod(V(0.01, -0.50, -0.075), V(0.01, -0.50, 0.075), 0.024, MAT.white2, 14));
  [1, -1].forEach(s => { st.add(rod(V(0.01, -0.50, s * 0.072), V(ax, wy, s * 0.078), 0.017, MAT.white2, 12)); n.add(rod(V(0, -0.02, s * 0.12), V(0, -0.26, s * 0.02), 0.012, MAT.white2, 10)); }); const nw = wheel(GEAR.rn, 0.115, 0.07); nw.position.set(ax, wy, 0); st.add(nw); GEAR.nw = nw; st.add(rod(V(ax, wy, -0.09), V(ax, wy, 0.09), 0.012, MAT.steel, 12)); st.add(rod(V(-0.03, -0.30, 0), V(-0.075, -0.40, 0), 0.009, MAT.steel, 8), rod(V(-0.075, -0.40, 0), V(-0.01, -0.5, 0), 0.009, MAT.steel, 8));
  GEAR.act.push({ a: V(1.93, 1.14, 0.0), h: n, b: V(0.02, -0.14, 0), L: 0.32 });
  /* Bugklappen: zwei Hälften, dahinter der dunkle Schacht */
  const under = (x, z) => { const f = fusAt(x), ym = lerp(f[1], f[2], 0.43), a = clamp(Math.abs(z) / f[3], 0, 1); return ym - (ym - f[1]) * Math.pow(1 - Math.pow(a, f[4]), 1 / f[4]); }, X = [2.36, 2.2, 2.0, 1.8, 1.6, 1.42, 1.30], W = 0.135;
  P_FUS.g.add(mesh(loft(X.map(x => { const r = []; for (let k = 0; k <= 8; k++) { const z = lerp(-W, W, k / 8); r.push(V(x, under(x, z) - 0.002, z)); } return r; }), { open: true }), MAT.well));
  [1, -1].forEach(s => { const h = hinge(V(1.30, under(1.30, W), s * W), V(2.36, under(2.36, W), s * W), V(0, 1, 0)); h.pivot.add(mesh(h.add(loft(X.map(x => { const r = []; for (let k = 0; k <= 5; k++) { const z = s * lerp(W, 0.003, k / 5); r.push(V(x, under(x, z) - 0.006, z)); } return r; }), { open: true })), MAT.white)); P_GDOOR.g.add(h.g); GEAR.doors.push({ h: h, k: s }); });
  GEAR.act.forEach(q => { q.cy = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1, 16), MAT.s_hyd); q.pr = new T.Mesh(new T.CylinderGeometry(0.010, 0.010, 1, 12), MAT.chrome); [q.cy, q.pr].forEach(m => { m.userData.keep = true; P_GACT.g.add(m); }); });
})();
const _g1 = V(0, 0, 0), _g2 = V(0, 0, 0);
/* k: 1 = ausgefahren, 0 = eingefahren */
function setGear(k, steer, roll) {
  const d = sstep(0, 0.25, k), l = sstep(0.1, 1, k); GEAR.nose.rotation.z = (1 - l) * 93 * D2R; GEAR.main.forEach(m => { m.g.rotation.x = m.b.rotation.x = m.d.rotation.x = m.s * (1 - l) * 90 * D2R; m.w.rotation.z = roll; }); GEAR.nw.rotation.z = roll * 1.07; GEAR.steer.rotation.y = -steer * D2R * l;
  GEAR.doors.forEach(q => { q.h.pivot.rotation.z = -q.k * d * 88 * D2R; });
  GEAR.act.forEach(q => { q.h.updateMatrix(); _g2.copy(q.b).applyMatrix4(q.h.matrix); _g1.copy(_g2).sub(q.a); const L = _g1.length(); _g1.normalize(); const Q = q.cy.quaternion.setFromUnitVectors(_Y, _g1); q.pr.quaternion.copy(Q); q.cy.scale.y = Math.min(q.L, L); q.cy.position.copy(q.a).addScaledVector(_g1, q.cy.scale.y / 2); q.pr.scale.y = L; q.pr.position.copy(q.a).addScaledVector(_g1, L / 2); });
}

/* ---------- Kabine ---------- */
const P_FLOOR = part('floor', 'cabin'), P_SEAT = part('seats', 'cabin'), P_PANEL = part('panel', 'cabin'), P_PED = part('pedestal', 'cabin'), P_LEV = part('power-levers', 'cabin'), P_FSEL = part('fuel-selectors', 'cabin'), P_SW = part('switches', 'cabin'), P_STICK = part('sticks', 'cabin'), P_PEDAL = part('pedals', 'cabin'), P_GLEV = part('gear-lever', 'gear');
const PANEL = { cv: document.createElement('canvas') }; PANEL.cv.width = 2048; PANEL.cv.height = 768; PANEL.tex = new T.CanvasTexture(PANEL.cv); PANEL.tex.encoding = T.sRGBEncoding; PANEL.tex.anisotropy = 8;
const knob = { lev: [], sel: [], stick: [], ped: [] };
/* Polster: Quader w × h × d mit runden Kanten */
function prismY(w, h, d, r) {
  return loft([[-d / 2, 0.86], [-d / 2 + r * 0.5, 0.97], [-d / 2 + r, 1], [d / 2 - r, 1], [d / 2 - r * 0.5, 0.97], [d / 2, 0.86]].map(q => { const o = [], hw = w / 2 * q[1], hh = h / 2 * q[1], rr = Math.min(r, hw, hh); [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach((c, k) => { for (let i = 0; i <= 4; i++) { const t = (k + i / 4) * PI / 2; o.push(V(c[0] * (hw - rr) + rr * Math.cos(t), c[1] * (hh - rr) + rr * Math.sin(t), q[0])); } }); return o; }), { capA: true, capB: true, solid: true });
}
(function () {
  const yF = 0.915, plate = X => mesh(loft(X.map(x => { const w = Math.min(0.55, fusW(x, yF) - 0.02); return [V(x, yF, w), V(x, yF, -w), V(x, yF - 0.02, -w), V(x, yF - 0.02, w)]; }), { capA: true, capB: true, solid: true }), MAT.floor); P_FLOOR.g.add(plate([1.0, 0.6, 0.2, -0.3, -0.8, -1.3, -1.75]));
  P_FLOOR.g.add(mesh(loft([fusRing(-1.80, 0.95), fusRing(-1.815, 0.95)], { capA: true, capB: true, solid: true }), MAT.floor), mesh(loft([fusRing(1.05, 0.955), fusRing(1.04, 0.955)], { capA: true, capB: true, solid: true }), MAT.floor));
  /* Seitenverkleidung innen bis zur Brüstung */
  { const X = [1.0, 0.8, 0.6, 0.45, 0.2, -0.05, -0.3, -0.6, -1.0, -1.3, -1.55, -1.78], li = mesh(loft(X.map(x => fusRing(x, 0.982)), { mats: (i, j) => cellK(j) < HS ? 0 : -1 }), [M(0x9aa4ae, { roughness: 0.9, side: T.DoubleSide })]); li.userData.keep = true; P_FLOOR.g.add(li); }
  const lea = M(0x39424e, { roughness: 0.75 }), ins = M(0x5b6c80, { roughness: 0.8 }), cush = (x, y, z, w, h, d, r, m) => { const q = mesh(prismY(w, h, d, 0.045), m || lea, x, y, z); q.rotation.z = r || 0; P_SEAT.g.add(q); };
  [1, -1].forEach(s => { const z = s * 0.275; [[-0.13, 1.065, 0.52], [-0.95, 1.075, 0.46]].forEach((q, i) => { P_SEAT.g.add(box(q[2] - 0.06, 0.14, 0.40, MAT.carbon, q[0], 0.985, z)); cush(q[0], q[1], z, q[2], 0.10, 0.46, 0.10); cush(q[0] + 0.02, q[1] + 0.045, z, q[2] - 0.10, 0.03, 0.30, 0.10, ins); const bx = q[0] - q[2] / 2 - 0.05; cush(bx, q[1] + 0.29, z, 0.10, 0.56, 0.44, 0.22); cush(bx + 0.045, q[1] + 0.30, z, 0.03, 0.42, 0.28, 0.22, ins); cush(bx - 0.105, q[1] + 0.63, z, 0.08, 0.15, 0.24, 0.22);
    P_SEAT.g.add(mesh(sweep(rline([V(bx - 0.06, q[1] + 0.52, z + s * 0.1), V(bx + 0.06, q[1] + 0.44, z + s * 0.09), V(q[0] - 0.05, q[1] + 0.08, z - s * 0.13)], 0.06), 0.011, 6), MAT.black)); }); });
  /* Instrumentenbrett mit Blendschutz */
  const px = 0.44, w0 = 0.505; const sh = new T.Shape(); [[-0.47, 1.03], [-0.12, 1.03], [-0.10, 1.0], [0.10, 1.0], [0.12, 1.03], [0.47, 1.03], [0.505, 1.10], [0.50, 1.36], [0.43, 1.43], [0.20, 1.455], [-0.20, 1.455], [-0.43, 1.43], [-0.50, 1.36], [-0.505, 1.10]].forEach((q, i) => i ? sh.lineTo(q[0], q[1]) : sh.moveTo(q[0], q[1])); sh.closePath(); const pg = new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }); pg.rotateY(PI / 2); pg.scale(1, 1, -1); pg.computeVertexNormals(); const pm = MAT.panel.clone(); pm.side = T.DoubleSide; P_PANEL.g.add(mesh(pg, pm, px, 0, 0));
  P_PANEL.g.add(mesh(loft([[0.405, 1.462], [0.43, 1.487], [0.52, 1.497], [0.66, 1.49], [0.74, 1.50]].map(q => { const n = 14, r = []; for (let i = 0; i <= n; i++) { const t = lerp(-1, 1, i / n), w = Math.min(w0 - 0.01, fusW(q[0], q[1] - 0.05) - 0.03); r.push(V(q[0], q[1] - 0.085 * Math.pow(Math.abs(t), 4), t * w)); } for (let i = n; i >= 0; i--) { const p = r[i].clone(); p.y -= 0.022; r.push(p); } return r; }), { capA: true, capB: true, solid: true }), MAT.black));
  const sW = 0.57, sH = sW * 768 / 2048, sz = -0.155, sy = 1.283, sc = new T.Mesh(new T.PlaneGeometry(sW, sH), new T.MeshBasicMaterial({ map: PANEL.tex, toneMapped: false })); sc.position.set(px - 0.008, sy, sz); sc.rotation.y = -PI / 2; sc.userData.keep = true; P_PANEL.g.add(sc); PANEL.mesh = sc; [-1, 1].forEach(q => P_PANEL.g.add(box(0.012, sH + 0.03, sW / 2 - 0.004, MAT.black, px - 0.001, sy, sz + q * sW / 4)));
  /* Reserveinstrumente: Fahrtmesser, Horizont, Höhenmesser */
  const dial = k => canvasTex(128, 128, g => { g.translate(64, 64); g.fillStyle = '#0a0c0f'; g.beginPath(); g.arc(0, 0, 63, 0, TAU); g.fill(); if (k === 1) { g.save(); g.beginPath(); g.arc(0, 0, 50, 0, TAU); g.clip(); g.fillStyle = '#2f7fd0'; g.fillRect(-60, -60, 120, 60); g.fillStyle = '#7a4f2a'; g.fillRect(-60, 0, 120, 60); g.restore(); g.fillStyle = '#f6c62f'; g.fillRect(-34, -2, 24, 5); g.fillRect(10, -2, 24, 5); } else { g.strokeStyle = '#fff'; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; g.lineWidth = i % 2 ? 2 : 4; g.beginPath(); g.moveTo(Math.cos(a) * 54, Math.sin(a) * 54); g.lineTo(Math.cos(a) * 42, Math.sin(a) * 42); g.stroke(); } if (!k) { g.lineWidth = 6; g.strokeStyle = '#35c46a'; g.beginPath(); g.arc(0, 0, 58, 0, 2.4); g.stroke(); g.strokeStyle = '#f6c62f'; g.beginPath(); g.arc(0, 0, 58, 2.4, 3.2); g.stroke(); } } });
  [0, 1, 2].forEach(k => { const z = 0.205 + (k === 2 ? 0.085 : k ? 0.085 : 0), y = k === 2 ? 1.27 : 1.355; const m = mesh(new T.CircleGeometry(0.036, 32), new T.MeshBasicMaterial({ map: dial(k), toneMapped: false }), px - 0.007, y, z); m.rotation.y = -PI / 2; P_PANEL.g.add(m, mesh(new T.TorusGeometry(0.037, 0.004, 8, 32).rotateY(PI / 2), MAT.black, px - 0.007, y, z)); if (k < 2) return; const nd = [mesh(new T.PlaneGeometry(0.003, 0.028).translate(0, 0.011, 0), new T.MeshBasicMaterial({ color: 0xffffff }))]; nd[0].position.set(px - 0.009, y, z); nd[0].rotation.y = -PI / 2; P_PANEL.g.add(nd[0]); });
  P_PANEL.g.add(rod(V(0.62, 1.56, 0), V(0.60, 1.60, 0), 0.006, MAT.dark, 8), box(0.05, 0.05, 0.055, MAT.black, 0.58, 1.565, 0));
  /* Schalter: links unten ELECT MASTER, ENGINE MASTER, Anlasser; ECU-Wahl und Generatoren daneben */
  const tg = (z, y, m, l) => { P_SW.g.add(rod(V(px, y, z), V(px - 0.012, y, z), 0.008, MAT.steel, 12), rod(V(px - 0.01, y, z), V(px - 0.036, y + (l || 0.012), z), 0.0035, m || MAT.chrome, 8, 0.0055)); };
  P_SW.g.add(box(0.006, 0.075, 0.30, MAT.dark, px - 0.002, 1.115, -0.31)); [-0.43, -0.385, -0.34].forEach((z, i) => tg(z, 1.13, i ? MAT.red : MAT.chrome)); P_SW.g.add(rod(V(px, 1.13, -0.285), V(px - 0.018, 1.13, -0.285), 0.013, MAT.dark, 20)); [-0.245, -0.215, -0.185].forEach(z => tg(z, 1.13)); [-0.43, -0.40, -0.37, -0.34, -0.31, -0.28, -0.25, -0.22].forEach(z => P_SW.g.add(box(0.012, 0.016, 0.018, MAT.white2, px - 0.006, 1.092, z)));
  /* Fahrwerkshebel mit drei grünen Lampen, Nothebel darunter */
  const gl = new T.Group(); gl.position.set(px - 0.005, 1.12, 0.03); gl.add(rod(V(0, 0, 0), V(-0.055, 0, 0), 0.005, MAT.steel, 10)); const wl = mesh(new T.CylinderGeometry(0.02, 0.02, 0.016, 24).rotateX(PI / 2), MAT.rubber, -0.06, 0, 0); gl.add(wl); P_GLEV.g.add(gl); knob.gear = gl; knob.green = [[0, 0], [-1, 1], [1, 1]].map(q => { const m = mesh(new T.SphereGeometry(0.0065, 12, 8), M(0x1b4d2d, { emissive: lin(0x3dff80), emissiveIntensity: 0 }), px - 0.004, 1.135 - q[1] * 0.018, 0.10 + q[0] * 0.013); m.material.userData.keep = 1; P_GLEV.g.add(m); return m; }); P_GLEV.g.add(rod(V(px - 0.01, 1.045, -0.03), V(px - 0.07, 1.03, -0.03), 0.007, MAT.red, 10), ball(0.013, MAT.red, px - 0.075, 1.029, -0.03));
  /* Mittelkonsole: Leistungshebel, Trimmrad, Kraftstoffwahl */
  P_PED.g.add(mesh(loft([[0.42, 1.045, 0.10], [0.30, 1.05, 0.10], [0.20, 1.04, 0.095], [0.02, 1.0, 0.09], [-0.10, 0.99, 0.085], [-0.32, 1.08, 0.075]].map(q => [V(q[0], q[1], q[2]), V(q[0], q[1], -q[2]), V(q[0], yF - 0.005, -q[2] - 0.005), V(q[0], yF - 0.005, q[2] + 0.005)]), { capA: true, capB: true, solid: true }), (() => { const m = MAT.panel.clone(); m.flatShading = true; return m; })()));
  const tw = new T.Group(); tw.position.set(0.09, 1.0, 0.055); tw.add(mesh(new T.CylinderGeometry(0.05, 0.05, 0.018, 32).rotateX(PI / 2), MAT.black)); P_PED.g.add(tw); knob.trim = tw;
  [-1, 1].forEach((q, i) => { const g = new T.Group(); g.position.set(0.24, 0.985, q * 0.024); g.add(rod(V(0, 0, 0), V(0, 0.135, 0), 0.006, MAT.steel, 10)); const kn = mesh(prismY(0.034, 0.05, 0.036, 0.012), MAT.black, 0, 0.15, 0); g.add(kn, box(0.012, 0.004, 0.022, MAT.s_drive, 0, 0.177, 0)); P_LEV.g.add(g); knob.lev.push(g);
    const f = new T.Group(); f.position.set(-0.06, 0.998, q * 0.036); f.add(rod(V(0, -0.012, 0), V(0, 0.012, 0), 0.02, MAT.dark, 20), box(0.05, 0.016, 0.011, MAT.red, 0.012, 0.018, 0)); P_FSEL.g.add(f); knob.sel.push(f);
    const st = new T.Group(); st.position.set(0.18, yF, q * 0.275); st.add(mesh(sweep(rline([V(0, 0, 0), V(0.0, 0.13, 0), V(-0.05, 0.22, 0), V(-0.055, 0.285, 0)], 0.06), 0.011, 10), MAT.dark), mesh(revolve([[0, 0], [0.017, 0], [0.019, 0.05], [0.016, 0.1], [0.021, 0.125], [0.012, 0.14], [0, 0.14]], { seg: 20 }), MAT.black, -0.055, 0.26, 0), mesh(new T.CylinderGeometry(0.03, 0.06, 0.05, 20), MAT.rubber, 0, 0.02, 0)); P_STICK.g.add(st); knob.stick.push(st);
    [-1, 1].forEach(r => { const p = new T.Group(); p.position.set(0.70, 0.945, q * 0.275 + r * 0.085); p.add(rod(V(0, 0, 0), V(0, 0.10, 0), 0.008, MAT.steel, 10), box(0.018, 0.10, 0.075, MAT.alu, 0.0, 0.135, 0)); P_PEDAL.g.add(p); knob.ped.push({ g: p, s: r }); }); });
})();
/* ---------- Äusseres im Kleinen: Kennzeichen, Entlader, Klappenlager, Trittflächen, Tankdeckel, Haubenfugen, Auspuff ---------- */
const REG = 'HB-LRD';                                     // erfundenes Schweizer Kennzeichen (HB-L: zweimotorig bis 5,7 t)
/* Abziehbild, das sich an eine Fläche schmiegt: pt(u, v) liefert den Punkt, u nach rechts und v nach oben im Bild */
function decal(tex, nu, nv, pt, o) {
  const pos = [], uv = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = pt(i / nu, j / nv); pos.push(p.x, p.y, p.z); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (o && o.flip) { const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) n[i] = -n[i]; }
  const mt = new T.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.4, metalness: 0, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, envMapIntensity: 0.6 }); DECALS.push(mt);
  const m = mesh(g, mt); m.userData.keep = true; m.raycast = function () {}; return m;
}
(function () {
  const FONT = 'Inter, "Segoe UI", system-ui, sans-serif';
  const txLogo = canvasTex(512, 128, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.font = '800 92px ' + FONT; x.textBaseline = 'middle'; x.fillStyle = '#0b2350'; x.fillText('ATPL', 8, 68); const a = x.measureText('ATPL').width; x.fillStyle = '#1e8ff0'; x.fillText('Ready', 8 + a, 68); });
  const txReg = canvasTex(1024, 256, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.font = '800 218px ' + FONT; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = '#1d2a3c'; x.fillText(REG, w / 2, hh / 2 + 10, w - 20); });
  const txFlag = canvasTex(128, 128, (x, w) => { x.fillStyle = '#d81e1e'; x.fillRect(0, 0, w, w); x.fillStyle = '#fff'; x.fillRect(52, 24, 24, 80); x.fillRect(24, 52, 80, 24); });
  /* Seitenflosse: Punkt auf der Haut in der Höhe y */
  const finPt = (x, y, s) => { const L = vLE(y), c = L - vTE(y), k = Math.min(1, 1.0 / c); return V(x, y, s * (foilY(SYM, clamp((L - x) / c, 0, 1), true) * c * k + 0.0012)); };
  const onFin = (tex, x0, x1, y0, y1) => [1, -1].forEach(s => P_FIN.g.add(decal(tex, 10, 3, (u, v) => finPt(s > 0 ? lerp(x0, x1, u) : lerp(x1, x0, u), lerp(y0, y1, v), s), { flip: s < 0 })));
  onFin(txLogo, -5.21, -4.77, 1.875, 1.985); onFin(txReg, -5.13, -4.45, 1.415, 1.585); onFin(txFlag, -5.25, -5.08, 2.16, 2.33);
  /* Kennzeichen unter dem linken Flügel, die Oberkante der Buchstaben zur Flügelnase */
  P_WINGS.g.add(decal(txReg, 24, 4, (u, v) => wingPt(-lerp(2.95, 5.35, u), lerp(0.66, 0.22, v), false).add(V(0, -0.0015, 0))));

  /* Statische Entlader an den Hinterkanten: dünne Stäbe, die mit den Rudern mitgehen */
  const wick = (h, p, d) => { const a = p.clone(), b = p.clone().add(d), m1 = rod(a.clone().addScaledVector(d, -0.12), a.clone().addScaledVector(d, 0.12), 0.0045, MAT.steel, 8), m2 = rod(a, b, 0.0022, MAT.black, 6); if (h) { h.add(m1); h.add(m2); } return [m1, m2]; };
  [1, -1].forEach(s => {
    [5.05, 5.65, 6.25].forEach(z => wick(P_AILS.hinges[s], wingPt(s * z, 1, true), V(-0.115, -0.004, 0)));
    [0.85, 1.28].forEach(z => wick(P_ELEV.hinge, htPt(s * z, 1, true), V(-0.105, 0, 0)));
    const W0 = wingSec(WTIP); wick(null, V(-1.325, W0.y + 0.715, s * 6.707), V(-0.10, 0.02, 0)).forEach(m => P_WLET.g.add(m));
  });
  [1.95, 2.28].forEach(y => wick(P_RUD.hinge, V(vTE(y), y, 0), V(-0.105, 0.012, 0)));

  /* Lager der Klappen und Querruder unter dem Flügel */
  const lug = (p, z, cut, d, w) => { const A = wingPt(z, cut - 0.15, false), B = wingPt(z, cut + 0.035, false).add(V(0, -d, 0)), C = wingPt(z, cut - 0.012, false), tri = q => [A, B, C].map(P => V(P.x, P.y + 0.004 * (P === B ? 0 : 1), z + q * w)); p.g.add(mesh(loft([tri(-1), tri(1)], { capA: true, capB: true, solid: true }), MAT.white)); p.g.add(rod(V(B.x, B.y + 0.008, z - w * 1.6), V(B.x, B.y + 0.008, z + w * 1.6), 0.008, MAT.steel, 10)); };
  [1, -1].forEach(s => { [FLAP1[0] + 0.14, FLAP1[1] - 0.14].forEach(z => lug(P_FLAPS, s * z, FLAP1[2], 0.055, 0.008)); [FLAP2[0] + 0.2, (FLAP2[0] + FLAP2[1]) / 2, FLAP2[1] - 0.2].forEach(z => lug(P_FLAPS, s * z, FLAP2[2], 0.05, 0.008)); [AIL[0] + 0.3, AIL[1] - 0.3].forEach(z => lug(P_AILS, s * z, AIL[2], 0.03, 0.006)); });

  /* Rutschfeste Trittfläche an der Flügelwurzel, Tankdeckel der Haupttanks, Verzurrösen */
  const grip = M(0x2c3035, { roughness: 0.97, side: T.DoubleSide, envMapIntensity: 0.25 }), capM = M(0xd2d6da, { roughness: 0.25, metalness: 0.95 }), ringM = M(0x1b1d20, { roughness: 0.6 });
  [1, -1].forEach(s => {
    const pos = [], idx = [], nz = 6, nx = 10; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const p = wingPt(s * lerp(0.68, 1.24, j / nz), lerp(0.14, 0.62, i / nx), true); pos.push(p.x, p.y + 0.0016, p.z); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (s > 0) idx.push(a, d, b, a, c, d); else idx.push(a, b, d, a, d, c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = mesh(g, grip); m.userData.keep = true; P_WINGS.g.add(m);
    const cap = (p, tilt) => { const a = mesh(new T.CylinderGeometry(0.036, 0.036, 0.006, 28), capM, p.x, p.y + 0.002, p.z), b = mesh(new T.CylinderGeometry(0.046, 0.046, 0.003, 28), ringM, p.x, p.y + 0.001, p.z), c = box(0.05, 0.004, 0.012, ringM, p.x, p.y + 0.006, p.z); [a, b, c].forEach(q => { q.rotation.x = tilt; }); return [a, b, c]; };
    cap(wingPt(s * 2.72, 0.30, true), -s * 5 * D2R).forEach(q => P_WINGS.g.add(q));
    const td = wingPt(s * 4.55, 0.28, false), tr = mesh(new T.TorusGeometry(0.017, 0.0035, 8, 20), MAT.steel, td.x, td.y - 0.016, td.z); tr.rotation.y = PI / 2; P_WINGS.g.add(tr);
  });

  /* Motorhauben: Trennfugen, Kühlluftaustritt und Auspuffrohr unten, Deckel der Zusatztanks hinten oben */
  const seam = M(0x565d66, { roughness: 0.7 }), pipeM = M(0x857a70, { roughness: 0.38, metalness: 0.95 }), soot = M(0x0f1012, { roughness: 1, side: T.DoubleSide });
  SKINS.push(grip); COWLS.push(seam, soot);                             // werden mit Haut und Hauben durchsichtig
  [1, -1].forEach(s => {
    const g = P_NAC.g, zc = s * HUB.z, ring = x => { const r = nacRing(x, s, 1.0015); r.push(r[0].clone()); return r; };
    [0.03, 0.955].forEach(x => g.add(mesh(sweep(ring(x), 0.0022, 5), seam)));
    [0, 20].forEach(j => g.add(mesh(sweep([0.955, 0.9, 0.8, 0.65, 0.5, 0.35, 0.2, 0.1, 0.03].map(x => nacRing(x, s, 1.0015)[j]), 0.0022, 5), seam)));
    /* Austritt der Kühlluft: dunkle Öffnung unter der Gondel hinter dem Kühler */
    const X = [0.30, 0.22, 0.14, 0.06, -0.02], out = mesh(loft(X.map(x => { const r = nacRing(x, s, 1.002); return [27, 28, 29, 30, 31, 32, 33].map(j => r[j]); }), { open: true }), soot); g.add(out);
    const e0 = V(0.04, 0.81, zc + 0.16), e1 = V(-0.15, 0.70, zc + 0.16); g.add(rod(e0, e1, 0.027, pipeM, 18, 0.027, true), rod(e0, e1, 0.0235, soot, 14, 0.0235, true));
    g.add(mesh(sweep([0.955, 0.9, 0.8, 0.65, 0.5, 0.35, 0.2, 0.1, 0.03].map(x => nacRing(x, s, 1.0015)[10]), 0.0022, 5), seam));                  // Fuge zwischen linker und rechter oberer Haube
    /* Kiemen: grosser Einlass oben links für Ladeluftkühler und Ansaugluft, kleiner Auslass oben rechts beim Turbolader */
    const gill = (xs, j0, j1) => { const P = (x, j, k) => { const a = nacRing(x, s, k), i = Math.floor(j), t = j - i; return a[i % 40].clone().lerp(a[(i + 1) % 40], t); }, n = j1 - j0;
      g.add(mesh(loft(xs.map(x => { const r = []; for (let q = 0; q <= n * 2; q++) r.push(P(x, j0 + q / 2, 1.003)); return r; }), { open: true }), soot));
      for (let q = 0; q <= n; q++) g.add(mesh(sweep(xs.map(x => P(x, j0 + q, 1.006)), q === 0 || q === n ? 0.008 : 0.0065, 6), MAT.nac));
      [xs[0], xs[xs.length - 1]].forEach(x => { const r = []; for (let q = 0; q <= n * 2; q++) r.push(P(x, j0 + q / 2, 1.006)); g.add(mesh(sweep(r, 0.008, 6), MAT.nac)); }); };
    gill([0.90, 0.84, 0.78, 0.72, 0.66, 0.62], 12, 17); gill([0.44, 0.38, 0.32, 0.27], 3, 6);
    /* Schnellverschlüsse entlang der Fugen */
    const cam = (x, j) => { const p = nacRing(x, s, 1.001)[j], b = mesh(new T.SphereGeometry(0.0065, 10, 6), MAT.steel, p.x, p.y, p.z); b.scale.x = 0.9; g.add(b); };
    [2, 6, 14, 18, 23, 27, 33, 37].forEach(j => cam(0.05, j)); [0.82, 0.62, 0.42, 0.22].forEach(x => { cam(x, 0); cam(x, 20); cam(x - 0.1, 10); });
    const top = x => { let i = 1; while (i < NAC.length - 1 && x < NAC[i][0]) i++; const a = NAC[i - 1], b = NAC[i]; return lerp(a[2], b[2], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); }, ax = -0.78;
    const sl = Math.atan((top(ax + 0.05) - top(ax - 0.05)) / 0.1); [mesh(new T.CylinderGeometry(0.03, 0.03, 0.006, 24), capM, ax, top(ax) + 0.002, zc), mesh(new T.CylinderGeometry(0.038, 0.038, 0.003, 24), ringM, ax, top(ax) + 0.001, zc)].forEach(q => { q.rotation.z = sl; g.add(q); });
  });
  /* Sporn mit Verzurröse unter der Kielflosse */
  P_VENT.g.add(rod(V(-4.86, 0.835, 0), V(-5.10, 0.80, 0), 0.011, MAT.steel, 10)); { const r = mesh(new T.TorusGeometry(0.02, 0.004, 8, 20), MAT.steel, -5.0, 0.795, 0); P_VENT.g.add(r); }
})();

/* Stellung der Ruder, Klappen, Türen und Hebel; Winkel in Grad */
function setSurfaces(c) {
  P_FLAPS.hinges.forEach(h => { h.pivot.rotation.z = c.flap * D2R; h.pivot.position.set(-0.075 * Math.pow(c.flap / 42, 0.7), -0.055 * c.flap / 42, 0); });
  [1, -1].forEach(s => { const d = c.ail * s; P_AILS.hinges[s].pivot.rotation.z = (d > 0 ? -d / 20 * 25 : -d / 20 * 15) * D2R; });                                    // Rollen nach rechts: rechtes Querruder hoch
  P_ELEV.hinge.pivot.rotation.z = -c.elev * D2R; P_TAB.hinge.pivot.rotation.z = c.elev * 0.35 * D2R; P_RUD.hinge.pivot.rotation.z = c.rud * D2R;
  P_CAN.hinge.pivot.rotation.z = -c.canopy * 38 * D2R; P_RDOOR.hinge.pivot.rotation.z = c.door * 78 * D2R;
  knob.lev.forEach((g, i) => { g.rotation.z = lerp(24, -30, c.lev[i]) * D2R; }); knob.sel.forEach((g, i) => { g.rotation.y = { ON: 0, X: 1.2, OFF: 2.6 }[c.sel[i]]; }); knob.stick.forEach(g => { g.rotation.z = c.elev / 15.5 * 14 * D2R; g.rotation.x = c.ail / 20 * 14 * D2R; }); knob.ped.forEach(p => { p.g.rotation.z = -p.s * c.rud * 0.8 * D2R; }); knob.gear.rotation.z = (c.gearTo ? 24 : -24) * D2R; knob.green.forEach(m => { m.material.emissiveIntensity = c.green ? 2.2 : 0; });
}
