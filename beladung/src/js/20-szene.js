// Bühne: Renderer, Kamera, Licht, Vorfeld, Werkstoffe, Beschriftungen, hell und dunkel (wie in druckkabine/).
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
const camera = new T.PerspectiveCamera(34, 1, 0.05, 3000);
camera.position.set(-20, 14, 40);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 160; controls.maxPolarAngle = Math.PI * 0.495; controls.minDistance = 0.3; controls.zoomSpeed = 1.1;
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
const keyL = new T.DirectionalLight(0xfff6ea, 0.9); keyL.position.set(14, 40, 22); scene.add(keyL); scene.add(keyL.target);
// Schatten auf dem Vorfeld (Flugzeug und Wippe)
keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); keyL.shadow.bias = -0.0004; keyL.shadow.normalBias = 0.02;
Object.assign(keyL.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 120 }); keyL.shadow.camera.updateProjectionMatrix();
const rimL = new T.DirectionalLight(0x9cc8ff, 0.35); rimL.position.set(-10, 4, -8); scene.add(rimL);
const lin = c => new T.Color(c).convertSRGBToLinear();

/* ---------- Werkstoffe ---------- */
const C = { dom: '#7f8ea3', zfm: '#1d6fe0', tom: '#d6246e', lm: '#f2a516', zA: '#2f7de1', zB: '#12a4b6', zC: '#7c5ce0', zD: '#d6246e', hold: '#a47148', fuel: '#e0a800', lim: '#16a34a', cg: '#e8590c', air: '#1d9bf0', cab: '#19b3c4', out: '#7f8ea3', o2: '#16a34a', mask: '#f2c21a', jet: '#e8590c', rot: '#1d6fe0', tas: '#16a34a', rel: '#e8590c', aoa: '#d6246e', thrust: '#16a34a', torque: '#7c3aed', oil: '#e09a1c', oilD: '#9a6a12', hot: '#ff5a3c', cold: '#5aa9ff', pitot: '#e8590c', stat: '#1d6fe0', case: '#8796ab', metal: '#b9c2cf', dark: '#26303f', brass: '#c99a3c', ice: '#e6f6ff', red: '#e0364b', green: '#16a34a', mag: '#d6246e', amber: '#f2a516' };
const mStd = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.5, metalness: 0.15 }, o, o && o.emissive ? { emissive: lin(o.emissive) } : {}));
const M = {
  metal: mStd('#c4cbd3', { metalness: 1, roughness: 0.26 }), steel: mStd('#9da6b0', { metalness: 1, roughness: 0.3 }), chrome: mStd('#e3e7ea', { metalness: 1, roughness: 0.1 }),
  alu: mStd('#c9ced4', { metalness: 0.92, roughness: 0.34 }), dark: mStd('#262b31', { metalness: 0.55, roughness: 0.42 }), black: mStd('#141619', { metalness: 0.1, roughness: 0.78 }),
  brass: mStd('#d2aa52', { metalness: 1, roughness: 0.24 }), bronze: mStd('#a8743c', { metalness: 1, roughness: 0.35 }), copper: mStd('#c27a48', { metalness: 1, roughness: 0.3 }),
  glass: new T.MeshPhysicalMaterial({ color: lin('#e8f1fa'), roughness: 0.02, metalness: 0, transparent: true, opacity: 0.12, depthWrite: false, side: T.DoubleSide, envMapIntensity: 2.2, clearcoat: 1 }),
  shell: new T.MeshStandardMaterial({ color: lin('#f4f7fb'), roughness: 0.5, transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide }),
  pitot: mStd(C.pitot, { roughness: 0.4 }), stat: mStd(C.stat, { roughness: 0.4 }), red: mStd('#c8282c', { roughness: 0.4, metalness: 0.1 }), green: mStd(C.green), mag: mStd(C.mag),
  white: mStd('#f1f3f5', { roughness: 0.35 }), ice: new T.MeshPhysicalMaterial({ color: lin('#eef8ff'), roughness: 0.18, transparent: true, opacity: 0.88, clearcoat: 1, envMapIntensity: 1.5, emissive: lin('#6f8ca8'), emissiveIntensity: 0.12 }),
  amber: mStd(C.amber), blue: mStd('#2a56b8', { roughness: 0.4, metalness: 0.1 }),
  oil: mStd(C.oil, { roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.85 }), cut: new T.MeshBasicMaterial({ color: lin('#c8452f'), side: T.BackSide }),
  paint: mStd('#1b1e22', { roughness: 0.42, metalness: 0.35 }), tipW: mStd('#f1f3f5', { roughness: 0.3, metalness: 0.05 }), tipY: mStd('#f2c21a', { roughness: 0.35 }), tipR: mStd('#d8262e', { roughness: 0.35 }),
};
const edgeMat = new T.LineBasicMaterial({ color: 0x6f819b, transparent: true, opacity: 0.55 });
function edges(mesh, ang) { const e = new T.LineSegments(new T.EdgesGeometry(mesh.geometry, ang || 30), edgeMat); mesh.add(e); return e; }
function mesh(geo, mat, parent, pos, rot) { const m = new T.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (parent) parent.add(m); return m; }
function group(parent, pos) { const g = new T.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; }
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
  light: { ground: '#b9c1cb', mark: '#e3b021', hemi: 0.8, key: 0.75, edge: 0x6f819b, edgeA: 0.55, shell: 0xf4f7fb, shellA: 0.24, glassA: 0.16, ink: '#0e1b2c', muted: '#5a6b80', face: '#151b24', faceInk: '#f4f6fa', bg: '#f3f7fc', grid: '#dce5f0' },
  dark: { ground: '#2a3345', mark: '#b88a12', hemi: 0.62, key: 0.7, edge: 0x8aa0c4, edgeA: 0.5, shell: 0x9fb4d6, shellA: 0.13, glassA: 0.12, ink: '#eaf1fb', muted: '#8fa0bc', face: '#0b0f16', faceInk: '#f4f6fa', bg: '#091327', grid: '#22355a' },
};
let TH = THEME.light;
const themeHooks = [];
function applyTheme() {
  const d = isDark(); TH = THEME[d ? 'dark' : 'light'];
  hemiL.intensity = TH.hemi; keyL.intensity = TH.key;
  edgeMat.color.setHex(TH.edge); edgeMat.opacity = TH.edgeA;
  M.shell.color.setHex(TH.shell); M.shell.opacity = TH.shellA; M.glass.opacity = TH.glassA;
  themeHooks.forEach(f => f(d));
  dirty = true;
}

/* ---------- Vorfeld: Abstellplatz mit Einfahrtslinie und Haltebalken (frei gestaltet) ---------- */
const GROUND = (function () {
  const g = new T.Group(); scene.add(g);
  const tx = canvasTex(1024, 1024), c = tx.g;
  function paint() {
    c.fillStyle = TH.ground; c.fillRect(0, 0, 1024, 1024);
    // Betonplatten
    c.strokeStyle = 'rgba(0,0,0,0.07)'; c.lineWidth = 2;
    for (let i = 0; i <= 1024; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1024); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(1024, i); c.stroke(); }
    // Einfahrtslinie (gelb) entlang der Rumpfachse, Haltebalken vor dem Bugrad
    c.fillStyle = TH.mark; c.fillRect(0, 509, 1024, 6);
    c.fillRect(612, 478, 7, 68);
    c.font = '700 26px ' + FONT; c.save(); c.translate(650, 512); c.rotate(Math.PI / 2); c.textAlign = 'center'; c.fillText('E195-E2', 0, 0); c.restore();
    // Rand des Standplatzes
    tx.t.needsUpdate = true;
  }
  const mat = new T.MeshStandardMaterial({ map: tx.t, roughness: 0.92, metalness: 0 });
  const m = new T.Mesh(new T.CircleGeometry(80, 96), mat); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; g.add(m);
  // Kartenausschnitt: 1024 px = 160 m, Mitte bei Welt (0, 0)
  const map = m.geometry.attributes.uv, pos = m.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) map.setXY(i, 0.5 + pos.getX(i) / 160, 0.5 + pos.getY(i) / 160);
  map.needsUpdate = true;
  themeHooks.push(paint); paint();
  return g;
})();
