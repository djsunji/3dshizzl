// Welt: das östliche Mittelmeer um Zypern mit echten Höhen (natürliche Höhe, nicht überhöht), Meer, Störgebiet im Shader, Volumenwolken
// und der Flughafen Larnaca. Das Flugzeug bleibt im Ursprung, die Welt bewegt sich darunter weg (WPOS = Ort des Flugzeugs in Metern).
const WPOS = V(0, 10668, 0);
const NOISE_GLSL = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.9375; }`;
const RG_N = 160, ext = HOEHEN.gross, EXW = (ext.nx - 1) * ext.st, EXH = (ext.nz - 1) * ext.st;
const fTex = (d, w, h) => { const t = new T.DataTexture(d, w, h, T.RedFormat, T.FloatType); t.magFilter = t.minFilter = T.NearestFilter; t.needsUpdate = true; return t; };
const WU = { uFog: { value: new T.Color() }, uOff: { value: new T.Vector2() }, uDark: { value: 0 }, uSun: { value: SUN }, uVis: { value: 120000 }, uBox: { value: new T.Vector4(ext.x0, ext.x0 + EXW, ext.z0, ext.z0 + EXH) },
  tH: { value: fTex(HF.gross.H, ext.nx, ext.nz) }, uHn: { value: new T.Vector2(ext.nx, ext.nz) }, tR: { value: null }, uRn: { value: new T.Vector2(RG_N, 1) }, uTx: { value: new T.Vector3(0, 0, 1) }, uAlt: { value: 10668 }, uJ: { value: 0 }, uJc: { value: new T.Color(COL.bad) }, uNah: { value: new T.Vector4(HOEHEN.nah.x0, HOEHEN.nah.x0 + (HOEHEN.nah.nx - 1) * HOEHEN.nah.st, HOEHEN.nah.z0, HOEHEN.nah.z0 + (HOEHEN.nah.nz - 1) * HOEHEN.nah.st) } };
const COMMON = `uniform vec3 uFog, uSun, uTx, uJc; uniform vec2 uOff, uHn, uRn; uniform float uDark, uVis, uAlt, uJ; uniform vec4 uBox, uNah; uniform sampler2D tH, tR; varying vec3 vW;
${NOISE_GLSL}
float samp(sampler2D t, vec2 n, vec2 m){ vec2 q = clamp((m - uBox.xz) / (uBox.yw - uBox.xz), 0.0, 1.0) * (n - 1.0), i = floor(q), f = q - i; vec2 e = 1.0 / n; vec2 o = (i + 0.5) * e;
  return mix(mix(texture2D(t, o).r, texture2D(t, o + vec2(e.x, 0.0)).r, f.x), mix(texture2D(t, o + vec2(0.0, e.y)).r, texture2D(t, o + e).r, f.x), f.y); }
float rim(vec2 m){ vec2 a = min(m - uBox.xz, uBox.yw - m); return 1.0 - smoothstep(0.0, 130000.0, min(a.x, a.y)); }
// Gebiet, in dem ein Flugzeug auf der gewählten Höhe den Sender empfängt (Sichtlinie über echtem Gelände und Leistung)
vec3 jam(vec3 c, vec2 m){ if (uJ < 0.01) return c; float d = length(m - uTx.xy), pm = max(fwidth(m.x) + fwidth(m.y), 1.0); float s = uTx.z < 25000.0 ? 1.0 : smoothstep(-60.0, 60.0, uAlt - samp(tR, uRn, m));
  float q = uTx.z - d, a = s * smoothstep(-pm, pm, q), e = s * (1.0 - smoothstep(pm * 0.8, pm * 2.0, abs(q)));
  a *= 0.30 + 0.10 * (1.0 - d / uTx.z); return mix(c, uJc, clamp((a + e * 0.75) * uJ, 0.0, 0.92)); }
vec3 fin(vec3 c, vec2 m, float d){ float hz = 1.0 - exp(-pow(d / uVis, 1.35)); return mix(c, uFog, clamp(max(hz, rim(m)), 0.0, 1.0)); }`;
const VS = 'varying vec3 vW; varying vec3 vN; varying float vH; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normal; vH = position.y; gl_Position = projectionMatrix * viewMatrix * w; }';
// Netz: unter dem Flugzeug feine Dreiecke, nach aussen gröbere
function seaGeo() {
  const v = [0]; let x = 0, st = 60; while (x < 1.6e6) { x += st; if (x > 600) st *= 1.35; v.push(x, -x); }
  const a = v.sort((p, q) => p - q), n = a.length, pos = new Float32Array(n * n * 3), idx = [];
  a.forEach((z, j) => a.forEach((u, i) => { const o = (j * n + i) * 3; pos[o] = u; pos[o + 2] = z; }));
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const k = j * n + i; idx.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const sea = new T.Mesh(seaGeo(), new T.ShaderMaterial({ uniforms: WU, depthWrite: false, extensions: { derivatives: true }, vertexShader: VS, fragmentShader: `${COMMON}
void main(){
  vec2 m = vW.xz + uOff; float d = length(cameraPosition - vW), pm = max(fwidth(m.x) + fwidth(m.y), 0.05), h = samp(tH, uHn, m);
  vec3 c = mix(vec3(0.055, 0.22, 0.36), vec3(0.035, 0.145, 0.27), smoothstep(200.0, 2200.0, -h)); c = mix(vec3(0.13, 0.42, 0.47), c, smoothstep(0.0, 260.0, -h));
  c *= 0.93 + 0.14 * fb(m / 21000.0);
  float w = (vn(m / 9.0 + vn(m / 31.0) * 3.0) - 0.5) * (1.0 - smoothstep(2.0, 12.0, pm)) + (vn(m / 60.0) - 0.5) * 0.6 * (1.0 - smoothstep(12.0, 60.0, pm)); c *= 1.0 + w * 0.32;
  vec3 v = normalize(cameraPosition - vW), n = normalize(vec3(w * 0.16 + (vn(m / 1500.0) - 0.5) * 0.05, 1.0, (vn(m / 1300.0 + 7.0) - 0.5) * 0.05 - w * 0.16)), r = reflect(-v, n);
  float fr = pow(1.0 - max(v.y, 0.0), 4.0); c = mix(c, uFog * 0.92, fr * 0.55); c += vec3(1.0, 0.93, 0.8) * pow(max(dot(r, uSun), 0.0), 90.0) * 0.4 * (1.0 - uDark);
  c = mix(c, c * vec3(0.22, 0.26, 0.4), uDark); gl_FragColor = vec4(fin(jam(c, m), m, d), 1.0);
}` }));
sea.frustumCulled = false; sea.renderOrder = -5; scene.add(sea);
// Land: Küstenebene mit Feldern, Buschland, Kiefernwald in den Bergen, heller Fels, im Winter Schnee auf Taurus und Libanon
function landMesh(k) {
  const { q, H } = HF[k], pos = new Float32Array(q.nx * q.nz * 3), idx = [], land = (a, b, c, d) => H[a] > 0 || H[b] > 0 || H[c] > 0 || H[d] > 0;
  for (let j = 0; j < q.nz; j++) for (let i = 0; i < q.nx; i++) { const o = j * q.nx + i; pos[o * 3] = q.x0 + i * q.st; pos[o * 3 + 1] = Math.max(-25, H[o]); pos[o * 3 + 2] = q.z0 + j * q.st; }
  for (let j = 0; j < q.nz - 1; j++) for (let i = 0; i < q.nx - 1; i++) { const a = j * q.nx + i, b = a + q.nx; if (land(a, b, a + 1, b + 1)) idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: WU, defines: k === 'gross' ? { GROSS: 1 } : {}, extensions: { derivatives: true }, vertexShader: VS, fragmentShader: `${COMMON}
varying vec3 vN; varying float vH;
float lin(float d, float w, float pm){ return clamp((w - d) / pm + 0.5, 0.0, 1.0) * min(1.0, 2.0 * w / pm); }
void main(){
  vec2 m = vW.xz + uOff; float d = length(cameraPosition - vW), pm = max(fwidth(m.x) + fwidth(m.y), 0.05);
#ifdef GROSS
  if (m.x > uNah.x + 60.0 && m.x < uNah.y - 60.0 && m.y > uNah.z + 60.0 && m.y < uNah.w - 60.0) discard;
#endif
  if (vH < 1.2 + (vn(m / 330.0) - 0.5) * 2.0) discard;
  vec3 n = normalize(vN), ns = normalize(vec3(n.x * 2.6, n.y, n.z * 2.6)); float st = 1.0 - n.y, no = fb(m / 5200.0), n2 = fb(m / 700.0);
  // Felder in Streifen, aus der Ferne gemittelt
  vec2 r = mat2(0.93, 0.36, -0.36, 0.93) * m, bs = vec2(310.0, 190.0), bc = floor(r / bs), bf = fract(r / bs); float k1 = h21(bc + 1.7), ed = min(min(bf.x, 1.0 - bf.x) * bs.x, min(bf.y, 1.0 - bf.y) * bs.y);
  vec3 fld = k1 < 0.3 ? vec3(0.45, 0.47, 0.24) : k1 < 0.55 ? vec3(0.60, 0.53, 0.35) : k1 < 0.8 ? vec3(0.52, 0.42, 0.29) : vec3(0.33, 0.40, 0.20); fld *= 0.92 + 0.16 * vn(m / 25.0); fld = mix(fld, vec3(0.30, 0.31, 0.19), lin(ed, 3.0, pm) * 0.7);
  fld = mix(fld, vec3(0.49, 0.47, 0.29), smoothstep(60.0, 260.0, pm));
  vec3 scr = mix(vec3(0.38, 0.38, 0.23), vec3(0.50, 0.45, 0.31), n2), pine = mix(vec3(0.15, 0.22, 0.12), vec3(0.24, 0.30, 0.16), n2), rock = mix(vec3(0.56, 0.51, 0.43), vec3(0.68, 0.64, 0.56), n2);
  float hh = vH + (no - 0.5) * 420.0; vec3 c = mix(fld, scr, smoothstep(0.004, 0.03, st + (no - 0.5) * 0.03 + smoothstep(150.0, 600.0, vH) * 0.03));
  c = mix(c, pine, smoothstep(420.0, 900.0, hh) * (1.0 - smoothstep(1500.0, 2000.0, hh)) * smoothstep(0.35, 0.62, no + st * 2.0)); c = mix(c, rock, smoothstep(1500.0, 2100.0, hh)); c = mix(c, vec3(0.93, 0.95, 0.98), smoothstep(2050.0, 2500.0, hh + n2 * 200.0));
  c = mix(c, vec3(0.80, 0.74, 0.58), (1.0 - smoothstep(1.2, 5.0, vH)) * 0.6);
  // Wüste: Sinai, Negev, Syrien, Jordanien; das Nildelta bleibt grün
  float ar = max(smoothstep(330.0e3, 400.0e3, m.y + (no - 0.5) * 60.0e3), smoothstep(330.0e3, 460.0e3, m.x + m.y * 0.35 + (no - 0.5) * 60.0e3)) * smoothstep(0.75, 1.15, length((m - vec2(-135.0e3, 480.0e3)) / vec2(120.0e3, 100.0e3)));
  c = mix(c, mix(vec3(0.70, 0.60, 0.43), vec3(0.62, 0.51, 0.36), n2), ar * 0.85 * (1.0 - smoothstep(1700.0, 2100.0, hh)));
  // Ortschaften an der Küste
  float tw = smoothstep(0.66, 0.72, fb(m / 3600.0 + 4.0)) * (1.0 - smoothstep(60.0, 260.0, vH)); vec2 hc = floor(r / 28.0); vec3 tc = mix(vec3(0.72, 0.68, 0.62), h21(hc) < 0.35 ? vec3(0.46, 0.46, 0.45) : h21(hc) < 0.7 ? vec3(0.86, 0.83, 0.78) : vec3(0.66, 0.44, 0.33), 1.0 - smoothstep(6.0, 22.0, pm)); c = mix(c, tc, tw * 0.75);
  // Flughafen: Gras und Erde um die Piste
  vec2 ap = vec2(dot(m - vec2(${T22.x.toFixed(1)}, ${T22.z.toFixed(1)}), vec2(${Math.cos((RWYH - 90) * RD).toFixed(5)}, ${Math.sin((RWYH - 90) * RD).toFixed(5)})), dot(m - vec2(${T22.x.toFixed(1)}, ${T22.z.toFixed(1)}), vec2(${(-Math.sin((RWYH - 90) * RD)).toFixed(5)}, ${Math.cos((RWYH - 90) * RD).toFixed(5)})));
  float inA = smoothstep(-340.0, -300.0, ap.x) * (1.0 - smoothstep(${(RWYL + 300).toFixed(0)}.0, ${(RWYL + 340).toFixed(0)}.0, ap.x)) * smoothstep(-300.0, -260.0, ap.y) * (1.0 - smoothstep(640.0, 700.0, ap.y)); c = mix(c, vec3(0.50, 0.48, 0.31) * (0.9 + 0.2 * vn(m / 9.0)), inA);
  c *= (0.42 + 0.78 * max(0.0, dot(ns, uSun))) * 0.96; c = mix(c, c * vec3(0.16, 0.19, 0.32), uDark); c += vec3(1.0, 0.72, 0.4) * tw * uDark * (0.25 + 0.5 * step(0.6, vn(m / 30.0)) * (1.0 - smoothstep(20.0, 90.0, pm)));
  gl_FragColor = vec4(fin(jam(c, m), m, d), 1.0);
}` }));
  m.frustumCulled = false; m.renderOrder = -4; scene.add(m); return m;
}
const LAND = ['gross', 'nah'].map(landMesh);
// Reichweite für einen Sender vorbereiten
const RGC = {};
function useTx(key, tx, w, altM, on, col) {
  if (!RGC[key]) { const r = reachGrid(tx, RG_N); RGC[key] = { t: fTex(r.d, r.n, r.nz), nz: r.nz }; } const q = RGC[key]; WU.tR.value = q.t; WU.uRn.value.set(RG_N, q.nz); WU.uTx.value.set(tx.x, tx.z, jamRange(w)); WU.uAlt.value = altM; WU.uJ.value = on; WU.uJc.value.set(col);
}

/* ---------- Volumenwolken (gemeinsam/volumenwolken.js): fünf Formen, Kopien in einem Kasten von 44 km um das Flugzeug ---------- */
const CU = (() => {
  let sd = 77; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, BOX = 44000, BASE = 1050, list = [];
  const phoneC = matchMedia('(pointer: coarse)').matches, U = { uOp: { value: 0.96 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } }, forms = [];
  for (let f = 0; f < 5; f++) {
    const s = 520 + R() * 480, L = [], n = Math.round(9 + s / 90);
    for (let k = 0; k < n; k++) { const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.6 * u) * Math.sqrt(R()) * 1.05, r = s * (0.44 - 0.18 * u) * (0.8 + 0.4 * R()); L.push([Math.cos(a) * d * 1.4, r * 0.35 + s * 0.6 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, clamp(0.15 + 0.8 * Math.pow(u, 0.7) - 0.15 * d / s, 0.05, 1), 0]); }
    const v = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: phoneC ? 40 : 64, res: 48, density: 0.05 }); if (!v) break; v.mesh.raycast = () => {}; forms.push({ v, s });
  }
  if (forms.length < 5) return { show() {} };
  for (let i = 0; i < (phoneC ? 12 : 20); i++) { const f = forms[i % 5], m = f.v.mesh.clone(); m.onBeforeRender = () => {}; m.material.side = T.FrontSide; m.renderOrder = 1; scene.add(m); list.push({ m, x: (R() - 0.5) * BOX, z: (R() - 0.5) * BOX, y: BASE + R() * 200 }); }
  const wr = v => ((v + BOX / 2) % BOX + BOX) % BOX - BOX / 2; themeHooks.push(d => { U.uDark.value = d ? 1 : 0; });
  return { list, show(v) { list.forEach(c => { c.m.visible = v; if (v) c.m.position.set(wr(c.x - WPOS.x), c.y - WPOS.y, wr(c.z - WPOS.z)); }); } };
})();

/* ---------- Larnaca: Piste 22 (45 m breit), Rollweg, Vorfeld, Gebäude, Randfeuer, PAPI. Pisten- und Rollweglage echt, Gebäude vereinfacht ---------- */
const APT = group(scene);
const RWY_TEX = (() => {
  const c = canvasTex(256, 4096), g = c.g, W = 256, H = 4096, mpp = RWYL / H, Y = m => H - m / mpp;
  g.fillStyle = '#3f4247'; g.fillRect(0, 0, W, H); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? 255 : 0},${Math.random() < 0.5 ? 255 : 0},255,0.03)`; g.fillRect(Math.random() * W, Math.random() * H, 3, 8); }
  g.fillStyle = 'rgba(20,20,22,.4)'; for (const m of [420, RWYL - 420]) g.fillRect(W / 2 - 34, Y(m + 330), 68, 600 / mpp);
  g.fillStyle = '#f4f4f0'; g.fillRect(4, 0, 5, H); g.fillRect(W - 9, 0, 5, H);
  for (let i = 0; i < 12; i++) { const x = 16 + i * 19 + (i >= 6 ? 6 : 0); g.fillRect(x, Y(36), 10, 30 / mpp); g.fillRect(x, Y(RWYL - 6), 10, 30 / mpp); }
  const num = (t, m, r) => { g.save(); g.translate(W / 2, Y(m)); if (r) g.rotate(Math.PI); g.scale(1, 3.2); g.font = '700 78px "Barlow Condensed", Arial Narrow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(t, 0, 0); g.restore(); }; num('22', 70); num('04', RWYL - 70, 1);
  for (let m = 130; m < RWYL - 130; m += 50) g.fillRect(W / 2 - 2, Y(m + 30), 4, 30 / mpp);
  for (const e of [m => m, m => RWYL - m]) for (const sd of [-1, 1]) { g.fillRect(W / 2 + sd * 46 - (sd < 0 ? 22 : 0), Math.min(Y(e(400)), Y(e(455))), 22, 55 / mpp); for (const m of [150, 300, 600, 750]) for (let j = 0; j < (m < 500 ? 3 : 1); j++) g.fillRect(W / 2 + sd * (30 + j * 12) - (sd < 0 ? 6 : 0), Math.min(Y(e(m)), Y(e(m + 22))), 6, 22 / mpp); }
  c.t.anisotropy = 16; c.t.encoding = T.sRGBEncoding; return c.t;
})();
const flatM = (c, o) => mStd(c, Object.assign({ roughness: 0.95, metalness: 0, envMapIntensity: 0.25, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }, o));
(() => {
  const L = RWYL, rw = mesh(new T.PlaneGeometry(45, L), flatM('#ffffff', { map: RWY_TEX }), APT); rw.geometry.rotateX(-Math.PI / 2); rw.geometry.rotateY(-Math.PI / 2); rw.position.set(L / 2, 0.05, 0); rw.renderOrder = -2;
  const asph = flatM('#4a4f57'), conc = flatM('#6f7271'), flat = (w, d, m, x, z, o) => { const q = mesh(new T.PlaneGeometry(w, d), m, APT, [x, 0.03, z], [-Math.PI / 2, 0, 0]); q.renderOrder = o || -3; return q; };
  flat(L + 120, 62, flatM('#6a6a55'), L / 2, 0, -3.5); flat(L, 23, asph, L / 2, 190); for (const x of [12, 760, 1500, 2300, L - 12]) flat(23, 170, asph, x, 105); flat(1000, 190, conc, 1500, 300); const ln = flatM('#c9a21c'); flat(960, 0.5, ln, 1500, 235, -2.5); for (let x = 1060; x <= 1940; x += 55) flat(0.5, 130, ln, x, 300, -2.5);
  const wall = mStd('#e3e1da', { roughness: 0.6 }), roof = mStd('#a3a8ae', { roughness: 0.7 }), glass = mStd('#2b3d55', { roughness: 0.15, metalness: 0.4 }), box = (w, h, d, m, x, z, y) => mesh(new T.BoxGeometry(w, h, d), m, APT, [x, (y || 0) + h / 2, z]);
  box(460, 17, 62, wall, 1560, 445); box(466, 1.4, 70, roof, 1560, 445, 17); box(462, 6, 63, glass, 1560, 445, 6); box(9, 38, 9, wall, 1980, 440); box(15, 6, 15, glass, 1980, 440, 38); box(16, 1, 16, roof, 1980, 440, 44); for (const x of [2240, 2370]) { box(100, 20, 66, mStd('#c9ced5', { roughness: 0.7 }), x, 400); box(102, 1.4, 68, roof, x, 400, 20); }
  const P = [], C3 = [], add = (x, z, r, g, b) => { P.push(x, 0.6, z); C3.push(r, g, b); };
  for (let x = 0; x <= L; x += 60) for (const z of [-24, 24]) add(x, z, 1, 0.95, 0.8); for (let z = -24; z <= 24; z += 3) { add(0, z, 0.15, 1, 0.35); add(L, z, 1, 0.12, 0.1); } for (let x = -420; x < 0; x += 30) for (let j = -2; j <= 2; j++) add(x, j * 1.1, 1, 1, 0.92); for (let i = 0; i < 4; i++) add(400, -39 - i * 9, 1, i < 2 ? 1 : 0.1, i < 2 ? 0.95 : 0.08);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C3, 3)); const l = new T.Points(g, new T.PointsMaterial({ size: 3.2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false })); l.frustumCulled = false; APT.add(l);
})();
APT.rotation.y = -(RWYH - 90) * DEG;
themeHooks.push(d => { WU.uFog.value.set(TH.hor); WU.uDark.value = d ? 1 : 0; });
function placeWorld(vis, clouds, near) {
  sea.position.set(0, -WPOS.y, 0); LAND.forEach(m => m.position.set(-WPOS.x, -WPOS.y, -WPOS.z)); WU.uOff.value.set(WPOS.x, WPOS.z); WU.uVis.value = vis;
  APT.visible = near; APT.position.set(T22.x - WPOS.x, 3 - WPOS.y, T22.z - WPOS.z); CU.show(clouds); skyU.uHigh.value = clamp(WPOS.y / 9000, 0.05, 0.6);
}
