// Strahlströme: Röhren aus dem Windfeld (Hülle bei 80 kt und bei 120 kt), Zonen mit CAT als flimmernde Punkte, Cirrus als Volumenwolke
// auf der warmen Seite und der senkrechte Schnitt durch die Atmosphäre als Vorhang.
const JET = group(scene);
const jetU = { uT: { value: 0 }, uDark: { value: 0 } };
const jetMat = (c, op, sp) => new T.ShaderMaterial({ uniforms: { uT: jetU.uT, uC: { value: new T.Color(c) }, uOp: { value: op }, uSp: { value: sp } }, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'attribute vec2 aS; varying vec3 vN; varying vec3 vW; varying vec2 vS; void main(){ vN = normal; vW = position; vS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 uC; uniform float uOp; uniform float uT; uniform float uSp; varying vec3 vN; varying vec3 vW; varying vec2 vS;
void main(){ vec3 v = normalize(cameraPosition - vW); float f = 1.0 - abs(dot(normalize(vN), v)); float s = fract(vS.x * 0.16 - uT * uSp + sin(vS.y * 6.2832 * 3.0) * 0.12);
  float st = smoothstep(0.55, 1.0, s) * (0.5 + 0.5 * sin(vS.y * 6.2832 * 7.0)); float a = uOp * (0.35 + 0.9 * f * f) + st * 0.22 * uOp * 2.0;
  gl_FragColor = vec4(mix(uC, vec3(1.0), 0.22 * f + st * 0.4), clamp(a, 0.0, 0.95)); }` });
const SHELL = { pf: [new T.Mesh(new T.BufferGeometry(), jetMat('#f2a516', 0.36, 0.5)), new T.Mesh(new T.BufferGeometry(), jetMat('#e0364b', 0.6, 0.8))], st: [new T.Mesh(new T.BufferGeometry(), jetMat('#0ea5b7', 0.4, 0.5))] };
SHELL.pf.concat(SHELL.st).forEach((m, i) => { m.frustumCulled = false; m.renderOrder = 6 + (m === SHELL.pf[1] ? -1 : 0); JET.add(m); });
const AXES = {};   // Achsen je Wetterlage: [{lon, lat, x, n, p, kt}]
function axis(kind) {
  const key = F.key + kind; if (AXES[key]) return AXES[key]; const L = [];
  for (let lon = -62; lon <= 50; lon += 1) { const fl = WX.frontLat(F.o, lon), r = kind === 'pf' ? [Math.max(34, fl - 5), fl + 3] : [25, 32.5], c = WX.core(F, lon, r[0], r[1]); if (c) L.push(c); }
  // glätten, damit die Röhre nicht ruckt
  return AXES[key] = L.map((c, i) => { const r = Math.min(4, i, L.length - 1 - i), w = L.slice(i - r, i + r + 1), m = k => w.reduce((a, q) => a + q[k], 0) / w.length, lat = m('lat'), p = m('p'), q = ll(c.lon, lat); return { lon: c.lon, lat, p, x: q[0], n: q[1], kt: Math.max(kt3(q[0], q[1], p), m('kt') * 0.97) }; });
}
const kt3 = (x, n, p) => Math.hypot(WX.tri(F.U, x, n, p), WX.tri(F.V, x, n, p)) * WX.KTS;
const Yp = (p, x, n) => Yz(p, WX.tri(F.Z, x, n, p));
function shell(ax, thr) {
  const NR = 30, pos = [], as = [], idx = [], rad = []; let prev = -1;
  // Radien je Station, danach längs der Achse geglättet
  for (const c of ax) {
    const R = []; rad.push(R);
    for (let k = 0; k < NR; k++) {
      const a = k / NR * TAU, cy = Math.cos(a) * 45, cz = Math.sin(a) * 0.05; let r = 0, last = c.kt;
      for (; r < 24; r += 0.5) { const n = c.n + cy * r, z = Math.log(WX.PB / c.p) + cz * r, p = WX.PB * Math.exp(-z); if (p < 105 || p > 900) break; const s = kt3(c.x, n, p); if (s < thr) { r -= 0.5 * (thr - s) / Math.max(0.01, last - s); break; } last = s; }
      R.push(Math.max(0, r));
    }
  }
  ax.forEach((c, i) => {
    const RS = rad[i].map((_, k) => { let t = 0, w = 0; for (let d = -5; d <= 5; d++) if (rad[i + d]) { const g = Math.exp(-d * d / 9); t += rad[i + d][k] * g; w += g; } return t / w; });
    if (RS.reduce((a, b) => a + b) < 6 || !inside(c.x, c.n, 70)) { prev = -1; return; }
    const base = pos.length / 3;
    for (let k = 0; k < NR; k++) {
      const a = k / NR * TAU, r = RS[k], n = c.n + Math.cos(a) * 45 * r, p = c.p * Math.exp(-Math.sin(a) * 0.05 * r); pos.push(X3(c.x), Yp(p, c.x, n), Z3(n)); as.push(c.lon * 0.65, k / NR);
    }
    if (prev >= 0) for (let k = 0; k < NR; k++) { const a = prev + k, b = prev + (k + 1) % NR, d = base + k, e = base + (k + 1) % NR; idx.push(a, d, b, b, d, e); }
    prev = base;
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(as, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* ---------- CAT ---------- */
const CATP = new T.Points(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: { uT: jetU.uT, uS: { value: 9 * Math.min(2, devicePixelRatio || 1) } }, transparent: true, depthWrite: false,
  vertexShader: 'attribute vec2 aC; uniform float uT; uniform float uS; varying float vC; void main(){ vC = aC.x; vec3 p = position + 0.22 * vec3(sin(uT * 7.0 + aC.y * 40.0), 1.4 * sin(uT * 9.0 + aC.y * 70.0), cos(uT * 8.0 + aC.y * 55.0)); vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = uS * clamp(60.0 / -m.z, 0.5, 1.6); }',
  fragmentShader: 'varying float vC; void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; vec3 c = mix(vec3(1.0, 0.62, 0.0), vec3(0.85, 0.08, 0.2), smoothstep(1.0, 1.7, vC)); gl_FragColor = vec4(c, 0.8 * smoothstep(0.5, 0.15, r)); }' }));
CATP.frustumCulled = false; CATP.renderOrder = 9; JET.add(CATP);
function catPoints() {
  let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, ax = axis('pf'), pos = [], ac = [], N = COARSE ? 9000 : 16000;
  for (let i = 0; i < N && ac.length < 5200; i++) {
    const a = ax[Math.floor(rnd() * ax.length)], n = a.n + (rnd() - 0.35) * 1500, x = a.x + (rnd() - 0.5) * 80, p = 130 * Math.exp(rnd() * 1.35); if (!inside(x, n, 100)) continue;
    const c = WX.shear(F, x, n, p); if (c.c < 1) continue; pos.push(X3(x), Yp(p, x, n), Z3(n)); ac.push(c.c, rnd());
  }
  CATP.geometry.dispose(); const g = CATP.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(ac, 2));
}

/* ---------- Cirrus: Volumenwolke auf der warmen Seite, unter der Tropopause ----------
   Ein flacher Quader wird im Fragment-Shader durchlaufen. Eine Textur gibt zu jedem Ort den Abstand vom Kern (r), den Weg
   längs des Strahls (g), die Höhe der Wolkenschicht (b) und die Stärke (a); das Rauschen ist längs des Windes gestreckt. */
const CB = { x0: BX0, x1: BX1, z0: BZ0, z1: BZ1, n: 192 };
const cirTex = new T.DataTexture(new Uint16Array(CB.n * CB.n * 4), CB.n, CB.n, T.RGBAFormat, T.HalfFloatType); cirTex.minFilter = cirTex.magFilter = T.LinearFilter;
const cirNoise = (() => {   // kachelbares Wertrauschen, 4 Oktaven
  const N = 256, D = new Uint8Array(N * N * 4); let sd = 5; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, A = new Float32Array(N * N);
  for (let o = 0; o < 4; o++) { const c = 8 << o, R = Array.from({ length: c * c }, rnd); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / N * c, v = j / N * c, a = Math.floor(u), b = Math.floor(v), fu = smooth(u - a, 0, 1), fv = smooth(v - b, 0, 1), q = (x, y) => R[(y % c) * c + x % c]; A[j * N + i] += lerp(lerp(q(a, b), q(a + 1, b), fu), lerp(q(a, b + 1), q(a + 1, b + 1), fu), fv) * Math.pow(0.55, o); } }
  let mn = 9, mx = -9; A.forEach(v => { mn = Math.min(mn, v); mx = Math.max(mx, v); }); A.forEach((v, i) => { const q = (v - mn) / (mx - mn) * 255; D[i * 4] = D[i * 4 + 1] = D[i * 4 + 2] = q; D[i * 4 + 3] = 255; });
  const t = new T.DataTexture(D, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
})();
const cirU = { uDark: { value: 0 }, uT: { value: 0 }, tA: { value: cirTex }, tN: { value: cirNoise }, uB0: { value: V(0, 0, 0) }, uB1: { value: V(1, 1, 1) } };
const CIR = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.ShaderMaterial({ uniforms: cirU, transparent: true, depthWrite: false, depthTest: false, side: T.BackSide,
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tA; uniform sampler2D tN; uniform float uT; uniform float uDark; uniform vec3 uB0; uniform vec3 uB1; varying vec3 vW;
vec4 deck(vec3 p){ return texture2D(tA, vec2((p.x - ${CB.x0.toFixed(3)}) / ${(CB.x1 - CB.x0).toFixed(3)}, (p.z - ${CB.z0.toFixed(3)}) / ${(CB.z1 - CB.z0).toFixed(3)})); }
#define DT ${COARSE ? '0.08' : '0.05'}
float dens(vec3 p){
  vec4 a = deck(p);
  float h = (p.y - a.b) / 0.22; if (abs(h) > 1.0 || a.a < 0.02) return 0.0;
  float d = a.r + h * 0.2, s = a.g - uT * 0.12;                       // Fallstreifen: unten nachgeschleppt
  float edge = smoothstep(0.7, 1.05, d) * (1.0 - smoothstep(2.6, 6.2, d));
  float w = texture2D(tN, vec2(s * 0.03 + 0.2, d * 0.05)).r - 0.5; d += w * 2.2;                  // Bänder leicht geschwungen
  float big = texture2D(tN, vec2(s * 0.006, d * 0.05 + 0.13)).r, mid = texture2D(tN, vec2(s * 0.012 + 0.37, d * 0.17 + 0.1)).r, fine = texture2D(tN, vec2(s * 0.03 + 0.71, d * 0.6 + h * 0.03)).r;
  float bil = 1.0 - 0.4 * smoothstep(0.55, 0.65, fine) * (0.5 + 0.5 * sin(s * 11.0 + d * 1.5 + mid * 5.0));   // feine Querwellen
  float cov = smoothstep(0.52, 0.7, big * 0.34 + mid * 0.42 + fine * 0.3 + 0.07 * (1.0 - smoothstep(0.8, 2.6, d)));
  return cov * bil * edge * a.a * (1.0 - h * h);
}
void main(){
  vec3 o = cameraPosition, r = normalize(vW - o), i = 1.0 / r, a = (uB0 - o) * i, b = (uB1 - o) * i, lo = min(a, b), hi = max(a, b);
  float t0 = max(0.0, max(lo.x, max(lo.y, lo.z))), t1 = min(hi.x, min(hi.y, hi.z)); if (t1 <= t0) discard;
  // ausserhalb der dünnen Schicht grosse Schritte bis zu ihr, darin feine
  float t = t0, j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), T = 1.0, L = 0.0; bool inl = false;
  for (int k = 0; k < ${COARSE ? 56 : 96}; k++) {
    if (t > t1 || T < 0.03) break; vec3 p = o + r * t; float gap = abs(p.y - deck(p).b) - 0.22;
    if (gap > 0.0) { t += max(0.05, gap / (abs(r.y) + 0.55)); inl = false; continue; }
    if (!inl) { inl = true; t += j * DT; p = o + r * t; }
    float q = dens(p); if (q > 0.003) { float e = 1.0 - exp(-q * DT * 11.0), up = dens(p + vec3(0.0, 0.1, 0.0)); L += T * e * (0.8 + 0.2 * exp(-up * 1.6)); T *= 1.0 - e; }
    t += DT;
  }
  float al = 1.0 - T; if (al < 0.004) discard; vec3 c = mix(vec3(1.0), vec3(0.62, 0.70, 0.86), uDark) * (L / al);
  gl_FragColor = vec4(c, al * 0.96);
}` }));
CIR.frustumCulled = false; CIR.renderOrder = 8; CIR.visible = false; JET.add(CIR);
let cirKey = '';
function cirrus() {
  if (cirKey === F.key) return; cirKey = F.key;
  const H = T.DataUtils.toHalfFloat, D = cirTex.image.data, N = CB.n, A = []; let s = 0, y0 = 1e9, y1 = -1e9;
  axis('pf').forEach((c, i, L) => { if (i) s += Math.hypot(c.x - L[i - 1].x, c.n - L[i - 1].n) / 100; const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], q = Math.hypot(b.x - a.x, b.n - a.n) || 1; A.push({ x: X3(c.x), z: Z3(c.n), s, kt: c.kt, tx: (b.x - a.x) / q, tz: -(b.n - a.n) / q }); });
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = CB.x0 + (i + 0.5) / N * (CB.x1 - CB.x0), z = CB.z0 + (j + 0.5) / N * (CB.z1 - CB.z0); let bi = 0, bd = 1e9; A.forEach((a, k) => { const d = (a.x - x) ** 2 + (a.z - z) ** 2; if (d < bd) { bd = d; bi = k; } });
    const a = A[bi], ex = x - a.x, ez = z - a.z, al = ex * a.tx + ez * a.tz, d = -a.tz * ex + a.tx * ez;   // d > 0: rechts vom Wind = warme Seite
    const X = x * 100, n = -z * 100, y = Yp(285, clamp(X, WX.X0, WX.X1), clamp(n, WX.N0, WX.N1)), w = smooth(a.kt, 80, 100) * smooth(Math.min(x - CB.x0, CB.x1 - x, z - CB.z0, CB.z1 - z), 0.5, 5) * (Math.abs(al) > 1.5 ? 0 : 1), o = (j * N + i) * 4;
    D[o] = H(clamp(d, -20, 20)); D[o + 1] = H(a.s + al); D[o + 2] = H(y); D[o + 3] = H(w); if (w > 0.02 && d > 0 && d < 7) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  cirTex.needsUpdate = true; if (y1 < y0) { y0 = 0; y1 = 0.1; } cirU.uB0.value.set(CB.x0, y0 - 0.6, CB.z0); cirU.uB1.value.set(CB.x1, y1 + 0.6, CB.z1);
  CIR.position.copy(cirU.uB0.value).add(cirU.uB1.value).multiplyScalar(0.5); CIR.scale.copy(cirU.uB1.value).sub(cirU.uB0.value);
}
themeHooks.push(d => { cirU.uDark.value = d ? 1 : 0; });

/* ---------- Schnitt ---------- */
const SEC = { w: 1536, h: 1024 }, secTex = canvasTex(SEC.w, SEC.h);
const secMat = new T.MeshBasicMaterial({ map: secTex.t, transparent: true, opacity: 0.94, side: T.DoubleSide, depthWrite: false, toneMapped: false });
const SECM = new T.Mesh(new T.PlaneGeometry(1, 1, 90, 40), secMat); SECM.frustumCulled = false; SECM.renderOrder = 4; scene.add(SECM);
const SEDGE = tubes(2.2); SEDGE.renderOrder = 5; scene.add(SEDGE);
const SG = { nx: 121, ny: 73, key: '' };
const ZT = Math.log(WX.PB / WX.PT);
function secData() {
  const key = F.key + S.lon; if (SG.key === key) return SG; SG.key = key;
  let a = 20, b = 75; while (!inside(...ll(S.lon, a), 30)) a += 0.25; while (!inside(...ll(S.lon, b), 30)) b -= 0.25; b = Math.min(b, 70); SG.a = a; SG.b = b;
  const { nx, ny } = SG; for (const k of ['K', 'T', 'C', 'P']) SG[k] = new Float32Array(k === 'P' ? nx : nx * ny);
  for (let i = 0; i < nx; i++) {   // i = 0 ganz im Norden: wer stromabwärts (nach Osten) schaut, hat die Kaltluft links
    const lat = b + (a - b) * i / (nx - 1), q = ll(S.lon, lat); SG.P[i] = WX.ptrop(F, q[0], q[1]);
    for (let j = 0; j < ny; j++) { const p = WX.PB * Math.exp(-ZT * j / (ny - 1)), o = j * nx + i; SG.K[o] = Math.hypot(WX.tri(F.U, q[0], q[1], p), WX.tri(F.V, q[0], q[1], p)) * WX.KTS; SG.T[o] = WX.tri(F.T, q[0], q[1], p) - 273.15; SG.C[o] = p < 750 && p > 115 ? WX.shear(F, q[0], q[1], p).c : 0; }
  }
  return SG;
}
const secX = lat => (SG.b - lat) / (SG.b - SG.a), secY = p => 1 - Math.log(WX.PB / p) / ZT;   // 0..1, von links und von oben
function drawSection(g, W, H, o) {
  const s = secData(), dark = isDark(), ink = dark ? '#eaf1fb' : '#0e1b2c', halo = dark ? 'rgba(12,22,40,.8)' : 'rgba(255,255,255,.85)', fs = o.fs;
  const { nx, ny } = s; g.save(); g.clearRect(0, 0, W, H);
  const im = document.createElement('canvas'); im.width = nx; im.height = ny; const c = im.getContext('2d'), d = c.createImageData(nx, ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = (ny - 1 - j) * nx + i, q = (j * nx + i) * 4, r = ramp(SPD, s.K[v]), k = dark ? smooth(s.K[v], 30, 85) : 1, N = [20, 36, 64]; for (let m = 0; m < 3; m++) d.data[q + m] = N[m] * (1 - k) + r[m] * k * (dark ? 0.72 : 1); d.data[q + 3] = 255; }
  c.putImageData(d, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0.5, 0.5, nx - 1, ny - 1, 0, 0, W, H);
  if (S.cat) {   // CAT schraffiert
    const m = document.createElement('canvas'); m.width = W; m.height = H; const q = m.getContext('2d'); q.strokeStyle = 'rgba(190,10,40,.95)'; q.lineWidth = fs / 7; for (let x = -H; x < W; x += fs * 0.55) { q.beginPath(); q.moveTo(x, H); q.lineTo(x + H, 0); q.stroke(); }
    const k = document.createElement('canvas'); k.width = nx; k.height = ny; const kc = k.getContext('2d'), kd = kc.createImageData(nx, ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) kd.data[(j * nx + i) * 4 + 3] = 255 * smooth(s.C[(ny - 1 - j) * nx + i], 1, 1.12); kc.putImageData(kd, 0, 0);
    q.globalCompositeOperation = 'destination-in'; q.drawImage(k, 0.5, 0.5, nx - 1, ny - 1, 0, 0, W, H); g.drawImage(m, 0, 0);
  }
  const P = l => l.map(q => [q[0] / (nx - 1) * W, (1 - q[1] / (ny - 1)) * H]);
  g.font = `700 ${fs}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeStyle = dark ? 'rgba(220,235,255,.25)' : 'rgba(14,27,44,.2)'; g.lineWidth = fs / 16;
  for (const L of WX.LEVELS) { const y = secY(L.p) * H; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  if (S.iso !== 'tach') for (let t = -80; t <= 30; t += 10) for (const l of WX.contours(s.T, 0, nx, ny, t + 0.01)) { const q = P(l); if (q.length < 12) continue; g.strokeStyle = dark ? '#ffb1b1' : '#a11d31'; g.lineWidth = fs / 11; g.setLineDash([fs * 0.5, fs * 0.35]); strokeLine(g, q); g.setLineDash([]); const m = q[Math.floor(q.length * 0.84)]; if (m[1] > fs && m[1] < H - fs && m[0] > fs * 5.5) lineLabel(g, String(t).replace('-', '−') + '°', clamp(m[0], fs * 2, W - fs * 2), m[1], dark ? '#ffb1b1' : '#a11d31', halo); }
  if (S.iso !== 'temp') for (let k = 60; k <= 240; k += 20) for (const l of WX.contours(s.K, 0, nx, ny, k + 0.01)) { const q = P(l); if (q.length < 8) continue; g.strokeStyle = ink; g.lineWidth = fs / (k === 60 ? 6 : 10); strokeLine(g, q); const m = q.reduce((a, b) => b[1] > a[1] ? b : a); if (m[1] < H - fs) lineLabel(g, String(k), m[0], m[1], ink, halo); }
  // Tropopause
  g.strokeStyle = halo; g.lineWidth = fs / 2.4; const tp = [...s.P].map((p, i) => [i / (nx - 1) * W, secY(p) * H]); strokeLine(g, tp); g.strokeStyle = '#7c3aed'; g.lineWidth = fs / 4; strokeLine(g, tp);
  g.textAlign = 'left'; for (const L of WX.LEVELS) lineLabel(g, flS(L.fl), fs * 0.4, secY(L.p) * H, ink, halo);
  g.textAlign = 'center'; for (let la = Math.ceil(s.a / 10) * 10; la < s.b; la += 10) { const x = secX(la) * W; if (x > fs * 4 && x < W - fs * 2) lineLabel(g, la + '°N', x, H - fs * 0.8, ink, halo); }
  g.restore();
}
const secPt = (lat, p) => { const q = ll(S.lon, lat); return V(X3(q[0]), Yp(p, q[0], q[1]), Z3(q[1])); };
let secKey = '';
function updSection() {
  const on = S.mode === 'jet' && S.sect && S.view !== 'along' && S.view !== 'top'; SECM.visible = SEDGE.visible = on; if (!on) return;
  const key = [F.key, S.lon, S.cat, S.iso, isDark()].join(); if (key === secKey) return; secKey = key;
  drawSection(secTex.g, SEC.w, SEC.h, { fs: 30 }); secTex.t.needsUpdate = true;
  const P = SECM.geometry.attributes.position, uv = SECM.geometry.attributes.uv, e = [];
  for (let i = 0; i < P.count; i++) { const v = secPt(SG.b + (SG.a - SG.b) * uv.getX(i), WX.PB * Math.exp(-ZT * uv.getY(i))); P.setXYZ(i, v.x, Math.max(0.05, v.y), v.z); }
  P.needsUpdate = true; for (let i = 0; i <= 60; i++) e.push(secPt(SG.b + (SG.a - SG.b) * i / 60, WX.PT + 0.01)); const lo = [secPt(SG.a, 1000), secPt(SG.b, 1000)]; lo.forEach(v => { v.y = 0.05; }); SEDGE.geometry = tubeGeo([{ p: e.concat(lo), closed: true, c: isDark() ? '#dce8fa' : '#0e1b2c', a: 0.8 }], SEDGE.geometry);
}
let shKey = '', catKey = '';
function updJet() {
  const j = S.mode === 'jet'; JET.visible = j; if (j) {
    if (shKey !== F.key) { shKey = F.key; const a = axis('pf'), b = axis('st'); [[SHELL.pf[0], a, 80], [SHELL.pf[1], a, 120], [SHELL.st[0], b, 80]].forEach(([m, x, t]) => { m.geometry.dispose(); m.geometry = shell(x, t); }); }
    SHELL.pf.concat(SHELL.st).forEach(m => { m.visible = S.tube && S.view !== 'top' && (!S.cirrus || m === SHELL.pf[1]); }); SHELL.pf[1].material.uniforms.uOp.value = S.cirrus ? 0.3 : 0.6;
    CATP.visible = S.cat && S.view !== 'top' && !(S.view === 'sect' && S.sect); if (S.cat && catKey !== F.key) { catKey = F.key; catPoints(); }
    if (S.cirrus) cirrus(); CIR.visible = S.cirrus && S.view !== 'top';
  }
  updSection();
}
