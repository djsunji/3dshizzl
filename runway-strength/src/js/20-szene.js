// Bühne: Renderer, Kamera, Licht, Himmel, Beschriftungen, hell und dunkel (Aufbau wie fahrwerk/).
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(32, 1, 0.3, 16000);
camera.position.set(20, 10, 40);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 400; controls.minDistance = 2.5; controls.zoomSpeed = 1.1; controls.maxPolarAngle = 88 * DEG;
const lin = c => new T.Color(c).convertSRGBToLinear();
/* Himmel: Verlauf mit Sonnenschein, auch als Umgebung für Spiegelungen */
const SKY = { top: { value: lin('#3f7fc4') }, low: { value: lin('#cfe0ee') }, sun: { value: V(0.42, 0.62, 0.66).normalize() }, glow: { value: 1 } };
const skyM = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: SKY, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'varying vec3 vD; uniform vec3 top, low, sun; uniform float glow; void main(){ vec3 d = normalize(vD); float h = max(d.y, 0.0); vec3 c = mix(low, top, 1.0 - exp(-h * 3.6)); c += vec3(1.0, 0.86, 0.66) * glow * (0.25 * pow(max(dot(d, sun), 0.0), 24.0) + 3.0 * smoothstep(0.9994, 0.9998, dot(d, sun))); gl_FragColor = vec4(c, 1.0); \n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' });
const sky = new T.Mesh(new T.SphereGeometry(9000, 32, 20), skyM); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
scene.fog = new T.Fog(0xcfe0ee, 1500, 9500);
function makeEnv() {
  const es = new T.Scene(); es.add(new T.Mesh(new T.SphereGeometry(40, 32, 16), skyM)); const f = new T.Mesh(new T.CircleGeometry(39, 32), new T.MeshBasicMaterial({ color: lin('#59604f') })); f.rotation.x = -Math.PI / 2; f.position.y = -2; es.add(f);
  const pm = new T.PMREMGenerator(renderer); if (scene.environment) scene.environment.dispose(); scene.environment = pm.fromScene(es, 0.03).texture; pm.dispose();
}
cv.addEventListener('webglcontextrestored', () => { makeEnv(); });
const hemiL = new T.HemisphereLight(0xdcebf8, 0x59604f, 0.45); scene.add(hemiL);
const keyL = new T.DirectionalLight(0xfff2de, 1.5); scene.add(keyL, keyL.target);
keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); keyL.shadow.bias = -0.0005; keyL.shadow.normalBias = 0.04; keyL.shadow.radius = 3;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
function sunAt(x, y, z, r) { keyL.target.position.set(x, y, z); keyL.position.copy(keyL.target.position).addScaledVector(SKY.sun.value, r * 2.2); Object.assign(keyL.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: r * 4.6 }); keyL.shadow.camera.updateProjectionMatrix(); keyL.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; }
const mStd = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.6, metalness: 0.05 }, o));
function mesh(geo, mat, parent, pos, rot) { const m = new T.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (parent) parent.add(m); return m; }
function group(parent, pos) { const g = new T.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; }
function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.anisotropy = 8; t.encoding = T.sRGBEncoding; return { c, g: c.getContext('2d'), t }; }
const FONT = '"Inter", system-ui, sans-serif';

/* ---------- Beschriftungen im Bild ---------- */
const LB = [];
const labelsEl = $('#labels');
// text, small, colour, get() → Vector3 (Welt), show() → bool, pr (kleiner = wichtiger)
function label(txt, small, c, get, show, pr) {
  const d = document.createElement('div'); d.className = 'lbl tag'; d.style.setProperty('--c', c || '#8c9cab');
  d.innerHTML = txt + (small ? `<br><small>${small}</small>` : ''); labelsEl.appendChild(d);
  const o = { d, get, show: show || (() => true), pr: pr || 5, txt, small }; LB.push(o); return o;
}
function setLabel(o, txt, small) { const h = txt + (small ? `<br><small>${small}</small>` : ''); if (o.html !== h) { o.html = h; o.d.innerHTML = h; } }
const v3 = new T.Vector3();
const PANELS = () => ['#hud', '#timebar', '#camSeg', '#call', '.ar-fk'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    if (!S.labels || !o.show()) { o.d.style.visibility = 'hidden'; continue; }
    v3.copy(o.get()).project(camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const shown = LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr), kept = [], sr = stage.getBoundingClientRect();
  const obs = PANELS().filter(e => getComputedStyle(e).display !== 'none' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  for (const o of shown) {
    let r = o.d.getBoundingClientRect();
    const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    const dy = r.top < sr.top + 2 ? sr.top + 2 - r.top : 0;
    if (dx || dy) { o.d.style.left = (parseFloat(o.d.style.left) + dx).toFixed(1) + 'px'; o.d.style.top = (parseFloat(o.d.style.top) + dy).toFixed(1) + 'px'; r = { left: r.left + dx, right: r.right + dx, top: r.top + dy, bottom: r.bottom + dy }; }
    if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}

/* ---------- Hell und dunkel ---------- */
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
const themeHooks = []; let TH = {};
function applyTheme() {
  const d = isDark(); TH = d ? { ink: '#eaf1fb', muted: '#8fa0bc', grid: '#22355a' } : { ink: '#0e1b2c', muted: '#5a6b80', grid: '#dce5f0' };
  SKY.top.value.copy(lin(d ? '#0d1f3d' : '#3f7fc4')); SKY.low.value.copy(lin(d ? '#54688a' : '#cfe0ee')); SKY.glow.value = d ? 0.15 : 1; scene.fog.color.copy(SKY.low.value);
  hemiL.intensity = d ? 0.3 : 0.45; keyL.intensity = d ? 0.95 : 1.5; keyL.color.set(d ? 0xd7e2ff : 0xfff2de); makeEnv(); renderer.shadowMap.needsUpdate = true;
  themeHooks.forEach(f => f(d));
}
