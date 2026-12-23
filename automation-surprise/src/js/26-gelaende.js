// Echtes Gelände (24-gelaende-daten.js) in natürlicher Höhe: Vogesen vor Strassburg und Kordilleren um das Cauca-Tal. Gleicher Boden-Shader wie
// die Ebene, darüber Wald, Matten und Fels nach Höhe und Steilheit; am Rand läuft das Netz in die Ebene aus.
const GEL = {}, GSET = { vosges: { w0: 330, w1: 460, r0: 1500, r1: 1900 }, cali: { w0: 1150, w1: 1500, r0: 3250, r1: 3650 } };
let gelKey = '';
function gelOf(key) {
  if (GEL[key]) return GEL[key];
  const q = GEL_DATEN[key], bin = atob(q.d), n = bin.length / 2, H = new Float32Array(n); let s = 0;
  for (let i = 0; i < n; i++) { let v = bin.charCodeAt(i * 2) | bin.charCodeAt(i * 2 + 1) << 8; if (v > 32767) v -= 65536; H[i] = s += v; }
  const hts = (x, z) => { const u = clamp((x - q.x0) / q.st, 0, q.nx - 1.001), v = clamp((z - q.z0) / q.st, 0, q.nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, o = j * q.nx + i; return ((H[o] * (1 - a) + H[o + 1] * a) * (1 - c) + (H[o + q.nx] * (1 - a) + H[o + q.nx + 1] * a) * c) / FT; };
  return GEL[key] = { q, H, hts, mesh: null };
}
function gelMesh(key) {
  const G = gelOf(key); if (G.mesh) return G.mesh; const { q, H } = G, pos = new Float32Array(q.nx * q.nz * 3), idx = [], E_ = 14;
  for (let j = 0; j < q.nz; j++) for (let i = 0; i < q.nx; i++) { const o = (j * q.nx + i) * 3, e = smooth(Math.min(i, j, q.nx - 1 - i, q.nz - 1 - j), 0, E_); pos[o] = q.x0 + i * q.st; pos[o + 1] = (H[j * q.nx + i] - q.base) * e - (1 - e) * 25; pos[o + 2] = q.z0 + j * q.st; }
  for (let j = 0; j < q.nz - 1; j++) for (let i = 0; i < q.nx - 1; i++) { const k = j * q.nx + i; idx.push(k, k + q.nx, k + 1, k + 1, k + q.nx, k + q.nx + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const w = GSET[key], U = Object.assign({}, groundU, { uW: { value: new T.Vector4(w.w0 - q.base, w.w1 - q.base, w.r0 - q.base, w.r1 - q.base) } });
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, extensions: { derivatives: true },
    vertexShader: 'varying vec3 vW; varying vec3 vN; varying float vH; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normal; vH = position.y; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 uFog; uniform vec2 uOff; uniform float uDark; uniform float uLight; uniform vec3 uSun; uniform float uVis; uniform vec4 uW; varying vec3 vW; varying vec3 vN; varying float vH;
${NOISE_GLSL}
${FARM_GLSL}
void main(){
  vec2 m = vW.xz + uOff, p = m / 1852.0; gVil = 0.0; float d = length(cameraPosition - vW), px = length(fwidth(p)), pm = px * 1852.0; vec3 n = normalize(vN), ns = normalize(vec3(vN.x * 2.0, vN.y, vN.z * 2.0));
  if (vH < -6.0) discard;
  vec3 c = farm(p, px);
  float st = 1.0 - n.y, no = (fb(m / 900.0) - 0.5) * 260.0;
  float wo = max(smoothstep(uW.x, uW.y, vH + no), smoothstep(0.05, 0.14, st) * smoothstep(20.0, 90.0, vH));
  float gl = smoothstep(0.60, 0.66, fb(m / 620.0 + 9.0)) * (1.0 - smoothstep(0.05, 0.12, st));                  // Lichtungen und Weiden
  vec3 wood = mix(vec3(0.10, 0.19, 0.085), vec3(0.20, 0.30, 0.13), fb(m / 340.0)); wood *= 1.0 + (vn(m / 9.0) - 0.5) * 0.7 * (1.0 - smoothstep(2.0, 9.0, pm)) + (vn(m / 45.0) - 0.5) * 0.35 * (1.0 - smoothstep(12.0, 50.0, pm));
  wood = mix(wood, vec3(0.36, 0.44, 0.20), gl * 0.85); c = mix(c, wood, wo); gVil *= 1.0 - wo;
  float hi = smoothstep(uW.z, uW.w, vH + no); c = mix(c, mix(vec3(0.42, 0.41, 0.25), vec3(0.45, 0.43, 0.39), smoothstep(0.12, 0.3, st)), hi);
  float li = max(0.0, dot(ns, uSun)); c *= (0.30 + 1.05 * li) * uLight;
  c = mix(c, c * vec3(0.16, 0.19, 0.32), uDark); c += vec3(1.0, 0.72, 0.4) * gVil * uDark * 0.25;
  float hz = 1.0 - exp(-pow(d / uVis, 1.35)); gl_FragColor = vec4(mix(c, uFog, clamp(max(hz, rim(m)), 0.0, 1.0)), 1.0);
}` }));
  m.frustumCulled = false; m.renderOrder = -4; m.visible = false; scene.add(m); return G.mesh = m;
}
function useTerrain(key) { gelKey = key || ''; groundU.uWood.value = key === 'cali' ? 0.12 : 1; if (key === 'cali') { const q = GEL_DATEN.cali; groundU.uBox.value.set(q.x0, q.x0 + (q.nx - 1) * q.st, q.z0, q.z0 + (q.nz - 1) * q.st); } else groundU.uBox.value.set(-1e8, 1e8, -1e8, 1e8); if (key) gelMesh(key); for (const k in GEL) if (GEL[k].mesh) GEL[k].mesh.visible = k === key; }
function placeTerrain() { if (gelKey) GEL[gelKey].mesh.position.set(-WPOS.x, -WPOS.y, -WPOS.z); }
const htsOf = id => SC[id].W.gel ? gelOf(SC[id].W.gel).hts : null;
