// Was der Flugplatz für eine automatische Landung mitbringt: Localizer-Antenne hinter dem Pistenende, Gleitwegmast neben der Aufsetzzone
// und die Befeuerung für CAT II/III (rote Seitenreihen, Aufsetzzonenfeuer, Mittellinie alle 15 m mit Farbwechsel vor dem Ende).
const ANL = group(ENV);
const AM = { or: mStd('#e4581f', { roughness: 0.5, envMapIntensity: 0.35 }), wh: mStd('#eef0f1', { roughness: 0.55, envMapIntensity: 0.3 }), hut: mStd('#dcdfe1', { roughness: 0.8, envMapIntensity: 0.15 }) };
const boxG = (l, h, b, x, y, z) => { const g = new T.BoxGeometry(l, h, b); g.translate(x, y, z); return g; };
{ const g = group(ANL, [LOC.x, THR_EL + 0.0004, 0]), L = [], P_ = []; g.scale.setScalar(0.001);
  for (let i = 0; i < 16; i++) { const z = (i - 7.5) * 2.4; L.push(boxG(2.9, 0.07, 0.07, 0.2, LOC.h, z)); for (let k = 0; k < 6; k++) L.push(boxG(0.05, 0.05, 1.4 - 0.14 * k, -1 + 0.46 * k, LOC.h + 0.05, z)); P_.push(boxG(0.1, LOC.h, 0.1, 0, LOC.h / 2, z), boxG(0.7, 0.12, 1.1, 0, 0.06, z)); }
  mesh(mergeGeo(L), AM.or, g); mesh(mergeGeo(P_), AM.wh, g); mesh(boxG(6, 2.8, 3, -8, 1.4, 60), AM.hut, g); }
{ const g = group(ANL, [GS.x, THR_EL + 0.0004, GS.z]), L = []; g.scale.setScalar(0.001);
  for (const [x, z] of [[-0.42, -0.42], [0.42, -0.42], [0.42, 0.42], [-0.42, 0.42]]) L.push(boxG(0.09, 11.4, 0.09, x, 5.7, z)); for (let k = 1; k < 12; k++) L.push(boxG(0.9, 0.05, 0.9, 0, k * 0.95, 0)); mesh(mergeGeo(L), AM.wh, g); mesh(mergeGeo([boxG(0.35, 0.55, 4.2, 0.75, 4.3, 0), boxG(0.35, 0.55, 4.2, 0.75, 8.6, 0)]), AM.or, g); mesh(boxG(3.4, 2.6, 2.6, -9, 1.3, 5), AM.hut, g); }
// Lichter: runde Punkte in fester Bildgrösse, im Nebel bis zur Pistensichtweite zu sehen (uK aus haze() in 70-start.js)
const LUX = { uK: { value: 0 }, uS: { value: 1 }, uN: { value: 0 } };
const luxMat = new T.ShaderMaterial({ uniforms: LUX, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexColors: true,
  vertexShader: 'uniform float uS; uniform float uK; varying vec3 vC; varying float vF; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); float d = length(p.xyz); vF = exp(-pow(uK * d, 2.0) * 0.62); vC = color; gl_Position = projectionMatrix * p; gl_PointSize = uS * clamp(4.5 + 0.55 / max(d, 0.012), 4.5, 26.0) * (1.0 + 0.9 * step(0.5, uK) * (1.0 - vF)); }',
  fragmentShader: 'uniform float uN; varying vec3 vC; varying float vF; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0, k = exp(-r * r * 22.0), h = max(0.0, 1.0 - r); float a = (k + mix(0.16, 0.4, uN) * h * h) * vF * mix(0.85, 1.0, uN); if (a < 0.008) discard; gl_FragColor = vec4(mix(vC, vec3(1.0), 0.6 * k) * a, a); }' });
{ const p = [], c = [], C_ = new T.Color(), add = (u, v, col) => { p.push(u, u < 0 ? hAt(THR27.x - u, -v) - THR_EL + 0.004 : 0.0012, v); C_.set(col); c.push(C_.r, C_.g, C_.b); };
  for (let u = 0.015; u < RWY_LEN; u += 0.015) { const rest = RWY_LEN - u, i = Math.round(u / 0.015); add(u, 0.0004, rest < 0.3 ? '#ff3020' : rest < 0.9 && i % 2 ? '#ff3020' : '#fff6df'); }
  for (let u = 0.03; u <= 0.9; u += 0.03) for (const s of [-1, 1]) for (const k of [0, 1, 2]) add(u, s * (0.009 + k * 0.0015), '#fff6df');
  for (let u = 0.03; u <= 0.27; u += 0.03) for (const s of [-1, 1]) for (const k of [0, 1, 2]) add(-u, s * (0.009 + k * 0.0015), '#ff3020');
  for (let u = 0.03; u <= 0.9; u += 0.03) for (const k of [-2, -1, 0, 1, 2]) add(-u, k * 0.001, '#fff6df');
  for (let k = -11; k <= 11; k++) add(-0.3, k * 0.0014, '#fff6df'); for (let k = -11; k <= 11; k++) { add(0, k * 0.002, '#35e07c'); add(RWY_LEN, k * 0.002, '#ff3020'); }
  for (let u = 0; u <= RWY_LEN + 0.001; u += 0.06) for (const s of [-1, 1]) add(u, s * 0.0238, RWY_LEN - u < 0.6 ? '#ffc94a' : '#fff6df');
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const m = new T.Points(g, luxMat); m.renderOrder = 2.5; m.raycast = () => {}; m.frustumCulled = false; RWY.add(m); LUX.uS.value = renderer.getPixelRatio(); }
