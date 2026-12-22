// Piste mit Landschaft: ein einziger Schattierer für Gras, Felder, Wald und Pistenmarkierung (zieht unter dem Flugzeug durch), dazu Bäume, Randlichter und Hügel.
const LAND = group(scene); LAND.visible = false;
const LU = { uX: { value: 0 }, uNight: { value: 0 }, uHor: { value: V(0.70, 0.81, 0.92) } };
{
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, envMapIntensity: 0.35 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, LU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vG; uniform float uX; uniform float uNight; uniform vec3 uHor;
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return vn(p) * 0.5 + vn(p * 2.03 + 7.1) * 0.25 + vn(p * 4.1 + 3.7) * 0.125 + vn(p * 8.3 + 1.3) * 0.0625; }
float bx(float v, float a, float b, float w){ return smoothstep(a - w, a + w, v) * (1.0 - smoothstep(b - w, b + w, v)); }`)
      .replace('#include <color_fragment>', `{
  vec2 p = vec2(vG.x + uX, vG.z); float az = abs(vG.z), dist = length(cameraPosition - vG), wx = fwidth(vG.x) * 0.7 + 0.01, wz = fwidth(vG.z) * 0.7 + 0.01;
  float near = 1.0 - smoothstep(30.0, 260.0, dist);
  vec3 gr = mix(vec3(0.105, 0.20, 0.055), vec3(0.18, 0.26, 0.085), fb(p / 60.0)); gr *= 0.92 + 0.10 * smoothstep(0.4, 0.6, abs(fract(vG.z / 26.0) - 0.5) * 2.0);
  gr *= mix(1.0, 0.62 + 0.55 * vn(p * 2.3) + 0.25 * vn(p * 9.0), near);
  vec2 cell = floor(p / vec2(330.0, 240.0) + vn(p / 500.0) * 0.5); float r = h2(cell); vec3 f = mix(vec3(0.15, 0.25, 0.07), vec3(0.40, 0.38, 0.15), r) * (0.85 + 0.3 * vn(p / 14.0));
  float wood = smoothstep(0.50, 0.54, fb(p / 900.0 + 4.0)); f = mix(f, vec3(0.035, 0.085, 0.035) * (0.7 + 0.6 * vn(p / 9.0)), wood);
  vec3 c = mix(gr, f, smoothstep(330.0, 380.0, az));
  float rw = 1.0 - smoothstep(22.5 - wz, 22.5 + wz, az), sd = bx(az, 22.5, 30.0, wz);
  c = mix(c, vec3(0.10, 0.10, 0.105) * (0.9 + 0.2 * vn(p / 3.0)), sd);
  vec3 as = vec3(0.155, 0.158, 0.165) * (0.86 + 0.22 * vn(p * vec2(0.05, 0.6)) + 0.14 * vn(p * 5.0) * near); as *= 1.0 - 0.30 * exp(-pow((az - 4.5) / 3.2, 2.0)) * (0.5 + 0.5 * vn(p * vec2(0.012, 0.8)));
  c = mix(c, as, rw);
  float fx = mod(p.x, 60.0), mk = bx(fx, 0.0, 30.0, wx) * (1.0 - smoothstep(0.45 - wz, 0.45 + wz, az)) + bx(az, 21.0, 21.9, wz); c = mix(c, vec3(0.78) * (0.9 + 0.1 * vn(p * 4.0)), clamp(mk, 0.0, 1.0) * rw);
  diffuseColor.rgb = c;
}`)
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n{ float d = length(cameraPosition - vG); float f = 1.0 - exp(-pow(d / 2600.0, 1.5)); gl_FragColor.rgb = mix(gl_FragColor.rgb, uHor, clamp(max(f, smoothstep(4500.0, 6200.0, d)), 0.0, 1.0)); }');
  };
  // feineres Netz nahe am Flugzeug: ein einziges riesiges Viereck verliert dort Tiefengenauigkeit
  const g = new T.PlaneGeometry(1, 1, 48, 48), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = v => Math.sign(v) * Math.pow(Math.abs(v) * 2, 2.6) * 6400; p.setXYZ(i, f(p.getX(i)), 0, -f(p.getY(i))); } g.computeBoundingSphere();
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); const me = mesh(g, m, LAND); me.receiveShadow = true; me.frustumCulled = false;
}
const toS = v => v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
// Hügel am Horizont
{
  const n = 220, P = [], I = [], h = a => { let v = 0; for (let k = 1; k < 6; k++) v += Math.sin(a * (3 + k * 4.3) + k * 1.7) / k; return 150 + 62 * v; }; for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = 5600, b = i === n ? 0 : a; P.push(Math.cos(a) * r, -30, Math.sin(a) * r, Math.cos(a) * r, Math.max(20, h(b)), Math.sin(a) * r); if (i < n) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const m = new T.MeshBasicMaterial({ color: 0x9fb4c9, side: T.DoubleSide, toneMapped: false }); LAND.add(new T.Mesh(g, m)); LAND.children[LAND.children.length - 1].frustumCulled = false;
  themeHooks.push(d => { m.color.copy(lin(d ? '#141d30' : '#a3b7ca')); });
}
themeHooks.push(d => { const c = [0.70, 0.81, 0.92], k = d ? [1 - 0.72 * 0.82, 1 - 0.72 * 0.77, 1 - 0.72 * 0.64] : [1, 1, 1]; LU.uHor.value.set(...c.map((v, i) => toS(v * k[i]))); LU.uNight.value = d ? 1 : 0; });
// Bäume (Nadelbäume und hohe Laubbäume, ein Netz je Art) und Randlichter: laufen in einer Schleife mit
const LOOP = 1200, TREES = []; let LIGHTS;
{
  const tree = cone => { const P = [], C = [], add = (g, c) => { g = g.toNonIndexed(); const q = g.attributes.position; for (let i = 0; i < q.count; i++) { P.push(q.getX(i), q.getY(i), q.getZ(i)); const k = 0.75 + 0.35 * clamp(q.getY(i) / 11, 0, 1); C.push(c[0] * k, c[1] * k, c[2] * k); } }, bump = g => { const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const k = 0.8 + 0.4 * Math.abs(Math.sin(q.getX(i) * 7.1 + q.getY(i) * 3.3 + q.getZ(i) * 5.7)); q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); } return g; };
    add(new T.CylinderGeometry(0.22, 0.34, 3, 6).translate(0, 1.5, 0), [0.12, 0.08, 0.05]); if (cone) for (let i = 0; i < 4; i++) add(bump(new T.ConeGeometry(2.7 - i * 0.55, 4.2, 9, 2)).translate(0, 4 + i * 2.2, 0), [0.03, 0.085, 0.04]); else { add(bump(new T.CylinderGeometry(1.6, 3.1, 3.4, 9, 3)).translate(0, 4.6, 0), [0.06, 0.13, 0.035]); add(bump(new T.CylinderGeometry(0.7, 2.5, 3.6, 9, 3)).translate(0, 7.8, 0), [0.075, 0.155, 0.04]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; };
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: 0.3, flatShading: true });
  for (const c of [true, false]) { const n = LOW ? 130 : 240, im = new T.InstancedMesh(tree(c), m, n), L = []; for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, u = rnd(); L.push([rnd() * LOOP, sd * (165 + 150 * u * u + (c ? 14 : 0)), 0.8 + rnd() * 0.75, rnd() * TAU]); } im.frustumCulled = false; LAND.add(im); TREES.push({ im, L }); }
  const lm = new T.MeshBasicMaterial({ color: new T.Color(3, 2.7, 1.9) }); LIGHTS = new T.InstancedMesh(new T.CylinderGeometry(0.13, 0.16, 0.36, 8).translate(0, 0.18, 0), lm, 80); LIGHTS.frustumCulled = false; LAND.add(LIGHTS);
}
let landX = 0;
function landStep(dx) {
  landX += dx; LU.uX.value = landX % 90000; const m4 = new T.Matrix4(), q = new T.Quaternion(), p = V(0, 0, 0), s = V(1, 1, 1), up = V(0, 1, 0);
  for (const t of TREES) { t.L.forEach((a, i) => { const x = ((a[0] - landX) % LOOP + LOOP) % LOOP - LOOP * 0.55, k = Math.min(1, Math.min(x + LOOP * 0.55, LOOP * 0.45 - x) / 60); p.set(x, 0, a[1]); s.setScalar(a[2] * Math.max(0.01, k)); q.setFromAxisAngle(up, a[3]); t.im.setMatrixAt(i, m4.compose(p, q, s)); }); t.im.instanceMatrix.needsUpdate = true; }
  s.set(1, 1, 1); q.identity(); for (let i = 0; i < 40; i++) for (const sd of [0, 1]) { p.set(((i * 60 - landX) % 2400 + 2400) % 2400 - 1200, 0, (sd ? 1 : -1) * 24.2); LIGHTS.setMatrixAt(i * 2 + sd, m4.compose(p, q, s)); } LIGHTS.instanceMatrix.needsUpdate = true;
}
landStep(0);
