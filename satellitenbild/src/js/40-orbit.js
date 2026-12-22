// Weltraum: Erde, Meteosat auf der geostationären Bahn und Metop auf der polaren Bahn, alle Abstände massstäblich.
// Satelliten vergrössert. Bodenspur, Schwad und Pixel werden gerechnet.
const SPG = group(scene), RU = 10, UK = RU / WX.RE;
const llv = (lon, lat, r) => V(Math.cos(lat * DEG) * Math.cos(lon * DEG), Math.sin(lat * DEG), -Math.cos(lat * DEG) * Math.sin(lon * DEG)).multiplyScalar(r || RU);
const swC = canvasTex(1024, 512), SPU = { uT: { value: null }, uNt: { value: null }, uSun: { value: V(0.8, 0.12, 0.55).normalize() }, uSw: { value: swC.t }, uPol: { value: 0 }, uScan: { value: 0 }, uGrid: { value: 0 }, uN: { value: NOISE }, uSat: { value: llv(0, 0, RU * 6.62) }, uTm: { value: 0 } };
let earthLoaded = false;
function loadEarth() { if (earthLoaded) return; earthLoaded = true; SPU.uT.value = loadTex('../navigationsglobus/earth.webp', 1); SPU.uNt.value = loadTex('../gnss/earth-night.webp', 1); }
const globe = new T.Mesh(new T.SphereGeometry(RU, 128, 80), new T.ShaderMaterial({ uniforms: SPU,
  vertexShader: 'varying vec2 vUv; varying vec3 vN, vW; void main(){ vUv = uv; vN = normalize(position); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D uT, uNt, uSw, uN; uniform vec3 uSun, uSat; uniform float uPol, uScan, uGrid, uTm; varying vec2 vUv; varying vec3 vN, vW;
void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float s = dot(n, uSun), day = smoothstep(-0.1, 0.22, s); vec3 c = pow(texture2D(uT, vUv).rgb, vec3(0.85)) * 1.1;
  // Wolken der Tiefs und der Tropen als dünne Schicht auf der Kugel
  vec2 q = vec2(vUv.x * 6.0, vUv.y * 3.0); vec2 w = q + (texture2D(uN, q * 0.13).ra - 0.5) * 0.55; float lat = abs(vUv.y - 0.5) * 180.0; float k = texture2D(uN, w * 0.23).r * 0.75 + texture2D(uN, w * 0.9).a * 0.35; float z = 0.10 * exp(-pow((lat - 4.0) / 7.0, 2.0)) - 0.14 * exp(-pow((lat - 24.0) / 9.0, 2.0)) + 0.10 * exp(-pow((lat - 55.0) / 15.0, 2.0)); float cl = smoothstep(0.58, 0.82, k + z);
  c = mix(c, vec3(0.97), cl * 0.92); vec3 ni = texture2D(uNt, vUv).rgb * 1.3 * (1.0 - cl * 0.8) + c * vec3(0.03, 0.045, 0.09); c = mix(ni, c * (0.25 + 0.85 * clamp(s, 0.0, 1.0)), day);
  c += vec3(0.25, 0.45, 0.8) * pow(1.0 - max(dot(n, v), 0.0), 3.0) * (0.15 + 0.6 * day);
  if (uPol > 0.5) { vec4 sw = texture2D(uSw, vUv); c = mix(c, sw.rgb, sw.a * 0.42); }
  else { vec3 d = normalize(uSat - vW); float vz = dot(n, d), yb = asin(clamp(-d.y, -1.0, 1.0)); if (vz > 0.0) { float top = 0.1518, yy = yb / top; float ln = 1.0 - 2.0 * uScan; if (yy > -ln) c = mix(c, c * 1.12 + vec3(0.02, 0.04, 0.03), 0.8); c += vec3(0.1, 0.9, 0.5) * smoothstep(0.022, 0.0, abs(yy + ln)) * 0.9; }
    else c *= 0.45; float g = abs(vz) / fwidth(vz); c = mix(c, vec3(1.0, 0.75, 0.2), 1.0 - smoothstep(1.0, 2.4, g)); 
    if (uGrid > 0.5 && vz > 0.0) { vec2 a = vec2(asin(clamp(d.z, -1.0, 1.0)), yb) / (0.1518 / 40.0); vec2 f = abs(fract(a - 0.5) - 0.5) / fwidth(a); c = mix(c, vec3(1.0, 0.9, 0.35), (1.0 - smoothstep(0.7, 1.7, min(f.x, f.y))) * 0.85); } }
  gl_FragColor = vec4(c, 1.0); }`, extensions: { derivatives: true } }));
SPG.add(globe);
const halo = new T.Mesh(new T.SphereGeometry(RU * 1.025, 96, 64), new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec3 vN, vW; void main(){ vN = normalize(position); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'varying vec3 vN, vW; void main(){ float f = dot(normalize(vN), normalize(vW - cameraPosition)); gl_FragColor = vec4(vec3(0.3, 0.55, 1.0) * pow(clamp(f * 2.6, 0.0, 1.0), 2.0) * 0.55, 1.0); }' })); SPG.add(halo);
// Satelliten: Körper mit Folie, Solarflügel, Instrumente
// geknitterte Folie als Relief
const foil = canvasTex(256, 256); { const g = foil.g, r = rng(9); g.fillStyle = '#888'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 520; i++) { const x = r() * 256, y = r() * 256, q = 10 + r() * 26, v = 90 + r() * 90 | 0; g.fillStyle = `rgba(${v},${v},${v},.6)`; g.beginPath(); for (let k = 0; k < 3; k++) g.lineTo(x + (r() - 0.5) * q * 2, y + (r() - 0.5) * q * 2); g.fill(); } }
const mGold = mStd('#c08a36', { metalness: 0.7, roughness: 0.34, bumpMap: foil.t, bumpScale: 0.05, map: foil.t, emissive: new T.Color('#2a1c06') }), mCell = mStd('#16275c', { metalness: 0.4, roughness: 0.3, emissive: new T.Color('#060d26') }), mWht = mStd('#dfe4ea', { emissive: new T.Color('#22252a') }), mBlk = mStd('#15181d', { roughness: 0.7 });
function panel(parent, x, len, w) { const g = group(parent, [x, 0, 0]), n = 4; for (let i = 0; i < n; i++) { const L = len / n, q = group(g, [Math.sign(x) * (i + 0.5) * L, 0, 0]); mesh(new T.BoxGeometry(L * 0.94, 0.05, w), mCell, q); for (let k = -3; k <= 3; k++) mesh(new T.BoxGeometry(L * 0.94, 0.056, 0.02), mWht, q, [0, 0, k * w / 7.2]); for (let k = -1; k <= 1; k++) mesh(new T.BoxGeometry(0.02, 0.056, w), mWht, q, [k * L * 0.3, 0, 0]); } mesh(new T.CylinderGeometry(0.04, 0.04, Math.abs(x) , 8), mWht, g, [-x / 2, 0, 0], [0, 0, Math.PI / 2]); return g; }
// MTG-I: Körper 2.3 × 2.8 × 5.2 m, zwei Flügel; Blick entlang −y (zur Erde)
const MTG = group(SPG); { const b = group(MTG); mesh(new T.BoxGeometry(2.3, 3.2, 2.8), mGold, b); mesh(new T.BoxGeometry(2.36, 0.12, 2.86), mBlk, b, [0, 0.9, 0]); mesh(new T.CylinderGeometry(0.62, 0.7, 1.7, 28, 1, true), mBlk, b, [-0.45, -2.4, -0.5]); mesh(new T.CylinderGeometry(0.64, 0.72, 1.6, 28), mGold, b, [-0.45, -2.3, -0.5]); mesh(new T.CircleGeometry(0.58, 28).rotateX(Math.PI / 2), mStd('#2c4a86', { roughness: 0.1, metalness: 0.6 }), b, [-0.45, -3.12, -0.5]);
  for (const q of [[0.6, 0.5], [0.6, 1.0], [0.95, 0.5], [0.95, 1.0]]) mesh(new T.CylinderGeometry(0.16, 0.18, 0.7, 16), mWht, b, [q[0] - 0.1, -1.9, q[1] - 0.1]); mesh(new T.CylinderGeometry(0.75, 0.1, 0.35, 28, 1, true), mStd('#eef1f5', { side: T.DoubleSide }), b, [0.9, -1.8, -1.1], [0.4, 0, 0.3]); panel(MTG, 1.9, 5.2, 2.1); panel(MTG, -1.9, 5.2, 2.1); }
// Metop: langer Körper, ein Flügel
const MOP = group(SPG); { mesh(new T.BoxGeometry(2.4, 2.4, 6), mGold, MOP); mesh(new T.BoxGeometry(2.5, 0.5, 6.1), mWht, MOP, [0, -1.0, 0]); for (let k = 0; k < 4; k++) mesh(new T.BoxGeometry(0.7, 0.6, 0.8), k % 2 ? mBlk : mWht, MOP, [k % 2 ? 0.6 : -0.6, -1.5, -2.2 + k * 1.4]); for (const s of [-1, 1]) mesh(new T.BoxGeometry(0.12, 0.4, 3.2), mWht, MOP, [s * 1.6, -1.5, 0.4], [0, s * 0.5, 0]); panel(MOP, 2, 9, 2.6); }
const geoRing = tubes(2.2), polRing = tubes(2.4), rays = tubes(1.4); SPG.add(geoRing, polRing, rays); rays.renderOrder = 6; geoRing.renderOrder = polRing.renderOrder = 5;
const GR = RU * WX.RG / WX.RE; tubeGeo([{ p: [...Array(200)].map((_, k) => llv(k * 1.8, 0, GR)), c: '#ffc233', closed: true, a: 0.8 }], geoRing.geometry);
const HALF = Math.asin(RU / GR), geoPos = llv(0, 0, GR);
{ const ed = [], ct = RU * RU / GR, rr = Math.sqrt(RU * RU - ct * ct); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ed.push({ p: [geoPos.clone(), V(ct, Math.cos(a) * rr, Math.sin(a) * rr)], c: '#ffc233', a: 0.16, a1: 0.5 }); } tubeGeo(ed, rays.geometry); }
// Metop: Kreisbahn 817 km, 98.7°, 101 min; die Erde dreht darunter weg. ot = Zeit in Minuten
const ALT_P = 817, PERP = WX.period(ALT_P), INC = 98.7 * DEG, RP = RU * (WX.RE + ALT_P) / WX.RE; let ot = 0;
function polAt(m) { const u = m / PERP * TAU, y = Math.sin(u) * Math.sin(INC), x = Math.cos(u), z = Math.sin(u) * Math.cos(INC), lon = Math.atan2(z, x) / DEG + 20 - m * 0.25; return { lat: Math.asin(y) / DEG, lon: ((lon + 540) % 360) - 180 }; }
let swDone = -1;
function drawSwath(m) {
  const g = swC.g, W = 1024, H = 512; if (m < swDone || swDone < 0) { g.clearRect(0, 0, W, H); swDone = 0; } const h = 1450 / WX.RE;
  for (let q = swDone; q < m; q += 0.35) { const a = polAt(q), b = polAt(q + 0.5), A = llv(a.lon, a.lat, 1), B = llv(b.lon, b.lat, 1), side = A.clone().cross(B).normalize(), day = A.dot(SPU.uSun.value) > 0; g.fillStyle = day ? 'rgb(66,226,131)' : 'rgb(110,150,255)';
    for (let k = -14; k <= 14; k++) { const v = A.clone().multiplyScalar(Math.cos(h * k / 14)).addScaledVector(side, Math.sin(h * k / 14)), la = Math.asin(clamp(v.y, -1, 1)) / DEG, lo = Math.atan2(-v.z, v.x) / DEG, w = Math.min(W, 9 / Math.max(0.03, Math.cos(la * DEG))); const x = (lo + 180) / 360 * W; g.fillRect(x - w / 2, (90 - la) / 180 * H - 3, w, 6); if (x < w) g.fillRect(x + W - w / 2, (90 - la) / 180 * H - 3, w, 6); if (x > W - w) g.fillRect(x - W - w / 2, (90 - la) / 180 * H - 3, w, 6); } }
  swDone = Math.max(swDone, m); swC.t.needsUpdate = true;
}
const footM = tubes(3); SPG.add(footM); footM.renderOrder = 8; const latDot = V(0, 0, 0);
function updOrbit() {
  const on = S.mode === 'orbit'; SPG.visible = on; if (!on) return; loadEarth(); const pol = S.sat === 'pol'; SPU.uPol.value = pol ? 1 : 0; SPU.uGrid.value = !pol && S.view === 'pixel' ? 1 : 0;
  geoRing.visible = true; rays.visible = !pol && S.view !== 'pixel'; polRing.visible = pol; MTG.scale.setScalar(S.view === 'sat' ? 0.32 : 0.55); MTG.position.copy(geoPos); MTG.rotation.set(0, 0, -Math.PI / 2); MOP.visible = pol; if (pol && ot < 230) ot = 230;
  footM.visible = !pol && S.view === 'pixel'; latDot.copy(llv(0, S.lat, RU * 1.004)); if (footM.visible) tubeGeo([{ p: [...Array(40)].map((_, k) => llv(Math.cos(k / 40 * TAU) * 2.2 / Math.cos(S.lat * DEG), S.lat + Math.sin(k / 40 * TAU) * 2.2, RU * 1.006)), c: '#ff2f86', closed: true }], footM.geometry);
}
function animOrbit(dt) {
  if (S.mode !== 'orbit') return; ot += dt * (S.sat === 'pol' ? 9 : 0.9); if (S.sat !== 'pol') { SPU.uScan.value = (ot / 10) % 1; return; }
  if (ot > PERP * 14.3) { ot = 0; swDone = -1; } drawSwath(ot);
  const a = polAt(ot), b = polAt(ot + 0.6), p = llv(a.lon, a.lat, RP), f = llv(b.lon, b.lat, RP).sub(p).normalize(), up = p.clone().normalize(), sd = f.clone().cross(up).normalize(); MOP.position.copy(p); MOP.scale.setScalar(0.16); MOP.matrixAutoUpdate = true; MOP.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(sd, up, f.clone().negate()));
  const h = 1450 / WX.RE, L = [-1, 1].map(s => ({ p: [p.clone(), up.clone().multiplyScalar(Math.cos(h) * RU * 1.003).addScaledVector(sd, s * Math.sin(h) * RU * 1.003)], c: '#42e283', a: 0.9 })); L.push({ p: [...Array(20)].map((_, k) => { const q = (k / 19 * 2 - 1) * h; return up.clone().multiplyScalar(Math.cos(q) * RU * 1.004).addScaledVector(sd, Math.sin(q) * RU * 1.004); }), c: '#42e283' });
  L.push({ p: [...Array(60)].map((_, k) => { const q = polAt(ot - k * 0.8); return llv(q.lon, q.lat, RP); }), c: '#ffffff', a: 0.8, a1: 0 }); tubeGeo(L, polRing.geometry);
}
