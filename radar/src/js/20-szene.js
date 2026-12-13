// Bühne: Renderer, Kamera, Himmel, Gelände mit Luftbild (wie im Luftraum-Modell), Linien mit fester Breite in Pixeln, hell und dunkel.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(36, 1, 0.05, 3000);
camera.position.set(-70, 80, 110);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.target.set(-6, 6, 0);
controls.maxDistance = 360; controls.minDistance = 0.4; controls.maxPolarAngle = Math.PI * 0.49; controls.zoomSpeed = 1.1;
const SUN = new T.Vector3(-0.42, 0.72, 0.55).normalize(); // Nachmittagssonne aus Südwesten
scene.add(new T.HemisphereLight(0xffffff, 0x8a8f80, 0.85));
const sunL = new T.DirectionalLight(0xffffff, 0.75); sunL.position.copy(SUN).multiplyScalar(100); scene.add(sunL);
const U = { uSun: { value: SUN }, uFogC: { value: new T.Color() }, uFogD: { value: 0.0016 }, uDark: { value: 0 } };
const share = (o, ...k) => { for (const n of k) o[n] = U[n]; return o; };

/* ---------- Himmel ---------- */
const skyU = share({ uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uBot: { value: new T.Color() }, uSunC: { value: new T.Color() }, uGlow: { value: new T.Color() } }, 'uSun', 'uDark');
const sky = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD;\nvoid main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uBot; uniform vec3 uSunC; uniform vec3 uGlow; uniform vec3 uSun; uniform float uDark;
varying vec3 vD;
float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main(){
  vec3 d = normalize(vD); float h = d.y;
  vec3 c = h > 0.0 ? mix(uHor, uTop, pow(clamp(h, 0.0, 1.0), 0.55)) : mix(uHor, uBot, smoothstep(0.0, 0.35, -h));
  float s = max(dot(d, uSun), 0.0);
  c += uSunC * (smoothstep(0.99955, 0.9998, s) * 1.2 + pow(s, 24.0) * 0.25 + pow(s, 4.0) * 0.06) * smoothstep(-0.03, 0.02, h) * (1.0 - uDark);
  vec2 xz = d.xz + vec2(1e-4);
  c += uGlow * exp(-abs(h) * 8.0) * (0.3 + 0.7 * max(dot(normalize(xz), normalize(vec2(-0.85, 0.5))), 0.0));
  if (uDark > 0.5 && h > 0.05) { float st = step(0.9982, hash(floor(d * 420.0))); c += vec3(0.85) * st * smoothstep(0.05, 0.35, h); }
  gl_FragColor = vec4(c, 1.0);
}`,
}));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

/* ---------- Gelände mit Luftbild ---------- */
const terrPos = new Float32Array(NX * NY * 3), terrNor = new Float32Array(NX * NY * 3);
for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++, k++) { terrPos[3 * k] = X0 + i * ST; terrPos[3 * k + 2] = -(N1 - j * ST); }
const terrIdx = new Uint32Array((NX - 1) * (NY - 1) * 6);
for (let j = 0, q = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; terrIdx[q++] = a; terrIdx[q++] = c; terrIdx[q++] = b; terrIdx[q++] = b; terrIdx[q++] = c; terrIdx[q++] = d; }
const terrGeo = new T.BufferGeometry();
terrGeo.setAttribute('position', new T.BufferAttribute(terrPos, 3));
terrGeo.setAttribute('normal', new T.BufferAttribute(terrNor, 3));
terrGeo.setIndex(new T.BufferAttribute(terrIdx, 1));
// Funkschatten des Bodenradars: nötige Höhe über Grund in 100 ft (0 bis 255) je Rasterpunkt, siehe 40-radar.js
const SHW = 281, SHH = 193, shadData = new Uint8Array(SHW * SHH * 4);
const shadTex = new T.DataTexture(shadData, SHW, SHH, T.RGBAFormat, T.UnsignedByteType);
shadTex.magFilter = T.LinearFilter; shadTex.minFilter = T.LinearFilter; shadTex.needsUpdate = true;
const MAXCL = 8;
const terrU = share({ tMain: { value: null }, tApt: { value: null }, uMainR: { value: new T.Vector4() }, uAptR: { value: new T.Vector4() }, uReady: { value: 0 },
  uCl: { value: Array.from({ length: MAXCL }, () => new T.Vector4(0, -99, 0, 0.001)) }, uNCl: { value: 0 }, uClS: { value: 0.45 }, uSkyC: { value: new T.Color() },
  tShad: { value: shadTex }, uShadOn: { value: 0 }, uShH: { value: 10 }, uShR: { value: new T.Vector4(X0, N0, 1 / (X1 - X0), 1 / (N1 - N0)) }, uBox: { value: new T.Vector4(X0, N0, X1, N1) }, uTop: skyU.uTop, uHor: skyU.uHor, uBot: skyU.uBot, uGlow: skyU.uGlow },
'uSun', 'uFogC', 'uFogD', 'uDark');
{ const m = Z.tex.main, a = Z.tex.apt; terrU.uMainR.value.set(m.x0, m.n0, 1 / (m.x1 - m.x0), 1 / (m.n1 - m.n0)); terrU.uAptR.value.set(a.x0, a.n0, 1 / (a.x1 - a.x0), 1 / (a.n1 - a.n0)); }
const terrMat = new T.ShaderMaterial({
  uniforms: terrU, side: T.DoubleSide,
  vertexShader: 'varying vec3 vW; varying vec3 vN;\nvoid main(){ vW = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tMain; uniform sampler2D tApt; uniform sampler2D tShad; uniform vec4 uMainR; uniform vec4 uAptR; uniform vec4 uShR; uniform float uReady;
uniform vec3 uSun; uniform vec3 uFogC; uniform float uFogD; uniform float uDark; uniform vec3 uSkyC; uniform float uShadOn; uniform float uShH;
uniform vec4 uCl[${MAXCL}]; uniform int uNCl; uniform float uClS; uniform vec4 uBox; uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uBot; uniform vec3 uGlow;
varying vec3 vW; varying vec3 vN;
// Farbe des Himmels in Blickrichtung d (wie im Himmel-Shader): dorthin löst sich der Rand des Geländes auf
vec3 skyAt(vec3 d){ float h = d.y; vec3 c = h > 0.0 ? mix(uHor, uTop, pow(clamp(h, 0.0, 1.0), 0.55)) : mix(uHor, uBot, smoothstep(0.0, 0.35, -h));
  vec2 xz = d.xz + vec2(1e-4); return c + uGlow * exp(-abs(h) * 8.0) * (0.3 + 0.7 * max(dot(normalize(xz), normalize(vec2(-0.85, 0.5))), 0.0)); }
void main(){
  vec3 V = normalize(cameraPosition - vW);
  float fog = 1.0 - exp(-length(cameraPosition - vW) * uFogD);
  // am Rand des Geländes in den Dunst übergehen statt einer harten Kante
  float dE = min(min(vW.x - uBox.x, uBox.z - vW.x), min(-vW.z - uBox.y, uBox.w + vW.z)), eK = smoothstep(0.0, 7.0, dE);
  vec3 skyC = skyAt(-V);
  if (!gl_FrontFacing) {
    float k = clamp(vW.y * 0.12 + 0.35, 0.0, 1.0);
    vec3 e = mix(vec3(0.22, 0.17, 0.13), vec3(0.47, 0.37, 0.27), k);
    e = mix(e, e * vec3(0.5, 0.55, 0.7), uDark);
    gl_FragColor = vec4(mix(skyC, mix(e, uFogC, fog * 0.6), eK), 1.0); return;
  }
  float n = -vW.z;
  vec3 col = texture2D(tMain, vec2((vW.x - uMainR.x) * uMainR.z, (n - uMainR.y) * uMainR.w)).rgb;
  float water = smoothstep(0.07, 0.15, col.b - col.r) * smoothstep(0.02, 0.07, col.b - col.g);
  vec2 ua = vec2((vW.x - uAptR.x) * uAptR.z, (n - uAptR.y) * uAptR.w);
  float ea = min(min(ua.x, 1.0 - ua.x), min(ua.y, 1.0 - ua.y));
  if (ea > 0.0) { float k = smoothstep(0.0, 0.12, ea); col = mix(col, texture2D(tApt, ua).rgb, k); water *= 1.0 - k; }
  col = mix(vec3(0.52, 0.58, 0.47), col, uReady);
  vec3 N = normalize(vN);
  float lit = 0.56 + 0.62 * max(dot(N, uSun), 0.0);
  float sh = 0.0;
  for (int i = 0; i < ${MAXCL}; i++) {
    if (i >= uNCl) break;
    vec4 c = uCl[i];
    vec2 q = vW.xz + uSun.xz * ((c.y - vW.y) / uSun.y);
    sh = max(sh, 1.0 - smoothstep(c.w * 0.35, c.w, length(q - c.xz)));
  }
  lit *= 1.0 - sh * uClS;
  col *= lit;
  vec3 R = reflect(-V, vec3(0.0, 1.0, 0.0));
  float spec = pow(max(dot(R, uSun), 0.0), 80.0) * (1.0 - sh);
  float fres = 0.05 + 0.55 * pow(1.0 - max(V.y, 0.0), 5.0);
  col = mix(col, mix(col, uSkyC, fres) + spec * 0.7, water * uReady);
  if (uShadOn > 0.5) {
    float need = texture2D(tShad, vec2((vW.x - uShR.x) * uShR.z, 1.0 - (n - uShR.y) * uShR.w)).r * 255.0;
    float s = smoothstep(uShH - 1.5, uShH + 1.5, need);
    col = mix(col, mix(col * vec3(0.55, 0.3, 0.32), vec3(0.86, 0.13, 0.2), 0.42), s);
  }
  col = mix(col, col * vec3(0.34, 0.38, 0.55) + vec3(0.0, 0.01, 0.03), uDark);
  gl_FragColor = vec4(mix(skyC, mix(col, uFogC, fog), eK), 1.0);
}`,
});
const terrain = new T.Mesh(terrGeo, terrMat); terrain.frustumCulled = false; scene.add(terrain);
const BASE = -2.2; // Unterkante des Geländeblocks
function setTerrainY() {
  const s = 0.001 * EX;
  for (let k = 0; k < NX * NY; k++) terrPos[3 * k + 1] = HM[k] * s;
  for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++, k++) {
    const l = i > 0 ? k - 1 : k, r = i < NX - 1 ? k + 1 : k, u = j > 0 ? k - NX : k, d = j < NY - 1 ? k + NX : k;
    const dx = (HM[r] - HM[l]) * s / ((r - l) * ST), dz = (HM[d] - HM[u]) * s / ((d - u) / NX * ST);
    const L = Math.hypot(dx, 1, dz); terrNor[3 * k] = -dx / L; terrNor[3 * k + 1] = 1 / L; terrNor[3 * k + 2] = -dz / L;
  }
  terrGeo.attributes.position.needsUpdate = true; terrGeo.attributes.normal.needsUpdate = true;
}
// Seitenwände und Boden des Geländeblocks (Erde)
const skirtU = share({}, 'uSun', 'uFogC', 'uFogD', 'uDark');
const skirtMat = new T.ShaderMaterial({
  uniforms: skirtU, side: T.DoubleSide,
  vertexShader: 'attribute float aT; varying float vT; varying vec3 vW; varying vec3 vN;\nvoid main(){ vT = aT; vW = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 uSun; uniform vec3 uFogC; uniform float uFogD; uniform float uDark;
varying float vT; varying vec3 vW; varying vec3 vN;
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  float st = 0.93 + 0.07 * sin(vW.y * 8.0 + sin(vW.x * 0.6 + vW.z * 0.4) * 1.4);
  vec3 e = mix(vec3(0.50, 0.40, 0.29), vec3(0.24, 0.19, 0.15), vT) * st;
  e = mix(vec3(0.34, 0.42, 0.24), e, smoothstep(0.0, 0.035, vT));
  e *= 0.8 + 0.28 * max(dot(N, uSun), 0.0);
  e = mix(e, e * vec3(0.45, 0.5, 0.66), uDark);
  float fog = 1.0 - exp(-length(cameraPosition - vW) * uFogD);
  gl_FragColor = vec4(mix(e, uFogC, fog), 1.0);
}`,
});
const skirtGeo = new T.BufferGeometry();
const skirt = new T.Mesh(skirtGeo, skirtMat); skirt.frustumCulled = false; scene.add(skirt);
skirt.visible = false; // das Gelände geht am Rand in den Dunst über (Gelände-Shader), die Erdwände stören dann nur
function buildSkirt() {
  const P = [], Nn = [], A = [], I = [];
  const edge = (pts, nx, nz) => {
    const o = P.length / 3;
    for (const [x, n] of pts) { const y = terrM(x, n) * 0.001 * EX; P.push(x, y, -n, x, BASE, -n); Nn.push(nx, 0, nz, nx, 0, nz); A.push(0, 1); }
    for (let i = 0; i < pts.length - 1; i++) { const a = o + 2 * i; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  };
  const xs = [], ns = []; for (let i = 0; i < NX; i++) xs.push(X0 + i * ST); for (let j = 0; j < NY; j++) ns.push(N1 - j * ST);
  edge(xs.map(x => [x, N0]), 0, 1); edge(xs.map(x => [x, N1]), 0, -1); edge(ns.map(n => [X0, n]), -1, 0); edge(ns.map(n => [X1, n]), 1, 0);
  const o = P.length / 3; P.push(X0, BASE, -N0, X1, BASE, -N0, X1, BASE, -N1, X0, BASE, -N1); Nn.push(0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0); A.push(1, 1, 1, 1); I.push(o, o + 2, o + 1, o, o + 3, o + 2);
  skirtGeo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); skirtGeo.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3));
  skirtGeo.setAttribute('aT', new T.Float32BufferAttribute(A, 1)); skirtGeo.setIndex(I);
}
// Luftbilder; aus dem grossen Bild liest das Modell auch Wasser und Siedlungen für die Bodenechos
const texLoader = new T.TextureLoader();
let texLeft = 2;
const onLand = [];
function texDone(t) {
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true;
  if (--texLeft === 0) { terrU.uReady.value = 1; $('#load').classList.add('done'); }
  dirty = true;
}
function readLand(img) {
  try {
    const c = document.createElement('canvas'); c.width = NX; c.height = NY;
    const g = c.getContext('2d'), m = Z.tex.main;
    // Bildausschnitt so legen, dass ein Bildpunkt einem Rasterpunkt des Geländes entspricht
    const sx = (X0 - m.x0) / (m.x1 - m.x0) * img.width, sy = (m.n1 - N1) / (m.n1 - m.n0) * img.height;
    const sw = (X1 - X0) / (m.x1 - m.x0) * img.width, sh = (N1 - N0) / (m.n1 - m.n0) * img.height;
    g.drawImage(img, sx, sy, sw, sh, 0, 0, NX, NY);
    const d = g.getImageData(0, 0, NX, NY).data;
    for (let k = 0; k < NX * NY; k++) {
      const r = d[4 * k] / 255, gg = d[4 * k + 1] / 255, b = d[4 * k + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
      LAND[k] = (b - r > 0.07 && b - gg > 0.02) ? 1 : (mx - mn < 0.07 && mx > 0.42) ? 2 : 0;
    }
    onLand.forEach(f => f());
  } catch (e) { console.warn('Bodenarten', e); }
}
terrU.tMain.value = texLoader.load('../luftraum/zh-aerial.webp', t => { texDone(t); readLand(t.image); }, undefined, () => fail('The aerial image could not be loaded. Please reload the page.'));
terrU.tApt.value = texLoader.load('../luftraum/zh-airport.webp', texDone, undefined, () => { if (--texLeft === 0) $('#load').classList.add('done'); });

/* ---------- Linien mit fester Breite in Pixeln ---------- */
const PX = { k: 0.001 }; // Welt-Einheiten pro Bildschirmpixel in 1 Einheit Abstand
const LINE_VS = 'attribute vec3 aN; attribute float aL; attribute vec4 aCol; uniform float uPx; uniform float uW; varying vec4 vCol; varying float vL; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(cameraPosition - w.xyz); w.xyz += normalize(mat3(modelMatrix) * aN) * (uW * 0.5 * uPx * d); vCol = aCol; vL = aL; gl_Position = projectionMatrix * viewMatrix * w; }';
const LINE_FS = 'varying vec4 vCol; varying float vL; void main(){ if (vL >= 0.0 && fract(vL) > 0.55) discard; gl_FragColor = vCol; }';
const lineMats = [];
function lineMat(w, o) { const m = new T.ShaderMaterial(Object.assign({ uniforms: { uPx: { value: PX.k }, uW: { value: w } }, vertexShader: LINE_VS, fragmentShader: LINE_FS, transparent: true, depthWrite: false }, o)); lineMats.push(m); return m; }
const SIDES = 6, RING6 = [...Array(SIDES)].map((_, k) => [Math.cos(k / SIDES * 2 * Math.PI), Math.sin(k / SIDES * 2 * Math.PI)]);
const _t = new T.Vector3(), _n1 = new T.Vector3(), _n2 = new T.Vector3(), _h = new T.Vector3(), _col = new T.Color();
// lines: [{ p: [Vector3 …], c: Farbe, a: Deckkraft, a1: Deckkraft am Ende (sonst wie a), dash: Anzahl Striche (0 = durchgezogen), closed }]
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
function tubes(w, o) { const m = new T.Mesh(new T.BufferGeometry(), lineMat(w, o)); m.frustumCulled = false; return m; }
const P3 = (x, n, h) => new T.Vector3(x, Y(h), -n);
// Gerade (im Bild) von a nach b, fein unterteilt: die Breite wird an jedem Punkt aus dem Abstand zur Kamera gerechnet
const seg = (a, b, n) => [...Array((n || 30) + 1)].map((_, k) => a.clone().lerp(b, k / (n || 30)));

/* ---------- Leuchtpunkte ---------- */
function dotMat(px) {
  return new T.ShaderMaterial({ uniforms: { uS: { value: px * Math.min(2, devicePixelRatio || 1) } }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: 'attribute vec3 color; uniform float uS; varying vec3 vC; void main(){ vC = color; gl_PointSize = uS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vC; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q); if (r > 0.5) discard; float core = smoothstep(0.5, 0.18, r); gl_FragColor = vec4(mix(vC, vec3(1.0), smoothstep(0.3, 0.0, r) * 0.75), core); }' });
}

/* ---------- Hell und dunkel ---------- */
const THEME = {
  light: { top: '#3d74c8', hor: '#d6e2ee', bot: '#c2d1e1', sunC: '#fff3d6', glow: '#0a0806', fog: '#d3dfec', skyC: '#a9c9ec', cTop: '#ffffff', cMid: '#aab6c8', cBot: '#5a6474', cSun: '#fff0d4', fogD: 0.0016, beam: '#0aa36b', beamA: 0.42 },
  dark: { top: '#040a1a', hor: '#2a3150', bot: '#141a2e', sunC: '#ffb27a', glow: '#7a3a1c', fog: '#232a45', skyC: '#33406a', cTop: '#8a95b3', cMid: '#3e4763', cBot: '#171c2b', cSun: '#ffb98f', fogD: 0.002, beam: '#3cff9a', beamA: 0.34 },
};
let TH = THEME.light;
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
