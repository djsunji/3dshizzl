// Die Schnee- oder Staubwolke als Volumen: das gerechnete Gitter (05-rechnen.js) wird als 3D-Textur gezeichnet, Strahl für Strahl, mit wanderndem Rauschen für die
// quellenden Ränder. Von aussen ist sie vor dem Hubschrauber dünner gezeichnet, damit man ihn sieht (uAus); aus dem Cockpit stimmt die Dichte.
// R = Dichte (Wurzel), G = Sonne, die an dieser Stelle ankommt. Hubschrauber und Boden verdecken sie richtig (eigene Tiefenkarte).
if (!makeVolumenWolke.noise) makeVolumenWolke(T, [[0, 0, 0, 1, 1, 1, 1, 0]], { renderer });
const CL = { data: new Uint8Array(NN * 2), d: new Float32Array(NN), l: new Float32Array(NX * NZ), s: new Float32Array(NX * NZ), on: false, key: '' };
CL.tex = (() => { const D3 = T.Data3DTexture || T.DataTexture3D, t = new D3(CL.data, NX, NY, NZ); t.format = T.RGFormat; t.type = T.UnsignedByteType; t.magFilter = t.minFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();
BODU.uCl.value = CL.tex;
// Gitter → Textur, dazu Licht: von oben her aufsummiert, je Schicht zur Sonne versetzt
function cloudUp(hot) {
  const D = CL.data, d = CL.d, g = gridOf(S.k), U = CLU, lay = LAYT.image.data; for (let i = 0; i < lay.length; i++) lay[i] = CL.l[i]; LAYT.needsUpdate = true;
  U.uG0.value.set(g.x0, 0, g.z0); U.uGX.value.set(g.X, g.Y, g.Z); BODU.uG0.value.copy(U.uG0.value); BODU.uGX.value.copy(U.uGX.value); CL.on = hot; BODU.uClOn.value = hot ? 1 : 0; if (!hot) return;
  const ds = g.cy / SUN.y, sx = SUN.x * ds / g.c, sz = SUN.z * ds / g.c, A = CL.s; let B = CL.s2 || (CL.s2 = new Float32Array(NX * NZ)); A.fill(0); let P = A, Q = B;
  for (let j = NY - 1; j >= 0; j--) { for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) { const a = clamp(i + sx, 0, NX - 1.001), e = clamp(k + sz, 0, NZ - 1.001), ia = a | 0, ie = e | 0, fa = a - ia, fe = e - ie, o = ie * NX + ia, up = (P[o] * (1 - fa) + P[o + 1] * fa) * (1 - fe) + (P[o + NX] * (1 - fa) + P[o + NX + 1] * fa) * fe, q = (k * NY + j) * NX + i, v = d[q] / 255, b = v * v * BMAX * ds; Q[k * NX + i] = up + b; D[q * 2] = d[q]; D[q * 2 + 1] = 255 * Math.exp(-(up + b * 0.5) * 0.3); } const w = P; P = Q; Q = w; }
  CL.tex.needsUpdate = true;
}
function cloudStep() {
  if (S.hand) { if (handQ && handQ.dirty) { handQ.dirty = false; const W = handQ.W; for (let i = 0; i < NN; i++) CL.d[i] = Math.sqrt(W.d[i] / BMAX) * 255; for (let i = 0; i < CL.l.length; i++) CL.l[i] = W.L[i] * 255; cloudUp(W.hot); CL.key = ''; } return; }
  const key = FL.id + '|' + Math.round(S.t * 20); if (key === CL.key) return; CL.key = key; cloudUp(frameAt(FL, S.t, CL.d, CL.l));
}
const CLU = { tCl: { value: CL.tex }, tNo: { value: makeVolumenWolke.noise }, tDe: { value: null }, uG0: { value: V(0, 0, 0) }, uGX: { value: V(1, 1, 1) }, uCam: { value: V(0, 0, 0) }, uInv: { value: new T.Matrix4() }, uNF: { value: new T.Vector2(0.1, 1000) }, uDir: { value: V(0, 0, -1) }, uSun: { value: SUN }, uT: { value: 0 }, uMid: { value: V(0, 0, 0) }, uOut: { value: 0 }, uHell: { value: new T.Color() }, uDunk: { value: new T.Color() }, uCut: { value: new T.Vector4(0, 0, 1, 1e9) }, uFlat: BODU.uFlat, uNacht: BODU.uNacht, uLamp: BODU.uLamp, uLampD: BODU.uLampD, uN: { value: COARSE ? 40 : 64 }, uSc: { value: 0.25 }, uT0: { value: 0 }, uHeli: { value: V(0, 0, 0) }, uAus: { value: 0 } };
const CFS = `precision highp float; precision highp sampler3D;
uniform sampler3D tCl; uniform sampler3D tNo; uniform sampler2D tDe; uniform vec3 uG0; uniform vec3 uGX; uniform vec3 uCam; uniform mat4 uInv; uniform vec2 uNF; uniform vec3 uDir; uniform vec3 uSun; uniform float uT; uniform vec3 uMid; uniform float uOut; uniform vec3 uHell; uniform vec3 uDunk; uniform vec4 uCut; uniform float uFlat; uniform float uNacht; uniform vec4 uLamp; uniform vec3 uLampD; uniform int uN; uniform float uSc; uniform float uT0; uniform vec3 uHeli; uniform float uAus;
varying vec2 vU;
float hash12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(){
  vec4 w = uInv * vec4(vU * 2.0 - 1.0, 1.0, 1.0); vec3 rd = normalize(w.xyz / w.w - uCam); float z = texture2D(tDe, vU).r, n = uNF.x, f = uNF.y, dz = n * f / (f - z * (f - n)) / max(0.02, dot(rd, uDir)); if (z > 0.99999) dz = 1e6;
  vec3 a = (uG0 - uCam) / rd, b = (uG0 + uGX - uCam) / rd, lo = min(a, b), hi = max(a, b); float t0 = max(max(max(lo.x, lo.y), lo.z), uT0), t1 = min(min(min(hi.x, hi.y), hi.z), dz);
  float cd = dot(rd, uCut.xyz), cs = uCut.w - dot(uCam, uCut.xyz); if (uCut.w < 1e8) { if (abs(cd) > 1e-4) { float tc = cs / cd; if (cd > 0.0) t1 = min(t1, tc); else t0 = max(t0, tc); } else if (cs < 0.0) discard; }
  if (t1 <= t0) discard;
  float N = float(uN), L = t1 - t0, j = hash12(gl_FragCoord.xy), Tr = 1.0; vec3 col = vec3(0.0); float mu = dot(rd, uSun), ph = 0.9 + 0.45 * pow(max(0.0, mu), 5.0);
  // Schritte vorn kurz, hinten lang: aus dem Cockpit bleibt der nahe Bereich fein
  for (int i = 0; i < 80; i++) { if (i >= uN || Tr < 0.015) break; float u0 = float(i) / N, u1 = float(i + 1) / N, s0 = L * mix(u0, u0 * u0, 0.55), s1 = L * mix(u1, u1 * u1, 0.55), dt = s1 - s0, t = t0 + mix(s0, s1, j); vec3 p = uCam + rd * t, q = (p - uG0) / uGX; vec2 g = texture(tCl, q).rg; if (g.r < 0.012) continue;
    vec3 r = p - uMid; float rl = length(r.xz) + 0.01; vec3 v = vec3(r.x / rl, 0.0, r.z / rl) * uOut * (1.0 - smoothstep(2.0, 11.0, p.y) * 1.3) + vec3(0.0, uOut * 0.32 * smoothstep(4.0, 12.0, rl), 0.0);
    float f0 = fract(uT * 0.8), f1 = fract(uT * 0.8 + 0.5), wa = 1.0 - abs(2.0 * f0 - 1.0); vec3 pa = (p - v * (f0 - 0.5) * 1.25) * uSc * 0.33, pb = (p - v * (f1 - 0.5) * 1.25) * uSc * 0.33 + 0.37;
    float no = mix(texture(tNo, pb).r * 0.6 + texture(tNo, pb * 2.7).r * 0.4, texture(tNo, pa).r * 0.6 + texture(tNo, pa * 2.7).r * 0.4, wa);
    float s = g.r, k = clamp((no - 0.66 + 0.85 * smoothstep(0.0, 0.6, s)) * 2.6, 0.0, 2.0), be = s * s * ${BMAX.toFixed(2)} * k * smoothstep(0.0, 0.03, q.x) * smoothstep(1.0, 0.97, q.x) * smoothstep(0.0, 0.03, q.z) * smoothstep(1.0, 0.97, q.z) * smoothstep(1.0, 0.86, q.y); 
    if (uAus > 0.0) { vec3 e = p - uHeli; float vor = -dot(e, uDir), quer = length(e + uDir * vor); be *= uAus * mix(1.0, 0.05, smoothstep(-6.0, 2.0, vor) * (1.0 - smoothstep(9.0, 22.0, quer))); }
    if (be < 0.0005) continue;
    float al = 1.0 - exp(-be * dt); vec3 c = mix(uDunk, uHell, clamp(mix((0.22 + 0.78 * g.g) * ph, 0.8, uFlat), 0.0, 1.25)) * (0.9 + 0.16 * no);
    if (uLamp.w > 0.0) { vec3 ld = p - uLamp.xyz; float d2 = dot(ld, ld), co = dot(ld / sqrt(d2 + 0.01), uLampD); c += 12.0 * vec3(0.92, 0.9, 0.86) * (0.3 + smoothstep(0.72, 0.97, co)) * exp(-sqrt(d2) * 0.10) * 9.0 / (14.0 + d2); }
    col += Tr * al * c; Tr *= 1.0 - al; }
  float A = 1.0 - Tr; if (A < 0.003) discard; gl_FragColor = vec4(min(col, vec3(A)), A); }`;
const FULLG = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); return g; })(), FVS = 'varying vec2 vU; void main(){ vU = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const NOBL = { transparent: false, blending: T.NoBlending, depthTest: false, depthWrite: false, toneMapped: false };
const clScene = new T.Scene(), clCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); { const m = new T.Mesh(FULLG, new T.ShaderMaterial(Object.assign({ uniforms: CLU, vertexShader: FVS, fragmentShader: CFS }, NOBL))); m.frustumCulled = false; clScene.add(m); }
const RTC = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }), RTD = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); RTD.depthTexture = new T.DepthTexture(4, 4); RTD.depthTexture.type = T.UnsignedIntType; CLU.tDe.value = RTD.depthTexture;
const CLQ = new T.Mesh(FULLG, new T.ShaderMaterial({ uniforms: { tC: { value: RTC.texture } }, vertexShader: FVS, fragmentShader: 'uniform sampler2D tC; varying vec2 vU; void main(){ gl_FragColor = texture2D(tC, vU); }', transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor })); CLQ.frustumCulled = false; CLQ.renderOrder = 7; CLQ.raycast = () => {}; scene.add(CLQ);
const MTIEF = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false }); let clT = 0;
function cloudSize(w, h) { const k = Math.min(1, Math.sqrt((COARSE ? 420000 : 900000) / (w * h))); RTC.setSize(Math.max(4, Math.round(w * k)), Math.max(4, Math.round(h * k))); RTD.setSize(RTC.width, RTC.height); }
function cloudDraw(dt) {
  CLQ.visible = CL.on; if (!CL.on) return; clT += dt; const U = CLU, F = curF; camera.updateMatrixWorld(); camera.getWorldDirection(U.uDir.value); U.uCam.value.copy(camera.position); U.uInv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); U.uNF.value.set(camera.near, camera.far); U.uT.value = clT; U.uMid.value.set(F.cx, 0, F.cz); U.uOut.value += (clamp(F.U * 0.55, 0.6, 9) - U.uOut.value) * Math.min(1, dt * 2 + 0.02); U.uAus.value = S.view === 'pilot' ? 0 : S.view === 'ground' ? 0.6 : 0.5; U.uHeli.value.copy(HP0); U.uT0.value = S.view === 'pilot' ? 1.3 : 0; U.uSc.value = 0.36 * 5.35 / HK().R;
  const cu = S.cut && S.view !== 'pilot' && S.view !== 'ground'; if (cu) { const n = camera.position.clone().sub(HP0); n.y = 0; n.normalize(); if (S.view === 'side') n.set(0, 0, 1); U.uCut.value.set(n.x, n.y, n.z, HP0.dot(n) + 0.3); } else U.uCut.value.w = 1e9;
  const au = renderer.shadowMap.autoUpdate, m = camera.layers.mask; renderer.shadowMap.autoUpdate = false; scene.overrideMaterial = MTIEF; camera.layers.set(2); const cq = CLQ.visible; CLQ.visible = false; renderer.setRenderTarget(RTD); renderer.clear(); renderer.render(scene, camera); scene.overrideMaterial = null;
  // Haut mit ausgeschnittenen Fenstern (alphaTest) mit ihrem eigenen Material, sonst wären die Fenster in der Tiefenkarte zu
  { const ac = renderer.autoClear; renderer.autoClear = false; camera.layers.set(3); renderer.render(scene, camera); renderer.autoClear = ac; } camera.layers.mask = m; renderer.setRenderTarget(RTC); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(clScene, clCam); renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = au; CLQ.visible = cq;
}
// Farben der Wolke: Schnee weiss-blau, Staub sandbraun; nachts dunkel, im flachen Licht wie der Himmel
function cloudCol() { const s = snow(), d = S.night, fl = BODU.uFlat.value > 0.5; CLU.uHell.value.set(d ? (s ? '#46536b' : '#4a4238') : s ? (fl ? '#e6ebf0' : '#ffffff') : S.surf === 'dust' ? '#e3cba4' : '#e6cfa3'); CLU.uDunk.value.set(d ? (s ? '#222c40' : '#282420') : s ? (fl ? '#d9dfe6' : '#a2b5d0') : S.surf === 'dust' ? '#987a54' : '#a08158'); }
