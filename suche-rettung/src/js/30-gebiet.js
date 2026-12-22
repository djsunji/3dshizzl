// Suchgebiet: Meer, Festland im Westen (Norvik, RCC), gebirgige Insel im Osten (Skarholm). 1 Einheit = 1 km, Höhen nicht überhöht.
// Meer und Gelände tragen dieselbe Suchspur-Textur (abgesuchte Streifen), so liegt sie auch auf dem Berg.
const AREAG = group(scene);
scene.fog = new T.Fog(new T.Color('#c6d6e6'), 60, 300);
themeHooks.push(() => { scene.fog.color.set(TH.fog); if (S.place === 'area') { scene.fog.near = S.night ? 30 : 45; scene.fog.far = 260; } else if (S.place === 'site') { scene.fog.near = 500; scene.fog.far = 9000; } else { scene.fog.near = 9e4; scene.fog.far = 1e5; } });
const PEAK = { x: 51, z: -4 }, ISL = { x: 48, z: -2, a: 12, b: 9 };
const coastX = z => -37 + 5 * (fbm(z * 0.05 + 3, 1.7, 4) - 0.5) * 2 + 2.2 * Math.sin(z * 0.16);
const FLD = [{ p: ROUTE.A, h: 82, n: 'Norvik' }, { p: ROUTE.B, h: 105, n: 'Skarholm' }];
// Höhe (km); unter 0 = Wassertiefe
function hA(x, z) {
  let h = -0.4;
  { const c = coastX(z) - x, r = ridged(x * 0.045 + 9, z * 0.045); h = Math.max(h, c < 0 ? -0.4 * sstep(0, 7, -c) - 0.004 : 0.03 * sstep(0, 1.2, c) + (0.1 + 0.5 * fbm(x * 0.12, z * 0.12, 4)) * sstep(1.5, 14, c) + r * 1.5 * sstep(10, 38, c)); }
  { const dx = (x - ISL.x) / ISL.a, dz = (z - ISL.z) / ISL.b, d = Math.hypot(dx, dz) + 0.32 * (fbm(x * 0.16 + 5, z * 0.16, 4) - 0.5) * 2, c = 1 - d;
    const pk = Math.exp(-((x - PEAK.x) ** 2 / 14 + (z - PEAK.z) ** 2 / 10)), hi = c < 0 ? -0.4 * sstep(0, 0.6, -c) - 0.004 : 0.035 * sstep(0, 0.1, c) + sstep(0.08, 0.6, c) * (0.12 + 0.3 * fbm(x * 0.22, z * 0.22, 4) + 0.3 * ridged(x * 0.11 + 2, z * 0.11)) + pk * (0.45 + 0.42 * ridged(x * 0.16, z * 0.16 + 4)); h = Math.max(h, hi); }
  for (const f of FLD) { const r = Math.hypot(x - f.p.x, z - f.p.z), k = sstep(2.4, 1.1, r); if (k > 0) h = lerp(h, 0.014, k); }
  return h;
}
// Textur der abgesuchten Streifen: Ausschnitt x −36…66, z −25.5…25.5
const SW = (() => { const K = canvasTex(1024, 512); K.t.generateMipmaps = false; K.t.minFilter = T.LinearFilter; K.t.wrapS = K.t.wrapT = T.ClampToEdgeWrapping; return Object.assign(K, { x0: -36, z0: -25.5, w: 102, h: 51 }); })();
const swU = { tSw: { value: SW.t }, uSwR: { value: new T.Vector4(SW.x0, SW.z0, SW.w, SW.h) }, uSwA: { value: 0 } };
const SW_GLSL = 'uniform sampler2D tSw; uniform vec4 uSwR; uniform float uSwA;\nvec4 swath(vec2 p){ vec2 q = (p - uSwR.xy) / uSwR.zw; if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return vec4(0.0); vec4 c = texture2D(tSw, vec2(q.x, 1.0 - q.y)); return vec4(c.rgb, c.a * uSwA); }';
/* ---------- Meer ---------- */
// uS: Meter je Einheit. Wellen aus wanderndem Rauschen in vier Längen, fern ausgeblendet; Himmel spiegelt sich nach Fresnel; Sonnenglanz.
const SEA_T = { value: 0 };
const depthTex = (() => {
  const N = 256, d = new Uint8Array(N * N * 4), x0 = -70, z0 = -70, L = 140;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const h = hA(x0 + (i + 0.5) / N * L, z0 + (j + 0.5) / N * L), k = (j * N + i) * 4; d[k] = Math.round(clamp(1 + h / 0.22, 0, 1) * 255); d[k + 3] = 255; }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
})();
function seaMat(uS, o) {
  const U = Object.assign({ uT: SEA_T, uS: { value: uS }, uSun: { value: SUN }, uTop: skyU.uTop, uHor: skyU.uHor, uDark: skyU.uDark, uFog: { value: scene.fog.color }, uFN: { value: 45 }, uFF: { value: 260 }, tDep: { value: depthTex }, uDep: { value: o.dep ? 1 : 0 } }, swU);
  return new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `precision highp float; varying vec3 vW; uniform float uT; uniform float uS; uniform vec3 uSun; uniform vec3 uTop; uniform vec3 uHor; uniform float uDark; uniform vec3 uFog; uniform float uFN; uniform float uFF; uniform sampler2D tDep; uniform float uDep;
${SW_GLSL}
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 nd(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), du = 6.0 * f * (1.0 - f); float a = h2(i), b = h2(i + vec2(1.0, 0.0)), c = h2(i + vec2(0.0, 1.0)), d = h2(i + vec2(1.0, 1.0)); return vec3(a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y, du * (vec2(b - a, c - a) + (a - b - c + d) * u.yx)); }
void main(){
  vec3 vd = cameraPosition - vW; float D = length(vd), dm = D * uS; vec3 V = vd / D; vec2 p = vW.xz * uS; vec2 g = vec2(0.0); float crest = 0.0;
  float ln[5]; ln[0] = 210.0; ln[1] = 74.0; ln[2] = 25.0; ln[3] = 8.5; ln[4] = 2.7;
  for (int i = 0; i < 5; i++) { float l = ln[i], fa = exp(-dm / (l * 95.0)); if (fa < 0.01) continue; float sp = 1.25 * sqrt(l); vec2 q = vec2(p.x * 1.0 + p.y * 0.18 - uT * sp * 0.5, p.y * 0.62 - p.x * 0.11 + uT * sp * 0.06) / l + float(i) * 13.7; vec3 n = nd(q); g += n.yz * 0.13 * fa; if (i == 2) crest += n.x * fa; if (i == 3) crest += n.x * 0.45 * fa; }
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y)); float nv = max(dot(N, V), 0.02), fr = 0.03 + 0.97 * pow(1.0 - nv, 5.0); fr = min(fr, 0.75);
  vec3 R = reflect(-V, N); vec3 sky = mix(uHor, uTop, pow(clamp(R.y, 0.0, 1.0), 0.6));
  float sh = uDep * texture2D(tDep, (vW.xz + 70.0) / 140.0).r;
  float mac = nd(vec2(p.x * 0.35 + p.y * 0.12, p.y) / 2600.0).x * 0.6 + nd(vec2(p.x * 0.5 - p.y * 0.2, p.y) / 760.0 + 9.0).x * 0.4 * exp(-dm / 60000.0);
  vec3 deep = mix(vec3(0.065, 0.27, 0.43) * (0.82 + 0.4 * mac), vec3(0.12, 0.48, 0.56), sh * sh); deep = mix(deep, vec3(0.36, 0.62, 0.62), smoothstep(0.9, 1.0, sh) * 0.7);
  deep = mix(deep, deep * vec3(0.10, 0.13, 0.22), uDark);
  vec3 c = deep * (0.72 + 0.4 * max(dot(N, uSun), 0.0)); c = mix(c, sky, fr);
  c += vec3(1.0, 0.95, 0.82) * pow(max(dot(R, uSun), 0.0), 140.0) * 0.6 * (1.0 - uDark * 0.75);
  float wc = smoothstep(1.02, 1.2, crest) * exp(-dm / 3200.0); c = mix(c, vec3(0.92, 0.96, 0.98) * (1.0 - uDark * 0.75), wc * 0.65);
  vec4 s = swath(vW.xz); c = mix(c, s.rgb, s.a);
  c = mix(c, uFog, smoothstep(uFN, uFF, D)); gl_FragColor = vec4(c, 1.0);
}` });
}
const seaA = mesh(new T.CircleGeometry(300, 96), seaMat(1000, { dep: 1 }), AREAG, [0, 0, 0], [-Math.PI / 2, 0, 0]);

/* ---------- Land: Farben je Punkt (Strand, Wiese, Wald, Fels, Schnee), feines Rauschen im Shader ---------- */
const landMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0.25 });
function landShader(m, uS, sw) {
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, swU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vWp = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp;\n${SW_GLSL}
float hh2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh2(i), hh2(i + vec2(1.0, 0.0)), f.x), mix(hh2(i + vec2(0.0, 1.0)), hh2(i + vec2(1.0, 1.0)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  { float dm = length(cameraPosition - vWp) * ${uS.toFixed(1)}; vec2 q = vWp.xz * ${uS.toFixed(1)}, q1 = mat2(0.82, 0.57, -0.57, 0.82) * q, q2 = mat2(0.33, 0.94, -0.94, 0.33) * q; float n = 0.0;
    n += (vn2(q / 190.0) - 0.5) * 0.35 * exp(-dm / 60000.0); n += (vn2(q / 47.0) - 0.5) * 0.4 * exp(-dm / 14000.0); n += (vn2(q1 / 11.0) - 0.5) * 0.3 * exp(-dm / 2600.0); n += (vn2(q2 / 4.1) + vn2(q1 / 2.2) - 1.0) * 0.16 * exp(-dm / 420.0); n += (vn2(q2 / 0.55) + vn2(q / 0.21) - 1.0) * 0.16 * exp(-dm / 90.0);
    diffuseColor.rgb *= 1.0 + n; }`)
      .replace('#include <fog_fragment>', (sw ? '{ vec4 s = swath(vWp.xz); gl_FragColor.rgb = mix(gl_FragColor.rgb, s.rgb, s.a); }\n' : '') + '#include <fog_fragment>');
  };
}
landShader(landMat, 1000, true);
themeHooks.push(d => landMat.color.set(d ? '#8a96ad' : '#ffffff'));
const cBeach = new T.Color('#cdbf98'), cGrass = new T.Color('#86a35c'), cWood = new T.Color('#47663c'), cRock = new T.Color('#8b867e'), cSnow = new T.Color('#f1f4f8'), cHeath = new T.Color('#9a9a62');
function landTile(cx, cz, L, B, nx, nz) {
  const g = new T.PlaneGeometry(L, B, nx, nz); g.rotateX(-Math.PI / 2); g.translate(cx, 0, cz);
  const P = g.attributes.position, col = new Float32Array(P.count * 3), c = new T.Color();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), h = hA(x, z), e = 0.12; P.setY(i, h < 0 ? Math.max(h, -0.3) : h + 0.001);
    const sl = h > 0 ? Math.hypot(hA(x + e, z) - h, hA(x, z + e) - h) / e : 0, f = fbm(x * 0.7, z * 0.7, 3);
    c.copy(cBeach).lerp(cGrass, sstep(0.004, 0.03, h)); c.lerp(cWood, sstep(0.44, 0.56, f) * sstep(0.03, 0.09, h) * sstep(0.75, 0.5, h) * 0.95); c.lerp(cHeath, sstep(0.4, 0.62, h + f * 0.1) * 0.8);
    c.lerp(cRock, clamp(sstep(0.42, 0.75, sl) + sstep(0.72, 0.95, h + f * 0.12), 0, 1) * 0.95); c.lerp(cSnow, sstep(0.98, 1.12, h - sl * 0.12 + f * 0.1) * 0.95);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); return mesh(g, landMat, AREAG);
}
landTile(48, -2, 32, 26, coarse ? 200 : 300, coarse ? 160 : 240);
landTile(-70, 0, 82, 150, coarse ? 150 : 230, coarse ? 220 : 340);
for (const s of [-1, 1]) landTile(-85, s * 135, 112, 120, 90, 90);
// Flugplätze: Piste mit Marken, Rollweg, Vorfeld, Halle
const landMk = new T.MeshBasicMaterial({ color: '#f2f2f2' });
function airfield(f, G, k) {
  const g = group(G, [f.p.x, hA(f.p.x, f.p.z) + 0.001, f.p.z]); g.rotation.y = (90 - f.h) * DEG;
  const as = mStd('#4b5058', { roughness: 0.9 }), co = mStd('#a9adb2', { roughness: 0.9, envMapIntensity: 0.2 }), wh = mStd('#d9dde2', { roughness: 0.6 });
  mesh(new T.BoxGeometry(1.3, 0.004, 0.034), as, g, [0, 0.002, 0]); mesh(new T.BoxGeometry(0.8, 0.003, 0.012), as, g, [0, 0.0015, 0.09]); mesh(new T.BoxGeometry(0.012, 0.003, 0.09), as, g, [0.1, 0.0015, 0.045]); mesh(new T.BoxGeometry(0.2, 0.003, 0.07), co, g, [0.12, 0.0016, 0.13]);
  mesh(new T.BoxGeometry(0.05, 0.014, 0.035), wh, g, [0.08, 0.008, 0.185]); mesh(new T.BoxGeometry(0.035, 0.012, 0.03), wh, g, [0.15, 0.007, 0.185]); mesh(new T.CylinderGeometry(0.004, 0.005, 0.03, 10), wh, g, [0.21, 0.016, 0.18]);
  for (let u = -0.56; u <= 0.56; u += 0.05) mesh(new T.BoxGeometry(0.022, 0.0005, 0.0009), landMk, g, [u, 0.0045, 0]);
}
FLD.forEach(f => airfield(f, AREAG));
// Ort mit RCC: Häuser (Instanzen) zwischen Küste und Flugplatz
const RCCP = { x: -45.5, z: -7 };
(function town() {
  const R = rnd(41), n = 260, g = new T.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); const m = new T.InstancedMesh(g, mStd('#ffffff', { roughness: 0.8 }), n * 2), M4 = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(); let k = 0;
  for (const [cx, cz, s] of [[RCCP.x, RCCP.z, 1.5], [ROUTE.B.x + 1.4, ROUTE.B.z + 3, 0.7]]) for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * s, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d * 0.8, h = hA(x, z); if (h < 0.004) continue; q.setFromAxisAngle(V(0, 1, 0), Math.round(R() * 3) * 0.5); M4.compose(V(x, h, z), q, V(0.02 + R() * 0.03, 0.01 + R() * 0.014 * (1.4 - d / s), 0.02 + R() * 0.02)); m.setMatrixAt(k, M4); m.setColorAt(k++, c.set(['#c9b9a6', '#d9d2c6', '#b98a74', '#e6e2da', '#a8b0b8'][(R() * 5) | 0])); }
  m.count = k; m.frustumCulled = false; AREAG.add(m);
})();
const RCCB = group(AREAG, [RCCP.x, hA(RCCP.x, RCCP.z), RCCP.z]); mesh(new T.BoxGeometry(0.16, 0.07, 0.1), mStd('#e9edf2'), RCCB, [0, 0.035, 0]); mesh(new T.BoxGeometry(0.165, 0.012, 0.105), mStd('#1d6fe0'), RCCB, [0, 0.05, 0]); mesh(new T.CylinderGeometry(0.003, 0.005, 0.16, 8), mStd('#e0364b'), RCCB, [0.05, 0.15, 0]);
