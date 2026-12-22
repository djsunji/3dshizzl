/* A109S, Teil 10: Zelle. Rumpf mit Scheiben, Cockpit- und Kabinentüren, Gepäcktür, Triebwerksverkleidung, Mastverkleidung, Heckausleger, Leitwerk und Kabine.
   Die Umrisse sind aus einem Seitenfoto der A109S zurückgerechnet (Kamera aus den veröffentlichten Hauptmassen bestimmt) und mit dem Dreiseitenriss verglichen:
   Rumpflänge 11,65 m, Gesamtlänge 12,96 m, Höhe 3,40 m, Rotor 10,83 m, Heckrotor 1,94 m, Radstand 3,74 m, Spur 2,45 m, Höhenleitwerk 3,29 m.
   Die Haut ist eine Fläche P(s, t): s läuft von der Nase nach hinten, t von der Unterkante (0) zur Oberkante (1), rechts und links gleich.
   Lackierung, Fenster und Türausschnitte werden als Bild auf diese Fläche gemalt. */
const NOSE = 4.57, TAIL = -7.08, BLEN = NOSE - TAIL, SPOW = 1.4, XB = -2.75;                // XB: hier beginnt der Heckausleger
const bodyC = curve([   // x, unten, oben, halbe Breite, Höhe der grössten Breite, Exponent unten, Exponent oben
  [4.57, 0.765, 0.795, 0.02, 0.78, 2, 2], [4.53, 0.715, 0.85, 0.10, 0.78, 2, 2], [4.42, 0.655, 0.92, 0.205, 0.78, 2.05, 2], [4.18, 0.585, 1.00, 0.33, 0.79, 2.15, 2], [3.85, 0.51, 1.125, 0.46, 0.81, 2.3, 2.05], [3.42, 0.44, 1.32, 0.60, 0.86, 2.5, 2.1],
  [3.0, 0.405, 1.585, 0.70, 0.93, 2.7, 2.15], [2.59, 0.39, 1.85, 0.755, 1.0, 2.8, 2.3], [2.2, 0.39, 2.04, 0.785, 1.06, 2.9, 2.45], [1.7, 0.39, 2.165, 0.80, 1.12, 3, 2.7], [1.2, 0.39, 2.21, 0.805, 1.15, 3, 2.85], [0.32, 0.39, 2.222, 0.805, 1.15, 3, 2.9], [0.25, 0.39, 1.95, 0.805, 1.15, 3, 6], [0.0, 0.39, 1.95, 0.805, 1.15, 3, 6],
  [-0.05, 0.39, 1.60, 0.805, 1.15, 3, 9], [-0.11, 0.39, 1.47, 0.805, 1.15, 3, 14], [-0.72, 0.39, 1.47, 0.80, 1.15, 3, 14], [-1.4, 0.42, 1.47, 0.745, 1.17, 2.8, 14], [-2.0, 0.50, 1.50, 0.645, 1.20, 2.6, 12], [-2.45, 0.625, 1.62, 0.555, 1.26, 2.45, 6], [-2.88, 0.765, 1.77, 0.475, 1.34, 2.35, 3],
  [-3.5, 0.955, 1.815, 0.385, 1.45, 2.3, 2.5], [-4.18, 1.15, 1.845, 0.31, 1.55, 2.2, 2.3], [-5.13, 1.47, 1.88, 0.225, 1.70, 2.1, 2.1], [-5.8, 1.66, 1.93, 0.17, 1.80, 2, 2], [-6.5, 1.80, 1.98, 0.12, 1.89, 2, 2], [-6.95, 1.875, 1.955, 0.055, 1.915, 2, 2], [-7.08, 1.905, 1.925, 0.012, 1.915, 2, 2]
]);
const xOfS = s => NOSE - BLEN * Math.pow(clamp(s, 0, 1), SPOW), sOfX = x => Math.pow(clamp((NOSE - x) / BLEN, 0, 1), 1 / SPOW);
function bodyP(s, t, sd, off) {
  const x = xOfS(s), c = bodyC(x), a = (t - 0.5) * PI, up = a >= 0, n = up ? c[5] : c[4], h = up ? c[1] - c[3] : c[3] - c[0];
  const f = Math.abs(Math.sin(a)), z = c[2] * Math.pow(Math.max(1 - Math.pow(f, n), 0), 1 / n), y = c[3] + (up ? 1 : -1) * h * f;      // die Höhe läuft gleichmässig mit t: so liegt das Bild auch an steilen Wänden richtig
  const p = V(x, y, sd * z);
  if (off) { p.y += off * Math.sin(a); p.z += sd * off * Math.cos(a); p.x += off * 0.5 * sstep(2.2, 3.4, x); }
  return p;
}
const tOfY = (x, y) => { const c = bodyC(x), up = y >= c[3], n = up ? c[5] : c[4], h = up ? c[1] - c[3] : c[3] - c[0], q = clamp(Math.abs(y - c[3]) / h, 0, 1); return 0.5 + (up ? 1 : -1) * Math.asin(q) / PI; };
const tOfZ = (x, z, low) => { const c = bodyC(x), n = low ? c[4] : c[5]; const a = Math.asin(Math.pow(1 - Math.pow(clamp(Math.abs(z) / c[2], 0, 1), n), 1 / n)) / PI; return low ? 0.5 - a : 0.5 + a; };
const bodyHalf = (x, y) => { const c = bodyC(x), up = y >= c[3], n = up ? c[5] : c[4], h = up ? c[1] - c[3] : c[3] - c[0]; return c[2] * Math.pow(Math.max(0, 1 - Math.pow(clamp(Math.abs(y - c[3]) / h, 0, 1), n)), 1 / n); };

/* ---------- Umrisse auf der Haut. Punkte [x, y] an der Seite oder [x, z, 'o'] auf der Oberseite ---------- */
const DOORC = [[1.66, 0.74], [2.62, 0.75], [2.60, 0.98], [2.44, 1.36], [2.24, 1.70], [2.08, 1.86], [1.74, 1.90], [1.66, 1.80]];
const WINC = [[1.90, 1.06], [2.42, 1.08], [2.34, 1.32], [2.20, 1.56], [2.02, 1.78], [1.74, 1.79], [1.72, 1.24]];
const SCREEN = [[2.69, 1.07], [2.56, 1.40], [2.36, 1.72], [2.50, 0.47, 'o'], [2.60, 0.30, 'o'], [2.66, 0.055, 'o'], [3.05, 0.055, 'o'], [3.35, 0.055, 'o'], [3.33, 0.24, 'o'], [3.22, 1.14], [2.98, 1.065]];
const ROOFW = [[2.36, 0.20, 'o'], [2.26, 0.50, 'o'], [1.95, 0.58, 'o'], [1.72, 0.50, 'o'], [1.72, 0.26, 'o'], [1.95, 0.16, 'o']];
const CHIN = [[2.76, 0.79], [3.17, 0.79], [3.10, 0.95], [2.76, 0.95]];
const DOORS = [[1.58, 0.64], [0.02, 0.64], [0.02, 1.86], [1.58, 1.88]];
const WIN1 = [[1.44, 1.05], [0.82, 1.03], [0.80, 1.67], [1.40, 1.68]], WIN2 = [[0.68, 1.03], [0.12, 1.05], [0.14, 1.66], [0.68, 1.67]];
const DOORR = [[-1.46, 0.77], [-2.20, 0.80], [-2.27, 1.40], [-1.46, 1.40]];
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
  g.fillStyle = '#eef0f1'; g.fillRect(0, 0, W, H);
  /* Drei Schwünge vom Bug bis zum Leitwerk: breit dunkelblau, schmal dunkelblau, rot */
  const yS = curve([[4.5, 0.70], [3.4, 0.655], [2.4, 0.665], [1.2, 0.72], [0, 0.84], [-1, 1.02], [-2, 1.24], [-3, 1.46], [-4, 1.63], [-5, 1.765], [-6, 1.87]]), ln = (d0, d1, xa, xb, col, tap) => { g.fillStyle = col; g.beginPath(); const N = 160, P = (x, d) => [sOfX(x) * W, (1 - tOfY(x, clamp(yS(x)[0] + d * (tap ? sstep(xa, xa - 1.6, x) * 0.85 + 0.15 : 1), bodyC(x)[0], bodyC(x)[1]))) * H]; for (let i = 0; i <= N; i++) g.lineTo.apply(g, P(lerp(xa, xb, i / N), d0)); for (let i = N; i >= 0; i--) g.lineTo.apply(g, P(lerp(xa, xb, i / N), d1)); g.fill(); };
  ln(0.0, 0.085, 3.5, -5.9, '#17265c', 1); ln(0.115, 0.145, 3.1, -5.4, '#17265c', 1); ln(-0.055, -0.022, 3.3, -5.6, '#b3182b', 1);
  /* schwarzer Rand um Scheiben und Fenster */
  g.lineJoin = 'round'; [[SCREEN, 26], [ROOFW, 14], [WINC, 18], [WIN1, 20], [WIN2, 20], [CHIN, 8]].forEach(q => { g.strokeStyle = '#14171c'; g.lineWidth = q[1] * H / 2048; skinPath(g, q[0], 0.08, W, H); g.stroke(); });
  const seam = (poly, rad, a, lw) => { g.strokeStyle = 'rgba(10,12,15,' + (a || 0.8) + ')'; g.lineWidth = (lw || 5) * H / 2048; skinPath(g, poly, rad, W, H); g.stroke(); };
  seam(DOORC, 0.08, 0.8); seam(DOORS, 0.10, 0.8); seam(DOORR, 0.06, 0.6, 4);
  seam([[-0.35, 1.02], [-0.62, 1.02], [-0.62, 1.22], [-0.35, 1.22]], 0.03, 0.35, 3); seam([[-0.9, 0.95], [-1.15, 0.95], [-1.15, 1.3], [-0.9, 1.3]], 0.03, 0.3, 3); seam([[3.75, 0.72], [3.55, 0.72], [3.55, 0.9], [3.75, 0.9]], 0.03, 0.3, 3);
  g.fillStyle = 'rgba(60,64,72,.35)'; [3.48, 0.0, -0.75, -1.4, -2.75, -3.6, -4.5, -5.35].forEach(x => g.fillRect(sOfX(x) * W, 0, 3, H));                                 // Blechstösse und Nietreihen
  g.fillStyle = 'rgba(30,34,40,.35)'; for (let i = 0; i < 330; i++) { const x = lerp(1.6, -6.4, i / 330); [0.56, 1.3].forEach(y => { const c = bodyC(x), q = y < 1 ? lerp(c[0], c[3], 0.3) : c[3]; g.fillRect(sOfX(x) * W, (1 - tOfY(x, q)) * H, 2, 2); }); }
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
const P_FUS = part('fuselage', 'airframe'), P_BOOM = part('tail-boom', 'airframe'), P_WIN = part('windows', 'airframe'), P_DC = part('cockpit-doors', 'airframe'), P_DS = part('cabin-doors', 'airframe'), P_DR = part('baggage-door', 'airframe');
const DOOR = { c: [], s: [], r: [] };
const bladeP = (pts, th, mat) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }); g.translate(0, 0, -th / 2); return new T.Mesh(g, mat); };
(function () {
  const WR = 0.09, wins = [[SCREEN, 0.07], [CHIN, 0.03], [ROOFW, 0.05]], sB = sOfX(XB);
  const skin = sd => wins.concat([[DOORC, 0.08], [DOORS, 0.10]], sd < 0 ? [[DOORR, 0.06]] : []), BM = { '1': skinMat(skin(1)), '-1': skinMat(skin(-1)) };
  [1, -1].forEach(sd => {
    const bm = BM[sd], out = p => V(p.x > 4 ? 0.6 : 0, p.y - bodyC(p.x)[3], p.z || sd * 0.01), sk = (u0, u1, n, m) => surf((s, t) => bodyP(s, t, sd), n, m, { u0: u0, u1: u1, uv: (u, v) => [u, v], out: out });
    P_FUS.g.add(new T.Mesh(sk(0, sB, 170, 72), bm)); P_BOOM.g.add(new T.Mesh(sk(sB, 1, 60, 48), bm));
    P_FUS.g.add(new T.Mesh(flipped(surf((s, t) => bodyP(s, t, sd, -0.03), 90, 48, { u0: 0.08, u1: sB, uv: (u, v) => [u, v], out: out })), bm.userData.liner));
    wins.forEach(q => P_WIN.g.add(glassPatch(q[0], q[1], sd)));
    /* Türen vorn angeschlagen; die Gepäcktür links klappt nach oben */
    const mk = (poly, rad, win, key) => {
      const w = winOf(poly), m = DOOR[key + 'm'] || (DOOR[key + 'm'] = skinMat(win.map(q => [q, WR]), [poly, rad], w)), G = new T.Group();
      G.add(new T.Mesh(patch(w, sd, 26, 26, 0.002), m)); G.add(new T.Mesh(flipped(patch(w, sd, 18, 18, -0.028)), m.userData.liner)); win.forEach(q => G.add(glassPatch(q, WR, sd))); return G;
    };
    const Z = (x, y) => sd * bodyHalf(x, y), grip = (x, y) => { const g = new T.Group(); g.add(box(0.17, 0.05, 0.012, MAT.kase, x, y, Z(x, y) + sd * 0.004)); g.add(box(0.11, 0.022, 0.016, MAT.alu, x - 0.015, y + 0.004, Z(x, y) + sd * 0.012)); return g; };
    const dc = mk(DOORC, 0.08, [WINC], 'c'), h = hinge(V(2.62, 0.78, Z(2.62, 0.78)), V(2.24, 1.70, Z(2.24, 1.70)), V(-1, 0, 0)); h.add(dc); h.sd = sd; dc.add(grip(1.84, 0.93)); P_DC.g.add(h.g); DOOR.c.push(h);
    const ds = mk(DOORS, 0.10, [WIN1, WIN2], 's'), hs = hinge(V(1.58, 0.70, Z(1.58, 0.70)), V(1.58, 1.80, Z(1.58, 1.80)), V(-1, 0, 0)); hs.add(ds); hs.sd = sd; ds.add(grip(0.20, 0.93)); P_DS.g.add(hs.g); DOOR.s.push(hs);
    if (sd < 0) { const dr = mk(DOORR, 0.06, [], 'r'), hr = hinge(V(-1.46, 1.40, Z(-1.46, 1.40)), V(-2.27, 1.40, Z(-2.27, 1.40)), V(0, -1, 0)); hr.add(dr); hr.sd = sd; dr.add(grip(-1.85, 0.86)); P_DR.g.add(hr.g); DOOR.r.push(hr); }
    P_FUS.g.add(new T.Mesh(sweep([V(1.45, 0.60, Z(1.45, 0.60) + sd * 0.02), V(1.42, 0.47, Z(1.45, 0.5) + sd * 0.12), V(1.32, 0.40, Z(1.45, 0.5) + sd * 0.17)], 0.016, 8), MAT.white)); P_FUS.g.add(box(0.36, 0.018, 0.13, MAT.white, 1.28, 0.39, Z(1.45, 0.5) + sd * 0.19)); P_FUS.g.add(box(0.33, 0.006, 0.11, MAT.rubber, 1.28, 0.402, Z(1.45, 0.5) + sd * 0.19));       // Trittstufe
    const f = (x, z, o) => bodyP(sOfX(x), tOfZ(x, z), sd, o); P_FUS.g.add(new T.Mesh(sweep([f(3.42, 0.13, 0.030), f(3.2, 0.15, 0.045), f(2.98, 0.19, 0.035)], 0.010, 6), MAT.black)); P_FUS.g.add(new T.Mesh(sweep([f(3.24, 0.13, 0.016), f(2.98, 0.19, 0.015), f(2.72, 0.24, 0.014)], 0.009, 6), MAT.rubber));                                  // Scheibenwischer
  });
  /* Mittelpfosten der Frontscheibe, Kabelkappmesser oben */
  const pg = surf((u, v) => { const x = lerp(3.40, 2.60, u), a = (v - 0.5) * PI; return V(x, bodyC(x)[1] - 0.012 + 0.022 * Math.cos(a), 0.056 * Math.sin(a)); }, 24, 8, { out: V(0.3, 1, 0) }); P_FUS.g.add(new T.Mesh(pg, MAT.white));
  P_FUS.g.add(bladeP([[2.42, 1.95], [2.18, 2.03], [2.30, 2.20], [2.52, 2.22], [2.40, 2.12]], 0.018, MAT.black));
  /* Spanten und Längsträger: sichtbar im durchsichtigen Rumpf */
  const P_FR = part('frames', 'airframe'), fm = M(0x9aa4ae, { roughness: 0.6, metalness: 0.5 });
  [3.46, 2.66, 1.62, 0.0, -0.72, -1.4, -2.05, -2.75, -3.6, -4.5, -5.35].forEach(x => [1, -1].forEach(sd => { const pts = []; for (let k = 0; k <= 26; k++) pts.push(bodyP(sOfX(x), lerp(0.02, x > 2.6 ? (x > 3 ? 0.98 : 0.40) : 0.98, k / 26), sd, -0.045)); P_FR.g.add(new T.Mesh(sweep(pts, x < -3 ? 0.010 : 0.016, 6), fm)); }));
  [1, -1].forEach(sd => [[0.60, 2.6, -1.9], [1.42, -0.06, -5.2], [1.95, 1.62, 0.28]].forEach(q => { const pts = []; for (let k = 0; k <= 40; k++) { const x = lerp(q[1], q[2], k / 40), c = bodyC(x), y = q[0] === 1.42 ? Math.max(1.42, c[3] + 0.02) : q[0]; pts.push(V(x, y, sd * (bodyHalf(x, y) - 0.04))); } P_FR.g.add(new T.Mesh(sweep(pts, 0.015, 6), fm)); }));
  /* Verkleidungen der Fahrwerksschächte an der Seite */
  [1, -1].forEach(sd => P_FUS.g.add(new T.Mesh(surf((u, v) => { const x = lerp(-0.22, -1.62, u), a = v * TAU, k = Math.pow(Math.sin(clamp(u, 0.0001, 0.9999) * PI), 0.45); return V(x, 0.70 + 0.075 * k * Math.sin(a), sd * (bodyHalf(x, 0.70) - 0.02 + 0.095 * k * Math.cos(a))); }, 30, 20, { out: p => V(0, p.y - 0.70, p.z - sd * bodyHalf(p.x, 0.70)) }), MAT.white)));
})();
function setDoors(c, s, r) {
  DOOR.c.forEach(h => { h.pivot.rotation.z = -h.sd * c * 66 * D2R; }); DOOR.s.forEach(h => { h.pivot.rotation.z = -h.sd * s * 80 * D2R; }); DOOR.r.forEach(h => { h.pivot.rotation.z = r * 95 * D2R; });
}
/* Schrift auf der Haut */
function decal(P, txt, x0, x1, y0, y1, fn, sd, off) {
  const t = canvasTex(1024, Math.round(1024 * Math.abs(y1 - y0) / Math.abs(x1 - x0)), (g, W, H) => { g.clearRect(0, 0, W, H); if (typeof txt === 'function') { txt(g, W, H); return; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 ' + (H * 0.92 | 0) + 'px Inter, "Segoe UI", Arial, sans-serif'; const f = Math.min(1, W * 0.97 / g.measureText(txt.t).width); g.font = '800 ' + (H * 0.92 * f | 0) + 'px Inter, "Segoe UI", Arial, sans-serif'; g.fillStyle = txt.c; g.fillText(txt.t, W / 2, H * 0.54); });
  const m = new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); t.hole = false; m.userData.decal = true; m.userData.cowl = P.id === 'cowling' || P.id === 'mast-fairing'; DECALS.push(m);
  const xa = sd > 0 ? Math.min(x0, x1) : Math.max(x0, x1), xb = sd > 0 ? Math.max(x0, x1) : Math.min(x0, x1);
  const g = surf((u, v) => { const x = lerp(xa, xb, u), y = lerp(y0, y1, v); return V(x, y, sd * (fn(x, y) + (off || 0.004))); }, 24, 8, { out: V(0, 0, sd) }), q = new T.Mesh(g, m); q.renderOrder = 1; q.userData.keep = true; P.g.add(q); return q;
}
const DECALS = [];
const brand = (g, W, H) => { g.font = '800 ' + (H * 0.86 | 0) + 'px Inter, "Segoe UI", Arial, sans-serif'; g.textBaseline = 'middle'; const a = g.measureText('ATPL').width, b = g.measureText('Ready').width, k = Math.min(1, W * 0.97 / (a + b)); g.save(); g.translate((W - (a + b) * k) / 2, H * 0.54); g.scale(k, k); g.fillStyle = '#17265c'; g.fillText('ATPL', 0, 0); g.fillStyle = '#b3182b'; g.fillText('Ready', a, 0); g.restore(); };
[1, -1].forEach(sd => decal(P_BOOM, { t: 'HB-ATP', c: '#17265c' }, -2.95, -3.95, 1.10, 1.32, bodyHalf, sd));

/* ---------- Triebwerksverkleidung: setzt das Kabinendach fort, seitlich offen für die Ansaugluft, hinten die Abgasrohre. Darauf die Mastverkleidung ---------- */
const P_COWL = part('cowling', 'airframe'), P_MF = part('mast-fairing', 'airframe');
const cowlC = curve([[0.34, 1.15, 2.226, 0.808, 2.9], [-0.3, 1.15, 2.235, 0.81, 2.9], [-0.9, 1.15, 2.27, 0.805, 3.1], [-1.35, 1.17, 2.26, 0.765, 3.2], [-1.7, 1.18, 2.17, 0.715, 3.0], [-2.05, 1.21, 2.04, 0.645, 2.7], [-2.4, 1.25, 1.93, 0.572, 2.4], [-2.7, 1.30, 1.86, 0.515, 2.3], [-3.0, 1.37, 1.815, 0.455, 2.4]]);
const spineC = curve([[1.27, 2.17, 2.215, 0.03, 2], [1.18, 2.10, 2.30, 0.17, 2.1], [1.0, 2.08, 2.465, 0.29, 2.3], [0.78, 2.08, 2.63, 0.37, 2.4], [0.5, 2.08, 2.75, 0.425, 2.5], [0.1, 2.08, 2.81, 0.45, 2.6], [-0.4, 2.08, 2.80, 0.45, 2.7], [-0.9, 2.08, 2.73, 0.435, 2.7], [-1.43, 2.08, 2.645, 0.405, 2.7]]);
const archP = (C, x, v, off) => { const c = C(x), a = v * PI, n = c[3], o = off || 0; return V(x, c[0] + (c[1] - c[0] + o) * Math.pow(Math.max(0, Math.sin(a)), 2 / n), (c[2] + o) * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 2 / n)); };
const vAt = (C, x, y) => { const c = C(x); return Math.asin(Math.pow(clamp((y - c[0]) / (c[1] - c[0]), 0, 1), c[3] / 2)) / PI; };
const halfAt = C => (x, y) => { const c = C(x), q = clamp((y - c[0]) / (c[1] - c[0]), 0, 1); return c[2] * Math.pow(Math.max(0, 1 - Math.pow(q, c[3])), 1 / c[3]); };
const cowlHalf = halfAt(cowlC), spineHalf = halfAt(spineC);
const SLOT = { x0: -0.77, x1: -1.07, y0: 1.77, y1: 2.12 };                                   // seitliche Öffnung vor dem Einlauf der Triebwerke
(function () {
  const X0 = 0.335, X1 = -3.0, yb = x => x > -0.01 ? lerp(1.43, 1.925, sstep(0, 0.03, x)) : lerp(1.43, 1.74, sstep(-1.9, -3.0, x)), W = 2048, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#eef0f1'; g.fillRect(0, 0, W, H); const U = x => (X0 - x) / (X0 - X1) * W, Vv = (x, y) => { const v0 = vAt(cowlC, x, yb(x)); return (vAt(cowlC, x, y) - v0) / (1 - 2 * v0) * H; };
  g.strokeStyle = 'rgba(20,24,32,.55)'; g.lineWidth = 3; [-0.42, -0.85, -1.4, -2.1].forEach(x => { g.beginPath(); g.moveTo(U(x), 0); g.lineTo(U(x), H); g.stroke(); }); [0.27, 0.73].forEach(v => { g.beginPath(); g.moveTo(U(0.2), v * H); g.lineTo(U(-2.1), v * H); g.stroke(); });
  [-1, 1].forEach(k => { const Y = q => k < 0 ? q : H - q;
    g.fillStyle = 'rgba(25,28,34,.75)'; for (let i = 0; i < 8; i++) { const x = -1.42 - i * 0.022, a = Vv(x, 1.80), b = Vv(x, 1.98); g.fillRect(U(x), Math.min(Y(a), Y(b)), 7, Math.abs(b - a)); }                                          // Lüftungsschlitze
    g.fillStyle = 'rgba(40,44,52,.8)'; [-0.1, -0.62, -1.62, -1.95].forEach(x => { const a = Y(Vv(x, 1.55)); g.fillRect(U(x) - 9, a - 4, 18, 8); }); });
  g.fillStyle = 'rgba(30,34,40,.35)'; for (let i = 0; i < 150; i++) [0.02, 0.98].forEach(v => g.fillRect(i / 150 * W, v * H, 2.5, 2.5));
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; [-1, 1].forEach(k => { g.beginPath(); const N = 14, P = []; for (let i = 0; i <= N; i++) P.push([SLOT.x0, lerp(SLOT.y0, SLOT.y1, i / N)]); for (let i = 0; i <= N; i++) P.push([lerp(SLOT.x0, SLOT.x1, i / N), SLOT.y1]); for (let i = N; i >= 0; i--) P.push([SLOT.x1, lerp(SLOT.y0, SLOT.y1, i / N)]); P.forEach(p => { const q = Vv(p[0], p[1]); g.lineTo(U(p[0]), k < 0 ? q : H - q); }); g.fill(); });
  const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8; tex.hole = true;
  const cm = new T.MeshStandardMaterial({ map: tex, roughness: 0.3, metalness: 0.05, envMapIntensity: 0.48, alphaTest: 0.5, side: T.DoubleSide }); COWLS.push(cm); ALPHA.push(cm);
  /* Ausschnitt um die Abgasrohre: im Schattierer, weil das Rohr die Verkleidung schräg durchstösst */
  cm.onBeforeCompile = sh => { sh.vertexShader = 'varying vec3 vRt;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRt = position;'); sh.fragmentShader = 'varying vec3 vRt;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n { float k = (' + (EX0 - 0.915).toFixed(3) + ' - vRt.x) / 0.42; if (k > 0.0 && k < 2.6 && length(vec2(vRt.y - ' + ENG.y.toFixed(3) + ' - 0.015 * k, abs(vRt.z) - ' + ENG.z.toFixed(3) + ' - 0.09 * k)) < 0.176) discard; }'); };
  cm.customProgramCacheKey = () => 'cowl';
  const P = (u, v, o) => { const x = lerp(X0, X1, u), v0 = vAt(cowlC, x, yb(x)); return archP(cowlC, x, lerp(v0, 1 - v0, v), o); };
  P_COWL.g.add(new T.Mesh(surf((u, v) => P(u, v), 200, 64, { uv: (u, v) => [u, 1 - v], out: p => V(0, p.y - 1.2, p.z) }), cm));
  /* Einlaufraum hinter der Öffnung: Wände aus dunklem Blech, damit man nicht quer durch den Hubschrauber sieht */
  const im = new T.MeshStandardMaterial({ color: lin(0x23272c), roughness: 0.8, metalness: 0.3, side: T.DoubleSide }); COWLS.push(im);
  P_COWL.g.add(box(0.46, 0.68, 0.006, im, -0.90, 1.86, 0)); [-0.68, -1.12].forEach(x => { const s = new T.Shape(), N = 30, v0 = vAt(cowlC, x, 1.52); for (let i = 0; i <= N; i++) { const p = archP(cowlC, x, lerp(v0, 1 - v0, i / N), -0.012); i ? s.lineTo(p.z, p.y) : s.moveTo(p.z, p.y); } const w = new T.Mesh(new T.ShapeGeometry(s), im); w.rotation.y = -PI / 2; w.position.x = x; P_COWL.g.add(w); });
  /* Rahmen der Öffnung */
  [1, -1].forEach(s => { const pts = [], add = (x, y) => pts.push(V(x, y, s * (cowlHalf(x, y) + 0.002))); for (let i = 0; i <= 8; i++) add(SLOT.x0, lerp(SLOT.y0, SLOT.y1, i / 8)); for (let i = 1; i <= 6; i++) add(lerp(SLOT.x0, SLOT.x1, i / 6), SLOT.y1); for (let i = 1; i <= 8; i++) add(SLOT.x1, lerp(SLOT.y1, SLOT.y0, i / 8)); for (let i = 1; i <= 6; i++) add(lerp(SLOT.x1, SLOT.x0, i / 6), SLOT.y0); P_COWL.g.add(new T.Mesh(sweep(pts, 0.009, 6), MAT.cwhite)); });
  /* Mulde hinter dem Abgasrohr */
  [1, -1].forEach(s => P_COWL.g.add(new T.Mesh(surf((u, v) => { const k = lerp(0.98, 2.6, u), x = EX0 - 0.915 - 0.42 * k, a = v * TAU, top = cowlC(x)[1] - 0.012; let y = ENG.y + 0.015 * k + 0.177 * Math.cos(a), z = ENG.z + 0.09 * k + 0.177 * Math.sin(a); y = Math.min(y, top); z = Math.min(z, cowlHalf(x, y) - 0.010); return V(x, y, s * z); }, 30, 72, { out: p => V(0, ENG.y - p.y, s * (ENG.z + 0.2) - p.z) }), im)));
  /* Mastverkleidung: unten weiss, oben dunkelblau, hinten eine Lippe über dem offenen Luftaustritt */
  const A0 = 1.27, A1 = -1.43, yk = x => Math.min(spineC(x)[1], lerp(2.60, 2.50, sstep(0.9, -1.4, x))), part2 = (f0, f1, mat, n) => P_MF.g.add(new T.Mesh(surf((u, v) => { const x = lerp(A0, A1, u), a = f0(x), b = f1(x); return archP(spineC, x, lerp(a, b, v)); }, 140, n, { out: p => V(0.05, p.y - 2.1, p.z) }), mat));
  part2(x => 0, x => vAt(spineC, x, yk(x)), MAT.cwhite, 14); part2(x => 1 - vAt(spineC, x, yk(x)), x => 1, MAT.cwhite, 14); part2(x => vAt(spineC, x, yk(x)), x => 1 - vAt(spineC, x, yk(x)), MAT.cblue, 26);
  const mm = MAT.mesh.clone(), md = MAT.dark.clone(), mr = MAT.redS.clone(); COWLS.push(mm, md, mr);
  [1, -1].forEach(s => { const pts = []; for (let i = 0; i <= 30; i++) { const x = lerp(0.86, A1, i / 30), y = yk(x) - 0.028; pts.push(V(x, y, s * (spineHalf(x, y) + 0.001))); } P_MF.g.add(new T.Mesh(sweep(pts, 0.0065, 5), mr)); });
  P_MF.g.add(new T.Mesh(surf((u, v) => { const p = archP(spineC, lerp(-1.40, -1.53, u), v, 0.004 + 0.012 * u); return p; }, 3, 40, { v0: 0.26, v1: 0.74, out: V(0, 1, 0) }), MAT.cblue));
  P_MF.g.add(new T.Mesh(surf((u, v) => { const p = archP(spineC, -1.34, v, -0.01); return V(-1.34, lerp(2.1, p.y, u), p.z * u); }, 4, 40, { out: V(-1, 0, 0) }), mm)); for (let i = 0; i < 9; i++) { const y = 2.22 + i * 0.042, z = spineHalf(-1.38, y) - 0.02; if (z > 0.05) P_MF.g.add(rod(V(-1.38, y, -z), V(-1.38, y, z), 0.005, md, 5)); }
  P_MF.g.add(mesh(revolve([[0.115, 0], [0.17, 0], [0.17, 0.03], [0.115, 0.05]], { seg: 36 }), MAT.dark, 0, 2.80, 0));
  [1, -1].forEach(sd => decal(P_MF, brand, 0.62, -0.62, 2.27, 2.47, spineHalf, sd, 0.006)); [1, -1].forEach(sd => decal(P_COWL, { t: 'A109S', c: '#17265c' }, -0.10, -0.54, 1.60, 1.70, cowlHalf, sd));
  /* Abdeckung der Heckwelle auf dem Ausleger */
  P_BOOM.g.add(new T.Mesh(surf((u, v) => { const x = lerp(-2.62, -5.75, u), a = v * PI; return V(x, lerp(1.80, 1.89, u) + (0.125 - 0.02 * u) * Math.pow(Math.sin(a), 0.6), 0.085 * Math.cos(a)); }, 24, 14, { out: V(0, 1, 0) }), MAT.white));
})();

/* ---------- Leitwerk: gepfeilte Seitenflosse, Kielflosse mit Sporn, Höhenleitwerk mit abgeknickten Enden. FAN = Mitte des Heckrotors (links) ---------- */
const FAN = { x: -6.575, y: 2.03, z: -0.40, r: 0.97, hub: 0.12 };
const P_FIN = part('fin', 'airframe'), P_STAB = part('stabilizer', 'airframe'), P_TS = part('tail-skid', 'airframe');
const foil = (xc, t) => 5 * t * (0.2969 * Math.sqrt(xc) - 0.126 * xc - 0.3516 * xc * xc + 0.2843 * xc * xc * xc - 0.1036 * xc * xc * xc * xc);
/* Körper mit Profil zwischen zwei Endrippen. sec(v) -> { le: V, te: V, t: Dickenverhältnis, n: V (Dickenrichtung) } */
function foilBody(sec, nv, nc) {
  const f = (u, v) => { const q = sec(v), a = u * TAU, xc = 0.5 + 0.5 * Math.cos(a), th = foil(xc, q.t) * (Math.sin(a) >= 0 ? 1 : -1), c = q.te.clone().sub(q.le); return q.le.clone().addScaledVector(c, xc).addScaledVector(q.n, th * c.length()); };
  const m = sec(0.5), g = surf(f, nc || 40, nv || 10, { out: p => { const q = m.n.clone(); return q.multiplyScalar(p.clone().sub(m.le).dot(m.n)); } }); return { g: g, f: f };
}
const capOf = (f, v, out) => surf((u, w) => { const a = f(u * 0.5, v), b = f(1 - u * 0.5, v); return a.lerp(b, w); }, 24, 3, { out: out });
(function () {
  const le = y => lerp(-5.52, -6.63, (y - 1.86) / 1.54), te = curve([[1.86, -6.46], [2.2, -6.55], [2.9, -6.78], [3.04, -6.84], [3.10, -6.93], [3.40, -7.06]]), th = 0.125;
  const seg = (y0, y1, mat) => { const b = foilBody(v => { const y = lerp(y0, y1, v); return { le: V(le(y), y, 0), te: V(te(y)[0], y, 0), t: th, n: V(0, 0, 1) }; }, 14, 48); P_FIN.g.add(new T.Mesh(b.g, mat)); return b; };
  seg(1.86, 3.0, MAT.white); seg(3.0, 3.03, MAT.redS); const tp = seg(3.05, 3.40, MAT.blue); seg(3.03, 3.05, MAT.white); P_FIN.g.add(new T.Mesh(capOf(tp.f, 1, V(0, 1, 0)), MAT.blue));
  const kf = foilBody(v => { const y = lerp(1.72, 1.13, v); return { le: V(lerp(-5.42, -5.84, v), y, 0), te: V(lerp(-6.24, -6.10, v), y, 0), t: 0.10, n: V(0, 0, 1) }; }, 6, 36); P_FIN.g.add(new T.Mesh(kf.g, MAT.white)); P_FIN.g.add(new T.Mesh(capOf(kf.f, 1, V(0, -1, 0)), MAT.white));
  P_TS.g.add(new T.Mesh(sweep(rline([V(-5.66, 1.34, 0), V(-5.95, 1.12, 0), V(-6.32, 0.86, 0), V(-6.70, 0.72, 0), V(-7.02, 0.71, 0)], 0.25, 6), 0.02, 10), MAT.black)); P_TS.g.add(ball(0.022, MAT.black, -7.02, 0.71, 0, 10));
  /* Höhenleitwerk: durchgehend, umgekehrt gewölbt gedacht (Abtrieb), Enden nach unten gezogen */
  const zt = 1.645, st = foilBody(v => { const z = lerp(-zt, zt, v), k = Math.pow(clamp((Math.abs(z) - 1.42) / 0.225, 0, 1), 1.6), c = lerp(0.60, 0.47, Math.abs(z) / zt); return { le: V(-4.90 - 0.10 * Math.abs(z) / zt - 0.10 * k, 1.665 - 0.085 * k, z), te: V(-4.90 - 0.10 * Math.abs(z) / zt - c - 0.06 * k, 1.65 - 0.13 * k, z), t: 0.12, n: V(0, 1, 0) }; }, 60, 44); P_STAB.g.add(new T.Mesh(st.g, MAT.whiteF));
  [0, 1].forEach(v => P_STAB.g.add(new T.Mesh(capOf(st.f, v, V(0, 0, v ? 1 : -1)), MAT.white)));
})();

/* ---------- Kabine: Boden, Sitze, Brett mit drei Bildschirmen, Konsole, Dachbedienfeld ---------- */
const FL = 0.60;
const P_FLOOR = part('cabin-floor', 'cabin'), P_CREW = part('crew-seats', 'cabin'), P_PAX = part('cabin-seats', 'cabin'), P_PANEL = part('instrument-panel', 'cabin'), P_CONS = part('centre-console', 'cabin'), P_OVH = part('overhead-panel', 'cabin');
(function () {
  P_FLOOR.g.add(new T.Mesh(surf((u, v) => { const x = lerp(3.30, 0.02, u), z = Math.max(0.05, bodyHalf(x, Math.max(FL, bodyC(x)[0] + 0.02)) - 0.035); return V(x, FL, lerp(-z, z, v)); }, 40, 2, { out: V(0, 1, 0) }), MAT.floor));
  for (let i = 0; i < 4; i++) P_FLOOR.g.add(rod(V(1.55, FL + 0.006, -0.54 + i * 0.36), V(0.06, FL + 0.006, -0.54 + i * 0.36), 0.012, MAT.alu, 6));                                        // Sitzschienen
  const cush = (w, h, d, r) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const g = new T.ExtrudeGeometry(s, { depth: d - 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 3 }); g.translate(0, 0, -(d - 0.03) / 2); return g; };
  const seat = (P, x, z, dir, mat, crew) => {
    const G = new T.Group(); G.position.set(x, FL, z); G.rotation.y = dir > 0 ? 0 : PI;                                                                         // Sitz schaut nach +x (dir 1)
    const base = new T.Mesh(cush(0.46, 0.42, 0.11, 0.06).rotateX(PI / 2), mat); base.position.set(0.02, 0.36, 0); base.rotation.z = 0.08; base.rotation.order = 'ZYX'; base.scale.x = 1; G.add(base);
    const bk = new T.Mesh(cush(0.44, 0.68, 0.09, 0.07).rotateY(PI / 2), mat); bk.position.set(-0.27, 0.70, 0); bk.rotation.z = 0.16; G.add(bk);
    const hd = new T.Mesh(cush(0.27, 0.2, 0.08, 0.06).rotateY(PI / 2), mat); hd.position.set(-0.34, 1.13, 0); hd.rotation.z = 0.12; G.add(hd);
    [1, -1].forEach(s => { G.add(rod(V(0.18, 0.31, s * 0.17), V(0.1, 0.02, s * 0.18), 0.014, MAT.alu, 8)); G.add(rod(V(-0.2, 0.32, s * 0.17), V(-0.24, 0.02, s * 0.18), 0.014, MAT.alu, 8)); G.add(rod(V(0.14, 0.02, s * 0.18), V(-0.28, 0.02, s * 0.18), 0.014, MAT.alu, 8)); G.add(new T.Mesh(sweep([V(-0.31, 1.03, s * 0.08), V(-0.24, 0.92, s * 0.1), V(-0.19, 0.6, s * 0.09), V(-0.1, 0.45, s * 0.03)], 0.012, 5), MAT.belt)); });
    G.add(box(0.02, 0.05, 0.05, MAT.alu, -0.09, 0.45, 0)); P.g.add(G);
  };
  seat(P_CREW, 2.08, 0.36, 1, MAT.seat, 1); seat(P_CREW, 2.08, -0.36, 1, MAT.seat, 1);
  [-0.48, 0, 0.48].forEach(z => seat(P_PAX, 1.24, z, -1, MAT.seatB)); [-0.48, 0.0, 0.48].forEach(z => seat(P_PAX, 0.40, z, 1, MAT.seatB));
  P_FLOOR.g.add(new T.Mesh(surf((u, v) => { const y = lerp(FL, 2.10, u), z = bodyHalf(0.24, y) - 0.04; return V(0.02, y, lerp(-z, z, v)); }, 12, 2, { out: V(1, 0, 0) }), MAT.liner)); P_FLOOR.g.add(box(0.30, 0.20, 0.70, MAT.liner, 0.17, 2.08, 0));                    // Rückwand der Kabine, dahinter die Tanks
  /* Brett: Haube, Gehäuse, drei Bildschirme mit Tastenrahmen, Reserveinstrument */
  const px = 2.86, py = 1.17, tilt = 0.2, PG = new T.Group(); PG.position.set(px, py, 0); PG.rotation.z = -tilt; P_PANEL.g.add(PG); P_PANEL.pg = PG;
  PG.add(new T.Mesh(cush(0.98, 0.31, 0.12, 0.05).rotateY(-PI / 2), MAT.panel)); PG.children[0].position.x = 0.07;
  PG.add(new T.Mesh(surf((u, v) => { const z = lerp(-0.57, 0.57, v), k = Math.pow(Math.abs(z) / 0.57, 6); return V(lerp(-0.11, 0.19, u), 0.185 - 0.02 * k - 0.05 * u * u, z); }, 8, 24, { out: V(0, 1, 0) }), MAT.black));
  PG.add(new T.Mesh(surf((u, v) => { const a = v * PI, z = 0.57 * Math.cos(a), y = 0.185 - 0.02 * Math.pow(Math.abs(Math.cos(a)), 6); return V(-0.11, y - 0.022 * u, z); }, 1, 30, { out: V(-1, 0, 0) }), MAT.black));
  P_PANEL.g.add(rod(V(px + 0.05, py - 0.12, 0), V(px + 0.02, FL + 0.05, 0), 0.10, MAT.panel, 18, 0.1));
  /* Mittelkonsole mit zwei Navigationsgeräten */
  P_CONS.g.add(new T.Mesh((() => { const s = new T.Shape(); [[2.80, FL], [2.80, 0.99], [2.70, 1.00], [2.40, 0.85], [1.88, 0.82], [1.81, 0.76], [1.81, FL]].forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 }); g.translate(0, 0, -0.12); return g; })(), MAT.panel));
  for (let i = 0; i < 5; i++) for (let k = 0; k < 6; k++) P_CONS.g.add(mesh(new T.CylinderGeometry(0.008, 0.009, 0.018, 10), (i + k) % 5 ? MAT.panel2 : MAT.alu, 2.34 - i * 0.1, 0.857 - i * 0.0055, -0.095 + k * 0.038));
  P_FLOOR.g.add(box(0.012, 0.42, 0.90, MAT.panel2, 3.34, 0.82, 0));                                        // Schott vor den Pedalen, davor der Bugfahrwerksschacht und die Batterie
  /* Dachbedienfeld mit Kippschaltern */
  P_OVH.g.add(box(0.44, 0.05, 0.24, MAT.panel, 1.86, 2.085, 0)); for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) P_OVH.g.add(rod(V(1.7 + i * 0.11, 2.062, -0.095 + k * 0.032), V(1.7 + i * 0.11 - 0.01, 2.037, -0.095 + k * 0.032), 0.004, MAT.alu, 6));
})();
/* Loch in der Haut an dieser Stelle? (Antippen geht dann durch das Fenster) */
function skinHole(tex, uv) { const c = tex.image; if (!c || !c.getContext) return false; const x = clamp(Math.floor(uv.x * c.width), 0, c.width - 1), y = clamp(Math.floor((1 - uv.y) * c.height), 0, c.height - 1); return c.getContext('2d').getImageData(x, y, 1, 1).data[3] < 128; }
