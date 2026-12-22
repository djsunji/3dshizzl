// Blitz, Stromlinien und Feldlinien: Bänder, die immer zur Kamera zeigen. Ein Band-Objekt nimmt eine Liste von Linienzügen auf.
const bandU = { uPx: { value: 0.001 }, uT: { value: 0 } };               // Weltmass eines Bildpunkts bei 1 m Abstand
const BAND_VS = `attribute vec3 tan; attribute vec4 dat; uniform float uPx, uMin, uW; varying vec4 vD; varying float vK;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 tv = mat3(modelViewMatrix) * tan; vec3 pr = cross(tv, mv.xyz); float l = length(pr); pr = l > 1e-6 ? pr / l : vec3(0.0);
  float w0 = dat.z * uW, w = max(w0, uMin * uPx * -mv.z); vK = w0 / w; mv.xyz += pr * dat.x * w; vD = dat; gl_Position = projectionMatrix * mv; }`;
const BAND_FS = {
  // heller Kern mit weitem Hof; uLo/uHi: sichtbarer Abschnitt (m ab dem Fusspunkt)
  bolt: `uniform float uLo, uHi, uI, uT; uniform vec3 uCol; varying vec4 vD; varying float vK;
float h1(float n){ return fract(sin(n * 91.17) * 43758.5453); }
void main(){ if (vD.y < uLo || vD.y > uHi) discard; float x = abs(vD.x), k = 0.93 + 0.07 * h1(floor(vD.y * 1.3) + floor(uT * 9.0));
  float core = exp(-pow(x / 0.10, 2.0)) * 2.6, halo = pow(1.0 - x, 3.0) * 0.42, tip = exp(-abs(vD.y - uHi) * 0.5) * step(uHi, 9000.0) * 0.8;
  float a = (core + halo * (1.0 + tip)) * uI * vD.w * k; vec3 c = mix(uCol, vec3(1.0), clamp(core * 0.6, 0.0, 1.0)); gl_FragColor = vec4(c * a, a);
  #include <encodings_fragment>
}`,
  // laufende Striche auf der Haut
  flow: `uniform float uLo, uHi, uI, uT, uGap; uniform vec3 uCol; varying vec4 vD; varying float vK;
void main(){ if (vD.y < uLo || vD.y > uHi) discard; float x = abs(vD.x), p = fract((vD.y - uT * uGap * 1.6) / uGap + vD.w * 7.3); float d = smoothstep(0.0, 0.5, p) * smoothstep(1.0, 0.86, p);
  float a = smoothstep(1.0, 0.45, x) * (0.30 + 0.70 * d) * uI; gl_FragColor = vec4(mix(uCol, vec3(1.0, 0.93, 0.55), d * 0.7), clamp(a, 0.0, 1.0));
  #include <encodings_fragment>
}`,
  // ruhige Linie (Feldlinien, Schalen)
  line: `uniform float uLo, uHi, uI, uT; uniform vec3 uCol; varying vec4 vD; varying float vK;
void main(){ if (vD.y < uLo || vD.y > uHi) discard; float a = smoothstep(1.0, 0.5, abs(vD.x)) * uI * vD.w * (0.55 + 0.45 * sin(vD.y * 0.9 - uT * 4.0)); gl_FragColor = vec4(uCol, a);
  #include <encodings_fragment>
}` };
function band(kind, color, o) {
  o = o || {};
  const u = { uPx: bandU.uPx, uT: bandU.uT, uMin: { value: o.min || 1 }, uW: { value: o.w || 1 }, uLo: { value: -1e9 }, uHi: { value: 1e9 }, uI: { value: 1 }, uGap: { value: o.gap || 2.4 }, uCol: { value: lin(color) } };
  const add = kind === 'bolt', m = new T.ShaderMaterial({ uniforms: u, vertexShader: BAND_VS, fragmentShader: BAND_FS[kind], transparent: true, depthWrite: false, depthTest: o.depth !== false, side: T.DoubleSide, toneMapped: false, blending: add ? T.CustomBlending : T.NormalBlending });
  if (add) { m.blendSrc = T.OneFactor; m.blendDst = T.OneFactor; m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneFactor; }
  const g = new T.BufferGeometry(), b = new T.Mesh(g, m); b.frustumCulled = false; b.renderOrder = o.order || 8; if (o.parent) o.parent.add(b); b.raycast = () => {};
  b.u = u;
  // Linien: [{ p: [Vektoren], w: Breite, a: Helligkeit, s: Startwert der Länge }]
  b.lines = L => {
    let n = 0, m2 = 0; for (const l of L) { n += l.p.length * 2; m2 += (l.p.length - 1) * 6; }
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), D = new Float32Array(n * 4), I = new Uint32Array(m2); let v = 0, k = 0;
    for (const l of L) { let s = l.s || 0; const q = l.p;
      for (let i = 0; i < q.length; i++) { const a = q[Math.max(0, i - 1)], c = q[Math.min(q.length - 1, i + 1)]; if (i) s += q[i].distanceTo(q[i - 1]); const tp = l.taper ? 1 - 0.75 * i / (q.length - 1) : 1;
        for (const sd of [-1, 1]) { P[v * 3] = q[i].x; P[v * 3 + 1] = q[i].y; P[v * 3 + 2] = q[i].z; N[v * 3] = c.x - a.x; N[v * 3 + 1] = c.y - a.y; N[v * 3 + 2] = c.z - a.z; D[v * 4] = sd; D[v * 4 + 1] = s; D[v * 4 + 2] = l.w * tp; D[v * 4 + 3] = l.a === undefined ? 1 : l.a; v++; }
        if (i) { const j = v - 4; I[k++] = j; I[k++] = j + 1; I[k++] = j + 2; I[k++] = j + 1; I[k++] = j + 3; I[k++] = j + 2; } } l.len = s; }
    if (g.attributes.position && g.attributes.position.count === n) { g.attributes.position.array.set(P); g.attributes.tan.array.set(N); g.attributes.dat.array.set(D); for (const a of ['position', 'tan', 'dat']) g.attributes[a].needsUpdate = true; }
    else { g.dispose(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('tan', new T.BufferAttribute(N, 3)); g.setAttribute('dat', new T.BufferAttribute(D, 4)); }
    g.setIndex(new T.BufferAttribute(I, 1)); b.len = Math.max(0, ...L.map(l => l.len)); return b;
  };
  return b;
}
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// gezackter Linienzug von a nach b: Mittelpunkte werden immer feiner verschoben
function jag(a, b, r, n, k) {
  let P = [a.clone(), b.clone()], d = a.distanceTo(b) * (k || 0.13);
  for (let i = 0; i < n; i++) { const Q = [P[0]]; for (let j = 1; j < P.length; j++) { const m = P[j - 1].clone().lerp(P[j], 0.42 + 0.16 * r()); m.x += (r() - 0.5) * d; m.y += (r() - 0.5) * d; m.z += (r() - 0.5) * d; Q.push(m, P[j]); } P = Q; d *= 0.54; }
  return P;
}
// ganzer Kanal mit Ästen, vom Fusspunkt a nach aussen b
function channel(a, b, r, o) {
  o = o || {}; const w = o.w || 0.55, main = jag(a, b, r, o.n || 7, o.k), L = [{ p: main, w, a: 1 }], len = a.distanceTo(b), dir = b.clone().sub(a).normalize(); let s = 0; const S0 = [0]; for (let i = 1; i < main.length; i++) { s += main[i].distanceTo(main[i - 1]); S0.push(s); }
  for (let i = 0; i < (o.br === undefined ? 9 : o.br); i++) {
    const k = Math.floor((0.12 + 0.8 * r()) * (main.length - 2)), p = main[k], l = len * (0.10 + 0.24 * r()), e = p.clone().addScaledVector(dir, l * 0.75).add(V((r() - 0.5) * l * 1.3, (r() - 0.5) * l * 1.3, (r() - 0.5) * l * 1.3)), q = jag(p, e, r, 5, 0.16);
    L.push({ p: q, w: w * 0.5, a: 0.42, s: S0[k], taper: true });
    if (r() > 0.4) { const m = q[Math.floor(q.length * 0.5)]; L.push({ p: jag(m, m.clone().addScaledVector(dir, l * 0.35).add(V((r() - 0.5) * l, (r() - 0.5) * l, (r() - 0.5) * l)), r, 4, 0.16), w: w * 0.32, a: 0.3, s: S0[k] + l * 0.5, taper: true }); }
  }
  return L;
}
// weicher Lichtfleck
const GLOWT = (() => { const c = canvasTex(128, 128), g = c.g, q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.18, 'rgba(255,255,255,.55)'); q.addColorStop(0.5, 'rgba(255,255,255,.12)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return c.t; })();
function glow(color, size, parent, pos) { const s = new T.Sprite(new T.SpriteMaterial({ map: GLOWT, color: lin(color), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); s.scale.setScalar(size); if (pos) s.position.copy(pos); s.renderOrder = 9; s.raycast = () => {}; if (parent) parent.add(s); return s; }
// Funken: Punkte, die aus einem Ort fliegen und fallen
function sparks(n, parent, color, size) {
  const r = rng(77), p = new Float32Array(n * 3), v = new Float32Array(n * 3), k = new Float32Array(n); for (let i = 0; i < n; i++) { const a = r() * TAU, e = r() * 2 - 0.6, q = 0.4 + r() * 1.6; v.set([Math.cos(a) * q, e * q + 0.6, Math.sin(a) * q], i * 3); k[i] = 0.35 + 0.65 * r(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('vel', new T.BufferAttribute(v, 3)); g.setAttribute('life', new T.BufferAttribute(k, 1));
  const m = new T.ShaderMaterial({ uniforms: { uA: { value: -1 }, uPx: bandU.uPx, uS: { value: size || 0.02 }, uCol: { value: lin(color || '#ffb84d') } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
    vertexShader: 'attribute vec3 vel; attribute float life; uniform float uA, uPx, uS; varying float vA; void main(){ float t = uA; vA = t < 0.0 ? 0.0 : 1.0 - smoothstep(life * 0.5, life, t); vec3 p = position + vel * t + vec3(0.0, -2.4, 0.0) * t * t; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = min(vA > 0.0 ? max(2.0, uS / (uPx * -mv.z)) : 0.0, 12.0); }',
    fragmentShader: 'uniform vec3 uCol; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(mix(uCol, vec3(1.0), 0.5 * vA) * vA * (1.0 - d), vA); }' });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 9; if (parent) parent.add(o); o.set = t => { m.uniforms.uA.value = t; o.visible = t >= 0 && t < 1.1; }; o.set(-1); return o;
}
