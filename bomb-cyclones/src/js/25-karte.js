// Die Karte: Land und Meer mit Bergen, Farbflächen (Druckänderung, Temperatur, trockene Luft, Böen, Turbulenz), Isobaren, Fronten, Bahn und Marke,
// dazu die 500-hPa-Fläche mit dem Jetstream. Isobaren und Bahn sind auf Leinwände gezeichnet. Nach medicanes/src/js/25-karte.js.
const TL = new T.TextureLoader(), texLoad = [];
function loadTex(u) { const t = TL.load(u, () => { dirty = true; texLoad.forEach(f => f(t)); }, undefined, () => console.warn('Bild fehlt', u)); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = 8; return t; }
const TEX = { col: loadTex('karte.webp'), h: loadTex('karte-hoehe.webp') };
let HG = null;                                                              // Höhe und Meer an einem Ort (R = Wurzel aus h/4,8 km, G = Wasser)
texLoad.push(t => {
  if (t !== TEX.h) return; const c = document.createElement('canvas'), im = t.image; c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  try { HG = { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; } catch (e) { console.warn('Höhen', e); } inkKey = ''; if (typeof refresh === 'function' && booted) refresh();
});
const hIdx = (x, n) => (Math.round(clamp((0.5 - n / (2 * BC.NW)) * HG.h, 0, HG.h - 1)) * HG.w + Math.round(clamp((x / (2 * BC.XW) + 0.5) * HG.w, 0, HG.w - 1))) * 4;
const isSea = (x, n) => !!HG && HG.d[hIdx(x, n) + 1] > 127;
const hMap = (x, n) => { if (!HG) return 0; const r = HG.d[hIdx(x, n)] / 255; return r * r * 4.8; };
const gndY = (x, n) => hMap(x, n) * TK * S.lift;

/* ---------- Zeichnen: Hilfen ---------- */
const FT = (g, z, b) => { g.font = `${b || 700} ${z}px Inter, system-ui, sans-serif`; };
const inkC = d => (d === undefined ? isDark() : d) ? { dk: true, ink: '#f2f6fc', halo: 'rgba(14,24,42,.92)', bg: 'rgba(16,28,50,.96)', mut: '#9fb0c9', pan: '#0f1b31', grid: '#22355a', red: '#ff8a94', grn: '#5fe08e', amb: '#f5c04a', blu: '#8cc0ff', org: '#ff9d5c' } : { dk: false, ink: '#101a28', halo: 'rgba(255,255,255,.94)', bg: 'rgba(255,255,255,.96)', mut: '#5a6b80', pan: '#eef4fb', grid: '#d5dfeb', red: '#d02036', grn: '#0b8043', amb: '#a16207', blu: '#1d6fe0', org: '#c2410c' };
function trace(g, P, closed) { g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (closed) g.closePath(); }
function resample(P, st) { const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = cum[cum.length - 1], n = Math.max(3, Math.round(L / st)), R = []; let j = 0; for (let i = 0; i <= n; i++) { const d = L * i / n; while (j < cum.length - 2 && cum[j + 1] < d) j++; const u = (d - cum[j]) / ((cum[j + 1] - cum[j]) || 1); R.push([lerp(P[j][0], P[j + 1][0], u), lerp(P[j][1], P[j + 1][1], u)]); } return R; }
function txt(g, s, x, y, z, c, halo, al, b) { FT(g, z, b || 800); g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (halo) { g.strokeStyle = halo; g.lineWidth = z * 0.32; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); }

/* ---------- Wetterfelder für die Grafikkarte ---------- */
const GTX = [0, 1, 2].map(() => { const t = new T.DataTexture(new Uint16Array(BC.UX * BC.UY * 4), BC.UX, BC.UY, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; return t; });
const GF = [['z5', 't8', 'hc', 'pr'], ['lc', 'mc', 'rh', 'gu'], ['fa', 'ct', 'u2', 'v2']], GO = { z5: 5500 }, tmpG = new Float32Array(BC.UX * BC.UY), WV = {}; let gKey = '';
const Z0 = { z: 5000, k: 0.02 };                                            // 500-hPa-Fläche: Nullpunkt und Einheiten je Meter, je Fall
const wkey = () => real() ? S.cas + tn().toFixed(2) : 'idl' + W0().g;
function fields() {
  if (!WXR()) return; const k = wkey(); if (k === gKey) return; const W = W0(), t = tn();
  if (real() && gKey.slice(0, 3) !== S.cas) { let a = 1e9, b = 0; for (const F of W.F.z5) for (let i = 0; i < F.length; i += 3) { a = Math.min(a, F[i]); b = Math.max(b, F[i]); } Z0.z = a; Z0.k = 13 / Math.max(300, b - a); PU.uZ.value.set(Z0.z - 5500, Z0.k); } gKey = k;
  for (const f of ['us', 'vs']) WV[f] = BC.field(W, f, t);
  GF.forEach((L, i) => { const D = GTX[i].image.data; L.forEach((f, c) => { const A = BC.field(W, f, t); if (i === 2) WV[f] = A; BC.upsample(A, tmpG); const o = GO[f] || 0; for (let q = 0; q < tmpG.length; q++) D[q * 4 + c] = T.DataUtils.toHalfFloat(tmpG[q] - o); }); GTX[i].needsUpdate = true; });
}
const SH0 = 7, sheetY = z => SH0 + Math.max(0, z - Z0.z) * Z0.k;
const GLU = `vec2 gu(vec2 u){ vec2 n = vec2(${BC.UX}.0, ${BC.UY}.0); return vec2(u.x * (n.x - 1.0) + 0.5, (1.0 - u.y) * (n.y - 1.0) + 0.5) / n; }`;

/* ---------- Leinwände ---------- */
const PLW = COARSE ? 2048 : 3072, PLH = Math.round(PLW * BC.NW / BC.XW), inkTex = canvasTex(PLW, PLH), ink5 = canvasTex(PLW, PLH), MAPG = group(scene), KM2 = PLW / (2 * BC.XW), PXp = p => [(p[0] + BC.XW) * KM2, (BC.NW - p[1]) * KM2];
let COAST = null; const coastLines = () => { if (COAST || !HG) return COAST || []; const w = HG.w >> 2, h = HG.h >> 2, out = []; const at = (i, j) => HG.d[(Math.min(HG.h - 1, j * 4 + 2) * HG.w + Math.min(HG.w - 1, i * 4 + 2)) * 4 + 1] > 127; for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const m = at(i, j); if (m !== at(i + 1, j)) out.push([i + 1, j, i + 1, j + 1]); if (m !== at(i, j + 1)) out.push([i, j + 1, i + 1, j + 1]); } return COAST = { w, h, out }; };
function lines(g, A, from, to, st, main, o) {
  const W = PLW, H = PLH, fs = o.fs, lab = [];
  for (let v = from; v <= to; v += st) for (const c of BC.contours(A, v)) {
    const P = c.P.map(PXp), k = main(v); if (P.length < 8 && !c.closed) continue; if (o.halo) { g.strokeStyle = o.halo; g.lineWidth = fs * (k ? 0.36 : 0.26); trace(g, P, c.closed); g.stroke(); } g.strokeStyle = o.c; g.lineWidth = fs * (k ? 0.17 : 0.1); trace(g, P, c.closed); g.stroke();
    const R = resample(P, fs * 1.2), n = R.length; if (n < 9) continue; const sp = 44;
    for (let i = Math.round(n * 0.12), m = 0; i < n - 3 && m < 3; i++) { const p = R[i], q = R[Math.min(n - 1, i + 1)], e = Math.atan(Math.tan(Math.atan2(q[1] - p[1], q[0] - p[0]))); if (Math.abs(e) > 1.1 || p[0] < fs * 2 || p[0] > W - fs * 2 || p[1] < fs * 2 || p[1] > H - fs * 1.2 || lab.some(l => Math.hypot(l[0] - p[0], l[1] - p[1]) < fs * 4)) continue; lab.push([p[0], p[1], e, String(v)]); m++; i += sp; }
  }
  for (const l of lab) { g.save(); g.translate(l[0], l[1]); g.rotate(l[2]); txt(g, l[3], 0, 0, fs * 0.72, o.c, o.bg, 'center', 700); g.restore(); }
}
// leicht glätten, damit die Linien nicht am Gitter zittern
function soft(A, k) { const w = BC.UX, h = BC.UY; for (let q = 0; q < k; q++) { const B = new Float32Array(A.length); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) s += A[clamp(j + b, 0, h - 1) * w + clamp(i + a, 0, w - 1)] * (2 - Math.abs(a)) * (2 - Math.abs(b)); B[j * w + i] = s / 16; } A = B; } return A; }
const setup = g => { g.clearRect(0, 0, PLW, PLH); g.setLineDash([]); g.globalAlpha = 1; g.lineJoin = g.lineCap = 'round'; };
// Bahn des Sturms: bis zur gewählten Stunde kräftig, Farbe nach der Vertiefung (rot: so schnell wie eine Bombe, orange: vertieft sich, blau: füllt sich)
const KCOL = { bomb: '#e11d48', deep: '#f59e0b', fill: '#3b82f6' };
const rate = (key, t) => { const T0 = BC.WX[key].T, i = Math.max(1, T0.findIndex(q => q.t >= t - 0.01)), d = (T0[i - 1].p - T0[i].p) * 8 / BC.thr(T0[i].lat); return d >= 1 ? 'bomb' : d > 0.05 ? 'deep' : 'fill'; };
function drawTrack(g, fs) {
  const L = W0().T, P = L.map(q => PXp([q.x, q.n])), i = L.findIndex(q => q.t > tn()), k = i < 0 ? L.length : i;
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = fs * 0.62; trace(g, P); g.stroke();
  for (let j = 1; j < L.length; j++) { g.globalAlpha = j < k ? 1 : 0.45; g.strokeStyle = KCOL[rate(S.cas, L[j].t)]; g.lineWidth = fs * 0.42; trace(g, [P[j - 1], P[j]]); g.stroke(); } g.globalAlpha = 1;
  L.forEach((q, j) => { if (BC.date(S.cas, q.t).getUTCHours() || !q.in) return; g.beginPath(); g.arc(P[j][0], P[j][1], fs * 0.36, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.lineWidth = fs * 0.12; g.strokeStyle = '#14233a'; g.stroke(); txt(g, String(BC.date(S.cas, q.t).getUTCDate()), P[j][0] + fs * 0.9, P[j][1] + fs * 0.9, fs * 0.95, '#14233a', 'rgba(255,255,255,.95)'); });
}
// Fronten des Lehrbildes mit Zeichen: Warmfront rot mit Halbkreisen auf der kalten Seite, Kaltfront blau mit Dreiecken nach vorn
function drawFront(g, L, c, warm, fs) {
  const P = resample(L.map(p => PXp([p[0] + BC.IX[0], p[1] + BC.IX[1]])), fs * 0.25); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = fs * 0.55; trace(g, P); g.stroke(); g.strokeStyle = g.fillStyle = c; g.lineWidth = fs * 0.3; trace(g, P); g.stroke();
  for (let i = 5; i < P.length - 4; i += 10) { const a = P[i], b = P[i + 4], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), h = fs * 0.75, nx = dy / l * h, ny = -dx / l * h; g.beginPath(); if (warm) { const w = Math.atan2(dy, dx); g.arc(m[0], m[1], l / 2, w + Math.PI, w + TAU); } else { g.moveTo(...a); g.lineTo(m[0] + nx, m[1] + ny); g.lineTo(...b); } g.closePath(); g.fill(); }
}
const nearV = () => S.view === 'eye' || S.view === 'cut' || S.view === 'air' || S.view === 'field' || S.view === 'storm';
function drawInk() {
  const g = inkTex.g, fs = PLW / (phone() ? 74 : 104) * (S.view === 'sting' ? 0.36 : nearV() ? 0.6 : S.mode === 'fly' ? 0.75 : S.view === 'map' ? 1.3 : 1); setup(g); if (!WXR()) return; const map = S.view === 'map', id = !real(), q = cur();
  if (S.iso || id) lines(g, soft(BC.upsample(BC.field(W0(), 'pm', tq())), 1), 904, 1048, map || id || S.view === 'eye' ? 4 : 8, v => v % 20 === 0, { fs, c: '#f4f8ff', halo: 'rgba(8,20,45,.55)', bg: 'rgba(10,24,52,.85)' });
  if (S.trk && S.mode === 'wx') drawTrack(g, fs);
  if (id) { const F = BC.fronts(W0().g); drawFront(g, F.cf, '#2b6df2', false, fs * 0.9); drawFront(g, F.wf, '#e5383b', true, fs * 0.9); }
  if ((map || id) && q) { const p = PXp([q.x, q.n]); txt(g, 'L', p[0], p[1], fs * 2, '#ff4d61', 'rgba(255,255,255,.95)'); txt(g, String(Math.round(q.p)), p[0], p[1] + fs * 1.6, fs * 0.95, '#ff4d61', 'rgba(255,255,255,.95)'); }
}
function drawInk5() {
  const g = ink5.g, fs = PLW / (phone() ? 70 : 96); setup(g); if (!WXR()) return; const C = coastLines(); if (C.out) { const kx = PLW / C.w, ky = PLH / C.h; g.strokeStyle = 'rgba(25,40,70,.5)'; g.lineWidth = fs / 11; g.beginPath(); for (const l of C.out) { g.moveTo(l[0] * kx, l[1] * ky); g.lineTo(l[2] * kx, l[3] * ky); } g.stroke(); }
  lines(g, soft(BC.grid(S.cas, 'z5', tq()), 3), 4720, 6000, 80, v => v % 160 === 0, { fs, c: '#101f36', bg: 'rgba(250,250,246,.9)' }); const q = BC.storm(S.cas, S.t); if (q) { const p = PXp([q.x, q.n]); g.strokeStyle = '#fff'; g.lineWidth = fs * 0.5; g.beginPath(); g.arc(p[0], p[1], fs * 1.1, 0, TAU); g.stroke(); g.strokeStyle = COL.mk; g.lineWidth = fs * 0.28; g.stroke(); }
}

/* ---------- Die Platte ---------- */
const PU = { uCol: { value: TEX.col }, uH: { value: TEX.h }, uInk: { value: inkTex.t }, uInk5: { value: ink5.t }, uG0: { value: GTX[0] }, uG1: { value: GTX[1] }, uG2: { value: GTX[2] }, uDark: { value: 0 }, uLift: { value: 1 }, uRel: { value: 0 }, uLay: { value: 0 }, uLayA: { value: 0 }, uInkA: { value: 1 }, uZ: { value: new T.Vector2(-300, 0.02) }, uC: { value: new T.Vector4(0, 0, 0, 0) }, uTime: { value: 0 } };
for (const c of [inkTex, ink5]) { c.t.premultiplyAlpha = true; c.t.generateMipmaps = true; c.t.minFilter = T.LinearMipmapLinearFilter; }
const RAMP = `vec3 heat(float v){ vec3 c = mix(vec3(0.16, 0.20, 0.55), vec3(0.15, 0.52, 0.78), smoothstep(0.0, 0.28, v)); c = mix(c, vec3(0.42, 0.78, 0.60), smoothstep(0.22, 0.45, v)); c = mix(c, vec3(0.98, 0.84, 0.36), smoothstep(0.42, 0.64, v)); c = mix(c, vec3(0.94, 0.45, 0.20), smoothstep(0.62, 0.84, v)); return mix(c, vec3(0.75, 0.08, 0.22), smoothstep(0.82, 1.0, v)); }`;
const plate = new T.Mesh(new T.PlaneGeometry(2 * HX, 2 * HZ, COARSE ? 420 : 744, COARSE ? 206 : 364).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: PU, side: T.DoubleSide, extensions: { derivatives: true },
  vertexShader: `uniform sampler2D uH; uniform float uLift; varying vec2 vUv; void main(){ vUv = uv; float r = texture2D(uH, uv).r; vec3 q = position; q.y = r * r * 4.8 * ${TK.toFixed(2)} * uLift; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `uniform sampler2D uCol, uH, uInk, uG0, uG1, uG2; uniform float uDark, uLift, uInkA, uLay, uLayA, uTime; uniform vec4 uC; varying vec2 vUv; ${GLU} ${RAMP}
float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
void main(){ vec3 c = texture2D(uCol, vUv).rgb; float w = smoothstep(0.35, 0.65, texture2D(uH, vUv).g); c = pow(c, vec3(mix(0.80, 0.70, w))) * mix(1.02, 0.96, w); vec2 p = vec2(vUv.x * ${(2 * HX).toFixed(1)}, (1.0 - vUv.y) * ${(2 * HZ).toFixed(1)}) - vec2(${HX.toFixed(1)}, ${HZ.toFixed(1)});
  // Schaumkronen, wo es stürmt
  vec2 g = gu(vUv); vec4 f0 = texture2D(uG0, g), f1 = texture2D(uG1, g), f2 = texture2D(uG2, g); float gk = f1.a * 1.944, wi = smoothstep(32.0, 75.0, gk), fd = 1.0 - smoothstep(0.05, 0.35, fwidth(p.x) * 6.0), n = vn(p * 5.0 + uTime * 0.25) * 0.5 + vn(p * vec2(3.0, 11.0)) * 0.5; c += w * wi * (0.05 + 0.34 * smoothstep(0.60, 0.85, n) * fd);
  float v = 0.0, al = 0.0; vec3 k2;
  if (uLay > 0.5 && uLay < 1.5) { float q = f2.r; k2 = q < 0.0 ? mix(vec3(1.0, 0.86, 0.62), vec3(0.83, 0.05, 0.16), smoothstep(1.0, 13.0, -q)) : mix(vec3(0.70, 0.86, 1.0), vec3(0.06, 0.22, 0.72), smoothstep(1.0, 13.0, q)); al = smoothstep(1.0, 2.6, abs(q)); }
  else if (uLay < 2.5 && uLay > 1.5) { v = (f0.g + 24.0) / 38.0; al = 1.0; }
  else if (uLay < 3.5 && uLay > 2.5) { float q = f1.b; k2 = mix(vec3(0.98, 0.66, 0.13), vec3(1.0, 0.90, 0.55), smoothstep(0.05, 0.30, q)); al = 1.0 - smoothstep(0.20, 0.42, q); }
  else if (uLay < 4.5 && uLay > 3.5) { v = (gk - 20.0) / 65.0; al = smoothstep(20.0, 32.0, gk); }
  else if (uLay > 4.5) { float q = f2.g; k2 = mix(vec3(1.0, 0.80, 0.22), vec3(0.80, 0.05, 0.30), smoothstep(8.0, 24.0, q)); al = smoothstep(6.0, 10.0, q); }
  if ((uLay > 1.5 && uLay < 2.5) || (uLay > 3.5 && uLay < 4.5)) k2 = heat(clamp(v, 0.0, 1.0)); if (uLay < 0.5) k2 = c; c = mix(c, k2, al * uLayA * 0.86); c *= mix(1.0, 0.72, uDark);
  vec4 k = texture2D(uInk, vUv) * uInkA; c = c * (1.0 - k.a) + k.rgb; float e = min(min(vUv.x, 1.0 - vUv.x) * 2.05, min(vUv.y, 1.0 - vUv.y)); gl_FragColor = vec4(mix(mix(vec3(0.93), vec3(0.4, 0.5, 0.65), uDark), c, smoothstep(0.002, 0.005, e)), 1.0); }` }));
MAPG.add(plate); const plinth = mesh(new T.BoxGeometry(2 * HX, 2, 2 * HZ), new T.MeshBasicMaterial({ color: 0x24344a }), MAPG, [0, -1.06, 0]);

/* ---------- Die 500-hPa-Fläche: Form nach der Höhe, Farbe nach dem Wind auf 250 hPa ---------- */
const sheet = new T.Mesh(new T.PlaneGeometry(2 * HX, 2 * HZ, COARSE ? 200 : 300, COARSE ? 98 : 146).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: PU, side: T.DoubleSide, transparent: true,
  vertexShader: `uniform sampler2D uG0; uniform float uRel; uniform vec2 uZ; varying vec2 vUv; varying vec3 vN; ${GLU} float hy(vec2 u){ return ${SH0}.0 + max(0.0, texture2D(uG0, gu(u)).r - uZ.x) * uZ.y; }
void main(){ vUv = uv; vec3 q = position; q.y = hy(uv) * uRel + 0.12; vec2 e = vec2(0.006, 0.0123); float dx = hy(uv + vec2(e.x, 0.0)) - hy(uv - vec2(e.x, 0.0)), dz = hy(uv - vec2(0.0, e.y)) - hy(uv + vec2(0.0, e.y)); vN = normalize(vec3(-dx * uRel / 2.6, 1.0, -dz * uRel / 2.6)); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `uniform sampler2D uInk5, uG2; uniform float uRel, uDark; varying vec2 vUv; varying vec3 vN; ${GLU}
vec3 ramp(float v){ vec3 c = mix(vec3(0.90, 0.93, 0.95), vec3(0.62, 0.80, 0.93), smoothstep(0.0, 0.25, v)); c = mix(c, vec3(0.62, 0.45, 0.86), smoothstep(0.25, 0.5, v)); c = mix(c, vec3(0.90, 0.22, 0.52), smoothstep(0.5, 0.78, v)); return mix(c, vec3(1.0, 0.78, 0.25), smoothstep(0.78, 1.0, v)); }
void main(){ float t = (length(texture2D(uG2, gu(vUv)).ba) * 1.944 - 40.0) / 130.0; vec3 c = ramp(clamp(t, 0.0, 1.0)); vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float l = dot(n, normalize(vec3(-0.55, 0.6, -0.25))); c *= 0.60 + 0.62 * clamp(l, 0.0, 1.0); c = mix(c, c * 0.72, uDark);
  vec4 k = texture2D(uInk5, vUv); c = c * (1.0 - k.a) + k.rgb; float e = min(min(vUv.x, 1.0 - vUv.x) * 2.05, min(vUv.y, 1.0 - vUv.y)); c = mix(vec3(1.0), c, smoothstep(0.002, 0.004, e)); gl_FragColor = vec4(c, 0.88 * smoothstep(0.0, 0.25, uRel)); }` })); sheet.renderOrder = 9; sheet.visible = false; MAPG.add(sheet);

let inkKey = '', ink5Key = '';
const tq = () => { const h = S.play ? 2 : 1; return clamp(Math.round(tn() / h) * h, 0, WXR() && real() ? W0().end : 1e3); };
const relAt = (x, n) => WXR() && S.rel > 0.01 ? sheetY(BC.val(S.cas, 'z5', S.t, x, n)) * S.rel : gndY(x, n);
function drawPlate() {
  const key = [S.mode, real() ? S.cas + tq() : W0().g, WXR(), S.view === 'map', S.view === 'eye', S.view === 'sting', nearV(), S.iso, S.trk, phone(), !!HG].join(); if (key !== inkKey) { inkKey = key; drawInk(); inkTex.t.needsUpdate = true; dirty = true; }
  if (S.rel > 0.01 || S.view === 'aloft') { const k = [S.cas, WXR(), tq(), phone(), !!HG].join(); if (k !== ink5Key) { ink5Key = k; drawInk5(); ink5.t.needsUpdate = true; } }
}
