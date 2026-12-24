// Was man sonst nicht sieht: die Funkwelle des Flugzeugs, die Peillinie mit ihrer Genauigkeit, die Winkel der vier Q-Codes, der
// Funkschatten der Berge, der Kegel über der Station, das Echo und die Wellen an der Antenne.
const FU = { uW: { value: 0 }, uDark: { value: 0 } }; themeHooks.push(d => { FU.uDark.value = d ? 1 : 0; });
const FVS = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const FHEAD = 'uniform float uW; uniform float uDark; varying vec3 vW;\nconst vec3 cR = vec3(0.16, 0.45, 0.98), cV = vec3(0.98, 0.60, 0.05);\nvec3 hue(float h){ return clamp(abs(fract(h + vec3(0.0, 0.6667, 0.3333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0); }\n';
const fMat = (u, fs, o) => new T.ShaderMaterial(Object.assign({ uniforms: Object.assign({}, FU, u), vertexShader: FVS, fragmentShader: FHEAD + fs, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true } }, o));
const VY = THR_FT * FTK + 0.005, FTILT = Math.tan(1.6 * DEG), FRAD = 17;

/* ---------- Funkschatten: kleinste Höhe, aus der die Station zu sehen ist ---------- */
const LN = [360, 96], LRAD = 32, LTX = new T.DataTexture(new Uint8Array(LN[0] * LN[1] * 4), LN[0], LN[1], T.RGBAFormat); LTX.magFilter = LTX.minFilter = T.LinearFilter; LTX.wrapS = T.RepeatWrapping;
const LMAX = 6, losH = new Float32Array(LN[0] * LN[1]);
(() => { for (let i = 0; i < LN[0]; i++) { const d = dirT(i); let m = -1; for (let j = 0, r = 0.3; j < LN[1]; j++) { const R = (j + 1) / LN[1] * LRAD; for (; r <= R; r += 0.11) m = Math.max(m, (hAt(STN.x + d.x * r, STN.z + d.z * r) + 0.01 - VY - 0.0002) / r); const h = VY + Math.max(0, m) * R, k = j * LN[0] + i; losH[k] = h; const v = clamp(h / LMAX, 0, 1) * 65535; LTX.image.data[k * 4] = v >> 8; LTX.image.data[k * 4 + 1] = v & 255; LTX.image.data[k * 4 + 2] = 255 * clamp(h / LMAX, 0, 1); LTX.image.data[k * 4 + 3] = 255; } } LTX.needsUpdate = true; })();
function losLow(p) { const r = hDist(p), b = brgTrue(p), i = Math.floor(b), u = b - i, j = clamp(Math.round(r / LRAD * LN[1]) - 1, 0, LN[1] - 1), a = losH[j * LN[0] + i % 360], c = losH[j * LN[0] + (i + 1) % 360]; return lerp(a, c, u); }
const losOk = p => hDist(p) < 1 || Y(p.ft) >= losLow(p);

/* ---------- Fläche des Funkschattens ---------- */
// Waagrechte Fläche in Flughöhe: grün = Sicht zur Station, rot = im Schatten der Berge
const LFLD = new T.Mesh((() => { const g = new T.CircleGeometry(LRAD - 1, 96); g.rotateX(-Math.PI / 2); return g; })(), fMat({ tL: { value: LTX }, uH: { value: 1.5 } }, `uniform sampler2D tL; uniform float uH;
void main(){ vec2 p = vec2(vW.x - (${STN.x.toFixed(4)}), -(vW.z - (${STN.z.toFixed(4)}))); float r = length(p), a = atan(p.x, p.y) / 6.2831853; float h = texture2D(tL, vec2(a + 0.5 / 360.0, r / ${LRAD.toFixed(1)} - 0.5 / 96.0)).b * ${LMAX.toFixed(1)};
  float s = smoothstep(uH - 0.03, uH + 0.03, h) * step(1.0, r); vec3 c = mix(vec3(0.13, 0.77, 0.37), vec3(0.95, 0.15, 0.28), s); gl_FragColor = vec4(c, mix(0.26, 0.58, s) * smoothstep(${(LRAD - 1).toFixed(1)}, ${(LRAD - 5).toFixed(1)}, r)); }`));
LFLD.position.set(STN.x, 1.5, STN.z); LFLD.renderOrder = 3; LFLD.raycast = () => {}; scene.add(LFLD);

const lobMat = (c, o) => new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uO: { value: o || 0.34 } }, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true },
  vertexShader: 'attribute vec2 aG; varying vec2 vG; varying vec3 vN; varying vec3 vE; void main(){ vG = aG; vec4 w = modelMatrix * vec4(position, 1.0); vN = mat3(modelMatrix) * normal; vE = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 uC; uniform float uO; varying vec2 vG; varying vec3 vN; varying vec3 vE; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vE))); vec2 g = abs(fract(vG) - 0.5), w = fwidth(vG); float ln = max(smoothstep(0.5 - w.x * 1.4, 0.5, g.x) * smoothstep(0.6, 0.2, w.x), smoothstep(0.5 - w.y * 1.4, 0.5, g.y) * smoothstep(0.6, 0.2, w.y)); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.25 * f + 0.25 * ln), uO * (0.5 + 0.9 * f * f) + 0.24 * ln); }' });
/* ---------- Kegel über der Station ---------- */
const CONEH = 3.6, CONEM = (() => { const R = CONEH / Math.tan(NOBRG * DEG), g = new T.CylinderGeometry(R, 0.001, CONEH, 72, 12, true); g.translate(0, CONEH / 2, 0); const u = g.attributes.uv, a = new Float32Array(u.count * 2); for (let i = 0; i < u.count; i++) { a[i * 2] = u.getX(i) * 24; a[i * 2 + 1] = u.getY(i) * 6; } g.setAttribute('aG', new T.BufferAttribute(a, 2)); return mesh(g, lobMat(CBAD, 0.3), scene, [STN.x, VY, STN.z]); })(); CONEM.renderOrder = 4.2; CONEM.raycast = () => {};


/* ---------- Funkwelle: Kreise um das sendende Flugzeug, in einer Ebene durch Flugzeug und Station ---------- */
const mkWave = c => { const m = new T.Mesh(new T.CircleGeometry(1, 96).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uC: { value: new T.Color(c) }, uN: { value: 9 } }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  extensions: { derivatives: true },
  // Wellenberg: feine helle Kante vorn, dahinter ein Schleier, der ausläuft; gegen aussen wird die Welle schwächer
  fragmentShader: 'uniform float uT; uniform float uN; uniform vec3 uC; varying vec2 vP; void main(){ float r = length(vP), q = r * uN - uT, f = fract(q), d = min(f, 1.0 - f), a = max(fwidth(q), 0.0001), k = max(0.022, a * 1.1); float edge = 1.0 - smoothstep(k * 0.35, k, d), veil = pow(f, 3.5); float far = smoothstep(1.0, 0.55, r) * smoothstep(0.02, 0.09, r); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.62 * edge), (0.03 + 0.40 * veil + 0.62 * edge) * far); }' })); m.frustumCulled = false; m.renderOrder = 4.5; m.raycast = () => {}; scene.add(m); return m; };
const WVA = mkWave(CSIG), WVB = mkWave(CVAR), _x = V(0, 0, 0), _y = V(0, 0, 0), _z = V(0, 0, 0), _m = new T.Matrix4();
function setWave(m, p, on) { m.visible = on; if (!on) return; const s = V(STN.x, antY(), STN.z), R = p.distanceTo(s) * 1.25; _x.subVectors(s, p).normalize(); _z.crossVectors(_x, _y.set(0, 1, 0)).normalize(); _y.crossVectors(_z, _x); _m.makeBasis(_x, _y, _z); m.quaternion.setFromRotationMatrix(_m); m.position.copy(p); m.scale.setScalar(R); m.material.uniforms.uN.value = clamp(R * 0.75, 4, 11); }

/* ---------- Wellen an der Antenne: Summe aus direkter Welle und Echo, Wellenlänge 2.5 m in echter Grösse ---------- */
// Die Fläche schwingt mit (Ausschlag gezeichnet, rund 30 cm), das Licht zeigt Berg und Tal
const WSZ = 0.03, WSEG = COARSE ? 110 : 180, WAVG = `uniform vec4 uA; uniform vec4 uB; const float WK = ${(TAU / STN.lam).toFixed(5)};
float welleA(vec2 p, float t){ float f1 = dot(p, uA.xy) * WK + uA.w + t, f2 = dot(p, uB.xy) * WK + uB.w + t; return (uA.z * cos(f1) + uB.z * cos(f2)) / max(uA.z, 0.2); }
`, WAV = new T.Mesh(new T.PlaneGeometry(WSZ, WSZ, WSEG, WSEG).rotateX(-Math.PI / 2), fMat({ uA: { value: new T.Vector4(0, 1, 1, 0) }, uB: { value: new T.Vector4(0, 1, 0, 0) } }, WAVG + `varying vec2 vL;
void main(){ float c = clamp(welleA(vL, uW * 6.0), -1.2, 1.2), r = length(vL), e = 0.06; vec2 g = vec2(welleA(vL + vec2(e, 0.0), uW * 6.0) - c, welleA(vL + vec2(0.0, e), uW * 6.0) - c) / e * 0.3;
  vec3 n = normalize(vec3(-g.x, 1.0, g.y)), v = normalize(cameraPosition - vW); float w = pow(clamp(0.5 + 0.5 * c, 0.0, 1.0), 2.2), sp = pow(max(dot(n, normalize(v + vec3(-0.74, 0.5, 0.36))), 0.0), 42.0), li = 0.72 + 0.38 * dot(n, normalize(vec3(-0.74, 0.5, 0.36)));
  vec3 col = mix(vec3(0.03, 0.20, 0.62), vec3(0.20, 0.60, 1.0), w) * li + vec3(0.75, 0.90, 1.0) * (0.45 * sp + 0.22 * pow(w, 6.0));
  gl_FragColor = vec4(col, (0.16 + 0.44 * w + 0.3 * sp) * smoothstep(14.6, 8.5, r) * smoothstep(0.15, 0.9, r)); }`, { vertexShader: `uniform float uW; varying vec3 vW; varying vec2 vL;
` + WAVG + `void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vL = vec2(position.x, -position.z) * 1000.0; w.y += clamp(welleA(vL, uW * 6.0), -1.2, 1.2) * 0.0003 * smoothstep(14.6, 7.0, length(vL)); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }` })); WAV.renderOrder = 3.5; WAV.raycast = () => {}; scene.add(WAV);

/* ---------- Linien ---------- */
const RADM = tubes(1.5), NORM = tubes(3), LINKM = tubes(3.4, { depthTest: false }), RAYM = tubes(2.6, { depthTest: false }), ARCM = tubes(3.4, { depthTest: false }), WEDGE = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: CBRG, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide })), HATM = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.55, depthWrite: false, depthTest: false, side: T.DoubleSide }));
[[RADM, 5], [NORM, 5.2], [LINKM, 8], [RAYM, 9], [ARCM, 9.2], [WEDGE, 4.8], [HATM, 9.4]].forEach(([m, o]) => { m.renderOrder = o; m.frustumCulled = false; m.raycast = () => {}; scene.add(m); });
const FT3 = (tr, r) => { const d = dirT(tr); return V(STN.x + d.x * r, VY + 0.004 + r * FTILT, STN.z + d.z * r); }, FP3 = (mag, r) => FT3(mag + VAR, r);
const fine = (mag, a, b) => [...Array(61)].map((_, i) => FP3(mag, a * Math.pow(b / a, i / 60)));
tubeGeo([...Array(12)].map((_, i) => ({ p: fine(i * 30, 0.35, FRAD * 0.92), c: '#ffffff', a: 0.75, a1: 0.35 })), RADM.geometry);
tubeGeo([{ p: fine(0, 0.2, 9), c: '#ffffff' }, { p: fine(-VAR, 0.2, 9), c: '#ff4d6d', dash: 40 }], NORM.geometry);
// Winkel des gewählten Codes: QTE und QDR an der Station, QDM und QUJ am Flugzeug, jeweils ab Nord im Uhrzeigersinn
const ARCR = () => clamp(hDist(S.ac) * 0.3, 0.9, 3), codeN = q => (q === 'qdr' || q === 'qdm' ? VAR : 0), codeAt = q => (q === 'qdm' || q === 'quj' ? V(S.ac.x, Y(S.ac.ft), S.ac.z) : V(STN.x, VY + 0.02, STN.z));
function arcPts() { const q = S.q, O = codeAt(q), n0 = codeN(q), v = RX.tc[q], R = ARCR(), up = q === 'qdm' || q === 'quj' ? 0 : FTILT, P = (a, r) => { const d = dirT(a); return V(O.x + d.x * r, O.y + r * up, O.z + d.z * r); }; return { O, P, n0, v, R }; }
function drawLines() {
  const a = S.ac, cab = inCab(S.view), nahe = S.view === 'stn', far = !cab && !nahe, hid = acHidden(), fix = S.fix > 1, tx = RX.flag !== 'idle';
  RADM.visible = S.rad && far; NORM.visible = S.north && far; const A = V(STN.x, antY(), STN.z), p = V(a.x, Y(a.ft), a.z), o = OBST[S.obst], ok = RX.flag !== 'los';
  LINKM.visible = far && !hid && S.scn !== 'game'; WEDGE.visible = far && !hid && !!S.cls && !fix; HATM.visible = false; RAYM.visible = !!o && far && !hid; ARCM.visible = S.arc && far && !hid;
  if (LINKM.visible) {
    const L = [], h = hDist(a);
    if (fix) { const F = fixOf(a, S.fix); F.L.forEach(l => { const d = dirT(l.b), D = Math.hypot(a.x - l.x, a.z - l.z) * 1.12, y0 = hAt(l.x, l.z) + 0.05, yA = Y(a.ft); L.push({ p: seg(V(l.x, y0, l.z), V(l.x + d.x * D, lerp(y0, yA, 1), l.z + d.z * D), 40), c: CBRG }); }); if (F.C.length === 3) { HATM.visible = true; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(F.C.flatMap(c => [c.x, Y(a.ft), c.z]), 3)); HATM.geometry.dispose(); HATM.geometry = g; } }
    else { L.push({ p: seg(A, p, 40), c: ok ? '#ffffff' : CBAD, a: tx ? 0.95 : 0.4, dash: ok ? 0 : 40 }); if (!RX.flag && Math.abs(RX.err) > 0.4 && S.view !== 'chase') { const d = dirT(RX.brg); L.push({ p: seg(A, V(STN.x + d.x * h, p.y, STN.z + d.z * h), 40), c: CBRG }); } }
    if (S.oth) { const q = OTHA(); L.push({ p: seg(A, V(q.x, Y(q.ft), q.z), 40), c: CVAR, a: 0.9 }); } if (S.view !== 'chase' && (S.wk && isFlight() || S.scn === 'over')) { const d = dirT(a.h), s = ARCR() * 1.3; L.push({ p: seg(p, p.clone().add(V(d.x * s, 0, d.z * s)), 12), c: CWIND, dash: 7 }); } tubeGeo(L, LINKM.geometry);
  }
  if (WEDGE.visible) { const e = CLS[S.cls], n = 16, D = hDist(a) * 1.15, P = []; for (let i = 0; i < n; i++) for (const q of [[0, 0], [1, i], [1, i + 1]]) { const d = dirT(RX.th - e + 2 * e * q[1] / n); P.push(STN.x + d.x * D * q[0], lerp(antY(), p.y, q[0]), STN.z + d.z * D * q[0]); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); WEDGE.geometry.dispose(); WEDGE.geometry = g; }
  if (ARCM.visible) { const { O, P, n0, v, R } = arcPts(); tubeGeo([{ p: [O, P(n0, R * 1.35)], c: n0 ? '#ffffff' : '#ff4d6d', dash: n0 ? 0 : 9 }, { p: [...Array(61)].map((_, i) => P(n0 + v * i / 60, R)), c: '#fde047' }, { p: [O, P(n0 + v, R * 1.2)], c: '#fde047' }], ARCM.geometry); }
  if (RAYM.visible) { const t = V(o.x, o === OBST.turbine ? WTG.position.y + 0.12 : FLOOR + 0.008, o.z); tubeGeo([{ p: seg(p, t, 40), c: CBAD }, { p: seg(t, A, 30), c: CBAD, a: 0.9 }], RAYM.geometry); }
}
function showFields() {
  FU.uW.value = WT % (TAU * 100); const far = !inCab(S.view) && S.view !== 'stn', on = RX.flag !== 'idle' && !acHidden() && far && S.waves && S.scn !== 'game', a = S.ac;
  setWave(WVA, V(a.x, Y(a.ft), a.z), on); const o = S.oth ? OTHA() : null; setWave(WVB, o ? V(o.x, Y(o.ft), o.z) : V(0, 0, 0), on && !!o); WVA.material.uniforms.uT.value = WVB.material.uniforms.uT.value = WT / TAU * 6;
  LFLD.visible = far && S.fld === 'los'; LFLD.position.y = Y(S.losFt); LFLD.material.uniforms.uH.value = Y(S.losFt); CONEM.visible = far && S.cone; CONEM.material.uniforms.uO.value = S.view === 'chase' ? 0.12 : 0.3;
  WAV.visible = S.view === 'stn' && RX.flag !== 'idle' && RX.flag !== 'los'; if (WAV.visible) { WAV.position.set(STN.x, antY() - 0.0002, STN.z); const W = RX.W, s = (u, w) => (w ? u.set(Math.sin(w.b * DEG), Math.cos(w.b * DEG), w.a, w.ph || 0) : u.set(0, 1, 0, 0)); s(WAV.material.uniforms.uA.value, W[0]); s(WAV.material.uniforms.uB.value, W[1]); }
}
