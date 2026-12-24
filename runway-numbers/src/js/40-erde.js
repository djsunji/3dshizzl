// Erde: Tagbild, Linien gleicher Missweisung je Jahr (Feld als Bild je Epoche, dazwischen linear), Bahn des Magnetpols, Orte, Schnitt bis zum Kern.
const FW = 180, FH = 91, fTex = {};
function epochTex(k) {
  if (fTex[k]) return fTex[k]; const c = FELD.c[k], N = FELD.n, d = new Uint16Array(FW * FH * 4), H = T.DataUtils.toHalfFloat, CM = [], SM = []; for (let i = 0; i < FW; i++) { CM[i] = []; SM[i] = []; for (let m = 0; m <= N; m++) { CM[i][m] = cosD(m * (-180 + 2 * i)); SM[i][m] = sinD(m * (-180 + 2 * i)); } }
  for (let j = 0; j < FH; j++) { const la = clamp(-90 + 2 * j, -89.99, 89.99), st = cosD(la), L = legendre(sinD(la), st, N), Xc = Array(N + 1).fill(0), Xs = Array(N + 1).fill(0), Yc = Array(N + 1).fill(0), Ys = Array(N + 1).fill(0); let q = 0;
    for (let n = 1; n <= N; n++) for (let m = 0; m <= n; m++) { const g = c[q++], h = c[q++]; Xc[m] += g * L.D[n][m]; Xs[m] += h * L.D[n][m]; Yc[m] -= h * m * L.P[n][m] / st; Ys[m] += g * m * L.P[n][m] / st; }
    for (let i = 0; i < FW; i++) { let X = 0, Y = 0; for (let m = 0; m <= N; m++) { X += Xc[m] * CM[i][m] + Xs[m] * SM[i][m]; Y += Yc[m] * CM[i][m] + Ys[m] * SM[i][m]; } const lo = (-180 + 2 * i) * DEG, p = la * DEG, k4 = (j * FW + i) * 4; X /= 1000; Y /= 1000;
      d[k4] = H(-Math.sin(p) * Math.cos(lo) * X - Math.sin(lo) * Y); d[k4 + 1] = H(Math.cos(p) * X); d[k4 + 2] = H(Math.sin(p) * Math.sin(lo) * X - Math.cos(lo) * Y); d[k4 + 3] = H(1); } }
  const t = new T.DataTexture(d, FW, FH, T.RGBAFormat, T.HalfFloatType); t.magFilter = t.minFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; t.needsUpdate = true; return fTex[k] = t;
}
const earthU = { tDay: { value: null }, tNight: { value: null }, tWater: { value: null }, tF0: { value: null }, tF1: { value: null }, uMix: { value: 0 }, uSun: { value: sunDir }, uIso: { value: 0 }, uStep: { value: 10 }, uCut: { value: 0 } };
function setEpoch() { const y = clamp(S.year, Y0, Y1); let k = 1; while (k < FELD.y.length - 1 && y > FELD.y[k]) k++; earthU.tF0.value = epochTex(k - 1); earthU.tF1.value = epochTex(k); earthU.uMix.value = (y - FELD.y[k - 1]) / (FELD.y[k] - FELD.y[k - 1]); }
// Keil für den Schnitt: weg ist, was vor beiden Ebenen liegt (x > 0 und z > 0 im gedrehten Bild)
const CUTA = -30 * DEG, CUT_GLSL = `bool inCut(vec3 p){ vec3 q = vec3(p.x * ${Math.cos(CUTA).toFixed(5)} + p.z * ${Math.sin(CUTA).toFixed(5)}, p.y, -p.x * ${Math.sin(CUTA).toFixed(5)} + p.z * ${Math.cos(CUTA).toFixed(5)}); return q.x > 0.0 && q.z > 0.0; }`;
const earth = new T.Mesh(new T.SphereGeometry(RE, 200, 120), new T.ShaderMaterial({ uniforms: earthU, vertexShader: 'varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(position); vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDay, tNight, tWater, tF0, tF1; uniform float uMix, uIso, uStep, uCut; uniform vec3 uSun; varying vec3 vN; varying vec3 vW; const float PI = 3.14159265; ${CUT_GLSL}
vec3 fv(vec3 n){ float la = asin(clamp(n.y, -1.0, 1.0)), lo = atan(-n.z, n.x); vec2 u = vec2(lo / (2.0 * PI) + 0.5 + 0.5 / ${FW}.0, (la / PI + 0.5) * ${(90 / 91).toFixed(6)} + 0.5 / ${FH}.0); return mix(textureLod(tF0, u, 0.0).xyz, textureLod(tF1, u, 0.0).xyz, uMix); }
float dec(vec3 n){ float r = max(length(n.xz), 1e-5); vec3 e = vec3(n.z, 0.0, -n.x) / r, h = fv(n); vec3 no = cross(n, e); return atan(dot(h, e), dot(h, no)); }
float wr(float a){ return a - 2.0 * PI * floor(a / (2.0 * PI) + 0.5); }
void main(){ if (uCut > 0.5 && inCut(vW)) discard; vec3 N = normalize(vN); float la = asin(clamp(N.y, -1.0, 1.0)), lo = atan(-N.z, N.x); vec2 uv = vec2(fract(lo / (2.0 * PI) + 0.5), clamp(la / PI + 0.5, 0.012, 0.992));
  vec3 dx = dFdx(vN), dy = dFdy(vN); float px = 0.5 * (length(dx) + length(dy)), lod = log2(max(px * 4096.0 / (2.0 * PI), 1.0)); vec3 L = normalize(uSun), W = normalize(cameraPosition - vW);
  vec3 dc = textureLod(tDay, uv, lod).rgb; float w = textureLod(tWater, uv, max(lod - 2.0, 0.0)).r; float nl = dot(N, L), day = smoothstep(-0.12, 0.18, nl); vec3 nc = textureLod(tNight, uv, max(lod - 1.0, 0.0)).rgb; float city = smoothstep(0.28, 0.75, dot(nc, vec3(0.45, 0.45, 0.1)));
  vec3 c = mix(dc * vec3(0.24, 0.29, 0.40) + vec3(1.0, 0.74, 0.38) * city * 0.7, dc * (0.5 + 0.62 * max(nl, 0.0)), day); c += vec3(1.0, 0.95, 0.85) * pow(max(dot(N, normalize(L + W)), 0.0), 60.0) * 0.22 * w * day;
  if (uIso > 0.01) { float a = dec(N), st = radians(uStep); vec3 e1 = normalize(cross(N, vec3(0.31, 0.2, 0.93))), e2 = cross(N, e1); const float E = 0.004; float g = length(vec2(wr(dec(normalize(N + e1 * E)) - a), wr(dec(normalize(N + e2 * E)) - a))) / E, pw = px * g + 1e-6;
    float k = floor(a / st + 0.5), d = abs(a - st * k) / pw, z = abs(a) / pw, ok = 1.0 - smoothstep(0.10, 0.35, pw / st); vec3 tint = a > 0.0 ? vec3(1.0, 0.55, 0.12) : vec3(0.16, 0.50, 1.0); float far = smoothstep(0.0, radians(25.0), abs(a));
    c = mix(c, mix(c, tint, 0.55) , (0.18 + 0.32 * far) * uIso); c = mix(c, tint * 1.05 + 0.12, (1.0 - smoothstep(0.5, 1.5, d)) * 0.85 * ok * uIso); c = mix(c, vec3(1.0, 0.98, 0.86), (1.0 - smoothstep(1.4, 2.6, z)) * step(abs(a), 1.0) * uIso); }
  float fr = pow(1.0 - max(dot(N, W), 0.0), 2.6); c = mix(c, vec3(0.42, 0.66, 1.0), fr * 0.55 * (0.3 + 0.7 * day)); gl_FragColor = vec4(c, 1.0); }` }));
scene.add(earth);
earthU.tDay.value = texL.load('../navigationsglobus/earth.webp', t => { aniso(t); t.wrapS = T.RepeatWrapping; loaded(); }, undefined, loaded); earthU.tNight.value = texL.load('../gnss/earth-night.webp', loaded, undefined, loaded); earthU.tWater.value = texL.load('../gnss/earth-water.webp', loaded, undefined, loaded);
sunDir.set(...vOf([28, -30])).normalize();
/* ---------- Kern: Schnittflächen, flüssiges Eisen, Feldlinien ---------- */
const CORE = new T.Group(); scene.add(CORE); const coreU = { uT: { value: 0 } };
{
  const vs = 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }', N3 = `float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); } float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); } float fb3(vec3 p){ return n3(p) * 0.55 + n3(p * 2.1 + 3.0) * 0.28 + n3(p * 4.3 + 7.0) * 0.17; }`;
  // Mantel: Ringfläche; äusserer Kern: Ringfläche mit Strömung; innerer Kern: Kugel
  const cutM = new T.ShaderMaterial({ uniforms: coreU, side: T.DoubleSide, vertexShader: vs, fragmentShader: `uniform float uT; varying vec3 vP; ${N3}
void main(){ float r = length(vP); if (r > ${RE.toFixed(3)}) discard; vec3 c; if (r > 3.48) { float u = (r - 3.48) / 2.89; c = mix(vec3(0.72, 0.24, 0.08), vec3(0.42, 0.20, 0.13), smoothstep(0.0, 0.75, u)); c *= 0.82 + 0.36 * fb3(vP * 1.6); c = mix(c, vec3(0.30, 0.25, 0.22), smoothstep(6.30, 6.33, r)); c = mix(c, vec3(1.0, 0.72, 0.35), exp(-abs(r - 3.48) * 14.0) * 0.8); }
  else { float a = atan(vP.y, length(vP.xz)); vec3 q = vP * 1.35; q += 1.1 * vec3(fb3(q + uT * 0.10), fb3(q + 5.0 - uT * 0.08), fb3(q + 9.0 + uT * 0.07)); float f = fb3(q * 1.5 + vec3(0.0, uT * 0.12, 0.0)); c = mix(vec3(0.80, 0.16, 0.02), vec3(1.0, 0.62, 0.10), smoothstep(0.25, 0.62, f)); c = mix(c, vec3(1.0, 0.92, 0.55), smoothstep(0.58, 0.82, f)); c *= 0.9 + 0.2 * sin(a * 2.0); }
  gl_FragColor = vec4(c, 1.0); }` });
  const half = a => { const g = new T.CircleGeometry(RE, 96, -Math.PI / 2, Math.PI), m = new T.Mesh(g, cutM); m.rotation.y = a; CORE.add(m); }; half(-CUTA); half(-CUTA - Math.PI / 2);
  const inn = new T.Mesh(new T.SphereGeometry(1.22, 64, 40), new T.ShaderMaterial({ uniforms: coreU, vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float d = max(dot(vN, vV), 0.0); gl_FragColor = vec4(mix(vec3(1.0, 0.72, 0.30), vec3(1.0, 0.97, 0.84), d), 1.0); }' })); CORE.add(inn);
}
const fieldL = (() => { const L = [], ax = V(...vOf([80.7, -72.7])), e1 = V(0, 1, 0).cross(ax).normalize(), e2 = ax.clone().cross(e1); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, d = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)); for (const s of [1.5, 2.3]) { const p = [], l0 = Math.acos(Math.sqrt(1 / s)); for (let i = 0; i <= 60; i++) { const l = lerp(-l0, l0, i / 60), r = RE * s * Math.cos(l) ** 2; p.push(d.clone().multiplyScalar(r * Math.cos(l)).addScaledVector(ax, r * Math.sin(l))); } L.push({ p, c: '#8fc4ff', w: 2 }); } } const m = lineMesh(L, { op: 0.7 }); return m; })();
/* ---------- Bahn des Magnetpols ---------- */
const PTR = []; { let s = [76, -101]; for (let y = Y1; y >= Y0; y--) { s = dipPole(y, y === Y1 ? [85, 135] : s); PTR.push({ y, ll: s }); } PTR.reverse(); }
const poleAt = y => { const k = clamp(y - Y0, 0, PTR.length - 1.0001), i = Math.floor(k), a = vOf(PTR[i].ll), b = vOf(PTR[i + 1].ll), u = k - i; return llOf(a.map((q, j) => lerp(q, b[j], u))); };
const trackBg = lineMesh([{ p: PTR.map(q => ballOf(q.ll, 0.02)), c: '#071630', w: 8 }], { op: 0.75 }), trackL = lineMesh([{ p: PTR.map(q => ballOf(q.ll, 0.025)), c: COL.m, w: 4 }], { order: 7 });
const sprT = cnvT(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(0.28, '#fff'); g.addColorStop(0.34, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
const dotS = (c, s) => { const m = new T.Sprite(new T.SpriteMaterial({ map: sprT, color: c, transparent: true, depthWrite: false, toneMapped: false })); m.userData.s = s; m.renderOrder = 8; scene.add(m); return m; };
const mPole = dotS('#ffa02e', 0.034), gPole = dotS('#37d67a', 0.026), SITE = Object.keys(SITES).map(k => { const d = dotS('#ffffff', 0.020); d.position.copy(ballOf(SITES[k].ll, 0.03)); d.userData.k = k; return d; }), TICK = PTR.filter(q => q.y % (Y1 - Y0 > 40 ? 20 : 1) === 0).map(q => { const d = dotS('#ffd9a3', 0.012); d.position.copy(ballOf(q.ll, 0.03)); d.userData.y = q.y; return d; });
gPole.position.copy(ballOf([90, 0], 0.03));
function updEarth(now) {
  setEpoch(); const core = S.view === 'core'; earthU.uCut.value = core ? 1 : 0; CORE.visible = fieldL.visible = core; coreU.uT.value = now / 1000; earthU.uIso.value = S.map === 'var' && !core ? 1 : 0; earthU.uStep.value = S.view === 'europe' ? 2 : 10;
  const p = poleAt(S.year), tr = S.track && !core; mPole.position.copy(ballOf(p, 0.04)); mPole.visible = !core; gPole.visible = !core; trackBg.visible = trackL.visible = tr; for (const d of TICK) d.visible = tr; for (const d of SITE) { d.visible = S.sites && !core; d.material.color.set(d.userData.k === S.site ? '#4fb3ff' : '#ffffff'); }
  for (const d of [mPole, gPole, ...SITE, ...TICK]) { const q = camera.position.distanceTo(d.position); d.scale.setScalar(q * d.userData.s * (phone() ? 1.3 : 1)); }
}
