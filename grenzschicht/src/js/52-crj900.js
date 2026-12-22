// Bombardier CRJ900 für das T-Leitwerk, in Metern: x = Station ab der Radomspitze nach hinten, y ab der Rumpfmitte nach oben, z nach links.
// Masse aus dem Airport Planning Manual CSP C-020: Länge 36,24 m, Rumpf 33,50 × 2,69 m, Spannweite 24,85 m, Flügel 71 m², Höhenleitwerk
// 8,54 m und 15,9 m², Türen und Notausstiege an ihren Stationen. Tiefen, Pfeilung und Triebwerkslage sind dazu passend geschätzt.
const CRJ = {
  le: s => s < 1.35 ? 16.05 + 0.40 * s : 16.59 + 0.577 * (s - 1.35),
  te: s => s < 4.1 ? 21.75 + 0.05 * s : 21.955 + 0.294 * (s - 4.1),
  y: s => -0.98 + 0.055 * s, semi: 11.75,
  hle: s => 32.35 + 0.62 * s, hch: s => 2.45 - 0.275 * s, hy: 4.62, hsemi: 4.27,
};
CRJ.ch = s => CRJ.te(s) - CRJ.le(s);
// Monotone kubische Kurve durch Stützpunkte [x, y]
function curve(P) {
  const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return x => { let i = 0; while (i < n - 2 && x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = clamp((x - P[i][0]) / h, 0, 1), a = t * t, b = a * t; return (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * m[i + 1]; };
}
function makeCRJ900() {
  const root = new T.Group(), L = 33.5, R = 1.345, low = matchMedia('(pointer: coarse)').matches;
  const std = (c, r, m, o) => new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c), roughness: r, metalness: m, side: T.DoubleSide }, o));
  const white = std('#d9dee5', 0.36, 0.1), navy = std('#0b2350', 0.35, 0.2), alu = std('#c3c9d0', 0.28, 0.75), dark = std('#1b2430', 0.6, 0.3), hot = std('#7d766f', 0.35, 0.8), grey = std('#cfd5dc', 0.35, 0.2);
  /* ---------- Rumpf ---------- */
  const top = curve([[0, -0.42], [0.12, -0.20], [0.5, 0.02], [1.0, 0.20], [1.65, 0.40], [2.2, 0.76], [2.75, 1.07], [3.4, 1.24], [4.6, R], [25, R], [28, 1.33], [31, 1.22], [33.5, 0.98]]), bot = curve([[0, -0.42], [0.12, -0.63], [0.5, -0.84], [1.0, -1.0], [2, -1.18], [3.2, -1.30], [4.6, -R], [23.5, -R], [25.5, -1.22], [28, -0.74], [31, 0.06], [33.5, 0.66]]), wid = curve([[0, 0], [0.12, 0.24], [0.5, 0.52], [1.0, 0.77], [2, 1.07], [3.2, 1.27], [4.6, R], [24.5, R], [27, 1.22], [30, 0.80], [32, 0.44], [33.5, 0.17]]);
  const skin = (x, a, off) => { const t = top(x), b = bot(x), y = (t + b) / 2, h = (t - b) / 2 + (off || 0), w = wid(x) + (off || 0); return [x, y + h * Math.cos(a), w * Math.sin(a)]; };
  { const NU = 150, NA = 72, pos = [], uv = [], idx = [];
    for (let i = 0; i <= NU; i++) { const u = i / NU, x = L * (u < 0.3 ? 0.14 * Math.pow(u / 0.3, 1.8) : 0.14 + 0.86 * (u - 0.3) / 0.7); for (let k = 0; k <= NA; k++) { pos.push(...skin(x, k / NA * TAU)); uv.push(x / L, k / NA); } }
    for (let i = 0; i < NU; i++) for (let k = 0; k < NA; k++) { const a = i * (NA + 1) + k, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    // Bemalung: waagrecht die Station, senkrecht der Winkel von oben (z nach links zuerst)
    const W = low ? 2048 : 4096, H = W / 4, X = canvasTex(W, H), q = X.g, px = x => x / L * W, py = d => d / 360 * H, both = f => { for (const s of [0, 1]) { q.save(); if (s) { q.translate(0, H); q.scale(1, -1); } f(s); q.restore(); } }, poly = p => { q.beginPath(); p.forEach(([x, d], i) => i ? q.lineTo(px(x), py(d)) : q.moveTo(px(x), py(d))); q.closePath(); };
    q.fillStyle = '#f1f4f8'; q.fillRect(0, 0, W, H); q.fillStyle = '#c9d3df'; q.fillRect(0, py(128), W, py(104));
    both(() => { q.fillStyle = '#1a6fd0'; q.beginPath(); q.moveTo(px(24.2), 0); q.bezierCurveTo(px(26.2), py(50), px(27.6), py(100), px(28.4), py(180)); q.lineTo(px(33.5), py(180)); q.lineTo(px(33.5), 0); q.fill(); q.fillStyle = '#0b2350'; q.beginPath(); q.moveTo(px(24.8), 0); q.bezierCurveTo(px(26.8), py(50), px(28.2), py(100), px(29), py(180)); q.lineTo(px(33.5), py(180)); q.lineTo(px(33.5), 0); q.fill(); });
    // Hautstösse
    q.strokeStyle = 'rgba(80,95,115,.20)'; q.lineWidth = W / 4096 * 1.6; for (let x = 3.6; x < 27; x += 2.35) { q.beginPath(); q.moveTo(px(x), 0); q.lineTo(px(x), H); q.stroke(); } for (const d of [30, 118, 242, 330]) { q.beginPath(); q.moveTo(px(3.6), py(d)); q.lineTo(px(25), py(d)); q.stroke(); }
    // Cockpitscheiben, Kabinenfenster (Teilung 0,79 m), Türen und Notausstiege
    both(() => { const gl = p => { poly(p); q.fillStyle = '#10192a'; q.fill(); q.strokeStyle = '#59677a'; q.lineWidth = W / 4096 * 4; q.stroke(); };
      gl([[1.72, 3], [2.66, 3], [2.80, 38], [1.98, 52]]); gl([[2.05, 55], [2.86, 41], [3.22, 50], [3.18, 74], [2.42, 80]]);
      q.fillStyle = '#17243a'; for (let x = 5.75; x < 24.4; x += 0.79) { q.beginPath(); q.ellipse(px(x), py(69), px(0.135), py(8.2), 0, 0, TAU); q.fill(); }
      q.strokeStyle = 'rgba(60,75,96,.75)'; q.lineWidth = W / 4096 * 3; const box = (x, w, a, b) => { q.beginPath(); q.rect(px(x), py(a), px(w), py(b - a)); q.stroke(); }; box(16.7, 0.52, 50, 92); box(17.74, 0.52, 50, 92); });
    q.strokeStyle = 'rgba(60,75,96,.85)'; q.lineWidth = W / 4096 * 3.4; for (const [x, w, a, b] of [[3.78, 0.88, 42, 117], [9.1, 0.95, 98, 137], [11.95, 0.95, 98, 137], [25.1, 1.05, 72, 112], [4.17, 0.6, 360 - 104, 360 - 50]]) { q.beginPath(); q.rect(px(x), py(a), px(w), py(b - a)); q.stroke(); }
    const txt = (d, fl) => { q.save(); q.translate(px(9.3), py(d)); q.scale(fl ? W / 4096 : -W / 4096, (fl ? -1 : 1) * H / 1024 * 0.96); q.fillStyle = '#0b2350'; q.font = `800 122px Montserrat, ${FONT}`; q.textBaseline = 'middle'; const w1 = q.measureText('ATPL').width, w2 = q.measureText('Ready').width; q.fillText('ATPL', -(w1 + w2) / 2, 0); q.fillStyle = '#1a6fd0'; q.fillText('Ready', (w1 - w2) / 2, 0); q.restore(); }; txt(41, false); txt(360 - 41, true);
    X.t.anisotropy = 8; X.t.needsUpdate = true; mesh(g, std('#dde2e8', 0.32, 0.1, { map: X.t }), root); }
  mesh(new T.CylinderGeometry(0.13, 0.17, 0.35, 24, 1, true), hot, root, [33.6, 0.82, 0], [0, 0, -Math.PI / 2]);
  // Flügel-Rumpf-Verkleidung
  { const pos = [], idx = [], NU = 40, NA = 28; for (let i = 0; i <= NU; i++) { const u = i / NU, x = 14.6 + 9.2 * u, k = Math.pow(Math.sin(Math.PI * u), 0.55); for (let j = 0; j <= NA; j++) { const a = lerp(98, 262, j / NA) * DEG, p = skin(x, a, 0.30 * k * Math.sin((j / NA) * Math.PI) - 0.03); pos.push(...p); } } for (let i = 0; i < NU; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); mesh(g, grey, root); }
  /* ---------- Flügel mit Winglets, Klappenspalten und Klappenträgern ---------- */
  const wing = [], wm = std('#b9c1ca', 0.42, 0.2), slat = std('#c3c9d0', 0.28, 0.6);
  const sta = [0.6, 1.35, 2.2, 3.2, 4.1, 5.5, 7, 8.5, 10, 11.1, CRJ.semi], tk = s => lerp(0.92, 0.68, s / CRJ.semi), sec = (sd, s) => [sd * s, CRJ.le(s), CRJ.y(s), CRJ.ch(s), tk(s)];
  for (const sd of [1, -1]) {
    wing.push(foilSolid(sta.map(s => sec(sd, s)), 'round', wm, root, false, 0.10, 1), foilSolid(sta.slice(1).map(s => sec(sd, s)), 'round', slat, root, false, 0, 0.097), foilSolid([0.6, 1.35].map(s => sec(sd, s)), 'round', wm, root, false, 0, 0.1));
    // Winglet: Bogen aus dem Flügel, dann gerade nach oben und aussen
    { const c0 = CRJ.ch(CRJ.semi), x0 = CRJ.le(CRJ.semi), y0 = CRJ.y(CRJ.semi), S = [...Array(13)].map((_, i) => { const u = i / 12, a = lerp(3, 74, Math.min(1, u / 0.35)) * DEG; return { u, a, c: lerp(c0, 0.42, Math.pow(u, 0.8)), x: x0 + 1.35 * Math.pow(u, 1.15) }; }); let y = y0, z = CRJ.semi; const pos = [], idx = [], n = 20, m = 2 * n + 1;
      S.forEach((p, i) => { if (i) { const d = 1.42 / 12; y += d * Math.sin(p.a); z += d * Math.cos(p.a); } for (let k = 0; k < m; k++) { const f = 0.5 + 0.5 * Math.cos(k / (2 * n) * TAU), w = BL.surf('round', f, k <= n ? 1 : 0), h = w[1] * p.c * lerp(tk(CRJ.semi), 0.6, p.u); pos.push(p.x + w[0] * p.c, y + h * Math.cos(p.a), sd * (z - h * Math.sin(p.a))); } });
      for (let i = 0; i < 12; i++) for (let k = 0; k < m - 1; k++) { const a = i * m + k; idx.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); } for (let k = 1; k < m - 2; k++) idx.push(12 * m, 12 * m + k, 12 * m + k + 1);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); mesh(g, navy, root); }
    const up = (s, f, o) => { const w = BL.surf('round', f, 1); return V(CRJ.le(s) + w[0] * CRJ.ch(s), CRJ.y(s) + w[1] * CRJ.ch(s) * tk(s) + (o || 0.012), sd * s); }, li = tubes(1.4), lines = [], ln = (s0, f0, s1, f1) => lines.push({ p: [...Array(14)].map((_, i) => up(lerp(s0, s1, i / 13), lerp(f0, f1, i / 13))), c: '#4a5667', a: 0.8 });
    ln(1.5, 0.74, 4.1, 0.70); ln(4.1, 0.70, 8.3, 0.72); ln(8.45, 0.74, 11.3, 0.74); for (const s of [1.5, 4.1, 8.3, 8.45, 11.3]) ln(s, 0.73, s, 0.995); ln(1.6, 0.60, 4.0, 0.56); ln(4.2, 0.57, 8.1, 0.60); for (const s of [1.6, 2.8, 4.0, 4.2, 5.6, 6.9, 8.1]) ln(s, 0.585, s, 0.715);
    tubeGeo(lines, li.geometry); root.add(li);
    for (const [s, l] of [[2.7, 2.1], [5.3, 1.7], [7.7, 1.4]]) { const m = mesh(new T.SphereGeometry(1, 20, 14), grey, root, [CRJ.te(s) - l * 0.12, CRJ.y(s) - 0.14, sd * s], [0, 0, -0.06]); m.scale.set(l / 2, 0.15, 0.13); }
    mesh(new T.SphereGeometry(0.07, 12, 8), new T.MeshBasicMaterial({ color: sd > 0 ? 0xff3030 : 0x25e07a }), root, [CRJ.le(11.7) + 0.02, CRJ.y(11.7), sd * 11.72]);
    /* ---------- Triebwerk CF34 am Heck, Pylon ---------- */
    const e = group(root, [24.15, 0.62, sd * 2.42]), lat = (p, m, r) => mesh(new T.LatheGeometry(p.map(a => new T.Vector2(...a)), r || 56), m, e, null, [0, 0, -Math.PI / 2]);
    lat([[0.59, 0.55], [0.585, 0.2], [0.60, 0.05], [0.635, 0.0], [0.675, 0.03], [0.705, 0.14]], alu); lat([[0.705, 0.14], [0.745, 0.5], [0.765, 1.0], [0.755, 1.6], [0.70, 2.2], [0.615, 2.75], [0.60, 2.75], [0.62, 2.2]], white); lat([[0.42, 2.3], [0.44, 2.7], [0.38, 3.15], [0.33, 3.45], [0.31, 3.45], [0.31, 2.6]], hot); lat([[0.0, 3.85], [0.09, 3.6], [0.2, 3.2], [0.24, 2.8]], hot, 32); lat([[0.7672, 1.42], [0.7668, 1.46]], dark);
    mesh(new T.RingGeometry(0.40, 0.61, 56), dark, e, [2.45, 0, 0], [0, Math.PI / 2, 0]); mesh(new T.CircleGeometry(0.59, 48), dark, e, [0.72, 0, 0], [0, -Math.PI / 2, 0]);
    const fan = group(e, [0.55, 0, 0]); { const pos = [], idx = []; for (let b = 0; b < 28; b++) for (let i = 0; i <= 6; i++) { const u = i / 6, r = lerp(0.17, 0.58, u), w = lerp(0.05, 0.085, u), tw = lerp(0.35, 1.05, u), a = b / 28 * TAU; for (const s of [-1, 1]) { const t = s * w * Math.sin(tw) / r; pos.push(s * w * Math.cos(tw), r * Math.cos(a + t), r * Math.sin(a + t)); } if (i) { const q = (b * 7 + i) * 2; idx.push(q - 2, q - 1, q, q - 1, q + 1, q); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); mesh(g, std('#8f99a6', 0.35, 0.8), fan); mesh(new T.ConeGeometry(0.18, 0.34, 28), dark, fan, [-0.12, 0, 0], [0, 0, Math.PI / 2]); }
    foilSolid([[0.95, 24.75, 0.62, 2.9, 0.8], [1.8, 24.85, 0.62, 2.6, 0.8]].map(([z, x, y, c, t]) => [sd * z, x, y, c, t]), 'thin', white, root);
    // Bauchflossen am Heck
    { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(2.6, 0.9); s.lineTo(2.9, 0.35); s.lineTo(1.0, -0.45); const m = mesh(new T.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false }), navy, root, [28.2, -0.55, sd * 0.42]); m.rotation.x = sd * -0.55; }
  }
  /* ---------- Seitenleitwerk mit Ruderspalt, T-Leitwerk mit Verkleidung, Höhenruder drehbar ---------- */
  const fle = curve([[0.7, 26.6], [1.35, 28.1], [2.0, 29.15], [3.0, 30.18], [4.62, 31.75]]), fte = y => 33.15 + 0.30 * (y - 0.8);
  foilSolid([0.8, 1.1, 1.35, 1.6, 2, 2.5, 3, 3.8, 4.62].map(y => [y, fle(y), 0, fte(y) - fle(y), lerp(1.0, 1.75, smooth(y, 0.8, 2.4))]), 'thin', navy, root, true);
  { const li = tubes(1.4); tubeGeo([1, -1].map(sd => ({ p: [...Array(12)].map((_, i) => { const y = lerp(1.35, 4.35, i / 11), c = fte(y) - fle(y), w = BL.surf('thin', 0.7, 1); return V(fle(y) + 0.7 * c, y, sd * (Math.abs(w[1]) * c * 1.75 + 0.012)); }), c: '#8fa3c4', a: 0.7 })), li.geometry); root.add(li); }
  { const pts = [...Array(33)].map((_, i) => { const u = i / 32; return new T.Vector2(0.24 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 0.7) + 0.0001, u * 3.75); }); mesh(new T.LatheGeometry(pts, 28), navy, root, [31.55, CRJ.hy, 0], [0, 0, -Math.PI / 2]); }
  // Ring mit Monogramm am Seitenleitwerk wie beim A321neo
  { const b = canvasTex(256, 256), g = b.g; g.strokeStyle = g.fillStyle = '#f1f4f8'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 112, 0, TAU); g.stroke(); g.font = `800 112px Montserrat, ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AR', 128, 134); const yq = 2.85, c = fte(yq) - fle(yq), h = BL.surf('thin', 0.4, 1)[1] * c * 1.75 + 0.02;
    for (const sd of [1, -1]) mesh(new T.PlaneGeometry(1.45, 1.45), new T.MeshStandardMaterial({ map: b.t, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 }), root, [fle(yq) + 0.42 * c, yq, sd * h], [0, sd > 0 ? 0 : Math.PI, 0]); }
  const elev = [], hs = [0.12, 1.5, 3, 4.05, CRJ.hsemi];
  for (const sd of [1, -1]) { const S = (dx, a, b) => hs.map(s => [sd * s, CRJ.hle(s) - dx, 0, CRJ.hch(s), s > 4.2 ? 0.9 : 1.5]);
    foilSolid(S(0), 'thin', white, group(root, [0, CRJ.hy, 0]), false, 0, 0.70);
    // Ruderachse: gerade Linie bei 71 % der Tiefe
    const h = s => CRJ.hle(s) + 0.71 * CRJ.hch(s), A = V(h(0.3), CRJ.hy, sd * 0.3), B = V(h(4.1), CRJ.hy, sd * 4.1), g = group(root, [A.x, A.y, A.z]), i = group(g); foilSolid([0.3, 1.5, 3, 4.1].map(s => [sd * s, CRJ.hle(s), 0, CRJ.hch(s), 1.5]), 'thin', grey, i, false, 0.72, 1); i.children.forEach(m => m.position.set(-A.x, 0, -A.z));
    const ax = B.clone().sub(A).normalize().multiplyScalar(sd); elev.push(a => g.quaternion.setFromAxisAngle(ax, a)); }
  // Sonden, Antennen, Drehlicht
  for (const [x, a] of [[8.2, 0], [13.5, 0], [11, Math.PI]]) { const p = skin(x, a), s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.22, 0.3); s.lineTo(0.4, 0.3); s.lineTo(0.42, 0); const m = mesh(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), white, root, [p[0], p[1], -0.015]); if (a) m.scale.y = -1; }
  mesh(new T.SphereGeometry(0.07, 12, 8), new T.MeshBasicMaterial({ color: 0xff3030 }), root, [15.4, 1.37, 0]);
  return { root, elev, wing, skin };
}
