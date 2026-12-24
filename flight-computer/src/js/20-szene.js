// Bühne: Renderer, Licht wie an einem Arbeitstisch am Fenster, Holztisch, Werkstoffe, Beschriftungen, hell und dunkel.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setClearColor(0x000000, 0); renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.NoToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, 0.5, 600), controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.minDistance = 4; controls.maxDistance = 130; controls.maxPolarAngle = Math.PI * 0.47;
const lin = c => new T.Color(c).convertSRGBToLinear(), mStd = (c, o) => new T.MeshStandardMaterial({ color: lin(c), roughness: 0.5, metalness: 0, ...o });
function mesh(geo, mat, parent, pos) { const m = new T.Mesh(geo, mat); if (pos) m.position.set(...pos); if (parent) parent.add(m); return m; }
function group(parent, pos) { const g = new T.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; }
function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy()); t.encoding = T.sRGBEncoding; return { c, g: c.getContext('2d'), t }; }
function makeEnv() {
  const es = new T.Scene(), sky = mesh(new T.SphereGeometry(40, 24, 12), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }), es), p = sky.geometry.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const k = 0.35 + 0.45 * Math.max(0, p.getY(i) / 40); c.set([k, k * 0.99, k * 0.97], i * 3); } sky.geometry.setAttribute('color', new T.BufferAttribute(c, 3));
  const pane = (x, y, z, w, h, i) => { const m = mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i * 1.03), side: T.DoubleSide }), es, [x, y, z]); m.lookAt(0, 0, 0); }; pane(-26, 16, -14, 18, 14, 3.4); pane(-20, 14, 20, 8, 12, 1.6);
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.04).texture; pm.dispose();
}
makeEnv(); cv.addEventListener('webglcontextrestored', () => { makeEnv(); dirty = true; });
const hemiL = new T.HemisphereLight(0xffffff, 0xd8c7b0, 0.3), keyL = new T.DirectionalLight(0xfff4e2, 0.7); scene.add(hemiL, keyL, keyL.target);
keyL.position.set(-26, 46, -20); keyL.target.position.set(-6, 0, 0); keyL.castShadow = true; keyL.shadow.mapSize.set(SMALL ? 1024 : 2048, SMALL ? 1024 : 2048); keyL.shadow.bias = -0.0004; keyL.shadow.normalBias = 0.03; keyL.shadow.radius = 4; Object.assign(keyL.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 5, far: 120 });

/* ---------- Tisch ---------- */
function wood() {
  const { g, t, c } = canvasTex(1024, 1024), R = rng(41); g.fillStyle = '#b98f63'; g.fillRect(0, 0, 1024, 1024);
  for (let b = 0; b < 4; b++) { const x0 = b * 256; g.save(); g.beginPath(); g.rect(x0, 0, 256, 1024); g.clip(); g.fillStyle = ['rgba(90,50,20,.10)', 'rgba(255,220,170,.10)', 'rgba(70,40,15,.05)', 'rgba(255,230,190,.05)'][b]; g.fillRect(x0, 0, 256, 1024);
    const cx = x0 + 60 + R() * 140, am = 14 + R() * 20, ph = R() * 6; for (let i = 0; i < 120; i++) { const o = (i - 60) * (2.4 + R()), a = 0.04 + R() * 0.13; g.strokeStyle = R() < 0.7 ? `rgba(84,48,20,${a})` : `rgba(255,228,184,${a})`; g.lineWidth = 0.7 + R() * 2; g.beginPath(); for (let y = 0; y <= 1024; y += 16) { const x = cx + o + Math.sin(y / 1024 * TAU + ph) * am * (1 - Math.abs(o) / 240) + Math.sin(y / 1024 * TAU * 3 + i * 0.05) * 2; y ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.restore(); g.fillStyle = 'rgba(50,28,10,.5)'; g.fillRect(x0, 0, 1.6, 1024); }
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(5, 5); return t;
}
const deskM = new T.MeshStandardMaterial({ map: wood(), roughness: 0.55, envMapIntensity: 0.5 }), desk = mesh(new T.PlaneGeometry(260, 260), deskM, scene); desk.rotation.x = -Math.PI / 2; desk.receiveShadow = true;
scene.fog = new T.Fog(0xe8edf4, 90, 190);

/* ---------- Beschriftungen im Bild ---------- */
const LB = [], labelsEl = $('#labels'), v3 = new T.Vector3(), v3b = new T.Vector3();
// get() → Punkt, dir() → Punkt, von dem das Schild weg zeigt (es steht dann neben der Skala und nicht darauf)
function label(cls, get, show, pr, away) { const d = document.createElement('div'); d.className = 'lbl ' + cls; labelsEl.appendChild(d); const o = { d, get, show, pr, away, html: '' }; LB.push(o); return o; }
function setLabel(o, h) { if (o.html !== h) { o.html = h; o.d.innerHTML = h; o.w = 0; } }
const hits = (a, b) => a.l < b.r + 3 && a.r > b.l - 3 && a.t < b.b + 3 && a.b > b.t - 3;
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight, sr = stage.getBoundingClientRect(), kept = ['#hud', '#timebar', '#camSeg', '#call', '.ar-fk'].map($).filter(e => e && !e.hidden && getComputedStyle(e).display !== 'none').map(e => { const b = e.getBoundingClientRect(); return { l: b.left - sr.left, r: b.right - sr.left, t: b.top - sr.top, b: b.bottom - sr.top }; }).filter(b => b.r > b.l);
  for (const o of LB.slice().sort((a, b) => a.pr - b.pr)) {
    if (!S.labels || !o.html || !o.show()) { o.d.style.visibility = 'hidden'; continue; }
    v3.copy(o.get()).project(camera); if (v3.z > 1 || Math.abs(v3.x) > 1.06 || Math.abs(v3.y) > 1.06) { o.d.style.visibility = 'hidden'; continue; }
    const W = o.d.offsetWidth, H = o.d.offsetHeight; let x = (v3.x + 1) / 2 * w, y = (1 - v3.y) / 2 * h, dx = 0, dy = -1;
    if (o.away) { v3b.copy(o.away()).project(camera); dx = v3.x - v3b.x; dy = -(v3.y - v3b.y) * h / w; const q = Math.hypot(dx, dy) || 1; dx /= q; dy /= q; }
    x += dx * (W / 2 + 5); y += dy * (H / 2 + 5); x = clamp(x, W / 2 + 4, w - W / 2 - 4); y = clamp(y, H / 2 + 4, h - H / 2 - 4); let b, okp = false;
    for (let k = 0; k < 6 && !okp; k++) { const yy = y + [0, -1, 1, -2, 2, 3][k] * (H + 5); b = { l: x - W / 2, r: x + W / 2, t: yy - H / 2, b: yy + H / 2 }; okp = b.t > 2 && b.b < h - 2 && !kept.some(q => hits(b, q)); }
    if (!okp) { o.d.style.visibility = 'hidden'; continue; } kept.push(b); o.d.style.visibility = 'visible'; o.d.style.left = b.l.toFixed(1) + 'px'; o.d.style.top = b.t.toFixed(1) + 'px';
  }
}
/* ---------- Hell und dunkel ---------- */
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
function applyTheme() { const d = isDark(); deskM.color.set(d ? 0x4b4a50 : 0xd2cdc8); hemiL.intensity = d ? 0.1 : 0.12; keyL.intensity = d ? 0.5 : 0.5; scene.fog.color.set(d ? 0x0b1426 : 0xe8edf4).convertSRGBToLinear(); dirty = true; }
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme); new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
