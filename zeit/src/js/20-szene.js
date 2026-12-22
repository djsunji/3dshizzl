// Bühne: Renderer, Kamera, Erde mit Tag, Nacht, Dämmerungsstreifen, Zeitzonen und Kalendertagen, Sterne, Linien, Beschriftungen.
// Sterne, Linien und Beschriftungen nach polar-grid/, die Erde ist hier in Objektkoordinaten gerechnet und kommt auch auf der Umlaufbahn vor.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setClearColor(0x000000, 0);
const SC = { globe: new T.Scene(), orbit: new T.Scene(), sky: new T.Scene() }, scene = SC.globe, camera = new T.PerspectiveCamera(34, 1, 0.002, 3400);
// OrbitControls lesen camera.up nur beim Erzeugen: wechselt «oben», werden sie neu gebaut
let controls = null, tw = null;
function makeControls() {
  const old = controls; controls = new T.OrbitControls(camera, cv);
  controls.enableDamping = true; controls.dampingFactor = 0.09; controls.rotateSpeed = 0.5; controls.zoomSpeed = 0.9; controls.minDistance = 0.25; controls.maxDistance = 160;
  if (old) { controls.target.copy(old.target); old.dispose(); }
  controls.addEventListener('start', () => { tw = null; });
}
makeControls();
const sunDir = V(1, 0, 0), hemiL = new T.HemisphereLight(0xe8f0ff, 0x6a7688, 0.95), sunL = new T.DirectionalLight(0xffffff, 1.2); scene.add(hemiL, sunL);

/* ---------- Erde ---------- */
const lutD = new Float32Array(256 * 4), lut = new T.DataTexture(lutD, 256, 1, T.RGBAFormat, T.FloatType); lut.minFilter = lut.magFilter = T.NearestFilter;
let lutKey = ''; function updLut() { const k = Math.floor(S.t); if (k === lutKey) return; lutKey = k; let ch = false; for (let z = 1; z < ZONES.length; z++) { const o = offMin(z, S.t) / 60; if (lutD[z * 4] !== o) { lutD[z * 4] = o; ch = true; } } if (ch) lut.needsUpdate = true; }
const eU = { tDay: { value: null }, tNight: { value: null }, tWater: { value: null }, tZ: { value: null }, tL: { value: lut }, uReady: { value: 0 }, uTwi: { value: 0 }, uZone: { value: 0 }, uDate: { value: 0 }, uHigh: { value: 0 }, uUtc: { value: 0 }, uCirc: { value: 0 } };
const EARTH_FS = `uniform sampler2D tDay; uniform sampler2D tNight; uniform sampler2D tWater; uniform sampler2D tZ; uniform sampler2D tL; uniform vec3 uSun; uniform vec3 uCam; uniform float uReady; uniform float uTwi; uniform float uZone; uniform float uDate; uniform float uHigh; uniform float uUtc; uniform float uCirc; uniform float uR; uniform float uPl;
varying vec3 vN; const float PI = 3.14159265;
float ln(float d, float w, float px){ return 1.0 - smoothstep(w * 0.5 * px, (w * 0.5 + 1.0) * px, d); }
float zid(vec2 uv){ return floor(textureLod(tZ, vec2(fract(uv.x), clamp(uv.y, 0.001, 0.999)), 0.0).r * 255.0 + 0.5); }
float off(float z){ return texture2D(tL, vec2((z + 0.5) / 256.0, 0.5)).r; }
vec3 hue(float h){ return clamp(abs(fract(h + vec3(0.0, 0.667, 0.333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0); }
void main(){
  vec3 N = normalize(vN); float la = asin(clamp(N.y, -1.0, 1.0)), lo = atan(-N.z, N.x), cl = cos(la);
  vec2 uv = vec2(fract(lo / (2.0 * PI) + 0.5), la / PI + 0.5); vec2 uc = vec2(uv.x, clamp(uv.y, 0.012, 0.992));
  vec3 L = normalize(uSun), W = normalize(uCam - N * uR);
  float px = 0.5 * (length(dFdx(vN)) + length(dFdy(vN)));                    // Bildpunkt in Bogenmass
  float lod = log2(max(px / 0.001534, 1.0));
  vec3 dc = mix(vec3(0.10, 0.22, 0.42), textureLod(tDay, uc, lod).rgb, uReady); float w = textureLod(tWater, uc, max(lod - 2.0, 0.0)).r * uReady;
  float sa = dot(N, L), a = degrees(asin(clamp(sa, -1.0, 1.0))), pa = degrees(px), day = smoothstep(-0.10, 0.12, sa);
  float flat1 = max(uZone, uDate);
  if (flat1 > 0.01) {
    float z = zid(uv), o = off(z), e = 0.0; vec2 d = vec2(px / max(cl, 0.02) / (2.0 * PI), px / PI) * 0.8;
    vec4 q = vec4(off(zid(uv + vec2(d.x, 0.0))), off(zid(uv - vec2(d.x, 0.0))), off(zid(uv + vec2(0.0, d.y))), off(zid(uv - vec2(0.0, d.y))));
    e = max(max(abs(q.x - o), abs(q.y - o)), max(abs(q.z - o), abs(q.w - o))) > 0.1 ? 1.0 : 0.0;
    float fl = floor(o + 0.01), hf = step(0.1, abs(fract(o + 0.05) - 0.05)); vec3 zc = mix(vec3(0.86), hue(mod(fl, 6.0) / 6.0 + 0.02), 0.52);
    if (hf > 0.5) zc = mix(zc, vec3(1.0), 0.55 * step(0.5, fract((uv.x * 2.0 + uv.y) * 110.0)));
    float g = dot(dc, vec3(0.3, 0.59, 0.11)), land = 1.0 - smoothstep(0.35, 0.6, w); vec3 zz = zc * mix(0.42, 0.78 + 0.35 * g, land);
    float dn = floor((uUtc + o) / 24.0); vec3 dd = dn < -0.5 ? vec3(0.27, 0.50, 0.98) : dn > 0.5 ? vec3(1.0, 0.56, 0.18) : vec3(0.20, 0.74, 0.55); dd *= mix(0.62, 0.86 + 0.3 * g, land);
    vec3 f = mix(zz, dd, uDate / max(flat1, 1e-3)); f = mix(f, vec3(0.05, 0.09, 0.17), e * mix(0.75, 0.35, uDate)); dc = mix(dc, f, flat1 * 0.86);
  }
  vec3 nc = textureLod(tNight, uc, max(lod - 1.0, 0.0)).rgb * uReady; float city = smoothstep(0.28, 0.75, dot(nc, vec3(0.45, 0.45, 0.1)));
  vec3 nightC = dc * mix(vec3(0.30, 0.36, 0.50), vec3(0.36, 0.40, 0.52), flat1) + vec3(1.0, 0.74, 0.38) * city * 0.75;
  vec3 col = mix(nightC, dc * (0.95 + 0.75 * sqrt(max(sa, 0.0))), day);
  col = mix(col, col * vec3(1.35, 0.86, 0.62), exp(-pow((sa - 0.02) / 0.10, 2.0)) * 0.55 * (1.0 - flat1));
  vec3 H = normalize(L + W); col += vec3(1.0, 0.95, 0.85) * pow(max(dot(N, H), 0.0), 40.0) * 0.12 * w * day * (1.0 - flat1);
  if (uTwi > 0.01) {
    vec3 bc = a > -0.8333 ? vec3(0.0) : a > -6.0 ? vec3(1.0, 0.58, 0.20) : a > -12.0 ? vec3(0.68, 0.40, 1.0) : a > -18.0 ? vec3(0.25, 0.42, 1.0) : vec3(0.0);
    float on = step(a, -0.8333) * step(-18.0, a); vec3 lit = mix(dc * (0.95 + 0.6 * sqrt(max(sa, 0.0))), nightC * 0.75, smoothstep(-0.5, -1.1, a)); col = mix(col, lit, uTwi);
    col = mix(col, bc * (0.42 + 0.6 * dot(dc, vec3(0.333))) + dc * 0.10, on * 0.86 * uTwi);
    float l = max(max(ln(abs(a + 0.8333), 1.6, pa), ln(abs(a + 6.0), 1.2, pa)), max(ln(abs(a + 12.0), 1.0, pa), ln(abs(a + 18.0), 1.0, pa))); col = mix(col, vec3(1.0, 0.97, 0.9), l * 0.85 * uTwi);
  }
  if (uHigh > 0.01) { float on = step(a, -0.8333) * step(-0.8333 - 3.497, a); col = mix(col, vec3(1.0, 0.45, 0.66) * (0.55 + 0.5 * dot(dc, vec3(0.333))), on * 0.8 * uHigh); col = mix(col, vec3(1.0, 0.95, 0.9), max(ln(abs(a + 0.8333), 1.6, pa), ln(abs(a + 4.33), 1.2, pa)) * 0.85 * uHigh); }
  if (uCirc > 0.01) {
    float ad = abs(degrees(la)), pl = max(1e-4, fwidth(degrees(la))), c = max(ln(abs(ad - 23.44), 1.5, pl), ln(abs(ad - 66.56), 1.5, pl)), eq = ln(ad, 1.4, pl); col = mix(col, vec3(0.62, 0.85, 1.0), c * 0.85 * uCirc * step(0.25, fract(degrees(lo) / 4.0))); col = mix(col, vec3(0.90, 0.95, 1.0), eq * 0.75 * uCirc);
    if (uPl > -90.0) { float m = ln(abs(degrees(la) - uPl), 5.0, pl); col = mix(col, a > -0.8333 ? vec3(1.0, 0.83, 0.25) : vec3(0.42, 0.52, 0.85), m * uCirc); }
  }
  float fr = pow(1.0 - max(dot(N, W), 0.0), 2.4); col = mix(col, vec3(0.42, 0.66, 1.0), fr * 0.5 * (0.25 + 0.75 * day));
  gl_FragColor = vec4(col, 1.0);
}`;
function makeEarth(r, seg) {
  const own = { uSun: { value: V(1, 0, 0) }, uCam: { value: V(0, 0, 9) }, uR: { value: r }, uPl: { value: -99 } }, m = new T.Mesh(new T.SphereGeometry(r, seg, seg * 0.6 | 0), new T.ShaderMaterial({ uniforms: Object.assign(own, eU), extensions: { derivatives: true },
    vertexShader: 'varying vec3 vN; void main(){ vN = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: EARTH_FS }));
  m.U = own; m.onBeforeRender = (_, __, c) => { own.uCam.value.copy(c.position).applyMatrix4(m.matrixWorld.clone().invert()); }; return m;
}
const earth = makeEarth(RE, 256); scene.add(earth);
let toLoad = 4; const loaded = () => { if (--toLoad <= 0) $('#load').classList.add('done'); };
const texL = new T.TextureLoader();
eU.tDay.value = texL.load('../navigationsglobus/earth.webp', tx => { tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); tx.wrapS = T.RepeatWrapping; eU.uReady.value = 1; loaded(); }, undefined, loaded);
eU.tNight.value = texL.load('../gnss/earth-night.webp', loaded, undefined, loaded);
eU.tWater.value = texL.load('../gnss/earth-water.webp', loaded, undefined, loaded);
{ const z = eU.tZ.value = texL.load('zonen.png', loaded, undefined, loaded); z.magFilter = z.minFilter = T.NearestFilter; z.generateMipmaps = false; }
const mkHalo = (r, U) => new T.Mesh(new T.SphereGeometry(r * 1.06, 96, 48), new T.ShaderMaterial({ uniforms: { uSun: U }, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * position); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 uSun; varying vec3 vN; varying vec3 vV; void main(){ float d = -dot(normalize(vN), normalize(vV)); float a = pow(smoothstep(0.0, 0.45, d), 2.2); float lit = smoothstep(-0.4, 0.4, dot(normalize(vN), normalize(uSun))); gl_FragColor = vec4(vec3(0.32, 0.58, 1.0), a * (0.12 + 0.95 * lit)); }' }));
const halo = mkHalo(RE, { value: sunDir }); scene.add(halo);
/* ---------- Sterne und Sonne ---------- */
function mkStars() {
  const n = 4200, p = new Float32Array(n * 3), c = new Float32Array(n * 3), z = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1, a = rnd() * TAU, r = Math.sqrt(1 - u * u); p.set([r * Math.cos(a) * 1500, u * 1500, r * Math.sin(a) * 1500], i * 3);
    const m = Math.pow(rnd(), 7), t = rnd(), br = 0.28 + 0.72 * Math.min(1, m * 4 + 0.3 * rnd()), col = t < 0.16 ? [0.72, 0.8, 1] : t < 0.76 ? [1, 1, 1] : t < 0.92 ? [1, 0.92, 0.78] : [1, 0.78, 0.6];
    c.set(col.map(x => x * br), i * 3); z[i] = 1.2 + m * 3.8;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aC', new T.BufferAttribute(c, 3)); g.setAttribute('aS', new T.BufferAttribute(z, 1));
  const pts = new T.Points(g, new T.ShaderMaterial({ uniforms: { uD: { value: Math.min(2, devicePixelRatio || 1) } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: 'attribute vec3 aC; attribute float aS; uniform float uD; varying vec3 vC; void main(){ vC = aC; gl_PointSize = aS * uD; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(vC * (smoothstep(1.0, 0.0, r) * 0.55 + smoothstep(0.45, 0.0, r) * 0.6), 1.0); }' }));
  pts.frustumCulled = false; pts.renderOrder = -9; return pts;
}
const stars = mkStars(), starsO = mkStars(); scene.add(stars); SC.orbit.add(starsO);
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.09, 'rgba(255,250,230,1)'); r.addColorStop(0.14, 'rgba(255,225,150,0.55)'); r.addColorStop(0.4, 'rgba(255,200,110,0.14)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c); })();
const mkGlow = s => { const o = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); o.scale.setScalar(s); return o; };
const sunSp = mkGlow(260); scene.add(sunSp);
/* ---------- Linien mit fester Breite in Pixeln ---------- */
const RES = { value: new T.Vector2(1, 1) };
// lines: [{ p: [Vector3], c, w, dash? (Strichlänge in Einheiten) }]
function lineMesh(lines, o) {
  o = o || {}; const segs = []; for (const l of lines) { let len = 0; for (let i = 1; i < l.p.length; i++) { const a = l.p[i - 1], b = l.p[i], d = a.distanceTo(b); segs.push([a, b, l.c, l.w || 1.5, len, len + d, l.dash || 0]); len += d; } }
  const n = segs.length, A = new Float32Array(n * 12), B = new Float32Array(n * 12), M = new Float32Array(n * 16), C = new Float32Array(n * 12), I = new Uint32Array(n * 6), D = new Float32Array(n * 4), c = new T.Color();
  segs.forEach((s, i) => { c.set(s[2]); for (let k = 0; k < 4; k++) { const j = i * 4 + k; A.set([s[0].x, s[0].y, s[0].z], j * 3); B.set([s[1].x, s[1].y, s[1].z], j * 3); C.set([c.r, c.g, c.b], j * 3); M.set([k < 2 ? 0 : 1, k % 2 ? 1 : -1, s[3], s[6]], j * 4); D[j] = k < 2 ? s[4] : s[5]; } I.set([0, 1, 2, 2, 1, 3].map(x => x + i * 4), i * 6); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(A, 3)); g.setAttribute('aB', new T.BufferAttribute(B, 3)); g.setAttribute('aM', new T.BufferAttribute(M, 4)); g.setAttribute('aC', new T.BufferAttribute(C, 3)); g.setAttribute('aD', new T.BufferAttribute(D, 1)); g.setIndex(new T.BufferAttribute(I, 1));
  const U = Object.assign({ uRes: RES, uOp: { value: o.op === undefined ? 1 : o.op }, uTo: { value: 1e9 }, uDim: { value: 1 } }), m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `attribute vec3 aB; attribute vec4 aM; attribute vec3 aC; attribute float aD; uniform vec2 uRes; varying vec3 vC; varying float vS; varying float vD; varying float vL;
void main(){ vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0), b = projectionMatrix * modelViewMatrix * vec4(aB, 1.0); vC = aC; vS = aM.y; vD = aD; vL = aM.w;
  if (a.w < 0.01 || b.w < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 d = (b.xy / b.w - a.xy / a.w) * uRes; d = length(d) < 1e-4 ? vec2(1.0, 0.0) : normalize(d); vec4 p = aM.x < 0.5 ? a : b;
  p.xy += (vec2(-d.y, d.x) * aM.y + d * (aM.x * 2.0 - 1.0) * 0.3) * aM.z / uRes * p.w; gl_Position = p; }`,
    fragmentShader: 'uniform float uOp; uniform float uTo; uniform float uDim; varying vec3 vC; varying float vS; varying float vD; varying float vL; void main(){ if (vL > 0.0 && mod(vD, vL) > vL * 0.6) discard; float a = 1.0 - smoothstep(0.55, 1.0, abs(vS)); gl_FragColor = vec4(vC, a * uOp * (vD > uTo ? uDim : 1.0)); }' }));
  m.frustumCulled = false; m.renderOrder = o.order || 6; m.U = U; if (o.over) m.material.depthTest = false; (o.to || scene).add(m); return m;
}
const dropLine = m => { if (m) { m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); } return null; };

/* ---------- Beschriftungen ---------- */
const LB = [], labelsEl = $('#labels');
function mkLabel(html, cls, get, o) {
  const d = document.createElement('div'); d.className = 'lbl' + (cls ? ' ' + cls : ''); d.innerHTML = html; labelsEl.appendChild(d);
  const l = Object.assign({ d, get, pr: 5, show: () => true, html }, o || {}); if (l.c) d.style.setProperty('--c', l.c); if (l.keep) d.setAttribute('data-ar-keep', ''); LB.push(l); return l;
}
function setLabel(o, html, c) { if (o.html !== html) { o.html = html; o.d.innerHTML = html; } if (c && o.c !== c) { o.c = c; o.d.style.setProperty('--c', c); } }
const v3 = V(0, 0, 0), _ray = V(0, 0, 0), PANELS = ['#hud', '#timebar', '#camSeg', '#call'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
function behindEarth(p) {
  const c = camera.position; _ray.subVectors(p, c); const L = _ray.length(); _ray.divideScalar(L);
  const b = c.dot(_ray), cc = c.lengthSq() - (RE * 0.998) ** 2, disc = b * b - cc; if (disc < 0) return false; const t0 = -b - Math.sqrt(disc); return t0 > 0 && t0 < L - 1e-3;
}
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    const p = S.labels && (o.sc || 'globe') === sceneOf(S.view) && o.show() ? o.get() : null; let on = !!p && (sceneOf(S.view) !== 'globe' || o.free || !behindEarth(p));
    if (on) { v3.copy(p).project(camera); on = v3.z <= 1 && Math.abs(v3.x) <= 1.02 && Math.abs(v3.y) <= 1.02; }
    if (!on) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.x = (v3.x + 1) / 2 * w; o.y = (1 - v3.y) / 2 * h; o.d.style.left = o.x.toFixed(1) + 'px'; o.d.style.top = o.y.toFixed(1) + 'px';
  }
  const kept = [], sr = stage.getBoundingClientRect(), obs = PANELS.concat($$('.ar-fk')).filter(e => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0);
  for (const o of LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr)) {
    let r = o.d.getBoundingClientRect(); const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    if (dx) { if (o.edge === false) { o.d.style.visibility = 'hidden'; continue; } o.d.style.left = (o.x + dx).toFixed(1) + 'px'; r = o.d.getBoundingClientRect(); }
    if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}
const FONT = 'Inter, "Segoe UI", system-ui, sans-serif';
