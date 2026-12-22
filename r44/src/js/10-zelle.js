/* Robinson R44, Teil 10: Zelle. Rumpf mit Fenstern und Türen, Heckausleger, Leitwerk, Mastverkleidung, Kufen, Kabine.
   Ursprung: Mastachse (x = 0) am Boden (y = 0), Mitte z = 0. Die Umrisse sind auf einem Foto genau von der Seite abgemessen
   (Raster 0,1 m), das Foto auf die Masse der Dreiseitenansicht gebracht (Bug 92 Zoll vor, Heckrotor 232 Zoll hinter dem Mast);
   der Querschnitt kommt aus einem Foto von vorn (Kabinenbreite 50 Zoll). KX, KY rechnen das Raster des Fotos in Meter um. */
const GLASSES = [MAT.glass], DECALS = [];
const KX = x => x * 0.975, KY = y => y * 0.975 + 0.079, KV = (x, y, z) => V(KX(x), KY(y), z);
/* Stützstellen: x, Kiel, First, halbe Breite, Höhe der grössten Breite, Rundung oben, Rundung unten (2 = Ellipse), Neigung der Schnittebene */
const FUS = [
  [2.425, 0.80, 0.87, 0.03, 0.835, 2, 2, 0], [2.41, 0.73, 0.95, 0.125, 0.84, 2, 2, 0], [2.36, 0.63, 1.055, 0.235, 0.85, 2.05, 2.1, 0], [2.28, 0.55, 1.175, 0.33, 0.87, 2.1, 2.3, 0], [2.15, 0.48, 1.325, 0.42, 0.91, 2.15, 2.5, 0],
  [2.0, 0.438, 1.455, 0.49, 0.96, 2.2, 2.8, 0], [1.8, 0.415, 1.585, 0.55, 1.02, 2.3, 3.1, 0], [1.6, 0.405, 1.68, 0.59, 1.06, 2.35, 3.4, 0], [1.4, 0.402, 1.745, 0.615, 1.09, 2.4, 3.6, 0], [1.1, 0.408, 1.80, 0.634, 1.1, 2.4, 3.6, 0],
  [0.7, 0.418, 1.822, 0.64, 1.1, 2.4, 3.6, 0], [0.4, 0.432, 1.812, 0.64, 1.1, 2.4, 3.6, 0], [0, 0.46, 1.74, 0.636, 1.1, 2.35, 3.4, 0], [-0.4, 0.485, 1.665, 0.618, 1.08, 2.3, 3.2, 0], [-0.8, 0.52, 1.585, 0.572, 1.05, 2.2, 2.9, 0.1],
  [-1.1, 0.56, 1.51, 0.51, 1.02, 2.15, 2.6, 0.24], [-1.3, 0.588, 1.45, 0.452, 1.0, 2.1, 2.4, 0.38], [-1.45, 0.61, 1.40, 0.40, 0.98, 2.05, 2.2, 0.48]
];
const hermite = (a, b, c, d, xa, xb, xc, xd, x) => { const h = xc - xb, t = (x - xb) / h, m1 = (c - a) / (xc - xa) * h, m2 = (d - b) / (xd - xb) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c + (t3 - t2) * m2; };
function fusAt(x) {
  const n = FUS.length; if (x >= FUS[0][0]) return FUS[0].slice(); if (x <= FUS[n - 1][0]) return FUS[n - 1].slice();
  let i = 1; while (x < FUS[i][0]) i++;
  const b = FUS[i - 1], c = FUS[i], a = FUS[Math.max(i - 2, 0)], d = FUS[Math.min(i + 1, n - 1)];
  if (i < 5) { const t = (x - b[0]) / (c[0] - b[0]); return b.map((v, k) => lerp(v, c[k], t)); }                  // Bugspitze: enge Stützstellen, gerade dazwischen
  return b.map((v, k) => k ? hermite(a[k], b[k], c[k], d[k], a[0], b[0], c[0], d[0], x) : x);
}
/* Punkt k (0 = Kiel, 24 = First) des halben Querschnitts als [z, y] im Raster */
const HK = 28;
function fusPt(f, k) {
  if (k <= 12) { const a = k / 12 * PI / 2; return [f[3] * Math.pow(Math.sin(a), 2 / f[6]), f[4] - (f[4] - f[1]) * Math.pow(Math.cos(a), 2 / f[6])]; }
  const a = (k - 12) / (HK - 12) * PI / 2; return [f[3] * Math.pow(Math.cos(a), 2 / f[5]), f[4] + (f[2] - f[4]) * Math.pow(Math.sin(a), 2 / f[5])];
}
function fusRing(x, scale) {
  const f = fusAt(x), r = [], s = scale || 1, yc = (f[1] + f[2]) / 2;
  for (let j = 0; j < 2 * HK; j++) { const p = fusPt(f, j <= HK ? j : 2 * HK - j), y = yc + (p[1] - yc) * s; r.push(KV(x - f[7] * (y - f[1]), y, (j <= HK ? 1 : -1) * p[0] * s)); }
  return r;
}
/* halbe Breite im Raster an der Stelle x in der Höhe y (ohne Neigung der Schnittebene, für Kabine und Bug) */
function fusHalf(x, y) {
  const f = fusAt(x); if (y >= f[2] || y <= f[1]) return 0;
  return y < f[4] ? f[3] * Math.pow(1 - Math.pow((f[4] - y) / (f[4] - f[1]), f[6]), 1 / f[6]) : f[3] * Math.pow(1 - Math.pow((y - f[4]) / (f[2] - f[4]), f[5]), 1 / f[5]);
}
/* vorderster Punkt der Haut bei Höhe y und Abstand z von der Mitte */
function noseX(y, z) { let a = 1.2, b = 2.425; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (fusHalf(m, y) >= Math.max(Math.abs(z), 0.004)) a = m; else b = m; } return a; }

/* ---------- Lackierung, Fenster, Türen: Zeichnung von der Seite, die auf die Haut gelegt wird ---------- */
const TX = { x0: -1.95, x1: 2.5, y0: 0.35, y1: 1.9, w: TOUCH ? 2048 : 3072 }; TX.h = Math.round(TX.w * (TX.y1 - TX.y0) / (TX.x1 - TX.x0));
const skinUV = p => [(p.x / 0.975 - TX.x0) / (TX.x1 - TX.x0), ((p.y - 0.079) / 0.975 - TX.y0) / (TX.y1 - TX.y0)];
const WIND = [[[1.36, 2.0], [1.40, 1.72], [1.885, 0.965], [1.95, 0.905], [2.6, 0.845], [2.6, 2.0]], 0.05];
const FDOOR = [[[0.735, 1.705], [1.375, 1.705], [1.868, 0.945], [1.875, 0.73], [1.775, 0.655], [1.105, 0.86]], 0.06], RDOOR = [[[0.215, 1.69], [0.72, 1.70], [1.09, 0.855], [1.03, 0.665], [0.31, 0.72], [0.195, 0.86]], 0.05];
const FWIN = [[[0.805, 1.655], [1.33, 1.65], [1.77, 0.985], [1.04, 1.13]], 0.06], RWIN = [[[0.30, 1.625], [0.69, 1.64], [0.905, 1.165], [0.355, 1.185]], 0.06];
const COLBODY = '#123f9c';
/* what: 'body' (ohne Türen und Scheiben), 'fdoor', 'rdoor', 'glass', 'fglass', 'rglass' */
function skinTex(what) {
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
  const line = (a, b, w, col) => { const p = Q(a), q = Q(b); g.strokeStyle = col || 'rgba(4,14,40,.6)'; g.lineWidth = (w || 0.0035) * k; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); };
  const glassy = /glass/.test(what);
  if (glassy) { g.fillStyle = '#c4dcea'; const q = { glass: WIND, fglass: FWIN, rglass: RWIN }[what]; poly(q[0], q[1]); g.fill(); }
  else {
    g.fillStyle = COLBODY; g.fillRect(0, 0, TX.w, TX.h);
    /* Zierstreifen wie auf den Vorbildern: ein breiter zwischen zwei schmalen, vom Bug bis zum Heck leicht steigend */
    const st = (y, h, col) => { g.fillStyle = col; const a = Q([2.12, y - 0.075 + h / 2]), top = [[2.12, y - 0.075], [1.5, y - 0.045], [0.5, y + 0.01], [-0.6, y + 0.1], [-1.95, y + 0.24]]; g.beginPath(); top.forEach((p, i) => { const q = Q([p[0], p[1] + h * [0.08, 0.8, 0.95, 1.1, 1.25][i] / 2]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); top.slice().reverse().forEach((p, i) => { const q = Q([p[0], p[1] - h * [1.25, 1.1, 0.95, 0.8, 0.08][i] / 2]); g.lineTo(q[0], q[1]); }); g.closePath(); g.fill(); };
    st(0.93, 0.05, '#f1f3f5'); st(0.973, 0.012, '#3ea2ff'); st(0.887, 0.012, '#3ea2ff');
    /* Blechstösse und Nieten */
    [[[-0.82, 0.4], [-0.82, 1.62]], [[-0.40, 0.4], [-0.40, 1.7]], [[0.12, 0.4], [0.12, 1.76]], [[-1.30, 1.40], [-0.38, 1.235]], [[-0.38, 1.235], [0.2, 1.09]], [[1.95, 0.4], [1.95, 0.85]]].forEach(q => {
      line(q[0], q[1]); const n = Math.floor(Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) / 0.035); g.fillStyle = 'rgba(210,225,250,.28)';
      for (let i = 0; i < n; i++) { const t = i / n, a = Q([lerp(q[0][0], q[1][0], t) + 0.014, lerp(q[0][1], q[1][1], t) + 0.006]); g.beginPath(); g.arc(a[0], a[1], 0.0028 * k, 0, TAU); g.fill(); }
    });
    g.lineWidth = 0.0035 * k; g.strokeStyle = 'rgba(4,14,40,.6)'; poly([[-0.40, 1.235], [0.10, 1.11], [0.10, 0.94], [-0.40, 0.94]], 0.02); g.stroke();                         // Klappe zum Hauptgetriebe
    /* Kühlluftgitter am Heck: dunkle Schlitze */
    g.fillStyle = '#0a0f18'; for (let i = 0; i < 5; i++) { const y = 1.405 - i * 0.043; const a = Q([-1.84, y + 0.028]), b = Q([-1.36, y + 0.012]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(b[0], b[1] + 0.024 * k); g.lineTo(a[0], a[1] + 0.024 * k); g.closePath(); g.fill(); }
    const cutout = q => { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; poly(q[0], q[1]); g.fill(); g.globalCompositeOperation = 'source-over'; };
    const rim = (q, w) => { g.strokeStyle = '#1a2029'; g.lineWidth = w * k; poly(q[0], q[1]); g.stroke(); };
    if (what === 'body') { cutout(WIND); rim(WIND, 0.016); [FDOOR, RDOOR].forEach(q => { cutout(q); rim(q, 0.006); }); }
    else {
      const D = what === 'fdoor' ? FDOOR : RDOOR, W = what === 'fdoor' ? FWIN : RWIN; cutout(W); rim(W, 0.018);
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000'; poly(D[0], D[1]); g.fill(); g.globalCompositeOperation = 'source-over';
      if (what === 'fdoor') { g.fillStyle = '#c9ced4'; const a = Q([1.02, 1.055]); g.fillRect(a[0], a[1], 0.07 * k, 0.016 * k); } else { g.fillStyle = '#c9ced4'; const a = Q([0.36, 1.105]); g.fillRect(a[0], a[1], 0.07 * k, 0.016 * k); }
    }
  }
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; t.minFilter = T.LinearFilter; t.generateMipmaps = false;
  const d = g.getImageData(0, 0, TX.w, TX.h).data, mw = TX.w >> 2, mh = TX.h >> 2; t.hole = new Uint8Array(mw * mh);           // Maske für das Antippen durch Fenster
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) t.hole[y * mw + x] = d[((y * 4 + 2) * TX.w + x * 4 + 2) * 4 + 3];
  return t;
}
function skinHole(tex, uv) { const w = TX.w >> 2, h = TX.h >> 2; return tex.hole[clamp(Math.floor((1 - uv.y) * h), 0, h - 1) * w + clamp(Math.floor(uv.x * w), 0, w - 1)] < 128; }
function skinMat(what) {
  if (/glass/.test(what)) { const m = MAT.glass.clone(); m.map = skinTex(what); m.color.set(0xffffff); m.alphaTest = 0.02; GLASSES.push(m); return m; }
  const m = paint(0xffffff); m.map = skinTex(what); m.alphaTest = 0.5; m.roughness = 0.24; SKINS.push(m);
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(0.17, 0.18, 0.2);'); };            // innen graue Verkleidung
  return m;
}


/* ---------- Rumpf und Türen ---------- */
const xRange = (a, b, step) => { const r = []; for (let x = a; x > b + 1e-6; x -= step) r.push(x); r.push(b); return r; };
const P_FUS = part('fuselage', 'airframe'), P_WS = part('windshield', 'airframe'), P_DOOR = part('doors', 'airframe'), P_COWL = part('cowlings', 'airframe');
P_DOOR.hinges = [];
(function () {
  const bodyM = skinMat('body'), split = -0.40;
  const nose = [2.425, 2.42, 2.41, 2.39, 2.36, 2.32, 2.28, 2.22, 2.15, 2.08, 2.0], xf = nose.concat(xRange(1.92, split, 0.08)), xa = xRange(split, -1.45, 0.075);
  const add = (p, geo, mat) => { const m = mesh(geo, mat); m.userData.keep = true; p.g.add(m); return m; };
  add(P_FUS, loft(xf.map(x => fusRing(x)), { capA: true, uvf: skinUV }), bodyM);
  add(P_COWL, loft(xa.map(x => fusRing(x)), { uvf: skinUV }), bodyM);
  /* Heckverschluss: glatte, leicht gewölbte Schale über Gebläse und Auspuff, dunkel abgesetzt wie am Vorbild */
  const end = fusRing(-1.45), c = V(0, 0, 0); end.forEach(p => c.add(p)); c.multiplyScalar(1 / end.length);
  const bulge = V(-0.05, -0.01, 0), er = [1, 0.985, 0.9, 0.7, 0.4, 0.08].map((s, i) => end.map(p => p.clone().sub(c).multiplyScalar(s).add(c).addScaledVector(bulge, [0, 0.35, 0.62, 0.85, 0.97, 1][i])));
  MAT.aft = paint(0x0b2350); SKINS.push(MAT.aft);
  P_COWL.g.add(mesh(loft(er, { capB: true }), MAT.aft));
  /* Frontscheibe: dieselbe Fläche, eine Spur kleiner */
  const ws = nose.concat(xRange(1.92, 1.28, 0.08));
  const gw = add(P_WS, loft(ws.map(x => fusRing(x, 0.996)), { capA: true, uvf: skinUV }), skinMat('glass')); gw.renderOrder = 2;
  /* Mittelsteg der Frontscheibe und der dreieckige Bugaufsatz mit den zwei Landescheinwerfern */
  const top = []; for (let i = 0; i <= 30; i++) { const x = lerp(2.375, 1.30, i / 30); top.push(KV(x, fusAt(x)[2], 0)); }
  P_WS.g.add(mesh(sweep(top, 0.011, 6), MAT.body));
  const tri = [], n = 10; for (let i = 0; i <= n; i++) { const y = lerp(0.70, 1.045, i / n), hw = y < 0.86 ? 0.25 : 0.25 * (1.045 - y) / 0.185 + 0.012, r = []; for (let j = 0; j <= 12; j++) { const z = lerp(-hw, hw, j / 12); r.push(KV(noseX(y, z) + 0.006, y, z)); } tri.push(r); }
  P_FUS.g.add(mesh(loft(tri, { open: true }), MAT.body));
  /* Türen: vier, vorn angeschlagen */
  const fm = skinMat('fdoor'), rm = skinMat('rdoor'), fg = skinMat('fglass'), rg = skinMat('rglass');
  const side = (x0, x1, s, sc) => xRange(x0, x1, 0.045).map(x => { const f = fusAt(x), r = []; for (let k = 4; k <= HK - 2; k++) { const p = fusPt(f, k); r.push(KV(x, p[1], s * p[0] * sc)); } return s > 0 ? r : r.reverse(); });
  [[fm, fg, 1.88, 0.73, [1.868, 0.80], [1.55, 1.44], 1], [rm, rg, 1.10, 0.19, [1.08, 0.87], [0.75, 1.64], 0]].forEach(q => [1, -1].forEach(s => {
    const A = KV(q[4][0], q[4][1], s * fusHalf(q[4][0], q[4][1])), B = KV(q[5][0], q[5][1], s * fusHalf(q[5][0], q[5][1])), h = hinge(A, B, V(-1, 0, 0));
    const d = mesh(h.add(loft(side(q[2], q[3], s, 1), { open: true, uvf: skinUV })), q[0]); d.userData.keep = true; h.pivot.add(d);
    const g = mesh(h.add(loft(side(q[2], q[3], s, 0.994), { open: true, uvf: skinUV })), q[1]); g.userData.keep = true; g.renderOrder = 2; h.pivot.add(g);
    P_DOOR.g.add(h.g); P_DOOR.hinges.push({ h: h, s: s, front: q[6] });
  }));
  /* Lufteinlass für den Motor, rechts */
  const iy = 1.045, ix = -0.05, iz = fusHalf(ix, iy);
  P_COWL.g.add(rod(KV(ix, iy, iz - 0.03), KV(ix, iy, iz + 0.004), 0.058, MAT.black, 28)); P_COWL.g.add(mesh(new T.TorusGeometry(0.06, 0.006, 8, 28), MAT.body, KX(ix), KY(iy), iz + 0.002));
})();
function setDoors(k) { P_DOOR.hinges.forEach(q => { q.h.pivot.rotation.z = q.s * (q.front ? 62 : 68) * D2R * k; }); }

/* ---------- Mastverkleidung ---------- */
const P_MASTF = part('mast-fairing', 'airframe');
(function () {
  const rows = [[1.66, -0.47, 0.32, 0.17], [1.8, -0.445, 0.305, 0.16], [2.1, -0.4, 0.247, 0.145], [2.5, -0.34, 0.17, 0.125], [2.8, -0.295, 0.112, 0.112], [2.875, -0.285, 0.098, 0.108]];
  const thick = u => 1.32 * Math.sqrt(u) * (1 - Math.pow(u, 1.7));                                            // halbe Dicke des Profils über die Tiefe
  const ring = q => { const r = [], n = 36, L = q[2] - q[1]; for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), u = (1 - c) / 2, t = thick(u); r.push(KV(q[2] - u * L, q[0], (s >= 0 ? 1 : -1) * Math.max(t, 0) * q[3])); } return r; };
  P_MASTF.g.add(mesh(loft(rows.map(ring), { capB: true }), MAT.body));
  [1, -1].forEach(s => { const m = decal(canvasTex(512, 128, (x, w, h) => { x.font = '800 92px Inter, "Segoe UI", system-ui, sans-serif'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.fillText('ATPL', 8, 68); const a = x.measureText('ATPL').width; x.fillStyle = '#7cc0ff'; x.fillText('Ready', 8 + a, 68); }), 0.36, 0.09);
    /* der Schriftzug folgt der gewölbten Haut */
    const g = new T.PlaneGeometry(0.36, 0.09, 28, 3), p = g.attributes.position, A = rows[1], B = rows[2];
    for (let i = 0; i < p.count; i++) { const x = -0.06 + s * p.getX(i), y = 2.03 + p.getY(i), k = (y - A[0]) / (B[0] - A[0]), q = A.map((v, j) => lerp(v, B[j], k)); p.setZ(i, thick(clamp((q[2] - x) / (q[2] - q[1]), 0, 1)) * q[3] + 0.002); }
    m.geometry = g; m.position.copy(KV(-0.06, 2.03, 0)); m.rotation.y = s > 0 ? 0 : PI; P_MASTF.g.add(m); });
})();
function decal(tex, w, h) { const m = mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); DECALS.push(m.material); m.raycast = function () {}; m.userData.keep = true; m.renderOrder = 1; return m; }


/* ---------- Heckausleger, Leitwerk, Sporn ---------- */
const BOOM = { a: V(KX(-0.55), KY(1.5), 0), b: V(KX(-5.93), KY(1.875), 0) };                                  // Achse des Auslegers
const boomR = t => lerp(0.222, 0.074, clamp((t - 0.05) / 0.95, 0, 1)), boomAt = t => BOOM.a.clone().lerp(BOOM.b, t);
const boomT = x => (x - BOOM.a.x) / (BOOM.b.x - BOOM.a.x);
const P_BOOM = part('tailcone', 'airframe'), P_FIN = part('fins', 'airframe'), P_STAB = part('stabilizer', 'airframe'), P_GUARD = part('tail-guard', 'airframe');
(function () {
  const ts = [0, 0.05, 0.12, 0.2, 0.3, 0.45, 0.6, 0.75, 0.9, 1], ax = BOOM.b.clone().sub(BOOM.a).normalize(), up = V(0, 1, 0).sub(ax.clone().multiplyScalar(ax.y)).normalize();
  const ring = (t, k) => { const c = boomAt(t), R = boomR(t) * (k || 1), r = []; for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; r.push(c.clone().addScaledVector(up, -Math.cos(a) * R * (t < 0.05 ? 0.6 : 1)).add(V(0, 0, Math.sin(a) * R))); } return r; };
  P_BOOM.g.add(mesh(loft(ts.map(t => ring(t)), { capB: true }), MAT.body));
  [0.16, 0.245, 0.4, 0.55, 0.7, 0.85].forEach(t => { P_BOOM.g.add(mesh(loft([ring(t, 1.004), ring(t + 0.003, 1.012), ring(t + 0.007, 1.012), ring(t + 0.01, 1.004)]), MAT.body)); });           // Blechstösse
  /* Schriftzug R44 am Ausleger */
  [1, -1].forEach(s => { const m = decal(canvasTex(768, 160, (x, w, h) => { x.font = 'italic 800 96px Inter, "Segoe UI", system-ui, sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = '#f1f3f5'; x.fillText('R44 RAVEN II', w / 2, h / 2 + 6); }), 1.05, 0.219); const c = boomAt(0.36), g = new T.PlaneGeometry(1.05, 0.219, 12, 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sqrt(Math.pow(boomR(boomT(c.x + s * p.getX(i))), 2) - Math.pow(p.getY(i), 2)) + 0.002);      // folgt dem kegeligen Ausleger
    m.geometry = g; m.position.set(c.x, c.y, 0); m.rotation.y = s > 0 ? 0 : PI; m.rotation.z = -s * Math.atan2(BOOM.b.y - BOOM.a.y, BOOM.a.x - BOOM.b.x) ; P_BOOM.g.add(m); });
  const dng = canvasTex(256, 72, (x, w, h) => { x.fillStyle = '#d6202a'; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(24, 0); x.lineTo(w, 0); x.lineTo(w, h); x.lineTo(24, h); x.fill(); x.fillStyle = '#fff'; x.font = '800 44px Arial'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText('DANGER', w / 2 + 10, h / 2 + 3); });
  const dg = (x, y, z, s) => { const m = decal(dng, 0.2, 0.056); m.position.copy(KV(x, y, z)); m.rotation.y = s > 0 ? 0 : PI; return m; };
  P_BOOM.g.add(dg(-4.95, 1.82, 0.107, 1), dg(-4.95, 1.82, -0.107, -1));
  /* Flossen: obere und untere mit gemeinsamer Wurzel; symmetrisches Profil */
  const foil = u => 0.6 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1036 * u * u * u * u);
  const pro = (le, te, y, thick) => { const r = [], n = 24; for (let i = 0; i < n; i++) { const a = i / n * TAU, u = (1 - Math.cos(a)) / 2; r.push([lerp(le, te, u), y, (a <= PI ? 1 : -1) * foil(u) * (le - te) * thick / 0.12]); } return r; };
  const FZ = 0.035, finR = (le, te, y, th) => pro(le, te, y, th).map(p => KV(p[0], p[1], p[2] + FZ));
  P_FIN.g.add(mesh(loft([finR(-6.29, -6.5, 2.965, 0.1), finR(-6.08, -6.45, 2.42, 0.1), finR(-5.9, -6.4, 1.88, 0.1)], { capA: true, capB: true }), MAT.body));
  P_FIN.g.add(mesh(loft([finR(-5.92, -6.4, 1.88, 0.1), finR(-6.06, -6.44, 1.52, 0.1), finR(-6.21, -6.5, 1.15, 0.1)], { capA: true, capB: true }), MAT.body));
  P_FIN.g.add(box(0.34, 0.008, 0.16, MAT.body, KX(-6.37), KY(1.145), FZ));                                      // Endplatte unten
  P_FIN.g.add(dg(-6.27, 1.5, FZ + 0.03, 1), dg(-6.27, 1.5, FZ - 0.03, -1));
  /* Höhenflosse: nur rechts, gleich hinter dem Heckgetriebe */
  const hz = [[0.03, -5.93, -6.42], [0.5, -5.98, -6.4], [0.86, -6.03, -6.39], [0.89, -6.06, -6.37]];
  P_STAB.g.add(mesh(loft(hz.map((q, i) => pro(q[1], q[2], 0, i === 3 ? 0.05 : 0.1).map(p => KV(p[0], 1.835 + p[2], q[0]))), { capA: true, capB: true }), MAT.body));
  P_STAB.g.add(box(0.36, 0.15, 0.006, MAT.body, KX(-6.21), KY(1.845), 0.89));
  /* Schutzbügel unter dem Heckrotor, rot-weiss, und der Sporn */
  const gp = rline([KV(-4.7, 1.69, -0.04), KV(-4.95, 1.33, -0.16), KV(-5.4, 1.15, -0.27), KV(-6.2, 1.185, -0.27), KV(-6.87, 1.21, -0.27)], 0.28, 10), path = mkPath(gp), q = V(0, 0, 0);
  const N = 30; for (let i = 0; i < N; i++) { const a = path.at(i / N, V(0, 0, 0)), b = path.at((i + 1) / N, V(0, 0, 0)), m = path.at((i + 0.5) / N, q.clone()); P_GUARD.g.add(mesh(sweep([a, m, b], 0.0095, 8), i % 2 ? MAT.white : MAT.red)); }
  P_GUARD.g.add(rod(KV(-6.3, 1.18, -0.27), KV(-6.3, 1.18, FZ), 0.008, MAT.dark, 8));
  P_GUARD.g.add(mesh(sweep(rline([KV(-6.3, 1.17, FZ), KV(-6.55, 1.0, FZ), KV(-6.7, 0.985, FZ)], 0.08, 6), 0.012, 8), MAT.dark));
})();

/* ---------- Kufenlandegestell ---------- */
const SK = { z: 1.055, y: 0.032, r: 0.03 };
const P_SKID = part('skids', 'gear'), P_STRUT = part('struts', 'gear');
(function () {
  [1, -1].forEach(s => {
    const z = s * SK.z, p = rline([KV(-0.98, -0.048, z), KV(1.5, -0.048, z), KV(1.78, 0.03, z), KV(1.93, 0.14, z)], 0.3, 8);
    P_SKID.g.add(mesh(sweep(p, SK.r, 14), MAT.black)); P_SKID.g.add(mesh(new T.SphereGeometry(SK.r, 12, 8), MAT.black, p[p.length - 1].x, p[p.length - 1].y, z));
    P_SKID.g.add(box(0.22, 0.012, 0.07, MAT.black, KX(-1.05), SK.y + 0.004, z));
    [[-0.45, 0.35], [0.75, 0.3]].forEach(q => P_SKID.g.add(box(q[1], 0.01, 0.05, MAT.steel, KX(q[0]), SK.y - 0.027, z)));                         // Schleifsohlen
    [-0.62, -0.42].forEach(x => { const t = mesh(new T.TorusGeometry(0.022, 0.006, 6, 14), MAT.steel, KX(x), SK.y + 0.045, z); P_SKID.g.add(t); });         // Ösen für die Transporträder
    [[-0.66, 0.53, -0.62], [0.84, 0.455, 0.88]].forEach(q => {
      const a = KV(q[0], q[1], s * 0.44), b = V(KX(q[2]), SK.y + 0.02, z);
      P_STRUT.g.add(rod(a, b, 0.024, MAT.dark, 14)); const f = faired(a.clone().lerp(b, 0.04), a.clone().lerp(b, 0.93), 0.155, 0.056, MAT.body); P_STRUT.g.add(f);
      P_STRUT.g.add(rod(b.clone().add(V(-0.05, -0.015, 0)), b.clone().add(V(0.05, -0.015, 0)), 0.036, MAT.dark, 14));
    });
  });
  [[-0.66, 0.53], [0.84, 0.455]].forEach(q => P_STRUT.g.add(rod(KV(q[0], q[1] + 0.015, -0.46), KV(q[0], q[1] + 0.015, 0.46), 0.03, MAT.dark, 16)));                       // Querrohre im Rumpf
})();
function faired(a, b, chord, thick, mat) {
  const d = b.clone().sub(a).normalize(), X = V(1, 0, 0), n = d.clone().cross(X).normalize(), ring = c => { const r = []; for (let i = 0; i < 18; i++) { const u = i / 18 * TAU, cu = Math.cos(u); r.push(c.clone().addScaledVector(X, (cu > 0 ? cu * 0.4 : cu * 0.6) * chord).addScaledVector(n, Math.sin(u) * thick / 2 * (cu < 0 ? 1 + cu * 0.45 : 1))); } return r; };
  return mesh(loft([ring(a), ring(b)], { capA: true, capB: true }), mat);
}

/* ---------- Kabine ---------- */
const P_FLOOR = part('floor', 'cabin'), P_SEAT = part('seats', 'cabin'), P_PANEL = part('panel', 'cabin'), P_FWALL = part('firewalls', 'airframe'), P_FRAME = part('frame', 'airframe');
const PANEL = { cv: document.createElement('canvas') }; PANEL.cv.width = 768; PANEL.cv.height = 896; PANEL.tex = new T.CanvasTexture(PANEL.cv); PANEL.tex.encoding = T.sRGBEncoding; PANEL.tex.anisotropy = 8;
(function () {
  const fw = 0.52, yF = 0.56;
  P_FLOOR.g.add(mesh(loft([2.12, 1.9, 1.6, 1.1, 0.6, 0.2].map(x => { const w = Math.min(fw, fusHalf(x, yF) - 0.02); return [KV(x, yF, w), KV(x, yF, -w), KV(x, yF - 0.02, -w), KV(x, yF - 0.02, w)]; }), { capA: true, capB: true }), MAT.floor));
  /* Vier Sitze auf Staukästen */
  const lea = M(0x3b2f2a, { roughness: 0.7 }), shell = M(0x23272d, { roughness: 0.85 });
  const cush = (x, y, z, w, h, d, rz, mat) => { const g = prismY(w, h, d, 0.045), m = mesh(g, mat || lea, KX(x), KY(y), z); m.rotation.z = rz || 0; P_SEAT.g.add(m); return m; };
  [1, -1].forEach(s => {
    const z = s * 0.29;
    P_SEAT.g.add(box(0.5, 0.26, 0.5, shell, KX(1.1), KY(0.70), z)); cush(1.12, 0.88, z, 0.5, 0.11, 0.48, 0.05); cush(0.86, 1.2, z, 0.1, 0.58, 0.46, 0.2); cush(0.775, 1.53, z, 0.09, 0.14, 0.24, 0.2);
    P_SEAT.g.add(box(0.46, 0.26, 0.52, shell, KX(0.42), KY(0.70), z)); cush(0.45, 0.88, z, 0.48, 0.11, 0.5, 0.05); cush(0.215, 1.18, z, 0.1, 0.54, 0.5, 0.12);
    /* Schultergurte */
    P_SEAT.g.add(mesh(sweep(rline([KV(0.80, 1.45, z + s * 0.12), KV(0.92, 1.36, z + s * 0.1), KV(1.0, 0.98, z - s * 0.12)], 0.05), 0.011, 5), MAT.black));
  });
  /* Instrumentenkonsole in der Mitte: Sockel, darüber der breite Kopf mit Blendschutz */
  const con = (x0, x1, y0, y1, w0, w1) => mesh(loft([[KV(x0, y0, w0), KV(x1, y0, w0), KV(x1, y0, -w0), KV(x0, y0, -w0)], [KV(x0 + 0.05, y1, w1), KV(x1 + 0.03, y1, w1), KV(x1 + 0.03, y1, -w1), KV(x0 + 0.05, y1, -w1)]], { capA: true, capB: true, solid: true }), MAT.panel);
  const flat = o => { o.material = o.material.clone(); o.material.flatShading = true; return o; };
  P_PANEL.g.add(flat(con(1.74, 2.12, 0.56, 0.98, 0.13, 0.15)));
  const hood = (z0, z1) => mesh(loft([[1.80, 1.30], [1.84, 1.335], [1.95, 1.305], [2.05, 1.235], [2.13, 1.14]].map(q => { const w = lerp(z0, z1, (q[0] - 1.8) / 0.33); return [KV(q[0], q[1], w), KV(q[0], q[1], -w), KV(q[0], 0.98, -w * 0.9), KV(q[0], 0.98, w * 0.9)]; }), { capA: true, capB: true }), MAT.black);
  P_PANEL.g.add(hood(0.235, 0.19));
  /* Anzeigefläche: oben der Kopf (Instrumente), unten der Sockel (Schalter), ein Bild für beide */
  const face = (y0, y1, x0, x1, w0, w1, v0, v1) => { const g = new T.BufferGeometry(); const P = [KV(x0, y0, -w0), KV(x0, y0, w0), KV(x1, y1, w1), KV(x1, y1, -w1)]; g.setAttribute('position', new T.Float32BufferAttribute(P.flatMap(p => [p.x, p.y, p.z]), 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0.5 - w0 / 0.47, v0, 0.5 + w0 / 0.47, v0, 0.5 + w1 / 0.47, v1, 0.5 - w1 / 0.47, v1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); const m = mesh(g, new T.MeshBasicMaterial({ map: PANEL.tex, side: T.DoubleSide, toneMapped: false })); m.userData.keep = true; return m; };
  P_PANEL.g.add(face(0.985, 1.295, 1.795, 1.795, 0.22, 0.232, 0.37, 1)); P_PANEL.g.add(face(0.62, 0.97, 1.735, 1.775, 0.128, 0.148, 0, 0.36));
  /* Kompass an der Mittelstrebe */
  P_PANEL.g.add(rod(KV(1.70, 1.605, 0), KV(1.70, 1.50, 0), 0.005, MAT.dark, 6)); P_PANEL.g.add(box(0.07, 0.06, 0.07, MAT.black, KX(1.70), KY(1.48), 0));
  /* Brandschotte: senkrecht hinter den Rücksitzen, waagrecht über dem Motor */
  const ss = M(0xb9bec4, { roughness: 0.32, metalness: 0.9, side: T.DoubleSide });
  P_FWALL.g.add(mesh(loft([fusRing(0.13, 0.97), fusRing(0.122, 0.97)], { capA: true, capB: true }), ss));
  P_FWALL.g.add(mesh(loft([0.12, -0.3, -0.7, -1.0].map(x => { const w = fusHalf(x, 1.2) * 0.95; return [KV(x, 1.2, w), KV(x, 1.2, -w), KV(x, 1.195, -w), KV(x, 1.195, w)]; }), { capA: true, capB: true }), ss));
  /* Fachwerk aus geschweissten Stahlrohren um Motor und Getriebe */
  const tb = M(0xd9dde2, { roughness: 0.45, metalness: 0.4 }), R = (a, b, r) => P_FRAME.g.add(rod(KV(a[0], a[1], a[2]), KV(b[0], b[1], b[2]), r || 0.013, tb, 8));
  [1, -1].forEach(s => {
    const a = [0.10, 0.56, s * 0.44], b = [0.10, 1.15, s * 0.44], c = [0.10, 1.6, s * 0.24], d = [-0.66, 0.565, s * 0.42], e = [-0.62, 1.16, s * 0.4], f = [-0.36, 1.56, s * 0.2], g = [-1.05, 1.32, s * 0.2], h = [-1.25, 0.72, s * 0.24];
    R(a, b); R(b, c); R(a, d); R(b, e); R(d, e); R(a, e); R(c, f); R(e, f); R(b, f); R(e, g); R(f, g); R(d, h); R(e, h); R(g, h);
  });
  R([0.10, 1.6, -0.24], [0.10, 1.6, 0.24]); R([-0.36, 1.56, -0.2], [-0.36, 1.56, 0.2]); R([-1.05, 1.32, -0.2], [-1.05, 1.32, 0.2]); R([-0.66, 0.565, -0.42], [-0.66, 0.565, 0.42]); R([0.10, 0.56, -0.44], [0.10, 0.56, 0.44]);
})();
/* Polster: Quader w × h × d mit runden Kanten */
function prismY(w, h, d, r) {
  const secs = [[-d / 2, 0.86], [-d / 2 + r * 0.5, 0.97], [-d / 2 + r, 1], [d / 2 - r, 1], [d / 2 - r * 0.5, 0.97], [d / 2, 0.86]];
  return loft(secs.map(q => { const o = [], hw = w / 2 * q[1], hh = h / 2 * q[1], rr = Math.min(r, hw, hh); [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach((c, k) => { for (let i = 0; i <= 4; i++) { const t = (k + i / 4) * PI / 2; o.push(V(c[0] * (hw - rr) + rr * Math.cos(t), c[1] * (hh - rr) + rr * Math.sin(t), q[0])); } }); return o; }), { capA: true, capB: true, solid: true });
}
