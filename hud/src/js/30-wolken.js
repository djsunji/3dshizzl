// Schichtwolken (Hochnebel, gehobener Nebel) und die Oberseite des Nebels: waagrechte Scheiben, Rauschen mit Schwelle.
// Keine Kugeln (Dejan 16.12.2026): Wolken nur als weiche Schichten.

/* ---------- Schichten ---------- */
const SLICE_FS = `${ATMO_GL}
uniform vec4 uLb; uniform vec4 uLb2; uniform float uS; uniform float uA;
varying vec3 vW;
float cloudNv(vec2 xz, vec4 l, vec4 a){
  vec2 q = xz * a.x + a.yz;
  if (l.w > 1.5) { vec2 r = vec2(q.x * 0.35 + q.y * 0.12, q.y * 1.6 - q.x * 0.2); return texture2D(tN, r).b * 0.8 + texture2D(tN, q * 2.1).g * 0.2; }
  return texture2D(tN, q).r * 0.72 + texture2D(tN, q * 2.73 + vec2(0.37, 0.61)).g * 0.28;
}
void main(){
  vec4 l = uLb; float s = uS, k = l.w;
  float n = cloudNv(vW.xz, l, uLb2), need;
  if (l.z < 0.0) need = s < 0.45 ? -1.0 : 0.2 + 0.45 * (s - 0.45);                       // bedeckt: oben etwas beulig
  else if (k > 1.5) need = l.z;                                                           // Cirrus
  else if (k > 0.5) need = l.z + (0.95 - l.z) * 0.62 * pow(s, 1.35);                      // Cumulus: Kuppeln
  else { float u = max(0.0, s - 0.65) / 0.35; need = l.z + u * (0.07 + 0.16 * texture2D(tN, vW.xz * 0.37).g); } // Schichtwolke: oben beulig
  float d = smoothstep(need, need + (k > 0.5 && k < 1.5 ? 0.045 : 0.08), n);
  if (d < 0.01) discard;
  float sunUp = smoothstep(-0.05, 0.25, uSun.y);
  vec3 base = mix(vec3(0.72, 0.75, 0.8), vec3(0.42, 0.46, 0.52), uLb2.w);
  vec3 col = mix(base, vec3(1.0), pow(s, cameraPosition.y > l.y ? 0.3 : 0.75));
  vec3 lit = uAmb * 1.12 + uSunC * sunUp * (0.22 + 0.78 * s) * (k > 1.5 ? 1.0 : 0.85);
  col *= lit;
  vec3 v = normalize(vW - cameraPosition);
  col += uSunC * pow(max(dot(v, uSun), 0.0), 10.0) * 0.35 * (1.0 - d) * sunUp;
  col += mix(uFogC, vec3(1.0, 0.62, 0.32), 0.5) * uNight * (1.0 - s) * 0.07 * step(l.x, uGround + 1.5);
  col += vec3(0.8, 0.85, 1.0) * uFlash * (0.5 + 0.5 * (1.0 - s)) * step(k, 1.5);
  col = fogged(col, vW);
  gl_FragColor = vec4(col, d * uA);
}`;
const SLICE_VS = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const sliceGeo = new T.PlaneGeometry(240, 240, 1, 1); sliceGeo.rotateX(-Math.PI / 2);
const SKY = new T.Group(); scene.add(SKY);
let LAYERS = [];   // { base, top, cov, kind, sc, ox, oz, thr, dark, slices: [mesh], A }
function clearLayers() { for (const L of LAYERS) for (const m of L.slices) { SKY.remove(m); m.material.dispose(); } LAYERS = []; }
function addLayer(o) {
  const N = o.kind === 2 ? 3 : o.kind === 1 ? 9 : o.top - o.base > 0.8 ? 9 : 6;
  const A = o.kind === 2 ? 0.5 : o.cov >= 0.999 ? 0.997 : 0.985, a = 1 - Math.pow(1 - A, 1 / N);
  const L = Object.assign({ slices: [], N }, o); L.thr = thrFor(o.cov, o.kind);
  for (let i = 0; i < N; i++) {
    const s = N === 1 ? 0 : i / (N - 1);
    const m = new T.Mesh(sliceGeo, new T.ShaderMaterial({
      uniforms: share({ uLb: { value: new T.Vector4(L.base, L.top, L.thr, L.kind) }, uLb2: { value: new T.Vector4(L.sc, L.ox, L.oz, L.dark) }, uS: { value: s }, uA: { value: a } }, ...ALL_U),
      vertexShader: SLICE_VS, fragmentShader: SLICE_FS, transparent: true, depthWrite: false, side: T.DoubleSide }));
    m.position.y = L.base + (L.top - L.base) * s; m.frustumCulled = false; m.userData.s = s; L.slices.push(m); SKY.add(m);
  }
  LAYERS.push(L);
  return L;
}
// gleiche Rechnung wie im Shader: Wolkendichte 0 … 1 an einem Punkt
function cloudDensity(p) {
  let best = 0;
  for (const L of LAYERS) {
    if (p.y < L.base - 0.005 || p.y > L.top + 0.005) continue;
    const s = clamp((p.y - L.base) / Math.max(0.01, L.top - L.base), 0, 1), n = cloudNJs(p.x, p.z, L);
    let need;
    if (L.thr < 0) need = s < 0.45 ? -1 : 0.2 + 0.45 * (s - 0.45);
    else if (L.kind === 2) need = L.thr;
    else if (L.kind === 1) need = L.thr + (0.95 - L.thr) * 0.62 * Math.pow(s, 1.35);
    else { const u = Math.max(0, s - 0.65) / 0.35; need = L.thr + u * (0.07 + 0.16 * texN(p.x * 0.37, p.z * 0.37, 1)); }
    const d = smooth(n, need, need + (L.kind === 1 ? 0.045 : 0.08)) * (L.kind === 2 ? 0.5 : 1);
    best = Math.max(best, d);
  }
  return best;
}
// Reihenfolge beim Zeichnen: die Scheiben, die von der Kamera am weitesten weg liegen (in der Höhe), zuerst
function sortSlices() {
  const y = camera.position.y, all = [];
  for (const L of LAYERS) for (const m of L.slices) { m.position.x = Math.round(camera.position.x); m.position.z = Math.round(camera.position.z); all.push(m); }
  all.sort((a, b) => Math.abs(b.position.y - y) - Math.abs(a.position.y - y));
  all.forEach((m, i) => { m.renderOrder = 20 + i; });
}

function rngJ(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
