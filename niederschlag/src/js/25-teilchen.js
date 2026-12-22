// Bausteine: Wassertropfen, Eiskristalle (wachsen im Shader), Reif, Graupel, Hagel, Strömungsstriche.
/* ---------- Wasser: Tropfen als Instanzen ---------- */
const VS_I = `varying vec3 vN; varying vec3 vW; varying vec3 vO; void main(){ vec4 p = vec4(position, 1.0); vec3 n = normal;
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
  vO = position; vec4 w = modelMatrix * p; vW = w.xyz; vN = normalize(mat3(modelMatrix) * n); gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS_WATER = `uniform vec3 uTint; uniform float uAl; varying vec3 vN; varying vec3 vW; ${ENV}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float nv = max(dot(N, V), 0.0), fr = 0.03 + 0.97 * pow(1.0 - nv, 4.0);
  vec3 q = refract(-V, N, 0.752); q = normalize(mix(q, -N, 0.62)); vec3 c = (envC(q) * 1.5 + vec3(0.05, 0.12, 0.20)) * uTint; c = mix(c, vec3(dot(c, vec3(0.3, 0.5, 0.2))) * vec3(0.92, 1.03, 1.12), 0.42); c *= 0.75 + 0.25 * smoothstep(0.0, 0.5, nv);
  c = mix(c, envC(reflect(-V, N)), fr); float s = pow(max(dot(reflect(-V, N), SUND), 0.0), 220.0); c += vec3(1.0) * s * 1.6;
  c += uTint * pow(max(dot(-N, SUND), 0.0), 5.0) * 0.75 + vec3(0.30, 0.45, 0.60) * pow(1.0 - nv, 2.2) * 0.55; gl_FragColor = vec4(c, mix(uAl, 1.0, min(1.0, fr * 1.6 + s))); }`;
const waterMat = tint => new T.ShaderMaterial({ uniforms: { uAl: { value: 1 }, uTint: { value: new T.Color(tint || '#cfe8ff') } }, vertexShader: VS_I, fragmentShader: FS_WATER });
const FS_RIME = `varying vec3 vN; varying vec3 vW; varying vec3 vO; ${ENV} ${NOISE}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float d = dot(N, SUND) * 0.5 + 0.5, fr = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  vec3 c = mix(vec3(0.46, 0.57, 0.70), vec3(0.99, 0.99, 0.97), smoothstep(0.1, 0.95, d)); c *= 0.90 + 0.12 * vn(vW * 14.0); c = mix(c, vec3(0.80, 0.90, 1.0), fr * 0.4); gl_FragColor = vec4(c, 1.0); }`;
const rimeMat = () => new T.ShaderMaterial({ vertexShader: VS_I, fragmentShader: FS_RIME });
function swarm(n, mat, detail) {
  const m = new T.InstancedMesh(new T.SphereGeometry(1, detail || 20, Math.round((detail || 20) * 0.7)), mat, n); m.frustumCulled = false; const a = m.instanceMatrix.array; a.fill(0); for (let i = 0; i < n; i++) a[i * 16 + 15] = 1;
  m.put = (i, x, y, z, r, ry) => { const k = i * 16; a[k] = r; a[k + 5] = ry === undefined ? r : ry; a[k + 10] = r; a[k + 12] = x; a[k + 13] = y; a[k + 14] = z; }; m.done = () => { m.instanceMatrix.needsUpdate = true; }; return m;
}
const bead = (r, tint, d) => new T.Mesh(new T.SphereGeometry(r, d || 48, Math.round((d || 48) * 0.7)), waterMat(tint));

/* ---------- Eiskristalle: Dreiecke mit Ankerpunkt (aO) und Geburt (aB); uG = 0 … 1 lässt sie wachsen ---------- */
const iceU = () => ({ uG: { value: 1 }, uSoft: { value: 0.12 }, uWet: { value: 0 } });
function iceMat(U) {
  return new T.ShaderMaterial({ uniforms: U || iceU(), side: T.DoubleSide, transparent: true,
    vertexShader: 'attribute vec3 aO; attribute float aB; uniform float uG; uniform float uSoft; varying vec3 vN; varying vec3 vW; varying float vT; void main(){ float k = clamp((uG * (1.0 + uSoft) - aB) / uSoft, 0.0, 1.0); vec3 p = mix(aO, position, k); vT = abs(position.y); vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uWet; varying vec3 vN; varying vec3 vW; ${ENV}
void main(){ vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (dot(N, V) < 0.0) N = -N; float nv = dot(N, V), fr = 0.04 + 0.96 * pow(1.0 - nv, 3.0);
  float d = dot(N, SUND) * 0.5 + 0.5; vec3 c = mix(vec3(0.34, 0.56, 0.82), vec3(0.93, 0.97, 1.0), smoothstep(0.25, 0.98, d)); vec3 R = reflect(-V, N); c = mix(c, envC(R), 0.22 + 0.5 * fr);
  c += vec3(1.0) * pow(max(dot(R, SUND), 0.0), 26.0) * 0.8; c = mix(c, envC(normalize(refract(-V, N, 0.76))) * 1.7 + vec3(0.1, 0.16, 0.22), uWet * 0.55); gl_FragColor = vec4(c, mix(0.90, 0.78, uWet) + 0.14 * fr); }` });
}
function geoB() { return { p: [], n: [], o: [], b: [] }; }
const _a = V(0, 0, 0), _b = V(0, 0, 0), _c = V(0, 0, 0);
function tri(G, a, b, c, o, ba) { // o: drei Anker, ba: drei Geburten
  _a.set(...a); _b.set(...b); _c.set(...c); _b.sub(_a); _c.sub(_a); _b.cross(_c).normalize(); for (const [i, v] of [a, b, c].entries()) { G.p.push(...v); G.n.push(_b.x, _b.y, _b.z); G.o.push(...o[i]); G.b.push(ba[i]); }
}
function bar(G, a, b, w0, w1, h, b0, b1, tip) { // Balken mit First von a nach b (in der Ebene y = 0)
  const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1e-6, nx = -dz / L, nz = dx / L, ux = dx / L, uz = dz / L;
  const R = (q, w, hh) => [[q[0] + nx * w, 0, q[2] + nz * w], [q[0] + nx * w * 0.35, hh, q[2] + nz * w * 0.35], [q[0] - nx * w * 0.35, hh, q[2] - nz * w * 0.35], [q[0] - nx * w, 0, q[2] - nz * w], [q[0] - nx * w * 0.35, -hh, q[2] - nz * w * 0.35], [q[0] + nx * w * 0.35, -hh, q[2] + nz * w * 0.35]];
  const A = R(a, w0, h), B = R(b, w1, h), T1 = [b[0] + ux * w1 * 1.3, 0, b[2] + uz * w1 * 1.3];
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; tri(G, A[i], B[i], B[j], [a, a, a], [b0, b1, b1]); tri(G, A[i], B[j], A[j], [a, a, a], [b0, b1, b0]); if (tip) tri(G, B[i], T1, B[j], [a, a, a], [b1, b1, b1]); }
}
function plate(G, r, h, ba, y0) { // Sechseck mit gefasten, gestuften Flächen
  y0 = y0 || 0; const O = [0, y0, 0], c = (R, i, y) => { const a = i * 60 * DEG; return [Math.cos(a) * R, y0 + y, Math.sin(a) * R]; }, st = [[0, h], [r * 0.34, h], [r * 0.4, h * 0.72], [r * 0.66, h * 0.72], [r * 0.72, h], [r * 0.93, h], [r, h * 0.45]];
  for (let i = 0; i < 6; i++) for (const s of [1, -1]) { for (let k = 1; k < st.length; k++) { const [r0, y0_] = st[k - 1], [r1, y1] = st[k], q = [c(r0, i, y0_ * s), c(r1, i, y1 * s), c(r1, i + 1, y1 * s), c(r0, i + 1, y0_ * s)], o = [O, O, O]; tri(G, q[0], q[1], q[2], o, [ba, ba, ba]); if (r0) tri(G, q[0], q[2], q[3], o, [ba, ba, ba]); } }
  for (let i = 0; i < 6; i++) { const y = h * 0.45, q = [c(r, i, y), c(r, i, -y), c(r, i + 1, -y), c(r, i + 1, y)]; tri(G, q[0], q[1], q[2], [O, O, O], [ba, ba, ba]); tri(G, q[0], q[2], q[3], [O, O, O], [ba, ba, ba]); }
}
function prism(G, a, dir, L, r, ba, hollow) { // Säule: Achse dir, Mitte a
  const d = V(...dir).normalize(), u = V(0, 1, 0).cross(d); if (u.lengthSq() < 1e-4) u.set(1, 0, 0); u.normalize(); const w = d.clone().cross(u), P = (i, s, R, e) => { const q = i * 60 * DEG; return [a[0] + d.x * e + (u.x * Math.cos(q) + w.x * Math.sin(q)) * R, a[1] + d.y * e + (u.y * Math.cos(q) + w.y * Math.sin(q)) * R, a[2] + d.z * e + (u.z * Math.cos(q) + w.z * Math.sin(q)) * R]; }, o = [a, a, a], b = [ba, ba, ba];
  for (let i = 0; i < 6; i++) { const q = [P(i, 0, r, -L / 2), P(i, 0, r, L / 2), P(i + 1, 0, r, L / 2), P(i + 1, 0, r, -L / 2)]; tri(G, q[0], q[1], q[2], o, b); tri(G, q[0], q[2], q[3], o, b); for (const s of [1, -1]) { const e = s * L / 2; if (hollow) tri(G, P(i, 0, r, e), P(i + 1, 0, r, e), P(0, 0, 0, e * 0.35), o, b); else tri(G, P(i, 0, r, e), P(i + 1, 0, r, e), P(0, 0, 0, e), o, b); } }
}
function crystal(kind, seed) { // Radius rund 1, liegt in der Ebene y = 0
  const G = geoB(), r = rng(seed || 7);
  if (kind === 'plate') { plate(G, 1, 0.07, 0); }
  else if (kind === 'column') { prism(G, [0, 0, 0], [1, 0, 0], 1.9, 0.36, 0, true); }
  else if (kind === 'needle') { for (const [y, z, l, x] of [[0, 0, 2.2, 0], [0.09, 0.06, 1.7, 0.2], [-0.07, 0.1, 1.5, -0.3], [0.04, -0.1, 1.9, -0.1], [-0.08, -0.06, 1.3, 0.35]]) prism(G, [x, y, z], [1, 0, 0], l, 0.062, 0.05 + 0.3 * r(), false); }
  else if (kind === 'sector') { plate(G, 0.42, 0.06, 0); for (let i = 0; i < 6; i++) { const a = i * 60 * DEG, c = Math.cos(a), s = Math.sin(a), P = (d, w) => [c * d - s * w, 0, s * d + c * w]; bar(G, P(0.2, 0), P(0.62, 0), 0.05, 0.26, 0.05, 0.25, 0.6, false); bar(G, P(0.62, 0), P(0.84, 0), 0.26, 0.17, 0.05, 0.6, 0.9, true); bar(G, P(0.3, 0), P(0.95, 0), 0.03, 0.03, 0.075, 0.4, 0.95, true); } }
  else { // Dendrit: sechs gleiche Arme mit Seitenästen unter 60°
    plate(G, 0.13, 0.045, 0); const N = 9, side = []; for (let k = 0; k < N; k++) { const s = 0.2 + 0.72 * (k + 0.5 * r()) / N; side.push([s, (0.16 + 0.52 * (1 - s)) * (0.55 + 0.6 * r()) * (k < 2 ? 0.45 : 1), r()]); }
    for (let i = 0; i < 6; i++) { const a = i * 60 * DEG, P = (d, w) => [Math.cos(a) * d - Math.sin(a) * w, 0, Math.sin(a) * d + Math.cos(a) * w];
      for (let k = 0; k < 8; k++) { const s0 = k / 8 * 0.95, s1 = (k + 1) / 8 * 0.95; bar(G, P(s0, 0), P(s1, 0), 0.034 * (1 - s0 * 0.45), 0.034 * (1 - s1 * 0.45), 0.034, s0 * 0.9, s1 * 0.9, k === 7); }
      for (const [s, l, q] of side) for (const sg of [1, -1]) { const e = [s + l * 0.5, sg * l * 0.866], bb = s * 0.9 + 0.06; bar(G, P(s, 0), P(e[0], e[1]), 0.022, 0.016, 0.022, bb, Math.min(1, bb + l * 0.8), true);
        if (l > 0.24) for (const f of [0.45, 0.72]) { const m = [s + l * 0.5 * f, sg * l * 0.866 * f], q2 = l * 0.28; bar(G, P(m[0], m[1]), P(m[0] + q2, m[1]), 0.014, 0.01, 0.015, Math.min(0.97, bb + l * f), 1, true); } } } }
  return G;
}
function toGeo(G) { const g = new T.BufferGeometry(); for (const [k, a, n] of [['position', G.p, 3], ['normal', G.n, 3], ['aO', G.o, 3], ['aB', G.b, 1]]) g.setAttribute(k, new T.Float32BufferAttribute(a, n)); g.computeBoundingSphere(); return g; }
const ice = (kind, seed, U) => { const u = U || iceU(), m = new T.Mesh(toGeo(crystal(kind, seed)), iceMat(u)); m.U = u; return m; };
// Schneeflocke: mehrere Dendriten, ineinander verhakt. Lage je Kristall: [x, y, z, rx, ry, rz, Grösse]
const FLAKE = [[0, 0, 0, 0.1, 0, 0.05, 1.25], [1.15, 0.28, 0.35, 0.5, 0.6, -0.4, 1.05], [-1.05, 0.2, 0.5, -0.45, 1.1, 0.5, 1.1], [0.2, 0.45, -1.1, 0.7, 0.3, 0.2, 1.0], [-0.55, -0.4, -0.75, -0.6, 0.2, -0.5, 0.95], [0.75, -0.42, 1.0, 0.35, 1.7, 0.55, 0.9], [-1.7, -0.1, -0.35, 0.9, 0.9, 0.4, 0.8], [1.75, -0.2, -0.55, -0.7, 2.2, 0.6, 0.85]];
function flakeGeo(n) { // zu einer Geometrie vereinigt (zum Schmelzen und als Muster in den anderen Bildern)
  const R = geoB(), M = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), v = V(0, 0, 0); FLAKE.slice(0, n || 8).forEach((f, i) => { const G = crystal('dendrite', 11 + i * 7); E.set(f[3], f[4], f[5]); M.compose(V(f[0], f[1], f[2]), Q.setFromEuler(E), V(f[6], f[6], f[6])); for (let k = 0; k < G.b.length; k++) { v.fromArray(G.p, k * 3).applyMatrix4(M); R.p.push(v.x, v.y, v.z); v.fromArray(G.o, k * 3).applyMatrix4(M); R.o.push(v.x, v.y, v.z); v.fromArray(G.n, k * 3).applyQuaternion(Q); R.n.push(v.x, v.y, v.z); R.b.push(G.b[k]); } });
  return toGeo(R);
}
let _fg = null; const flake = U => { const u = U || iceU(), m = new T.Mesh(_fg || (_fg = flakeGeo()), iceMat(u)); m.U = u; return m; };

/* ---------- Körper mit Beulen: Graupel, Hagel, Eiskorn ---------- */
const NJS = (() => { const h = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }; return (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = u => u * u * (3 - 2 * u), a = s(x - i), b = s(y - j), c = s(z - k); let r = 0; for (let q = 0; q < 8; q++) r += h(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2)) * (q & 1 ? a : 1 - a) * (q >> 1 & 1 ? b : 1 - b) * (q >> 2 ? c : 1 - c); return r; }; })();
const lump = (x, y, z, f, a) => 1 + a * ((NJS(x * f + 9, y * f + 9, z * f + 9) - 0.5) * 1.3 + (NJS(x * f * 2.7 + 5, y * f * 2.7 + 5, z * f * 2.7 + 5) - 0.5) * 0.5);
function lumpy(f, a, mat, shape, d) { const g = new T.SphereGeometry(1, d || 96, Math.round((d || 96) * 0.7)), P = g.attributes.position, v = V(0, 0, 0); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const k = lump(v.x, v.y, v.z, f, a); if (shape) shape(v); v.multiplyScalar(k); P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return new T.Mesh(g, mat); }
const coneShape = v => { const u = v.y; const w = u > 0 ? 1 - 0.62 * u * u : 1; v.x *= w; v.z *= w; v.y = u > 0 ? u * 1.25 : u * 0.8; };
const graupel = () => lumpy(3.4, 0.24, rimeMat(), coneShape);
const clearIce = tint => { const m = iceMat(iceU()); m.vertexShader = VS_I; m.transparent = false; m.side = T.FrontSide; m.uniforms.uWet.value = 0.55; return m; };
const pellet = seed => lumpy(1.6, 0.22, clearIce());
const hailStone = () => lumpy(2.6, 0.22, new T.ShaderMaterial({ vertexShader: VS_I, fragmentShader: `varying vec3 vN; varying vec3 vW; varying vec3 vO; ${ENV} ${NOISE} void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float d = dot(N, SUND) * 0.5 + 0.5, fr = 0.04 + 0.6 * pow(1.0 - max(dot(N, V), 0.0), 3.0); vec3 c = mix(vec3(0.22, 0.34, 0.50), vec3(0.88, 0.94, 1.0), smoothstep(0.1, 0.95, d)); float q = fbm(vO * 3.2); c = mix(c * vec3(0.55, 0.74, 0.90), c, smoothstep(0.35, 0.62, q)); c *= 0.85 + 0.25 * fbm(vO * 9.0); c = mix(c, envC(reflect(-V, N)), fr); c += vec3(1.0) * pow(max(dot(reflect(-V, N), SUND), 0.0), 40.0) * 0.55; gl_FragColor = vec4(c, 1.0); }` }), null, 128);

/* ---------- Strömung: Striche, die nach oben ziehen (die Kamera fällt mit dem Teilchen) ---------- */
function streaks(n, box, o) { // box: [halbe Breite x, halbe Höhe, halbe Tiefe z], o.hole: freier Radius um die Mitte
  o = o || {}; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); const q = new Float32Array(n * 4), r = rng(o.seed || 31);
  for (let i = 0; i < n; i++) { let x, z; do { x = (r() * 2 - 1) * box[0]; z = (r() * 2 - 1) * box[2]; } while (o.hole && Math.hypot(x, z) < o.hole); q.set([x, r(), z, 0.6 + 0.8 * r()], i * 4); } g.setAttribute('aQ', new T.InstancedBufferAttribute(q, 4)); g.instanceCount = n;
  const U = { uRes: RES, uP: { value: 0 }, uL: { value: 0.6 }, uH: { value: box[1] }, uC: { value: new T.Color(o.c || '#bfe0ff') }, uA: { value: o.a || 0.35 }, uW: { value: o.w || 1.6 } };
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'attribute vec4 aQ; uniform vec2 uRes; uniform float uP; uniform float uL; uniform float uH; uniform float uW; varying float vA; varying float vS; void main(){ float y = (fract(aQ.y + uP) * 2.0 - 1.0) * uH, l = uL * aQ.w; vec4 a = projectionMatrix * modelViewMatrix * vec4(aQ.x, y, aQ.z, 1.0), b = projectionMatrix * modelViewMatrix * vec4(aQ.x, y + l, aQ.z, 1.0); vec2 d = (b.xy / b.w - a.xy / a.w) * uRes; d = length(d) < 1e-4 ? vec2(0.0, 1.0) : normalize(d); vec4 p = position.x < 0.5 ? a : b; p.xy += (vec2(-d.y, d.x) * position.y) * uW / uRes * p.w; vA = (1.0 - abs(y) / uH) * position.x; vS = position.y; gl_Position = p; }',
    fragmentShader: 'uniform vec3 uC; uniform float uA; varying float vA; varying float vS; void main(){ gl_FragColor = vec4(uC, uA * vA * (1.0 - vS * vS)); }' }));
  m.frustumCulled = false; m.renderOrder = 4; m.U = U; return m;
}
/* ---------- Wasserdampf: feine leuchtende Punkte ---------- */
function vapour(n, size) {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 3), a = new Float32Array(n); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aA', new T.BufferAttribute(a, 1));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uS: { value: size } , uRes: RES }, vertexShader: 'attribute float aA; uniform float uS; uniform vec2 uRes; varying float vA; void main(){ vA = aA; vec4 q = modelViewMatrix * vec4(position, 1.0); gl_PointSize = uS * uRes.y / -q.z; gl_Position = projectionMatrix * q; }', fragmentShader: 'varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0 || vA < 0.01) discard; gl_FragColor = vec4(vec3(0.45, 0.80, 1.0) * vA * (1.0 - r) * (1.0 - r), 1.0); }' }));
  m.frustumCulled = false; m.renderOrder = 5; m.p = p; m.a = a; m.done = () => { g.attributes.position.needsUpdate = true; g.attributes.aA.needsUpdate = true; }; return m;
}
