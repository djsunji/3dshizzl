/* H145, Teil 10: Zelle. Rumpf mit Scheiben, Cockpit-, Schiebe- und Hecktüren, Triebwerksverkleidung, Heckausleger, Fenestron-Verkleidung mit Seitenflosse,
   Höhenleitwerk, Kufen und Kabine. Die Umrisse sind aus der Draufsicht (Airbus-Infografik), Seitenfotos und den Hauptmassen abgenommen:
   Rotor 10,80 m, Gesamtlänge 13,54 m, Höhe 4,00 m über dem Heck, 3,62 m über dem Rotorkopf, Kufenbreite 2,40 m.
   Die Haut ist eine Fläche P(s, t): s läuft von der Nase nach hinten, t von der Unterkante (0) zur Oberkante (1), rechts und links gleich.
   Lackierung, Fenster und Türausschnitte werden als Bild auf diese Fläche gemalt. */
const NOSE = 3.42, TAIL = -2.72, BLEN = NOSE - TAIL, SPOW = 1.7;
const bodyC = curve([   // x, unten, oben, halbe Breite, Höhe der grössten Breite, Exponent unten, Exponent oben
  [3.42, 1.27, 1.33, 0.03, 1.30, 2, 2], [3.38, 1.15, 1.47, 0.19, 1.30, 2.05, 2.05], [3.30, 1.03, 1.61, 0.335, 1.29, 2.1, 2.1], [3.15, 0.90, 1.80, 0.50, 1.28, 2.15, 2.1], [2.95, 0.79, 1.98, 0.625, 1.28, 2.2, 2.15],
  [2.65, 0.67, 2.18, 0.735, 1.29, 2.35, 2.2], [2.20, 0.57, 2.36, 0.815, 1.32, 2.5, 2.35], [1.70, 0.50, 2.44, 0.855, 1.36, 2.7, 2.6], [1.00, 0.45, 2.46, 0.866, 1.38, 2.9, 2.9], [0.00, 0.44, 2.46, 0.866, 1.38, 2.9, 3.0],
  [-0.70, 0.47, 2.46, 0.862, 1.40, 2.8, 3.0], [-1.15, 0.57, 2.46, 0.825, 1.46, 2.6, 2.9], [-1.55, 0.78, 2.47, 0.735, 1.58, 2.4, 2.7], [-1.95, 1.12, 2.49, 0.58, 1.75, 2.25, 2.5], [-2.30, 1.52, 2.52, 0.395, 1.98, 2.15, 2.3], [-2.55, 1.86, 2.55, 0.26, 2.19, 2.1, 2.15], [-2.72, 2.10, 2.58, 0.195, 2.34, 2, 2]
]);
const xOfS = s => NOSE - BLEN * Math.pow(clamp(s, 0, 1), SPOW), sOfX = x => Math.pow(clamp((NOSE - x) / BLEN, 0, 1), 1 / SPOW);
function bodyP(s, t, sd, off) {
  const x = xOfS(s), c = bodyC(x), a = (t - 0.5) * PI, up = a >= 0, n = up ? c[5] : c[4], h = up ? c[1] - c[3] : c[3] - c[0];
  const z = c[2] * Math.pow(Math.max(Math.cos(a), 0), 2 / n), y = c[3] + (up ? 1 : -1) * h * Math.pow(Math.abs(Math.sin(a)), 2 / n);
  const p = V(x, y, sd * z);
  if (off) { p.y += off * Math.sin(a); p.z += sd * off * Math.cos(a); p.x += off * 0.5 * sstep(2.2, 3.4, x); }
  return p;
}
const tOfY = (x, y) => { const c = bodyC(x), up = y >= c[3], n = up ? c[5] : c[4], h = up ? c[1] - c[3] : c[3] - c[0], q = clamp(Math.abs(y - c[3]) / h, 0, 1); return 0.5 + (up ? 1 : -1) * Math.asin(Math.pow(q, n / 2)) / PI; };
const tOfZ = (x, z, low) => { const c = bodyC(x), n = low ? c[4] : c[5]; const a = Math.acos(Math.pow(clamp(Math.abs(z) / c[2], 0, 1), n / 2)) / PI; return low ? 0.5 - a : 0.5 + a; };
const bodyHalf = (x, y) => { const c = bodyC(x), up = y >= c[3], n = up ? c[5] : c[4], h = up ? c[1] - c[3] : c[3] - c[0]; return c[2] * Math.pow(Math.max(0, 1 - Math.pow(clamp(Math.abs(y - c[3]) / h, 0, 1), n)), 1 / n); };

/* ---------- Umrisse auf der Haut. Punkte [x, y] an der Seite oder [x, z, 'o'] auf der Oberseite ---------- */
const DOORC = [[1.71, 1.05], [2.56, 1.05], [2.78, 1.24], [2.60, 1.60], [2.32, 1.95], [2.04, 2.20], [1.82, 2.30], [1.71, 2.31]];
const WINC = [[1.80, 1.44], [2.54, 1.38], [2.44, 1.60], [2.20, 1.90], [1.96, 2.12], [1.80, 2.19]];
const SCREEN = [[2.84, 1.40], [2.72, 1.62], [2.46, 1.95], [2.24, 2.17], [2.06, 2.265], [1.86, 0.62, 'o'], [1.76, 0.52, 'o'], [1.74, 0.36, 'o'], [1.95, 0.20, 'o'], [2.25, 0.075, 'o'], [2.7, 0.05, 'o'], [3.08, 0.05, 'o'], [3.34, 0.09, 'o'], [3.375, 1.405], [3.28, 1.36], [3.1, 1.35], [2.92, 1.36]];
const CHIN = [[2.88, 1.28], [3.05, 1.295], [3.25, 1.27], [3.27, 1.16], [3.18, 1.01], [3.06, 0.925], [2.95, 0.98]];
const DOORS = [[1.66, 1.05], [0.30, 1.05], [0.30, 2.27], [1.66, 2.31]];
const WINS = [[1.53, 1.43], [0.43, 1.43], [0.43, 2.12], [1.53, 2.15]];
const WIN1 = [[0.16, 1.45], [-0.68, 1.45], [-0.68, 2.09], [0.16, 2.11]], WIN2 = [[-0.86, 1.48], [-1.20, 1.60], [-1.23, 1.97], [-0.86, 2.06]];
const DOORR = [[-1.36, 0.0], [-1.33, 1.12], [-1.44, 1.52], [-1.72, 1.86], [-2.30, 1.93], [-2.47, 1.80], [-2.49, 0.0]];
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
/* Lackierung */
const paintCv = (function () {
  const c = document.createElement('canvas'); c.width = PW_; c.height = PH_; const g = c.getContext('2d'), W = PW_, H = PH_;
  g.fillStyle = '#f3f4f5'; g.fillRect(0, 0, W, H);
  const area = (poly, col, rad) => { g.fillStyle = col; skinPath(g, poly, rad == null ? 0.02 : rad, W, H); g.fill(); };
  const band = (yf, col, xa, xb) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 120; i++) { const x = lerp(xa, xb, i / 120); g.lineTo(sOfX(x) * W, (1 - tOfY(x, yf(x))) * H); } g.lineTo(sOfX(xb) * W, 0); g.lineTo(sOfX(xa) * W, 0); g.fill(); };
  const RED = '#a8121d', roof = x => x > -0.9 ? 2.27 : lerp(2.27, 1.86, sstep(-0.9, -2.5, x));
  /* rote Nase und roter Schwung nach hinten unten */
  g.fillStyle = RED; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, H); for (let i = 0; i <= 60; i++) { const y = lerp(0.42, 2.4, i / 60), x = lerp(0.72, 1.95, Math.pow(i / 60, 0.8)); g.lineTo(sOfX(x) * W, (1 - tOfY(x, Math.max(y, bodyC(x)[0]))) * H); } g.lineTo(sOfX(1.9) * W, 0); g.fill();
  band(roof, RED, NOSE, TAIL);
  g.strokeStyle = '#f3f4f5'; g.lineWidth = 9 * H / 2048; g.beginPath(); for (let i = 0; i <= 60; i++) { const y = lerp(0.42, 1.36, i / 60), x = lerp(0.62, 1.32, Math.pow(i / 60, 0.8)); const X = sOfX(x) * W, Y = (1 - tOfY(x, Math.max(y, bodyC(x)[0]))) * H; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke();
  /* schwarzes Fensterband und schwarzer Rahmen um die Frontscheiben */
  area([[2.0, 1.36], [-1.0, 1.36], [-1.29, 1.53], [-1.33, 2.0], [-0.86, 2.17], [0.2, 2.235], [1.7, 2.27], [2.0, 2.3]], '#121519', 0.12);
  area([[2.60, 1.29], [2.05, 1.36], [1.68, 1.36], [1.68, 2.35], [2.1, 2.3], [2.6, 1.7], [2.9, 1.4]], '#121519', 0.05);
  g.fillStyle = '#121519'; g.beginPath();                                          // Nase: alles vor der Türkante und über der Kinnlinie
  const yn = x => lerp(1.02, 1.22, sstep(3.3, 2.7, x)); for (let i = 0; i <= 50; i++) { const x = lerp(NOSE, 2.62, i / 50); g.lineTo(sOfX(x) * W, (1 - tOfY(x, Math.max(yn(x), bodyC(x)[0]))) * H); }
  [[2.72, 1.42], [2.5, 1.72], [2.2, 2.03], [1.9, 2.24]].forEach(q => g.lineTo(sOfX(q[0]) * W, (1 - tOfY(q[0], q[1])) * H)); [[1.62, 0.78], [1.62, 0.34], [1.9, 0.14], [2.15, 0.0]].forEach(q => g.lineTo(sOfX(q[0]) * W, (1 - tOfZ(q[0], q[1])) * H)); g.lineTo(0, 0); g.fill();
  g.fillStyle = RED; g.beginPath(); [[1.6, 0], [1.6, 0.31], [1.9, 0.11], [2.2, 0.0]].forEach((q, i) => g.lineTo(sOfX(q[0]) * W, (1 - tOfZ(q[0], q[1])) * H)); g.fill();
  /* Fugen: Türen, Wartungsklappen, Blechstösse */
  const seam = (poly, rad, a, lw) => { g.strokeStyle = 'rgba(10,12,15,' + (a || 0.8) + ')'; g.lineWidth = (lw || 6) * H / 2048; skinPath(g, poly, rad, W, H); g.stroke(); };
  seam(DOORC, 0.06, 0.95); seam(DOORS, 0.07, 0.95); seam(DOORR, 0.12, 0.7, 5);
  seam([[1.2, 0.62], [0.75, 0.62], [0.75, 0.86], [1.2, 0.86]], 0.03, 0.35, 3); seam([[-0.2, 0.66], [-0.55, 0.66], [-0.55, 0.88], [-0.2, 0.88]], 0.03, 0.35, 3); seam([[-0.95, 1.12], [-1.12, 1.12], [-1.12, 1.3], [-0.95, 1.3]], 0.02, 0.35, 3);
  g.strokeStyle = 'rgba(10,12,15,.55)'; g.lineWidth = 7 * H / 2048; g.beginPath(); for (let i = 0; i <= 40; i++) { const x = lerp(0.3, -1.18, i / 40); g.lineTo(sOfX(x) * W, (1 - tOfY(x, 1.24)) * H); } g.stroke();       // Laufschiene der Schiebetür
  g.fillStyle = 'rgba(20,22,26,.4)'; for (let i = 0; i < 260; i++) { const x = lerp(1.6, -2.4, i / 260); [roof(x) + 0.03, 1.0].forEach(y => { if (y > bodyC(x)[0]) g.fillRect(sOfX(x) * W, (1 - tOfY(x, y)) * H, 2, 2); }); }                  // Nietreihen
  return c;
})();
const ALPHA = [];                                                                   // Materialien mit Ausschnitten: alphaTest folgt der Deckkraft
function skinMat(cut, keep, win) {                                                  // win: Bildausschnitt {s0, s1, t0, t1}
  const w = win || { s0: 0, s1: 1, t0: 0, t1: 1 }, W = win ? 1024 : PW_, H = win ? 1024 : PH_, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.drawImage(paintCv, w.s0 * PW_, (1 - w.t1) * PH_, (w.s1 - w.s0) * PW_, (w.t1 - w.t0) * PH_, 0, 0, W, H);
  if (keep) { g.globalCompositeOperation = 'destination-in'; skinPath(g, keep[0], keep[1], W, H, w); g.fill(); }
  g.globalCompositeOperation = 'destination-out'; cut.forEach(q => { skinPath(g, q[0], q[1], W, H, w); g.fill(); });
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
  const m = new T.MeshStandardMaterial({ map: t, roughness: 0.3, metalness: 0.05, envMapIntensity: 0.48, alphaTest: 0.5, side: T.FrontSide });
  const li = new T.MeshStandardMaterial({ map: t, color: lin(0x82888e), roughness: 0.9, alphaTest: 0.5, side: T.FrontSide });        // Innenverkleidung mit denselben Ausschnitten
  li.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = diffuse;'); };
  li.customProgramCacheKey = () => 'liner'; t.hole = true; ALPHA.push(m, li); SKINS.push(m, li); m.userData.liner = li; return m;
}
const winOf = (poly, pad) => { let s0 = 1, s1 = 0, t0 = 1, t1 = 0; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; for (let k = 0; k <= 8; k++) { const x = lerp(p[0], q[0], k / 8), y = p[2] || q[2] ? null : lerp(p[1], q[1], k / 8), s = sOfX(x), t = y == null ? (p[2] ? tOfZ(p[0], p[1]) : tOfY(p[0], p[1])) : y <= bodyC(x)[0] ? 0 : tOfY(x, y); s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); } }); pad = pad || 0.012; return { s0: Math.max(0, s0 - pad), s1: Math.min(1, s1 + pad), t0: Math.max(0, t0 - pad), t1: Math.min(1, t1 + pad) }; };
function patch(w, sd, nu, nv, off) { return surf((u, v) => bodyP(u, v, sd, off), nu, nv, { u0: w.s0, u1: w.s1, v0: w.t0, v1: w.t1, uv: (u, v) => [(u - w.s0) / (w.s1 - w.s0), (v - w.t0) / (w.t1 - w.t0)], out: p => V(p.x > 3 ? 0.6 : 0, p.y - 1.4, p.z || sd * 0.01) }); }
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
const P_FUS = part('fuselage', 'airframe'), P_WIN = part('windows', 'airframe'), P_DC = part('cockpit-doors', 'airframe'), P_DS = part('sliding-doors', 'airframe'), P_DR = part('rear-doors', 'airframe');
const DOOR = { c: [], s: [], r: [] };
(function () {
  const WR = 0.05, holes = [[SCREEN, 0.05], [CHIN, 0.05], [WIN1, WR], [WIN2, WR], [DOORC, 0.06], [DOORS, 0.07], [DOORR, 0.12]], bm = skinMat(holes), full = { s0: 0, s1: 1, t0: 0, t1: 1 };
  [1, -1].forEach(sd => {
    const g = surf((s, t) => bodyP(s, t, sd), 150, 72, { uv: (u, v) => [u, v], out: p => V(p.x > 3 ? 0.6 : 0, p.y - 1.4, p.z || sd * 0.01) });
    P_FUS.g.add(new T.Mesh(g, bm)); const inn = flipped(surf((s, t) => bodyP(s, t, sd, -0.03), 90, 48, { u0: 0.12, u1: 0.93, uv: (u, v) => [u, v], out: p => V(0, p.y - 1.4, p.z || sd * 0.01) })); P_FUS.g.add(new T.Mesh(inn, bm.userData.liner));
    [[SCREEN, 0.05], [CHIN, 0.05], [WIN1, WR], [WIN2, WR]].forEach(q => P_WIN.g.add(glassPatch(q[0], q[1], sd)));
    /* Cockpittür: dreht um ihre schräge Vorderkante; Schiebetür: raus und nach hinten; Hecktür: zwei Schalen, aussen angeschlagen */
    const mk = (poly, rad, win, key, P) => {
      const w = winOf(poly), m = DOOR[key + 'm'] || (DOOR[key + 'm'] = skinMat(win ? [[win, WR]] : [], [poly, rad], w)), G = new T.Group(), q = patch(w, sd, 26, 26, 0.002);
      G.add(new T.Mesh(q, m)); G.add(new T.Mesh(flipped(patch(w, sd, 18, 18, -0.028)), m.userData.liner)); if (win) { const gl = glassPatch(win, WR, sd); G.add(gl); } return G;
    };
    const dc = mk(DOORC, 0.06, WINC, 'c'), A = V(2.70, 1.1, sd * bodyHalf(2.66, 1.2)), B = V(2.28, 2.0, sd * bodyHalf(2.28, 1.98)), h = hinge(A, B, V(-1, 0, 0));
    h.add(dc); h.sd = sd; P_DC.g.add(h.g); DOOR.c.push(h);
    dc.add(box(0.16, 0.03, 0.025, MAT.orange, 1.86, 1.33, sd * (bodyHalf(1.86, 1.33) + 0.012)));
    const ds = mk(DOORS, 0.07, WINS, 's'); P_DS.g.add(ds); DOOR.s.push({ g: ds, sd: sd }); ds.add(box(0.16, 0.03, 0.025, MAT.orange, 0.42, 1.3, sd * (bodyHalf(0.42, 1.3) + 0.012)));
    const dr = mk(DOORR, 0.12, null, 'r'), hr = hinge(V(-1.38, 0.95, sd * bodyHalf(-1.38, 1.0)), V(-1.60, 1.75, sd * bodyHalf(-1.6, 1.75)), V(-1, 0, 0)); hr.add(dr); hr.sd = sd; P_DR.g.add(hr.g); DOOR.r.push(hr);
    if (sd > 0) dr.add(box(0.02, 0.14, 0.03, MAT.dark, -2.36, 1.72, 0.05));
    [0.5, 0.95].forEach(x => P_FUS.g.add(rod(V(x, 2.29, sd * (bodyHalf(x, 2.29) + 0.035)), V(x + 0.2, 2.29, sd * (bodyHalf(x + 0.2, 2.29) + 0.035)), 0.009, MAT.steel, 8)));               // Griffe am Dachrand
  });
  /* Mittelpfosten der Frontscheibe, Nasenhaube, Scheibenwischer, Kabelkappmesser oben und unten */
  const post = []; for (let i = 0; i <= 24; i++) { const x = lerp(3.27, 2.12, i / 24), c = bodyC(x); post.push(V(x, c[1] + 0.012, 0)); }
  const pg = surf((u, v) => { const k = u * 24, i = Math.min(23, Math.floor(k)), p = post[i].clone().lerp(post[i + 1], k - i), w = lerp(0.055, 0.075, u), a = (v - 0.5) * PI; return V(p.x, p.y - 0.014 + 0.026 * Math.cos(a), w * Math.sin(a)); }, 24, 8, { out: V(0.3, 1, 0) }); P_FUS.g.add(new T.Mesh(pg, MAT.black));
  P_FUS.g.add(new T.Mesh(surf((u, v) => { const a = v * TAU, r = 0.105 * Math.sqrt(Math.max(0, 1 - u * u)); return V(3.36 + 0.115 * u, 1.35 + r * 0.9 * Math.sin(a), r * 1.15 * Math.cos(a)); }, 12, 24, { out: p => V(1, p.y - 1.35, p.z) }), MAT.black));
  [1, -1].forEach(sd => { const f = (x, z, o) => { const p = bodyP(sOfX(x), tOfZ(x, z), sd, o); return p; }; P_FUS.g.add(new T.Mesh(sweep([f(3.18, 0.07, 0.035), f(2.85, 0.10, 0.045), f(2.5, 0.12, 0.04), f(2.15, 0.13, 0.03)], 0.011, 6), MAT.black)); P_FUS.g.add(new T.Mesh(sweep([f(2.95, 0.09, 0.022), f(2.7, 0.115, 0.02), f(2.4, 0.13, 0.016), f(2.15, 0.14, 0.014)], 0.009, 6), MAT.rubber)); });
  const blade3 = (pts, th, mat) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }); g.translate(0, 0, -th / 2); return new T.Mesh(g, mat); };
  P_FUS.blade3 = blade3;
  P_FUS.g.add(blade3([[1.92, 2.5], [2.04, 2.5], [2.42, 2.76], [2.40, 2.78], [2.16, 2.68], [1.86, 2.56]], 0.022, MAT.red));                                   // oberes Messer mit Leitblech
  P_FUS.g.add(blade3([[2.92, 0.83], [2.74, 0.75], [3.18, 0.42], [3.2, 0.44]], 0.02, MAT.black));
  /* dunkler Kabinenboden und Spanten: im durchsichtigen Rumpf sieht man die Struktur */
  const P_FR = part('frames', 'airframe'), fm = M(0x9aa4ae, { roughness: 0.6, metalness: 0.5 });
  [2.62, 1.69, 0.25, -0.75, -1.3].forEach(x => { [1, -1].forEach(sd => { const pts = []; for (let k = 0; k <= 26; k++) { pts.push(bodyP(sOfX(x), lerp(0.02, x > 2 ? 0.36 : 0.99, k / 26), sd, -0.045)); } P_FR.g.add(new T.Mesh(sweep(pts, 0.016, 6), fm)); }); });
  [1, -1].forEach(sd => { [[0.93, 2.5, -1.35], [2.26, 1.7, -1.3]].forEach(q => { const pts = []; for (let k = 0; k <= 24; k++) { const x = lerp(q[1], q[2], k / 24); pts.push(V(x, q[0], sd * (bodyHalf(x, q[0]) - 0.045))); } P_FR.g.add(new T.Mesh(sweep(pts, 0.018, 6), fm)); }); });
  P_FR.g.visible = true;
})();
function setDoors(c, s, r) {
  DOOR.c.forEach(h => { h.pivot.rotation.z = h.sd * -1 * c * 62 * D2R; });
  DOOR.s.forEach(d => { d.g.position.set(-1.30 * sstep(0.12, 1, s), 0, d.sd * 0.075 * sstep(0, 0.2, s)); });
  DOOR.r.forEach(h => { h.pivot.rotation.z = h.sd * r * 118 * D2R; });
}
/* Schrift auf der Haut */
function decal(P, txt, x0, x1, y0, y1, fn, sd, off) {
  const t = canvasTex(1024, Math.round(1024 * Math.abs(y1 - y0) / Math.abs(x1 - x0)), (g, W, H) => { g.clearRect(0, 0, W, H); if (typeof txt === 'function') { txt(g, W, H); return; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 ' + (H * 0.92 | 0) + 'px Inter, "Segoe UI", Arial, sans-serif'; const f = Math.min(1, W * 0.97 / g.measureText(txt.t).width); g.font = '800 ' + (H * 0.92 * f | 0) + 'px Inter, "Segoe UI", Arial, sans-serif'; g.fillStyle = txt.c; g.fillText(txt.t, W / 2, H * 0.54); });
  const m = new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); t.hole = false; m.userData.decal = true; DECALS.push(m);
  const xa = sd > 0 ? Math.min(x0, x1) : Math.max(x0, x1), xb = sd > 0 ? Math.max(x0, x1) : Math.min(x0, x1);
  const g = surf((u, v) => { const x = lerp(xa, xb, u), y = lerp(y0, y1, v); return V(x, y, sd * (fn(x, y) + (off || 0.004))); }, 24, 8, { out: V(0, 0, sd) }), q = new T.Mesh(g, m); q.renderOrder = 1; q.userData.keep = true; P.g.add(q); return q;
}
const DECALS = [];
const brand = (g, W, H) => { g.font = '800 ' + (H * 0.86 | 0) + 'px Inter, "Segoe UI", Arial, sans-serif'; g.textBaseline = 'middle'; const a = g.measureText('ATPL').width, b = g.measureText('Ready').width, k = Math.min(1, W * 0.97 / (a + b)); g.save(); g.translate((W - (a + b) * k) / 2, H * 0.54); g.scale(k, k); g.fillStyle = '#12151a'; g.fillText('ATPL', 0, 0); g.fillStyle = '#b81420'; g.fillText('Ready', a, 0); g.restore(); };
[1, -1].forEach(sd => decal(P_FUS, brand, 0.42, -0.76, 0.76, 1.06, bodyHalf, sd));

/* ---------- Triebwerksverkleidung: schmaler Vorbau, breite Hauptverkleidung mit zwei Einlaufmäulern, Abgasrohre ---------- */
const P_COWL = part('cowling', 'airframe');
const spineC = curve([[2.34, 2.35, 2.40, 0.02, 2], [2.1, 2.35, 2.50, 0.10, 2], [1.7, 2.35, 2.64, 0.20, 2.1], [1.2, 2.35, 2.78, 0.285, 2.3], [0.8, 2.35, 2.88, 0.33, 2.4], [0.45, 2.35, 2.95, 0.35, 2.4], [0.2, 2.35, 2.96, 0.35, 2.4]]);
const cowlC = curve([[0.62, 2.22, 2.80, 0.66, 3.2], [0.52, 2.2, 2.90, 0.70, 3.1], [0.3, 2.18, 2.955, 0.72, 3.0], [0, 2.16, 2.985, 0.725, 2.9], [-0.6, 2.12, 2.995, 0.74, 3.1], [-1.1, 2.08, 2.985, 0.745, 3.2], [-1.5, 2.06, 2.95, 0.735, 3.1], [-1.85, 2.08, 2.87, 0.675, 2.8], [-2.12, 2.13, 2.77, 0.53, 2.4], [-2.32, 2.19, 2.69, 0.385, 2.2], [-2.5, 2.24, 2.635, 0.275, 2.1], [-2.74, 2.33, 2.585, 0.198, 2]]);
const archP = (C, x, v, off) => { const c = C(x), a = v * PI, n = c[3], o = off || 0; return V(x, c[0] + (c[1] - c[0] + o) * Math.pow(Math.max(0, Math.sin(a)), 2 / n), (c[2] + o) * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 2 / n)); };
const cowlHalf = (x, y) => { const c = cowlC(x), q = clamp((y - c[0]) / (c[1] - c[0]), 0, 1); return c[2] * Math.pow(1 - Math.pow(q, c[3]), 1 / c[3]); };
(function () {
  const tex = canvasTex(2048, 1024, (g, W, H) => {
    g.fillStyle = '#b81420'; g.fillRect(0, 0, W, H); const X = x => (0.62 - x) / 3.36 * W, L = (x, a, b) => { g.beginPath(); g.moveTo(X(x), a * H); g.lineTo(X(x), b * H); g.stroke(); };
    g.strokeStyle = 'rgba(20,4,6,.75)'; g.lineWidth = 3; L(0.28, 0, 1); L(-0.52, 0, 1); L(-1.62, 0, 1); [0.33, 0.67].forEach(v => { g.beginPath(); g.moveTo(X(0.28), v * H); g.lineTo(X(-1.62), v * H); g.stroke(); });
    [0.115, 0.885].forEach(v => { for (let k = 0; k < 9; k++) { g.fillStyle = 'rgba(15,4,6,.8)'; g.fillRect(X(-0.18) + k * 9, (v - 0.035) * H, 4, 0.07 * H); } });                                            // Lüftungsschlitze
    g.fillStyle = 'rgba(20,20,24,.85)'; [0.05, 0.95].forEach(v => [0.1, -0.35, -0.75, -1.3].forEach(x => g.fillRect(X(x) - 7, (v - 0.018) * H, 14, 0.036 * H)));                                          // Verschlüsse
    g.fillStyle = 'rgba(20,4,6,.4)'; for (let i = 0; i < 130; i++) [0.02, 0.32, 0.68, 0.98].forEach(v => g.fillRect(i / 130 * W, v * H, 2.5, 2.5));
  }); tex.anisotropy = 8;
  const cm = new T.MeshStandardMaterial({ map: tex, roughness: 0.3, metalness: 0.05, envMapIntensity: 0.45, side: T.DoubleSide }); COWLS.push(cm);
  P_COWL.g.add(new T.Mesh(surf((u, v) => archP(cowlC, lerp(0.62, -2.74, u), v), 90, 56, { out: p => V(0, p.y - 2.2, p.z) }), cm));
  P_COWL.g.add(new T.Mesh(surf((u, v) => archP(spineC, lerp(2.34, 0.2, u), v), 44, 30, { out: p => V(0, p.y - 2.2, p.z) }), MAT.cred));
  /* Einlaufmäuler: abgerundete Lippe, dahinter dunkler Schacht mit Schutzgitter */
  P_COWL.g.add(new T.Mesh(surf((u, v) => { const a = u * PI, o = 0.028 * Math.cos(a) - 0.028, dx = 0.03 * Math.sin(a), p = archP(cowlC, 0.62, v, o); p.x += dx; return p; }, 8, 56, { out: V(1, 0, 0) }), MAT.cred));
  P_COWL.g.add(new T.Mesh(surf((u, v) => archP(cowlC, lerp(0.62, 0.34, u), v, -0.055), 3, 40, { out: p => V(0, 2.2 - p.y, -p.z) }), MAT.mesh));
  const c = cowlC(0.4), gr = []; for (let i = 0; i <= 13; i++) { const z = 0.33 + i / 13 * 0.36, h = c[0] + (c[1] - 0.06 - c[0]) * Math.pow(Math.max(0, 1 - Math.pow(z / (c[2] - 0.05), c[3])), 1 / c[3]); if (h > 2.46) [1, -1].forEach(s => P_COWL.g.add(rod(V(0.42, 2.42, s * z), V(0.42, h, s * z), 0.004, MAT.dark, 4))); }
  for (let i = 0; i < 7; i++) { const y = 2.5 + i * 0.06, z = cowlHalf(0.4, y) - 0.06; if (z > 0.36) [1, -1].forEach(s => P_COWL.g.add(rod(V(0.424, y, s * 0.33), V(0.424, y, s * z), 0.004, MAT.dark, 4))); }
  const back = new T.Mesh(surf((u, v) => { const a = v * PI, p = archP(cowlC, 0.36, v, -0.06); return V(0.34, lerp(2.36, p.y, u), p.z * u); }, 4, 40, { out: V(1, 0, 0) }), MAT.mesh); P_COWL.g.add(back);
  /* Griffe, Gerätehutze */
  [[0.1, 0.36], [-1.3, 0.3]].forEach(q => [1, -1].forEach(s => { const y = x => archP(cowlC, x, 0.5 - s * 0.16).y; const z = archP(cowlC, q[0], 0.5 - s * 0.16).z; P_COWL.g.add(new T.Mesh(sweep(rline([V(q[0], y(q[0]) - 0.01, z), V(q[0], y(q[0]) + 0.05, z), V(q[0] - 0.2, y(q[0] - 0.2) + 0.05, z), V(q[0] - 0.2, y(q[0] - 0.2) - 0.01, z)], 0.025), 0.008, 6), MAT.black)); }));
  P_COWL.g.add(new T.Mesh(surf((u, v) => { const x = lerp(1.35, 0.95, u), a = v * PI, w = 0.07 * Math.pow(Math.sin(u * PI), 0.5); return V(x, spineC(x)[1] - 0.02 + 0.055 * Math.sin(a) * Math.sin(Math.min(1, u * 1.4) * PI / 2) * (w / 0.07), w * Math.cos(a)); }, 12, 12, { out: V(0, 1, 0) }), MAT.cred));
  [1, -1].forEach(sd => decal(P_COWL, { t: 'H145', c: '#ffffff' }, -0.62, -1.42, 2.36, 2.62, cowlHalf, sd));
  [1, -1].forEach(sd => decal(P_COWL, (g, W, H) => { g.fillStyle = '#d8131d'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; const k = H / 32; g.fillRect(W / 2 - 10 * k, H / 2 - 3 * k, 20 * k, 6 * k); g.fillRect(W / 2 - 3 * k, H / 2 - 10 * k, 6 * k, 20 * k); }, -0.12, -0.36, 2.5, 2.74, cowlHalf, sd));
})();

/* ---------- Heckausleger ---------- */
const P_BOOM = part('tail-boom', 'airframe');
const boomC = curve([[-2.7, 2.35, 0.24, 0.196], [-3.6, 2.36, 0.225, 0.19], [-4.8, 2.375, 0.205, 0.178], [-5.6, 2.385, 0.2, 0.17], [-6.05, 2.395, 0.235, 0.16]]);
(function () {
  P_BOOM.g.add(new T.Mesh(surf((u, v) => { const x = lerp(-2.68, -6.05, u), c = boomC(x), a = v * TAU; return V(x, c[0] + c[1] * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.92), c[2] * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.92)); }, 40, 40, { out: p => V(0, p.y - 2.36, p.z) }), MAT.red));
  P_BOOM.g.add(new T.Mesh(surf((u, v) => { const x = lerp(-2.45, -5.95, u), c = boomC(x), a = v * PI; return V(x, c[0] + c[1] - 0.05 + 0.095 * Math.pow(Math.sin(a), 0.7), 0.085 * Math.cos(a)); }, 24, 14, { out: V(0, 1, 0) }), MAT.red));                         // Abdeckung der Antriebswelle
  const seam = M(0x3c070b, { roughness: 0.7 }); [-2.74, -3.45, -4.3, -5.1].forEach(x => { const c = boomC(x), pts = []; for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU; pts.push(V(x, c[0] + (c[1] + 0.0008) * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.92), (c[2] + 0.0008) * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.92))); } P_BOOM.g.add(new T.Mesh(sweep(pts, 0.0028, 4), seam)); });
  const bh = (x, y) => { const c = boomC(x), q = clamp(Math.abs(y - c[0]) / c[1], 0, 1); return c[2] * Math.pow(Math.max(0, 1 - Math.pow(q, 2 / 0.92)), 0.46); };
  [1, -1].forEach(sd => decal(P_BOOM, { t: 'RESCUE', c: '#ffffff' }, -3.35, -4.75, 2.24, 2.5, bh, sd, 0.005));
})();

/* ---------- Seitenleitwerk mit Fenestron-Verkleidung. Mitte des Gebläses F ---------- */
const FAN = { x: -6.97, y: 2.40, r: 0.585, hub: 0.187 };
const P_FIN = part('fin', 'airframe'), P_STAB = part('stabilizer', 'airframe');
const foil = (xc, t) => 5 * t * (0.2969 * Math.sqrt(xc) - 0.126 * xc - 0.3516 * xc * xc + 0.2843 * xc * xc * xc - 0.1036 * xc * xc * xc * xc);
/* Körper mit Profil zwischen zwei Endrippen. sec(v) -> { le: V, te: V, t: Dickenverhältnis, n: V (Dickenrichtung) } */
function foilBody(sec, nv, nc, cap) {
  const G = new T.Group(); const f = (u, v) => { const q = sec(v), a = u * TAU, xc = 0.5 + 0.5 * Math.cos(a), th = foil(xc, q.t) * (Math.sin(a) >= 0 ? 1 : -1), c = q.te.clone().sub(q.le); return q.le.clone().addScaledVector(c, xc).addScaledVector(q.n, th * c.length()); };
  const m = sec(0.5), g = surf(f, nc || 40, nv || 10, { out: p => { const q = m.n.clone(); return q.multiplyScalar(p.clone().sub(m.le).dot(m.n)); } }); G.geo = g; return { g: g, f: f };
}
const capOf = (f, v, out) => surf((u, w) => { const a = f(u * 0.5, v), b = f(1 - u * 0.5, v); return a.lerp(b, w); }, 24, 3, { out: out });
(function () {
  /* Umriss der Verkleidung in Polarkoordinaten um die Gebläsemitte */
  const OUT = [[-5.93, 2.56], [-6.12, 2.88], [-6.40, 3.18], [-6.78, 3.34], [-7.25, 3.37], [-7.66, 3.27], [-7.86, 2.95], [-7.98, 2.52], [-7.96, 2.24], [-7.76, 1.88], [-7.40, 1.62], [-6.95, 1.47], [-6.55, 1.44], [-6.30, 1.56], [-6.08, 1.82], [-5.94, 2.14], [-5.90, 2.36]];
  const pol = OUT.map(p => [mod(Math.atan2(p[1] - FAN.y, p[0] - FAN.x), TAU), Math.hypot(p[0] - FAN.x, p[1] - FAN.y)]).sort((a, b) => a[0] - b[0]), ext = [pol[pol.length - 2], pol[pol.length - 1]].map(q => [q[0] - TAU, q[1]]).concat(pol, pol.slice(0, 2).map(q => [q[0] + TAU, q[1]])), Ro = curve(ext);
  const half = a => lerp(0.155, 0.175, Math.pow(Math.max(0, Math.cos(a)), 3)), edge = a => lerp(0.028, 0.15, Math.pow(Math.max(0, Math.cos(a)), 2.2));
  /* Querschnitt von der Lippe (Radius r) über die Wölbung zum Rand: w 0..1 */
  const lip = 0.075;
  const S = (a, w, sd) => { const ro = Ro(a)[0], ri = FAN.r, c = Math.cos(a), s = Math.sin(a), h = half(a); let r, z;
    if (w < 0.3) { const k = w / 0.3 * PI / 2; r = ri + lip * (1 - Math.cos(k)); z = h - lip * 0.9 + lip * 0.9 * Math.sin(k); }
    else { const k = (w - 0.3) / 0.7; r = lerp(ri + lip, ro, k); z = lerp(h, edge(a), Math.pow(k, 1.7)) * Math.sqrt(Math.max(0, 1 - Math.pow(k, 9))) ; }
    return V(FAN.x + r * c, FAN.y + r * s, sd * z); };
  [1, -1].forEach(sd => P_FIN.g.add(new T.Mesh(surf((u, w) => S(u * TAU, w, sd), 110, 26, { out: V(0, 0, sd) }), MAT.red)));
  P_FIN.g.add(new T.Mesh(surf((u, v) => { const a = u * TAU, h = half(a) - lip * 0.9; return V(FAN.x + FAN.r * Math.cos(a), FAN.y + FAN.r * Math.sin(a), lerp(-h, h, v)); }, 90, 2, { out: p => V(FAN.x - p.x, FAN.y - p.y, 0) }), MAT.dark));                 // Kanal
  /* Flosse über dem Ring: Vorderkante stark gepfeilt, weisse Spitze */
  const fin = (y0, y1, mat) => { const b = foilBody(v => { const y = lerp(y0, y1, v); return { le: V(lerp(-6.33, -7.13, (y - 3.05) / 0.89), y, 0), te: V(y < 3.3 ? lerp(-7.60, -7.72, (y - 3.05) / 0.25) : lerp(-7.72, -8.13, (y - 3.3) / 0.64), y, 0), t: lerp(0.15, 0.12, (y - 3.05) / 0.89), n: V(0, 0, 1) }; }, 10, 48); const m = new T.Mesh(b.g, mat); P_FIN.g.add(m); return b; };
  fin(3.05, 3.42, MAT.red); const tp = fin(3.42, 3.90, MAT.white); P_FIN.g.add(new T.Mesh(capOf(tp.f, 1, V(0, 1, 0)), MAT.white));
  const fh = (x, y) => { const k = (y - 3.05) / 0.89, le = lerp(-6.33, -7.13, k), te = lerp(-7.72, -8.13, (y - 3.3) / 0.64), c = le - te; return c * foil(clamp((le - x) / c, 0.01, 1), 0.125); };
  [1, -1].forEach(sd => decal(P_FIN, brand, -7.16, -7.84, 3.52, 3.70, fh, sd, 0.006));
  /* Höhenleitwerk: durchgehende Flosse unter dem Ausleger, umgekehrt gewölbt gedacht (Abtrieb), Spannweite 2,67 m */
  const st = foilBody(v => { const z = lerp(-1.335, 1.335, v); return { le: V(-5.19, 2.24, z), te: V(-5.60, 2.225, z), t: 0.13, n: V(0, 1, 0) }; }, 12, 44); P_STAB.g.add(new T.Mesh(st.g, MAT.redF));
  [0, 1].forEach(v => P_STAB.g.add(new T.Mesh(capOf(st.f, v, V(0, 0, v ? 1 : -1)), MAT.white)));
  [1, -1].forEach(s => { const g = P_FUS.blade3([[-5.16, 2.16], [-5.63, 2.15], [-5.68, 2.30], [-5.12, 2.30]], 0.012, MAT.white); g.position.z = s * 1.335; P_STAB.g.add(g); });
})();

/* ---------- Kufen: zwei gebogene Querrohre, zwei Kufenrohre mit hochgezogenen Spitzen, Trittrohre ---------- */
const P_SKID = part('skids', 'airframe'), P_STEP = part('steps', 'airframe');
const SK = { z: 1.16, r: 0.043, xf: 1.27, xa: -0.61 };
[1, -1].forEach(s => {
  P_SKID.g.add(new T.Mesh(sweep(rline([V(2.42, 0.40, s * SK.z), V(2.02, 0.055, s * SK.z), V(1.8, 0.045, s * SK.z), V(-1.12, 0.045, s * SK.z)], 0.35, 8), SK.r, 14), MAT.skid));
  P_SKID.g.add(ball(SK.r, MAT.skid, 2.42, 0.40, s * SK.z, 12)); P_SKID.g.add(ball(SK.r, MAT.skid, -1.12, 0.045, s * SK.z, 12));
  [SK.xf, SK.xa].forEach(x => { P_SKID.g.add(mesh(new T.CylinderGeometry(0.056, 0.056, 0.18, 16).rotateZ(PI / 2), MAT.dark, x, 0.045, s * SK.z)); });
  P_SKID.g.add(box(0.55, 0.018, 0.2, MAT.skid, -1.1, 0.02, s * SK.z));                                                                                    // Schneeteller hinten
  P_STEP.g.add(rod(V(1.95, 0.52, s * 1.05), V(-0.86, 0.52, s * 1.05), 0.03, MAT.skid, 12)); P_STEP.g.add(box(2.6, 0.012, 0.09, MAT.rubber, 0.55, 0.553, s * 1.05));
});
[SK.xf, SK.xa].forEach(x => { P_SKID.g.add(new T.Mesh(sweep(rline([V(x, 0.05, -SK.z), V(x, 0.50, -0.98), V(x, 0.60, -0.62), V(x, 0.60, 0.62), V(x, 0.50, 0.98), V(x, 0.05, SK.z)], 0.3, 8), 0.046, 14), MAT.skid)); [1, -1].forEach(s => { P_SKID.g.add(rod(V(x, 0.42, s * 1.0), V(x, 0.52, s * 1.05), 0.022, MAT.skid, 8)); P_SKID.g.add(box(0.12, 0.07, 0.09, MAT.dark, x, 0.60, s * 0.5)); }); });

/* ---------- Kabine: Boden, Sitze, Brett mit drei Bildschirmen, Konsole, Dachbedienfeld ---------- */
const FL = 0.94;
const P_FLOOR = part('cabin-floor', 'cabin'), P_CREW = part('crew-seats', 'cabin'), P_PAX = part('cabin-seats', 'cabin'), P_PANEL = part('instrument-panel', 'cabin'), P_CONS = part('centre-console', 'cabin'), P_OVH = part('overhead-panel', 'cabin');
(function () {
  P_FLOOR.g.add(new T.Mesh(surf((u, v) => { const x = lerp(2.72, -1.9, u), z = Math.max(0.05, bodyHalf(x, Math.max(FL, bodyC(x)[0] + 0.02)) - 0.035); return V(x, FL, lerp(-z, z, v)); }, 40, 2, { out: V(0, 1, 0) }), MAT.floor));
  for (let i = 0; i < 4; i++) P_FLOOR.g.add(rod(V(1.6, FL + 0.006, -0.54 + i * 0.36), V(-1.3, FL + 0.006, -0.54 + i * 0.36), 0.012, MAT.alu, 6));                                        // Sitzschienen
  const cush = (w, h, d, r) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const g = new T.ExtrudeGeometry(s, { depth: d - 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 3 }); g.translate(0, 0, -(d - 0.03) / 2); return g; };
  const seat = (P, x, z, dir, mat, crew) => {
    const G = new T.Group(); G.position.set(x, FL, z); G.rotation.y = dir > 0 ? 0 : PI;                                                                         // Sitz schaut nach +x (dir 1)
    const base = new T.Mesh(cush(0.46, 0.42, 0.11, 0.06).rotateX(PI / 2), mat); base.position.set(0.02, 0.36, 0); base.rotation.z = 0.08; base.rotation.order = 'ZYX'; base.scale.x = 1; G.add(base);
    const bk = new T.Mesh(cush(0.44, 0.68, 0.09, 0.07).rotateY(PI / 2), mat); bk.position.set(-0.27, 0.70, 0); bk.rotation.z = 0.16; G.add(bk);
    const hd = new T.Mesh(cush(0.27, 0.2, 0.08, 0.06).rotateY(PI / 2), mat); hd.position.set(-0.34, 1.13, 0); hd.rotation.z = 0.12; G.add(hd);
    [1, -1].forEach(s => { G.add(rod(V(0.18, 0.31, s * 0.17), V(0.1, 0.02, s * 0.18), 0.014, MAT.alu, 8)); G.add(rod(V(-0.2, 0.32, s * 0.17), V(-0.24, 0.02, s * 0.18), 0.014, MAT.alu, 8)); G.add(rod(V(0.14, 0.02, s * 0.18), V(-0.28, 0.02, s * 0.18), 0.014, MAT.alu, 8)); G.add(new T.Mesh(sweep([V(-0.31, 1.03, s * 0.08), V(-0.24, 0.92, s * 0.1), V(-0.19, 0.6, s * 0.09), V(-0.1, 0.45, s * 0.03)], 0.012, 5), MAT.belt)); });
    G.add(ball(0.03, MAT.redS, -0.09, 0.45, 0, 10)); P.g.add(G);
  };
  seat(P_CREW, 1.86, 0.4, 1, MAT.seat, 1); seat(P_CREW, 1.86, -0.4, 1, MAT.seat, 1);
  [-0.5, 0, 0.5].forEach(z => seat(P_PAX, 1.0, z, -1, MAT.seatB)); [-0.55, 0.0, 0.55].forEach(z => seat(P_PAX, -0.55, z, 1, MAT.seatB));
  /* Brett: Haube, Gehäuse, drei Bildschirme mit Tastenrahmen, Reserveinstrument */
  const px = 2.62, py = 1.51, tilt = 0.2, PG = new T.Group(); PG.position.set(px, py, 0); PG.rotation.z = -tilt; P_PANEL.g.add(PG); P_PANEL.pg = PG;
  PG.add(new T.Mesh(cush(0.98, 0.31, 0.12, 0.05).rotateY(-PI / 2), MAT.panel)); PG.children[0].position.x = 0.07;
  PG.add(new T.Mesh(surf((u, v) => { const z = lerp(-0.57, 0.57, v), k = Math.pow(Math.abs(z) / 0.57, 6); return V(lerp(-0.11, 0.19, u), 0.185 - 0.02 * k - 0.05 * u * u, z); }, 8, 24, { out: V(0, 1, 0) }), MAT.black));
  PG.add(new T.Mesh(surf((u, v) => { const a = v * PI, z = 0.57 * Math.cos(a), y = 0.185 - 0.02 * Math.pow(Math.abs(Math.cos(a)), 6); return V(-0.11, y - 0.022 * u, z); }, 1, 30, { out: V(-1, 0, 0) }), MAT.black));
  P_PANEL.g.add(rod(V(px + 0.05, py - 0.12, 0), V(px + 0.02, FL + 0.05, 0), 0.12, MAT.panel, 18, 0.1));
  /* Mittelkonsole mit zwei Navigationsgeräten */
  P_CONS.g.add(new T.Mesh((() => { const s = new T.Shape(); [[2.56, FL], [2.56, 1.33], [2.46, 1.34], [2.16, 1.19], [1.62, 1.16], [1.55, 1.1], [1.55, FL]].forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 }); g.translate(0, 0, -0.15); return g; })(), MAT.panel));
  for (let i = 0; i < 5; i++) for (let k = 0; k < 6; k++) P_CONS.g.add(mesh(new T.CylinderGeometry(0.008, 0.009, 0.018, 10), (i + k) % 5 ? MAT.panel2 : MAT.alu, 2.1 - i * 0.1, 1.197 - i * 0.0055, -0.11 + k * 0.044));
  P_FLOOR.g.add(box(0.012, 0.40, 0.80, MAT.panel2, 2.795, FL + 0.20, 0));                                 // Trennwand vor den Pedalen, dahinter die Batterie
  /* Dachbedienfeld mit Kippschaltern */
  P_OVH.g.add(box(0.46, 0.05, 0.34, MAT.panel, 1.86, 2.33, 0)); for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) P_OVH.g.add(rod(V(1.7 + i * 0.11, 2.303, -0.13 + k * 0.043), V(1.7 + i * 0.11 - 0.01, 2.278, -0.13 + k * 0.043), 0.004, MAT.alu, 6));
})();
/* Loch in der Haut an dieser Stelle? (Antippen geht dann durch das Fenster) */
function skinHole(tex, uv) { const c = tex.image; if (!c || !c.getContext) return false; const x = clamp(Math.floor(uv.x * c.width), 0, c.width - 1), y = clamp(Math.floor((1 - uv.y) * c.height), 0, c.height - 1); return c.getContext('2d').getImageData(x, y, 1, 1).data[3] < 128; }
