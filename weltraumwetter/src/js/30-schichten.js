// Karten über dem Globus (HF-Dämpfung, Elektroneninhalt, Szintillation, Gebiete der Meldung), Polarlicht, Magnetosphäre.

/* ---------- Kartenschale: Werte aus dem Rechenkern als Bild, 3° Raster ---------- */
const LW = 120, LH = 61, LDAT = new Uint8Array(LW * LH * 4), LTEX = new T.DataTexture(LDAT, LW, LH, T.RGBAFormat); LTEX.wrapS = T.RepeatWrapping; LTEX.minFilter = LTEX.magFilter = T.LinearFilter;
const layU = { tL: { value: LTEX }, uKind: { value: 0 }, uOp: { value: 0 }, uSun: { value: sunDir } };
// hf: R = Verlust eines Sprungs (60 dB = 1), G = Frequenz über der MUF; tec: 200 TECU = 1; sci: 2 (SEV) = 0,8
const layer = new T.Mesh(new T.SphereGeometry(1, 192, 96), new T.ShaderMaterial({ uniforms: layU, transparent: true, depthWrite: false,
  vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(position); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tL; uniform float uKind; uniform float uOp; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){ vec2 q = vec2(vUv.x + ${(0.5 / LW).toFixed(6)}, (vUv.y * ${LH - 1}.0 + 0.5) / ${LH}.0); vec4 d = texture2D(tL, q); float v = d.r, a; vec3 c; vec3 A = vec3(1.0, 0.72, 0.16), R = vec3(1.0, 0.20, 0.27), P = vec3(0.92, 0.20, 0.62);
  if (uKind < 0.5) { c = mix(mix(A, R, smoothstep(0.24, 0.5, v)), P, smoothstep(0.8, 1.0, v) * 0.6); a = 0.08 * smoothstep(0.01, 0.08, v) + 0.46 * smoothstep(0.08, 0.5, v); c = mix(vec3(1.0, 0.92, 0.6), c, smoothstep(0.02, 0.2, v)); float e = smoothstep(0.35, 0.65, d.g) * (1.0 - smoothstep(0.2, 0.6, v)); c = mix(c, vec3(0.62, 0.50, 1.0), e); a = max(a, e * 0.42); }
  else if (uKind < 1.5) { c = mix(vec3(0.08, 0.32, 0.85), vec3(0.10, 0.80, 0.75), smoothstep(0.04, 0.32, v)); c = mix(c, A, smoothstep(0.34, 0.625, v)); c = mix(c, R, smoothstep(0.64, 0.86, v)); c = mix(c, P, smoothstep(0.9, 1.0, v)); a = 0.10 + 0.52 * smoothstep(0.03, 0.55, v); }
  else { c = mix(vec3(0.25, 0.75, 1.0), A, smoothstep(0.2, 0.42, v)); c = mix(c, R, smoothstep(0.62, 0.82, v)); a = 0.68 * smoothstep(0.08, 0.5, v); }
  float f = max(dot(normalize(vN), normalize(cameraPosition - vW)), 0.0); gl_FragColor = vec4(c, a * uOp * mix(1.25, 1.0, f)); }` })); layer.renderOrder = 2; layer.visible = false; scene.add(layer);
const HOP0 = 2000; let layKey = '', layT = 0;
function fillLayer(kind, e) {
  const sD = 2 * secD(HOP0), sF = secF(HOP0); let k = 0;
  for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++, k += 4) {
    const ll = [-90 + j * 3, -180 + i * 3]; let r = 0, g = 0;
    if (kind === 'hf') { r = absV(S.f, ll, e) * sD / 60; g = S.f > foF2(ll, e) * sF ? 1 : 0; } else if (kind === 'tec') r = vtec(ll, e) / 200; else r = scint(ll, e) * 0.4;
    LDAT[k] = clamp(r, 0, 1) * 255; LDAT[k + 1] = g * 255; LDAT[k + 3] = 255;
  }
  LTEX.needsUpdate = true;
}
const layKind = () => S.mode === 'adv' ? 'adv' : S.mode === 'storm' ? (S.view === 'sun' || S.view === 'field' ? 'none' : S.layer) : S.mode === 'hf' ? (S.com === 'hf' ? 'hf' : 'none') : S.layer === 'sci' ? 'sci' : 'tec';
function placeLayer(e, now) {
  const k = layKind(), on = k === 'hf' || k === 'tec' || k === 'sci', key = on ? [k, S.f, e.utc.toFixed(2), Math.log10(e.xf).toFixed(2), Math.sqrt(e.J).toFixed(1), e.kp.toFixed(1), e.dep.toFixed(2), e.ts.toFixed(2), e.sc].join() : '';
  layer.visible = on; layU.uOp.value = S.view === 'link' ? 0.22 : S.view === 'sky' ? 0.4 : 1; if (!on) return; layU.uKind.value = k === 'hf' ? 0 : k === 'tec' ? 1 : 2; layer.scale.setScalar(k === 'hf' ? RD : RF);
  if (key !== layKey && (now - layT > 180 || !layKey)) { layKey = key; layT = now; fillLayer(k, e); }
}

/* ---------- Gebiete der Meldung ---------- */
const AC = document.createElement('canvas'); AC.width = 1440; AC.height = 720; const ATEX = new T.CanvasTexture(AC); ATEX.wrapS = T.RepeatWrapping;
const area = new T.Mesh(new T.SphereGeometry(RE + 0.035, 192, 96), new T.MeshBasicMaterial({ map: ATEX, transparent: true, depthWrite: false })); area.renderOrder = 2; area.visible = false; scene.add(area);
// A: [{ l: 1 | 2, p: [[lat, lon] …] } oder { l, day: true }]; Bänder laufen von −180 bis 180
function paintArea(A, utc) {
  const g = AC.getContext('2d'), X = l => (l + 180) * 4, Y = p => (90 - p) * 4; g.clearRect(0, 0, 1440, 720);
  for (const a of A) {
    const c = a.l === 2 ? '255,63,92' : '255,176,46', ring = !a.day && Math.max(...a.p.map(q => q[1])) - Math.min(...a.p.map(q => q[1])) > 359, path = (off, out) => { g.beginPath(); if (a.day) { const s = sunLL(utc); for (let i = 0; i <= 360; i++) { const lo = -180 + i, la = Math.atan(-Math.cos((lo - s[1]) * DEG) / Math.tan(s[0] * DEG)) / DEG; i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)); } g.lineTo(1440, 0); g.lineTo(0, 0); } else a.p.forEach((q, i) => { const lo = out && ring ? q[1] * 1.15 : q[1], la = out && ring && Math.abs(q[0]) > 89 ? q[0] * 1.1 : q[0]; i ? g.lineTo(X(lo) + off, Y(la)) : g.moveTo(X(lo) + off, Y(la)); }); g.closePath(); };
    for (const off of a.day ? [0] : [0, 1440, -1440]) { path(off); g.fillStyle = `rgba(${c},0.42)`; g.fill(); if (a.l === 2) { g.save(); g.clip(); g.strokeStyle = `rgba(${c},0.55)`; g.lineWidth = 5; for (let x = -720; x < 1440; x += 26) { g.beginPath(); g.moveTo(x, 720); g.lineTo(x + 720, 0); g.stroke(); } g.restore(); } if (ring && off) continue; path(off, true); g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke(); }
  }
  ATEX.needsUpdate = true;
}

/* ---------- Polarlicht: Vorhänge auf dem Oval, 100 bis 280 km hoch (dreifach) ---------- */
const auU = { uSun: { value: sunDir }, uKp: { value: 2 }, uT: { value: 0 }, uOp: { value: 1 } };
const aurora = (() => {
  const N = 900, K = 6, P = [], I = []; for (const h of [1, -1]) for (let k = 0; k < K; k++) { const b = P.length / 4; for (let i = 0; i <= N; i++) for (const y of [0, 1]) P.push(i / N * TAU, y, k / (K - 1), h); for (let i = 0; i < N; i++) { const a = b + i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const g = new T.BufferGeometry(); g.setAttribute('aP', new T.Float32BufferAttribute(P, 4)); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P.length / 4 * 3), 3)); g.setIndex(I);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: auU, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: `attribute vec4 aP; uniform vec3 uSun; uniform float uKp; uniform float uT; varying vec2 vQ; varying float vD; varying float vK; ${MAGGL}
void main(){ vec3 e1 = normalize(uSun - AX * dot(uSun, AX)), e2 = cross(AX, e1); float f = aP.x, k = aP.z, w = 3.0 + 0.9 * uKp;
  float wob = sin(f * 7.0 + k * 9.0 + uT * 0.10) * 0.9 + sin(f * 17.0 - uT * 0.17 + k * 23.0) * 0.45 + sin(f * 43.0 + uT * 0.3 + k * 5.0) * 0.16;
  float m = radians(66.5 - 2.04 * uKp + 4.0 * (1.0 + cos(f)) + k * w + wob); vec3 d = AX * sin(m) * aP.w + (e1 * cos(f) + e2 * sin(f)) * cos(m); vD = dot(d, uSun); vK = k; vQ = vec2(f, aP.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(d * (6.371 + mix(0.30, 0.55 + 0.045 * uKp, aP.y)), 1.0); }`,
    fragmentShader: `uniform float uKp; uniform float uT; uniform float uOp; varying vec2 vQ; varying float vD; varying float vK; float h(float x){ return fract(sin(x * 127.1) * 43758.5453); } float n(float x){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h(i), h(i + 1.0), f); }
void main(){ float x = vQ.x * 57.3, ray = 0.35 + 0.65 * n(x * 2.3 + uT * 0.6 + vK * 31.0) * n(x * 7.1 - uT * 0.35 + vK * 17.0) * 1.8, big = smoothstep(0.25, 0.75, n(x * 0.11 + uT * 0.05 + vK * 7.0)); float y = vQ.y, p = smoothstep(0.0, 0.06, y) * exp(-y * 3.2);
  float s = smoothstep(3.0, 9.0, uKp); vec3 c = mix(vec3(0.20, 1.0, 0.48), vec3(1.0, 0.22, 0.38), smoothstep(0.35, 0.85, y) * (0.35 + 0.65 * s)); p += s * 0.22 * smoothstep(0.35, 0.6, y) * (1.0 - y);
  float a = p * ray * (0.25 + 0.75 * big) * (0.10 + 0.085 * uKp) * mix(1.0, 0.06, smoothstep(-0.12, 0.12, vD)) * uOp; gl_FragColor = vec4(c, a); }` }));
  m.frustumCulled = false; m.renderOrder = 4; scene.add(m); return m;
})();

/* ---------- Magnetosphäre: Feldlinien (Dipol, gestaucht und gezogen), Magnetopause, Sonnenwind ---------- */
const FIELD = (() => {
  const ax = V(...AXIS), e1 = V(0, 1, 0).cross(ax).normalize(), e2 = V(0, 0, 0).crossVectors(ax, e1), L = [];
  for (const [ls, n] of [[2.2, 12], [4, 12], [7, 16], [11, 16]]) for (let k = 0; k < n; k++) { const a = (k + (ls === 4 || ls === 11 ? 0.5 : 0)) / n * TAU, er = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)), l0 = Math.acos(Math.sqrt(1 / ls)), p = []; for (let i = 0; i <= 84; i++) { const la = -l0 + 2 * l0 * i / 84, r = ls * Math.cos(la) ** 2 * RE; p.push(er.clone().multiplyScalar(r * Math.cos(la)).addScaledVector(ax, r * Math.sin(la))); } L.push({ p, c: '#5b9dff', w: 1.5 }); }
  const m = lineMesh(L, { op: 0.5 }); m.U.uWarp.value = 1; return m;
})();
const MAG = new T.Group(); HELIO.add(MAG);   // in Einheiten für Rs = 10 Erdradien, dann skaliert
const shue = th => 10 * RE * Math.pow(2 / (1 + Math.cos(th)), 0.58);
const MU = { uC: { value: new T.Color('#4f8dff') } };
{ const pts = []; for (let i = 0; i <= 60; i++) { const th = i / 60 * 2.2, r = shue(th); pts.push(new T.Vector2(r * Math.sin(th), r * Math.cos(th))); }
  const m = new T.Mesh(new T.LatheGeometry(pts, 96), new T.ShaderMaterial({ uniforms: MU, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); vY = position.y; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform vec3 uC; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(uC, (0.02 + 0.36 * f) * smoothstep(-190.0, -60.0, vY)); }' }));
  m.quaternion.setFromUnitVectors(V(0, 1, 0), SUN0); m.renderOrder = 3; MAG.add(m); }
// Sonnenwind: Stromlinien, die sich um die Magnetopause legen
const WIND = (() => {
  const e1 = V(0, 0, 0).crossVectors(SUN0, V(0, 1, 0)).normalize(), e2 = V(0, 0, 0).crossVectors(SUN0, e1), segs = [], rho = x => { if (x > 10 * RE) return 0; let a = 0, b = 2.3; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (shue(m) * Math.cos(m) > x) a = m; else b = m; } return shue(a) * Math.sin(a); };
  for (let i = 0; i < 150; i++) { const a = rnd() * TAU, r0 = 6 + Math.sqrt(rnd()) * 150, dir = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)); let prev = null, t = rnd() * 5; for (let k = 0; k <= 34; k++) { const x = 150 - k * 9, p = SUN0.clone().multiplyScalar(x).addScaledVector(dir, Math.sqrt(r0 * r0 + (rho(x) * 1.06) ** 2)); if (prev) { segs.push([prev.x, prev.y, prev.z, p.x, p.y, p.z, t, t + 0.1, '#ffb27a', 1.7, rnd()]); t += 0.1; } prev = p; } }
  return segMesh(segs, { loop: 5, fade: 0.3, scene: MAG });
})();
let auT = 0;
function placeSpace(e, dt) {
  auT += dt; auU.uT.value = auT; auU.uKp.value = earthU.uKp.value = e.kp; const far = S.mode === 'storm' && (S.view === 'field' || S.view === 'sun'), g = S.mode === 'gnss' || S.mode === 'hf' && S.view === 'link';
  aurora.visible = S.mode !== 'adv'; auU.uOp.value = S.mode === 'storm' ? 1.25 : g ? 0.7 : 1;
  MPR.value = lerp(10.2, 6.2, clamp((e.kp - 2.3) / 6.7, 0, 1)); MAG.scale.setScalar(MPR.value / 10); MAG.visible = FIELD.visible = far; WIND.U.uT.value = auT; WIND.U.uKeep.value = 0.35 + 0.65 * clamp((e.kp - 2) / 6, 0, 1); WIND.U.uOp.value = 0.9; MU.uC.value.set('#4f8dff').lerp(new T.Color('#ff7a4a'), clamp((e.kp - 3) / 6, 0, 1));
}
