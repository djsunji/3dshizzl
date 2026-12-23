// Bühne: Renderer, Kamera, Himmel, Licht, Werkstoffe, Linien mit fester Breite, Beschriftungen im Bild, hell und dunkel.
// Übernommen aus sinkflug/src/js/20-szene.js; hier in Metern.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.localClippingEnabled = true;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(34, 1, 2, 420000);
camera.position.set(120, 160, 180);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 1400; controls.minDistance = 6; controls.maxPolarAngle = Math.PI * 0.49; controls.zoomSpeed = 1.1;
const SUN = V(0.55, 0.6, 0.58).normalize();
const hemiL = new T.HemisphereLight(0xdfeaff, 0x8a8f7c, 0.75); scene.add(hemiL);
const keyL = new T.DirectionalLight(0xfff1dc, 0.85); keyL.position.copy(SUN).multiplyScalar(200); scene.add(keyL);
const rimL = new T.DirectionalLight(0xbfd6ff, 0.25); rimL.position.set(60, 20, -80); scene.add(rimL);

/* ---------- Himmel: Verlauf, Sonne, Sterne in der Nacht; je höher, desto tiefer das Blau ---------- */
const skyU = { uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uBot: { value: new T.Color() }, uSun: { value: SUN }, uDark: { value: 0 }, uHigh: { value: 0.6 }, uHaze: { value: 0 }, uHazeC: { value: new T.Color('#c6d6e6') } };
const sky = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD;\nvoid main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uBot; uniform vec3 uSun; uniform float uDark; uniform float uHigh; uniform float uHaze; uniform vec3 uHazeC;
varying vec3 vD;
float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec3 o = vec3(0.0, 1.0, 0.5); return mix(mix(hash(vec3(i, 0.0) + o.xxz), hash(vec3(i + o.yx, 0.0) + o.xxz), f.x), mix(hash(vec3(i + o.xy, 0.0) + o.xxz), hash(vec3(i + 1.0, 0.0) + o.xxz), f.x), f.y); }
void main(){
  vec3 d = normalize(vD); float h = d.y;
  vec3 top = mix(uTop, uTop * vec3(0.55, 0.62, 0.85), uHigh * (1.0 - uDark));
  vec3 c = h > 0.0 ? mix(uHor, top, pow(clamp(h, 0.0, 1.0), 0.85)) : mix(uHor, uBot, smoothstep(0.0, 0.2, -h));
  float s = max(dot(d, uSun), 0.0);
  c += vec3(1.0, 0.95, 0.85) * (smoothstep(0.9993, 0.9997, s) * 1.1 + pow(s, 30.0) * 0.22 + pow(s, 5.0) * 0.05) * (1.0 - uDark) * smoothstep(-0.02, 0.03, h);
  if (uDark > 0.5 && h > 0.04) { float st = step(0.9985, hash(floor(d * 380.0))); c += vec3(0.8) * st * smoothstep(0.04, 0.3, h); }
  if (h > 0.0) { vec2 q = d.xz / (h + 0.13); float ci = ns(q * vec2(0.7, 2.3) + ns(q * 1.4) * 1.3) * 0.5 + ns(q * vec2(1.9, 6.1) + 7.0) * 0.3 + ns(q * vec2(4.0, 14.0)) * 0.2;   // Schleierwolken
    c = mix(c, mix(vec3(1.0), vec3(0.2, 0.25, 0.36), uDark), 0.5 * smoothstep(0.5, 0.85, ci) * smoothstep(0.03, 0.22, h)); }
  c = mix(c, uHazeC, uHaze * (1.0 - smoothstep(0.02, 0.4, h)));   // Dunst: der Horizont hat die Farbe des Nebels
  gl_FragColor = vec4(c, 1.0);
}`,
}));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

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
// lines: [{ p: [Vector3 …], c: Farbe, a: Deckkraft, a1: Deckkraft am Ende, dash: Anzahl Striche (0 = durchgezogen), closed }]
function tubeGeo(lines, geo) {
  let nv = 0, ni = 0;
  for (const l of lines) { const n = l.p.length + (l.closed ? 1 : 0); if (n < 2) continue; nv += n * SIDES; ni += (n - 1) * SIDES * 6; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), al = new Float32Array(nv), col = new Float32Array(nv * 4), idx = new Uint32Array(ni);
  let v = 0, ii = 0;
  for (const l of lines) {
    const P = l.closed ? [...l.p, l.p[0]] : l.p, n = P.length; if (n < 2) continue;
    let tot = 0; const cum = [0]; for (let i = 1; i < n; i++) { tot += P[i].distanceTo(P[i - 1]); cum.push(tot); }
    _col.set(l.c || '#ffffff'); const a = l.a === undefined ? 1 : l.a, a1 = l.a1 === undefined ? a : l.a1, base = v;
    for (let i = 0; i < n; i++) {
      if (l.closed && (i === 0 || i === n - 1)) _t.subVectors(P[1], P[n - 2]); else _t.subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]);
      _t.normalize();
      if (i === 0) { _h.set(0, 1, 0); if (Math.abs(_t.dot(_h)) > 0.9) _h.set(1, 0, 0); _n1.crossVectors(_t, _h).normalize(); }
      else _n1.addScaledVector(_t, -_n1.dot(_t)).normalize();
      _n2.crossVectors(_t, _n1);
      if (l.cs) _col.fromArray(l.cs[i % l.p.length]);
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
const PANELS = () => ['#hud', '#inst', '#camSeg', '#legend', '#timebar', '.ar-fk'].map(s => $(s)).filter(Boolean);
const hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
const DODGE = [0, -16, 16, -30, 30, -46, 46, -62, 62, -80, 80], lesRank = o => o.d.getAttribute('data-ar-f') === 'name' ? 0 : 1;
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    if (!S.labels || !o.show()) { o.d.style.visibility = 'hidden'; continue; }
    v3.copy(o.get()).project(camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const shown = LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => lesRank(a) - lesRank(b) || a.pr - b.pr), kept = [], sr = stage.getBoundingClientRect();
  const obs = PANELS().filter(e => getComputedStyle(e).display !== 'none' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  // 1. Rechtecke in die Bühne schieben
  for (const o of shown) {
    const r = o.d.getBoundingClientRect(), dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0, dy = r.top < sr.top + 2 ? sr.top + 2 - r.top : 0;
    o.q = { left: r.left + dx, right: r.right + dx, top: r.top + dy, bottom: r.bottom + dy }; o.y0 = r.top + r.height / 2; o.dx = dx; o.y1 = r.top; o.dot = o.d.getAttribute('data-ar-f') === 'dot';
  }
  // 2. Namen, die sich überdecken, rücken auseinander und behalten dabei ihre Reihenfolge von oben nach unten
  const big = shown.filter(o => !o.dot).sort((a, b) => a.y0 - b.y0), mv = (q, n) => { q.top += n; q.bottom += n; };
  for (let it = 0; it < 80; it++) {
    let any = false;
    for (let i = 0; i < big.length; i++) for (let k = i + 1; k < big.length; k++) {
      const a = big[i].q, b = big[k].q; if (a.right < b.left || b.right < a.left) continue;
      const over = a.bottom + 4 - b.top; if (over > 0.5) { mv(a, -over / 2); mv(b, over / 2); any = true; }
    }
    for (const o of big) for (const b of obs) if (hits(o.q, b)) { const dn = b.bottom + 4 - o.q.top, up = o.q.bottom + 4 - b.top; if (Math.min(dn, up) < 70) { mv(o.q, dn < up ? dn : -up); any = true; } }
    if (!any) break;
  }
  // 3. Was dann noch auf einer Karte liegt, sucht den nächsten freien Platz oder verschwindet
  for (const o of shown) {
    const free = n => { const q = { left: o.q.left, right: o.q.right, top: o.q.top + n, bottom: o.q.bottom + n }; return q.top >= sr.top && q.bottom < sr.bottom - 2 && !obs.some(b => hits(q, b)) && !kept.some(k => hits(q, k.q) || (!o.dot && k.q.left < q.right && q.left < k.q.right && (q.top - k.q.top) * (o.y0 - k.y0) < 0)) ? q : null; };
    let q = null; for (const n of o.dot ? [0] : DODGE) if ((q = free(n))) break;
    if (!q) { o.d.style.visibility = 'hidden'; continue; }
    kept.push({ q, y0: o.y0 }); o.d.style.left = (parseFloat(o.d.style.left) + o.dx).toFixed(1) + 'px'; o.d.style.top = (parseFloat(o.d.style.top) + q.top - o.y1).toFixed(1) + 'px';
  }
}

/* ---------- Hell und dunkel ---------- */
const THEME = {
  light: { top: '#3f86d6', hor: '#cfe2f4', bot: '#a9bfd6', fog: '#c6d6e6', hemi: 0.78, key: 0.85, ink: '#0e1b2c', muted: '#5a6b80', bg: '#f3f7fc', grid: '#dce5f0', field: 0 },
  dark: { top: '#050a18', hor: '#1d2c4c', bot: '#0d1526', fog: '#18233a', hemi: 0.5, key: 0.55, ink: '#eaf1fb', muted: '#8fa0bc', bg: '#091327', grid: '#22355a', field: 1 },
};
let TH = THEME.light;
const themeHooks = [];
// Spiegelungen: der Himmel als Umgebung (PMREM), damit Rumpf, Flügel und Metall glänzen
const pmrem = new T.PMREMGenerator(renderer), envScene = new T.Scene();
envScene.add(new T.Mesh(sky.geometry, sky.material));
let envRT = null;
function buildEnv() {
  const h = skyU.uHigh.value; skyU.uHigh.value = 0.25;
  const old = envRT; envRT = pmrem.fromScene(envScene, 0.035); skyU.uHigh.value = h;
  scene.environment = envRT.texture; if (old) old.dispose();
}
function applyTheme() {
  const d = !!S.night;   // das helle oder dunkle Design ändert nur das Menü, Tag und Nacht gehören zum Thema TH = THEME[d ? 'dark' : 'light'];
  skyU.uTop.value.set(TH.top); skyU.uHor.value.set(TH.hor); skyU.uBot.value.set(TH.bot); skyU.uDark.value = d ? 1 : 0;
  hemiL.intensity = TH.hemi * 0.55; keyL.intensity = TH.key * 1.15;
  try { buildEnv(); } catch (e) { console.warn('env', e); }
  themeHooks.forEach(f => f(d));
  dirty = true;
}
