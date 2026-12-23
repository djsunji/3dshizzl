// Hintergrund: Atlantik tief unter dem Flugzeug und eine lockere Wolkendecke als echtes Volumen (layer aus 40-volumen.js).
// Eigene Szene ohne Tiefe zum Flugzeug: erst Himmel, Meer und Wolken, dann das Flugzeug darüber.
const bgS = new T.Scene(); bgS.add(sky);
const seaU = { tN: { value: NOISE3 }, uSun: skyU.uSun, uHor: skyU.uHor, uFlow: { value: 0 }, uH: { value: 10600 } };
const sea = new T.Mesh(new T.CircleGeometry(520000, 96).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: seaU, depthTest: false, depthWrite: false,
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `precision highp float; precision highp sampler3D; uniform sampler3D tN; uniform vec3 uSun, uHor; uniform float uFlow, uH; varying vec3 vW;
float nz(vec3 p){ return texture(tN, p).r; }
void main(){ vec3 d = vW - cameraPosition; float t = length(d); d /= t; vec2 q0 = vec2(vW.x - uFlow, vW.z), q = vec2(q0.x * 0.83 + q0.y * 0.56, q0.y * 0.83 - q0.x * 0.56), q2 = vec2(q0.x * 0.42 - q0.y * 0.91, q0.y * 0.42 + q0.x * 0.91); float k = 1.0 - smoothstep(8.0, 60.0, t / uH), s = uH / 10600.0;
  float a = nz(vec3(q / (61000.0 * s), 0.2)), m = nz(vec3(q2 / (23000.0 * s), 0.45)), b = nz(vec3(q2 / (9700.0 * s) + 0.3, 0.6 + 0.35 * a)), c = nz(vec3(q.x / (2900.0 * s), q.y / (4300.0 * s), 0.8 + 0.6 * m)); b = mix(b, m, 0.45); c = mix(c, 0.5, smoothstep(1.2, 5.0, t / uH)); float w = mix(0.5, b * 0.55 + c * 0.45, k);
  vec3 col = mix(vec3(0.035, 0.170, 0.300), vec3(0.075, 0.270, 0.410), clamp(a * 0.9 + (w - 0.5) * 1.1, 0.0, 1.0)); float fr = pow(1.0 - max(-d.y, 0.0), 5.0); col = mix(col, uHor * 0.85, fr * 0.7);
  vec3 n = normalize(vec3((b - 0.5) * 0.22 * k, 1.0, (c - 0.5) * 0.22 * k)), r = reflect(d, n); col += vec3(1.0, 0.95, 0.85) * (pow(max(dot(r, uSun), 0.0), 60.0) * 0.55 + pow(max(dot(r, uSun), 0.0), 8.0) * 0.10);
  gl_FragColor = vec4(mix(col, uHor, 1.0 - exp(-pow(t / 230000.0, 1.4))), 1.0); }` }));
sea.frustumCulled = false; sea.renderOrder = -5; bgS.add(sea);
const CLOUD = layer({ uY: -8900, uH: 1500, uSz: 9500, uCov: 0.53, uExt: 0.0042, uSoft: 4.6, uFar: 230000 });
let flowX = 0;
function placeBg(dt, low) {   // low: Anflug, 900 m über dem Meer, ohne Wolken darunter
  flowX -= dt * (low ? 72 : 230); const h = low ? 900 : 10600; sea.position.y = -h; seaU.uH.value = h; seaU.uFlow.value = flowX; CLOUD.U.uFlow.value = flowX; CLOUD.m.visible = !low;
}

/* ---------- Bild zusammensetzen ---------- */
function draw(sc, bg) {
  camera.updateMatrixWorld(); renderer.setClearColor(CLEAR, 1);
  if (bg) {
    const e = camera.projectionMatrix.elements, far = camera.far, near = camera.near; VC.uPA.value.set(1 / e[0], 1 / e[5], e[8], e[9]); VC.uNF.value.set(near, far); VC.uVI.value.copy(camera.matrixWorld); VC.uPix.value = 2 * Math.tan(camera.fov * DEG / 2) / VC.uRes.value.y; VC.uDay.value = DAY.k; VC.uLow.value = DAY.low;
    const vol = VOLS.some(m => m.visible); if (vol) { renderer.setRenderTarget(depthRT); renderer.clear(); renderer.setClearColor(0, 0); renderer.setRenderTarget(volRT); renderer.clear(); renderer.render(volScene, compC); renderer.setClearColor(CLEAR, 1); }
    camera.near = 20; camera.far = 700000; camera.updateProjectionMatrix(); renderer.setRenderTarget(null); renderer.clear(); renderer.render(bgS, camera); if (vol) renderer.render(compS, compC); renderer.clearDepth(); camera.near = near; camera.far = far; camera.updateProjectionMatrix();
  } else { renderer.setRenderTarget(null); renderer.clear(); }
  renderer.render(sc, camera);
}
const CLEAR = new T.Color('#dfe7f1');
