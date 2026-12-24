// (aus steilanflug/src/js/26-stadt.js, dazu das Wärmebild.)
// Die Stadt: echte Gebäude mit Höhe (OpenStreetMap über Overture Maps), The O2, die Seilbahn und die Bäume.
const b64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
const cityMat = new T.ShaderMaterial({
  uniforms: terrU, toneMapped: false, side: T.DoubleSide,
  vertexShader: 'attribute vec4 aC; attribute float aU; varying vec4 vC; varying float vU; varying vec3 vW; varying vec3 vN;\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vC = aC; vU = aU; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 uSun; uniform vec3 uTop; uniform float uIR; uniform vec2 uTR; uniform vec4 uT1; varying vec4 vC; varying float vU; varying vec3 vW; varying vec3 vN;
${HAZE_GLSL}
${NOISE_GLSL}
${RAMP_GLSL}
void main(){
  float dist = length(cameraPosition - vW); vec3 N = normalize(vN), E = normalize(cameraPosition - vW); vec3 c = vC.rgb; float ty = vC.a, lit = 0.0;   // ty: 0 Haus, 0.35 Wohnblock, 0.7 Halle, 1 Glasturm
  if (abs(N.y) < 0.5) {
    vec2 sz = ty > 0.9 ? vec2(1.6, 3.9) : ty > 0.6 ? vec2(9.0, 6.0) : vec2(3.4, 3.0), q = vec2(vU, vW.y) / sz, f = fract(q), aa = max(fwidth(q), vec2(1e-4)); float fade = 1.0 - smoothstep(0.35, 0.9, max(aa.x, aa.y));
    vec2 lo = ty > 0.9 ? vec2(0.07, 0.16) : vec2(0.28, 0.30), hi = ty > 0.9 ? vec2(0.93, 0.97) : vec2(0.74, 0.78);
    vec2 w2 = smoothstep(lo - aa, lo + aa, f) * (1.0 - smoothstep(hi - aa, hi + aa, f)); float cov = (hi.x - lo.x) * (hi.y - lo.y), wn = mix(cov, w2.x * w2.y, fade) * (ty > 0.6 && ty < 0.9 ? 0.25 : 1.0) * step(1.2, vW.y);
    vec3 rf = reflect(-E, N); float hb = h21(floor(vC.rg * 191.0) + floor(vC.b * 83.0)), hs = h21(floor(q) + floor(vC.rg * 91.0)), hf = h21(vec2(floor(q.y), hb * 77.0)); vec3 gl = vec3(0.20, 0.24, 0.29);
    if (ty > 0.9) {   // Glasturm: getöntes Glas, spiegelt den Himmel oder die Stadt gegenüber, dazu Pfosten und Brüstungen
      vec3 ton = hb < 0.3 ? vec3(0.13, 0.21, 0.29) : hb < 0.5 ? vec3(0.13, 0.24, 0.25) : hb < 0.68 ? vec3(0.27, 0.23, 0.19) : hb < 0.86 ? vec3(0.19, 0.22, 0.26) : vec3(0.09, 0.12, 0.17);
      float az = atan(rf.z, rf.x), sil = 0.02 + 0.13 * vn(vec2(az * 9.0, hb * 40.0)) * vn(vec2(az * 31.0, 3.0 + hb * 9.0)), oben = smoothstep(-0.02, 0.05, rf.y + (vW.y - 60.0) / 1500.0 - sil + 0.03);
      vec3 sp = mix(vec3(0.30, 0.31, 0.32) * (0.7 + 0.6 * vn(vec2(az * 60.0, rf.y * 50.0))), mix(uHor, uTop, pow(clamp(rf.y * 1.3 + 0.12, 0.0, 1.0), 0.6)), oben); float fr = 0.30 + 0.62 * pow(1.0 - max(dot(E, N), 0.0), 3.0);
      gl = mix(ton, sp, fr) + vec3(1.0, 0.88, 0.66) * pow(max(dot(normalize(rf + (hs - 0.5) * 0.02), uSun), 0.0), 90.0) * 1.1 * (1.0 - uDark); c = hb > 0.86 ? vec3(0.66, 0.66, 0.64) : mix(ton * 1.5, vec3(0.46, 0.50, 0.54), 0.45);
      if (hb > 0.68 && hb < 0.86) { float br = step(0.42, f.y); wn *= mix(0.58, br, fade); c = vec3(0.60, 0.61, 0.62); } }
    c = mix(c, gl * mix(1.0, 0.92 + 0.16 * hs, fade), wn); float an = ty > 0.9 ? 0.38 * step(0.45, hf) : 0.0; lit = wn * mix(0.30, step(0.70 - an, hs), max(fade, 0.35));
    if (ty > 0.6 && ty < 0.9) c *= 0.94 + 0.06 * step(0.5, fract(vU / 1.2));
    c *= mix(0.66, 1.0, smoothstep(0.0, ty > 0.9 ? 34.0 : 12.0, vW.y));
  } else c *= 0.94 + 0.14 * vn(vW.xz / 2.3);
  float d = max(dot(N, uSun), 0.0); c *= 0.60 + 0.56 * d; c *= mix(vec3(0.95, 0.98, 1.06), vec3(1.03, 1.0, 0.95), clamp(d * 1.6, 0.0, 1.0)); c *= mix(vec3(1.0), mix(vec3(0.94, 0.90, 0.98), vec3(1.55, 1.12, 0.74), clamp(d * 1.5, 0.0, 1.0)), 1.0 - smoothstep(0.08, 0.34, uSun.y));
  { float w1 = h21(floor(vC.rg * 191.0)), w2 = ty > 0.9 ? h21(vec2(floor(vW.y / 3.9), w1 * 50.0)) : w1; c = mix(c, c * vec3(0.22, 0.25, 0.38), pow(uDark, 1.5)) + mix(vec3(1.0, 0.72, 0.40), vec3(0.95, 0.88, 0.72), step(0.55, 0.5 * (w1 + w2))) * lit * (0.62 + 0.55 * w2) * sqrt(uDark); }
  // Wärmebild: Dächer hell oder dunkel, Wände nach Süden und Westen am Tag wärmer, Fenster kühler
  if (uIR > 0.01) { float r1 = h21(floor(vC.rg * 255.0) + 3.0), t = abs(N.y) > 0.5 ? mix(uT1.y, uT1.w, smoothstep(0.72, 0.95, r1)) + (vn(vW.xz / 7.0) - 0.5) * 3.0 : uT1.z + (d - 0.25) * 14.0 * (1.0 - uDark) + (r1 - 0.5) * 2.0 - lit * 1.0; c = mix(c, iron((t - uTR.x) / (uTR.y - uTR.x)) * (0.86 + 0.14 * max(N.y, abs(N.x))), uIR); }
  gl_FragColor = vec4(haze(c, dist * (1.0 - 0.85 * uIR), 0.0), 1.0);
}`,
});
let NBLD = 0; const HAUS = [];
function cityMesh(list) {   // list: [{ c: [[x, z] …], h, b, ap, col: [r, g, b], ty }]
  let nv = 0, ni = 0; for (const o of list) { const n = o.c.length; o.tri = o.ap ? null : T.ShapeUtils.triangulateShape(o.c.map(q => new T.Vector2(q[0], q[1])), []); nv += n * 4 + n + (o.ap ? n + 1 : 0); ni += n * 6 + (o.ap ? n * 3 : o.tri.length * 3); }
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 3), K = new Uint8Array(nv * 4), W = new Float32Array(nv), I = new Uint32Array(ni); let v = 0, k = 0;
  const put = (x, y, z, nx, ny, nz, o, u, f) => { P[3 * v] = x; P[3 * v + 1] = y; P[3 * v + 2] = z; N[3 * v] = nx * 127; N[3 * v + 1] = ny * 127; N[3 * v + 2] = nz * 127; const q = f ? o.roof : o.col; K[4 * v] = q[0]; K[4 * v + 1] = q[1]; K[4 * v + 2] = q[2]; K[4 * v + 3] = o.ty * 255; W[v] = u; return v++; };
  for (const o of list) { const n = o.c.length, top = o.h - (o.ap || 0); let u = 0;
    for (let i = 0; i < n; i++) { const a = o.c[i], b = o.c[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = dz / l, nz = -dx / l, s = put(a[0], o.b, a[1], nx, 0, nz, o, u); put(b[0], o.b, b[1], nx, 0, nz, o, u + l); put(b[0], top, b[1], nx, 0, nz, o, u + l); put(a[0], top, a[1], nx, 0, nz, o, u); I[k++] = s; I[k++] = s + 1; I[k++] = s + 2; I[k++] = s; I[k++] = s + 2; I[k++] = s + 3; u += l; }
    if (o.ap) { const cx = o.c.reduce((a, q) => a + q[0], 0) / n, cz = o.c.reduce((a, q) => a + q[1], 0) / n, s = put(cx, o.h, cz, 0, 1, 0, o, 0, 1); const r = o.c.map(q => { const l = Math.hypot(q[0] - cx, q[1] - cz) || 1; return put(q[0], top, q[1], (q[0] - cx) / l * 0.6, 0.8, (q[1] - cz) / l * 0.6, o, 0, 1); }); for (let i = 0; i < n; i++) { I[k++] = s; I[k++] = r[i]; I[k++] = r[(i + 1) % n]; } }
    else { const s = v; for (const q of o.c) put(q[0], top, q[1], 0, 1, 0, o, 0, 1); for (const t of o.tri) { I[k++] = s + t[0]; I[k++] = s + t[1]; I[k++] = s + t[2]; } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); g.setAttribute('aC', new T.BufferAttribute(K, 4, true)); g.setAttribute('aU', new T.BufferAttribute(W, 1)); g.setIndex(new T.BufferAttribute(I.subarray(0, k), 1)); g.computeBoundingSphere();
  const m = new T.Mesh(g, cityMat); world.add(m); HAUS.push(m); return m;
}
{
  const D = new DataView(b64(window.LONDON.haus)), cells = {}; let p = 0; const BR = [[150, 108, 84], [160, 122, 96], [172, 150, 124], [186, 176, 160], [140, 100, 82]], RF = [[104, 84, 74], [96, 92, 92], [118, 92, 78], [88, 86, 88]], WB = [[176, 158, 138], [190, 184, 172], [160, 128, 106], [204, 200, 192], [148, 142, 138]], HA = [[186, 188, 188], [164, 170, 176], [198, 194, 184], [150, 156, 162]], GL = [[132, 146, 158], [150, 160, 168], [168, 172, 172], [120, 134, 150]];
  while (p < D.byteLength) {
    const ox = D.getInt32(p, true), oz = D.getInt32(p + 4, true), h = D.getUint16(p + 8, true) / 10, b = D.getUint16(p + 10, true) / 10, n = D.getUint8(p + 12), ap = D.getUint8(p + 13); p += 14; const c = [];
    for (let i = 0; i < n; i++, p += 4) c.push([(ox + D.getInt16(p, true)) / 4, (oz + D.getInt16(p + 2, true)) / 4]);
    let A = 0; for (let i = 0; i < n; i++) { const a = c[i], q = c[(i + 1) % n]; A += a[0] * q[1] - q[0] * a[1]; } A = Math.abs(A) / 2;
    const ty = h > 48 ? 1 : h > 13 ? 0.35 : A > 900 ? 0.7 : 0, r = hash2(ox, oz), pal = ty === 1 ? GL : ty === 0.35 ? WB : ty === 0.7 ? HA : BR, j = 0.92 + 0.16 * hash2(oz, ox), pick = (L, u) => L[Math.floor(u * L.length) % L.length].map(q => clamp(q * j, 0, 255));
    const key = Math.floor(ox / 4 / 1800) + '_' + (Math.abs(oz / 4) < 700 ? 0 : oz < 0 ? -1 : 1); (cells[key] = cells[key] || []).push({ c, h, b, ap, ty, col: pick(pal, r), roof: pick(ty ? ty === 1 ? HA : [[150, 150, 148], [168, 164, 156], [132, 134, 136], [176, 176, 172]] : RF, hash2(ox + 7, oz)) }); NBLD++;
  }
  for (const k in cells) cityMesh(cells[k]);
}
const lin = h => new T.Color(h).convertSRGBToLinear();   // wahre Farbe für die Materialien
const mS = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75, metalness: 0.05, envMapIntensity: 0.45 }, o));
/* ---------- The O2 (Millennium Dome): Kuppel mit zwölf gelben Masten ---------- */
const O2 = V(-2945, 0, 435);
{
  const g = new T.Group(); g.position.copy(O2); world.add(g); const r = 163, h = 50, P = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24; P.push(new T.Vector2(r * u + 0.01, 2 + (h - 2) * (1 - Math.pow(u, 2.1)))); } const dome = new T.Mesh(new T.LatheGeometry(P, 72), mS(lin('#e9e7e0'), { roughness: 0.6, side: T.DoubleSide })); g.add(dome);
  const wall = new T.Mesh(new T.CylinderGeometry(r, r, 4, 72, 1, true), mS(lin('#8d9298'), { side: T.DoubleSide })); wall.position.y = 1; g.add(wall);
  const ym = mS(lin('#f2b51d')), L = [];
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU, b = V(Math.cos(a) * 95, 30, Math.sin(a) * 95), t = V(Math.cos(a) * 122, 100, Math.sin(a) * 122), m = new T.Mesh(new T.CylinderGeometry(0.7, 1.9, b.distanceTo(t), 8), ym); m.position.copy(b).lerp(t, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), t.clone().sub(b).normalize()); g.add(m);
    for (const [q, w] of [[40, 0], [70, 0.13], [70, -0.13], [163, 0.13], [163, -0.13]]) L.push(t.x, t.y, t.z, Math.cos(a + w) * q, 2 + 48 * (1 - Math.pow(q / r, 2.1)), Math.sin(a + w) * q); }
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(L, 3)); g.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0xb9bcc0, transparent: true, opacity: 0.5 })));
}
/* ---------- Seilbahn über die Themse ---------- */
{
  const wm = mS(lin('#d9dde0'), { roughness: 0.5 }), Q = [[-2580, 781, 8], [-2462, 612, 88], [-2217, 254, 88], [-2112, 100, 64], [-1964, -125, 8]], L = [];
  for (const [x, z, h] of Q.slice(1, 4)) { const m = new T.Mesh(new T.CylinderGeometry(1.4, 3.6, h, 10), wm); m.position.set(x, h / 2, z); world.add(m); const c = new T.Mesh(new T.CylinderGeometry(8, 1.4, 8, 12), wm); c.position.set(x, h + 2, z); world.add(c); }
  for (const o of [-6, 6]) for (let i = 0; i < 4; i++) { const a = Q[i], b = Q[i + 1]; for (let k = 0; k < 16; k++) { const P = u => [lerp(a[0], b[0], u) + o * 0.83, lerp(a[2], b[2], u) + 4 - Math.sin(u * Math.PI) * 12 * (Math.hypot(b[0] - a[0], b[1] - a[1]) / 434), lerp(a[1], b[1], u) + o * 0.55]; L.push(...P(k / 16), ...P((k + 1) / 16)); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(L, 3)); world.add(new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x5b636c, transparent: true, opacity: 0.7 })));
}
/* ---------- Bäume an ihrem echten Ort ---------- */
const NEARBY = []; let treeParts = null;
{
  const D = new Int16Array(b64(window.LONDON.baum)), N = Math.min(D.length / 2, COARSE ? 9000 : 26000), n0 = COARSE ? 1800 : 4500;
  const leafT = cnvT(128, 128, (x, w) => { const r = mulberry(5); for (let i = 0; i < 90; i++) { const a = r() * TAU, d = Math.sqrt(r()) * w * 0.36, b = 120 + r() * 135 | 0; x.fillStyle = `rgb(${b},${b},${b * 0.94 | 0})`; x.save(); x.translate(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d); x.rotate(r() * TAU); x.beginPath(); x.ellipse(0, 0, 9 + r() * 7, 5 + r() * 4, 0, 0, TAU); x.fill(); x.restore(); } });
  const crown = (n, sc) => { const r = mulberry(n), P = [], Nn = [], Uv = [], Cc = [], q = new T.Quaternion(), e = new T.Euler(), a = V();
    for (let i = 0; i < n; i++) { const th = r() * TAU, ph = Math.acos(1 - 2 * (i + 0.5) / n), k = 0.6 + 0.4 * r(), y = Math.cos(ph), wd = Math.sin(ph), o = V(Math.cos(th) * wd * 3.4 * k, 6 + y * 3.4 * k, Math.sin(th) * wd * 3.4 * k), nn = V(Math.cos(th) * wd, y * 0.9 + 0.35, Math.sin(th) * wd).normalize(), s = sc * (0.8 + 0.5 * r()), sh = clamp(0.72 + 0.34 * (y * 0.5 + 0.5), 0.7, 1.05); e.set(r() * 6, r() * 6, r() * 6); q.setFromEuler(e);
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { a.set((u - 0.5) * s, (v - 0.5) * s, 0).applyQuaternion(q).add(o); P.push(a.x, a.y, a.z); Nn.push(nn.x, nn.y, nn.z); Uv.push(u, v); Cc.push(sh, sh, sh); } }
    const g = new T.BufferGeometry(); for (const [k, A, s] of [['position', P, 3], ['normal', Nn, 3], ['uv', Uv, 2], ['color', Cc, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(A, s)); return g; };
  const lm = new T.MeshLambertMaterial({ map: leafT, alphaTest: 0.4, vertexColors: true, side: T.DoubleSide });
  const I1 = new T.InstancedMesh(crown(24, 3.2), lm, n0), I2 = new T.InstancedMesh(crown(6, 6.2), lm, Math.max(1, N - n0)), M = new T.Matrix4(), Q = new T.Quaternion(), Sc = V(), Ps = V(), col = new T.Color(), UPV = V(0, 1, 0);
  for (let i = 0; i < N; i++) { const near = i < n0, I = near ? I1 : I2, k = near ? i : i - n0, s = 0.75 + rnd() * 0.65; Q.setFromAxisAngle(UPV, rnd() * TAU); Sc.set(s, s * (0.85 + rnd() * 0.4), s); Ps.set(D[2 * i], -0.6, D[2 * i + 1]); I.setMatrixAt(k, M.compose(Ps, Q, Sc)); I.setColorAt(k, col.setHSL(0.21 + rnd() * 0.07, 0.26, 0.46 + rnd() * 0.12).convertSRGBToLinear()); }
  treeParts = { g: crown(COARSE ? 60 : 130, 1.5), m: lm };
  for (const I of [I1, I2]) { I.frustumCulled = false; world.add(I); } NEARBY.push(I1, I2);
}
