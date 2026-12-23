// Boden je Ort: rundes Netz, innen fein, aussen grob, Höhe aus einer Funktion, Farbe aus Rauschen im Shader (mit Licht, Schatten und Nebel der Szene).
const GLN = `float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int k = 0; k < 4; k++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
`;
/* ---------- Höhen ---------- */
// Dünen: sanft an der Windseite, steil im Lee, die Kämme schwingen
function duene(x, z) { const w = fbm(x * 0.0035 + 3, z * 0.0035, 3) * 3.1, u = (x * 0.55 + z * 0.83) / 210 + w, f = u - Math.floor(u), k = f < 0.74 ? Math.pow(f / 0.74, 1.35) : Math.pow(1 - (f - 0.74) / 0.26, 1.15); return k * (9 + 26 * fbm(x * 0.0016 + 9, z * 0.0016, 2)); }
const HOEHE = {
  desert(x, z) { const r = Math.hypot(x, z), o = sstep(55, 260, r + 26 * (fbm(x * 0.01, z * 0.01, 2) - 0.5)); return duene(x, z) * o + (fbm(x * 0.05, z * 0.05, 3) - 0.47) * 0.5 * sstep(16, 40, r); },
  arctic(x, z) { const r = Math.hypot(x, z), a = Math.atan2(z, x); let h = (fbm(x * 0.03 + 4, z * 0.011, 4) - 0.47) * 1.5 * sstep(13, 45, r) + (fbm(x * 0.004, z * 0.004, 3) - 0.47) * 16 * sstep(80, 500, r); const m = sstep(1700, 3600, r) * (0.35 + 0.65 * sstep(-0.5, 0.4, Math.sin(a * 2 - 0.7))); if (m > 0) { let s = 0, b = 0.55, f = 0.0011; for (let k = 0; k < 6; k++, b *= 0.48, f *= 2.1) s += b * Math.pow(1 - Math.abs(vnoise(x * f + k * 7.7, z * f + k * 3.1) * 2 - 1), 1.7); h += m * s * 820; } return h; },
  jungle(x, z) { const r = Math.hypot(x, z), f = fluss(x, z); let h = (fbm(x * 0.03, z * 0.03, 3) - 0.47) * 1.6 * sstep(12, 34, r) + (fbm(x * 0.003 + 5, z * 0.003, 4) - 0.45) * 90 * sstep(200, 1300, r); return h * sstep(9, 60, Math.abs(f)) - 1.9 * (1 - sstep(5.5, 10.5, Math.abs(f))); },
};
// Fluss im Dschungel: Abstand von der Mittellinie (m)
const flussZ = x => 31 + 7 * Math.sin(x * 0.021 + 0.6) + 26 * Math.sin(x * 0.0043) + 0.00002 * x * x;
const fluss = (x, z) => (z - flussZ(x)) / Math.sqrt(1 + Math.pow(0.147 * Math.cos(x * 0.021 + 0.6) + 0.112 * Math.cos(x * 0.0043), 2));
const hAt = (x, z) => (S.place === 'sea' ? 0 : HOEHE[S.place](x, z));
/* ---------- Netz und Werkstoff ---------- */
const BU = { uT: { value: 0 }, uWind: { value: 0.4 }, uSpur: { value: 1 }, uLoch: { value: new T.Vector3(5.2, 11.5, 0) } };
function boden(ort, R, glsl, o) {
  const NR = COARSE ? 120 : 190, NA = COARSE ? 150 : 256, P = [0, HOEHE[ort](0, 0), 0], I = []; let r = 0;
  const k = Math.pow(R / 34, 1 / (NR * 0.72)) - 1;
  for (let i = 1; i <= NR; i++) { r = Math.min(R, r + Math.max(0.55, r * k * 1.18)); if (i === NR) r = R; for (let j = 0; j < NA; j++) { const a = (j + (i % 2) * 0.5) / NA * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r; P.push(x, HOEHE[ort](x, z) - (r > 6000 ? (r - 6000) * 0.004 : 0), z); } }
  for (let j = 0; j < NA; j++) I.push(0, 1 + (j + 1) % NA, 1 + j);
  for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NA; j++) { const a = 1 + i * NA + j, b = 1 + i * NA + (j + 1) % NA, c = a + NA, d = b + NA; if (i % 2) I.push(a, b, d, a, d, c); else I.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new T.MeshStandardMaterial(Object.assign({ color: 0xffffff, roughness: 1, metalness: 0, envMapIntensity: 0.35 }, o));
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, BU);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.0)).xyz; vWn = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn; uniform float uT, uWind, uSpur; uniform vec3 uLoch;\n' + GLN + glsl)
      .replace('#include <color_fragment>', 'if (length(vWp.xz - uLoch.xy) < uLoch.z) discard; vec2 bumpG = vec2(0.0); float roughK = 1.0; float dist = length(cameraPosition - vWp); diffuseColor.rgb = grund(vWp, normalize(vWn), dist, bumpG, roughK);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * roughK;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal - (viewMatrix * vec4(bumpG.x, 0.0, bumpG.y, 0.0)).xyz);');
  };
  m.customProgramCacheKey = () => 'boden-' + ort;
  const q = new T.Mesh(g, m); q.receiveShadow = true; q.raycast = () => {}; q.frustumCulled = false; ORT[ort].add(q); return q;
}
// Schleifspur hinter dem Flugzeug (es kam von −x)
const SPUR = `float spur(vec2 p){ float w = 0.55 + 0.5 * vn(vec2(p.x * 0.15, 3.0)); float a = smoothstep(w + 0.5, w, abs(p.y + 0.25 * sin(p.x * 0.05))) + 0.45 * smoothstep(0.35, 0.1, abs(abs(p.y) - 5.6 - 0.4 * vn(vec2(p.x * 0.1, 9.0)))) * step(-46.0, p.x); return a * smoothstep(-95.0, -70.0, p.x) * smoothstep(-0.2, -4.0, p.x) * uSpur; }
`;
boden('desert', 9000, SPUR + `vec3 grund(vec3 w, vec3 n, float d, inout vec2 b, inout float rk){ vec2 p = w.xz; float fein = 1.0 - smoothstep(14.0, 60.0, d), mid = 1.0 - smoothstep(60.0, 420.0, d), r = length(p);
  float kies = (1.0 - smoothstep(45.0, 190.0, r + 60.0 * (fbm(p * 0.02) - 0.5)));
  vec3 sand = mix(vec3(0.60, 0.36, 0.165), vec3(0.71, 0.47, 0.245), fbm(p * 0.008)); vec3 c = mix(sand, vec3(0.44, 0.315, 0.19), kies * (0.55 + 0.4 * fbm(p * 0.3)));
  float korn = vn(p * 9.0) * 0.5 + vn(p * 23.0) * 0.5; c *= mix(1.0, 0.8 + 0.4 * korn, fein); c *= 0.86 + 0.28 * fbm(p * 0.06);
  vec2 zi = floor(p * 5.5), zf = fract(p * 5.5) - 0.5 - 0.35 * (vec2(h21(zi + 3.0), h21(zi + 8.0)) * 2.0 - 1.0); float s = step(0.9, h21(zi)) * smoothstep(0.2, 0.12, length(zf) / (0.3 + 0.7 * h21(zi + 1.0))) * fein * kies; c = mix(c, vec3(0.25, 0.18, 0.12), s * 0.7);
  float q = p.x * 0.86 + p.y * 0.5 + 1.6 * fbm(p * 0.22), rp = sin(q * 11.0); b += vec2(0.86, 0.5) * cos(q * 11.0) * 0.16 * fein * (1.0 - 0.75 * kies); c *= 1.0 + 0.05 * rp * fein * (1.0 - kies);
  float q2 = p.x * 0.62 + p.y * 0.78 + 5.0 * fbm(p * 0.05); b += vec2(0.62, 0.78) * cos(q2 * 1.5) * 0.09 * mid * (1.0 - kies);
  float sp = spur(p); c = mix(c, vec3(0.33, 0.215, 0.12) * (0.8 + 0.5 * korn), clamp(sp, 0.0, 1.0) * 0.75); b += (vec2(vn(p * 3.0), vn(p * 3.0 + 9.0)) - 0.5) * 0.5 * sp * fein; return c * 0.88; }`);
boden('arctic', 11000, SPUR + `vec3 grund(vec3 w, vec3 n, float d, inout vec2 b, inout float rk){ vec2 p = w.xz; float fein = 1.0 - smoothstep(16.0, 90.0, d), mid = 1.0 - smoothstep(90.0, 900.0, d);
  vec3 c = mix(vec3(0.66, 0.73, 0.82), vec3(0.78, 0.82, 0.86), fbm(vec2(p.x * 0.05, p.y * 0.16)));
  vec2 q = vec2(p.x * 0.13 + fbm(p * 0.09), p.y * 0.62); float e = 0.05, a0 = fbm(q), ax = fbm(q + vec2(e, 0.0)), ay = fbm(q + vec2(0.0, e)); b += vec2(ax - a0, (ay - a0) * 1.3) / e * 0.2 * mid;
  vec2 q2 = vec2(p.x * 0.8, p.y * 2.6); b += (vec2(vn(q2 + vec2(0.1, 0.0)) - vn(q2), vn(q2 + vec2(0.0, 0.1)) - vn(q2)) / 0.1) * 0.09 * fein;
  float gl = step(0.9975, h21(floor(p * 60.0) + floor(cameraPosition.xz * 3.0))) * fein; c += gl * 0.6;
  float dr = smoothstep(0.50, 0.78, fbm(vec2((p.x - uT * (3.0 + 9.0 * uWind)) * 0.06, p.y * 0.55 + 1.4 * vn(vec2(p.x * 0.02 - uT * 0.15, 4.0))))) * uWind; c = mix(c, vec3(0.96, 0.975, 1.0), dr * 0.75 * mid);
  float st = 1.0 - n.y, hoch = smoothstep(90.0, 260.0, w.y); float fels = smoothstep(0.24, 0.42, st + 0.16 * (fbm(p * 0.012) - 0.5)) * hoch; c = mix(c, vec3(0.22, 0.235, 0.26) * (0.6 + 0.8 * fbm(p * 0.03)), fels);
  float sp = spur(p); c = mix(c, vec3(0.50, 0.60, 0.72), clamp(sp, 0.0, 1.0) * 0.6); b += (vec2(vn(p * 2.4), vn(p * 2.4 + 9.0)) - 0.5) * 0.7 * sp * fein; return c; }`, { envMapIntensity: 0.55 });
boden('jungle', 7000, SPUR + `vec3 grund(vec3 w, vec3 n, float d, inout vec2 b, inout float rk){ vec2 p = w.xz; float fein = 1.0 - smoothstep(12.0, 55.0, d), r = length(p);
  float f = fbm(p * 0.35), g = fbm(p * 0.09 + 4.0); vec3 erd = mix(vec3(0.115, 0.075, 0.04), vec3(0.17, 0.11, 0.055), f), grs = mix(vec3(0.045, 0.078, 0.018), vec3(0.08, 0.115, 0.028), fbm(p * 1.3)), laub = mix(vec3(0.14, 0.085, 0.035), vec3(0.075, 0.06, 0.03), vn(p * 6.0));
  vec3 c = mix(erd, laub, smoothstep(0.35, 0.6, vn(p * 2.7))); c = mix(c, grs, smoothstep(0.36, 0.56, g + 0.25 * (f - 0.5))); c *= mix(1.0, 0.7 + 0.6 * vn(p * 14.0), fein);
  float ufer = smoothstep(-0.25, -0.75, w.y); c = mix(c, vec3(0.23, 0.165, 0.095) * (0.8 + 0.4 * vn(p * 4.0)), ufer); rk = 1.0 - 0.45 * ufer;
  float fern = smoothstep(115.0, 190.0, r); c = mix(c, vec3(0.035, 0.07, 0.02), fern); b += (vec2(vn(p * 3.1), vn(p * 3.1 + 7.0)) - 0.5) * 0.55 * fein;
  float sp = spur(p); c = mix(c, vec3(0.135, 0.082, 0.045) * (0.7 + 0.6 * vn(p * 5.0)), clamp(sp, 0.0, 1.0) * 0.9); return c; }`);
/* ---------- Steine in der Wüste, Schneewehen am Rumpf, Eisblöcke ---------- */
(() => {
  const R = rnd(41), N = COARSE ? 500 : 1400, geo = new T.IcosahedronGeometry(1, 1), a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const k = 0.75 + 0.5 * vnoise(a.getX(i) * 2 + 9, a.getY(i) * 2 + a.getZ(i) * 3 + 5); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k * 0.62, a.getZ(i) * k); } geo.computeVertexNormals();
  const im = new T.InstancedMesh(geo, mStd('#ffffff', { flatShading: true, roughness: 0.95 }), N), m = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(), c0 = lin('#6f5136'), c1 = lin('#a07a50');
  for (let i = 0; i < N; i++) { const w = R() * TAU, r = 7 + Math.pow(R(), 0.8) * 150, x = Math.cos(w) * r, z = Math.sin(w) * r, s = 0.05 + Math.pow(R(), 9) * 0.75, spur = x < 3 && Math.abs(z) < 7; q.setFromEuler(new T.Euler(R() * 0.5, R() * 6, R() * 0.5)); const k = spur ? Math.min(s, 0.07) : s; im.setMatrixAt(i, m.compose(V(x, HOEHE.desert(x, z) + k * 0.12, z), q, V(k * (0.8 + R() * 0.6), k, k))); im.setColorAt(i, c.copy(c0).lerp(c1, R())); }
  im.castShadow = im.receiveShadow = true; im.raycast = () => {}; im.frustumCulled = false; ORT.desert.add(im);
  const R2 = rnd(8), n2 = 90, i2 = new T.InstancedMesh(geo, mStd('#dfe9f4', { flatShading: true, roughness: 0.6, envMapIntensity: 0.7 }), n2); for (let i = 0; i < n2; i++) { const w = R2() * TAU, r = 60 + R2() * 260, x = Math.cos(w) * r, z = Math.sin(w) * r, s = 0.2 + Math.pow(R2(), 3) * 1.6; q.setFromEuler(new T.Euler(R2(), R2() * 6, R2())); i2.setMatrixAt(i, m.compose(V(x, HOEHE.arctic(x, z), z), q, V(s * 1.5, s * 0.9, s))); } i2.castShadow = i2.receiveShadow = true; i2.raycast = () => {}; ORT.arctic.add(i2);
})();
/* ---------- Treibschnee: Teilchen, die mit dem Wind (nach +x) über den Boden ziehen ---------- */
const SCHNEE = (() => {
  const N = COARSE ? 1400 : 4200, P = new Float32Array(N * 3), R = rnd(6); for (let i = 0; i < N; i++) { P[i * 3] = R(); P[i * 3 + 1] = R(); P[i * 3 + 2] = R(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); const u = { uT: BU.uT, uV: { value: 8 }, uC: { value: V(0, 0, 0) }, uA: { value: 0.6 }, uK: { value: 900 }, uL: { value: 1 } };
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'uniform float uT, uV, uK; uniform vec3 uC; varying float vA; void main(){ vec3 b = vec3(46.0, 6.5, 46.0); vec3 p = position * b; p.x += uT * uV * (0.7 + 0.6 * position.y); p.z += sin(uT * 0.7 + position.x * 40.0) * 0.7; p.y = position.y * position.y * b.y + 0.12 * sin(uT * 2.0 + position.z * 60.0); p.xz = mod(p.xz - uC.xz + b.xz * 0.5, b.xz) + uC.xz - b.xz * 0.5; vec4 v = viewMatrix * vec4(p, 1.0); vA = smoothstep(23.0, 14.0, length(p.xz - uC.xz)) * smoothstep(0.5, 2.0, -v.z); gl_Position = projectionMatrix * v; gl_PointSize = clamp(uK * 0.022 / -v.z, 1.0, 7.0); }', fragmentShader: 'uniform float uA, uL; varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(0.97, 0.985, 1.0) * uL, smoothstep(0.5, 0.15, r) * vA * uA); }' }));
  m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = 6; ORT.arctic.add(m); themeHooks.push(d => { u.uL.value = lerp(0.35, 1, d); }); return { u, m };
})();
