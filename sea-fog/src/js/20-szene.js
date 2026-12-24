// Bühne: Renderer, Kamera, Himmel, Licht, Werkstoffe, Linien mit fester Breite, Beschriftungen im Bild, hell und dunkel.
// Übernommen aus lake-effect-snow/src/js/20-szene.js: 1 Einheit = 1 m, keine gemalten Schleierwolken (Wolken sind Volumen).
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.autoClear = false;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(38, 1, 1, 600000);
camera.position.set(-90, 30, 90);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 60000; controls.minDistance = 12; controls.zoomSpeed = 1.1;
const SUN = V(0.35, 0.72, 0.60).normalize();   // wird je Lage gesetzt (70-start.js); alle Werkstoffe teilen diesen Vektor
const hemiL = new T.HemisphereLight(0xdfeaff, 0x8a8f7c, 0.75); scene.add(hemiL);
const keyL = new T.DirectionalLight(0xfff1dc, 0.85); keyL.position.copy(SUN).multiplyScalar(200); scene.add(keyL);
const rimL = new T.DirectionalLight(0xbfd6ff, 0.25); rimL.position.set(60, 20, -80); scene.add(rimL); for (const l of [hemiL, keyL, rimL]) l.layers.enableAll();

/* ---------- Himmel: Verlauf, Sonne, Sterne in der Nacht; je höher, desto tiefer das Blau ---------- */
const skyU = { uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uBot: { value: new T.Color() }, uSun: { value: SUN }, uDark: { value: 0 }, uHigh: { value: 0.75 }, uHaze: { value: 0 }, uHazeC: { value: new T.Color('#c6d6e6') }, uSee: { value: 0 } };
const sky = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD;\nvoid main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uBot; uniform vec3 uSun; uniform float uDark; uniform float uHigh; uniform float uHaze, uSee; uniform vec3 uHazeC;
varying vec3 vD;
float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main(){
  vec3 d = normalize(vD); float h = d.y;
  vec3 top = mix(uTop, uTop * vec3(0.55, 0.62, 0.85), uHigh * (1.0 - uDark));
  vec3 c = h > 0.0 ? mix(uHor, top, pow(clamp(h, 0.0, 1.0), 0.85)) : mix(uHor, uBot, smoothstep(0.0, 0.2, -h));
  float s = max(dot(d, uSun), 0.0);
  c += vec3(1.0, 0.95, 0.85) * (smoothstep(0.9993, 0.9997, s) * 1.1 + pow(s, 30.0) * 0.22 + pow(s, 5.0) * 0.05) * (1.0 - uDark) * smoothstep(-0.02, 0.03, h);
  if (uDark > 0.05 && h > 0.0) { float st = step(0.9985, hash(floor(d * 380.0))); c += vec3(0.8) * st * smoothstep(0.0, 0.2, h) * uDark; }
  c = mix(c, uHazeC, uHaze * (1.0 - smoothstep(0.02, 0.4, h)));   // Dunst: der Horizont hat die Farbe des Nebels
  c = mix(c, vec3(0.075, 0.215, 0.275), uSee);                    // Karte von oben: rundherum Meer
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
// Schattenbild: alles auf Ebene 2 von der Sonne aus gesehen; Boden und Vorfeld lesen daraus, wo kein Licht ankommt
const SCH = { rt: new T.WebGLRenderTarget(2048, 2048, { minFilter: T.LinearFilter, magFilter: T.LinearFilter }), cam: new T.OrthographicCamera(-1, 1, 1, -1, 1, 3000), k: '', tS: { value: null }, uSM: { value: new T.Matrix4() }, uSo: { value: 0 } }; SCH.tS.value = SCH.rt.texture; SCH.cam.layers.set(2);
const SCHATTEN = `uniform sampler2D tS; uniform mat4 uSM; uniform float uSo; float schat(vec3 w){ if (uSo < 0.5) return 1.0; vec2 q = (uSM * vec4(w, 1.0)).xy; if (min(q.x, q.y) < 0.004 || max(q.x, q.y) > 0.996) return 1.0; float a = 0.0; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) a += texture2D(tS, q + vec2(float(i), float(j)) * 0.00085).a; return 1.0 - a / 9.0; }`;
function schatten(mitte, r) {   // mitte = null: aus
  SCH.uSo.value = mitte ? 1 : 0; if (!mitte) return; const k = [mitte.x, mitte.z, r, SUN.x.toFixed(2), SUN.y.toFixed(2), SUN.z.toFixed(2), scene.children.length].join(); if (k === SCH.k) return; SCH.k = k; const c = SCH.cam; c.left = c.bottom = -r; c.right = c.top = r; c.position.copy(mitte).addScaledVector(SUN, 1500); c.up.set(0, 0, -1); c.lookAt(mitte); c.updateProjectionMatrix(); c.updateMatrixWorld();
  const cc = renderer.getClearAlpha(); renderer.setRenderTarget(SCH.rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(null); renderer.setClearColor(0, cc); SCH.uSM.value.makeTranslation(0.5, 0.5, 0).multiply(new T.Matrix4().makeScale(0.5, 0.5, 1)).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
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
const PANELS = () => ['#hud', '#inst', '#camSeg', '#call', '#legend', '#timebar', '.ar-fk'].map(s => $(s)).filter(Boolean);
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

/* ---------- Tag und Nacht (k = 1 Tag, 0 Nacht) ---------- */
const DAYC = { top: '#2f73c4', hor: '#c9dff4', bot: '#a9c3de', fog: '#bdd2e8' }, NGTC = { top: '#060c1f', hor: '#263a62', bot: '#1a2946', fog: '#22335a' }, DUSK = new T.Color('#f0a877');
const _ca = new T.Color(), _cb = new T.Color(), DAY = { k: -1, low: 0 }, envHooks = [];
const pmrem = new T.PMREMGenerator(renderer), envScene = new T.Scene(); envScene.add(new T.Mesh(sky.geometry, sky.material)); let envRT = null, envK = -9;
function setDay(k, low) {   // low: 1 = Sonne am Horizont (warmes Licht)
  low = low || 0; if (Math.abs(k - DAY.k) < 0.002 && Math.abs(low - DAY.low) < 0.01) return; DAY.k = k; DAY.low = low;
  const c = (u, n, w) => u.value.copy(_ca.set(NGTC[n]).lerp(_cb.set(DAYC[n]), k)).lerp(DUSK, (w || 0) * low * k); c(skyU.uTop, 'top'); c(skyU.uHor, 'hor', 0.45); c(skyU.uBot, 'bot', 0.2); c(skyU.uHazeC, 'fog', 0.3);
  skyU.uDark.value = 1 - k; hemiL.intensity = lerp(0.17, 0.46, k); keyL.intensity = lerp(0.1, 1.0, k) * (1 - 0.3 * low); keyL.color.set('#fff1dc').lerp(_ca.set('#ffb27a'), low * 0.6); rimL.intensity = lerp(0.1, 0.25, k);
  keyL.position.copy(SUN).multiplyScalar(1000); if (Math.abs(k - envK) > 0.12) { envK = k; const old = envRT; skyU.uHigh.value = 0.25; envRT = pmrem.fromScene(envScene, 0.035); skyU.uHigh.value = 0.75; envHooks.forEach(f => f(envRT.texture)); if (old) old.dispose(); }
}
