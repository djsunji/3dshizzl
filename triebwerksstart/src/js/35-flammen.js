// Flammen, Rauch und Löschmittel als echte Volumen: ein Kasten, durch den der Strahl in Schritten läuft (Rauschen wie bei den Volumenwolken).
// Achse +x des Kastens = Richtung der Flamme. kind 0 Flamme, 1 Rauch, 2 weisses Löschmittel, 3 Ölnebel.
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
  float R = uK < 0.5 ? uR * (1.0 + 0.5 * x) * pow(max(0.0, 1.0 - x / (0.35 + 0.65 * uA)), 0.55) : uR + (0.46 - uR) * pow(x, 0.7); float d = 1.0 - r / max(R, 0.001);
  if (uAn > 0.0) d = min(d, (r - uAn * (1.0 - smoothstep(0.0, 0.3, x))) / max(R, 0.001) * 3.0);
  return clamp(d * 1.5 + (n - 0.52) * 2.4 - (1.0 - smoothstep(0.0, uIn + 0.001, x)) * 1.9, 0.0, 1.0) * smoothstep(0.0, 0.03, x) * smoothstep(0.5, 0.42, r) * (1.0 - smoothstep(0.7, 1.0, x)); }
void main(){ vec3 rd = normalize(vP - uCam), iv = 1.0 / rd, a = (-0.5 - uCam) * iv, b = (0.5 - uCam) * iv; vec3 lo = min(a, b), hi = max(a, b); float t0 = max(0.0, max(lo.x, max(lo.y, lo.z))), t1 = min(hi.x, min(hi.y, hi.z)); if (t1 <= t0 || uA < 0.01) discard;
  const int N = 30; float st = (t1 - t0) / float(N), t = t0 + st * h3(vec3(gl_FragCoord.xy, 1.0)); vec3 col = vec3(0.0); float al = 0.0;
  for (int i = 0; i < N; i++) { vec3 p = uCam + rd * t; float d = dens(p); if (d > 0.01) { float x = p.x + 0.5; vec3 c; float k;
      if (uK < 0.5) { float hot = d * (1.15 - 0.75 * x); c = mix(vec3(0.75, 0.09, 0.01), vec3(1.0, 0.42, 0.05), smoothstep(0.12, 0.5, hot)); c = mix(c, vec3(1.0, 0.86, 0.45), smoothstep(0.5, 0.95, hot)); k = d * 9.0 * st * smoothstep(0.0, 0.25, uA); c *= 1.15; }
      else if (uK < 1.5) { c = mix(vec3(0.07), vec3(0.2), p.y + 0.5); k = d * 3.4 * st * uA * (1.0 - 0.6 * x); } else if (uK < 2.5) { c = mix(vec3(0.72, 0.78, 0.84), vec3(1.0), p.y + 0.5); k = d * 5.0 * st * uA; } else { c = vec3(0.86, 0.68, 0.38); k = d * 2.2 * st * uA; }
      k = 1.0 - exp(-k); col += (1.0 - al) * k * c; al += (1.0 - al) * k; if (al > 0.97) break; } t += st; }
  gl_FragColor = vec4(col, al); }` });
  const b = new T.Mesh(g, m); b.scale.set(L, W, W); b.renderOrder = 7; b.frustumCulled = false; const H = group(parent, pos); if (rot) H.rotation.set(...rot); b.position.x = L / 2; H.add(b); b.visible = false;
  const O = { b, H, a: 0, set(a) { O.a = a; b.visible = a > 0.012; }, m }; VOLS.push(O); return O;
}
const _im = new T.Matrix4();
function stepVols(wall) { for (const v of VOLS) { if (!v.b.visible) continue; v.b.updateWorldMatrix(true, false); _im.copy(v.b.matrixWorld).invert(); v.m.uniforms.uCam.value.copy(camera.position).applyMatrix4(_im); v.m.uniforms.uT.value = wall; v.m.uniforms.uA.value = v.a; } }
const VF = {
  tail: volume(ENG, [3.05, 0, 0], null, 3.4, 1.5, 0, { r0: 0.34, ring: 0.16 }), tailS: volume(ENG, [3.6, 0.12, 0], [0, 0, 0.16], 4.2, 2.0, 1, { r0: 0.2, sp: 0.6 }),
  burst: volume(ENG, [3.1, 0, 0], null, 2.6, 1.5, 0, { r0: 0.36, sp: 2.2 }), front: volume(ENG, [-0.1, 0, 0], [0, Math.PI, 0], 2.0, 1.75, 0, { r0: 0.32, sp: 2.2, soft: 0.5 }),
  fire: volume(ENG, [0.98, -0.98, 1.0], [0, 0, Math.PI / 2 + 0.12], 1.9, 1.15, 0, { r0: 0.26, sp: 1.1 }), fireS: volume(ENG, [0.9, -0.1, 1.0], [0, 0, Math.PI / 2 - 0.35], 2.6, 1.7, 1, { r0: 0.2, sp: 0.6 }), ag: volume(ENG, [0.55, 0.55, 1.0], [0, 0, -1.15], 1.9, 1.7, 2, { r0: 0.12, sp: 1.6 }),
  mist: volume(ENG, [3.2, 0, 0], null, 3.4, 1.5, 3, { r0: 0.3, sp: 0.8 }),
};
function placeFlames(s) {
  const fv = dress === 'fire'; VF.tail.set(s.tail || 0); VF.tailS.set((s.tail || 0) * 0.55 + (s.dmg && s.pul ? 0.3 : 0)); VF.burst.set(s.pul > 0.3 ? s.pul * 0.95 : 0); VF.front.set(s.pul > 0.45 ? s.pul * 0.75 : 0);
  VF.fire.set(fv ? s.fire || 0 : 0); VF.fireS.set((s.fire || 0) * (fv ? 0.55 : 0.8)); const ag = (s.ag1 || s.ag2) && s.agT < 9 ? smooth(s.agT, 0, 0.5) * (1 - smooth(s.agT, s.agOk ? 5 : 1.2, s.agOk ? 9 : 3)) : 0; VF.ag.set(fv ? ag * 0.85 : 0);
  VF.mist.set(!s.lit && s.fuel ? clamp(s.pud * 1.3, 0, 0.9) : !s.lit && !s.tail && s.pud > 0.05 && s.n2 > 8 ? s.pud * 0.8 : 0);
}
