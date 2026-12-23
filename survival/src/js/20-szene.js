// Bühne: Renderer, Kamera, Himmel, Sonne und Mond nach Uhrzeit, Werkstoffe, Linien mit fester Breite, Beschriftungen, hell und dunkel.
// Aufbau wie helikopter-leistung/src/js/20-szene.js; neu: der Sonnenstand folgt der Uhrzeit und dem Ort, Dämmerung und Nacht gehen fliessend ineinander über.
// Himmel, Meer, Linien und Wolken schreiben fertige Bildschirmfarben, Standardmaterialien rechnen linear (Farben mit lin()).
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.86; renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(38, 1, 0.3, 40000); camera.position.set(-20, 14, 30);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 1600; controls.minDistance = 1.2; controls.maxPolarAngle = PI * 0.496; controls.zoomSpeed = 1.1;
const SUN = V(-0.42, 0.62, 0.55).normalize();
const lin = c => new T.Color(c).convertSRGBToLinear();
const hemiL = new T.HemisphereLight(0xd6e6fb, 0x7d8468, 0.5); scene.add(hemiL);
const keyL = new T.DirectionalLight(0xfff0d8, 1.5); scene.add(keyL, keyL.target);
keyL.castShadow = true; keyL.shadow.mapSize.set(COARSE ? 1024 : 2048, COARSE ? 1024 : 2048); keyL.shadow.bias = -0.0006; keyL.shadow.normalBias = 0.04;
function sunAt(p, r) {
  const c = keyL.shadow.camera, q = r / 512; keyL.target.position.set(Math.round(p.x / q) * q, p.y, Math.round(p.z / q) * q); keyL.position.copy(keyL.target.position).addScaledVector(SUN, 400);
  if (Math.abs(c.right - r) > r * 0.05) { c.left = c.bottom = -r; c.right = c.top = r; c.near = 50; c.far = 900; c.updateProjectionMatrix(); }
}
const fireL = new T.PointLight(0xff8a3a, 0, 26, 1.8); scene.add(fireL);

/* ---------- Himmel ---------- */
const skyU = { uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uBot: { value: new T.Color() }, uSun: { value: SUN }, uGlow: { value: new T.Color() }, uStar: { value: 0 }, uDisc: { value: 1 }, uVeil: { value: 0.4 } };
const sky = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD;\nvoid main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uTop, uHor, uBot, uSun, uGlow; uniform float uStar, uDisc, uVeil; varying vec3 vD;
float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec3 o = vec3(0.0, 1.0, 0.5); return mix(mix(hash(vec3(i, 0.0) + o.xxz), hash(vec3(i + o.yx, 0.0) + o.xxz), f.x), mix(hash(vec3(i + o.xy, 0.0) + o.xxz), hash(vec3(i + 1.0, 0.0) + o.xxz), f.x), f.y); }
void main(){
  vec3 d = normalize(vD); float h = d.y, s = max(dot(d, uSun), 0.0);
  vec3 c = h > 0.0 ? mix(uHor, uTop, pow(clamp(h, 0.0, 1.0), 0.5)) : mix(uHor, uBot, smoothstep(0.0, 0.2, -h));
  float az = max(dot(normalize(vec2(d.x, d.z) + 1e-5), normalize(uSun.xz + 1e-5)), 0.0);
  c = mix(c, uGlow, 0.75 * pow(az, 3.0) * exp(-abs(h) * 7.0) * step(-0.2, h));
  if (uStar > 0.02 && h > 0.02) { vec3 q = d * 260.0; float r = hash(floor(q)); vec3 f = fract(q) - 0.5; c += vec3(0.8, 0.86, 1.0) * uStar * step(0.9965, r) * smoothstep(0.42, 0.05, length(f)) * (0.35 + 0.65 * hash(floor(q) + 7.0)) * smoothstep(0.02, 0.2, h); }
  c += vec3(1.0, 0.95, 0.85) * (smoothstep(0.99935, 0.9997, s) * 1.1 * uDisc + (pow(s, 30.0) * 0.22 + pow(s, 5.0) * 0.05) * uDisc) * smoothstep(-0.02, 0.02, h);
  if (h > 0.0 && uVeil > 0.0) { vec2 q = d.xz / (h + 0.13); float ci = ns(q * vec2(0.7, 2.3) + ns(q * 1.4) * 1.3) * 0.5 + ns(q * vec2(1.9, 6.1) + 7.0) * 0.3 + ns(q * vec2(4.0, 14.0)) * 0.2;
    c = mix(c, mix(uHor, vec3(1.0), 0.55 * uDisc), uVeil * smoothstep(0.5, 0.85, ci) * smoothstep(0.03, 0.22, h) * (1.0 - 0.8 * uStar)); }
  gl_FragColor = vec4(c, 1.0);
}` }));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
scene.fog = new T.FogExp2('#c6d6e6', 0.0002);

/* ---------- Licht nach Uhrzeit ---------- */
// Farben je Ort: Tag [oben, Horizont, unten], Nebel, Bodenlicht
const LUFT = {
  desert: { top: '#3d7fc4', hor: '#dcd9c6', bot: '#b99a6c', fog: 0.00022, gnd: '#b8935f', veil: 0.12, sun: '#fff0d6', k: 1.75 },
  arctic: { top: '#5e95cf', hor: '#dbe7f2', bot: '#c9d8e6', fog: 0.00016, gnd: '#b9cbe0', veil: 0.55, sun: '#ffd9ac', k: 1.45 },
  sea: { top: '#4c82b8', hor: '#c3d2de', bot: '#33576d', fog: 0.00022, gnd: '#42606e', veil: 0.75, sun: '#fff2de', k: 1.35 },
  jungle: { top: '#4a8ac8', hor: '#d3e0e0', bot: '#5a7a4c', fog: 0.00125, gnd: '#4c6034', veil: 0.35, sun: '#fff1d4', k: 1.6 },
};
const _a = new T.Color(), _b = new T.Color();
const mixC = (out, a, b, u) => out.copy(_a.set(a)).lerp(_b.set(b), u);
const LI = { day: 1, el: 40, key: '' };
const themeHooks = [];
let envRT = null; const pmrem = new T.PMREMGenerator(renderer), envScene = new T.Scene(); envScene.add(new T.Mesh(sky.geometry, sky.material));
function buildEnv() { const old = envRT, v = skyU.uDisc.value; skyU.uDisc.value = v * 0.4; envRT = pmrem.fromScene(envScene, 0.035, 0.1, 100); skyU.uDisc.value = v; scene.environment = envRT.texture; if (old) old.dispose(); }
function licht(force) {
  const p = PLACES[S.place], L = LUFT[S.place], h = ((S.hour % 24) + 24) % 24, el = sunEl(p, h), d = sstep(-7, 7, el), tw = clamp(1 - Math.abs(el - 1) / 11, 0, 1) * (S.place === 'arctic' ? 0.45 : 1), key = S.place + Math.round(h * 40);
  if (!force && key === LI.key) return; LI.key = key; LI.day = d; LI.el = el; S.night = d < 0.35;
  // Weg der Sonne: Aufgang rechts hinten, Mittag hoch über der Kamera, Untergang links; nachts steht dort der Mond
  const u = el > -4 ? clamp((h - p.rise) / (p.set - p.rise), -0.05, 1.05) : 0.32, e = (el > -4 ? Math.max(el, 2.2) : 38) * DEG, az = lerp(-62, 242, u) * DEG;
  SUN.set(Math.cos(az) * Math.cos(e), Math.sin(e), Math.sin(az) * Math.cos(e) + 0.02).normalize();
  mixC(skyU.uTop.value, '#050a18', L.top, d); mixC(skyU.uHor.value, '#17233d', L.hor, d); mixC(skyU.uBot.value, '#0d1526', L.bot, d); skyU.uGlow.value.copy(skyU.uHor.value).lerp(_a.set('#f5a35c'), tw * 0.85); skyU.uStar.value = 1 - sstep(-9, 0, el); skyU.uDisc.value = el > -3 ? sstep(-3, 2, el) : 0.35; skyU.uVeil.value = L.veil;
  scene.fog.color.copy(skyU.uHor.value); scene.fog.density = L.fog * (S.place === 'arctic' && S.wind > 45 ? 14 : 1);
  keyL.intensity = lerp(0.34, L.k, sstep(-4, 12, el)) * (el < -4 || el > 0 ? 1 : 0.5); keyL.color.copy(lin(el < -4 ? '#9fb8f2' : L.sun)).lerp(lin('#ff9a4a'), tw * 0.6);
  hemiL.intensity = lerp(0.16, S.place === 'arctic' ? 0.42 : 0.55, d); hemiL.color.copy(lin('#8fa6d8')).lerp(lin('#d6e6fb'), d); hemiL.groundColor.copy(lin('#1a2233')).lerp(lin(L.gnd), d);
  const ek = Math.round(d * 5) + S.place; if (force || ek !== LI.ek) { LI.ek = ek; try { buildEnv(); } catch (q) { console.warn('env', q); } }
  themeHooks.forEach(f => f(d)); dirty = true;
}

/* ---------- Werkstoffe ---------- */
const C = { blue: '#1d6fe0', green: '#16a34a', orange: '#e8590c', mag: '#d6246e', amber: '#f2a516', red: '#e0364b', violet: '#7c3aed', ink: '#0e1b2c', grey: '#8796ab' };
const mStd = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.85, metalness: 0, envMapIntensity: 0.4 }, o));
function mesh(geo, mat, parent, pos, rot) { const m = new T.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (parent) parent.add(m); return m; }
function group(parent, pos) { const g = new T.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; }
const FONT = '"Inter", system-ui, sans-serif';
function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.anisotropy = 8; t.encoding = T.sRGBEncoding; return { c, g: c.getContext('2d'), t }; }
// Ein Ast je Ort: nur der gewählte ist sichtbar
const ORT = { desert: group(scene), arctic: group(scene), sea: group(scene), jungle: group(scene) };

/* ---------- Linien mit fester Breite in Pixeln ---------- */
const PX = { k: 0.001 };
const LINE_VS = 'attribute vec3 aN; attribute float aL; attribute vec4 aCol; uniform float uPx; uniform float uW; varying vec4 vCol; varying float vL; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(cameraPosition - w.xyz); w.xyz += normalize(mat3(modelMatrix) * aN) * (uW * 0.5 * uPx * d); vCol = aCol; vL = aL; gl_Position = projectionMatrix * viewMatrix * w; }';
const LINE_FS = 'varying vec4 vCol; varying float vL; void main(){ if (vL >= 0.0 && fract(vL) > 0.55) discard; gl_FragColor = vCol; }';
const lineMats = [];
function lineMat(w, o) { const m = new T.ShaderMaterial(Object.assign({ uniforms: { uPx: { value: PX.k }, uW: { value: w } }, vertexShader: LINE_VS, fragmentShader: LINE_FS, transparent: true, depthWrite: false }, o)); lineMats.push(m); return m; }
const SIDES = 6, RING6 = [...Array(SIDES)].map((_, k) => [Math.cos(k / SIDES * TAU), Math.sin(k / SIDES * TAU)]);
const _t = V(0, 0, 0), _n1 = V(0, 0, 0), _n2 = V(0, 0, 0), _h = V(0, 0, 0), _col = new T.Color();
// lines: [{ p: [Vector3 …], c: Farbe, a: Deckkraft, dash: Anzahl Striche (0 = durchgezogen), closed }]
function tubeGeo(lines, geo) {
  const pos = [], nor = [], al = [], col = [], idx = []; let v = 0;
  for (const l of lines) {
    const P = l.closed ? [...l.p, l.p[0]] : l.p, n = P.length; if (n < 2) continue;
    let tot = 0; const cum = [0]; for (let i = 1; i < n; i++) { tot += P[i].distanceTo(P[i - 1]); cum.push(tot); }
    _col.set(l.c); const a = l.a === undefined ? 1 : l.a, base = v;
    for (let i = 0; i < n; i++) {
      if (l.closed && (i === 0 || i === n - 1)) _t.subVectors(P[1], P[n - 2]); else _t.subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]);
      _t.normalize();
      if (i === 0) { _h.set(0, 1, 0); if (Math.abs(_t.dot(_h)) > 0.9) _h.set(1, 0, 0); _n1.crossVectors(_t, _h).normalize(); } else _n1.addScaledVector(_t, -_n1.dot(_t)).normalize();
      _n2.crossVectors(_t, _n1);
      for (let k = 0; k < SIDES; k++) { const c = RING6[k][0], s = RING6[k][1]; pos.push(P[i].x, P[i].y, P[i].z); nor.push(_n1.x * c + _n2.x * s, _n1.y * c + _n2.y * s, _n1.z * c + _n2.z * s); al.push(l.dash ? cum[i] / (tot || 1) * l.dash : -1); col.push(_col.r, _col.g, _col.b, a); v++; }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < SIDES; k++) { const a0 = base + i * SIDES + k, a1 = base + i * SIDES + (k + 1) % SIDES; idx.push(a0, a0 + SIDES, a1, a1, a0 + SIDES, a1 + SIDES); }
  }
  if (geo) geo.dispose(); else geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('aN', new T.Float32BufferAttribute(nor, 3)); geo.setAttribute('aL', new T.Float32BufferAttribute(al, 1)); geo.setAttribute('aCol', new T.Float32BufferAttribute(col, 4)); geo.setIndex(idx); return geo;
}
function tubes(w, o) { const m = new T.Mesh(new T.BufferGeometry(), lineMat(w, o)); m.frustumCulled = false; m.raycast = () => {}; return m; }
const seg = (a, b, n) => [...Array((n || 30) + 1)].map((_, k) => a.clone().lerp(b, k / (n || 30)));
const kreis = (x, z, r, y, n) => [...Array(n || 48)].map((_, k) => V(x + Math.cos(k / (n || 48) * TAU) * r, y || 0, z + Math.sin(k / (n || 48) * TAU) * r));

/* ---------- Beschriftungen im Bild ---------- */
const LB = [], labelsEl = $('#labels');
function label(txt, small, c, get, show, pr) {
  const d = document.createElement('div'); d.className = 'lbl tag'; d.style.setProperty('--c', c || '#8c9cab');
  const o = { d, get, show: show || (() => true), pr: pr || 5, txt }; labelsEl.appendChild(d); LB.push(o); setLabel(o, txt, small); return o;
}
function setLabel(o, txt, small) { const h = txt + (small ? `<br><small>${small}</small>` : ''); if (o.html !== h) { o.html = h; o.d.innerHTML = h; } }
const v3 = V(0, 0, 0);
const PANELS = () => ['#hud', '#camSeg', '#timebar', '#call', '#legend', '.ar-fk'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    let ok = S.labels && o.show(); if (ok) { v3.copy(o.get()).project(camera); ok = v3.z < 1 && Math.abs(v3.x) < 1.02 && Math.abs(v3.y) < 1.02; }
    o.on = ok; o.d.style.visibility = ok ? 'visible' : 'hidden'; if (!ok) continue;
    o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const kept = [], sr = stage.getBoundingClientRect(), obs = PANELS().filter(e => getComputedStyle(e).display !== 'none' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  for (const o of LB.filter(o => o.on).sort((a, b) => a.pr - b.pr)) {
    let r = o.d.getBoundingClientRect(); const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0, dy = r.top < sr.top + 2 ? sr.top + 2 - r.top : 0;
    if (dx || dy) { o.d.style.left = (parseFloat(o.d.style.left) + dx).toFixed(1) + 'px'; o.d.style.top = (parseFloat(o.d.style.top) + dy).toFixed(1) + 'px'; r = { left: r.left + dx, right: r.right + dx, top: r.top + dy, bottom: r.bottom + dy }; }
    if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}

/* ---------- Hell und dunkel: nur Menü und Diagramme, Tag und Nacht im Bild hängen an der Uhrzeit ---------- */
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
const THEME = { light: { ink: '#0e1b2c', muted: '#5a6b80', bg: '#f3f7fc', grid: '#dce5f0' }, dark: { ink: '#eaf1fb', muted: '#8fa0bc', bg: '#091327', grid: '#22355a' } };
let TH = THEME.light;
function applyTheme() { TH = THEME[isDark() ? 'dark' : 'light']; licht(true); dirty = true; }
