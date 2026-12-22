// Bühne: Renderer, Kamera, Licht, Umgebung für Spiegelungen, Beschriftungen, hell und dunkel.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.setClearColor(0x000000, 0);
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(36, 1, 0.05, 250000);
camera.position.set(0, 40, 30);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.zoomSpeed = 1.1; controls.maxPolarAngle = Math.PI * 0.48;
const lin = c => new T.Color(c).convertSRGBToLinear();
// Studio für Spiegelungen (Lack des A321neo, Metall des Triebwerks)
function makeEnv() {
  const es = new T.Scene();
  const sky = new T.Mesh(new T.SphereGeometry(40, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }));
  const p = sky.geometry.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 40, k = Math.max(0, h); col[i * 3] = 0.3 + 0.4 * k; col[i * 3 + 1] = 0.34 + 0.42 * k; col[i * 3 + 2] = 0.4 + 0.48 * k; if (h < 0) { col[i * 3] = 0.16; col[i * 3 + 1] = 0.17; col[i * 3 + 2] = 0.18; } }
  sky.geometry.setAttribute('color', new T.BufferAttribute(col, 3)); es.add(sky);
  const pane = (x, y, z, w, h, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  pane(0, 26, 0, 34, 12, 5); pane(-24, 8, 9, 12, 14, 2.2); pane(24, 8, -7, 12, 14, 1.8);
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.04).texture; pm.dispose();
}
makeEnv();
cv.addEventListener('webglcontextrestored', () => { makeEnv(); dirty = true; });
const hemiL = new T.HemisphereLight(0xdcebf8, 0x39424e, 0.7); scene.add(hemiL);
const keyL = new T.DirectionalLight(0xfff4e6, 0.95); scene.add(keyL); scene.add(keyL.target);
keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); keyL.shadow.bias = -0.0004; keyL.shadow.normalBias = 0.03;
const rimL = new T.DirectionalLight(0xa8ccff, 0.3); scene.add(rimL); scene.add(rimL.target);
// Licht folgt dem Ort (Karte, Flugzeug oder Triebwerk)
function placeLight(c, k) {
  keyL.target.position.copy(c); keyL.position.copy(c).add(V(0.35 * k, 1, 0.55 * k).normalize().multiplyScalar(k * 2.2));
  rimL.target.position.copy(c); rimL.position.copy(c).add(V(-0.5, 0.3, -0.6).multiplyScalar(k));
  const sc = keyL.shadow.camera; Object.assign(sc, { left: -k, right: k, top: k, bottom: -k, near: 0.1, far: k * 5 }); sc.updateProjectionMatrix();
}
const mStd = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.55, metalness: 0.1 }, o || {}));
function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.anisotropy = 8; t.encoding = T.sRGBEncoding; return { c, g: c.getContext('2d'), t }; }
const FONT = '"Inter", system-ui, sans-serif';

/* ---------- Beschriftungen im Bild (wenige: Dejan will die Szene frei) ---------- */
const rng = seed => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const LB = [];
const labelsEl = $('#labels');
// cls: Art (ap, st, tag), txt, c: Farbe, get() → Vector3, show() → bool, pr: kleiner = wichtiger
function label(cls, txt, c, get, show, pr) {
  const d = document.createElement('div'); d.className = 'lbl ' + cls; d.style.setProperty('--c', c || '#8c9cab'); d.innerHTML = txt; labelsEl.appendChild(d);
  const o = { d, get, show: show || (() => true), pr: pr || 5, html: txt }; LB.push(o); return o;
}
function setLabel(o, txt, c) { if (o.html !== txt) { o.html = txt; o.d.innerHTML = txt; } if (c) o.d.style.setProperty('--c', c); }
const v3 = new T.Vector3();
const PANELS = ['#hud', '#timebar', '#camSeg', '#call'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 2 && a.right > b.left - 2 && a.top < b.bottom + 2 && a.bottom > b.top - 2;
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    if (!S.labels || !o.show()) { o.d.style.visibility = 'hidden'; continue; }
    v3.copy(o.get()).project(camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const shown = LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr), kept = [];
  const obs = PANELS.filter(e => getComputedStyle(e).display !== 'none' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  for (const o of shown) { const r = o.d.getBoundingClientRect(); if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else kept.push(r); }
}

/* ---------- Hell und dunkel ---------- */
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
const THEME = {
  light: { hemi: 0.75, key: 0.95, sea: '#93bde4', sea2: '#6f9bcb', land: '#f7f3e9', land2: '#e6dfcc', coast: '#6f8fb0', halo: 0.18, shallow: 'rgba(205,229,247,.75)', reliefDark: 'rgba(95,70,40,.24)', reliefLight: 'rgba(255,255,255,.95)', belts: [[63, '#e8eef0'], [56, '#edf1e4'], [48, '#f3f3e5'], [41, '#f7f1e0'], [35, '#f4e6c8'], [29, '#efd8b0']], grid: 'rgba(60,90,130,.10)', fog: '#dfe8f1', ink: '#0e1b2c', muted: '#5a6b80', bg: '#f3f7fc', line: '#dce5f0', grass: '#9fb08f', apron: '#b9bec4', term: '#d7dde5', glass: '#5f7f9f' },
  dark: { hemi: 0.5, key: 0.7, sea: '#081428', sea2: '#050d1d', land: '#26364f', land2: '#1f2d45', coast: '#5a7fae', halo: 0.08, shallow: 'rgba(25,62,110,.8)', reliefDark: 'rgba(0,0,0,.32)', reliefLight: 'rgba(150,180,235,.10)', belts: [[63, '#2b3b54'], [50, '#26364f'], [40, '#29364f'], [30, '#333649']], grid: 'rgba(140,170,220,.08)', fog: '#0a1226', ink: '#eaf1fb', muted: '#8fa0bc', bg: '#091327', line: '#22355a', grass: '#1d2a2a', apron: '#3a414c', term: '#28324a', glass: '#f6c56a' },
};
let TH = THEME.light;
const themeHooks = [];
function applyTheme() {
  const d = isDark(); TH = THEME[d ? 'dark' : 'light'];
  hemiL.intensity = TH.hemi; keyL.intensity = TH.key;
  themeHooks.forEach(f => f(d));
  dirty = true;
}
