// Bodenradar auf dem Albis: echtes Gelände (240 × 240 km), Antenne, Strahlkegel mit 1° Breite, Niederschlag als Volumen,
// Radarbild je Elevation oder als Maximum. Abschattung, Bodenechos, helles Band und Überstrahlen werden gerechnet.
const RDG = group(scene), RK = 1 / 1.2, RY = 3 / 1.2, RD0 = 120, H0 = 0.938, NAZ = 360, NRG = 160;
const RW = {
  cells: { n: 'Thunderstorms', s: 'Summer, tops to 43,000 ft', i: 0 },
  strat: { n: 'Steady rain', s: 'Melting layer at 6,500 ft', i: 1 },
  low: { n: 'Shallow snow', s: 'Tops at 7,000 ft', i: 2 },
  clear: { n: 'No rain', s: 'Clear night, inversion', i: 3 },
};
// Zellen: x Ost, z Süd (km), Radius, Obergrenze (km), Spitze (dBZ)
const RCELL = [[46, -30, 11, 13, 60], [-38, 24, 9, 11, 52], [62, 66, 11, 10.5, 50], [-78, -62, 10, 9.5, 46], [12, -84, 12, 12.5, 56], [-96, 58, 8, 6, 40]];
// unregelmässiges Muster 0…1 aus derselben Rauschtextur wie im Bild (Kachel 150 km)
const NDT = NOISE.image.data, wob = (x, z) => { const u = ((x / 150 % 1) + 1) % 1 * 512, v = ((z / 150 % 1) + 1) % 1 * 512, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = (m, n) => NDT[((j + n & 511) * 512 + (i + m & 511)) * 4]; return ((q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b) / 255; };
function dbz3(w, x, z, h) {
  if (w === 'clear' || h < 0) return 0;
  if (w === 'strat') { if (h > 7) return 0; const b = 20 + 14 * wob(x, z); return Math.max(0, h < 1.75 ? b : h < 2.25 ? b + 10 * Math.sin((h - 1.75) / 0.5 * Math.PI) : b - 2 - 4.6 * (h - 2.25)); }
  if (w === 'low') { const b = 13 + 15 * wob(x * 1.4, z * 1.4); return h > 2.1 ? 0 : b * (1 - smooth(h, 1.7, 2.1)); }
  let m = 0; for (const c of RCELL) { const dx = x - c[0], dz = z - c[1], k = 1 + 0.9 * (wob(x * 1.7, z * 1.7) - 0.5), q = Math.sqrt(dx * dx + dz * dz) / (c[2] * k * (1 + 0.04 * h)); if (q < 1.6) m = Math.max(m, c[4] * Math.exp(-q * q * 0.75) * (h < 5 ? 1 : 1 - 0.55 * (h - 5) / (c[3] - 5)) * (1 - smooth(h, c[3] - 1.2, c[3]))); }
  return m;
}
const RTX = { col: loadTex('albis.webp', 1), h: loadTex('albis-hoehe.webp') };
let AH = null, SHD = null;
texLoad.push(t => { if (t !== RTX.h) return; const c = document.createElement('canvas'), im = t.image; c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; AH = { n: c.width, d: new Float32Array(c.width * c.height).map((_, i) => { const r = d[i * 4] / 255; return r * r * 4.8; }) }; shield(); radKey = ''; if (LES) refresh(); });
function terr(x, z) { if (!AH) return 0; const u = clamp((x / 240 + 0.5) * AH.n - 0.5, 0, AH.n - 1.001), v = clamp((z / 240 + 0.5) * AH.n - 0.5, 0, AH.n - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = j * AH.n + i, d = AH.d; return (d[o] * (1 - a) + d[o + 1] * a) * (1 - b) + (d[o + AH.n] * (1 - a) + d[o + AH.n + 1] * a) * b; }
const rAt = i => (i + 0.5) / NRG * RD0, azX = (r, az) => r * Math.sin(az * DEG), azZ = (r, az) => -r * Math.cos(az * DEG);
// grösster Höhenwinkel des Geländes bis zur Entfernung r (Abschattung)
const terAng = (h, r) => Math.atan2(h - H0 - r * r / (2 * WX.KE), r) / DEG;
function shield() { SHD = new Float32Array(NAZ * NRG); for (let a = 0; a < NAZ; a++) { let m = -9; for (let i = 0; i < NRG; i++) { const r = rAt(i); if (r > 2.5) m = Math.max(m, terAng(terr(azX(r, a), azZ(r, a)), r)); SHD[a * NRG + i] = m; } } }
const duct = el => S.ducts && el < 1;
const bH = (r, el) => duct(el) ? H0 + r * Math.sin((el - 0.2) * DEG) - r * r / (2 * 0.62 * WX.RE) : WX.beamH(r, el, H0);
// ein Messwert: Mittel über den Strahl, minus Abschattung, plus Bodenechos
function gate(a, i, el) {
  const r = rAt(i), x = azX(r, a), z = azZ(r, a), hw = r * 0.5 * DEG, hc = bH(r, el); let Z = 0;
  const m = SHD ? (i ? SHD[a * NRG + i - 1] : -9) : -9, cut = duct(el) ? 0 : clamp(m - (el - 0.5), 0, 1); if (cut > 0.98) return 0;
  for (const [k, w] of [[-0.8, 0.2], [0, 0.6], [0.8, 0.2]]) { const d = dbz3(S.rw, x, z, hc + k * hw); if (d > 0) Z += w * Math.pow(10, d / 10); }
  let d = Z > 1 ? 10 * Math.log10(Z * (1 - cut)) : 0;
  if (S.clut || duct(el)) { const t = terr(x, z), over = t - (hc - hw); if (over > 0 && r > 2.5 && (S.clut || r > 25)) { const q = wob(x * 5, z * 5); if (duct(el)) { const m = wob(x * 1.3 + 40, z * 1.3) + 0.5 * (q - 0.5) - 0.0028 * Math.abs(r - 85); if (m > 0.5) d = Math.max(d, clamp(16 + 90 * (m - 0.5), 0, 46)); } else d = Math.max(d, clamp(30 + 26 * clamp(over / (2 * hw), 0, 1) + 22 * (q - 0.5), 12, 62)); } }
  return Math.max(0, d);
}
const PD = new Uint8Array(NAZ * NRG * 4), PT = new T.DataTexture(PD, NRG, NAZ, T.RGBAFormat); PT.wrapT = T.RepeatWrapping; PT.magFilter = PT.minFilter = T.LinearFilter;
let radKey = '';
function ppi() {
  const k = [S.rw, S.prod === 'max' ? 'm' : S.el, S.clut, S.ducts, !!SHD].join(); if (k === radKey) return; radKey = k; const els = S.prod === 'max' ? EL : [S.el];
  for (let a = 0; a < NAZ; a++) for (let i = 0; i < NRG; i++) { let m = 0; for (const e of els) m = Math.max(m, gate(a, i, e)); const o = (a * NRG + i) * 4; PD[o] = clamp(m / 80 * 255, 0, 255); PD[o + 1] = SHD && S.prod !== 'max' && !duct(S.el) ? 255 * clamp(SHD[a * NRG + i] - (S.el - 0.5), 0, 1) : 0; PD[o + 3] = 255; }
  PT.needsUpdate = true;
}
const GU = { uCol: { value: RTX.col }, uH: { value: RTX.h }, uP: { value: PT }, uOn: { value: 1 }, uAz: { value: 0 }, uDay: { value: 1 } };
const POLAR = 'vec2 pol(vec2 k){ return vec2(length(k) / 120.0, atan(k.x, k.y) / 6.2831853 + 0.5 / 360.0); }';
const rTer = new T.Mesh(new T.PlaneGeometry(200, 200, COARSE ? 260 : 400, COARSE ? 260 : 400).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: GU,
  vertexShader: `uniform sampler2D uH; varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; float r = texture2D(uH, uv).r; vec3 q = position; q.y = r * r * 4.8 * ${RY.toFixed(3)}; vP = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `uniform sampler2D uCol, uH, uP; uniform float uOn, uAz, uDay; varying vec2 vUv; varying vec3 vP; ${GL_DBZ} ${POLAR}
float hh(vec2 u){ float r = texture2D(uH, u).r; return r * r * 4.8; }
void main(){ vec3 c = pow(texture2D(uCol, vUv).rgb, vec3(0.8)); float e = 1.0 / 512.0; vec3 n = normalize(vec3(-(hh(vUv + vec2(e, 0.0)) - hh(vUv - vec2(e, 0.0))) * 2.0, 1.0, (hh(vUv + vec2(0.0, e)) - hh(vUv - vec2(0.0, e))) * 2.0)); c *= 0.55 + 0.6 * max(dot(n, normalize(vec3(-0.5, 0.75, 0.45))), 0.0); c = mix(c * vec3(0.25, 0.32, 0.5), c, uDay);
  vec2 k = vec2(vP.x, -vP.z) * 1.2, q = pol(k); if (uOn > 0.5 && q.x < 1.0) { vec4 t = texture2D(uP, q); c = mix(c, vec3(dot(c, vec3(0.33))) * 0.6, 0.6); vec4 d = dbzCol(t.r * 80.0); c = mix(c, vec3(0.05, 0.055, 0.07), t.g * 0.62); c = mix(c, d.rgb, d.a * 0.92); }
  float rr = length(k); float g = min(abs(rr - 40.0), min(abs(rr - 80.0), abs(rr - 119.4))) / fwidth(rr); c = mix(c, vec3(1.0), 0.6 * (1.0 - smoothstep(0.6, 1.8, g)));
  gl_FragColor = vec4(c, 1.0); }`, extensions: { derivatives: true } })); RDG.add(rTer);
mesh(new T.BoxGeometry(200, 4, 200), new T.MeshBasicMaterial({ color: 0x24344a }), RDG, [0, -2.06, 0]);
// Turm (stark vergrössert) mit Radom und Antenne
const TWR = group(RDG, [0, H0 * RY, 0]); { const st = mStd('#c9ced6', { roughness: 0.6 }); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) mesh(new T.CylinderGeometry(0.12, 0.16, 5, 8), st, TWR, [x * 0.8, 2.2, z * 0.8]); for (let k = 0; k < 4; k++) mesh(new T.BoxGeometry(1.8, 0.1, 1.8), st, TWR, [0, 0.8 + k * 1.1, 0]); mesh(new T.CylinderGeometry(1.5, 1.5, 0.35, 28), mStd('#8f98a5'), TWR, [0, 4.85, 0]); mesh(new T.SphereGeometry(1.55, 40, 24, 0, TAU, 0, Math.PI * 0.68), mStd('#f4f6f8', { roughness: 0.35 }), TWR, [0, 5.75, 0]); }
// Strahlkegel: Fläche in der Strahlmitte, Rand oben und unten, wandernder Strahl
const CN = 180, CR2 = 48, coneG = new T.BufferGeometry(), coneP = new Float32Array((CN + 1) * (CR2 + 1) * 3), coneQ = new Float32Array((CN + 1) * (CR2 + 1) * 2);
{ const ix = []; for (let a = 0; a <= CN; a++) for (let i = 0; i <= CR2; i++) { const o = a * (CR2 + 1) + i; coneQ[o * 2] = i / CR2; coneQ[o * 2 + 1] = a / CN + 0.5 / 360; if (a < CN && i < CR2) ix.push(o, o + 1, o + CR2 + 1, o + 1, o + CR2 + 2, o + CR2 + 1); } coneG.setAttribute('position', new T.BufferAttribute(coneP, 3)); coneG.setAttribute('aQ', new T.BufferAttribute(coneQ, 2)); coneG.setIndex(ix); }
const cone = new T.Mesh(coneG, new T.ShaderMaterial({ uniforms: { uP: GU.uP, uAz: GU.uAz }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute vec2 aQ; varying vec2 vQ; void main(){ vQ = aQ; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D uP; uniform float uAz; varying vec2 vQ; ${GL_DBZ}
void main(){ vec4 t = texture2D(uP, vQ); vec4 d = dbzCol(t.r * 80.0); float s = fract(uAz - vQ.y), tr = pow(1.0 - s, 7.0); float g = 1.0 - t.g; vec3 c = mix(vec3(0.35, 0.95, 0.65), d.rgb, d.a); float a = mix((0.10 + 0.22 * tr) * g, 0.72, d.a); if (vQ.x > 0.988) a = max(a, 0.6 * g); if (a < 0.01) discard; gl_FragColor = vec4(c, a); }` }));
cone.frustumCulled = false; cone.renderOrder = 8; RDG.add(cone);
const beamL = tubes(2.2); beamL.renderOrder = 9; RDG.add(beamL);
const beamG = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0x42e283, transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false })); beamG.frustumCulled = false; beamG.renderOrder = 9; RDG.add(beamG);
const rP = (r, az, h) => V(azX(r, az) * RK, h * RY, azZ(r, az) * RK);
function updCone() { const p = coneP; for (let a = 0; a <= CN; a++) for (let i = 0; i <= CR2; i++) { const r = Math.max(0.5, i / CR2 * RD0), q = rP(r, a / CN * 360, Math.max(0.05, bH(r, S.el))), o = (a * (CR2 + 1) + i) * 3; p[o] = q.x; p[o + 1] = q.y; p[o + 2] = q.z; } coneG.attributes.position.needsUpdate = true; }
// der Strahl selbst: 1° hoch, endet am Berg
function reach(az, el) { if (!SHD) return RD0; const a = ((Math.round(az) % 360) + 360) % 360; for (let i = 0; i < NRG; i++) { const r = rAt(i); if (duct(el) ? r > 20 && bH(r, el) < terr(azX(r, a), azZ(r, a)) : SHD[a * NRG + i] > el) return r; } return RD0; }
function updBeam(az) {
  const N = 30, R = reach(az, S.el), up = [], lo = [], mid = []; for (let i = 0; i <= N; i++) { const r = Math.max(0.6, i / N * R), hw = r * 0.5 * DEG, h = bH(r, S.el); up.push(rP(r, az, h + hw)); lo.push(rP(r, az, Math.max(h - hw, 0))); mid.push(rP(r, az, h)); }
  const pos = []; for (let i = 0; i < N; i++) for (const v of [up[i], lo[i], up[i + 1], lo[i], lo[i + 1], up[i + 1]]) pos.push(v.x, v.y, v.z); beamG.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); tubeGeo([{ p: up, c: '#42e283', a: 0.9 }, { p: lo, c: '#42e283', a: 0.9 }], beamL.geometry);
}
/* ---------- Niederschlag als Volumen ---------- */
const RVU = { uN: { value: NOISE }, uH: { value: RTX.h }, u3: VU.u3, uEye: { value: V(0, 0, 0) }, uInv: { value: new T.Matrix4() }, uW: { value: 0 }, uCl: { value: RCELL.map(c => new T.Vector4(c[0], c[1], c[2], c[3])) }, uPk: { value: RCELL.map(c => c[4]) }, uSteps: VU.uSteps };
const rVol = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: RVU, depthTest: false, depthWrite: false, transparent: true, blending: T.NoBlending, vertexShader: volMat.vertexShader,
  fragmentShader: `precision highp float; precision highp sampler3D; uniform sampler2D uH; uniform sampler3D u3; uniform vec3 uEye; uniform mat4 uInv; uniform int uW, uSteps; uniform vec4 uCl[6]; uniform float uPk[6]; in vec2 vN; out vec4 outC;
${GL_DBZ}
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
uniform sampler2D uN; float wob(float x, float z){ return textureLod(uN, vec2(x, z) / 150.0, 0.0).r; }
float D(vec3 k, float h){ if (uW == 1) { if (h > 7.0) return 0.0; float b = 20.0 + 14.0 * wob(k.x, k.z); return max(0.0, h < 1.75 ? b : h < 2.25 ? b + 10.0 * sin((h - 1.75) / 0.5 * 3.14159) : b - 2.0 - 4.6 * (h - 2.25)); }
  if (uW == 2) return (13.0 + 15.0 * wob(k.x * 1.4, k.z * 1.4)) * (1.0 - smoothstep(1.7, 2.1, h)); if (uW == 3) return 0.0;
  float m = 0.0, w = 1.0 + 0.9 * (wob(k.x * 1.7, k.z * 1.7) - 0.5); for (int i = 0; i < 6; i++) { vec4 c = uCl[i]; float q = distance(k.xz, c.xy) / (c.z * w * (1.0 + 0.04 * h)); m = max(m, uPk[i] * exp(-q * q * 0.75) * (h < 5.0 ? 1.0 : 1.0 - 0.55 * (h - 5.0) / (c.w - 5.0)) * (1.0 - smoothstep(c.w - 1.2, c.w, h))); } return m; }
void main(){ vec4 f = uInv * vec4(vN, 1.0, 1.0); vec3 rd = normalize(f.xyz / f.w - uEye), ro = uEye; rd = mix(rd, vec3(1e-4), vec3(lessThan(abs(rd), vec3(1e-5)))); float ht = uW == 0 ? 33.5 : uW == 1 ? 17.5 : 5.4;
  vec3 a = (vec3(-100.0, 0.0, -100.0) - ro) / rd, b = (vec3(100.0, ht, 100.0) - ro) / rd, lo = min(a, b), hi = max(a, b); float tn = max(max(max(lo.x, lo.y), lo.z), 0.0), tf = min(min(hi.x, hi.y), hi.z); if (tf <= tn || uW == 3) { outC = vec4(0.0); return; }
  float st = clamp((tf - tn) / float(uSteps), 0.3, 2.6), t = tn + st * hash(gl_FragCoord.xy), T = 1.0; vec3 col = vec3(0.0);
  for (int i = 0; i < 130; i++) { if (t > tf || T < 0.03) break; vec3 p = ro + rd * t; float r = texture(uH, vec2(p.x, -p.z) / 200.0 + 0.5).r; if (p.y < r * r * 4.8 * ${RY.toFixed(3)}) break;
    float n = texture(u3, p / 17.0).r, d = D(vec3(p.x, 0.0, p.z) * 1.2, p.y / ${RY.toFixed(3)}) + (n - 0.55) * 16.0;
    if (d > 10.0) { vec4 c = dbzCol(d); float s = D(vec3(p.x - 2.0, 0.0, p.z + 1.6) * 1.2, (p.y + 2.5) / ${RY.toFixed(3)}); float al = 1.0 - exp(-st * (uW == 0 ? 0.03 + 0.0016 * (d - 10.0) * (d - 10.0) * 0.35 : 0.018 + 0.0012 * max(d - 18.0, 0.0))); vec3 k = mix(c.rgb, vec3(0.92, 0.95, 1.0), d < 20.0 ? 0.5 : 0.12) * (1.12 - 0.010 * s); col += T * al * k; T *= 1.0 - al; }
    t += st; }
  outC = vec4(col, 1.0 - T); }` });
let sweep = 0;
function updRadar() {
  const on = S.mode === 'radar'; RDG.visible = on; if (!on) return; ppi(); GU.uOn.value = S.view === 'tower' ? 0 : 1; cone.visible = S.prod === 'ppi'; beamG.visible = beamL.visible = S.prod === 'ppi'; if (cone.visible) updCone(); RVU.uW.value = RW[S.rw].i; GU.uDay.value = S.rw === 'clear' ? 0.15 : 1; if (!S.spin) { sweep = S.az; GU.uAz.value = sweep / 360; updBeam(sweep); }
}
function animRadar(dt) { if (S.mode !== 'radar' || !S.spin) return; sweep = (sweep + dt * 36) % 360; GU.uAz.value = sweep / 360; if (S.prod === 'ppi') updBeam(sweep); }

/* ---------- Schnitte als Zeichnung im Menü ---------- */
const ink = () => isDark() ? ['#eaf1fb', '#8fa0bc', '#22355a', '#0c1628'] : ['#0e1b2c', '#5a6b80', '#dce5f0', '#f3f7fc'];
// RHI: senkrechter Schnitt in Richtung az, echter Niederschlag, Gelände und die acht Elevationen
function drawRHI(c) {
  const g = c.getContext('2d'), W = c.width, H = c.height, I = ink(), L = 62, B = 46, R = 12, T0 = 14, HM = 14, X = r => L + r / RD0 * (W - L - R), Yh = h => H - B - h / HM * (H - B - T0); g.fillStyle = I[3]; g.fillRect(0, 0, W, H);
  g.save(); g.beginPath(); g.rect(L, T0, W - L - R, H - B - T0); g.clip();
  for (let r = 0; r < RD0; r += 1) for (let h = 0; h < HM; h += 0.2) { const q = WX.dbzCol(dbz3(S.rw, azX(r + 0.5, S.az), azZ(r + 0.5, S.az), h + 0.1)); if (q) { g.fillStyle = q[1]; g.globalAlpha = 0.75; g.fillRect(X(r), Yh(h + 0.2), X(1) - X(0) + 0.7, Yh(0) - Yh(0.2) + 0.7); } } g.globalAlpha = 1;
  for (const e of EL) { const on = e === S.el, R1 = reach(S.az, e); g.beginPath(); for (let r = 0; r <= R1; r += 2) g.lineTo(X(r), Yh(bH(r, e) + r * 0.5 * DEG)); for (let r = R1; r >= 0; r -= 2) g.lineTo(X(r), Yh(bH(r, e) - r * 0.5 * DEG)); g.closePath(); g.fillStyle = on ? 'rgba(20,170,90,.38)' : isDark() ? 'rgba(200,215,235,.10)' : 'rgba(40,60,90,.09)'; g.fill(); g.strokeStyle = on ? '#0f9d58' : isDark() ? 'rgba(200,215,235,.4)' : 'rgba(40,60,90,.35)'; g.lineWidth = on ? 2.5 : 1; g.stroke(); }
  g.beginPath(); g.moveTo(X(0), Yh(0)); for (let r = 0; r <= RD0; r += 0.5) g.lineTo(X(r), Yh(terr(azX(r, S.az), azZ(r, S.az)))); g.lineTo(X(RD0), Yh(0)); g.fillStyle = isDark() ? '#5c5144' : '#7d6e5c'; g.fill(); g.restore();
  g.fillStyle = I[1]; g.font = '600 19px Inter, system-ui, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; for (let f = 0; f <= 40; f += 10) { const y = Yh(f * 1000 / WX.FTM / 1000); g.fillText(f, L - 8, y); g.strokeStyle = I[2]; g.lineWidth = 1; g.beginPath(); g.moveTo(L, y); g.lineTo(W - R, y); g.globalAlpha = 0.6; g.stroke(); g.globalAlpha = 1; } g.textAlign = 'center'; for (let r = 40; r < 120; r += 40) g.fillText(r + ' km', X(r), H - B + 16); g.fillText('1,000 ft above sea level · distance from the radar', L + (W - L - R) / 2, H - 10);
}
// Schnitt durch die Wetterkarte mit den Streifen der Messgeräte
const cutX = { x: null };
function drawCutCv(c) {
  const g = c.getContext('2d'), W = c.width, H = c.height, I = ink(), L = 62, R = 10, SH = 26, T0 = 8 + 3 * (SH + 6), B = 30, HM = 14, col = columns(-990, S.cn, 990, S.cn), n = col.length, X = i => L + i / (n - 1) * (W - L - R), Yh = h => H - B - h / HM * (H - B - T0), w = X(1) - X(0) + 0.8; g.fillStyle = I[3]; g.fillRect(0, 0, W, H);
  g.fillStyle = isDark() ? '#13264a' : '#d5e6f7'; g.fillRect(L, T0, W - L - R, H - B - T0); const fill = (i, lo, hi, a, k) => { if (a < 0.02 || hi <= lo) return; g.globalAlpha = Math.min(1, a); g.fillStyle = k; g.fillRect(X(i), Yh(hi), w, Yh(lo) - Yh(hi)); g.globalAlpha = 1; };
  col.forEach((q, i) => { const s = sense(q), lum = Math.round(s.gv * 255), li = Math.round(s.gi * 255), d = WX.dbzCol(q.dbz);
    fill(i, q.it - 0.4 - 0.12 * Math.min(q.itau, 10), q.it, q.itau / 6 + (q.itau > 0.3 ? 0.15 : 0), '#fff'); fill(i, q.mb, q.mt, WX.ss(1.5, 14, q.mtau) * 0.95, '#c4ccd8'); fill(i, 0.9, q.ct, WX.ss(4, 20, q.ctau), '#f4f6fa'); fill(i, q.lb, q.lt, WX.ss(1, 6, q.ltau) * 0.95, '#aab6c6'); if (d) fill(i, q.h, Math.max(1, 1.2), 0.8, d[1]); fill(i, 0, Math.max(0.12, q.h), 1, q.water > 0.5 ? '#2a6fb5' : '#7d6e5c');
    g.fillStyle = `rgb(${lum},${lum},${lum})`; g.fillRect(X(i), 6, w, SH); g.fillStyle = `rgb(${li},${li},${li})`; g.fillRect(X(i), 12 + SH, w, SH); g.fillStyle = d ? d[1] : '#2c333d'; g.fillRect(X(i), 18 + 2 * SH, w, SH); });
  g.font = '700 18px Inter, system-ui, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = I[0]; ['VIS', 'IR', 'Radar'].forEach((t, k) => g.fillText(t, L - 6, 6 + k * (SH + 6) + SH / 2)); g.fillStyle = I[1]; g.font = '600 18px Inter, system-ui, sans-serif'; for (const f of [10, 20, 30, 40]) { const y = Yh(f / WX.FTM); g.fillText(f, L - 8, y); g.strokeStyle = 'rgba(90,110,140,.3)'; g.beginPath(); g.moveTo(L, y); g.lineTo(W - R, y); g.stroke(); }
  g.textAlign = 'center'; g.fillText('west · height in 1,000 ft · east', L + (W - L - R) / 2, H - 12); if (S.mark && Math.abs(S.pn - S.cn) < 25) { const x = L + (S.px + 990) / 1980 * (W - L - R); g.strokeStyle = '#ff2f86'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 6); g.lineTo(x, H - B); g.stroke(); }
}
