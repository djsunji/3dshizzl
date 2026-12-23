// Volumen nach dem Muster von contrails/src/js/40-volumen.js: ein Strahl läuft durch die Dichte, halbe Auflösung, mit der Tiefe von Flugzeug und Gelände.
// Hier: die brechenden Wellen. Ihre Form kommt aus der Strömungsrechnung (khFrame in 05-rechnen.js) als Textur, quer dazu wird sie mit Rauschen gekrümmt.
makeVolumenWolke(T, [[0, 0, 0, 1, 1, 1]], { renderer });                                               // legt das 3D-Rauschen an (gemeinsam/volumenwolken.js)
const NOISE3 = makeVolumenWolke.noise;
if (!renderer.capabilities.isWebGL2 || !NOISE3) { fail(); throw new Error('WebGL2'); }
NOISE3.minFilter = NOISE3.magFilter = T.LinearFilter;
const volScene = new T.Scene(), VOLS = [];
const depthRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); depthRT.depthTexture = new T.DepthTexture(4, 4); depthRT.depthTexture.type = T.UnsignedIntType;
const volRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
const depthMat = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide });
const VC = { tN: { value: NOISE3 }, tD: { value: depthRT.depthTexture }, uPA: { value: new T.Vector4() }, uNF: { value: new T.Vector2() }, uVI: { value: new T.Matrix4() }, uRes: { value: new T.Vector2(4, 4) }, uPix: { value: 0.001 }, uSun: { value: SUN }, uDay: { value: 1 }, uLow: { value: 0 }, uHaze: skyU.uHazeC, uJ: { value: 0 } };
const VOL_VS = 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const VOL_HEAD = `precision highp float; precision highp sampler3D;
uniform sampler3D tN; uniform sampler2D tD; uniform mat4 uVI; uniform vec4 uPA; uniform vec2 uNF; uniform vec2 uRes; uniform float uPix, uDay, uLow, uJ; uniform vec3 uSun, uHaze;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float nz(vec3 p){ return texture(tN, p).r; }
void strahl(out vec3 ro, out vec3 rd, out float tMaxD){ vec2 uv = gl_FragCoord.xy / uRes, n = uv * 2.0 - 1.0; float z = texture(tD, uv).r; vec3 d = vec3((n.x + uPA.z) * uPA.x, (n.y + uPA.w) * uPA.y, -1.0); ro = (uVI * vec4(0.0, 0.0, 0.0, 1.0)).xyz; rd = normalize((uVI * vec4(d, 0.0)).xyz); tMaxD = z > 0.9999999 ? 1e9 : uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)) * length(d); }
// Rauschen mit gleitender Körnung: size = Grösse der Ballen in m, Stufen sind Zweierpotenzen, damit nichts springt
float nzS(vec3 p, float size){ float k = log2(size * 3.2), f = floor(k), u = k - f; float a = nz(p / exp2(f)), b = nz(p / exp2(f + 1.0)); return mix(a, b, u); }
// Rauschen kachelt: der lange Weg in x wird schräg durch den Würfel geführt, damit sich kein Muster wiederholt
vec3 dreh(vec3 p){ return vec3(p.x * 0.83 + p.y * 0.52 - p.z * 0.21, p.x * 0.31 + p.y * 0.78 + p.z * 0.54, p.x * 0.463 - p.y * 0.34 + p.z * 0.82); }`;
const FULL_VS = 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', BLEND = { transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor };
function volume(fs, U) { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial(Object.assign({ uniforms: Object.assign({}, VC, U), vertexShader: FULL_VS, fragmentShader: VOL_HEAD + fs }, BLEND))); m.frustumCulled = false; m.visible = false; volScene.add(m); VOLS.push(m); return { m, U: m.material.uniforms }; }
const HD = JS.LAY / 2, LAM = JS.KH.lx * HD, KHH = 2 * JS.KH.h * HD;                                        // halbe Schichtdicke, Wellenlänge und Höhe des Rechengebiets (m)
const khTex = () => { const t = new T.DataTexture(new Uint8Array(JS.KH.nx * JS.KH.nz * 4).fill(128), JS.KH.nx, JS.KH.nz, T.RGBAFormat, T.UnsignedByteType); t.wrapS = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; };
const KT0 = khTex(), KT1 = khTex();
const BIL = volume(`
uniform sampler2D tA, tB; uniform float uWi, uK, uTb, uOp, uFlow, uHalf, uZ0, uZ1, uNear, uSl; uniform int uMode, uSteps;
vec4 feld(vec3 q){ vec3 o = vec3(nz(q / 900.0), nz(q / 900.0 + 0.37), nz(q / 310.0 + 0.71)) - 0.5; float ph = (nz(vec3(q.z / 7000.0, 0.31, q.x / 16000.0)) - 0.5) * 0.34;
  vec2 uv = vec2((q.x + o.x * uTb * 420.0) / ${LAM.toFixed(1)} + ph, (q.y + (o.y * 380.0 + o.z * 150.0) * uTb) / ${KHH.toFixed(1)} + 0.5); return mix(texture(tA, uv), texture(tB, uv), uK); }
// Dichte (1/m) und Farbe an einem Punkt
float dicht(vec3 q, vec4 f, float n){ float c = f.r * 2.0 - 1.0;
  if (uMode == 1) { float b = 1.0 - smoothstep(0.66, 0.97, abs(c)); if (uWi < 0.01) return 0.0062 * b * smoothstep(0.18, 0.72, n + 0.32 * b); vec3 g = q + (vec3(nz(q / 1500.0), nz(q / 1500.0 + 0.3), nz(q / 1500.0 + 0.6)) - 0.5) * 900.0; float r1 = 1.0 - abs(nz(g / vec3(1150.0, 620.0, 900.0)) - 0.5) * 9.0, r2 = 1.0 - abs(nz(g / 420.0 + 0.4) - 0.5) * 8.0; return 0.0055 * (smoothstep(0.35, 1.0, r1) + 0.55 * smoothstep(0.45, 1.0, r2)) * smoothstep(0.38, 0.60, nz(q / 2600.0 + 0.7)); }
  if (uMode == 2) { float w = abs(f.g - 0.5) / 0.8; float m = nz(vec3(q.x / 900.0, q.y / 2200.0, q.z / 900.0) + 0.2); return 0.0040 * smoothstep(0.12, 0.62, w + (m - 0.5) * 0.16 + (n - 0.5) * 0.10) * smoothstep(900.0, 260.0, abs(q.y)); }
  float g = smoothstep(0.05, -0.32, c + (n - 0.5) * 0.7) * smoothstep(-95.0, 25.0, q.y + (n - 0.5) * 90.0); return 0.016 * g; }
void main(){
  vec3 ro, rd; float tD; strahl(ro, rd, tD); vec3 iv = 1.0 / (rd + vec3(1e-7)), a = (vec3(-uHalf, -960.0, uZ0) - ro) * iv, b = (vec3(uHalf, 960.0, uZ1) - ro) * iv, t0 = min(a, b), t1 = max(a, b);
  float tn = max(max(t0.x, max(t0.y, t0.z)), 0.0), tf = min(min(t1.x, min(t1.y, t1.z)), tD); if (tf <= tn || uMode == 0) discard;
  float N = float(uSteps), j = h12(gl_FragCoord.xy), Tr = 1.0, tm = 0.0, wm = 0.0, pt = tn, pw = tn < 1.0 ? 1.7 : 1.0; vec3 C = vec3(0.0), L = normalize(uSun); float mu = dot(rd, L);
  for (int i = 0; i < 160; i++) { if (i >= uSteps || Tr < 0.02) break; float t = tn + (tf - tn) * pow((float(i) + j) / N, pw), te = tn + (tf - tn) * pow((float(i) + 1.0) / N, pw), dt = te - pt; pt = te; vec3 p = ro + rd * t, q = vec3(p.x - uFlow, p.y - uSl, p.z);
    vec4 f = feld(q); float far = smoothstep(500.0, 9000.0, t), n = mix(nz(q / 420.0) * 0.6 + nz(q / 130.0 + 0.5) * 0.4, 0.5, far * 0.6), d = dicht(q, f, n) * uOp;
    d *= smoothstep(uHalf, uHalf * 0.62, abs(p.x)) * smoothstep(uZ0, uZ0 * 0.7, p.z) * smoothstep(uNear * 0.2, uNear, t) * mix(1.0, exp(-t / 1700.0), uWi); if (d < 1e-6) continue;
    vec3 h = q + L * 70.0; float sh = dicht(h, feld(h), n) * uOp, li = exp(-sh * (uMode == 3 ? 130.0 : 90.0)), al = 1.0 - exp(-d * dt), c = f.r * 2.0 - 1.0; vec3 k;
    if (uMode == 1) { k = mix(vec3(0.98, 0.44, 0.10), vec3(1.0, 0.90, 0.72), smoothstep(-0.62, -0.05, c)); k = mix(k, vec3(0.13, 0.42, 0.93), smoothstep(0.02, 0.62, c)); k = mix(k, mix(vec3(1.0, 0.70, 0.42), vec3(0.97, 0.98, 1.0), smoothstep(-0.7, 0.1, c)), uWi); k = mix(k, vec3(0.45, 0.72, 1.0), uWi * 0.8 * smoothstep(0.1, 0.8, c)); k *= mix(0.52 + 0.6 * li, 0.78 + 0.28 * li, uWi); }
    else if (uMode == 2) { k = (f.g > 0.5 ? vec3(1.0, 0.34, 0.36) : vec3(0.16, 0.50, 1.0)) * (0.7 + 0.4 * li); }
    else k = mix(vec3(0.62, 0.71, 0.86), vec3(1.05, 1.03, 1.0), smoothstep(0.0, 0.8, li)) * (0.86 + 0.25 * pow(max(mu, 0.0), 5.0));
    C += Tr * al * k; tm += Tr * al * t; wm += Tr * al; Tr *= 1.0 - al; }
  float al = 1.0 - Tr; if (al < 0.003) discard; float t = tm / max(wm, 1e-4); C = mix(C, uHaze * al, 1.0 - exp(-pow(t / 60000.0, 1.3))); gl_FragColor = vec4(C, al);
}`, { tA: { value: KT0 }, tB: { value: KT1 }, uK: { value: 0 }, uTb: { value: 0 }, uWi: { value: 0 }, uOp: { value: 1 }, uFlow: { value: 0 }, uSl: { value: 0 }, uHalf: { value: 7000 }, uZ0: { value: -2600 }, uZ1: { value: 0 }, uNear: { value: 1 }, uMode: { value: 1 }, uSteps: { value: COARSE ? 60 : 96 } });
// Bild der Rechnung zur Zeit f (Bruchteile erlaubt) in die beiden Texturen legen
let khA = null, khB = null;
function khShow(q, f) {
  const n = q.out.length; if (!n) return 0; f = clamp(f, 0, n - 1); const i = Math.floor(f), j = Math.min(n - 1, i + 1), A = q.out[i], B = q.out[j];
  if (khA !== A) { khA = A; KT0.image.data.set(A.D); KT0.needsUpdate = true; } if (khB !== B) { khB = B; KT1.image.data.set(B.D); KT1.needsUpdate = true; } BIL.U.uK.value = f - i; return f;
}
// Vertikalwind (in halben Sprüngen) am Ort x, y (m, Mitte der Schicht = 0)
function khW(x, y) { if (!khA) return 0; const { nx, nz } = JS.KH, u = ((x / LAM) % 1 + 1) % 1 * nx, i = Math.floor(u) % nx, k = clamp(Math.round((y / KHH + 0.5) * (nz - 1)), 0, nz - 1), c = (k * nx + i) * 4 + 1; return Math.abs(y) > KHH / 2 ? 0 : (lerp(khA.D[c], khB.D[c], BIL.U.uK.value) / 255 - 0.5) / 0.8; }
// Zusammensetzen: das Volumenbild über das fertige Bild legen
const compS = new T.Scene(), compC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), compM = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { t: { value: volRT.texture }, uP: { value: new T.Vector2() } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D t; uniform vec2 uP; varying vec2 vUv; void main(){ vec4 c = texture2D(t, vUv) * 0.40; c += (texture2D(t, vUv + uP * vec2(0.5, 0.17)) + texture2D(t, vUv + uP * vec2(-0.5, -0.17)) + texture2D(t, vUv + uP * vec2(-0.17, 0.5)) + texture2D(t, vUv + uP * vec2(0.17, -0.5))) * 0.15; if (c.a < 0.002) discard; gl_FragColor = c; }', transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); compM.frustumCulled = false; compS.add(compM);
let volScale = COARSE ? 0.42 : 0.55;
function sizeVol(w, h) { const k = renderer.getPixelRatio() * volScale, a = Math.max(4, Math.round(w * k)), b = Math.max(4, Math.round(h * k)); depthRT.setSize(a, b); volRT.setSize(a, b); VC.uRes.value.set(a, b); compM.material.uniforms.uP.value.set(1 / a, 1 / b); }
camera.layers.enable(1); let frameN = 0; const overScene = new T.Scene();                                                       // overScene: Linien, Pfeile und Marken über den Wolken
function draw(sc, over) {
  camera.updateMatrixWorld(); { const e = camera.projectionMatrix.elements; VC.uPA.value.set(1 / e[0], 1 / e[5], e[8], e[9]); VC.uNF.value.set(camera.near, camera.far); }   // Strahl direkt aus der Projektion: die Umkehrmatrix ist bei naher Ebene von wenigen Metern zu ungenau
  VC.uVI.value.copy(camera.matrixWorld); VC.uPix.value = 2 * Math.tan(camera.fov * DEG / 2) / VC.uRes.value.y; VC.uDay.value = DAY.k; VC.uLow.value = DAY.low;
  const vol = VOLS.some(m => m.visible);
  if (vol) { const sv = sky.visible; sky.visible = false; camera.layers.disable(1); sc.overrideMaterial = depthMat; renderer.setRenderTarget(depthRT); renderer.clear(); renderer.render(sc, camera); sc.overrideMaterial = null; camera.layers.enable(1); sky.visible = sv; renderer.setClearColor(0, 0); renderer.setRenderTarget(volRT); renderer.clear(); renderer.render(volScene, compC); }
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(sc, camera); if (vol) renderer.render(compS, compC); camera.layers.set(2); renderer.render(sc, camera); camera.layers.set(0); camera.layers.enable(1); if (over) renderer.render(over, camera); frameN++;
}
// Flugzeug auf eigener Ebene: Es wird nach dem Volumen gezeichnet, so bleiben seine Kanten glatt (auch die Lichter müssen auf dieser Ebene sein)
const planeLayer = A => A.g.traverse(o => { if (o.layers.mask !== 4) o.layers.set(2); });
const lichtEbene = sc => sc.traverse(o => { if (o.isLight) o.layers.enable(2); });
