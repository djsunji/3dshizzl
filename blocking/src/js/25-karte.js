// Karte und 500-hPa-Fläche: Höhenlinien, Isobaren, Zentren, Index und Bahnen, gezeichnet auf zwei Leinwände (Boden und Fläche).
// uPaper = 1 ist die gedruckte Karte, 0 das Land mit den Bergen. S.rel hebt die Fläche nach ihrer Höhe an.
const TL = new T.TextureLoader(), texLoad = [];
function loadTex(u) { const t = TL.load(u, () => { dirty = true; texLoad.forEach(f => f(t)); }, undefined, () => console.warn('Bild fehlt', u)); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = 8; return t; }
const TEX = { col: loadTex('karte.webp'), h: loadTex('karte-hoehe.webp') };
// Höhe und Meer an einem Ort aus der Höhenkarte (R = Wurzel aus h/4,8 km, G = Wasser)
let HG = null;
texLoad.push(t => {
  if (t !== TEX.h) return; const c = document.createElement('canvas'), im = t.image; c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  try { HG = { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data };  } catch (e) { console.warn('Höhen', e); } inkKey = ''; if (typeof refresh === 'function' && booted) refresh();
});
const hIdx = (x, n) => (Math.round(clamp((0.5 - n / (2 * BK.NW)) * HG.h, 0, HG.h - 1)) * HG.w + Math.round(clamp((x / (2 * BK.XW) + 0.5) * HG.w, 0, HG.w - 1))) * 4;
const isSea = (x, n) => !!HG && HG.d[hIdx(x, n) + 1] > 127;
const hMap = (x, n) => { if (!HG) return 0; const r = HG.d[hIdx(x, n)] / 255; return r * r * 4.8; };
function decodeLand(s) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', TB = new Uint8Array(128); for (let i = 0; i < 64; i++) TB[A.charCodeAt(i)] = i;
  let i = 0, x = 0, y = 0; const rings = []; const num = () => { let r = 0, sh = 0, b; do { b = TB[s.charCodeAt(i++) & 127]; r |= (b & 31) << sh; sh += 5; } while (b & 32 && i < s.length); return r; }, zz = () => { const v = num(); return v & 1 ? -((v + 1) >> 1) : v >> 1; };
  while (i < s.length) { const n = num(), r = []; for (let k = 0; k < n; k++) { x += zz(); y += zz(); r.push([x / 50, y / 50]); } if (r.length > 2) rings.push(r); } return rings;
}
let COAST = []; try { COAST = decodeLand(window.LAND).map(r => r.filter(q => q[1] > 5 && q[1] < 86 && Math.abs(q[0] - 3) < 110).map(q => BK.proj(q[0], q[1]))).filter(r => r.length > 2 && r.some(q => Math.abs(q[0]) < BK.XW && Math.abs(q[1]) < BK.NW)); } catch (e) { console.warn('land', e); }

/* ---------- Zeichnen: Hilfen ---------- */
const FT = (g, z, b) => { g.font = `${b || 700} ${z}px Inter, system-ui, sans-serif`; };
const inkC = d => (d === undefined ? isDark() : d) ? { ink: '#f2f6fc', halo: 'rgba(14,24,42,.92)', bg: 'rgba(16,28,50,.96)', mut: '#9fb0c9', pan: '#0f1b31', grid: '#22355a', iso: '#9db4d4', red: '#ff8a94', grn: '#5fe08e', amb: '#f5c04a', blu: '#8cc0ff' } : { ink: '#101a28', halo: 'rgba(255,255,255,.94)', bg: 'rgba(255,255,255,.96)', mut: '#5a6b80', pan: '#eef4fb', grid: '#d5dfeb', iso: '#41556f', red: '#d02036', grn: '#0b8043', amb: '#a16207', blu: '#1d6fe0' };
function trace(g, P, closed) { g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (closed) g.closePath(); }
function resample(P, st) { const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = cum[cum.length - 1], n = Math.max(3, Math.round(L / st)), R = []; let j = 0; for (let i = 0; i <= n; i++) { const d = L * i / n; while (j < cum.length - 2 && cum[j + 1] < d) j++; const u = (d - cum[j]) / ((cum[j + 1] - cum[j]) || 1); R.push([lerp(P[j][0], P[j + 1][0], u), lerp(P[j][1], P[j + 1][1], u)]); } return R; }
function txt(g, s, x, y, z, c, halo, al, b) { FT(g, z, b || 800); g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (halo) { g.strokeStyle = halo; g.lineWidth = z * 0.32; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); }


/* ---------- Wetterfelder für die Grafikkarte ---------- */
const GTX = [0, 1, 2].map(() => { const t = new T.DataTexture(new Uint16Array(BK.UX * BK.UY * 4), BK.UX, BK.UY, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; return t; });
const GF = [['z5', 'zt', 'u3', 'v3'], ['cc', 'pr', 'rl', 'rm'], ['rh', 'cb', 't5', 'pm']], GO = { z5: 5000, t5: 250, pm: 1000 }, GD = {}, tmpG = new Float32Array(BK.UX * BK.UY); let gKey = '';
const Z0 = { z: 4700, k: 0.02 };                                            // Fläche: Nullpunkt und Einheiten je Meter, je Wetterlage
function fields() {
  if (!WXR()) return; const k = S.cas + S.t.toFixed(3); if (k === gKey) return; const W = W0();
  if (!gKey.startsWith(S.cas)) { let a = 1e9, b = 0; for (const F of W.F.z5) for (const v of F) { a = Math.min(a, v); b = Math.max(b, v); } Z0.z = a; Z0.k = 25 / Math.max(850, b - a); PU.uZ.value.set(Z0.z - 5000, Z0.k); } gKey = k;
  GF.forEach((L, i) => { const D = GTX[i].image.data; L.forEach((f, c) => { BK.upsample(BK.mixT(W, f, S.t), tmpG); const o = GO[f] || 0; for (let q = 0; q < tmpG.length; q++) D[q * 4 + c] = T.DataUtils.toHalfFloat(tmpG[q] - o); }); GTX[i].needsUpdate = true; }); fKey = '';
}
const SH0 = 5, sheetY = z => SH0 + Math.max(0, z - Z0.z) * Z0.k, tropY = z => z * YK;
const GLU = `vec2 gu(vec2 u){ vec2 n = vec2(${BK.UX}.0, ${BK.UY}.0); return vec2(u.x * (n.x - 1.0) + 0.5, (1.0 - u.y) * (n.y - 1.0) + 0.5) / n; }`;

/* ---------- Zeichnen ---------- */
const PLW = COARSE ? 1920 : 2560, PLH = Math.round(PLW * 0.8), inkTex = canvasTex(PLW, PLH), ink5 = canvasTex(PLW, PLH), MAPG = group(scene), KM2 = PLW / (2 * BK.XW), PXx = x => (x + BK.XW) * KM2, PXy = n => (BK.NW - n) * KM2, PXp = p => [PXx(p[0]), PXy(p[1])];
const CLAY = {}; function coastLayer(dk) {                                // Küsten und Netz ändern sich nicht: einmal zeichnen
  const k = dk + '|' + COAST.length; if (CLAY[k]) return CLAY[k]; const c = document.createElement('canvas'); c.width = PLW; c.height = PLH; const g = c.getContext('2d'), fs = PLW / 82; g.lineJoin = 'round';
  g.beginPath(); for (const r of COAST) { r.forEach((q, i) => i ? g.lineTo(PXx(q[0]), PXy(q[1])) : g.moveTo(PXx(q[0]), PXy(q[1]))); g.closePath(); } g.strokeStyle = dk ? 'rgba(170,195,230,.75)' : 'rgba(70,85,105,.75)'; g.lineWidth = fs / 13; g.stroke();
  g.strokeStyle = dk ? 'rgba(150,180,225,.24)' : 'rgba(40,60,90,.2)'; g.lineWidth = fs / 22;
  for (let la = 20; la <= 80; la += 10) { const l = []; for (let lo = -100; lo <= 106; lo += 2) l.push(PXp(BK.proj(lo, la))); trace(g, l); g.stroke(); } for (let lo = -100; lo <= 110; lo += 10) { const l = []; for (let la = 15; la <= 80; la += 2.5) l.push(PXp(BK.proj(lo, la))); trace(g, l); g.stroke(); } return CLAY[k] = c;
}
// Linien eines Feldes mit Zahlen in der Linie
function lines(g, A, from, to, st, main, o) {
  const W = PLW, H = PLH, fs = o.fs, lab = [];
  for (let v = from; v <= to; v += st) for (const c of BK.contours(A, v)) {
    const P = c.P.map(PXp), k = main(v); if (o.halo) { g.strokeStyle = o.halo; g.lineWidth = fs * (k ? 0.34 : 0.24); trace(g, P, c.closed); g.stroke(); } g.strokeStyle = o.c; g.lineWidth = fs * (k ? 0.19 : 0.11) * (o.w || 1); trace(g, P, c.closed); g.stroke();
    const R = resample(P, fs * 1.2), n = R.length; if (n < 9) continue; const sp = phone() ? 36 : 50;
    for (let i = Math.round(n * 0.12), m = 0; i < n - 3 && m < 3; i++) { const p = R[i], q = R[Math.min(n - 1, i + 1)], e = Math.atan(Math.tan(Math.atan2(q[1] - p[1], q[0] - p[0]))); if (Math.abs(e) > 1.1 || p[0] < fs * 2 || p[0] > W - fs * 2 || p[1] < fs * 2 || p[1] > H - fs * 1.2 || lab.some(l => Math.hypot(l[0] - p[0], l[1] - p[1]) < fs * 4)) continue; lab.push([p[0], p[1], e, o.f(v)]); m++; i += sp; }
  }
  for (const l of lab) { g.save(); g.translate(l[0], l[1]); g.rotate(l[2]); txt(g, l[3], 0, 0, fs * 0.76, o.c, o.bg, 'center', 700); g.restore(); }
}
const CMIN = { z5L: 22, z5H: 12, pmL: 4, pmH: 3 };
const cent = (f, k) => WXR() ? BK.centres(S.cas, f, tq(), k, CMIN[f + k]).filter(c => Math.abs(c.x) < BK.XW * 0.93 && Math.abs(c.n) < BK.NW * 0.92 && (f !== 'pm' || hMap(c.x, c.n) < 0.9)).slice(0, 7) : [];
const cVal = (f, v) => f === 'z5' ? String(Math.round(v / 10)) : String(Math.round(v));
function drawCentres(g, f, fs, I) { for (const k of ['L', 'H']) for (const c of cent(f, k)) { const p = PXp([c.x, c.n]), co = k === 'L' ? (I.dk ? '#ff7a85' : COL.L) : (I.dk ? '#7db4ff' : COL.H); txt(g, k, p[0], p[1], fs * 1.9, co, I.halo); txt(g, cVal(f, c.v), p[0], p[1] + fs * 1.4, fs * 0.85, co, I.halo); } }
// Index: Bogen auf 60° N, rot wo die Westströmung umgekehrt ist
function drawIdx(g, fs, I) { const W = W0(), r = BK.blocked(S.cas, S.t), P = l => PXp(BK.proj(l, 60)); g.lineCap = 'butt'; W.lons.forEach((l, i) => { const p = []; for (let a = -1.5; a <= 1.5; a += 0.5) p.push(P(l + a)); const on = r[i] === '1'; g.strokeStyle = I.halo; g.lineWidth = fs * (on ? 1.05 : 0.5); trace(g, p); g.stroke(); g.strokeStyle = on ? '#e0364b' : I.dk ? '#9fb0c9' : '#5a6b80'; g.lineWidth = fs * (on ? 0.75 : 0.22); trace(g, p); g.stroke(); }); g.lineCap = 'round'; }
// Bahnen der Zentren bis zur gewählten Stunde kräftig, danach schwach
const trkSet = () => !WXR() || !S.trk ? [] : S.trk === 'pm' ? BK.tracks(S.cas, 'pm', 'L', 2).filter(l => l.reduce((a, c) => a + c.v, 0) / l.length < 1010) : S.trk === 'pmH' ? BK.tracks(S.cas, 'pm', 'H', 3) : BK.tracks(S.cas, 'z5', 'L', 25);
function drawTracks(g, fs, I) {
  const one = S.trk === 'cut', Q = (one ? trkSet().slice(0, 1) : trkSet().filter(l => BK.trackKm(l) > (S.trk === 'pm' ? 450 : 250)));
  for (const l of Q) { const P = l.map((c, j) => { const a = l[Math.max(0, j - 1)], b = l[Math.min(l.length - 1, j + 1)]; return PXp([(a.x + 2 * c.x + b.x) / 4, (a.n + 2 * c.n + b.n) / 4]); }), i = l.findIndex(c => c.t > S.t), k = i < 0 ? l.length : i; const st = (a, b, al) => { if (b - a < 2) return; g.globalAlpha = al; g.strokeStyle = I.halo; g.lineWidth = fs * 0.55; trace(g, P.slice(a, b)); g.stroke(); g.strokeStyle = '#d6246e'; g.lineWidth = fs * 0.3; trace(g, P.slice(a, b)); g.stroke(); }; st(Math.max(0, k - 1), l.length, 0.35); st(0, k, 1); g.globalAlpha = 1;
    l.forEach((c, j) => { if (c.t % 24) return; g.globalAlpha = c.t <= S.t ? 1 : 0.4; g.beginPath(); g.arc(P[j][0], P[j][1], fs * 0.3, 0, TAU); g.fillStyle = '#d6246e'; g.fill(); if (one || l.length > 6) txt(g, String(BK.date(S.cas, c.t).getUTCDate()), P[j][0], P[j][1] - fs * 0.95, fs * 0.85, '#d6246e', I.halo); }); g.globalAlpha = 1; }
}
const setup = (g, dk) => { g.clearRect(0, 0, PLW, PLH); g.setLineDash([]); g.globalAlpha = 1; g.lineJoin = g.lineCap = 'round'; const I = inkC(dk); I.dk = dk; return I; };
function draw500(g, fs, I, t) { lines(g, BK.grid(S.cas, 'z5', t), 4640, 6000, 40, v => v % 160 === 0 || v === 5520, { fs, c: I.dk ? '#eaf1fb' : '#14233a', bg: I.dk ? 'rgba(17,28,48,.9)' : 'rgba(250,250,246,.92)', f: v => String(v / 10) }); }
function drawInk(t, dk, five, sfc, air) {
  const g = inkTex.g, I = setup(g, dk), fs = PLW / (phone() ? 54 : 78); g.drawImage(coastLayer(dk), 0, 0); if (!WXR()) return;
  if (sfc) lines(g, BK.grid(S.cas, 'pm', t), 936, 1060, 4, v => v % 20 === 0, { fs, c: five ? '#d97706' : dk ? '#b9cbe6' : '#41556f', bg: dk ? 'rgba(17,28,48,.9)' : 'rgba(250,250,246,.92)', f: String, w: 0.95 });
  if (five) draw500(g, fs, I, t); if (!air || S.view === 'sky') { if (S.idx) drawIdx(g, fs, I); if (S.trk) drawTracks(g, fs, I); } if (S.ctr && !air) drawCentres(g, five ? 'z5' : 'pm', fs, I);
  if (!air) { const z = fs * 0.86, head = [[five ? (sfc ? '500 hPa AND SURFACE' : '500 hPa ANALYSIS') : 'SURFACE ANALYSIS', 800], [`VALID ${BK.dateS(S.cas, t).replace(',', '').toUpperCase()}`, 800], [five ? 'CONTOURS EVERY 4 dam' : 'ISOBARS EVERY 4 hPa', 600]]; let w = 0; for (const [s, b] of head) { FT(g, z, b); w = Math.max(w, g.measureText(s).width); } g.fillStyle = I.bg; g.fillRect(fs * 0.5, fs * 0.5, w + z * 1.2, z * 4.3); g.strokeStyle = I.ink; g.lineWidth = fs * 0.07; g.strokeRect(fs * 0.5, fs * 0.5, w + z * 1.2, z * 4.3); head.forEach(([s, b], i) => txt(g, s, fs * 0.5 + z * 0.6, fs * 0.5 + z * (0.95 + i * 1.22), z, I.ink, '', 'left', b)); }
}
function drawSheetInk(t) { const g = ink5.g, I = setup(g, false), fs = PLW / (phone() ? 50 : 70); g.globalAlpha = 0.45; g.drawImage(coastLayer(false), 0, 0); g.globalAlpha = 1; if (!WXR()) return; draw500(g, fs, I, t); if (S.idx) drawIdx(g, fs, I); if (S.trk) drawTracks(g, fs, I); }

/* ---------- Die Platte ---------- */
const PU = { uCol: { value: TEX.col }, uH: { value: TEX.h }, uInk: { value: inkTex.t }, uInk5: { value: ink5.t }, uG0: { value: GTX[0] }, uG2: { value: GTX[2] }, uPaper: { value: 1 }, uDark: { value: 0 }, uLift: { value: 0 }, uRel: { value: 0 }, uF0: { value: null }, uF1: { value: null }, uF2: { value: null }, uInkA: { value: 1 }, uCut: { value: 200 }, uCutB: { value: -200 }, uZ: { value: new T.Vector2(-300, 0.02) }, uTemp: { value: 0 }, uJet: { value: 0 }, uTrop: { value: 0 }, uAir: { value: 0 }, uRg: { value: new T.Vector2(-40, -5) } };
for (const c of [inkTex, ink5]) { c.t.premultiplyAlpha = true; c.t.generateMipmaps = true; c.t.minFilter = T.LinearMipmapLinearFilter; }
const plate = new T.Mesh(new T.PlaneGeometry(200, 160, COARSE ? 260 : 400, COARSE ? 208 : 320).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: PU, side: T.DoubleSide,
  vertexShader: `uniform sampler2D uH; uniform float uLift; varying vec2 vUv; void main(){ vUv = uv; float r = texture2D(uH, uv).r; vec3 q = position; q.y = r * r * 4.8 * ${TK.toFixed(2)} * uLift; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `uniform sampler2D uCol, uH, uInk, uF0, uF1, uF2; uniform float uPaper, uDark, uLift, uInkA, uAir; varying vec2 vUv;
void main(){ vec3 c = texture2D(uCol, vUv).rgb; float w = texture2D(uH, vUv).g; c = pow(c, vec3(mix(0.74, 0.62, w))) * 1.05; c = mix(c, c * 0.82 + vec3(0.02, 0.07, 0.13), w);
  vec2 s = vUv + vec2(0.008, -0.010) * uAir; float a = texture2D(uF0, s).y + texture2D(uF1, s).y + texture2D(uF2, s).x * 0.5; c *= 1.0 - 0.38 * uAir * (1.0 - exp(-a * 1.3)); c *= mix(1.0, 0.55, uDark);
  vec3 pa = mix(mix(vec3(0.975, 0.965, 0.93), vec3(0.86, 0.915, 0.955), smoothstep(0.35, 0.65, w)), mix(vec3(0.15, 0.21, 0.32), vec3(0.075, 0.12, 0.205), smoothstep(0.35, 0.65, w)), uDark); c = mix(c, pa, uPaper);
  vec4 k = texture2D(uInk, vUv) * uInkA; c = c * (1.0 - k.a) + k.rgb; float e = min(min(vUv.x, 1.0 - vUv.x) * 1.25, min(vUv.y, 1.0 - vUv.y)); gl_FragColor = vec4(mix(mix(vec3(0.93), vec3(0.4, 0.5, 0.65), uDark), c, smoothstep(0.002, 0.004, e)), 1.0); }` }));
MAPG.add(plate); const plinth = mesh(new T.BoxGeometry(200, 3, 160), new T.MeshBasicMaterial({ color: 0x24344a }), MAPG, [0, -1.56, 0]);

/* ---------- Die 500-hPa-Fläche ---------- */
const sheet = new T.Mesh(new T.PlaneGeometry(200, 160, COARSE ? 200 : 300, COARSE ? 160 : 240).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: PU, side: T.DoubleSide, transparent: true,
  vertexShader: `uniform sampler2D uG0; uniform float uRel; uniform vec2 uZ; varying vec2 vUv; varying vec3 vN; varying float vZ; ${GLU} float hy(vec2 u){ return ${SH0}.0 + max(0.0, texture2D(uG0, gu(u)).r - uZ.x) * uZ.y; }
void main(){ vUv = uv; vZ = texture2D(uG0, gu(uv)).r; vec3 q = position; q.y = hy(uv) * uRel + 0.12; vec2 e = vec2(0.007, 0.00875); float dx = hy(uv + vec2(e.x, 0.0)) - hy(uv - vec2(e.x, 0.0)), dz = hy(uv - vec2(0.0, e.y)) - hy(uv + vec2(0.0, e.y)); vN = normalize(vec3(-dx * uRel / 2.8, 1.0, -dz * uRel / 2.8)); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `uniform sampler2D uInk5, uG0, uG2; uniform float uRel, uDark, uTemp, uJet; uniform vec2 uZ, uRg; varying vec2 vUv; varying vec3 vN; varying float vZ; ${GLU}
vec3 ramp(float v){ vec3 c = mix(vec3(0.16, 0.30, 0.68), vec3(0.36, 0.64, 0.92), smoothstep(0.0, 0.3, v)); c = mix(c, vec3(0.93, 0.95, 0.93), smoothstep(0.3, 0.55, v)); c = mix(c, vec3(0.98, 0.74, 0.38), smoothstep(0.55, 0.8, v)); return mix(c, vec3(0.90, 0.40, 0.24), smoothstep(0.8, 1.0, v)); }
void main(){ float h = clamp((vZ - uZ.x) * uZ.y / 25.0, 0.0, 1.0), tc = (texture2D(uG2, gu(vUv)).b - 23.15 - uRg.x) / (uRg.y - uRg.x); vec3 c = ramp(mix(h, clamp(tc, 0.0, 1.0), uTemp)); vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float l = dot(n, normalize(vec3(-0.55, 0.6, -0.25))); c *= 0.50 + 0.62 * clamp(l, 0.0, 1.0) + 0.10; c = mix(c, c * 0.72, uDark);
  float kt = length(texture2D(uG0, gu(vUv)).ba) * 1.944; c = mix(c, vec3(0.80, 0.10, 0.42), uJet * smoothstep(74.0, 84.0, kt) * 0.62); c = mix(c, vec3(0.45, 0.04, 0.30), uJet * smoothstep(114.0, 124.0, kt) * 0.6);
  vec4 k = texture2D(uInk5, vUv); c = c * (1.0 - k.a) + k.rgb; float e = min(min(vUv.x, 1.0 - vUv.x) * 1.25, min(vUv.y, 1.0 - vUv.y)); c = mix(vec3(1.0), c, smoothstep(0.0015, 0.003, e)); gl_FragColor = vec4(c, 0.93 * smoothstep(0.0, 0.25, uRel)); }` })); sheet.renderOrder = 9; sheet.visible = false; MAPG.add(sheet);
/* ---------- Die Tropopause ---------- */
const tropM = new T.Mesh(sheet.geometry, new T.ShaderMaterial({ uniforms: PU, side: T.DoubleSide, transparent: true,
  vertexShader: `uniform sampler2D uG0; uniform float uTrop; varying vec2 vUv; varying float vK; varying vec3 vN; ${GLU} float hy(vec2 u){ return texture2D(uG0, gu(u)).g; } void main(){ vUv = uv; vK = hy(uv); vec3 q = position; q.y = vK * ${YK.toFixed(3)} * mix(0.6, 1.0, uTrop); vec2 e = vec2(0.009, 0.01125); vN = normalize(vec3(-(hy(uv + vec2(e.x, 0.0)) - hy(uv - vec2(e.x, 0.0))) / 3.4, 1.0, -(hy(uv - vec2(0.0, e.y)) - hy(uv + vec2(0.0, e.y))) / 3.4)); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `uniform float uTrop, uDark; varying vec2 vUv; varying float vK; varying vec3 vN; void main(){ float v = clamp((vK - 5.0) / 9.0, 0.0, 1.0); vec3 c = mix(vec3(0.33, 0.07, 0.52), vec3(0.62, 0.36, 0.86), smoothstep(0.0, 0.4, v)); c = mix(c, vec3(0.90, 0.84, 0.98), smoothstep(0.4, 1.0, v)); vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; c *= 0.55 + 0.6 * clamp(dot(n, normalize(vec3(-0.5, 0.65, -0.3))), 0.0, 1.0); float f = fract(vK), w = fwidth(vK) * 1.1, l = 1.0 - smoothstep(0.0, w, min(f, 1.0 - f)); c = mix(c, vec3(1.0), 0.42 * l); c = mix(c, c * 0.75, uDark); float e = min(min(vUv.x, 1.0 - vUv.x) * 1.25, min(vUv.y, 1.0 - vUv.y)); if (e < 0.0025) c = vec3(1.0); gl_FragColor = vec4(c, 0.86 * uTrop); }` })); tropM.renderOrder = 9; tropM.visible = false; MAPG.add(tropM);

let inkKey = '', ink5Key = '';
const tq = () => { const h = S.play ? 2 : 0.5; return clamp(Math.round(S.t / h) * h, 0, WXR() ? W0().end : 1e3); };
const relAt = (x, n) => { if (!WXR()) return 0; if (S.rel > 0.01) return sheetY(BK.val(S.cas, 'z5', S.t, x, n)) * S.rel; if (S.trop > 0.01) return tropY(BK.val(S.cas, 'zt', S.t, x, n)) * S.trop; return hMap(x, n) * TK * S.lift; };
const v5 = () => S.view === 'relief';
function drawPlate() {
  const t = tq(), air = S.view !== 'chart', dk = isDark() || air, five = !air && S.lay !== 'sfc', sfc = air || S.lay !== '500';
  const key = [S.cas, WXR(), t, S.view, S.lay, S.idx, S.trk, S.trk && S.t.toFixed(1), S.ctr, dk, phone(), COAST.length].join(); if (key !== inkKey) { inkKey = key; drawInk(t, dk, five, sfc, air); inkTex.t.needsUpdate = true; dirty = true; }
  if (S.rel > 0.01 || v5()) { const k = [S.cas, WXR(), t, S.idx, S.trk, S.trk && S.t.toFixed(1), phone(), COAST.length].join(); if (k !== ink5Key) { ink5Key = k; drawSheetInk(t); ink5.t.needsUpdate = true; } }
}
