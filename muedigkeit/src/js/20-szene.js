// Bühne: Renderer, Kamera, Licht, Erde mit Wolken und Atmosphäre, Sterne, Linien mit fester Breite in Pixeln,
// Flächen auf der Kugel, Beschriftungen, hell und dunkel. Erde, Atmosphäre und Linien wie im GNSS-Modell.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.setClearColor(0x000000, 0); // der Hintergrund von #stage (CSS) scheint durch
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(34, 1, 0.002, 3000);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.09; controls.rotateSpeed = 0.5; controls.zoomSpeed = 0.9; controls.minDistance = 0.03; controls.maxDistance = 60;

/* ---------- Licht: Sonne nach der Weltzeit (setSun in 40-globus.js) ---------- */
const sunDir = posOf([-21, -10], 0).normalize();
const amb = new T.HemisphereLight(0xe8f0ff, 0x46546a, 0.95); scene.add(amb);
const sunL = new T.DirectionalLight(0xffffff, 1.25); sunL.position.copy(sunDir).multiplyScalar(50); scene.add(sunL);

/* ---------- Erde ---------- */
// Satellitenbild (NASA Blue Marble, aus dem Navigationsglobus), Sonnenglanz auf dem Wasser (Maske aus dem GNSS-Modell), Saum der Atmosphäre
const earthU = { tDay: { value: null }, tWater: { value: null }, uSun: { value: sunDir }, uReady: { value: 0 }, uWater: { value: 0 }, uDim: { value: 0 }, uZones: { value: 1 }, uZA: { value: 0 }, uZB: { value: 0 } };
const earthMat = new T.ShaderMaterial({ uniforms: earthU, extensions: { derivatives: true },
  vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tDay; uniform sampler2D tWater; uniform vec3 uSun; uniform float uReady; uniform float uWater; uniform float uDim; uniform float uZones; uniform float uZA; uniform float uZB;
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), L = normalize(uSun);
  float ndl = dot(N, L);
  vec3 dc = mix(vec3(0.10, 0.22, 0.42), texture2D(tDay, vUv).rgb, uReady);
  // Tag und Nacht: weiche Dämmerung, Nachtseite tiefblau
  float day = smoothstep(-0.10, 0.18, ndl);
  vec3 col = mix(dc * vec3(0.10, 0.13, 0.24) + vec3(0.006, 0.012, 0.035), dc * (0.42 + 0.75 * max(ndl, 0.0)), day);
  col += vec3(0.55, 0.28, 0.10) * (1.0 - abs(ndl * 6.0 - 0.3)) * 0.10 * step(abs(ndl * 6.0 - 0.3), 1.0);
  float w = texture2D(tWater, vUv).r * uWater;
  vec3 H = normalize(L + V);
  col += vec3(1.0, 0.95, 0.85) * (pow(max(dot(N, H), 0.0), 160.0) * 0.32 + pow(max(dot(N, H), 0.0), 18.0) * 0.05) * w * day;
  // Zeitzonen (15° je Zone): Streifen, Grenzlinien, die überflogenen Zonen gelb
  if (uZones > 0.0) {
    float lon = vUv.x * 360.0 - 180.0, z = floor((lon + 7.5) / 15.0), f = fract((lon + 7.5) / 15.0);
    float fw = fwidth((lon + 7.5) / 15.0) * 1.2;
    float edge = 1.0 - smoothstep(0.0, fw, min(f, 1.0 - f));
    float odd = mod(z, 2.0);
    float hit = step(min(uZA, uZB) - 0.5, z) * step(z, max(uZA, uZB) + 0.5) * step(0.5, abs(uZB - uZA) + 0.6);
    col = mix(col, col * (odd > 0.5 ? 0.86 : 1.0), 0.6 * uZones);
    col = mix(col, mix(col, vec3(1.0, 0.82, 0.25), 0.07 + 0.05 * day), hit * uZones);
    col = mix(col, hit > 0.5 ? vec3(1.0, 0.86, 0.3) : vec3(0.8, 0.88, 1.0), edge * (hit > 0.5 ? 0.75 : 0.25) * uZones);
  }
  float fr = pow(1.0 - max(dot(N, V), 0.0), 2.4);
  col = mix(col, vec3(0.42, 0.66, 1.0), fr * 0.55 * (0.25 + 0.75 * day));
  col = mix(col, col * vec3(0.55, 0.62, 0.78), uDim);
  gl_FragColor = vec4(col, 1.0);
}` });
const earth = new T.Mesh(new T.SphereGeometry(RE, 256, 128), earthMat); scene.add(earth);
let toLoad = 2;
const loaded = () => { if (--toLoad <= 0) $('#load').classList.add('done'); dirty = true; };
const texL = new T.TextureLoader(), aniso = tx => { tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return tx; };
earthU.tDay.value = texL.load('../navigationsglobus/earth.webp', tx => { aniso(tx); earthU.uReady.value = 1; loaded(); }, undefined, () => loaded());
earthU.tWater.value = texL.load('../gnss/earth-water.webp', () => { earthU.uWater.value = 1; loaded(); }, undefined, () => loaded());

// Wolken: dünne Schicht aus Rauschen, über dem Meer etwas dichter; ziehen langsam mit dem Wind
const cloudU = { uSun: { value: sunDir }, uT: { value: 0 }, uA: { value: 0.55 }, uWind: { value: V(0, 0, 0) } };
const clouds = new T.Mesh(new T.SphereGeometry(RE * 1.0022, 192, 96), new T.ShaderMaterial({ uniforms: cloudU, transparent: true, depthWrite: false,
  vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP = normalize(position); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 uSun; uniform float uT; uniform float uA; uniform vec3 uWind; varying vec3 vP; varying vec3 vN; varying vec3 vW;
float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h3(i + vec3(0.0, 1.0, 0.0)), h3(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(h3(i + vec3(0.0, 0.0, 1.0)), h3(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h3(i + vec3(0.0, 1.0, 1.0)), h3(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
float fbm(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * n3(p); p = p * 2.07 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }
void main(){
  vec3 p = vP + uWind * uT;
  float lat = abs(vP.y);
  float band = 0.45 + 0.25 * smoothstep(0.55, 0.8, lat) - 0.15 * smoothstep(0.2, 0.45, 1.0 - lat);
  float n = fbm(p * 7.0) * 0.72 + fbm(p * 26.0) * 0.28;
  float c = smoothstep(band, band + 0.2, n);
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
  float lit = 0.05 + 1.0 * smoothstep(-0.12, 0.35, dot(N, normalize(uSun)));
  float edge = smoothstep(0.0, 0.25, dot(N, V));
  gl_FragColor = vec4(vec3(1.0) * lit, c * uA * edge);
}` }));
clouds.renderOrder = 1; scene.add(clouds);

// Atmosphäre: weicher Schein ausserhalb der Erde
const halo = new T.Mesh(new T.SphereGeometry(RE * 1.06, 128, 64), new T.ShaderMaterial({ uniforms: { uSun: { value: sunDir } }, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = normalize(w.xyz); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 uSun; varying vec3 vN; varying vec3 vV; varying vec3 vP;
void main(){ float d = -dot(normalize(vN), normalize(vV)); float a = pow(smoothstep(0.0, 0.45, d), 2.2); float lit = smoothstep(-0.4, 0.4, dot(vP, normalize(uSun)));
  gl_FragColor = vec4(vec3(0.32, 0.58, 1.0) * a * (0.25 + 0.8 * lit), 1.0); }` }));
scene.add(halo);

/* ---------- Weltraum: Sterne ---------- */
const stars = (() => {
  const n = 4200, p = new Float32Array(n * 3), c = new Float32Array(n * 3), z = new Float32Array(n), v = new T.Vector3();
  for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1, a = rnd() * TAU, r = Math.sqrt(1 - u * u); v.set(r * Math.cos(a), u, r * Math.sin(a));
    p.set([v.x * 1500, v.y * 1500, v.z * 1500], i * 3);
    const m = Math.pow(rnd(), 7), t = rnd(), br = 0.28 + 0.72 * Math.min(1, m * 4 + 0.3 * rnd());
    const col = t < 0.16 ? [0.72, 0.8, 1] : t < 0.76 ? [1, 1, 1] : t < 0.92 ? [1, 0.92, 0.78] : [1, 0.78, 0.6];
    c.set(col.map(x => x * br), i * 3); z[i] = 1.2 + m * 3.8;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('aS', new T.BufferAttribute(z, 1));
  const m = new T.ShaderMaterial({ uniforms: { uD: { value: Math.min(2, devicePixelRatio || 1) } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: 'attribute vec3 color; attribute float aS; uniform float uD; varying vec3 vC; void main(){ vC = color; gl_PointSize = aS * uD; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(vC * (smoothstep(1.0, 0.0, r) * 0.55 + smoothstep(0.45, 0.0, r) * 0.6), 1.0); }' });
  const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = -9; return pts;
})();
scene.add(stars);

/* ---------- Linien mit fester Breite in Pixeln ---------- */
// Röhren, deren Radius mit dem Abstand zur Kamera wächst: auf dem Bildschirm immer gleich breit. aL ≥ 0: gestrichelt.
const PX = { k: 0.001 };
const LINE_VS = 'attribute vec3 aN; attribute float aL; attribute vec4 aCol; uniform float uPx; uniform float uW; varying vec4 vCol; varying float vL; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(cameraPosition - w.xyz); w.xyz += normalize(mat3(modelMatrix) * aN) * (uW * 0.5 * uPx * d); vCol = aCol; vL = aL; gl_Position = projectionMatrix * viewMatrix * w; }';
const LINE_FS = 'varying vec4 vCol; varying float vL; void main(){ if (vL >= 0.0 && fract(vL) > 0.55) discard; gl_FragColor = vCol; }';
const lineMats = [];
function lineMat(w, o) { const m = new T.ShaderMaterial(Object.assign({ uniforms: { uPx: { value: PX.k }, uW: { value: w } }, vertexShader: LINE_VS, fragmentShader: LINE_FS, transparent: true, depthWrite: false }, o)); lineMats.push(m); return m; }
const SIDES = 6, RING6 = [...Array(SIDES)].map((_, k) => [Math.cos(k / SIDES * TAU), Math.sin(k / SIDES * TAU)]);
const _t = new T.Vector3(), _n1 = new T.Vector3(), _n2 = new T.Vector3(), _h = new T.Vector3(), _col = new T.Color();
// lines: [{ p: [Vector3 …], c: Farbe, a: Deckkraft, dash: Länge eines Strichs in Einheiten (0 = durchgezogen), closed, fade }]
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
      if (i === 0) { _h.copy(P[0]).normalize(); if (Math.abs(_t.dot(_h)) > 0.9) _h.set(0, 1, 0); _n1.crossVectors(_t, _h).normalize(); }
      else _n1.addScaledVector(_t, -_n1.dot(_t)).normalize();
      _n2.crossVectors(_t, _n1);
      for (let k = 0; k < SIDES; k++) {
        const o = v * 3, c = RING6[k][0], s = RING6[k][1];
        pos[o] = P[i].x; pos[o + 1] = P[i].y; pos[o + 2] = P[i].z;
        nor[o] = _n1.x * c + _n2.x * s; nor[o + 1] = _n1.y * c + _n2.y * s; nor[o + 2] = _n1.z * c + _n2.z * s;
        al[v] = l.dash ? cum[i] / l.dash : -1;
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
function tubes(w, o) { const m = new T.Mesh(new T.BufferGeometry(), lineMat(w, o)); m.frustumCulled = false; m.renderOrder = 5; scene.add(m); return m; }
function setTubes(m, lines) { m.geometry = tubeGeo(lines, m.geometry); dirty = true; }

/* ---------- Kreise und Flächen auf der Kugel ---------- */
// Kleinkreis um ll mit dem Radius d (NM), als Punkte in der Höhe ft
function ringPts(ll, d, ft, n) {
  const f = frameOf(ll), a = d / NM_R, r = RE + altU(ft || 0), out = [];
  for (let k = 0; k < (n || 160); k++) {
    const q = k / (n || 160) * TAU, dir = f.north.clone().multiplyScalar(Math.cos(q)).addScaledVector(f.east, Math.sin(q));
    out.push(f.up.clone().multiplyScalar(Math.cos(a)).addScaledVector(dir, Math.sin(a)).multiplyScalar(r));
  }
  return out;
}
// Linie auf dem Grosskreis von a nach b (Breite/Länge), Höhe ft(u) als Zahl oder Funktion
function gcPts(a, b, ft, n) { const out = []; n = n || 64; for (let i = 0; i <= n; i++) { const u = i / n; out.push(posOf(slerpLL(a, b, u), typeof ft === 'function' ? ft(u) : ft || 0)); } return out; }

/* ---------- Leuchtpunkte ---------- */
function dotMat(px) {
  return new T.ShaderMaterial({ uniforms: { uS: { value: px * Math.min(2, devicePixelRatio || 1) } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec3 color; uniform float uS; varying vec3 vC; void main(){ vC = color; gl_PointSize = uS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vC; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q); if (r > 0.5) discard; float ring = smoothstep(0.5, 0.42, r); float core = smoothstep(0.36, 0.3, r); gl_FragColor = vec4(mix(vec3(0.05, 0.08, 0.14), vC, core), ring); }' });
}

/* ---------- Beschriftungen im Bild ---------- */
const LB = [], labelsEl = $('#labels');
// html, Klasse, get() → Vector3 (Welt), o: { pr (kleiner = wichtiger), show() → bool, c: Farbe }
function mkLabel(html, cls, get, o) {
  const d = document.createElement('div'); d.className = 'lbl' + (cls ? ' ' + cls : ''); d.innerHTML = html; labelsEl.appendChild(d);
  const l = Object.assign({ d, get, pr: 5, show: () => true, html }, o || {}); if (l.c) d.style.setProperty('--c', l.c); LB.push(l); return l;
}
function setLabel(o, html, c) { if (o.html !== html) { o.html = html; o.d.innerHTML = html; } if (c && o.c !== c) { o.c = c; o.d.style.setProperty('--c', c); } }
const v3 = V(0, 0, 0), _ray = V(0, 0, 0);
const PANELS = ['#hud', '#timebar', '#camSeg', '#call', '#legend'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
// verdeckt die Erde den Punkt p?
function behindEarth(p) {
  const c = camera.position; _ray.subVectors(p, c); const L = _ray.length(); _ray.divideScalar(L);
  const b = c.dot(_ray), cc = c.lengthSq() - (RE * 0.998) ** 2, disc = b * b - cc;
  if (disc < 0) return false; const t0 = -b - Math.sqrt(disc); return t0 > 0 && t0 < L - 1e-4;
}
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    if (!(S.labels || o.always) || !o.show()) { o.d.style.visibility = 'hidden'; continue; }
    const p = o.get(); if (!p || (S.mode === 'jet' && behindEarth(p))) { o.d.style.visibility = 'hidden'; continue; }
    v3.copy(p).project(camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const shown = LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr), kept = [], sr = stage.getBoundingClientRect();
  const obs = PANELS.filter(e => getComputedStyle(e).display !== 'none' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  const bad = r => obs.some(b => hits(r, b)) || kept.some(k => hits(r, k));
  // in den Bildrand schieben; Rechteck zurück
  const fit = (o, x, y) => {
    o.d.style.left = x.toFixed(1) + 'px'; o.d.style.top = y.toFixed(1) + 'px';
    const r = o.d.getBoundingClientRect();
    const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    const dy = r.top < sr.top + 2 ? sr.top + 2 - r.top : 0;
    if (!dx && !dy) return r;
    o.d.style.left = (x + dx).toFixed(1) + 'px'; o.d.style.top = (y + dy).toFixed(1) + 'px';
    return { left: r.left + dx, right: r.right + dx, top: r.top + dy, bottom: r.bottom + dy };
  };
  for (const o of shown) {
    const x = parseFloat(o.d.style.left), y = parseFloat(o.d.style.top);
    if (o.flip) o.d.classList.remove('lf');
    let r = fit(o, x, y);
    // Flughäfen: steht das Schild im Weg, auf die andere Seite des Punkts
    if (bad(r) && o.flip) { o.d.classList.add('lf'); r = fit(o, x, y); }
    if (bad(r)) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}

/* ---------- Hell und dunkel ---------- */
// Der Weltraum bleibt in beiden Farbmustern dunkel; Bedienelemente und Diagramme folgen hell und dunkel.
const THEME = { light: { ink: '#0e1b2c', muted: '#5a6b80', grid: '#dce5f0' }, dark: { ink: '#eaf1fb', muted: '#8fa0bc', grid: '#22355a' } };
let TH = THEME.light;
const FONT = 'Inter, "Segoe UI", system-ui, sans-serif';
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
function applyTheme() { TH = THEME[isDark() ? 'dark' : 'light']; dirty = true; }
