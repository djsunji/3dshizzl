// Bühne: Renderer, Kamera, Licht, Linien mit fester Breite in Pixeln, Beschriftungen im Bild, hell und dunkel.
// Farben ohne sRGB-Umrechnung wie im Flugprofil- und Hochgeschwindigkeitsmodell (die E195-E2 ist so gebaut).
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.setClearColor(0x000000, 0);
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(34, 1, 0.1, 2000);
camera.position.set(30, 18, 52);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 400; controls.minDistance = 4; controls.zoomSpeed = 1.1;
const SUN = V(0.5, 0.55, 0.75).normalize();
const hemiL = new T.HemisphereLight(0xffffff, 0x8f9aa8, 0.6); scene.add(hemiL);
const keyL = new T.DirectionalLight(0xffffff, 0.9); keyL.position.copy(SUN).multiplyScalar(200); scene.add(keyL);

/* ---------- Farben ---------- */
const C = { blue: '#1d6fe0', green: '#16a34a', orange: '#e8590c', mag: '#d6246e', amber: '#f2a516', red: '#e0364b', violet: '#7c3aed', ink: '#0e1b2c', grey: '#8796ab', light: '#ffcf4a' };
const FONT = '"Inter", system-ui, sans-serif';
function mesh(geo, mat, parent, pos, rot) { const m = new T.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (parent) parent.add(m); return m; }
function group(parent, pos) { const g = new T.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; }

/* ---------- Linien mit fester Breite in Pixeln (wie im TCAS- und Hochgeschwindigkeitsmodell) ---------- */
const PX = { k: 0.001 };
const LINE_VS = 'attribute vec3 aN; attribute float aL; attribute vec4 aCol; uniform float uPx; uniform float uW; varying vec4 vCol; varying float vL; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(cameraPosition - w.xyz); w.xyz += normalize(mat3(modelMatrix) * aN) * (uW * 0.5 * uPx * d); vCol = aCol; vL = aL; gl_Position = projectionMatrix * viewMatrix * w; }';
const LINE_FS = 'uniform float uA; varying vec4 vCol; varying float vL; void main(){ if (vL >= 0.0 && fract(vL) > 0.55) discard; gl_FragColor = vec4(vCol.rgb, vCol.a * uA); }';
const lineMats = [];
function lineMat(w, o) { const m = new T.ShaderMaterial(Object.assign({ uniforms: { uPx: { value: PX.k }, uW: { value: w }, uA: { value: 1 } }, vertexShader: LINE_VS, fragmentShader: LINE_FS, transparent: true, depthWrite: false }, o)); lineMats.push(m); return m; }
const SIDES = 6, RING6 = [...Array(SIDES)].map((_, k) => [Math.cos(k / SIDES * TAU), Math.sin(k / SIDES * TAU)]);
const _t = V(0, 0, 0), _n1 = V(0, 0, 0), _n2 = V(0, 0, 0), _h = V(0, 0, 0), _col = new T.Color();
// lines: [{ p: [Vector3 …], c: Farbe, a: Deckkraft, a1: Deckkraft am Ende, dash: Anzahl Striche (0 = durchgezogen), closed }]
function tubeGeo(lines, geo) {
  let nv = 0, ni = 0;
  for (const l of lines) { const n = l.p.length + (l.closed ? 1 : 0); if (n < 2) continue; nv += n * SIDES; ni += (n - 1) * SIDES * 6; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), al = new Float32Array(nv), col = new Float32Array(nv * 4), idx = new Uint32Array(ni);
  let v = 0, ii = 0;
  for (const l of lines) {
    const P = l.closed ? [...l.p, l.p[0]] : l.p, n = P.length; if (n < 2) continue;
    let tot = 0; const cum = [0]; for (let i = 1; i < n; i++) { tot += P[i].distanceTo(P[i - 1]); cum.push(tot); }
    _col.set(l.c); const a = l.a === undefined ? 1 : l.a, a1 = l.a1 === undefined ? a : l.a1, base = v;
    for (let i = 0; i < n; i++) {
      if (l.closed && (i === 0 || i === n - 1)) _t.subVectors(P[1], P[n - 2]); else _t.subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]);
      if (_t.lengthSq() < 1e-14) _t.set(1, 0, 0);
      _t.normalize();
      if (i === 0) { _h.set(0, 1, 0); if (Math.abs(_t.dot(_h)) > 0.9) _h.set(1, 0, 0); _n1.crossVectors(_t, _h).normalize(); }
      else { _n1.addScaledVector(_t, -_n1.dot(_t)); if (_n1.lengthSq() < 1e-12) { _h.set(0, 1, 0); if (Math.abs(_t.dot(_h)) > 0.9) _h.set(1, 0, 0); _n1.crossVectors(_t, _h); } _n1.normalize(); }
      _n2.crossVectors(_t, _n1);
      for (let k = 0; k < SIDES; k++) {
        const o = v * 3, c = RING6[k][0], s = RING6[k][1];
        pos[o] = P[i].x; pos[o + 1] = P[i].y; pos[o + 2] = P[i].z;
        nor[o] = _n1.x * c + _n2.x * s; nor[o + 1] = _n1.y * c + _n2.y * s; nor[o + 2] = _n1.z * c + _n2.z * s;
        al[v] = l.dash ? cum[i] / (tot || 1) * l.dash : -1;
        col[v * 4] = _col.r; col[v * 4 + 1] = _col.g; col[v * 4 + 2] = _col.b; col[v * 4 + 3] = a + (a1 - a) * cum[i] / (tot || 1); v++;
      }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < SIDES; k++) {
      const a0 = base + i * SIDES + k, a1 = base + i * SIDES + (k + 1) % SIDES;
      idx[ii++] = a0; idx[ii++] = a0 + SIDES; idx[ii++] = a1; idx[ii++] = a1; idx[ii++] = a0 + SIDES; idx[ii++] = a1 + SIDES;
    }
  }
  if (geo) geo.dispose(); else geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('aN', new T.BufferAttribute(nor, 3));
  geo.setAttribute('aL', new T.BufferAttribute(al, 1)); geo.setAttribute('aCol', new T.BufferAttribute(col, 4));
  geo.setIndex(new T.BufferAttribute(idx, 1)); geo.computeBoundingSphere(); return geo;
}
function tubes(w, o) { const m = new T.Mesh(new T.BufferGeometry(), lineMat(w, o)); m.frustumCulled = false; return m; }

/* ---------- Beschriftungen im Bild ---------- */
const LB = [];
const labelsEl = $('#labels');
// text, small, colour, get() → Vector3 (Welt), show() → bool, pr (kleiner = wichtiger)
function label(txt, small, c, get, show, pr, cls) {
  const d = document.createElement('div'); d.className = 'lbl ' + (cls || 'tag'); d.style.setProperty('--c', c || '#8c9cab');
  d.innerHTML = txt + (small ? `<br><small>${small}</small>` : ''); labelsEl.appendChild(d);
  const o = { d, get, show: show || (() => true), pr: pr || 5 }; LB.push(o); return o;
}
function setLabel(o, txt, small) { const h = txt + (small ? `<br><small>${small}</small>` : ''); if (o.html !== h) { o.html = h; o.d.innerHTML = h; } }
const v3 = V(0, 0, 0), _cd = V(0, 0, 0);
const PANELS = ['#hud', '#timebar', '#camSeg', '#call'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
// Punkte hinter der Erdkugel bekommen keine Beschriftung
function behindGlobe(p) {
  _cd.subVectors(p, camera.position); const L = _cd.length(); _cd.divideScalar(L);
  const b = -camera.position.dot(_cd), c = camera.position.lengthSq() - RE * RE * 0.995, D = b * b - c;
  return D > 0 && b - Math.sqrt(D) < L - 0.05;
}
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    if (!S.labels || !o.show()) { o.d.style.visibility = 'hidden'; continue; }
    const p = o.get(); if (!p || behindGlobe(p)) { o.d.style.visibility = 'hidden'; continue; }
    v3.copy(p).project(camera);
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
// Kartenfarben: Meer, Land, Gradnetz, Standardparallele, leere Kartenfläche (Papier)
const THEME = {
  light: { sea: '#c4dcf2', sea2: '#9cc3e6', ice: '#f7fafc', land: '#efe3c4', grid: '#5f7493', std: '#d6246e', paper: '#f7f9fc', ink: '#0e1b2c', muted: '#5a6b80', bg: '#f3f7fc', hemi: 0.75, key: 0.75 },
  dark: { sea: '#17355e', sea2: '#0d2244', ice: '#9aa8bd', land: '#5b5a55', grid: '#9fb4d3', std: '#ff5c9a', paper: '#1b2a44', ink: '#eaf1fb', muted: '#8fa0bc', bg: '#091327', hemi: 0.6, key: 0.7 },
};
let TH = THEME.light;
const themeHooks = [];
function applyTheme() {
  const d = isDark(); TH = THEME[d ? 'dark' : 'light'];
  hemiL.intensity = TH.hemi; keyL.intensity = TH.key;
  themeHooks.forEach(f => f(d));
  dirty = true;
}
