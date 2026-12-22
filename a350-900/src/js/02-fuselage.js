/* ====================== RUMPF, RADOM, TÜREN, VERKLEIDUNG ====================== */
/* Lackierung ATPLReady «Horizont», von Dejan am 14.12.2026 für alle Flugzeuge gewählt (Vorlage: A321neo des Projekts): weisser Rumpf über
   nachtblauem Bauch, ein signalblaues Band wird nach hinten breiter und steigt vor der Seitenflosse über den Rumpfrücken; Heck, Leitwerk,
   Gondeln, Bauchverkleidung und Flügelspitzen nachtblau; Ring mit AR-Monogramm auf Leitwerk und Gondeln. */
const LIV = { navy: '#081446', sky: '#0868e2', night: '#0b1a47', tail: '#0b1a47', white: '#f6f7f8' }, NIGHT = 0x0b1a47;
/* Oberkante des dunklen Rumpfbodens in der Seitenansicht (x, y); hinter dem Flügel steigt sie mit der Pfeilung der Seitenflosse an */
const HZ = pchip([[2.0, -2.55], [4.0, -2.36], [7, -2.08], [11, -1.88], [17, -1.78], [26, -1.72], [36, -1.68], [42, -1.64], [46.5, -1.38], [49.8, -0.72], [52.3, 0.28], [54.3, 1.42], [56.0, 2.68], [57.4, 3.95], [70, 4.1]]);
const HZW = x => 0.13 + 0.66 * sstep(26, 51, x);                   // Höhe des hellblauen Bands darüber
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
/* Türen nach dem Airbus-Handbuch (Bild 2-2-0 und 2-7-0): Mitte x ab Nase; Türrahmen 1,26 m breit, Tür aussen rund 1,16 × 2,05 m.
   Vier Türpaare (Typ A). */
const DOORS = [{ n: 1, x: 6.82, w: 1.16, h: 2.05 }, { n: 2, x: 18.86, w: 1.16, h: 2.05 }, { n: 3, x: 37.93, w: 1.16, h: 2.05 }, { n: 4, x: 52.55, w: 1.16, h: 2.05 }];
DOORS.forEach(d => { d.y0 = FLOOR - 0.02; d.y1 = d.y0 + d.h; });
/* Frachttüren: vorn und hinten rechts (Öffnung 2,40 × 1,76 m, Mitte 11,68 bzw. 47,30 m), Bulk-Tür links (0,95 × 0,76 m, Mitte 49,99 m).
   Schwellen nach den Bodenfreiheiten: 3,08 m (vorn) und 3,31 m (hinten) über Grund. */
const CARGO = [{ x0: 10.405, x1: 12.955, y0: -2.40, y1: -0.64, side: -1, nm: 'Forward cargo door' }, { x0: 46.025, x1: 48.575, y0: -2.33, y1: -0.57, side: -1, nm: 'Aft cargo door' }, { x0: 49.515, x1: 50.465, y0: -2.30, y1: -1.50, side: 1, nm: 'Bulk cargo door' }];
/* Kabinenfenster: Teilung 0,635 m (25 Zoll), rund 0,29 × 0,46 m; Gruppen in der Airbus-Seitenansicht ausgemessen. [x des ersten Fensters, Anzahl] */
const WIN = { y0: FLOOR + 0.82, y1: FLOOR + 1.28, w: 0.29 }, WINX = [];
[[8.34, 13], [20.41, 27], [39.51, 19]].forEach(g => { for (let i = 0; i < g[1]; i++) WINX.push(g[0] + i * 0.635); });
/* Cockpitfenster der linken Seite, alles aus einem Airbus-Foto genau von vorn (A350-900 im Hangar; Kamera aus Triebwerken, Fahrwerk,
   Seitenleitwerk und Rumpfumriss eingemessen, auf 2 px genau): Frontscheibe, Dichtungen der beiden Seitenfenster und Umriss der schwarzen
   Maske auf die Rumpfhaut zurückprojiziert, beide Seiten gemittelt (links und rechts auf 4 bis 10 mm gleich). Restabstand zu den
   Dichtungen im Foto im Mittel unter 1 cm. Gegenprobe am Airbus-Rendering von der Seite: Dessen Kamera lässt sich mit Bugumriss,
   Frontscheibe und Seitenfenstern gemeinsam einmessen (Seitenfenster auf 1 bis 2 cm, der Bugumriss wird dabei sogar genauer); die
   schwarze Maske, die dafür nicht benutzt wird, liegt dann auf 1 bis 5 cm auf dem Rendering (fit3/rpose10.py, resid.py, darkcmp.py).
   Die Seitenansicht der Airbus-Zeichnung ist hier schematisch (Seitenfenster rund 10 cm zu weit hinten). Pfosten zwischen den
   Seitenfenstern 7 cm wie im Rendering. Punkte (x, Umfangswinkel t), t = PI/2 oben, 0 links. Werkzeuge fit3/ (sidewin.py, rpose10.py). */
const CW_N = ["Windshield", "Side window", "Aft side window"];
const CW_PTS = [
  [[2.669,1.0965],[2.661,1.1174],[2.644,1.1396],[2.625,1.1619],[2.603,1.1843],[2.581,1.2070],[2.558,1.2300],[2.536,1.2534],[2.515,1.2772],[2.495,1.3014],[2.476,1.3259],[2.458,1.3506],[2.441,1.3758],[2.424,1.4011],[2.407,1.4268],[2.388,1.4530],[2.363,1.4783],[2.334,1.4976],[2.301,1.5099],[2.269,1.5150],[2.238,1.5172],[2.209,1.5177],[2.180,1.5177],[2.152,1.5177],[2.123,1.5176],[2.094,1.5173],[2.066,1.5169],[2.037,1.5162],[2.009,1.5155],[1.981,1.5141],[1.954,1.5111],[1.928,1.5062],[1.907,1.4966],[1.891,1.4822],[1.884,1.4612],[1.883,1.4369],[1.887,1.4098],[1.894,1.3817],[1.905,1.3527],[1.919,1.3232],[1.936,1.2938],[1.955,1.2644],[1.975,1.2351],[1.997,1.2063],[2.020,1.1779],[2.044,1.1497],[2.069,1.1221],[2.094,1.0953],[2.121,1.0690],[2.148,1.0428],[2.176,1.0177],[2.204,0.9932],[2.232,0.9694],[2.261,0.9462],[2.291,0.9250],[2.325,0.9090],[2.356,0.9027],[2.386,0.9055],[2.411,0.9147],[2.435,0.9250],[2.458,0.9361],[2.480,0.9473],[2.502,0.9589],[2.523,0.9709],[2.544,0.9830],[2.565,0.9953],[2.585,1.0079],[2.604,1.0207],[2.623,1.0338],[2.641,1.0471],[2.657,1.0615],[2.669,1.0776]],
  [[2.748,1.0057],[2.716,0.9950],[2.687,0.9805],[2.662,0.9643],[2.637,0.9474],[2.614,0.9301],[2.590,0.9126],[2.567,0.8951],[2.544,0.8772],[2.523,0.8586],[2.506,0.8388],[2.495,0.8184],[2.490,0.7982],[2.490,0.7787],[2.496,0.7606],[2.507,0.7442],[2.521,0.7292],[2.538,0.7154],[2.556,0.7023],[2.574,0.6895],[2.592,0.6770],[2.610,0.6646],[2.629,0.6524],[2.648,0.6406],[2.667,0.6291],[2.687,0.6179],[2.707,0.6069],[2.727,0.5961],[2.747,0.5853],[2.767,0.5748],[2.788,0.5646],[2.810,0.5549],[2.832,0.5455],[2.853,0.5362],[2.875,0.5271],[2.899,0.5187],[2.924,0.5120],[2.954,0.5092],[2.988,0.5156],[3.007,0.5321],[3.013,0.5494],[3.015,0.5664],[3.016,0.5831],[3.014,0.5996],[3.011,0.6158],[3.008,0.6322],[3.007,0.6489],[3.007,0.6659],[3.008,0.6831],[3.009,0.7004],[3.011,0.7177],[3.013,0.7352],[3.018,0.7530],[3.025,0.7709],[3.032,0.7888],[3.038,0.8067],[3.042,0.8246],[3.045,0.8425],[3.045,0.8601],[3.041,0.8772],[3.032,0.8935],[3.020,0.9090],[3.006,0.9237],[2.989,0.9377],[2.970,0.9509],[2.949,0.9633],[2.926,0.9749],[2.902,0.9854],[2.875,0.9945],[2.846,1.0021],[2.815,1.0076],[2.782,1.0097]],
  [[3.184,0.8186],[3.160,0.8050],[3.149,0.7883],[3.144,0.7715],[3.141,0.7548],[3.137,0.7382],[3.133,0.7216],[3.129,0.7050],[3.126,0.6885],[3.125,0.6722],[3.124,0.6561],[3.124,0.6401],[3.124,0.6241],[3.123,0.6081],[3.122,0.5921],[3.121,0.5761],[3.120,0.5603],[3.120,0.5446],[3.121,0.5291],[3.123,0.5139],[3.130,0.4996],[3.140,0.4864],[3.154,0.4747],[3.172,0.4645],[3.193,0.4560],[3.218,0.4494],[3.244,0.4444],[3.272,0.4404],[3.301,0.4369],[3.330,0.4338],[3.360,0.4312],[3.390,0.4289],[3.420,0.4269],[3.451,0.4257],[3.482,0.4256],[3.515,0.4268],[3.548,0.4298],[3.581,0.4353],[3.613,0.4443],[3.639,0.4567],[3.656,0.4713],[3.665,0.4863],[3.668,0.5010],[3.668,0.5153],[3.665,0.5294],[3.661,0.5433],[3.656,0.5571],[3.650,0.5705],[3.642,0.5837],[3.633,0.5967],[3.623,0.6095],[3.611,0.6220],[3.599,0.6342],[3.585,0.6463],[3.571,0.6582],[3.557,0.6702],[3.543,0.6824],[3.529,0.6945],[3.513,0.7060],[3.495,0.7166],[3.475,0.7269],[3.456,0.7373],[3.436,0.7476],[3.415,0.7576],[3.393,0.7671],[3.371,0.7766],[3.348,0.7859],[3.325,0.7951],[3.300,0.8038],[3.275,0.8118],[3.248,0.8185],[3.217,0.8221]]
];
const MASK_PTS = [[3.509,2.7328],[3.415,2.7423],[3.324,2.7413],[3.237,2.7339],[3.154,2.7225],[3.073,2.7078],[2.995,2.6900],[2.921,2.6691],[2.852,2.6453],[2.787,2.6186],[2.726,2.5898],[2.667,2.5592],[2.611,2.5268],[2.557,2.4926],[2.504,2.4568],[2.452,2.4200],[2.400,2.3818],[2.348,2.3426],[2.296,2.3021],[2.244,2.2604],[2.191,2.2175],[2.137,2.1732],[2.082,2.1281],[2.026,2.0810],[1.972,2.0308],[1.919,1.9773],[1.870,1.9203],[1.828,1.8588],[1.793,1.7921],[1.769,1.7202],[1.756,1.6436],[1.753,1.5647],[1.758,1.4859],[1.771,1.4097],[1.797,1.3385],[1.833,1.2727],[1.877,1.2121],[1.927,1.1557],[1.980,1.1028],[2.035,1.0532],[2.090,1.0064],[2.145,0.9615],[2.199,0.9174],[2.252,0.8745],[2.304,0.8330],[2.355,0.7925],[2.406,0.7531],[2.458,0.7151],[2.511,0.6785],[2.565,0.6433],[2.619,0.6095],[2.675,0.5774],[2.734,0.5469],[2.796,0.5185],[2.862,0.4923],[2.932,0.4689],[3.007,0.4484],[3.085,0.4310],[3.166,0.4166],[3.250,0.4056],[3.337,0.3989],[3.429,0.3996],[3.523,0.4115],[3.608,0.4359],[3.673,0.4713],[3.708,0.5127],[3.715,0.5550],[3.702,0.5956],[3.675,0.6338],[3.639,0.6699],[3.596,0.7046],[3.547,0.7381],[3.491,0.7705],[3.431,0.8021],[3.366,0.8335],[3.298,0.8651],[3.229,0.8971],[3.159,0.9295],[3.091,0.9626],[3.022,0.9967],[2.955,1.0319],[2.889,1.0686],[2.826,1.1073],[2.766,1.1482],[2.708,1.1914],[2.654,1.2369],[2.604,1.2854],[2.560,1.3370],[2.523,1.3918],[2.493,1.4500],[2.475,1.5117],[2.469,1.5758],[2.476,1.6396],[2.497,1.7009],[2.528,1.7585],[2.567,1.8126],[2.612,1.8636],[2.663,1.9116],[2.718,1.9568],[2.776,1.9995],[2.837,2.0400],[2.900,2.0785],[2.965,2.1152],[3.031,2.1505],[3.100,2.1846],[3.169,2.2174],[3.239,2.2497],[3.308,2.2816],[3.376,2.3131],[3.440,2.3444],[3.500,2.3760],[3.555,2.4085],[3.604,2.4420],[3.646,2.4768],[3.680,2.5133],[3.705,2.5521],[3.715,2.5932],[3.704,2.6356],[3.665,2.6765],[3.597,2.7105]];
const s3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
/* Umrisse mit geschlossenem Catmull-Rom-Spline verdichten (3 Punkte je Abschnitt, geht durch alle Messpunkte):
   runde Ecken ohne sichtbare Knicke, auch aus der Naehe vom Pilotensitz */
const smoothLoop = (P, k) => { const n = P.length, out = []; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n];
  for (let j = 0; j < k; j++) { const u = j / k, u2 = u * u, u3 = u2 * u; out.push([0, 1].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u3))); } } return out; };
const ptsOutline = (n, P0) => { const P = smoothLoop(P0, 3); return { n, P, c: P.reduce((m, p) => [m[0] + p[0] / P.length, m[1] + p[1] / P.length], [0, 0]) }; };
const CWIN = CW_PTS.map((P, i) => ptsOutline(CW_N[i], P)), CMASK = ptsOutline('Mask', MASK_PTS);
const NLG_BAY = { x0: 3.30, x1: 6.25, hz: 0.55 }, MLG_BAY = { x0: GEARX.main - 2.4, x1: GEARX.main + 2.4 };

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
  [XN, 17.4, 24.6, 41.2, 49.6, 57.6].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  C.fillStyle = 'rgba(92,104,118,.20)';
  for (let x = 4.6; x < 62; x += 2.54) C.fillRect(PX(x) - K * 0.5, 0, K, TH);
  [0.20, 1.05, -0.42, -1.12].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(4.4), PY(q) - K * 0.7, PX(62) - PX(4.4), 1.4 * K)));
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2; if (!inX(x0, x1)) return;
      stroke(C, rr(x0 - 0.016, x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.13, side), '#6c7682', 3.2);
      /* Türfenster mittig auf Höhe der Kabinenfenster */
      fill(C, rr(d.x - 0.12, d.x + 0.12, d.y0 + 0.90, d.y0 + 1.30, 0.09, side), '#9aa3ad'); fill(C, rr(d.x - 0.097, d.x + 0.097, d.y0 + 0.922, d.y0 + 1.278, 0.08, side), '#101820');
      fill(C, rr(x0 + 0.12, x0 + 0.40, d.y0 + 0.80, d.y0 + 0.90, 0.02, side), '#5b6670');
      stroke(C, rr(x0 + 0.06, x1 - 0.06, d.y0 + 0.02, d.y0 + 0.30, 0.03, side), 'rgba(92,104,118,.35)', 1.6);
      fill(A, rr(x0, x1, d.y0, d.y1, 0.12, side), '#000');
    });
    WINX.forEach(xx => {
      if (!inX(xx - 0.3, xx + 0.3)) return;
      fill(C, rr(xx - WIN.w / 2 - 0.03, xx + WIN.w / 2 + 0.03, WIN.y0 - 0.03, WIN.y1 + 0.03, 0.14, side), '#c3c9cf');
      fill(C, rr(xx - WIN.w / 2 - 0.012, xx + WIN.w / 2 + 0.012, WIN.y0 - 0.012, WIN.y1 + 0.012, 0.125, side), '#6f7a85');
      fill(A, rr(xx - WIN.w / 2, xx + WIN.w / 2, WIN.y0, WIN.y1, 0.115, side), '#000');
    });
    if (inX(1.1, 4.6)) { const P = CMASK.P.map(p => [PX(p[0]), PY(side > 0 ? p[1] : PI - p[1])]); fill(C, P, '#15191e'); }
    if (inX(1.1, 4)) CWIN.forEach(W => { const P = W.P.map(p => [PX(p[0]), PY(side > 0 ? p[1] : PI - p[1])]); stroke(C, P, '#2a3038', 4); fill(A, P, '#000'); });
    /* statische Druckabnehmer und Markierungen am Bug */
    if (inX(3, 6)) [[5.15, -0.55], [5.35, -0.55], [5.25, -0.80]].forEach(q => { const o = xy(q[0], q[1], side); C.fillStyle = '#9098a0'; C.beginPath(); C.arc(o[0], o[1], 3.2 * K, 0, TAU); C.fill(); });
  });
  CARGO.forEach(d => { if (!inX(d.x0, d.x1)) return; stroke(C, rr(d.x0 - 0.016, d.x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.09, d.side), '#6c7682', 3.2); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.08, d.side), '#000'); });
  if (inX(NLG_BAY.x0, NLG_BAY.x1)) under(NLG_BAY.x0, NLG_BAY.x1, NLG_BAY.hz).forEach(P => fill(A, P, '#000'));
  [[12.2, 13.4], [16.4, 17.4], [55.0, 55.9]].forEach(q => { if (inX(q[0], q[1])) under(q[0], q[1], 0.5).forEach(P => stroke(C, P, 'rgba(92,104,118,.6)', 2.2)); });
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas); aTex.anisotropy = Math.min(8, MAXANI);
  return { tex, aTex };
}
const SKIN_N = makeSkin(0, XN, LOW ? 1024 : 2048, LOW ? 2048 : 4096), SKIN = makeSkin(XN, LEN, LOW ? 4096 : 8192, LOW ? 1024 : 2048);

/* Schriftzug eben in (x, y) gezeichnet und über die Höhe y auf die Haut gelegt; kleinere Zeile „A350-900“ zwischen Tür 3 und 4 */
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
const TITLE = decal([['ATPL', LIV.navy, '700'], ['Ready', LIV.sky, '600']], 8.9, FLOOR + 1.58, 0.98);
const TYPE = decal([['A350-900', LIV.navy, '700']], 43.6, FLOOR + 1.54, 0.42);

let c;
c = comp({
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [20, 3.1, 1.0],
  text: 'The A350 fuselage is largely made of carbon fibre reinforced plastic (CFRP): each fuselage section consists of four large CFRP panels riveted onto CFRP frames. The material hardly fatigues and does not corrode; that is why the cabin may be kept at a 6,000 ft pressure altitude and the air may be more humid. Overall the aircraft is 53 % composite.',
  facts: [['Overall length', '66.80 m (fuselage alone 65.26 m)'], ['Fuselage width', '5.96 m'], ['Fuselage height', '6.09 m'], ['Cabin width', '5.61 m'], ['Material', 'CFRP panels on CFRP frames, floors of aluminium-lithium']],
  parts: ['Outer skin', 'Cabin windows', 'Cockpit windows', 'Tail cone', 'Inside']
});
(function () {
  const mI = c.m(0xdcd8cf, { metal: 0, rough: 0.85, side: T.BackSide, glow: 0xdcd8cf, gi: 0.22 }); mI.userData.noHi = true;
  const skinMat = (S, alpha) => { const m = c.m(0xffffff, paint({ map: S.tex })); if (alpha) { m.alphaMap = S.aTex; m.alphaTest = 0.5; } return m; };
  const mN = skinMat(SKIN_N, true), mM = skinMat(SKIN, true), mIN = mI.clone(), mIM = mI.clone(); c.mats.push(mIN, mIM);
  mIN.alphaMap = SKIN_N.aTex; mIM.alphaMap = SKIN.aTex; mIN.alphaTest = mIM.alphaTest = 0.5;
  const gN = gridGeo(uniq(stepsBy(1.10, 4.2, 0.05).concat(stepsBy(4.2, XN, 0.2))), TS, (xx, t) => fpt(xx, t), { uv: noseUV, nrm: fnrm });
  const gM = gridGeo(uniq(stepsBy(XN, 56.8, 0.8).concat(stepsBy(56.8, LEN, 0.3))), TS, (xx, t) => fpt(xx, t), { uv: skinUV, nrm: fnrm });
  c.add(gN, mN, null, 'Outer skin, nose section'); c.add(gN, mIN, null, 'Inside of the skin', { cast: false, recv: false });
  c.add(gM, mM, null, 'Outer skin'); c.add(gM, mIM, null, 'Inside of the skin', { cast: false, recv: false });
  /* Heckkonus: endet im runden Auslass der APU */
  { const S = sec(LEN); c.add(gridGeo([0, 0.25, 0.6, 1], TS, (k, t) => { const p = fpt(LEN, t), f = 1 - [0, 0.06, 0.12, 1][[0, 0.25, 0.6, 1].indexOf(k)]; return [LEN + [0, 0.01, 0.0, -0.25][[0, 0.25, 0.6, 1].indexOf(k)], S.yc + (p[1] - S.yc) * f, p[2] * f]; }), c.m(0x3a3f45, { metal: 0.6, rough: 0.45, side: T.DoubleSide }), null, 'APU exhaust'); }
  [TITLE, TYPE].forEach((D, k) => {
    const xs = stepsBy(D.x0, D.x1, 0.1), xm = (D.x0 + D.x1) / 2, m = c.m(0xffffff, { map: D.tex, metal: 0, rough: 0.6, side: T.FrontSide, env: 0.3 });
    m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4;
    SIDES.forEach(side => {
      const ts = range(tOf(xm, D.yL, side), tOf(xm, D.yT, side), 24);
      c.add(gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.006), { flip: side < 0, uv: (xx, t) => { const u = (xx - D.x0) / (D.x1 - D.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - D.yL) / (D.yT - D.yL)]; } }), m, null, k ? 'Type designation A350-900' : 'ATPLReady lettering', { cast: false });
    });
  });
  /* Scheiben: aussen dunkel spiegelnd, innen fast klar. Kabinenfenster als kleine Felder hinter den Ausschnitten */
  const mG1 = c.m(0x0b131c, { metal: 0.85, rough: 0.05, op: 0.86, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.10, side: T.BackSide });
  mG1.envMapIntensity = 1.5; FUS.glass = [mG1, mG2];
  const G = [];
  SIDES.forEach(side => WINX.forEach(xx => {
    const ts = range(tOf(xx, WIN.y0 - 0.03, side), tOf(xx, WIN.y1 + 0.03, side), 2);
    G.push(gridGeo([xx - WIN.w / 2 - 0.03, xx, xx + WIN.w / 2 + 0.03], ts, (x, t) => fpt(x, t, -0.03), { flip: side < 0 }));
  }));
  /* Cockpitscheiben und Rahmen als eigene Geometrie über dem Ausschnitt */
  const FR = [], GC = [];
  SIDES.forEach(side => CWIN.forEach(W => {
    const n = W.P.length, idx = range(0, n, n).map(i => i % n), T2 = t => side > 0 ? t : PI - t;
    const at = (i, k, off) => { const p = W.P[i], x = lerp(W.c[0], p[0], k), t = lerp(W.c[1], p[1], k); return fpt(x, T2(t), off); };
    /* schmaler, fast bündiger Rand (Dichtung) wie auf den Fotos: Scheibe nur wenige Millimeter versenkt */
    const kk = i => 0.016 / (s3(W.P[i][0], W.P[i][1]).distanceTo(s3(W.c[0], W.c[1])) || 1);
    FR.push(gridGeo(idx, [0, 1, 2, 3], (i, j) => { const k = kk(i); return at(i, [1 + k * 0.7, 1 + k * 0.3, 1 - k * 0.3, 1 - k * 0.9][j], [0.001, 0.004, 0.004, -0.008][j]); }, { flip: side > 0 }));
    GC.push(gridGeo(idx, [0, 0.3, 0.6, 0.85, 1.02], (i, k) => at(i, Math.max(k, 0.001), -0.008), { flip: side > 0 }));
  }));
  const gCab = merge(G), gCk = merge(GC);
  c.add(gCab, mG1, null, 'Cabin windows', { cast: false, recv: false }); c.add(gCab, mG2, null, 'Cabin windows', { cast: false, recv: false });
  /* Cockpitglas dunkler und stärker spiegelnd als die Kabinenfenster (Airbus-Bilder: dunkles, blaugraues Glas) */
  const mGC = c.m(0x0c1520, { metal: 0.9, rough: 0.04, op: 0.92, side: T.FrontSide }); mGC.envMapIntensity = 1.9; FUS.glass.push(mGC);
  c.add(gCk, mGC, null, 'Cockpit windows', { cast: false, recv: false }); c.add(gCk, mG2, null, 'Cockpit windows', { cast: false, recv: false });
  c.add(merge(FR), c.m(0x59616b, { metal: 0.5, rough: 0.35, side: T.DoubleSide }), null, 'Cockpit window frames', { cast: false });
  /* Scheibenwischer: in Ruhe senkrecht am Mittelpfosten geparkt (Airbus-Rendering), Drehpunkt unten neben dem Pfosten */
  const wip = [], WS = CWIN[0].P.map(p => fpt(p[0], p[1], 0)).filter(q => q[2] < 0.18);
  const wLo = WS.reduce((a, b) => b[1] < a[1] ? b : a), wHi = WS.reduce((a, b) => b[1] > a[1] ? b : a);
  SIDES.forEach(side => {
    const P = [0.10, 0.30, 0.55, 0.84].map(u => { const x = lerp(wLo[0], wHi[0], u); return s3(x, tOfZ(x, 0.115 * side, true), 0.03); });
    wip.push(rod(P[0], P[1], 0.012, 6), rod(P[1], P[3], 0.007, 5), rod(P[1].clone().add(V(0, 0, 0.014 * side)), P[3].clone().add(V(0, 0, 0.014 * side)), 0.009, 5), sph(0.026, P[0].x, P[0].y, P[0].z));
  });
  c.add(merge(wip), c.m(0x1b1f24, { metal: 0.4, rough: 0.5 }), null, 'Windshield wipers', { cast: false });
})();

c = comp({
  id: 'radom', name: 'Radome', short: 'Radome', cat: 'Avionics and lights', ata: '53', color: 0xd9dde2, cast: true, anchor: [0.5, 0.1, 0.7],
  text: 'The composite nose cap is transparent to radar waves. Behind it the weather radar antenna turns; below it sits the glide slope receiver. The radome swings up for maintenance.',
  facts: [['Material', 'Glass-fibre sandwich'], ['Behind it', 'Weather radar with windshear warning, glide slope antennas']],
  parts: ['Radome', 'Weather radar antenna']
});
(function () {
  const xs = uniq([1e-6, 0.0003, 0.001, 0.003, 0.006, 0.01, 0.02, 0.035, 0.06, 0.08].concat(stepsBy(0.1, 1.10, 0.04)));   // endet genau am ersten Ring der Bugsektion
  c.add(gridGeo(xs, TS, (xx, t) => fpt(xx, t), { nrm: fnrm }), c.m(0xf6f7f8, paint()), null, 'Radome');
})();
const RADAR = new T.Group(); RADAR.position.set(1.12, -1.20, 0); byId.radom.g.add(RADAR);
RADAR.add(new T.Mesh(merge([cyl(0.34, 0.34, 0.05, 'x', 0, 0, 0, 30), cyl(0.05, 0.05, 0.30, 'x', 0.18, 0, 0, 10)]), byId.radom.m(0x7f8a95, { metal: 0.6, rough: 0.4 })));

c = comp({
  id: 'tueren', name: 'Doors', short: 'Doors', cat: 'Cabin and cargo', ata: '52', color: 0xe2e6ea, cast: true, anchor: [18.86, 0.6, 3.1],
  text: 'The A350-900 has four large type A doors on each side. They are plug doors: cabin pressure presses them into the frame. To open, the door lifts, swings outwards on an arm and folds forward against the fuselage; in an emergency an assist actuator opens it automatically and the escape slide inflates. Low on the right are the large cargo doors for the forward and aft holds, at the rear left the small door to the bulk hold.',
  facts: [['Doors', 'Type A, frame 1.26 × 2.16 m, 4 per side'], ['Door sill', '5.0 to 5.3 m above ground'], ['Forward cargo door', 'Opening 2.40 × 1.76 m, right'], ['Aft cargo door', 'Opening 2.40 × 1.75 m, right'], ['Bulk door', '0.95 × 0.76 m, left'], ['Escape slides', 'in every door, dual lane']],
  parts: ['Cabin doors 1–4', 'Cargo doors', 'Escape slide packs']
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
    const sd = d.side, tTop = tOf((d.x0 + d.x1) / 2, d.y1, sd), A = fv3(d.x0, tTop, 0.01), B = fv3(d.x1, tTop, 0.01);
    const p = sd < 0 ? pivot(c.g, B, A) : pivot(c.g, A, B); const vs = range(0, 1, 10), tt = (xx, v) => lerp(tOf(xx, d.y0, sd), tOf(xx, d.y1, sd), v);
    c.add(gridGeo(range(d.x0, d.x1, 6), vs, (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: sd < 0, uv: (xx, v) => skinUV(xx, tt(xx, v)) }), mC, p.inner, d.nm);
    c.add(gridGeo(range(d.x0, d.x1, 6), vs, (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: sd < 0 }), mIn, p.inner, d.nm);
    ANIM.cargo.push(p);
  });
})();

c = comp({
  id: 'verkleidung', name: 'Wing-to-body fairing', short: 'Fairing', cat: 'Structure', ata: '53', color: 0xdfe3e7, cast: true, recv: true, clip: true, anchor: [31, -3.3, 2.6],
  text: 'The large belly fairing smooths the junction between wing and fuselage. Below it lie the centre wing box, the gear bays, the air conditioning packs and many lines. It is made of light composite panels and carries no loads.',
  facts: [['Length', 'approx. 22 m (x 20.5 to 42.5 m)'], ['Material', 'Composite sandwich'], ['Below it', 'Centre wing box, main gear bay, packs']],
  parts: ['Belly fairing', 'Access panels']
});
/* Umriss aus der Airbus-Seitenansicht und Draufsicht: Bauch bis 0,6 m unter dem Rumpf, hinten läuft die Verkleidung in den Rumpf aus */
const FAIR = {
  yb: pchip([[20.5, -2.95], [21, -3.1], [23, -3.35], [25, -3.5], [28, -3.62], [32, -3.62], [35, -3.58], [38, -3.42], [40, -3.25], [41.5, -3.1], [42.5, -2.95]]),
  yt: pchip([[20.5, -1.30], [38.0, -1.30], [40.5, -1.60], [42.5, -2.25]]),
  wd: pchip([[20.5, 2.2], [22, 2.8], [24, 3.2], [27, 3.4], [36, 3.4], [39, 3.2], [41, 2.7], [42.5, 2.0]]), n: 2.4
};
/* Punkt auf der Unterseite der Verkleidung bei der Breite z (off = Abstand nach aussen) */
FAIR.under = (x, z, off) => { const e = 2 / FAIR.n, w = FAIR.wd(x), y0 = FAIR.yb(x), y1 = FAIR.yt(x), ca = Math.pow(clamp(Math.abs(z) / w, 0, 1), 1 / e), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  const ny = -Math.pow(sa, 2 - e) / ((y1 - y0) / 2), nz = Math.sign(z || 1) * Math.pow(ca, 2 - e) / w, l = Math.hypot(ny, nz) || 1, o = off || 0;
  return [x, (y0 + y1) / 2 - (y1 - y0) / 2 * Math.pow(sa, e) + o * ny / l, z + o * nz / l]; };
(function () {
  const secs = stepsBy(20.5, 42.5, 0.35).map(x => ({ x, y0: FAIR.yb(x), y1: FAIR.yt(x), w: FAIR.wd(x) }));
  const g = loft(secs, FAIR.n, 48);
  c.add(g, c.m(NIGHT, paint()), null, 'Belly fairing');
})();
