// Vögel: vier Arten mit Körper, Schnabel, Beinen und einzelnen Schwungfedern. Ein Netz je Art, viele Kopien (InstancedMesh).
// Flügelschlag, Anlegen der Flügel, aufgerichteter Hals und Beine laufen im Vertex-Shader. Achsen: +x vorwärts, +y oben, z = Flügel.
const BIRDU = { uT: { value: 0 } };
const lin = c => new T.Color(c).convertSRGBToLinear();
const BLOOK = {
  // prof: [Anteil der Länge ab Schwanz, Höhe der Mitte, Radius hoch, Radius breit] (Anteile der Länge); neck: Schulter als Anteil
  star: { ch: 0.075, neck: 0.72, up: 0.35, leg: 0.16, beak: [0.13, '#d9b23a'], legC: '#a4553a', prof: [[0.16, 0, 0.02, 0.05], [0.28, 0, 0.075, 0.085], [0.42, -0.005, 0.125, 0.12], [0.58, 0, 0.14, 0.13], [0.7, 0.02, 0.115, 0.11], [0.78, 0.04, 0.09, 0.085], [0.85, 0.045, 0.07, 0.062], [0.885, 0.04, 0.03, 0.028]], tail: [0.24, 0.07],
    col: (u, v, r) => r() < 0.16 ? '#8f8a78' : u > 0.7 ? '#231d33' : v > 0 ? '#1a2430' : '#20202c', wing: (s, k) => k ? '#33291f' : '#4a3a29' },
  gull: { ch: 0.155, neck: 0.72, up: 0.25, leg: 0.17, beak: [0.09, '#e3b11f'], legC: '#d79a9a', prof: [[0.12, 0, 0.02, 0.05], [0.24, 0, 0.06, 0.07], [0.4, -0.01, 0.1, 0.1], [0.58, -0.008, 0.12, 0.115], [0.7, 0.01, 0.1, 0.095], [0.79, 0.035, 0.075, 0.068], [0.87, 0.045, 0.062, 0.054], [0.915, 0.035, 0.028, 0.026]], tail: [0.22, 0.09],
    col: (u, v) => v > 0.35 && u > 0.26 && u < 0.7 ? '#a9b4bf' : '#f6f6f3', wing: (s, k, e) => k ? (s > 0.93 && e > 0.8 ? '#f4f4f2' : s > 0.8 ? '#17181b' : '#b2bcc6') : '#a5b0bb' },
  buzz: { ch: 0.235, neck: 0.76, up: 0.5, leg: 0.17, beak: [0.05, '#3a3a38'], legC: '#d8a828', prof: [[0.14, 0, 0.02, 0.07], [0.26, 0, 0.08, 0.09], [0.42, -0.01, 0.13, 0.13], [0.6, 0, 0.15, 0.145], [0.72, 0.02, 0.13, 0.12], [0.82, 0.04, 0.1, 0.092], [0.9, 0.045, 0.08, 0.072], [0.95, 0.035, 0.035, 0.03]], tail: [0.34, 0.16],
    col: (u, v, r) => v < -0.2 && u > 0.5 && u < 0.72 ? '#d8c6a2' : r() < 0.2 ? '#8a6a45' : '#55391f', wing: (s, k, e) => k ? (e > 0.86 ? '#2c1d10' : (e * 7 | 0) % 2 ? '#b89d78' : '#8f7450') : '#5d4025' },
  goose: { ch: 0.2, neck: 0.55, up: 1.15, leg: 0.15, beak: [0.045, '#191919'], legC: '#26241f', prof: [[0.08, 0.005, 0.02, 0.05], [0.16, 0, 0.065, 0.075], [0.28, -0.01, 0.105, 0.11], [0.42, -0.012, 0.125, 0.125], [0.53, 0, 0.1, 0.095], [0.6, 0.018, 0.058, 0.052], [0.68, 0.026, 0.036, 0.033], [0.8, 0.03, 0.03, 0.028], [0.88, 0.034, 0.038, 0.032], [0.93, 0.032, 0.035, 0.028], [0.955, 0.025, 0.02, 0.018]], tail: [0.13, 0.08],
    col: (u, v, r) => u > 0.87 && u < 0.93 && v < 0.25 ? '#f2f0ea' : u > 0.58 ? '#15151a' : u < 0.19 ? '#efece4' : v < -0.1 ? (u > 0.42 ? '#cbbba2' : '#a8967b') : r() < 0.35 ? '#8a745a' : '#6e5a43', wing: (s, k, e) => k ? '#3b2f24' : e > 0.7 ? '#a08a6d' : '#6d5a44' },
};
function birdGeo(k) {
  const L = BLOOK[k], B = BS.BIRDS[k], len = B.len, H = B.span / 2, ch = L.ch * B.span, R = mulberry(7 + k.length * 31);
  const P = [], N = [], C3 = [], A = [], I = []; const _c = new T.Color();
  const put = (x, y, z, nx, ny, nz, c, s, n, lg) => { P.push(x, y, z); N.push(nx, ny, nz); _c.set(c).convertSRGBToLinear(); C3.push(_c.r, _c.g, _c.b); A.push(s || 0, n || 0, lg || 0); return P.length / 3 - 1; };
  const cx = 0.48, sh = L.neck;                                         // Mitte des Körpers liegt im Ursprung
  // Körper: Ringe entlang der glatten Achse
  const cu = new T.CatmullRomCurve3(L.prof.map(p => new T.Vector3(p[0], p[1], p[2]))), cw = new T.CatmullRomCurve3(L.prof.map(p => new T.Vector3(p[0], p[3], 0))), nu = 34, nv = 16, b0 = 0;
  for (let i = 0; i <= nu; i++) { const a = cu.getPoint(i / nu), w = cw.getPoint(i / nu).y; for (let j = 0; j <= nv; j++) { const q = j / nv * TAU, sy = Math.cos(q), sz = Math.sin(q); put((a.x - cx) * len, (a.y + sy * a.z) * len, sz * w * len, 0, sy, sz, L.col(a.x, sy, R), 0, smooth(a.x, sh, sh + 0.12)); } }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = b0 + i * (nv + 1) + j, b = a + nv + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  // Schnabel und Augen
  const e = L.prof[L.prof.length - 1], bx = (e[0] - cx) * len, by = e[1] * len, bl = L.beak[0] * len, br = e[2] * len * 0.8, tip = put(bx + bl, by - br * 0.35, 0, 1, 0, 0, L.beak[1], 0, 1);
  { const r0 = P.length / 3; for (let j = 0; j <= 8; j++) { const q = j / 8 * TAU; put(bx - 0.01 * len, by + Math.cos(q) * br, Math.sin(q) * br * 0.75, 0, Math.cos(q), Math.sin(q), L.beak[1], 0, 1); } for (let j = 0; j < 8; j++) I.push(r0 + j, tip, r0 + j + 1); }
  { const h = L.prof[L.prof.length - 2], ex = (h[0] + 0.004 - cx) * len, ey = (h[1] + h[2] * 0.3) * len, ez = h[3] * len * 0.9, er = Math.min(h[2] * 0.17, 0.011) * len; for (const sd of [1, -1]) { const g = new T.SphereGeometry(er, 8, 6), r0 = P.length / 3, p = g.attributes.position; for (let i = 0; i < p.count; i++) put(ex + p.getX(i), ey + p.getY(i), sd * ez + p.getZ(i), p.getX(i) / er, p.getY(i) / er, p.getZ(i) / er, k === 'gull' ? '#c9a11a' : '#0b0b0d', 0, 1); for (const q of g.index.array) I.push(r0 + q); } }
  // Feder: schmaler Streifen von (x, y, z) in Richtung (dx, dz), leicht nach unten gewölbt
  const feather = (x, y, z, dx, dz, l, w, col, sF) => { const n = 5, r0 = P.length / 3, W = [0.75, 1, 1, 0.92, 0.7, 0.18]; for (let i = 0; i <= n; i++) { const u = i / n, cxx = x + dx * l * u, cz = z + dz * l * u, ww = w * W[i] / 2; for (const q of [-1, 1]) { const zz = cz + dx * ww * q; put(cxx - dz * ww * q, y - 0.05 * l * u * u, zz, 0, 1, 0, col(u), sF === undefined ? 0 : sF * clamp(Math.abs(zz) / H, 0.001, 1)); } if (i) { const a = r0 + i * 2; I.push(a - 2, a, a - 1, a - 1, a, a + 1); } } };
  // Schwanzfächer
  { const [tl, tw] = L.tail, n = 9; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * (k === 'buzz' ? 1.0 : 0.62), c0 = k === 'gull' ? '#fbfbf9' : k === 'goose' ? '#17161a' : k === 'star' ? '#2a231d' : '#8a6d4a'; feather((L.prof[1][0] - cx) * len, 0.004 * len + Math.abs(a) * 0.004, a * tw * len * 0.5, -Math.cos(a), Math.sin(a), (tl + 0.02) * len, tw * len * 0.42, u => k === 'buzz' && (u * 8 | 0) % 2 ? '#5b4228' : c0); } }
  // Flügel: Arm- und Handdecken als gewölbte Fläche, darunter Arm- und Handschwingen als einzelne Federn
  const wy = 0.05 * len, x0 = (k === 'goose' ? 0.44 : 0.62) * len - cx * len, rb = L.prof[3][3] * len * 0.55;
  const lead = s => x0 + ch * (0.42 * Math.sin(Math.min(1, s / 0.42) * Math.PI / 2) - 0.55 * Math.pow(Math.max(0, s - 0.42) / 0.58, 1.6));
  for (const sd of [1, -1]) {
    const ns = 14, nc = 5, r0 = P.length / 3;
    for (let i = 0; i <= ns; i++) { const s = lerp(rb / H, 0.8, i / ns), cc = ch * 0.52 * (1 - 0.72 * Math.pow(i / ns, 3)); for (let j = 0; j <= nc; j++) { const u = j / nc, th = Math.sin(Math.PI * Math.pow(u, 0.6)) * 0.12 * cc; put(lead(s) - u * cc, wy + th, sd * s * H, u < 0.1 ? 0.7 : 0, 0.8, 0, L.wing(s, 0, u), sd * s); } }
    for (let i = 0; i < ns; i++) for (let j = 0; j < nc; j++) { const a = r0 + i * (nc + 1) + j, b = a + nc + 1; if (sd > 0) I.push(a, a + 1, b, b, a + 1, b + 1); else I.push(a, b, a + 1, a + 1, b, b + 1); }
    for (let i = 0; i < 12; i++) { const s = lerp(rb / H, 0.5, i / 11); feather(lead(s) - ch * 0.3, wy - i * 0.0006 * H, sd * s * H, -0.995, sd * 0.1, ch * (0.72 + 0.03 * Math.sin(i)), H * 0.075, u => L.wing(s, 1, u), sd); }
    for (let i = 0; i < 10; i++) { const f = i / 9, s = lerp(0.5, 0.74, f), a = lerp(84, k === 'buzz' ? 14 : 10, Math.pow(f, 0.9)) * DEG, l = lerp(ch * 0.75, H * 0.31, Math.pow(f, 0.8)), sE = s + Math.cos(a) * l / H; feather(lead(s) - ch * 0.12 * (1 - f), wy - (12 + i) * 0.0006 * H, sd * s * H, -Math.sin(a), sd * Math.cos(a), l, H * (k === 'buzz' ? 0.062 : 0.07), u => L.wing(lerp(s, sE, u), 1, u), sd); }
  }
  // Beine
  for (const sd of [1, -1]) { const lx = -0.02 * len, lz = sd * L.prof[2][3] * len * 0.45, yb = -L.prof[3][2] * len, ll = L.leg * len, w = 0.011 * len; const seg = (a, b) => { const r0 = P.length / 3; for (const p of [a, b]) for (let j = 0; j < 5; j++) { const q = j / 4 * TAU; put(p[0] + Math.cos(q) * w, p[1] + (a[1] === b[1] ? Math.sin(q) * w : 0), p[2] + Math.sin(q) * w, Math.cos(q), 0, Math.sin(q), L.legC, 0, 0, 1); } for (let j = 0; j < 4; j++) I.push(r0 + j, r0 + 5 + j, r0 + j + 1, r0 + j + 1, r0 + 5 + j, r0 + 6 + j); };
    seg([lx, yb * 0.7, lz], [lx, yb - ll, lz]); for (const a of [-0.5, 0, 0.5]) seg([lx, yb - ll, lz], [lx + 0.09 * len * Math.cos(a), yb - ll, lz + 0.09 * len * Math.sin(a)]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C3, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(A, 3)); g.setIndex(I);
  g.userData = { H, sh: (sh - cx) * len, up: L.up, r: L.prof[3][3] * len, stand: (L.prof[3][2] + L.leg) * len, len }; return g;
}
const BGEO = {}; const birdG = k => BGEO[k] || (BGEO[k] = birdGeo(k));
const f1 = v => { const s = String(v); return s.includes('.') || s.includes('e') ? s : s + '.0'; };
function birdMat(k) {
  const u = birdG(k).userData, m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0, side: T.DoubleSide, envMapIntensity: 0.6 });
  m.onBeforeCompile = sh => { sh.uniforms.uT = BIRDU.uT;
    sh.vertexShader = 'attribute vec3 aB; attribute vec4 aI; uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position;
  float s = abs(aB.x), sd = sign(aB.x), H = ${f1(u.H)}, fo = aI.w;
  if (s > 0.0) { float w = uT * aI.y + aI.x, a1 = 0.10 + aI.z * sin(w), a2 = aI.z * 0.8 * sin(w - 0.9) - 0.12;
    vec3 fly = transformed; fly.y += H * (a1 * s + a2 * max(s - 0.42, 0.0)); fly.z *= 1.0 - 0.22 * a1 * a1 - 0.10 * abs(a2); fly.x -= 0.10 * H * aI.z * max(0.0, cos(w)) * s;
    vec3 sit = vec3(position.x * 0.25 + ${f1(u.len * 0.16)} - s * ${f1(u.len * 0.62)}, position.y * 0.3 + position.x * 0.32 + ${f1(u.r * 0.35)} - s * ${f1(u.r * 0.25)}, sd * ${f1(u.r * 1.04)} * (1.0 - 0.35 * s * s));
    transformed = mix(fly, sit, fo); }
  if (aB.y > 0.0) { float a = fo * ${f1(u.up)} * aB.y; vec2 q = transformed.xy - vec2(${f1(u.sh)}, 0.0); float over = max(0.0, q.x) ; transformed.xy = vec2(${f1(u.sh)}, 0.0) + vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a));
    float hd = smoothstep(${f1(u.len * 0.28)}, ${f1(u.len * 0.36)}, position.x - 0.0) * fo * step(1.0, ${f1(u.up)}); if (hd > 0.0) { vec2 c0 = vec2(${f1(u.sh)}, 0.0) + ${f1(u.len * 0.33 - u.sh)} * vec2(cos(a), sin(a)), d = transformed.xy - c0; float b = -a * hd; transformed.xy = c0 + vec2(d.x * cos(b) - d.y * sin(b), d.x * sin(b) + d.y * cos(b)); } }
  if (aB.z > 0.5) { transformed.y = mix(${f1(-u.r * 0.7)}, transformed.y, fo); transformed.x = mix(transformed.x - ${f1(u.len * 0.15)}, transformed.x, fo); }`); };
  m.customProgramCacheKey = () => 'bird' + k; return m;
}
const _bm = new T.Matrix4(), _bq = new T.Quaternion(), _be = new T.Euler(0, 0, 0, 'YZX'), _bs = new T.Vector3(), _bp = new T.Vector3();
const birdShT = cnvT(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(0.5, 'rgba(0,0,0,0.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }, false);
// Schwarm: feste Zahl Kopien; put() setzt einen Vogel, end() blendet den Rest aus. px: kleinste Länge am Bildschirm
function Flock(k, max) {
  const g = new T.InstancedBufferGeometry(); const s = birdG(k); g.index = s.index; for (const n in s.attributes) g.setAttribute(n, s.attributes[n]);
  const ai = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); ai.setUsage(T.DynamicDrawUsage); g.setAttribute('aI', ai);
  const m = new T.InstancedMesh(g, birdMat(k), max); m.frustumCulled = false; m.count = 0; scene.add(m);
  const pl = new T.PlaneGeometry(1, 1); pl.rotateX(-Math.PI / 2); const sm = new T.InstancedMesh(pl, new T.MeshBasicMaterial({ map: birdShT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -32, toneMapped: false }), max); sm.frustumCulled = false; sm.renderOrder = 8; sm.count = 0; scene.add(sm);
  const B = BS.BIRDS[k], u = s.userData; let n = 0, ns = 0; const r = mulberry(max + k.length), ph = Array.from({ length: max }, () => [r() * TAU, 0.88 + r() * 0.24]);
  return { k, m, u, max, begin() { n = ns = 0; },
    // yaw wie beim Flugzeug (0 = +x, positiv nach rechts), amp Flügelschlag, fold 1 = Flügel angelegt, gy Boden für den Schatten
    put(p, yaw, pitch, bank, amp, fold, scale, gy) { if (n >= max) return; _be.set(bank, -yaw, pitch); _bq.setFromEuler(_be); m.setMatrixAt(n, _bm.compose(p, _bq, _bs.setScalar(scale))); const q = ph[n]; ai.setXYZW(n, q[0], TAU * B.f * q[1] / Math.min(3, 1 + (scale - 1) * 0.05), amp, fold); n++;
      if (gy !== undefined && scale < 12) { const h = p.y - gy; if (h < 14) { const w = B.len * scale * (1.2 + h * 0.12) * (h > 13 ? 0.01 : 1); _be.set(0, -yaw, 0); sm.setMatrixAt(ns++, _bm.compose(_bp.set(p.x - SUN.x / SUN.y * h, gy + 0.03, p.z - SUN.z / SUN.y * h), _bq.setFromEuler(_be), _bs.set(w, 1, w * 0.6))); } } },
    end() { m.count = n; sm.count = ns; m.visible = n > 0; sm.visible = ns > 0; m.instanceMatrix.needsUpdate = sm.instanceMatrix.needsUpdate = ai.needsUpdate = true; } };
}
// Grösse am Bildschirm: kleine Vögel werden aus der Ferne vergrössert, damit man sie sieht
const seeScale = (p, len, px) => Math.max(1, px * PX.k * camera.position.distanceTo(p) / len);

/* ---------- Federn nach einem Einschlag ---------- */
const PUFF = (() => { const n = 110, s = new T.Shape(); s.moveTo(-0.5, 0); s.quadraticCurveTo(-0.1, 0.2, 0.5, 0.02); s.quadraticCurveTo(-0.05, -0.18, -0.5, 0); const g = new T.ShapeGeometry(s, 5), m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.9, envMapIntensity: 0.6 }), n); m.frustumCulled = false; m.visible = false; scene.add(m);
  const r = mulberry(99), P = Array.from({ length: n }, () => ({ d: V(r() - 0.35, r() - 0.5, r() - 0.5).normalize().multiplyScalar(0.3 + r()), s: 0.5 + r() * 0.8, a: r() * TAU, w: 2 + r() * 5, c: r() })), col = new T.Color(); let last = '';
  const COL = { star: ['#2a2733', '#5a4c3a'], gull: ['#ffffff', '#b4bdc6'], buzz: ['#7a5c3b', '#cdb48c'], goose: ['#8f7a60', '#efe9dc'] };
  // p0 Ort des Einschlags, tau Zeit danach (s), spread (m), drift: Geschwindigkeit der Wolke, size: Federlänge (m)
  return (p0, tau, k, spread, drift, size, life) => { const on = p0 && tau >= 0 && tau < (life || 9); m.visible = !!on; if (!on) return;
    if (last !== k) { last = k; P.forEach((p, i) => m.setColorAt(i, col.set(COL[k][p.c < 0.55 ? 0 : 1]).convertSRGBToLinear())); m.instanceColor.needsUpdate = true; }
    const e = 1 - Math.exp(-tau * 2.4), fade = 1 - smooth(tau, (life || 9) * 0.6, life || 9);
    P.forEach((p, i) => { _bp.copy(p.d).multiplyScalar(spread * e).add(p0).addScaledVector(drift, tau); _bp.y -= 0.35 * spread * 0.2 * tau; _be.set(p.a + tau * p.w * 0.6, p.a * 2 + tau * p.w * 0.4, tau * p.w * 0.5); m.setMatrixAt(i, _bm.compose(_bp, _bq.setFromEuler(_be), _bs.setScalar(size * p.s * fade))); }); m.instanceMatrix.needsUpdate = true; };
})();
