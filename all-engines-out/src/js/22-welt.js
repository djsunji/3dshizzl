// Meer, Terceira mit echtem Gelände und Satellitenbild, die Nachbarinseln, Piste 15/33 von Lajes.
// Das Meer wird zuerst und ohne Tiefe gezeichnet, die Inseln darüber. Beim Wassern kommt ein Stück bewegtes Meer mit Dünung und Tiefe dazu.
const rnd = rng;
const NOISE_GLSL = `
float h21(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.9375; }`;
const HAZE_GLSL = `uniform vec3 uFogC; uniform float uDark; float hazeF(float d){ return 1.0 - exp(-pow(d / (62.0 + cameraPosition.y * 7.0), 1.35)); }`;
const texU = { tImg: { value: null }, tMask: { value: null }, uOn: { value: 0 } }, wU = { uSun: { value: SUN }, uFogC: { value: new T.Color() }, uDark: { value: 0 }, uHor: skyU.uHor, uTop: skyU.uTop };
{ let left = 2; const done = () => { dirty = true; if (--left <= 0) $('#load').classList.add('done'); };
  const ld = (n, k) => new T.TextureLoader().load(n, t => { t.flipY = false; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; texU[k].value = t; if (k === 'tMask') texU.uOn.value = 1; done(); }, undefined, () => { fail('The satellite image could not be loaded. Please reload the page.'); });
  ld('terceira.webp', 'tImg'); ld('terceira-land.webp', 'tMask'); }
const BOX = { x0: TER.x0, z0: TER.z0, wx: TER.x1 - TER.x0, wz: TER.z1 - TER.z0 };
const UV_GLSL = `vec2 uvT(vec2 p){ return (p - vec2(${BOX.x0.toFixed(2)}, ${BOX.z0.toFixed(2)})) / vec2(${BOX.wx.toFixed(2)}, ${BOX.wz.toFixed(2)}); }`;

/* ---------- Meer ---------- */
// Dünung aus 310°, Wellenlänge 160 m; Wellenhöhe SWH (m). Gleich in JS und im Shader
const SW_K = TAU / 0.16, SW_D = dirT(SWELL + 180), SW_W = 0.62, SWH = 1.7;
const swellY = (x, z, t) => SWH / 2000 * Math.cos((x * SW_D.x + z * SW_D.z) * SW_K - t * SW_W);
const seaU = Object.assign({ uT: { value: 0 }, uC: { value: new T.Vector2() }, uW: { value: new T.Vector3(1, 0, 12) }, uWk: { value: new T.Vector4() }, uWp: { value: new T.Vector4() }, uGr: { value: 0 } }, texU, wU);
const SEA_FS = `uniform sampler2D tMask; uniform float uOn, uT, uGr; uniform vec3 uSun, uHor, uTop, uW; uniform vec4 uWk, uWp; varying vec3 vP;
${NOISE_GLSL}${HAZE_GLSL}${UV_GLSL}
void main(){
  vec2 p = vP.xz; float D = distance(cameraPosition, vP), px = length(fwidth(p)); vec2 wd = uW.xy, wn = vec2(-wd.y, wd.x); vec2 m = vec2(dot(p, wd), dot(p, wn));
  float ph = dot(p, vec2(${SW_D.x.toFixed(5)}, ${SW_D.z.toFixed(5)})) * ${SW_K.toFixed(4)} - uT * ${SW_W.toFixed(3)}, sk = 1.0 - smoothstep(0.012, 0.06, px);
  vec2 g = vec2(${SW_D.x.toFixed(5)}, ${SW_D.z.toFixed(5)}) * -sin(ph) * ${(SWH / 2000 * SW_K).toFixed(5)} * sk * 1.5 * (0.6 + 0.6 * vn(p * 1.7));
  float s = 1.0; for (int i = 0; i < 6; i++) { float L = 0.42 / pow(2.7, float(i)); float k = 1.0 - smoothstep(0.2 * L, 1.0 * L, px); if (k > 0.0) { vec2 q = vec2(m.x / L - uT * (0.03 + 0.12 * float(i)), m.y / (L * 1.9) + float(i) * 7.3); float e = 0.1, a0 = fb(q); g += (wd * (fb(q + vec2(e, 0.0)) - a0) + wn * (fb(q + vec2(0.0, e)) - a0) * 0.55) / e * 0.085 * k * s; } s *= 0.93; }
  vec3 E = normalize(cameraPosition - vP); float low = 1.0 - smoothstep(0.02, 0.35, E.y); vec3 N = normalize(vec3(-g.x, 1.0, -g.y)); float nv = max(dot(N, E), 0.03); vec3 R = reflect(-E, N); R.y = abs(R.y) + 0.02;
  float F = (0.02 + 0.98 * pow(1.0 - nv, 5.0)) * 0.72;
  float big = fb(m * vec2(0.06, 0.13) + 3.0); vec3 deep = mix(vec3(0.045, 0.165, 0.290), vec3(0.060, 0.205, 0.335), big);
  vec2 u = uvT(p); float inb = step(0.0, min(min(u.x, u.y), min(1.0 - u.x, 1.0 - u.y))) * uOn, sh = 0.0, surf = 0.0;
  if (inb > 0.5) { vec2 e = min(u, 1.0 - u); float ed = smoothstep(0.0, 0.05, min(e.x, e.y)); sh = texture2DLodEXT(tMask, u, 5.0).r * ed; float n1 = texture2DLodEXT(tMask, u, 2.0).r; surf = smoothstep(0.03, 0.4, n1 * (0.55 + 0.9 * fb(p * 14.0 + uT * 0.05))) * ed; }
  deep = mix(deep, vec3(0.075, 0.300, 0.360), clamp(sh * 1.4, 0.0, 1.0) * 0.75);
  vec3 sky = mix(uHor, uTop, pow(clamp(R.y, 0.0, 1.0), 0.5)); vec3 c = mix(deep * mix(1.0, 0.16, uDark), sky, F * mix(1.0, 0.55, low));
  float sp = pow(max(dot(normalize(R), uSun), 0.0), 260.0), wide = pow(max(dot(normalize(vec3(R.x, R.y, R.z)), uSun), 0.0), 26.0); c += vec3(1.0, 0.93, 0.80) * (sp * 0.7 + wide * 0.13 * (0.7 + 0.6 * vn(p * 3.0))) * (1.0 - uDark);
  float cr = fb(vec2(m.x / 0.020 - uT * 0.22, m.y / 0.036)) * 0.72 + 0.28 * fb(vec2(m.x / 0.006 - uT * 0.3, m.y / 0.009)); float wk = clamp((uW.z - 7.0) / 34.0, 0.0, 1.0);
  float cap = smoothstep(0.745 - 0.12 * wk, 0.81 - 0.1 * wk, cr) * (1.0 - smoothstep(0.004, 0.03, px)); cap = max(cap, 0.05 * wk * smoothstep(0.004, 0.03, px) * vn(p * 9.0));
  vec2 rl = p - uWk.xy; float al = dot(rl, uWk.zw), la = abs(dot(rl, vec2(-uWk.w, uWk.z))); float wake = uWp.z * smoothstep(-0.006, 0.006, al) * (1.0 - smoothstep(uWp.x - 0.004, uWp.x + 0.012, al)) * (1.0 - smoothstep(uWp.y * 0.35, uWp.y, la + 0.004 * fb(p * 300.0))) * (0.45 + 0.75 * fb(p * 380.0 + uT * 0.1));
  float f = clamp(cap * 0.85 + surf * 0.9 + wake, 0.0, 1.0); c = mix(c, vec3(0.86, 0.90, 0.92) * mix(1.0, 0.10, uDark) * (0.6 + 0.45 * max(dot(N, uSun), 0.0)), f);
  if (uGr > 0.5) { float cy = cos(ph), w = fwidth(ph); c = mix(c, vec3(1.0, 0.86, 0.35), smoothstep(0.93, 0.985, cy) * 0.34 * (1.0 - smoothstep(0.8, 2.2, w))); }   // Kämme der Dünung hervorheben
  gl_FragColor = vec4(mix(c, mix(uFogC, uHor, 0.55), hazeF(D)), 1.0);
}`;
const seaExt = { derivatives: true, shaderTextureLOD: true };
const SEA = mesh(new T.CircleGeometry(900, 96), new T.ShaderMaterial({ uniforms: seaU, extensions: seaExt, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }', fragmentShader: SEA_FS }), scene, null, [-Math.PI / 2, 0, 0]);
SEA.renderOrder = -8; SEA.frustumCulled = false; SEA.raycast = () => {};
// Bewegtes Stück um das Flugzeug: Ringe, innen fein
const PATCH = (() => {
  const NR = COARSE ? 90 : 130, NA = COARSE ? 120 : 180, P = [0, 0, 0], I = []; let r = 0; for (let i = 1; i <= NR; i++) { r += Math.max(0.0035, r * (COARSE ? 0.055 : 0.037)); for (let j = 0; j < NA; j++) { const a = (j + (i % 2) * 0.5) / NA * TAU; P.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
  for (let j = 0; j < NA; j++) I.push(0, 1 + (j + 1) % NA, 1 + j); for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NA; j++) { const a = 1 + i * NA + j, b = 1 + i * NA + (j + 1) % NA, c = a + NA, d = b + NA; I.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: seaU, extensions: seaExt, vertexShader: `uniform float uT; uniform vec2 uC; varying vec3 vP; void main(){ vec2 p = position.xz + uC; float fd = 1.0 - smoothstep(1.2, 2.6, length(position.xz)); vP = vec3(p.x, ${(SWH / 2000).toFixed(6)} * fd * cos(dot(p, vec2(${SW_D.x.toFixed(5)}, ${SW_D.z.toFixed(5)})) * ${SW_K.toFixed(4)} - uT * ${SW_W.toFixed(3)}), p.y); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`, fragmentShader: SEA_FS }));
  m.frustumCulled = false; m.renderOrder = -7; m.raycast = () => {}; m.visible = false; scene.add(m); return m;
})();

/* ---------- Terceira ---------- */
const smoothRwy = (x, z, h) => { const u = along(R33, x, z), v = Math.abs(aside(R33, x, z)), du = Math.max(0, -0.32 - u, u - RWY_KM - 0.32), d = Math.max(du, v - 0.16), k = 1 - sstep(0, 0.22, d); return lerp(h, rwyFt(R33, u) * FTM - 0.7, k); };
const landY = (x, z) => { const h = gridAt(TER, x, z); return Math.max(0, h > 0.2 ? smoothRwy(x, z, h) : Math.max(h, gridAt(FAR, x, z))) / 1000; };   // km, was gezeichnet ist
const landMat = new T.ShaderMaterial({ uniforms: Object.assign({}, texU, wU), extensions: seaExt,
  vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tImg, tMask; uniform float uOn; uniform vec3 uSun, uHor; varying vec3 vP; varying vec3 vN;${NOISE_GLSL}${HAZE_GLSL}${UV_GLSL}
void main(){
  vec2 u = uvT(vP.xz); if (uOn < 0.5 || texture2D(tMask, u).r < 0.5) discard; vec3 c = texture2D(tImg, u).rgb; float D = distance(cameraPosition, vP), px = length(fwidth(vP.xz));
  float gr = smoothstep(0.02, 0.10, c.g - max(c.r, c.b)); vec2 p = vP.xz * 1000.0; float nr = 1.0 - smoothstep(0.3, 3.5, D);
  c *= 1.0 + nr * ((0.20 + 0.22 * gr) * (fb(p / 2.3) - 0.5) * (1.0 - smoothstep(0.0006, 0.003, px)) + 0.34 * (fb(p / 13.0) - 0.5)); c = mix(c, c * vec3(0.86, 0.93, 0.78), gr * 0.45);
  float s = clamp(dot(normalize(vN), uSun), 0.0, 1.0); c *= 0.60 + 0.66 * s; c = mix(c, c * vec3(0.17, 0.21, 0.34), uDark);
  if (uDark > 0.5) { vec2 g = floor(p / 55.0); float on = step(0.86, h21(g)) * (1.0 - gr) * step(vP.y, 0.35); c += vec3(1.0, 0.72, 0.4) * on * (1.0 - smoothstep(0.05, 0.16, length(fract(p / 55.0) - 0.5))) * 0.9; }
  gl_FragColor = vec4(mix(c, mix(uFogC, uHor, 0.4), hazeF(D)), 1.0);
}` });
function gridMesh(g, st, mat, hf, parent) {
  const nx = Math.floor((g.nx - 1) / st) + 1, nz = Math.floor((g.nz - 1) / st) + 1, P = new Float32Array(nx * nz * 3), N = new Float32Array(nx * nz * 3), I = []; const d = g.d * st;
  for (let j = 0, v = 0; j < nz; j++) for (let i = 0; i < nx; i++, v += 3) { const x = g.x0 + i * d, z = g.z0 + j * d, h = hf(x, z); P[v] = x; P[v + 1] = h; P[v + 2] = z; const a = hf(x - d, z) - hf(x + d, z), b = hf(x, z - d) - hf(x, z + d), L = Math.hypot(a, 2 * d, b); N[v] = a / L; N[v + 1] = 2 * d / L; N[v + 2] = b / L; }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, e = c + 1; if (P[a * 3 + 1] + P[b * 3 + 1] + P[c * 3 + 1] + P[e * 3 + 1] <= 0) continue; I.push(a, c, b, b, c, e); }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(P, 3)); q.setAttribute('normal', new T.BufferAttribute(N, 3)); q.setIndex(I); const m = new T.Mesh(q, mat); m.raycast = () => {}; m.renderOrder = -6; parent.add(m); return m;
}
const TERC = gridMesh(TER, 1, landMat, (x, z) => { const h = gridAt(TER, x, z); return h > 0.05 ? smoothRwy(x, z, h) / 1000 : 0; }, scene);
/* ---------- São Jorge, Pico, Faial, Graciosa: Gelände echt, Farbe nach Höhe ---------- */
const farMat = new T.ShaderMaterial({ uniforms: wU, extensions: seaExt, vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 uSun, uHor; varying vec3 vP; varying vec3 vN;${NOISE_GLSL}${HAZE_GLSL}
void main(){ if (vP.y < 0.004) discard; float n = fb(vP.xz * 1.3), h = vP.y; vec3 c = mix(vec3(0.33, 0.43, 0.22), vec3(0.17, 0.27, 0.15), smoothstep(0.35, 0.7, n)); c = mix(c, vec3(0.24, 0.29, 0.18), smoothstep(0.4, 0.9, h)); c = mix(c, vec3(0.30, 0.25, 0.22), smoothstep(1.3, 1.9, h + n * 0.4)); c = mix(vec3(0.28, 0.26, 0.23), c, smoothstep(0.01, 0.06, h));
  c *= 0.60 + 0.66 * clamp(dot(normalize(vN), uSun), 0.0, 1.0); c = mix(c, c * vec3(0.17, 0.21, 0.34), uDark); gl_FragColor = vec4(mix(c, mix(uFogC, uHor, 0.4), hazeF(distance(cameraPosition, vP))), 1.0); }` });
gridMesh(FAR, 1, farMat, (x, z) => Math.max(0, gridAt(FAR, x, z)) / 1000, scene);
themeHooks.push(d => { wU.uFogC.value.set(TH.fog); wU.uDark.value = d ? 1 : 0; });

/* ---------- Piste 15/33: Belag, Markierungen, PAPI, Befeuerung ---------- */
// Gruppe RWY: Ursprung Schwelle 33, +x Richtung 33, leicht geneigt (180 auf 158 ft)
const RWY = group(scene, [0, Y(R33.ft), 0]); RWY.rotation.set(0, (90 - TRK33) * DEG, 0); { const i = group(RWY); i.rotation.z = Math.atan2(Y(R33.ftE - R33.ft), RWY_KM); RWY.userData.i = i; }
(function piste() {
  const G = RWY.userData.i, L = RWY_KM, W_ = 0.06, K = canvasTex(4096, 128), g = K.g, X = u => (u + 0.06) / (L + 0.12) * 4096, Z = v => 64 + v / 0.076 * 128, wh = '#e4e6e4', R = rnd(12), rect = (u, v, l, b, c) => { g.fillStyle = c; g.fillRect(X(u - l / 2), Z(v - b / 2), X(u + l / 2) - X(u - l / 2), b / 0.076 * 128); };
  const MARK = []; const mk = (u, v, l, b) => MARK.push([u, v, l, b]);
  rect(L / 2, 0, L + 0.12, 0.076, '#77736a'); rect(L / 2, 0, L, W_, '#4b4a4b'); for (let i = 0; i < 60; i++) rect(R() * L, (R() - 0.5) * 0.05, 0.03 + R() * 0.2, 0.006 + R() * 0.02, `rgba(${R() < 0.5 ? '30,30,32' : '120,118,112'},.14)`);
  for (let i = 0; i < 380; i++) { const e = R() < 0.6, u = 0.2 + (R() + R()) * 0.36, s = R() < 0.5 ? -1 : 1; rect(e ? u : L - u, s * (0.004 + (R() - 0.5) * 0.004), 0.03 + R() * 0.07, 0.0007, `rgba(16,17,19,${0.06 + R() * 0.16})`); }
  for (const s of [-1, 1]) mk(L / 2, s * 0.0288, L, 0.0009); for (let u = 0.17; u < L - 0.15; u += 0.05) mk(u, 0, 0.03, 0.0009);
  for (const e of [0, 1]) { const q = u => (e ? L - u : u); for (let i = -8; i <= 8; i++) if (i) mk(q(0.024), i * 0.0031, 0.03, 0.0018); for (const s of [-1, 1]) { mk(q(0.4), s * 0.0125, 0.06, 0.009); for (const [u, n] of [[0.15, 3], [0.3, 2], [0.55, 2], [0.7, 1]]) for (let i = 0; i < n; i++) mk(q(u), s * (0.0105 + i * 0.0042), 0.0225, 0.003); } }
  for (const m of MARK) rect(...m, wh);
  K.t.needsUpdate = true; const geo = new T.PlaneGeometry(L + 0.12, 0.076); geo.rotateX(-Math.PI / 2); const pm = new T.MeshLambertMaterial({ map: K.t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); themeHooks.push(d => pm.color.set(d ? '#5a6472' : '#ffffff')); const a = mesh(geo, pm, G, [L / 2, 0.0008, 0]); a.renderOrder = -4;
  const pos = []; for (const [u, v, l, b] of MARK) { const x0 = u - l / 2, x1 = u + l / 2, c = v - b / 2, d = v + b / 2; pos.push(x0, 0, c, x0, 0, d, x1, 0, d, x0, 0, c, x1, 0, d, x1, 0, c); } const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); const mm = new T.MeshBasicMaterial({ color: '#e2e4e2', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); themeHooks.push(d => mm.color.set(d ? '#8d959c' : '#e2e4e2')); mesh(mg, mm, G, [0, 0.0011, 0]).renderOrder = -3;
  // Pistenzahlen als eigene kleine Flächen
  for (const [t, u, r] of [['33', 0.075, 0], ['15', L - 0.075, Math.PI]]) { const N = canvasTex(256, 256); N.g.fillStyle = wh; N.g.font = '700 250px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; N.g.textAlign = 'center'; N.g.textBaseline = 'middle'; N.g.fillText(t, 128, 136); N.t.needsUpdate = true; const q = new T.PlaneGeometry(0.02, 0.02); q.rotateX(-Math.PI / 2); q.rotateY(r - Math.PI / 2); mesh(q, new T.MeshBasicMaterial({ map: N.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), G, [u, 0.0012, 0]).renderOrder = -3; }
  // Lichter als runde Punkte in fester Bildgrösse
  const RT = (() => { const k = canvasTex(32, 32), q = k.g.createRadialGradient(16, 16, 2, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(0.55, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); k.g.fillStyle = q; k.g.fillRect(0, 0, 32, 32); k.t.needsUpdate = true; return k.t; })(), pr = renderer.getPixelRatio();
  const dots = (A, c, s) => { const p = []; for (const q of A) p.push(q[0], 0.0022, q[1]); const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Points(h, new T.PointsMaterial({ color: c, size: s * pr, sizeAttenuation: false, map: RT, transparent: true, depthWrite: false })); m.raycast = () => {}; m.renderOrder = 2; G.add(m); return m; };
  const ed = []; for (let u = 0; u <= L + 0.01; u += 0.06) for (const s of [-1, 1]) ed.push([u, s * 0.0315]); dots(ed, '#fff4cf', 2.2); for (const e of [0, L]) dots([...Array(13)].map((_, i) => [e, (i - 6) * 0.005]), '#38d07a', 2.6);
  RWY.userData.papi = [0, 1].map(e => [0, 1, 2, 3].map(k => dots([[e ? L - 0.4 : 0.4, (e ? 1 : -1) * (0.045 + k * 0.009)]], '#ff3b3b', 4.6)));
})();
// PAPI 3.2° für 33, 3.0° für 15: vier Lichter, je nach Blickwinkel des Flugzeugs
function papi() { const a = S.ac; [[R33, 3.2], [R15, 3]].forEach(([r, d], i) => { const u = along(r, a.x, a.z) - 0.4, g = Math.atan2(Y(a.ft - r.ft), Math.max(0.01, -u)) / DEG; RWY.userData.papi[i].forEach((m, k) => m.material.color.set(g > d - 0.5 + (3 - k) * 0.333 ? '#ffffff' : '#ff3b3b')); }); }

/* ---------- Gebäude und Flugzeuge am Rand: nur wenige Körper dort, wo das Satellitenbild Hallen zeigt ---------- */
(function hallen() {
  const m = mStd('#d5d6d2', { roughness: 0.85, metalness: 0, envMapIntensity: 0.2 }); themeHooks.push(d => m.color.set(d ? '#4a5260' : '#d5d6d2'));
  // Lage aus dem Bild in km (x Osten, z Süden), Länge, Breite, Höhe (m)
  for (const [x, z, l, b, h, a] of [[0.235, -0.235, 70, 45, 16, 45], [0.29, -0.262, 55, 40, 14, 45], [0.33, -0.09, 45, 30, 12, 45], [-0.128, -0.718, 95, 40, 17, 45], [-0.095, -0.68, 60, 38, 15, 45]]) mesh(new T.BoxGeometry(l / 1000, h / 1000, b / 1000), m, scene, [x, landY(x, z) + h / 2000, z], [0, (90 - TRK33 + a - 45) * DEG, 0]);
})();
function world(now) {
  const t = now / 1000, a = S.ac; seaU.uT.value = t; const w = dirT(S.wd + 180); seaU.uW.value.set(w.x, w.z, Math.max(9, S.ws * 0.35)); seaU.uGr.value = S.swell && !S.quiz ? 1 : 0;
  const near = a.ft < 3500 && camera.position.y < 4 && groundFt(a.x, a.z) < 3; PATCH.visible = near; if (near) seaU.uC.value.set(a.x, a.z); papi();
}
