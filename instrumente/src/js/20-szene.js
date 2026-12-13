// Bühne: Renderer, Kamera, Licht, Hintergrund, Werkstoffe, Zifferblätter auf Leinwand, Beschriftungen, hell und dunkel.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.setClearColor(0x000000, 0);
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(34, 1, 0.05, 400);
camera.position.set(0, 4, 24);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 80; controls.minDistance = 1.5; controls.zoomSpeed = 1.1;
const hemiL = new T.HemisphereLight(0xffffff, 0x8a93a8, 0.75); scene.add(hemiL);
const keyL = new T.DirectionalLight(0xffffff, 0.75); keyL.position.set(6, 12, 10); scene.add(keyL);
const rimL = new T.DirectionalLight(0xbfd4ff, 0.3); rimL.position.set(-10, 4, -8); scene.add(rimL);

/* ---------- Werkstoffe ---------- */
const C = { pitot: '#e8590c', stat: '#1d6fe0', case: '#8796ab', metal: '#b9c2cf', dark: '#26303f', brass: '#c99a3c', ice: '#e6f6ff', red: '#e0364b', green: '#16a34a', mag: '#d6246e', amber: '#f2a516' };
const mStd = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5, metalness: 0.15 }, o));
const M = {
  metal: mStd(C.metal, { metalness: 0.55, roughness: 0.35 }), dark: mStd(C.dark, { roughness: 0.6 }), brass: mStd(C.brass, { metalness: 0.6, roughness: 0.35 }),
  glass: new T.MeshPhysicalMaterial({ color: 0xdfeaf7, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }),
  shell: new T.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.5, transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide }),
  pitot: mStd(C.pitot, { roughness: 0.4 }), stat: mStd(C.stat, { roughness: 0.4 }), red: mStd(C.red), green: mStd(C.green), mag: mStd(C.mag),
  white: mStd('#f4f6fa'), ice: new T.MeshStandardMaterial({ color: C.ice, roughness: 0.25, transparent: true, opacity: 0.9, emissive: 0x334455, emissiveIntensity: 0.15 }),
  amber: mStd(C.amber),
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
function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.anisotropy = 4; return { c, g: c.getContext('2d'), t }; }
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
  light: { hemi: 0.8, key: 0.75, edge: 0x6f819b, edgeA: 0.55, shell: 0xf4f7fb, shellA: 0.24, glassA: 0.16, ink: '#0e1b2c', muted: '#5a6b80', face: '#151b24', faceInk: '#f4f6fa', bg: '#f3f7fc', grid: '#dce5f0' },
  dark: { hemi: 0.62, key: 0.7, edge: 0x8aa0c4, edgeA: 0.5, shell: 0x9fb4d6, shellA: 0.13, glassA: 0.12, ink: '#eaf1fb', muted: '#8fa0bc', face: '#0b0f16', faceInk: '#f4f6fa', bg: '#091327', grid: '#22355a' },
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
