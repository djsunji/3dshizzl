// Bühne: Renderer, Kamera, Licht, Erde mit Atmosphäre, Sterne, Linien mit fester Breite in Pixeln, hell und dunkel.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.setClearColor(0x000000, 0); // der Hintergrund von #stage (CSS) scheint durch
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(36, 1, 0.01, 4000);
// OrbitControls drehen um camera.up, das sie beim Erzeugen lesen: für die Ansichten am Boden (oben = Lot vor Ort) werden sie neu gebaut
let controls = null;
function makeControls() {
  const old = controls; controls = new T.OrbitControls(camera, cv);
  controls.enableDamping = true; controls.dampingFactor = 0.09; controls.rotateSpeed = 0.55; controls.zoomSpeed = 0.9; controls.minDistance = 0.3; controls.maxDistance = 420;
  if (old) { controls.target.copy(old.target); old.dispose(); }
  controls.addEventListener('change', () => { dirty = true; });
  controls.addEventListener('start', () => { tw = null; userCam = true; });
}
makeControls();

/* ---------- Licht: Sonne (1. Januar) und Grundlicht ---------- */
const amb = new T.AmbientLight(0xffffff, 0.6); scene.add(amb);
const sunL = new T.DirectionalLight(0xffffff, 0.85); scene.add(sunL);
const sunDir = new T.Vector3();

/* ---------- Erde: Tag und Nacht nach dem Stand der Sonne ---------- */
// Tagseite: Satellitenbild (NASA Blue Marble), Nachtseite: Stadtlichter (NASA Black Marble), Sonnenglanz auf dem Wasser, Saum der Atmosphäre.
const earthU = { tDay: { value: null }, tNight: { value: null }, tWater: { value: null }, uSun: { value: sunDir }, uReady: { value: 0 }, uNight: { value: 0 } };
const earthMat = new T.ShaderMaterial({ uniforms: earthU,
  vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tDay; uniform sampler2D tNight; uniform sampler2D tWater; uniform vec3 uSun; uniform float uReady; uniform float uNight;
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), L = normalize(uSun);
  float ndl = dot(N, L), day = smoothstep(-0.08, 0.16, ndl);
  vec3 dc = mix(vec3(0.16, 0.27, 0.45), texture2D(tDay, vUv).rgb, uReady);
  vec3 dayC = dc * (0.07 + 1.12 * max(ndl, 0.0));
  vec3 nc = texture2D(tNight, vUv).rgb * uNight;
  float city = smoothstep(0.28, 0.75, dot(nc, vec3(0.45, 0.45, 0.1)));
  vec3 nightC = nc * 0.5 + vec3(1.0, 0.74, 0.38) * city * 0.85 + vec3(0.006, 0.012, 0.03);
  vec3 col = mix(nightC, dayC, day);
  float w = texture2D(tWater, vUv).r * uReady;
  vec3 H = normalize(L + V);
  col += vec3(1.0, 0.93, 0.8) * (pow(max(dot(N, H), 0.0), 220.0) * 0.55 + pow(max(dot(N, H), 0.0), 24.0) * 0.07) * w * day;
  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.2);
  col = mix(col, vec3(0.36, 0.6, 1.0), fr * 0.6 * smoothstep(-0.25, 0.35, ndl));
  col += vec3(1.0, 0.42, 0.16) * exp(-ndl * ndl / 0.0025) * 0.07 * (0.4 + fr);
  gl_FragColor = vec4(col, 1.0);
}` });
const earth = new T.Mesh(new T.SphereGeometry(RE, 192, 96), earthMat); scene.add(earth);
let toLoad = 3;
const loaded = () => { if (--toLoad <= 0) $('#load').classList.add('done'); dirty = true; };
const texL = new T.TextureLoader(), aniso = tx => { tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return tx; };
earthU.tDay.value = texL.load('../navigationsglobus/earth.webp', tx => { aniso(tx); earthU.uReady.value = 1; loaded(); }, undefined, () => loaded());
earthU.tNight.value = texL.load('../gnss/earth-night.webp', tx => { aniso(tx); earthU.uNight.value = 1; loaded(); }, undefined, () => loaded());
earthU.tWater.value = texL.load('../gnss/earth-water.webp', () => loaded(), undefined, () => loaded());

// Atmosphäre: weicher Schein ausserhalb der Erde, auf der Tagseite hell, an der Grenze zur Nacht warm
const ATM_VS = 'varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }';
const atmU = { uC: { value: new T.Color('#4f8fe8') }, uK: { value: 1 }, uSun: { value: sunDir } };
const halo = new T.Mesh(new T.SphereGeometry(RE * 1.085, 128, 64), new T.ShaderMaterial({ uniforms: atmU, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = normalize(w.xyz); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 uC; uniform float uK; uniform vec3 uSun; varying vec3 vN; varying vec3 vV; varying vec3 vP;
void main(){
  float d = -dot(normalize(vN), normalize(vV));
  float a = pow(smoothstep(0.0, 0.42, d), 2.4);
  float sd = dot(normalize(vP), normalize(uSun));
  float lit = smoothstep(-0.35, 0.45, sd);
  vec3 c = mix(vec3(1.0, 0.5, 0.25), uC, smoothstep(-0.2, 0.3, sd));
  gl_FragColor = vec4(c * a * (0.12 + 0.95 * lit) * uK, 1.0);
}` }));
scene.add(halo);

/* ---------- Weltraum: Milchstrasse und Sterne ---------- */
// Raumfest: die Gruppe dreht wie die Bahnen mit der Sternzeit. Der Weltraum bleibt in beiden Farbmustern dunkel.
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
  gl_FragColor = vec4(c, 1.0);
}` }));
sky.frustumCulled = false; sky.renderOrder = -10; skyG.add(sky);
const stars = (() => {
  const n = 5200, p = new Float32Array(n * 3), c = new Float32Array(n * 3), z = new Float32Array(n), v = new T.Vector3();
  for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u); v.set(r * Math.cos(a), u, r * Math.sin(a));
    if (i % 3 === 0) v.addScaledVector(GAL_N, -v.dot(GAL_N) * 0.82).normalize(); // ein Drittel der Sterne liegt in der Milchstrasse
    p.set([v.x * 1500, v.y * 1500, v.z * 1500], i * 3);
    const m = Math.pow(rnd(), 7), t = rnd(), br = 0.28 + 0.72 * Math.min(1, m * 4 + 0.3 * rnd());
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

/* ---------- Linien mit fester Breite in Pixeln ---------- */
// Röhren, deren Radius mit dem Abstand zur Kamera wächst: auf dem Bildschirm immer gleich breit. aL ≥ 0: gestrichelt.
const PX = { k: 0.001 }; // Welt-Einheiten pro Bildschirmpixel in 1 Einheit Abstand
const LINE_VS = 'attribute vec3 aN; attribute float aL; attribute vec4 aCol; uniform float uPx; uniform float uW; varying vec4 vCol; varying float vL; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(cameraPosition - w.xyz); w.xyz += normalize(mat3(modelMatrix) * aN) * (uW * 0.5 * uPx * d); vCol = aCol; vL = aL; gl_Position = projectionMatrix * viewMatrix * w; }';
// uFlow > 0: die Striche laufen mit der Zeit die Linie entlang (Signale)
const LINE_FS = 'uniform float uT; uniform float uFlow; varying vec4 vCol; varying float vL; void main(){ if (vL >= 0.0 && fract(vL - uT * uFlow) > 0.55) discard; gl_FragColor = vCol; }';
const lineMats = [];
const FLOW = { value: 0 };
function lineMat(w, o, flow) { const m = new T.ShaderMaterial(Object.assign({ uniforms: { uPx: { value: PX.k }, uW: { value: w }, uT: FLOW, uFlow: { value: flow || 0 } }, vertexShader: LINE_VS, fragmentShader: LINE_FS, transparent: true, depthWrite: false }, o)); lineMats.push(m); return m; }
const SIDES = 6, RING6 = [...Array(SIDES)].map((_, k) => [Math.cos(k / SIDES * 2 * Math.PI), Math.sin(k / SIDES * 2 * Math.PI)]);
const _t = new T.Vector3(), _n1 = new T.Vector3(), _n2 = new T.Vector3(), _h = new T.Vector3(), _col = new T.Color();
// lines: [{ p: [Vector3 …], c: Farbe, a: Deckkraft, dash: Anzahl Striche (0 = durchgezogen), closed, fade: Deckkraft nimmt zum Ende hin ab (Exponent) }]
// Gleich viele Punkte wie beim letzten Mal: die Puffer werden weiterverwendet (für Linien, die sich jedes Bild ändern).
function tubeGeo(lines, geo) {
  let nv = 0, ni = 0;
  for (const l of lines) { const n = l.p.length + (l.closed ? 1 : 0); if (n < 2) continue; nv += n * SIDES; ni += (n - 1) * SIDES * 6; }
  const same = geo && geo.attributes.position && geo.attributes.position.count === nv && geo.index && geo.index.count === ni;
  const pos = same ? geo.attributes.position.array : new Float32Array(nv * 3), nor = same ? geo.attributes.aN.array : new Float32Array(nv * 3),
    al = same ? geo.attributes.aL.array : new Float32Array(nv), col = same ? geo.attributes.aCol.array : new Float32Array(nv * 4), idx = same ? geo.index.array : new Uint32Array(ni);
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
        col[v * 4] = _col.r; col[v * 4 + 1] = _col.g; col[v * 4 + 2] = _col.b; col[v * 4 + 3] = l.fade ? a * Math.pow(1 - i / (n - 1), l.fade) : a; v++;
      }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < SIDES; k++) {
      const a0 = base + i * SIDES + k, a1 = base + i * SIDES + (k + 1) % SIDES;
      idx[ii++] = a0; idx[ii++] = a0 + SIDES; idx[ii++] = a1; idx[ii++] = a1; idx[ii++] = a0 + SIDES; idx[ii++] = a1 + SIDES;
    }
  }
  if (same) { ['position', 'aN', 'aL', 'aCol'].forEach(k => { geo.attributes[k].needsUpdate = true; }); geo.index.needsUpdate = true; geo.computeBoundingSphere(); return geo; }
  if (geo) geo.dispose(); else geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('aN', new T.BufferAttribute(nor, 3));
  geo.setAttribute('aL', new T.BufferAttribute(al, 1)); geo.setAttribute('aCol', new T.BufferAttribute(col, 4));
  geo.setIndex(new T.BufferAttribute(idx, 1)); geo.computeBoundingSphere(); return geo;
}
function tubes(w, o, flow) { const m = new T.Mesh(new T.BufferGeometry(), lineMat(w, o, flow)); m.frustumCulled = false; return m; }
// Lange Linien fein unterteilen, dicht beim Ende b: die Breite wird an jedem Punkt aus dem Abstand zur Kamera gerechnet
const seg = (a, b, n) => [...Array((n || 40) + 1)].map((_, k) => { const u = k / (n || 40), f = 1 - (1 - u) * (1 - u); return a.clone().lerp(b, f); });
const circle = (c, a, b, r, n) => [...Array(n)].map((_, k) => { const q = k / n * 2 * Math.PI; return c.clone().addScaledVector(a, Math.cos(q) * r).addScaledVector(b, Math.sin(q) * r); });

/* ---------- Leuchtpunkte ---------- */
function dotMat(px) {
  const m = new T.ShaderMaterial({ uniforms: { uS: { value: px * Math.min(2, devicePixelRatio || 1) } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec3 color; uniform float uS; varying vec3 vC; void main(){ vC = color; gl_PointSize = uS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vC; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q); if (r > 0.5) discard; float core = smoothstep(0.5, 0.18, r); gl_FragColor = vec4(mix(vC, vec3(1.0), smoothstep(0.3, 0.0, r) * 0.75), core); }' });
  return m;
}

/* ---------- Hell und dunkel ---------- */
const THEME = { // der Weltraum ist in beiden Farbmustern dunkel; nur die Bedienelemente folgen hell und dunkel
  light: { amb: 0.32, sun: 1.0, atm: '#4a8cff', atmK: 1.0, orbitA: 0.3, lineA: 0.95 },
  dark: { amb: 0.3, sun: 1.0, atm: '#4a8cff', atmK: 1.0, orbitA: 0.3, lineA: 0.95 },
};
let TH = THEME.light;
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
