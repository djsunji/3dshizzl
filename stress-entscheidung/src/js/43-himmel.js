// Himmel für Pass und Karte, und die Wolkendecke: ein echtes Volumen (Raymarching), dessen Untergrenze mit der Zeit sinkt.
const PSUN = V(0.35, 0.62, 0.62).normalize();
function makeSky(parent) {
  const U = { uTop: { value: new T.Color('#3f86d6') }, uHor: { value: new T.Color('#c6d6e6') }, uSun: { value: PSUN }, uHaze: { value: 0 }, uHazeC: { value: new T.Color('#c6d6e6') } };
  const m = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 uTop, uHor, uSun, uHazeC; uniform float uHaze; varying vec3 vD;
void main(){ vec3 d = normalize(vD); float h = max(d.y, 0.0); vec3 c = mix(uHor, uTop, pow(h, 0.5)); float s = max(dot(d, uSun), 0.0);
  c += vec3(1.0, 0.95, 0.85) * (smoothstep(0.9993, 0.9997, s) * 1.1 + pow(s, 30.0) * 0.22) * (1.0 - uHaze); c = mix(c, uHazeC, uHaze); gl_FragColor = vec4(c, 1.0); }` }));
  m.frustumCulled = false; m.renderOrder = -10; m.raycast = () => {}; parent.add(m); return U;
}
// hoehe: { H, n, x0, z0, d } Gelände in km. set(base, op): Untergrenze in km. Ohne WebGL2 null
function makeDeck(parent, hoehe) {
  const noise = makeVolumenWolke.noise; if (!noise || !renderer.capabilities.isWebGL2) return null;
  const n = hoehe.n, ht = new T.DataTexture(Float32Array.from(hoehe.H), n, n, T.RedFormat, T.FloatType); ht.needsUpdate = true;
  const TH0 = 1.1, W = 40, U = { tN: { value: noise }, tH: { value: ht }, uH0: { value: new T.Vector3(hoehe.x0, hoehe.z0, (n - 1) * hoehe.d) }, uB: { value: 3 }, uOp: { value: 1 }, uFog: { value: new T.Color('#c6d6e6') }, uFogD: { value: 0.01 }, uSun: { value: PSUN }, uT: { value: 0 }, uGrey: { value: 0 }, uCov: { value: 1 }, uHole: { value: new T.Vector3(0, 0, 0) } };
  const mat = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `precision highp sampler3D; uniform sampler3D tN; uniform sampler2D tH; uniform vec3 uH0, uFog, uSun; uniform vec3 uHole; uniform float uB, uOp, uFogD, uT, uGrey, uCov; varying vec3 vP;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float dn(vec3 p){ float y = p.y - uB; vec3 q = p * 0.42 + vec3(uT * 0.004, 0.0, uT * 0.002); float a = texture(tN, q * vec3(1.0, 1.6, 1.0)).r, b = texture(tN, q * 2.7 + 0.3).r; float gp = smoothstep(0.0, 0.16, a * 0.7 + b * 0.3 - (1.0 - uCov)); if (uHole.z > 0.0) gp *= smoothstep(uHole.z * 0.72, uHole.z, length(p.xz - uHole.xy) + (b - 0.5) * 1.4); float e = (a - 0.5) * 0.34 + (b - 0.5) * 0.13;
  return smoothstep(-0.03, 0.16, y + e) * smoothstep(0.0, 0.3, ${TH0.toFixed(2)} - y - e * 1.4) * (0.55 + 0.45 * b) * gp; }
float ground(vec3 p){ vec2 u = (p.xz - uH0.xy) / uH0.z; return (u.x > 0.0 && u.y > 0.0 && u.x < 1.0 && u.y < 1.0) ? texture2D(tH, u).r - 0.03 - p.y : -1.0; }
void main(){
  vec3 ro = cameraPosition, rd = normalize(vP - ro); float y0 = uB - 0.25, y1 = uB + ${(TH0 + 0.25).toFixed(2)}, ta = (y0 - ro.y) / rd.y, tb = (y1 - ro.y) / rd.y, tn = max(min(ta, tb), 0.0), tf = min(max(ta, tb), 34.0);
  if (tf <= tn) discard; float L = min(tf - tn, 9.0), s0 = 0.0, s1 = L;
  for (int i = 1; i <= 30; i++) { float s = L * float(i) / 30.0; if (ground(ro + rd * (tn + s)) > 0.0) { s1 = s; for (int k = 0; k < 5; k++) { float m = 0.5 * (s0 + s1); if (ground(ro + rd * (tn + m)) > 0.0) s1 = m; else s0 = m; } break; } s0 = s; }
  L = s1; float dt = L / 44.0, t = tn + dt * h12(gl_FragCoord.xy), Tr = 1.0, td = -1.0; vec3 col = vec3(0.0);
  for (int i = 0; i < 44; i++) { vec3 p = ro + rd * t;
    float d = dn(p); if (d > 0.01) { if (td < 0.0) td = t; float s = dn(p + uSun * 0.16) * 0.16 + dn(p + uSun * 0.45) * 0.3, up = clamp((p.y - uB) / ${TH0.toFixed(2)}, 0.0, 1.0);
      vec3 c = mix(mix(vec3(0.80, 0.835, 0.875), vec3(0.60, 0.645, 0.70), uGrey), vec3(0.99), up * 0.75 + 0.25 * exp(-s * 5.0)) * (1.0 - 0.16 * uGrey * (1.0 - up)); float a = 1.0 - exp(-d * 7.0 * dt * 3.0); col += Tr * a * c; Tr *= 1.0 - a; if (Tr < 0.02) break; }
    t += dt; }
  float al = 1.0 - Tr; if (al < 0.004) discard; float f = 1.0 - exp(-pow(max(td, 0.0) * uFogD * 1.6, 1.25)); col = mix(col, uFog * al, f); gl_FragColor = vec4(col * uOp, al * uOp); }`,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
  const g = new T.BoxGeometry(W * 2, TH0 + 0.5, W * 2), m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 9; m.raycast = () => {}; parent.add(m);
  return { mesh: m, U, set(b, op) { U.uB.value = b; U.uOp.value = op; m.position.y = b + TH0 / 2; const y = camera.position.y, ins = y > b - 0.27 && y < b + TH0 + 0.27; mat.side = ins ? T.BackSide : T.FrontSide; mat.depthTest = !ins; } };
}
// Flugzeug so gross zeigen, dass es mindestens px Bildpunkte misst (len = Länge in Bildeinheiten)
const upScale = (o, len, px) => o.scale.setScalar(Math.max(1, camera.position.distanceTo(o.position) * PX.k * px / len));
// Daten und Bilder der Geländemodelle erst laden, wenn sie gebraucht werden
const LOADED = {}; function loadScript(src) { return LOADED[src] || (LOADED[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete LOADED[src]; no(); }; document.head.appendChild(s); })); }
