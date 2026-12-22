/* Robinson R44, Teil 06: Kopie von gemeinsam/volumenwolken.js ohne module.exports */
/* ---------- Volumenwolken: Ballen-Liste → 3D-Dichtefeld → Raymarching (Dejan 16.12.2026: nie mehr Wolken aus Kugeln) ----------
   Gemeinsame Vorlage: in ein Modell kopieren (js/NN-volumenwolken.js, ohne die letzte Zeile module.exports), dann
     const W = makeVolumenWolke(T, liste, { sun: V(…), uniforms: {…} });   // null ohne WebGL2 → alte Darstellung behalten
     scene.add(W.mesh);
   liste: [[x, y, z, rx, ry, rz, licht 0..1, auftritt 0..1], …] wie bisher für die Ballen (Mittelpunkt und Halbachsen).
   Die Ballen werden nicht gezeichnet: sie werden in ein Gitter (bis 96 Zellen je Achse) eingetragen, das ergibt die
   Grobform. Beim Zeichnen läuft ein Strahl durch den Kasten, die Form wird von 3D-Rauschen (Perlin-Worley) angefressen
   (quellende Ränder statt Kugeln), Licht nach Beer-Lambert zur Sonne, unten grau, oben hell.
   Uniforms, die von aussen gesetzt werden dürfen (gleiche Namen wie bei den alten Ballen-Shadern):
     uOp (Deckkraft), uProg (0..1: Ballen mit auftritt < uProg sind da: die Wolke wächst), uDark (Nachtfarben),
     uFlash (Blitz von innen), uTint (Farbe), uSun (Richtung zur Sonne), uT (Zeit, s).
   Wer schon Uniform-Objekte hat, gibt sie in o.uniforms mit: dieselben Objekte werden übernommen.
   o.density (Auslöschung je Bildeinheit bei voller Dichte, Standard 9 / Grösse des kleinsten Ballens),
   o.noise (Rauschfrequenz je Einheit), o.steps, o.logdepth (true: Chunks für logarithmicDepthBuffer),
   o.colorChunks (true: Tonemapping und Farbraum wie bei Standardmaterialien). Läuft mit three r147 (WebGL2). */
function makeVolumenWolke(T, list, o) {
  o = o || {};
  const D3 = T.Data3DTexture || T.DataTexture3D;
  if (!D3 || !list || !list.length) return null;
  if (o.renderer && o.renderer.capabilities && !o.renderer.capabilities.isWebGL2) return null;
  // ---- Rauschen: 48³, kachelbar, Worley (quellend) gemischt mit Wertrauschen, einmal für alle Wolken ----
  if (!makeVolumenWolke.noise) {
    const N = 48, raw = new Float32Array(N * N * N), data = new Uint8Array(N * N * N);
    let s = 4242; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const grids = [3, 6, 12].map(c => { const a = new Float32Array(c * c * c * 3); for (let i = 0; i < a.length; i++) a[i] = R(); return { c, a }; });
    const worley = (x, y, z, g) => {
      const c = g.c, px = x * c, py = y * c, pz = z * c, ix = Math.floor(px), iy = Math.floor(py), iz = Math.floor(pz); let d = 9;
      for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const cx = ix + i, cy = iy + j, cz = iz + k, w = ((((cz % c) + c) % c * c + ((cy % c) + c) % c) * c + ((cx % c) + c) % c) * 3;
        const dx = cx + g.a[w] - px, dy = cy + g.a[w + 1] - py, dz = cz + g.a[w + 2] - pz, e = dx * dx + dy * dy + dz * dz; if (e < d) d = e;
      }
      return Math.sqrt(d);
    };
    const vh = (x, y, z, p) => { x = ((x % p) + p) % p; y = ((y % p) + p) % p; z = ((z % p) + p) % p; let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const vn = (x, y, z, p) => {
      const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), sz = fz * fz * (3 - 2 * fz); let r = 0;
      for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) r += vh(ix + i, iy + j, iz + k, p) * (i ? sx : 1 - sx) * (j ? sy : 1 - sy) * (k ? sz : 1 - sz);
      return r;
    };
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N, w = z / N;
      const wf = (1 - worley(u, v, w, grids[0])) * 0.625 + (1 - worley(u, v, w, grids[1])) * 0.25 + (1 - worley(u, v, w, grids[2])) * 0.125;
      const pf = vn(u * 4, v * 4, w * 4, 4) * 0.55 + vn(u * 8, v * 8, w * 8, 8) * 0.3 + vn(u * 16, v * 16, w * 16, 16) * 0.15;
      raw[(z * N + y) * N + x] = wf * 0.7 + pf * 0.3;
    }
    const so = Float32Array.from(raw).sort(), lo = so[Math.floor(so.length * 0.01)], hi = so[Math.floor(so.length * 0.99)];
    for (let i = 0; i < raw.length; i++) data[i] = Math.round(Math.max(0, Math.min(1, (raw[i] - lo) / (hi - lo))) * 255);
    const t = new D3(data, N, N, N); t.format = T.RedFormat; t.type = T.UnsignedByteType;
    t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
    makeVolumenWolke.noise = t;
  }
  // ---- Grobform: Ballen ins Gitter eintragen (R Dichte, G Auftritt, B Licht) ----
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; let rmin = 1e9;
  for (const p of list) for (let a = 0; a < 3; a++) { const r = p[3 + a] * 1.25; mn[a] = Math.min(mn[a], p[a] - r); mx[a] = Math.max(mx[a], p[a] + r); }
  { const rs = list.map(p => Math.min(p[3], p[5])).sort((a, b) => a - b); rmin = rs[Math.floor(rs.length / 2)]; }
  const ext = [0, 1, 2].map(a => mx[a] - mn[a]), big = Math.max(...ext), MAXN = o.res || 96;
  const cell = Math.max(big / MAXN, Math.cbrt(ext[0] * ext[1] * ext[2] / 600000));
  const n = ext.map(e => Math.max(4, Math.min(MAXN, Math.ceil(e / cell) + 1)));
  const NX = n[0], NY = n[1], NZ = n[2], den = new Float32Array(NX * NY * NZ), rev = new Float32Array(NX * NY * NZ).fill(2), sh = new Float32Array(NX * NY * NZ);
  const ci = (v, a) => (v - mn[a]) / ext[a] * (n[a] - 1);
  for (const p of list) {
    const [x, y, z, rx, ry, rz, li, rv] = p, k = 1.2;
    const x0 = Math.max(0, Math.floor(ci(x - rx * k, 0))), x1 = Math.min(NX - 1, Math.ceil(ci(x + rx * k, 0)));
    const y0 = Math.max(0, Math.floor(ci(y - ry * k, 1))), y1 = Math.min(NY - 1, Math.ceil(ci(y + ry * k, 1)));
    const z0 = Math.max(0, Math.floor(ci(z - rz * k, 2))), z1 = Math.min(NZ - 1, Math.ceil(ci(z + rz * k, 2)));
    for (let iz = z0; iz <= z1; iz++) for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
      const px = mn[0] + ix / (NX - 1) * ext[0], py = mn[1] + iy / (NY - 1) * ext[1], pz = mn[2] + iz / (NZ - 1) * ext[2];
      const q = Math.sqrt(((px - x) / rx) ** 2 + ((py - y) / ry) ** 2 + ((pz - z) / rz) ** 2);
      if (q >= 1.2) continue;
      const f = q <= 0.5 ? 1 : 1 - (q - 0.5) / 0.7, i = (iz * NY + iy) * NX + ix, ff = f * f * (3 - 2 * f);
      if (ff > 0.25 && (rv || 0) < rev[i]) rev[i] = rv || 0;
      if (ff > den[i]) { den[i] = ff; sh[i] = li === undefined ? 0.7 : li; }
    }
  }
  const tex = new Uint8Array(NX * NY * NZ * 4);
  for (let i = 0; i < den.length; i++) { tex[i * 4] = Math.round(den[i] * 255); tex[i * 4 + 1] = Math.round(Math.min(1, rev[i]) * 255); tex[i * 4 + 2] = Math.round(sh[i] * 255); tex[i * 4 + 3] = 255; }
  const shape = new D3(tex, NX, NY, NZ); shape.format = T.RGBAFormat; shape.type = T.UnsignedByteType;
  shape.magFilter = shape.minFilter = T.LinearFilter; shape.wrapS = shape.wrapT = shape.wrapR = T.ClampToEdgeWrapping; shape.unpackAlignment = 1; shape.needsUpdate = true;
  // ---- Material ----
  const U = o.uniforms || {}, un = (k, v) => U[k] || { value: v };
  const uniforms = {
    uOp: un('uOp', 0.92), uProg: un('uProg', 1), uDark: un('uDark', 0), uFlash: un('uFlash', 0), uTint: un('uTint', new T.Color('#ffffff')),
    uSun: un('uSun', o.sun || new T.Vector3(0.4, 0.7, 0.5).normalize()), uT: un('uT', 0),
    tShape: { value: shape }, tNoise: { value: makeVolumenWolke.noise }, uMin: { value: new T.Vector3(mn[0], mn[1], mn[2]) }, uExt: { value: new T.Vector3(ext[0], ext[1], ext[2]) },
    uDens: { value: o.density || 9 / Math.max(0.05, rmin) }, uNoise: { value: o.noise || 0.55 / Math.max(0.05, rmin) }, uSteps: { value: o.steps || (typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches ? 100 : 150) }, uLight: { value: Math.max(cell * 1.5, rmin * 0.35) }
  };
  const LD = !!o.logdepth;
  const vs = `varying vec3 vP; varying vec3 vRo;
${LD ? '#include <common>\n#include <logdepthbuf_pars_vertex>' : ''}
void main(){ vP = position; vRo = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
${LD ? '#include <logdepthbuf_vertex>' : ''} }`;
  const fs = `precision highp sampler3D;
uniform sampler3D tShape; uniform sampler3D tNoise; uniform vec3 uMin; uniform vec3 uExt; uniform float uDens; uniform float uNoise; uniform int uSteps; uniform float uLight;
uniform float uOp; uniform float uProg; uniform float uDark; uniform float uFlash; uniform vec3 uTint; uniform vec3 uSun; uniform float uT;
varying vec3 vP; varying vec3 vRo;
${LD ? '#include <logdepthbuf_pars_fragment>' : ''}
float hash12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// Dichte und Licht (Grobform) an p
vec2 dens(vec3 p){
  vec4 g = texture(tShape, (p - uMin) / uExt);
  float s = g.r * smoothstep(g.g, g.g + 0.07, uProg);
  if (s < 0.02) return vec2(0.0, g.b);
  vec3 q = p * uNoise + vec3(uT * 0.004, -uT * 0.008, 0.0);
  float nz = texture(tNoise, q).r * 0.62 + texture(tNoise, q * 2.3 + 0.37).r * 0.28 + texture(tNoise, q * 5.1 + 0.71).r * 0.1;
  float d = (nz - (1.0 - s) * 0.9) / max(s, 0.05) * 1.3;
  return vec2(clamp(d, 0.0, 1.0), g.b);
}
void main(){
  vec3 ro = vRo, rd = normalize(vP - vRo), bmax = uMin + uExt;
  vec3 t0 = (uMin - ro) / rd, t1 = (bmax - ro) / rd, tmn = min(t0, t1), tmx = max(t0, t1);
  float tn = max(max(max(tmn.x, tmn.y), tmn.z), 0.0), tf = min(min(tmx.x, tmx.y), tmx.z);
  if (tf <= tn) discard;
  float dt = (tf - tn) / float(uSteps), big = max(dt, length(uExt) / float(uSteps));
  dt = min(dt, big * 0.6);
  float t = tn + dt * hash12(gl_FragCoord.xy);
  vec3 L = normalize(uSun); vec3 col = vec3(0.0); float Tr = 1.0;
  for (int i = 0; i < 400; i++) {
    if (t > tf || Tr < 0.02) break;
    vec3 p = ro + rd * t; vec2 dr = dens(p);
    if (dr.x > 0.001) {
      float sl = 0.0; vec3 lp = p; float ls = uLight;
      for (int k = 0; k < 4; k++) { lp += L * ls; sl += dens(lp).x * ls; ls *= 1.7; }
      float sun = exp(-sl * uDens * 0.35), ms = exp(-sl * uDens * 0.08);
      vec3 base = mix(vec3(0.58, 0.63, 0.73), vec3(1.0, 1.0, 0.98), smoothstep(0.0, 0.85, dr.y));
      vec3 lc = uTint * base * (0.4 + 0.55 * sun + 0.18 * ms);
      lc = mix(lc, lc * vec3(0.34, 0.38, 0.52), uDark);
      lc += vec3(0.72, 0.78, 1.0) * uFlash * (1.1 - dr.y * 0.5);
      float a = 1.0 - exp(-dr.x * uDens * dt);
      col += Tr * a * lc; Tr *= 1.0 - a;
      t += dt;
    } else t += dr.x <= 0.0 && texture(tShape, (p - uMin) / uExt).r < 0.02 ? big : dt;
  }
  float al = (1.0 - Tr) * uOp; if (al < 0.003) discard;
  gl_FragColor = vec4(col * uOp, al);
${o.colorChunks ? '#include <tonemapping_fragment>\n#include <encodings_fragment>' : ''}
${LD ? '#include <logdepthbuf_fragment>' : ''}
}`;
  const mat = new T.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, side: T.FrontSide,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
  const geo = new T.BoxGeometry(ext[0], ext[1], ext[2]); geo.translate(mn[0] + ext[0] / 2, mn[1] + ext[1] / 2, mn[2] + ext[2] / 2);
  const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false;
  // Kamera im Kasten: Rückseiten zeichnen, sonst Vorderseiten (dann verdeckt Gelände hinter der Wolke sie nicht)
  const inv = new T.Matrix4(), cp = new T.Vector3();
  mesh.onBeforeRender = (r, s, cam) => {
    inv.copy(mesh.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv);
    const m = 0.02 * big, inside = cp.x > mn[0] - m && cp.x < mx[0] + m && cp.y > mn[1] - m && cp.y < mx[1] + m && cp.z > mn[2] - m && cp.z < mx[2] + m;
    mat.side = inside ? T.BackSide : T.FrontSide;
  };
  return { mesh, material: mat, uniforms, dispose() { geo.dispose(); mat.dispose(); shape.dispose(); } };
}
