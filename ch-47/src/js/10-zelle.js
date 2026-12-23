/* CH-47F, Teil 10: Zelle. Rumpf mit Kanzel, Tür und Laderampe, Seitentanks (Pods), vorderer und hinterer Pylon, Wellentunnel auf dem Dach,
   Triebwerksgondeln, vier Fahrwerke, drei Lasthaken und die Kabine.
   Hauptmasse nach Boeing: Rotordurchmesser 18,3 m, Länge mit drehenden Rotoren 30,1 m, Rumpf 15,6 m, Breite über die Pods 3,8 m, Höhe 5,7 m. Umrisse an Fotos abgemessen.
   Die Haut ist eine Fläche P(s, t): s läuft von der Nase nach hinten, t von der Unterkante (0) zur Oberkante (1), rechts und links gleich.
   Lackierung, Fenster und Türausschnitte werden als Bild auf diese Fläche gemalt. */
const NOSE = 7.62, TAIL = -8.20, BLEN = NOSE - TAIL;
const bodyC = curve([   // x, unten, oben, halbe Breite, Höhe der grössten Breite, Exponent unten, Exponent oben
  [7.62, 1.499, 1.501, 0.001, 1.50, 2, 2], [7.59, 1.33, 1.62, 0.17, 1.48, 2.1, 2.1], [7.50, 1.16, 1.73, 0.32, 1.46, 2.1, 2.1], [7.35, 0.99, 1.83, 0.49, 1.44, 2.2, 2.1], [7.18, 0.87, 1.915, 0.64, 1.44, 2.3, 2.15], [7.05, 0.80, 1.985, 0.75, 1.45, 2.4, 2.25],
  [6.95, 0.755, 2.17, 0.83, 1.47, 2.5, 2.5], [6.85, 0.72, 2.36, 0.89, 1.50, 2.6, 2.6], [6.72, 0.68, 2.58, 0.96, 1.54, 2.8, 2.7], [6.58, 0.645, 2.76, 1.02, 1.58, 2.9, 2.7], [6.40, 0.61, 2.89, 1.08, 1.62, 3.1, 2.7], [6.1, 0.565, 3.01, 1.155, 1.68, 3.4, 2.7], [5.7, 0.53, 3.10, 1.215, 1.74, 3.8, 2.7], [5.2, 0.51, 3.16, 1.26, 1.80, 4.3, 2.7], [4.6, 0.50, 3.19, 1.285, 1.85, 4.8, 2.75], [3.8, 0.50, 3.20, 1.295, 1.88, 5, 2.8],
  [-4.4, 0.50, 3.20, 1.295, 1.88, 5, 2.8], [-5.0, 0.52, 3.20, 1.295, 1.88, 5, 2.8], [-5.4, 0.68, 3.20, 1.29, 1.90, 5, 2.8], [-6.0, 1.07, 3.205, 1.285, 2.02, 4.6, 2.8], [-6.6, 1.47, 3.215, 1.27, 2.25, 4, 2.7], [-7.1, 1.85, 3.23, 1.235, 2.52, 3.4, 2.6], [-7.6, 2.30, 3.235, 1.14, 2.78, 2.8, 2.5], [-7.9, 2.58, 3.215, 0.98, 2.92, 2.5, 2.4], [-8.1, 2.80, 3.16, 0.70, 3.00, 2.2, 2.2], [-8.17, 2.91, 3.11, 0.45, 3.02, 2, 2], [-8.20, 3.019, 3.021, 0.001, 3.02, 2, 2]
]);
/* s liegt an Nase und Heck dichter, damit die Rundungen glatt werden */
const SA = 1.7, SL = 0.45, SF = x => { const a = NOSE - x, b = x - TAIL; return a + SA * (1 - Math.exp(-a / SL)) + SA * Math.exp(-b / SL); }, SN = SF(TAIL), S0_ = SF(NOSE);
const sOfX = x => (SF(clamp(x, TAIL, NOSE)) - S0_) / (SN - S0_);
const XTAB = (() => { const t = new Float64Array(2401); for (let i = 0; i <= 2400; i++) { let lo = TAIL, hi = NOSE; const w = i / 2400; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (sOfX(m) > w) lo = m; else hi = m; } t[i] = (lo + hi) / 2; } return t; })();
const xOfS = s => { const q = clamp(s, 0, 1) * 2400, i = Math.min(2399, Math.floor(q)); return lerp(XTAB[i], XTAB[i + 1], q - i); };
function bodyP(s, t, sd, off) {
  const x = xOfS(s), c = bodyC(x), a = (t - 0.5) * PI, up = a >= 0, n = up ? c[5] : c[4], h = up ? c[1] - c[3] : c[3] - c[0];
  const z = c[2] * Math.pow(Math.max(Math.cos(a), 0), 2 / n), y = c[3] + (up ? 1 : -1) * h * Math.pow(Math.abs(Math.sin(a)), 2 / n), p = V(x, y, sd * z);
  if (off) { p.y += off * Math.sin(a); p.z += sd * off * Math.cos(a); p.x += off * (0.6 * sstep(6.3, 7.5, x) - 0.6 * sstep(-7.2, -8.1, x)); }
  return p;
}
const tOfY = (x, y) => { const c = bodyC(x), up = y >= c[3], n = up ? c[5] : c[4], h = up ? c[1] - c[3] : c[3] - c[0], q = clamp(Math.abs(y - c[3]) / h, 0, 1); return 0.5 + (up ? 1 : -1) * Math.asin(Math.pow(q, n / 2)) / PI; };
const tOfZ = (x, z, low) => { const c = bodyC(x), n = low ? c[4] : c[5], a = Math.acos(Math.pow(clamp(Math.abs(z) / c[2], 0, 1), n / 2)) / PI; return low ? 0.5 - a : 0.5 + a; };
const bodyHalf = (x, y) => { const c = bodyC(x), up = y >= c[3], n = up ? c[5] : c[4], h = up ? c[1] - c[3] : c[3] - c[0]; return c[2] * Math.pow(Math.max(0, 1 - Math.pow(clamp(Math.abs(y - c[3]) / h, 0, 1), n)), 1 / n); };

/* ---------- Umrisse auf der Haut. Punkte [x, y] an der Seite, [x, z, 'o'] auf der Oberseite, [x, z, 'u'] auf der Unterseite ---------- */
const tPt = p => p[2] ? tOfZ(p[0], p[1], p[2] === 'u') : p[1] <= bodyC(p[0])[0] ? 0 : tOfY(p[0], p[1]);
const circ = (x, y, r) => { const a = []; for (let i = 0; i < 28; i++) a.push([x + r * Math.cos(i / 28 * TAU), y + r * Math.sin(i / 28 * TAU)]); return a; };
const RWIN = [3.07, 0.93, -1.23, -3.48], WR_ = 0.225, WY = 2.13;
/* glatter Umriss: Stützpunkte wie oben, viertes Feld 1 = Ecke; dazwischen Catmull-Rom direkt auf der Haut (s, t), damit die Kanten auch an der stark gekrümmten Nase sauber laufen */
function SP(P) {
  const q = P.map(p => [sOfX(p[0]), p[2] ? tOfZ(p[0], p[1], p[2] === 'u') : tOfY(p[0], p[1])]), n = P.length, out = []; out.st = true;
  for (let i = 0; i < n; i++) { const b = q[i], c = q[(i + 1) % n], a = P[i][3] ? b : q[(i + n - 1) % n], d = P[(i + 1) % n][3] ? c : q[(i + 2) % n];
    for (let k = 0; k < 16; k++) { const f = k / 16, h = [0, 1].map(e => 0.5 * (2 * b[e] + (c[e] - a[e]) * f + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * f * f + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * f * f * f)); if (h[1] < 0.004 && b[1] < 0.004 && c[1] < 0.004) h[1] = -0.02; if (h[1] > 0.996 && b[1] > 0.996 && c[1] > 0.996) h[1] = 1.02; out.push(h); } }
  return out;
}
const SIDEUP = [[6.12, 2.03], [6.31, 2.03], [6.31, 2.22], [6.44, 2.47], [6.29, 2.47], [6.12, 2.27]], SIDEUF = [[6.37, 2.03], [6.57, 2.03], [6.535, 2.47], [6.50, 2.47], [6.37, 2.21]], SIDELO = [[6.13, 1.30], [6.57, 1.30], [6.59, 1.90], [6.13, 1.90]];
const CHIN = SP([[6.655, 1.93, '', 1], [6.90, 1.83], [7.10, 1.61], [7.19, 1.34], [7.20, 1.14, '', 1], [7.08, 0.97], [6.94, 0.84, '', 1], [6.82, 0.90], [6.72, 1.07], [6.655, 1.40]]);
const SCREEN = [[6.76, 2.04], [6.63, 2.44], [6.60, 0.70, 'o'], [6.665, 0.37, 'o'], [7.01, 0.37, 'o'], [6.955, 0.70, 'o']], CENTRE = [[7.025, 0, 'o'], [7.015, 0.30, 'o'], [6.675, 0.30, 'o'], [6.68, 0, 'o']];
const BROW = SP([[6.13, 2.64, '', 1], [6.40, 2.635], [6.60, 2.575, '', 1], [6.52, 2.70], [6.38, 2.775], [6.22, 2.77]]), NOSEW = SP([[7.55, 0, 'u', 1], [7.542, 0.09, 'u'], [7.50, 0.18, 'u'], [7.41, 0.245, 'u'], [7.27, 0.27, 'u'], [7.09, 0.20, 'u'], [7.02, 0, 'u', 1]]);
const DOORC = [[5.59, 0.80], [4.71, 0.80], [4.71, 2.50], [5.59, 2.50]], DSPLIT = 1.62, DUP = [[5.59, DSPLIT], [4.71, DSPLIT], [4.71, 2.50], [5.59, 2.50]], DLO = [[5.59, 0.80], [4.71, 0.80], [4.71, DSPLIT], [5.59, DSPLIT]];
const RSPLIT = -6.72, RARC = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * PI / 2; return [-6.72 - 1.17 * Math.pow(Math.sin(a), 0.72), i === 14 ? 0 : 1.09 * Math.pow(Math.cos(a), 0.72), 'u']; }), RAMPO = [[-5.15, 0, 'u'], [-5.15, 1.10, 'u'], [-6.3, 1.10, 'u'], ...RARC], RAMPL = [[-5.15, 0, 'u'], [-5.15, 1.10, 'u'], [-6.5, 1.10, 'u'], [RSPLIT, 1.09, 'u'], [RSPLIT, 0, 'u']], RAMPU = [[RSPLIT, 0, 'u'], ...RARC];
const PW_ = 4096, PH_ = TOUCH ? 1024 : 2048;                                       // Bildgrösse der Lackierung
/* Umriss als Pfad ins Bild malen: dicht unterteilt und auf (s, t) abgebildet, Ecken an der Seite gerundet */
function skinPath(g, poly, rad, W, H, w) {
  w = w || { s0: 0, s1: 1, t0: 0, t1: 1 };
  if (poly.st) { g.beginPath(); poly.forEach((p, i) => { const X = (p[0] - w.s0) / (w.s1 - w.s0) * W, Y = (1 - (p[1] - w.t0) / (w.t1 - w.t0)) * H; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.closePath(); return; }
  const n = poly.length, R = rad == null ? 0.06 : rad, pts = [];
  for (let i = 0; i < n; i++) {
    const a = poly[(i + n - 1) % n], b = poly[i], c = poly[(i + 1) % n]; if (b[2] || a[2] || c[2]) { pts.push(b); continue; }
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(R, la * 0.45, lc * 0.45), pa = [lerp(b[0], a[0], r / la), lerp(b[1], a[1], r / la)], pc = [lerp(b[0], c[0], r / lc), lerp(b[1], c[1], r / lc)];
    for (let k = 0; k <= 5; k++) { const t = k / 5, u = 1 - t; pts.push([u * u * pa[0] + 2 * u * t * b[0] + t * t * pc[0], u * u * pa[1] + 2 * u * t * b[1] + t * t * pc[1]]); }
  }
  g.beginPath(); let first = true;
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], m = 14; for (let k = 0; k < m; k++) { const f = k / m, x = lerp(a[0], b[0], f), z = lerp(a[1], b[1], f), t = a[2] && a[2] === b[2] && z === 0 ? (a[2] === 'u' ? -0.02 : 1.02) : a[2] === b[2] ? tPt([x, z, a[2]]) : lerp(tPt(a), tPt(b), f);        // was über die Mitte reicht, bekommt dort keinen Rand
      const X = (sOfX(x) - w.s0) / (w.s1 - w.s0) * W, Y = (1 - (t - w.t0) / (w.t1 - w.t0)) * H; if (first) { g.moveTo(X, Y); first = false; } else g.lineTo(X, Y); } });
  g.closePath();
}
/* Lackierung: matter Sandton mit Olivstich, wie ihn die CH-47F der US Army tragen */
const DRAB = '#7f7a58', DRABH = 0x7f7a58;
const blotch = (g, W, H, n, r0, r1, a) => { for (let i = 0; i < n; i++) { const x = Math.random() * W, y = Math.random() * H, r = r0 + Math.random() * (r1 - r0), q = g.createRadialGradient(x, y, 0, x, y, r), d = Math.random() < 0.5 ? '44,40,24' : '186,180,140'; q.addColorStop(0, 'rgba(' + d + ',' + a + ')'); q.addColorStop(1, 'rgba(' + d + ',0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } };
/* jedes Blech eine Spur anders getönt, senkrechte Laufspuren von Regen und Öl */
function panels(g, W, H, us, vs) { const U = [0].concat(us, [1]), Q = [0].concat(vs, [1]); for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < Q.length - 1; j++) { const a = (Math.random() - 0.5) * 0.11; g.fillStyle = a > 0 ? 'rgba(200,194,150,' + a.toFixed(3) + ')' : 'rgba(40,38,22,' + (-a).toFixed(3) + ')'; g.fillRect(U[i] * W, (1 - Q[j + 1]) * H, (U[i + 1] - U[i]) * W + 1, (Q[j + 1] - Q[j]) * H + 1); } }
function streaks(g, W, H, n, a) { for (let i = 0; i < n; i++) { const x = Math.random() * W, y = Math.random() * H * 0.8, l = H * (0.03 + Math.random() * 0.12), q = g.createLinearGradient(0, y, 0, y + l), c = Math.random() < 0.65 ? '40,36,20' : '205,198,160'; q.addColorStop(0, 'rgba(' + c + ',' + a * (0.4 + Math.random()) + ')'); q.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = q; g.fillRect(x, y, 1 + Math.random() * 3 * W / 4096, l); } }
const paintCv = (function () {
  const c = document.createElement('canvas'); c.width = PW_; c.height = PH_; const g = c.getContext('2d'), W = PW_, H = PH_, k = H / 2048;
  g.fillStyle = DRAB; g.fillRect(0, 0, W, H); blotch(g, W, H, 130, 60 * k, 300 * k, 0.09); panels(g, W, H, [5.95, 5.7, 4.55, 4.2, 2.55, 1.5, 0.3, -0.75, -1.9, -2.9, -4.15, -5.1, -6.1, -7.0].map(x => sOfX(x)), [0.2, 0.33, 0.47, 0.6, 0.68, 0.76, 0.88]); streaks(g, W, H, 420, 0.05);
  const area = (poly, col, rad) => { g.fillStyle = col; skinPath(g, poly, rad == null ? 0.02 : rad, W, H); g.fill(); }, INK = 'rgba(38,34,20,';
  const seam = (poly, rad, a, lw) => { g.strokeStyle = INK + (a || 0.8) + ')'; g.lineWidth = (lw || 6) * k; skinPath(g, poly, rad, W, H); g.stroke(); };
  const vline = (x, y0, y1, a, lw) => { g.strokeStyle = INK + a + ')'; g.lineWidth = lw * k; g.beginPath(); const X = sOfX(x) * W, C = bodyC(x), t = y => y <= C[0] ? 0 : y >= C[1] ? 1 : tOfY(x, y); g.moveTo(X, (1 - t(y0)) * H); g.lineTo(X, (1 - t(y1)) * H); g.stroke(); };
  const hline = (y, x0, x1, a, lw) => { g.strokeStyle = INK + a + ')'; g.lineWidth = lw * k; g.beginPath(); for (let i = 0; i <= 80; i++) { const x = lerp(x0, x1, i / 80), X = sOfX(x) * W, Y = (1 - tOfY(x, y)) * H; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); };
  g.fillStyle = 'rgba(46,42,30,.22)'; for (let i = 0; i < 60; i++) { const x = lerp(-3.9, -7.9, i / 60); g.globalAlpha = Math.sin(i / 60 * PI); g.fillRect(sOfX(x) * W, 0, (sOfX(x - 0.07) - sOfX(x)) * W + 1, (1 - tOfZ(x, 0.95)) * H); } g.globalAlpha = 1;       // Russ unter den Abgasrohren
  area(SP([[-5.62, 0.50, 'o', 1], [-5.66, 0.86, 'o'], [-5.95, 1.10, 'o'], [-6.45, 1.17, 'o'], [-7.0, 1.02, 'o'], [-7.62, 0.50, 'o', 1], [-6.6, 0.44, 'o']]), '#2f2e27');                               // schwarze Fläche unter dem Abgas
  area(SP([[7.045, 0, 'o', 1], [7.03, 0.52, 'o', 1], [7.16, 0.45, 'o'], [7.33, 0.26, 'o'], [7.43, 0, 'o', 1]]), '#35352c');                                                      // Blendschutz vor den Scheiben
  g.fillStyle = 'rgba(22,22,16,.5)'; [3.9, 2.0, -0.2, -2.2].forEach(x => { g.fillRect(sOfX(x) * W, 0, (sOfX(x - 1.5) - sOfX(x)) * W, (1 - tOfZ(x, 0.52)) * H); });                                                                         // rutschfeste Trittflächen auf dem Dach
  /* Rahmen der Scheiben, Fugen, Blechstösse, Nietreihen */
  [SIDEUP, SIDEUF, SIDELO, CHIN, SCREEN, CENTRE, BROW, NOSEW].forEach(q => { seam(q, 0.05, 0.9, 13); }); seam([[6.07, 1.24], [6.62, 1.24], [6.62, 2.02], [6.57, 2.53], [6.27, 2.53], [6.07, 2.30]], 0.04, 0.7, 5); seam([[-7.35, 0.19, 'u'], [-7.62, 0.19, 'u'], [-7.62, -0.0, 'u'], [-7.35, 0, 'u']], 0, 0.7, 5); [[6.35, 1.955], [5.15, 1.55]].forEach(q => { g.fillStyle = '#d8a828'; g.fillRect(sOfX(q[0]) * W - 9 * k, (1 - tOfY(q[0], q[1])) * H - 5 * k, 18 * k, 9 * k); });
  seam(DOORC, 0.07, 0.95); seam(RAMPO, 0.03, 0.95, 9); RWIN.concat([5.15]).forEach(x => { seam(circ(x, WY, WR_ + 0.012), 0, 0.85, 9); seam(circ(x, WY, WR_ + 0.05), 0, 0.4, 3); });
  [5.95, 5.7, 4.55, 4.2, 2.55, 1.5, 0.3, -0.75, -1.9, -2.9, -4.15, -5.1, -6.1, -7.0].forEach(x => vline(x, 0.4, 3.3, 0.38, 3)); [2.72, 1.70].forEach(y => hline(y, 5.9, -5.1, 0.40, 3)); hline(2.55, 4.6, -7.4, 0.28, 2);
  [[[0.35, 1.9], [0.0, 1.9], [0.0, 2.35], [0.35, 2.35]], [[-2.1, 1.95], [-2.6, 1.95], [-2.6, 2.4], [-2.1, 2.4]], [[-4.3, 1.9], [-4.75, 1.9], [-4.75, 2.3], [-4.3, 2.3]], [[-5.3, 2.1], [-5.9, 2.1], [-5.9, 2.5], [-5.3, 2.5]], [[2.2, 2.2], [1.8, 2.2], [1.8, 2.5], [2.2, 2.5]]].forEach(q => seam(q, 0.03, 0.42, 3));
  g.fillStyle = INK + '.34)'; for (let i = 0; i < 760; i++) { const x = lerp(5.9, -7.6, i / 760); [1.70, 2.55, 2.72, 2.95].forEach(y => { if (y > bodyC(x)[0] && y < bodyC(x)[1]) g.fillRect(sOfX(x) * W, (1 - tOfY(x, y + 0.02)) * H, 2, 2); }); }
  [5.7, 4.55, 2.55, 1.5, 0.3, -0.75, -1.9, -2.9, -4.15, -5.1, -6.1, -7.0].forEach(x => { const C = bodyC(x); for (let i = 0; i < 60; i++) { const y = lerp(C[0] + 0.03, C[1] - 0.03, i / 59); [0.025, -0.025].forEach(d => g.fillRect(sOfX(x + d) * W, (1 - tOfY(x + d, y)) * H, 2, 2)); } });
  return c;
})();
const ALPHA = [];                                                                   // Materialien mit Ausschnitten: alphaTest folgt der Deckkraft
function skinMat(cut, keep, win) {                                                  // win: Bildausschnitt {s0, s1, t0, t1}
  const w = win || { s0: 0, s1: 1, t0: 0, t1: 1 }, W = win ? 1024 : PW_, H = win ? 1024 : PH_, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.drawImage(paintCv, w.s0 * PW_, (1 - w.t1) * PH_, (w.s1 - w.s0) * PW_, (w.t1 - w.t0) * PH_, 0, 0, W, H);
  if (keep) { const k = document.createElement('canvas'); k.width = W; k.height = H; const q = k.getContext('2d'); skinPath(q, keep[0], keep[1], W, H, w); q.lineWidth = 7; q.fill(); q.stroke(); g.globalCompositeOperation = 'destination-in'; g.drawImage(k, 0, 0); }          // etwas grösser als der Ausschnitt, sonst scheint in der Fuge der Himmel durch
  g.globalCompositeOperation = 'destination-out'; cut.forEach(q => { skinPath(g, q[0], q[1], W, H, w); g.fill(); });
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
  const m = new T.MeshStandardMaterial({ map: t, roughness: 0.82, metalness: 0, envMapIntensity: 0.32, alphaTest: 0.5, side: T.FrontSide });
  const li = new T.MeshStandardMaterial({ map: t, color: lin(0x73766d), roughness: 0.92, envMapIntensity: 0.5, alphaTest: 0.5, side: T.FrontSide });        // Innenverkleidung mit denselben Ausschnitten
  li.onBeforeCompile = sh => { sh.vertexShader = 'varying float vKx;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vKx = position.x;'); sh.fragmentShader = 'varying float vKx;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = mix(diffuse, vec3(0.018, 0.019, 0.02), step(5.68, vKx));'); };      // das Cockpit ist schwarz ausgekleidet
  li.customProgramCacheKey = () => 'liner'; t.hole = true; ALPHA.push(m, li); SKINS.push(m, li); m.userData.liner = li; return m;
}
const winOf = (poly, pad) => { let s0 = 1, s1 = 0, t0 = 1, t1 = 0; if (poly.st) poly.forEach(p => { s0 = Math.min(s0, p[0]); s1 = Math.max(s1, p[0]); t0 = Math.min(t0, p[1]); t1 = Math.max(t1, p[1]); }); else poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; for (let k = 0; k <= 8; k++) { const f = k / 8, x = lerp(p[0], q[0], f), s = sOfX(x), t = p[2] === q[2] ? tPt([x, lerp(p[1], q[1], f), p[2]]) : lerp(tPt(p), tPt(q), f); s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); } }); pad = pad || 0.012; return { s0: Math.max(0, s0 - pad), s1: Math.min(1, s1 + pad), t0: Math.max(0, t0 - pad), t1: Math.min(1, t1 + pad) }; };
const outB = sd => p => V(p.x > 7 ? 0.9 : p.x < -7.8 ? -0.9 : 0, p.y - lerp(1.8, 2.7, sstep(-5, -7.5, p.x)), p.z || sd * 0.01);
function patch(w, sd, nu, nv, off) { return surf((u, v) => bodyP(u, v, sd, off), nu, nv, { u0: w.s0, u1: w.s1, v0: w.t0, v1: w.t1, uv: (u, v) => [(u - w.s0) / (w.s1 - w.s0), (v - w.t0) / (w.t1 - w.t0)], out: outB(sd) }); }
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
const P_FUS = part('fuselage', 'airframe'), P_WIN = part('windows', 'airframe'), P_DC = part('crew-door', 'airframe'), P_RAMP = part('ramp', 'airframe'), P_TUN = part('drive-tunnel', 'airframe'), P_POD = part('fuel-pods', 'airframe');
const DOOR = { up: null, lo: null, ramp: new T.Group(), cargo: new T.Group(), flaps: [] };
const drabM = o => M(DRABH, Object.assign({ roughness: 0.82, side: T.DoubleSide, envMapIntensity: 0.32 }, o || {}));
MAT.drab = drabM(); MAT.drabS = drabM(); SKINS.push(MAT.drab);                                           // drabS bleibt auch bei durchsichtiger Haut stehen
const blade3 = (pts, th, mat) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }); g.translate(0, 0, -th / 2); return new T.Mesh(g, mat); };
/* bemaltes Blech für Pylone, Pods und Gondeln: Grundton, Schmutz, Fugen und Niete. lines: Liste [u0, v0, u1, v1] im Bild (0..1) */
function plate(W, H, lines, extra) {
  const t = canvasTex(W, H, (g) => { g.fillStyle = DRAB; g.fillRect(0, 0, W, H); blotch(g, W, H, 60, H * 0.05, H * 0.3, 0.09); panels(g, W, H, lines.filter(q => q[0] === q[2]).map(q => q[0]).sort((a, b) => a - b), lines.filter(q => q[1] === q[3]).map(q => q[1]).sort((a, b) => a - b)); streaks(g, W, H, 160, 0.06); g.strokeStyle = 'rgba(38,34,20,.55)'; g.fillStyle = 'rgba(38,34,20,.26)'; g.lineWidth = Math.max(1.5, H / 500);
    lines.forEach(q => { const x0 = q[0] * W, y0 = (1 - q[1]) * H, x1 = q[2] * W, y1 = (1 - q[3]) * H, L = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(L / 9); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); const nx = -(y1 - y0) / L * 6, ny = (x1 - x0) / L * 6; for (let i = 0; i < n; i++) [1, -1].forEach(s => g.fillRect(lerp(x0, x1, i / n) + nx * s, lerp(y0, y1, i / n) + ny * s, 2, 2)); });
    if (extra) extra(g, W, H); }); t.anisotropy = 8; return t;
}
const plateM = (t, list) => { const m = new T.MeshStandardMaterial({ map: t, roughness: 0.82, metalness: 0, envMapIntensity: 0.32, side: T.DoubleSide }); (list || SKINS).push(m); return m; };
(function () {
  const FIX = [[SIDEUP, 0.025], [SIDEUF, 0.025], [SIDELO, 0.04], [CHIN, 0.09], [SCREEN, 0.03], [CENTRE, 0.02], [BROW, 0.03], [NOSEW, 0.03]], WS = RWIN.map(x => [circ(x, WY, WR_), 0]), WL = WS.concat([[circ(5.15, WY, WR_), 0]]);
  const mR = skinMat(FIX.concat(WS, [[DOORC, 0.07], [RAMPO, 0.03]])), mL = skinMat(FIX.concat(WL, [[RAMPO, 0.03]]));
  [1, -1].forEach(sd => {
    const m = sd > 0 ? mR : mL;
    P_FUS.g.add(new T.Mesh(surf((s, t) => bodyP(s, t, sd), 210, 84, { uv: (u, v) => [u, v], out: outB(sd) }), m));
    P_FUS.g.add(new T.Mesh(flipped(surf((s, t) => bodyP(s, t, sd, -0.035), 130, 56, { u0: sOfX(7.45), u1: sOfX(-7.95), uv: (u, v) => [u, v], out: outB(sd) })), m.userData.liner));
    FIX.concat(sd > 0 ? WS : WL).forEach(q => { const b = q[0] === CHIN || q[0] === NOSEW; P_WIN.g.add(glassPatch(q[0], q[1], sd, b ? 0.02 : -0.006)); });
    /* drittes Fenster als Blase, damit die Besatzung nach unten auf die Last sehen kann */
    { const g = new T.SphereGeometry(1, 28, 12, 0, TAU, 0, PI / 2); g.rotateX(sd * PI / 2); g.scale(WR_ + 0.01, WR_ + 0.01, 0.17); const q = new T.Mesh(g, MAT.glass); q.position.set(RWIN[2], WY, sd * (bodyHalf(RWIN[2], WY) - 0.005)); q.renderOrder = 4; P_WIN.g.add(q); }
    /* Scheibenwischer, Griffe */
    const f = (x, z, o) => bodyP(sOfX(x), tOfZ(x, z), sd, o); P_FUS.g.add(new T.Mesh(sweep([f(7.06, 0.42, 0.03), f(6.9, 0.50, 0.035), f(6.72, 0.56, 0.03)], 0.009, 6), MAT.black)); P_FUS.g.add(new T.Mesh(sweep([f(7.0, 0.44, 0.018), f(6.82, 0.56, 0.018), f(6.66, 0.62, 0.016)], 0.008, 6), MAT.rubber));
    P_FUS.g.add(new T.Mesh(sweep(rline([V(4.62, 1.7, sd * bodyHalf(4.62, 1.7)), V(4.62, 1.7, sd * (bodyHalf(4.62, 1.7) + 0.06)), V(4.62, 2.2, sd * (bodyHalf(4.62, 2.2) + 0.06)), V(4.62, 2.2, sd * bodyHalf(4.62, 2.2))], 0.03), 0.011, 6), MAT.drabS));
    /* Laderampe und Heckklappe: zwei Hautstücke. Die Klappe fährt in die Rampe hinein, dann senkt sich die Rampe */
    const mk = (poly, key, G) => { const w = winOf(poly, 0.004), mm = DOOR[key] || (DOOR[key] = skinMat([], [poly, 0.02], w)); G.add(new T.Mesh(patch(w, sd, 18, 26, -0.004), mm)); G.add(new T.Mesh(flipped(patch(w, sd, 14, 20, -0.05)), mm.userData.liner)); };
    mk(RAMPL, 'rm', DOOR.ramp); mk(RAMPU, 'cm', DOOR.cargo);
  });
  /* Einstiegstür rechts: obere Hälfte schwenkt unter die Decke, untere klappt als Treppe hinaus */
  const mkD = (poly, key) => { const w = winOf(poly, 0.004), m = DOOR[key] = skinMat([], [poly, 0.05], w), G = new T.Group(); G.add(new T.Mesh(patch(w, 1, 14, 24, -0.004), m)); G.add(new T.Mesh(flipped(patch(w, 1, 12, 18, -0.04)), m.userData.liner)); return G; };
  const up = mkD(DUP, 'dum'), pv = new T.Group(); pv.position.set(0, 1.90, 0.25); up.position.set(0, -1.90, -0.25); pv.add(up); P_DC.g.add(pv); DOOR.up = pv;
  const lo = mkD(DLO, 'dlm'), z0 = bodyHalf(5.15, 0.82), h = hinge(V(4.7, 0.80, z0), V(5.6, 0.80, z0), V(0, 1, 0)); [0.99, 1.22, 1.45].forEach(y => lo.add(box(0.5, 0.025, 0.12, MAT.dark, 5.15, y, bodyHalf(5.15, y) - 0.10))); h.add(lo); P_DC.g.add(h.g); DOOR.lo = h;
  /* Rampe: Boden, Holme, drei Überfahrklappen */
  const A = V(-5.15, 0.70, 0), B = V(RSPLIT + 0.04, 1.66, 0), dir = B.clone().sub(A), L = dir.length(), an = Math.atan2(dir.y, dir.x), deck = new T.Group(); deck.position.copy(A); deck.rotation.z = an; DOOR.ramp.add(deck);
  deck.add(box(L, 0.05, 2.06, MAT.floor, L / 2, 0, 0)); [-0.75, -0.25, 0.25, 0.75].forEach(z => { deck.add(box(L * 0.96, 0.02, 0.05, MAT.alu, L / 2, -0.03, z)); }); for (let i = 0; i < 6; i++) deck.add(box(0.04, 0.05, 1.9, MAT.linerD, 0.15 + i * 0.32, 0.045, 0));
  const pv2 = new T.Group(), up2 = DOOR.ramp; pv2.position.set(-5.15, 0.60, 0); up2.position.set(5.15, -0.60, 0); pv2.add(up2); P_RAMP.g.add(pv2); DOOR.rp = pv2; DOOR.ramp.add(DOOR.cargo); DOOR.dir = dir.clone().normalize();
  [-0.72, 0, 0.72].forEach(z => { const g = new T.Group(); g.position.set(L, -0.02, z); g.add(box(0.56, 0.03, 0.56, MAT.floor, 0.28, 0, 0)); g.add(box(0.52, 0.008, 0.05, MAT.yel, 0.28, -0.02, 0.2)); deck.add(g); DOOR.flaps.push(g); });
  /* zwei Hydraulikzylinder der Rampe */
  DOOR.cyl = [1, -1].map(s => { const a = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1, 16), MAT.dark), b = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 1, 12), MAT.chrome); [a, b].forEach(m => { m.userData.keep = true; P_RAMP.g.add(m); }); return [a, b, s]; });
  /* Wellentunnel auf dem Dach: darunter läuft die Synchronwelle */
  const tm = plateM(plate(2048, 256, [0.1, 0.22, 0.34, 0.46, 0.58, 0.70, 0.82, 0.93].map(u => [u, 0, u, 1]).concat([[0, 0.12, 1, 0.12], [0, 0.88, 1, 0.88]])), COWLS);
  P_TUN.g.add(new T.Mesh(surf((u, v) => { const x = lerp(5.12, -4.25, u), a = v * PI, k = Math.pow(Math.max(0, Math.sin(PI * clamp(u, 0.0, 1))), 0.12), w = 0.36, y = bodyC(x)[1] - 0.03; return V(x, y + 0.17 * k * Math.pow(Math.max(0, Math.sin(a)), 0.45) + 0.24 * sstep(2.80, 3.30, -x) * Math.pow(Math.max(0, Math.sin(a)), 3), w * Math.cos(a)); }, 120, 32, { out: V(0, 1, 0) }), tm));
  /* Spanten und Längsträger: im durchsichtigen Rumpf sieht man die Struktur */
  const P_FR = part('frames', 'airframe'), fm = M(0x9aa4ae, { roughness: 0.6, metalness: 0.5 });
  [6.4, 5.7, 4.6, 3.6, 2.55, 1.5, 0.45, -0.65, -1.7, -2.75, -3.8, -4.9, -5.9, -6.9, -7.6].forEach(x => { [1, -1].forEach(sd => { const pts = []; for (let k = 0; k <= 30; k++) pts.push(bodyP(sOfX(x), lerp(x < -5.1 ? 0.33 : 0.01, x > 6 ? 0.55 : 0.99, k / 30), sd, -0.06)); P_FR.g.add(new T.Mesh(sweep(pts, 0.022, 6), fm)); }); });
  [1, -1].forEach(sd => { [[0.62, 5.6, -5.0], [1.62, 6.0, -6.4], [2.62, 5.9, -7.4], [3.02, 5.3, -7.5]].forEach(q => { const pts = []; for (let k = 0; k <= 24; k++) { const x = lerp(q[1], q[2], k / 24); pts.push(V(x, q[0], sd * Math.max(0.02, bodyHalf(x, q[0]) - 0.06))); } P_FR.g.add(new T.Mesh(sweep(pts, 0.018, 6), fm)); }); });
})();
function setDoors(d, r) {
  const k = sstep(0, 1, d); DOOR.up.rotation.x = -1.05 * k; DOOR.up.scale.set(1, 1 - 0.07 * sstep(0, 0.2, d), 1 - 0.07 * sstep(0, 0.2, d)); DOOR.lo.pivot.rotation.z = -2.30 * k;
  const c = sstep(0, 0.35, r), q = sstep(0.35, 1, r); DOOR.cargo.position.copy(DOOR.dir).multiplyScalar(-1.62 * c); DOOR.cargo.position.y += 0.07 * sstep(0, 0.1, r); DOOR.cargo.visible = c < 0.97; DOOR.cargo.scale.setScalar(1 - 0.02 * sstep(0, 0.1, r));
  DOOR.rp.rotation.z = 0.785 * q; DOOR.flaps.forEach(f => { f.rotation.z = lerp(-PI + 0.1, 0.10, sstep(0.75, 1, r)); f.visible = r > 0.4; });
  DOOR.cyl.forEach(m => { const a = V(-5.75, 2.1, m[2] * 1.17), b = V(-6.35, 1.42, m[2] * 1.04); b.sub(DOOR.rp.position).applyAxisAngle(V(0, 0, 1), 0.785 * q).add(DOOR.rp.position); putRod(m[0], a, b, 0, 0.5); putRod(m[1], a, b, 0.45, 1); });
}
/* Schrift auf der Haut */
function decal(P, txt, x0, x1, y0, y1, fn, sd, off) {
  const t = canvasTex(1024, Math.round(1024 * Math.abs(y1 - y0) / Math.abs(x1 - x0)), (g, W, H) => { g.clearRect(0, 0, W, H); if (typeof txt === 'function') { txt(g, W, H); return; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 ' + (H * 0.92 | 0) + 'px Inter, "Segoe UI", Arial, sans-serif'; const f = Math.min(1, W * 0.97 / g.measureText(txt.t).width); g.font = '800 ' + (H * 0.92 * f | 0) + 'px Inter, "Segoe UI", Arial, sans-serif'; g.fillStyle = txt.c; g.fillText(txt.t, W / 2, H * 0.54); });
  const m = new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); t.hole = false; m.userData.decal = true; DECALS.push(m);
  const xa = sd > 0 ? Math.min(x0, x1) : Math.max(x0, x1), xb = sd > 0 ? Math.max(x0, x1) : Math.min(x0, x1);
  const g = surf((u, v) => { const x = lerp(xa, xb, u), y = lerp(y0, y1, v); return V(x, y, sd * (fn(x, y) + (off || 0.004))); }, 24, 8, { out: V(0, 0, sd) }), q = new T.Mesh(g, m); q.renderOrder = 1; q.userData.keep = true; P.g.add(q); return q;
}
const DECALS = [];
/* ---------- Pods an den Rumpfseiten: darin je drei Tanks, vorn die Batterie und der elektrische Raum, hinten das Fahrwerk ---------- */
const podC = curve([[4.24, 1.10, 1.22, 0.012, 0.012, 2], [4.21, 1.10, 1.22, 0.20, 0.22, 2.1], [4.10, 1.10, 1.22, 0.38, 0.42, 2.3], [3.9, 1.10, 1.22, 0.50, 0.55, 2.6], [3.5, 1.10, 1.22, 0.585, 0.645, 2.9], [3.0, 1.10, 1.22, 0.60, 0.67, 3.0], [-4.3, 1.10, 1.22, 0.60, 0.67, 3.0], [-5.1, 1.12, 1.22, 0.58, 0.665, 2.9], [-5.8, 1.20, 1.22, 0.50, 0.64, 2.7], [-6.4, 1.32, 1.21, 0.38, 0.57, 2.5], [-6.75, 1.42, 1.20, 0.26, 0.42, 2.3], [-6.92, 1.47, 1.19, 0.12, 0.20, 2.1], [-6.95, 1.48, 1.19, 0.012, 0.012, 2]]);
const podP = (x, v, sd, o) => { const c = podC(x), a = v * TAU, n = 2 / c[4], C = Math.cos(a), Z = Math.sin(a); o = o || 0; const y = c[0] + (c[2] + o) * Math.sign(Z) * Math.pow(Math.abs(Z), n); let z = c[1] + (c[3] + o) * Math.sign(C) * Math.pow(Math.abs(C), n); return V(x, y, sd * Math.max(z, bodyHalf(x, Math.max(y, bodyC(x)[0] + 0.12)) + 0.005)); };
const podHalf = (x, y) => { const c = podC(x), q = clamp(Math.abs(y - c[0]) / c[2], 0, 1); return c[1] + c[3] * Math.pow(1 - Math.pow(q, c[4]), 1 / c[4]); };
[1, -1].forEach(sd => {
  const lines = [0.09, 0.17, 0.30, 0.41, 0.53, 0.64, 0.74, 0.83].map(u => [u, 0, u, 1]).concat([[0.03, 0.2, 0.93, 0.2], [0.17, 0.06, 0.83, 0.06]]);
  P_POD.g.add(new T.Mesh(surf((u, v) => podP(xAt(u), v, sd), 90, 64, { out: p => V(p.x > 4 ? 1 : p.x < -6.7 ? -1 : 0, p.y - 1.15, p.z - sd * 1.1) }), plateM(plate(2048, 512, lines, (g, W, H) => { g.strokeStyle = 'rgba(38,34,20,.6)'; [[0.045, 0.08], [0.34, 0.1], [0.45, 0.1], [0.68, 0.09], [0.77, 0.1]].forEach(q => { g.beginPath(); g.ellipse(q[0] * W, (1 - q[1]) * H, 26, 26, 0, 0, TAU); g.stroke(); }); }))));
  P_POD.g.add(new T.Mesh(surf((u, v) => { const x = lerp(-0.9, -4.25, u), y = 0.655, k = Math.min(1, Math.min(u, 1 - u) * 9), a = v * TAU; return V(x, y + 0.012 * Math.sin(a), sd * (podHalf(x, y) + 0.015 + 0.038 * k * Math.cos(a))); }, 40, 10, { out: p => V(0, p.y - 0.655, 0) }), MAT.drabS)); P_POD.g.add(box(0.26, 0.05, 0.12, MAT.drabS, -2.6, 0.80, sd * (podHalf(-2.6, 0.80) + 0.02)));                      // Leiste an der Unterkante
  [2.6, 0.5, -1.6].forEach(x => { P_POD.g.add(mesh(new T.CylinderGeometry(0.05, 0.05, 0.012, 24), MAT.dark, x, 1.705 - 0.004, sd * 1.36)); });                                                                      // Tankdeckel
  decal(P_POD, { t: 'UNITED STATES ARMY', c: '#26261c' }, 1.35, -1.45, 1.34, 1.52, podHalf, sd);
});
function xAt(u) { return lerp(4.24, -6.95, u < 0.12 ? u * u / 0.12 * 0.5 : u > 0.9 ? 1 - (1 - u) * (1 - u) / 0.1 * 0.5 : lerp(0.06, 0.95, (u - 0.12) / 0.78)); }

/* ---------- Pylone: Querschnitt mit runder Vorderkante und stumpfer Hinterkante. sec(y) -> [vorn, hinten, halbe Dicke, halbe Dicke hinten] ---------- */
const P_FPY = part('forward-pylon', 'airframe'), P_APY = part('aft-pylon', 'airframe'), P_NAC = part('engine-nacelles', 'airframe');
const HUBF = { x: 5.97, y: 4.22, tilt: 9 * D2R }, HUBA = { x: -5.97, y: 5.47, tilt: 4 * D2R };                // Rotorköpfe
const pylS = (S, v, y, o) => {                                                                          // v 0..1 rund um den Schnitt, beginnt hinten in der Mitte, rechts herum nach vorn
  const c = S(y), sd = v < 0.5 ? 1 : -1, w = v < 0.5 ? v * 2 : 2 - v * 2, L = c[0] - c[1]; let x, z;                 // w: 0 hinten, 1 vorn
  if (w < 0.12) { x = c[1] + 0.03 * Math.pow(w / 0.12, 3); z = c[3] * Math.pow(w / 0.12, 0.8); }
  else { const q = (w - 0.12) / 0.88, xc = 1 - Math.pow(1 - q, 1.7) , r = Math.min(0.42, c[4] || 0.35); x = c[1] + 0.03 + (L - 0.03) * xc; const f = (c[0] - x) / L; z = f < r ? c[2] * Math.pow(Math.max(0, 1 - Math.pow((r - f) / r, 2)), 0.5) : lerp(c[2], c[3], sstep(r, 1, f)); }
  return V(x, y, sd * (z + (o || 0)));
};
const pylHalfOf = (S, x, y) => { const c = S(y), L = c[0] - c[1], f = clamp((c[0] - x) / L, 0, 1), r = Math.min(0.42, c[4] || 0.35); return f < r ? c[2] * Math.pow(Math.max(0, 1 - Math.pow((r - f) / r, 2)), 0.5) : lerp(c[2], c[3], sstep(r, 1, f)); };
const FSEC = curve([[2.80, 6.63, 4.98, 0.64, 0.30, 0.42], [3.0, 6.63, 5.00, 0.62, 0.30, 0.42], [3.15, 6.62, 4.99, 0.60, 0.32, 0.42], [3.28, 6.61, 4.87, 0.59, 0.37, 0.42], [3.40, 6.60, 4.68, 0.585, 0.43, 0.42], [3.52, 6.59, 4.50, 0.58, 0.49, 0.42], [3.64, 6.57, 4.41, 0.58, 0.53, 0.42], [3.76, 6.555, 4.42, 0.58, 0.54, 0.42], [3.90, 6.55, 4.52, 0.58, 0.53, 0.42], [4.05, 6.54, 4.70, 0.58, 0.52, 0.42]]);
const ASEC = curve([[3.02, -2.95, -8.12, 0.98, 0.62, 0.30], [3.12, -3.12, -8.10, 0.80, 0.46, 0.27], [3.28, -3.30, -8.06, 0.64, 0.36, 0.22], [3.55, -3.36, -8.02, 0.55, 0.32, 0.18], [3.95, -3.38, -7.97, 0.51, 0.30, 0.17], [4.5, -3.48, -7.88, 0.49, 0.29, 0.17], [4.75, -3.62, -7.84, 0.48, 0.29, 0.20], [5.0, -4.10, -7.79, 0.48, 0.29, 0.30], [5.4, -4.9, -7.74, 0.48, 0.29, 0.40]]);
const topF = x => lerp(3.70, 3.99, Math.sqrt(1 - Math.pow(1 - clamp((x - 4.38) / 1.25, 0, 1), 2))) - 0.10 * sstep(6.0, 6.6, x), topA = x => x < -5.97 ? lerp(5.06, 5.27, sstep(-7.8, -6.3, x)) : lerp(5.27, 4.60, Math.pow(sstep(-5.7, -3.35, x), 1.25));
const fpyHalf = (x, y) => pylHalfOf(FSEC, x, y), apyHalf = (x, y) => pylHalfOf(ASEC, x, y);
(function () {
  /* Haut von unten bis zur schrägen Oberkante, darüber ein leicht gewölbter Deckel */
  const build = (P, SEC, top, y0, tex, PB) => {      // PB: Bild von der Seite aufgelegt, damit die Fugen gerade laufen
    const cx = (SEC(y0)[0] + SEC(y0)[1]) / 2, roof = p => bodyP(sOfX(p.x), tOfZ(p.x, p.z), 1).y - 0.05,              // unten endet die Haut knapp unter dem Dach, sonst hinge sie in die Kabine
    f = (u, v) => { let y = lerp(y0, top(cx), u); for (let k = 0; k < 8; k++) { const p = pylS(SEC, v, y); y = lerp(roof(p), top(p.x), u); } const p = pylS(SEC, v, y), r = sstep(0.93, 1, u) * 0.03; p.z *= 1 - r; return p; };
    P.g.add(new T.Mesh(surf(f, 44, 120, { uv: (u, v) => { const p = f(u, v); return [(p.x - PB[0]) / PB[1], (p.y - PB[2]) / PB[3]]; }, out: p => V(p.x < SEC(p.y)[1] + 0.1 ? -1 : p.x > SEC(p.y)[0] - 0.2 ? 1 : 0, 0, p.z) }), plateM(tex)));
    P.g.add(new T.Mesh(surf((u, v) => { const a = f(1, u * 0.5), b = f(1, 1 - u * 0.5), p = a.clone().lerp(b, v); p.y += 0.035 * Math.sin(v * PI) * Math.min(1, Math.abs(a.z) * 4); return p; }, 60, 10, { out: V(0, 1, 0) }), MAT.drab)); return f;
  };
  const seams = (us, hs) => us.map(u => [u, 0, u, 1]).concat(hs.map(h => [0, h, 1, h])), rects = (g, W, H, L) => { g.strokeStyle = 'rgba(38,34,20,.6)'; L.forEach(q => { g.strokeRect(q[0] * W, (1 - q[1]) * H, q[2] * W, q[3] * H); }); };
  build(P_FPY, FSEC, topF, 2.72, plate(2048, 1024, seams([0.30, 0.47, 0.64, 0.82], [0.44, 0.70]), (g, W, H) => rects(g, W, H, [[0.34, 0.66, 0.09, 0.15], [0.67, 0.92, 0.11, 0.16], [0.50, 0.40, 0.10, 0.12]])), [4.1, 2.7, 2.7, 1.4]);
  build(P_APY, ASEC, topA, 3.0, plate(2048, 1024, seams([0.10, 0.27, 0.43, 0.60, 0.76], [0.20, 0.38, 0.56, 0.74]), (g, W, H) => rects(g, W, H, [[0.30, 0.34, 0.09, 0.10], [0.46, 0.52, 0.07, 0.10], [0.31, 0.71, 0.05, 0.08], [0.62, 0.70, 0.10, 0.09], [0.13, 0.33, 0.09, 0.08], [0.47, 0.34, 0.09, 0.09]])), [-8.3, 5.6, 2.9, 2.5]);
  P_FPY.g.add(new T.Mesh(surf((u, v) => { const y = lerp(3.18, 3.70, u), a = lerp(-1, 1, v), k = Math.pow(Math.sin(u * PI * 0.5), 1.4), w = lerp(0.28, 0.585, k); return V(FSEC(y)[1] + 0.02 - 0.06 * k + 0.11 * Math.pow(a, 4) * k, y, w * a); }, 18, 26, { out: V(-1, 0.1, 0) }), MAT.drab));
  /* schwarze Ringe unter den Rotorköpfen, werden mit dem Pylon durchsichtig */
  const ringM = [MAT.black.clone(), MAT.mesh.clone()]; COWLS.push(...ringM);
  [[HUBF, P_FPY, 0.24], [HUBA, P_APY, 0.22]].forEach(q => { const g = new T.Group(); g.position.set(q[0].x, q[0].y, 0); g.rotation.z = -q[0].tilt; g.add(mesh(revolve([[0.40, -q[2] - 0.06], [0.52, -q[2] - 0.05], [0.565, -q[2]], [0.54, -q[2] + 0.04], [0.46, -q[2] + 0.05], [0.40, -q[2] + 0.02]], { seg: 56 }), ringM[0])); g.add(mesh(new T.CylinderGeometry(0.42, 0.42, 0.01, 40), ringM[1], 0, -q[2], 0)); q[1].g.add(g); });
  /* Kühllufteinlass an der Vorderkante des hinteren Pylons, Gitter und Auslass an der Hinterkante, Positionslicht */
  const pylM = [MAT.black, MAT.dark, MAT.mesh].map(m => m.clone()); COWLS.push(...pylM);      // werden mit dem Pylon durchsichtig
  P_APY.g.add(new T.Mesh(surf((u, v) => { const y = lerp(3.55, 4.38, u), a = (v - 0.5) * PI * 0.92, c = ASEC(y); return V(c[0] - 0.30 + 0.345 * Math.cos(a), y, 0.50 * Math.sin(a) * 0.96); }, 12, 26, { out: V(1, 0, 0) }), pylM[0]));
  for (let i = 0; i < 11; i++) { const y = 3.59 + i * 0.075, p = []; for (let k = 0; k <= 16; k++) { const a = (k / 16 - 0.5) * PI * 0.92; p.push(V(ASEC(y)[0] - 0.30 + 0.37 * Math.cos(a), y - 0.012, 0.505 * Math.sin(a) * 0.97)); } P_APY.g.add(new T.Mesh(sweep(p, 0.010, 5), pylM[1])); }
  [[3.74, 0.16], [3.94, 0.16]].forEach(q => { P_APY.g.add(box(0.02, q[1], 0.40, pylM[2], ASEC(q[0])[1] - 0.004, q[0], 0)); for (let k = 0; k < 5; k++) P_APY.g.add(box(0.03, 0.006, 0.40, pylM[1], ASEC(q[0])[1] - 0.006, q[0] - 0.065 + k * 0.032, 0)); }); P_APY.g.add(mesh(new T.CylinderGeometry(0.085, 0.085, 0.03, 28).rotateZ(PI / 2), pylM[2], ASEC(3.48)[1] - 0.004, 3.48, 0));
  [1, -1].forEach(sd => { decal(P_APY, { t: '08-47082', c: '#26261c' }, -6.75, -7.62, 4.72, 4.88, apyHalf, sd, 0.006); P_APY.g.add(box(0.26, 0.20, 0.13, MAT.drabS, -6.95, 4.40, sd * (apyHalf(-6.95, 4.4) + 0.05))); P_APY.g.add(mesh(new T.CylinderGeometry(0.055, 0.055, 0.02, 20).rotateX(PI / 2), MAT.black, -6.95, 4.40, sd * (apyHalf(-6.95, 4.4) + 0.12)));
    P_FPY.g.add(mesh(new T.CylinderGeometry(0.05, 0.065, 0.05, 22).rotateX(sd * PI / 2), MAT.drabS, 6.02, 3.62, sd * (fpyHalf(6.02, 3.62) + 0.015))); P_FPY.g.add(mesh(new T.CylinderGeometry(0.032, 0.032, 0.06, 18).rotateX(PI / 2), MAT.steel, 6.02, 3.62, sd * (fpyHalf(6.02, 3.62) + 0.018))); });
})();

/* ---------- Triebwerksgondeln: vorn das kegelige Gitter mit dem Winkelgetriebe in der Spitze, hinten das Abgasrohr mit Metallringen ---------- */
(function () {
  const cm = plateM(plate(1024, 512, [[0.16, 0, 0.16, 1], [0.42, 0, 0.42, 1], [0.70, 0, 0.70, 1], [0, 0.25, 1, 0.25], [0, 0.75, 1, 0.75]]), COWLS), cmd = drabM(); COWLS.push(cmd);
  const scr = M(0x4a432c, { roughness: 1, metalness: 0, envMapIntensity: 0.02, side: T.DoubleSide }); scr.alphaMap = canvasTex(256, 256, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#fff'; g.lineWidth = 3.4; for (let i = 0; i <= 32; i++) { g.beginPath(); g.moveTo(i * 8, 0); g.lineTo(i * 8, 256); g.moveTo(0, i * 8); g.lineTo(256, i * 8); g.stroke(); } }); scr.alphaMap.wrapS = scr.alphaMap.wrapT = T.RepeatWrapping; scr.alphaMap.repeat.set(5, 2); scr.alphaTest = 0.12; COWLS.push(scr); const dk = M(0x16150f, { roughness: 1, envMapIntensity: 0.15, side: T.DoubleSide }); COWLS.push(dk);
  [1, -1].forEach(sd => {
    const nC = curve([[-3.96, 0.455], [-3.975, 0.478], [-4.03, 0.484], [-4.085, 0.478], [-4.10, 0.43], [-4.16, 0.42], [-4.7, 0.412], [-5.2, 0.378], [-5.55, 0.335]]), at = (g, m, x) => { const q = mesh(g, m, x || 0, ENG.y, sd * ENG.z); P_NAC.g.add(q); return q; };
    at(surf((u, v) => { const x = u < 0.4 ? lerp(-3.96, -4.18, u / 0.4) : lerp(-4.18, -5.55, (u - 0.4) / 0.6), r = nC(x)[0], a = v * TAU; return V(x, r * Math.sin(a), r * Math.cos(a)); }, 60, 60, { out: p => V(0, p.y, p.z) }), cm);
    at(revolve([[0.335, -5.55], [0.345, -5.55], [0.345, -5.70], [0.335, -5.70]], { seg: 48, axis: 'x' }), MAT.black);                                                         // Schwarzer Übergang
    /* Abgasrohr: drei blanke Ringe */
    at(revolve([[0.345, -5.70], [0.355, -5.70], [0.355, -5.72], [0.34, -5.74], [0.34, -5.92], [0.355, -5.94], [0.355, -5.96], [0.34, -5.98], [0.345, -6.16], [0.355, -6.18], [0.36, -6.20], [0.345, -6.20], [0.33, -6.16], [0.325, -5.70]], { seg: 56, axis: 'x' }), MAT.alu);
    /* kegeliges Einlassgitter mit vier Rippen, Spitze mit dem Winkelgetriebe */
    at(surf((u, v) => { const x = lerp(-3.45, -3.965, u), r = lerp(0.155, 0.462, u), a = v * TAU; return V(x, r * Math.sin(a), r * Math.cos(a)); }, 6, 52, { out: p => V(0.6, p.y, p.z), uv: (u, v) => [v, u] }), scr); at(revolve([[0.10, -3.49], [0.42, -3.99]], { seg: 40, axis: 'x' }), dk);
    for (let k = 0; k < 4; k++) { const a0 = k / 4 * TAU + 0.35; at(surf((u, v) => { const x = lerp(-3.45, -3.966, u), r = lerp(0.160, 0.468, u), a = a0 + (v - 0.5) * lerp(0.42, 0.62, u); return V(x, r * Math.sin(a), r * Math.cos(a)); }, 8, 10, { out: p => V(0.6, p.y, p.z) }), cmd); }      // vier Blechfelder zwischen den Gittern
    at(revolve([[0, -3.13], [0.06, -3.14], [0.115, -3.17], [0.158, -3.24], [0.176, -3.34], [0.166, -3.47], [0, -3.47]], { seg: 40, axis: 'x' }), cmd);
    /* Verkleidung der Querwelle zum Sammelgetriebe */
    P_NAC.g.add(new T.Mesh(surf((u, v) => { const a = v * TAU, z = lerp(1.15, 0.34, u), r = lerp(0.166, 0.160, u); return V(-3.34 - 0.30 * u + r * Math.cos(a), lerp(ENG.y, 3.47, u) + r * Math.sin(a), sd * z); }, 10, 28, { out: p => V(p.x + 3.45, p.y - 3.47, 0) }), cmd));
    /* Träger unter der Gondel, Kühlschlitze, Verschlüsse */
    P_NAC.g.add(new T.Mesh(surf((u, v) => { const a = v * TAU, k = 1 - 0.10 * Math.sin(u * PI), z = 0.99 + 0.10 * u + 0.20 * k * Math.sin(a), x = -4.72 + 0.88 * k * Math.cos(a); return V(x, lerp(2.78, 3.24, u), sd * z); }, 10, 48, { out: p => V((p.x + 4.72) * 0.1, 0, p.z - sd * 1.04) }), cmd)); [-4.35, -5.15].forEach(x => { P_NAC.g.add(rod(V(x, 3.08, sd * 0.88), V(x, 3.20, sd * 1.08), 0.05, MAT.drabS, 12)); P_NAC.g.add(rod(V(x, 3.45, sd * 0.42), V(x, 3.45, sd * 0.80), 0.045, MAT.drabS, 12)); });
    [-4.42, -4.72].forEach(x => { for (let k = 0; k < 4; k++) { const a = -0.62 - k * 0.075, r = nC(x)[0] + 0.006, b = box(0.22, 0.012, 0.03, MAT.mesh, x, ENG.y + r * Math.sin(a), sd * (ENG.z + r * Math.cos(a))); b.rotation.x = -sd * a; P_NAC.g.add(b); } }); [0.5, 2.6].forEach(a => [-4.3, -4.9].forEach(x => { const r = nC(x)[0] + 0.004; P_NAC.g.add(box(0.07, 0.018, 0.022, MAT.dark, x, ENG.y + r * Math.sin(a), sd * ENG.z + r * Math.cos(a))); }));
  });
})();

/* ---------- Fahrwerk: vier feste Beine. Vorn Zwillingsräder mit Bremsen, hinten Einzelräder, die frei schwenken und rechts gelenkt werden ---------- */
const P_FG = part('forward-gear', 'airframe'), P_AG = part('aft-gear', 'airframe'), P_HOOK = part('cargo-hooks', 'airframe'), HOOKX = [1.86, -0.20, -2.25], SWV = [];
(function () {
  const WR = 0.325, wheel = (G, x, y, z, R, w) => { G.add(mesh(revolve([[R * 0.50, -w * 0.42], [R * 0.68, -w * 0.5], [R * 0.90, -w * 0.46], [R * 0.985, -w * 0.28], [R, 0], [R * 0.985, w * 0.28], [R * 0.90, w * 0.46], [R * 0.68, w * 0.5], [R * 0.50, w * 0.42]], { seg: 48, axis: 'z' }), MAT.rubber, x, y, z)); [-0.22, 0, 0.22].forEach(k => G.add(mesh(new T.TorusGeometry(R * 0.994, 0.004, 5, 48), MAT.mesh, x, y, z + k * w)));
    [1, -1].forEach(s => { G.add(mesh(revolve([[0, 0], [R * 0.15, 0], [R * 0.18, -0.02], [R * 0.42, -0.045], [R * 0.50, 0], [R * 0.53, 0], [R * 0.51, -w * 0.3], [0, -w * 0.3]], { seg: 36, axis: 'z', crease: 20, flip: false }), MAT.drabS, x, y, z + s * w * 0.40)); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; G.add(mesh(new T.CylinderGeometry(R * 0.05, R * 0.05, 0.012, 10).rotateX(PI / 2), MAT.dark, x + R * 0.33 * Math.cos(a), y + R * 0.33 * Math.sin(a), z + s * w * 0.40)); } }); };
  [1, -1].forEach(s => {
    const x = 2.0, z = s * 1.60; [0.155, -0.155].forEach(d => wheel(P_FG.g, x, WR, z + d, WR, 0.215)); P_FG.g.add(rod(V(x, WR, z - 0.2), V(x, WR, z + 0.2), 0.045, MAT.drabS, 16)); P_FG.g.add(rod(V(x, WR, z), V(x, 0.66, z), 0.045, MAT.chrome, 18)); P_FG.g.add(rod(V(x, 0.52, z), V(x, 1.05, z), 0.07, MAT.drabS, 20)); P_FG.g.add(mesh(new T.CylinderGeometry(0.082, 0.082, 0.04, 20), MAT.dark, x, 0.55, z));
    P_FG.g.add(rod(V(x - 0.02, WR + 0.02, z), V(x - 0.16, 0.44, z), 0.018, MAT.drabS, 8)); P_FG.g.add(rod(V(x - 0.16, 0.44, z), V(x - 0.05, 0.56, z), 0.018, MAT.drabS, 8)); [0.05, -0.05].forEach(d => P_FG.g.add(mesh(new T.CylinderGeometry(0.115, 0.115, 0.035, 24).rotateX(PI / 2), MAT.dark, x, WR, z + d)));                              // Schere, Bremsen
    /* hinten: das Rad läuft dem Bein nach */
    const g = new T.Group(); g.position.set(-4.74, 0, s * 1.70); P_AG.g.add(g); SWV.push(g); wheel(g, -0.13, WR, 0, WR, 0.215); [1, -1].forEach(d => { g.add(rod(V(-0.13, WR, d * 0.145), V(-0.02, 0.60, d * 0.12), 0.026, MAT.drabS, 10)); }); g.add(rod(V(-0.13, WR, -0.16), V(-0.13, WR, 0.16), 0.03, MAT.dark, 14)); g.add(box(0.14, 0.06, 0.32, MAT.drabS, -0.02, 0.62, 0)); g.add(rod(V(0, 0.60, 0), V(0, 0.82, 0), 0.05, MAT.chrome, 18)); P_AG.g.add(rod(V(-4.74, 0.74, s * 1.70), V(-4.74, 1.25, s * 1.62), 0.075, MAT.drabS, 20)); P_AG.g.add(mesh(new T.CylinderGeometry(0.095, 0.095, 0.05, 22), MAT.dark, -4.74, 0.74, s * 1.70));
  });
  /* Lasthaken: vorn und hinten feste Haken, in der Mitte an einem Balken in der Bodenluke */
  HOOKX.forEach((x, i) => { const y = i === 1 ? 0.52 : 0.50; if (i === 1) { P_HOOK.g.add(box(0.10, 0.10, 0.9, MAT.dark, x, y + 0.02, 0)); P_HOOK.g.add(box(0.95, 0.012, 1.0, MAT.mesh, x, 0.497, 0)); } P_HOOK.g.add(box(i === 1 ? 0.20 : 0.15, 0.14, 0.10, MAT.dark, x, y - 0.07, 0)); P_HOOK.g.add(mesh(new T.TorusGeometry(i === 1 ? 0.07 : 0.055, 0.02, 10, 24, PI * 1.45).rotateZ(-PI * 0.95), MAT.steel, x, y - 0.19, 0)); P_HOOK.g.add(box(0.05, 0.05, 0.12, MAT.redS, x + 0.09, y - 0.03, 0)); });
})();

/* ---------- Kabine: Cockpit mit fünf Bildschirmen, Trennwand, Boden mit Rollenbahn, Klappsitze an den Wänden, Palette für die Ladelektion ---------- */
const FL = 0.72;
const P_FLOOR = part('cabin-floor', 'cabin'), P_CREW = part('crew-seats', 'cabin'), P_PAX = part('cabin-seats', 'cabin'), P_PANEL = part('instrument-panel', 'cabin'), P_CONS = part('centre-console', 'cabin'), P_OVH = part('overhead-panel', 'cabin'), P_PAL = part('pallets', 'load', { only: true }), PCLS = [];
(function () {
  P_FLOOR.g.add(new T.Mesh(surf((u, v) => { const x = lerp(7.15, -5.15, u), z = Math.min(1.14, Math.max(0.05, bodyHalf(x, Math.max(FL, bodyC(x)[0] + 0.05)) - 0.05)); return V(x, Math.max(FL, bodyC(x)[0] + 0.05), lerp(-z, z, v)); }, 50, 2, { out: V(0, 1, 0) }), MAT.floor));
  P_FLOOR.g.add(new T.Mesh(surf((u, v) => { const x = lerp(7.15, 5.67, u), z = Math.min(1.14, Math.max(0.05, bodyHalf(x, Math.max(FL, bodyC(x)[0] + 0.05)) - 0.05)); return V(x, Math.max(FL, bodyC(x)[0] + 0.05) + 0.02, lerp(-z, z, v)); }, 14, 2, { out: V(0, 1, 0) }), MAT.black));          // Cockpitboden: schwarz
  [-0.78, -0.30, 0.30, 0.78].forEach(z => { P_FLOOR.g.add(box(8.6, 0.022, 0.07, MAT.alu, -0.65, FL + 0.01, z)); for (let k = 0; k < 42; k++) P_FLOOR.g.add(mesh(new T.CylinderGeometry(0.018, 0.018, 0.06, 8).rotateX(PI / 2), MAT.steel, 3.5 - k * 0.2, FL + 0.018, z)); });          // Rollenbahn
  for (let i = 0; i < 2; i++) for (let k = 0; k < 16; k++) P_FLOOR.g.add(mesh(new T.CylinderGeometry(0.028, 0.028, 0.008, 14), MAT.steel, 3.4 - k * 0.5, FL + 0.004, i ? 0.95 : -0.95));
  [1, -1].forEach(s => P_FLOOR.g.add(new T.Mesh(surf((u, v) => { const y = lerp(FL, 2.86, u), z = bodyHalf(5.66, y) - 0.05; return V(5.66, y, s * lerp(0.36, z, v)); }, 12, 2, { out: V(1, 0, 0) }), MAT.linerD)));                                                 // Trennwand mit Durchgang
  const cush = (w, h, d, r) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const g = new T.ExtrudeGeometry(s, { depth: d - 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 3 }); g.translate(0, 0, -(d - 0.03) / 2); return g; };
  const belts = (G, x) => [1, -1].forEach(s => G.add(new T.Mesh(sweep([V(x - 0.04, 1.03, s * 0.08), V(x + 0.03, 0.92, s * 0.1), V(x + 0.08, 0.6, s * 0.09), V(x + 0.17, 0.45, s * 0.03)], 0.012, 5), MAT.belt)));
  /* Pilotensitz mit Panzerschale */
  [0.54, -0.54].forEach(z => { const G = new T.Group(); G.position.set(6.12, FL + 0.10, z); const b = new T.Mesh(cush(0.46, 0.42, 0.10, 0.06).rotateX(PI / 2), MAT.seat); b.position.set(0.02, 0.38, 0); b.rotation.z = 0.08; G.add(b); const k = new T.Mesh(cush(0.44, 0.72, 0.09, 0.07).rotateY(PI / 2), MAT.seat); k.position.set(-0.26, 0.74, 0); k.rotation.z = 0.14; G.add(k); const hd = new T.Mesh(cush(0.26, 0.18, 0.08, 0.05).rotateY(PI / 2), MAT.seat); hd.position.set(-0.33, 1.19, 0); hd.rotation.z = 0.1; G.add(hd);
    const shell = new T.Mesh(cush(0.54, 0.92, 0.03, 0.09).rotateY(PI / 2), MAT.dark); shell.position.set(-0.325, 0.74, 0); shell.rotation.z = 0.14; G.add(shell); G.add(box(0.46, 0.03, 0.52, MAT.dark, 0, 0.305, 0)); [1, -1].forEach(s => { const w = blade3([[0.18, 0.31], [0.2, 0.46], [-0.02, 0.62], [-0.22, 0.98], [-0.36, 0.98], [-0.27, 0.31]], 0.014, MAT.dark); w.position.z = s * 0.265; G.add(w); G.add(rod(V(0.18, -0.08, s * 0.17), V(0.0, 0.3, s * 0.17), 0.02, MAT.alu, 10)); G.add(rod(V(-0.3, -0.08, s * 0.17), V(-0.1, 0.3, s * 0.17), 0.02, MAT.alu, 8)); }); belts(G, -0.26); G.add(ball(0.03, MAT.redS, -0.07, 0.47, 0, 10)); P_CREW.g.add(G); });
  /* Klappsitze aus rotem Gewebe an beiden Wänden, man blickt zur Mitte: 16 links, 17 rechts wäre voll, hier je 14 zwischen Tür und Rampe */
  const net = M(0x7c1f19, { roughness: 0.92, side: T.DoubleSide }); for (let i = 0; i < 14; i++) [1, -1].forEach(s => { const x = 3.95 - i * 0.60, z0 = s * 0.74, z1 = s * 1.16; P_PAX.g.add(new T.Mesh(surf((u, v) => V(x + (v - 0.5) * 0.50, FL + 0.43 - 0.035 * Math.sin(u * PI), lerp(z0, z1, u)), 6, 1, { out: V(0, 1, 0) }), net)); P_PAX.g.add(new T.Mesh(surf((u, v) => V(x + (v - 0.5) * 0.48, lerp(FL + 0.50, FL + 1.28, u), s * (1.17 + 0.02 * Math.sin(u * PI))), 4, 1, { out: V(0, 0, -s) }), net)); [0.25, -0.25].forEach(d => { P_PAX.g.add(rod(V(x + d, FL + 0.43, z0), V(x + d, FL + 0.43, z1), 0.011, MAT.alu, 6)); }); P_PAX.g.add(rod(V(x, FL, z0 + s * 0.04), V(x, FL + 0.42, z0), 0.011, MAT.alu, 6)); });
  [1, -1].forEach(s => { P_PAX.g.add(rod(V(4.22, FL + 0.43, s * 0.74), V(-4.15, FL + 0.43, s * 0.74), 0.014, MAT.alu, 8)); P_PAX.g.add(rod(V(4.22, FL + 1.28, s * 1.17), V(-4.15, FL + 1.28, s * 1.17), 0.012, MAT.alu, 8)); });
  /* zwei Paletten mit Netz: nur in der Ladelektion sichtbar */
  P_PAL.boxes = [1.9, -1.9].map((x, i) => { const g = new T.Group(); g.position.set(x, FL + 0.05, 0); g.add(box(2.24, 0.055, 1.38, MAT.alu, 0, 0.02, 0)); [[-0.55, 0.52, 0], [0.55, 0.52, 0], [-0.55, 1.12, 0], [0.4, 1.0, 0]].slice(0, i ? 4 : 3).forEach((q, k) => g.add(box(1.0, k > 1 ? 0.5 : 0.88, 1.2, k % 2 ? MAT.bay : MAT.gear, q[0], q[1] - (k > 1 ? -0.1 : 0.02), 0))); for (let k = -4; k <= 4; k++) { const X = k * 0.25; g.add(new T.Mesh(sweep(rline([V(X, 0.05, -0.68), V(X, k > 0 && !i ? 0.96 : 1.46, -0.62), V(X, k > 0 && !i ? 0.96 : 1.46, 0.62), V(X, 0.05, 0.68)], 0.05), 0.009, 5), MAT.belt)); } P_PAL.g.add(g); return g; });
  /* Brett: die Anzeigen zeichnet Teil 50 */
  const PG = new T.Group(); PG.position.set(6.90, 1.56, 0); PG.rotation.z = -0.16; P_PANEL.g.add(PG); P_PANEL.pg = PG;
  { const b = new T.Mesh(cush(1.50, 0.44, 0.10, 0.05).rotateY(-PI / 2), MAT.panel); b.position.x = 0.06; PG.add(b); }
  PG.add(new T.Mesh(surf((u, v) => { const z = lerp(-0.71, 0.71, v) * lerp(1, 0.90, u), k = Math.pow(Math.abs(2 * v - 1), 5); return V(lerp(-0.14, 0.12, u), 0.255 - 0.03 * k - 0.03 * u * u, z); }, 8, 30, { out: V(0, 1, 0) }), MAT.black)); PG.add(new T.Mesh(sweep(Array.from({ length: 25 }, (_, i) => { const z = lerp(-0.71, 0.71, i / 24); return V(-0.14, 0.245 - 0.03 * Math.pow(Math.abs(z) / 0.71, 5) - 0.03 * Math.pow(Math.abs(z) / 0.71, 14), z); }), 0.014, 10), MAT.black));      // gepolsterte Kante des Blendschutzes
  P_CONS.g.add(new T.Mesh((() => { const s = new T.Shape(); [[6.92, FL], [6.92, 1.36], [6.84, 1.36], [6.60, 1.14], [5.90, 1.10], [5.84, 1.05], [5.84, FL]].forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 }); g.translate(0, 0, -0.18); return g; })(), MAT.panel));
  for (let i = 0; i < 7; i++) { const x = 6.52 - i * 0.095, y = 1.137 - i * 0.0055; P_CONS.g.add(box(0.085, 0.008, 0.32, MAT.panel2, x, y + 0.012, 0)); for (let k = 0; k < 6; k++) P_CONS.g.add(mesh(new T.CylinderGeometry(0.007, 0.009, 0.02, 10), (i * 3 + k) % 5 ? MAT.panel : MAT.alu, x, y + 0.026, -0.13 + k * 0.052)); }
  /* Dachbedienfeld mit Schaltern, davor die Feuergriffe; die Hebel ENG 1 und ENG 2 (STOP, GND, FLT) */
  const oy = 2.60; P_OVH.g.add(box(0.62, 0.05, 0.62, MAT.panel, 6.18, oy, 0)); for (let i = 0; i < 5; i++) for (let k = 0; k < 11; k++) P_OVH.g.add(rod(V(5.94 + i * 0.075, oy - 0.027, -0.25 + k * 0.05), V(5.93 + i * 0.075, oy - 0.052, -0.25 + k * 0.05), 0.004, MAT.alu, 6)); P_OVH.g.add(box(0.16, 0.06, 0.40, MAT.panel2, 6.42, oy - 0.03, 0));
  [0, 1].forEach(i => { const s = i ? 1 : -1, g = new T.Group(); g.position.set(6.40, oy - 0.06, s * 0.05); g.add(rod(V(0, 0, 0), V(0, -0.09, 0), 0.007, MAT.alu, 8)); g.add(box(0.03, 0.03, 0.04, MAT.panel, 0, -0.10, 0)); P_OVH.g.add(g); PCLS.push(g); P_OVH.g.add(box(0.03, 0.045, 0.13, MAT.panel2, 6.875, 1.845, s * 0.12)); P_OVH.g.add(box(0.012, 0.014, 0.075, MAT.redS, 6.855, 1.855, s * 0.12)); P_OVH.g.add(box(0.012, 0.03, 0.014, MAT.redS, 6.862, 1.838, s * 0.12)); });
})();
/* Loch in der Haut an dieser Stelle? (Antippen geht dann durch das Fenster) */
function skinHole(tex, uv) { const c = tex.image; if (!c || !c.getContext) return false; const x = clamp(Math.floor(uv.x * c.width), 0, c.width - 1), y = clamp(Math.floor((1 - uv.y) * c.height), 0, c.height - 1); return c.getContext('2d').getImageData(x, y, 1, 1).data[3] < 128; }
