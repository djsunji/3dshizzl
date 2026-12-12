/* Cessna 172, Teil 10: Zelle. Rumpf mit Fenstern und Türen, Motorhaube, Flügel mit Klappen und Querrudern, Streben, Leitwerk, Fahrwerk mit Verkleidungen,
   Propeller, Kabine. Ursprung: Brandschott (x = 0) auf Höhe der Kurbelwellenachse (y = 0), Flugzeugmitte z = 0.
   Die Umrisse stammen von einem Foto einer 172S im Flug: Rumpfkontur, Fenster, Leitwerk und Fahrwerk sind mit der Kamera des Fotos zurückgerechnet.
   Spannweite, Länge, Türmasse, Spur und Radstand nach den veröffentlichten Angaben. */

/* ---------- Flügelprofil und Flügelgeometrie (steht vor dem Rumpf, weil das Kabinendach dem Flügelmittelstück folgt) ---------- */
const WING = { root: 0.497, brk: 2.55, tip: 5.30, flap: [0.60, 2.55, 0.70], ail: [2.55, 5.22, 0.76], c0: 1.63, c1: 1.13, xLE: -0.65, yLE: 0.705, dih: 1.73 * D2R };
function wingSec(z) {
  const a = Math.abs(z), t = clamp((a - WING.brk) / (WING.tip - WING.brk), 0, 1.1);
  return { c: WING.c0 - (WING.c0 - WING.c1) * t, x: WING.xLE - 0.04 * t, y: WING.yLE + (a - WING.root) * Math.tan(WING.dih), inc: (1.5 - 3 * (a - 0.5) / 4.8) * D2R };
}
const N24 = { m: 0.02, p: 0.4, t: 0.12 };
function foilY(f, x, up) {
  const yt = 5 * f.t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x);
  const yc = f.m ? (x < f.p ? f.m / (f.p * f.p) * (2 * f.p * x - x * x) : f.m / ((1 - f.p) * (1 - f.p)) * (1 - 2 * f.p + 2 * f.p * x - x * x)) : 0;
  return yc + (up ? yt : -yt);
}
/* Punkt auf dem Flügel: Spannweitenlage z (mit Vorzeichen), Tiefe xc (0 Nase bis 1 Hinterkante), up oben oder unten, k Dickenfaktor */
function wingPt(z, xc, up, k, off) {
  const s = wingSec(z), yc = foilY(N24, xc, up) * (k == null ? 1 : k) + (off || 0) / s.c, ci = Math.cos(s.inc), si = Math.sin(s.inc);
  return V(s.x - s.c * (xc * ci + yc * si), s.y + s.c * (-xc * si + yc * ci), z);
}
/* Ring um den Profilabschnitt [a, b]; bei a > 0 mit runder Nase davor */
function wingRing(z, a, b, k) {
  const r = [], n = 9;
  for (let i = 0; i <= n; i++) r.push(wingPt(z, lerp(b, a, (1 - Math.cos(i / n * PI)) / 2), true, k));
  if (a > 0) { const u = wingPt(z, a, true, k), l = wingPt(z, a, false, k), f = wingPt(z, a - 0.02, true, k).sub(u).normalize().multiplyScalar(u.distanceTo(l) * 0.45); for (let i = 0; i < 3; i++) r.push(u.clone().lerp(l, (i + 1) / 4).addScaledVector(f, i === 1 ? 1 : 0.72)); }
  for (let i = a > 0 ? 0 : 1; i <= n; i++) r.push(wingPt(z, lerp(a, b, (1 - Math.cos(i / n * PI)) / 2), false, k));
  return r;
}

/* ---------- Rumpfquerschnitt ---------- */
/* Stützstellen: x, Kiel, grösste halbe Breite und ihre Höhe (Kimm), halbe Breite und Höhe der Brüstung, halbe Breite und Höhe der Dachkante, First,
   Rundung unten, Rundung oben (2 = Ellipse, grösser = kantiger). Dazwischen wird gerade interpoliert. */
const FUS = [
  [0.955, -0.3, 0.385, -0.06, 0.385, 0.055, 0.335, 0.125, 0.205, 2.8, 2.6], [0.9, -0.348, 0.425, -0.08, 0.425, 0.065, 0.37, 0.14, 0.218, 2.9, 2.6],
  [0.83, -0.392, 0.437, -0.099, 0.437, 0.074, 0.382, 0.152, 0.232, 2.947, 2.553], [0.75, -0.432, 0.45, -0.12, 0.45, 0.085, 0.395, 0.165, 0.247, 3, 2.5],
  [0.65, -0.49, 0.46, -0.148, 0.46, 0.093, 0.405, 0.179, 0.264, 3, 2.5], [0.55, -0.546, 0.47, -0.176, 0.47, 0.101, 0.415, 0.193, 0.281, 3, 2.5],
  [0.45, -0.59, 0.478, -0.206, 0.478, 0.108, 0.423, 0.207, 0.298, 2.98, 2.48], [0.35, -0.618, 0.484, -0.238, 0.484, 0.114, 0.429, 0.221, 0.315, 2.94, 2.44],
  [0.25, -0.634, 0.49, -0.27, 0.49, 0.12, 0.435, 0.235, 0.332, 2.9, 2.4], [0.1, -0.645, 0.496, -0.312, 0.496, 0.129, 0.441, 0.253, 0.355, 2.84, 2.4],
  [0.0, -0.651, 0.5, -0.34, 0.5, 0.135, 0.445, 0.265, 0.37, 2.8, 2.4], [-0.27, -0.66, 0.515, -0.43, 0.518, 0.19, 0.455, 0.3, 0.405, 2.6, 2.3],
  [-0.34, -0.662, 0.52, -0.45, 0.523, 0.2, 0.445, 0.335, 0.458, 2.5, 2.2], [-0.42, -0.665, 0.525, -0.47, 0.527, 0.205, 0.45, 0.385, 0.525, 2.45, 2.2],
  [-0.5, -0.667, 0.53, -0.49, 0.531, 0.21, 0.46, 0.44, 0.59, 2.4, 2.4], [-0.58, -0.668, 0.533, -0.5, 0.534, 0.21, 0.475, 0.53, 0.655, 2.35, 3],
  [-0.63, -0.668, 0.535, -0.5, 0.535, 0.21, 0.49, 0.64, 0.7, 2.3, 5], [-0.65, -0.668, 0.535, -0.5, 0.535, 0.21, 0.497, 0.705, 0.709, 2.3, 8],
  [-1, -0.655, 0.535, -0.5, 0.535, 0.21, 0.497, 0.63, 0.8, 2.3, 8], [-1.3, -0.645, 0.535, -0.5, 0.535, 0.21, 0.497, 0.63, 0.8, 2.3, 8],
  [-1.69, -0.615, 0.535, -0.5, 0.535, 0.21, 0.497, 0.64, 0.76, 2.3, 8], [-2, -0.572, 0.525, -0.455, 0.525, 0.21, 0.497, 0.65, 0.71, 2.3, 8],
  [-2.28, -0.528, 0.505, -0.39, 0.505, 0.215, 0.497, 0.662, 0.666, 2.3, 8], [-2.36, -0.514, 0.497, -0.37, 0.497, 0.22, 0.47, 0.56, 0.64, 2.3, 3.5],
  [-2.5, -0.49, 0.48, -0.34, 0.48, 0.225, 0.435, 0.475, 0.6, 2.3, 2.6], [-2.7, -0.462, 0.46, -0.3, 0.46, 0.23, 0.4, 0.405, 0.535, 2.3, 2.4],
  [-2.85, -0.438, 0.447, -0.27, 0.447, 0.23, 0.375, 0.365, 0.468, 2.3, 2.3], [-2.985, -0.42, 0.435, -0.25, 0.435, 0.225, 0.36, 0.335, 0.434, 2.3, 2.3],
  [-3.25, -0.375, 0.396, -0.174, 0.396, 0.235, 0.326, 0.353, 0.424, 2.343, 2.3], [-3.6, -0.33, 0.345, -0.074, 0.345, 0.248, 0.28, 0.376, 0.472, 2.4, 2.3],
  [-4.35, -0.225, 0.24, 0.072, 0.24, 0.324, 0.19, 0.458, 0.581, 2.4, 2.3], [-4.75, -0.176, 0.19, 0.134, 0.19, 0.372, 0.15, 0.507, 0.638, 2.4, 2.3],
  [-5.1, -0.13, 0.15, 0.183, 0.15, 0.414, 0.115, 0.549, 0.668, 2.4, 2.3], [-5.45, -0.077, 0.115, 0.234, 0.115, 0.451, 0.085, 0.583, 0.7, 2.4, 2.3],
  [-5.7, -0.038, 0.088, 0.255, 0.088, 0.437, 0.062, 0.555, 0.66, 2.4, 2.3], [-5.85, -0.02, 0.07, 0.24, 0.07, 0.4, 0.05, 0.507, 0.6, 2.4, 2.3],
  [-6, -0.005, 0.05, 0.207, 0.05, 0.338, 0.035, 0.424, 0.5, 2.4, 2.3], [-6.06, 0.005, 0.043, 0.19, 0.043, 0.3, 0.03, 0.385, 0.45, 2.4, 2.3],
  [-6.15, 0.03, 0.03, 0.14, 0.03, 0.21, 0.02, 0.26, 0.3, 2.4, 2.3], [-6.27, 0.07, 0.012, 0.086, 0.012, 0.096, 0.008, 0.104, 0.11, 2.4, 2.3]
];
const ROOF = [WING.xLE, WING.xLE - WING.c0];            // hier ist das Kabinendach das Mittelstück des Flügels
function fusAt(x) {
  let f = FUS[FUS.length - 1];
  if (x >= FUS[0][0]) f = FUS[0]; else for (let i = 1; i < FUS.length; i++) if (x >= FUS[i][0]) { const a = FUS[i - 1], b = FUS[i], t = (x - a[0]) / (b[0] - a[0]); f = a.map((v, k) => lerp(v, b[k], t)); break; }
  f = f.slice();
  if (x <= ROOF[0] + 1e-6 && x >= ROOF[1] - 1e-6) { const xc = clamp((ROOF[0] - x) / WING.c0, 0, 1), up = wingPt(WING.root, xc, true).y, lo = wingPt(WING.root, xc, false).y; f[8] = up + 0.004; f[7] = Math.min(lo, up); f[6] = WING.root; f[10] = 8; }
  return f;
}
/* Punkt k (0 = Kiel, 24 = First) des halben Querschnitts als [z, y]. 0 bis 8 Bodenrundung bis zur Kimm, 9 bis 12 Seitenwand bis zur Brüstung,
   13 bis 17 Fensterband bis zur Dachkante, 18 bis 24 Dachrundung. In der Kabine liegen Punkt 9 auf der Türunterkante und Punkt 16 auf der Türoberkante. */
const KW1 = [0.113, 0.4, 0.7, 1], KW2 = [0.29, 0.585, 0.83, 0.951];
function fusPt(f, k) {
  const yb = f[1], wm = f[2], ym = f[3], wb = f[4], yB = f[5], wr = f[6], yr = f[7], yt = f[8];
  if (k <= 8) { const a = k / 8 * PI / 2; return [wm * Math.pow(Math.sin(a), 2 / f[9]), ym - (ym - yb) * Math.pow(Math.cos(a), 2 / f[9])]; }
  if (k <= 12) { const t = KW1[k - 9]; return [lerp(wm, wb, t), lerp(ym, yB, t)]; }
  if (k <= 17) { const r0 = Math.min(yr, yB + 0.41), y = k === 17 ? yr : Math.min(yB + KW2[k - 13] * (r0 - yB), yr); return [lerp(wb, wr, yr > yB ? (y - yB) / (yr - yB) : 1), y]; }
  const b = (k - 17) / 7 * PI / 2; return [wr * Math.pow(Math.cos(b), 2 / f[10]), yr + (yt - yr) * Math.pow(Math.sin(b), 2 / f[10])];
}
/* Ring aus 48 Punkten an der Stelle x, rechte Seite vom Kiel zum First, dann links zurück; scale verkleinert ihn um seine Mitte */
function fusRing(x, scale) {
  const f = fusAt(x), r = [], s = scale || 1, yc = (f[1] + f[8]) / 2;
  for (let j = 0; j < 48; j++) { const p = fusPt(f, j <= 24 ? j : 48 - j); r.push(V(x, yc + (p[1] - yc) * s, (j <= 24 ? 1 : -1) * p[0] * s)); }
  return r;
}
const fusTop = x => fusAt(x)[8], fusBot = x => fusAt(x)[1];
/* halbe Breite des Rumpfs an der Stelle x in der Höhe y */
function fusHalf(x, y) { const f = fusAt(x); let a = fusPt(f, 0); for (let k = 1; k <= 24; k++) { const b = fusPt(f, k); if (y <= b[1]) return b[1] > a[1] ? lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])) : b[0]; a = b; } return 0; }
/* Höhe der Rumpfunterseite an der Stelle x im Abstand z von der Mitte */
function fusUnder(x, z) { const f = fusAt(x), a = Math.min(Math.abs(z) / f[2], 1); return f[3] - (f[3] - f[1]) * Math.pow(1 - Math.pow(a, f[9]), 1 / f[9]); }
/* Punkt innen an der Rumpfwand: Seite s, Abstand d von der Haut */
const wall = (x, y, s, d) => V(x, y, s * (fusHalf(x, y) - (d == null ? 0.014 : d)));
const cellK = j => j < 24 ? j : 47 - j;      // Feld der halben Seite zu Feld j des Rings
const DOOR = [-1.69, -0.725, -0.84];        // Tür: Hinterkante, Vorderkante unter der Brüstung, Vorderkante darüber (der Pfosten lehnt sich nach hinten)
/* Türpfosten für Leitungen und Seile: vorn zwischen Frontscheibe und Tür (lehnt sich nach hinten), hinten zwischen Tür und Seitenfenster */
const POSTF = y => y > 0.2 ? lerp(-0.722, -0.826, clamp((y - 0.22) / 0.38, 0, 1)) : -0.705, POSTR = -1.728;
const postF = (y, s, d) => wall(POSTF(y), y, s, d), postR = (y, s, d) => wall(POSTR, y, s, d);

/* ---------- Lackierung und Fenster: eine Zeichnung von der Seite, die auf Rumpf, Türen und Haube gelegt wird ---------- */
const TX = { x0: -6.4, x1: 1.0, y0: -0.8, y1: 1.05, w: 2048, h: 512 };
const skinUV = p => [(p.x - TX.x0) / (TX.x1 - TX.x0), (p.y - TX.y0) / (TX.y1 - TX.y0)];
/* Fensterflächen von der Seite gesehen, [Punkte, Eckradius]. Frontscheibe und Heckfenster reichen bis über den First: dort ist alles oberhalb der Unterkante Glas. */
const GLASS = [
  [[[-0.27, 0.412], [-0.34, 0.345], [-0.49, 0.287], [-0.705, 0.24], [-0.815, 0.60], [-0.76, 0.64], [-0.655, 0.695], [-0.655, 1.04], [-0.27, 1.04]], 0.03],
  [[[-0.875, 0.215], [-0.90, 0.55], [-1.66, 0.55], [-1.655, 0.215]], 0.045],
  [[[-1.765, 0.215], [-1.77, 0.52], [-2.13, 0.515], [-2.455, 0.30], [-2.44, 0.258], [-2.12, 0.225]], 0.04],
  [[[-2.335, 1.04], [-2.335, 0.63], [-2.40, 0.565], [-2.62, 0.38], [-2.82, 0.372], [-2.985, 0.438], [-2.985, 1.04]], 0.03]
];
function liveryTex(side) {
  const c = document.createElement('canvas'); c.width = TX.w; c.height = TX.h;
  const g = c.getContext('2d'), k = TX.w / (TX.x1 - TX.x0), Q = p => [(p[0] - TX.x0) * k, (TX.y1 - p[1]) * k];
  const poly = (pts, r) => {                                  // geschlossener Linienzug mit runden Ecken
    const P = pts.map(Q), n = P.length, rad = r * k; g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = P[(i + n - 1) % n], b = P[i], d = P[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), ld = Math.hypot(d[0] - b[0], d[1] - b[1]), rr = Math.min(rad, la * 0.45, ld * 0.45);
      const p1 = [b[0] + (a[0] - b[0]) / la * rr, b[1] + (a[1] - b[1]) / la * rr], p2 = [b[0] + (d[0] - b[0]) / ld * rr, b[1] + (d[1] - b[1]) / ld * rr];
      if (i) g.lineTo(p1[0], p1[1]); else g.moveTo(p1[0], p1[1]); g.quadraticCurveTo(b[0], b[1], p2[0], p2[1]);
    }
    g.closePath();
  };
  g.fillStyle = '#f1f3f5'; g.fillRect(0, 0, TX.w, TX.h);
  /* Zierstreifen: vom Bug unter den Fenstern durch, am Heck nach oben geschwungen */
  g.fillStyle = '#1d5fd1'; poly([[0.88, -0.055], [0.3, -0.02], [-0.9, 0.03], [-2.2, 0.04], [-3.3, 0.09], [-4.5, 0.235], [-5.6, 0.415], [-6.15, 0.50], [-6.15, 0.43], [-5.6, 0.33], [-4.5, 0.125], [-3.3, -0.03], [-2.2, -0.085], [-0.9, -0.10], [0.3, -0.115], [0.7, -0.10]], 0.6); g.fill();
  g.fillStyle = '#3ea2ff'; poly([[0.62, -0.135], [0.3, -0.148], [-0.9, -0.133], [-2.2, -0.118], [-3.3, -0.063], [-4.5, 0.092], [-5.6, 0.297], [-6.15, 0.397], [-6.15, 0.37], [-5.6, 0.27], [-4.5, 0.064], [-3.3, -0.091], [-2.2, -0.146], [-0.9, -0.161], [0.3, -0.176], [0.5, -0.17]], 0.6); g.fill();
  /* Fugen: Tür, Trennfuge und Hinterkante der Haube, Gepäcktür (nur links) */
  g.strokeStyle = 'rgba(52,64,78,.55)'; g.lineWidth = 1.6; g.lineJoin = 'round';
  poly([[DOOR[1], -0.42], [DOOR[1], 0.21], [-0.835, 0.60], [DOOR[0], 0.60], [DOOR[0], -0.42]], 0.07); g.stroke();
  const ln = (a, b) => { const p = Q(a), q = Q(b); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); };
  ln([0.9, -0.02], [0.0, -0.025]); ln([0.0, -0.6], [0.0, 0.4]);
  if (side < 0) { poly([[-2.33, 0.19], [-2.69, 0.19], [-2.69, -0.40], [-2.33, -0.40]], 0.03); g.stroke(); }
  /* Fenster ausstanzen, danach die Dichtung als dunkler Rand */
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; GLASS.forEach(q => { poly(q[0], q[1]); g.fill(); });
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#20262d'; g.lineWidth = 2.2; GLASS.forEach(q => { poly(q[0], q[1]); g.stroke(); });
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; t.minFilter = T.LinearFilter; t.generateMipmaps = false;
  /* Fenstermaske für das Antippen: einmal auslesen, ein Wert je 4 × 4 Bildpunkte */
  const d = g.getImageData(0, 0, TX.w, TX.h).data, mw = TX.w >> 2, mh = TX.h >> 2; t.hole = new Uint8Array(mw * mh);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) t.hole[y * mw + x] = d[((y * 4 + 2) * TX.w + x * 4 + 2) * 4 + 3];
  return t;
}
/* Ist die Stelle uv der Zeichnung ein Fenster? Für das Antippen durch die Scheiben. */
function skinHole(tex, uv) { const w = TX.w >> 2, h = TX.h >> 2; return tex.hole[clamp(Math.floor((1 - uv.y) * h), 0, h - 1) * w + clamp(Math.floor(uv.x * w), 0, w - 1)] < 128; }
const SKIN = [1, -1].map(s => { const m = paint(0xffffff); m.map = liveryTex(s); m.alphaTest = 0.04; return m; });          // rechte und linke Seite
const CSKIN = SKIN.map(m => m.clone());                                                                                // Motorhaube: eigene Kopien für «See-through»
SKINS.push(SKIN[0], SKIN[1]); COWLS.push(CSKIN[0], CSKIN[1]);
const sideMat = (i, j) => j < 24 ? 0 : 1;

/* ---------- Rumpf, Türen, Motorhaube ---------- */
const P_FUS = part('fuselage', 'airframe');
(function () {
  const xs = [0, -0.09, -0.18, -0.27, -0.34, -0.42, -0.5, -0.58, -0.63, -0.65, -0.665, -0.69, DOOR[1], -0.78, DOOR[2], -0.9, -1.0, -1.15, -1.3, -1.45, -1.6, DOOR[0], -1.77, -1.9, -2.05, -2.2, -2.28, -2.335, -2.4, -2.5, -2.6, -2.7, -2.8, -2.9, -2.985,
    -3.1, -3.3, -3.6, -3.95, -4.35, -4.75, -5.1, -5.45, -5.7, -5.85, -6.0, -6.06, -6.15, -6.27];
  const rings = xs.map(x => fusRing(x));
  const inDoor = (xm, q) => xm < DOOR[1] && xm > DOOR[0] && q >= 9 && q <= 15 && (q <= 11 || xm < DOOR[2]);
  const g = loft(rings, { mats: (i, j) => inDoor((xs[i] + xs[i + 1]) / 2, cellK(j)) ? -1 : sideMat(i, j), capB: 0, uvf: skinUV });
  const m = mesh(g, SKIN); m.userData.keep = true; P_FUS.g.add(m);
  /* Scheiben: dieselbe Fläche, eine Spur kleiner, nur dort, wo Fenster sein können */
  const inner = r => { const c = V(0, 0, 0); r.forEach(p => c.add(p)); c.multiplyScalar(1 / r.length); return r.map(p => p.clone().lerp(c, 0.012)); };
  const gi = xs.map((x, i) => i).filter(i => xs[i] <= -0.27 && xs[i] >= -2.985), gr = gi.map(i => inner(rings[i]));
  const gm = (i, j) => { const q = cellK(j), xm = (xs[gi[i]] + xs[gi[i + 1]]) / 2, roof = xm < ROOF[0] && xm > -2.335; return q < 12 || (roof && q >= 16) || (xm < DOOR[2] && xm > DOOR[0] && q <= 15) ? -1 : 0; };
  const gl = mesh(loft(gr, { mats: gm }), [MAT.glass]); gl.userData.keep = true; P_FUS.g.add(gl);
  /* Türen: dieselben Felder als eigene Körper mit Scharnier an der Vorderkante */
  const dx = xs.filter(x => x <= DOOR[1] && x >= DOOR[0]);
  const p = part('doors', 'airframe'); p.hinges = {};
  [1, -1].forEach(s => {
    const rr = dx.map(x => { const f = fusAt(x), r = []; for (let k = 9; k <= 16; k++) { const q = fusPt(f, k); r.push(V(x, q[1], s * q[0])); } return r; });
    const f0 = fusAt(DOOR[1]), a = fusPt(f0, 9), b = fusPt(f0, 16);
    const h = hinge(V(DOOR[1], a[1], s * a[0]), V(DOOR[1], b[1], s * b[0]), V(1, 0, 0));
    const upper = i => (dx[i] + dx[i + 1]) / 2 < DOOR[2];
    const dg = h.add(loft(rr, { open: true, mats: (i, j) => j >= 3 && !upper(i) ? -1 : 0, uvf: skinUV }));
    const dm = mesh(dg, [SKIN[s > 0 ? 0 : 1]]); dm.userData.keep = true; h.pivot.add(dm);
    const c = V(-1.2, 0.1, 0), gg = h.add(loft(rr.map(r => r.map(q => q.clone().lerp(c, 0.012))), { open: true, mats: (i, j) => j >= 3 && upper(i) ? 0 : -1 }));
    const dgl = mesh(gg, [MAT.glass]); dgl.userData.keep = true; h.pivot.add(dgl);
    p.g.add(h.g); p.hinges[s] = h;
  });
  /* Brandschott, Kabinenboden, erhöhter Boden des Gepäckraums und seine Rückwand */
  const fw = part('firewall', 'airframe');
  fw.g.add(mesh(loft([fusRing(0.004, 0.985), fusRing(-0.004, 0.985)], { capA: true, capB: true }), M(0xb9bec4, { roughness: 0.3, metalness: 0.95, side: T.DoubleSide })));
  const fl = part('floor', 'cabin');
  fl.g.add(box(2.2, 0.02, 0.96, MAT.floor, -1.125, -0.44, 0));
  fl.g.add(box(0.02, 0.15, 0.9, MAT.floor, -2.225, -0.365, 0));
  fl.g.add(box(0.7, 0.02, 0.84, MAT.floor, -2.575, -0.29, 0));
  fl.g.add(box(0.02, 0.56, 0.74, MAT.floor, -2.925, -0.02, 0));
})();
const COWLIN = { z: 0.225, y: 0.0 };          // Mitte der Kühllufteinlässe in der Stirnfläche
const P_COWL = part('cowl', 'airframe');
(function () {
  const lip = [fusRing(0.955, 0.9), fusRing(0.948, 0.965)], xs = [0.92, 0.88, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0.0];
  const m = mesh(loft(lip.concat(xs.map(x => fusRing(x))), { mats: sideMat, uvf: skinUV }), CSKIN); m.userData.keep = true; P_COWL.g.add(m);
  /* Stirnfläche mit den zwei Kühllufteinlässen neben dem Spinner und dem Einlass für die Ansaugluft darunter */
  const sh = new T.Shape(lip[0].map(q => new T.Vector2(q.z, q.y)));
  const hole = (cz, cy, w, h, r) => {
    const q = new T.Path(), x0 = cz - w / 2, x1 = cz + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
    q.moveTo(x0 + r, y0); q.lineTo(x1 - r, y0); q.quadraticCurveTo(x1, y0, x1, y0 + r); q.lineTo(x1, y1 - r); q.quadraticCurveTo(x1, y1, x1 - r, y1); q.lineTo(x0 + r, y1); q.quadraticCurveTo(x0, y1, x0, y1 - r); q.lineTo(x0, y0 + r); q.quadraticCurveTo(x0, y0, x0 + r, y0);
    sh.holes.push(q);
  };
  hole(COWLIN.z, COWLIN.y, 0.2, 0.19, 0.07); hole(-COWLIN.z, COWLIN.y, 0.2, 0.19, 0.07); hole(0, -0.205, 0.2, 0.075, 0.03); hole(0, 0, 0.17, 0.17, 0.084);
  const fg = new T.ShapeGeometry(sh, 6); fg.rotateY(-PI / 2); fg.translate(0.955, 0, 0);
  P_COWL.g.add(mesh(fg, MAT.cwhite));
})();

/* ---------- Tragflügel ---------- */
const P_WINGS = part('wings', 'airframe'), P_FLAPS = part('flaps', 'ctl'), P_AILS = part('ailerons', 'ctl');
P_FLAPS.hinges = {}; P_AILS.hinges = {};
[1, -1].forEach(s => {
  const W = P_WINGS.g, seg = (z0, z1, a, b, mat, cap) => mesh(loft([wingRing(s * z0, a, b), wingRing(s * z1, a, b)], { capA: cap ? true : null, capB: cap ? true : null }), mat);
  W.add(seg(WING.root, WING.flap[0], 0, 1, MAT.white, true));
  W.add(seg(WING.flap[0], WING.flap[1], 0, WING.flap[2], MAT.white, true));
  W.add(seg(WING.ail[0], WING.ail[1], 0, WING.ail[2], MAT.white, true));
  /* Randbogen: läuft flach aus und ist an der Nase rund */
  const tipR = [[WING.ail[1], 1, 0], [5.36, 1, 0], [5.44, 0.74, 0.012], [5.49, 0.4, 0.03], [5.515, 0.08, 0.05]].map(q => { const r = wingRing(s * q[0], 0, 1, q[1]); r.forEach(p => { p.x -= q[2]; }); return r; });
  W.add(mesh(loft(tipR, { capA: true, capB: true }), MAT.white));
  /* Klappe und Querruder, Achse immer nach +Z: positive Drehung = Hinterkante nach unten */
  const mov = (p, z0, z1, cut, col) => {
    const zi = s * z0, zo = s * z1, A = wingPt(s > 0 ? zi : zo, cut, true, 0), B = wingPt(s > 0 ? zo : zi, cut, true, 0), h = hinge(A, B, V(1, 0, 0));
    h.pivot.add(mesh(h.add(loft([wingRing(zi, cut, 1), wingRing(zo, cut, 1)], { capA: true, capB: true })), col)); p.g.add(h.g); p.hinges[s] = h;
  };
  mov(P_FLAPS, WING.flap[0] + 0.01, WING.flap[1] - 0.01, WING.flap[2], MAT.surf);
  mov(P_AILS, WING.ail[0] + 0.01, WING.ail[1] - 0.01, WING.ail[2], MAT.surf);
});
/* Strebe oder Fahrwerksbein mit tropfenförmigem Querschnitt */
function faired(a, b, chord, thick, mat) {
  const d = b.clone().sub(a).normalize(), X = V(1, 0, 0), n = d.clone().cross(X).normalize(), ring = c => { const r = []; for (let i = 0; i < 14; i++) { const u = i / 14 * TAU; r.push(c.clone().addScaledVector(X, Math.cos(u) * chord / 2).addScaledVector(n, Math.sin(u) * thick / 2)); } return r; };
  return mesh(loft([ring(a), ring(b)], { capA: true, capB: true }), mat);
}
const STRUT = { x: -0.667, y: -0.514, z: 0.53, ws: 2.45, xc: 0.22 };          // unten am vorderen Türpfosten, oben am Vorderholm
const P_STRUT = part('struts', 'airframe');
[1, -1].forEach(s => {
  const top = wingPt(s * STRUT.ws, STRUT.xc, false).add(V(0, 0.012, 0));
  P_STRUT.g.add(faired(V(STRUT.x, STRUT.y, s * STRUT.z), top, 0.165, 0.052, MAT.white));
  const boot = mesh(new T.SphereGeometry(1, 14, 10), MAT.white, STRUT.x, STRUT.y, s * (STRUT.z + 0.02)); boot.scale.set(0.11, 0.055, 0.07); P_STRUT.g.add(boot);          // Verkleidung am Rumpfanschluss
});

/* ---------- Leitwerk ---------- */
const S09 = { m: 0, p: 0, t: 0.085 }, S07 = { m: 0, p: 0, t: 0.07 };
/* Höhenleitwerk: stark zugespitzt, Nase nach hinten gepfeilt, Hinterkante nach vorn; Scharnierlinie des Höhenruders gerade, quer zum Rumpf */
const HT = { z0: 0.03, z1: 1.725, xh: -5.97, y: 0.19 };
function htSec(z) { const t = Math.abs(z) / HT.z1, le = lerp(-5.19, -5.66, t); return { le: le, c: le - lerp(-6.54, -6.19, t) }; }
const htCut = z => (htSec(z).le - HT.xh) / htSec(z).c;
function htPt(z, xc, up) { const s = htSec(z); return V(s.le - s.c * xc, HT.y + s.c * foilY(S09, xc, up), z); }
function htRing(z, a, b) {
  const r = [], n = 7;
  for (let i = 0; i <= n; i++) r.push(htPt(z, lerp(b, a, (1 - Math.cos(i / n * PI)) / 2), true));
  if (a > 0) { const u = htPt(z, a, true), l = htPt(z, a, false), d = u.distanceTo(l) * 0.5; r.push(u.clone().lerp(l, 0.25).add(V(d * 0.75, 0, 0)), u.clone().lerp(l, 0.5).add(V(d, 0, 0)), u.clone().lerp(l, 0.75).add(V(d * 0.75, 0, 0))); }
  for (let i = a > 0 ? 0 : 1; i <= n; i++) r.push(htPt(z, lerp(a, b, (1 - Math.cos(i / n * PI)) / 2), false));
  return r;
}
const TAB = [0.2, 0.95, 0.84];          // Trimmklappe am rechten Höhenruder: innen, aussen, Beginn in der Tiefe
const P_STAB = part('stabilizer', 'airframe'), P_ELEV = part('elevator', 'ctl'), P_TAB = part('trim-tab', 'ctl');
(function () {
  const hE = hinge(V(HT.xh, HT.y, -HT.z1), V(HT.xh, HT.y, HT.z1), V(1, 0, 0));
  P_ELEV.g.add(hE.g); P_ELEV.hinge = hE;
  const F = v => typeof v === 'function' ? v : () => v, C = htCut;
  const L = (z0, z1, a, b) => loft([htRing(z0, F(a)(z0), F(b)(z0)), htRing(z1, F(a)(z1), F(b)(z1))], { capA: true, capB: true });
  [1, -1].forEach(s => {
    P_STAB.g.add(mesh(L(s * HT.z0, s * 1.66, 0, C), MAT.white));
    P_STAB.g.add(mesh(loft([[1.66, 1], [1.705, 0.7], [1.725, 0.2]].map(q => { const r = htRing(s * q[0], 0, 1); r.forEach(p => { p.y = HT.y + (p.y - HT.y) * q[1]; }); return r; }), { capA: true, capB: true }), MAT.white));
    if (s < 0) hE.pivot.add(mesh(hE.add(L(s * 0.12, s * 1.655, C, 1)), MAT.surf));
    else { hE.pivot.add(mesh(hE.add(L(0.12, TAB[0], C, 1)), MAT.surf)); hE.pivot.add(mesh(hE.add(L(TAB[0], TAB[1], C, TAB[2])), MAT.surf)); hE.pivot.add(mesh(hE.add(L(TAB[1], 1.655, C, 1)), MAT.surf)); }
  });
  /* Trimmklappe am rechten Höhenruder, hängt am Ruder */
  const tA = htPt(TAB[0], TAB[2], true).setY(HT.y).applyMatrix4(hE.inv), tB = htPt(TAB[1], TAB[2], true).setY(HT.y).applyMatrix4(hE.inv), hT = hinge(tA, tB, V(1, 0, 0));
  const tg = L(TAB[0] + 0.005, TAB[1] - 0.005, TAB[2], 1); tg.applyMatrix4(hE.inv); hT.pivot.add(mesh(hT.add(tg), MAT.surfBlue)); P_TAB.hinge = hT;
  P_TAB.g.add(hT.g); hE.pivot.add(P_TAB.g);
})();
/* Seitenleitwerk: Nase 41° gepfeilt, Ruderhinterkante 17°, Scharnierlinie dazwischen. y0 liegt im Rumpfende, y1 ist die Oberkante. */
const VT = { y0: 0.47, y1: 1.775 };
function vtSec(y) { const le = -5.78 - 0.868 * (y - 1.214); return { le: le, c: le - (-6.593 - 0.3065 * (y - 0.539)) }; }
const vtHinge = y => -6.056 - 0.361 * (y - 0.456), vtCut = y => (vtSec(y).le - vtHinge(y)) / vtSec(y).c;
function vtPt(y, xc, side) { const s = vtSec(y); return V(s.le - s.c * xc, y, s.c * foilY(S07, xc, side > 0)); }
function vtRing(y, a, b) {
  const r = [], n = 7;
  for (let i = 0; i <= n; i++) r.push(vtPt(y, lerp(b, a, (1 - Math.cos(i / n * PI)) / 2), 1));
  if (a > 0) { const u = vtPt(y, a, 1), l = vtPt(y, a, -1), d = u.distanceTo(l) * 0.5; r.push(u.clone().lerp(l, 0.25).add(V(d * 0.75, 0, 0)), u.clone().lerp(l, 0.5).add(V(d, 0, 0)), u.clone().lerp(l, 0.75).add(V(d * 0.75, 0, 0))); }
  for (let i = a > 0 ? 0 : 1; i <= n; i++) r.push(vtPt(y, lerp(a, b, (1 - Math.cos(i / n * PI)) / 2), -1));
  return r;
}
const P_FIN = part('fin', 'airframe'), P_RUD = part('rudder', 'ctl');
(function () {
  const ys = [VT.y0, 0.8, 1.15, 1.5, 1.74];
  P_FIN.g.add(mesh(loft(ys.map(y => vtRing(y, 0, vtCut(y))), { capA: true, capB: true }), MAT.white));
  P_FIN.g.add(mesh(loft([[1.74, 1], [1.762, 0.7], [VT.y1, 0.2]].map(q => { const r = vtRing(q[0], 0, 1); r.forEach(p => { p.z *= q[1]; }); return r; }), { capA: true, capB: true }), MAT.white));
  /* Rückenflosse: flache Platte vom Rumpfrücken zur Flossennase */
  const sh = new T.Shape(); [[-4.85, fusTop(-4.85) - 0.03], [-4.97, 0.672], [-5.13, 0.698], [-5.32, 0.772], [-5.42, 0.842], [-5.52, 0.936], [-5.61, 1.02], [-5.40, 0.66], [-5.0, 0.61]].forEach((q, i) => { if (i) sh.lineTo(q[0], q[1]); else sh.moveTo(q[0], q[1]); }); sh.closePath();
  const dg = new T.ExtrudeGeometry(sh, { depth: 0.032, bevelEnabled: false }); dg.translate(0, 0, -0.016); P_FIN.g.add(mesh(dg, MAT.white));
  const hb = 0.5, ht = 1.735, h = hinge(V(vtHinge(hb), hb, 0), V(vtHinge(ht), ht, 0), V(1, 0, 0));
  h.pivot.add(mesh(h.add(loft([hb, 0.8, 1.15, 1.5, ht].map(y => vtRing(y, vtCut(y), 1)), { capA: true, capB: true })), MAT.surf));
  P_RUD.g.add(h.g); P_RUD.hinge = h;
  /* Schriftzug auf der Flosse, beidseitig */
  const tx = canvasTex(512, 128, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.font = '800 92px Inter, "Segoe UI", system-ui, sans-serif'; x.textBaseline = 'middle'; x.fillStyle = '#0b2350'; x.fillText('ATPL', 8, 68); const a = x.measureText('ATPL').width; x.fillStyle = '#1e8ff0'; x.fillText('Ready', 8 + a, 68); });
  [1, -1].forEach(s => { const m = mesh(new T.PlaneGeometry(0.52, 0.13), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); const c = vtPt(1.2, 0.3, s); m.position.set(c.x, c.y, c.z + s * 0.004); m.rotation.y = s > 0 ? 0 : PI; m.raycast = function () {}; P_FIN.g.add(m); });
})();

/* ---------- Fahrwerk ---------- */
function tyreGeo(R, w, rim) {
  const p = [[rim, -w * 0.42], [R * 0.86, -w * 0.5], [R * 0.97, -w * 0.36], [R, -w * 0.14], [R, w * 0.14], [R * 0.97, w * 0.36], [R * 0.86, w * 0.5], [rim, w * 0.42]];
  return revolve(p, { axis: 'z', seg: 28, crease: 50 });
}
function wheel(R, w, rim) {
  const g = new T.Group();
  g.add(mesh(tyreGeo(R, w, rim), MAT.rubber));
  g.add(mesh(revolve([[0.018, -w * 0.3], [rim * 1.02, -w * 0.4], [rim * 1.02, w * 0.4], [0.018, w * 0.3]], { axis: 'z', seg: 20 }), MAT.alu));
  return g;
}
/* Radverkleidung: Tropfen um das Rad, vorn rund, hinten spitz. c Radmitte, L Länge, a Anteil vor der Achse, f0 und f1 Höhe der Spitzen, top und bot Ober- und Unterkante (alles ab Radmitte), wid Breite */
function fairing(c, L, a, f0, f1, top, bot, wid, mat) {
  const rings = [], n = 16, m = 18;
  for (let i = 0; i <= n; i++) {
    const s = i / n, k = Math.pow(Math.max(Math.sin(PI * Math.pow(s, 0.72)), 0), 0.62), x = c.x + a * L - s * L, yc = c.y + lerp(f0, f1, s), up = c.y + top - yc, dn = yc - (c.y + bot), r = [];
    for (let j = 0; j < m; j++) { const u = j / m * TAU, cu = Math.cos(u), su = Math.sin(u), e = 2 / 2.5; r.push(V(x, yc + Math.sign(su) * Math.pow(Math.abs(su), e) * (su > 0 ? up : dn) * k, c.z + Math.sign(cu) * Math.pow(Math.abs(cu), e) * wid / 2 * k)); }
    rings.push(r);
  }
  return mesh(loft(rings), mat);
}
MAT.fair = paint(0xf1f3f5); SKINS.push(MAT.fair);                     // Verkleidungen am Fahrwerk: werden mit der Aussenhaut durchsichtig
const MAINW = [V(WHEEL.mx, WHEEL.my, WHEEL.mz), V(WHEEL.mx, WHEEL.my, -WHEEL.mz)], NOSEW = V(WHEEL.nx, WHEEL.ny, 0);
const P_MAIN = part('main-gear', 'gear'), P_BRAKE = part('brakes', 'gear'), P_NOSE = part('nose-gear', 'gear'), P_FAIR = part('wheel-fairings', 'gear');
[1, -1].forEach((s, i) => {
  const c = MAINW[i], top = V(-1.50, -0.555, s * 0.48), low = V(c.x, c.y + 0.03, s * (WHEEL.mz - 0.115));
  P_MAIN.g.add(rod(top, low, 0.024, MAT.steel, 12, 0.02));                                   // Federbein aus Stahlrohr
  P_MAIN.g.add(rod(low, V(c.x, c.y, s * (WHEEL.mz + 0.03)), 0.02, MAT.steel, 10));           // Achse
  P_MAIN.g.add(faired(top, low.clone().add(V(0, 0.02, 0)), 0.15, 0.05, MAT.fair));           // Beinverkleidung
  const st = top.clone().lerp(low, 0.3); P_MAIN.g.add(box(0.2, 0.012, 0.085, MAT.dark, st.x + 0.07, st.y + 0.035, st.z));          // Trittstufe
  const w = wheel(WHEEL.mr, 0.16, 0.085); w.position.copy(c); P_MAIN.g.add(w);
  /* Scheibenbremse innen am Rad */
  P_BRAKE.g.add(rod(V(c.x, c.y, s * (WHEEL.mz - 0.10)), V(c.x, c.y, s * (WHEEL.mz - 0.09)), 0.09, MAT.steel, 24));
  P_BRAKE.g.add(box(0.07, 0.075, 0.05, MAT.s_hyd, c.x - 0.085, c.y + 0.02, s * (WHEEL.mz - 0.097)));
  P_FAIR.g.add(fairing(V(c.x, c.y, s * (WHEEL.mz - 0.02)), 0.89, 0.40, 0.05, 0.10, 0.24, -0.075, 0.28, MAT.fair));
});
(function () {
  const top = V(0.055, -0.42, 0), mid = V(0.105, -0.64, 0), low = V(0.132, -0.80, 0), ax = low.clone().sub(top).normalize();
  P_NOSE.g.add(rod(top, mid, 0.034, MAT.white, 14));
  P_NOSE.g.add(rod(V(0.02, -0.38, 0.1), top, 0.014, MAT.steel, 8)); P_NOSE.g.add(rod(V(0.02, -0.38, -0.1), top, 0.014, MAT.steel, 8));
  const h = hinge(mid, low.clone().add(ax), V(1, 0, 0));            // drehbarer Unterteil: Achse entlang des Federbeins nach unten
  const L = o => { h.pivot.add(o); o.applyMatrix4(h.inv); return o; };
  L(rod(mid.clone().addScaledVector(ax, -0.1), low, 0.023, MAT.chrome, 14));
  L(rod(low, low.clone().add(V(0.02, -0.05, 0)), 0.036, MAT.white, 12));
  [1, -1].forEach(s => { L(rod(low.clone().add(V(0.02, -0.04, s * 0.03)), V(NOSEW.x, NOSEW.y, s * 0.085), 0.016, MAT.white, 8)); });
  L(rod(V(NOSEW.x, NOSEW.y, -0.09), V(NOSEW.x, NOSEW.y, 0.09), 0.012, MAT.steel, 8));
  /* Federbeinschere hinten */
  const sa = mid.clone().addScaledVector(ax, -0.02).add(V(-0.035, 0, 0)), sb = low.clone().add(V(-0.035, 0.02, 0)), sm = sa.clone().lerp(sb, 0.5).add(V(-0.075, 0, 0));
  L(rod(sa, sm, 0.009, MAT.steel, 6)); L(rod(sm, sb, 0.009, MAT.steel, 6));
  const w = wheel(WHEEL.nr, 0.125, 0.07); w.position.copy(NOSEW); L(w);
  P_NOSE.g.add(h.g); P_NOSE.hinge = h;
  /* Flatterdämpfer */
  P_NOSE.g.add(rod(V(0.02, -0.52, 0.05), V(0.085, -0.58, 0.03), 0.012, MAT.dark, 8));
  /* Verkleidung des Bugrads: lenkt mit, deshalb ein eigenes Gelenk auf derselben Achse */
  const hf = hinge(mid, low.clone().add(ax), V(1, 0, 0)), nf = fairing(NOSEW, 0.80, 0.42, 0.08, 0.10, 0.23, -0.065, 0.2, MAT.fair);
  nf.geometry.applyMatrix4(hf.inv); hf.pivot.add(nf); P_FAIR.g.add(hf.g); P_FAIR.hinge = hf;
})();

/* ---------- Propeller und Spinner ---------- */
const PROPX = 0.985;
const P_PROP = part('propeller', 'airframe');
const propSpin = new T.Group(); propSpin.position.set(PROPX, 0, 0); P_PROP.g.add(propSpin);
(function () {
  const CY = { m: 0.035, p: 0.4, t: 0.1 }, rs = [0.09, 0.16, 0.26, 0.4, 0.55, 0.7, 0.82, 0.91, 0.95, 0.965];
  const ring = (r, i) => {
    const t = (r - 0.09) / 0.875, c = i >= 8 ? [0.085, 0.05][i - 8] : lerp(0.105, 0.155, Math.sin(Math.min(t / 0.45, 1) * PI / 2)) * (t > 0.45 ? 1 - 0.42 * Math.pow((t - 0.45) / 0.55, 1.6) : 1);
    const th = lerp(0.3, 0.085, Math.pow(t, 0.55)), be = Math.min(Math.atan(1.52 / (TAU * r)), 58 * D2R), f = { m: CY.m, p: CY.p, t: th }, sb = Math.sin(be), cb = Math.cos(be), out = [], n = 7;
    const P = (xc, up) => { const yc = foilY(f, xc, up), u = 0.38 - xc; return V(c * (u * sb + yc * cb), r, c * (u * cb - yc * sb)); };
    for (let k = 0; k <= n; k++) out.push(P((1 + Math.cos(k / n * PI)) / 2, true));
    for (let k = 1; k < n; k++) out.push(P((1 - Math.cos(k / n * PI)) / 2, false));
    return out;
  };
  const bg = loft(rs.map(ring), { capA: true, capB: true, solid: true });
  const bm = M(0x1d2024, { roughness: 0.45, metalness: 0.35 }), pw = M(0xf1f3f5, { roughness: 0.3, metalness: 0.05, side: T.DoubleSide });
  const b1 = mesh(bg, bm), b2 = mesh(bg, bm); b2.rotation.x = PI; propSpin.add(b1, b2);
  /* weisse Blattspitzen */
  [0, PI].forEach(a => { const g = new T.Group(); g.rotation.x = a; const tp = mesh(loft(rs.slice(6).map((r, i) => ring(r, i + 6)), { capB: true }), pw); tp.scale.set(1.05, 1, 1.05); g.add(tp); propSpin.add(g); });
  /* Spinner: schlank und spitz, blank poliert; reicht hinter die Blätter bis vor die Haube */
  const sp = [[0, -0.022], [0.125, -0.022]], SL = 0.33; for (let i = 0; i <= 14; i++) { const s = i / 14; sp.push([0.125 * Math.pow(1 - Math.pow(s, 1.5), 0.75), -0.012 + s * SL]); }
  propSpin.add(mesh(revolve(sp, { axis: 'x', seg: 36, crease: 60 }), MAT.chrome));
})();

/* ---------- Kabine: Instrumentenbrett, Steuerhörner, Pedale, Sitze, Bedienhebel ---------- */
const PANEL = { x: -0.47, y: 0.065, w: 1.0, h: 0.404, cv: document.createElement('canvas') };
PANEL.cv.width = 1280; PANEL.cv.height = 512;
PANEL.tex = new T.CanvasTexture(PANEL.cv); PANEL.tex.encoding = T.sRGBEncoding; PANEL.tex.anisotropy = 8;
const P_PANEL = part('panel', 'cabin'), P_YOKE = part('yokes', 'ctl'), P_PEDAL = part('pedals', 'ctl'), P_SEAT = part('seats', 'cabin'), P_QUAD = part('engine-controls', 'cabin');
const yokes = [], pedals = [], knob = {};
(function () {
  const pm = mesh(new T.PlaneGeometry(PANEL.w, PANEL.h), new T.MeshBasicMaterial({ map: PANEL.tex, toneMapped: false }), PANEL.x - 0.001, PANEL.y, 0); pm.rotation.y = -PI / 2; P_PANEL.g.add(pm);
  P_PANEL.g.add(box(0.03, PANEL.h, PANEL.w, MAT.panel, PANEL.x + 0.016, PANEL.y, 0));
  /* Blendschutz */
  P_PANEL.g.add(mesh(loft([-0.5, -0.42, -0.34, -0.27, -0.2, -0.12].map(x => { const yt = lerp(0.3, 0.314, (x + 0.5) / 0.38), w = Math.min(0.48, fusHalf(x, yt) - 0.012); return [V(x, yt, w), V(x, yt, -w), V(x, yt - 0.025, -w), V(x, yt - 0.025, w)]; }), { capA: true, capB: true }), MAT.black));
  [-1, 1].forEach(s => {
    const g = new T.Group(), z = s * 0.27;
    g.add(rod(V(0.22, 0, 0), V(-0.02, 0, 0), 0.012, MAT.chrome, 8));
    const u = new T.Group(); u.position.x = -0.03;
    u.add(box(0.025, 0.035, 0.2, MAT.black, 0, 0, 0)); u.add(box(0.03, 0.11, 0.032, MAT.black, 0, 0.045, 0.1)); u.add(box(0.03, 0.11, 0.032, MAT.black, 0, 0.045, -0.1));
    g.add(u); g.position.set(PANEL.x - 0.21, 0.0, z); P_YOKE.g.add(g); yokes.push({ g: g, u: u, x0: g.position.x });
    [-0.09, 0.09].forEach((dz, k) => { const p = new T.Group(); p.add(box(0.012, 0.13, 0.085, MAT.dark, 0, 0.065, 0)); p.add(rod(V(0, 0, 0), V(0.09, -0.02, 0), 0.008, MAT.steel, 6)); p.position.set(-0.2, -0.42, z + dz); p.rotation.z = -0.35; P_PEDAL.g.add(p); pedals.push({ g: p, side: k ? 1 : -1, x0: -0.2 }); });
    /* Sitze vorn, Sitzbank hinten */
    const seat = (x, zz, w) => { P_SEAT.g.add(box(0.44, 0.1, w, MAT.seat, x, -0.3, zz)); const b = box(0.09, 0.55, w, MAT.seat, x - 0.25, 0.0, zz); b.rotation.z = 0.16; P_SEAT.g.add(b); P_SEAT.g.add(box(0.07, 0.16, w * 0.5, MAT.seat, x - 0.3, 0.36, zz)); };
    seat(-0.98, z, 0.44); seat(-1.88, z * 0.93, 0.46);
  });
  /* Gas (schwarz), Gemisch (rot), Vergaservorwärmung, Klappenschalter, Trimmrad, Tankwahlschalter */
  const kn = (id, z, y, mat, r) => { const g = new T.Group(); g.add(rod(V(0, 0, 0), V(0.09, 0, 0), 0.006, MAT.chrome, 6)); g.add(rod(V(-0.035, 0, 0), V(0, 0, 0), r || 0.02, mat, 14)); g.position.set(PANEL.x - 0.04, y, z); P_QUAD.g.add(g); knob[id] = g; };
  kn('thr', 0.0, -0.105, MAT.black, 0.024); kn('mix', 0.085, -0.105, MAT.red, 0.02); kn('heat', -0.085, -0.105, MAT.dark, 0.016);
  const fl = new T.Group(); fl.add(box(0.05, 0.012, 0.03, MAT.white, -0.025, 0, 0)); fl.position.set(PANEL.x - 0.005, -0.1, 0.2); P_QUAD.g.add(fl); knob.flap = fl;
  const tw = new T.Group(); tw.add(mesh(new T.CylinderGeometry(0.075, 0.075, 0.018, 24), MAT.black)); tw.rotation.x = PI / 2; tw.position.set(-0.62, -0.3, 0.03); P_QUAD.g.add(tw); knob.trim = tw;
  const fs = new T.Group(); fs.add(mesh(new T.CylinderGeometry(0.045, 0.05, 0.02, 20), MAT.dark)); fs.add(box(0.075, 0.012, 0.02, MAT.red, 0.02, 0.016, 0)); fs.position.set(-0.78, -0.425, 0); P_QUAD.g.add(fs); knob.sel = fs;
})();
/* Stellung der Türen, Ruder und Klappen; Winkel in Grad */
function setSurfaces(c) {
  [1, -1].forEach(s => {
    const f = P_FLAPS.hinges[s].pivot, d = c.flap || 0; f.rotation.z = d * D2R; f.position.set(-0.26 * Math.pow(d / 30, 0.7), -0.055 * d / 30, 0);
    P_AILS.hinges[s].pivot.rotation.z = (s > 0 ? (c.roll > 0 ? -20 : -15) : (c.roll > 0 ? 15 : 20)) * c.roll * D2R;      // Rollen nach rechts: rechtes Querruder 20° hoch, linkes 15° runter
    byId.doors.hinges[s].pivot.rotation.z = (c.doors || 0) * 72 * D2R * s;
  });
  P_ELEV.hinge.pivot.rotation.z = -(c.pitch > 0 ? 28 : 23) * c.pitch * D2R;        // Ziehen: Höhenruder 28° hoch
  P_TAB.hinge.pivot.rotation.z = (c.trim > 0 ? 19 : 22) * c.trim * D2R;    // Trimmung «nose up»: Klappe nach unten
  P_RUD.hinge.pivot.rotation.z = 17 * c.yaw * D2R;
  P_NOSE.hinge.pivot.rotation.z = P_FAIR.hinge.pivot.rotation.z = 10 * c.yaw * D2R;
  yokes.forEach(y => { y.g.position.x = y.x0 - 0.07 * c.pitch; y.u.rotation.x = c.roll * 1.2; });
  pedals.forEach(p => { p.g.position.x = p.x0 + 0.05 * c.yaw * p.side; p.g.rotation.z = -0.35 - (c.brake ? 0.28 : 0); });
  knob.trim.rotation.z = c.trim * 2.2;
}
