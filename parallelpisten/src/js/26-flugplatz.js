// Wasser (Fluss, Bäche, See), Strassen und der Flugplatz (aus circling/): Piste 09R/27L mit Rollwegen, Vorfeld, Gebäuden und Befeuerung,
// dazu die zweite Piste 09L/27R im Norden mit eigenem Rollweg; ihr Abstand und ihr Versatz sind verstellbar (placeRwy2).
// Vertiefte Wasserfarbe, Himmel nach Fresnel, kleine Wellen und Glitzern gegen die Sonne; der Schutzbereich geht darüber weiter.
const waterU = Object.assign(T.UniformsUtils.merge([T.UniformsLib.fog, { uT: { value: 0 } }]), ZONE, { uTop: skyU.uTop, uHor: skyU.uHor, uDark: skyU.uDark, uSun: { value: SUN } });
const waterMat = new T.ShaderMaterial({
  uniforms: waterU, fog: true, transparent: true, depthWrite: false, extensions: { derivatives: true }, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  vertexShader: '#include <fog_pars_vertex>\nattribute float aE; varying float vE; varying vec2 vXZ; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vE = aE; vXZ = w.xz; vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader: '#include <common>\n#include <fog_pars_fragment>\nuniform float uT; uniform vec3 uTop; uniform vec3 uHor; uniform float uDark; uniform vec3 uSun; varying float vE; varying vec3 vW;\n' + ZONE_GLSL + NATUR_GLSL + `
float welle(vec2 p){ return vn(p * 46.0 + vec2(uT * 0.35, uT * 0.2)) * 0.6 + vn(p * 118.0 - vec2(uT * 0.5, -uT * 0.4)) * 0.4; }
void main(){
  float e = abs(vE), w = max(fwidth(vE), 0.01), al = 1.0 - smoothstep(1.0 - w * 1.5, 1.0, e); if (al < 0.01) discard;
  float px = length(fwidth(vXZ)), k = 1.0 - smoothstep(0.004, 0.03, px), q = 0.004;
  float h0 = welle(vXZ); vec3 n = normalize(vec3((h0 - welle(vXZ + vec2(q, 0.0))) * 0.35 * k, 1.0, (h0 - welle(vXZ + vec2(0.0, q))) * 0.35 * k));
  vec3 v = normalize(cameraPosition - vW), r = reflect(-v, n); float f = 0.03 + 0.97 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
  vec3 tief = mix(vec3(0.075, 0.215, 0.27), vec3(0.20, 0.35, 0.33), smoothstep(0.72, 1.0, e)), sky = mix(uHor, uTop, pow(clamp(r.y, 0.0, 1.0), 0.5)) * 0.92;
  tief = mix(tief, tief * 0.3, uDark);
  vec3 c = mix(tief, sky, clamp(f + 0.12, 0.0, 1.0)) * (0.94 + 0.12 * vn(vXZ * 2.3 + uT * 0.01));
  c += vec3(1.0, 0.95, 0.85) * pow(max(dot(r, normalize(uSun)), 0.0), 220.0) * 0.8 * (1.0 - uDark);
  gl_FragColor = vec4(zone(c * wolkenschatten(vXZ)), al);
  #include <fog_fragment>
}` });
(function water() {
  const rv = mesh(baender(RIVERS, 0.004), waterMat, ENV); rv.renderOrder = 0; rv.raycast = () => {};
  // See als Fächer: aE ist der Abstand vom Ufer (1 = Uferlinie, gleiche Form wie lakeE)
  const N = 128, E = [0.001, 0.4, 0.7, 0.88, 1.0], pos = [], ae = [], ix = [];
  for (const e of E) for (let i = 0; i <= N; i++) { const t = i / N * TAU, r = e * (1 + 0.12 * Math.sin(t * 3 + 1) + 0.07 * Math.sin(t * 7)), u = Math.cos(t) * LAKE.a * r, v = Math.sin(t) * LAKE.b * r; pos.push(u * Math.cos(LAKE.rot) - v * Math.sin(LAKE.rot), 0, u * Math.sin(LAKE.rot) + v * Math.cos(LAKE.rot)); ae.push(e); }
  for (let k = 0; k < E.length - 1; k++) for (let i = 0; i < N; i++) { const a = k * (N + 1) + i, b = a + N + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aE', new T.Float32BufferAttribute(ae, 1)); g.setIndex(ix);
  mesh(g, waterMat, ENV, [LAKE.x, LAKE.y, LAKE.z]).raycast = () => {}; waterMat.side = T.DoubleSide;
})();
// Strassen: Asphalt mit hellem Rand und Mittellinie
const roadMat = new T.MeshLambertMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, transparent: true, depthWrite: false, side: T.DoubleSide });
roadMat.onBeforeCompile = sh => {
  Object.assign(sh.uniforms, ZONE);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aE; attribute float aS; varying float vE; varying float vS; varying vec2 vXZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vE = aE; vS = aS; vXZ = position.xz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vE; varying float vS;\n' + ZONE_GLSL + NATUR_GLSL)
    .replace('#include <map_fragment>', `float we = max(fwidth(vE), 0.001), e = abs(vE), nah = 1.0 - smoothstep(0.15, 0.5, we);
  vec3 g = mix(vec3(0.47, 0.465, 0.445), vec3(0.36, 0.365, 0.37), nah) * (0.95 + 0.1 * vn(vXZ * 60.0));
  g = mix(g, vec3(0.78), nah * (1.0 - smoothstep(0.03, 0.03 + we, e)) * step(0.5, fract(vS / 0.012)) * (1.0 - smoothstep(0.002, 0.006, fwidth(vS))));
  diffuseColor.rgb *= g * wolkenschatten(vXZ); diffuseColor.a *= (1.0 - smoothstep(1.0 - we, 1.0, e)) * mix(0.75, 1.0, nah);`)
    .replace('#include <fog_fragment>', 'gl_FragColor.rgb = zone(gl_FragColor.rgb);\n#include <fog_fragment>');
};
themeHooks.push(d => roadMat.color.set(d ? '#7a8594' : '#ffffff'));
{ const m = mesh(baender(ROADS, 0.003), roadMat, ENV); m.renderOrder = 0; m.raycast = () => {}; }

/* ---------- Flugplatz ---------- */
const RWY = group(ENV, [THR.x, THR_FT * FTK, THR.z]);
RWY.rotation.y = -Math.atan2(dirT(RWY_TRK).z, dirT(RWY_TRK).x);   // +x des Halters = Pistenrichtung 270
const RWY2 = group(ENV, [THR.x, THR_FT * FTK, THR.z - 1.035]); RWY2.rotation.y = RWY.rotation.y;
const FP1 = { u0: -0.2, u1: 2.8, v0: -0.13, v1: 0.43 }, FP2 = { u0: -0.2, u1: 2.8, v0: -0.43, v1: 0.13 };
function belag(RWY, zwei) {
  const FP = zwei ? FP2 : FP1;
  const W = 4096, k = W / (FP.u1 - FP.u0), H = Math.round((FP.v1 - FP.v0) * k), K = canvasTex(W, H), g = K.g, R = rnd(zwei ? 41 : 23), X = u => (u - FP.u0) * k, Z = v => (v - FP.v0) * k, m = 0.001 * k;
  const MARK = [], rect = (u, v, L, B, c) => { if (c === wh) MARK.push([u, v, L, B]); g.fillStyle = c; g.fillRect(X(u) - L * k / 2, Z(v) - B * k / 2, L * k, B * k); };
  const wh = 'rgba(236,238,238,.6)'; g.lineCap = 'butt'; g.lineJoin = 'round';
  // Rollwege: Rand, Belag, gelbe Mittellinie; Kurven zur Piste
  const TV = zwei ? -0.155 : 0.155, tw = zwei ? [[[0.02, 0], [0.02, TV]], [[2.58, 0], [2.58, TV]], [[-0.18, TV], [2.78, TV]], [[1.05, TV], [0.72, -0.02], [0.6, 0]], [[1.55, TV], [1.88, -0.02], [2.0, 0]]] : [[[0.02, 0], [0.02, TV]], [[2.58, 0], [2.58, TV]], [[0.02, TV], [2.58, TV]], [[1.05, TV], [0.72, 0.02], [0.6, 0]], [[1.55, TV], [1.88, 0.02], [2.0, 0]], [[1.12, TV], [1.12, 0.2]], [[1.6, TV], [1.6, 0.2]], [[2.05, TV], [2.05, 0.2]]];
  const way = (w, c) => { g.strokeStyle = c; g.lineWidth = w * m; for (const p of tw) { g.beginPath(); g.moveTo(X(p[0][0]), Z(p[0][1])); if (p.length === 3) g.quadraticCurveTo(X(p[1][0]), Z(p[1][1]), X(p[2][0]), Z(p[2][1])); else g.lineTo(X(p[1][0]), Z(p[1][1])); g.stroke(); } };
  way(38, '#6d705f'); way(23, '#5b5f63');
  // Vorfeld aus Betonplatten
  if (!zwei) { rect(1.33, 0.215, 0.8, 0.1, '#6d705f'); rect(1.33, 0.215, 0.785, 0.088, '#8b8f91'); rect(2.1, 0.215, 0.36, 0.09, '#7f8487');
  for (let i = 0; i < 900; i++) { const u = 0.94 + R() * 0.78, v = 0.172 + R() * 0.084; g.fillStyle = `rgba(${R() < 0.5 ? '40,44,48' : '200,204,206'},${0.05 * R()})`; g.fillRect(X(u), Z(v), 7.5 * m, 7.5 * m); }
  g.strokeStyle = 'rgba(60,64,68,.35)'; g.lineWidth = 0.7; for (let u = 0.94; u < 1.725; u += 0.0225) { g.beginPath(); g.moveTo(X(u), Z(0.171)); g.lineTo(X(u), Z(0.259)); g.stroke(); } }
  way(1.1, '#d8b23a');
  if (!zwei) {  g.strokeStyle = '#d8b23a'; g.lineWidth = 1.1 * m; g.beginPath(); g.moveTo(X(0.95), Z(0.185)); g.lineTo(X(1.71), Z(0.185)); g.stroke(); for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(X(1.0 + i * 0.105), Z(0.185)); g.lineTo(X(1.0 + i * 0.105), Z(0.248)); g.stroke(); } }
  // Piste: Schultern, Belag, Flicken, Gummiabrieb
  rect(RWY_LEN / 2, 0, RWY_LEN + 0.12, 0.06, '#6a6d60'); rect(RWY_LEN / 2, 0, RWY_LEN + 0.004, 0.0455, '#3f4348');
  for (let i = 0; i < 26; i++) rect(R() * RWY_LEN, (R() - 0.5) * 0.03, 0.03 + R() * 0.14, 0.006 + R() * 0.012, `rgba(${R() < 0.5 ? '30,33,37' : '110,114,116'},.16)`);
  for (let i = 0; i < 420; i++) { const e = R() < 0.5, u = 0.22 + (R() + R()) * 0.32, s = R() < 0.5 ? -1 : 1; g.fillStyle = `rgba(18,20,22,${0.05 + R() * 0.13})`; g.fillRect(X(e ? u : RWY_LEN - u), Z(s * (0.0038 + (R() - 0.5) * 0.004)), (0.02 + R() * 0.07) * k, 0.8 * m); }
  for (const s of [-1, 1]) rect(RWY_LEN / 2, s * 0.0218, RWY_LEN, 0.0011, wh);
  for (let u = 0.16; u < RWY_LEN - 0.14; u += 0.05) rect(u, 0, 0.03, 0.0011, wh);
  for (const e of [0, 1]) { const U = u => (e ? RWY_LEN - u : u);
    for (let i = -6; i <= 6; i++) if (i) rect(U(0.024), i * 0.0031, 0.03, 0.0018, wh);
    rect(U(0.003), 0, 0.0018, 0.045, wh);
    for (const s of [-1, 1]) { rect(U(0.4), s * 0.0105, 0.05, 0.008, wh); for (const [u, n] of [[0.17, 3], [0.55, 2], [0.7, 2], [0.85, 1]]) for (let i = 0; i < n; i++) rect(U(u), s * (0.0085 + i * 0.0035), 0.0225, 0.0021, wh); }
    for (const [s, u0] of [[e ? '09' : '27', 0.108], [zwei === !e ? 'R' : 'L', 0.066]]) { g.save(); g.translate(X(U(u0)), Z(0)); g.rotate(e ? -Math.PI / 2 : Math.PI / 2); g.fillStyle = wh; g.font = `700 ${30 * m}px "Barlow Condensed","Arial Narrow",Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.scale(0.85, 1); g.fillText(s, 0, 0); g.restore(); } }
  // Haltebalken
  for (const u of [0.02, 2.58]) for (const o of [0, 0.0018]) rect(u, (zwei ? -1 : 1) * (0.09 + o), 0.022, 0.0008, '#d8b23a');
  K.t.anisotropy = renderer.capabilities.getMaxAnisotropy(); K.t.needsUpdate = true;
  const geo = new T.PlaneGeometry(FP.u1 - FP.u0, FP.v1 - FP.v0); geo.rotateX(-Math.PI / 2);
  const pm = new T.MeshLambertMaterial({ map: K.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  themeHooks.push(d => pm.color.set(d ? '#808b98' : '#ffffff'));
  mesh(geo, pm, RWY, [(FP.u0 + FP.u1) / 2, 0.0006, (FP.v0 + FP.v1) / 2]).renderOrder = 1;
  // Markierungen zusätzlich als Flächen: aus der Nähe scharf
  { const pos = []; for (const [u, v, L, B] of MARK) { const a = u - L / 2, b = u + L / 2, c = v - B / 2, d = v + B / 2; pos.push(a, 0, c, a, 0, d, b, 0, d, a, 0, c, b, 0, d, b, 0, c); } const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); const mm = new T.MeshBasicMaterial({ color: '#dfe2e2', polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, transparent: true, depthWrite: false }); themeHooks.push(d => mm.color.set(d ? '#8d959c' : '#dfe2e2')); mesh(mg, mm, RWY, [0, 0.0008, 0]).renderOrder = 1.5; }
}
function gebaeude() {
  const st = (c, o) => mStd(c, Object.assign({ roughness: 0.8, metalness: 0, envMapIntensity: 0.15 }, o)), wall = st('#c3c7ca'), roof = st('#8f959b'), dark = st('#59616a'), glass = mStd('#33485a', { roughness: 0.12, metalness: 0.5, envMapIntensity: 0.7 }), Y0 = 0.0008;
  const box = (l, h, b, m, u, y, v) => mesh(new T.BoxGeometry(l, h, b), m, RWY, [u, Y0 + y + h / 2, v]);
  // Abfertigung: Glasfront zum Vorfeld, geschwungenes Dach, Fluggastbrücken
  box(0.3, 0.013, 0.034, wall, 1.3, 0, 0.283); box(0.292, 0.009, 0.002, glass, 1.3, 0.002, 0.2655);
  { const g = new T.CylinderGeometry(0.06, 0.06, 0.312, 24, 1, false, -0.34, 0.68); g.rotateZ(Math.PI / 2); g.rotateX(-Math.PI / 2); const m = mesh(g, st('#d5d9dc', { side: T.DoubleSide }), RWY, [1.3, Y0 + 0.013 - 0.0545, 0.283]); m.visible = false; }
  box(0.312, 0.0016, 0.044, st('#d5d9dc'), 1.3, 0.013, 0.281); box(0.1, 0.006, 0.02, wall, 1.3, 0.0146, 0.287); box(0.094, 0.0035, 0.0012, glass, 1.3, 0.0158, 0.2768);
  for (let i = 0; i < 3; i++) { box(0.003, 0.0035, 0.022, wall, 1.196 + i * 0.105, 0.0045, 0.2545); box(0.0045, 0.0042, 0.005, dark, 1.196 + i * 0.105, 0.0042, 0.242); }
  // Turm
  mesh(new T.CylinderGeometry(0.003, 0.0042, 0.034, 16), wall, RWY, [1.075, Y0 + 0.017, 0.285]); mesh(new T.CylinderGeometry(0.0072, 0.0052, 0.0052, 12), glass, RWY, [1.075, Y0 + 0.0366, 0.285]); mesh(new T.CylinderGeometry(0.0076, 0.0076, 0.0012, 12), wall, RWY, [1.075, Y0 + 0.0398, 0.285]); mesh(new T.CylinderGeometry(0.0003, 0.0003, 0.01, 5), dark, RWY, [1.075, Y0 + 0.045, 0.285]); box(0.03, 0.007, 0.018, wall, 1.075, 0, 0.292);
  // Hallen mit Bogendach und Tor
  for (const [u, r] of [[1.99, 0.03], [2.07, 0.03], [2.15, 0.03], [2.24, 0.019]]) { const hg = new T.CylinderGeometry(r, r, 0.055, 20, 1, false, 0, Math.PI); hg.rotateX(Math.PI / 2); hg.rotateZ(Math.PI / 2); hg.scale(1, 0.62, 1); mesh(hg, st('#a9b1b8', { metalness: 0.25, roughness: 0.55 }), RWY, [u, Y0, 0.292]); box(r * 1.5, r * 0.42, 0.001, dark, u, 0, 0.2638); }
  // Feuerwehr, Fracht, Tanklager
  box(0.05, 0.008, 0.02, st('#a34a3e'), 0.9, 0, 0.2); box(0.09, 0.012, 0.035, wall, 1.58, 0, 0.283); box(0.09, 0.0012, 0.037, roof, 1.58, 0.012, 0.283); for (let i = 0; i < 4; i++) mesh(new T.CylinderGeometry(0.0065, 0.0065, 0.009, 18), st('#d0d3d5'), RWY, [1.72 + (i % 2) * 0.018, Y0 + 0.0045, 0.29 + (i >> 1) * 0.018]);
  // Parkplatz mit Autos
  { const pl = new T.PlaneGeometry(0.24, 0.05); pl.rotateX(-Math.PI / 2); mesh(pl, st('#6c7074'), RWY, [1.3, Y0 + 0.0006, 0.338]);
    const R = rnd(3), cars = []; for (let r = 0; r < 6; r++) for (let i = 0; i < 84; i++) if (R() < 0.72) cars.push([1.185 + i * 0.0028, 0.318 + r * 0.0082, R()]);
    const im = new T.InstancedMesh(new T.BoxGeometry(0.0018, 0.0015, 0.0043), st('#ffffff', { roughness: 0.5, envMapIntensity: 0.4 }), cars.length), m4 = new T.Matrix4(), c = new T.Color(), cc = ['#c9ccd0', '#2c3036', '#7b828a', '#3f5573', '#8d2f2b', '#e3e5e7']; cars.forEach((q, i) => { m4.makeTranslation(q[0], Y0 + 0.0014, q[1]); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(cc[(q[2] * 6) | 0])); }); im.raycast = () => {}; RWY.add(im); }
  // Abgestellte Flugzeuge am Vorfeld und Kleinflugzeuge bei den Hallen
  const jet = (() => { const G = [], add = (g, f) => { f(g); G.push(g); }; const r = 0.002;
    const pr = [[0, -0.022], [0.0011, -0.0212], [0.0018, -0.0195], [r, -0.017], [r, 0.009], [0.0014, 0.0165], [0.0004, 0.022]].map(p => new T.Vector2(p[0], p[1])); add(new T.LatheGeometry(pr, 12), g => g.rotateX(Math.PI / 2));
    const fl = (p, t, up) => { const s = new T.Shape(p.map(q => new T.Vector2(q[0], q[1]))), g = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); if (up) g.rotateY(-Math.PI / 2); else g.rotateX(Math.PI / 2); return g; };
    const w = fl([[0, -0.006], [0.0178, 0.0045], [0.0178, 0.0062], [0.006, 0.0022], [0, 0.0022], [-0.006, 0.0022], [-0.0178, 0.0062], [-0.0178, 0.0045]], 0.0003); w.translate(0, -0.0008, 0); G.push(w);
    const h = fl([[0, 0.0145], [0.0062, 0.0185], [0.0062, 0.0198], [0, 0.0188], [-0.0062, 0.0198], [-0.0062, 0.0185]], 0.0002); h.translate(0, 0.001, 0); G.push(h);
    const f = fl([[0.0135, 0.001], [0.0185, 0.0078], [0.0208, 0.0078], [0.0195, 0.001]], 0.0003, true); f.translate(0.00015, 0, 0); G.push(f);
    for (const s of [-1, 1]) add(new T.CylinderGeometry(0.0011, 0.0009, 0.0042, 10), g => { g.rotateX(-Math.PI / 2); g.translate(s * 0.0058, -0.0021, -0.0035); });
    return mergeGeo(G); })();
  const jm = st('#dfe3e7', { roughness: 0.45, envMapIntensity: 0.3, side: T.DoubleSide });
  for (const [u, v, a, k] of [[1.196, 0.226, Math.PI, 1], [1.406, 0.226, Math.PI, 1], [1.56, 0.222, Math.PI, 0.9], [2.0, 0.23, 2.7, 0.28], [2.04, 0.232, 2.9, 0.26], [2.075, 0.229, 3.3, 0.28], [2.11, 0.231, 3.0, 0.25], [2.2, 0.225, 1.8, 0.42]]) { const m = mesh(jet, jm, RWY, [u, Y0 + 0.0037 * k, v], [0, a, 0]); m.scale.setScalar(k); }
  // Windsack
  mesh(new T.CylinderGeometry(0.0004, 0.0004, 0.008, 4), wall, RWY, [0.3, 0.0045, 0.06]); mesh(new T.ConeGeometry(0.0012, 0.005, 8, 1, true), st('#e8641a', { side: T.DoubleSide }), RWY, [0.3025, 0.008, 0.06], [0, 0, Math.PI / 2]);
}
function feuer(RWY, zwei) {
  // Anflugbefeuerung 27: 900 m Mittellinie mit Querbalken; PAPI an beiden Enden; Randfeuer
  const P = [], bar = (u, v) => P.push([u, v]);
  for (let u = 0.03; u <= 0.9; u += 0.03) for (const k of [-1, 0, 1]) bar(-u, k * 0.003);
  for (const u of [0.15, 0.3, 0.45, 0.6, 0.75]) for (let k = -5; k <= 5; k++) bar(-u, k * 0.004);
  const ed = []; for (let u = 0; u <= RWY_LEN; u += 0.06) for (const s of [-1, 1]) ed.push([u, s * 0.024]);
  // Lichter als runde Punkte in fester Bildgrösse: von weitem sichtbar, aus der Nähe nicht klobig
  const RT = (() => { const K = canvasTex(32, 32), q = K.g.createRadialGradient(16, 16, 2, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(0.55, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); K.g.fillStyle = q; K.g.fillRect(0, 0, 32, 32); K.t.needsUpdate = true; return K.t; })();
  const pr = renderer.getPixelRatio(), dots = (L, c, s, y) => { const p = []; for (const q of L) p.push(q[0], q[0] < 0 && !zwei ? hAt(THR.x + dirT(RWY_TRK).x * q[0], THR.z + dirT(RWY_TRK).z * q[0]) - THR_EL + 0.004 : y, q[1]); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: c, size: s * pr, sizeAttenuation: false, map: RT, transparent: true, depthWrite: false })); m.raycast = () => {}; m.renderOrder = 2; RWY.add(m); };
  dots(P, '#fff7d6', 3, 0.002); dots(ed, '#fff4cf', 2.4, 0.0015); dots([...Array(9)].map((_, i) => [0, (i - 4) * 0.0055]), '#38d07a', 3, 0.0012); dots([...Array(9)].map((_, i) => [RWY_LEN, (i - 4) * 0.0055]), '#38d07a', 3, 0.0012);
  for (const [k0, c] of [[0, '#ff3b3b'], [2, '#ffffff']]) dots([0, 1].flatMap(k => [[0.4, -0.04 - (k + k0) * 0.009], [RWY_LEN - 0.4, 0.04 + (k + k0) * 0.009]]), c, 5, 0.002);
}
belag(RWY, false); gebaeude(); feuer(RWY, false); belag(RWY2, true); feuer(RWY2, true);
// Verbindungsrollwege zwischen den Pisten: zwei Streifen, die mit dem Abstand länger werden
const LINKS = [0.5, 2.42].map(u => {
  const g = group(ENV, [THR.x - u, THR_FT * FTK + 0.0007, 0]), mk = (w, c, ro) => { const q = new T.PlaneGeometry(w, 1); q.rotateX(-Math.PI / 2); q.translate(0, 0, -0.5); const mt = new T.MeshLambertMaterial({ color: c, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 - ro, polygonOffsetUnits: -2 }), cc = new T.Color(c); themeHooks.push(d => mt.color.copy(cc).multiplyScalar(d ? 0.52 : 1)); const m = mesh(q, mt, g); m.renderOrder = 0.8 + ro * 0.05; m.raycast = () => {}; return m; };
  mk(0.038, '#6d705f', 0); mk(0.023, '#5b5f63', 1); mk(0.0011, '#d8b23a', 2); return g;
});
// Abstand und Versatz (km); Versatz > 0: Schwelle 27R liegt näher bei den anfliegenden Flugzeugen
function placeRwy2(sp, stg) {
  RWY2.position.set(THR.x + stg, THR_FT * FTK, THR.z - sp);
  for (const l of LINKS) { l.position.z = -0.158; l.scale.z = Math.max(0.01, sp - 0.313); }
  ZONE.uHof.value.set(1.75 + Math.abs(stg), -sp - 0.27, 0.27); dirty = true;
}
