// Bühne: Renderer, Kamera, Licht, Erde mit Tag und Nacht, Atmosphäre, Sterne, Linien, Beschriftungen (nach strahlung/).
// Die Erde steht fest, die Sonne wandert mit der Uhrzeit. HELIO ist die Gruppe, die mit ihr dreht (Sonne, Sterne, Magnetosphäre).
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.setClearColor(0x000000, 0);
const scene = new T.Scene(), HELIO = new T.Group(); scene.add(HELIO);
const camera = new T.PerspectiveCamera(34, 1, 0.002, 3000);
// OrbitControls lesen camera.up nur beim Erzeugen: wechselt «oben», werden sie neu gebaut
let controls = null, tw = null;
function makeControls() {
  const old = controls; controls = new T.OrbitControls(camera, cv);
  controls.enableDamping = true; controls.dampingFactor = 0.09; controls.rotateSpeed = 0.5; controls.zoomSpeed = 0.9; controls.minDistance = 0.1; controls.maxDistance = 260;
  if (old) { controls.target.copy(old.target); old.dispose(); }
  controls.addEventListener('start', () => { tw = null; });
}
makeControls();

/* ---------- Licht: sunDir im Raum der Erde, SUN0 in der Gruppe HELIO (Sonne über 0° Länge) ---------- */
const SUN0 = posOf([DECL, 0], 0).normalize(), sunDir = SUN0.clone();
scene.add(new T.HemisphereLight(0xe8f0ff, 0x46546a, 0.95));
const sunL = new T.DirectionalLight(0xffffff, 1.25); scene.add(sunL);
let sunLon = 0;
function setSun(utc) { const l = sunLL(utc)[1], d = wrap(l - sunLon); sunLon = l; HELIO.rotation.y = l * DEG; HELIO.updateMatrixWorld(); sunDir.copy(posOf([DECL, l], 0)).normalize(); sunL.position.copy(sunDir).multiplyScalar(50); return d * DEG; }

/* ---------- Erde mit Tag und Nacht; Polarlicht als Schein ---------- */
const MAGGL = `vec3 AX = vec3(${AXIS.map(x => x.toFixed(6)).join(', ')});
// Kosinus des Winkels zur Mittagsseite in magnetischen Koordinaten
float noonK(vec3 N, vec3 L){ vec3 a = N - AX * dot(N, AX), b = L - AX * dot(L, AX); return dot(a, b) / max(1e-4, length(a) * length(b)); }`;
const earthU = { tDay: { value: null }, tNight: { value: null }, tWater: { value: null }, uSun: { value: sunDir }, uReady: { value: 0 }, uKp: { value: 2 }, uDim: { value: 1 } };
const earth = new T.Mesh(new T.SphereGeometry(RE, 256, 128), new T.ShaderMaterial({ uniforms: earthU,
  vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(position); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tDay; uniform sampler2D tNight; uniform sampler2D tWater; uniform vec3 uSun; uniform float uReady; uniform float uKp; uniform float uDim;
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
${MAGGL}
void main(){
  vec3 N = normalize(vN), W = normalize(cameraPosition - vW), L = normalize(uSun);
  float ndl = dot(N, L), day = smoothstep(-0.1, 0.2, ndl);
  vec3 dc = mix(vec3(0.10, 0.22, 0.42), texture2D(tDay, vUv).rgb, uReady);
  vec3 nc = texture2D(tNight, vUv).rgb * uReady; float city = smoothstep(0.28, 0.75, dot(nc, vec3(0.45, 0.45, 0.1)));
  vec3 col = mix(dc * vec3(0.15, 0.18, 0.25) + nc * 0.25 + vec3(1.0, 0.74, 0.38) * city * 0.7, dc * (0.30 + 0.85 * max(ndl, 0.0)), day) * uDim;
  float w = texture2D(tWater, vUv).r * uReady; vec3 H = normalize(L + W);
  col += vec3(1.0, 0.95, 0.85) * (pow(max(dot(N, H), 0.0), 160.0) * 0.3 + pow(max(dot(N, H), 0.0), 18.0) * 0.05) * w * day;
  float m = degrees(asin(abs(dot(N, AX)))), e = 66.5 - 2.04 * uKp + 4.0 * (1.0 + noonK(N, L)), wd = 3.0 + 0.9 * uKp, g = smoothstep(e - 3.0, e + 1.0, m) * (1.0 - smoothstep(e + wd * 0.7, e + wd + 5.0, m));
  col += vec3(0.10, 0.75, 0.38) * g * (0.05 + 0.045 * uKp) * (1.0 - 0.85 * day);
  float fr = pow(1.0 - max(dot(N, W), 0.0), 2.4); col = mix(col, vec3(0.42, 0.66, 1.0), fr * 0.5 * (0.35 + 0.65 * day));
  gl_FragColor = vec4(col, 1.0);
}` })); scene.add(earth);
let toLoad = 3; const loaded = () => { if (--toLoad <= 0) $('#load').classList.add('done'); };
const texL = new T.TextureLoader(), aniso = tx => { tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return tx; };
earthU.tDay.value = texL.load('../navigationsglobus/earth.webp', tx => { aniso(tx); earthU.uReady.value = 1; loaded(); }, undefined, loaded);
earthU.tNight.value = texL.load('../gnss/earth-night.webp', loaded, undefined, loaded);
earthU.tWater.value = texL.load('../gnss/earth-water.webp', loaded, undefined, loaded);
const halo = new T.Mesh(new T.SphereGeometry(RE * 1.06, 128, 64), new T.ShaderMaterial({ uniforms: { uSun: { value: sunDir } }, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = normalize(w.xyz); vN = normalize(position); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 uSun; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ float d = -dot(normalize(vN), normalize(vV)); float a = pow(smoothstep(0.0, 0.45, d), 2.2); float lit = smoothstep(-0.4, 0.4, dot(vP, normalize(uSun))); gl_FragColor = vec4(vec3(0.32, 0.58, 1.0), a * (0.25 + 0.8 * lit)); }' }));
scene.add(halo);

/* ---------- Sterne ---------- */
(() => {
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
  pts.frustumCulled = false; pts.renderOrder = -9; HELIO.add(pts);
})();

/* ---------- Leuchtspuren: Strecken mit fester Breite in Pixeln, die mit der Zeit aufleuchten und verblassen ---------- */
// segs: [[ax, ay, az, bx, by, bz, t0, t1, '#farbe', breite, k]]; loop: Dauer einer Runde (s); k: Anteil 0 … 1, gezeigt wenn k < uKeep
const RES = { value: new T.Vector2(1, 1) }, SEGS = [];
// uWarp = 1: Feldlinien der Magnetosphäre, auf der Tagseite gestaucht (Magnetopause nach Shue), auf der Nachtseite zum Schweif gezogen
const MPR = { value: 10.2 };
function segMesh(segs, o) {
  const n = segs.length, A = new Float32Array(n * 12), B = new Float32Array(n * 12), M = new Float32Array(n * 16), C = new Float32Array(n * 12), I = new Uint32Array(n * 6), c = new T.Color();
  segs.forEach((s, i) => {
    c.set(s[8]);
    for (let k = 0; k < 4; k++) { const j = i * 4 + k; A.set([s[0], s[1], s[2]], j * 3); B.set([s[3], s[4], s[5]], j * 3); C.set([c.r, c.g, c.b], j * 3); M.set([k < 2 ? 0 : 1, k % 2 ? 1 : -1, s[9] || 2, s[10] || 0], j * 4); }
    I.set([0, 1, 2, 2, 1, 3].map(x => x + i * 4), i * 6);
  });
  const g = new T.BufferGeometry(), tt = new Float32Array(n * 4); segs.forEach((s, i) => { tt[i * 4] = tt[i * 4 + 1] = s[6]; tt[i * 4 + 2] = tt[i * 4 + 3] = s[7]; });
  g.setAttribute('position', new T.BufferAttribute(A, 3)); g.setAttribute('aB', new T.BufferAttribute(B, 3)); g.setAttribute('aM', new T.BufferAttribute(M, 4)); g.setAttribute('aC', new T.BufferAttribute(C, 3)); g.setAttribute('aT', new T.BufferAttribute(tt, 1)); g.setIndex(new T.BufferAttribute(I, 1));
  const U = { uRes: RES, uT: { value: 0 }, uLoop: { value: o.loop }, uFade: { value: o.fade || 0.8 }, uMin: { value: o.min || 0 }, uKeep: { value: 1 }, uOp: { value: 1 }, uWarp: { value: 0 }, uSd: { value: sunDir }, uRs: MPR };
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: o.solid ? T.NormalBlending : T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: `attribute vec3 aB; attribute vec4 aM; attribute vec3 aC; attribute float aT; uniform vec2 uRes; uniform float uKeep; uniform float uWarp; uniform vec3 uSd; uniform float uRs; varying vec3 vC; varying float vS; varying float vT;
vec3 wp(vec3 p){ if (uWarp < 0.5) return p; float r = length(p) / 6.371, c = dot(p, uSd) / (r * 6.371), m = uRs * 0.96 * pow(2.0 / (1.02 + c), 0.58), k = pow(1.0 + pow(r / m, 5.0), -0.2); p *= k; float x = max(0.0, -dot(p, uSd) / 6.371 - 1.5); return p - uSd * x * x * 0.55; }
void main(){ vec4 a = projectionMatrix * modelViewMatrix * vec4(wp(position), 1.0), b = projectionMatrix * modelViewMatrix * vec4(wp(aB), 1.0); vC = aC; vS = aM.y; vT = aT;
  if (aM.w >= uKeep || a.w < 0.01 || b.w < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec2 d = (b.xy / b.w - a.xy / a.w) * uRes; d = length(d) < 1e-4 ? vec2(1.0, 0.0) : normalize(d); vec4 p = aM.x < 0.5 ? a : b;
  p.xy += (vec2(-d.y, d.x) * aM.y + d * (aM.x * 2.0 - 1.0) * 0.3) * aM.z / uRes * p.w; gl_Position = p; }`,
    fragmentShader: `uniform float uT; uniform float uLoop; uniform float uFade; uniform float uMin; uniform float uOp; varying vec3 vC; varying float vS; varying float vT;
void main(){ float age = mod(uT - vT, uLoop), a = max(exp(-age / uFade), uMin), h = exp(-age / 0.07); a *= 1.0 - smoothstep(0.35, 1.0, abs(vS)); if (a * uOp < 0.004) discard; gl_FragColor = vec4(mix(vC, vec3(1.0), h * ${o.solid ? '0.35' : '0.8'}) * (0.9 + h), a * uOp); }` }));
  m.frustumCulled = false; m.renderOrder = 6; m.U = U; SEGS.push(m); (o.scene || scene).add(m); return m;
}

/* ---------- Linien mit fester Breite in Pixeln (dauerhaft) ---------- */
function lineMesh(lines, o) {
  o = o || {}; const segs = []; for (const l of lines) for (let i = 1; i < l.p.length; i++) { const a = l.p[i - 1], b = l.p[i]; segs.push([a.x, a.y, a.z, b.x, b.y, b.z, 0, 0, l.c, l.w || 1.5, 0]); }
  const m = segMesh(segs, { loop: 1e9, min: 1, scene: o.scene }); m.U.uOp.value = o.op === undefined ? 1 : o.op; m.U.uT.value = 100; m.still = true; if (o.normal) m.material.blending = T.NormalBlending; if (o.over) m.material.depthTest = false; return m;
}

/* ---------- Beschriftungen ---------- */
const LB = [], labelsEl = $('#labels');
function mkLabel(html, cls, get, o) {
  const d = document.createElement('div'); d.className = 'lbl' + (cls ? ' ' + cls : ''); d.innerHTML = html; labelsEl.appendChild(d);
  const l = Object.assign({ d, get, pr: 5, show: () => true, html }, o || {}); if (l.c) d.style.setProperty('--c', l.c); LB.push(l);
  if (l.act) { d.classList.add('click'); d.addEventListener('click', e => { e.stopPropagation(); act(l.act); }); }
  return l;
}
function setLabel(o, html, c) { if (o.html !== html) { o.html = html; o.d.innerHTML = html; } if (c && o.c !== c) { o.c = c; o.d.style.setProperty('--c', c); } }
const v3 = V(0, 0, 0), _ray = V(0, 0, 0), PANELS = ['#hud', '#timebar', '#camSeg', '#call', '#legend', '.ar-fk'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
function behindEarth(p) {
  const c = camera.position; _ray.subVectors(p, c); const L = _ray.length(); _ray.divideScalar(L);
  const b = c.dot(_ray), cc = c.lengthSq() - (RE * 0.998) ** 2, disc = b * b - cc; if (disc < 0) return false; const t0 = -b - Math.sqrt(disc); return t0 > 0 && t0 < L - 1e-4;
}
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    const p = S.labels && o.show() ? o.get() : null; let on = !!p && !behindEarth(p);
    if (on) { v3.copy(p).project(camera); on = v3.z <= 1 && Math.abs(v3.x) <= 1.02 && Math.abs(v3.y) <= 1.02; }
    if (!on) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.x = (v3.x + 1) / 2 * w; o.y = (1 - v3.y) / 2 * h; o.d.style.left = o.x.toFixed(1) + 'px'; o.d.style.top = o.y.toFixed(1) + 'px';
  }
  const kept = [], sr = stage.getBoundingClientRect(), obs = PANELS.concat($$('.ar-fk')).filter(e => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0);
  for (const o of LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr)) {
    let r = o.d.getBoundingClientRect(); const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    if (dx) { o.d.style.left = (o.x + dx).toFixed(1) + 'px'; r = o.d.getBoundingClientRect(); }
    if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}
const FONT = 'Inter, "Segoe UI", system-ui, sans-serif';
