// Die Alpen unter dem Flugzeug: 268 × 389 km, Raster 700 m, Höhen nicht überhöht; Satellitenbild (Copernicus Sentinel-2) und Höhen aus ../mindesthoehen/.
// Übernommen aus sinkflug/src/js/25-gelaende.js, vereinfacht zu einem Netz und mit Schnee und Nacht.
const HG = (() => {
  const o = window.ALPEN; if (!o) { fail('The terrain could not be loaded. Please reload the page.'); throw new Error('ALPEN'); }
  const s = atob(o.b), n = o.nx, m = o.nz, I = new Int32Array(n * m), H = new Float32Array(n * m); let k = 0;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const c = j * n + i, p = i && j ? I[c - 1] + I[c - n] - I[c - n - 1] : i ? I[c - 1] : j ? I[c - n] : 0; let d = s.charCodeAt(k++); if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256; I[c] = p + d; H[c] = I[c] * o.u; }
  return { H, nx: n, nz: m, x0: o.x0, z0: o.z0, d: o.d };
})();
function hM(x, z) { const u = clamp((x - HG.x0) / HG.d, 0, HG.nx - 1.001), v = clamp((z - HG.z0) / HG.d, 0, HG.nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * HG.nx + i, H = HG.H; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + HG.nx] * (1 - a) + H[k + HG.nx + 1] * a) * b; }
const terrU = { tB: { value: null }, uOn: { value: 0 }, uSun: { value: SUN }, uFog: skyU.uHazeC, uSnow: { value: 0 }, uDay: { value: 1 }, uLow: { value: 0 }, uVis: { value: 260 } };
new T.TextureLoader().load('../mindesthoehen/alpen-bild.webp', t => { t.anisotropy = 8; terrU.tB.value = t; terrU.uOn.value = 1; $('#load').classList.add('done'); }, undefined, () => fail('The satellite image could not be loaded. Please reload the page.'));
const TDEF = { X0: HG.x0.toFixed(2), Z0: HG.z0.toFixed(2), WX: ((HG.nx - 1) * HG.d).toFixed(2), WZ: ((HG.nz - 1) * HG.d).toFixed(2) };
const UMLAND = `
vec3 bild(vec2 u){ vec3 c = vec3(0.35, 0.42, 0.3); if (uOn > 0.5) c = texture2D(tB, vec2(u.x, 1.0 - u.y)).rgb; return c; }
vec3 umland(vec2 p){ vec2 u = (p - vec2(X0, Z0)) / vec2(WX, WZ); u = abs(mod(u + 1.0, 2.0) - 1.0); vec3 c = vec3(0.35, 0.42, 0.3); if (uOn > 0.5) c = texture2DLodEXT(tB, vec2(u.x, 1.0 - u.y), 6.0).rgb; return pow(max(c, 0.0), vec3(0.72)); }
vec3 licht(vec3 c, float s){ return c * mix(vec3(0.19, 0.24, 0.36), mix(vec3(0.60 + 0.55 * s), vec3(0.62, 0.50, 0.44) + vec3(0.6, 0.36, 0.2) * s, uLow), uDay); }`;
const TERR = group(scene); TERR.scale.setScalar(1000);
const terrM = new T.ShaderMaterial({ uniforms: terrU, defines: TDEF, extensions: { shaderTextureLOD: true, derivatives: true },
  vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP = position; vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tB; uniform float uOn, uSnow, uDay, uLow, uVis; uniform vec3 uSun, uFog; varying vec3 vP; varying vec3 vN; varying vec3 vW;${UMLAND}
void main(){ float d = distance(cameraPosition, vW) / 1000.0; vec3 n = normalize(vN); vec2 u = (vP.xz - vec2(X0, Z0)) / vec2(WX, WZ); vec3 c = pow(max(bild(u), 0.0), vec3(0.72)) * 1.02;
  float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(l), c, 1.05); vec2 e = min(vP.xz - vec2(X0, Z0), vec2(X0, Z0) + vec2(WX, WZ) - vP.xz); float r = smoothstep(2.0, 24.0, min(e.x, e.y)); c = mix(umland(vP.xz), c, r);
  float wa = smoothstep(0.05, 0.12, c.b - c.r) * smoothstep(0.45, 0.3, l); c = mix(c, mix(vec3(0.80, 0.86, 0.94), vec3(0.97, 0.98, 1.0), clamp(l * 1.5, 0.0, 1.0)) * (0.80 + 0.35 * l), uSnow * (1.0 - wa) * 0.93);
  c = licht(c, clamp(dot(n, normalize(uSun)), 0.0, 1.0)); float f = exp(-pow(d / uVis, 1.35)); gl_FragColor = vec4(mix(uFog, c, f), 1.0); }` });
const BODEN = mesh(new T.CircleGeometry(900, 64), new T.ShaderMaterial({ uniforms: terrU, defines: TDEF, extensions: { shaderTextureLOD: true },
  vertexShader: 'varying vec3 vP; varying vec3 vW; void main(){ vP = (vec4(position.x, 0.0, -position.y, 1.0)).xyz; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tB; uniform float uOn, uSnow, uDay, uLow, uVis; uniform vec3 uFog; varying vec3 vP; varying vec3 vW;${UMLAND}
void main(){ float d = distance(cameraPosition, vW) / 1000.0; vec3 c = mix(umland(vP.xz), vec3(0.88, 0.91, 0.96), uSnow * 0.85); gl_FragColor = vec4(mix(uFog, licht(c, 0.6), exp(-pow(d / uVis, 1.35))), 1.0); }` }), TERR, [0, -0.35, 0], [-Math.PI / 2, 0, 0]); BODEN.renderOrder = -5;
(function netz() {
  const st = COARSE ? 3 : 2, nx = Math.floor((HG.nx - 1) / st) + 1, nz = Math.floor((HG.nz - 1) / st) + 1, P = new Float32Array(nx * nz * 3), N = new Float32Array(nx * nz * 3), I = new Uint32Array((nx - 1) * (nz - 1) * 6), at = (i, j) => HG.H[clamp(j, 0, HG.nz - 1) * HG.nx + clamp(i, 0, HG.nx - 1)];
  const gl = (i, j) => (at(i, j) * 4 + (at(i - 1, j) + at(i + 1, j) + at(i, j - 1) + at(i, j + 1)) * 2 + at(i - 1, j - 1) + at(i + 1, j - 1) + at(i - 1, j + 1) + at(i + 1, j + 1)) / 16000, rand = (i, j) => smooth(Math.min(i, j, HG.nx - 1 - i, HG.nz - 1 - j) * HG.d, 1, 26);
  for (let b = 0, v = 0; b < nz; b++) for (let a = 0; a < nx; a++, v += 3) { const i = a * st, j = b * st; P[v] = HG.x0 + i * HG.d; P[v + 1] = gl(i, j) * rand(i, j); P[v + 2] = HG.z0 + j * HG.d; const p = (gl(i - 1, j) - gl(i + 1, j)) * 1.5, q = (gl(i, j - 1) - gl(i, j + 1)) * 1.5, L = Math.hypot(p, 2 * HG.d, q); N[v] = p / L; N[v + 1] = 2 * HG.d / L; N[v + 2] = q / L; }
  let k = 0; for (let b = 0; b < nz - 1; b++) for (let a = 0; a < nx - 1; a++) { const p = b * nx + a; I[k++] = p; I[k++] = p + nx; I[k++] = p + 1; I[k++] = p + 1; I[k++] = p + nx; I[k++] = p + nx + 1; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(new T.BufferAttribute(I, 1)); const m = mesh(g, terrM, TERR); m.frustumCulled = false;
})();
// Lage: Punkt (km im Raster) unter dem Ursprung und Flughöhe; das Gelände gleitet beim Fliegen nach hinten
const GEO = { x: 10, z: -12, alt: 10668 };
function placeTerr(off) { TERR.position.set(-GEO.x * 1000 - off, -GEO.alt, -GEO.z * 1000); }
const standY = (x, z) => { let m = -1e9; for (const a of [-900, 0, 900]) for (const b of [-900, 0, 900]) m = Math.max(m, groundY(x + a, z + b)); return m + 25; };       // Auge am Boden: über dem gröberen Netz, sonst liegt die Kamera unter dem Hang
const groundY = (x, z) => hM((x - TERR.position.x) / 1000, (z - TERR.position.z) / 1000) - GEO.alt;       // Geländehöhe im Bild
