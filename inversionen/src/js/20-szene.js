// Bühne: Renderer, Kamera, Himmel, Licht, Werkstoffe, Linien mit fester Breite, Beschriftungen im Bild, hell und dunkel.
// Übernommen aus lokalwinde/src/js/20-szene.js (Sonnenstand und Himmel nach der Uhrzeit); neu: Dunst unter der Inversion in allen Werkstoffen
// und im Himmel (HZ), Volumen in einem eigenen Durchgang (35-volumen.js).
// Dunst: gleichmässige Schicht vom Boden bis HZ[1] (km). HZ[0] Auslöschung je km, HZ[2] Helligkeit. Der Weg des Blicks durch die Schicht
// wird je Bildpunkt gerechnet. Ein Float32Array wird beim Klonen der Uniforms nicht kopiert: alle Werkstoffe teilen dieselben Werte.
const HZ = new Float32Array([0.05, 1, 1, 0]);
// Die Kameraposition kennt three.js nur in einem Teil der Werkstoffe, darum steht ihre Höhe in HZ[3] und die Welthöhe kommt aus modelMatrix.
T.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth; varying float vFogY;\n#endif';
T.ShaderChunk.fog_vertex = `#ifdef USE_FOG
  vFogDepth = length(mvPosition.xyz);
  { vec4 fw = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    fw = instanceMatrix * fw;
  #endif
  vFogY = (modelMatrix * fw).y; }
#endif`;
T.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying float vFogY; uniform float fogDensity; uniform vec4 uHz;\n#endif';
T.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  { float hL = vFogDepth, y0 = min(vFogY, uHz.w), y1 = max(vFogY, uHz.w), hf = y1 - y0 < 0.0005 ? step(y1, uHz.y) : clamp((uHz.y - y0) / (y1 - y0), 0.0, 1.0);
    float ff = 1.0 - exp(-fogDensity * fogDensity * hL * hL - uHz.x * hL * hf); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor * uHz.z, ff); }
#endif`;
T.UniformsLib.fog.uHz = { value: HZ }; for (const k in T.ShaderLib) if (T.ShaderLib[k].uniforms && T.ShaderLib[k].uniforms.fogColor) T.ShaderLib[k].uniforms.uHz = { value: HZ };
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(40, 1, 0.02, 3000);
camera.position.set(30, 40, 80);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 400; controls.minDistance = 0.1; controls.maxPolarAngle = Math.PI * 0.49; controls.zoomSpeed = 1.1;
const SUN = V(0.35, 0.62, 0.62).normalize();   // wird in dayLight() nach der Uhrzeit gesetzt; Schatten und Wolken teilen dasselbe Objekt
const nightHooks = [], dimC = [];
// Werkstoffe, die in der Nacht dunkler werden: Farbe am Tag, Farbe in der Nacht
function dim(m, day, night) { dimC.push([m, new T.Color(day || '#ffffff'), new T.Color(night || '#7088bb')]); }
const hemiL = new T.HemisphereLight(0xdfeaff, 0x8a8f7c, 0.75); scene.add(hemiL);
const keyL = new T.DirectionalLight(0xfff1dc, 0.85); keyL.position.copy(SUN).multiplyScalar(200); scene.add(keyL);
const rimL = new T.DirectionalLight(0xbfd6ff, 0.25); rimL.position.set(60, 20, -80); scene.add(rimL);

/* ---------- Himmel: Verlauf, Sonne, Sterne in der Nacht; je höher, desto tiefer das Blau ---------- */
const skyU = { uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uBot: { value: new T.Color() }, uSun: { value: SUN }, uDark: { value: 0 }, uHigh: { value: 0.6 }, uHaze: { value: 0 }, uHazeC: { value: new T.Color('#c6d6e6') }, uHz: { value: HZ } };
const sky = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD;\nvoid main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uBot; uniform vec3 uSun; uniform float uDark; uniform float uHigh; uniform float uHaze; uniform vec3 uHazeC; uniform vec4 uHz;
varying vec3 vD;
float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec3 o = vec3(0.0, 1.0, 0.5); return mix(mix(hash(vec3(i, 0.0) + o.xxz), hash(vec3(i + o.yx, 0.0) + o.xxz), f.x), mix(hash(vec3(i + o.xy, 0.0) + o.xxz), hash(vec3(i + 1.0, 0.0) + o.xxz), f.x), f.y); }
void main(){
  vec3 d = normalize(vD); float h = d.y;
  vec3 top = mix(uTop, uTop * vec3(0.55, 0.62, 0.85), uHigh * (1.0 - uDark));
  vec3 c = h > 0.0 ? mix(uHor, top, pow(clamp(h, 0.0, 1.0), 0.5)) : mix(uHor, uBot, smoothstep(0.0, 0.2, -h));
  float s = max(dot(d, uSun), 0.0);
  c += vec3(1.0, 0.95, 0.85) * (smoothstep(0.9993, 0.9997, s) * 1.1 + pow(s, 30.0) * 0.22 + pow(s, 5.0) * 0.05) * (1.0 - uDark) * smoothstep(-0.02, 0.03, h);
  if (uDark > 0.5 && h > 0.04) { float st = step(0.9985, hash(floor(d * 380.0))); c += vec3(0.8) * st * smoothstep(0.04, 0.3, h); }
  if (h > 0.0) { vec2 q = d.xz / (h + 0.13); float ci = ns(q * vec2(0.7, 2.3) + ns(q * 1.4) * 1.3) * 0.5 + ns(q * vec2(1.9, 6.1) + 7.0) * 0.3 + ns(q * vec2(4.0, 14.0)) * 0.2;   // Schleierwolken
    c = mix(c, mix(vec3(1.0), vec3(0.2, 0.25, 0.36), uDark), 0.5 * smoothstep(0.5, 0.85, ci) * smoothstep(0.03, 0.22, h)); }
  c = mix(c, uHazeC, uHaze * (1.0 - smoothstep(0.02, 0.4, h)));   // Dunst: der Horizont hat die Farbe des Nebels
  { float dy = uHz.y - cameraPosition.y, L = dy > 0.0 ? (h > 0.0 ? min(dy / max(h, 0.004), 30.0) : 30.0) : (h < 0.0 ? 30.0 : 0.0); c = mix(c, uHazeC * uHz.z, 1.0 - exp(-uHz.x * L)); }   // Dunstschicht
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
const PANELS = () => ['#hud', '#timebar', '#inst', '#camSeg', '#call', '#legend', '.ar-fk'].map(s => $(s)).filter(Boolean);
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
  const obs = PANELS().filter(e => getComputedStyle(e).display !== 'none' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  for (const o of shown) {
    let r = o.d.getBoundingClientRect();
    const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    const dy = r.top < sr.top + 2 ? sr.top + 2 - r.top : 0;
    if (dx || dy) { o.d.style.left = (parseFloat(o.d.style.left) + dx).toFixed(1) + 'px'; o.d.style.top = (parseFloat(o.d.style.top) + dy).toFixed(1) + 'px'; r = { left: r.left + dx, right: r.right + dx, top: r.top + dy, bottom: r.bottom + dy }; }
    if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}

/* ---------- Licht nach der Uhrzeit ---------- */
// Das helle oder dunkle Design ändert nur das Menü. Farben je Sonnenhöhe: Nacht, Dämmerung, tief stehende Sonne, Tag
const SKYK = [
  { e: -0.3, top: '#0a1430', hor: '#22345a', bot: '#0b1220', fog: '#1d2c49', hemi: 1.0, key: 1.0, kc: '#9db8e8', n: 1 },
  { e: -0.12, top: '#0d1a38', hor: '#4b4a68', bot: '#1a2338', fog: '#2f3a55', hemi: 0.9, key: 0.9, kc: '#9db8e8', n: 0.9 },
  { e: 0.02, top: '#3a62a8', hor: '#f0b58a', bot: '#7d8296', fog: '#c3a9a3', hemi: 0.72, key: 0.75, kc: '#ffb07a', n: 0.35 },
  { e: 0.22, top: '#4384d2', hor: '#e9ddcf', bot: '#a5b7cb', fog: '#cdd2d8', hemi: 0.52, key: 0.95, kc: '#ffdcb0', n: 0 },
  { e: 0.55, top: '#3f86d6', hor: '#cfe2f4', bot: '#a9bfd6', fog: '#c6d6e6', hemi: 0.44, key: 1.0, kc: '#fff1dc', n: 0 },
].map(k => { const o = { ...k }; for (const c of ['top', 'hor', 'bot', 'fog', 'kc']) o[c] = new T.Color(k[c]); return o; });
const LIGHT = { night: 0, fog: new T.Color(), top: new T.Color(), hor: new T.Color() };
const pmrem = new T.PMREMGenerator(renderer), envScene = new T.Scene();
envScene.add(new T.Mesh(sky.geometry, sky.material));
let envRT = null, envE = 9;
function buildEnv() { const h = skyU.uHigh.value; skyU.uHigh.value = 0.25; const old = envRT; envRT = pmrem.fromScene(envScene, 0.035); skyU.uHigh.value = h; scene.environment = envRT.texture; if (old) old.dispose(); }
const _c0 = new T.Color();
let lightH = -1;
function dayLight(h) {
  if (Math.abs(h - lightH) < 0.004) return; lightH = h;
  const s = sunAt(h), e = s.y; let i = 0; while (i < SKYK.length - 2 && e > SKYK[i + 1].e) i++;
  const a = SKYK[i], b = SKYK[i + 1], u = clamp((e - a.e) / (b.e - a.e), 0, 1), mx = (c, k) => c.copy(a[k]).lerp(b[k], u);
  mx(skyU.uTop.value, 'top'); mx(skyU.uHor.value, 'hor'); mx(skyU.uBot.value, 'bot'); mx(LIGHT.fog, 'fog'); mx(keyL.color, 'kc'); LIGHT.top.copy(skyU.uTop.value); LIGHT.hor.copy(skyU.uHor.value);
  const n = LIGHT.night = lerp(a.n, b.n, u); skyU.uDark.value = n;
  // In der Nacht scheint der Mond von Südosten, damit das Gelände lesbar bleibt
  if (e > -0.04) SUN.set(s.x, Math.max(0.06, s.y), s.z).normalize(); else SUN.set(0.45, 0.62, 0.64).normalize();
  skyU.uHazeC.value.copy(LIGHT.fog);
  keyL.position.copy(SUN).multiplyScalar(200); hemiL.intensity = lerp(a.hemi, b.hemi, u); keyL.intensity = lerp(a.key, b.key, u); rimL.intensity = 0.25 * (1 - 0.7 * n);
  scene.fog.color.copy(LIGHT.fog);
  for (const [m, d, k] of dimC) m.color.copy(_c0.copy(d).lerp(k, n));
  nightHooks.forEach(f => f(n));
  if (Math.abs(e - envE) > 0.12) { envE = e; try { buildEnv(); } catch (x) { console.warn('env', x); } }
  dirty = true;
}
