// Meer: rundes Netz um den Hubschrauber mit denselben Wellenzügen wie in der Rechnung (05-rechnen.js), Schaumkronen, brechende Welle, Abwind des Rotors.
// Von unten gesehen eine helle Decke mit blauem Nebel. Schnittbild: das Meer vor der Schnittebene fehlt, eine durchsichtige Wand zeigt, was unter Wasser liegt.
const NOISE_GL = 'float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }\nfloat vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }\nfloat fbm(vec2 p){ float s = 0.0, a = 0.5; for (int k = 0; k < 4; k++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }\n';
// uWv: kx, kz, w, Höhe · uPh: Phase · uBr: Richtung (x, z), Ort des Brechers entlang der Richtung, Höhe · uCut: Schnitt an (x, an)
const seaU = { uT: { value: 0 }, uWv: { value: [...Array(NW)].map(() => new T.Vector4()) }, uPh: { value: [0, 0, 0, 0, 0, 0] }, uHs: { value: 1 }, uSun: { value: SUN }, uFogC: { value: new T.Color() }, uFogD: { value: 0.00006 }, uSkyC: { value: new T.Color() }, uDw: { value: new T.Vector4() }, uBr: { value: new T.Vector4(0, 1, 0, 0) }, uBo: { value: new T.Vector2() }, uCut: { value: new T.Vector2() }, uUnd: { value: 0 }, uDir: { value: new T.Vector2(0, 1) } };
const SEA_GL = `uniform float uT, uHs; uniform vec4 uWv[${NW}]; uniform float uPh[${NW}]; uniform vec4 uBr; uniform vec2 uBo;
float brk(vec2 p){ if (uBr.w < 0.01) return 0.0; vec2 q = p - uBo; float a = dot(q, uBr.xy) - uBr.z, b = dot(q, vec2(-uBr.y, uBr.x)); float w = a > 0.0 ? 1.1 : 3.4; return exp(-a * a / (w * w)) * exp(-b * b / 130.0); }
vec3 sea(vec2 p){ vec3 r = vec3(0.0); for (int i = 0; i < ${NW}; i++) { vec4 v = uWv[i]; float s = v.x * p.x + v.y * p.y - v.z * uT + uPh[i], e = exp(sin(s) - 1.0); r += vec3((e - ${WM}) * v.w, v.xy * (v.w * e * cos(s))); } return r; }
`;
const SEA = (() => {
  const NR = COARSE ? 120 : 190, NA = COARSE ? 160 : 260, P = [0, 0, 0], I = []; let r = 0;
  for (let i = 1; i <= NR; i++) { r = i === NR ? 60000 : r + Math.max(0.4, r * (COARSE ? 0.062 : 0.04)); for (let k = 0; k < NA; k++) { const a = (k + (i % 2) * 0.5) / NA * TAU; P.push(r * Math.cos(a), 0, r * Math.sin(a)); } }
  for (let k = 0; k < NA; k++) I.push(0, 1 + (k + 1) % NA, 1 + k); for (let i = 0; i < NR - 1; i++) for (let k = 0; k < NA; k++) { const a = 1 + i * NA + k, b = 1 + i * NA + (k + 1) % NA; I.push(a, b, a + NA, b, b + NA, a + NA); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: seaU, side: T.DoubleSide,
    vertexShader: SEA_GL + 'varying vec3 vW; varying float vH, vB; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float d = length(w.xz - modelMatrix[3].xz), f = 1.0 - smoothstep(300.0, 1200.0, d); vH = sea(w.xz).x * f; vB = brk(w.xz); w.y += vH + vB * uBr.w; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: SEA_GL + NOISE_GL + `uniform vec3 uSun, uFogC, uSkyC; uniform float uFogD, uUnd; uniform vec4 uDw; uniform vec2 uCut, uDir; varying vec3 vW; varying float vH, vB;
void main(){
  if (uCut.y > 0.5 && vW.x > uCut.x) discard;
  vec3 Ey = cameraPosition - vW; float d = length(Ey); Ey /= d; float nf = 1.0 - smoothstep(60.0, 420.0, d), mf = 1.0 - smoothstep(900.0, 6000.0, d); vec2 q = vW.xz, dr = uDir * uT;
  vec2 g = sea(q).yz * mix(0.35, 1.0, mf); float e = 0.3, a = 0.12 + 0.045 * min(uHs, 5.0), n0 = fbm(q * 0.6 - dr * 0.8), nx = fbm((q + vec2(e, 0)) * 0.6 - dr * 0.8), nz = fbm((q + vec2(0, e)) * 0.6 - dr * 0.8); g += vec2(nx - n0, nz - n0) / e * a * 1.9 * nf;
  float m1 = vn(q * 3.1 - dr * 1.7), m2 = vn((q + vec2(0.12, 0)) * 3.1 - dr * 1.7), m3 = vn((q + vec2(0, 0.12)) * 3.1 - dr * 1.7); g += vec2(m2 - m1, m3 - m1) / 0.12 * 0.06 * (1.0 - smoothstep(12.0, 70.0, d)); g += (vec2(vn(q * 0.09 + 3.0), vn(q * 0.09 + 9.0)) - 0.5) * 0.12 * mf;
  float dw = 0.0, spr = 0.0; if (uDw.w > 0.01) { vec2 u = normalize(q - uDw.xy + 0.01) * 2.6; float p1 = fract(uT * 1.7), p2 = fract(p1 + 0.5); spr = mix(fbm(q * 1.3 - u * p1), fbm(q * 1.3 + 31.0 - u * p2), abs(p1 * 2.0 - 1.0)); vec2 r = q - uDw.xy; float l = length(r), R = uDw.z; dw = exp(-pow((l - R * 1.15) / (R * 0.75), 2.0)) * uDw.w; g += r / max(l, 0.1) * cos(l * 2.6 - uT * 11.0) * 0.3 * dw; }
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
  if (uUnd > 0.5) { float s = pow(max(dot(refract(Ey, -N, 1.1), uSun), 0.0), 6.0), fen = smoothstep(0.35, 0.95, abs(Ey.y) + 0.14 * (n0 - 0.5)); vec3 c = mix(vec3(0.05, 0.3, 0.38), vec3(0.55, 0.83, 0.87), fen) + vec3(0.7, 0.8, 0.75) * s * 0.4 + 0.25 * vB; gl_FragColor = vec4(mix(c, vec3(0.045, 0.27, 0.36), 1.0 - exp(-d * 0.035)), 1.0); return; }
  float nv = max(dot(N, Ey), 0.0), F = min(0.02 + 0.98 * pow(1.0 - nv, 5.0), 0.62 + 0.2 * mf); vec3 R = reflect(-Ey, N); R.y = abs(R.y); vec3 sk = mix(uFogC, uSkyC, pow(clamp(R.y, 0.0, 1.0), 0.55)); float hh = clamp(vH / max(uHs, 0.5) + 0.35, 0.0, 1.2);
  vec3 c = vec3(0.025, 0.125, 0.185) + vec3(0.05, 0.28, 0.33) * (0.3 + 0.5 * hh) * (0.55 + 0.45 * nv); c = mix(c, sk, F);
  float rs = max(dot(R, uSun), 0.0); c += vec3(1.0, 0.93, 0.8) * (pow(rs, 90.0) * 0.28 + pow(rs, 420.0) * 0.45 * (1.0 - smoothstep(30.0, 140.0, d)));
  float cap = smoothstep(0.7, 5.0, uHs), fo = smoothstep(0.66 - 0.16 * cap, 0.92 - 0.12 * cap, fbm(q * 0.24 - dr * 0.35) * 0.72 + 0.4 * hh) * cap * smoothstep(0.38, 0.62, fbm(q * 0.05 - dr * 0.1) + 0.08) * smoothstep(0.33, 0.63, fbm(q * 1.7)); fo *= mix(0.5, 1.0, nf);
  fo = max(fo, dw * smoothstep(0.45, 0.8, spr) * 0.75);
  if (uBr.w > 0.01) { float b = vB * smoothstep(0.0, 1.2, uBr.w); fo = max(fo, smoothstep(0.3, 0.75, b + 0.45 * (fbm(q * 1.4 - uBr.xy * uT * 3.0) - 0.5))); }
  c = mix(c, vec3(0.92, 0.96, 0.98) * (0.82 + 0.18 * fbm(q * 3.0)), clamp(fo, 0.0, 1.0));
  c = mix(c, uFogC, 1.0 - exp(-uFogD * uFogD * d * d)); gl_FragColor = vec4(c, 1.0);
}` }));
  m.frustumCulled = false; m.raycast = () => {}; scene.add(m); return m;
})();
themeHooks.push(() => { seaU.uFogC.value.set(SH.hor); seaU.uSkyC.value.set(SH.top); });
/* ---------- Schnittbild: Wand aus Wasser vor dem Hubschrauber, dunkler Grund dahinter ---------- */
const CUT = { on: false, x: 0, G: group(scene) };
{
  const W = 240, n = 360, wand = (mat, tief) => { const p = [], I = []; for (let i = 0; i <= n; i++) { const z = (i / n - 0.5) * W; p.push(0, 0, z, 0, -tief, z); if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k, k - 1, k + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(I); const m = new T.Mesh(g, mat); m.frustumCulled = false; m.raycast = () => {}; CUT.G.add(m); return m; };
  const vs = SEA_GL + 'varying float vY, vT; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float h = sea(w.xz).x + brk(w.xz) * uBr.w; vT = h; w.y = position.y > -0.01 ? h : position.y; vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }';
  const vorn = wand(new T.ShaderMaterial({ uniforms: seaU, side: T.DoubleSide, transparent: true, depthWrite: false, vertexShader: vs, fragmentShader: 'varying float vY, vT; void main(){ float t = max(vT - vY, 0.0); vec3 c = mix(vec3(0.16, 0.52, 0.62), vec3(0.02, 0.16, 0.24), smoothstep(0.0, 9.0, t)); float k = 1.0 - smoothstep(0.03, 0.09, t); gl_FragColor = vec4(mix(c, vec3(0.85, 0.96, 0.98), k), mix(mix(0.26, 1.0, smoothstep(3.5, 11.0, t)), 0.95, k)); }' }), 60); vorn.renderOrder = 20; CUT.vorn = vorn;
  const hint = wand(new T.ShaderMaterial({ uniforms: seaU, side: T.DoubleSide, vertexShader: vs, fragmentShader: 'varying float vY, vT; void main(){ float t = max(vT - vY, 0.0); gl_FragColor = vec4(mix(vec3(0.22, 0.6, 0.7), vec3(0.02, 0.16, 0.24), smoothstep(-1.0, 10.0, t)), 1.0); }' }), 60); hint.position.x = -11; CUT.hint = hint;
}
/* ---------- Unter Wasser: blauer Nebel statt Himmel ---------- */
const UW = { on: false, C: new T.Color(0.045, 0.27, 0.36) };
const nassKam = () => { const c = camera.position; return c.y < wasser(c.x, c.z) - 0.03 && !(S.view === 'cut') && !(inCab(S.view) && S.h.air > 0.35); };
function unterWasser() {
  const on = nassKam(); seaU.uUnd.value = on ? 1 : 0; UW.on = on; const l = $('#stage'); if (l._uw !== on) { l._uw = on; l.classList.toggle('uw', on); }
  if (on) { scene.fog.color.setRGB(0.045, 0.27, 0.36); if (renderer.outputEncoding === T.sRGBEncoding) scene.fog.color.convertSRGBToLinear(); scene.fog.density = 0.032; sky.visible = false; scene.background = UW.C; hemiL.intensity = 0.95; keyL.intensity = 0.7; CU.G.visible = false; }
  else { scene.fog.color.set(SH.hor); scene.fog.density = 0.00006; sky.visible = true; scene.background = null; hemiL.intensity = 0.5; keyL.intensity = 1.5; CU.G.visible = true; }
}
const brHoehe = b => 0.3 + 0.2 * b;
function seaStep() {
  const W = FL.W; for (let i = 0; i < NW; i++) { seaU.uWv.value[i].set(W[i][0], W[i][1], W[i][2], W[i][3]); seaU.uPh.value[i] = W[i][4]; } seaU.uT.value = S.t; seaU.uHs.value = Math.max(S.hs, S.sw * 0.35); SEA.position.set(HP0.x, 0, HP0.z);
  const bea = (S.kind === 'dit' || S.kind === 'cru' ? 118 : S.bea) * DEG; seaU.uDir.value.set(Math.cos(bea), Math.sin(bea)); seaU.uBr.value.w = 0;
  if (FL.tBr !== null && FL.tBr !== undefined) { const u = S.t - FL.tBr - 0.35, H = brHoehe(FL.brH), k = sstep(-5, -2, u) * (1 - sstep(0.1, 1.9, u)); seaU.uBr.value.set(Math.cos(bea), Math.sin(bea), 6.5 * u, H * k); seaU.uBo.value.set(S.h.s, 0); }
  CUT.on = S.view === 'cut' && camera.position.x > HP0.x + CUTX; CUT.G.visible = CUT.on; CUT.G.position.x = HP0.x + CUTX; CUT.G.position.z = HP0.z; seaU.uCut.value.set(HP0.x + CUTX, CUT.on ? 1 : 0);
}
const CUTX = 3.3;       // Schnittebene vor dem Bug (m)
