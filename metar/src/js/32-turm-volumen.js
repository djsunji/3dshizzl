/* ---------- Türme als Volumenwolke: CB und TCU werden mit Raymarching durch ein Dichtefeld gezeichnet ----------
   Form: Turm (unten flache Basis, in der Mitte am breitesten), beim CB Amboss an der Tropopause windabwärts und
   überschiessende Kuppe. Darin 3D-Rauschen (Perlin-Worley, quellend). Licht: Beer-Lambert zur Sonne mit Mehrfachstreuung
   (abgeschwächt), Himmelslicht nach Höhe, Blitz von innen. Unter der Basis ein Regenvorhang. Ohne WebGL2: Ballen (30-wolken.js). */
const VOL_OK = !!(renderer.capabilities && renderer.capabilities.isWebGL2 && T.Data3DTexture);
let N3TEX = null;
function noise3Tex() {
  if (N3TEX) return N3TEX;
  const N = 64, data = new Uint8Array(N * N * N), raw = new Float32Array(N * N * N), R = rngJ(4242);
  // Worley-Punkte je Zelle für drei Gitter (4, 8, 16 Zellen), kachelbar
  const pts = [4, 8, 16].map(c => { const a = new Float32Array(c * c * c * 3); for (let i = 0; i < a.length; i++) a[i] = R(); return { c, a }; });
  const worley = (x, y, z, g) => {   // x, y, z in 0..1
    const c = g.c, px = x * c, py = y * c, pz = z * c, ix = Math.floor(px), iy = Math.floor(py), iz = Math.floor(pz); let d = 9;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const cx = ix + i, cy = iy + j, cz = iz + k, wx = ((cx % c) + c) % c, wy = ((cy % c) + c) % c, wz = ((cz % c) + c) % c, o = ((wz * c + wy) * c + wx) * 3;
      const dx = cx + g.a[o] - px, dy = cy + g.a[o + 1] - py, dz = cz + g.a[o + 2] - pz, e = dx * dx + dy * dy + dz * dz; if (e < d) d = e;
    }
    return Math.sqrt(d);
  };
  // kachelbares Wertrauschen
  const vh = (x, y, z, p) => { x = ((x % p) + p) % p; y = ((y % p) + p) % p; z = ((z % p) + p) % p; let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y, z, p) => {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), sz = fz * fz * (3 - 2 * fz); let r = 0;
    for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) r += vh(ix + i, iy + j, iz + k, p) * (i ? sx : 1 - sx) * (j ? sy : 1 - sy) * (k ? sz : 1 - sz);
    return r;
  };
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, w = z / N;
    const wf = (1 - worley(u, v, w, pts[0])) * 0.625 + (1 - worley(u, v, w, pts[1])) * 0.25 + (1 - worley(u, v, w, pts[2])) * 0.125;
    const pf = vn(u * 4, v * 4, w * 4, 4) * 0.55 + vn(u * 8, v * 8, w * 8, 8) * 0.3 + vn(u * 16, v * 16, w * 16, 16) * 0.15;
    // Perlin-Worley: Wertrauschen, nach unten durch Worley begrenzt (quellende Ballen)
    raw[(z * N + y) * N + x] = wf * 0.7 + pf * 0.3;
  }
  // auf den ganzen Bereich strecken (1 % bis 99 %)
  const so = Float32Array.from(raw).sort(), lo = so[Math.floor(so.length * 0.01)], hi = so[Math.floor(so.length * 0.99)];
  for (let i = 0; i < raw.length; i++) data[i] = Math.round(clamp((raw[i] - lo) / (hi - lo), 0, 1) * 255);
  N3TEX = new T.Data3DTexture(data, N, N, N); N3TEX.format = T.RedFormat; N3TEX.type = T.UnsignedByteType;
  N3TEX.wrapS = N3TEX.wrapT = N3TEX.wrapR = T.RepeatWrapping; N3TEX.magFilter = N3TEX.minFilter = T.LinearFilter; N3TEX.unpackAlignment = 1; N3TEX.needsUpdate = true;
  return N3TEX;
}

// Form ohne Rauschen (auch für den Test «in der Wolke?» in JS); p relativ zur Basis in der Mitte, km
const TV_SHAPE = `
float tvR(float u){ return uCB > 0.5 ? (2.3 + 0.7 * sin(3.14159 * min(u / 1.15, 1.0)) - 0.5 * smoothstep(0.72, 1.0, u)) * uR0 : (1.5 - 0.75 * u * u) * uR0; }
float tvShape(vec3 p){
  float y = p.y, u = y / uH;
  vec2 c = uDir * uLean * y; float r = length(p.xz - c), R = tvR(clamp(u, 0.0, 1.0));
  float s = (1.0 - smoothstep(R * 0.5, R * 1.05, r)) * smoothstep(0.0, 0.3, y) * (1.0 - smoothstep(uH - 0.4, uH + (uCB > 0.5 ? 0.3 : 0.5), y + r * r * (uCB > 0.5 ? 0.04 : 0.15)));
  if (uCB > 0.5) {
    vec2 q = p.xz - uDir * uLean * uH; float al = dot(q, uDir), sd = dot(q, vec2(-uDir.y, uDir.x));
    float a = clamp((al + 4.0) / 30.0, 0.0, 1.0), hw = 5.0 + a * 10.0, th = mix(3.4, 1.0, a), yt = uH + 0.4 + 0.3 * a, yb = yt - th;
    float an = (1.0 - smoothstep(hw * 0.5, hw, abs(sd))) * smoothstep(-6.0, -2.0, al) * (1.0 - smoothstep(20.0, 28.0, al)) * smoothstep(yb, yb + 0.5, y) * (1.0 - smoothstep(yt - 0.35, yt, y));
    s = max(s, an);
    float od = length(vec3(q.x, (y - uH - 0.35) * 1.4, q.y) / uR0); s = max(s, 1.0 - smoothstep(1.3, 2.2, od));
    // Flankenlinie: jüngere Türme auf der Seite, von der der Wind kommt
    for (int k = 0; k < 3; k++) {
      float fk = float(k), off = 5.5 + fk * 4.2, fh = uH * (0.55 - fk * 0.14), fr = (1.9 - fk * 0.35) * uR0 * 0.7;
      vec2 fc = -uDir * off + vec2(-uDir.y, uDir.x) * (fk - 1.0) * 2.5 + uDir * uLean * y;
      float fu = clamp(y / fh, 0.0, 1.0), rr = length(p.xz - fc), R2 = fr * (1.0 - 0.45 * fu * fu);
      s = max(s, (1.0 - smoothstep(R2 * 0.5, R2 * 1.05, rr)) * smoothstep(0.0, 0.3, y) * (1.0 - smoothstep(fh - 0.6, fh + 0.4, y + rr * rr * 0.12)));
    }
  }
  return s;
}`;
function tvShapeJs(c, x, y, z) {
  const R0 = c.r0, H = c.H, cb = c.cb, u = y / H, dx = c.dir[0], dz = c.dir[1];
  const tvR = u => cb ? (2.3 + 0.7 * Math.sin(Math.PI * Math.min(u / 1.15, 1)) - 0.5 * smooth(u, 0.72, 1)) * R0 : (1.5 - 0.75 * u * u) * R0;
  const r = Math.hypot(x - dx * c.lean * y, z - dz * c.lean * y), Rr = tvR(clamp(u, 0, 1));
  let s = (1 - smooth(r, Rr * 0.5, Rr * 1.05)) * smooth(y, 0, 0.3) * (1 - smooth(y + r * r * (cb ? 0.04 : 0.15), H - 0.4, H + (cb ? 0.3 : 0.5)));
  if (cb) {
    const qx = x - dx * c.lean * H, qz = z - dz * c.lean * H, al = qx * dx + qz * dz, sd = -qx * dz + qz * dx;
    const a = clamp((al + 4) / 30, 0, 1), hw = 5 + a * 10, th = 3.4 - 2.4 * a, yt = H + 0.4 + 0.3 * a, yb = yt - th;
    s = Math.max(s, (1 - smooth(Math.abs(sd), hw * 0.5, hw)) * smooth(al, -6, -2) * (1 - smooth(al, 20, 28)) * smooth(y, yb, yb + 0.5) * (1 - smooth(y, yt - 0.35, yt)));
    s = Math.max(s, 1 - smooth(Math.hypot(qx, (y - H - 0.35) * 1.4, qz) / R0, 1.3, 2.2));
    for (let k = 0; k < 3; k++) {
      const off = 5.5 + k * 4.2, fh = H * (0.55 - k * 0.14), fr = (1.9 - k * 0.35) * R0 * 0.7, sx = (k - 1) * 2.5;
      const fx = -dx * off - dz * sx + dx * c.lean * y, fz = -dz * off + dx * sx + dz * c.lean * y, fu = clamp(y / fh, 0, 1), rr = Math.hypot(x - fx, z - fz), R2 = fr * (1 - 0.45 * fu * fu);
      s = Math.max(s, (1 - smooth(rr, R2 * 0.5, R2 * 1.05)) * smooth(y, 0, 0.3) * (1 - smooth(y + rr * rr * 0.12, fh - 0.6, fh + 0.4)));
    }
  }
  return s;
}

const TV_VS = `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const TV_FS = `${ATMO_GL}
precision highp sampler3D;
uniform sampler3D tN3; uniform vec3 uO; uniform vec3 uBMin; uniform vec3 uBMax; uniform float uH; uniform vec2 uDir; uniform float uLean; uniform float uR0; uniform float uCB;
uniform vec3 uSeed; uniform float uRain; uniform float uSnowR; uniform float uGr; uniform int uSteps; uniform float uStep;
varying vec3 vW;
${TV_SHAPE}
float hash12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// Dichte (Auslöschung je km) der Wolke und des Niederschlags
vec2 dens(vec3 p){
  float rain = 0.0;
  if (p.y < 0.25 && uRain > 0.0) {
    vec2 c = p.xz - uDir * 0.6; float r = length(c), R = tvR(0.0) * 0.85;
    float st = texture(tN3, vec3(c.x * 0.5, p.y * 0.06 + uT * 0.02, c.y * 0.5) + uSeed).r;
    rain = (1.0 - smoothstep(R * 0.45, R, r)) * smoothstep(uGr - 0.05, uGr + 0.3, p.y) * (1.0 - smoothstep(0.0, 0.3, p.y)) * (0.45 + 0.9 * st) * uRain * 1.3;
  }
  float s = tvShape(p); if (s < 0.02) return vec2(0.0, rain);
  float u = clamp(p.y / uH, 0.0, 1.0), anv = uCB * smoothstep(0.86, 0.98, u);
  vec3 q = p * mix(uCB > 0.5 ? 0.055 : 0.08, 0.035, anv) * vec3(1.0, mix(1.0, 2.5, anv), 1.0) + uSeed + vec3(uT * 0.002, -uT * 0.006, 0.0);
  float n = texture(tN3, q).r * 0.5 + texture(tN3, q * 2.7 + 0.37).r * 0.32 + texture(tN3, q * 6.1 + 0.71).r * 0.18;
  // Rauschen frisst den Rand an (je dünner die Form, desto mehr): quellende Ballen
  float d = (n - (1.0 - s)) / max(s, 0.05);
  if (d <= 0.0) return vec2(0.0, rain);
  float det = texture(tN3, p * 0.33 + uSeed.zxy).r;
  d -= (1.0 - det) * 0.2 * (1.0 - smoothstep(0.05, 0.5, d));
  return vec2(clamp(d, 0.0, 1.0) * 6.0, rain);
}
void main(){
  vec3 ro = cameraPosition - uO, rd = normalize(vW - cameraPosition);
  vec3 t0 = (uBMin - ro) / rd, t1 = (uBMax - ro) / rd, tmn = min(t0, t1), tmx = max(t0, t1);
  float tn = max(max(max(tmn.x, tmn.y), tmn.z), 0.0), tf = min(min(tmx.x, tmx.y), tmx.z);
  if (tf <= tn) discard;
  // nur bis zum Gelände (grob: Ebene auf Bodenhöhe)
  if (rd.y < 0.0) tf = min(tf, (uGr - ro.y) / rd.y);
  float dIn = uStep, dOut = uStep * 3.0, t = tn + dOut * hash12(gl_FragCoord.xy), dt = dIn;
  vec3 sunL = normalize(uSun); float cosT = dot(rd, sunL);
  float hg = (1.0 - 0.36) / pow(1.0 + 0.36 - 1.2 * cosT, 1.5) * 0.6 + 0.4 * (1.0 - 0.09) / pow(1.0 + 0.09 + 0.6 * cosT, 1.5);   // vorwärts + etwas rückwärts
  float sunUp = smoothstep(-0.05, 0.2, uSun.y);
  vec3 col = vec3(0.0); float Tr = 1.0, tw = 0.0, ww = 0.0, rw = 0.0;
  for (int i = 0; i < 220; i++) {
    if (i >= uSteps || t > tf || Tr < 0.02) break;
    vec3 p = ro + rd * t; vec2 dr = dens(p); float d = dr.x + dr.y;
    if (d > 0.001) {
      vec3 lc;
      if (dr.x > 0.001) {
        float sl = 0.0; vec3 lp = p; float ls = 0.25;
        for (int k = 0; k < 5; k++) { lp += sunL * ls; sl += dens(lp).x * ls; ls *= 1.8; }
        float bl = exp(-sl), ms = exp(-sl * 0.22) * 0.55;
        float u = clamp(p.y / uH, 0.0, 1.0), pw = 1.0 - exp(-d * 0.6);
        vec3 sky = mix(uSkyHor, uSkyTop, 0.35 + 0.4 * u);
        vec3 amb = (uAmb * 0.9 + sky * 0.3) * (0.22 + 0.78 * smoothstep(0.0, 0.8, u));
        lc = uSunC * sunUp * (bl * hg * 0.85 + ms * 0.4) * (0.45 + 0.55 * pw) * (0.12 + 0.88 * smoothstep(0.05, 0.6, u)) + amb;
        lc += vec3(0.75, 0.8, 1.0) * uFlash * 0.9 * exp(-abs(p.y - 2.5) * 0.5) * (1.0 - pw * 0.5);
      } else {
        lc = mix(vec3(0.26, 0.29, 0.33), vec3(0.85, 0.87, 0.9), uSnowR) * (uAmb * 1.1 + uSunC * 0.15) + vec3(0.6) * uFlash * 0.6;
      }
      float a = 1.0 - exp(-d * dt);
      col += Tr * a * lc; tw += Tr * a * t; ww += Tr * a; rw += Tr * a * dr.y / d; Tr *= 1.0 - a;
    }
    t += d > 0.001 ? dIn : dOut;
  }
  float al = 1.0 - Tr; if (al < 0.003) discard;
  vec3 pm = cameraPosition + rd * (ww > 0.0 ? tw / ww : tn);
  float f = 1.0 - exp(-tauAB(cameraPosition, pm) * mix(0.6, 0.3, ww > 0.0 ? rw / ww : 0.0));
  col = mix(col, uFogC * al, f);
  gl_FragColor = vec4(col, al);
}`;
let tvMats = [];
function addVolTower(x, z, base, cb, seed, rain, windDir) {
  const R = rngJ(seed), wd = ((windDir || 250) + 180) * DEG, dir = [Math.sin(wd), -Math.cos(wd)];
  const top = cb ? 10.6 + R() * 1.2 : base + 2.6 + R() * 1.6, H = top - base, r0 = cb ? 1.6 : 0.85 + R() * 0.3, lean = cb ? 0.1 : 0.05;
  const g0 = Math.min(terrKm(x, -z), base - 0.05), gr = g0 - base;
  // Hülle: Turm samt Neigung, beim CB Amboss
  const pts = [];
  const rmax = (cb ? 4.0 : 1.6) * r0 + 0.6;
  for (const y of [gr, 0, H]) for (const s of [-1, 1]) { pts.push([dir[0] * lean * Math.max(0, y) + s * rmax, y, dir[1] * lean * Math.max(0, y)], [dir[0] * lean * Math.max(0, y), y, dir[1] * lean * Math.max(0, y) + s * rmax]); }
  if (cb) {
    const ax = dir[0] * lean * H, az = dir[1] * lean * H;
    for (const al of [-7, 28.5]) for (const sd of [-15.5, 15.5]) pts.push([ax + dir[0] * al - dir[1] * sd, H + 0.9, az + dir[1] * al + dir[0] * sd]);
    pts.push([ax, H + 3.4, az]);
    for (const s2 of [-1, 1]) pts.push([-dir[0] * 16.5 + s2 * 5, 0, -dir[1] * 16.5 + s2 * 5], [-dir[0] * 16.5 - s2 * 5, H * 0.6, -dir[1] * 16.5 + s2 * 5]);
  } else pts.push([dir[0] * lean * H, H + 0.8, dir[1] * lean * H]);
  const bmin = V(1e9, 1e9, 1e9), bmax = V(-1e9, -1e9, -1e9);
  for (const p of pts) { bmin.min(V(p[0], p[1], p[2])); bmax.max(V(p[0], p[1], p[2])); }
  bmin.y = gr - 0.02;
  const pr = rain;
  const uni = share({
    tN3: { value: noise3Tex() }, uO: { value: V(x, base, z) }, uBMin: { value: bmin }, uBMax: { value: bmax }, uH: { value: H }, uDir: { value: new T.Vector2(dir[0], dir[1]) },
    uLean: { value: lean }, uR0: { value: r0 }, uCB: { value: cb ? 1 : 0 }, uSeed: { value: V(R(), R(), R()) }, uRain: { value: pr ? (cb ? 1 : 0.6) * (0.6 + 0.4 * (pr.int || 1)) : 0 },
    uSnowR: { value: pr && pr.k === 'snow' ? 1 : 0 }, uGr: { value: gr }, uSteps: { value: LOWGPU ? 120 : 220 }, uStep: { value: LOWGPU ? 0.16 : 0.1 }
  }, ...ALL_U);
  const m = new T.ShaderMaterial({ uniforms: uni, vertexShader: TV_VS, fragmentShader: TV_FS, transparent: true, depthWrite: false, side: T.BackSide,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
  const geo = new T.BoxGeometry(bmax.x - bmin.x, bmax.y - bmin.y, bmax.z - bmin.z); geo.translate((bmax.x + bmin.x) / 2, (bmax.y + bmin.y) / 2, (bmax.z + bmin.z) / 2);
  const mesh = new T.Mesh(geo, m); mesh.position.set(x, base, z); mesh.frustumCulled = false; SKY.add(mesh);
  const c = { mesh, balls: [], vol: true, cb, x, z, base, top, H, r0, lean, dir };
  TOWERS.push(c); return c;
}
