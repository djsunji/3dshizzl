// Bühne: Renderer, Kamera, Erde, echte Sterne, Linien mit fester Breite, Beschriftungen. Linien und Beschriftungen nach zeit/ und polar-grid/.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setClearColor(0x000000, 0); renderer.localClippingEnabled = true;
const SC = { globe: new T.Scene(), sky: new T.Scene(), deck: new T.Scene(), sheet: new T.Scene(), sr: new T.Scene() }, scene = SC.globe, camera = new T.PerspectiveCamera(34, 1, 0.002, 3400);
// OrbitControls lesen camera.up nur beim Erzeugen: wechselt «oben», werden sie neu gebaut
let controls = null, tw = null;
function makeControls() {
  const old = controls; controls = new T.OrbitControls(camera, cv);
  controls.enableDamping = true; controls.dampingFactor = 0.09; controls.rotateSpeed = 0.5; controls.zoomSpeed = 0.9; controls.minDistance = 0.25; controls.maxDistance = 160;
  if (old) { controls.target.copy(old.target); old.dispose(); }
  controls.addEventListener('start', () => { tw = null; });
}
makeControls();
const hemiL = new T.HemisphereLight(0xe8f0ff, 0x6a7688, 0.95), sunL = new T.DirectionalLight(0xffffff, 1.2); scene.add(hemiL, sunL); sunL.position.set(-3, 5, 4);

/* ---------- Erde ---------- */
// uDay 0: gleichmässig im Mondlicht, 1: Tag und Nacht nach dem Sonnenstand
const eU = { tDay: { value: null }, tNight: { value: null }, tWater: { value: null }, uReady: { value: 0 }, uDay: { value: 0 }, uSun: { value: V(1, 0, 0) } };
const EARTH_FS = `uniform sampler2D tDay; uniform sampler2D tNight; uniform sampler2D tWater; uniform vec3 uSun; uniform float uReady; uniform float uDay;
varying vec3 vN; const float PI = 3.14159265;
void main(){
  vec3 N = normalize(vN); float la = asin(clamp(N.y, -1.0, 1.0)), lo = atan(-N.z, N.x);
  vec2 uc = vec2(fract(lo / (2.0 * PI) + 0.5), clamp(la / PI + 0.5, 0.012, 0.992)); vec3 W = normalize(cameraPosition - N * ${RE.toFixed(3)});
  float px = 0.5 * (length(dFdx(vN)) + length(dFdy(vN))), lod = log2(max(px / 0.001534, 1.0));
  vec3 dc = mix(vec3(0.10, 0.22, 0.42), textureLod(tDay, uc, lod).rgb, uReady); float w = textureLod(tWater, uc, max(lod - 2.0, 0.0)).r * uReady;
  float sa = dot(N, normalize(uSun)), day = smoothstep(-0.10, 0.12, sa); vec3 nc = textureLod(tNight, uc, max(lod - 1.0, 0.0)).rgb * uReady; float city = smoothstep(0.28, 0.75, dot(nc, vec3(0.45, 0.45, 0.1)));
  vec3 moon = dc * vec3(0.86, 0.95, 1.12) + vec3(1.0, 0.74, 0.38) * city * 0.45, dn = mix(dc * vec3(0.32, 0.37, 0.52) + vec3(1.0, 0.74, 0.38) * city * 0.7, dc * (0.95 + 0.75 * sqrt(max(sa, 0.0))), day);
  vec3 col = mix(moon, dn, uDay); float fr = pow(1.0 - max(dot(N, W), 0.0), 2.4); col = mix(col, vec3(0.42, 0.66, 1.0), fr * 0.4 * mix(0.75, 0.25 + 0.75 * day, uDay));
  gl_FragColor = vec4(col, 1.0);
}`;
const earth = new T.Mesh(new T.SphereGeometry(RE, 256, 150), new T.ShaderMaterial({ uniforms: eU, extensions: { derivatives: true }, vertexShader: 'varying vec3 vN; void main(){ vN = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: EARTH_FS })); scene.add(earth);
let toLoad = 3; const loaded = () => { if (--toLoad <= 0) $('#load').classList.add('done'); };
const texL = new T.TextureLoader();
eU.tDay.value = texL.load('../navigationsglobus/earth.webp', tx => { tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); tx.wrapS = T.RepeatWrapping; eU.uReady.value = 1; loaded(); }, undefined, loaded);
eU.tNight.value = texL.load('../gnss/earth-night.webp', loaded, undefined, loaded);
eU.tWater.value = texL.load('../gnss/earth-water.webp', loaded, undefined, loaded);
const mkHalo = (r, U) => new T.Mesh(new T.SphereGeometry(r * 1.06, 96, 48), new T.ShaderMaterial({ uniforms: { uSun: U, uDay: eU.uDay }, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * position); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 uSun; uniform float uDay; varying vec3 vN; varying vec3 vV; void main(){ float d = -dot(normalize(vN), normalize(vV)); float a = pow(smoothstep(0.0, 0.45, d), 2.2); float lit = mix(0.6, smoothstep(-0.4, 0.4, dot(normalize(vN), normalize(uSun))), uDay); gl_FragColor = vec4(vec3(0.32, 0.58, 1.0), a * (0.12 + 0.95 * lit)); }' }));
const halo = mkHalo(RE, eU.uSun); scene.add(halo);
/* ---------- Sterne: die echten, nach Helligkeit und Farbe ---------- */
// r: Radius der Kugel, k: Grösse der Punkte, clip: unter dem Horizont (y < 0 im Raum) weglassen
const bvC = b => b < 0 ? [0.70, 0.80, 1] : b < 0.35 ? [0.86, 0.91, 1] : b < 0.7 ? [1, 0.98, 0.93] : b < 1.2 ? [1, 0.88, 0.70] : [1, 0.74, 0.50];
function mkStars(r, k, clip) {
  const n = STERNE.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), z = new Float32Array(n);
  STERNE.forEach((s, i) => { const v = vOf([s[1], s[0]]), m = clamp((4.8 - s[2]) / 6, 0, 1), b = 0.45 + 0.55 * Math.pow(m, 0.6); p.set(v.map(x => x * r), i * 3); c.set(bvC(s[3]).map(x => x * b), i * 3); z[i] = (2 + 13 * Math.pow(m, 1.45)) * k; });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aC', new T.BufferAttribute(c, 3)); g.setAttribute('aS', new T.BufferAttribute(z, 1));
  const pts = new T.Points(g, new T.ShaderMaterial({ uniforms: { uD: { value: Math.min(2, devicePixelRatio || 1) }, uMin: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: 'attribute vec3 aC; attribute float aS; uniform float uD, uMin; varying vec3 vC; void main(){ vC = aC; vec4 w = modelMatrix * vec4(position, 1.0); gl_PointSize = aS * uD; gl_Position = projectionMatrix * viewMatrix * w; ' + (clip ? 'if (w.y < uMin) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);' : '') + ' }',
    fragmentShader: 'varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(vC * (pow(1.0 - r, 2.0) * 0.5 + smoothstep(0.55, 0.15, r)), 1.0); }' }));
  pts.frustumCulled = false; pts.renderOrder = -9; return pts;
}
const stars = mkStars(1500, 1, false); scene.add(stars);
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.09, 'rgba(255,250,230,1)'); r.addColorStop(0.14, 'rgba(255,225,150,0.55)'); r.addColorStop(0.4, 'rgba(255,200,110,0.14)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c); })();
const mkGlow = s => { const o = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); o.scale.setScalar(s); return o; };
/* ---------- Linien mit fester Breite in Pixeln ---------- */
const RES = { value: new T.Vector2(1, 1) };
// lines: [{ p: [Vector3], c, w, dash? (Strichlänge in Einheiten) }]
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
  m.frustumCulled = false; m.renderOrder = o.order || 6; m.U = U; if (o.over) m.material.depthTest = false; (o.to || scene).add(m); return m;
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
    const p = S.labels && (o.sc || 'globe') === sceneOf(S.view) && o.show() ? o.get() : null; let on = !!p && (sceneOf(S.view) !== 'globe' || o.free || !behindEarth(p));
    if (on) { v3.copy(p).project(camera); on = v3.z <= 1 && Math.abs(v3.x) <= 1.02 && Math.abs(v3.y) <= 1.02; }
    if (!on) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.x = (v3.x + 1) / 2 * w; o.y = (1 - v3.y) / 2 * h; o.d.style.left = o.x.toFixed(1) + 'px'; o.d.style.top = o.y.toFixed(1) + 'px';
  }
  const kept = [], sr = stage.getBoundingClientRect(), obs = PANELS.concat($$('.ar-fk')).filter(e => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0);
  for (const o of LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr)) {
    let r = o.d.getBoundingClientRect(); const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    if (dx) { if (o.edge === false) { o.d.style.visibility = 'hidden'; continue; } o.d.style.left = (o.x + dx).toFixed(1) + 'px'; r = o.d.getBoundingClientRect(); }
    if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}
const FONT = 'Inter, "Segoe UI", system-ui, sans-serif';

/* ---------- Linien, die sich mit dem Zustand ändern ---------- */
// Neu gebaut nur, wenn sich der Schlüssel ändert. Schlüssel '' = nichts zeichnen
const DY = {};
function dyn(id, to, key, make, o) { const d = DY[id] || (DY[id] = { k: null, m: null }); if (d.k !== key) { d.k = key; d.m = dropLine(d.m); const L = key ? make() : null; if (L && L.length) d.m = lineMesh(L, Object.assign({ to }, o)); } return d.m; }
const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = 'rgba(4,10,22,.75)'; g.beginPath(); g.arc(32, 32, 27, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 19, 0, TAU); g.fill(); return new T.CanvasTexture(c); })();
// Punkt mit fester Grösse in Pixeln
function mkDot(to, c, px) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0], 3)); const m = new T.Points(g, new T.PointsMaterial({ size: (px || 15) * renderer.getPixelRatio(), sizeAttenuation: false, map: dotTex, color: c, transparent: true, depthWrite: false })); m.renderOrder = 8; m.frustumCulled = false; to.add(m); return m; }
const arcG = (a, b, h, n) => Array.from({ length: (n || 48) + 1 }, (_, i) => ballOf(slerp(a, b, i / (n || 48)), h));
// Umgebung für die Spiegelungen im Lack: heller Himmel oben, dunkler Boden unten
let acEnv = null;
function envTex() {
  if (acEnv) return acEnv; const es = new T.Scene(), g = new T.SphereGeometry(10, 32, 16), c = [], top = new T.Color('#b9cdec'), mid = new T.Color('#7f96b6'), bot = new T.Color('#3a4658'), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, k = y > 0 ? top.clone().lerp(mid, 1 - y) : mid.clone().lerp(bot, Math.min(1, -y * 1.6)); c.push(k.r, k.g, k.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }))); const pm = new T.PMREMGenerator(renderer); acEnv = pm.fromScene(es, 0.04).texture; pm.dispose(); return acEnv;
}
// Nachthimmel hinter einem Flugzeug: dip = Kimmtiefe des Horizonts in Grad, day 0 … 1
function mkSky(r, dip, sea) {
  const m = new T.Mesh(new T.SphereGeometry(r, 64, 48), new T.ShaderMaterial({ uniforms: { uDip: { value: dip }, uSea: { value: new T.Color(sea || '#0a1a30') }, uLim: { value: 1 } }, side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uDip; uniform vec3 uSea; uniform float uLim; varying vec3 vD; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ float e = degrees(asin(normalize(vD).y)) + uDip; vec3 up = mix(vec3(0.012, 0.022, 0.055), vec3(0.09, 0.17, 0.32), exp(-max(e, 0.0) / 9.0) * uLim); up += vec3(0.25, 0.45, 0.75) * exp(-max(e, 0.0) / 1.6) * 0.45 * uLim;
  vec3 dn = mix(uSea * 1.9, uSea * 0.75, smoothstep(0.0, 28.0, -e)); gl_FragColor = vec4(mix(dn, up, smoothstep(-0.25, 0.15, e)) + (h(gl_FragCoord.xy) - 0.5) / 190.0, 1.0); }` }));
  m.renderOrder = -10; m.frustumCulled = false; return m;
}
