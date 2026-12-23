// Rauchfahne, Kelvin-Helmholtz-Wirbel, Hochnebel und Schichtwolken als echte Volumen (Dejans Regel: nie Wolken aus Kugeln). Ein Strahl läuft
// durch die Dichte; gerechnet wird in halber Auflösung in ein eigenes Bild, mit der Tiefe von Gelände, Kamin und Flugzeug. Das Verfahren stammt
// aus contrails/src/js/40-volumen.js, die Dichten sind neu. Einheit: km.
makeVolumenWolke(T, [[0, 0, 0, 1, 1, 1]], { renderer });                                               // legt das 3D-Rauschen an (gemeinsam/volumenwolken.js)
const NOISE3 = makeVolumenWolke.noise;
if (!renderer.capabilities.isWebGL2 || !NOISE3) { fail(); throw new Error('WebGL2'); }
NOISE3.minFilter = NOISE3.magFilter = T.LinearFilter;
const volScene = new T.Scene(), VOLS = [], quadC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const depthRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); depthRT.depthTexture = new T.DepthTexture(4, 4); depthRT.depthTexture.type = T.UnsignedIntType;
const volRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
const depthMat = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide, fog: false });
const VC = { tN: { value: NOISE3 }, tD: { value: depthRT.depthTexture }, uPA: { value: new T.Vector2() }, uNF: { value: new T.Vector2() }, uVI: { value: new T.Matrix4() }, uRes: { value: new T.Vector2(4, 4) }, uSun: { value: SUN }, uAmb: { value: new T.Color() }, uKey: { value: new T.Color() }, uFog: { value: LIGHT.fog }, uHz: { value: HZ }, uT: { value: 0 } };
const VOL_HEAD = `precision highp float; precision highp sampler3D;
uniform sampler3D tN; uniform sampler2D tD; uniform mat4 uVI; uniform vec2 uPA, uNF, uRes; uniform float uT; uniform vec3 uSun, uAmb, uKey, uFog; uniform vec4 uHz;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float nz(vec3 p){ return texture(tN, p).r; }
void strahl(out vec3 ro, out vec3 rd, out float tD0){ vec2 uv = gl_FragCoord.xy / uRes, n = uv * 2.0 - 1.0; float z = texture(tD, uv).r; vec3 d = vec3(n * uPA, -1.0); ro = (uVI * vec4(0.0, 0.0, 0.0, 1.0)).xyz; rd = normalize((uVI * vec4(d, 0.0)).xyz); tD0 = z > 0.9999999 ? 1e9 : uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)) * length(d); }
float phase(float mu){ return 0.72 + 0.28 * pow(max(mu, 0.0), 4.0) + 0.6 * pow(max(mu, 0.0), 30.0); }
// Dunst zwischen Auge und Wolke
float dunst(vec3 ro, vec3 rd, float t){ float y1 = ro.y + rd.y * t, a = min(ro.y, y1), b = max(ro.y, y1), f = b - a < 0.0005 ? step(b, uHz.y) : clamp((uHz.y - a) / (b - a), 0.0, 1.0); return 1.0 - exp(-uHz.x * t * f * 0.8 - t * t * 0.00013); }
`;
const VOL_VS = 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }';
function volume(U, fs) {
  const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: Object.assign({}, VC, U), vertexShader: VOL_VS, fragmentShader: VOL_HEAD + fs, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor }));
  m.frustumCulled = false; m.visible = false; volScene.add(m); VOLS.push(m); return { m, U };
}
/* ---------- Rauch: Gauss-Fahne, deren Dicke oben und unten aus dem gerechneten Austausch folgt ---------- */
const SMOKE = volume({ uC: { value: V(STACK.x, STACK_Y + STACK.h * FTK - 0.02, STACK.z) }, uD: { value: new T.Vector2(1, 0) }, uK: { value: new T.Vector4(3, 3, 12, 0.13) }, uAl: { value: 0.8 }, uLoop: { value: 0 }, uG: { value: FIELD_Y }, uFl: { value: 0 }, uLen: { value: 5 }, uLid: { value: 9 } }, `
uniform vec3 uC; uniform vec2 uD; uniform vec4 uK; uniform float uAl, uLoop, uG, uFl, uLen, uLid;
float yc(float s){ return uC.y + uK.w * (1.0 - exp(-s / 0.22)) + uLoop * 0.16 * (1.0 - exp(-s / 0.5)) * (sin((s - uFl) * 5.2) + 0.45 * sin((s - uFl) * 11.7 + 1.0)); }
// q = (Weg mit dem Wind, Höhe, Seite); Dichte und Abstand zum Rand in Breiten
vec2 rauch(vec3 q, bool voll){
  float s = max(q.x, 0.0), y = q.y - yc(s), k = y > 0.0 ? uK.x : uK.y, sz = 0.0045 + sqrt(k * s * 0.002 / uK.z), sy = 0.0045 + 0.07 * s * (1.0 - 0.35 * smoothstep(0.0, 5.0, s)), e = max(abs(q.z) / sy, abs(y) / sz);
  if (q.x < 0.0) return vec2(0.0, max(e, 3.0 - q.x * 60.0)); if (e > 2.7) return vec2(0.0, e);
  float sm = 0.0045 + sqrt((uK.x + uK.y) * s * 0.001 / uK.z), g = exp(-0.5 * (q.z * q.z / (sy * sy) + y * y / (sz * sz))), d = g * 5.0 / (sm * 2.5) * pow(1.0 + s / 0.10, -0.45) * (1.0 - smoothstep(uLen * 0.7, uLen, s));
  if (voll) { float f = 1.0 / (0.05 + 0.16 * s); vec3 p = vec3(log(1.0 + 3.2 * s) / 0.16 - uFl * 9.0, y * f * (1.0 + 0.7 * step(uK.x, 4.0)), q.z * f); float n = nz(p * 0.22 + 0.3) * 0.62 + nz(p.zxy * 0.62) * 0.38;   // Ballen wachsen mit dem Abstand
    d *= clamp((n - 0.30 - 0.32 * (1.0 - g)) * 3.4, 0.0, 1.6); }
  return vec2(d, e);
}
void main(){
  vec3 ro, rd; float tDd; strahl(ro, rd, tDd); vec3 a = ro - uC; vec2 P = vec2(-uD.y, uD.x);
  vec3 o = vec3(dot(a.xz, uD), ro.y, dot(a.xz, P)), v = vec3(dot(rd.xz, uD), rd.y, dot(rd.xz, P)), L = vec3(dot(uSun.xz, uD), uSun.y, dot(uSun.xz, P));
  vec3 iv = 1.0 / (v + vec3(1e-7)), ta = (vec3(-0.02, uG, -0.9) - o) * iv, tb = (vec3(uLen, uG + 1.5, 0.9) - o) * iv, t0 = min(ta, tb), t1 = max(ta, tb); float tn = max(max(t0.x, max(t0.y, t0.z)), 0.0), tf = min(min(t1.x, min(t1.y, t1.z)), tDd); if (tf <= tn) discard;
  float t = tn, Tr = 1.0, tm = 0.0, wm = 0.0, j = h12(gl_FragCoord.xy), mu = dot(rd, uSun); vec3 C = vec3(0.0); bool erst = true;
  for (int i = 0; i < STEPS; i++) { if (t > tf || Tr < 0.02) break; vec3 q = o + v * t; float s = max(q.x, 0.0), k = min(uK.x, uK.y), sz = 0.0045 + sqrt(k * s * 0.002 / uK.z), sy = 0.0045 + 0.05 * s, w = min(sy, sz); vec2 D = rauch(q, true);
    float st = min(w * 0.55 + t * 0.0012, 0.05); if (D.y > 2.7) { t += max((D.y - 2.7) * w * 0.7, st); continue; } if (erst) { erst = false; t += st * j; continue; }
    float dt = min(st, tf - t); if (D.x > 0.001) { float al = 1.0 - exp(-D.x * dt), sh = rauch(q + L * w * 1.3, false).x * w * 1.6; vec3 c = vec3(uAl) * vec3(1.0, 0.985, 0.97) * (uAmb * (0.75 + 0.25 * exp(-sh)) + uKey * exp(-sh * 0.8) * phase(mu)); C += Tr * al * c; tm += Tr * al * t; wm += Tr * al; Tr *= 1.0 - al; } t += dt; }
  float al = 1.0 - Tr; if (al < 0.003) discard; C = mix(C, uFog * uHz.z * al, dunst(ro, rd, tm / max(wm, 1e-4))); gl_FragColor = vec4(C, al);
}`.replace('STEPS', COARSE ? '90' : '150'));

/* ---------- Kelvin-Helmholtz: die Scherung rollt die Grenze auf (Katzenaugen), sichtbar gemacht als dünne Nebelschicht ---------- */
const BILL = volume({ uB: { value: V(0.3, 0.7, -1.0) }, uD: { value: new T.Vector2(1, 0) }, uFl: { value: 0 }, uX: { value: V(1.9, 0.11, 0.42) } }, `
uniform vec3 uB, uX; uniform vec2 uD; uniform float uFl; const float LA = 0.46;
float nebel(vec3 q){
  float X = mod(q.x - uFl + LA * 0.5, LA) - LA * 0.5, zelle = floor((q.x - uFl + LA * 0.5) / LA), A = smoothstep(-1.7, 0.9, q.x + 0.25 * sin(zelle * 2.1)), H = 0.058 * (0.35 + 0.65 * A);
  X += 0.05 * (nz(vec3(q.z * 0.9, zelle * 0.13, 0.4)) - 0.5); float r2 = X * X / (LA * LA * 0.075) + q.y * q.y / (H * H), w = A * 5.6 * exp(-r2 * 1.15), sc = 0.42 * LA / H, x = X / sc; float y = -x * sin(w) + q.y * cos(w);
  float th = 0.0125 + 0.006 * A, d = exp(-y * y / (th * th)); float n = nz(vec3(q.x - uFl, q.y * 1.6, q.z) * 2.6) * 0.6 + nz(vec3(q.x - uFl, q.y, q.z) * 7.0) * 0.4; d *= clamp((n - 0.28) * 2.6, 0.12, 1.3);
  return d * smoothstep(uX.z, uX.z * 0.62, abs(q.z)) * smoothstep(uX.x, uX.x * 0.75, abs(q.x)) * smoothstep(uX.y, uX.y * 0.8, abs(q.y));
}
void main(){
  vec3 ro, rd; float tDd; strahl(ro, rd, tDd); vec3 a = ro - uB; vec2 P = vec2(-uD.y, uD.x); vec3 o = vec3(dot(a.xz, uD), a.y, dot(a.xz, P)), v = vec3(dot(rd.xz, uD), rd.y, dot(rd.xz, P)), L = vec3(dot(uSun.xz, uD), uSun.y, dot(uSun.xz, P));
  vec3 iv = 1.0 / (v + vec3(1e-7)), ta = (-uX - o) * iv, tb = (uX - o) * iv, t0 = min(ta, tb), t1 = max(ta, tb); float tn = max(max(t0.x, max(t0.y, t0.z)), 0.0), tf = min(min(t1.x, min(t1.y, t1.z)), tDd); if (tf <= tn) discard;
  float N = float(STEPS), dt = (tf - tn) / N, t = tn + dt * h12(gl_FragCoord.xy), Tr = 1.0, mu = dot(rd, uSun); vec3 C = vec3(0.0);
  for (int i = 0; i < STEPS; i++) { if (Tr < 0.02) break; vec3 q = o + v * t; float d = nebel(q) * 9.0; if (d > 0.01) { float al = 1.0 - exp(-d * dt), sh = nebel(q + L * 0.02) * 0.35; C += Tr * al * vec3(0.95, 0.97, 1.0) * (uAmb * 1.05 + uKey * exp(-sh) * phase(mu)); Tr *= 1.0 - al; } t += dt; }
  float al = 1.0 - Tr; if (al < 0.003) discard; C = mix(C, uFog * uHz.z * al, dunst(ro, rd, tn)); gl_FragColor = vec4(C, al);
}`.replace(/STEPS/g, COARSE ? '46' : '80'));

/* ---------- Schichtwolke oder Nebelmeer; uSl.x: Neigung der Untergrenze (Front) ab x = uSl.y ---------- */
const DECK = volume({ uY: { value: new T.Vector2(1, 0.2) }, uSl: { value: new T.Vector2(0, 0) }, uCov: { value: 0.7 }, uExt: { value: 14 }, uFl: { value: new T.Vector2(0, 0) }, uCt: { value: V(0, 0, 0) }, uSz: { value: 1.2 }, uFar: { value: 22 }, uFlat: { value: 0.6 }, uCl: { value: V(0, 0, 9e3) } }, `
uniform vec2 uY, uSl, uFl; uniform float uCov, uExt, uSz, uFar, uFlat; uniform vec3 uCt, uCl;
float wo(vec3 p){
  float h = (p.y - uY.x - uSl.x * (p.x - uSl.y)) / uY.y; if (h < 0.0 || h > 1.0) return 0.0; vec2 q = (p.xz - uFl) / uSz;
  // Schichtwolke: flache, langgezogene Schwaden statt Ballen; uFlat = wie glatt die Oberseite ist
  float big = nz(vec3(q * 0.09, 0.2)); vec2 w = q + 0.55 * (vec2(big, nz(vec3(q.yx * 0.16, 0.7))) - 0.5); float hy = h * uY.y / uSz;
  float n = nz(vec3(w.x * 0.30, hy * 0.8, w.y * 0.13) + 0.1) * 0.62 + nz(vec3(w.x * 0.9, hy * 2.2, w.y * 0.42) + 0.5) * 0.26 + nz(vec3(w.x * 3.1, hy * 5.0, w.y * 1.7)) * 0.12, top = 0.70 + (1.0 - uFlat) * (0.9 * (n - 0.45) + 0.3 * (big - 0.5));
  float c = clamp((n * 0.55 + big * 0.55 - (1.0 - uCov)) * 4.0, 0.0, 1.0) * smoothstep(0.0, 0.10, h) * smoothstep(top, top - 0.16, h); if (uSl.x > 0.0) c *= smoothstep(uSl.y + 0.3, uSl.y + 2.6, p.x);
  c *= smoothstep(0.0, 0.05, uCl.z - dot(p.xz, uCl.xy));                                                 // vorne aufgeschnitten, damit der Schnitt sichtbar bleibt
  return c * (1.0 - smoothstep(uFar * 0.62, uFar, length(p.xz - uCt.xz)));
}
void main(){
  vec3 ro, rd; float tDd; strahl(ro, rd, tDd); float vy = rd.y - uSl.x * rd.x, oy = ro.y - uSl.x * (ro.x - uSl.y); if (abs(vy) < 1e-5) vy = 1e-5; float a = (uY.x - oy) / vy, b = (uY.x + uY.y - oy) / vy, tn = max(min(a, b), 0.0), tf = min(min(max(a, b), tDd), 60.0); if (tf <= tn) discard;
  float N = float(STEPS), t = tn, Tr = 1.0, mu = dot(rd, uSun), j = h12(gl_FragCoord.xy), pt = tn, tm = 0.0, wm = 0.0, sq = tn < 0.2 ? 1.8 : 1.15; vec3 C = vec3(0.0);
  for (int i = 0; i < STEPS; i++) { if (Tr < 0.015) break; float u1 = pow((float(i) + 1.0) / N, sq), tt = tn + (tf - tn) * pow((float(i) + j) / N, sq), e = tn + (tf - tn) * u1, dt = e - pt; pt = e; vec3 p = ro + rd * tt; float d = wo(p) * uExt; if (d < 0.001) continue;
    float s = uY.y * 0.22, sh = (wo(p + uSun * s) + 1.4 * wo(p + uSun * s * 2.4)) * uExt * s, h = clamp((p.y - uY.x - uSl.x * (p.x - uSl.y)) / uY.y, 0.0, 1.0), al = 1.0 - exp(-d * dt); vec3 c = uAmb * (0.62 + 0.5 * h) + uKey * exp(-sh * 0.42) * phase(mu) * 0.95; C += Tr * al * c; tm += Tr * al * tt; wm += Tr * al; Tr *= 1.0 - al; }
  float al = 1.0 - Tr; if (al < 0.003) discard; C = mix(C, uFog * uHz.z * al, dunst(ro, rd, tm / max(wm, 1e-4))); gl_FragColor = vec4(C, al);
}`.replace(/STEPS/g, COARSE ? '34' : '56'));

/* ---------- Einsetzen ins Hauptbild ---------- */
const COMP = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { t: { value: volRT.texture }, uP: { value: new T.Vector2() } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D t; uniform vec2 uP; varying vec2 vUv; void main(){ vec4 c = texture2D(t, vUv) * 0.40; c += (texture2D(t, vUv + uP * vec2(0.5, 0.17)) + texture2D(t, vUv + uP * vec2(-0.5, -0.17)) + texture2D(t, vUv + uP * vec2(-0.17, 0.5)) + texture2D(t, vUv + uP * vec2(0.17, -0.5))) * 0.15; if (c.a < 0.002) discard; gl_FragColor = c; }', transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }));
COMP.frustumCulled = false; COMP.renderOrder = 6; COMP.raycast = () => {}; scene.add(COMP);
const volScale = COARSE ? 0.42 : 0.55;
function sizeVol(w, h) { const k = renderer.getPixelRatio() * volScale, a = Math.max(4, Math.round(w * k)), b = Math.max(4, Math.round(h * k)); depthRT.setSize(a, b); volRT.setSize(a, b); VC.uRes.value.set(a, b); COMP.material.uniforms.uP.value.set(1 / a, 1 / b); }
// Durchsichtiges und Bäume auf Ebene 1: sie zählen nicht zur Tiefe, an der die Volumen enden
camera.layers.enable(1);
function layerSplit() { scene.traverse(o => { if (o === sky || o.isInstancedMesh || ((o.isMesh || o.isPoints || o.isLine) && [].concat(o.material).some(m => m.transparent))) o.layers.set(1); }); }
const rauchU = SMOKE.U;
function volStep(dt) {
  const s = state(), day = S.kind === 'night', n = LIGHT.night, sun = clamp(sunAt(S.h).y * 5, 0, 1);
  VC.uT.value += dt; { const a = VC.uAmb.value.copy(LIGHT.hor).lerp(LIGHT.top, 0.3), g = (a.r + a.g + a.b) / 3; a.lerp(_c0.setRGB(g, g, g), 0.6).multiplyScalar(lerp(0.68, 1.75, n)); } VC.uKey.value.copy(keyL.color).multiplyScalar(lerp(0.62 * Math.max(0.35, sun), 0.34, n));
  // Rauch; in der Nacht heller gezeigt, als er wäre, sonst sieht man ihn nicht
  rauchU.uAl.value = lerp(0.8, 1.55, n);
  const p = s.pl, w = air(STACK.h + 150), d = vec(w.wd, 1); SMOKE.m.visible = S.smoke && S.kind !== 'front' && (S.view !== 'valley' || S.ride !== '') && !(S.kind !== 'night' && S.wall && !S.ride); rauchU.uD.value.set(d.x, d.z);
  rauchU.uK.value.set(clamp(p.ku, 0.12, 70), clamp(p.kd, 0.12, 45), Math.max(3, p.U), p.rise * FTK); rauchU.uLoop.value += (p.loop - rauchU.uLoop.value) * Math.min(1, dt * 2 + (dt ? 0 : 1)); rauchU.uFl.value += dt * p.U * 0.0045;
  // Katzenaugen an der stärksten Scherung über 250 ft
  BILL.m.visible = !!S.bill; if (S.bill) { BILL.U.uB.value.y = YG(BILLF); BILL.U.uD.value.set(1, 0); BILL.U.uFl.value += dt * 0.02; }
  // Wolken und Nebelmeer
  const k = DK[S.kind] || (S.cloud > 0.5 ? DK.over : null); DECK.m.visible = !!k; WALL.m.renderOrder = 4; if (k) { const u = DECK.U; u.uY.value.set(YG(k.y), k.h * FTK); u.uSl.value.set(k.sl || 0, FRONT.x0); u.uCov.value = k.c; u.uExt.value = k.e; u.uSz.value = k.s; u.uFar.value = k.f; u.uCt.value.set(...(k.ct || [0, 0, 0])); u.uFlat.value = k.fl || 0.5; const cut = S.wall && !S.ride && S.view !== 'over' && S.kind !== 'night', sg = S.kind === 'valley' ? -1 : 1; if (cut) u.uCl.value.set(-CUT.uz * sg, CUT.ux * sg, (-CUT.uz * CUT.x + CUT.ux * CUT.z) * sg - 0.03); else u.uCl.value.set(0, 0, 9e3); WALL.m.renderOrder = cut ? 6.5 : 4; const v = vec(KINDS[S.kind].wd, 0.0012 * k.v); u.uFl.value.x += v.x * dt; u.uFl.value.y += v.z * dt; }
}
const BILLF = 700;
// Untergrenze (ft über dem Platz), Dicke (ft), Bedeckung, Dichte, Ballengrösse (km), Reichweite (km), Zug
const DK = { valley: { y: -330, h: 1500, c: 0.80, e: 26, s: 1.3, f: 15, v: 2, ct: [-15, 0, 9], fl: 0.8 }, subs: { y: 1750, h: 1150, c: 0.74, e: 22, s: 1.5, f: 26, v: 9 }, turb: { y: 2050, h: 900, c: 0.62, e: 24, s: 1.0, f: 24, v: 28 }, front: { y: 330, h: 1500, sl: FRONT.k, c: 0.86, e: 16, s: 2.2, f: 24, v: 20 }, over: { y: 4200, h: 1200, c: 0.95, e: 16, s: 2.6, f: 34, v: 20 } };
function drawVol() {
  if (!(COMP.visible = VOLS.some(m => m.visible))) return; camera.updateMatrixWorld(); const e = camera.projectionMatrix.elements; VC.uPA.value.set(1 / e[0], 1 / e[5]); VC.uNF.value.set(camera.near, camera.far); VC.uVI.value.copy(camera.matrixWorld);
  camera.layers.disable(1); scene.overrideMaterial = depthMat; renderer.setRenderTarget(depthRT); renderer.clear(); renderer.render(scene, camera); scene.overrideMaterial = null; camera.layers.enable(1);
  const a = renderer.getClearAlpha(); renderer.setClearColor(0, 0); renderer.setRenderTarget(volRT); renderer.clear(); renderer.render(volScene, quadC); renderer.setRenderTarget(null); renderer.setClearColor(0, a);
}
