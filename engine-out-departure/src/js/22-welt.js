// Inntal und Seefelder Sattel mit echtem Gelände und Satellitenbild, die Alpen ringsum, Piste 26 von Innsbruck, Häuser und Wald.
const rnd = rng;
const NOISE_GLSL = `
float h21(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.9375; }`;
const HAZE_GLSL = `uniform vec3 uFogC, uHor; uniform float uDark; float hazeF(float d){ return 1.0 - exp(-pow(d / (58.0 + cameraPosition.y * 5.0), 1.5)); }`;
const texU = { tN: { value: null }, tF: { value: null }, uOnN: { value: 0 }, uOnF: { value: 0 } }, wU = { uSun: { value: SUN }, uFogC: { value: new T.Color() }, uDark: { value: 0 }, uHor: skyU.uHor, uAc: { value: new T.Vector4(0, 0, 0, 0) } }, texOK = [];
{ let left = 2; const done = () => { dirty = true; if (--left <= 0) $('#load').classList.add('done'); };
  const ld = (n, k, on) => new T.TextureLoader().load(n, t => { t.flipY = false; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; texU[k].value = t; texU[on].value = 1; texOK.forEach(f => f(k, t.image)); done(); }, undefined, () => { fail('The satellite image could not be loaded. Please reload the page.'); });
  ld('inntal.webp', 'tN', 'uOnN'); ld('alpen.webp', 'tF', 'uOnF'); }
const UVG = (n, g) => `vec2 ${n}(vec2 p){ return (p - vec2(${g.x0.toFixed(3)}, ${g.z0.toFixed(3)})) / vec2(${(g.x1 - g.x0).toFixed(3)}, ${(g.z1 - g.z0).toFixed(3)}); }`;
/* ---------- Gelände ---------- */
// Am Rand des feinen Gitters geht die Höhe in das grobe über, damit keine Spalte bleibt
const smoothRwy = (x, z, h) => { const u = along(x, z), v = Math.abs(aside(x, z)), du = Math.max(0, -0.12 - u, u - RWY.km - 0.12), d = Math.max(du, v - 0.07), k = 1 - sstep(0, 0.16, d); return lerp(h, rwyFt(u) * FTM - 0.7, k); };
const landM = (x, z) => { if (!inG(TER, x, z)) return gridAt(FAR, x, z); const e = Math.min(x - TER.x0, TER.x1 - x, z - TER.z0, TER.z1 - z), k = sstep(0, 1.2, e), h = smoothRwy(x, z, gridAt(TER, x, z)); return k >= 1 ? h : lerp(gridAt(FAR, x, z), h, k); };
const landY = (x, z) => landM(x, z) / 1000;   // km, was gezeichnet ist
const landMat = near_ => new T.ShaderMaterial({ uniforms: Object.assign({}, texU, wU), extensions: { derivatives: true },
  vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tN, tF; uniform float uOnN, uOnF; uniform vec3 uSun; uniform vec4 uAc; varying vec3 vP; varying vec3 vN;${NOISE_GLSL}${HAZE_GLSL}${UVG('uvN', TER)}${UVG('uvF', FAR)}
void main(){
  ${near_ ? '' : `if (vP.x > ${(TER.x0 + 0.01).toFixed(2)} && vP.x < ${(TER.x1 - 0.01).toFixed(2)} && vP.z > ${(TER.z0 + 0.01).toFixed(2)} && vP.z < ${(TER.z1 - 0.01).toFixed(2)}) discard;`}
  float D = distance(cameraPosition, vP), px = length(fwidth(vP.xz)); vec3 c = ${near_ ? 'texture2D(tN, uvN(vP.xz)).rgb' : 'texture2D(tF, uvF(vP.xz)).rgb'}; ${near_ ? 'if (uOnN < 0.5)' : 'if (uOnF < 0.5)'} c = vec3(0.36, 0.42, 0.30);
  float gr = smoothstep(0.01, 0.09, c.g - max(c.r, c.b)), wood = gr * (1.0 - smoothstep(0.26, 0.36, c.g)); vec2 p = vP.xz * 1000.0; float nr = 1.0 - smoothstep(0.6, 5.0, D);
  c *= 1.0 + nr * ((0.16 + 0.20 * gr) * (fb(p / 2.3) - 0.5) * (1.0 - smoothstep(0.0006, 0.003, px)) + 0.36 * (fb(p / 13.0) - 0.5) + 0.7 * wood * (vn(p / 6.0) - 0.5) * (1.0 - smoothstep(0.003, 0.008, px)));
  float rock = 1.0 - smoothstep(0.62, 0.86, normalize(vN).y); c *= 1.0 + rock * 0.30 * (fb(vec2(vP.x * 26.0 + vP.z * 9.0, vP.y * 60.0)) - 0.5) * (1.0 - smoothstep(0.01, 0.05, px));
  float s = clamp(dot(normalize(vN), uSun), 0.0, 1.0); c *= 0.74 + 0.42 * s; c = mix(c, c * vec3(0.17, 0.21, 0.34), uDark);
  if (uDark > 0.5) { vec2 g = floor(p / 48.0); float on = step(0.78, h21(g)) * smoothstep(0.30, 0.42, min(c.r, c.b) / 0.2) * (1.0 - gr) * step(vP.y, 1.3); c += vec3(1.0, 0.72, 0.4) * on * (1.0 - smoothstep(0.05, 0.2, length(fract(p / 48.0) - 0.5))) * 0.8; }
  if (uAc.w > 0.5) { float dh = (vP.y - uAc.y) / 0.0003048, L = dot(c, vec3(0.33)); vec3 t = dh > 0.0 ? vec3(0.95, 0.14, 0.12) : dh > -1000.0 ? vec3(0.98, 0.74, 0.10) : vec3(0.15, 0.62, 0.30); float k = dh > -1000.0 ? 0.62 : dh > -2000.0 ? 0.42 : 0.10; float ln = smoothstep(0.75, 0.95, 1.0 - abs(fract(vP.y / 0.1) - 0.5) * 2.0 - 0.0) * 0.0; c = mix(c, t * (0.35 + 1.1 * L), k * (1.0 - smoothstep(24.0, 40.0, distance(uAc.xz, vP.xz)))) + ln; }
  gl_FragColor = vec4(mix(c, mix(uFogC, uHor, 0.4), hazeF(D)), 1.0);
}` });
function gridMesh(g, mat, hf) {
  const nx = g.nx, nz = g.nz, d = g.d, P = new Float32Array(nx * nz * 3), N = new Float32Array(nx * nz * 3), I = new Uint32Array((nx - 1) * (nz - 1) * 6), H = new Float32Array(nx * nz); let q = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) H[j * nx + i] = hf(g.x0 + i * d, g.z0 + j * d, j * nx + i);
  for (let j = 0, v = 0; j < nz; j++) for (let i = 0; i < nx; i++, v += 3) { const k = j * nx + i; P[v] = g.x0 + i * d; P[v + 1] = H[k]; P[v + 2] = g.z0 + j * d; const a = H[i ? k - 1 : k] - H[i < nx - 1 ? k + 1 : k], b = H[j ? k - nx : k] - H[j < nz - 1 ? k + nx : k], L = Math.hypot(a, 2 * d, b); N[v] = a / L; N[v + 1] = 2 * d / L; N[v + 2] = b / L; }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, e = c + 1; if (Math.abs(H[a] - H[e]) < Math.abs(H[b] - H[c])) { I[q++] = a; I[q++] = c; I[q++] = e; I[q++] = a; I[q++] = e; I[q++] = b; } else { I[q++] = a; I[q++] = c; I[q++] = b; I[q++] = b; I[q++] = c; I[q++] = e; } }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); G.setIndex(new T.BufferAttribute(I, 1)); const m = new T.Mesh(G, mat); m.raycast = () => {}; m.renderOrder = -6; scene.add(m); return m;
}
gridMesh(TER, landMat(true), (x, z, k) => (Math.min(x - TER.x0, TER.x1 - x, z - TER.z0, TER.z1 - z) < 0.01 ? gridAt(FAR, x, z) / 1000 : landY(x, z)));
gridMesh(FAR, landMat(false), (x, z, k) => FAR.H[k] / 1000);
// Boden unter allem bis zum Horizont
{ const m = mesh(new T.CircleGeometry(900, 64), new T.MeshBasicMaterial({ color: '#c6d6e6' }), scene, [0, 0.2, 0], [-Math.PI / 2, 0, 0]); m.renderOrder = -9; m.raycast = () => {}; themeHooks.push(() => m.material.color.set(TH.fog).lerp(skyU.uHor.value, 0.4)); }
themeHooks.push(d => { wU.uFogC.value.set(TH.fog); wU.uDark.value = d ? 1 : 0; });

/* ---------- Piste 08/26: Belag, Markierungen, Befeuerung ---------- */
// Gruppe RW3: Ursprung Schwelle 26, +x in Startrichtung, leicht geneigt (1,900 auf 1,913 ft)
const RW3 = group(scene, [0, Y(RWY.ft26), 0]); RW3.rotation.set(0, (90 - RWY.trk) * DEG, 0); { const i = group(RW3); i.rotation.z = Math.atan2(Y(RWY.ft08 - RWY.ft26), RWY.km); RW3.userData.i = i; }
(function piste() {
  const G = RW3.userData.i, L = RWY.km, W_ = 0.045, K = canvasTex(4096, 128), g = K.g, X = u => (u + 0.06) / (L + 0.12) * 4096, Z = v => 64 + v / 0.076 * 128, wh = '#e4e6e4', R = rnd(12), rect = (u, v, l, b, c) => { g.fillStyle = c; g.fillRect(X(u - l / 2), Z(v - b / 2), X(u + l / 2) - X(u - l / 2), b / 0.076 * 128); };
  const MARK = []; const mk = (u, v, l, b) => MARK.push([u, v, l, b]);
  rect(L / 2, 0, L + 0.12, 0.076, '#77736a'); rect(L / 2, 0, L, W_, '#4b4a4b'); for (let i = 0; i < 60; i++) rect(R() * L, (R() - 0.5) * 0.05, 0.03 + R() * 0.2, 0.006 + R() * 0.02, `rgba(${R() < 0.5 ? '30,30,32' : '120,118,112'},.14)`);
  for (let i = 0; i < 380; i++) { const e = R() < 0.6, u = 0.2 + (R() + R()) * 0.36, s = R() < 0.5 ? -1 : 1; rect(e ? u : L - u, s * (0.004 + (R() - 0.5) * 0.004), 0.03 + R() * 0.07, 0.0007, `rgba(16,17,19,${0.06 + R() * 0.16})`); }
  for (const s of [-1, 1]) mk(L / 2, s * 0.0217, L, 0.0009); for (let u = 0.17; u < L - 0.15; u += 0.05) mk(u, 0, 0.03, 0.0009);
  for (const e of [0, 1]) { const q = u => (e ? L - u : u); for (let i = -8; i <= 8; i++) if (i) mk(q(0.024), i * 0.0024, 0.03, 0.0018); for (const s of [-1, 1]) { mk(q(0.4), s * 0.0125, 0.06, 0.009); for (const [u, n] of [[0.15, 3], [0.3, 2], [0.55, 2], [0.7, 1]]) for (let i = 0; i < n; i++) mk(q(u), s * (0.0105 + i * 0.0042), 0.0225, 0.003); } }
  for (const m of MARK) rect(...m, wh);
  K.t.needsUpdate = true; const geo = new T.PlaneGeometry(L + 0.12, 0.076); geo.rotateX(-Math.PI / 2); const pm = new T.MeshLambertMaterial({ map: K.t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); themeHooks.push(d => pm.color.set(d ? '#5a6472' : '#ffffff')); const a = mesh(geo, pm, G, [L / 2, 0.0008, 0]); a.renderOrder = -4;
  const pos = []; for (const [u, v, l, b] of MARK) { const x0 = u - l / 2, x1 = u + l / 2, c = v - b / 2, d = v + b / 2; pos.push(x0, 0, c, x0, 0, d, x1, 0, d, x0, 0, c, x1, 0, d, x1, 0, c); } const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); const mm = new T.MeshBasicMaterial({ color: '#e2e4e2', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); themeHooks.push(d => mm.color.set(d ? '#8d959c' : '#e2e4e2')); mesh(mg, mm, G, [0, 0.0011, 0]).renderOrder = -3;
  // Pistenzahlen als eigene kleine Flächen
  for (const [t, u, r] of [['26', 0.075, 0], ['08', L - 0.075, Math.PI]]) { const N = canvasTex(256, 256); N.g.fillStyle = wh; N.g.font = '700 250px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; N.g.textAlign = 'center'; N.g.textBaseline = 'middle'; N.g.fillText(t, 128, 136); N.t.needsUpdate = true; const q = new T.PlaneGeometry(0.02, 0.02); q.rotateX(-Math.PI / 2); q.rotateY(r - Math.PI / 2); mesh(q, new T.MeshBasicMaterial({ map: N.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), G, [u, 0.0012, 0]).renderOrder = -3; }
  // Lichter als runde Punkte in fester Bildgrösse
  const RT = (() => { const k = canvasTex(32, 32), q = k.g.createRadialGradient(16, 16, 2, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(0.55, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); k.g.fillStyle = q; k.g.fillRect(0, 0, 32, 32); k.t.needsUpdate = true; return k.t; })(), pr = renderer.getPixelRatio();
  const dots = (A, c, s) => { const p = []; for (const q of A) p.push(q[0], 0.0022, q[1]); const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Points(h, new T.PointsMaterial({ color: c, size: s * pr, sizeAttenuation: false, map: RT, transparent: true, depthWrite: false })); m.raycast = () => {}; m.renderOrder = 2; G.add(m); return m; };
  const ed = []; for (let u = 0; u <= L + 0.01; u += 0.06) for (const s of [-1, 1]) ed.push([u, s * 0.024]); dots(ed, '#fff4cf', 2.2); for (const e of [0, L]) dots([...Array(13)].map((_, i) => [e, (i - 6) * 0.0037]), '#38d07a', 2.6);
})();

/* ---------- Häuser: Lage, Grösse und Höhe echt (OpenStreetMap über Overture Maps), Form einfach mit Satteldach ---------- */
const HAUS = (() => {
  const s = atob(window.INNHAUS), n = Math.min(s.length / 8, COARSE ? 6000 : 1e9), D = new DataView(Uint8Array.from(s, c => c.charCodeAt(0)).buffer), A = new Float32Array(n * 4), B = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const o = i * 8, x = D.getInt16(o, true) / 2000, z = D.getInt16(o + 2, true) / 2000, l = D.getUint8(o + 4), w = D.getUint8(o + 5); A.set([x, landY(x, z) - 0.001, z, D.getUint8(o + 6) / 255 * Math.PI], i * 4); B.set([l / 1000, D.getUint8(o + 7) / 2000, w / 1000, (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1], i * 4); }
  // Einheitshaus: Wände 0…1, Dach mit First entlang x; aT: 0 Wand, 1 Dach
  const P = [], N = [], K = [], q = (a, b, c, d, nn, t) => { for (const v of [a, b, c, a, c, d]) { P.push(...v); N.push(...nn); K.push(t); } }, h = 0.5;
  q([-h, 0, h], [h, 0, h], [h, 1, h], [-h, 1, h], [0, 0, 1], 0); q([h, 0, -h], [-h, 0, -h], [-h, 1, -h], [h, 1, -h], [0, 0, -1], 0); q([h, 0, h], [h, 0, -h], [h, 1, -h], [h, 1, h], [1, 0, 0], 0); q([-h, 0, -h], [-h, 0, h], [-h, 1, h], [-h, 1, -h], [-1, 0, 0], 0);
  q([-0.54, 0.98, 0.58], [0.54, 0.98, 0.58], [0.54, 2, 0], [-0.54, 2, 0], [0, 0.8, 0.6], 1); q([0.54, 0.98, -0.58], [-0.54, 0.98, -0.58], [-0.54, 2, 0], [0.54, 2, 0], [0, 0.8, -0.6], 1); for (const e of [-1, 1]) { P.push(e * h, 1, h, e * h, 1, -h, e * h, 1.9, 0); for (let i = 0; i < 3; i++) { N.push(e, 0, 0); K.push(0); } }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aT', new T.Float32BufferAttribute(K, 1)); g.setAttribute('aA', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('aB', new T.InstancedBufferAttribute(B, 4)); g.instanceCount = n;
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: wU, extensions: { derivatives: true }, side: T.DoubleSide,
    vertexShader: 'attribute float aT; attribute vec4 aA, aB; varying vec3 vP, vN, vL; varying vec3 vT; void main(){ float flat_ = step(0.0009, aB.x * aB.z); float rf = flat_ > 0.5 ? 0.0004 : aB.z * 0.30; vec3 q = vec3(position.x * aB.x, position.y > 1.5 ? aB.y + rf : position.y * aB.y, position.z * aB.z); float c = cos(aA.w), s = sin(aA.w); vec3 w = vec3(c * q.x - s * q.z, q.y, s * q.x + c * q.z) + aA.xyz; vN = vec3(c * normal.x - s * normal.z, normal.y, s * normal.x + c * normal.z); if (flat_ > 0.5 && aT > 0.5) vN = vec3(0.0, 1.0, 0.0); vP = w; vL = vec3(abs(normal.x) > 0.5 ? q.z : q.x, q.y, aB.w); vT = vec3(aT, flat_, aB.y); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
    fragmentShader: `uniform vec3 uSun; varying vec3 vP, vN, vL; varying vec3 vT;${NOISE_GLSL}${HAZE_GLSL}
void main(){ float r = vL.z, r2 = fract(r * 7.31), D = distance(cameraPosition, vP), lit = 0.0; vec3 c;
  if (vT.x > 0.5) c = vT.y > 0.5 ? mix(vec3(0.60, 0.61, 0.62), vec3(0.72, 0.71, 0.68), r) : r < 0.55 ? mix(vec3(0.42, 0.27, 0.21), vec3(0.56, 0.35, 0.26), r2) : mix(vec3(0.33, 0.31, 0.31), vec3(0.46, 0.43, 0.41), r2);
  else { c = r2 < 0.6 ? vec3(0.86, 0.84, 0.79) : r2 < 0.8 ? vec3(0.84, 0.77, 0.64) : vec3(0.70, 0.72, 0.74); if (vT.y < 0.5 && vL.y > vT.z * 0.62 && r < 0.4) c = vec3(0.40, 0.28, 0.20);
    vec2 q = vec2(vL.x / 0.0032, vL.y / 0.0029), f = fract(q), aa = fwidth(q); float w = step(0.28, f.x) * step(f.x, 0.72) * step(0.32, f.y) * step(f.y, 0.8) * (1.0 - smoothstep(0.4, 1.0, max(aa.x, aa.y))); c = mix(c, vec3(0.22, 0.26, 0.31), w * 0.85); lit = w * step(0.6, h21(floor(q) + r * 91.0)); }
  c *= 0.60 + 0.50 * max(dot(normalize(vN), uSun), 0.0); c = mix(c, c * vec3(0.17, 0.21, 0.34) + vec3(1.0, 0.74, 0.42) * lit * 0.8, uDark); gl_FragColor = vec4(mix(c, mix(uFogC, uHor, 0.4), hazeF(D)), 1.0); }` })); m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = -3; scene.add(m); return m;
})();

/* ---------- Wald um die Kamera: Bäume stehen, wo das Bild dunkelgrün ist ---------- */
const TREES = (() => {
  const R = COARSE ? 0.8 : 1.5, CELL = COARSE ? 0.022 : 0.0165, MAX = COARSE ? 5000 : 20000, dum = new T.Object3D(), col = new T.Color(); let mask = null; const mw = 2400, mh = 1300, last = V(99, 0, 99);
  const p = [], n = [], c = [], ring = (r, y0, y1, s) => { const K = 6; for (let k = 0; k < K; k++) { const a = k / K * TAU, b = (k + 1) / K * TAU; for (const v of [[Math.cos(a) * r, y0, Math.sin(a) * r], [0, y1, 0], [Math.cos(b) * r, y0, Math.sin(b) * r]]) { p.push(...v); const L = Math.hypot(v[0], 0.4 * r, v[2]) || 1; n.push(v[0] / L, 0.5, v[2] / L); const t = v[1] === y1 ? 1.15 * s : 0.62 * s; c.push(t, t, t); } } };
  ring(0.2, 0.05, 0.45, 0.78); ring(0.16, 0.3, 0.72, 0.9); ring(0.1, 0.58, 1, 1.1);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  const M0 = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); themeHooks.push(d => M0.color.set(d ? '#6f7c92' : '#ffffff')); const im = new T.InstancedMesh(g, M0, MAX); im.count = 0; im.frustumCulled = false; im.raycast = () => {}; scene.add(im); im.setColorAt(0, col);
  texOK.push((k, img) => { if (k !== 'tN') return; try { const q = canvasTex(mw, mh).g; q.drawImage(img, 0, 0, mw, mh); const d = q.getImageData(0, 0, mw, mh).data; mask = new Uint8Array(mw * mh); for (let i = 0; i < mw * mh; i++) { const r = d[i * 4], e = d[i * 4 + 1], b = d[i * 4 + 2]; mask[i] = e >= r - 2 && e > b - 2 && r + e + b < 235 ? 1 : 0; } last.set(99, 0, 99); } catch (e) { mask = null; } });
  function build(x0, z0) {
    let m = 0; const i0 = Math.floor((x0 - R) / CELL), i1 = Math.ceil((x0 + R) / CELL), j0 = Math.floor((z0 - R) / CELL), j1 = Math.ceil((z0 + R) / CELL);
    for (let j = j0; j < j1 && m < MAX; j++) for (let i = i0; i < i1 && m < MAX; i++) {
      let h = (i * 374761393 + j * 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); const a = ((h ^ h >>> 16) >>> 0) / 4294967296, b = (h >>> 8 & 255) / 255, x = (i + a) * CELL, z = (j + b) * CELL, d = Math.hypot(x - x0, z - z0) / R; if (d > 1 || Math.abs(aside(x, z)) < 0.12 && along(x, z) < 2.3 && along(x, z) > -0.3) continue;
      const u = Math.floor((x - TER.x0) / (TER.x1 - TER.x0) * mw), v = Math.floor((z - TER.z0) / (TER.z1 - TER.z0) * mh); if (u < 0 || v < 0 || u >= mw || v >= mh || !mask[v * mw + u]) continue; const y = landY(x, z); if (y > 1.95) continue;
      const s = (0.018 + 0.013 * a) * (1 - sstep(0.7, 1, d)) * (1 - 0.4 * sstep(1.6, 1.95, y)); if (s < 0.002) continue; dum.position.set(x, y - 0.001, z); dum.rotation.y = a * 6; dum.scale.set(s * (0.85 + 0.4 * b), s, s * (0.85 + 0.4 * b)); dum.updateMatrix(); im.setMatrixAt(m, dum.matrix); col.setRGB(0.19 + 0.10 * a, 0.27 + 0.10 * b, 0.15 + 0.05 * a); im.setColorAt(m, col); m++;
    }
    im.count = m; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
  }
  return { im, step(q) { const g = q.y - landY(q.x, q.z); im.visible = !!mask && g < 1.0; if (!im.visible || Math.hypot(q.x - last.x, q.z - last.z) < R * 0.16) return; last.copy(q); build(q.x, q.z); } };
})();
function world() { const a = S.ac; wU.uAc.value.set(a.x, Y(a.ft), a.z, S.taws && !S.quiz ? 1 : 0); TREES.step(camera.position); HAUS.visible = Math.hypot(camera.position.x + 4, camera.position.z) < 45; }
