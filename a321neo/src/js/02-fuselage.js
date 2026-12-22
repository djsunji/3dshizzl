/* ====================== RUMPFHAUT: LACK UND AUSSCHNITTE ====================== */
const ANIM = { slats: [], flaps: [], tabs: [], ail: [], spoil: [], elev: [], rud: [], ths: [], gearM: [], gearN: null, mDoors: [], nDoorsF: [], doors: [], cargo: [], radome: null, rat: null, apuFlap: null, steer: null, wheels: [] };
/* Lackierungen (Farben, Schriftzug, Formen): siehe 01c-livery.js */
const FONT_D = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
/* Türen: Mitte x, Breite, Unter- und Oberkante des Türblatts in der Haut. Die Stationen stehen in den Airbus-Unterlagen
   (Aircraft Characteristics A321, Kapitel 2-7-0, A321neo mit vier Türpaaren): 5,02 m, 13,84 m, 24,79 m und 36,58 m ab der Nase.
   1 und 4 sind Einstiegstüren (lichte Öffnung 0,81 × 1,85 m, das Blatt greift ringsum über den Rahmen), 2 und 3 die schmaleren
   Notausgangstüren (lichte Öffnung 0,76 m breit); unter ihnen sitzt aussen das Fach der Notrutsche (SLIDEBOX) */
const DOORS = [{ n: 1, x: 5.02, w: 0.98, y0: FLOOR + 0.05, y1: FLOOR + 2.055 }, { n: 2, x: 13.84, w: 0.90, y0: FLOOR + 0.05, y1: FLOOR + 1.99 }, { n: 3, x: 24.79, w: 0.90, y0: FLOOR + 0.05, y1: FLOOR + 1.99 }, { n: 4, x: 36.58, w: 0.98, y0: FLOOR + 0.05, y1: FLOOR + 2.055 }];
const SLIDEBOX = { w: 0.92, y0: FLOOR - 0.51, y1: FLOOR - 0.07 };
const CARGO = [{ x0: 7.25, x1: 9.07, y0: CFLOOR, y1: CFLOOR + 1.24, nm: 'Forward cargo door' }, { x0: 28.71, x1: 30.53, y0: CFLOOR, y1: CFLOOR + 1.24, nm: 'Aft cargo door' }, { x0: 32.75, x1: 33.65, y0: -1.50, y1: -0.68, nm: 'Bulk cargo door' }];
/* Kabinenfenster, in der Seitenansicht der Airbus-Unterlagen (Aircraft Characteristics A321, Bild 2-2-0, A321neo) ausgemessen:
   Gruppen im Spantraster von 533 mm, hinter Tür 2 neu angesetzt, über dem Flügel zwei einzelne Fenster mit grösserem Abstand,
   hinter Tür 3 erst nach vier Spanten ohne Fenster; 45 Fenster je Seite. FRX = Spantstationen, mittig zwischen den Fenstern */
const WIN = { y0: 0.46, y1: 0.79, w: 0.23 }, WINX = [], FPITCH = 0.5334;
[[6.20, 13], [14.72, 7], [18.73, 1], [19.52, 1], [20.17, 8], [27.14, 15]].forEach(g => { for (let k = 0; k < g[1]; k++) WINX.push(g[0] + k * FPITCH); });
const FRX = (function () {
  const R = [];
  for (let x = WINX[0] - FPITCH / 2; x > 1.5; x -= FPITCH) R.push(x);
  for (let i = 0; i < WINX.length - 1; i++) {
    const a = WINX[i], b = WINX[i + 1];
    if (Math.round((b - a) / FPITCH) <= 1) { R.push((a + b) / 2); continue; }
    const u = a + FPITCH / 2, v = b - FPITCH / 2, m = Math.max(1, Math.round((v - u) / FPITCH)); for (let k = 0; k <= m; k++) R.push(lerp(u, v, k / m));
  }
  for (let x = WINX[WINX.length - 1] + FPITCH / 2; x < 41.4; x += FPITCH) R.push(x);
  return R.sort((p, q) => p - q);
})();
/* Cockpitfenster der linken Seite, an einem Foto eines A321neo vermessen (Kamera eingemessen an Bugrad, Tür 1, Kabinenfenstern und
   Radom, siehe fit/wz; die Frontscheibe über die Spiegelsymmetrie beider Scheiben). Angegeben ist der Aussenrand der dunklen Dichtung:
   {x, z} auf der Oberseite (Frontscheibe, sie liegt in der Scheibenebene), {x, y} auf der Rumpfseite.
   Frontscheibe: Viereck neben dem Mittelpfosten. Schiebefenster: Trapez mit nach hinten fallender Unterkante und senkrechter Hinterkante.
   Hinteres Fenster: Fünfeck mit schräg geschnittener oberer hinterer Ecke. Zwischen den Scheiben stehen Pfosten von 10 bis 14 cm.
   r = Eckenradius des Glases, ro = Eckenradien aussen, CWF = Breite der Dichtung (alle Abstände d unten zählen ab dem Glasrand),
   CWM = Breite der schwarz lackierten Maske um die Scheiben (wie am Airbus-Hausanstrich; die Pfosten liegen in der Maske) */
const CWF = 0.025, CWM = 0.06, cwDef = (r, ro, p) => { p.r = r; p.ro = ro; return p; };
const CWIN = [
  cwDef(0.05, [0, 0, 0, 0], [{ x: 1.45, z: 0.05 }, { x: 1.948, z: 0.86 }, { x: 2.333, z: 0.731 }, { x: 1.90, z: 0.054 }]),
  Object.assign(cwDef(0.05, [0, 0, 0, 0], [{ x: 1.99, y: 0.52 }, { x: 2.68, y: 0.37 }, { x: 2.68, y: 0.96 }, { x: 2.36, y: 0.94 }]), { ri: [0.05, 0.04, 0.05, 0.07] }),
  Object.assign(cwDef(0.05, [0, 0.10, 0.09, 0.09, 0], [{ x: 2.83, y: 0.38 }, { x: 3.30, y: 0.37 }, { x: 3.245, y: 0.74 }, { x: 3.06, y: 0.95 }, { x: 2.79, y: 0.95 }]), { ri: [0.035, 0.06, 0.015, 0.015, 0.045] })
];
const CW2T = 4;                                                           // obere vordere Ecke des hinteren Fensters
/* Pfosten zwischen den Scheiben: [Fenster A, Ecke unten, Ecke oben, Fenster B, Ecke unten, Ecke oben] */
const CWPOST = [[0, 1, 2, 1, 0, 3], [1, 1, 2, 2, 0, CW2T]];
const cwN = (W, n) => W.length > 8 ? Math.max(2, Math.round(n / 5)) : n;     // Punkte je Kante
const cwPt = (p, side) => p.z != null ? V(p.x, yOfZ(p.x, p.z, true), p.z * side) : V(p.x, p.y, halfW(p.x, p.y) * side);
/* Station x, an der die Haut durch den Punkt (y, z) läuft (die Nase wird nach hinten breiter) */
const xOfYZ = (y, z) => { let a = 0.3, b = 6.0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (halfW(m, y) >= Math.abs(z)) b = m; else a = m; } return b; };
/* Kante als Punktfolge auf der Haut: zwischen zwei Seitenpunkten in der Seitenansicht gerade, zwischen zwei Punkten der Oberseite
   in der Draufsicht, sonst in der Frontansicht gerade. Zu den Ecken hin dichter, damit sie sich sauber runden lassen */
function cwEdge(a, b, side, n) {
  const A = cwPt(a, side), B = cwPt(b, side), R = [];
  for (let k = 0; k < n; k++) {
    const f = (1 - Math.cos(PI * k / n)) / 2;
    if (a.y != null && b.y != null) { const x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f); R.push(V(x, y, halfW(x, y) * side)); }
    else if (a.z != null && b.z != null) { const x = lerp(a.x, b.x, f), z = lerp(a.z, b.z, f); R.push(V(x, yOfZ(x, z, true), z * side)); }
    else { const y = lerp(A.y, B.y, f), z = lerp(A.z, B.z, f); R.push(V(xOfYZ(y, z), y, z)); }
  }
  return R;
}
/* Fensterebene (Schwerpunkt und Aussennormale der Eckpunkte) */
function cwPlane(W, side) {
  const P = W.map(p => cwPt(p, side)), c0 = P.reduce((m, p) => m.add(p), V(0, 0, 0)).multiplyScalar(1 / P.length);
  const nr = V(0, 0, 0); P.forEach((p, i) => nr.add(p.clone().sub(c0).cross(P[(i + 1) % P.length].clone().sub(c0)))); nr.normalize();
  if (nr.y * (c0.y - 0) + nr.z * c0.z < 0) nr.negate();
  return { P, c0, nr };
}
/* Fensterumriss, in der Fensterebene um d über den Glasrand hinaus versetzt (Gehrung an den Ecken); n Punkte je Kante.
   Ecken gerundet mit dem Glasradius W.r oder, mit outer, mit den Radien des dunklen Rands W.ro */
function cwRing(W, side, d, n, outer) {
  n = cwN(W, n); d -= CWF;
  const { c0, nr } = cwPlane(W, side), P0 = cwPt(W[0], side), P1 = cwPt(W[1], side);
  const u = P1.clone().sub(P0); u.addScaledVector(nr, -u.dot(nr)).normalize(); const v = nr.clone().cross(u);
  const D = []; W.forEach((a, i) => D.push(...cwEdge(a, W[(i + 1) % W.length], side, n)));
  const Q0 = D.map(p => { const r = p.clone().sub(c0); return [r.dot(u), r.dot(v), r.dot(nr)]; }), N = Q0.length, Q = Q0.map(q => q.slice());
  if (W.r) for (let c = 0; c < N; c += n) {
    const rc = outer ? (W.ro ? W.ro[c / n] : 0) : (W.ri ? W.ri[c / n] : W.r); if (!rc) continue;
    const P = Q0[c], a = Q0[(c - n + N) % N], b = Q0[(c + n) % N], l1 = Math.hypot(P[0] - a[0], P[1] - a[1]), l2 = Math.hypot(b[0] - P[0], b[1] - P[1]), rr = Math.min(rc * 1.6, l1 * 0.4, l2 * 0.4);
    const A = [P[0] - (P[0] - a[0]) / l1 * rr, P[1] - (P[1] - a[1]) / l1 * rr], B = [P[0] + (b[0] - P[0]) / l2 * rr, P[1] + (b[1] - P[1]) / l2 * rr];
    for (let k = -(n - 1); k < n; k++) {
      const i = (c + k + N) % N, q = Q0[i], sd = Math.hypot(q[0] - P[0], q[1] - P[1]); if (sd >= rr) continue;
      const t = k < 0 ? 0.5 - 0.5 * sd / rr : 0.5 + 0.5 * sd / rr, w0 = (1 - t) * (1 - t), w1 = 2 * t * (1 - t), w2 = t * t;
      Q[i][0] = w0 * A[0] + w1 * P[0] + w2 * B[0]; Q[i][1] = w0 * A[1] + w1 * P[1] + w2 * B[1];
    }
  }
  let a2 = 0; Q.forEach((q, i) => { const r = Q[(i + 1) % N]; a2 += q[0] * r[1] - r[0] * q[1]; }); const sg = a2 > 0 ? 1 : -1;
  return Q.map((q, i) => {
    const a = Q[(i + N - 1) % N], b = Q[(i + 1) % N], l1 = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1e-9, l2 = Math.hypot(b[0] - q[0], b[1] - q[1]) || 1e-9;
    const n1 = [sg * (q[1] - a[1]) / l1, -sg * (q[0] - a[0]) / l1], n2 = [sg * (b[1] - q[1]) / l2, -sg * (b[0] - q[0]) / l2];
    const m = [n1[0] + n2[0], n1[1] + n2[1]], lm = Math.hypot(m[0], m[1]) || 1e-9, k = d / Math.max(0.25, (m[0] * n1[0] + m[1] * n1[1]) / lm);
    return c0.clone().addScaledVector(u, q[0] + m[0] / lm * k).addScaledVector(v, q[1] + m[1] / lm * k).addScaledVector(nr, q[2]);
  });
}
/* Schwarze Maske um die Cockpitscheiben wie am Airbus-Hausanstrich: Umriss der linken Seite als (x, t), t = PI / 2 ist die Mittellinie.
   Durchgehendes Band wie im Airbus-Bild: Hülle der Seitenfenster und des äusseren Teils der Frontscheibe (nicht über das Dach), mit beiden Frontscheiben vereinigt, um 7 cm versetzt, Ecken gerundet (fit/maskband2.py); die Scheiben selbst sind am Foto eines echten A321neo vermessen und liegen darin. */
const MASK_XT = [[1.4448,1.51177], [1.4439,1.5305], [1.4454,1.5708], [1.9078,1.5708], [1.9135,1.55848], [1.9202,1.5474], [1.9386,1.52218], [1.9542,1.50921], [1.9704,1.49241], [2.0543,1.3956], [2.0737,1.3777], [2.0928,1.35718], [2.2057,1.22541], [2.2944,1.11948], [2.3232,1.08174], [2.3338,1.06514], [2.3629,1.01472], [2.3827,0.98752], [2.3965,0.97187], [2.4116,0.95683], [2.4401,0.9328], [2.4653,0.91495], [2.4927,0.89835], [2.522,0.88311], [2.5609,0.86612], [2.635,0.83891], [2.7142,0.8057], [2.7554,0.79062], [2.7897,0.78024], [2.869,0.75976], [2.9039,0.75006], [3.0079,0.71983], [3.0418,0.70896], [3.0667,0.69914], [3.0797,0.69253], [3.0988,0.67912], [3.1156,0.66488], [3.1823,0.59942], [3.2502,0.5345], [3.2596,0.52412], [3.2677,0.51361], [3.2776,0.49694], [3.2846,0.47976], [3.2929,0.45045], [3.3117,0.37366], [3.3167,0.34414], [3.3163,0.31745], [3.314,0.30726], [3.3099,0.2998], [3.3062,0.29534], [3.2958,0.2873], [3.2862,0.28325], [3.2756,0.28037], [3.2627,0.27833], [3.246,0.27741], [3.2213,0.27823], [3.2028,0.27952], [3.175,0.28292], [3.1473,0.28734], [3.0465,0.30617], [2.9374,0.32842], [2.8747,0.34305], [2.7964,0.36523], [2.761,0.37419], [2.7248,0.38162], [2.6421,0.39552], [2.6065,0.40393], [2.5809,0.41162], [2.5556,0.42011], [2.4482,0.45921], [2.3504,0.49683], [2.2623,0.53271], [2.1915,0.5633], [2.1379,0.58838], [2.0864,0.61504], [2.0651,0.62711], [2.045,0.63969], [2.0323,0.64864], [2.0207,0.65798], [2.0104,0.66779], [1.9988,0.68088], [1.9924,0.69138], [1.9859,0.70561], [1.9717,0.74627], [1.9645,0.76356], [1.9558,0.7807], [1.9456,0.79739], [1.9297,0.81905], [1.8891,0.86636], [1.8684,0.89321], [1.7895,1.00866], [1.7201,1.10716], [1.4832,1.43386], [1.4648,1.4614], [1.4553,1.47828], [1.4484,1.49531]];
/* CW_MASK: schwarze Maske wie im Airbus-Rendering (true) oder wie am echten A321neo ohne Maske, weisse Pfosten, schmale dunkle Dichtung (false) */
const CW_MASK = true;
const maskXT = side => MASK_XT.map(p => [p[0], side > 0 ? p[1] : PI - p[1]]);
/* Maskenfelder: je Scheibe das Feld zwischen Dichtung (r1) und Zellengrenze (r2). Die Zelle endet am Maskenrand, in der Pfostenmitte
   oder an der Mittellinie; r2 entsteht aus Strahlen vom Scheibenmittelpunkt durch die Punkte von r1. Gerechnet links, rechts gespiegelt. */
let cwCellMemo = null;
function cwCells(n) {
  if (cwCellMemo && cwCellMemo.n === n) return cwCellMemo.C;
  const xt = q => [q.x, tOfP(q.x, q.y, q.z)], cor = (w, c) => xt(cwPt(CWIN[w][c], 1));
  const R1 = CWIN.map(W => cwRing(W, 1, CWF, n).map(xt)), cen = R1.map(r => [r.reduce((a, p) => a + p[0], 0) / r.length, r.reduce((a, p) => a + p[1], 0) / r.length]);
  const sep = CWIN.map(() => []);
  CWPOST.forEach(p => { const a0 = cor(p[0], p[1]), a1 = cor(p[0], p[2]), b0 = cor(p[3], p[4]), b1 = cor(p[3], p[5]), L = [[(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2], [(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2]]; sep[p[0]].push(L); sep[p[3]].push(L); });
  const C = R1.map((r1, w) => {
    const c = cen[w];
    const r2 = r1.map(q => {
      const dx = q[0] - c[0], dy = q[1] - c[1]; let s = 1e9;
      for (let i = 0; i < MASK_XT.length; i++) {
        const a = MASK_XT[i], b = MASK_XT[(i + 1) % MASK_XT.length], ex = b[0] - a[0], ey = b[1] - a[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-12) continue;
        const u = ((a[0] - c[0]) * ey - (a[1] - c[1]) * ex) / den, v = ((a[0] - c[0]) * dy - (a[1] - c[1]) * dx) / den; if (u > 1e-6 && v >= -1e-9 && v <= 1 + 1e-9 && u < s) s = u;
      }
      sep[w].forEach(L => { const ex = L[1][0] - L[0][0], ey = L[1][1] - L[0][1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-12) return; const u = ((L[0][0] - c[0]) * ey - (L[0][1] - c[1]) * ex) / den; if (u > 1e-6 && u < s) s = u; });
      s = Math.max(1, s > 1e8 ? 1 : s); return [c[0] + dx * s, c[1] + dy * s];
    });
    return { r1, r2 };
  });
  cwCellMemo = { n, C }; return C;
}
/* Radomfuge nach dem Foto: fast senkrechte Ebene x = RS.a + RS.b * y rund 1 m hinter der Spitze; xSeam(t) = Station der Fuge beim Umfangswinkel t */
const RS = { a: 0.965, b: -0.05 }, xSeamMemo = new Map();
const xSeam = t => { let x = xSeamMemo.get(t); if (x == null) { x = 1.0; for (let i = 0; i < 10; i++) x = RS.a + RS.b * fpt(x, t)[1]; xSeamMemo.set(t, x); } return x; };
const NLG_BAY = { x0: 2.95, x1: 5.6, xm: 4.75, hz: 0.42 }, MLG_BAY = { x0: 21.25, x1: 22.7, yTop: -0.95 };

const SKIN = (function () {
  const TW = LOW ? 2048 : 4096, TH = TW / 2, K = TW / 4096;
  const mk = col => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const q = c.getContext('2d'); q.fillStyle = col; q.fillRect(0, 0, TW, TH); return q; };
  const C = mk(LIV.white), A = mk('#fff'), G = mk('#000');
  const PX = x => x / LEN * TW, PY = t => (1 - (t + PI / 2) / TAU) * TH;
  const path = (q, pts) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.closePath(); };
  const xy = (x, y, side) => [PX(x), PY(tOf(x, y, side))];
  const fill = (q, pts, col) => { path(q, pts); q.fillStyle = col; q.fill(); };
  const stroke = (q, pts, col, w) => { path(q, pts); q.strokeStyle = col; q.lineWidth = w * K; q.lineJoin = 'round'; q.stroke(); };
  /* Rechteck mit runden Ecken in (x, y) auf einer Rumpfseite */
  function rr(x0, x1, y0, y1, r, side) {
    const P = [], n = 5, arc = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + PI / 2 * i / n; P.push(xy(cx + r * Math.cos(a), cy + r * Math.sin(a), side)); } };
    arc(x1 - r, y1 - r, 0); arc(x0 + r, y1 - r, PI / 2); arc(x0 + r, y0 + r, PI); arc(x1 - r, y0 + r, 3 * PI / 2); return P;
  }
  /* Rechteck auf der Rumpfunterseite, symmetrisch oder seitlich versetzt (z0..z1) */
  /* Rechteck auf der Rumpfunterseite zwischen den seitlichen Abständen za > zb; über die Mittellinie hinweg entstehen zwei Hälften (Naht der Textur) */
  const under = (x0, x1, za, zb) => {
    const half = (a, b, right) => { const tt = (x, z) => { const t = tOfZ(x, z, false); return right ? PI - t : t; }, P = []; stepsBy(x0, x1, 0.15).forEach(x => P.push([PX(x), PY(tt(x, a))])); stepsBy(x1, x0, 0.15).forEach(x => P.push([PX(x), PY(tt(x, b))])); return P; };
    const R = []; if (za > 0) R.push(half(za, Math.max(0, zb), false)); if (zb < 0) R.push(half(Math.max(0, -za), -zb, true)); return R;
  };
  const cwPoly = (W, side, d, outer) => cwRing(W, side, d, 12, outer).map(q => [PX(q.x), PY(tOfP(q.x, q.y, q.z))]);

  /* Hilfen für die Lackierungen, alle in der Seitenansicht und für beide Rumpfseiten: Fläche unter der Linie y = f(x),
     Band zwischen zwei Linien, schräger Ring zwischen x = a + k y und x = b + k y */
  const cx = x => clamp(x, 0.2, LEN);
  const LH = {
    below: (f, col, x0, x1) => SIDES.forEach(side => { const P = stepsBy(x0, x1, 0.1).map(x => xy(x, f(x), side)), yb = side > 0 ? TH + 2 : -2; P.push([PX(x1), yb], [PX(x0), yb]); fill(C, P, col); }),
    band: (f1, f2, col, x0, x1) => SIDES.forEach(side => { const xs = stepsBy(x0, x1, 0.1), P = xs.map(x => xy(x, f2(x), side)); xs.slice().reverse().forEach(x => P.push(xy(x, f1(x), side))); fill(C, P, col); }),
    slant: (a, b, k, col) => SIDES.forEach(side => { const ys = range(-2.2, 2.2, 88), P = ys.map(y => xy(cx(a + k * y), y, side)); ys.slice().reverse().forEach(y => P.push(xy(cx(b + k * y), y, side))); fill(C, P, col); })
  };
  /* Die Haut für die Lackierung L malen: 1 Lack, 2 Blechstösse, 3 Türen, Fenster und Klappen. Die Ausschnitte (A, G) bleiben dabei gleich */
  function draw(L) {
  C.fillStyle = L.base; C.fillRect(0, 0, TW, TH);
  if (L.skin) L.skin(LH);
  /* 2 Blechstösse */
  C.fillStyle = 'rgba(96,108,122,.30)';
  [6.25, 11.114, 14.6, 26.61, 30.88, 34.8, 38.45, 41.3].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  [0.42, 1.02, -0.5, -1.05].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(6.5), PY(q) - K * 0.7, PX(38.4) - PX(6.5), 1.4 * K)));
  /* 3 Türen, Frachttüren, Klappen */
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2, yw = (WIN.y0 + WIN.y1) / 2 - 0.01, xw = d.x + 0.2 * d.w;
      /* grauer Schwellenbügel unter den Einstiegstüren */
      if (d.n === 1 || d.n === 4) fill(C, [[x0 - 0.10, d.y0 + 0.08], [x0 - 0.10, d.y0 - 0.115], [x1 + 0.10, d.y0 - 0.115], [x1 + 0.10, d.y0 + 0.08], [x1 + 0.045, d.y0 + 0.08], [x1 + 0.045, d.y0 - 0.055], [x0 - 0.045, d.y0 - 0.055], [x0 - 0.045, d.y0 + 0.08]].map(q => xy(q[0], q[1], side)), '#8d969e');
      stroke(C, rr(x0 - 0.012, x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.10, side), '#737d89', 3.5);
      /* rundes Türfenster auf Höhe der Kabinenfenster, hinter der Türmitte; Griffmulde in der Mitte; Regenrinne über der Tür */
      fill(C, rr(xw - 0.092, xw + 0.092, yw - 0.092, yw + 0.092, 0.09, side), '#b9c0c7'); fill(C, rr(xw - 0.072, xw + 0.072, yw - 0.072, yw + 0.072, 0.07, side), '#16202b');
      fill(C, rr(d.x - 0.115, d.x + 0.005, yw - 0.16, yw + 0.01, 0.02, side), '#69747f');
      stroke(C, rr(x0 - 0.22, x1 + 0.22, d.y1 + 0.06, d.y1 + 0.075, 0.005, side), '#8f99a3', 2);
      fill(A, rr(x0, x1, d.y0, d.y1, 0.09, side), '#000');
      /* Fach der Notrutsche unter den Notausgangstüren 2 und 3: Deckel mit Fuge, bündig in der Haut */
      if (d.n === 2 || d.n === 3) stroke(C, rr(d.x - SLIDEBOX.w / 2, d.x + SLIDEBOX.w / 2, SLIDEBOX.y0, SLIDEBOX.y1, 0.11, side), '#737d89', 3);
    });
    WINX.forEach(xx => {
      fill(C, rr(xx - WIN.w / 2 - 0.022, xx + WIN.w / 2 + 0.022, WIN.y0 - 0.022, WIN.y1 + 0.022, 0.09, side), L.ring);
      const h = rr(xx - WIN.w / 2, xx + WIN.w / 2, WIN.y0, WIN.y1, 0.075, side); fill(A, h, '#000'); fill(G, h, '#fff');
    });
    /* Cockpitfenster: schwarze Maske um die Scheiben, darin die Ausschnitte */
    if (CW_MASK) fill(C, maskXT(side).map(q => [PX(q[0]), PY(q[1])]), '#08090a');
    CWIN.forEach(W => { fill(A, cwPoly(W, side, 0.008), '#000'); fill(G, cwPoly(W, side, 0.016), '#fff'); });
  });
  CARGO.forEach(d => { stroke(C, rr(d.x0 - 0.012, d.x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.07, -1), '#7b8591', 3); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.06, -1), '#000'); fill(C, rr(d.x1 + 0.12, d.x1 + 0.34, d.y0 + 0.2, d.y0 + 0.42, 0.02, -1), '#c2c8ce'); stroke(C, rr(d.x1 + 0.12, d.x1 + 0.34, d.y0 + 0.2, d.y0 + 0.42, 0.02, -1), '#7b8591', 2); });
  /* Bugfahrwerksschacht (offen), Hauptfahrwerksschacht (unter der Verkleidung), Wartungsklappen */
  const nb = NLG_BAY;
  under(nb.x0, nb.x1, nb.hz, -nb.hz).forEach(P => fill(A, P, '#000'));
  SIDES.forEach(side => { const P = []; [MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05].forEach((x, i) => { const a = xy(x, MLG_BAY.yTop, side), b = [PX(x), PY(side > 0 ? -PI / 2 : 3 * PI / 2)]; if (i) P.push(b, a); else P.push(a, b); }); fill(A, P, '#000'); });
  [[2.42, 2.82, 0.16, -0.16], [5.75, 6.45, 0.3, -0.3], [33.3, 33.9, 0.55, 0.1], [35.3, 35.9, -0.1, -0.5], [nb.x0, nb.xm, nb.hz, -nb.hz]].forEach(q => under(q[0], q[1], q[2], q[3]).forEach(P => stroke(C, P, '#8a949e', 2.5)));
  /* Ausschnitt der Trimmflosse am Heck */
  SIDES.forEach(side => { const p = rr(38.25, 42.3, 0.55, 1.36, 0.3, side); fill(C, p, L.plate); stroke(C, p, L.plateL, 2.5); });
  }
  draw(LIVS[LIVI]);
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas), gTex = new T.CanvasTexture(G.canvas); aTex.anisotropy = gTex.anisotropy = 4;
  LIVP.skin = L => { draw(L); tex.needsUpdate = true; };
  return { tex, aTex, gTex };
})();

/* Schriftzug „ATPLReady“ als eigene Folie auf der Haut, schärfer als die Rumpftextur. Die Folie deckt die Rumpfseite zwischen Tür 1 und Tür 2
   (x0..x1, yL..yT); der Schriftzug wird eben in (x, y) gezeichnet und über die Höhe y auf die Haut gelegt, damit er von der Seite unverzerrt
   erscheint. Je Seite eine Textur: rechts steht er gespiegelt in der Textur und ist so von aussen lesbar. Die Kabinenfenster bleiben frei. */
const TITLE = (function () {
  const x0 = 5.62, x1 = 13.32, yL = -0.80, yT = 1.86, k = LOW ? 170 : 320;       // Pixel je m
  const mk = () => { const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * k); c.height = Math.ceil((yT - yL) * k); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return { q: c.getContext('2d'), t }; };
  const S2 = [mk(), mk()];
  const rrect = (q, x, y, w, h, r) => { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); q.fill(); };
  /* d = { x: Anfang links, yB: Grundlinie, capH: Versalhöhe (alle in m), c1, c2: Farben von „ATPL“ und „Ready“ } */
  function draw(L) {
    const d = L.title;
    S2.forEach((s, i) => {
      const q = s.q, W = q.canvas.width, H = q.canvas.height;
      q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.textBaseline = 'alphabetic';
      let fs = d.capH / 0.70 * k, w1, w2, gap, w;
      for (let n = 0; n < 2; n++) {       // passt der Schriftzug nicht zwischen die Türen, wird er verkleinert
        q.font = '700 ' + fs + 'px ' + FONT_LIV; w1 = q.measureText('ATPL').width;
        q.font = '600 ' + fs + 'px ' + FONT_LIV; w2 = q.measureText('Ready').width; gap = 0.03 * fs; w = w1 + gap + w2;
        const room = (x1 - 0.12 - d.x) * k; if (w > room) fs *= room / w; else break;
      }
      const X = (d.x - x0) * k, Y = (yT - d.yB) * k;
      if (i) q.setTransform(-1, 0, 0, 1, X + w, Y); else q.setTransform(1, 0, 0, 1, X, Y);
      q.font = '700 ' + fs + 'px ' + FONT_LIV; q.fillStyle = d.c1; q.fillText('ATPL', 0, 0);
      q.font = '600 ' + fs + 'px ' + FONT_LIV; q.fillStyle = d.c2; q.fillText('Ready', w1 + gap, 0);
      q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000';
      WINX.forEach(xx => rrect(q, (xx - WIN.w / 2 - 0.024 - x0) * k, (yT - WIN.y1 - 0.024) * k, (WIN.w + 0.048) * k, (WIN.y1 - WIN.y0 + 0.048) * k, 0.092 * k));
      q.globalCompositeOperation = 'source-over'; s.t.needsUpdate = true;
    });
  }
  draw(LIVS[LIVI]); LIVP.title = draw;
  return { tex: S2.map(s => s.t), x0, x1, yT, yL };
})();

let c;
c = comp({
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [12.5, 2.1, 0.5],
  text: 'The fuselage is a semi-monocoque of aluminium alloys: a thin skin carried by frames and stringers. Compared with the A320, the A321 is stretched by 6.94 m, with one plug ahead of the wing (4.27 m) and one behind it (2.67 m). The pressure cabin runs from the forward pressure bulkhead behind the radome to the dome-shaped bulkhead ahead of the tail. In the model, windows, doors and gear bays are real openings; the cabin lining sits inside.',
  facts: [['Length', '44.51 m'], ['Cross-section', '3.95 m wide, 4.14 m high'], ['Cabin width', '3.70 m'], ['Differential pressure', 'max. approx. 0.56 bar (8.06 psi)'], ['Material', 'Aluminium alloys; tail, flaps and fairings of CFRP']],
  parts: ['Outer skin', 'Window panes', 'Cockpit windows', 'Windshield wipers', 'Inner lining', 'Tail cone']
});
(function () {
  /* Nasenfeld von der Radomfuge bis zum Ende des Nasenbereichs: enge Teilung, oben dreifach, damit die ebenen Scheibenfelder und ihre Knicke scharf bleiben.
     Die Normalen kommen aus der Fläche selbst (fnrm3). An der Naht zum übrigen Rumpf liegen die Zwischenpunkte auf dessen Kanten. */
  const NX0 = WS.x0, NXJ = XZ1, TSN = [];
  TS.forEach((t, j) => { TSN.push(t); if (j < TS.length - 1 && Math.sin((t + TS[j + 1]) / 2) > 0) TSN.push(lerp(t, TS[j + 1], 1 / 3), lerp(t, TS[j + 1], 2 / 3)); });
  const nX = (u, t) => u < NX0 ? lerp(xSeam(t), NX0, (u - 0.8) / (NX0 - 0.8)) : u;
  const nP = (u, t) => {
    if (u < NXJ - 1e-9) return fpt(nX(u, t), t);
    let j = 0; while (j < TS.length - 2 && TS[j + 1] < t - 1e-9) j++;
    const f = clamp((t - TS[j]) / (TS[j + 1] - TS[j]), 0, 1), a = fpt(NXJ, TS[j]), b = fpt(NXJ, TS[j + 1]); return [NXJ, lerp(a[1], b[1], f), lerp(a[2], b[2], f)];
  };
  const usN = uniq([].concat(range(0.8, NX0, 8), stepsBy(NX0, 2.61, 0.03), stepsBy(2.61, NXJ, 0.05)));
  const gN = gridGeo(usN, TSN, nP, { uv: (u, t) => skinUV(nX(u, t), t), nrm: (u, t) => fnrm3(nX(u, t), t) });
  const xs = uniq([].concat(stepsBy(NXJ, 6.6, 0.11), stepsBy(6.6, 30.4, 0.7), stepsBy(30.4, LEN, 0.3)));
  const g = merge([gN, gridGeo(xs, TS, (xx, t) => fpt(xx, t), { uv: skinUV, nrm: fnrm3 })]);
  const mO = c.m(0xffffff, paint({ map: SKIN.tex })), mI = c.m(0xffffff, { metal: 0.1, rough: 0.75, side: T.BackSide, vc: true });
  /* Innenseite: Grundierung; wo sie durch Fensterausschnitte der Verkleidung sichtbar wird, in Verkleidungsfarbe */
  (function () { const P = g.attributes.position, n = P.count, a = new Float32Array(n * 3), cP = lin(0x8f9c74), cC = lin(0x6f7b87), cK = lin(0xe4e2dc);
    for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), q = x < 3.95 ? (y > FLOOR + 0.3 ? cC : cP) : (x < 38.4 && y > FLOOR + 0.2 ? cK : cP); a[i * 3] = q.r; a[i * 3 + 1] = q.g; a[i * 3 + 2] = q.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3)); })();
  [mO, mI].forEach(m => { m.alphaMap = SKIN.aTex; m.alphaTest = 0.5; });
  const skin = c.add(g, mO, null, 'Outer skin'); c.add(g, mI, null, 'Outer skin, inside with primer', { cast: false, recv: false });
  /* Schattenwurf mit Fensterausschnitten, damit Sonnenlicht durch die Scheiben fällt */
  skin.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: SKIN.aTex, alphaTest: 0.5 });
  /* Schriftzug: links von vorn nach hinten lesbar, rechts von hinten nach vorn (von aussen ebenfalls lesbar) */
  (function () {
    const xs = stepsBy(TITLE.x0, TITLE.x1, 0.08), xm = (TITLE.x0 + TITLE.x1) / 2;
    SIDES.forEach((side, i) => {
      const m = c.m(0xffffff, { map: TITLE.tex[i], metal: 0, rough: 0.8, side: T.FrontSide, env: 0.3 });
      m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
      const ts = range(tOf(xm, TITLE.yL, side), tOf(xm, TITLE.yT, side), 40);
      const g = gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.002), { flip: side < 0, uv: (xx, t) => [(xx - TITLE.x0) / (TITLE.x1 - TITLE.x0), (fpt(xx, t)[1] - TITLE.yL) / (TITLE.yT - TITLE.yL)] });
      c.add(g, m, null, 'ATPLReady lettering', { cast: false });
    });
  })();
  /* Scheiben: von aussen dunkel spiegelnd, von innen fast klar */
  const gg = gridGeo(uniq(stepsBy(4.3, 6.6, 0.12).concat(stepsBy(6.6, 36.4, 0.6))), TS, (xx, t) => fpt(xx, t, -0.012), { uv: skinUV });
  const mG1 = c.m(0x1c2630, { metal: 0.85, rough: 0.06, op: 0.72, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.12, side: T.BackSide });
  [mG1, mG2].forEach(m => { m.alphaMap = SKIN.gTex; m.alphaTest = 0.5; m.envMapIntensity = 1.0; });
  /* Cockpitscheiben: je Fenster eine eigene Fläche (Fächer vom Mittelpunkt zum Rand, der unter dem Rahmen liegt).
     Alle Normalen zeigen aus der Fensterebene, damit die Scheiben wie flache Platten spiegeln und nicht wie gewölbte Blasen. */
  (function () {
    const pos = [], nor = [], idx = [], F = 8;
    SIDES.forEach(side => CWIN.forEach(W => {
      const nr = cwPlane(W, side).nr, R = cwRing(W, side, 0.022, 14).map(q => [q.x, tOfP(q.x, q.y, q.z)]), n = R.length, base = pos.length / 3;
      const cx = R.reduce((m, r) => m + r[0], 0) / n, ct = R.reduce((m, r) => m + r[1], 0) / n;
      for (let k = 0; k <= F; k++) for (let i = 0; i < n; i++) { const f = k / F, p = fpt(lerp(cx, R[i][0], f), lerp(ct, R[i][1], f), -0.012); pos.push(p[0], p[1], p[2]); nor.push(nr.x, nr.y, nr.z); }
      const P = i => V(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]), c0 = P(base), o = P(base + F * n).sub(c0).cross(P(base + F * n + 1).sub(c0)).dot(nr) > 0;
      for (let k = 0; k < F; k++) for (let i = 0; i < n; i++) {
        const a = base + k * n + i, b = base + k * n + (i + 1) % n, cc = base + (k + 1) * n + i, d = base + (k + 1) * n + (i + 1) % n;
        if (o) idx.push(a, cc, d, a, d, b); else idx.push(a, d, cc, a, b, d);
      }
    }));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    const m1 = c.m(0x0a141e, { metal: 0.9, rough: 0.05, op: 0.84, side: T.FrontSide }), m2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.12, side: T.BackSide });
    [m1, m2].forEach(m => { m.envMapIntensity = 1.0; });
    c.add(g, m1, null, 'Cockpit windows', { cast: false, recv: false }); c.add(g, m2, null, 'Cockpit windows', { cast: false, recv: false });
  })();
  c.add(gg, mG1, null, 'Windows', { cast: false, recv: false }); c.add(gg, mG2, null, 'Windows', { cast: false, recv: false });
  /* Cockpitfenster als Geometrie, damit sie auch aus der Nähe scharf bleiben: graue Dichtung um jede Scheibe, darum die matte schwarze Maske
     mit den Pfosten und dem Mittelpfosten */
  (function () {
    const S = [], F = [];
    const CL = cwCells(36), row = range(0, 1, 12);
    SIDES.forEach(side => CWIN.forEach((W, wi) => {
      const uv = R => { const r = R.map(q => [q.x, tOfP(q.x, q.y, q.z)]); r.push(r[0]); return r; }, xt = d => uv(cwRing(W, side, d, 36)), r0 = xt(-0.004), r1 = xt(0.014);
      const mir = R => { const r = R.map(q => [q[0], side > 0 ? q[1] : PI - q[1]]); r.push(r[0]); return r; }, m1 = mir(CL[wi].r1), m2 = mir(CL[wi].r2);
      const ring = (a, b, off, rows) => gridGeo(range(0, a.length - 1, a.length - 1), rows, (i, f) => { const k = Math.round(i); return fpt(lerp(a[k][0], b[k][0], f), lerp(a[k][1], b[k][1], f), off); });
      S.push(ring(r0, r1, 0.006, [0, 0.25, 0.5, 0.75, 1])); if (CW_MASK) F.push(ring(m1, m2, 0.004, row));
    }));
    const mM = c.m(0x050607, { metal: 0, rough: 1, env: 0.05 }), mS = c.m(0x2a2f35, { metal: 0.2, rough: 0.6, env: 0.3 });
    if (F.length) c.add(merge(F), mM, null, 'Cockpit windows', { cast: false }); c.add(merge(S), mS, null, 'Cockpit windows', { cast: false });
  })();
  /* Scheibenwischer: je Frontscheibe ein Arm mit Wischblatt. Ruhelage wie beim Original aufrecht neben dem Mittelpfosten, Drehpunkt unter der Scheibe. */
  (function () {
    const WI = [];
    SIDES.forEach(side => {
      const W = CWIN[0], nr = cwPlane(W, side).nr, Wb = cwPt(W[0], side), e = cwPt(W[3], side).sub(Wb).normalize(), o = nr.clone().cross(e); if (o.z * side < 0) o.negate();
      const at = (a, b, h) => Wb.clone().addScaledVector(o, a).addScaledVector(e, b).addScaledVector(nr, h), piv = at(0.105, -0.045, 0.010);
      WI.push(tube([at(0.085, 0.07, 0.008), at(0.085, 0.60, 0.008)], 0.0042, { rs: 6 }));
      WI.push(tube([at(0.085, 0.12, 0.017), at(0.085, 0.55, 0.017)], 0.0058, { rs: 6 }));
      WI.push(tube([piv, at(0.10, 0.10, 0.030), at(0.086, 0.335, 0.026)], 0.0062, { dens: 40, rs: 6 }));
      WI.push(sph(0.016, piv.x, piv.y, piv.z, 1, 1, 1, 12, 8));
    });
    c.add(merge(WI), c.m(0x1e2226, { metal: 0.35, rough: 0.45 }), null, 'Windshield wipers', { cast: false });
  })();
  /* Innenverkleidung: Kabine hell, Cockpit graublau */
  const mL = c.m(0xdcdad3, { metal: 0, rough: 0.85, side: T.BackSide }), mLc = c.m(0x8793a0, { metal: 0, rough: 0.85, side: T.BackSide });
  [mL, mLc].forEach(m => { m.alphaMap = SKIN.aTex; m.alphaTest = 0.5; });
  c.add(gridGeo(uniq(stepsBy(3.95, 6.6, 0.15).concat(stepsBy(6.6, 30.4, 0.7), stepsBy(30.4, 38.4, 0.35))), TS, (xx, t) => fpt(xx, t, -0.10), { uv: skinUV }), mL, null, 'Cabin lining', { cast: false, recv: false });
  /* Cockpitverkleidung mit eigener, feiner Maske für die Fensterausschnitte (die Rumpfmaske ist hier zu grob und zeigt Treppenkanten) */
  const CKX0 = 1.15, CKX1 = 3.95, ckUV = (xx, t) => [(xx - CKX0) / (CKX1 - CKX0), clamp(t / PI, 0, 1)];
  mLc.alphaMap = (function () {
    const W = LOW ? 768 : 1536, H = LOW ? 1024 : 2048, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const q = cv.getContext('2d');
    q.fillStyle = '#fff'; q.fillRect(0, 0, W, H); q.fillStyle = '#000';
    SIDES.forEach(side => CWIN.forEach(Wn => { q.beginPath(); cwRing(Wn, side, 0.003, 24).forEach((p, i) => { const u = ckUV(p.x, tOfP(p.x, p.y, p.z)), X = u[0] * W, Y = (1 - u[1]) * H; if (i) q.lineTo(X, Y); else q.moveTo(X, Y); }); q.closePath(); q.fill(); }));
    const t = new T.CanvasTexture(cv); t.anisotropy = 4; return t;
  })();
  c.add(gridGeo(stepsBy(CKX0, CKX1, 0.05), TS, (xx, t) => fpt(xx, t, -0.07), { uv: ckUV }), mLc, null, 'Cockpit lining', { cast: false, recv: true });
  /* Heckabschluss mit Abgasöffnung der APU */
  const e = sec(LEN);
  c.add(gridGeo([1, 0.62], TS, (r, t) => [LEN - (1 - r) * 0.04, e.yc + e.hh * r * Math.sin(t), e.w * r * Math.cos(t)]), c.m(0x6b7077, { metal: 0.8, rough: 0.35 }), null, 'APU exhaust');
})();

c = comp({
  id: 'radom', name: 'Radome', cat: 'Structure', ata: '53-15', color: 0xe6e8ea, clip: true, cast: true, recv: true, anchor: [0.35, 0.3, 0.3],
  text: 'The nose is a radar-transparent cover of glass-fibre reinforced plastic with a honeycomb core. It protects the weather radar antenna and the ILS antennas (localizer and glide slope). For maintenance it swings up on two hinges. Bonded lightning diverter strips lead strikes to the fuselage structure.',
  facts: [['Material', 'GFRP sandwich with honeycomb core'], ['Inside', 'Weather radar, localizer and glide slope antennas'], ['Open', 'Hinges at the top, swings up'], ['Lightning protection', '6 diverter strips']],
  parts: ['Cover', 'Lightning diverter strips', 'Hinges']
});
(function () {
  /* Teilung als Anteil der Länge bis zur schrägen Fuge */
  const xs = [0, 0.0015, 0.006, 0.014, 0.026, 0.042, 0.062, 0.088, 0.12, 0.16, 0.21, 0.27, 0.34, 0.42, 0.51, 0.61, 0.72, 0.84, 0.97, 1.11, 1.25].map(v => v / 1.25);
  const xt = xSeam(PI / 2), p = pivot(c.g, V(xt, FT(xt) - 0.02, 0.3), V(xt, FT(xt) - 0.02, -0.3), 1); ANIM.radome = p;
  const g = gridGeo(xs, TS, (q, t) => fpt(q * xSeam(t), t), { seam: true });
  LIVM.radom = c.m(0xeff0f1, paint({ rough: 0.46, cc: 0.6, ccr: 0.16 })); c.add(g, LIVM.radom, p.inner, 'Cover');
  c.add(g, c.m(0xbfae7c, { metal: 0, rough: 0.8, side: T.BackSide }), p.inner, 'Honeycomb core, inside', { cast: false, recv: false });
  const L = [];
  for (let k = 0; k < 6; k++) { const t = PI / 6 + k * PI / 3, pts = []; range(0.09, 0.965, 10).forEach(q => pts.push(fpt(q * xSeam(t), t, 0.002))); L.push(tube(pts, 0.003, { rs: 4, dens: 8 })); }
  c.add(merge(L), c.m(0xd4d8dc, { metal: 0.5, rough: 0.45 }), p.inner, 'Lightning diverter strips', { cast: false });
})();

/* ---------- Rumpfstruktur ---------- */
c = comp({
  id: 'struktur', name: 'Fuselage structure', short: 'Frames', cat: 'Structure', ata: '53', color: 0x8fa3b5, clip: true, vis: false, anchor: [30.5, 1.8, 0.9],
  text: 'Ring frames spaced 21 inches (533 mm) apart give the fuselage its shape, stringers running lengthwise stiffen the skin against buckling. Cross beams and struts carry the cabin floor with the seat rails. A flat pressure bulkhead closes the cabin at the front, a dome at the rear. Under the wing the keel beam bridges the main gear bay.',
  facts: [['Frame spacing', '533 mm (21 in)'], ['Pressure bulkheads', 'flat at the front, dome at the rear'], ['Keel beam', 'bridges the main gear bay'], ['Seat rails', '4 continuous rails in the floor']],
  parts: ['Frames', 'Stringers', 'Floor cross beams', 'Seat rails', 'Forward pressure bulkhead', 'Aft pressure dome', 'Keel beam']
});
(function () {
  const F = [], S = [], B = [];
  const frame = (xx, d1, ta, tb) => { const K = [[-0.022, 0.012], [0.022, 0.012], [0.022, d1], [-0.022, d1], [-0.022, 0.012]]; return gridGeo([0, 1, 2, 3, 4], range(ta, tb, Math.max(8, Math.round(72 * (tb - ta) / TAU))), (k, t) => fpt(xx + K[k][0], t, -K[k][1])); };
  /* Im Cockpit laufen Spanten und Stringer nicht durch die Fensteröffnungen: Fensterumrisse in (x, t), Punkt-in-Vieleck */
  const cwTX = [].concat(...SIDES.map(side => CWIN.map(W => cwRing(W, side, CWF + 0.03, 14, true).map(q => [q.x, tOfP(q.x, q.y, q.z)]))));
  const inCW = (x, t) => cwTX.some(P => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > t) !== (P[j][1] > t) && x < (P[j][0] - P[i][0]) * (t - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; });
  const arcs = (xx, d1, ta, tb) => {
    const D = DOORS.filter(d => Math.abs(xx - d.x) < d.w / 2 + 0.035), cw = xx <= 3.7; if (!cw && !D.length) return [frame(xx, d1, ta, tb)];
    const blocked = t => (cw && inCW(xx, t)) || D.some(d => { const y = fpt(xx, t)[1]; return y > d.y0 - 0.06 && y < d.y1 + 0.06; });
    const n = 360, R = []; let a = null; for (let i = 0; i <= n; i++) { const t = ta + (tb - ta) * i / n, free = !blocked(t); if (free && a == null) a = t; if (a != null && (!free || i === n)) { const b = free ? t : ta + (tb - ta) * (i - 1) / n; if (b - a > 0.08) R.push(frame(xx, d1, a, b)); a = null; } } return R; };
  FRX.forEach(xx => {                                               // Spanten mittig zwischen den Kabinenfenstern
    const bay = xx > MLG_BAY.x0 - 0.3 && xx < MLG_BAY.x1 + 0.3, nb = xx > NLG_BAY.x0 && xx < NLG_BAY.x1, d1 = xx < 3 || xx > 39 ? 0.07 : 0.095;
    if (bay) { const tl = tOf(xx, MLG_BAY.yTop, 1); F.push(frame(xx, d1, tl, PI - tl)); }
    else if (nb) { const tl = tOfZ(xx, NLG_BAY.hz + 0.03, false); F.push(...arcs(xx, d1, tl, 3 * PI / 2 - (tl + PI / 2))); }
    else F.push(...arcs(xx, d1, -PI / 2, 3 * PI / 2));
    if (xx > 4.2 && xx < 38.3) {
      const w = halfW(xx, FLOOR - 0.1, 0.1); if (w > 0.3) B.push(box(0.045, 0.15, 2 * w, xx, FLOOR - 0.1, 0));
      if (((xx > 6.9 && xx < 14.8) || (xx > 23.6 && xx < 34.3)) && halfW(xx, CFLOOR - 0.06, 0.1) > 0.3) { B.push(box(0.045, 0.08, 2 * halfW(xx, CFLOOR - 0.06, 0.1), xx, CFLOOR - 0.06, 0)); SIDES.forEach(s => B.push(rod([xx, FLOOR - 0.17, 1.42 * s], [xx, CFLOOR + 0.55, halfW(xx, CFLOOR + 0.55, 0.11) * s], 0.016, 5))); }
    }
  });
  for (let k = 0; k < 34; k++) {
    const t = -PI / 2 + TAU * (k + 0.5) / 34, pts = [];
    let x0 = 1.6; for (let xx = 1.6; xx < 3.7; xx += 0.05) if (inCW(xx, t)) x0 = xx + 0.1;
    for (let xx = x0; xx <= 41.2; xx += 0.9) pts.push(fpt(xx, t, -0.03));
    S.push(tube(pts, 0.012, { rs: 4, dens: 1.2 }));
  }
  [-1.45, -0.55, 0.55, 1.45].forEach(z => B.push(box(34.0, 0.03, 0.05, 21.3, FLOOR - 0.016, z)));
  B.push(box(3.2, 0.42, 0.42, 22.0, -1.86, 0));
  const m = c.m(0x8fa3b5, { metal: 0.55, rough: 0.45 });
  c.add(merge(F), m, null, 'Frames'); c.add(merge(S), m, null, 'Stringers'); c.add(merge(B), c.m(0x7c90a3, { metal: 0.5, rough: 0.5 }), null, 'Cross beams, seat rails, keel beam');
  const mB = c.m(0x9fb1c1, { metal: 0.4, rough: 0.5 }), yB = -0.5, xB = RS.a + RS.b * yB + 0.03;
  c.add(gridGeo(range(0, 1, 6), TS, (r, t) => { const xx = xSeam(t) + 0.03, p = fpt(xx, t, -0.015); return [lerp(xB, xx, r), lerp(yB, p[1], r), p[2] * r]; }), mB, null, 'Forward pressure bulkhead');
  const xb = 38.4, sb = sec(xb);
  c.add(gridGeo(range(0, 1, 10), TS, (r, t) => { const p = fpt(xb, t, -0.02); return [xb + 0.6 * (1 - r * r), lerp(sb.yc, p[1], r), p[2] * r]; }), mB, null, 'Aft pressure dome');
})();

/* ====================== RUMPF-FLÜGEL-VERKLEIDUNG ====================== */
const BF = { x0: 14.2, x1: 27.7, y0: -1.25 };
function bfSec(x) { const k = sstep(BF.x0, 18.2, x) * (1 - sstep(23.0, BF.x1, x)); return { k, hw: lerp(1.45, 2.34, k), hb: lerp(0.73, 1.13, k), ht: lerp(0.3, 0.62, k), n: lerp(2, 3.2, k) }; }
/* Punkt auf der Verkleidung: t wie am Rumpf (0 links, -PI/2 unten) */
function bfPt(x, t, off) {
  const s = bfSec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? 2 : s.n, h = st >= 0 ? s.ht : s.hb, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  let y = BF.y0 + h * b, z = s.hw * a;
  if (off) { const nz = spow(a, n - 1) / s.hw, ny = spow(b, n - 1) / h, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
  return [x, y, z];
}
const bfT = (x, z) => { const s = bfSec(x); return -Math.acos(Math.pow(clamp(z / s.hw, 0, 1), s.n / 2)); };   // Unterseite links, z > 0
const MDOOR = { z0: 0.60, z1: 2.0 };
c = comp({
  id: 'verkleidung', name: 'Wing-to-body fairing', short: 'Fairing', cat: 'Structure', ata: '53-95', color: 0xdfe2e5, cast: true, recv: true, label: false, anchor: [17.2, -2.3, 1.9],
  text: 'The composite fairing smooths the junction between fuselage and wing. It carries no loads. At the front it houses the two air conditioning packs with their ram air ducts, in the middle the centre wing box and at the rear the main gear bay with the hydraulic equipment. The ram air inlets sit low at the front, the outlets behind them.',
  facts: [['Material', 'GFRP and CFRP sandwich panels'], ['Length', 'approx. 13 m'], ['Inside', 'Air conditioning packs, hydraulic reservoirs, gear bay'], ['Load-carrying', 'no, fairing only']],
  parts: ['Fairing panels', 'Ram air inlets', 'Ram air outlets', 'Gear bay']
});
(function () {
  const tA = bfT(22, MDOOR.z0), tB = bfT(22, MDOOR.z1);
  const xs = uniq(stepsBy(BF.x0, BF.x1, 0.3).concat([MLG_BAY.x0, MLG_BAY.x1, 21.8, 22.15])), ts = uniq(range(-PI / 2, 3 * PI / 2, 80).concat([tA, tB, 0, 0.25, PI, PI - 0.25, PI - tA, PI - tB]));
  const inHole = (x0, x1, t0, t1) => { const xm = (x0 + x1) / 2, tm = (t0 + t1) / 2; return (xm > MLG_BAY.x0 && xm < MLG_BAY.x1 && ((tm > tA && tm < tB) || (tm > PI - tB && tm < PI - tA))) || (xm > 21.8 && xm < 22.15 && ((tm > tB && tm < 0.25) || (tm > PI - 0.25 && tm < PI - tB))); };
  const mP = c.m(0xe3e6e9, paint({ rough: 0.45 })); LIVM.fairing = mP;
  c.add(gridGeo(xs, ts, (xx, t) => bfPt(xx, t), { skip: inHole }), mP, null, 'Fairing panels');
  /* Schacht: dunkle Auskleidung mit Stirnwänden */
  const mD = c.m(0x30363d, { metal: 0.3, rough: 0.7 }), L = [gridGeo([MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05], range(-PI / 2, 3 * PI / 2, 60), (xx, t) => bfPt(xx, t, -0.035))];
  [MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05].forEach(xx => L.push(gridGeo([0, 1], range(-PI / 2, 3 * PI / 2, 60), (r, t) => { const p = bfPt(xx, t, -0.035); return [xx, lerp(-1.5, p[1], r), p[2] * r]; })));
  c.add(merge(L), mD, null, 'Gear bay', { cast: false, recv: false });
  /* Stauluft-Einlässe (vorn unten) und Auslässe der Klimaaggregate */
  const patch = (x0, x1, z0, z1) => gridGeo(stepsBy(x0, x1, 0.2), [z0, z1], (xx, z) => { const p = bfPt(xx, bfT(xx, Math.abs(z)), 0.004); return [p[0], p[1], z]; });
  const P = []; SIDES.forEach(s => { P.push(patch(15.4, 16.1, 0.45 * s, 0.85 * s), patch(17.3, 17.8, 0.5 * s, 0.95 * s)); });
  c.add(merge(P), c.m(0x1c2126, { metal: 0.4, rough: 0.6 }), null, 'Ram air inlets and outlets', { cast: false });
})();

/* ====================== TÜREN ====================== */
c = comp({
  id: 'tueren', name: 'Doors', cat: 'Structure', ata: '52', color: 0xb8c4cf, clip: true, cast: true, recv: true, label: false, anchor: [5.0, 1.6, 2.0],
  text: 'Four doors on each side: passenger doors 1 and 4 and the smaller emergency exit doors 2 and 3. All are plug doors that cabin pressure presses into the frame. To open, they lift and swing forward parallel to the fuselage on a support arm. Doors 1 and 4 carry their escape slide in the door, doors 2 and 3 in a compartment in the fuselage just below the sill. Low on the right are the cargo doors, which open outwards and up, and the small door to the bulk cargo hold; the yellow hydraulic system moves them. With the «Cabin Flex» cabin, door 2 is deleted and there are overwing exits instead.',
  facts: [['Passenger doors 1 and 4', '0.81 × 1.85 m (type C)'], ['Emergency exit doors 2 and 3', '0.76 × 1.52 m'], ['Cargo doors', '1.82 × 1.24 m, right'], ['Bulk door', 'approx. 0.9 × 0.8 m'], ['Escape slides', 'in doors 1 and 4, below doors 2 and 3']],
  parts: ['Doors 1 to 4 left', 'Doors 1 to 4 right', 'Forward cargo door', 'Aft cargo door', 'Bulk cargo door', 'Escape slides']
});
(function () {
  const mO = c.m(0xffffff, paint({ map: SKIN.tex, side: T.DoubleSide })), mI = c.m(0xd3d8dd, { metal: 0.1, rough: 0.6 }), mA = c.m(0x8d99a5, { metal: 0.7, rough: 0.35 }), mS = c.m(0x9aa2a9, { metal: 0.05, rough: 0.8 });
  /* Türblatt als Ausschnitt der Rumpfhaut: aussen mit Lack, innen Verkleidung und Rand */
  function leaf(x0, x1, y0, y1, side, dI) {
    const us = stepsBy(x0, x1, 0.2), vs = range(0, 1, 10), f = off => (xx, v) => fpt(xx, tOf(xx, lerp(y0, y1, v), side), off);
    const outer = gridGeo(us, vs, f(0.004), { uv: (xx, v) => skinUV(xx, tOf(xx, lerp(y0, y1, v), side)), flip: side < 0 });
    const per = []; us.forEach(xx => per.push([xx, y0])); vs.forEach(v => per.push([x1, lerp(y0, y1, v)])); us.slice().reverse().forEach(xx => per.push([xx, y1])); vs.slice().reverse().forEach(v => per.push([x0, lerp(y0, y1, v)]));
    const rim = gridGeo([0.004, -dI], per.map((_, i) => i), (off, i) => fpt(per[i][0], tOf(per[i][0], per[i][1], side), off));
    return { outer, inner: merge([gridGeo(us, vs, f(-dI), { flip: side > 0 }), rim]) };
  }
  DOORS.forEach(d => SIDES.forEach(side => {
    const x0 = d.x - d.w / 2 - 0.006, x1 = d.x + d.w / 2 + 0.006, grp = new T.Group(); c.g.add(grp);
    const nm = (d.n === 1 || d.n === 4 ? 'Passenger door ' : 'Emergency exit door ') + d.n + (side > 0 ? ' left' : ' right'), L = leaf(x0, x1, d.y0 - 0.006, d.y1 + 0.006, side, 0.11);
    c.add(L.outer, mO, grp, nm); c.add(L.inner, mI, grp, nm, { cast: false });
    const zi = halfW(d.x, d.y0 + 0.35, 0.24) * side;
    /* Notrutsche: in den Einstiegstüren im Türblatt, bei den Notausgangstüren 2 und 3 fest im Fach unter der Schwelle */
    if (d.n === 1 || d.n === 4) c.add(rbox(d.w * 0.82, 0.5, 0.2, 0.05, d.x, d.y0 + 0.33, zi), mS, grp, 'Escape slide in ' + nm, { cast: false });
    else { const ym = (SLIDEBOX.y0 + SLIDEBOX.y1) / 2; c.add(rbox(SLIDEBOX.w * 0.86, 0.34, 0.2, 0.05, d.x, ym, halfW(d.x, ym, 0.16) * side), mS, null, 'Escape slide below ' + nm, { cast: false }); }
    const h = fv3(x0 + 0.06, tOf(x0, d.y0 + 0.95, side), -0.14);
    c.add(merge([box(0.5, 0.12, 0.05, x0 - 0.16, h.y, h.z), box(0.3, 0.05, 0.03, d.x, d.y0 + 1.0, halfW(d.x, d.y0 + 1.0, 0.13) * side)]), mA, grp, 'support arm and handle, ' + nm, { cast: false });
    ANIM.doors.push({ g: grp, side, w: d.w });
  }));
  CARGO.forEach(d => {
    const tt = tOf((d.x0 + d.x1) / 2, d.y1, -1), h = fpt((d.x0 + d.x1) / 2, tt, 0.004), p = pivot(c.g, V(d.x0, h[1], h[2]), V(d.x1, h[1], h[2]), -1);
    const L = leaf(d.x0 - 0.006, d.x1 + 0.006, d.y0 - 0.006, d.y1 + 0.006, -1, 0.08);
    c.add(L.outer, mO, p.inner, d.nm); c.add(L.inner, mI, p.inner, d.nm, { cast: false });
    ANIM.cargo.push(p);
  });
})();
