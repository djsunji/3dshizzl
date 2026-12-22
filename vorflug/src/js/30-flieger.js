// Flugzeuge des Modells. Dejans Cessna 172, A321neo, Dash 8-400 und F/A-18C kommen aus ihren Seiten; hier neu gebaut, in Metern und nach echten
// Massen: Schleicher ASK 21, Zeppelin NT (LZ N07-101) und ein Heissluftballon Cameron Z-105.
// Achsen: Nase nach +x, y nach oben, rechter Flügel nach +z. In den Listen zählt x von der Nase nach hinten.
const mP = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c), roughness: 0.42, metalness: 0.12, side: T.DoubleSide, envMapIntensity: 0.55 }, o));
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
// Rumpf aus Querschnitten [x, oben, unten, halbe Breite, Form oben, Form unten]; Form 2 = Ellipse, grösser = kastiger. zc: Mitte quer
function rumpf(S, n, zc) {
  n = n || 36; const pos = [], ix = [], at = i => S[clamp(i, 0, S.length - 1)], Q = [];
  for (let i = 0; i < S.length - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), m = 5; for (let k = 0; k < m + (i === S.length - 2 ? 1 : 0); k++) { const t = k / m, h = c[0] - b[0], r = []; for (let j = 0; j < 7; j++) { const B = b[j] === undefined ? (j < 6 ? 2 : zc || 0) : b[j], C1 = c[j] === undefined ? (j < 6 ? 2 : zc || 0) : c[j]; if (j === 0) { r.push(lerp(B, C1, t)); continue; } const A = a[j] === undefined ? B : a[j], D = d[j] === undefined ? C1 : d[j]; let m0 = a === b ? (C1 - B) / h : (C1 - A) / (c[0] - a[0]), m1 = c === d ? (C1 - B) / h : (D - B) / (d[0] - b[0]); const s = (C1 - B) / h; if (s === 0) m0 = m1 = 0; else { if (m0 / s < 0) m0 = 0; if (m1 / s < 0) m1 = 0; if (a !== b) m0 = Math.abs(m0) > 3 * Math.abs(s) ? 3 * s : m0; m1 = Math.abs(m1) > 3 * Math.abs(s) ? 3 * s : m1; } const t2 = t * t, t3 = t2 * t; r.push((2 * t3 - 3 * t2 + 1) * B + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * C1 + (t3 - t2) * h * m1); } Q.push(r); } }
  Q.forEach((s, i) => { const yc = (s[1] + s[2]) / 2, h = (s[1] - s[2]) / 2; for (let k = 0; k < n; k++) { const a = k / n * TAU, c = Math.cos(a), q = Math.sin(a), e = 2 / (q >= 0 ? s[4] : s[5]); pos.push(-s[0], yc + spow(q, e) * h, s[6] + spow(c, e) * s[3]); if (i) { const o = (i - 1) * n, k1 = (k + 1) % n; ix.push(o + k, o + n + k, o + k1, o + k1, o + n + k, o + n + k1); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// Flügel oder Flosse: Stationen [x Vorderkante, y, z, Tiefe, Dicke (Anteil)]; up: Richtung der Dicke
function fluegel(S, up, camber) {
  const pr = [], N = 11, cb = camber || 0; for (let i = 0; i <= N; i++) { const u = (1 - Math.cos(i / N * Math.PI)) / 2; pr.push([u, 5 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4)]); }
  const ring = [...pr.map(p => [p[0], p[1], 1]), ...pr.slice(1, -1).reverse().map(p => [p[0], -p[1], -1])], n = ring.length, pos = [], ix = []; up = up || [0, 1, 0];
  S.forEach((s, i) => { ring.forEach((p, k) => { const d = p[1] * s[4] * s[3] + cb * 4 * p[0] * (1 - p[0]) * s[3]; pos.push(-(s[0] + p[0] * s[3]), s[1] + up[1] * d, s[2] + up[2] * d); if (i) { const o = (i - 1) * n, k1 = (k + 1) % n; ix.push(o + k, o + n + k, o + k1, o + k1, o + n + k, o + n + k1); } }); });
  for (const o of [0, (S.length - 1) * n]) for (let k = 1; k < n - 1; k++) ix.push(o, o + k, o + k + 1);
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g = g.toNonIndexed(); g.computeVertexNormals();
  // glatte Normalen längs der Fläche, die Hinterkante bleibt scharf
  const P = g.attributes.position, M2 = g.attributes.normal, H = new Map(), key = i => [P.getX(i).toFixed(3), P.getY(i).toFixed(3), P.getZ(i).toFixed(3)].join(); for (let i = 0; i < P.count; i++) { const k = key(i); if (!H.has(k)) H.set(k, []); H.get(k).push(i); }
  const src = M2.array.slice(); for (const L of H.values()) for (const i of L) { let x = 0, y = 0, z = 0; for (const j of L) if (src[i * 3] * src[j * 3] + src[i * 3 + 1] * src[j * 3 + 1] + src[i * 3 + 2] * src[j * 3 + 2] > 0.55) { x += src[j * 3]; y += src[j * 3 + 1]; z += src[j * 3 + 2]; } const l = Math.hypot(x, y, z) || 1; M2.setXYZ(i, x / l, y / l, z / l); }
  return g;
}
const spiegel = S => S.map(s => [s[0], s[1], -s[2], ...s.slice(3)]);
const stab = (a, b, r, mat, g, r2) => { const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), m = mesh(new T.CylinderGeometry(r2 === undefined ? r : r2, r, L, 10), mat, g, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
const rad = (x, y, z, r, w, g) => { const m = mesh(new T.CylinderGeometry(r, r, w, 22), mP('#1d2024', { roughness: 0.85, metalness: 0 }), g, [x, y, z], [Math.PI / 2, 0, 0]); mesh(new T.CylinderGeometry(r * 0.52, r * 0.52, w * 1.06, 18), mP('#c9ced4', { metalness: 0.5 }), g, [x, y, z], [Math.PI / 2, 0, 0]); return m; };

/* ---------- Schleicher ASK 21: doppelsitziges Segelflugzeug, 17 m Spannweite, 8.35 m lang ---------- */
function makeASK21() {
  const g = new T.Group(), W = mP('#f4f5f3', { roughness: 0.22 }), R = mP('#c9202c', { roughness: 0.3 }), DK = mP('#2a2f35'), GL = mP('#9fb7c4', { roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.38, envMapIntensity: 1.6 });
  mesh(rumpf([[0, 0.0, -0.06, 0.01], [0.2, 0.16, -0.2, 0.16], [0.7, 0.3, -0.34, 0.28], [1.5, 0.4, -0.43, 0.345], [2.5, 0.44, -0.46, 0.355], [3.3, 0.46, -0.44, 0.33], [4.0, 0.36, -0.32, 0.23], [4.8, 0.22, -0.18, 0.14], [6.2, 0.18, -0.12, 0.1], [7.4, 0.2, -0.1, 0.075], [8.2, 0.18, -0.06, 0.03]], 34), W, g);
  mesh(rumpf([[0.55, 0.26, 0.1, 0.1], [0.95, 0.47, 0.12, 0.28], [1.6, 0.62, 0.14, 0.335], [2.4, 0.64, 0.16, 0.335], [3.0, 0.52, 0.2, 0.26], [3.35, 0.45, 0.3, 0.1]], 30), GL, g).renderOrder = 3;
  for (const x of [1.55, 2.6]) { mesh(new T.SphereGeometry(0.12, 16, 12), mP('#d9b592'), g, [-x, 0.42, 0]); mesh(new T.CapsuleGeometry(0.17, 0.26, 4, 10), mP(x < 2 ? '#2f5d9b' : '#8a3a35', { roughness: 0.9 }), g, [-x - 0.05, 0.14, 0]); mesh(new T.CylinderGeometry(0.13, 0.17, 0.05, 16), mP('#efe9d8'), g, [-x, 0.52, 0]); }
  { const a = []; for (let k = 0; k <= 12; k++) { const w = k / 12 * Math.PI; a.push(V(-2.02, 0.15 + Math.sin(w) * 0.49, Math.cos(w) * 0.34)); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(a), 18, 0.018, 6), W, g); }
  for (const s of [1, -1]) {
    const S = [[2.72, 0.3, 0.2, 1.3, 0.17], [2.8, 0.55, 4.0, 1.13, 0.16], [2.98, 0.76, 7.0, 0.8, 0.14], [3.1, 0.86, 8.3, 0.52, 0.12], [3.2, 0.88, 8.48, 0.36, 0.1]], w = s > 0 ? S : spiegel(S); mesh(fluegel(w, null, 0.03), W, g);
    const S2 = [S[2], S[3], S[4]].map(p => [p[0] - 0.006, p[1], p[2], p[3] + 0.012, p[4] * 1.04]).map((p, i) => i ? p : [lerp(S[2][0], S[3][0], 0.35) - 0.006, lerp(S[2][1], S[3][1], 0.35), lerp(S[2][2], S[3][2], 0.35), lerp(S[2][3], S[3][3], 0.35) + 0.012, p[4]]); mesh(fluegel(s > 0 ? S2 : spiegel(S2), null, 0.03), R, g);
    const H = [[7.42, 1.17, 0, 0.62, 0.11], [7.62, 1.17, 1.4, 0.4, 0.1], [7.7, 1.17, 1.54, 0.26, 0.1]]; mesh(fluegel(s > 0 ? H : spiegel(H)), W, g);
  }
  mesh(fluegel([[6.75, 0.05, 0, 1.55, 0.09], [7.32, 1.17, 0, 0.98, 0.1]], [0, 0, 1]), W, g); mesh(fluegel([[7.93, 0.02, 0, 0.44, 0.08], [7.95, 1.1, 0, 0.38, 0.08]], [0, 0, 1.6]), R, g);
  rad(-2.85, -0.42, 0, 0.18, 0.1, g); rad(-1.05, -0.4, 0, 0.11, 0.07, g); rad(-7.7, -0.12, 0, 0.09, 0.05, g); stab([0, -0.03, 0], [0.1, -0.03, 0], 0.012, DK, g);
  const root = new T.Group(); g.position.x = 3.3; root.add(g); return { root };
}

/* ---------- Zeppelin NT (LZ N07-101): 75 m lang, Hülle 14.2 m, drei Leitwerksflossen, zwei Motoren seitlich, einer im Heck ---------- */
function makeZeppelin() {
  const g = new T.Group(), props = [], W = mP('#eef1f4', { roughness: 0.5 }), B = mP('#1f4f8f', { roughness: 0.45 }), DK = mP('#2b3138'), GL = mP('#1d2a36', { roughness: 0.08, metalness: 0.3, envMapIntensity: 1.4 }), GR = mP('#c3cad2');
  const rad0 = x => { const u = x / 75; return 7.08 * (u < 0.38 ? Math.sqrt(Math.max(0, 1 - ((0.38 - u) / 0.38) ** 2.05)) : Math.pow(Math.max(0, 1 - Math.pow((u - 0.38) / 0.64, 1.95)), 0.86)); };
  const S = []; for (const x of [0, 0.3, 1, 2.2, 4, 7, 11, 16, 22, 29, 37, 45, 53, 60, 66, 70, 73, 74.6]) { const r = Math.max(0.05, rad0(x)); S.push([x, r, -r, r]); }
  const hull = rumpf(S, 72), P = hull.attributes.position, uv = []; for (let i = 0; i < P.count; i++) uv.push(-P.getX(i) / 75, Math.atan2(P.getY(i), Math.abs(P.getZ(i))) / Math.PI + 0.5); hull.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  // Hüllenbahnen, blaues Band und Schrift in der Textur (je Seite gleich)
  const K = canvasTex(2048, 512), q = K.g; q.fillStyle = '#f1f3f6'; q.fillRect(0, 0, 2048, 512); q.fillStyle = 'rgba(90,105,125,.22)'; for (let i = 1; i < 26; i++) q.fillRect(i * 2048 / 26, 0, 1.5, 512); for (let j = 1; j < 9; j++) q.fillRect(0, j * 512 / 9, 2048, 1.2);
  q.fillStyle = '#1f4f8f'; q.beginPath(); q.moveTo(330, 318); q.bezierCurveTo(800, 372, 1250, 372, 1760, 300); q.bezierCurveTo(1250, 350, 800, 350, 330, 318); q.fill(); q.fillRect(0, 0, 26, 512);
  K.t.needsUpdate = true; mesh(hull, mP('#ffffff', { map: K.t, roughness: 0.5 }), g);
  const word = canvasTex(1024, 160), w = word.g; w.fillStyle = '#1f4f8f'; w.font = '800 128px Montserrat, Inter, Arial, sans-serif'; w.textAlign = 'center'; w.textBaseline = 'middle'; w.fillText('ZEPPELIN NT', 512, 84); word.t.needsUpdate = true;
  // Schrift auf die Hülle gelegt: gebogene Fläche knapp über der Haut
  for (const s of [1, -1]) { const n = 40, m = 8, pos = [], uvs = [], ix = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / m, x = lerp(20, 45, u), a = lerp(-0.02, 0.52, v), r = rad0(x) + 0.03; pos.push(-x, Math.sin(a) * r, Math.cos(a) * r * s); uvs.push(s > 0 ? 1 - u : u, v); if (i && j) { const o = j * (n + 1) + i; ix.push(o, o - 1, o - n - 1, o - 1, o - n - 2, o - n - 1); } } const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); e.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); e.setIndex(ix); e.computeVertexNormals(); mesh(e, mP('#ffffff', { map: word.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), g).renderOrder = 1; }
  // Leitwerk: eine Flosse oben, zwei schräg nach unten (je 120°)
  for (const a of [90, -30, 210]) { const c = Math.cos(a * DEG), y = Math.sin(a * DEG), at = (x, r, ch, t) => [x, y * r, c * r, ch, t]; mesh(fluegel([at(58.5, 3.0, 11.2, 0.1), at(62.6, 9.6, 6.4, 0.1)], [0, c, -y]), W, g); mesh(fluegel([at(66.6, 3.4, 3.2, 0.13), at(67.3, 9.62, 1.8, 0.12)], [0, c, -y]), B, g); }
  // Gondel mit Fensterband
  mesh(rumpf([[15.2, -7.6, -8.2, 0.15], [15.9, -6.5, -8.9, 0.85, 3, 3], [17.2, -6.2, -9.15, 1.12, 4, 3.4], [23.5, -6.4, -9.15, 1.14, 4, 3.4], [25.4, -6.7, -8.7, 0.9, 3, 3], [26.6, -7.0, -7.7, 0.2]], 34), W, g);
  mesh(rumpf([[15.42, -7.15, -8.1, 0.44], [15.95, -7.05, -8.2, 0.89, 3, 3], [17.2, -7.1, -8.15, 1.15, 5, 5], [23.4, -7.15, -8.1, 1.165, 5, 5], [24.6, -7.2, -7.95, 1.03, 4, 4]], 34), GL, g); for (let k = 0; k < 7; k++) mesh(new T.BoxGeometry(0.12, 1.3, 2.36), W, g, [-(17.35 + k * 1.0), -7.62, 0]);
  rad(-21.6, -9.45, 0, 0.32, 0.2, g); stab([-21.6, -9.0, 0], [-21.6, -9.45, 0], 0.07, GR, g);
  const prop = (x, y, z, r, ax) => { const h = group(g, [x, y, z]), sp = group(h); if (ax === 'z') h.rotation.y = Math.PI / 2; for (let k = 0; k < 3; k++) { const b = group(sp); b.rotation.x = k * TAU / 3; mesh(new T.BoxGeometry(0.05, r, 0.2), DK, b, [0, r / 2, 0], [0, 0.5, 0]); } mesh(new T.ConeGeometry(0.2, 0.5, 18), GR, sp, [0.2, 0, 0], [0, 0, -Math.PI / 2]); props.push(sp); return h; };
  for (const s of [1, -1]) { const x = 26.5, r = rad0(x), y = -1.6, z = Math.sqrt(r * r - y * y); mesh(fluegel([[x - 0.9, y, (z - 0.4) * s, 2.0, 0.22], [x - 0.6, y + 0.1, (z + 1.6) * s, 1.5, 0.25]]), W, g); mesh(rumpf([[x - 1.7, y + 0.2, y, 0.12, 2, 2, (z + 2.0) * s], [x - 1.1, y + 0.6, y - 0.4, 0.48, 2.4, 2.4, (z + 2.0) * s], [x + 1.1, y + 0.55, y - 0.35, 0.45, 2.4, 2.4, (z + 2.0) * s], [x + 2.2, y + 0.2, y, 0.1, 2, 2, (z + 2.0) * s]], 26), W, g); prop(-(x - 1.75), y + 0.1, (z + 2.0) * s, 1.35, 'x'); }
  mesh(rumpf([[73.0, 1.0, -1.0, 0.95], [74.4, 0.75, -0.75, 0.7], [75.4, 0.25, -0.25, 0.25]], 24), GR, g); prop(-75.5, 0, 0, 1.35, 'x').rotation.y = Math.PI; prop(-73.7, 0, 1.3, 1.1, 'z');
  const root = new T.Group(); g.position.x = 34; root.add(g); return { root, props };
}

/* ---------- Heissluftballon Cameron Z-105: 2,970 m³, rund 17 m Durchmesser ---------- */
function makeBallon() {
  const g = new T.Group(), n = 24, sub = 5, prof = []; for (let i = 0; i <= 44; i++) { const u = i / 44; let r, y; if (u < 0.52) { const a = u / 0.52 * Math.PI * 0.5; r = 8.55 * Math.sin(a); y = 9.0 + 7.6 * Math.cos(a) - 0.0; } else { const v = (u - 0.52) / 0.48; r = lerp(8.55, 1.75, Math.pow(v, 1.75)); y = 9.0 - 10.6 * v; } prof.push([r, y]); }
  const pos = [], col = [], ix = [], N = n * sub, c = new T.Color(), pal = ['#d62839', '#f2b51d', '#f7f3e8', '#1f6fb5']; prof.forEach(([r, y], i) => { for (let k = 0; k < N; k++) { const a = k / N * TAU, f = (k % sub) / sub, b = 1 + 0.022 * Math.sin(f * Math.PI) * sstep(0.5, 3, r); pos.push(Math.cos(a) * r * b, y, Math.sin(a) * r * b); } });
  // je Bahn eigene Farbe, ein breites Zickzackband in der Mitte: Flächen einzeln, damit die Kanten scharf bleiben
  const P2 = [], v = k => [pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]]; for (let i = 0; i < prof.length - 1; i++) for (let k = 0; k < N; k++) { const a = i * N + k, b = i * N + (k + 1) % N, d = a + N, e = b + N, go = Math.floor(k / sub), band = (i >= 14 + (go % 4 < 2 ? go % 2 : 1 - go % 2) * 3 && i < 21 + (go % 4 < 2 ? go % 2 : 1 - go % 2) * 3), cc = i > 41 ? '#30343a' : band ? pal[2] : pal[[0, 1, 0, 3][go % 4]]; for (const q of [a, d, b, b, d, e]) { P2.push(...v(q)); c.set(cc); col.push(c.r, c.g, c.b); } }
  let ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(P2, 3)); ge.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  { const nn = []; for (let i = 0; i < P2.length; i += 3) { const x = P2[i], y = P2[i + 1], z = P2[i + 2], a = Math.atan2(z, x), T0 = i - i % 18, kq = (T0 / 18) % N, go = Math.floor(kq / sub), f = clamp(w180(a / DEG - (go + 0.5) / n * 360) / 360 * n + 0.5, 0, 1), da = -0.3 * Math.cos(f * Math.PI); let k = 0; while (k < prof.length - 2 && prof[k + 1][1] > y) k++; const p = prof[Math.max(0, k - 1)], q = prof[Math.min(prof.length - 1, k + 2)], dr = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dr, dy) || 1, nr = -dy / L, ny = dr / L; nn.push(Math.cos(a - da) * nr, ny, Math.sin(a - da) * nr); } ge.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); }
  const hullM = mP('#ffffff', { vertexColors: true, roughness: 0.62, metalness: 0 }); mesh(ge, hullM, g);
  const ro = mP('#3a3f45'), wk = mP('#a9743f', { roughness: 0.95, metalness: 0 }), le = mP('#5b3a22', { roughness: 0.8 }); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, cx = Math.cos(a), cz = Math.sin(a), m = Math.max(Math.abs(cx), Math.abs(cz)); stab([cx * 1.75, -1.6, cz * 1.75], [cx / m * 0.55, -4.0, cz / m * 0.5], 0.012, ro, g); }
  // Korb, Brennerrahmen, Flamme, zwei Personen
  mesh(new T.BoxGeometry(1.5, 1.1, 1.2), wk, g, [0, -6.35, 0]); mesh(new T.BoxGeometry(1.58, 0.1, 1.28), le, g, [0, -5.8, 0]); mesh(new T.BoxGeometry(1.56, 0.14, 1.26), le, g, [0, -6.85, 0]); for (let k = 0; k < 7; k++) mesh(new T.BoxGeometry(1.52, 0.02, 1.22), le, g, [0, -6.7 + k * 0.13, 0]);
  for (const x of [-0.7, 0.7]) for (const z of [-0.55, 0.55]) stab([x, -5.8, z], [x * 0.75, -4.0, z * 0.85], 0.025, le, g); mesh(new T.BoxGeometry(1.2, 0.06, 1.0), ro, g, [0, -4.0, 0]); for (const x of [-0.22, 0.22]) stab([x, -4.0, 0], [x, -3.55, 0], 0.13, mP('#b9bec5', { metalness: 0.7 }), g);
  for (const [x, z, cl] of [[-0.35, 0.1, '#2f5d9b'], [0.3, -0.15, '#c4472f']]) { mesh(new T.CapsuleGeometry(0.2, 0.5, 4, 12), mP(cl, { roughness: 0.9 }), g, [x, -5.6, z]); mesh(new T.SphereGeometry(0.13, 16, 12), mP('#d9b592'), g, [x, -5.08, z]); }
  const fl = mesh(new T.ConeGeometry(0.28, 2.4, 18, 1, true), new T.MeshBasicMaterial({ color: new T.Color('#ffb443'), transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), g, [0, -2.35, 0]);
  const root = new T.Group(); g.position.y = -4; root.add(g); return { root, flame: fl, hullM };
}
