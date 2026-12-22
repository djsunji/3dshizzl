// Bühne (aus grenzschicht/): Renderer, Kamera, Halle, Licht, Werkstoffe, Linien mit fester Breite, Beschriftungen im Bild,
// hell und dunkel. Farben ohne sRGB-Umrechnung wie in den anderen Modellen.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.localClippingEnabled = true;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(34, 1, 0.05, 700);
camera.position.set(40, 14, 60);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 130; controls.minDistance = 2.5; controls.zoomSpeed = 1.1;
const SUN = V(-0.45, 0.62, 0.64).normalize();
const hemiL = new T.HemisphereLight(0xffffff, 0x8f9aa8, 0.75); scene.add(hemiL);
const keyL = new T.DirectionalLight(0xffffff, 0.85); keyL.position.copy(SUN).multiplyScalar(200); scene.add(keyL);
const rimL = new T.DirectionalLight(0xbfd6ff, 0.25); rimL.position.set(60, 20, -80); scene.add(rimL);

/* ---------- Halle: Verlauf als Hintergrund, Hallenboden ---------- */
const skyU = { uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uBot: { value: new T.Color() } };
const sky = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD;\nvoid main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uBot; varying vec3 vD;
void main(){ vec3 d = normalize(vD); float h = d.y; vec3 c = h > 0.0 ? mix(uHor, uTop, pow(clamp(h, 0.0, 1.0), 0.6)) : mix(uHor, uBot, smoothstep(0.0, 0.35, -h));
  float lamp = smoothstep(0.86, 0.9, h) * 0.25; gl_FragColor = vec4(c + lamp, 1.0); }`,
}));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
scene.fog = new T.Fog(0xffffff, 70, 260);

/* ---------- Werkstoffe ---------- */
const C = { blue: '#1d6fe0', green: '#16a34a', orange: '#e8590c', mag: '#d6246e', amber: '#f2a516', red: '#e0364b', violet: '#7c3aed', ink: '#0e1b2c', grey: '#8796ab' };
const mStd = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c), roughness: 0.5, metalness: 0.1 }, o));
const M = {
  wing: mStd('#e9edf2', { roughness: 0.38, metalness: 0.25 }), wingD: mStd('#c9d0d9', { roughness: 0.45, metalness: 0.3 }),
  cut: new T.MeshBasicMaterial({ color: new T.Color('#2a3446'), side: T.DoubleSide }), metal: mStd('#b9c2cf', { metalness: 0.8, roughness: 0.3 }),
  dark: mStd('#26303f', { roughness: 0.5 }), floor: mStd('#cfd8e3', { roughness: 0.9 }),
};
function mesh(geo, mat, parent, pos, rot) { const m = new T.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (parent) parent.add(m); return m; }
function group(parent, pos) { const g = new T.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; }
// Pfeil (Schaft und Spitze) entlang +y, set(a, d, L) legt ihn von a in Richtung d mit Länge L
function arrow(color, r, op) {
  const g = new T.Group(), mat = new T.MeshStandardMaterial({ color: new T.Color(color), roughness: 0.45, emissive: new T.Color(color), emissiveIntensity: 0.35, transparent: op !== undefined, opacity: op === undefined ? 1 : op });
  const sh = mesh(new T.CylinderGeometry(r, r, 1, 12), mat, g), hd = mesh(new T.ConeGeometry(r * 2.6, r * 6, 16), mat, g);
  g.userData = { sh, hd, r, mat };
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
// lines: [{ p: [Vector3 …], c: Farbe, a: Deckkraft, a1: Deckkraft am Ende, dash: Anzahl Striche (0 = durchgezogen), closed, tm: Zeit je Punkt (Lichtpunkte laufen dann mit der wahren Geschwindigkeit) }]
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
        al[v] = l.tm ? l.tm[Math.min(i, l.tm.length - 1)] : l.dash ? cum[i] / (tot || 1) * l.dash : -1;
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
// Stromlinien mit wandernden Lichtpunkten (aL = Weg oder Zeit in Abständen der Punkte, uSp = Punkte je Sekunde, uT zählt Abstände)
const FLOW_FS = 'uniform float uT; uniform float uSp; uniform float uB; varying vec4 vCol; varying float vL; void main(){ float f = fract(vL - uT); float a = uB + (1.0 - uB) * pow(f, 6.0); gl_FragColor = vec4(mix(vCol.rgb, vec3(1.0), 0.35 * pow(f, 12.0)), vCol.a * a); }';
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
const PSTOPS = [[-3.4, [0.10, 0.16, 0.62]], [-1.5, [0.13, 0.42, 0.88]], [-0.45, [0.45, 0.74, 0.97]], [0, [0.90, 0.93, 0.97]], [0.4, [1.0, 0.78, 0.40]], [1, [0.93, 0.34, 0.08]]];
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
const v3 = V(0, 0, 0);
const PANELS = ['#hud', '#timebar', '#camSeg', '#call', '#legend'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    if (!S.labels || !o.show()) { o.d.style.visibility = 'hidden'; continue; }
    v3.copy(o.get()).project(camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const shown = LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr + (a.d.hasAttribute('data-ar-f') ? 20 : 0) - (b.d.hasAttribute('data-ar-f') ? 20 : 0)), kept = [], sr = stage.getBoundingClientRect();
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
  light: { top: '#c3cfdd', hor: '#dde5ee', bot: '#aebccc', floor: '#b9c5d3', hemi: 0.78, key: 0.8, ink: '#0e1b2c', muted: '#5a6b80', bg: '#f3f7fc', grid: '#dce5f0' },
  dark: { top: '#0a1222', hor: '#1a2740', bot: '#0b1322', floor: '#1b2739', hemi: 0.5, key: 0.6, ink: '#eaf1fb', muted: '#8fa0bc', bg: '#091327', grid: '#22355a' },
};
let TH = THEME.light;
const themeHooks = [];
// Spiegelungen: helle Halle mit Leuchtenbändern als Umgebung (PMREM), in hell und dunkel gleich, damit Flügel und Stahl glänzen
let envRT = null;
function buildEnv() {
  if (envRT) return;
  const es = new T.Scene(), box = new T.Mesh(new T.BoxGeometry(40, 20, 40), new T.MeshBasicMaterial({ color: 0x5d6b82, side: T.BackSide })); es.add(box);
  const fl = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshBasicMaterial({ color: 0x3b4658 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -9.9; es.add(fl);
  for (let i = -1; i <= 1; i++) { const l = new T.Mesh(new T.PlaneGeometry(34, 2.4), new T.MeshBasicMaterial({ color: new T.Color(1.9, 1.95, 2.05) })); l.rotation.x = Math.PI / 2; l.position.set(0, 9.8, i * 9); es.add(l); }
  const pm = new T.PMREMGenerator(renderer); envRT = pm.fromScene(es, 0.03); scene.environment = envRT.texture; pm.dispose();
}
function applyTheme() {
  const d = isDark(); TH = THEME[d ? 'dark' : 'light'];
  skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot); scene.fog.color.set(TH.hor);
  hemiL.intensity = TH.hemi * 0.45; keyL.intensity = TH.key * 0.72;
  try { buildEnv(); } catch (e) { console.warn('env', e); }
  themeHooks.forEach(f => f(d));
  dirty = true;
}
