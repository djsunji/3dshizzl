// Himmel mit Landschaft weit unten und Volumenwolken für die Flugbilder. Übernommen aus steuerung/src/js/25-welt.js.

/* ---------- Himmel und Boden in einem Schattierer (die Landschaft liegt 3 km tiefer und zieht vorbei) ---------- */
const SUN = V(0.45, 0.62, -0.64).normalize();
const skyU = { uSun: { value: SUN }, uDark: { value: 0 }, uPos: { value: new T.Vector2() } };
const SKY = new T.Mesh(new T.SphereGeometry(3000, 48, 32), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `varying vec3 vD; uniform vec3 uSun; uniform float uDark; uniform vec2 uPos;
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return vn(p) * 0.5 + vn(p * 2.03 + 7.1) * 0.25 + vn(p * 4.1 + 3.7) * 0.125 + vn(p * 8.3 + 1.3) * 0.0625; }
void main(){
  vec3 d = normalize(vD); float up = max(d.y, 0.0);
  vec3 hor = vec3(0.70, 0.81, 0.92), top = vec3(0.10, 0.28, 0.62);
  vec3 c = mix(hor, top, 1.0 - exp(-up * 4.2));
  float ci = fb(d.xz / (d.y + 0.12) * vec2(1.2, 3.4)); c = mix(c, vec3(0.93, 0.95, 0.98), smoothstep(0.52, 0.8, ci) * 0.4 * smoothstep(0.05, 0.3, d.y));
  float sd = max(dot(d, uSun), 0.0); c += vec3(1.0, 0.86, 0.62) * (pow(sd, 900.0) * 3.0 + pow(sd, 24.0) * 0.14);
  if (d.y < 0.0) {
    float t = 3.0 / max(-d.y, 0.012); vec2 g = d.xz * t + uPos;
    float e = smoothstep(26.0, 5.0, t);
    vec2 cell = floor(g * vec2(2.6, 3.7) + vn(g * 1.7) * 0.6); float r = h2(cell);
    vec3 f = mix(vec3(0.19, 0.30, 0.11), vec3(0.42, 0.42, 0.20), r); f = mix(f, vec3(0.28, 0.36, 0.13), smoothstep(0.3, 0.7, vn(g * 14.0)) * 0.5);
    float wood = smoothstep(0.52, 0.56, fb(g * 0.55 + 4.0)); f = mix(f, vec3(0.055, 0.12, 0.06) * (0.62 + 0.45 * vn(g * 22.0) + 0.28 * vn(g * 61.0 + 5.0) + 0.24 * vn(g * 170.0) * smoothstep(9.0, 4.0, t)), wood);
    float river = abs(fb(g * 0.22 + 11.0) - 0.47); f = mix(f, vec3(0.16, 0.27, 0.36), smoothstep(0.010, 0.006, river));
    f *= 0.86 + 0.3 * fb(g * 0.8);
    c = mix(hor, f, e * 0.88);
  }
  c = mix(c, c * vec3(0.18, 0.23, 0.36), uDark);
  gl_FragColor = vec4(c, 1.0);
  #include <encodings_fragment>
}` }));
SKY.renderOrder = -10; SKY.frustumCulled = false; scene.add(SKY);
themeHooks.push(d => { skyU.uDark.value = d ? 0.72 : 0; });

/* ---------- Wolken: echte Volumen (gemeinsam/volumenwolken.js), ziehen nach hinten vorbei ---------- */
const CLOUDS = (() => {
  const U = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } }, forms = [], g = group(scene), items = [];
  for (let f = 0; f < 3; f++) {
    const L = [], s = 34 + 12 * f;
    for (let k = 0; k < 15 + f * 3; k++) { const u = k / (14 + f * 3), a = rnd() * TAU, d = s * (1 - 0.65 * u) * Math.sqrt(rnd()), r = s * (0.44 - 0.2 * u) * (0.8 + 0.4 * rnd()); L.push([Math.cos(a) * d * 1.5, r * 0.4 + s * 0.7 * u * (0.7 + 0.5 * rnd()), Math.sin(a) * d, r * 1.3, r * 0.9, r * 1.1, clamp(0.15 + 0.8 * Math.pow(u, 0.7), 0.05, 1), 0]); }
    const v = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: LOW ? 36 : 56, res: 48, colorChunks: true });
    if (!v) return { step(dt, hd) { SKY.rotation.y = hd * DEG; }, g };                                  // ohne WebGL2: lieber keine Wolken als Kugeln
    v.mesh.raycast = () => {}; forms.push(v);
    // Farbe erst ohne Deckkraft umrechnen, sonst bekommen die Ränder einen weissen Saum
    v.material.fragmentShader = v.material.fragmentShader.replace('#include <tonemapping_fragment>\n#include <encodings_fragment>', 'gl_FragColor.rgb /= max(al, 0.001); gl_FragColor = linearToOutputTexel(vec4(gl_FragColor.rgb * 0.92, 1.0)); gl_FragColor = vec4(gl_FragColor.rgb * al, al);');
  }
  // Orte alle deutlich unter dem Flugzeug: so gerät beim Kurven keine Wolke zwischen Kamera und Flugzeug
  const P0 = [[-260, -95, 330], [60, -120, 420], [330, -100, 300], [-420, -110, -260], [150, -130, -330], [420, -105, -420], [-80, -150, 190], [240, -160, -170], [-620, -120, 60], [640, -135, 40], [-560, -140, 560], [560, -120, 640]];
  P0.forEach((p, i) => { const m = forms[i % 3].mesh.clone(); m.material.side = T.FrontSide; m.onBeforeRender = () => {}; m.renderOrder = -5; g.add(m); items.push({ m, p }); });
  themeHooks.push(d => { U.uDark.value = d ? 0.85 : 0; });
  const wrap = (v, r) => ((v + r) % (2 * r) + 2 * r) % (2 * r) - r, pos = { x: 0, z: 0 };
  // hd: Kurs in Grad; Himmel, Landschaft und Wolken drehen und ziehen vorbei, das Flugzeug bleibt in der Bildmitte
  return { g, step(dt, hd, v) {
    const h = hd * DEG, dx = Math.cos(h) * v * dt, dz = Math.sin(h) * v * dt; pos.x += dx; pos.z += dz; g.rotation.y = h; SKY.rotation.y = h; skyU.uPos.value.set(pos.x / 1000, pos.z / 1000);
    for (const c of items) { const x = wrap(c.p[0] - pos.x, 760), z = wrap(c.p[2] - pos.z, 760), k = smooth(760 - Math.max(Math.abs(x), Math.abs(z)), 0, 120); c.m.position.set(x, c.p[1], z); c.m.scale.setScalar(Math.max(0.01, k)); }
  } };
})();
