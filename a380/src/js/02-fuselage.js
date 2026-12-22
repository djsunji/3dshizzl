/* ====================== RUMPF, RADOM, TÜREN, VERKLEIDUNG ====================== */
/* Lackierung ATPLReady «Horizont», von Dejan am 14.12.2026 für alle Flugzeuge gewählt (Vorlage: A321neo des Projekts): weisser Rumpf über
   nachtblauem Bauch, ein signalblaues Band wird nach hinten breiter und steigt vor der Seitenflosse über den Rumpfrücken; Heck, Leitwerk,
   Gondeln, Bauchverkleidung und Klappspitzen nachtblau; Ring mit AR-Monogramm auf Leitwerk und Gondeln. */
const LIV = { navy: '#081446', sky: '#0868e2', night: '#0b1a47', tail: '#0b1a47', white: '#f6f7f8' }, NIGHT = 0x0b1a47;
/* Oberkante des dunklen Rumpfbodens in der Seitenansicht (x, y); hinter dem Flügel steigt sie mit der Pfeilung der Seitenflosse an */
const HZ = pchip([[2.4, -3.05], [6, -2.80], [10, -2.62], [16, -2.52], [26, -2.46], [38, -2.42], [45.5, -2.36], [47.6, -1.95], [49.6, -0.25], [51.6, 1.95], [53.3, 3.85], [54.2, 4.7], [73, 4.9]]);
const HZW = x => 0.16 + 0.80 * sstep(28, 52, x);                   // Höhe des hellblauen Bands darüber
/* Ring mit AR-Monogramm um (cx, cy), Ringradius R in Pixeln */
function livMono(q, cx, cy, R, col) {
  q.save(); q.strokeStyle = col; q.lineWidth = R * 0.06; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]); line([[-0.47, 0.34], [-0.15, 0.34]]);
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);
  q.restore();
}
const FUS = {};
const FONT_LIV = '"Montserrat", "Helvetica Neue", Helvetica, Arial, sans-serif';
/* Türen nach dem Airbus-Handbuch (Bild 2-7-0, Blatt 2): Mitte x ab Nase. Hauptdeck M1 bis M5 (M3 über dem Flügel ist nur Notausgang),
   Oberdeck U1 bis U3; Öffnung 1,07 × 1,90 m (Oberdeck 1,92 m). */
const DOORS = [6.32, 16.50, 32.68, 44.74, 53.63].map((x, i) => ({ n: 'M' + (i + 1), x, w: 1.07, h: 1.90, y0: FLOOR + 0.02 }));
[20.94, 40.30, 49.19].forEach((x, i) => DOORS.push({ n: 'U' + (i + 1), x, w: 1.07, h: 1.92, y0: UFLOOR + 0.02, up: true }));
DOORS.forEach(d => { d.y1 = d.y0 + d.h; });
/* Frachttüren auf der rechten Seite (Bild 2-7-0): vorn Mitte 11,73 m, hinten 48,07 m, je 2,70 × 1,70 m; Bulk 51,09 m, 0,95 × 0,95 m */
const CARGO = [{ x0: 10.38, x1: 13.08, y0: CFLOOR + 0.02, y1: CFLOOR + 1.72, nm: 'Forward cargo door' }, { x0: 46.72, x1: 49.42, y0: CFLOOR + 0.02, y1: CFLOOR + 1.72, nm: 'Aft cargo door' }, { x0: 50.62, x1: 51.56, y0: CFLOOR + 0.21, y1: CFLOOR + 1.16, nm: 'Bulk cargo door' }];
/* Kabinenfenster: in der Seitenansicht (Bild 2-2-0) einzeln ausgemessen (fit/wins.py), Teilung rund 0,635 m (25 Zoll), 0,30 × 0,44 m.
   Jeweils [x des ersten Fensters, Anzahl, Teilung]. WINU: Fenster des Oberdecks. */
const WIN = { y0: FLOOR + 0.83, y1: FLOOR + 1.27, w: 0.30 }, WINX = [];
[[7.956, 12, 0.6345], [18.135, 22, 0.6467], [33.656, 16, 0.6467], [46.375, 10, 0.6333]].forEach(g => { for (let i = 0; i < g[1]; i++) WINX.push(g[0] + i * g[2]); });
const WINU = { y0: UFLOOR + 0.86, y1: UFLOOR + 1.26, w: 0.30 }, WINUX = [];
[[13.042, 11, 0.6345], [22.552, 26, 0.6480], [41.919, 10, 0.6436], [50.815, 5, 0.634]].forEach(g => { for (let i = 0; i < g[1]; i++) WINUX.push(g[0] + i * g[2]); });
/* Cockpitfenster der linken Seite (x, y, z), Runde 4: gemeinsamer Ausgleich über drei Fotos (fit/mv/fit3.py, Ergebnis fit3_b.json):
   Frontfoto A6-EEA (300 m Tele), Frontnahaufnahme Airbus.A380.Headshot, Seitenfoto A6-EDU (Pose aus 22 Kabinenfenstern). Jedes Fenster ist
   ein gerundetes Vieleck auf der Haut: gerade Glaskanten, Ecken als Schnittpunkte, Radius je Ecke; Restfehler 1 px (vorn) bis 3 px (Seite).
   Ecken (x, y, z): Frontscheibe (1.75 0.48 0.08) (1.93 0.44 0.50) (2.52 0.58 1.00) (2.76 0.98 0.81) (2.30 0.94 0.07); Schiebefenster (2.60 0.44 1.23) (3.11 0.23 1.76) (3.22 1.01 1.21) (2.87 1.03 0.86); Festes Seitenfenster (3.24 0.26 1.82) (3.91 0.32 2.10) (3.62 0.99 1.50) (3.33 1.02 1.28) */
const CW_PTS = {
  'Windshield': [[1.888, 0.594, 0.074], [1.849, 0.559, 0.079], [1.822, 0.532, 0.093], [1.805, 0.511, 0.117], [1.800, 0.496, 0.150], [1.805, 0.487, 0.192], [1.822, 0.481, 0.242], [1.826, 0.480, 0.251], [1.830, 0.480, 0.260], [1.833, 0.479, 0.269], [1.837, 0.478, 0.278], [1.841, 0.478, 0.287], [1.845, 0.477, 0.296], [1.848, 0.476, 0.305], [1.852, 0.475, 0.314], [1.856, 0.474, 0.323], [1.859, 0.473, 0.332], [1.863, 0.472, 0.340], [1.867, 0.471, 0.349], [1.871, 0.470, 0.358], [1.874, 0.468, 0.367], [1.895, 0.463, 0.411], [1.920, 0.461, 0.454], [1.947, 0.461, 0.494], [1.977, 0.464, 0.532], [2.011, 0.469, 0.569], [2.047, 0.477, 0.602], [2.076, 0.484, 0.627], [2.105, 0.490, 0.651], [2.133, 0.497, 0.675], [2.162, 0.503, 0.700], [2.191, 0.509, 0.724], [2.219, 0.515, 0.748], [2.248, 0.522, 0.772], [2.276, 0.529, 0.796], [2.305, 0.536, 0.821], [2.334, 0.543, 0.846], [2.362, 0.550, 0.870], [2.391, 0.557, 0.895], [2.419, 0.564, 0.920], [2.448, 0.570, 0.944], [2.470, 0.577, 0.961], [2.491, 0.587, 0.972], [2.510, 0.600, 0.978], [2.528, 0.616, 0.979], [2.545, 0.635, 0.976], [2.560, 0.657, 0.967], [2.572, 0.677, 0.957], [2.584, 0.697, 0.948], [2.596, 0.717, 0.938], [2.609, 0.737, 0.929], [2.621, 0.757, 0.919], [2.633, 0.777, 0.910], [2.645, 0.796, 0.900], [2.658, 0.816, 0.890], [2.670, 0.836, 0.880], [2.682, 0.855, 0.871], [2.694, 0.875, 0.861], [2.706, 0.894, 0.851], [2.719, 0.914, 0.841], [2.731, 0.933, 0.831], [2.739, 0.948, 0.822], [2.744, 0.960, 0.812], [2.745, 0.970, 0.801], [2.743, 0.977, 0.789], [2.737, 0.982, 0.775], [2.728, 0.985, 0.761], [2.700, 0.990, 0.719], [2.671, 0.993, 0.676], [2.643, 0.996, 0.633], [2.614, 0.998, 0.589], [2.585, 0.999, 0.544], [2.557, 1.000, 0.498], [2.528, 0.999, 0.452], [2.499, 0.998, 0.405], [2.471, 0.995, 0.357], [2.442, 0.991, 0.309], [2.414, 0.985, 0.260], [2.385, 0.978, 0.210], [2.356, 0.968, 0.160], [2.328, 0.956, 0.110], [2.320, 0.952, 0.098], [2.311, 0.947, 0.087], [2.302, 0.940, 0.080], [2.292, 0.932, 0.074], [2.282, 0.923, 0.070], [2.271, 0.914, 0.069], [2.243, 0.890, 0.070], [2.216, 0.866, 0.070], [2.189, 0.843, 0.070], [2.162, 0.821, 0.070], [2.134, 0.798, 0.071], [2.107, 0.776, 0.071], [2.080, 0.754, 0.072], [2.052, 0.732, 0.072], [2.025, 0.710, 0.073], [1.998, 0.688, 0.073], [1.970, 0.664, 0.074], [1.943, 0.641, 0.074], [1.916, 0.618, 0.074]],
  'Sliding window': [[2.671, 0.602, 1.139], [2.653, 0.551, 1.173], [2.647, 0.507, 1.210], [2.651, 0.469, 1.250], [2.668, 0.439, 1.293], [2.695, 0.414, 1.338], [2.734, 0.395, 1.387], [2.750, 0.390, 1.403], [2.765, 0.384, 1.420], [2.780, 0.378, 1.437], [2.795, 0.372, 1.453], [2.811, 0.367, 1.469], [2.826, 0.361, 1.486], [2.841, 0.355, 1.502], [2.856, 0.348, 1.518], [2.872, 0.342, 1.533], [2.887, 0.336, 1.549], [2.902, 0.329, 1.565], [2.917, 0.323, 1.580], [2.933, 0.316, 1.595], [2.948, 0.309, 1.611], [2.997, 0.293, 1.655], [3.040, 0.291, 1.682], [3.075, 0.305, 1.694], [3.103, 0.334, 1.691], [3.123, 0.378, 1.672], [3.136, 0.438, 1.637], [3.141, 0.470, 1.616], [3.146, 0.503, 1.594], [3.151, 0.536, 1.572], [3.155, 0.569, 1.550], [3.160, 0.601, 1.528], [3.165, 0.633, 1.505], [3.170, 0.665, 1.482], [3.174, 0.697, 1.459], [3.179, 0.729, 1.436], [3.184, 0.760, 1.412], [3.189, 0.791, 1.388], [3.193, 0.822, 1.364], [3.198, 0.853, 1.340], [3.203, 0.883, 1.316], [3.206, 0.923, 1.281], [3.201, 0.956, 1.246], [3.188, 0.983, 1.210], [3.168, 1.003, 1.174], [3.140, 1.017, 1.137], [3.104, 1.024, 1.100], [3.099, 1.024, 1.094], [3.093, 1.025, 1.089], [3.087, 1.026, 1.084], [3.082, 1.026, 1.078], [3.076, 1.027, 1.073], [3.071, 1.027, 1.068], [3.065, 1.028, 1.062], [3.060, 1.028, 1.057], [3.054, 1.028, 1.052], [3.048, 1.029, 1.046], [3.043, 1.029, 1.041], [3.037, 1.030, 1.035], [3.032, 1.030, 1.030], [3.026, 1.030, 1.024], [2.974, 1.028, 0.979], [2.927, 1.013, 0.948], [2.884, 0.987, 0.934], [2.845, 0.951, 0.935], [2.810, 0.904, 0.953], [2.779, 0.846, 0.987], [2.771, 0.829, 0.998], [2.763, 0.812, 1.009], [2.756, 0.794, 1.020], [2.748, 0.777, 1.032], [2.740, 0.760, 1.043], [2.733, 0.743, 1.054], [2.725, 0.725, 1.065], [2.717, 0.708, 1.075], [2.709, 0.690, 1.086], [2.702, 0.673, 1.097], [2.694, 0.655, 1.108], [2.686, 0.638, 1.118], [2.679, 0.620, 1.129]],
  'Fixed side window': [[3.251, 0.330, 1.780], [3.251, 0.310, 1.793], [3.255, 0.294, 1.805], [3.263, 0.282, 1.817], [3.276, 0.275, 1.829], [3.293, 0.271, 1.841], [3.314, 0.272, 1.852], [3.347, 0.275, 1.867], [3.379, 0.278, 1.882], [3.412, 0.281, 1.897], [3.444, 0.284, 1.912], [3.477, 0.287, 1.926], [3.509, 0.290, 1.940], [3.542, 0.292, 1.954], [3.574, 0.295, 1.968], [3.607, 0.297, 1.981], [3.639, 0.299, 1.994], [3.672, 0.301, 2.007], [3.704, 0.303, 2.020], [3.737, 0.305, 2.034], [3.769, 0.307, 2.047], [3.810, 0.314, 2.062], [3.841, 0.326, 2.069], [3.862, 0.343, 2.068], [3.872, 0.367, 2.060], [3.872, 0.396, 2.043], [3.862, 0.431, 2.019], [3.846, 0.470, 1.988], [3.830, 0.509, 1.957], [3.814, 0.547, 1.926], [3.798, 0.585, 1.894], [3.783, 0.623, 1.861], [3.767, 0.661, 1.828], [3.751, 0.698, 1.795], [3.735, 0.735, 1.761], [3.719, 0.771, 1.726], [3.703, 0.807, 1.692], [3.687, 0.843, 1.656], [3.671, 0.879, 1.621], [3.655, 0.913, 1.584], [3.639, 0.948, 1.548], [3.632, 0.961, 1.532], [3.623, 0.972, 1.518], [3.612, 0.982, 1.504], [3.599, 0.989, 1.490], [3.584, 0.995, 1.477], [3.568, 0.998, 1.464], [3.559, 0.999, 1.457], [3.549, 1.001, 1.450], [3.540, 1.002, 1.443], [3.530, 1.003, 1.436], [3.521, 1.005, 1.428], [3.511, 1.006, 1.421], [3.501, 1.007, 1.414], [3.492, 1.008, 1.407], [3.482, 1.009, 1.399], [3.473, 1.010, 1.392], [3.463, 1.012, 1.385], [3.454, 1.013, 1.377], [3.444, 1.014, 1.370], [3.435, 1.015, 1.362], [3.402, 1.015, 1.339], [3.375, 1.009, 1.325], [3.353, 0.997, 1.321], [3.336, 0.978, 1.325], [3.324, 0.954, 1.339], [3.317, 0.923, 1.363], [3.313, 0.883, 1.395], [3.308, 0.842, 1.427], [3.303, 0.801, 1.459], [3.299, 0.760, 1.490], [3.294, 0.718, 1.521], [3.289, 0.676, 1.551], [3.284, 0.634, 1.581], [3.280, 0.591, 1.611], [3.275, 0.548, 1.640], [3.270, 0.505, 1.669], [3.265, 0.462, 1.698], [3.260, 0.418, 1.725], [3.256, 0.374, 1.753]],
};
const s3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
/* Umfangswinkel t des Hautpunkts, der (x, y, z) am nächsten liegt (am Scheitel ist z genauer als y) */
function tNear(x, y, z) { let a = 0, b = PI / 2; const f = t => { const q = fpt(x, t); return (q[1] - y) ** 2 + (q[2] - z) ** 2; }; for (let i = 0; i < 60; i++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (f(m1) < f(m2)) b = m2; else a = m1; } return (a + b) / 2; }
/* Umlaufsinn wie bei den früheren Umrissen (positive Fläche in x, t), sonst zeigen Scheibe und Innenseite nach der falschen Seite. */
const areaXT = P => P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
const CWIN = Object.keys(CW_PTS).map(n => { let P = CW_PTS[n].map(p => [p[0], tNear(p[0], p[1], p[2])]); if (areaXT(P) < 0) P = P.reverse(); const c = P.reduce((m, p) => [m[0] + p[0] / P.length, m[1] + p[1] / P.length], [0, 0]); return { n, P, c }; });
const NLG_BAY = { x0: 3.15, x1: 7.35, hz: 0.72 }, MLG_BAY = { x0: GEARX.main - 2.4, x1: GEARX.main + 2.4 };

/* Hauttextur für einen Rumpfabschnitt xa..xb: Farbe und Ausschnitte (Alpha). Der Bug bekommt eine eigene, feinere Textur. */
function makeSkin(xa, xb, TW, TH) {
  const K = TW / (xb - xa) / 107;
  const mk = col => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const q = c.getContext('2d'); q.fillStyle = col; q.fillRect(0, 0, TW, TH); return q; };
  const C = mk(LIV.white), A = mk('#fff');
  const PX = x => (x - xa) / (xb - xa) * TW, PY = t => (1 - (t + PI / 2) / TAU) * TH;
  const inX = (x0, x1) => x1 > xa - 0.5 && x0 < xb + 0.5;
  const path = (q, pts) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.closePath(); };
  const xy = (x, y, side) => [PX(x), PY(tOf(x, y, side))];
  const fill = (q, pts, col) => { path(q, pts); q.fillStyle = col; q.fill(); };
  const stroke = (q, pts, col, w) => { path(q, pts); q.strokeStyle = col; q.lineWidth = w * K; q.lineJoin = 'round'; q.stroke(); };
  function rr(x0, x1, y0, y1, r, side) {
    const P = [], n = 6, arc = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + PI / 2 * i / n; P.push(xy(cx + r * Math.cos(a), cy + r * Math.sin(a), side)); } };
    arc(x1 - r, y1 - r, 0); arc(x0 + r, y1 - r, PI / 2); arc(x0 + r, y0 + r, PI); arc(x1 - r, y0 + r, 3 * PI / 2); return P;
  }
  /* Feld auf der Rumpfunterseite, symmetrisch zur Mitte: die Naht der Textur liegt am Kiel, darum zwei Hälften */
  const under = (x0, x1, hz) => [1, -1].map(sg => { const P = []; stepsBy(x0, x1, 0.1).forEach(x => P.push([PX(x), PY(tOfZ(x, hz * sg, false))])); stepsBy(x1, x0, 0.1).forEach(x => P.push([PX(x), sg > 0 ? TH + 4 : -4])); return P; });
  /* Bauch leicht abgedunkelt: gibt dem weissen Rumpf Tiefe */
  [[0, 0.2, 0], [1, 0.8, TH]].forEach(g => { const gr = C.createLinearGradient(0, g[2], 0, g[1] * TH); gr.addColorStop(0, 'rgba(150,160,172,.50)'); gr.addColorStop(0.55, 'rgba(170,180,190,.16)'); gr.addColorStop(1, 'rgba(190,198,206,0)'); C.fillStyle = gr; C.fillRect(0, Math.min(g[2], g[1] * TH), TW, 0.2 * TH); });
  /* Am Radom (eigenes Netz ohne Textur) beginnt die Abdunklung weich, sonst zeichnet sich der Stoss am Kinn ab */
  if (xa < 1) { const gr = C.createLinearGradient(0, 0, PX(4.8), 0); gr.addColorStop(0, LIV.white); gr.addColorStop(0.24, LIV.white); gr.addColorStop(1, 'rgba(246,247,248,0)'); C.fillStyle = gr; C.fillRect(0, 0, PX(4.8), TH); }
  /* Lackierung «Horizont»: Band und dunkler Bauch auf beiden Seiten; f0 = Unterkante (ohne: bis zum Kiel), f1 = Oberkante */
  const hzX = stepsBy(Math.max(2.0, xa - 0.3), Math.min(LEN, xb), 0.1);
  const hzFill = (f0, f1, col) => SIDES.forEach(side => {
    const P = hzX.map(x => xy(x, f1(x), side));
    hzX.slice().reverse().forEach(x => P.push(f0 ? xy(x, f0(x), side) : [PX(x), side > 0 ? TH + 4 : -4]));
    fill(C, P, col);
  });
  hzFill(x => HZ(x) - 0.08, x => HZ(x) + HZW(x), LIV.sky); hzFill(null, HZ, LIV.night);
  /* Blechstösse: Rumpfsektionen und Längsnähte */
  C.fillStyle = 'rgba(92,104,118,.30)';
  [XN, 19.6, 27.9, 41.2, 50.5, 57.6, 64.4].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  C.fillStyle = 'rgba(92,104,118,.20)';
  for (let x = 4.6; x < 70; x += 2.54) C.fillRect(PX(x) - K * 0.5, 0, K, TH);
  [0.20, 1.05, -0.42].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(Math.max(xa, 4.4)), PY(q) - K * 0.7, PX(70) - PX(Math.max(xa, 4.4)), 1.4 * K)));
  /* Längsnaht im dunklen Bauch: dort dunkel und schmal, ein heller Strich sähe wie eine aufgesetzte Leiste aus */
  C.fillStyle = 'rgba(2,5,20,.45)'; [-1.12, PI + 1.12].forEach(q => C.fillRect(PX(Math.max(xa, 4.4)), PY(q) - K * 0.35, PX(70) - PX(Math.max(xa, 4.4)), 0.7 * K));
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2; if (!inX(x0, x1)) return;
      stroke(C, rr(x0 - 0.016, x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.13, side), '#6c7682', 3.2);
      /* schmales Türfenster in der Türmitte auf Höhe der Kabinenfenster */
      fill(C, rr(d.x - 0.10, d.x + 0.10, d.y0 + 0.86, d.y0 + 1.22, 0.08, side), '#9aa3ad'); fill(C, rr(d.x - 0.078, d.x + 0.078, d.y0 + 0.882, d.y0 + 1.198, 0.07, side), '#101820');
      fill(C, rr(x0 + 0.12, x0 + 0.40, d.y0 + 0.80, d.y0 + 0.90, 0.02, side), '#5b6670');
      stroke(C, rr(x0 + 0.06, x1 - 0.06, d.y0 + 0.02, d.y0 + 0.30, 0.03, side), 'rgba(92,104,118,.35)', 1.6);
      fill(A, rr(x0, x1, d.y0, d.y1, 0.12, side), '#000');
    });
    [[WIN, WINX], [WINU, WINUX]].forEach(G => G[1].forEach(xx => {
      const Wd = G[0]; if (!inX(xx - 0.3, xx + 0.3)) return;
      fill(C, rr(xx - Wd.w / 2 - 0.03, xx + Wd.w / 2 + 0.03, Wd.y0 - 0.03, Wd.y1 + 0.03, 0.165, side), '#c3c9cf');
      fill(C, rr(xx - Wd.w / 2 - 0.012, xx + Wd.w / 2 + 0.012, Wd.y0 - 0.012, Wd.y1 + 0.012, 0.15, side), '#6f7a85');
      fill(A, rr(xx - Wd.w / 2, xx + Wd.w / 2, Wd.y0, Wd.y1, 0.135, side), '#000');
    }));
    if (inX(1.5, 4.0)) CWIN.forEach(W => { const P = W.P.map(p => [PX(p[0]), PY(side > 0 ? p[1] : PI - p[1])]); stroke(C, P, '#2a3038', 4); fill(A, P, '#000'); });
    /* statische Druckabnehmer und Markierungen am Bug */
    if (inX(3, 6)) [[4.15, -0.85], [4.35, -0.85], [4.25, -1.1]].forEach(q => { const o = xy(q[0], q[1], side); C.fillStyle = '#9098a0'; C.beginPath(); C.arc(o[0], o[1], 3.2 * K, 0, TAU); C.fill(); });
  });
  /* APU-Auslass links am Heckkonus */
  CARGO.forEach(d => { if (!inX(d.x0, d.x1)) return; stroke(C, rr(d.x0 - 0.016, d.x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.09, -1), '#6c7682', 3.2); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.08, -1), '#000'); });
  if (inX(NLG_BAY.x0, NLG_BAY.x1)) under(NLG_BAY.x0, NLG_BAY.x1, NLG_BAY.hz).forEach(P => fill(A, P, '#000'));
  [[14.0, 15.4], [24.0, 25.2], [55.0, 56.1]].forEach(q => { if (inX(q[0], q[1])) under(q[0], q[1], 0.5).forEach(P => stroke(C, P, 'rgba(92,104,118,.6)', 2.2)); });
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas); aTex.anisotropy = Math.min(8, MAXANI);
  return { tex, aTex };
}
const SKIN_N = makeSkin(0, XN, LOW ? 1024 : 2048, LOW ? 2048 : 4096), SKIN = makeSkin(XN, LEN, LOW ? 4096 : 8192, LOW ? 1024 : 2048);

/* Schriftzug eben in (x, y) gezeichnet und über die Höhe y auf die Haut gelegt: «ATPLReady» zwischen Haupt- und Oberdeckfenstern,
   kleinere Zeile „A380“ hinter Tür M4 */
function decal(lines, x0, yB, capH) {
  const k = LOW ? 110 : 200, q0 = document.createElement('canvas').getContext('2d');
  const W = lines.map(l => { q0.font = l[2] + ' ' + capH / 0.70 * k + 'px ' + FONT_LIV; return q0.measureText(l[0]).width; });
  const gap = 0.03 * capH / 0.7 * k, pad = 0.05 * k, yT = yB + capH * 1.12, yL = yB - capH * 0.40;
  const cvs = document.createElement('canvas'); cvs.width = Math.ceil(W.reduce((a, b) => a + b, 0) + gap * (W.length - 1) + 2 * pad); cvs.height = Math.ceil((yT - yL) * k);
  const q = cvs.getContext('2d'), by = (yT - yB) * k; let x = pad;
  lines.forEach((l, i) => { q.font = l[2] + ' ' + capH / 0.70 * k + 'px ' + FONT_LIV; q.fillStyle = l[1]; q.fillText(l[0], x, by); x += W[i] + gap; });
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  return { tex, x0, x1: x0 + cvs.width / k, yT, yL };
}
const TITLE = decal([['ATPL', LIV.navy, '700'], ['Ready', LIV.sky, '600']], 7.5, 0.62, 1.10);
const TYPE = decal([['A380', LIV.navy, '700']], 41.4, 0.70, 0.62);

let c;
c = comp({
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [20, 4.3, 1.0],
  text: 'The A380 fuselage has two storeys along its whole length: main deck below, upper deck above, and the cargo hold underneath. The cross-section is not a circle but a tall oval (7.14 m wide, 8.41 m high), so both decks have standing height and full width. The cockpit sits between the decks, at about half height, and is reached from the main deck by a short staircase. The skin is mostly aluminium; the forward upper fuselage shell is made of GLARE, a laminate of aluminium and glass fibre that slows cracks.',
  facts: [['Overall length', '72.73 m (fuselage alone 70.40 m)'], ['Fuselage width', '7.14 m'], ['Fuselage height', '8.41 m'], ['Cabin width', 'Main deck 6.54 m, upper deck 5.80 m'], ['Material', 'Aluminium, GLARE in the upper fuselage shell, CFRP at the tail and pressure bulkhead']],
  parts: ['Outer skin', 'Main deck cabin windows', 'Upper deck windows', 'Cockpit windows', 'Tail cone', 'Inside']
});
(function () {
  const mI = c.m(0xdcd8cf, { metal: 0, rough: 0.85, side: T.BackSide, glow: 0xdcd8cf, gi: 0.22 }); mI.userData.noHi = true;
  const skinMat = (S, alpha) => { const m = c.m(0xffffff, paint({ map: S.tex })); if (alpha) { m.alphaMap = S.aTex; m.alphaTest = 0.5; } return m; };
  const mN = skinMat(SKIN_N, true), mM = skinMat(SKIN, true), mIN = mI.clone(), mIM = mI.clone(); c.mats.push(mIN, mIM);
  mIN.alphaMap = SKIN_N.aTex; mIM.alphaMap = SKIN.aTex; mIN.alphaTest = mIM.alphaTest = 0.5;
  const gN = gridGeo(uniq(stepsBy(0.60, 5.0, 0.04).concat(stepsBy(5.0, XN, 0.2))), TS, (xx, t) => fpt(xx, t), { uv: noseUV, nrm: fnrm });
  const gM = gridGeo(uniq(stepsBy(XN, 50.0, 0.5).concat(stepsBy(50.0, 68.5, 0.3), stepsBy(68.5, LEN, 0.1))), TS, (xx, t) => fpt(xx, t), { uv: skinUV, nrm: fnrm });
  c.add(gN, mN, null, 'Outer skin, nose section'); c.add(gN, mIN, null, 'Inside of the skin', { cast: false, recv: false });
  c.add(gM, mM, null, 'Outer skin'); c.add(gM, mIM, null, 'Inside of the skin', { cast: false, recv: false });
  /* Heckschneide: der Konus endet in einer senkrechten Kante */
  c.add(gridGeo([0, 1], TS, (k, t) => { const p = fpt(LEN, t); return k ? [LEN + 0.05, p[1], 0] : p; }), c.m(NIGHT, paint({ side: T.DoubleSide })), null, 'Tail cone');
  [TITLE, TYPE].forEach((D, k) => {
    const xs = stepsBy(D.x0, D.x1, 0.1), xm = (D.x0 + D.x1) / 2, m = c.m(0xffffff, { map: D.tex, metal: 0, rough: 0.6, side: T.FrontSide, env: 0.3 });
    m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4;
    SIDES.forEach(side => {
      const ts = range(tOf(xm, D.yL, side), tOf(xm, D.yT, side), 24);
      c.add(gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.006), { flip: side < 0, uv: (xx, t) => { const u = (xx - D.x0) / (D.x1 - D.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - D.yL) / (D.yT - D.yL)]; } }), m, null, k ? 'Type designation A380' : 'ATPLReady lettering', { cast: false });
    });
  });
  /* Scheiben: aussen dunkel spiegelnd, innen fast klar. Kabinenfenster als kleine Felder hinter den Ausschnitten */
  const mG1 = c.m(0x0a1016, { metal: 0.85, rough: 0.05, op: 0.92, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.10, side: T.BackSide });
  mG1.envMapIntensity = 0.8; FUS.glass = [mG1, mG2];   // auf den Fotos wirken die Scheiben fast schwarz
  const G = [];
  SIDES.forEach(side => [[WIN, WINX], [WINU, WINUX]].forEach(Gr => Gr[1].forEach(xx => {
    const Wd = Gr[0], ts = range(tOf(xx, Wd.y0 - 0.03, side), tOf(xx, Wd.y1 + 0.03, side), 2);
    G.push(gridGeo([xx - Wd.w / 2 - 0.03, xx, xx + Wd.w / 2 + 0.03], ts, (x, t) => fpt(x, t, -0.03), { flip: side < 0 }));
  })));
  /* Cockpitscheiben und Rahmen als eigene Geometrie über dem Ausschnitt */
  const FR = [], GC = [];
  SIDES.forEach(side => CWIN.forEach(W => {
    const n = W.P.length, idx = range(0, n, n).map(i => i % n), T2 = t => side > 0 ? t : PI - t;
    const at = (i, k, off) => { const p = W.P[i], x = lerp(W.c[0], p[0], k), t = lerp(W.c[1], p[1], k); return fpt(x, T2(t), off); };
    const kk = i => 0.021 / (s3(W.P[i][0], W.P[i][1]).distanceTo(s3(W.c[0], W.c[1])) || 1);
    FR.push(gridGeo(idx, [0, 1, 2, 3], (i, j) => { const k = kk(i); return at(i, [1 + k * 0.9, 1 + k * 0.5, 1 - k * 0.5, 1 - k * 1.1][j], [0.001, 0.012, 0.012, -0.02][j]); }, { flip: side > 0 }));
    GC.push(gridGeo(idx, [0, 0.3, 0.6, 0.85, 1.02], (i, k) => at(i, Math.max(k, 0.001), -0.02), { flip: side > 0 }));
  }));
  const gCab = merge(G), gCk = merge(GC);
  c.add(gCab, mG1, null, 'Cabin windows', { cast: false, recv: false }); c.add(gCab, mG2, null, 'Cabin windows', { cast: false, recv: false });
  c.add(gCk, mG1, null, 'Cockpit windows', { cast: false, recv: false }); c.add(gCk, mG2, null, 'Cockpit windows', { cast: false, recv: false });
  c.add(merge(FR), c.m(0xf2f3f4, paint({ side: T.DoubleSide })), null, 'Cockpit window frames', { cast: false });   // Pfosten in Rumpffarbe, nur die Dichtung dunkel (Foto 9V-SKA)
  /* Mittelpfosten und Scheibenwischer */
  const wip = [];
  /* Wischer liegen in Ruhe waagrecht unter der Frontscheibe, Drehpunkt innen beim Mittelpfosten (Fotos 9V-SKA, A6-EEA) */
  const xOnSkin = (y, z) => { let a = 0.8, b = 3.5; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (halfW(m, y) < z) a = m; else b = m; } return (a + b) / 2; };
  const WE = pchip([[0.15, 0.470], [0.30, 0.452], [0.50, 0.447], [0.70, 0.490], [0.86, 0.540]]), wEdge = z => WE(z) - 0.035, wp = (z, o) => { const y = wEdge(z), x = xOnSkin(y, z), p = fpt(x, tOfZ(x, z, true), o); return V(p[0], p[1], p[2]); };
  SIDES.forEach(side => {
    const S = (z, o) => { const v = wp(z, o); v.z *= side; return v; };
    wip.push(sph(0.026, ...S(0.15, 0.012).toArray()), rod(S(0.15, 0.03), S(0.46, 0.03), 0.011, 6));
    for (let i = 0; i < 6; i++) wip.push(rod(S(0.22 + i * 0.1, 0.022), S(0.32 + i * 0.1, 0.022), 0.008, 5), rod(S(0.22 + i * 0.1, 0.034), S(0.32 + i * 0.1, 0.034), 0.006, 5));
  });
  c.add(merge(wip), c.m(0x1b1f24, { metal: 0.4, rough: 0.5 }), null, 'Windshield wipers', { cast: false });
  /* Heck: Auslass der APU in der Spitze des Heckkonus */
  c.add(merge([cyl(0.30, 0.30, 0.10, 'x', LEN + 0.02, YC(LEN), 0, 24), cyl(0.24, 0.24, 0.12, 'x', LEN + 0.03, YC(LEN), 0, 24)]), c.m(0x8d949b, { metal: 0.7, rough: 0.4 }), null, 'APU exhaust');
})();

c = comp({
  id: 'radom', name: 'Radome', short: 'Radome', cat: 'Avionics and lights', ata: '53', color: 0xd9dde2, cast: true, anchor: [0.5, 0.1, 0.7],
  text: 'The composite nose cap is transparent to radar waves. Behind it the weather radar antenna turns; below it sits the glide slope receiver. The radome swings up for maintenance.',
  facts: [['Material', 'Glass-fibre sandwich'], ['Behind it', 'Weather radar with windshear warning, glide slope antennas']],
  parts: ['Radome', 'Weather radar antenna']
});
(function () {
  const xs = uniq([1e-6, 0.0003, 0.001, 0.003, 0.006, 0.01, 0.02, 0.035, 0.06, 0.08].concat(stepsBy(0.1, 0.60, 0.025)));   // endet genau am ersten Ring der Bugsektion
  c.add(gridGeo(xs, TS, (xx, t) => fpt(xx, t), { nrm: fnrm }), c.m(0xf6f7f8, paint()), null, 'Radome');
})();
const RADAR = new T.Group(); RADAR.position.set(0.75, -1.40, 0); byId.radom.g.add(RADAR);
RADAR.add(new T.Mesh(merge([cyl(0.42, 0.42, 0.05, 'x', 0, 0, 0, 30), cyl(0.05, 0.05, 0.30, 'x', 0.18, 0, 0, 10)]), byId.radom.m(0x7f8a95, { metal: 0.6, rough: 0.4 })));

c = comp({
  id: 'tueren', name: 'Doors', short: 'Doors', cat: 'Cabin and cargo', ata: '52', color: 0xe2e6ea, cast: true, anchor: [22.9, 0.6, 3.3],
  text: 'The A380 has five doors on the main deck (M1 to M5) and three on the upper deck (U1 to U3) on each side, 16 passenger doors in all. All are plug doors: cabin pressure presses them into the frame. They open electrically: first they lift, then they swing outwards and forwards against the fuselage. Door M3 over the wing is an emergency exit. Low on the right are the cargo doors for the forward and aft holds and the bulk hold.',
  facts: [['Main and upper deck doors', '1.07 × 1.90 m, 5 + 3 per side'], ['Door sill', 'Main deck about 5.1 m, upper deck about 7.9 m above ground'], ['Escape slides', 'in every door, dual lane; on the upper deck up to 8 m high'], ['Forward and aft cargo door', '2.70 × 1.70 m each'], ['Bulk cargo door', '0.95 × 0.95 m']],
  parts: ['Cabin doors M1–M5', 'Upper deck doors U1–U3', 'Cargo doors', 'Escape slide packs'],
});
const ANIM = { doors: [], cargo: [], slats: [], kru: [], flaps: [], flaperon: [], ail: [], spoil: [], elev: [], ths: [], rud: [], fold: [] };
(function () {
  const mIn = c.m(0xd2ccc0, { rough: 0.7, side: T.BackSide }); FUS.doorMat = [SKIN_N, SKIN].map(S => c.m(0xffffff, paint({ map: S.tex })));
  SIDES.forEach(side => DOORS.forEach(d => {
    const g = new T.Group(); c.g.add(g);
    /* Der Ausschnitt in der Haut liegt zwischen zwei Höhen; im verjüngten Heck gehört dazu an jeder Stelle ein anderer Umfangswinkel */
    const xs = range(d.x - d.w / 2, d.x + d.w / 2, 6), tt = (xx, v) => lerp(tOf(xx, d.y0, side), tOf(xx, d.y1, side), v), UV = d.x < XN ? noseUV : skinUV;
    const geo = gridGeo(xs, range(0, 1, 14), (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: side < 0, uv: (xx, v) => UV(xx, tt(xx, v)) });
    c.add(geo, FUS.doorMat[d.x < XN ? 0 : 1], g, 'Door ' + d.n + (side > 0 ? ' left' : ' right')); c.add(geo, mIn, g, 'Door ' + d.n);
    ANIM.doors.push({ g, w: d.w, side });
  }));
  const mC = FUS.doorMat[1];   // Frachttüren tragen die Hauttextur: Band und dunkler Bauch laufen über sie hinweg
  CARGO.forEach(d => {
    const tTop = tOf((d.x0 + d.x1) / 2, d.y1, -1), A = fv3(d.x0, tTop, 0.01), B = fv3(d.x1, tTop, 0.01);
    const p = pivot(c.g, B, A); const vs = range(0, 1, 10), tt = (xx, v) => lerp(tOf(xx, d.y0, -1), tOf(xx, d.y1, -1), v);
    c.add(gridGeo(range(d.x0, d.x1, 6), vs, (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: true, uv: (xx, v) => skinUV(xx, tt(xx, v)) }), mC, p.inner, d.nm);
    c.add(gridGeo(range(d.x0, d.x1, 6), vs, (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: true }), mIn, p.inner, d.nm);
    ANIM.cargo.push(p);
  });
})();

c = comp({
  id: 'verkleidung', name: 'Wing-to-body fairing', short: 'Fairing', cat: 'Structure', ata: '53', color: 0xdfe3e7, cast: true, recv: true, clip: true, anchor: [33, -3.4, 2.8],
  text: 'The large belly fairing smooths the junction between wing and fuselage. Below it lie the centre wing box, the bays of the wing and body gears, three air conditioning packs and many lines. It is made of light composite panels and carries no loads.',
  facts: [['Length', 'approx. 22 m'], ['Material', 'Composite sandwich'], ['Below it', 'Centre wing box, gear bays, 3 packs']],
  parts: ['Belly fairing', 'Access panels']
});
(function () {
  /* Umriss aus der Airbus-Seiten- und Vorderansicht: Bauch bis 0,7 m unter dem Kiel, rund 8,3 m breit */
  /* Unterkante nach der Seitenansicht (Bild 2-2-0) und der Bodenfreiheit BF1 = 1,66 m: 0,6 m unter dem Kiel zwischen den Fahrwerken */
  const yb = pchip([[17.0, -3.98], [18.5, -4.10], [20, -4.17], [22, -4.35], [24, -4.49], [26, -4.61], [28, -4.68], [30, -4.71], [36, -4.71], [38, -4.62], [40, -4.51], [42, -4.39], [44, -4.23], [45.5, -4.10], [47, -3.98]]);
  const yt = pchip([[17.0, -1.9], [36, -1.9], [42, -2.2], [47, -2.9]]);
  const wd = pchip([[17.0, 2.0], [18.5, 2.7], [20, 3.1], [22, 3.5], [26, 3.95], [30, 4.12], [37, 4.12], [40, 3.85], [42, 3.55], [44.5, 2.95], [47, 2.1]]);
  const secs = stepsBy(17.0, 47.0, 0.35).map(x => ({ x, y0: yb(x), y1: yt(x), w: wd(x) }));
  const g = loft(secs, 2.4, 48);
  c.add(g, c.m(NIGHT, paint()), null, 'Belly fairing');
})();
