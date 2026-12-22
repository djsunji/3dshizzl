// Organische Formen: Abstandsfunktionen (SDF) werden zu glatten Netzen (Surface Nets). So gehen Kopf, Hals und Arme ohne
// Kanten ineinander über, und Herz und Felsenbein lassen sich sauber aufschneiden.
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
function sEll(x, y, z, c, r) {
  const px = x - c[0], py = y - c[1], pz = z - c[2], a = px / r[0], b = py / r[1], d = pz / r[2];
  const k0 = Math.sqrt(a * a + b * b + d * d), e = a / r[0], f = b / r[1], g = d / r[2], k1 = Math.sqrt(e * e + f * f + g * g);
  return k1 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : k0 * (k0 - 1) / k1;
}
function sCap(x, y, z, a, b, ra, rb) {       // Kapsel mit Radius ra am Anfang und rb am Ende
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
  const h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1);
  const dx = px - bx * h, dy = py - by * h, dz = pz - bz * h;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + ((rb === undefined ? ra : rb) - ra) * h);
}
function sPath(x, y, z, pts, r) { let d = 1e9; for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, sCap(x, y, z, pts[i], pts[i + 1], pts[i][3] || r, pts[i + 1][3] || r)); return d; }
function sBox(x, y, z, c, h, r) { const a = Math.abs(x - c[0]) - h[0] + r, b = Math.abs(y - c[1]) - h[1] + r, d = Math.abs(z - c[2]) - h[2] + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r; }

// f(x,y,z) → Abstand; lo, hi Ecken; h Zellgrösse; col(x,y,z,nx,ny,nz) → '#rrggbb' oder [r,g,b] linear; extra: { name: [n, fn] }
function netz(f, lo, hi, h, col, extra) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const val = new Float32Array(nx * ny * nz), I = (i, j, k) => (k * ny + j) * nx + i, B = 5;
  // Blöcke weit weg von der Fläche nur einmal rechnen
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const m = (B - 1) / 2, d = f(lo[0] + (i + m) * h, lo[1] + (j + m) * h, lo[2] + (k + m) * h), far = Math.abs(d) > h * B * 1.25;
    for (let c = k; c < Math.min(nz, k + B); c++) for (let b = j; b < Math.min(ny, j + B); b++) for (let a = i; a < Math.min(nx, i + B); a++) val[I(a, b, c)] = far ? d : f(lo[0] + a * h, lo[1] + b * h, lo[2] + c * h);
  }
  const vid = new Int32Array(nx * ny * nz).fill(-1), pos = [], ind = [];
  const E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let q = 0; q < 8; q++) { v[q] = val[I(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (v[q] < 0) m |= 1 << q; }
    if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) if ((m >> a & 1) !== (m >> b & 1)) { const u = v[a] / (v[a] - v[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * u; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * u; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * u; n++; }
    vid[I(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + sx / n) * h, lo[1] + (j + sy / n) * h, lo[2] + (k + sz / n) * h);
  }
  const quad = (a, b, c, d, s) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (s) ind.push(a, b, c, a, c, d); else ind.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = val[I(i, j, k)] < 0;
    if (a !== val[I(i + 1, j, k)] < 0) quad(vid[I(i, j - 1, k - 1)], vid[I(i, j, k - 1)], vid[I(i, j, k)], vid[I(i, j - 1, k)], a);
    if (a !== val[I(i, j + 1, k)] < 0) quad(vid[I(i - 1, j, k - 1)], vid[I(i - 1, j, k)], vid[I(i, j, k)], vid[I(i, j, k - 1)], a);
    if (a !== val[I(i, j, k + 1)] < 0) quad(vid[I(i - 1, j - 1, k)], vid[I(i, j - 1, k)], vid[I(i, j, k)], vid[I(i - 1, j, k)], a);
  }
  const N = pos.length / 3, nor = new Float32Array(N * 3), cols = col ? new Float32Array(N * 3) : null, ex = {}, tc = new T.Color(), cache = {};
  for (const n in extra || {}) ex[n] = new Float32Array(N * extra[n][0]);
  const e = h * 0.35;
  for (let q = 0; q < N; q++) {
    let x = pos[q * 3], y = pos[q * 3 + 1], z = pos[q * 3 + 2], gx, gy, gz;
    for (let it = 0; it < 2; it++) {
      gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
      if (it === 0) { const d = clamp(f(x, y, z), -h * 0.5, h * 0.5); x -= gx * d; y -= gy * d; z -= gz * d; }
    }
    pos[q * 3] = x; pos[q * 3 + 1] = y; pos[q * 3 + 2] = z; nor[q * 3] = gx; nor[q * 3 + 1] = gy; nor[q * 3 + 2] = gz;
    if (cols) { let c = col(x, y, z, gx, gy, gz); if (typeof c === 'string') { if (!cache[c]) { tc.set(c).convertSRGBToLinear(); cache[c] = [tc.r, tc.g, tc.b]; } c = cache[c]; } cols[q * 3] = c[0]; cols[q * 3 + 1] = c[1]; cols[q * 3 + 2] = c[2]; }
    for (const n in ex) { const k = extra[n][0], r = extra[n][1](x, y, z, gx, gy, gz); if (k === 1) ex[n][q] = r; else for (let a = 0; a < k; a++) ex[n][q * k + a] = r[a]; }
  }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
  if (cols) geo.setAttribute('color', new T.BufferAttribute(cols, 3));
  for (const n in ex) geo.setAttribute(n, new T.BufferAttribute(ex[n], extra[n][0]));
  geo.setIndex(ind); return geo;
}

// Glas wie im Röntgenbild: am Rand hell, in der Mitte fast durchsichtig
function glassMat(c, k, a) {
  return new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uK: { value: k || 0.6 }, uA: { value: a === undefined ? 0.05 : a } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform vec3 uC; uniform float uK, uA; varying vec3 vN; varying vec3 vP; void main(){ vec3 v = normalize(-vP); float f = 1.0 - abs(dot(normalize(vN), v)); float s = pow(max(dot(normalize(vN), normalize(vec3(-0.4, 0.8, 0.5))), 0.0), 18.0); gl_FragColor = vec4(uC + s * 0.35, clamp(uA + uK * pow(f, 2.2) + s * 0.25, 0.0, 1.0)); }' });
}
// Nasse, organische Oberfläche mit Farben an den Ecken
const wetMat = o => new T.MeshPhysicalMaterial(Object.assign({ color: 0xffffff, vertexColors: true, roughness: 0.42, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.28, envMapIntensity: 0.9 }, o));
// Bikonkave Scheibe eines roten Blutkörperchens (Achse y, Radius 1)
function rbcGeo(n, m) { const p = [], K = m || 14; for (let i = 0; i <= K; i++) { const r = i / K, h = 0.36 * Math.sqrt(Math.max(0, 1 - r * r)) * (0.32 + 1.6 * r * r - 0.75 * r * r * r * r); p.push(new T.Vector2(r, -h)); } for (let i = K - 1; i >= 0; i--) p.push(new T.Vector2(p[i].x, -p[i].y)); return new T.LatheGeometry(p, n || 26); }
const curveOf = p => new T.CatmullRomCurve3(p.map(q => q.isVector3 ? q : V(q[0], q[1], q[2])), false, 'catmullrom', 0.5);
