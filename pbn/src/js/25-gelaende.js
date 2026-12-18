// Gelände: erfundenes Alpental um Talheim. Berge aus Rauschen, darin ausgeschnitten: das Haupttal entlang des Endanflugs (060/240),
// das gewundene Seitental der RNP-AR-Bahn mit einem Sporn, um den die RF-Kurven führen, ein weites Becken mit See südwestlich
// der Piste (Fehlanflug) und offenes Hügelland im Nordosten (T-Anordnung der RNP Z). Gemalte Textur (Wiesen, Felder, Wald, Fels, Schnee),
// Piste mit Anflugbefeuerung, Dörfer, See.
const ENV = group(scene);
scene.fog = new T.Fog(new T.Color('#c6d6e6'), 60, 190);
themeHooks.push(d => { scene.fog.color.set(TH.fog); });

/* ---------- Rauschen ---------- */
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const hsh = (i, j) => { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vnoise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); return lerp(lerp(hsh(i, j), hsh(i + 1, j), su), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), su), sv); }
function fbm(x, y, o) { let s = 0, a = 0.5, f = 1; for (let k = 0; k < (o || 5); k++, a *= 0.5, f *= 2.03) s += a * vnoise(x * f + k * 17.3, y * f - k * 9.1); return s; }
function ridged(x, y) { let s = 0, a = 0.55, f = 1; for (let k = 0; k < 6; k++, a *= 0.5, f *= 2.1) s += a * (1 - Math.abs(vnoise(x * f + k * 7.7, y * f + k * 3.1) * 2 - 1)) ** 2; return s; }
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

/* ---------- Täler ---------- */
// Linienzüge mit Talboden (km) und Breite: w0 = halbe Breite des flachen Bodens, w1 = ab hier volle Berge
const CARVE = (() => {
  const L = [], pY = buildPath('y', {}), thrEl = THR_FT * FTK;
  const poly = (pts, f, w0, w1) => { const P = pts.map(p => ({ x: p[0], z: p[1], f: p[2], w0: p[3] === undefined ? w0 : p[3], w1: p[4] === undefined ? w1 : p[4] })); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of P) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); } L.push({ P, box: [x0, x1, z0, z1], wmax: Math.max(...P.map(p => p.w1)) }); };
  // Seitental der RNP Y: Boden steigt nach Norden auf 0.95 km
  const ar = []; for (let s = -4; s <= pY.sThr; s += 0.25) { const q = sampleAt(pY, Math.max(0, s)), x = s < 0 ? q.x : q.x, z = s < 0 ? q.z + s : q.z, u = clamp(s / pY.sThr, 0, 1); ar.push([x, z, lerp(1.0, thrEl, Math.pow(u, 0.7)), lerp(0.55, 0.85, u), lerp(2.1, 2.7, u)]); }
  poly(ar);
  // Haupttal: von der Schwelle nach Nordosten, öffnet sich ins Hügelland
  const mv = []; for (let t = -3; t <= 26; t += 0.5) { const d = dirT(60); mv.push([d.x * t, d.z * t, thrEl - 0.04 * sstep(0, 16, t), 1.3 + Math.max(0, t) * 0.07, 3.5 + Math.max(0, t) * 0.1]); }
  poly(mv);
  return L;
})();
// Abstand zu einem Linienzug: kleinster Abstand und Boden, Breiten an der nächsten Stelle
function carveAt(c, x, z) {
  const b = c.box, m = c.wmax; if (x < b[0] - m || x > b[1] + m || z < b[2] - m || z > b[3] + m) return null;
  let bd = 1e9, bf = 0, b0 = 0, b1 = 0; const P = c.P;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], q = P[i], dx = q.x - a.x, dz = q.z - a.z, L2 = dx * dx + dz * dz, u = L2 > 0 ? clamp(((x - a.x) * dx + (z - a.z) * dz) / L2, 0, 1) : 0;
    const ex = a.x + dx * u - x, ez = a.z + dz * u - z, d = ex * ex + ez * ez;
    if (d < bd) { bd = d; bf = lerp(a.f, q.f, u); b0 = lerp(a.w0, q.w0, u); b1 = lerp(a.w1, q.w1, u); }
  }
  return { d: Math.sqrt(bd), f: bf, w0: b0, w1: b1 };
}
// Höhe (km) des Geländes
const BASIN = { x: -4.5, z: 4.8, a: 7.5, b: 5.8, f: THR_FT * FTK - 0.02 };
const PLAIN = { x: 19.5, z: -11, r: 9.5 };
function mtnH(x, z) { return 1.15 + 0.55 * fbm(x * 0.03 + 4, z * 0.03 - 2, 3) + 1.55 * Math.pow(ridged(x * 0.14 + 3.1, z * 0.14 + 7.3), 1.45) + 0.28 * ridged(x * 0.45 + 1.7, z * 0.45 - 0.4) + 0.06 * fbm(x * 1.2, z * 1.2, 2); }
function hT(x, z) {
  const mt = mtnH(x, z), wig = 0.35 * (fbm(x * 0.25 + 5, z * 0.25, 3) - 0.5);
  let h = mt;
  for (const c of CARVE) { const r = carveAt(c, x, z); if (!r) continue; const m = Math.pow(sstep(r.w0 + wig, r.w1 + wig, r.d), 1.5), fl = r.f + 0.02 * fbm(x * 0.6, z * 0.6, 3); h = Math.min(h, fl + (mt - fl) * m); }
  // Becken im Südwesten (Ellipse)
  { const ex = (x - BASIN.x) / BASIN.a, ez = (z - BASIN.z) / BASIN.b, e = Math.sqrt(ex * ex + ez * ez), d = (e - 1) * Math.min(BASIN.a, BASIN.b), m = Math.pow(sstep(0 + wig, 2.8 + wig, d), 1.15), fl = BASIN.f + 0.025 * fbm(x * 0.5, z * 0.5, 3); h = Math.min(h, fl + (mt - fl) * m); }
  // Hügelland im Nordosten
  { const d = Math.hypot(x - PLAIN.x, z - PLAIN.z) - PLAIN.r, hills = 0.38 + 0.22 * fbm(x * 0.12, z * 0.12, 4), m = Math.pow(sstep(0 + wig * 2, 4.5 + wig, d), 1.2); h = Math.min(h, hills + (mt - hills) * m); }
  return h;
}

/* ---------- Gitter (Höhen einmal rechnen) ---------- */
const TER = { cx: 5, cz: -5, L: 70, n: 280 };                    // 70 km Kantenlänge, 250 m Raster
TER.H = (() => {
  const n = TER.n, H = new Float32Array((n + 1) * (n + 1));
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) H[j * (n + 1) + i] = hT(TER.cx - TER.L / 2 + i / n * TER.L, TER.cz - TER.L / 2 + j / n * TER.L);
  return H;
})();
// Höhe aus dem Gitter (bilinear), schnell genug für Linien am Boden
function hAt(x, z) {
  const n = TER.n, u = clamp((x - TER.cx + TER.L / 2) / TER.L * n, 0, n - 1e-6), v = clamp((z - TER.cz + TER.L / 2) / TER.L * n, 0, n - 1e-6), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, H = TER.H, w = n + 1;
  return lerp(lerp(H[j * w + i], H[j * w + i + 1], fu), lerp(H[(j + 1) * w + i], H[(j + 1) * w + i + 1], fu), fv);
}
const LAKE = { x: -7.6, z: 6.6, a: 2.4, b: 1.3, rot: 0.5, y: BASIN.f - 0.004 };

/* ---------- Textur: Wiesen und Felder im Tal, Wald an den Hängen, Fels, Schnee ---------- */
const groundTex = (() => {
  const N = matchMedia('(pointer: coarse)').matches || renderer.capabilities.maxTextureSize < 4096 ? 2048 : 3072, K = canvasTex(N, N), g = K.g, R = rnd(11);
  const img = g.createImageData(N, N), D = img.data, kmPx = TER.L / N;
  const col = (r, gg, b) => [r / 255, gg / 255, b / 255];
  const cMead = col(126, 152, 86), cMead2 = col(150, 166, 98), cFor = col(58, 84, 48), cFor2 = col(72, 98, 58), cRock = col(132, 124, 114), cRock2 = col(104, 98, 92), cSnow = col(240, 243, 247), cScree = col(158, 150, 138), cAlp = col(146, 158, 96);
  const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
    const x = TER.cx - TER.L / 2 + (px + 0.5) * kmPx, z = TER.cz - TER.L / 2 + (py + 0.5) * kmPx;
    const h = hAt(x, z), e = 0.18, sx = hAt(x + e, z) - hAt(x - e, z), sz = hAt(x, z + e) - hAt(x, z - e), sl = Math.hypot(sx, sz) / (2 * e);
    const n1 = vnoise(x * 2.2, z * 2.2), n2 = vnoise(x * 9, z * 9), n3 = fbm(x * 0.7, z * 0.7, 3);
    let c = mix(cMead, cMead2, n1);
    // Wald an den Hängen bis etwa 1,800 m, Flecken im Tal; darüber Alpweiden
    const forest = sstep(0.12, 0.26, sl + (n3 - 0.5) * 0.25) * (1 - sstep(1.65, 1.95, h + (n1 - 0.5) * 0.3)) + sstep(0.62, 0.72, n3) * (1 - sstep(0.1, 0.2, sl)) * 0.9;
    c = mix(c, mix(cFor, cFor2, n2), clamp(forest, 0, 1));
    c = mix(c, mix(cAlp, cMead2, n1 * 0.5), sstep(1.8, 2.05, h + (n1 - 0.5) * 0.3) * (1 - sstep(0.6, 0.9, sl)));
    // Fels: hoch oder steil
    const rock = clamp(sstep(2.15, 2.45, h + (n1 - 0.5) * 0.35) + sstep(0.75, 1.05, sl + (n2 - 0.5) * 0.2), 0, 1);
    c = mix(c, mix(mix(cRock, cRock2, n2), cScree, sstep(0.6, 0.8, n3) * 0.6), rock);
    // Schnee oben, weniger an steilen Wänden
    const snow = sstep(2.55, 2.8, h + (n3 - 0.5) * 0.4 - sl * 0.2);
    c = mix(c, cSnow, snow);
    // Licht aus Nordwesten (gemalt, damit die Form auch von oben lesbar ist)
    const sh = clamp(1 + (sx * 0.62 + sz * 0.78) / (2 * e) * -0.35, 0.72, 1.2);
    const k = (py * N + px) * 4, v = 0.92 + n2 * 0.16;
    D[k] = clamp(c[0] * sh * v * 255, 0, 255); D[k + 1] = clamp(c[1] * sh * v * 255, 0, 255); D[k + 2] = clamp(c[2] * sh * v * 255, 0, 255); D[k + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const px = (x, z) => [(x - TER.cx + TER.L / 2) / kmPx, (z - TER.cz + TER.L / 2) / kmPx];
  // Felder auf dem flachen Talboden
  const cols = ['#8fab68', '#a6b46f', '#c3b874', '#6f8f4f', '#97ad66', '#cdbf86', '#86a05d', '#b9c27e'];
  for (let f = 0; f < 5200; f++) {
    const x = TER.cx + (R() - 0.5) * TER.L, z = TER.cz + (R() - 0.5) * TER.L, h = hAt(x, z), sl = Math.abs(hAt(x + 0.2, z) - h) + Math.abs(hAt(x, z + 0.2) - h);
    if (h > 0.75 || sl > 0.02) continue;
    const [X, Z] = px(x, z), rot = R() * Math.PI, n = 4 + (R() * 10) | 0;
    g.save(); g.translate(X, Z); g.rotate(rot);
    for (let i = 0; i < n; i++) { g.fillStyle = cols[(R() * cols.length) | 0]; g.globalAlpha = 0.55; g.fillRect((R() - 0.5) * 16, (R() - 0.5) * 14, 2 + R() * 7, 1.5 + R() * 4); }
    g.restore();
  }
  g.globalAlpha = 1;
  // See im Becken
  { const [X, Z] = px(LAKE.x, LAKE.z), s = 1 / kmPx; g.fillStyle = '#40688a'; g.beginPath();
    for (let i = 0; i <= 64; i++) { const t = i / 64 * TAU, r = 1 + 0.12 * Math.sin(t * 3 + 1) + 0.07 * Math.sin(t * 7), u = Math.cos(t) * LAKE.a * r, v = Math.sin(t) * LAKE.b * r; const xx = X + (u * Math.cos(LAKE.rot) - v * Math.sin(LAKE.rot)) * s, zz = Z + (u * Math.sin(LAKE.rot) + v * Math.cos(LAKE.rot)) * s; i ? g.lineTo(xx, zz) : g.moveTo(xx, zz); }
    g.fill(); }
  // Fluss durch das Haupttal in den See
  g.strokeStyle = '#4f80a8'; g.lineWidth = Math.max(1.5, 0.06 / kmPx); g.lineJoin = 'round'; g.beginPath();
  for (let t = 24; t >= -8; t -= 0.4) { const d = dirT(60), n = dirT(150), w = Math.sin(t * 0.45) * 0.5 + Math.sin(t * 1.3) * 0.15 + (t < 0 ? -t * 0.1 : 0) + 0.7; const [X, Z] = px(d.x * t + n.x * w, d.z * t + n.z * w); t === 24 ? g.moveTo(X, Z) : g.lineTo(X, Z); }
  { const [X, Z] = px(LAKE.x + 1.6, LAKE.z - 0.9); g.lineTo(X, Z); } g.stroke();
  // Dörfer und Strasse durch das Tal
  g.strokeStyle = 'rgba(214,204,186,.85)'; g.lineWidth = Math.max(1, 0.03 / kmPx); g.beginPath();
  for (let t = 24; t >= -10; t -= 0.5) { const d = dirT(60), n = dirT(150), w = -0.9 + Math.sin(t * 0.3) * 0.3; const [X, Z] = px(d.x * t + n.x * w, d.z * t + n.z * w); t === 24 ? g.moveTo(X, Z) : g.lineTo(X, Z); } g.stroke();
  const towns = [[1.2, 1.4, 1.6], [6, -4.8, 0.9], [-3.6, 6.4, 1.1], [-9.5, 3.5, 0.8], [13, -6.8, 1.0], [18, -13, 0.9], [21, -4, 1.1], [-1.8, -14, 0.6], [-3, 2.5, 0.7]];
  for (const [x, z, s] of towns) {
    const [X, Z] = px(x, z), rr = s * 0.55 / kmPx, n = (60 * s * s) | 0;
    for (let k = 0; k < n; k++) { const a = R() * TAU, d = Math.sqrt(R()) * rr; g.fillStyle = ['#b8846a', '#c9a38a', '#a99a8b', '#d1c3b2', '#9b6d58'][(R() * 5) | 0]; g.fillRect(X + Math.cos(a) * d, Z + Math.sin(a) * d, 1 + R() * 1.6, 1 + R() * 1.6); }
  }
  // Flugplatz: helles Feld um die Piste
  { const [X, Z] = px((THR.x + RWY_END.x) / 2, (THR.z + RWY_END.z) / 2), d = dirT(RWY_TRK); g.save(); g.translate(X, Z); g.rotate(Math.atan2(d.z, d.x)); g.fillStyle = '#9fb08a'; g.fillRect(-1.7 / kmPx, -0.22 / kmPx, 3.4 / kmPx, 0.44 / kmPx); g.restore(); }
  K.t.anisotropy = renderer.capabilities.getMaxAnisotropy(); K.t.needsUpdate = true;
  return K.t;
})();
const detailTex = (() => {
  const N = 512, K = canvasTex(N, N), g = K.g, R = rnd(31);
  g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 900; i++) { const v = 170 + (R() * 85) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.save(); g.translate(R() * N, R() * N); g.rotate(R() * Math.PI); g.fillRect(0, 0, 8 + R() * 30, 5 + R() * 14); g.restore(); }
  for (let i = 0; i < 5000; i++) { const v = 110 + (R() * 70) | 0; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(R() * N, R() * N, 1 + R() * 2, 1 + R() * 2); }
  K.t.wrapS = K.t.wrapT = T.RepeatWrapping; K.t.anisotropy = renderer.capabilities.getMaxAnisotropy(); K.t.needsUpdate = true; return K.t;
})();
const groundMat = new T.MeshStandardMaterial({ map: groundTex, roughness: 1, metalness: 0, envMapIntensity: 0.15 });
groundMat.onBeforeCompile = sh => {
  sh.uniforms.tDet = { value: detailTex };
  sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform sampler2D tDet;')
    .replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb *= mix(vec3(1.0), texture2D(tDet, vUv * 140.0).rgb * 1.25, 0.4);');
};
themeHooks.push(d => { groundMat.color.set(d ? '#59636f' : '#ffffff'); });
(function terrainMesh() {
  const n = TER.n, geo = new T.PlaneGeometry(TER.L, TER.L, n, n); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) { const ii = i % (n + 1), jj = Math.floor(i / (n + 1)); P.setY(i, TER.H[jj * (n + 1) + ii]); uv.setXY(i, ii / n, 1 - jj / n); }
  geo.computeVertexNormals();
  const m = mesh(geo, groundMat, ENV, [TER.cx, 0, TER.cz]); m.raycast = () => {};
})();
// Umland bis zum Horizont: grob, gleiche Höhenfunktion ohne Täler, Farben je Punkt; innen versenkt unter dem feinen Gitter
const farMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0.2 });
themeHooks.push(d => farMat.color.set(d ? '#56606d' : '#ffffff'));
(function farTerrain() {
  const L = 330, n = 66, geo = new T.PlaneGeometry(L, L, n, n); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new T.Color(), cG = new T.Color('#5e7a4a'), cR = new T.Color('#8a857c'), cS = new T.Color('#f0f3f7');
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i) + TER.cx, z = P.getZ(i) + TER.cz, inside = Math.abs(x - TER.cx) < TER.L / 2 - 0.1 && Math.abs(z - TER.cz) < TER.L / 2 - 0.1;
    const h = inside ? -0.6 : Math.abs(x - TER.cx) <= TER.L / 2 + 0.1 && Math.abs(z - TER.cz) <= TER.L / 2 + 0.1 ? hT(x, z) - 0.01 : mtnH(x, z) * (0.85 + 0.3 * fbm(x * 0.01, z * 0.01, 2));
    P.setY(i, h);
    c.copy(cG).lerp(cR, sstep(1.5, 2.0, h)).lerp(cS, sstep(2.2, 2.6, h));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = mesh(geo, farMat, ENV, [TER.cx, 0, TER.cz]); m.raycast = () => {};
})();
// See: glatte Fläche
(function lake() {
  const sh = new T.Shape(); for (let i = 0; i <= 64; i++) { const t = i / 64 * TAU, r = 1 + 0.12 * Math.sin(t * 3 + 1) + 0.07 * Math.sin(t * 7), u = Math.cos(t) * LAKE.a * r, v = Math.sin(t) * LAKE.b * r; const x = u * Math.cos(LAKE.rot) - v * Math.sin(LAKE.rot), z = u * Math.sin(LAKE.rot) + v * Math.cos(LAKE.rot); i ? sh.lineTo(x, -z) : sh.moveTo(x, -z); }
  const geo = new T.ShapeGeometry(sh, 2); geo.rotateX(-Math.PI / 2);
  const m = mesh(geo, new T.MeshStandardMaterial({ color: '#40688a', roughness: 0.25, metalness: 0, envMapIntensity: 0.6 }), ENV, [LAKE.x, LAKE.y + 0.03, LAKE.z]);
  m.renderOrder = 1; m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2;
})();

/* ---------- Piste 06/24, Anflugbefeuerung, PAPI, Dörfer ---------- */
const RWY = group(ENV, [THR.x, THR_FT * FTK, THR.z]);
RWY.rotation.y = -Math.atan2(dirT(RWY_TRK).z, dirT(RWY_TRK).x);   // +x des Halters = Pistenrichtung 240
(function runway() {
  const asph = mStd('#3f444c', { roughness: 0.9, envMapIntensity: 0.2 }), wht = new T.MeshBasicMaterial({ color: '#f4f4f4' });
  mesh(new T.BoxGeometry(RWY_LEN, 0.006, 0.045), asph, RWY, [RWY_LEN / 2, 0.001, 0]);
  mesh(new T.BoxGeometry(RWY_LEN + 0.1, 0.004, 0.09), mStd('#7e8a6e', { roughness: 1 }), RWY, [RWY_LEN / 2, -0.001, 0]);
  for (let u = 0.12; u < RWY_LEN - 0.1; u += 0.06) mesh(new T.BoxGeometry(0.03, 0.0008, 0.0009), wht, RWY, [u, 0.0045, 0]);
  for (const e of [0.012, RWY_LEN - 0.012]) for (let k = -7; k <= 7; k++) if (k) mesh(new T.BoxGeometry(0.03, 0.0008, 0.0018), wht, RWY, [e + (e > 1 ? -0.015 : 0.015), 0.0045, k * 0.0028]);
  for (const e of [0.3, RWY_LEN - 0.3]) for (const s of [-1, 1]) mesh(new T.BoxGeometry(0.045, 0.0008, 0.006), wht, RWY, [e, 0.0045, s * 0.011]);
  // Rollweg, Vorfeld, Halle
  mesh(new T.BoxGeometry(RWY_LEN * 0.8, 0.004, 0.018), asph, RWY, [RWY_LEN / 2, 0.0005, 0.12]);
  mesh(new T.BoxGeometry(0.4, 0.004, 0.09), mStd('#9aa0a6', { roughness: 0.9 }), RWY, [1.3, 0.0005, 0.19]);
  mesh(new T.BoxGeometry(0.09, 0.022, 0.05), mStd('#d9dde2', { roughness: 0.6 }), RWY, [1.1, 0.011, 0.26]);
  mesh(new T.BoxGeometry(0.06, 0.03, 0.03), mStd('#c4c9cf', { roughness: 0.6 }), RWY, [1.45, 0.015, 0.25]);
  // Anflugbefeuerung: 900 m Mittellinie mit Querbalken, PAPI links
  const L = new T.MeshBasicMaterial({ color: '#fff7d6' }), geoL = new T.BoxGeometry(0.006, 0.004, 0.006);
  for (let u = 0.03; u <= 0.9; u += 0.03) for (const k of [-1, 0, 1]) mesh(geoL, L, RWY, [-u, hAt(THR.x - dirT(RWY_TRK).x * u, THR.z - dirT(RWY_TRK).z * u) - THR_FT * FTK + 0.006, k * 0.003]);
  for (const u of [0.3, 0.6]) for (let k = -5; k <= 5; k++) mesh(geoL, L, RWY, [-u, 0.006, k * 0.004]);
  const papi = [new T.MeshBasicMaterial({ color: '#ff4040' }), new T.MeshBasicMaterial({ color: '#ffffff' })];
  for (let k = 0; k < 4; k++) mesh(new T.BoxGeometry(0.008, 0.005, 0.006), papi[k < 2 ? 0 : 1], RWY, [0.32, 0.004, -0.04 - k * 0.01]);
})();
// Häuser in den Dörfern (Kästen mit Dach), als Instanzen
(function houses() {
  const R = rnd(5), base = new T.BoxGeometry(0.014, 0.008, 0.01); base.translate(0, 0.004, 0);
  const roof = new T.ConeGeometry(0.011, 0.006, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1, 1, 0.75); roof.translate(0, 0.011, 0);
  const pts = [], towns = [[1.2, 1.4, 1.6], [6, -4.8, 0.9], [-3.6, 6.4, 1.1], [-9.5, 3.5, 0.8], [13, -6.8, 1.0], [18, -13, 0.9], [21, -4, 1.1], [-1.8, -14, 0.6], [-3, 2.5, 0.7]];
  for (const [x, z, s] of towns) for (let k = 0; k < 70 * s * s; k++) { const a = R() * TAU, d = Math.sqrt(R()) * s * 0.5, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (Math.abs(((px - THR.x) * 0.5 + (pz - THR.z) * 0.866)) < 0.15 && ((px - THR.x) * -0.866 + (pz - THR.z) * 0.5) > -0.3) continue; pts.push([px, hAt(px, pz), pz, R() * Math.PI, 0.8 + R() * 0.8]); }
  const mk = (geo, c) => { const m = new T.InstancedMesh(geo, mStd(c, { roughness: 0.8, envMapIntensity: 0.3 }), pts.length), m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1); pts.forEach((p, i) => { q.setFromAxisAngle(V(0, 1, 0), p[3]); sc.setScalar(p[4]); m4.compose(V(p[0], p[1], p[2]), q, sc); m.setMatrixAt(i, m4); }); m.raycast = () => {}; ENV.add(m); return m; };
  mk(base, '#e9e1d4'); mk(roof, '#9c4a34');
})();
