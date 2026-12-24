// Die Karte: Land und Meer mit Bergen je Region, Farbflächen (Wasserdampf, Transport, Regen, Nullgradgrenze) und Isobaren.
// Nach medicanes/src/js/25-karte.js.
const TL = new T.TextureLoader(), MAPS = {};
function loadTex(u, f) { const t = TL.load(u, () => { dirty = true; if (f) f(t); }, undefined, () => console.warn('Bild fehlt', u)); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = 8; return t; }
function pixels(im) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; }
// Höhe und Meer an einem Ort: R = Wurzel aus h/4,8 km, G = Wasser
function loadMap(r) { if (MAPS[r]) return MAPS[r]; const m = MAPS[r] = { col: loadTex(`karte-${r}.webp`), HG: null }; m.h = loadTex(`hoehe-${r}.webp`, t => { try { m.HG = pixels(t.image); } catch (e) { console.warn('Höhen', e); } inkKey = ''; if (booted) refresh(); }); return m; }
const HGN = () => MAPS[REGN()] && MAPS[REGN()].HG;
const hMap = (x, n) => { const G = HGN(); if (!G) return 0; const i = Math.round(clamp((x / (2 * AR.XW) + 0.5) * G.w, 0, G.w - 1)), j = Math.round(clamp((0.5 - n / (2 * AR.NW)) * G.h, 0, G.h - 1)), r = G.d[(j * G.w + i) * 4] / 255; return r * r * 4.8; };
const gndY = (x, n) => hMap(x, n) * TK * S.lift;

/* ---------- Zeichnen: Hilfen ---------- */
const FT = (g, z, b) => { g.font = `${b || 700} ${z}px Inter, system-ui, sans-serif`; };
const inkC = d => (d === undefined ? isDark() : d) ? { dk: true, ink: '#f2f6fc', halo: 'rgba(14,24,42,.92)', mut: '#9fb0c9', pan: '#0f1b31', grid: '#22355a', red: '#ff8a94', blu: '#8cc0ff', org: '#ff9d5c', vio: '#c4a6ff' } : { dk: false, ink: '#101a28', halo: 'rgba(255,255,255,.94)', mut: '#5a6b80', pan: '#eef4fb', grid: '#d5dfeb', red: '#d02036', blu: '#1d6fe0', org: '#c2410c', vio: '#7c3aed' };
function trace(g, P, closed) { g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (closed) g.closePath(); }
function resample(P, st) { const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = cum[cum.length - 1], n = Math.max(3, Math.round(L / st)), R = []; let j = 0; for (let i = 0; i <= n; i++) { const d = L * i / n; while (j < cum.length - 2 && cum[j + 1] < d) j++; const u = (d - cum[j]) / ((cum[j + 1] - cum[j]) || 1); R.push([lerp(P[j][0], P[j + 1][0], u), lerp(P[j][1], P[j + 1][1], u)]); } return R; }
function txt(g, s, x, y, z, c, halo, al, b) { FT(g, z, b || 800); g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (halo) { g.strokeStyle = halo; g.lineWidth = z * 0.32; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); }

/* ---------- Wetterfelder für die Grafikkarte: zwei Lagen in der Fläche, eine im Raum ---------- */
const GTX = [0, 1].map(() => { const t = new T.DataTexture(new Uint16Array(AR.UX * AR.UY * 4), AR.UX, AR.UY, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; return t; });
const GF = [['ivt', 'wv', 'pr', 'rt'], ['fz', 'gu', 'us', 'vs']], tmpG = new Float32Array(AR.UX * AR.UY); let gKey = '';
const NX = AR.G2[0], NY = AR.G2[1], NZ3 = AR.NZ, FLN = 400;                       // FLN: Transport ρ·q·V (g/m²/s), der im Bild voll zählt
const V3T = new T.Data3DTexture(new Uint8Array(NX * NY * NZ3 * 2), NX, NY, NZ3); Object.assign(V3T, { format: T.RGFormat, type: T.UnsignedByteType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, unpackAlignment: 1 });
const V3C = {};
// Wolken (R) und Dampftransport (G) eines Zeitpunkts auf dem Kartengitter; einmal gerechnet, dann gemerkt
function vol3(key, i) {
  const c = V3C[key] || (V3C[key] = []); if (c[i]) return c[i]; const F = AR.WX[key].F, A = new Uint8Array(NX * NY * NZ3 * 2), m = AR.G3;
  for (let k = 0; k < NZ3; k++) { const q = F.q3[i * NZ3 + k], u = F.u3[i * NZ3 + k], v = F.v3[i * NZ3 + k], T0 = F.t3[i * NZ3 + k], C3 = F.c3[i * NZ3 + k], f = new Float32Array(q.length); for (let p = 0; p < f.length; p++) f[p] = AR.rhoZ(T0[p], AR.HZ[k]) * q[p] * Math.hypot(u[p], v[p]) / FLN; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const o = (k * NY + y) * NX + x; A[o * 2] = 255 * clamp(C3[y * NX + x], 0, 1); A[o * 2 + 1] = 255 * clamp(AR.bil(f, m, x / (NX - 1) * 2 * AR.XW - AR.XW, AR.NW - y / (NY - 1) * 2 * AR.NW), 0, 1); } }
  return c[i] = A;
}
function fields() {
  if (!WXR()) return; const k = S.cas + S.t.toFixed(2); if (k === gKey) return; gKey = k; const W = W0();
  GF.forEach((L, i) => { const D = GTX[i].image.data; L.forEach((f, c) => { AR.upsample(AR.mixT(W, f, S.t), tmpG); for (let q = 0; q < tmpG.length; q++) D[q * 4 + c] = T.DataUtils.toHalfFloat(tmpG[q]); }); GTX[i].needsUpdate = true; });
  const [i, j, a] = AR.idx(W, 'c3', S.t), A = vol3(S.cas, i), D = V3T.image.data; if (a < 0.01) D.set(A); else { const B = vol3(S.cas, j), b = Math.round(a * 256); for (let q = 0; q < D.length; q++) D[q] = A[q] + ((B[q] - A[q]) * b >> 8); } V3T.needsUpdate = true;
}
const GLU = `vec2 gu(vec2 u){ vec2 n = vec2(${AR.UX}.0, ${AR.UY}.0); return vec2(u.x * (n.x - 1.0) + 0.5, (1.0 - u.y) * (n.y - 1.0) + 0.5) / n; }`;
const vec = c => { const q = new T.Color(c); return `vec3(${q.r.toFixed(3)}, ${q.g.toFixed(3)}, ${q.b.toFixed(3)})`; };
const IVG = `vec3 ivc(float v){ float u = (v - 250.0) / 250.0; vec3 c = mix(${vec(IVC[0][2])}, ${vec(IVC[1][2])}, clamp(u, 0.0, 1.0)); c = mix(c, ${vec(IVC[2][2])}, clamp(u - 1.0, 0.0, 1.0)); c = mix(c, ${vec(IVC[3][2])}, clamp(u - 2.0, 0.0, 1.0)); return mix(c, ${vec(IVC[4][2])}, clamp(u - 3.0, 0.0, 1.0)); }`;

/* ---------- Leinwand mit Isobaren, H und L ---------- */
const PLW = COARSE ? 2048 : 3072, PLH = Math.round(PLW * AR.NW / AR.XW), inkTex = canvasTex(PLW, PLH), MAPG = group(scene), KM2 = PLW / (2 * AR.XW), PXp = p => [(p[0] + AR.XW) * KM2, (AR.NW - p[1]) * KM2];
function lines(g, A, from, to, st, main, o) {
  const W = PLW, H = PLH, fs = o.fs, lab = [];
  for (let v = from; v <= to; v += st) for (const c of AR.contours(A, v)) {
    const P = c.P.map(PXp), k = main(v); if (P.length < 10 && !c.closed) continue; g.strokeStyle = o.halo; g.lineWidth = fs * (k ? 0.36 : 0.26); trace(g, P, c.closed); g.stroke(); g.strokeStyle = o.c; g.lineWidth = fs * (k ? 0.17 : 0.1); trace(g, P, c.closed); g.stroke();
    const R = resample(P, fs * 1.2), n = R.length; if (n < 9) continue;
    for (let i = Math.round(n * 0.12), m = 0; i < n - 3 && m < 3; i++) { const p = R[i], q = R[Math.min(n - 1, i + 1)], e = Math.atan(Math.tan(Math.atan2(q[1] - p[1], q[0] - p[0]))); if (Math.abs(e) > 1.1 || p[0] < fs * 2 || p[0] > W - fs * 2 || p[1] < fs * 2 || p[1] > H - fs * 1.2 || lab.some(l => Math.hypot(l[0] - p[0], l[1] - p[1]) < fs * 4)) continue; lab.push([p[0], p[1], e, String(v)]); m++; i += 44; }
  }
  for (const l of lab) { g.save(); g.translate(l[0], l[1]); g.rotate(l[2]); txt(g, l[3], 0, 0, fs * 0.72, o.c, o.bg, 'center', 700); g.restore(); }
}
function soft(A, k) { const w = AR.UX, h = AR.UY; for (let q = 0; q < k; q++) { const B = new Float32Array(A.length); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) s += A[clamp(j + b, 0, h - 1) * w + clamp(i + a, 0, w - 1)] * (2 - Math.abs(a)) * (2 - Math.abs(b)); B[j * w + i] = s / 16; } A = B; } return A; }
// Druckzentren: kleinster oder grösster Wert im Umkreis von 700 km, nur über Meer und Tiefland
function centres(A) { const w = AR.UX, h = AR.UY, R = 22, L = []; for (let j = 8; j < h - 8; j += 1) for (let i = 8; i < w - 8; i += 1) { const v = A[j * w + i]; let lo = true, hi = true; for (let b = -R; b <= R && (lo || hi); b += 2) for (let a = -R; a <= R; a += 2) { if (a * a + b * b > R * R || !a && !b) continue; const x = A[clamp(j + b, 0, h - 1) * w + clamp(i + a, 0, w - 1)]; if (x <= v) lo = false; if (x > v) hi = false; } if (!lo && !hi || lo && v > 1010 || hi && v < 1020) continue; const x = i / (w - 1) * 2 * AR.XW - AR.XW, n = AR.NW - j / (h - 1) * 2 * AR.NW; if (hMap(x, n) < 0.7) L.push({ x, n, v, lo }); } return L; }
let inkKey = '';
const tq = () => { const h = S.play ? 3 : 1; return clamp(Math.round(S.t / h) * h, 0, WXR() ? W0().end : 1e3); };
function drawInk() {
  const g = inkTex.g, fs = PLW / (phone() ? 66 : 92) * (S.mode === 'fly' ? (S.view === 'air' ? 0.35 : 0.7) : S.view === 'coast' || S.view === 'cut' ? 0.6 : 1); g.clearRect(0, 0, PLW, PLH); g.lineJoin = g.lineCap = 'round'; if (!isMap() || !WXR() || !S.iso) return; const A = soft(AR.grid(S.cas, 'pm', tq()), 3);
  lines(g, A, 944, 1052, 4, v => v % 20 === 0, { fs, c: '#f4f8ff', halo: 'rgba(8,20,45,.5)', bg: 'rgba(10,24,52,.85)' });
  if (S.view === 'map') for (const q of centres(A)) { const p = PXp([q.x, q.n]), c = q.lo ? '#ff5a6b' : '#6db1ff'; txt(g, q.lo ? 'L' : 'H', p[0], p[1], fs * 2, c, 'rgba(255,255,255,.95)'); txt(g, String(Math.round(q.v)), p[0], p[1] + fs * 1.6, fs * 0.95, c, 'rgba(255,255,255,.95)'); }
}
/* ---------- Die Platte ---------- */
const LAYN = { '': 0, wv: 1, iv: 2, pr: 3, rt: 4, fz: 5 };
const PU = { uCol: { value: null }, uH: { value: null }, uInk: { value: inkTex.t }, uG0: { value: GTX[0] }, uG1: { value: GTX[1] }, uDark: { value: 0 }, uLift: { value: 1 }, uLay: { value: 0 }, uInkA: { value: 1 }, uTime: { value: 0 } };
{ const t = inkTex.t; t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; }
const HEATG = '#293a8c,#268ac7,#6bc799,#fad65c,#f07333,#bf1438';
const RAMP = `vec3 heat(float v){ vec3 c = mix(vec3(0.16, 0.23, 0.55), vec3(0.15, 0.54, 0.78), smoothstep(0.0, 0.25, v)); c = mix(c, vec3(0.42, 0.78, 0.60), smoothstep(0.2, 0.42, v)); c = mix(c, vec3(0.98, 0.84, 0.36), smoothstep(0.4, 0.62, v)); c = mix(c, vec3(0.94, 0.45, 0.20), smoothstep(0.6, 0.82, v)); return mix(c, vec3(0.75, 0.08, 0.22), smoothstep(0.8, 1.0, v)); }`;
const plate = new T.Mesh(new T.PlaneGeometry(2 * HX, 2 * HZ, COARSE ? 420 : 744, COARSE ? 250 : 442).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: PU, side: T.DoubleSide,
  vertexShader: `uniform sampler2D uH; uniform float uLift; varying vec2 vUv; void main(){ vUv = uv; float r = texture2D(uH, uv).r; vec3 q = position; q.y = r * r * 4.8 * ${TK.toFixed(2)} * uLift; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `uniform sampler2D uCol, uH, uInk, uG0, uG1; uniform float uDark, uInkA, uLay; varying vec2 vUv; ${GLU} ${RAMP} ${IVG}
void main(){ vec3 c = texture2D(uCol, vUv).rgb; float w = smoothstep(0.35, 0.65, texture2D(uH, vUv).g); c = pow(c, vec3(mix(0.78, 0.66, w))) * mix(1.04, 1.0, w);
  vec2 g = gu(vUv); vec4 a = texture2D(uG0, g); vec3 k2 = c; float al = 0.0;
  if (uLay > 0.5 && uLay < 1.5) { float v = (a.g - 5.0) / 40.0; k2 = heat(clamp(v, 0.0, 1.0)); al = smoothstep(8.0, 20.0, a.g); }
  else if (uLay > 1.5 && uLay < 2.5) { k2 = ivc(a.r); al = smoothstep(235.0, 265.0, a.r); }
  else if (uLay > 2.5 && uLay < 3.5) { k2 = heat(clamp(sqrt(a.b / 12.0), 0.0, 1.0)); al = smoothstep(0.2, 0.7, a.b); }
  else if (uLay > 3.5 && uLay < 4.5) { k2 = heat(clamp(a.a / 250.0, 0.0, 1.0)); al = smoothstep(10.0, 30.0, a.a); }
  else if (uLay > 4.5) { float z = texture2D(uG1, g).r / 1000.0; k2 = mix(mix(vec3(0.86, 0.93, 1.0), vec3(0.32, 0.58, 0.93), smoothstep(0.0, 1.5, z)), vec3(0.96, 0.62, 0.25), smoothstep(1.6, 3.2, z)); k2 = mix(k2, vec3(0.84, 0.24, 0.20), smoothstep(3.2, 4.8, z)); al = 0.95; }
  c = mix(c, k2, al * 0.84); c *= mix(1.0, 0.72, uDark);
  vec4 k = texture2D(uInk, vUv) * uInkA; c = c * (1.0 - k.a) + k.rgb; float e = min(min(vUv.x, 1.0 - vUv.x) * 1.68, min(vUv.y, 1.0 - vUv.y)); gl_FragColor = vec4(mix(mix(vec3(0.93), vec3(0.4, 0.5, 0.65), uDark), c, smoothstep(0.002, 0.005, e)), 1.0); }` }));
MAPG.add(plate); mesh(new T.BoxGeometry(2 * HX, 2, 2 * HZ), new T.MeshBasicMaterial({ color: 0x24344a }), MAPG, [0, -1.06, 0]);
function drawPlate() {
  MAPG.visible = isMap(); if (!isMap()) return; const m = loadMap(REGN()); PU.uCol.value = m.col; PU.uH.value = m.h; PU.uLift.value = S.lift; PU.uLay.value = LAYN[S.lay]; PU.uDark.value = isDark() ? 1 : 0;
  const key = [S.mode, S.cas, WXR(), tq(), S.view, S.iso, phone(), !!m.HG].join(); if (key !== inkKey) { inkKey = key; drawInk(); inkTex.t.needsUpdate = true; dirty = true; }
}
