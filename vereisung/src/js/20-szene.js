// Bühne: Renderer, Kamera, Licht, Hintergrund, Werkstoffe, Zifferblätter auf Leinwand, Beschriftungen, hell und dunkel.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.setClearColor(0x000000, 0);
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.localClippingEnabled = true;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(36, 1, 0.01, 6000);
camera.position.set(0, 4, 24);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 400; controls.minDistance = 0.12; controls.zoomSpeed = 1.1;
/* Umgebung für Spiegelungen: Studio mit Lichtbändern (wie beim Cessna-Modell), nach verlorenem Grafikkontext neu */
function makeEnv() {
  const es = new T.Scene();
  const sky = new T.Mesh(new T.SphereGeometry(40, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }));
  const p = sky.geometry.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 40, k = Math.max(0, h);
    col[i * 3] = 0.07 + 0.26 * k; col[i * 3 + 1] = 0.08 + 0.3 * k; col[i * 3 + 2] = 0.1 + 0.36 * k;
    if (h < 0) { col[i * 3] = 0.07 - 0.02 * h; col[i * 3 + 1] = 0.075 - 0.02 * h; col[i * 3 + 2] = 0.08 - 0.02 * h; }
  }
  sky.geometry.setAttribute('color', new T.BufferAttribute(col, 3)); es.add(sky);
  const pane = (x, y, z, w, h, i, t) => { t = t || [1, 1, 1]; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i * t[0], i * t[1], i * t[2]), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  pane(0, 24, 0, 34, 10, 7); pane(-12, 22, 12, 6, 18, 5); pane(13, 22, -11, 6, 18, 5);
  pane(-24, 6, 9, 10, 13, 2.4, [1, .96, .9]); pane(24, 7, -7, 10, 15, 2.0, [.85, .93, 1]);
  pane(0, 5, 28, 20, 8, 2.2); pane(0, 4, -28, 20, 8, 1.5, [.8, .9, 1]); pane(0, -16, 0, 44, 44, .4);
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.035).texture; pm.dispose();
}
makeEnv();
cv.addEventListener('webglcontextrestored', () => { makeEnv(); dirty = true; });
const hemiL = new T.HemisphereLight(0xdcebf8, 0x2a333e, 0.45); scene.add(hemiL);
const keyL = new T.DirectionalLight(0xfff6ea, 0.9); keyL.position.set(6, 12, 8); scene.add(keyL);
const rimL = new T.DirectionalLight(0x9cc8ff, 0.35); rimL.position.set(-10, 4, -8); scene.add(rimL);
const lin = c => new T.Color(c).convertSRGBToLinear();

/* ---------- Werkstoffe ---------- */
const C = { drop: '#2f8cff', air: '#7fb2e6', hot: '#ff6a2a', warm: '#f2a516', cold: '#3aa0ff', rime: '#f4f8fc', clear: '#cfe8ff', lift: '#16a34a', bad: '#e0364b', amber: '#f2a516', mag: '#d6246e', blue: '#1d6fe0', t1: '#f08a24', t4: '#2fa84f', snow: '#ffffff', elec: '#ffd23f', vac: '#7c3aed' };
const mStd = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.5, metalness: 0.15 }, o, o && o.emissive ? { emissive: lin(o.emissive) } : {}));
const M = {
  metal: mStd('#c4cbd3', { metalness: 1, roughness: 0.26 }), steel: mStd('#9da6b0', { metalness: 1, roughness: 0.3 }), chrome: mStd('#e3e7ea', { metalness: 1, roughness: 0.1 }),
  alu: mStd('#c9ced4', { metalness: 0.92, roughness: 0.34 }), dark: mStd('#262b31', { metalness: 0.55, roughness: 0.42 }), black: mStd('#141619', { metalness: 0.1, roughness: 0.78 }),
  rubber: mStd('#17191c', { metalness: 0, roughness: 0.62 }), brass: mStd('#d2aa52', { metalness: 1, roughness: 0.24 }), copper: mStd('#c27a48', { metalness: 1, roughness: 0.3 }),
  paint: mStd('#eef1f5', { roughness: 0.32, metalness: 0.05 }), wingGrey: mStd('#c9d0d8', { roughness: 0.38, metalness: 0.45 }),
  cut: mStd('#c8452f', { roughness: 0.6, metalness: 0, side: T.DoubleSide }), cutIn: mStd('#59626f', { roughness: 0.7, metalness: 0.3, side: T.BackSide }),
  glass: new T.MeshPhysicalMaterial({ color: lin('#e8f1fa'), roughness: 0.02, metalness: 0, transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide, envMapIntensity: 2.2, clearcoat: 1 }),
  shell: new T.MeshStandardMaterial({ color: lin('#f4f7fb'), roughness: 0.5, transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide }),
  // Eis: Raueis weiss und matt, Klareis durchsichtig und glänzend, Mischeis dazwischen, Reif fein und hell
  rime: new T.MeshStandardMaterial({ color: lin('#f3f7fb'), roughness: 0.92, metalness: 0, vertexColors: true, emissive: lin('#2a3644'), emissiveIntensity: 0.18 }),
  clear: new T.MeshPhysicalMaterial({ color: lin('#eaf6ff'), roughness: 0.05, metalness: 0, transmission: 0.82, thickness: 0.03, ior: 1.31, attenuationColor: lin('#9fd0f5'), attenuationDistance: 0.08, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.2, vertexColors: true, side: T.DoubleSide }),
  mixed: new T.MeshPhysicalMaterial({ color: lin('#f0f7fd'), roughness: 0.32, metalness: 0, transmission: 0.38, thickness: 0.03, ior: 1.31, clearcoat: 0.6, envMapIntensity: 1.6, vertexColors: true }),
  frost: new T.MeshStandardMaterial({ color: lin('#f7fbff'), roughness: 0.85, metalness: 0, transparent: true, opacity: 0.9, emissive: lin('#3a4a5c'), emissiveIntensity: 0.2 }),
  snow: new T.MeshStandardMaterial({ color: lin('#fbfdff'), roughness: 0.95, metalness: 0, emissive: lin('#46566a'), emissiveIntensity: 0.22 }),
  hot: mStd(C.hot, { emissive: C.hot, emissiveIntensity: 0.6, roughness: 0.4 }), amber: mStd(C.amber), blue: mStd('#2a56b8', { roughness: 0.4, metalness: 0.1 }),
  t1: new T.MeshPhysicalMaterial({ color: lin(C.t1), roughness: 0.08, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false, side: T.DoubleSide }),
  t4: new T.MeshPhysicalMaterial({ color: lin(C.t4), roughness: 0.08, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false, side: T.DoubleSide }),
  white: mStd('#f1f3f5', { roughness: 0.35 }), yellow: mStd('#f2c21a', { roughness: 0.4 }), red: mStd('#c8282c', { roughness: 0.4, metalness: 0.1 }), green: mStd('#2fa84f'),
  asphalt: mStd('#3b4048', { roughness: 0.95, metalness: 0 }), conc: mStd('#9aa1a8', { roughness: 0.92, metalness: 0 }),
};
const edgeMat = new T.LineBasicMaterial({ color: 0x6f819b, transparent: true, opacity: 0.55 });
function edges(mesh, ang) { const e = new T.LineSegments(new T.EdgesGeometry(mesh.geometry, ang || 30), edgeMat); mesh.add(e); return e; }
function mesh(geo, mat, parent, pos, rot) { const m = new T.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (parent) parent.add(m); return m; }
function group(parent, pos) { const g = new T.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; }
// Rohr entlang von Punkten (Bildkoordinaten)
function pipe(pts, r, mat, parent) {
  const cur = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', 0.1);
  const m = new T.Mesh(new T.TubeGeometry(cur, Math.max(24, pts.length * 14), r, 10, false), mat); if (parent) parent.add(m); m.userData.curve = cur; return m;
}
// Pfeil (Schaft und Spitze) von a in Richtung d mit Länge L
function arrow(color, r) {
  const g = new T.Group(), mat = mStd(color, { roughness: 0.4, emissive: new T.Color(color), emissiveIntensity: 0.25 });
  const sh = mesh(new T.CylinderGeometry(r, r, 1, 12), mat, g), hd = mesh(new T.ConeGeometry(r * 2.6, r * 6, 16), mat, g);
  g.userData = { sh, hd, r, mat };
  g.set = (a, d, L) => { const u = d.clone().normalize(), hl = Math.min(r * 6, L * 0.5); g.position.copy(a); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), u); sh.scale.set(1, Math.max(0.001, L - hl), 1); sh.position.y = (L - hl) / 2; hd.position.y = L - hl / 2; hd.scale.set(1, hl / (r * 6), 1); g.visible = L > 0.01; };
  return g;
}

/* ---------- Leinwand-Texturen (Zifferblätter, Kompassrose) ---------- */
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
const PANELS = ['#hud', '#timebar', '#camSeg', '#call'].map(s => $(s)).filter(Boolean);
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
  const obs = PANELS.filter(e => getComputedStyle(e).display !== 'none' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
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
const THEME = {
  light: { hemi: 0.75, key: 1.05, edge: 0x6f819b, edgeA: 0.55, shell: 0xf4f7fb, shellA: 0.24, glassA: 0.18, ink: '#0e1b2c', muted: '#5a6b80', bg: '#f3f7fc', grid: '#dce5f0', exp: 1.0 },
  dark: { hemi: 0.5, key: 0.75, edge: 0x8aa0c4, edgeA: 0.5, shell: 0x9fb4d6, shellA: 0.13, glassA: 0.14, ink: '#eaf1fb', muted: '#8fa0bc', bg: '#091327', grid: '#22355a', exp: 0.95 },
};
let TH = THEME.light;
const themeHooks = [];
function applyTheme() {
  const d = isDark(); TH = THEME[d ? 'dark' : 'light'];
  hemiL.intensity = TH.hemi; keyL.intensity = TH.key; renderer.toneMappingExposure = TH.exp;
  edgeMat.color.setHex(TH.edge); edgeMat.opacity = TH.edgeA;
  M.shell.color.setHex(TH.shell); M.shell.opacity = TH.shellA; M.glass.opacity = TH.glassA;
  themeHooks.forEach(f => f(d));
  dirty = true;
}

/* ---------- Himmel: Kugel mit Verlauf je Teil (Wolke, Flug, Boden) ---------- */
const SKY = new T.Mesh(new T.SphereGeometry(2500, 48, 24), new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new T.Color() }, mid: { value: new T.Color() }, bot: { value: new T.Color() }, hz: { value: 0.0 } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; uniform float hz; varying vec3 vP; void main(){ float h = vP.y - hz; vec3 c = h > 0.0 ? mix(mid, top, pow(clamp(h*1.6,0.0,1.0),0.7)) : mix(mid, bot, clamp(-h*4.0,0.0,1.0)); gl_FragColor = vec4(c,1.0); \n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}',
}));
SKY.renderOrder = -10; SKY.frustumCulled = false; scene.add(SKY);
// Farben je Teil, hell und dunkel (sRGB-Hex; im Shader linear)
const SKIES = {
  cloud: { light: ['#8293a8', '#c6cfd9', '#a3afbd'], dark: ['#1c2533', '#323d4d', '#232c3a'] },
  fly: { light: ['#5d8fce', '#c9dcef', '#e4ebf2'], dark: ['#0c1a33', '#2b3f63', '#1b2638'] },
  ground: { light: ['#8a98a8', '#cdd4dc', '#e6eaee'], dark: ['#0b1220', '#1f2a3c', '#141a24'] },
  shop: { light: ['#dfe7f1', '#eef3f8', '#d4dce6'], dark: ['#0b1426', '#15213a', '#0b1426'] },
  dawn: { light: ['#5b7bb0', '#f0c7a2', '#c8ced6'], dark: ['#050b1b', '#1f2c4a', '#0e1420'] },
  snow: { light: ['#9aa6b4', '#d7dde4', '#eef1f4'], dark: ['#0b1220', '#273347', '#151c28'] },
};
let skyKey = 'shop';
function setSky(k) { skyKey = k || skyKey; const c = SKIES[skyKey][isDark() ? 'dark' : 'light']; SKY.material.uniforms.top.value.set(c[0]).convertSRGBToLinear(); SKY.material.uniforms.mid.value.set(c[1]).convertSRGBToLinear(); SKY.material.uniforms.bot.value.set(c[2]).convertSRGBToLinear(); dirty = true; }
themeHooks.push(() => setSky());

/* ---------- Wolkenbild (Blumenkohl aus vielen weichen Kreisen), für vorbeiziehende Wolkenfetzen ---------- */
function cloudTex(seed) {
  const N = 256, { c, g, t } = canvasTex(N, N), r = rng(seed || 5);
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, d = Math.pow(r(), 0.7) * N * 0.26, x = N / 2 + Math.cos(a) * d * 1.25, y = N / 2 + Math.sin(a) * d * 0.7, R = N * (0.1 + r() * 0.16);
    const gr = g.createRadialGradient(x, y - R * 0.25, R * 0.1, x, y, R); const lt = 0.75 + r() * 0.25;
    gr.addColorStop(0, `rgba(255,255,255,${0.55 * lt})`); gr.addColorStop(0.6, `rgba(240,244,248,${0.3 * lt})`); gr.addColorStop(1, 'rgba(230,236,242,0)');
    g.fillStyle = gr; g.fillRect(0, 0, N, N);
  }
  t.needsUpdate = true; return t;
}
