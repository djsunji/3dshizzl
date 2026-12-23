// Gelände: Mittelland und Alpen, 268 × 389 km, Höhen nicht überhöht; Satellitenbild (Copernicus Sentinel-2) und Höhen aus ../mindesthoehen/.
// Übernommen aus wolkenatlas/src/js/25-gelaende.js.
const HG = (() => {
  const o = window.ALPEN; if (!o) { fail('The terrain could not be loaded. Please reload the page.'); throw new Error('ALPEN'); }
  const s = atob(o.b), n = o.nx, m = o.nz, I = new Int32Array(n * m), H = new Float32Array(n * m); let k = 0;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const c = j * n + i, p = i && j ? I[c - 1] + I[c - n] - I[c - n - 1] : i ? I[c - 1] : j ? I[c - n] : 0; let d = s.charCodeAt(k++); if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256; I[c] = p + d; H[c] = I[c] * o.u; }
  return { H, nx: n, nz: m, x0: o.x0, z0: o.z0, d: o.d };
})();
const ORT = { x: (8.53 - 8.5) * 76.63, z: -(47.48 - 46.5) * 111.2 };                                    // Standort, km im Raster
const terrU = { tB: { value: null }, uOn: { value: 0 }, uSun: { value: SUN }, uFog: skyU.uHazeC, uLow: { value: 0 }, uVis: { value: 190 }, tS: { value: null }, uSh: { value: new T.Vector4(0, 0, 1, 1) }, uAmb: { value: 1 }, uCut: { value: 1e7 } };   // uSh: Verschiebung, Kehrwert der Seitenlänge, Mittelwert des Lichts
new T.TextureLoader().load('../mindesthoehen/alpen-bild.webp', t => { t.anisotropy = 8; terrU.tB.value = t; terrU.uOn.value = 1; $('#load').classList.add('done'); }, undefined, () => fail('The satellite image could not be loaded. Please reload the page.'));
const TDEF = { X0: HG.x0.toFixed(2), Z0: HG.z0.toFixed(2), WX: ((HG.nx - 1) * HG.d).toFixed(2), WZ: ((HG.nz - 1) * HG.d).toFixed(2) };
const UMLAND = `
vec3 bild(vec2 u){ vec3 c = vec3(0.35, 0.42, 0.3); if (uOn > 0.5) c = texture2D(tB, vec2(u.x, 1.0 - u.y)).rgb; return c; }
vec3 umland(vec2 p){ vec2 u = (p - vec2(X0, Z0)) / vec2(WX, WZ); u = abs(mod(u + 1.0, 2.0) - 1.0); vec3 c = vec3(0.35, 0.42, 0.3); if (uOn > 0.5) c = texture2DLodEXT(tB, vec2(u.x, 1.0 - u.y), 6.0).rgb; return pow(max(c, 0.0), vec3(0.72)); }
float schatten(vec3 w){ vec2 q = (w.xz - uSun.xz / max(uSun.y, 0.05) * (w.y - 425.0) + uSh.xy) * uSh.z; float e = max(abs(q.x), abs(q.y)); return mix(texture2D(tS, q + 0.5).r, uSh.w, smoothstep(0.42, 0.5, e)); }
vec3 licht(vec3 c, float s, float sh){ return c * (mix(vec3(0.55, 0.60, 0.68), vec3(0.50, 0.44, 0.44), uLow) * uAmb + mix(vec3(0.62, 0.58, 0.50), vec3(0.62, 0.38, 0.22), uLow) * s * sh); }`;
const TERR = group(scene); TERR.scale.setScalar(1000); TERR.position.set(-ORT.x * 1000, 0, -ORT.z * 1000);
const terrM = new T.ShaderMaterial({ uniforms: terrU, defines: TDEF, extensions: { shaderTextureLOD: true, derivatives: true },
  vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP = position; vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tB, tS; uniform float uOn, uLow, uVis, uAmb, uCut; uniform vec4 uSh; uniform vec3 uSun, uFog; varying vec3 vP; varying vec3 vN; varying vec3 vW;${UMLAND}
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
void main(){ if (vW.z > uCut) discard; float dm = distance(cameraPosition, vW), d = dm / 1000.0; vec3 n = normalize(vN); vec2 u = (vP.xz - vec2(X0, Z0)) / vec2(WX, WZ); vec3 c = pow(max(bild(u), 0.0), vec3(0.72)) * 1.02;
  float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(l), c, 1.1); vec2 e = min(vP.xz - vec2(X0, Z0), vec2(X0, Z0) + vec2(WX, WZ) - vP.xz); float r = smoothstep(2.0, 24.0, min(e.x, e.y)); c = mix(umland(vP.xz), c, r);
  float na = (1.0 - smoothstep(2500.0, 7000.0, dm)) * (1.0 - smoothstep(200.0, 900.0, cameraPosition.y - vW.y));                                  // in der Nähe: Felder und Gras statt des groben Bildes
  if (na > 0.0) { vec2 p = vW.xz, q = mat2(0.94, -0.34, 0.34, 0.94) * p / vec2(330.0, 210.0); vec2 ce = floor(q + vec2(h2(vec2(floor(q.y), 2.0)), 0.0)); float k = h2(ce), px = fwidth(p.x) + fwidth(p.y);
    vec3 f = k < 0.55 ? vec3(0.42, 0.52, 0.27) : k < 0.72 ? vec3(0.48, 0.55, 0.31) : k < 0.86 ? vec3(0.62, 0.57, 0.38) : vec3(0.47, 0.40, 0.31);
    f *= 0.80 + 0.26 * vn(p / 41.0) + 0.20 * mix(0.5, vn(p * 0.55), 1.0 - smoothstep(0.6, 3.0, px)) + 0.24 * (mix(0.5, vn(p * 5.0), 1.0 - smoothstep(0.08, 0.5, px)) - 0.25); c = mix(c, f, na * 0.9); }
  c = licht(c, clamp(dot(n, normalize(uSun)), 0.0, 1.0), schatten(vW)); float f = exp(-pow(d / uVis, 1.35)); gl_FragColor = vec4(mix(uFog, c, f), 1.0); }` });
const BODEN = mesh(new T.CircleGeometry(900, 64), new T.ShaderMaterial({ uniforms: terrU, defines: TDEF, extensions: { shaderTextureLOD: true },
  vertexShader: 'varying vec3 vP; varying vec3 vW; void main(){ vP = (vec4(position.x, 0.0, -position.y, 1.0)).xyz; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tB, tS; uniform float uOn, uLow, uVis, uAmb, uCut; uniform vec4 uSh; uniform vec3 uSun, uFog; varying vec3 vP; varying vec3 vW;${UMLAND}
void main(){ if (vW.z > uCut) discard; float d = distance(cameraPosition, vW) / 1000.0; gl_FragColor = vec4(mix(uFog, licht(umland(vP.xz), 0.6, uSh.w), exp(-pow(d / uVis, 1.35))), 1.0); }` }), TERR, [0, -0.35, 0], [-Math.PI / 2, 0, 0]); BODEN.renderOrder = -5;
let groundY = () => CA.GND;                                                                              // Höhe des gezeichneten Netzes an einer Stelle im Bild
(function netz() {
  const st = COARSE ? 3 : 2, nx = Math.floor((HG.nx - 1) / st) + 1, nz = Math.floor((HG.nz - 1) / st) + 1, P = new Float32Array(nx * nz * 3), N = new Float32Array(nx * nz * 3), I = new Uint32Array((nx - 1) * (nz - 1) * 6), at = (i, j) => HG.H[clamp(j, 0, HG.nz - 1) * HG.nx + clamp(i, 0, HG.nx - 1)];
  const gl = (i, j) => (at(i, j) * 4 + (at(i - 1, j) + at(i + 1, j) + at(i, j - 1) + at(i, j + 1)) * 2 + at(i - 1, j - 1) + at(i + 1, j - 1) + at(i - 1, j + 1) + at(i + 1, j + 1)) / 16000, rand = (i, j) => smooth(Math.min(i, j, HG.nx - 1 - i, HG.nz - 1 - j) * HG.d, 1, 26);
  for (let b = 0, v = 0; b < nz; b++) for (let a = 0; a < nx; a++, v += 3) { const i = a * st, j = b * st; P[v] = HG.x0 + i * HG.d; P[v + 1] = gl(i, j) * rand(i, j); P[v + 2] = HG.z0 + j * HG.d; const p = (gl(i - 1, j) - gl(i + 1, j)) * 1.5, q = (gl(i, j - 1) - gl(i, j + 1)) * 1.5, L = Math.hypot(p, 2 * HG.d, q); N[v] = p / L; N[v + 1] = 2 * HG.d / L; N[v + 2] = q / L; }
  let k = 0; for (let b = 0; b < nz - 1; b++) for (let a = 0; a < nx - 1; a++) { const p = b * nx + a; I[k++] = p; I[k++] = p + nx; I[k++] = p + 1; I[k++] = p + 1; I[k++] = p + nx; I[k++] = p + nx + 1; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(new T.BufferAttribute(I, 1)); const m = mesh(g, terrM, TERR); m.frustumCulled = false;
  const D = st * HG.d; groundY = (x, z) => { const u = clamp((x / 1000 + ORT.x - HG.x0) / D, 0, nx - 1.001), v = clamp((z / 1000 + ORT.z - HG.z0) / D, 0, nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, h = (p, q) => P[(q * nx + p) * 3 + 1]; return 1000 * (a + b < 1 ? h(i, j) + (h(i + 1, j) - h(i, j)) * a + (h(i, j + 1) - h(i, j)) * b : h(i + 1, j + 1) + (h(i, j + 1) - h(i + 1, j + 1)) * (1 - a) + (h(i + 1, j) - h(i + 1, j + 1)) * (1 - b)); };
})();
// Bäume und Hecken um den Standort: gemalte Bilder, die zur Kamera schauen; sie geben dem Himmel einen Massstab
const TREES = (() => {
  const K = canvasTex(1024, 256), g = K.g; let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 4; k++) { const cx = 128 + k * 256, nadel = k === 3; g.fillStyle = '#3b2f24'; g.fillRect(cx - 4, 190, 8, 64);
    for (let i = 0; i < 1500; i++) { let x, y, r; if (nadel) { const u = Math.pow(rn(), 0.7); y = 12 + u * 222; x = cx + (rn() - 0.5) * 2 * u * 62 * (0.75 + 0.25 * Math.sin(u * 40)); r = 2 + rn() * 4; } else { const b = Math.floor(rn() * 7), bx = [0, -44, 42, -26, 30, -58, 58][b], by = [66, 104, 100, 150, 148, 158, 160][b], br = [50, 44, 46, 46, 44, 30, 30][b], a = rn() * TAU, q = Math.sqrt(rn()) * br * (0.8 + 0.25 * Math.sin(a * 5 + k)); x = cx + bx + Math.cos(a) * q; y = by + k * 4 + Math.sin(a) * q * 0.9; r = 2.5 + rn() * 5; }
      const l = 24 + (1 - y / 256) * 24 + (x - cx) * 0.07 + rn() * 12; g.fillStyle = nadel ? `hsl(135 24% ${l * 0.62}%)` : `hsl(${88 + rn() * 18} 32% ${l * 0.82}%)`; g.beginPath(); g.ellipse(x, y, r, r * 0.8, rn() * 3, 0, TAU); g.fill(); } }
  const n = 420, O = new Float32Array(n * 4), A = new Float32Array(n), q = new T.PlaneGeometry(1, 1), geo = new T.InstancedBufferGeometry(); geo.index = q.index; geo.setAttribute('position', q.attributes.position); geo.setAttribute('uv', q.attributes.uv);
  for (let i = 0; i < n; i++) { const grp = Math.floor(i / 7), a0 = (grp * 2.39996) % TAU, r0 = 150 + 1500 * Math.pow((grp % 60) / 60, 1.5), dir = a0 + 1.2, s = (i % 7 - 3) * (9 + 5 * rn()), x = Math.cos(a0) * r0 + Math.cos(dir) * s, z = Math.sin(a0) * r0 + Math.sin(dir) * s, h = Math.abs(z) < 150 && Math.abs(x) < 2100 ? 0.01 : 9 + 9 * rn(); O.set([x, groundY(x, z) + h * 0.47, z, h], i * 4); A[i] = Math.floor(rn() * 4); }
  geo.setAttribute('aO', new T.InstancedBufferAttribute(O, 4)); geo.setAttribute('aK', new T.InstancedBufferAttribute(A, 1)); geo.instanceCount = n;
  const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: Object.assign({ tT: { value: K.t } }, terrU), vertexShader: 'attribute vec4 aO; attribute float aK; varying vec2 vU; varying vec3 vW; void main(){ vec3 d = normalize(vec3(cameraPosition.x - aO.x, 0.0, cameraPosition.z - aO.z)); vec3 r = vec3(d.z, 0.0, -d.x); vec3 p = aO.xyz + (r * position.x + vec3(0.0, position.y, 0.0)) * aO.w; vU = vec2((uv.x + aK) * 0.25, uv.y); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'uniform sampler2D tT, tB, tS; uniform float uOn, uLow, uAmb; uniform vec4 uSh; uniform vec3 uSun, uFog; varying vec2 vU; varying vec3 vW; ' + UMLAND.replace(/X0/g, '0.0').replace(/Z0/g, '0.0').replace(/WX/g, '1.0').replace(/WZ/g, '1.0') + ' void main(){ vec4 c = texture2D(tT, vU); if (c.a < 0.5) discard; gl_FragColor = vec4(licht(c.rgb, 0.55, schatten(vW)), 1.0); }', extensions: { shaderTextureLOD: true } })); m.frustumCulled = false; scene.add(m); return m;
})();
