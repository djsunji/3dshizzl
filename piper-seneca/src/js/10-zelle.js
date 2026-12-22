/* Piper Seneca V, Teil 10: Zelle. Rumpf mit Fenstern und Türen, Tragflügel mit Klappen und Querrudern, Triebwerksgondeln mit Kühlluftklappen,
   Pendelhöhenruder mit Anti-Servo-Klappe, Seitenleitwerk, einziehbares Fahrwerk, Kabine.
   Ursprung: Flügelnase in der Flugzeugmitte (x = 0), Boden (y = 0), Mittelebene (z = 0). Das Bezugsdatum des Herstellers liegt 78,4 in vor der Flügelnase.
   Spannweite, Länge, Höhe, Tiefe, Spur, Radstand, Leitwerk und Sitzlagen nach Flughandbuch und Datenblatt; die Rumpfkontur dazwischen ist angenähert. */

/* ---------- Tragflügel: rechteckig, 7° V-Stellung, zwischen Rumpf und Motor nach vorn verbreitert ---------- */
const WING = { root: 0.60, tip: 5.62, c: 1.60, y0: 0.90, dih: 7 * D2R, flap: [0.70, 2.86, 0.725], ail: [2.90, 5.58, 0.845] };
const NAC = { z: 1.90, y: 1.24 };                          // Triebwerksachse
function wingSec(z) { const a = Math.abs(z), g = 0.27 * (1 - sstep(0.62, 1.5, a)); return { x: g, c: WING.c + g, y: WING.y0 + (a - WING.root) * Math.tan(WING.dih), inc: 2 * D2R }; }
const N65 = { m: 0.024, p: 0.5, t: 0.15 };
function foilY(f, x, up) {
  const yt = 5 * f.t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x);
  const yc = f.m ? (x < f.p ? f.m / (f.p * f.p) * (2 * f.p * x - x * x) : f.m / ((1 - f.p) * (1 - f.p)) * (1 - 2 * f.p + 2 * f.p * x - x * x)) : 0;
  return yc + (up ? yt : -yt);
}
/* Punkt auf dem Flügel: Spannweitenlage z (mit Vorzeichen), Tiefe xc (0 Nase bis 1 Hinterkante), up oben oder unten, k Dickenfaktor */
function wingPt(z, xc, up, k, off) { const s = wingSec(z), yc = foilY(N65, xc, up) * WING.c / s.c * (k == null ? 1 : k) + (off || 0) / s.c, ci = Math.cos(s.inc), si = Math.sin(s.inc); return V(s.x - s.c * (xc * ci + yc * si), s.y + s.c * (-xc * si + yc * ci), z); }
/* Ring um den Profilabschnitt [a, b]; bei a > 0 mit runder Nase davor */
function wingRing(z, a, b, k) {
  const r = [], n = 11;
  for (let i = 0; i <= n; i++) r.push(wingPt(z, lerp(b, a, (1 - Math.cos(i / n * PI)) / 2), true, k));
  if (a > 0) { const u = wingPt(z, a, true, k), l = wingPt(z, a, false, k), f = wingPt(z, a - 0.02, true, k).sub(u).normalize().multiplyScalar(u.distanceTo(l) * 0.45); for (let i = 0; i < 3; i++) r.push(u.clone().lerp(l, (i + 1) / 4).addScaledVector(f, i === 1 ? 1 : 0.72)); }
  for (let i = a > 0 ? 0 : 1; i <= n; i++) r.push(wingPt(z, lerp(a, b, (1 - Math.cos(i / n * PI)) / 2), false, k));
  return r;
}

/* ---------- Rumpfquerschnitt: x, Kiel, grösste halbe Breite und ihre Höhe, halbe Breite und Höhe der Brüstung, halbe Breite und Höhe der Dachkante, First, Rundung unten und oben ---------- */
const FUS = [
  [2.15, 0.98, 0.035, 1.02, 0.035, 1.03, 0.028, 1.045, 1.06, 2.2, 2.2], [2.12, 0.905, 0.12, 1.02, 0.12, 1.04, 0.105, 1.09, 1.13, 2.2, 2.2], [2.0, 0.825, 0.225, 1.015, 0.225, 1.05, 0.195, 1.135, 1.205, 2.3, 2.2], [1.85, 0.77, 0.305, 1.01, 0.305, 1.06, 0.265, 1.175, 1.27, 2.4, 2.2],
  [1.6, 0.72, 0.395, 1.0, 0.395, 1.08, 0.345, 1.225, 1.345, 2.5, 2.2], [1.3, 0.69, 0.475, 0.99, 0.475, 1.11, 0.41, 1.29, 1.41, 2.6, 2.2], [1.0, 0.67, 0.535, 0.99, 0.535, 1.16, 0.455, 1.35, 1.455, 2.7, 2.2], [0.65, 0.66, 0.585, 1.0, 0.585, 1.24, 0.49, 1.395, 1.487, 2.8, 2.2],
  [0.45, 0.655, 0.60, 1.01, 0.60, 1.33, 0.50, 1.50, 1.635, 2.8, 2.2], [0.2, 0.65, 0.615, 1.02, 0.61, 1.41, 0.515, 1.66, 1.81, 2.8, 2.2], [-0.05, 0.65, 0.63, 1.03, 0.62, 1.43, 0.535, 1.77, 1.93, 2.8, 2.3], [-0.4, 0.65, 0.64, 1.05, 0.63, 1.44, 0.545, 1.80, 1.985, 2.8, 2.4],
  [-1.2, 0.65, 0.64, 1.05, 0.63, 1.44, 0.545, 1.81, 2.0, 2.8, 2.4], [-1.9, 0.665, 0.625, 1.07, 0.615, 1.45, 0.53, 1.79, 1.97, 2.7, 2.4], [-2.5, 0.71, 0.58, 1.12, 0.57, 1.46, 0.48, 1.745, 1.905, 2.6, 2.4], [-3.3, 0.83, 0.47, 1.2, 0.46, 1.45, 0.38, 1.63, 1.77, 2.5, 2.3],
  [-4.2, 0.98, 0.335, 1.28, 0.33, 1.44, 0.27, 1.55, 1.655, 2.4, 2.3], [-5.2, 1.14, 0.205, 1.34, 0.20, 1.45, 0.16, 1.53, 1.59, 2.4, 2.3], [-6.0, 1.265, 0.105, 1.40, 0.10, 1.46, 0.08, 1.51, 1.54, 2.3, 2.2], [-6.42, 1.335, 0.045, 1.41, 0.045, 1.44, 0.035, 1.465, 1.48, 2.2, 2.2]
];
function fusAt(x) {
  if (x >= FUS[0][0]) return FUS[0]; if (x <= FUS[FUS.length - 1][0]) return FUS[FUS.length - 1];
  for (let i = 1; i < FUS.length; i++) if (x >= FUS[i][0]) {                       // glatt durch die Stützstellen (kubisch)
    const a = FUS[i - 1], b = FUS[i], p = FUS[Math.max(0, i - 2)], n = FUS[Math.min(FUS.length - 1, i + 1)], h = b[0] - a[0], t = (x - a[0]) / h, t2 = t * t, t3 = t2 * t;
    return a.map((v, k) => { if (!k) return x; const d = (b[k] - v) / h, dl = i > 1 ? (v - p[k]) / (a[0] - p[0]) : d, dr = i < FUS.length - 1 ? (n[k] - b[k]) / (n[0] - b[0]) : d, m = (q, w) => q * w <= 0 ? 0 : 2 * q * w / (q + w), m0 = i > 1 ? m(dl, d) : d, m1 = m(d, dr); return (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * h * m1; });
  }
}
/* Punkt k (0 = Kiel, 24 = First) des halben Querschnitts als [z, y]. 0 bis 8 Bodenrundung, 9 bis 12 Seitenwand bis zur Brüstung, 13 bis 17 Fensterband bis zur Dachkante, 18 bis 24 Dach. */
const KW1 = [0.16, 0.4, 0.7, 1], KW2 = [0.25, 0.5, 0.75, 0.95];
function fusPt(f, k) {
  const yb = f[1], wm = f[2], ym = f[3], wb = f[4], yB = f[5], wr = f[6], yr = f[7], yt = f[8];
  if (k <= 8) { const a = k / 8 * PI / 2; return [wm * Math.pow(Math.sin(a), 2 / f[9]), ym - (ym - yb) * Math.pow(Math.cos(a), 2 / f[9])]; }
  if (k <= 12) { const t = KW1[k - 9]; return [lerp(wm, wb, t), lerp(ym, yB, t)]; }
  if (k <= 17) { const t = k === 17 ? 1 : KW2[k - 13]; return [lerp(wb, wr, t) + 0.018 * Math.sin(t * PI) * wm / 0.64, lerp(yB, yr, t)]; }
  const b = (k - 17) / 7 * PI / 2; return [wr * Math.pow(Math.cos(b), 2 / f[10]), yr + (yt - yr) * Math.pow(Math.sin(b), 2 / f[10])];
}
/* Ring aus 48 Punkten an der Stelle x, rechte Seite vom Kiel zum First, dann links zurück */
function fusRing(x, scale) { const f = fusAt(x), r = [], s = scale || 1, yc = (f[1] + f[8]) / 2; for (let j = 0; j < 48; j++) { const p = fusPt(f, j <= 24 ? j : 48 - j); r.push(V(x, yc + (p[1] - yc) * s, (j <= 24 ? 1 : -1) * p[0] * s)); } return r; }
const fusTop = x => fusAt(x)[8], fusBot = x => fusAt(x)[1];
function fusHalf(x, y) { const f = fusAt(x); let a = fusPt(f, 0); for (let k = 1; k <= 24; k++) { const b = fusPt(f, k); if (y <= b[1]) return b[1] > a[1] ? lerp(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1]), 0, 1)) : b[0]; a = b; } return 0; }
const wall = (x, y, s, d) => V(x, y, s * (fusHalf(x, y) - (d == null ? 0.014 : d)));
const cellK = j => j < 24 ? j : 47 - j;
/* Türen: vorn rechts über dem Flügel, hinten links hinter dem Flügel: [Vorderkante, Hinterkante, Seite] */
const DOORS = { front: [0.13, -0.56, 1], rear: [-1.50, -2.24, -1] };

/* ---------- Lackierung und Fenster: eine Zeichnung von der Seite für jede Rumpfseite ---------- */
const TX = { x0: -6.5, x1: 2.2, y0: 0.6, y1: 2.06, w: 4096, h: 688 };
const skinUV = p => [(p.x - TX.x0) / (TX.x1 - TX.x0), (p.y - TX.y0) / (TX.y1 - TX.y0)];
const GLASS = [
  [[[0.665, 1.505], [0.55, 1.47], [0.40, 1.432], [0.225, 1.42], [0.03, 1.755], [-0.015, 1.86], [-0.02, 2.2], [0.665, 2.2]], 0.03],
  [[[0.145, 1.435], [-0.035, 1.755], [-0.10, 1.785], [-0.52, 1.785], [-0.52, 1.44]], 0.05],
  [[[-0.64, 1.45], [-0.64, 1.785], [-1.36, 1.785], [-1.36, 1.45]], 0.06], [[[-1.53, 1.455], [-1.53, 1.78], [-2.20, 1.76], [-2.20, 1.46]], 0.06],
  [[[-2.31, 1.47], [-2.31, 1.752], [-2.43, 1.748], [-2.60, 1.615], [-2.60, 1.475]], 0.05]                    // viertes, kleines Fenster am Gepäckraum (seit der Seneca II)
];
function liveryTex(side) {
  const c = document.createElement('canvas'); c.width = TX.w; c.height = TX.h;
  const g = c.getContext('2d'), k = TX.w / (TX.x1 - TX.x0), Q = p => [(p[0] - TX.x0) * k, (TX.y1 - p[1]) * k];
  const poly = (pts, r) => {
    const P = pts.map(Q), n = P.length, rad = r * k; g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = P[(i + n - 1) % n], b = P[i], d = P[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), ld = Math.hypot(d[0] - b[0], d[1] - b[1]), rr = Math.min(rad, la * 0.45, ld * 0.45);
      const p1 = [b[0] + (a[0] - b[0]) / la * rr, b[1] + (a[1] - b[1]) / la * rr], p2 = [b[0] + (d[0] - b[0]) / ld * rr, b[1] + (d[1] - b[1]) / ld * rr];
      if (i) g.lineTo(p1[0], p1[1]); else g.moveTo(p1[0], p1[1]); g.quadraticCurveTo(b[0], b[1], p2[0], p2[1]);
    }
    g.closePath();
  };
  g.fillStyle = '#f1f3f5'; g.fillRect(0, 0, TX.w, TX.h);
  /* dunkelblauer Bauch, darüber zwei Zierstreifen, die zum Heck hin ansteigen */
  g.fillStyle = '#143a7a'; poly([[2.3, 0.94], [1.6, 0.93], [0.4, 0.90], [-1.6, 0.92], [-3.3, 1.06], [-5.0, 1.31], [-6.6, 1.47], [-6.6, 0.4], [2.3, 0.4]], 0.4); g.fill();
  g.fillStyle = '#1d5fd1'; poly([[2.3, 1.045], [1.6, 1.055], [0.4, 1.045], [-1.6, 1.065], [-3.3, 1.19], [-5.0, 1.42], [-6.6, 1.58], [-6.6, 1.505], [-5.0, 1.345], [-3.3, 1.10], [-1.6, 0.965], [0.4, 0.945], [1.6, 0.975], [2.3, 0.985]], 0.4); g.fill();
  g.fillStyle = '#3ea2ff'; poly([[2.3, 1.08], [1.6, 1.092], [0.4, 1.085], [-1.6, 1.105], [-3.3, 1.225], [-5.0, 1.45], [-6.6, 1.61], [-6.6, 1.59], [-5.0, 1.43], [-3.3, 1.20], [-1.6, 1.078], [0.4, 1.058], [1.6, 1.066], [2.3, 1.055]], 0.4); g.fill();
  g.strokeStyle = 'rgba(52,64,78,.6)'; g.lineWidth = 2; g.lineJoin = 'round';
  const D = side > 0 ? DOORS.front : DOORS.rear; poly([[D[0], 1.075], [D[0], side > 0 ? 1.46 : 1.80], [side > 0 ? -0.05 : D[0], 1.80], [D[1], 1.80], [D[1], 1.075]], 0.06); g.stroke();
  if (side < 0) { poly([[1.72, 1.19], [1.12, 1.27], [1.12, 0.80], [1.72, 0.80]], 0.05); g.stroke(); poly([[-2.28, 1.07], [-2.28, 1.435], [-2.74, 1.435], [-2.74, 1.125]], 0.05); g.stroke(); }          // Gepäckklappen vorn und hinten
  const ln = (a, b) => { const p = Q(a), q = Q(b); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); };
  g.strokeStyle = 'rgba(52,64,78,.28)'; [1.9, 1.0, -2.8, -3.6, -4.5, -5.4].forEach(x => ln([x, 0.6], [x, 2.05]));
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; GLASS.forEach(q => { poly(q[0], q[1]); g.fill(); });
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#20262d'; g.lineWidth = 4; GLASS.forEach(q => { poly(q[0], q[1]); g.stroke(); });
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; t.minFilter = T.LinearFilter; t.generateMipmaps = false;
  const d = g.getImageData(0, 0, TX.w, TX.h).data, mw = TX.w >> 3, mh = TX.h >> 3; t.hole = new Uint8Array(mw * mh);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) t.hole[y * mw + x] = d[((y * 8 + 4) * TX.w + x * 8 + 4) * 4 + 3];
  return t;
}
/* Ist die Stelle uv der Zeichnung ein Fenster? Für das Antippen durch die Scheiben. */
function skinHole(tex, uv) { const w = TX.w >> 3, h = TX.h >> 3; return tex.hole[clamp(Math.floor((1 - uv.y) * h), 0, h - 1) * w + clamp(Math.floor(uv.x * w), 0, w - 1)] < 128; }
const SKIN = [1, -1].map(s => { const m = paint(0xffffff); m.map = liveryTex(s); m.alphaTest = 0.04; return m; });          // rechte und linke Seite
MAT.navy = paint(0x143a7a); SKINS.push(SKIN[0], SKIN[1], MAT.navy);
const sideMat = (i, j) => j < 24 ? 0 : 1;

/* ---------- Rumpf, Türen, Kabinenboden ---------- */
const P_FUS = part('fuselage', 'airframe'), P_DOORS = part('doors', 'airframe'), P_BAGD = part('baggage-doors', 'airframe'), P_FLOOR = part('floor', 'cabin');
P_DOORS.hinges = [];
(function () {
  const xs = []; [[2.15, 2.0, 0.05], [1.9, 0.7, 0.1], [0.665, 0.0, 0.035], [-0.02, -0.6, 0.06], [-0.7, -2.6, 0.1], [-2.8, -6.0, 0.2], [-6.1, -6.42, 0.08]].forEach(q => { for (let x = q[0]; x >= q[1] - 1e-6; x -= q[2]) xs.push(+x.toFixed(3)); });
  Object.keys(DOORS).forEach(k => { xs.push(DOORS[k][0], DOORS[k][1]); }); xs.push(2.12, -6.42); xs.sort((a, b) => b - a);
  const X = xs.filter((x, i) => !i || xs[i - 1] - x > 0.012), rings = X.map(x => fusRing(x));
  const doorAt = (xm, j) => { const s = j < 24 ? 1 : -1, q = cellK(j); if (q < 9 || q > 15) return null; for (const k in DOORS) { const d = DOORS[k]; if (d[2] === s && xm < d[0] && xm > d[1]) return k; } return null; };
  const near = v => X.reduce((a, x) => Math.abs(x - v) < Math.abs(a - v) ? x : a, X[0]);
  Object.keys(DOORS).forEach(k => { DOORS[k][0] = near(DOORS[k][0]); DOORS[k][1] = near(DOORS[k][1]); });
  const m = mesh(loft(rings, { mats: (i, j) => doorAt((X[i] + X[i + 1]) / 2, j) ? -1 : sideMat(i, j), capA: 0, capB: 0, uvf: skinUV }), SKIN); m.userData.keep = true; P_FUS.g.add(m);
  const inner = r => { const c = V(0, 0, 0); r.forEach(p => c.add(p)); c.multiplyScalar(1 / r.length); return r.map(p => p.clone().lerp(c, 0.012)); };
  const gi = X.map((x, i) => i).filter(i => X[i] <= 0.71 && X[i] >= -2.85), gr = gi.map(i => inner(rings[i]));
  const gl = mesh(loft(gr, { mats: (i, j) => { const q = cellK(j), xm = (X[gi[i]] + X[gi[i + 1]]) / 2; return q < 12 || (xm < -0.02 && q > 17) || doorAt(xm, j) ? -1 : 0; } }), [MAT.glass]); gl.userData.keep = true; P_FUS.g.add(gl);
  /* Seit der Seneca III ist die Frontscheibe aus einem Stück: kein Mittelpfosten */
  /* Türen: dieselben Felder als eigene Körper, Scharnier an der Vorderkante */
  Object.keys(DOORS).forEach(k => {
    const d = DOORS[k], s = d[2], dx = X.filter(x => x <= d[0] + 1e-6 && x >= d[1] - 1e-6);
    const rr = dx.map(x => { const f = fusAt(x), r = []; for (let q = 9; q <= 16; q++) { const p = fusPt(f, q); r.push(V(x, p[1], s * p[0])); } return r; });
    const f0 = fusAt(d[0]), a = fusPt(f0, 9), b = fusPt(f0, 14), h = hinge(V(d[0], a[1], s * a[0]), V(d[0], b[1], s * b[0]), V(1, 0, 0));
    const dm = mesh(h.add(loft(rr, { open: true, uvf: skinUV })), SKIN[s > 0 ? 0 : 1]); dm.userData.keep = true; h.pivot.add(dm);
    const c = V((d[0] + d[1]) / 2, 1.4, 0), dg = mesh(h.add(loft(rr.map(r => r.map(q => q.clone().lerp(c, 0.014))), { open: true, mats: (i, j) => j >= 3 ? 0 : -1 })), [MAT.glass]); dg.userData.keep = true; h.pivot.add(dg);
    const dl = mesh(h.add(loft(dx.map(x => [9, 10, 11, 12].map(q => { const f = fusAt(x), c = fusPt(f, q), yc = (f[1] + f[8]) / 2; return V(x, yc + (c[1] - yc) * 0.97, s * c[0] * 0.97); })), { open: true })), MAT.lining); h.pivot.add(dl);
    const hd = mesh(new T.BoxGeometry(0.1, 0.018, 0.02), MAT.chrome, d[1] + 0.12, 1.36, s * (fusHalf(d[1] + 0.12, 1.36) + 0.006)); hd.updateMatrix(); hd.geometry.applyMatrix4(hd.matrix); hd.position.set(0, 0, 0); h.pivot.add(mesh(h.add(hd.geometry), MAT.chrome));
    P_DOORS.g.add(h.g); P_DOORS.hinges.push({ h: h, s: s });
  });
  /* Gepäckklappe im Bug links: Platte über der Haut, oben angeschlagen; Gepäckraum dahinter */
  const bd = [1.72, 1.52, 1.32, 1.12], y = [0.82, 0.92, 1.02, 1.10, 1.17], hb = hinge(V(1.12, 1.18, -fusHalf(1.12, 1.18)), V(1.72, 1.18, -fusHalf(1.72, 1.18)), V(0, -1, 0));
  const bm = mesh(hb.add(loft(bd.map(x => y.map(v => V(x, v, -fusHalf(x, v) - 0.004))), { open: true, uvf: skinUV })), SKIN[1]); bm.userData.keep = true; hb.pivot.add(bm); P_BAGD.g.add(hb.g); P_BAGD.hinge = hb;
  /* Innenverkleidung: Seiten unter den Fenstern, Himmel, Blende unter dem Instrumentenbrett; die Türen tragen ihre eigene */
  const lx = X.filter(x => x <= 0.84 && x >= -2.6), pin = (x, q, s, d) => { const f = fusAt(x), c = fusPt(f, q), yc = (f[1] + f[8]) / 2; return V(x, yc + (c[1] - yc) * (1 - d), s * c[0] * (1 - d)); }, qs = [3, 5, 7, 9, 10, 11, 12], qh = [18, 20, 22, 24];
  [1, -1].forEach(s => { const D = DOORS[s > 0 ? 'front' : 'rear'], m = mesh(loft(lx.map(x => qs.map(q => pin(x, q, s, 0.035))), { open: true, mats: (i, j) => j >= 3 && (lx[i] + lx[i + 1]) / 2 < D[0] && (lx[i] + lx[i + 1]) / 2 > D[1] ? -1 : 0 }), [MAT.lining]); m.userData.keep = true; P_FLOOR.g.add(m); });
  const hx = lx.filter(x => x < -0.02); P_FLOOR.g.add(mesh(loft(hx.map(x => qh.map(q => pin(x, q, 1, 0.03)).concat(qh.slice(0, -1).reverse().map(q => pin(x, q, -1, 0.03)))), { open: true }), MAT.lining));
  P_FLOOR.g.add(box(3.2, 0.025, 1.08, MAT.floor, -0.75, 0.885, 0), box(0.02, 0.9, 1.0, MAT.floor, -2.62, 1.3, 0), box(0.02, 0.62, 0.92, MAT.floor, 0.84, 1.08, 0));
})();

/* ---------- Tragflügel, Klappen, Querruder ---------- */
const P_WINGS = part('wings', 'airframe'), P_SPAR = part('spars', 'airframe'), P_FLAPS = part('flaps', 'ctl'), P_AILS = part('ailerons', 'ctl');
P_FLAPS.hinges = {}; P_AILS.hinges = {};
[1, -1].forEach(s => {
  const seg = (zz, a, b) => mesh(loft(zz.map(z => wingRing(s * z, a, b)), { capA: true, capB: true }), MAT.white);
  P_WINGS.g.add(seg([0.45, 0.60, 0.68], 0, 1), seg([0.68, 0.9, 1.1, 1.3, 1.5, 1.9, WING.flap[1] + 0.02], 0, WING.flap[2]), seg([WING.ail[0] - 0.02, 4.2, WING.ail[1] + 0.02], 0, WING.ail[2]));
  const tip = [[WING.ail[1] + 0.02, 1, 0], [5.70, 0.97, 0.01], [5.80, 0.8, 0.05], [5.88, 0.52, 0.13], [5.925, 0.16, 0.24]].map(q => { const r = wingRing(s * q[0], 0, 1, q[1]); r.forEach(p => { p.x = lerp(p.x, -0.8, q[2]); }); return r; });
  P_WINGS.g.add(mesh(loft(tip.slice(0, 2), { capA: true }), MAT.white), mesh(loft(tip.slice(1), { capB: true }), MAT.blue));                   // blaue Randbögen
  const mov = (p, z0, z1, cut) => { const zi = s * z0, zo = s * z1, A = wingPt(s > 0 ? zi : zo, cut, true, 0), B = wingPt(s > 0 ? zo : zi, cut, true, 0), h = hinge(A, B, V(1, 0, 0)); h.pivot.add(mesh(h.add(loft([wingRing(zi, cut, 1), wingRing(zo, cut, 1)], { capA: true, capB: true })), MAT.surf)); p.g.add(h.g); p.hinges[s] = h; };
  mov(P_FLAPS, WING.flap[0], WING.flap[1], WING.flap[2]); mov(P_AILS, WING.ail[0], WING.ail[1], WING.ail[2]);
  /* Hauptholm und Hinterholm */
  const spar = (xc, th) => P_SPAR.g.add(mesh(loft([0.02, 0.6, 1.5, 3, 5.55].map(z => { const u = wingPt(s * Math.max(z, 0.02), xc, true, 0.92), l = wingPt(s * Math.max(z, 0.02), xc, false, 0.92); return [V(u.x - th, u.y, u.z), V(u.x + th, u.y, u.z), V(l.x + th, l.y, l.z), V(l.x - th, l.y, l.z)]; }), { capA: true, capB: true, solid: true }), MAT.alu));
  spar(0.38, 0.012); spar(0.69, 0.008); for (let i = 0; i < 10; i++) { const z = 2.45 + i * 0.34, r = wingRing(s * z, 0.03, 0.68, 0.9), r2 = wingRing(s * (z + 0.012), 0.03, 0.68, 0.9); P_SPAR.g.add(mesh(loft([r, r2], {}), MAT.alu)); }
});

/* ---------- Triebwerksgondeln: Ringe um die Triebwerksachse. x, halbe Breite, Unterkante, Oberkante ---------- */
const NACT = [[1.20, 0.325, 1.075, 1.385], [1.17, 0.375, 1.035, 1.42], [1.10, 0.42, 0.98, 1.45], [0.98, 0.445, 0.925, 1.475], [0.75, 0.455, 0.865, 1.50], [0.4, 0.46, 0.815, 1.505], [0.02, 0.45, 0.81, 1.49], [-0.3, 0.41, 0.85, 1.455], [-0.65, 0.335, 0.915, 1.395], [-1.0, 0.22, 0.99, 1.32], [-1.3, 0.07, 1.06, 1.225]];
function nacAt(x) { if (x >= NACT[0][0]) return NACT[0]; for (let i = 1; i < NACT.length; i++) if (x >= NACT[i][0]) { const a = NACT[i - 1], b = NACT[i], t = (x - a[0]) / (b[0] - a[0]); return a.map((v, k) => lerp(v, b[k], t)); } return NACT[NACT.length - 1]; }
/* Punkt auf der Gondel: a = Winkel (0 = aussen/rechts, PI/2 = oben), k = Massstab */
function nacPt(x, a, k) { const f = nacAt(x), c = Math.cos(a), s = Math.sin(a), e = 2 / 2.5, yc = 1.22, y = yc + Math.sign(s) * Math.pow(Math.abs(s), e) * (s > 0 ? f[3] - yc : yc - f[2]) * (k || 1); return V(x, y, Math.sign(c) * Math.pow(Math.abs(c), e) * f[1] * (k || 1)); }
const nacRing = (x, k, z0) => { const r = []; for (let j = 0; j < 40; j++) { const p = nacPt(x, j / 40 * TAU, k); p.z += z0 || 0; r.push(p); } return r; };
const COWLIN = { z: 0.205, y: 1.235 - NAC.y, r: 0.082 };          // runde Kühllufteinlässe neben dem Spinner
const P_COWL = part('cowl', 'airframe'), P_NAC = part('nacelles', 'airframe'), P_CFLAP = part('cowl-flaps', 'air');
const cowlFlaps = [];
MAT.cwhite2 = MAT.cwhite;
[-1, 1].forEach(s => {
  const z0 = s * NAC.z, xs = [1.20, 1.185, 1.17, 1.14, 1.10, 1.04, 0.98, 0.85, 0.7, 0.55, 0.4, 0.3, 0.2, 0.1, 0.02], flapCell = (i, j) => xs[i] <= 0.4 && xs[i + 1] >= 0.099 && j >= 27 && j <= 32;
  const stripe = (i, j) => flapCell(i, j) ? -1 : (j >= 22 && j <= 37 ? 1 : 0);
  const cm = mesh(loft(xs.map(x => nacRing(x, 1, z0)), { mats: stripe }), [MAT.cwhite, MAT.cblue]); cm.userData.keep = true; P_COWL.g.add(cm);
  /* Stirnfläche mit zwei runden Kühllufteinlässen, Loch für die Welle und Schlitz für die Ansaugluft */
  const sh = new T.Shape(nacRing(1.20, 1).map(q => new T.Vector2(q.z, q.y))), hole = (cx, cy, rx, ry) => { const p = new T.Path(); p.absellipse(cx, cy, rx, ry, 0, TAU, true, 0); sh.holes.push(p); };
  hole(COWLIN.z, NAC.y + COWLIN.y, COWLIN.r, COWLIN.r); hole(-COWLIN.z, NAC.y + COWLIN.y, COWLIN.r, COWLIN.r); hole(0, NAC.y, 0.09, 0.09);
  const fg = new T.ShapeGeometry(sh, 24); fg.rotateY(-PI / 2); fg.translate(1.20, 0, z0); P_COWL.g.add(mesh(fg, MAT.cwhite));
  [1, -1].forEach(d => P_COWL.g.add(mesh(revolve([[COWLIN.r - 0.004, 1.21], [COWLIN.r + 0.012, 1.21], [COWLIN.r + 0.012, 1.195], [COWLIN.r - 0.004, 1.12]], { axis: 'x', seg: 28 }), MAT.lip, 0, NAC.y + COWLIN.y, z0 + d * COWLIN.z)));
  /* hinterer Teil über und unter dem Flügel */
  const xr = [0.02, -0.1, -0.3, -0.5, -0.65, -0.8, -1.0, -1.15, -1.3]; const nm = mesh(loft(xr.map(x => nacRing(x, 1, z0)), { capB: 0, mats: (i, j) => j >= 22 && j <= 37 ? 1 : 0 }), [MAT.white, MAT.blue]); nm.userData.keep = true; P_NAC.g.add(nm);
  P_NAC.g.add(mesh(loft([nacRing(0.025, 0.985, z0), nacRing(0.017, 0.985, z0)], { capA: true, capB: true }), MAT.firewall));          // Brandschott
  /* Kühlluftklappe unten, vorn angeschlagen */
  const fx = [0.4, 0.3, 0.2, 0.1], pt = (x, j) => { const p = nacPt(x, j / 40 * TAU, 1); p.z += z0; return p; }, h = hinge(V(0.4, pt(0.4, 30).y, z0 - 0.2), V(0.4, pt(0.4, 30).y, z0 + 0.2), V(1, 0, 0));
  h.pivot.add(mesh(h.add(loft(fx.map(x => [27, 28, 29, 30, 31, 32, 33].map(j => pt(x, j))), { open: true })), MAT.surfBlue)); P_CFLAP.g.add(h.g); cowlFlaps.push(h.pivot);
});

/* ---------- Leitwerk: Pendelhöhenruder mit Anti-Servo-Klappe, Seitenflosse mit Ruder ---------- */
const S10 = { m: 0, p: 0, t: 0.10 }, S09 = { m: 0, p: 0, t: 0.09 };
const HT = { z1: 2.07, le: -5.52, c: 0.89, y: 1.44, piv: 0.30, tab: 0.83 };
const P_STAB = part('stabilator', 'ctl'), P_TAB = part('anti-servo-tab', 'ctl'), P_FIN = part('fin', 'airframe'), P_RUD = part('rudder', 'ctl'), P_RTAB = part('rudder-tab', 'ctl');
/* Ring eines symmetrischen Profils: P(xc, seite) liefert den Punkt */
function symRing(P, a, b) {
  const r = [], n = 8; for (let i = 0; i <= n; i++) r.push(P(lerp(b, a, (1 - Math.cos(i / n * PI)) / 2), true));
  if (a > 0) { const u = P(a, true), l = P(a, false), d = u.distanceTo(l) * 0.45; r.push(u.clone().lerp(l, 0.25).add(V(d * 0.7, 0, 0)), u.clone().lerp(l, 0.5).add(V(d, 0, 0)), u.clone().lerp(l, 0.75).add(V(d * 0.7, 0, 0))); }
  for (let i = a > 0 ? 0 : 1; i <= n; i++) r.push(P(lerp(a, b, (1 - Math.cos(i / n * PI)) / 2), false)); return r;
}
const htPt = (z, k) => (xc, up) => V(HT.le - HT.c * xc, HT.y + HT.c * foilY(S10, xc, up) * (k || 1), z);
(function () {
  const xh = HT.le - HT.c * HT.piv, h = hinge(V(xh, HT.y, -HT.z1), V(xh, HT.y, HT.z1), V(1, 0, 0)), xt = HT.le - HT.c * HT.tab, ht = hinge(V(xt, HT.y, -1.9).applyMatrix4(h.inv), V(xt, HT.y, 1.9).applyMatrix4(h.inv), V(1, 0, 0));
  P_STAB.g.add(h.g); P_STAB.hinge = h; const add = g => h.pivot.add(mesh(h.add(g), MAT.surf));
  [1, -1].forEach(s => {
    add(loft([0.02, 1.0, 1.98].map(z => symRing(htPt(s * z), 0, HT.tab)), { capA: true, capB: true }));
    add(loft([[1.98, 1, 0], [2.03, 0.7, 0.02], [2.065, 0.3, 0.06], [2.07, 0.1, 0.1]].map(q => { const r = symRing(htPt(s * q[0], q[1]), 0, 1); r.forEach(p => { p.x = lerp(p.x, xh, q[2]); }); return r; }), { capA: true, capB: true }));
    const tg = loft([s * 0.1, s * 1.96].map(z => symRing(htPt(z), HT.tab + 0.004, 1)), { capA: true, capB: true }); tg.applyMatrix4(h.inv); ht.pivot.add(mesh(ht.add(tg), MAT.surfBlue));
  });
  P_TAB.g.add(ht.g); h.pivot.add(P_TAB.g); P_TAB.hinge = ht;
  /* Seitenleitwerk */
  const VT = { y0: 1.50, y1: 3.02 }, sec = y => { const t = (y - VT.y0) / (VT.y1 - VT.y0), le = lerp(-4.78, -5.62, t); return { le: le, c: le - lerp(-6.57, -6.47, t) }; }, xh2 = y => lerp(-6.10, -6.08, (y - VT.y0) / (VT.y1 - VT.y0)), cut = y => (sec(y).le - xh2(y)) / sec(y).c;
  const P = (y, k) => (xc, up) => { const s = sec(y); return V(s.le - s.c * xc, y, s.c * foilY(S09, xc, up) * (k || 1)); }; P_FIN.pt = P; P_FIN.cut = cut; P_FIN.VT = VT;
  P_FIN.g.add(mesh(loft([1.44, 1.8, 2.2, 2.6, 2.96].map(y => symRing(P(y), 0, cut(y))), { capA: true, capB: true }), MAT.white));
  P_FIN.g.add(mesh(loft([[2.96, 1], [3.0, 0.75], [3.02, 0.25]].map(q => symRing(P(q[0], q[1]), 0, 1)), { capA: true, capB: true }), MAT.blue));
  const hr = hinge(V(xh2(1.56), 1.56, 0), V(xh2(2.95), 2.95, 0), V(1, 0, 0)), rl = (y0, y1, b) => hr.pivot.add(mesh(hr.add(loft([y0, (y0 + y1) / 2, y1].map(y => symRing(P(y), cut(y), typeof b === 'function' ? b(y) : b)), { capA: true, capB: true })), MAT.surf));
  const tb = y => 1 - 0.09 / sec(y).c; rl(1.56, 1.72, 1); rl(1.72, 2.12, tb); rl(2.12, 2.95, 1); P_RUD.g.add(hr.g); P_RUD.hinge = hr;
  const xt2 = y => sec(y).le - sec(y).c * tb(y), hrt = hinge(V(xt2(1.73), 1.73, 0).applyMatrix4(hr.inv), V(xt2(2.11), 2.11, 0).applyMatrix4(hr.inv), V(1, 0, 0)), rg = loft([1.73, 2.11].map(y => symRing(P(y), tb(y), 1)), { capA: true, capB: true }); rg.applyMatrix4(hr.inv); hrt.pivot.add(mesh(hrt.add(rg), MAT.surfBlue)); P_RTAB.g.add(hrt.g); hr.pivot.add(P_RTAB.g); P_RTAB.hinge = hrt;
  const tx = canvasTex(512, 128, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.font = '800 92px Inter, "Segoe UI", system-ui, sans-serif'; x.textBaseline = 'middle'; x.fillStyle = '#0b2350'; x.fillText('ATPL', 8, 68); const a = x.measureText('ATPL').width; x.fillStyle = '#1e8ff0'; x.fillText('Ready', 8 + a, 68); });
  [1, -1].forEach(s => { const m = mesh(new T.PlaneGeometry(0.52, 0.13), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); const c = P(2.3)(0.38, s > 0); m.position.set(c.x + 0.07, c.y, c.z + s * 0.006); m.rotation.y = s > 0 ? 0 : PI; m.raycast = function () {}; m.userData.keep = true; P_FIN.g.add(m); });
})();

/* ---------- Fahrwerk: Haupträder schwenken nach innen in den Flügel, das Bugrad nach vorn in den Bug ---------- */
const WHEEL = { mx: -0.78, mz: 1.69, mr: 0.222, nx: 1.35, nr: 0.205 };
const P_MAIN = part('main-gear', 'gear'), P_BRAKE = part('brakes', 'gear'), P_NOSE = part('nose-gear', 'gear'), P_GDOOR = part('gear-doors', 'gear'), P_WELL = part('wheel-wells', 'gear');
const gearP = { main: [], brake: [], nose: null, steer: null, act: [], doors: [] };
function tyreGeo(R, w, rim) { return revolve([[rim, -w * 0.42], [R * 0.86, -w * 0.5], [R * 0.97, -w * 0.36], [R, -w * 0.17], [R, -w * 0.13], [R * 0.975, -w * 0.125], [R * 0.975, -w * 0.095], [R, -w * 0.09], [R, -w * 0.02], [R * 0.975, -w * 0.015], [R * 0.975, w * 0.015], [R, w * 0.02], [R, w * 0.09], [R * 0.975, w * 0.095], [R * 0.975, w * 0.125], [R, w * 0.13], [R, w * 0.17], [R * 0.97, w * 0.36], [R * 0.86, w * 0.5], [rim, w * 0.42]], { axis: 'z', seg: 32, crease: 50 }); }
function wheel(R, w, rim) { const g = new T.Group(); g.add(mesh(tyreGeo(R, w, rim), MAT.rubber), mesh(revolve([[0, -w * 0.33], [0.03, -w * 0.33], [0.036, -w * 0.25], [rim * 0.62, -w * 0.2], [rim * 0.92, -w * 0.36], [rim * 1.02, -w * 0.4], [rim * 1.02, w * 0.4], [rim * 0.92, w * 0.36], [rim * 0.62, w * 0.2], [0.036, w * 0.25], [0.03, w * 0.33], [0, w * 0.33]], { axis: 'z', seg: 28 }), MAT.rimW)); return g; }
MAT.rimW = M(0xe6e8ea, { roughness: 0.38, metalness: 0.35 });          // Felgen: weiss lackiertes Leichtmetall
const GPIV = { y: 0.985, z: 1.66, nx: 1.06, ny: 0.93 };
[1, -1].forEach(s => {
  const g = new T.Group(), b = new T.Group(); [[g, P_MAIN, gearP.main], [b, P_BRAKE, gearP.brake]].forEach(q => { q[0].position.set(WHEEL.mx, GPIV.y, s * GPIV.z); q[1].g.add(q[0]); q[2].push({ g: q[0], s: s }); });
  const wy = WHEEL.mr - GPIV.y, oz = s * (WHEEL.mz - GPIV.z), leg = s * -0.095;                                     // Rad aussen am Bein
  g.add(rod(V(0, 0, leg - 0), V(0, wy + 0.34, leg), 0.042, MAT.white, 16), rod(V(0, wy + 0.36, leg), V(0, wy + 0.03, leg), 0.030, MAT.chrome, 16), rod(V(-0.16, 0, leg), V(0.16, 0, leg), 0.028, MAT.white, 12), rod(V(0, wy, leg - s * 0.02), V(0, wy, oz + s * 0.05), 0.024, MAT.steel, 12), rod(V(0, wy + 0.06, leg), V(0, wy - 0.02, leg), 0.036, MAT.white, 14));
  const sa = V(0.05, wy + 0.36, leg), sb = V(0.05, wy + 0.05, leg), sm = V(0.15, wy + 0.2, leg); g.add(rod(sa, sm, 0.010, MAT.steel, 8), rod(sm, sb, 0.010, MAT.steel, 8));                       // Schere
  const w = wheel(WHEEL.mr, 0.16, 0.085); w.position.set(0, wy, oz); g.add(w);
  b.add(rod(V(0, wy, oz - s * 0.062), V(0, wy, oz - s * 0.072), 0.115, MAT.steel, 28), box(0.07, 0.075, 0.05, MAT.s_hyd, -0.1, wy + 0.03, oz - s * 0.07));
});
(function () {
  /* Bugfahrwerk: gelenkter Teil dreht um das Bein */
  const g = new T.Group(); g.position.set(GPIV.nx, GPIV.ny, 0); P_NOSE.g.add(g); gearP.nose = g; const wx = WHEEL.nx - GPIV.nx, wy = WHEEL.nr - GPIV.ny, d = V(wx * 0.62, wy, 0).normalize(), at = k => d.clone().multiplyScalar(k), L = V(wx * 0.62, wy, 0).length();
  g.add(rod(V(0, 0, 0), at(L * 0.5), 0.040, MAT.white, 16), rod(V(0, 0, -0.13), V(0, 0, 0.13), 0.022, MAT.white, 12)); const h = hinge(at(0), at(L), V(1, 0, 0)), A = m => { m.updateMatrix(); const q = m.geometry.clone(); q.applyMatrix4(m.matrix); h.pivot.add(mesh(h.add(q), m.material)); };
  A(rod(at(L * 0.45), at(L * 0.72), 0.028, MAT.chrome, 14)); A(rod(at(L * 0.70), at(L * 0.80), 0.036, MAT.white, 14)); [1, -1].forEach(s => { A(rod(at(L * 0.78).add(V(0, 0, s * 0.02)), at(L * 0.84).add(V(0.02, 0, s * 0.085)), 0.017, MAT.white, 10)); A(rod(at(L * 0.84).add(V(0.02, 0, s * 0.085)), V(wx, wy, s * 0.085), 0.017, MAT.white, 10)); }); A(rod(V(wx, wy, -0.09), V(wx, wy, 0.09), 0.012, MAT.steel, 8));
  const w = wheel(WHEEL.nr, 0.135, 0.075); w.children.forEach(m => { const q = m.geometry.clone(); q.translate(wx, wy, 0); h.pivot.add(mesh(h.add(q), m.material)); });
  g.add(h.g); gearP.steer = h.pivot;
  /* Klappen des Bugfahrwerks: zwei Hälften, seitlich angeschlagen */
  const xs = [2.04, 1.85, 1.6, 1.35, 1.12], zz = [0, 0.05, 0.1, 0.15], und = (x, z) => { const f = fusAt(x), a = Math.min(z / f[2], 0.98); return f[3] - (f[3] - f[1]) * Math.pow(1 - Math.pow(a, f[9]), 1 / f[9]); };
  [1, -1].forEach(s => { const hd = hinge(V(1.12, und(1.12, 0.15), s * 0.15), V(2.0, und(2.0, 0.15), s * 0.15), V(0, 0, -s)); hd.pivot.add(mesh(hd.add(loft(xs.map(x => zz.map(z => V(x, und(x, z) - 0.006, s * z))), { open: true })), MAT.navy)); P_GDOOR.g.add(hd.g); gearP.doors.push({ p: hd.pivot, s: s, nose: true }); });
  const pat = xs.map(x => [-0.15, -0.08, 0, 0.08, 0.15].map(z => V(x, und(x, Math.abs(z)) - 0.003, z))); P_WELL.g.add(mesh(loft(pat, { open: true }), MAT.black));
  /* Hauptfahrwerk: Schacht in der Flügelunterseite, Klappe am Bein */
  [1, -1].forEach(s => {
    const lo = (z, x) => { const p = wingPt(s * z, (wingSec(z).x - x) / wingSec(z).c, false, 1); return V(x, p.y - 0.004, s * z); }, c = V(-0.78, 0, 0.92), ring = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; ring.push(lo(c.z + 0.235 * Math.cos(a), c.x + 0.235 * Math.sin(a))); }
    const g2 = new T.BufferGeometry(), pos = []; const m0 = lo(c.z, c.x); ring.forEach((p, i) => { const q = ring[(i + 1) % 28]; pos.push(m0.x, m0.y, m0.z, p.x, p.y, p.z, q.x, q.y, q.z); }); g2.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g2.computeVertexNormals(); const bm = M(0x101214, { side: T.DoubleSide, roughness: 1 }); P_WELL.g.add(mesh(g2, bm));
    P_WELL.g.add(mesh(loft([-0.66, -0.9].map(x => [1.12, 1.3, 1.5, 1.68].map(z => lo(z, x))), { open: true }), bm));
    const dg = new T.Group(); dg.position.set(WHEEL.mx, GPIV.y, s * GPIV.z); { const sh = new T.Shape(), hw = [0.105, 0.115, 0.10, 0.07], yy = [-0.03, -0.2, -0.4, -0.5]; sh.moveTo(-hw[0], yy[0]); for (let i = 1; i < 4; i++) sh.lineTo(-hw[i], yy[i]); sh.quadraticCurveTo(0, -0.535, hw[3], yy[3]); for (let i = 2; i >= 0; i--) sh.lineTo(hw[i], yy[i]); const dgeo = new T.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: false, curveSegments: 8 }); dgeo.translate(0, 0, -0.003); dg.add(mesh(dgeo, MAT.fairD || (MAT.fairD = paint(0xf1f3f5)), 0, 0, s * -0.02)); } P_GDOOR.g.add(dg); gearP.doors.push({ p: dg, s: s });
  });
  SKINS.push(MAT.fairD);
})();
/* Fahrwerksstellung: k = 1 ausgefahren, 0 eingefahren; steer in Grad */
function setGear(k, steer) {
  const u = 1 - k; [gearP.main, gearP.brake].forEach(l => l.forEach(q => { q.g.rotation.x = q.s * u * 86 * D2R; }));
  gearP.nose.rotation.z = u * 71 * D2R; gearP.steer.rotation.z = steer * k * D2R;
  gearP.doors.forEach(q => { if (q.nose) q.p.rotation.z = -q.s * sstep(0, 0.35, k) * 92 * D2R; else q.p.rotation.x = q.s * u * 86 * D2R; });
  if (typeof setActuators === 'function') setActuators(k);
}

/* Quader mit runden Kanten (Sitzpolster): w in x, h in y, d in z, r Kantenradius */
function rbox(w, h, d, r) {
  const g = new T.BoxGeometry(w, h, d, 5, 5, 5), p = g.attributes.position, a = [w / 2 - r, h / 2 - r, d / 2 - r], v = V(0, 0, 0), q = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); q.set(clamp(v.x, -a[0], a[0]), clamp(v.y, -a[1], a[1]), clamp(v.z, -a[2], a[2])); v.sub(q); if (v.lengthSq() > 1e-12) v.setLength(r); p.setXYZ(i, q.x + v.x, q.y + v.y, q.z + v.z); }
  g.computeVertexNormals(); return g;
}
MAT.seat = M(0xb7a58a, { roughness: 0.62 }); MAT.seat2 = M(0x9a8a70, { roughness: 0.7 });          // helles Leder wie in der Seneca V ab Werk
/* ---------- Kabine: Sitze, Instrumentenbrett, Steuerhörner, Pedale, Bedienhebel, Schalter an der Decke ---------- */
const PANEL = { x: 0.43, y: 1.33, w: 1.14, h: 0.456, cv: document.createElement('canvas') };
PANEL.cv.width = 1600; PANEL.cv.height = 640; PANEL.tex = new T.CanvasTexture(PANEL.cv); PANEL.tex.encoding = T.sRGBEncoding; PANEL.tex.anisotropy = 8;
const P_PANEL = part('panel', 'cabin'), P_YOKE = part('yokes', 'ctl'), P_PEDAL = part('pedals', 'ctl'), P_SEAT = part('seats', 'cabin'), P_QUAD = part('engine-controls', 'cabin'), P_OVER = part('overhead-panel', 'cabin'), P_FSEL = part('fuel-selectors', 'fuel');
const yokes = [], pedals = [], levers = { thr: [], prop: [], mix: [] }, knob = {}, overSw = {};
(function () {
  const ys = []; for (let i = 0; i <= 14; i++) ys.push(PANEL.y - PANEL.h / 2 + PANEL.h * i / 14);
  const hw = y => Math.min(PANEL.w / 2, fusHalf(PANEL.x + 0.03, y) - 0.035), sh = new T.Shape(ys.map(y => new T.Vector2(hw(y), y - PANEL.y)).concat(ys.slice().reverse().map(y => new T.Vector2(-hw(y), y - PANEL.y)))), sg = new T.ShapeGeometry(sh), su = sg.attributes.uv, sp0 = sg.attributes.position; for (let i = 0; i < su.count; i++) su.setXY(i, sp0.getX(i) / PANEL.w + 0.5, sp0.getY(i) / PANEL.h + 0.5);          // das Brett folgt der Rumpfwand
  const pm = mesh(sg, new T.MeshBasicMaterial({ map: PANEL.tex, toneMapped: false }), PANEL.x - 0.001, PANEL.y, 0); pm.rotation.y = -PI / 2; pm.userData.keep = true; P_PANEL.g.add(pm, mesh(loft([0, 0.03].map(d => ys.map(y => V(PANEL.x + d, y, hw(y))).concat(ys.slice().reverse().map(y => V(PANEL.x + d, y, -hw(y))))), { capA: true, capB: true }), MAT.panel));
  P_PANEL.g.add(mesh(loft([[PANEL.x + 0.02, PANEL.y - PANEL.h / 2 + 0.01], [PANEL.x + 0.10, 1.03]].map(q => [V(q[0], q[1], 0.54), V(q[0], q[1], -0.54)]), { open: true }), MAT.panel));
  P_PANEL.g.add(mesh(loft([0.33, 0.45, 0.55, 0.64].map(x => { const yt = Math.min(1.585, fusTop(x) - 0.03) - (x > 0.5 ? (x - 0.5) * 0.35 : 0), w = Math.min(0.56, fusHalf(x, yt) - 0.02); return [V(x, yt, w), V(x, yt, -w), V(x, yt - 0.03, -w), V(x, yt - 0.03, w)]; }), { capA: true, capB: true }), MAT.black));
  [-1, 1].forEach(s => {
    const g = new T.Group(), z = s * 0.29; g.add(rod(V(0.24, 0, 0), V(-0.02, 0, 0), 0.013, MAT.chrome, 10));
    const u = new T.Group(); u.position.x = -0.03; u.add(box(0.026, 0.04, 0.22, MAT.black, 0, 0, 0)); [1, -1].forEach(d => { const q = box(0.03, 0.13, 0.034, MAT.black, 0, 0.05, d * 0.115); q.rotation.x = d * 0.18; u.add(q); }); g.add(u); g.position.set(PANEL.x - 0.17, 1.235, z); P_YOKE.g.add(g); yokes.push({ g: g, u: u, x0: g.position.x });
    [-0.09, 0.09].forEach((dz, k) => { const p = new T.Group(); p.add(box(0.012, 0.13, 0.085, MAT.dark, 0, 0.065, 0), rod(V(0, 0, 0), V(0.09, -0.01, 0), 0.008, MAT.steel, 6)); p.position.set(0.68, 0.93, z + dz); p.rotation.z = -0.35; P_PEDAL.g.add(p); pedals.push({ g: p, side: k ? 1 : -1, x0: 0.68 }); });
    /* Sitze: vorn bei 85,5 in, Mitte bei 118,1 in, hinten bei 155,7 in hinter dem Bezugsdatum; die mittleren schauen nach hinten (Klubbestuhlung) */
    const seat = (x, w, dir) => {
      const zz = s * 0.29, put = (g, mat, px, py, rz) => { const m = mesh(g, mat, x + dir * px, py, zz); m.rotation.z = dir * rz; if (dir < 0) m.rotation.y = PI, m.rotation.z = rz; P_SEAT.g.add(m); return m; };
      put(rbox(0.47, 0.12, w, 0.05), MAT.seat, 0.0, 1.075, 0.06); put(rbox(0.36, 0.03, w * 0.62, 0.014), MAT.seat2, 0.01, 1.136, 0.06);                 // Sitzkissen mit Mittelbahn
      put(rbox(0.11, 0.56, w, 0.05), MAT.seat, -0.255, 1.37, 0.16); put(rbox(0.03, 0.40, w * 0.62, 0.014), MAT.seat2, -0.205, 1.375, 0.16);              // Lehne
      put(rbox(0.075, 0.17, w * 0.52, 0.035), MAT.seat, -0.315, 1.715, 0.10); [1, -1].forEach(d => put(rbox(0.012, 0.09, 0.012, 0.005), MAT.chrome, -0.305, 1.63, 0.10).position.z += d * 0.07);
      put(rbox(0.34, 0.1, w * 0.7, 0.02), MAT.dark, 0, 0.96, 0); if (x > -0.5) [1, -1].forEach(d => P_SEAT.g.add(box(0.5, 0.012, 0.02, MAT.alu, x, 0.905, zz + d * w * 0.3)));      // Sockel, vorn auf Schienen
    };
    seat(-0.18, 0.46, 1); seat(-1.0, 0.44, -1); seat(-1.92, 0.46, 1);
  });
  /* Hebelblock in der Mitte: Gas, Propeller, Gemisch, je links und rechts */
  P_QUAD.g.add(box(0.16, 0.10, 0.34, MAT.black, 0.33, 1.13, 0), box(0.12, 0.25, 0.22, MAT.panel, 0.36, 0.97, 0));
  const kn = { thr: [-0.13, MAT.black], prop: [-0.02, M(0x2456c8, { roughness: 0.45 })], mix: [0.09, MAT.red] };
  Object.keys(kn).forEach(k => [0, 1].forEach(i => { const p = new T.Group(); p.position.set(0.33, 1.12, kn[k][0] + i * 0.042); p.add(rod(V(0, 0, 0), V(0, 0.13, 0), 0.006, MAT.chrome, 8), k === 'thr' ? rod(V(0, 0.13, -0.017), V(0, 0.13, 0.017), 0.017, kn[k][1], 14) : k === 'prop' ? box(0.035, 0.03, 0.03, kn[k][1], 0, 0.135, 0) : ball(0.019, kn[k][1], 0, 0.135, 0, 12)); P_QUAD.g.add(p); levers[k].push(p); }));
  /* Fahrwerkshebel mit Rad, Notausfahrknopf, Klappenhebel, Trimmrad */
  const gl = new T.Group(); gl.position.set(PANEL.x - 0.005, 1.20, -0.13); gl.add(rod(V(0, 0, 0), V(-0.07, 0, 0), 0.005, MAT.chrome, 8), rod(V(-0.078, 0, -0.008), V(-0.078, 0, 0.008), 0.021, MAT.white, 18)); P_QUAD.g.add(gl); knob.gear = gl;
  const ge = new T.Group(); ge.position.set(PANEL.x - 0.005, 1.135, -0.20); ge.add(rod(V(0.02, 0, 0), V(-0.03, 0, 0), 0.005, MAT.chrome, 8), rod(V(-0.03, 0, 0), V(-0.045, 0, 0), 0.016, MAT.red, 14)); P_QUAD.g.add(ge); knob.emer = ge;
  const fl = new T.Group(); fl.position.set(PANEL.x - 0.005, 1.20, 0.17); fl.add(rod(V(0, 0, 0), V(-0.06, 0, 0), 0.005, MAT.chrome, 8), box(0.02, 0.012, 0.045, MAT.white, -0.065, 0, 0)); P_QUAD.g.add(fl); knob.flap = fl;
  const tw = new T.Group(); tw.position.set(-0.05, 0.95, 0); tw.add(rod(V(0, 0, -0.012), V(0, 0, 0.012), 0.085, MAT.black, 28), box(0.02, 0.165, 0.026, MAT.white, 0, 0, 0)); P_QUAD.g.add(tw); knob.trim = tw;
  /* Kraftstoffwahl zwischen den Vordersitzen: ON, OFF, X-FEED je Motor */
  P_FSEL.g.add(box(0.2, 0.05, 0.17, MAT.panel, 0.12, 0.92, 0)); knob.sel = [-0.04, 0.04].map(z => { const p = new T.Group(); p.position.set(0.12, 0.945, z); p.add(rod(V(0, 0, 0), V(0, 0.07, 0), 0.007, MAT.chrome, 8), ball(0.017, z < 0 ? MAT.s_fuel : MAT.s_fuel, 0, 0.075, 0, 12)); P_FSEL.g.add(p); return p; });
  /* Schalterleiste über der Frontscheibe: Batterie, Generatoren, Zündung, Anlasser, Lichter */
  const oy = fusTop(-0.10) - 0.075; const plate = box(0.15, 0.03, 0.50, MAT.panel, -0.10, oy, 0); plate.rotation.z = 0.35; P_OVER.g.add(plate);
  for (let i = 0; i < 12; i++) { const p = new T.Group(); p.position.set(-0.10, oy - 0.018, -0.205 + i * 0.0373); p.add(box(0.034, 0.016, 0.017, i < 6 ? MAT.red : MAT.alu, 0, 0, 0)); P_OVER.g.add(p); overSw[i] = p; }
})();
/* Stellung der Türen, Ruder und Klappen; Winkel in Grad */
function setSurfaces(c) {
  [1, -1].forEach(s => {
    const f = P_FLAPS.hinges[s].pivot, d = c.flap || 0; f.rotation.z = d * D2R; f.position.set(-0.12 * Math.pow(d / 40, 0.7), -0.05 * d / 40, 0);
    P_AILS.hinges[s].pivot.rotation.z = (s > 0 ? (c.roll > 0 ? -30 : -15) : (c.roll > 0 ? 15 : 30)) * c.roll * D2R;
  });
  P_DOORS.hinges.forEach(q => { q.h.pivot.rotation.z = (c.doors || 0) * 74 * D2R * q.s; }); P_BAGD.hinge.pivot.rotation.z = -(c.doors || 0) * 82 * D2R;
  const el = c.pitch > 0 ? 12.5 * c.pitch : 7.5 * c.pitch; P_STAB.hinge.pivot.rotation.z = -el * D2R; P_TAB.hinge.pivot.rotation.z = (-el * 1.3 + 6 * c.trim) * D2R;                    // die Klappe schlägt mit dem Ruder aus, nur weiter
  P_RUD.hinge.pivot.rotation.z = 28 * c.yaw * D2R; P_RTAB.hinge.pivot.rotation.z = -9 * (c.rtrim || 0) * D2R;
  setGear(c.gear, 21 * c.yaw * (c.onGround ? 1 : 0));
  yokes.forEach(y => { y.g.position.x = y.x0 - 0.08 * c.pitch; y.u.rotation.x = c.roll * 1.2; }); pedals.forEach(p => { p.g.position.x = p.x0 + 0.06 * c.yaw * p.side; p.g.rotation.z = -0.35 - (c.brake ? 0.28 : 0); });
  knob.trim.rotation.z = c.trim * 2.2; knob.gear.rotation.z = c.gearSel === 'UP' ? -0.5 : 0.5; knob.emer.position.x = PANEL.x - 0.005 - (c.emer ? 0.05 : 0); knob.flap.rotation.z = lerp(-0.5, 0.6, (c.flapTo || 0) / 40);
}
