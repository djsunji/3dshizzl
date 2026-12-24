// Hintergrund im Reiseflug: Meereis mit Rinnen in der Dämmerung, darüber eine dünne Wolkendecke als echtes Volumen (layer aus 40-volumen.js).
// Eigene Szene ohne Tiefe zum Flugzeug: erst Himmel, Eis und Wolken, dann das Flugzeug darüber.
const bgS = new T.Scene(); bgS.add(sky);
const iceU = { tN: { value: NOISE3 }, uSun: skyU.uSun, uHor: skyU.uHor, uFlow: { value: 0 }, uH: { value: 10600 }, uDay: { value: 1 } };
const ice = new T.Mesh(new T.CircleGeometry(520000, 96).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: iceU, depthTest: false, depthWrite: false,
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `precision highp float; precision highp sampler3D; uniform sampler3D tN; uniform vec3 uSun, uHor; uniform float uFlow, uH, uDay; varying vec3 vW;
float nz(vec3 p){ return texture(tN, p).r; }
// Rinnen: dort, wo ein Rauschfeld die Mitte kreuzt; w = Breite
float rinne(vec2 q, float sz, float o, float w){ float n = nz(vec3(q / sz, o)) * 0.72 + nz(vec3(q / (sz * 0.37), o + 0.31)) * 0.28; return 1.0 - smoothstep(w * 0.35, w, abs(n - 0.5)); }
void main(){ vec3 d = vW - cameraPosition; float t = length(d); d /= t; vec2 q0 = vec2(vW.x - uFlow, vW.z), q = vec2(q0.x * 0.83 + q0.y * 0.56, q0.y * 0.83 - q0.x * 0.56), q2 = vec2(q0.x * 0.42 - q0.y * 0.91, q0.y * 0.42 + q0.x * 0.91);
  float k = 1.0 - smoothstep(1.5, 9.0, t / uH), a = nz(vec3(q / 52000.0, 0.2)), b = nz(vec3(q2 / 9000.0, 0.6)), c = nz(vec3(q / 2300.0, 0.8));
  float l1 = rinne(q, 61000.0, 0.13, 0.016), l2 = rinne(q2, 24000.0, 0.47, 0.014) * smoothstep(0.42, 0.6, a), l3 = rinne(q, 9000.0, 0.77, 0.018) * k * smoothstep(0.45, 0.62, b);
  vec3 eis = mix(vec3(0.60, 0.70, 0.82), vec3(0.90, 0.94, 0.98), clamp(0.5 + (a - 0.5) * 1.5 + (b - 0.5) * 0.9 + (c - 0.5) * 0.7 * k, 0.0, 1.0)), neu = vec3(0.36, 0.46, 0.58), off = vec3(0.05, 0.12, 0.21);
  float fr = pow(1.0 - max(-d.y, 0.0), 5.0); vec3 wa = mix(off, uHor * 0.8, fr * 0.7); vec3 col = mix(eis, mix(neu, wa, smoothstep(0.45, 0.62, b)), clamp(l1 + l2 + l3 * 0.7, 0.0, 1.0));
  float s = 0.5 + 0.5 * uSun.y; col *= mix(vec3(0.20, 0.27, 0.42), vec3(0.98, 0.95, 0.92), uDay); vec2 sd = normalize(uSun.xz); col += vec3(0.30, 0.15, 0.09) * pow(max(dot(normalize(d.xz), sd), 0.0), 3.0) * uDay * (0.4 + fr) * s;
  gl_FragColor = vec4(mix(col, uHor * 0.96, 1.0 - exp(-pow(t / 190000.0, 1.7))), 1.0); }` }));
ice.frustumCulled = false; ice.renderOrder = -5; bgS.add(ice);
const CLOUD = layer({ uY: -9100, uH: 900, uSz: 15000, uCov: 0.47, uExt: 0.0030, uSoft: 3.4, uFar: 230000 });
let flowX = 0;
function placeBg(dt, h) { flowX -= dt * 250; ice.position.y = -h; iceU.uH.value = h; iceU.uFlow.value = flowX; iceU.uDay.value = clamp(DAY.k * 1.5, 0, 1); CLOUD.U.uFlow.value = flowX; CLOUD.U.uY.value = -h + 1500; }

/* ---------- Bild zusammensetzen ---------- */
const CLEAR = new T.Color('#0a1226');
function draw(sc, bg) {
  camera.updateMatrixWorld(); renderer.setClearColor(CLEAR, 1);
  if (bg) {
    const e = camera.projectionMatrix.elements, far = camera.far, near = camera.near; VC.uPA.value.set(1 / e[0], 1 / e[5], e[8], e[9]); VC.uNF.value.set(near, far); VC.uVI.value.copy(camera.matrixWorld); VC.uPix.value = 2 * Math.tan(camera.fov * DEG / 2) / VC.uRes.value.y; VC.uDay.value = DAY.k; VC.uLow.value = 0.35;
    renderer.setRenderTarget(depthRT); renderer.clear(); renderer.setClearColor(0, 0); renderer.setRenderTarget(volRT); renderer.clear(); renderer.render(volScene, compC); renderer.setClearColor(CLEAR, 1);
    camera.near = 20; camera.far = 700000; camera.updateProjectionMatrix(); renderer.setRenderTarget(null); renderer.clear(); renderer.render(bgS, camera); renderer.render(compS, compC); renderer.clearDepth(); camera.near = near; camera.far = far; camera.updateProjectionMatrix();
  } else { renderer.setRenderTarget(null); renderer.clear(); }
  renderer.render(sc, camera);
}
