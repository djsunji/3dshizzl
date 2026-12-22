// Bühne: Renderer, Kamera, Licht, Weltraum, Werkstoffe, Linien mit fester Breite, Beschriftungen im Bild, hell und dunkel.
// Linien und Beschriftungen aus hoehenwind/src/js/20-szene.js, Sterne aus gnss/src/js/20-szene.js.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(34, 1, 1, 4000);
camera.position.set(0, 120, 360);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.rotateSpeed = 0.55; controls.zoomSpeed = 0.9; controls.minDistance = 8; controls.maxDistance = 760; controls.enablePan = false;
const hemiL = new T.HemisphereLight(0xffffff, 0x7f8ea3, 0.62); scene.add(hemiL);
const keyL = new T.DirectionalLight(0xffffff, 0.95); scene.add(keyL, keyL.target);
const sunDir = V(1, 0, 0);
let _sd = 11; const srnd = () => { _sd = (_sd * 16807) % 2147483647; return _sd / 2147483647; };

/* ---------- Weltraum: Milchstrasse und Sterne ---------- */
// Aus gnss/src/js/20-szene.js. Der Weltraum bleibt in beiden Farbmustern dunkel.
const skyG = new T.Group(); scene.add(skyG);
const eqDir = (ra, de) => new T.Vector3(Math.cos(de * DEG) * Math.cos(ra * DEG), Math.sin(de * DEG), -Math.cos(de * DEG) * Math.sin(ra * DEG));
const GAL_N = eqDir(192.86, 27.13), GAL_C = eqDir(266.4, -28.94); // galaktischer Nordpol und Zentrum
const skyU = { uGN: { value: GAL_N }, uGC: { value: GAL_C } };
const sky = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({ uniforms: skyU, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = mat3(modelMatrix) * position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * vD * 100.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uGN; uniform vec3 uGC; varying vec3 vD;
float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h3(i + vec3(0.0, 1.0, 0.0)), h3(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(h3(i + vec3(0.0, 0.0, 1.0)), h3(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h3(i + vec3(0.0, 1.0, 1.0)), h3(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
float fbm(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n3(p); p *= 2.03; a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vD);
  float b = dot(d, uGN), core = max(dot(d, uGC), 0.0);
  float band = exp(-b * b / (0.012 + 0.035 * core * core));
  float cl = fbm(d * 3.4 + 4.0), dust = fbm(d * 8.0 + 11.0);
  float mw = band * (0.3 + 0.7 * cl) * (1.0 - 0.7 * smoothstep(0.42, 0.7, dust) * exp(-b * b / 0.003));
  mw *= 0.5 + 1.1 * pow(core, 3.0);
  vec3 c = vec3(0.008, 0.013, 0.032) + vec3(0.012, 0.018, 0.04) * band;
  c += mw * mix(vec3(0.17, 0.21, 0.36), vec3(0.4, 0.33, 0.27), pow(core, 2.0)) * 0.8;
  c += vec3(0.04, 0.015, 0.06) * smoothstep(0.58, 0.82, fbm(d * 1.7 + 20.0)) * 0.7;
  gl_FragColor = vec4(c * 0.5, 1.0);
}` }));
sky.frustumCulled = false; sky.renderOrder = -10; skyG.add(sky);
const stars = (() => {
  const n = 5200, p = new Float32Array(n * 3), c = new Float32Array(n * 3), z = new Float32Array(n), v = new T.Vector3();
  for (let i = 0; i < n; i++) {
    const u = srnd() * 2 - 1, a = srnd() * Math.PI * 2, r = Math.sqrt(1 - u * u); v.set(r * Math.cos(a), u, r * Math.sin(a));
    if (i % 3 === 0) v.addScaledVector(GAL_N, -v.dot(GAL_N) * 0.82).normalize(); // ein Drittel der Sterne liegt in der Milchstrasse
    p.set([v.x * 1500, v.y * 1500, v.z * 1500], i * 3);
    const m = Math.pow(srnd(), 7), t = srnd(), br = 0.28 + 0.72 * Math.min(1, m * 4 + 0.3 * srnd());
    const col = t < 0.16 ? [0.72, 0.8, 1] : t < 0.76 ? [1, 1, 1] : t < 0.92 ? [1, 0.92, 0.78] : [1, 0.78, 0.6];
    c.set(col.map(x => x * br), i * 3); z[i] = 1.3 + m * 4.2;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('aS', new T.BufferAttribute(z, 1));
  const m = new T.ShaderMaterial({ uniforms: { uD: { value: Math.min(2, devicePixelRatio || 1) } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: 'attribute vec3 color; attribute float aS; uniform float uD; varying vec3 vC; void main(){ vC = color; gl_PointSize = aS * uD; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(vC * (smoothstep(1.0, 0.0, r) * 0.55 + smoothstep(0.45, 0.0, r) * 0.6), 1.0); }' });
  const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = -9; return pts;
})();
skyG.add(stars);

/* ---------- Werkstoffe ---------- */
const C = { blue: '#1d6fe0', green: '#16a34a', orange: '#e8590c', mag: '#d6246e', amber: '#f2a516', red: '#e0364b', violet: '#7c3aed', ink: '#0e1b2c', grey: '#8796ab' };
const mStd = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c), roughness: 0.5, metalness: 0.1 }, o));
function mesh(geo, mat, parent, pos, rot) { const m = new T.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (parent) parent.add(m); return m; }
function group(parent, pos) { const g = new T.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; }
// Pfeil (Schaft und Spitze) entlang +y, set(a, d, L) legt ihn von a in Richtung d mit Länge L
function arrow(color, r, op) {
  const g = new T.Group(), mat = new T.MeshStandardMaterial({ color: new T.Color(color), roughness: 0.6, metalness: 0, emissive: new T.Color(color), emissiveIntensity: 0.42, envMapIntensity: 0.1, transparent: true, opacity: op === undefined ? 1 : op });
  const sh = mesh(new T.CylinderGeometry(r, r, 1, 12), mat, g), hd = mesh(new T.ConeGeometry(r * 2.6, r * 6, 16), mat, g);
  mat.userData.k = 0.5; mat.color.multiplyScalar(0.5); sh.renderOrder = hd.renderOrder = 20; g.userData = { sh, hd, r, mat, col: c => { mat.color.set(c).multiplyScalar(0.5); mat.emissive.set(c); } };
  g.set = (a, d, L) => { const u = d.clone().normalize(), hl = Math.min(r * 6, L * 0.5); g.position.copy(a); g.quaternion.setFromUnitVectors(V(0, 1, 0), u); sh.scale.set(1, Math.max(0.001, L - hl), 1); sh.position.y = (L - hl) / 2; hd.position.y = L - hl / 2; hd.scale.set(1, hl / (r * 6), 1); g.visible = L > 0.01; };
  return g;
}
const FONT = '"Inter", system-ui, sans-serif';
function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.anisotropy = 8; return { c, g: c.getContext('2d'), t }; }

/* ---------- Linien mit fester Breite in Pixeln (wie im TCAS-Modell) ---------- */
const PX = { k: 0.001 };
const LINE_VS = 'attribute vec3 aN; attribute float aL; attribute vec4 aCol; uniform float uPx; uniform float uW; varying vec4 vCol; varying float vL; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(cameraPosition - w.xyz); w.xyz += normalize(mat3(modelMatrix) * aN) * (uW * 0.5 * uPx * d); vCol = aCol; vL = aL; gl_Position = projectionMatrix * viewMatrix * w; }';
const LINE_FS = 'varying vec4 vCol; varying float vL; void main(){ if (vL >= 0.0 && fract(vL) > 0.55) discard; gl_FragColor = vCol; }';
const lineMats = [];
function lineMat(w, o) { const m = new T.ShaderMaterial(Object.assign({ uniforms: { uPx: { value: PX.k }, uW: { value: w } }, vertexShader: LINE_VS, fragmentShader: LINE_FS, transparent: true, depthWrite: false }, o)); lineMats.push(m); return m; }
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
      _t.normalize();
      if (i === 0) { _h.set(0, 1, 0); if (Math.abs(_t.dot(_h)) > 0.9) _h.set(1, 0, 0); _n1.crossVectors(_t, _h).normalize(); }
      else _n1.addScaledVector(_t, -_n1.dot(_t)).normalize();
      _n2.crossVectors(_t, _n1);
      for (let k = 0; k < SIDES; k++) {
        const o = v * 3, c = RING6[k][0], s = RING6[k][1];
        pos[o] = P[i].x; pos[o + 1] = P[i].y; pos[o + 2] = P[i].z;
        nor[o] = _n1.x * c + _n2.x * s; nor[o + 1] = _n1.y * c + _n2.y * s; nor[o + 2] = _n1.z * c + _n2.z * s;
        al[v] = l.al ? l.al[Math.min(i, l.al.length - 1)] : l.dash ? cum[i] / (tot || 1) * l.dash : -1;
        if (l.cs) _col.copy(l.cs[Math.min(i, l.cs.length - 1)]); col[v * 4] = _col.r; col[v * 4 + 1] = _col.g; col[v * 4 + 2] = _col.b; col[v * 4 + 3] = a + (a1 - a) * cum[i] / (tot || 1); v++;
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
// Stromlinien mit wandernden Lichtpunkten (aL = Weg in Abständen der Punkte, uSp = Punkte je Sekunde)
const FLOW_FS = 'uniform float uT; uniform float uSp; uniform float uB; varying vec4 vCol; varying float vL; void main(){ float f = fract(vL - uT * uSp); float a = uB + (1.0 - uB) * pow(f, 6.0); gl_FragColor = vec4(mix(vCol.rgb, vec3(1.0), 0.35 * pow(f, 12.0)), vCol.a * a); }';
function flowMat(w, sp) { const m = new T.ShaderMaterial({ uniforms: { uPx: { value: PX.k }, uW: { value: w }, uT: { value: 0 }, uSp: { value: sp || 1 }, uB: { value: 0.35 } }, vertexShader: LINE_VS, fragmentShader: FLOW_FS, transparent: true, depthWrite: false }); lineMats.push(m); return m; }
function flowTubes(w, sp) { const m = new T.Mesh(new T.BufferGeometry(), flowMat(w, sp)); m.frustumCulled = false; return m; }
function tubes(w, o) { const m = new T.Mesh(new T.BufferGeometry(), lineMat(w, o)); m.frustumCulled = false; return m; }
const seg = (a, b, n) => [...Array((n || 30) + 1)].map((_, k) => a.clone().lerp(b, k / (n || 30)));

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
const v3 = V(0, 0, 0);
const PANELS = () => ['#hud', '#timebar', '#camSeg', '#call', '#legend', '.ar-fk'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    if (!S.labels || !o.show() || !front(o.get())) { o.d.style.visibility = 'hidden'; continue; }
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
// Ein Punkt hinter der Erde ist verdeckt
const _f = V(0, 0, 0);
function front(p) { const c = camera.position, d = _f.copy(p).sub(c), a = d.dot(d), b = 2 * c.dot(d), q = c.dot(c) - RE * RE * 0.985, D = b * b - 4 * a * q; return D < 0 || (-b - Math.sqrt(D)) / (2 * a) > 0.999; }
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
const themeHooks = [];
// Spiegelungen am Flugzeug: ein ruhiger heller Himmel als Umgebung
function buildEnv() {
  const pm = new T.PMREMGenerator(renderer), s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(10, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying float y; void main(){ y = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float y; void main(){ gl_FragColor = vec4(mix(vec3(0.35, 0.45, 0.6), mix(vec3(0.82, 0.88, 0.95), vec3(0.42, 0.58, 0.82), smoothstep(0.0, 0.8, y)), smoothstep(-0.15, 0.1, y)), 1.0); }' })));
  scene.environment = pm.fromScene(s, 0.04).texture;
}
function applyTheme() { themeHooks.forEach(f => f(isDark())); dirty = true; }
