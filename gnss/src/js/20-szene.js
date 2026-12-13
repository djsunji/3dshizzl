// Bühne: Renderer, Kamera, Licht, Erde mit Atmosphäre, Sterne, Linien mit fester Breite in Pixeln, hell und dunkel.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.setClearColor(0x000000, 0); // der Hintergrund von #stage (CSS) scheint durch
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(36, 1, 0.01, 4000);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.09; controls.rotateSpeed = 0.55; controls.zoomSpeed = 0.9; controls.minDistance = 0.3; controls.maxDistance = 420;

/* ---------- Licht: Sonne (1. Januar) und Grundlicht ---------- */
const amb = new T.AmbientLight(0xffffff, 0.6); scene.add(amb);
const sunL = new T.DirectionalLight(0xffffff, 0.85); scene.add(sunL);
const sunDir = new T.Vector3();

/* ---------- Erde ---------- */
const earthMat = new T.MeshPhongMaterial({ color: 0x5f84b0, specular: 0x18202b, shininess: 14 });
const earth = new T.Mesh(new T.SphereGeometry(RE, 192, 96), earthMat); scene.add(earth);
let toLoad = 1;
const loaded = () => { if (--toLoad <= 0) $('#load').classList.add('done'); dirty = true; };
new T.TextureLoader().load('../navigationsglobus/earth.webp', tx => {
  tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); earthMat.map = tx; earthMat.color.set(0xffffff); earthMat.needsUpdate = true; loaded();
}, undefined, () => loaded());

// Atmosphäre: Saum am Rand der Erde und weicher Schein ausserhalb
const ATM_VS = 'varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }';
const atmU = { uC: { value: new T.Color('#4f8fe8') }, uK: { value: 0.6 } };
const halo = new T.Mesh(new T.SphereGeometry(RE * 1.06, 96, 48), new T.ShaderMaterial({ uniforms: atmU, side: T.BackSide, transparent: true, depthWrite: false, vertexShader: ATM_VS,
  fragmentShader: 'uniform vec3 uC; uniform float uK; varying vec3 vN; varying vec3 vV; void main(){ float d = -dot(normalize(vN), normalize(vV)); float a = smoothstep(0.0, 0.36, d); gl_FragColor = vec4(uC, a * a * uK); }' }));
const rim = new T.Mesh(new T.SphereGeometry(RE * 1.003, 128, 64), new T.ShaderMaterial({ uniforms: atmU, transparent: true, depthWrite: false, vertexShader: ATM_VS,
  fragmentShader: 'uniform vec3 uC; uniform float uK; varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - max(dot(normalize(vN), normalize(vV)), 0.0); gl_FragColor = vec4(uC, pow(f, 2.6) * 0.9 * uK); }' }));
scene.add(halo, rim);

// Sterne (nur im Dunkeln)
const stars = (() => {
  const n = 1800, p = new Float32Array(n * 3), c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u), b = 0.3 + rnd() * 0.7; p.set([r * Math.cos(a) * 1500, u * 1500, r * Math.sin(a) * 1500], i * 3); c.set([b, b, b * (0.88 + rnd() * 0.24)], i * 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3));
  return new T.Points(g, new T.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false }));
})();
scene.add(stars);

/* ---------- Linien mit fester Breite in Pixeln ---------- */
// Röhren, deren Radius mit dem Abstand zur Kamera wächst: auf dem Bildschirm immer gleich breit. aL ≥ 0: gestrichelt.
const PX = { k: 0.001 }; // Welt-Einheiten pro Bildschirmpixel in 1 Einheit Abstand
const LINE_VS = 'attribute vec3 aN; attribute float aL; attribute vec4 aCol; uniform float uPx; uniform float uW; varying vec4 vCol; varying float vL; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(cameraPosition - w.xyz); w.xyz += normalize(mat3(modelMatrix) * aN) * (uW * 0.5 * uPx * d); vCol = aCol; vL = aL; gl_Position = projectionMatrix * viewMatrix * w; }';
const LINE_FS = 'varying vec4 vCol; varying float vL; void main(){ if (vL >= 0.0 && fract(vL) > 0.55) discard; gl_FragColor = vCol; }';
const lineMats = [];
function lineMat(w, o) { const m = new T.ShaderMaterial(Object.assign({ uniforms: { uPx: { value: PX.k }, uW: { value: w } }, vertexShader: LINE_VS, fragmentShader: LINE_FS, transparent: true, depthWrite: false }, o)); lineMats.push(m); return m; }
const SIDES = 6, RING6 = [...Array(SIDES)].map((_, k) => [Math.cos(k / SIDES * 2 * Math.PI), Math.sin(k / SIDES * 2 * Math.PI)]);
const _t = new T.Vector3(), _n1 = new T.Vector3(), _n2 = new T.Vector3(), _h = new T.Vector3(), _col = new T.Color();
// lines: [{ p: [Vector3 …], c: Farbe, a: Deckkraft, dash: Anzahl Striche (0 = durchgezogen), closed }]
function tubeGeo(lines, geo) {
  let nv = 0, ni = 0;
  for (const l of lines) { const n = l.p.length + (l.closed ? 1 : 0); if (n < 2) continue; nv += n * SIDES; ni += (n - 1) * SIDES * 6; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), al = new Float32Array(nv), col = new Float32Array(nv * 4), idx = new Uint32Array(ni);
  let v = 0, ii = 0;
  for (const l of lines) {
    const P = l.closed ? [...l.p, l.p[0]] : l.p, n = P.length; if (n < 2) continue;
    let tot = 0; const cum = [0]; for (let i = 1; i < n; i++) { tot += P[i].distanceTo(P[i - 1]); cum.push(tot); }
    _col.set(l.c); const a = l.a === undefined ? 1 : l.a, base = v;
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
        col[v * 4] = _col.r; col[v * 4 + 1] = _col.g; col[v * 4 + 2] = _col.b; col[v * 4 + 3] = a; v++;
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
// Lange Linien fein unterteilen, dicht beim Ende b: die Breite wird an jedem Punkt aus dem Abstand zur Kamera gerechnet
const seg = (a, b, n) => [...Array((n || 40) + 1)].map((_, k) => { const u = k / (n || 40), f = 1 - (1 - u) * (1 - u); return a.clone().lerp(b, f); });
const circle = (c, a, b, r, n) => [...Array(n)].map((_, k) => { const q = k / n * 2 * Math.PI; return c.clone().addScaledVector(a, Math.cos(q) * r).addScaledVector(b, Math.sin(q) * r); });

/* ---------- Leuchtpunkte (Signale) ---------- */
function dotMat(px) {
  const m = new T.ShaderMaterial({ uniforms: { uS: { value: px * Math.min(2, devicePixelRatio || 1) } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec3 color; uniform float uS; varying vec3 vC; void main(){ vC = color; gl_PointSize = uS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vC; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q); if (r > 0.5) discard; float core = smoothstep(0.5, 0.18, r); gl_FragColor = vec4(mix(vC, vec3(1.0), smoothstep(0.3, 0.0, r) * 0.75), core); }' });
  return m;
}

/* ---------- Hell und dunkel ---------- */
const THEME = {
  light: { amb: 0.62, sun: 0.82, atm: '#4f8fe8', atmK: 0.55, stars: false, orbitA: 0.62, lineA: 0.9 },
  dark: { amb: 0.2, sun: 1.05, atm: '#3f86ff', atmK: 1.0, stars: true, orbitA: 0.7, lineA: 0.95 },
};
let TH = THEME.light;
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
