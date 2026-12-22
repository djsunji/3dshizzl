/* UH-60L, Teil 10: Zelle. Rumpf mit Scheiben, Cockpit- und Schiebetüren, Verkleidung über Getriebe und Heckwelle, Triebwerksgondeln mit Abgaskühlern (HIRSS),
   Leitwerksträger, verstellbares Höhenleitwerk (Stabilator), Radfahrwerk und Kabine.
   Lage der Bauteile nach den Sikorsky-Stationen (Rotorkopf FS 341, Heckrotor FS 732, Stabilator FS 700) und den Hauptmassen im Betriebshandbuch TM 1-1520-237-10:
   Länge 19,76 m, Rumpf 15,43 m, Rotor 16,36 m, Rumpfbreite 2,36 m, Höhe 5,13 m, Radstand 8,83 m, Spur 2,71 m, Stabilator 4,37 m.
   Die Haut ist eine Fläche P(s, t): s läuft von der Nase nach hinten, t von der Unterkante (0) zur Oberkante (1), rechts und links gleich.
   Lackierung, Fenster und Türausschnitte werden als Bild auf diese Fläche gemalt. */
const NOSE = 4.57, TAIL = -8.25, BLEN = NOSE - TAIL, SPOW = 1.5;
const bodyC = curve([   // x, unten, oben, halbe Breite, Höhe der grössten Breite, Exponent unten, Exponent oben
  [4.57, 1.2045, 1.2055, 0.001, 1.205, 2, 2], [4.53, 1.02, 1.30, 0.22, 1.18, 2.1, 2.1], [4.44, 0.895, 1.365, 0.41, 1.16, 2.2, 2.1], [4.19, 0.765, 1.485, 0.69, 1.16, 2.4, 2.15], [3.89, 0.685, 1.60, 0.90, 1.18, 2.7, 2.2], [3.69, 0.65, 1.685, 0.985, 1.20, 2.8, 2.35],
  [3.49, 0.625, 1.89, 1.04, 1.24, 3.0, 2.7], [3.29, 0.61, 2.095, 1.08, 1.30, 3.1, 3.0], [3.09, 0.60, 2.265, 1.11, 1.36, 3.2, 3.3], [2.92, 0.595, 2.335, 1.13, 1.40, 3.3, 3.4], [2.6, 0.59, 2.36, 1.152, 1.42, 3.4, 3.4], [2.0, 0.585, 2.36, 1.175, 1.44, 3.5, 3.5], [1.2, 0.585, 2.35, 1.181, 1.45, 3.5, 3.6],
  [-0.5, 0.585, 2.32, 1.181, 1.45, 3.5, 3.6], [-1.3, 0.585, 2.30, 1.14, 1.45, 3.4, 3.6], [-2.0, 0.585, 2.27, 1.075, 1.45, 3.2, 3.5], [-2.55, 0.59, 2.22, 0.965, 1.46, 3.1, 3.3], [-3.05, 0.605, 2.16, 0.79, 1.47, 3.0, 3.1], [-3.5, 0.625, 2.095, 0.56, 1.47, 2.9, 2.9], [-4.0, 0.632, 2.02, 0.45, 1.46, 2.8, 2.8],
  [-5.0, 0.66, 1.87, 0.375, 1.40, 2.7, 2.7], [-6.0, 0.70, 1.715, 0.315, 1.32, 2.6, 2.6], [-7.0, 0.74, 1.555, 0.25, 1.23, 2.5, 2.5], [-7.6, 0.83, 1.46, 0.215, 1.20, 2.4, 2.4], [-8.25, 0.98, 1.40, 0.15, 1.20, 2.2, 2.2]
]);
const xOfS = s => NOSE - BLEN * Math.pow(clamp(s, 0, 1), SPOW), sOfX = x => Math.pow(clamp((NOSE - x) / BLEN, 0, 1), 1 / SPOW);
function bodyP(s, t, sd, off) {
  const x = xOfS(s), c = bodyC(x), a = (t - 0.5) * PI, up = a >= 0, n = up ? c[5] : c[4], h = up ? c[1] - c[3] : c[3] - c[0];
  const z = c[2] * Math.pow(Math.max(Math.cos(a), 0), 2 / n), y = c[3] + (up ? 1 : -1) * h * Math.pow(Math.abs(Math.sin(a)), 2 / n);
  const p = V(x, y, sd * z);
  if (off) { p.y += off * Math.sin(a); p.z += sd * off * Math.cos(a); p.x += off * 0.5 * sstep(3.3, 4.5, x); }
  return p;
}
const tOfY = (x, y) => { const c = bodyC(x), up = y >= c[3], n = up ? c[5] : c[4], h = up ? c[1] - c[3] : c[3] - c[0], q = clamp(Math.abs(y - c[3]) / h, 0, 1); return 0.5 + (up ? 1 : -1) * Math.asin(Math.pow(q, n / 2)) / PI; };
const tOfZ = (x, z, low) => { const c = bodyC(x), n = low ? c[4] : c[5]; const a = Math.acos(Math.pow(clamp(Math.abs(z) / c[2], 0, 1), n / 2)) / PI; return low ? 0.5 - a : 0.5 + a; };
const bodyHalf = (x, y) => { const c = bodyC(x), up = y >= c[3], n = up ? c[5] : c[4], h = up ? c[1] - c[3] : c[3] - c[0]; return c[2] * Math.pow(Math.max(0, 1 - Math.pow(clamp(Math.abs(y - c[3]) / h, 0, 1), n)), 1 / n); };


/* ---------- Umrisse auf der Haut. Punkte [x, y] an der Seite oder [x, z, 'o'] auf der Oberseite ---------- */
const DOORC = [[2.44, 0.86], [3.32, 0.86], [3.43, 1.12], [3.40, 1.42], [3.21, 1.73], [2.99, 1.99], [2.80, 2.13], [2.44, 2.14]];
const WINC = [[2.54, 1.42], [3.30, 1.40], [3.21, 1.60], [2.99, 1.86], [2.80, 2.02], [2.54, 2.04]];
const SCREEN = [[3.50, 1.555], [3.35, 1.72], [3.16, 1.93], [3.02, 2.08], [2.99, 0.84, 'o'], [3.04, 0.41, 'o'], [3.655, 0.41, 'o'], [3.63, 0.74, 'o']];
const CENTRE = [[3.665, 0, 'o'], [3.66, 0.33, 'o'], [3.045, 0.33, 'o'], [3.045, 0, 'o']];
const BROW = [[2.90, 0.42, 'o'], [2.88, 0.88, 'o'], [2.60, 0.90, 'o'], [2.60, 0.42, 'o']];
const CHIN = [[3.50, 1.33], [3.78, 1.39], [4.02, 1.32], [4.16, 1.14], [4.04, 0.93], [3.82, 0.80], [3.58, 0.80], [3.47, 1.0]];
const WING1 = [[2.02, 1.18], [1.67, 1.18], [1.67, 2.10], [2.02, 2.10]], WING2 = [[1.60, 1.18], [1.25, 1.18], [1.25, 2.10], [1.60, 2.10]];
const DOORS = [[0.90, 0.78], [-0.86, 0.78], [-0.86, 2.17], [0.90, 2.17]];
const WINS = [[[0.71, 1.27], [0.11, 1.27], [0.11, 2.01], [0.71, 2.01]], [[-0.09, 1.27], [-0.69, 1.27], [-0.69, 2.01], [-0.09, 2.01]]];
const PW_ = 4096, PH_ = TOUCH ? 1024 : 2048;                                       // Bildgrösse der Lackierung
/* Umriss als Pfad ins Bild malen: dicht unterteilt und auf (s, t) abgebildet, Ecken gerundet */
function skinPath(g, poly, rad, W, H, w) {
  w = w || { s0: 0, s1: 1, t0: 0, t1: 1 };
  const P = [], n = poly.length; let q = poly.map(p => p[2] ? [p[0], bodyP(sOfX(p[0]), tOfZ(p[0], p[1]), 1).y, p[1]] : [p[0], p[1], null]);
  const R = rad == null ? 0.06 : rad, pts = [];
  for (let i = 0; i < n; i++) {
    const a = q[(i + n - 1) % n], b = q[i], c = q[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const r = Math.min(R, la * 0.45, lc * 0.45), z = k => b[2] == null ? null : b[2], pa = [lerp(b[0], a[0], r / la), lerp(b[1], a[1], r / la), z()], pc = [lerp(b[0], c[0], r / lc), lerp(b[1], c[1], r / lc), z()];
    if (b[2] != null) { pts.push(b); continue; }
    for (let k = 0; k <= 5; k++) { const t = k / 5, u = 1 - t; pts.push([u * u * pa[0] + 2 * u * t * b[0] + t * t * pc[0], u * u * pa[1] + 2 * u * t * b[1] + t * t * pc[1], null]); }
  }
  g.beginPath(); let first = true;
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], m = 14; for (let k = 0; k < m; k++) { const f = k / m, x = lerp(a[0], b[0], f); let t;
      if (a[2] != null && b[2] != null) t = tOfZ(x, lerp(a[2], b[2], f)); else if (a[2] != null || b[2] != null) { const ta = a[2] != null ? tOfZ(a[0], a[2]) : tOfY(a[0], a[1]), tb = b[2] != null ? tOfZ(b[0], b[2]) : tOfY(b[0], b[1]); t = lerp(ta, tb, f); } else { const lo = bodyC(x)[0]; t = lerp(a[1], b[1], f) <= lo ? 0 : tOfY(x, lerp(a[1], b[1], f)); }
      const X = (sOfX(x) - w.s0) / (w.s1 - w.s0) * W, Y = (1 - (t - w.t0) / (w.t1 - w.t0)) * H; if (first) { g.moveTo(X, Y); first = false; } else g.lineTo(X, Y); } });
  g.closePath();
}
/* Lackierung: matter Tarnanstrich in dunklem Olivgrün */
const DRAB = '#3e4437', DRABH = 0x3e4437;
const paintCv = (function () {
  const c = document.createElement('canvas'); c.width = PW_; c.height = PH_; const g = c.getContext('2d'), W = PW_, H = PH_, k = H / 2048;
  g.fillStyle = DRAB; g.fillRect(0, 0, W, H);
  const area = (poly, col, rad) => { g.fillStyle = col; skinPath(g, poly, rad == null ? 0.02 : rad, W, H); g.fill(); };
  for (let i = 0; i < 90; i++) { const x = Math.random() * W, y = Math.random() * H, r = (60 + Math.random() * 240) * k, q = g.createRadialGradient(x, y, 0, x, y, r), d = Math.random() < 0.5 ? '18,20,14' : '110,112,92'; q.addColorStop(0, 'rgba(' + d + ',.10)'); q.addColorStop(1, 'rgba(' + d + ',0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }        // Ausbleichen und Schmutz
  const col = (x0, x1, y0, y1, a) => { const n = 40; for (let i = 0; i < n; i++) { const x = lerp(x0, x1, i / n), xx = lerp(x0, x1, (i + 1) / n), f = Math.sin((i + 0.5) / n * PI); g.fillStyle = 'rgba(12,12,11,' + a * f + ')'; g.fillRect(sOfX(x) * W, (1 - tOfY(x, y1)) * H, (sOfX(xx) - sOfX(x)) * W + 1, (tOfY(x, y1) - tOfY(x, y0)) * H); } };
  col(-2.6, -6.4, 1.62, 1.86, 0.20); col(-2.7, -5.6, 1.70, 1.90, 0.18);                                    // Russ hinter den Abgaskühlern
  const seam = (poly, rad, a, lw) => { g.strokeStyle = 'rgba(8,10,8,' + (a || 0.8) + ')'; g.lineWidth = (lw || 6) * k; skinPath(g, poly, rad, W, H); g.stroke(); };
  const vline = (x, y0, y1, a, lw) => { g.strokeStyle = 'rgba(8,10,8,' + a + ')'; g.lineWidth = lw * k; g.beginPath(); const X = sOfX(x) * W, C = bodyC(x), t = y => y <= C[0] ? 0 : y >= C[1] ? 1 : tOfY(x, y); g.moveTo(X, (1 - t(y0)) * H); g.lineTo(X, (1 - t(y1)) * H); g.stroke(); };
  const hline = (y, x0, x1, a, lw) => { g.strokeStyle = 'rgba(8,10,8,' + a + ')'; g.lineWidth = lw * k; g.beginPath(); for (let i = 0; i <= 80; i++) { const x = lerp(x0, x1, i / 80), yy = typeof y === 'function' ? y(x) : y, X = sOfX(x) * W, Y = (1 - tOfY(x, yy)) * H; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); };
  /* dunkle Rahmen um die Frontscheiben, Fugen von Türen und Klappen, Blechstösse, Nietreihen */
  area([[3.55, 1.50], [3.36, 1.74], [3.0, 2.12], [2.95, 0.90, 'o'], [3.0, 0.0, 'o'], [3.72, 0.0, 'o'], [3.69, 0.78, 'o']], '#23271f', 0.03);
  seam(DOORC, 0.07, 0.95); seam(DOORS, 0.09, 0.95); seam(CHIN, 0.10, 0.7, 9); seam(WING1, 0.09, 0.8, 9); seam(WING2, 0.09, 0.8, 9); seam([[2.08, 1.12], [1.19, 1.12], [1.19, 2.16], [2.08, 2.16]], 0.08, 0.8, 5);
  vline(4.0, 0.5, 3, 0.55, 4); vline(3.72, 0.5, 1.35, 0.35, 3); vline(2.3, 0.5, 2.3, 0.4, 3); vline(1.05, 0.5, 2.3, 0.4, 3); vline(-1.0, 0.5, 2.3, 0.4, 3); vline(-1.75, 0.5, 2.3, 0.4, 3); vline(-2.62, 0.5, 3, 0.55, 4); vline(-3.6, 0.5, 3, 0.5, 4); vline(-4.9, 0.5, 3, 0.4, 3); vline(-6.2, 0.5, 3, 0.4, 3); vline(-7.45, 0.5, 3, 0.55, 4);
  hline(2.20, 0.9, -2.55, 0.8, 9); hline(1.10, -0.9, -2.5, 0.5, 4); hline(0.76, 3.6, -3.0, 0.4, 3);
  seam([[-1.2, 1.2], [-1.62, 1.2], [-1.62, 1.62], [-1.2, 1.62]], 0.03, 0.55, 4); seam([[-1.95, 0.95], [-2.35, 0.95], [-2.35, 1.5], [-1.95, 1.5]], 0.03, 0.5, 4); seam([[-3.9, 1.05], [-4.3, 1.05], [-4.3, 1.4], [-3.9, 1.4]], 0.03, 0.45, 3); seam([[2.36, 1.5], [2.12, 1.5], [2.12, 1.75], [2.36, 1.75]], 0.02, 0.5, 3);
  g.fillStyle = 'rgba(10,12,9,.34)'; for (let i = 0; i < 420; i++) { const x = lerp(3.4, -8.0, i / 420); [1.02, 1.66, 2.06].forEach(y => { const yy = x < -2.6 ? lerp(y, [0.86, 1.2, 1.5][y < 1.1 ? 0 : y < 1.8 ? 1 : 2], sstep(-2.6, -7.5, x)) : y; if (yy > bodyC(x)[0] && yy < bodyC(x)[1]) g.fillRect(sOfX(x) * W, (1 - tOfY(x, yy)) * H, 2, 2); }); }
  [2.3, 1.05, -1.0, -1.75, -2.62, -3.6, -4.9, -6.2].forEach(x => { const C = bodyC(x); for (let i = 0; i < 46; i++) { const y = lerp(C[0] + 0.03, C[1] - 0.03, i / 45); [0.025, -0.025].forEach(d => g.fillRect(sOfX(x + d) * W, (1 - tOfY(x + d, y)) * H, 2, 2)); } });
  return c;
})();
const ALPHA = [];                                                                   // Materialien mit Ausschnitten: alphaTest folgt der Deckkraft
function skinMat(cut, keep, win) {                                                  // win: Bildausschnitt {s0, s1, t0, t1}
  const w = win || { s0: 0, s1: 1, t0: 0, t1: 1 }, W = win ? 1024 : PW_, H = win ? 1024 : PH_, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.drawImage(paintCv, w.s0 * PW_, (1 - w.t1) * PH_, (w.s1 - w.s0) * PW_, (w.t1 - w.t0) * PH_, 0, 0, W, H);
  if (keep) { g.globalCompositeOperation = 'destination-in'; skinPath(g, keep[0], keep[1], W, H, w); g.fill(); }
  g.globalCompositeOperation = 'destination-out'; cut.forEach(q => { skinPath(g, q[0], q[1], W, H, w); g.fill(); });
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
  const m = new T.MeshStandardMaterial({ map: t, roughness: 0.82, metalness: 0, envMapIntensity: 0.32, alphaTest: 0.5, side: T.FrontSide });
  const li = new T.MeshStandardMaterial({ map: t, color: lin(0x7d8078), roughness: 0.9, alphaTest: 0.5, side: T.FrontSide });        // Innenverkleidung mit denselben Ausschnitten
  li.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = diffuse;'); };
  li.customProgramCacheKey = () => 'liner'; t.hole = true; ALPHA.push(m, li); SKINS.push(m, li); m.userData.liner = li; return m;
}
const winOf = (poly, pad) => { let s0 = 1, s1 = 0, t0 = 1, t1 = 0; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; for (let k = 0; k <= 8; k++) { const x = lerp(p[0], q[0], k / 8), y = p[2] || q[2] ? null : lerp(p[1], q[1], k / 8), s = sOfX(x), t = y == null ? (p[2] ? tOfZ(p[0], p[1]) : tOfY(p[0], p[1])) : y <= bodyC(x)[0] ? 0 : tOfY(x, y); s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); } }); pad = pad || 0.012; return { s0: Math.max(0, s0 - pad), s1: Math.min(1, s1 + pad), t0: Math.max(0, t0 - pad), t1: Math.min(1, t1 + pad) }; };
function patch(w, sd, nu, nv, off) { return surf((u, v) => bodyP(u, v, sd, off), nu, nv, { u0: w.s0, u1: w.s1, v0: w.t0, v1: w.t1, uv: (u, v) => [(u - w.s0) / (w.s1 - w.s0), (v - w.t0) / (w.t1 - w.t0)], out: p => V(p.x > 4 ? 0.6 : 0, p.y - 1.55, p.z || sd * 0.01) }); }
function flipped(g) { const f = g.clone(), ix = f.index.array, n = f.attributes.normal.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } for (let i = 0; i < n.length; i++) n[i] = -n[i]; return f; }
const glassM = MAT.glass;
const glassTex = {};
function glassPatch(poly, rad, sd, off) {
  const w = winOf(poly, 0.006), k = poly[0].join() + poly.length; let m = glassTex[k];
  if (!m) { const t = canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#ffffff'; skinPath(g, poly, rad, W, H, w); g.fill(); }); m = glassM.clone(); m.alphaMap = t; m.alphaTest = 0.02; m.userData = { glass: true }; t.hole = true; glassTex[k] = m; GLASS.push(m); }
  const g = patch(w, sd, 22, 22, off == null ? -0.006 : off), q = new T.Mesh(g, m); q.renderOrder = 4; return q;
}
const GLASS = [glassM];

/* ---------- Rumpf ---------- */
const P_FUS = part('fuselage', 'airframe'), P_WIN = part('windows', 'airframe'), P_DC = part('cockpit-doors', 'airframe'), P_DS = part('sliding-doors', 'airframe');
const DOOR = { c: [], s: [] };
const drabM = o => M(DRABH, Object.assign({ roughness: 0.82, side: T.DoubleSide, envMapIntensity: 0.32 }, o || {}));
MAT.drab = drabM(); MAT.drabS = drabM(); SKINS.push(MAT.drab);                                           // drabS bleibt auch bei durchsichtiger Haut stehen
(function () {
  const WR = 0.09, FIX = [[SCREEN, 0.05], [CENTRE, 0.0], [BROW, 0.05], [CHIN, 0.10], [WING1, WR], [WING2, WR]], bm = skinMat(FIX.concat([[DOORC, 0.07], [DOORS, 0.09]])), outw = sd => p => V(p.x > 4 ? 0.6 : 0, p.y - 1.55, p.z || sd * 0.01);
  [1, -1].forEach(sd => {
    P_FUS.g.add(new T.Mesh(surf((s, t) => bodyP(s, t, sd), 190, 76, { uv: (u, v) => [u, v], out: outw(sd) }), bm));
    P_FUS.g.add(new T.Mesh(flipped(surf((s, t) => bodyP(s, t, sd, -0.03), 110, 50, { u0: 0.16, u1: 0.74, uv: (u, v) => [u, v], out: outw(sd) })), bm.userData.liner));
    FIX.forEach(q => P_WIN.g.add(glassPatch(q[0], q[1], sd)));
    /* Cockpittür: vorn angeschlagen; Schiebetür: raus und nach hinten */
    const mk = (poly, rad, wins, key) => {
      const w = winOf(poly), m = DOOR[key + 'm'] || (DOOR[key + 'm'] = skinMat(wins.map(q => [q, WR]), [poly, rad], w)), G = new T.Group();
      G.add(new T.Mesh(patch(w, sd, 26, 26, 0.002), m)); G.add(new T.Mesh(flipped(patch(w, sd, 18, 18, -0.03)), m.userData.liner)); wins.forEach(q => G.add(glassPatch(q, WR, sd))); return G;
    };
    const dc = mk(DOORC, 0.07, [WINC], 'c'), A = V(3.40, 0.95, sd * bodyHalf(3.40, 1.0)), B = V(3.34, 1.50, sd * bodyHalf(3.34, 1.5)), h = hinge(A, B, V(-1, 0, 0)); h.add(dc); h.sd = sd; P_DC.g.add(h.g); DOOR.c.push(h);
    dc.add(box(0.13, 0.03, 0.025, MAT.dark, 2.56, 1.24, sd * (bodyHalf(2.56, 1.24) + 0.012)));
    const ds = mk(DOORS, 0.09, WINS, 's'); P_DS.g.add(ds); DOOR.s.push({ g: ds, sd: sd }); ds.add(box(0.05, 0.12, 0.03, MAT.dark, 0.80, 1.5, sd * (bodyHalf(0.80, 1.5) + 0.012)));
    P_FUS.g.add(rod(V(0.95, 2.195, sd * (bodyHalf(0.9, 2.19) + 0.012)), V(-2.62, 2.16, sd * (bodyHalf(-1.7, 2.16) + 0.05)), 0.016, MAT.drabS, 8));               // obere Laufschiene
    P_FUS.g.add(new T.Mesh(sweep(rline([V(2.38, 2.02, sd * (bodyHalf(2.38, 2.02))), V(2.38, 2.02, sd * (bodyHalf(2.38, 2.02) + 0.06)), V(2.38, 1.05, sd * (bodyHalf(2.38, 1.05) + 0.06)), V(2.38, 1.05, sd * bodyHalf(2.38, 1.05))], 0.03), 0.011, 6), MAT.drabS));                  // Griffstange hinter der Cockpittür
    /* Beschlag für Aussenlasten am Dachrand über dem Hauptfahrwerk, Fahrwerksschacht darunter */
    P_FUS.g.add(new T.Mesh(surf((u, v) => { const x = lerp(1.36, 0.94, u), y = lerp(2.05, 2.34, v), f = Math.pow(Math.sin(PI * clamp(u, 0, 1)), 0.18) * Math.pow(Math.sin(PI * clamp(v, 0, 1)), 0.25); return V(x, y, sd * (Math.min(bodyHalf(x, Math.min(y, 2.3)), 1.09) + 0.10 * f)); }, 20, 12, { out: V(0, 0.2, sd) }), MAT.drab));
    /* Scheibenwischer, Pitotrohre stehen in Teil 30 */
    const f = (x, z, o) => bodyP(sOfX(x), tOfZ(x, z), sd, o); P_FUS.g.add(new T.Mesh(sweep([f(3.70, 0.50, 0.03), f(3.5, 0.55, 0.035), f(3.25, 0.60, 0.03)], 0.009, 6), MAT.black)); P_FUS.g.add(new T.Mesh(sweep([f(3.62, 0.50, 0.018), f(3.35, 0.60, 0.018), f(3.12, 0.66, 0.016)], 0.008, 6), MAT.rubber));
  });
  const blade3 = (pts, th, mat) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }); g.translate(0, 0, -th / 2); return new T.Mesh(g, mat); };
  P_FUS.blade3 = blade3;
  /* Kabelkappmesser oben und unten, Trittstufen */
  P_FUS.g.add(blade3([[2.72, 2.35], [2.92, 2.34], [3.18, 2.62], [3.15, 2.64], [2.96, 2.52], [2.64, 2.42]], 0.022, MAT.drabS)); P_FUS.g.add(blade3([[3.45, 0.64], [3.25, 0.62], [3.62, 0.36], [3.65, 0.38]], 0.02, MAT.drabS));
  /* Spanten und Längsträger: im durchsichtigen Rumpf sieht man die Struktur */
  const P_FR = part('frames', 'airframe'), fm = M(0x9aa4ae, { roughness: 0.6, metalness: 0.5 });
  [3.44, 2.36, 1.10, 0.0, -0.95, -1.75, -2.6, -3.55, -4.8, -6.1, -7.4].forEach(x => { [1, -1].forEach(sd => { const pts = []; for (let k = 0; k <= 26; k++) pts.push(bodyP(sOfX(x), lerp(0.01, x > 3 ? 0.5 : 0.99, k / 26), sd, -0.045)); P_FR.g.add(new T.Mesh(sweep(pts, x < -3 ? 0.013 : 0.02, 6), fm)); }); });
  [1, -1].forEach(sd => { [[0.74, 0.74, 2.3, -2.5], [2.18, 2.18, 2.9, -2.4], [1.9, 1.42, -2.6, -7.4], [0.9, 0.95, -2.6, -7.4]].forEach(q => { const pts = []; for (let k = 0; k <= 24; k++) { const x = lerp(q[2], q[3], k / 24), y = lerp(q[0], q[1], k / 24); pts.push(V(x, y, sd * Math.max(0.02, bodyHalf(x, y) - 0.045))); } P_FR.g.add(new T.Mesh(sweep(pts, 0.018, 6), fm)); }); });
})();
function setDoors(c, s) {
  DOOR.c.forEach(h => { h.pivot.rotation.z = h.sd * -1 * c * 62 * D2R; });
  DOOR.s.forEach(d => { d.g.position.set(-1.72 * sstep(0.12, 1, s), 0, d.sd * 0.09 * sstep(0, 0.2, s)); });
}
/* Schrift auf der Haut */
function decal(P, txt, x0, x1, y0, y1, fn, sd, off) {
  const t = canvasTex(1024, Math.round(1024 * Math.abs(y1 - y0) / Math.abs(x1 - x0)), (g, W, H) => { g.clearRect(0, 0, W, H); if (typeof txt === 'function') { txt(g, W, H); return; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 ' + (H * 0.92 | 0) + 'px Inter, "Segoe UI", Arial, sans-serif'; const f = Math.min(1, W * 0.97 / g.measureText(txt.t).width); g.font = '800 ' + (H * 0.92 * f | 0) + 'px Inter, "Segoe UI", Arial, sans-serif'; g.fillStyle = txt.c; g.fillText(txt.t, W / 2, H * 0.54); });
  const m = new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); t.hole = false; m.userData.decal = true; DECALS.push(m);
  const xa = sd > 0 ? Math.min(x0, x1) : Math.max(x0, x1), xb = sd > 0 ? Math.max(x0, x1) : Math.min(x0, x1);
  const g = surf((u, v) => { const x = lerp(xa, xb, u), y = lerp(y0, y1, v); return V(x, y, sd * (fn(x, y) + (off || 0.004))); }, 24, 8, { out: V(0, 0, sd) }), q = new T.Mesh(g, m); q.renderOrder = 1; q.userData.keep = true; P.g.add(q); return q;
}
const DECALS = [];
[1, -1].forEach(sd => decal(P_FUS, { t: 'UNITED STATES ARMY', c: '#14160f' }, -3.75, -5.9, 1.29, 1.45, bodyHalf, sd));

/* ---------- Verkleidung: Haube über Hauptgetriebe und Heckwelle, seitlich zwei Triebwerksgondeln mit Einlass und Abgaskühler ---------- */
const P_COWL = part('cowling', 'airframe'), P_NAC = part('engine-nacelles', 'airframe');
const spineC = curve([[2.72, 2.30, 2.335, 0.02, 2], [2.49, 2.29, 2.52, 0.30, 2.1], [1.99, 2.29, 2.675, 0.57, 2.3], [1.49, 2.29, 2.79, 0.72, 2.5], [0.99, 2.28, 2.87, 0.78, 2.7], [0.49, 2.27, 2.94, 0.80, 2.8], [0, 2.26, 2.965, 0.81, 2.9], [-1.0, 2.24, 2.945, 0.81, 2.9], [-2.0, 2.20, 2.88, 0.80, 2.8], [-2.5, 2.16, 2.77, 0.74, 2.5], [-3.0, 2.10, 2.585, 0.55, 2.3], [-3.5, 2.03, 2.40, 0.27, 2.1], [-4.0, 1.95, 2.25, 0.165, 2], [-4.5, 1.88, 2.13, 0.115, 2.1], [-5.2, 1.77, 2.01, 0.095, 2.3], [-6.2, 1.62, 1.85, 0.085, 2.3], [-7.9, 1.36, 1.60, 0.075, 2.3]]);
const nacC = curve([[0.33, 2.55, 0.90, 0.30, 0.235, 2.6], [0.1, 2.55, 0.905, 0.315, 0.25, 2.8], [-1.35, 2.545, 0.905, 0.315, 0.255, 3.0], [-1.6, 2.53, 0.915, 0.30, 0.265, 3.2]]);          // x, Mitte y, Mitte z, halbe Höhe, halbe Breite, Exponent
const archP = (C, x, v, off) => { const c = C(x), a = v * PI, n = c[3], o = off || 0; return V(x, c[0] + (c[1] - c[0] + o) * Math.pow(Math.max(0, Math.sin(a)), 2 / n), (c[2] + o) * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 2 / n)); };
const cowlHalf = (x, y) => { const c = spineC(x), q = clamp((y - c[0]) / (c[1] - c[0]), 0, 1); return c[2] * Math.pow(1 - Math.pow(q, c[3]), 1 / c[3]); };
const nacP = (x, v, sd, o) => { const c = nacC(x), a = v * TAU, n = 2 / c[4], C = Math.cos(a), S_ = Math.sin(a); o = o || 0; return V(x, c[0] + (c[2] + o) * Math.sign(S_) * Math.pow(Math.abs(S_), n), sd * (c[1] + (c[3] + o) * Math.sign(C) * Math.pow(Math.abs(C), n))); };
(function () {
  const cowlM = o => { const m = drabM(o); COWLS.push(m); return m; }, cm = cowlM(), X0 = 2.72, X1 = -7.9;
  const tex = canvasTex(4096, 512, (g, W, H) => {
    g.fillStyle = DRAB; g.fillRect(0, 0, W, H); const X = x => (X0 - x) / (X0 - X1) * W, L = (x, a, b) => { g.beginPath(); g.moveTo(X(x), a * H); g.lineTo(X(x), b * H); g.stroke(); }; g.strokeStyle = 'rgba(8,10,8,.7)'; g.lineWidth = 3;
    [1.75, 0.62, -0.55, -1.7, -2.6, -3.6, -4.9, -6.2].forEach(x => L(x, 0, 1)); [0.26, 0.74].forEach(v => { g.beginPath(); g.moveTo(X(1.75), v * H); g.lineTo(X(-2.6), v * H); g.stroke(); });
    for (let k = 0; k < 10; k++) [0.40, 0.60].forEach(v => { g.fillStyle = 'rgba(8,8,7,.85)'; g.fillRect(X(-2.0) + k * 12, (v - 0.045) * H, 6, 0.09 * H); });              // Lüftungsschlitze des Ölkühlers
    g.fillStyle = 'rgba(14,15,12,.75)'; [0.3, 0.7].forEach(v => { g.fillRect(X(1.5), (v - 0.06) * H, X(0.75) - X(1.5), 0.12 * H); });                                               // rutschfeste Trittflächen
    g.fillStyle = 'rgba(10,12,9,.38)'; for (let i = 0; i < 520; i++) [0.03, 0.25, 0.75, 0.97].forEach(v => g.fillRect(i / 520 * W, v * H, 2, 2));
  }); tex.anisotropy = 8;
  const tm = new T.MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0, envMapIntensity: 0.32, side: T.DoubleSide }); COWLS.push(tm);
  P_COWL.g.add(new T.Mesh(surf((u, v) => archP(spineC, lerp(X0, X1, u), v), 170, 44, { out: p => V(0, p.y - 2.0, p.z) }), tm));
  P_COWL.g.add(mesh(revolve([[0.17, 0], [0.24, 0], [0.235, 0.05], [0.18, 0.06]], { seg: 40 }), MAT.drabS, 0, 2.945, 0));                                              // Kragen um den Mast
  [1, -1].forEach(sd => {
    P_NAC.g.add(new T.Mesh(surf((u, v) => nacP(lerp(0.33, -1.6, u), v, sd), 40, 60, { out: p => V(0, p.y - 2.55, p.z - sd * 0.905) }), cm));
    /* Einlasslippe und runder Schacht mit der Nabe des Eingangsgetriebes */
    P_NAC.g.add(new T.Mesh(surf((u, v) => { const a = u * PI * 0.5, o = nacP(0.33, v, sd), b = v * TAU, i = V(0.33, 2.55 + 0.205 * Math.sin(b), sd * (0.90 + 0.205 * Math.cos(b))), p = o.clone().lerp(i, Math.sin(a) * 0.999); p.x += 0.075 * Math.sin(u * PI) ; return p; }, 14, 60, { out: V(1, 0, 0) }), cm));
    P_NAC.g.add(mesh(revolve([[0.205, 0], [0.19, 0.28], [0.185, 0.62], [0.18, 0.62], [0.185, 0.28], [0.20, 0]], { axis: 'x', seg: 40 }), MAT.mesh, -0.29, 2.55, sd * 0.90));
    [0.62, 0.0, -0.75, -1.42].forEach((x, i) => { if (!i) return; const pts = []; for (let k = 0; k <= 48; k++) pts.push(nacP(x, k / 48, sd, 0.001)); P_NAC.g.add(new T.Mesh(sweep(pts, 0.0035, 4), MAT.mesh)); });
    [-0.15, -0.95].forEach(x => { [0.12, 0.38].forEach(v => { const p = nacP(x, v, sd, 0.004); P_NAC.g.add(box(0.07, 0.022, 0.018, MAT.dark, p.x, p.y, p.z)); }); });
    /* Abgaskühler (HIRSS): vorn eine Kante mit Einlass für Kühlluft, der Kasten schwillt nach aussen, hinten zwei Schächte */
    const H = curve([[-1.5, 2.53, 0.915, 0.31, 0.27, 3.2], [-1.62, 2.52, 0.965, 0.315, 0.33, 4], [-1.95, 2.50, 1.06, 0.30, 0.39, 6], [-2.5, 2.49, 1.075, 0.275, 0.385, 6], [-2.92, 2.485, 1.05, 0.245, 0.34, 6]]);
    const hp = (x, v, o) => { const c = H(x), a = v * TAU, n = 2 / c[4], C = Math.cos(a), S_ = Math.sin(a); o = o || 0; return V(x, c[0] + (c[2] + o) * Math.sign(S_) * Math.pow(Math.abs(S_), n), sd * (c[1] + (c[3] + o) * Math.sign(C) * Math.pow(Math.abs(C), n))); };
    P_NAC.g.add(new T.Mesh(surf((u, v) => hp(lerp(-1.5, -2.92, u), v), 40, 64, { out: p => V(0, p.y - 2.5, p.z - sd * 1.02) }), cm));
    const inner = new T.Mesh(surf((u, v) => hp(lerp(-2.92, -2.35, u), v, -0.022), 3, 64, { out: p => V(0, 2.5 - p.y, sd * 1.05 - p.z) }), MAT.mesh); P_NAC.g.add(inner);
    P_NAC.g.add(new T.Mesh(surf((u, v) => { const a = hp(-2.92, v), b = hp(-2.92, v, -0.022), p = a.clone().lerp(b, u); return p; }, 1, 64, { out: V(-1, 0, 0) }), cm));
    P_NAC.g.add(new T.Mesh(surf((u, v) => { const p = hp(-2.4, v, -0.02); return V(-2.4, lerp(2.49, p.y, u), lerp(sd * 1.07, p.z, u)); }, 3, 48, { out: V(-1, 0, 0) }), MAT.hotD)); P_NAC.g.add(box(0.5, 0.44, 0.02, MAT.dark, -2.67, 2.485, sd * 1.05));                                   // Trennblech
    for (let k = 0; k < 7; k++) P_NAC.g.add(box(0.012, 0.42, 0.62, MAT.dark, -2.42 - 0.0 - k * 0.012, 2.485, sd * 1.05));
    for (let k = 0; k < 3; k++) { const x = -1.98 - k * 0.10; P_NAC.g.add(box(0.05, 0.36, 0.012, MAT.mesh, x, 2.50, sd * (H(x)[1] + H(x)[3] + 0.001))); }                                                                               // seitliche Kühlluftschlitze
  });
})();

/* ---------- Leitwerksträger: gepfeilt, gewölbt (Seitenkraft im Reiseflug), oben das Heckgetriebe; darunter der verstellbare Stabilator ---------- */
const TR = { x: -9.93, y: 3.56, z: 0.40, r: 1.676, cant: 20 * D2R };                                      // Nabe des Heckrotors, 20° nach oben gekippt
const P_FIN = part('fin', 'airframe'), P_STAB = part('stabilator', 'airframe'), STB = new T.Group();
const foil = (xc, t) => 5 * t * (0.2969 * Math.sqrt(xc) - 0.126 * xc - 0.3516 * xc * xc + 0.2843 * xc * xc * xc - 0.1036 * xc * xc * xc * xc);
/* Körper mit Profil zwischen zwei Endrippen. sec(v) -> { le: V, te: V, t: Dickenverhältnis, n: V (Dickenrichtung) } */
function foilBody(sec, nv, nc, cap) {
  const G = new T.Group(); const f = (u, v) => { const q = sec(v), a = u * TAU, xc = 0.5 + 0.5 * Math.cos(a), th = foil(xc, q.t) * (Math.sin(a) >= 0 ? 1 : -1), c = q.te.clone().sub(q.le); return q.le.clone().addScaledVector(c, xc).addScaledVector(q.n, th * c.length()); };
  const m = sec(0.5), g = surf(f, nc || 40, nv || 10, { out: p => { const q = m.n.clone(); return q.multiplyScalar(p.clone().sub(m.le).dot(m.n)); } }); G.geo = g; return { g: g, f: f };
}
const capOf = (f, v, out) => surf((u, w) => { const a = f(u * 0.5, v), b = f(1 - u * 0.5, v); return a.lerp(b, w); }, 24, 3, { out: out });
const PYL = { le: curve([[0.94, -7.55, 0.20], [1.30, -7.62, 0.205], [1.48, -7.74, 0.175], [2.0, -8.27, 0.135], [2.6, -8.86, 0.125], [3.2, -9.42, 0.115], [3.72, -9.88, 0.08]]), te: curve([[0.94, -8.55], [1.10, -9.18], [1.24, -9.26], [1.42, -8.98], [1.75, -9.10], [2.3, -9.56], [2.85, -10.02], [3.3, -10.42], [3.72, -10.71]]) };      // Höhe -> Vorderkante, halbe Dicke; Höhe -> Hinterkante
const pylP = (u, y, o) => { const a = PYL.le(y), b = PYL.te(y)[0], w = u * TAU, xc = 0.5 + 0.5 * Math.cos(w), th = foil(xc, 1) / 0.5 * a[1] * (Math.sin(w) >= 0 ? 1 : -1), cam = 0.018 * 4 * xc * (1 - xc) * sstep(1.3, 2.2, y); return V(lerp(a[0], b, xc), y, th + cam + (o || 0) * Math.sign(Math.sin(w))); };
const pylHalf = (x, y) => { const a = PYL.le(y), b = PYL.te(y)[0], xc = clamp((a[0] - x) / (a[0] - b), 0.02, 1); return foil(xc, 1) / 0.5 * a[1]; };
(function () {
  P_FIN.g.add(new T.Mesh(surf((u, v) => pylP(u, lerp(0.94, 3.72, v)), 56, 60, { out: p => V(0, 0, p.z) }), MAT.drab));
  [[0.94, -1], [3.72, 1]].forEach(q => P_FIN.g.add(new T.Mesh(surf((u, w) => pylP(u * 0.5, q[0]).lerp(pylP(1 - u * 0.5, q[0]), w), 24, 3, { out: V(0, q[1], 0) }), MAT.drab)));
  P_FIN.g.add(new T.Mesh(surf((u, v) => { const y = lerp(1.95, 3.35, v), a = u * PI - PI / 2, L = PYL.le(y); return V(L[0] + 0.05 * Math.cos(a) - 0.03, y, 0.055 * Math.sin(a)); }, 10, 16, { out: V(1, 0.4, 0) }), MAT.drab));                              // Abdeckung der aufsteigenden Welle an der Vorderkante
  { const q = P_FUS.blade3([[-9.1, 1.78], [-9.68, 1.86], [-10.0, 2.36], [-9.62, 2.36]], 0.02, MAT.drab); P_FIN.g.add(q); }                                                              // feste Hinterkante über dem Stabilator
  /* Gehäuse um das Heckgetriebe */
  P_FIN.g.add(new T.Mesh(surf((u, v) => { const a = v * TAU, k = Math.sin(u * PI), x = lerp(-9.50, -10.42, u); return V(x, 3.56 + 0.05 * Math.cos(u * PI) + 0.285 * Math.pow(k, 0.62) * Math.sin(a), 0.03 + 0.24 * Math.pow(k, 0.62) * Math.cos(a)); }, 26, 30, { out: p => V(0, p.y - 3.57, p.z - 0.04) }), MAT.drab));
  const line = pts => P_FIN.g.add(new T.Mesh(sweep(pts, 0.0035, 4), MAT.mesh)); [1.75, 2.5, 3.2].forEach(y => { const p = []; for (let k = 0; k <= 60; k++) p.push(pylP(k / 60, y, 0.001)); line(p); });
  [1, -1].forEach(sd => decal(P_FIN, { t: '26482', c: '#14160f' }, -9.04, -9.50, 2.36, 2.50, (x, y) => pylHalf(x, y) + sd * 0.018, sd, 0.008));
  /* Stabilator: Spannweite 4,37 m, dreht um seine Achse nahe der Vorderkante */
  STB.position.set(-9.10, 1.60, 0); P_STAB.g.add(STB);
  const st = foilBody(v => { const z = lerp(-2.185, 2.185, v), k = Math.abs(z) / 2.185; return { le: V(lerp(0.285, 0.21, k), 0.0, z), te: V(lerp(-0.80, -0.63, k), 0.0, z), t: 0.115, n: V(0, 1, 0) }; }, 20, 44); STB.add(new T.Mesh(st.g, MAT.drab)); [0, 1].forEach(v => STB.add(new T.Mesh(capOf(st.f, v, V(0, 0, v ? 1 : -1)), MAT.drab)));
  [-1.5, -0.75, 0.75, 1.5].forEach(z => { const p = []; for (let k = 0; k <= 40; k++) { const q = st.f(k / 40, (z + 2.185) / 4.37); q.y *= 1.02; p.push(q); } STB.add(new T.Mesh(sweep(p, 0.003, 4), MAT.mesh)); });
  STB.add(rod(V(0, 0, -0.32), V(0, 0, 0.32), 0.05, MAT.dark, 16));
})();

/* ---------- Radfahrwerk: Hauptfahrwerk mit Schwinge und zweistufigem Federbein, freilenkendes Heckrad ---------- */
const P_MLG = part('main-gear', 'airframe'), P_TLG = part('tail-gear', 'airframe'), P_HOOK = part('cargo-hook', 'airframe');
(function () {
  const wheel = (P, x, y, z, R, w) => { P.g.add(mesh(revolve([[R * 0.56, -w * 0.42], [R * 0.72, -w * 0.5], [R * 0.90, -w * 0.46], [R * 0.985, -w * 0.28], [R, 0], [R * 0.985, w * 0.28], [R * 0.90, w * 0.46], [R * 0.72, w * 0.5], [R * 0.56, w * 0.42]], { seg: 48, axis: 'z' }), MAT.rubber, x, y, z)); [-0.22, 0.0, 0.22].forEach(k => P.g.add(mesh(new T.TorusGeometry(R * 0.994, 0.004, 5, 48), MAT.mesh, x, y, z + k * w)));
    [1, -1].forEach(s => { P.g.add(mesh(revolve([[0, 0], [R * 0.17, 0], [R * 0.2, -0.02], [R * 0.46, -0.045], [R * 0.56, 0], [R * 0.59, 0], [R * 0.57, -w * 0.3], [0, -w * 0.3]], { seg: 36, axis: 'z', crease: 20 }), MAT.drabS, x, y, z + s * w * 0.40)); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; P.g.add(mesh(new T.CylinderGeometry(R * 0.055, R * 0.055, 0.012, 10).rotateX(PI / 2), MAT.dark, x + R * 0.36 * Math.cos(a), y + R * 0.36 * Math.sin(a), z + s * w * 0.40)); } }); };
  [1, -1].forEach(s => {
    const wx = 1.12, wy = 0.325, wz = s * 1.353; wheel(P_MLG, wx, wy, wz, 0.325, 0.215);
    P_MLG.g.add(rod(V(wx, wy, s * 1.42), V(wx, wy, s * 1.06), 0.05, MAT.drabS, 18));                                                                      // Achse
    P_MLG.g.add(rod(V(wx, wy, s * 1.13), V(2.16, 0.70, s * 1.17), 0.062, MAT.drabS, 18, 0.075));                                                           // Schwinge (drag beam) nach vorn zum Rumpf
    P_MLG.g.add(new T.Mesh(surf((u, v) => { const x = lerp(2.72, 1.98, u), k = Math.pow(Math.sin(PI * clamp(u * 0.92 + 0.04, 0, 1)), 0.4), a = v * TAU; return V(x, lerp(0.755, 0.70, u) + 0.105 * k * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.7), s * (1.17 + 0.165 * k * Math.cos(a))); }, 24, 26, { out: p => V(0, p.y - 0.73, p.z - s * 1.17) }), MAT.drab));         // Verkleidung und Trittstufe
    P_MLG.g.add(box(0.5, 0.012, 0.17, MAT.rubber, 2.35, 0.838, s * 1.20)); P_MLG.g.add(rod(V(2.16, 0.70, s * 1.02), V(2.16, 0.70, s * 1.30), 0.05, MAT.dark, 16));
    P_MLG.g.add(rod(V(wx - 0.02, wy + 0.05, s * 1.12), V(wx - 0.05, 1.05, s * 1.125), 0.045, MAT.chrome, 18)); P_MLG.g.add(rod(V(wx - 0.045, 0.80, s * 1.125), V(wx - 0.09, 2.05, s * 1.10), 0.072, MAT.drabS, 20));                                                                           // Federbein mit Kolben
    P_MLG.g.add(mesh(new T.CylinderGeometry(0.08, 0.08, 0.05, 20), MAT.dark, wx - 0.045, 0.82, s * 1.125)); [0.40, -0.40].forEach(a => P_MLG.g.add(mesh(new T.TorusGeometry(0.075, 0.018, 8, 20).rotateX(PI / 2), MAT.dark, wx - 0.085, 2.04, s * 1.10)));
    P_MLG.g.add(new T.Mesh(surf((u, v) => { const y = lerp(1.02, 2.06, v), k = Math.sin(u * PI), f = sstep(0, 0.25, v); return V(1.03 + 0.16 * Math.cos(u * PI), y, s * (bodyHalf(1.03, y) - 0.02 + 0.095 * k * f)); }, 16, 16, { out: V(0, 0, s) }), MAT.drab));                                                     // Wulst über dem Federbein
  });
  wheel(P_TLG, -7.70, 0.225, 0, 0.225, 0.15);
  [1, -1].forEach(s => { P_TLG.g.add(rod(V(-7.70, 0.225, s * 0.11), V(-7.52, 0.52, s * 0.10), 0.022, MAT.drabS, 10)); P_TLG.g.add(rod(V(-7.42, 0.56, s * 0.03), V(-6.72, 0.80, s * 0.15), 0.035, MAT.drabS, 12)); });
  P_TLG.g.add(rod(V(-7.70, 0.225, -0.13), V(-7.70, 0.225, 0.13), 0.025, MAT.dark, 12)); P_TLG.g.add(mesh(new T.CylinderGeometry(0.06, 0.07, 0.13, 18), MAT.drabS, -7.49, 0.56, 0)); P_TLG.g.add(box(0.12, 0.05, 0.24, MAT.drabS, -7.51, 0.52, 0)); P_TLG.g.add(rod(V(-7.40, 0.60, 0), V(-7.25, 0.94, 0), 0.032, MAT.chrome, 12)); P_TLG.g.add(rod(V(-7.33, 0.76, 0), V(-7.22, 1.02, 0), 0.048, MAT.drabS, 14));
  /* Lasthaken unter dem Rotormast */
  P_HOOK.g.add(box(0.26, 0.10, 0.14, MAT.dark, 0.0, 0.585, 0)); P_HOOK.g.add(mesh(new T.TorusGeometry(0.06, 0.02, 10, 24, PI * 1.45).rotateZ(-PI * 0.95), MAT.steel, 0.0, 0.49, 0));
})();

/* ---------- Kabine: Boden, gepanzerte Pilotensitze, Truppensitze, Brett mit Streifenanzeigen, Konsole, Dachbedienfeld mit Leistungshebeln ---------- */
const FL = 0.76;
const P_FLOOR = part('cabin-floor', 'cabin'), P_CREW = part('crew-seats', 'cabin'), P_PAX = part('cabin-seats', 'cabin'), P_PANEL = part('instrument-panel', 'cabin'), P_CONS = part('centre-console', 'cabin'), P_OVH = part('overhead-panel', 'cabin'), PCLS = [];
(function () {
  P_FLOOR.g.add(new T.Mesh(surf((u, v) => { const x = lerp(3.75, -1.0, u), z = Math.max(0.05, bodyHalf(x, Math.max(FL, bodyC(x)[0] + 0.03)) - 0.035); return V(x, FL, lerp(-z, z, v)); }, 40, 2, { out: V(0, 1, 0) }), MAT.floor));
  for (let i = 0; i < 5; i++) for (let k = 0; k < 7; k++) P_FLOOR.g.add(mesh(new T.CylinderGeometry(0.028, 0.028, 0.008, 14), MAT.alu, 1.9 - k * 0.45, FL + 0.004, -0.8 + i * 0.4));                       // Zurrpunkte
  P_FLOOR.g.add(new T.Mesh(surf((u, v) => { const y = lerp(FL, 2.2, u), z = bodyHalf(-1.0, y) - 0.04; return V(-1.0, y, lerp(-z, z, v)); }, 10, 2, { out: V(1, 0, 0) }), MAT.linerD));                                                           // Rückwand, dahinter die Tanks
  const cush = (w, h, d, r) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const g = new T.ExtrudeGeometry(s, { depth: d - 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 3 }); g.translate(0, 0, -(d - 0.03) / 2); return g; };
  const belts = (G, x) => [1, -1].forEach(s => G.add(new T.Mesh(sweep([V(x - 0.04, 1.03, s * 0.08), V(x + 0.03, 0.92, s * 0.1), V(x + 0.08, 0.6, s * 0.09), V(x + 0.17, 0.45, s * 0.03)], 0.012, 5), MAT.belt)));
  /* Pilotensitz: Schale mit Seitenpanzer auf zwei Schienen, taucht beim harten Aufsetzen ab */
  [0.56, -0.56].forEach(z => { const G = new T.Group(); G.position.set(2.62, FL, z); const b = new T.Mesh(cush(0.46, 0.42, 0.10, 0.06).rotateX(PI / 2), MAT.seat); b.position.set(0.02, 0.38, 0); b.rotation.z = 0.08; G.add(b); const k = new T.Mesh(cush(0.44, 0.72, 0.09, 0.07).rotateY(PI / 2), MAT.seat); k.position.set(-0.26, 0.74, 0); k.rotation.z = 0.14; G.add(k); const hd = new T.Mesh(cush(0.26, 0.18, 0.08, 0.05).rotateY(PI / 2), MAT.seat); hd.position.set(-0.33, 1.19, 0); hd.rotation.z = 0.1; G.add(hd);
    const shell = new T.Mesh(cush(0.54, 0.92, 0.03, 0.09).rotateY(PI / 2), MAT.dark); shell.position.set(-0.325, 0.74, 0); shell.rotation.z = 0.14; G.add(shell); G.add(box(0.46, 0.03, 0.52, MAT.dark, 0.0, 0.305, 0)); [1, -1].forEach(s => { const w = P_FUS.blade3([[0.18, 0.31], [0.2, 0.46], [-0.02, 0.62], [-0.22, 0.98], [-0.36, 0.98], [-0.27, 0.31]], 0.014, MAT.dark); w.position.z = s * 0.265; G.add(w); G.add(rod(V(-0.36, 0.0, s * 0.17), V(-0.45, 1.1, s * 0.17), 0.022, MAT.alu, 10)); G.add(rod(V(0.18, 0.02, s * 0.17), V(-0.36, 0.02, s * 0.17), 0.018, MAT.alu, 8)); }); belts(G, -0.26); G.add(ball(0.03, MAT.redS, -0.07, 0.47, 0, 10)); P_CREW.g.add(G); });
  /* Truppensitz: Stoff im Rohrrahmen, an der Decke aufgehängt */
  const troop = (x, z, ang) => { const G = new T.Group(); G.position.set(x, FL, z); G.rotation.y = ang; const b = new T.Mesh(cush(0.44, 0.40, 0.035, 0.03).rotateX(PI / 2), MAT.seatB); b.position.set(0.04, 0.42, 0); G.add(b); const k = new T.Mesh(cush(0.44, 0.78, 0.035, 0.03).rotateY(PI / 2), MAT.seatB); k.position.set(-0.19, 0.84, 0); k.rotation.z = 0.05; G.add(k); [1, -1].forEach(s => { G.add(rod(V(0.24, 0.42, s * 0.225), V(-0.17, 0.42, s * 0.225), 0.012, MAT.alu, 8)); G.add(rod(V(-0.16, 0.42, s * 0.225), V(-0.21, 1.28, s * 0.225), 0.012, MAT.alu, 8)); G.add(rod(V(0.2, 0.42, s * 0.2), V(-0.12, 0.0, s * 0.2), 0.009, MAT.alu, 6)); G.add(rod(V(-0.21, 1.27, s * 0.2), V(-0.18, 1.52, s * 0.2), 0.006, MAT.dark, 6)); }); G.add(rod(V(-0.21, 1.28, -0.225), V(-0.21, 1.28, 0.225), 0.012, MAT.alu, 8)); G.add(rod(V(0.24, 0.42, -0.225), V(0.24, 0.42, 0.225), 0.012, MAT.alu, 8)); belts(G, -0.19); P_PAX.g.add(G); };
  [1, -1].forEach(s => troop(1.62, s * 0.52, s > 0 ? -PI / 2 : PI / 2)); [-0.55, 0, 0.55].forEach(z => troop(0.95, z, PI)); [-0.75, -0.25, 0.25, 0.75].forEach(z => { troop(0.02, z, 0); troop(-0.72, z, 0); });
  /* Brett: die Anzeigen zeichnet Teil 50 */
  const PG = new T.Group(); PG.position.set(3.46, 1.34, 0); PG.rotation.z = -0.14; P_PANEL.g.add(PG); P_PANEL.pg = PG;
  { const b = new T.Mesh(cush(1.62, 0.40, 0.10, 0.05).rotateY(-PI / 2), MAT.panel); b.position.x = 0.06; PG.add(b); }
  PG.add(new T.Mesh(surf((u, v) => { const z = lerp(-0.86, 0.86, v), k = Math.pow(Math.abs(z) / 0.86, 5); return V(lerp(-0.12, 0.16, u), 0.235 - 0.03 * k - 0.03 * u * u, z); }, 8, 30, { out: V(0, 1, 0) }), MAT.black));
  PG.add(new T.Mesh(surf((u, v) => { const z = 0.86 * Math.cos(v * PI), y = 0.235 - 0.03 * Math.pow(Math.abs(Math.cos(v * PI)), 5); return V(-0.12, y - 0.024 * u, z); }, 1, 34, { out: V(-1, 0, 0) }), MAT.black));
  P_CONS.g.add(new T.Mesh((() => { const s = new T.Shape(); [[3.48, FL], [3.48, 1.16], [3.40, 1.16], [3.10, 1.02], [2.36, 1.0], [2.30, 0.95], [2.30, FL]].forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: 0.40, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 }); g.translate(0, 0, -0.20); return g; })(), MAT.panel));
  for (let i = 0; i < 7; i++) { const x = 3.02 - i * 0.095; P_CONS.g.add(box(0.085, 0.008, 0.36, MAT.panel2, x, 1.022 - i * 0.0026, 0)); for (let k = 0; k < 7; k++) P_CONS.g.add(mesh(new T.CylinderGeometry(0.007, 0.009, 0.02, 10), (i * 3 + k) % 5 ? MAT.panel : MAT.alu, x, 1.036 - i * 0.0026, -0.15 + k * 0.05)); }
  /* Dachbedienfeld: Schalter, vorn die Leistungshebel, Kraftstoffwähler und Feuergriffe */
  P_OVH.g.add(box(0.78, 0.05, 0.44, MAT.panel, 2.60, 2.27, 0)); for (let i = 0; i < 5; i++) for (let k = 0; k < 9; k++) P_OVH.g.add(rod(V(2.30 + i * 0.085, 2.243, -0.18 + k * 0.045), V(2.29 + i * 0.085, 2.218, -0.18 + k * 0.045), 0.004, MAT.alu, 6)); P_OVH.g.add(box(0.26, 0.07, 0.26, MAT.panel2, 2.86, 2.225, 0));
  [0, 1].forEach(i => { const s = i ? 1 : -1, g = new T.Group(); g.position.set(2.84, 2.21, s * 0.035); g.add(rod(V(0, 0, 0), V(0, -0.11, 0), 0.007, MAT.alu, 8)); g.add(box(0.03, 0.03, 0.026, MAT.panel, 0, -0.12, 0)); P_OVH.g.add(g); PCLS.push(g); P_OVH.g.add(mesh(new T.CylinderGeometry(0.022, 0.022, 0.03, 16), MAT.panel, 2.78, 2.185, s * 0.09)); P_OVH.g.add(rod(V(2.98, 2.19, s * 0.075), V(2.98, 2.15, s * 0.075), 0.007, MAT.alu, 8)); P_OVH.g.add(box(0.022, 0.024, 0.075, MAT.redS, 2.98, 2.145, s * 0.075)); });
})();
/* Loch in der Haut an dieser Stelle? (Antippen geht dann durch das Fenster) */
function skinHole(tex, uv) { const c = tex.image; if (!c || !c.getContext) return false; const x = clamp(Math.floor(uv.x * c.width), 0, c.width - 1), y = clamp(Math.floor((1 - uv.y) * c.height), 0, c.height - 1); return c.getContext('2d').getImageData(x, y, 1, 1).data[3] < 128; }
