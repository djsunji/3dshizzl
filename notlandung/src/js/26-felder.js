// Felder: Umriss und Name, dazu Oberflächen, die das Luftbild nicht so zeigt (Furchen, Mais, Weide). Alles als dünne Decke über dem Gelände.
const FM = {}, FLINE = tubes(3), FLINE2 = tubes(1.8); FLINE.renderOrder = 5; FLINE2.renderOrder = 5; scene.add(FLINE, FLINE2);
const fEdge = (F, h) => { const p = []; for (let i = 0; i < 4; i++) { const a = F.c[i], b = F.c[(i + 1) % 4]; for (let k = 0; k < 14; k++) { const x = lerp(a[0], b[0], k / 14), z = lerp(a[1], b[1], k / 14); p.push(V(x, hAt(x, z) + h, z)); } } return p; };
const FELD_FS = `uniform float uK, uNight, uFogD; uniform vec3 uSun, uFog; uniform vec2 uDir; varying vec3 vP; varying float vH;
${TERR_GLSL}
void main(){ float d = distance(cameraPosition, vP); vec2 m = vec2(dot(vP.xz, vec2(-uDir.y, uDir.x)), dot(vP.xz, uDir)) * 1000.0; vec3 c;   // m.x quer, m.y längs
  float big = vn(m * 0.013) * 0.6 + vn(m * 0.05) * 0.4, fine = vn(m * 1.7) * 0.5 + vn(m * 5.3) * 0.5;
  if (uK < 0.5) { float w = fwidth(m.x) * 1.2, f = 0.5 + 0.5 * cos(m.x * 12.566), a = 1.0 - smoothstep(0.12, 0.42, w), b = 0.5 + 0.5 * cos(m.x * 2.094 + vn(m * 0.07) * 0.8); c = mix(vec3(0.235, 0.175, 0.130), vec3(0.44, 0.345, 0.26), big * 0.55 + 0.45 * mix(0.5, f, a)); c *= (0.80 + 0.32 * fine) * (0.93 + 0.1 * b * (1.0 - smoothstep(0.5, 2.0, w))); }
  else if (uK < 1.5) { float w = fwidth(m.x), f = 0.5 + 0.5 * cos(m.x * 8.378), a = 1.0 - smoothstep(0.15, 0.5, w); c = mix(vec3(0.115, 0.215, 0.065), vec3(0.33, 0.46, 0.15), big * 0.4 + 0.25 * fine + 0.35 * mix(0.55, f, a)); c = mix(c, vec3(0.62, 0.58, 0.27), smoothstep(0.62, 0.95, vn(m * vec2(1.3, 2.1))) * 0.35); c *= mix(0.45, 1.0, vH); }
  else { c = mix(vec3(0.30, 0.41, 0.17), vec3(0.50, 0.58, 0.27), big * 0.7 + fine * 0.3); c *= 0.94 + 0.12 * step(0.5, fract(m.x / 9.0)); }
  float s = clamp(uSun.y + 0.1, 0.0, 1.0); c *= 0.86 + 0.32 * s; c = mix(c, c * vec3(0.3, 0.38, 0.58), uNight); c = reachCol(c, vP); gl_FragColor = vec4(mix(c, uFog, 1.0 - exp(-pow(d * uFogD, 1.25))), 1.0); }`;
function fieldSheet(F, k, h) {                         // k 0 Furchen, 1 Mais (Block mit Höhe), 2 Weide
  const n = 26, P = [], H = [], I = [], at = (u, v) => { const a = [lerp(F.c[0][0], F.c[1][0], u), lerp(F.c[0][1], F.c[1][1], u)], b = [lerp(F.c[3][0], F.c[2][0], u), lerp(F.c[3][1], F.c[2][1], u)]; return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; };
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const [x, z] = at(i / n, j / n); P.push(x, hAt(x, z) + h + (k === 1 ? 0.0002 * Math.sin(i * 5.1 + j * 3.3) : 0), z); H.push(1); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
  if (k === 1) for (const [f, g] of [[t => [t, 0], 1], [t => [t, 1], -1], [t => [0, t], -1], [t => [1, t], 1]]) { const o = P.length / 3; for (let i = 0; i <= n; i++) { const [x, z] = at(...f(i / n)); P.push(x, hAt(x, z) + h, z, x, hAt(x, z) - 0.0003, z); H.push(0.9, 0); } for (let i = 0; i < n; i++) { const a = o + i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aH', new T.Float32BufferAttribute(H, 1)); g.setIndex(I);
  const m = new T.ShaderMaterial({ uniforms: { uK: { value: k }, uDir: { value: new T.Vector2(Math.sin(F.dir * DEG), -Math.cos(F.dir * DEG)) }, uNight: terrU.uNight, uFogD: terrU.uFogD, uSun: terrU.uSun, uFog: terrU.uFog, uReach: terrU.uReach, uAc: terrU.uAc, uGl: terrU.uGl }, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, extensions: { derivatives: true },
    vertexShader: 'attribute float aH; varying vec3 vP; varying float vH; void main(){ vP = position; vH = aH; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', fragmentShader: FELD_FS });
  const q = mesh(g, m, scene); q.renderOrder = 1; return q;
}
const MAIS = 0.0015;
FM.plough = fieldSheet(FIELDS.plough, 0, 0.0002); FM.crop = fieldSheet(FIELDS.crop, 1, MAIS); FM.slope = fieldSheet(FIELDS.slope, 2, 0.0002);
FM.mp = fieldSheet(FIELDS.meadow, 0, 0.0002); FM.mc = fieldSheet(FIELDS.meadow, 1, MAIS);      // Lektion «Surface»: dieselbe Wiese als Acker oder Mais
// Mais aus der Nähe: Pflanzen rund um das Flugzeug; Gras: Halme um das Flugzeug
const _tuft = (n, h, w, lean, seed, c0, c1) => { const r = rng(seed), P = [], C = [], a = new T.Color(c0), b = new T.Color(c1), q = new T.Color(); for (let i = 0; i < n; i++) { const t = r() * TAU, x = (r() - 0.5) * 2 * w, z = (r() - 0.5) * 2 * w, l = h * (0.55 + 0.45 * r()), d = lean * l * (0.3 + r()), bw = h * 0.045 * (0.7 + r()), cs = Math.cos(t), sn = Math.sin(t), m = 0.55; q.copy(a).lerp(b, r());
  P.push(x - sn * bw, 0, z + cs * bw, x + sn * bw, 0, z - cs * bw, x + cs * d * 0.35, l * m, z + sn * d * 0.35, x + sn * bw, 0, z - cs * bw, x + cs * d * 0.35 + sn * bw * 0.8, l * m, z + sn * d * 0.35 - cs * bw * 0.8, x + cs * d * 0.35, l * m, z + sn * d * 0.35, x + cs * d * 0.35, l * m, z + sn * d * 0.35, x + cs * d * 0.35 + sn * bw * 0.8, l * m, z + sn * d * 0.35 - cs * bw * 0.8, x + cs * d, l, z + sn * d); for (const k of [0.5, 0.5, 0.85, 0.5, 0.85, 0.85, 0.85, 0.85, 1.12]) C.push(q.r * k, q.g * k, q.b * k); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; };
const NAH = (() => {
  const mk = (geo, max) => { const m = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), max); m.count = 0; m.frustumCulled = false; m.raycast = () => {}; scene.add(m); themeHooks.push(d => m.material.color.set(d ? '#4a5876' : '#ffffff')); return m; };
  const gr = mk(_tuft(9, 0.00022, 0.0007, 0.7, 5, '#5c7c33', '#93a850'), COARSE ? 5000 : 12000), ma = mk(_tuft(16, 0.0019, 0.0007, 0.35, 9, '#476b22', '#8a9c3c'), COARSE ? 2600 : 6000), D = new T.Object3D(); let last = V(99, 0, 99), key = '';
  function put(m, cx, cz, R, cell, ok, row) { let n = 0; const mx = m.instanceMatrix.count, i0 = Math.floor((cx - R) / cell), i1 = Math.ceil((cx + R) / cell), j0 = Math.floor((cz - R) / cell), j1 = Math.ceil((cz + R) / cell);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1 && n < mx; i++) { let h = (i * 374761393 + j * 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); const a = ((h ^ h >>> 16) >>> 0) / 4294967296, b = (h >>> 8 & 255) / 255, x = (i + (row ? 0.5 : a)) * cell, z = (j + b) * cell, d = Math.hypot(x - cx, z - cz) / R; if (d > 1 || !ok(x, z)) continue; const s = (0.75 + 0.5 * a) * (1 - sstep(0.75, 1, d)); D.position.set(x, hAt(x, z), z); D.rotation.y = a * 6.3; D.scale.setScalar(Math.max(0.01, s)); D.updateMatrix(); m.setMatrixAt(n++, D.matrix); } m.count = n; m.instanceMatrix.needsUpdate = true; }
  return { gr, ma, step() {
    const p = S.ac, low = p.ft - p.g < 160 && !inCab(S.view), k = S.field + S.surf; gr.visible = ma.visible = low; if (!low) return; if (Math.hypot(p.x - last.x, p.z - last.z) < 0.012 && key === k) return; key = k; last.set(p.x, 0, p.z);
    const u = Math.sin(p.trk * DEG), v = -Math.cos(p.trk * DEG), cx = p.x + u * 0.03, cz = p.z + v * 0.03, sf = (x, z) => surfAt(x, z, S.surf ? { k: S.field, surf: S.surf } : null);
    put(gr, cx, cz, COARSE ? 0.06 : 0.09, COARSE ? 0.0017 : 0.0015, (x, z) => { const q = sf(x, z); return q === 'grass' || q === 'field'; }); put(ma, cx, cz, COARSE ? 0.06 : 0.09, 0.0021, (x, z) => sf(x, z) === 'crop', 1);
  } };
})();
let fieldK = '';
function drawFields() {
  const k = [S.field, S.fields, S.mode, S.surf].join(); if (k === fieldK) return; fieldK = k; const L = [], M = [], pf = S.mode === 'pfl', t = pf ? S.field : S.mode === 'efato' && S.choice === 'ahead' ? 'ahead' : '';
  for (const f in FIELDS) { if (f === t) L.push({ p: fEdge(FIELDS[f], 0.003), c: '#46f08d', closed: true }); else if (S.fields && f !== 'ahead') M.push({ p: fEdge(FIELDS[f], 0.003), c: '#ffffff', a: 0.9, closed: true }); }
  tubeGeo(L, FLINE.geometry); tubeGeo(M, FLINE2.geometry); FM.mp.visible = pf && S.field === 'meadow' && S.surf === 'plough'; FM.mc.visible = pf && S.field === 'meadow' && S.surf === 'crop';
}
