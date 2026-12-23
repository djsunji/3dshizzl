// Flammen, Rauch und Löschmittel als echte Volumen: ein Kasten, durch den der Strahl in Schritten läuft (Rauschen wie bei den Volumenwolken).
// Achse +x des Kastens = Richtung der Flamme. kind 0 Flamme, 1 Rauch, 2 weisses Löschmittel, 3 Ölnebel, 4 Wasserstoffflamme (blass blau); haze() füllt einen Raum mit Rauch oder Löschgas.
const VOLS = [];
function volume(parent, pos, rot, L, W, kind, o) {
  o = o || {}; const g = new T.BoxGeometry(1, 1, 1), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, toneMapped: false,
    uniforms: { uT: { value: 0 }, uA: { value: 0 }, uK: { value: kind }, uCam: { value: V(0, 0, 0) }, uR: { value: o.r0 === undefined ? 0.36 : o.r0 }, uAs: { value: L / W }, uSp: { value: o.sp || 1 }, uAn: { value: o.ring || 0 }, uIn: { value: o.soft || 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT, uA, uK, uR, uAs, uSp, uAn, uIn; uniform vec3 uCam; varying vec3 vP;
float h3(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb(vec3 p){ return vn(p) * 0.55 + vn(p * 2.1 + 7.3) * 0.3 + vn(p * 4.3 + 3.1) * 0.15; }
float dens(vec3 p){ float x = p.x + 0.5, r = length(p.yz); vec3 q = vec3(x * uAs * 3.2 - uT * 2.6 * uSp, p.yz * 4.6); float n = fb(q); q.yz += (n - 0.5) * 2.0; n = fb(q * 1.3 + 5.0);
  float R = uK < 0.5 || uK > 3.5 ? uR * (1.0 + 0.5 * x) * pow(max(0.0, 1.0 - x / (0.35 + 0.65 * uA)), 0.55) : uR + (0.46 - uR) * pow(x, 0.7); float d = 1.0 - r / max(R, 0.001);
  if (uAn > 0.0) d = min(d, (r - uAn * (1.0 - smoothstep(0.0, 0.3, x))) / max(R, 0.001) * 3.0);
  return clamp(d * 1.5 + (n - 0.52) * 2.4 - (1.0 - smoothstep(0.0, uIn + 0.001, x)) * 1.9, 0.0, 1.0) * smoothstep(0.0, 0.03, x) * smoothstep(0.5, 0.42, r) * (1.0 - smoothstep(0.7, 1.0, x)); }
void main(){ vec3 rd = normalize(vP - uCam), iv = 1.0 / rd, a = (-0.5 - uCam) * iv, b = (0.5 - uCam) * iv; vec3 lo = min(a, b), hi = max(a, b); float t0 = max(0.0, max(lo.x, max(lo.y, lo.z))), t1 = min(hi.x, min(hi.y, hi.z)); if (t1 <= t0 || uA < 0.01) discard;
  const int N = 30; float st = (t1 - t0) / float(N), t = t0 + st * h3(vec3(gl_FragCoord.xy, 1.0)); vec3 col = vec3(0.0); float al = 0.0;
  for (int i = 0; i < N; i++) { vec3 p = uCam + rd * t; float d = dens(p); if (d > 0.01) { float x = p.x + 0.5; vec3 c; float k;
      if (uK > 3.5) { float hot = d * (1.1 - 0.6 * x); c = mix(vec3(0.10, 0.22, 0.75), vec3(0.55, 0.75, 1.0), smoothstep(0.15, 0.8, hot)); k = d * 2.6 * st * smoothstep(0.0, 0.25, uA); } else if (uK < 0.5) { float hot = d * (1.15 - 0.75 * x); c = mix(vec3(0.75, 0.09, 0.01), vec3(1.0, 0.42, 0.05), smoothstep(0.12, 0.5, hot)); c = mix(c, vec3(1.0, 0.86, 0.45), smoothstep(0.5, 0.95, hot)); k = d * 9.0 * st * smoothstep(0.0, 0.25, uA); c *= 1.15; }
      else if (uK < 1.5) { c = mix(vec3(0.07), vec3(0.2), p.y + 0.5); k = d * 3.4 * st * uA * (1.0 - 0.6 * x); } else if (uK < 2.5) { c = mix(vec3(0.72, 0.78, 0.84), vec3(1.0), p.y + 0.5); k = d * 5.0 * st * uA; } else { c = vec3(0.86, 0.68, 0.38); k = d * 2.2 * st * uA; }
      k = 1.0 - exp(-k); col += (1.0 - al) * k * c; al += (1.0 - al) * k; if (al > 0.97) break; } t += st; }
  gl_FragColor = vec4(col, al); }` });
  const b = new T.Mesh(g, m); b.scale.set(L, W, W); b.renderOrder = 7; b.frustumCulled = false; const H = group(parent, pos); if (rot) H.rotation.set(...rot); b.position.x = L / 2; H.add(b); b.visible = false;
  const O = { b, H, a: 0, set(a) { O.a = a; b.visible = a > 0.012; }, m }; VOLS.push(O); return O;
}
const _im = new T.Matrix4();
function stepVols(wall) { for (const v of VOLS) { if (!v.b.visible) continue; v.b.updateWorldMatrix(true, false); _im.copy(v.b.matrixWorld).invert(); v.m.uniforms.uCam.value.copy(camera.position).applyMatrix4(_im); v.m.uniforms.uT.value = wall; v.m.uniforms.uA.value = v.a; } }
/* Raum voll Rauch oder Gas: Mitte c, Grösse d. set(Dichte), Farbe wählbar */
const HAZES = [];
function haze(parent, c, d, col, o) {
  o = o || {}; const cc = new T.Color(col), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, toneMapped: false,
    uniforms: { uT: { value: 0 }, uA: { value: 0 }, uC: { value: cc }, uD: { value: V(...d) }, uCam: { value: V(0, 0, 0) }, uF: { value: o.f || 1.4 }, uK: { value: o.k || 1.6 }, uLv: { value: 2 }, uRo: { value: o.round ? 1 : 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT, uA, uF, uK, uLv, uRo; uniform vec3 uCam, uC, uD; varying vec3 vP;
float h3(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){ vec3 rd = normalize(vP - uCam), iv = 1.0 / rd, a = (-0.5 - uCam) * iv, b = (0.5 - uCam) * iv; vec3 lo = min(a, b), hi = max(a, b); float t0 = max(0.0, max(lo.x, max(lo.y, lo.z))), t1 = min(hi.x, min(hi.y, hi.z)); if (t1 <= t0 || uA < 0.005) discard;
  const int N = 18; float st = (t1 - t0) / float(N), t = t0 + st * h3(vec3(gl_FragCoord.xy, 1.0)), ws = st * length(rd * uD); vec3 col = vec3(0.0); float al = 0.0;
  for (int i = 0; i < N; i++) { vec3 p = uCam + rd * t, w = p * uD * uF + 11.0; vec3 dr = vec3(uT * 0.25, -uT * 0.35, uT * 0.1); float n = vn(w + dr) * 0.6 + vn(w * 2.3 - dr) * 0.28 + vn(w * 5.1 + dr * 2.0) * 0.12; vec3 e = 0.5 - abs(p); float ed = smoothstep(0.0, 0.05, mix(min(e.x, e.y), 0.5 - length(p.xy), uRo));
      float k = 1.0 - exp(-max(0.0, n - 0.3 + 0.25 * uA) * 2.2 * uK * uA * ws * ed * (1.0 - smoothstep(uLv - 0.06, uLv + 0.06, p.y + 0.5))); col += (1.0 - al) * k * uC * (0.72 + 0.56 * n); al += (1.0 - al) * k; t += st; }
  gl_FragColor = vec4(col, al); }` });
  const b = new T.Mesh(new T.BoxGeometry(1, 1, 1), m); b.scale.set(...d); b.position.set(...c); b.renderOrder = 6; b.frustumCulled = false; b.visible = false; parent.add(b); const O = { b, m, a: 0, set(a) { O.a = a; b.visible = a > 0.008; m.uniforms.uA.value = a; }, level(l) { m.uniforms.uLv.value = l; }, col(c) { cc.set(c); } }; HAZES.push(O); return O;
}
const shownUp = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
function stepAllVols(t) { stepVols(t); for (const v of HAZES) { if (!v.b.visible || !shownUp(v.b)) continue; v.b.updateWorldMatrix(true, false); _im.copy(v.b.matrixWorld).invert(); v.m.uniforms.uCam.value.copy(camera.position).applyMatrix4(_im); v.m.uniforms.uT.value = t; } }
