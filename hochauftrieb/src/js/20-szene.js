// Bühne: Renderer, Kamera, Licht, Umgebung, Werkstoffe, Beschriftungen, hell und dunkel. Übernommen aus steuerung/, die Linien mit fester Breite und die Punkte aus grenzschicht/.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.setClearColor(0x000000, 0);
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(34, 1, 0.05, 6000);
camera.position.set(30, 12, -40);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 110; controls.minDistance = 0.3; controls.zoomSpeed = 1.1;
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
keyL.castShadow = true; keyL.shadow.mapSize.set(LOW ? 1024 : 2048, LOW ? 1024 : 2048); keyL.shadow.bias = -0.0006; keyL.shadow.normalBias = 0.03;
Object.assign(keyL.shadow.camera, { left: -7, right: 7, top: 8, bottom: -6, near: 1, far: 60 }); scene.add(keyL.target);
const shadows = () => { renderer.shadowMap.needsUpdate = true; };
const rimL = new T.DirectionalLight(0x9cc8ff, 0.35); rimL.position.set(-10, 4, -8); scene.add(rimL);
const lin = c => new T.Color(c).convertSRGBToLinear();

/* ---------- Werkstoffe ---------- */

const mStd = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.5, metalness: 0.15 }, o, o && o.emissive ? { emissive: lin(o.emissive) } : {}));
const M = { steel: mStd('#9da6b0', { metalness: 1, roughness: 0.3 }), dark: mStd('#262b31', { metalness: 0.55, roughness: 0.42 }) };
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
// Stromlinien mit wandernden Lichtpunkten (aL = Weg in Abständen der Punkte, uSp = Punkte je Sekunde)
const FLOW_FS = 'uniform float uT; uniform float uSp; uniform float uB; varying vec4 vCol; varying float vL; void main(){ float f = fract(vL - uT * uSp); float a = uB + (1.0 - uB) * pow(f, 6.0); gl_FragColor = vec4(mix(vCol.rgb, vec3(1.0), 0.35 * pow(f, 12.0)), vCol.a * a); }';
function flowMat(w, sp) { const m = new T.ShaderMaterial({ uniforms: { uPx: { value: PX.k }, uW: { value: w }, uT: { value: 0 }, uSp: { value: sp || 1 }, uB: { value: 0.3 } }, vertexShader: LINE_VS, fragmentShader: FLOW_FS, transparent: true, depthWrite: false }); lineMats.push(m); return m; }
function flowTubes(w, sp) { const m = new T.Mesh(new T.BufferGeometry(), flowMat(w, sp)); m.frustumCulled = false; return m; }
function tubes(w, o) { const m = new T.Mesh(new T.BufferGeometry(), lineMat(w, o)); m.frustumCulled = false; return m; }
const seg = (a, b, n) => [...Array((n || 30) + 1)].map((_, k) => a.clone().lerp(b, k / (n || 30)));

/* ---------- Punkte (Luftteilchen) ---------- */
function dotMat(px) {
  return new T.ShaderMaterial({ uniforms: { uS: { value: px * Math.min(2, devicePixelRatio || 1) }, uA: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec3 color; attribute float aS; uniform float uS; varying vec3 vC; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = uS * aS; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uA; varying vec3 vC; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q); if (r > 0.5) discard; gl_FragColor = vec4(mix(vC, vec3(1.0), smoothstep(0.28, 0.0, r) * 0.55), smoothstep(0.5, 0.25, r) * uA); }' });
}
function dots(n, px) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aS', new T.BufferAttribute(new Float32Array(n).fill(1), 1));
  const p = new T.Points(g, dotMat(px)); p.frustumCulled = false; return p;
}

/* ---------- Farbskala des Drucks (blau Sog, hell Umgebungsdruck, orange Überdruck) ---------- */
const PSTOPS = [[-2.2, [0.10, 0.16, 0.62]], [-1.1, [0.13, 0.42, 0.88]], [-0.35, [0.45, 0.74, 0.97]], [0, [0.90, 0.93, 0.97]], [0.4, [1.0, 0.78, 0.40]], [1, [0.93, 0.34, 0.08]]];
function presRGB(c) { if (c <= PSTOPS[0][0]) return PSTOPS[0][1]; for (let i = 1; i < PSTOPS.length; i++) if (c <= PSTOPS[i][0]) { const a = PSTOPS[i - 1], b = PSTOPS[i], u = (c - a[0]) / (b[0] - a[0]); return [0, 1, 2].map(k => a[1][k] + (b[1][k] - a[1][k]) * u); } return PSTOPS[PSTOPS.length - 1][1]; }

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
const PANELS = ['#hud', '#timebar', '#camSeg', '#call', '#legend', '.ar-fk'].map(s => $(s)).filter(Boolean);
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
  light: { hemi: 0.8, key: 0.75, ink: '#0e1b2c', muted: '#5a6b80', grid: '#dce5f0', floor: '#b9c5d3', top: '#c3cfdd', hor: '#dde5ee', bot: '#aebccc' },
  dark: { hemi: 0.62, key: 0.7, ink: '#eaf1fb', muted: '#8fa0bc', grid: '#22355a', floor: '#1b2739', top: '#0a1222', hor: '#1a2740', bot: '#0b1322' },
};
let TH = THEME.light;
const themeHooks = [];
function applyTheme() {
  const d = isDark(); TH = THEME[d ? 'dark' : 'light'];
  hemiL.intensity = TH.hemi; keyL.intensity = TH.key;
  themeHooks.forEach(f => f(d));
  dirty = true;
}
