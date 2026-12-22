// Bühne: Renderer, Kamera, Licht, Sterne, Linien, Beschriftungen. Sterne, Linien und Beschriftungen aus polar-grid/.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setClearColor(0x000000, 0);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), camera = new T.PerspectiveCamera(34, 1, 0.01, 3000);
let controls = null, tw = null, dragging = false;
function makeControls() {
  const old = controls; controls = new T.OrbitControls(camera, cv);
  controls.enableDamping = true; controls.dampingFactor = 0.09; controls.rotateSpeed = 0.5; controls.zoomSpeed = 0.9;
  if (old) { controls.target.copy(old.target); old.dispose(); }
  controls.addEventListener('start', () => { tw = null; dragging = true; }); controls.addEventListener('end', () => { dragging = false; });
}
makeControls();
const GL = group(scene), AG = group(scene), HL = group(scene), NG = group(scene), CG = group(scene), SCN = { globe: GL, air: AG, hall: HL, annex: NG, coin: CG };
const hemiL = new T.HemisphereLight(0xf2f6ff, 0x8a8f86, 0.72), sunL = new T.DirectionalLight(0xfff4e2, 0.95); scene.add(hemiL, sunL, sunL.target);
sunL.shadow.mapSize.set(COARSE ? 1024 : 2048, COARSE ? 1024 : 2048);
// Licht und Schatten je Szene: [Richtung zur Sonne, halbe Breite des Schattenbereichs]
const LIGHT = { globe: null, air: [[-0.45, 0.8, 0.55], 78], hall: [[-0.35, 0.9, 0.45], 34], annex: [[-0.5, 0.72, 0.5], 250], coin: [[-0.4, 0.85, 0.5], 26] };
function setLight(m) {
  const L = LIGHT[m]; sunL.castShadow = !!L; [hemiL.intensity, sunL.intensity] = m === 'air' || m === 'annex' ? [0.56, 0.74] : [0.72, 0.95]; if (!L) return; const d = V(...L[0]).normalize(), r = L[1], c = sunL.shadow.camera; sunL.position.copy(d).multiplyScalar(r * 2.5); sunL.target.position.set(0, 0, 0); sunL.target.updateMatrixWorld();
  Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: r * 0.3, far: r * 5 }); c.updateProjectionMatrix(); sunL.shadow.bias = -0.0006; sunL.shadow.normalBias = r * 0.0012; sunL.shadow.needsUpdate = true;
}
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
  pts.frustumCulled = false; pts.renderOrder = -9; GL.add(pts);
})();
/* ---------- Linien mit fester Breite in Pixeln (aus polar-grid/) ---------- */
const RES = { value: new T.Vector2(1, 1) };
// lines: [{ p: [Vector3 auf der Kugel], c, w, dash? (Strichlänge in Einheiten) }]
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
  m.frustumCulled = false; m.renderOrder = o.order || 6; m.U = U; if (o.over) m.material.depthTest = false; (o.g || GL).add(m); return m;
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
    const p = S.labels && o.show() ? o.get() : null; let on = !!p && (S.mode !== 'globe' || !behindEarth(p));
    if (on) { v3.copy(p).project(camera); on = v3.z <= 1 && Math.abs(v3.x) <= 1.02 && Math.abs(v3.y) <= 1.02; }
    if (!on) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.x = (v3.x + 1) / 2 * w; o.y = (1 - v3.y) / 2 * h; o.d.style.left = o.x.toFixed(1) + 'px'; o.d.style.top = o.y.toFixed(1) + 'px';
  }
  const kept = [], sr = stage.getBoundingClientRect(), obs = PANELS.concat($$('.ar-fk')).filter(e => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0);
  for (const o of LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr)) {
    let r = o.d.getBoundingClientRect(); if (r.top < sr.top + 2 || r.bottom > sr.bottom - 2) { o.d.style.visibility = 'hidden'; continue; } const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    if (dx) { if (o.edge === false) { o.d.style.visibility = 'hidden'; continue; } o.d.style.left = (o.x + dx).toFixed(1) + 'px'; r = o.d.getBoundingClientRect(); }
    if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}
const FONT = 'Inter, "Segoe UI", system-ui, sans-serif';
