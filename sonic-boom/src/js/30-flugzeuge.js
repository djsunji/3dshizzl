// Flugzeuge: YF-102 und F-102A (Formen aus NACA RM SL54J25, Rumpf stufenlos dazwischen), X-59 (nach dem Vierseitenriss der NASA).
// Concorde, F/A-18C und 747-8 kommen aus dem Repo. Lokale Koordinaten: Nase nach +x, Masse in Metern, Mitte des Rumpfs bei x = 0.
const pwl = (P, x) => BM.lin(P, x);
// Tafel aus Stationen [Spannweite, Vorderkante s, Tiefe] mit Profil; f(s, z, y) → Punkt
function panel(st, tc, place, nU) {
  const nC = nU || 14, pos = [], idx = [], n = st.length, row = nC * 2 + 1; for (const q of st) for (let i = 0; i <= nC * 2; i++) { const a = i / (nC * 2) * TAU, u = (1 + Math.cos(a)) / 2, y = Math.sign(Math.sin(a)) * BM.thick(clamp(u, 0, 1)) / 0.04 * tc * q[2] / 2; pos.push(...place(q[1] + u * q[2], q[0], Math.abs(y) < 1e-6 ? 0 : y)); }
  for (let j = 0; j + 1 < n; j++) for (let i = 0; i < row - 1; i++) { const a = j * row + i, b = a + 1, c = a + row, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const both = (st, tc, y0, mat, par, L2, nU) => [1, -1].map(sd => { const m = mesh(panel(st, tc, (s, z, y) => [L2 - s, y0 + y, sd * z], nU), mat, par); m.castShadow = true; return m; });
const subdiv = (st, n) => { const o = []; for (let i = 0; i + 1 < st.length; i++) for (let k = 0; k < n; k++) o.push(st[i].map((v, j) => lerp(v, st[i + 1][j], k / n))); o.push(st[st.length - 1]); return o; };
// Körper aus Schnitten: sec(s) → { t, b, w } (oben, unten, halbe Breite), Superellipse mit Exponent e
const SE = 2.3, SEK = 0.827, secPt = (q, a, e) => { const c = Math.cos(a), s = Math.sin(a), p = 2 / (e || SE), ym = (q.t + q.b) / 2, h = (q.t - q.b) / 2; return [ym + Math.sign(c) * Math.pow(Math.abs(c), p) * h, Math.sign(s) * Math.pow(Math.abs(s), p) * q.w]; };
function loft(S1, sec, L2, e) {
  const NR = 56, pos = [], uv = [], idx = [], n = S1.length, L = S1[n - 1] - S1[0]; S1.forEach((s, j) => { const q = sec(s); for (let i = 0; i <= NR; i++) { const [y, z] = secPt(q, i / NR * TAU, e); pos.push(L2 - s, y, z); uv.push((s - S1[0]) / L, i / NR); } if (j) for (let i = 0; i < NR; i++) { const a = (j - 1) * (NR + 1) + i, b = a + 1, c = a + NR + 1, d = c + 1; idx.push(a, b, c, b, d, c); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal; for (let j = 0; j < n; j++) { const a = j * (NR + 1), b = a + NR; const v = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } return g;
}

/* ---------- YF-102 und F-102A ---------- */
const IN = BM.IN, scI = P => P.map(p => [p[0] * IN, p[1] * IN]);
const P102 = [
  { t: scI([[1.8, -5.3], [3.2, -3.9], [6, -2.6], [12.6, -0.3], [21.5, 1.4], [30, 3.3], [38, 5.2], [47, 6.4], [56, 6.8], [80, 6.8], [119, 6.9], [125.2, 6.6]]), b: scI([[1.8, -5.3], [3.2, -6.1], [5, -6.6], [8.6, -7.1], [21.5, -8.4], [32, -8.7], [93, -8.7], [106, -7.6], [119, -5.5], [125.2, -4.2]]), in: 27 * IN, fin: 82.4 * IN, cp: [[21.5, 0], [31, 4.0], [37, 2.9], [56, 0]] },
  { t: scI([[1.8, -5.3], [3.2, -4.2], [10.2, -2.0], [21, 1.6], [30, 3.8], [40, 5.8], [56, 6.9], [80, 6.9], [134, 6.9], [139.7, 6.7]]), b: scI([[1.8, -5.3], [3.2, -6.0], [10.2, -7.5], [22.8, -8.4], [34, -8.7], [76, -8.4], [98, -7.0], [118, -4.8], [139.7, -2.3]]), in: 26 * IN, fin: 96.8 * IN, cp: [[21, 0], [30, 3.6], [38, 1.9], [56, 0]] },
];
// Rumpfschnitt an der Stelle s: Höhe aus dem Seitenriss, Breite aus der gemessenen Fläche. Am Einlauf springt die Breite.
function sec102(w, s) {
  const L = BM.len102(w), t = lerp(pwl(P102[0].t, s), pwl(P102[1].t, s), w), b = lerp(pwl(P102[0].b, s), pwl(P102[1].b, s), w), si = lerp(P102[0].in, P102[1].in, w), A = q => BM.area(w, q / L).body, e = 0.10; let ar = s < si ? A(Math.min(s, si - 0.24)) : s < si + e ? lerp(A(si - 0.24), A(si + 0.75), (s - si) / e) : A(Math.max(s, si + 0.75));
  const h = Math.max(0.02, t - b); return { t, b, w: Math.max(0.008, ar / (SEK * h) / 2) };
}
const skin102 = (() => { const c = canvasTex(2048, 1024), g = c.g, W = 2048, H = 1024; return { c, draw(w) {
  const L = BM.len102(w) - 1.8 * IN, u = s => (s - 1.8 * IN) / L * W; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#c3c8ce'; g.fillRect(0, 0, W, H); const r0 = seed; seed = 11;
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '96,106,120'},${0.05 + rnd() * 0.10})`; g.fillRect(rnd() * W, Math.floor(rnd() * 16) * 64, 60 + rnd() * 180, 64); } seed = r0;
  g.strokeStyle = 'rgba(52,60,72,.55)'; g.lineWidth = 2; for (let i = 1; i < 19; i++) { g.beginPath(); g.moveTo(i * W / 19, 0); g.lineTo(i * W / 19, H); g.stroke(); } for (const v of [0.10, 0.19, 0.32, 0.41]) for (const q of [v, 1 - v]) { g.beginPath(); g.moveTo(u(26 * IN), q * H); g.lineTo(W, q * H); g.stroke(); }
  g.fillStyle = '#1b1e23'; g.fillRect(0, 0, u(10 * IN), H); g.fillRect(0, 0, u(22 * IN), H * 0.09); g.fillRect(0, H * 0.91, u(22 * IN), H * 0.09);                       // Radarnase und Blendschutz
  const side = (v, sg) => { g.save(); g.translate(u(lerp(52, 56, w) * IN), v * H); g.scale(sg, sg); g.fillStyle = '#1a2c5b'; g.font = '700 44px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('U.S. AIR FORCE', 0, 0); const x = sg * 330, R = 34; g.translate(x, 0); g.fillStyle = '#1a2c5b'; g.fillRect(-R * 2.1, -R * 0.5, R * 4.2, R); g.fillStyle = '#fff'; g.fillRect(-R * 1.95, -R * 0.33, R * 3.9, R * 0.66); g.fillStyle = '#b3222c'; g.fillRect(-R * 1.95, -R * 0.09, R * 3.9, R * 0.18); g.fillStyle = '#1a2c5b'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - Math.PI / 2, q = i % 2 ? R * 0.37 : R * 0.95; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.restore(); };
  side(0.21, 1); side(0.79, -1); c.t.needsUpdate = true; } }; })();
const M102 = { skin: new T.MeshStandardMaterial({ map: skin102.c.t, roughness: 0.36, metalness: 0.62, side: T.DoubleSide }), wing: mStd('#bcc2c9', { roughness: 0.38, metalness: 0.6, side: T.DoubleSide }), dark: mStd('#0f1216', { roughness: 0.8, metalness: 0.1, side: T.DoubleSide }), noz: mStd('#5b544d', { roughness: 0.45, metalness: 0.8, side: T.DoubleSide }), glass: mStd('#16283a', { roughness: 0.08, metalness: 0.35, side: T.DoubleSide }), line: new T.MeshBasicMaterial({ color: lin('#3c444f') }), lip: mStd('#d9dde2', { roughness: 0.3, metalness: 0.7, side: T.DoubleSide }) };
// eigene Aussenhaut je Flugzeug, damit zwei nebeneinander stehen können
function make102(w0) {
  const g = group(null), sk = w0 === undefined ? skin102 : null, inner = group(g); let key = null; const F = { g, w: 0, get L() { return BM.len102(F.w); }, set(w) { if (w === key) return; key = w; F.w = w; build(w); } };
  let mat = M102.skin; if (!sk) { mat = M102.skin.clone(); skin102.draw(w0); const c = canvasTex(2048, 1024); c.g.drawImage(skin102.c.c, 0, 0); mat.map = c.t; c.t.needsUpdate = true; }
  function build(w) {
    while (inner.children.length) { const c = inner.children[0]; inner.remove(c); c.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } if (sk) skin102.draw(w);
    const L = BM.len102(w), L2 = L / 2, si = lerp(P102[0].in, P102[1].in, w), S1 = [], s0 = 1.8 * IN; for (let i = 0; i <= 22; i++) S1.push(s0 + (si - s0) * Math.pow(i / 22, 1.5)); S1.push(si + 0.05, si + 0.10); for (let i = 1; i <= 70; i++) S1.push(si + 0.1 + (L - si - 0.1) * i / 70);
    const add = (geo, m) => { const q = mesh(geo, m, inner); q.castShadow = true; return q; }; add(loft(S1, s => sec102(w, s), L2), mat);
    { const q = sec102(w, L), y = (q.t + q.b) / 2, r = Math.min((q.t - q.b) / 2, q.w * 1.05); add(new T.CylinderGeometry(r * 0.99, r * 0.86, 0.5, 36, 1, true).rotateZ(Math.PI / 2).translate(-L2 - 0.2, y, 0), M102.noz); add(new T.CircleGeometry(r * 0.88, 36).rotateY(-Math.PI / 2).translate(-L2 - 0.02, y, 0), M102.dark); }
    { // Einläufe: dunkle Öffnung und Lippe
      const a = sec102(w, si - 0.02).w, b = sec102(w, si + 0.12).w; for (const sd of [1, -1]) { const y0 = -0.4 * IN, y1 = -6.4 * IN, sh = new T.Shape(), z0 = a + 0.05, z1 = b + 0.015, r = (z1 - z0) * 0.9; sh.moveTo(z0, y0); sh.lineTo(z1 - r, y0); sh.quadraticCurveTo(z1, y0, z1, y0 - r); sh.lineTo(z1, y1 + r); sh.quadraticCurveTo(z1, y1, z1 - r, y1); sh.lineTo(z0, y1); sh.closePath(); const pt = sh.getPoints(8), sg = new T.ShapeGeometry(sh, 8), R1 = g1 => { const p = g1.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getX(i), y = p.getY(i); p.setXYZ(i, L2 - si + 0.06 + (y - y1) * 0.09, y, sd * z); } g1.computeVertexNormals(); return g1; }; add(R1(sg), M102.dark); const cu = new T.CatmullRomCurve3(pt.concat(pt[0]).map(p => V(L2 - si + 0.075 + (p.y - y1) * 0.09, p.y, sd * p.x)), false, 'catmullrom', 0.01); add(new T.TubeGeometry(cu, 60, 0.022, 6), M102.lip); } }
    { // Kabinenhaube: vorn Glas, hinten Verkleidung
      const c = P102.map(p => p.cp), at = s => lerp(pwl(scI(c[0]), s), pwl(scI(c[1]), s), w), a0 = lerp(c[0][0][0], c[1][0][0], w) * IN, a1 = 56 * IN, gl = 42 * IN, cs = s => { const q = sec102(w, Math.min(s, si - 0.02)), qq = sec102(w, s), u = (s - a0) / (a1 - a0), wd = 0.40 * Math.pow(Math.sin(Math.PI * clamp(u, 0, 1) ** 0.62), 0.75) + 0.01; void q; return { t: qq.t + at(s) + 0.012, b: qq.t - 0.22 - 0.10 * Math.sin(Math.PI * u), w: wd }; }, ln = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
      add(loft(ln(a0, gl, 16), cs, L2, 2.0), M102.glass); add(loft(ln(gl, a1, 12), cs, L2, 2.0), M102.wing); for (const s of [27.5, 33.5, 38, 42]) { const q = cs(s * IN), P = []; for (let i = 0; i <= 24; i++) { const [y, z] = secPt(q, (i / 24 - 0.5) * 2.6, 2.0); P.push(V(L2 - s * IN, y + 0.004, z)); } add(new T.TubeGeometry(new T.CatmullRomCurve3(P), 30, 0.018, 5), M102.wing); } }
    { // Flügel, Zaun, Ruderkante
      const G = BM.WG(w), y0 = -3.2 * IN, st = []; for (let i = 0; i <= 16; i++) { const s = lerp(0.35, G.h, i / 16), k = BM.chord(G, s) || [G.x0 + s * G.le, 0.02]; st.push([s, k[0], Math.max(0.02, k[1])]); } both(st, 0.04, y0, M102.wing, inner, L2, 18);
      for (const sd of [1, -1]) { const s = G.h * 0.67, k = BM.chord(G, s), sh = new T.Shape(); sh.moveTo(k[0], y0); sh.quadraticCurveTo(k[0] + 0.1, y0 + 0.17, k[0] + k[1] * 0.4, y0 + 0.16); sh.lineTo(k[0] + k[1] * 0.75, y0 + 0.05); sh.lineTo(k[0] + k[1] * 0.75, y0); sh.closePath(); const f = add(new T.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }), M102.wing); f.scale.x = -1; f.position.set(L2, 0, sd * s); f.material = M102.wing; const hx = G.x0 + 75.1 * IN, l = 0.9 + 0.1, z0 = 6.9 * IN, z1 = 37.5 * IN, b = add(new T.BoxGeometry(0.022, 0.012, z1 - z0), M102.line); b.position.set(L2 - hx, y0 + 0.075, sd * (z0 + z1) / 2); void l; } }
    { // Seitenleitwerk
      const s0 = lerp(P102[0].fin, P102[1].fin, w), yb = 6.4 * IN, h = 20.8 * IN, cr = 37.8 * IN, st = []; for (let i = 0; i <= 14; i++) { const z = h * i / 14, l = s0 + z * Math.tan(60 * DEG), t = s0 + cr - z * Math.tan(5 * DEG); st.push([z, Math.min(l, t - 0.03), Math.max(0.03, t - l)]); } add(panel(st, 0.045, (s, z, y) => [L2 - s, yb + z, y], 14), M102.wing); const b = add(new T.BoxGeometry(0.02, h * 0.62, 0.10), M102.line); b.position.set(L2 - s0 - cr * 0.93, yb + h * 0.36, 0); }
    { const n = 1.8 * IN, pb = add(new T.CylinderGeometry(0.016, 0.034, 1.7, 10).rotateZ(-Math.PI / 2), M102.wing); pb.position.set(L2 - n + 0.8, -5.3 * IN, 0); }
  }
  if (w0 !== undefined) F.set(w0); return F;
}

/* ---------- X-59: Umrisse aus dem Vierseitenriss der NASA (Konfiguration C612) ---------- */
function makeX59() {
  const g = group(null), L = 30.35, L2 = L / 2, X = { t: [[0, -0.5], [0.6, -0.41], [4.5, -0.11], [8.9, 0.22], [11.1, 0.48], [12.9, 0.76], [14, 0.90], [16.2, 0.90], [17, 0.68], [18.8, 0.42], [22.8, 0.24], [26.5, 0.17], [28, 0.1], [30.2, -0.05]], b: [[0, -0.55], [0.6, -0.61], [4.5, -0.70], [8.9, -0.79], [12.9, -0.84], [18.8, -0.76], [22.8, -0.66], [26.5, -0.62], [28, -0.6], [30.2, -0.12]], w: [[0, 0.03], [0.6, 0.25], [4.5, 0.37], [8.9, 0.47], [11.1, 0.5], [14, 0.56], [18.8, 0.64], [22.8, 0.64], [26.5, 0.56], [28, 0.45], [30.2, 0.12]] }, sec = s => ({ t: pwl(X.t, s), b: pwl(X.b, s), w: pwl(X.w, s) }), S1 = Array.from({ length: 81 }, (_, i) => 30.2 * i / 80);
  const vc = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.05, side: T.DoubleSide }), wh = mStd('#eef1f4', { roughness: 0.34, side: T.DoubleSide }), red = mStd('#c8202c', { roughness: 0.4 }), dk = mStd('#14171c', { roughness: 0.6, side: T.DoubleSide }), gl = mStd('#152536', { roughness: 0.08, metalness: 0.4, side: T.DoubleSide }), nz = mStd('#4d4740', { roughness: 0.45, metalness: 0.8, side: T.DoubleSide });
  const geo = loft(S1, sec, L2, 2.0), p = geo.attributes.position, col = new Float32Array(p.count * 3), cw = lin('#eef1f4'), cb = lin('#23479e'); for (let i = 0; i < p.count; i++) { const s = L2 - p.getX(i), q = sec(s), c = p.getY(i) < lerp(q.b, q.t, s < 13 ? 0.52 : 0.34) && s < 28.5 ? cb : cw; c.toArray(col, i * 3); } geo.setAttribute('color', new T.BufferAttribute(col, 3)); mesh(geo, vc, g).castShadow = true;
  const nac = s => { const u = (s - 22.7) / 6.2; return { t: lerp(1.14, 0.96, u), b: lerp(0.12, 0.16, u), w: lerp(0.56, 0.40, u) }; }; mesh(loft([22.7, 22.9, 24, 25.5, 27, 28, 28.9], nac, L2, 2.1), wh, g); { const q = nac(22.75), sh = new T.Shape(); for (let i = 0; i <= 40; i++) { const [y, z] = secPt({ t: q.t - 0.05, b: q.b + 0.1, w: q.w - 0.05 }, i / 40 * TAU, 2.1); i ? sh.lineTo(z, y) : sh.moveTo(z, y); } const f = mesh(new T.ShapeGeometry(sh), dk, g, [L2 - 22.78, 0, 0]); f.rotation.y = Math.PI / 2; } mesh(new T.CylinderGeometry(0.40, 0.31, 0.75, 32, 1, true).rotateZ(Math.PI / 2 * 1), nz, g, [L2 - 29.2, 0.56, 0]); mesh(new T.CircleGeometry(0.33, 32).rotateY(-Math.PI / 2), dk, g, [L2 - 29.0, 0.56, 0]);
  const W1 = subdiv([[0.45, 14.2, 11.2], [0.62, 14.75, 10.75], [1.93, 19.6, 6.35], [4.29, 26.3, 0.42], [4.5, 26.62, 0.12]], 6); both(W1, 0.032, 0.12, wh, g, L2, 14);
  both(subdiv([[0.62, 14.55, 0.36], [1.93, 19.42, 0.34], [4.29, 26.12, 0.26], [4.5, 26.5, 0.1]], 6), 0.22, 0.12, red, g, L2, 8);
  both([[0.35, 11.35, 1.75], [1.23, 12.9, 0.5]], 0.035, 0.28, wh, g, L2); both([[0.3, 26.2, 3.8], [2.15, 29.75, 0.45]], 0.035, -0.12, wh, g, L2);
  mesh(panel([[0, 25.4, 3.85], [1.72, 28.3, 1.35]], 0.05, (s, z, y) => [L2 - s, 1.08 + z, y]), wh, g); both([[0, 27.9, 1.8], [0.62, 28.95, 0.55]], 0.04, 2.83, wh, g, L2);
  { const cs = s => { const q = sec(s); return { t: q.t + 0.035, b: q.t - 0.32, w: 0.42 * Math.sin(Math.PI * clamp((s - 13.6) / 3.2, 0.03, 0.97)) ** 0.5 }; }; mesh(loft(Array.from({ length: 13 }, (_, i) => 13.7 + i * 0.22), cs, L2, 2.2), gl, g); for (const s of [14.35, 15.3]) { const P = []; const q = cs(s); for (let i = 0; i <= 20; i++) { const [y, z] = secPt(q, (i / 20 - 0.5) * 2.8, 2.2); P.push(V(L2 - s, y + 0.004, z)); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 24, 0.025, 5), wh, g); } }
  { const c = canvasTex(512, 96), q = c.g; q.fillStyle = '#23479e'; q.font = '800 78px "Barlow Condensed", sans-serif'; q.textAlign = 'center'; q.fillText('X-59', 256, 76); for (const sd of [1, -1]) { const m = mesh(new T.PlaneGeometry(2.1, 0.4), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false }), g, [L2 - 24.6, 0.72, sd * 0.62]); m.rotation.y = sd > 0 ? 0 : Math.PI; } }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}

/* ---------- alle Muster, je beim ersten Gebrauch gebaut: Rumpfmitte im Ursprung ---------- */
const calm = (r, k) => r.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= k || 0.85; } });
const HANGAR = {}, MAKE = {
  conc() { const A = window.makeConcorde(T, renderer, { low: LOW }), g = group(null); A.poseGear(0); A.ROOT.position.set(-2.17, -5.0, 0); A.ROOT.traverse(o => { if (o.isMesh && o.material.color && ['ff1a11', 'ffa431'].includes(o.material.color.getHexString())) o.visible = false; }); g.add(A.ROOT); return g; },
  fa18() { const H = window.makeFA18C(T, { low: LOW }), g = group(null); H.ROOT.position.set(-1.08, -2.0, 0); H.gear(0); H.surfaces({ lef: 0, tef: 0 }); g.add(H.ROOT); return g; },
  x59: makeX59,
  b748() { const A = window.makeB7478(T, renderer, {}), g = group(null); A.ROOT.traverse(o => { if (o.isSprite) o.visible = false; }); if (A.comps) for (const c of A.comps) if (c.vis === false) c.g.visible = false; A.ROOT.position.set(38.2, 0, 0); g.add(A.ROOT); return g; },
};
const craft = id => { if (!HANGAR[id]) { try { HANGAR[id] = MAKE[id](); } catch (e) { console.error(id, e); fail('The aircraft could not be built.'); throw e; } calm(HANGAR[id]); } return HANGAR[id]; };
