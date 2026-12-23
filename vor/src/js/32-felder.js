// Was man sonst nicht sieht: das 30-Hz-Signal als Fläche um die Station (Bezug überall gleichzeitig, umlaufendes Signal als Strahl), der
// Phasenunterschied als Farbkreis, der Funkschatten der Berge, die Feldstärke als Körper, der Kegel, Radiale, Echo und die Wellen
// eines Senders, der im Kreis läuft (Doppler).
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
const losOk = p => p.gnd || hDist(p) < 1 || Y(p.ft) >= losLow(p);

/* ---------- Fläche um die Station ---------- */
const VFLD = new T.Mesh((() => { const na = 180, nr = 40, p = [], ix = []; for (let j = 0; j <= nr; j++) { const r = 0.02 * Math.pow(FRAD / 0.02, j / nr); for (let i = 0; i <= na; i++) { const a = TAU * i / na; p.push(STN.x + Math.sin(a) * r, VY + r * FTILT, STN.z - Math.cos(a) * r); } } for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const o = j * (na + 1) + i; ix.push(o, o + 1, o + na + 1, o + 1, o + na + 2, o + na + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; })(),
  fMat({ uM: { value: 2 }, uD: { value: 0 }, uA: { value: 1 } }, `uniform float uM; uniform float uD; uniform float uA;
void main(){
  vec2 p = vec2(vW.x - (${STN.x.toFixed(4)}), -(vW.z - (${STN.z.toFixed(4)}))); float r = length(p), th = atan(p.x, p.y) - ${(VAR * DEG).toFixed(6)};
  float edge = smoothstep(${FRAD.toFixed(1)}, ${(FRAD * 0.6).toFixed(1)}, r) * smoothstep(0.03, 0.2, r), al = 0.0; vec3 col = cV;
  if (uM < 2.5) {
    float ref = uM < 0.5 || uM > 1.5 ? pow(0.5 + 0.5 * cos(uW), 7.0) : 0.0, va = uM > 0.5 ? pow(0.5 + 0.5 * cos(uW + (uD > 0.5 ? th : -th)), 7.0) : 0.0;
    float a1 = 0.60 * ref, a2 = 0.78 * va; al = 0.10 + a1 + a2 * (1.0 - a1); col = (cR * (0.10 + a1 * (1.0 - a2)) + cV * a2) / max(0.10 + a1 * (1.0 - a2) + a2, 0.001);
  } else { float g = floor(mod(th * 57.29578 + 360.0, 360.0) / 10.0); col = mix(hue(th / 6.2831853 + 0.03), vec3(1.0), 0.12 + 0.12 * mod(g, 2.0)); al = 0.5; }
  gl_FragColor = vec4(col, al * edge * uA * mix(0.9, 0.85, uDark));
}`)); VFLD.renderOrder = 3; VFLD.frustumCulled = false; VFLD.raycast = () => {}; scene.add(VFLD);
// Waagrechte Fläche in Flughöhe: grün = Sicht zur Station, rot = im Schatten der Berge
const LFLD = new T.Mesh((() => { const g = new T.CircleGeometry(LRAD - 1, 96); g.rotateX(-Math.PI / 2); return g; })(), fMat({ tL: { value: LTX }, uH: { value: 1.5 } }, `uniform sampler2D tL; uniform float uH;
void main(){ vec2 p = vec2(vW.x - (${STN.x.toFixed(4)}), -(vW.z - (${STN.z.toFixed(4)}))); float r = length(p), a = atan(p.x, p.y) / 6.2831853; float h = texture2D(tL, vec2(a + 0.5 / 360.0, r / ${LRAD.toFixed(1)} - 0.5 / 96.0)).b * ${LMAX.toFixed(1)};
  float s = smoothstep(uH - 0.03, uH + 0.03, h) * step(1.0, r); vec3 c = mix(vec3(0.13, 0.77, 0.37), vec3(0.95, 0.15, 0.28), s); gl_FragColor = vec4(c, mix(0.26, 0.58, s) * smoothstep(${(LRAD - 1).toFixed(1)}, ${(LRAD - 5).toFixed(1)}, r)); }`));
LFLD.position.set(STN.x, 1.5, STN.z); LFLD.renderOrder = 3; LFLD.raycast = () => {}; scene.add(LFLD);

/* ---------- Feldstärke als Körper: Abstand = Stärke in dieser Richtung (30 % Modulation, massstäblich) ---------- */
const lobMat = (c, o) => new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uO: { value: o || 0.34 } }, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true },
  vertexShader: 'attribute vec2 aG; varying vec2 vG; varying vec3 vN; varying vec3 vE; void main(){ vG = aG; vec4 w = modelMatrix * vec4(position, 1.0); vN = mat3(modelMatrix) * normal; vE = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 uC; uniform float uO; varying vec2 vG; varying vec3 vN; varying vec3 vE; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vE))); vec2 g = abs(fract(vG) - 0.5), w = fwidth(vG); float ln = max(smoothstep(0.5 - w.x * 1.4, 0.5, g.x) * smoothstep(0.6, 0.2, w.x), smoothstep(0.5 - w.y * 1.4, 0.5, g.y) * smoothstep(0.6, 0.2, w.y)); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.25 * f + 0.25 * ln), uO * (0.5 + 0.9 * f * f) + 0.24 * ln); }' });
const BODYR = 5, pe = e => sst(0, 9, e) * (1 - 0.93 * sst(34, 74, e));
function bodyGeo(m) { const p = [], g = [], ix = [], na = 96, ne = 30; for (let j = 0; j <= ne; j++) for (let i = 0; i <= na; i++) { const e = 88 * j / ne, a = i / na * TAU, r = BODYR * (1 + m * Math.cos(a)) / 1.3 * pe(e) * 0.9, c = Math.cos(e * DEG) * r; p.push(Math.sin(a) * c, Math.sin(e * DEG) * r, -Math.cos(a) * c); g.push(i / na * 24, e / 10); } for (let j = 0; j < ne; j++) for (let i = 0; i < na; i++) { const o = j * (na + 1) + i; ix.push(o, o + 1, o + na + 1, o + 1, o + na + 2, o + na + 1); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('aG', new T.Float32BufferAttribute(g, 2)); G.setIndex(ix); G.computeVertexNormals(); return G; }
const BODY = { cvor: mesh(bodyGeo(0.3), lobMat(CVAR), scene, [STN.x, VY, STN.z]), dvor: mesh(bodyGeo(0), lobMat(CREF), scene, [STN.x, VY, STN.z]) }; for (const k in BODY) { BODY[k].renderOrder = 4; BODY[k].raycast = () => {}; }

/* ---------- Kegel über der Station ---------- */
const CONEH = 3.6, CONEM = (() => { const R = CONEH / Math.tan(CONE * DEG), g = new T.CylinderGeometry(R, 0.001, CONEH, 72, 12, true); g.translate(0, CONEH / 2, 0); const u = g.attributes.uv, a = new Float32Array(u.count * 2); for (let i = 0; i < u.count; i++) { a[i * 2] = u.getX(i) * 24; a[i * 2 + 1] = u.getY(i) * 6; } g.setAttribute('aG', new T.BufferAttribute(a, 2)); return mesh(g, lobMat(CBAD, 0.3), scene, [STN.x, VY, STN.z]); })(); CONEM.renderOrder = 4.2; CONEM.raycast = () => {};

/* ---------- Wellen am Ort: Sender in der Mitte oder im Kreis laufend ---------- */
// Doppler stark übertrieben: der Sender läuft im Bild mit 35 % der Wellengeschwindigkeit (echt: 4 Millionstel)
const WSZ = 0.16, WAV = new T.Mesh(new T.PlaneGeometry(WSZ, WSZ).rotateX(-Math.PI / 2), fMat({ uD: { value: 0 }, uR: { value: RING_D / 2 }, uV: { value: 0.35 } }, `uniform float uD; uniform float uR; uniform float uV;
void main(){
  vec2 p = vec2(vW.x - (${STN.x.toFixed(5)}), -(vW.z - (${STN.z.toFixed(5)}))) * 1000.0; float r = length(p); vec3 col; float a;
  if (uD < 0.5) { float th = atan(p.x, p.y) - ${(VAR * DEG).toFixed(6)}, m = (1.0 + 0.3 * cos(uW - th)) / 1.3, ph = r / 9.0 * 6.28318 - uW * 8.0, cr = pow(0.5 + 0.5 * cos(ph), 3.0); a = (0.12 + 0.75 * cr) * smoothstep(0.66, 1.0, m) + 0.10 * cr; col = mix(cV, vec3(1.0), 0.35 * cr); a *= smoothstep(1.5, 4.0, r); }
  else { float c = uR / uV, w = uW, te = w - r / c; for (int i = 0; i < 9; i++) { float al = -te + 1.570796 + ${(VAR * DEG).toFixed(6)}; vec2 s = uR * vec2(sin(al), cos(al)); te = w - length(p - s) / c; }
    float ph = te * 16.0, cr = pow(0.5 + 0.5 * cos(ph), 3.0); float al2 = -te + 1.570796 + ${(VAR * DEG).toFixed(6)}; vec2 s2 = uR * vec2(sin(al2), cos(al2)), v2 = -uR * vec2(cos(al2), -sin(al2)); float dop = dot(normalize(p - s2), v2) / uR;
    vec3 hot = vec3(0.13, 0.77, 0.37), lo = vec3(0.98, 0.60, 0.05); col = mix(mix(vec3(0.85), hot, clamp(dop, 0.0, 1.0)), lo, clamp(-dop, 0.0, 1.0)); a = 0.14 + 0.74 * cr; a *= smoothstep(uR + 0.4, uR + 3.0, r); }
  gl_FragColor = vec4(col, a * smoothstep(${(WSZ * 490).toFixed(1)}, ${(WSZ * 330).toFixed(1)}, r) * 0.95);
}`)); WAV.renderOrder = 3.5; WAV.raycast = () => {}; scene.add(WAV);

/* ---------- Linien ---------- */
const RADM = tubes(1.5), NORM = tubes(3), LINKM = tubes(3.2, { depthTest: false }), CRSM = tubes(2.6), RAYM = tubes(2.6, { depthTest: false }), PULS = tubes(2.6);
[[RADM, 5], [NORM, 5.2], [CRSM, 5.4], [LINKM, 8], [RAYM, 9], [PULS, 5.6]].forEach(([m, o]) => { m.renderOrder = o; scene.add(m); });
const FP3 = (mag, r) => { const d = dirT(mag + VAR); return V(STN.x + d.x * r, VY + 0.004 + r * FTILT, STN.z + d.z * r); };
const fine = (mag, a, b) => [...Array(61)].map((_, i) => FP3(mag, a * Math.pow(b / a, i / 60)));
tubeGeo([...Array(12)].map((_, i) => ({ p: fine(i * 30, 0.35, FRAD * 0.92), c: '#ffffff', a: 0.75, a1: 0.35 })), RADM.geometry);
tubeGeo([{ p: fine(0, 0.2, 12), c: '#ffffff' }, { p: fine(-VAR, 0.2, 12), c: '#ff4d6d', dash: 40 }], NORM.geometry);
let crsK = '';
function drawLines() {
  const a = S.ac, cab = inCab(S.view), nah = S.view === 'stn', q = !!S.quiz || !!S.meas && !S.meas.done, far = !cab && !nah;
  RADM.visible = S.rad && far && !S.vot; NORM.visible = S.north && far; CRSM.visible = S.crs && far && !q;
  if (CRSM.visible) { const k = String(S.obs); if (k !== crsK) { crsK = k; tubeGeo([{ p: fine(S.obs, 0.2, FRAD * 0.9), c: '#d946ef' }, { p: fine(S.obs + 180, 0.2, FRAD * 0.9), c: '#d946ef', dash: 40 }, { p: fine(S.obs + 90, 0.2, 7), c: '#cbd5e1', dash: 24, a: 0.8 }, { p: fine(S.obs - 90, 0.2, 7), c: '#cbd5e1', dash: 24, a: 0.8 }], CRSM.geometry); } }
  const A = V(STN.x, antY(), STN.z), p = V(a.x, a.gnd ? FLOOR + 0.004 : Y(a.ft), a.z), ok = RX.flag !== 'los', o = OBST[S.obst]; LINKM.visible = far && !q && !S.vot; RAYM.visible = !!o && far && !q;
  if (LINKM.visible) { const L = [{ p: seg(A, p, 40), c: ok ? '#ffffff' : CBAD, a: 0.9, dash: ok ? 0 : 40 }]; if ((o || S.rpm || S.fault) && !RX.flag) { const r = p.distanceTo(A), e = clamp(w180(RX.brg - RX.th) * 5, -60, 60), d = dirT(RX.th + VAR + e), h = hDist(a); L.push({ p: seg(A, V(STN.x + d.x * h, p.y, STN.z + d.z * h), 40), c: '#ff5fa2' }); } tubeGeo(L, LINKM.geometry); }
  if (RAYM.visible) { const t = V(o.x, o === OBST.turbine ? WTG.position.y + 0.12 : FLOOR + 0.008, o.z); tubeGeo([{ p: seg(A, t, 30), c: CBAD }, { p: seg(t, p, 40), c: CBAD, a: 0.9 }], RAYM.geometry); }
}
const FMODE = { ref: 0, var: 1, both: 2, phase: 3 };
function showFields() {
  FU.uW.value = WT % (TAU * 100); const far = !inCab(S.view) && S.view !== 'stn', d = S.type === 'dvor' ? 1 : 0, off = S.vot || RX.flag === 'off';
  VFLD.visible = far && S.fld in FMODE && !off; VFLD.material.uniforms.uM.value = FMODE[S.fld] || 0; VFLD.material.uniforms.uD.value = d;
  LFLD.visible = far && S.fld === 'los'; LFLD.position.y = Y(S.losFt); LFLD.material.uniforms.uH.value = Y(S.losFt);
  BODY.cvor.visible = far && S.body && !d; BODY.dvor.visible = far && S.body && !!d; BODY.cvor.rotation.y = -(WT + VAR * DEG); BODY.dvor.scale.setScalar((1 + 0.3 * Math.cos(WT)) * 0.9);
  CONEM.visible = far && S.cone; WAV.visible = S.view === 'stn' && S.waves && !off; WAV.position.set(STN.x, antY() + (d ? 0.0002 : 0), STN.z); WAV.material.uniforms.uD.value = d; WAV.material.uniforms.uR.value = S.dia / 2; WAV.material.uniforms.uV.value = 0.35 * S.dia / RING_D;
}
