// Die Platte: Europa als Karte oder Land, die Alpen als Gelände oder in Gitterzellen. Darauf die Linien der Läufe; darüber eine Fläche für Fehler und Wahrscheinlichkeit.
const TL = new T.TextureLoader(), texLoad = [];
function loadTex(u) { const t = TL.load(u, () => { dirty = true; texLoad.forEach(f => f(t)); }, undefined, () => console.warn('Bild fehlt', u)); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.anisotropy = 8; return t; }
const TEX = { col: loadTex('../blocking/karte.webp'), h: loadTex('../blocking/karte-hoehe.webp'), ac: null, ah: null };
const loadAlps = () => { if (!TEX.ac) { TEX.ac = loadTex('alpen.webp'); TEX.ah = loadTex('alpen-hoehe.webp'); PU.uColA.value = TEX.ac; PU.uHA.value = TEX.ah; } };
// Höhe und Wasser an einem Ort aus den Höhenkarten (R = Wurzel aus h/4,8 km, G = Wasser)
const HG = {};
texLoad.push(t => {
  const k = t === TEX.h ? 'eu' : t === TEX.ah ? 'al' : ''; if (!k) return; const c = document.createElement('canvas'), im = t.image; c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  try { HG[k] = { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; } catch (e) { console.warn('Höhen', e); } if (k === 'eu') { FC.network(isSea0); obsK = ''; } inkKey = ''; if (typeof refresh === 'function' && booted) refresh();
});
const hIdx = (H, u, v) => (clamp(Math.floor(v * H.h), 0, H.h - 1) * H.w + clamp(Math.floor(u * H.w), 0, H.w - 1)) * 4;
const isSea0 = (x, n) => HG.eu.d[hIdx(HG.eu, x / (2 * FC.XW) + 0.5, 0.5 - n / (2 * FC.NW)) + 1] < 128;     // true über Land
const hEu = (x, n) => { if (!HG.eu) return 0; const r = HG.eu.d[hIdx(HG.eu, x / (2 * FC.XW) + 0.5, 0.5 - n / (2 * FC.NW))] / 255; return r * r * 4.8; };
const hAl = (x, n) => { if (!HG.al) return 0; const r = HG.al.d[hIdx(HG.al, x / FC.AW + 0.5, 0.5 - n / FC.AH)] / 255; return r * r * 4.8; };
function decodeLand(s) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', TB = new Uint8Array(128); for (let i = 0; i < 64; i++) TB[A.charCodeAt(i)] = i;
  let i = 0, x = 0, y = 0; const rings = []; const num = () => { let r = 0, sh = 0, b; do { b = TB[s.charCodeAt(i++) & 127]; r |= (b & 31) << sh; sh += 5; } while (b & 32 && i < s.length); return r; }, zz = () => { const v = num(); return v & 1 ? -((v + 1) >> 1) : v >> 1; };
  while (i < s.length) { const n = num(), r = []; for (let k = 0; k < n; k++) { x += zz(); y += zz(); r.push([x / 50, y / 50]); } if (r.length > 2) rings.push(r); } return rings;
}
let COAST = []; try { COAST = decodeLand(window.LAND).map(r => r.filter(q => q[1] > 5 && q[1] < 86 && Math.abs(q[0] - 3) < 110).map(q => FC.proj(q[0], q[1]))).filter(r => r.length > 2 && r.some(q => Math.abs(q[0]) < FC.XW && Math.abs(q[1]) < FC.NW)); } catch (e) { console.warn('land', e); }

/* ---------- Zeichnen: Hilfen ---------- */
const FT = (g, z, b) => { g.font = `${b || 700} ${z}px Inter, system-ui, sans-serif`; };
const inkC = d => (d === undefined ? isDark() : d) ? { ink: '#f2f6fc', halo: 'rgba(14,24,42,.92)', bg: 'rgba(16,28,50,.96)', mut: '#9fb0c9', pan: '#0f1b31', grid: '#22355a', iso: '#9db4d4', red: '#ff8a94', grn: '#5fe08e', amb: '#f5c04a', blu: '#8cc0ff' } : { ink: '#101a28', halo: 'rgba(255,255,255,.94)', bg: 'rgba(255,255,255,.96)', mut: '#5a6b80', pan: '#eef4fb', grid: '#d5dfeb', iso: '#41556f', red: '#d02036', grn: '#0b8043', amb: '#a16207', blu: '#1d6fe0' };
function trace(g, P, closed) { g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (closed) g.closePath(); }
function resample(P, st) { const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = cum[cum.length - 1], n = Math.max(3, Math.round(L / st)), R = []; let j = 0; for (let i = 0; i <= n; i++) { const d = L * i / n; while (j < cum.length - 2 && cum[j + 1] < d) j++; const u = (d - cum[j]) / ((cum[j + 1] - cum[j]) || 1); R.push([lerp(P[j][0], P[j + 1][0], u), lerp(P[j][1], P[j + 1][1], u)]); } return R; }
function txt(g, s, x, y, z, c, halo, al, b) { FT(g, z, b || 800); g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (halo) { g.strokeStyle = halo; g.lineWidth = z * 0.32; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); }
// glatte Linie aus groben Punkten (Chaikin)
const chaikin = (P, cl, n) => { for (let k = 0; k < (n || 2); k++) { const o = cl ? [] : [P[0]]; for (let i = 0; i < P.length - (cl ? 0 : 1); i++) { const a = P[i], b = P[(i + 1) % P.length]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } if (!cl) o.push(P[P.length - 1]); P = o; } return P; };
const rough = (A, v) => FC.contours(A, v, FC.GX, FC.GY).map(c => ({ P: chaikin(c.P, c.closed), closed: c.closed }));

/* ---------- Zeichnen ---------- */
const PLW = COARSE ? 1920 : 2560, PLH = Math.round(PLW * 0.8), inkTex = canvasTex(PLW, PLH), MAPG = group(scene), KM2 = PLW / (2 * FC.XW), PXp = p => [(p[0] + FC.XW) * KM2, (FC.NW - p[1]) * KM2];
const CLAY = {}; function coastLayer(dk) {                                    // Küsten und Netz ändern sich nicht: einmal zeichnen
  const k = dk + '|' + COAST.length; if (CLAY[k]) return CLAY[k]; const c = document.createElement('canvas'); c.width = PLW; c.height = PLH; const g = c.getContext('2d'), fs = PLW / 82; g.lineJoin = 'round';
  g.beginPath(); for (const r of COAST) { r.forEach((q, i) => { const p = PXp(q); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); } g.strokeStyle = dk ? 'rgba(170,195,230,.75)' : 'rgba(70,85,105,.75)'; g.lineWidth = fs / 13; g.stroke();
  g.strokeStyle = dk ? 'rgba(150,180,225,.2)' : 'rgba(40,60,90,.16)'; g.lineWidth = fs / 22;
  for (let la = 20; la <= 80; la += 10) { const l = []; for (let lo = -100; lo <= 106; lo += 2) l.push(PXp(FC.proj(lo, la))); trace(g, l); g.stroke(); } for (let lo = -100; lo <= 110; lo += 10) { const l = []; for (let la = 15; la <= 80; la += 2.5) l.push(PXp(FC.proj(lo, la))); trace(g, l); g.stroke(); } return CLAY[k] = c;
}
const setup = (g, dk) => { g.clearRect(0, 0, PLW, PLH); g.setLineDash([]); g.globalAlpha = 1; g.lineJoin = g.lineCap = 'round'; const I = inkC(dk); I.dk = dk; return I; };
// Linien eines Feldes, mit Zahlen in der Linie
function isoLines(g, A, from, to, st, o) {
  const fs = o.fs, U = FC.upsample(A), lab = [];
  for (let v = from; v <= to; v += st) for (const c of FC.contours(U, v)) { const P = c.P.map(PXp); if (o.halo) { g.strokeStyle = o.halo; g.lineWidth = fs * (o.w || 0.12) * 2.4; trace(g, P, c.closed); g.stroke(); } g.strokeStyle = o.c; g.lineWidth = fs * (o.w || 0.12); trace(g, P, c.closed); g.stroke(); if (o.f) { const R = resample(P, fs * 1.2), n = R.length; if (n < 12) continue; for (let i = Math.round(n * 0.2); i < n - 3; i += 60) { const p = R[i], q = R[i + 1], e = Math.atan(Math.tan(Math.atan2(q[1] - p[1], q[0] - p[0]))); if (Math.abs(e) > 1.1 || p[0] < fs * 2 || p[0] > PLW - fs * 2 || p[1] < fs * 2 || p[1] > PLH - fs * 2 || lab.some(l => Math.hypot(l[0] - p[0], l[1] - p[1]) < fs * 5)) continue; lab.push([p[0], p[1], e, o.f(v)]); } } }
  for (const l of lab) { g.save(); g.translate(l[0], l[1]); g.rotate(l[2]); txt(g, l[3], 0, 0, fs * 0.8, o.c, o.bg, 'center', 700); g.restore(); }
}
function head(g, fs, I, L) { const z = fs * 0.86; let w = 0; L.forEach((s, i) => { FT(g, z, i ? 600 : 800); w = Math.max(w, g.measureText(s).width); }); g.fillStyle = I.bg; g.fillRect(fs * 0.5, fs * 0.5, w + z * 1.2, z * (0.7 + L.length * 1.22)); g.strokeStyle = I.ink; g.lineWidth = fs * 0.07; g.strokeRect(fs * 0.5, fs * 0.5, w + z * 1.2, z * (0.7 + L.length * 1.22)); L.forEach((s, i) => txt(g, s, fs * 0.5 + z * 0.6, fs * 0.5 + z * (0.95 + i * 1.22), z, I.ink, '', 'left', i ? 600 : 800)); }
// Streuung als Farbe unter die Linien malen
const HEAT = [[0, [255, 244, 214, 0]], [0.2, [255, 226, 150, 130]], [0.45, [248, 160, 70, 185]], [0.75, [220, 60, 60, 205]], [1, [130, 20, 90, 220]]], heat = u => { u = clamp(u, 0, 1); for (let i = 1; i < HEAT.length; i++) if (u <= HEAT[i][0]) { const [a, A] = HEAT[i - 1], [b, B2] = HEAT[i], k = (u - a) / (b - a); return A.map((v, j) => lerp(v, B2[j], k)); } return HEAT[4][1]; };
function paint(g, A, f) { const U = FC.upsample(A), c = document.createElement('canvas'); c.width = FC.UX; c.height = FC.UY; const q = c.getContext('2d'), im = q.createImageData(FC.UX, FC.UY); for (let i = 0; i < U.length; i++) { const k = f(U[i]); for (let j = 0; j < 4; j++) im.data[i * 4 + j] = k[j]; } q.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, PLW, PLH); }
const spMax = () => S.t < 60 ? 6 : 16;
function drawInk() {
  const flat = S.view === 'lines' || S.view === 'chart', dk = isDark() || !flat && S.view === 'sky', g = inkTex.g, I = setup(g, dk), fs = PLW / (phone() ? 52 : 76), R = R0(); if (S.mode === 'grid' || S.mode === 'chaos') return; if (S.view === 'lines' && R && S.map === 'mean') paint(g, FC.stats(FC.runsAt(R, 'pm', tq())).s, v => heat(v / 16)); g.drawImage(coastLayer(dk), 0, 0); if (!R) return;
  if (S.mode === 'ens' && S.view === 'lines') {
    const t = tq(), hs = Math.round(t); if (S.map === 'mean') { const q = FC.stats(FC.runsAt(R, 'pm', t)); isoLines(g, q.m, 936, 1060, 4, { fs, c: I.ink, bg: I.halo, f: String }); if (S.tru) isoLines(g, FC.member(R, 'pm', 50, t), 936, 1060, 8, { fs, c: COL.tru, w: 0.16 }); head(g, fs, I, ['MEAN OF 50 RUNS: PRESSURE', FC.dateS(R, t).toUpperCase(), `+${hs} H`]); }
    else {
      const [a, b] = CS().sp, F = FC.runsAt(R, 'z5', t); g.globalAlpha = dk ? 0.62 : 0.5; for (const [v, co] of [[a, dk ? '#7db4ff' : '#1d6fe0'], [b, dk ? '#ffb27a' : '#e8590c']]) F.forEach(A => { g.strokeStyle = co; g.lineWidth = fs * 0.1; for (const c of rough(A, v)) { trace(g, c.P.map(PXp), c.closed); g.stroke(); } }); g.globalAlpha = 1;
      if (S.hi >= 0) for (const v of [a, b]) for (const c of rough(F[S.hi], v)) { g.strokeStyle = I.ink; g.lineWidth = fs * 0.26; trace(g, c.P.map(PXp), c.closed); g.stroke(); }
      if (S.tru) { const A = FC.member(R, 'z5', 50, t); for (const v of [a, b]) for (const c of rough(A, v)) { const P = c.P.map(PXp); g.strokeStyle = I.halo; g.lineWidth = fs * 0.62; trace(g, P, c.closed); g.stroke(); g.strokeStyle = COL.tru; g.lineWidth = fs * 0.36; trace(g, P, c.closed); g.stroke(); } }
      head(g, fs, I, [`500 hPa: ${a / 10} AND ${b / 10} dam`, FC.dateS(R, t).toUpperCase(), `+${hs} H, 50 RUNS`]);
    }
  } else if (S.view === 'sky') isoLines(g, FC.member(R, 'pm', S.tru ? 50 : S.mem, R.tT), 936, 1060, 4, { fs, c: 'rgba(235,243,255,.9)', bg: 'rgba(20,34,58,.85)', f: String, w: 0.1 });
  else if (S.mode === 'obs' && S.view === 'chart') { const O = obsNow(); isoLines(g, O.truth, 4800, 6000, 80, { fs, c: COL.tru, w: 0.2, halo: I.halo }); isoLines(g, O.A, 4800, 6000, 80, { fs, c: dk ? '#8cc0ff' : '#1d6fe0', bg: I.halo, f: v => String(v / 10), w: 0.15 }); head(g, fs, I, [S.net ? '500 hPa ANALYSIS' : '500 hPa FIRST GUESS', `ERROR ${Math.round(O.e1)} m`]); }
}

/* ---------- Die Platte ---------- */
const CELLT = () => { const t = new T.DataTexture(new Float32Array(4), 1, 1, T.RedFormat, T.FloatType); t.minFilter = t.magFilter = T.NearestFilter; return t; };
const PU = { uCol: { value: TEX.col }, uH: { value: TEX.h }, uColA: { value: null }, uHA: { value: null }, uAlp: { value: 0 }, uInk: { value: inkTex.t }, uPaper: { value: 1 }, uDark: { value: 0 }, uLift: { value: 0 }, uTK: { value: TK }, uCell: { value: 0 }, uCT: { value: CELLT() }, uCN: { value: new T.Vector3(1, 1, 100) }, uCutZ: { value: 1e3 } };
inkTex.t.premultiplyAlpha = true; inkTex.t.generateMipmaps = true; inkTex.t.minFilter = T.LinearMipmapLinearFilter;
const CELLG = `uniform sampler2D uCT; uniform vec3 uCN; ivec2 cId(vec2 uv){ vec2 k = vec2(uv.x * ${FC.AW.toFixed(1)}, (1.0 - uv.y) * ${FC.AH.toFixed(2)}) / uCN.z; return ivec2(min(floor(k), uCN.xy - 1.0)); } float cH(vec2 uv){ return texelFetch(uCT, cId(uv), 0).r; }`;
const plate = new T.Mesh(new T.PlaneGeometry(200, 160, COARSE ? 320 : 600, COARSE ? 256 : 480).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: PU, side: T.DoubleSide, extensions: { derivatives: true }, glslVersion: T.GLSL3,
  vertexShader: `precision highp float; uniform sampler2D uH, uHA; uniform float uLift, uTK, uAlp, uCell; ${CELLG} out vec2 vUv; out vec3 vP; void main(){ vUv = uv; float r = uAlp > 0.5 ? texture(uHA, uv).r : texture(uH, uv).r; float h = r * r * 4.8; if (uCell > 0.001) h = mix(h, cH(uv), uCell); vec3 q = position; q.y = h * uTK * uLift; vP = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `precision highp float; uniform sampler2D uCol, uH, uColA, uHA, uInk; uniform float uPaper, uDark, uLift, uAlp, uCell, uCutZ, uTK; ${CELLG} in vec2 vUv; in vec3 vP; out vec4 o;
vec3 tint(float h){ vec3 c = mix(vec3(0.42, 0.62, 0.38), vec3(0.78, 0.76, 0.50), smoothstep(0.3, 1.1, h)); c = mix(c, vec3(0.66, 0.50, 0.38), smoothstep(1.0, 2.1, h)); return mix(c, vec3(0.97, 0.97, 0.98), smoothstep(2.0, 3.1, h)); }
void main(){ if (vP.z > uCutZ) discard; vec3 c; float e = min(min(vUv.x, 1.0 - vUv.x) * 1.25, min(vUv.y, 1.0 - vUv.y));
  if (uAlp > 0.5) { c = texture(uColA, vUv).rgb; float w = texture(uHA, vUv).g; c = pow(c, vec3(0.62)) * 1.02; vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); if (n.y < 0.0) n = -n; float l = dot(n, normalize(vec3(-0.5, 0.75, -0.3)));
    if (uCell > 0.001) { float h = vP.y / max(uTK * uLift, 0.01); vec3 t = tint(h) * (0.55 + 0.5 * clamp(l, 0.0, 1.0)); vec2 k = vec2(vUv.x * ${FC.AW.toFixed(1)}, (1.0 - vUv.y) * ${FC.AH.toFixed(2)}) / uCN.z, d = min(fract(k), 1.0 - fract(k)) / fwidth(k); float g = 1.0 - smoothstep(0.6, 1.6, min(d.x, d.y)); g *= smoothstep(3.0, 9.0, 1.0 / max(fwidth(k).x, fwidth(k).y)); t = mix(t, vec3(0.12, 0.18, 0.28), g * 0.55); c = mix(c, t, smoothstep(0.0, 0.7, uCell)); }
    c *= mix(1.0, 0.6, uDark); o = vec4(mix(vec3(0.93), c, smoothstep(0.001, 0.002, e)), 1.0); return; }
  c = texture(uCol, vUv).rgb; float w = texture(uH, vUv).g; c = pow(c, vec3(mix(0.74, 0.62, w))) * 1.05; c = mix(c, c * 0.82 + vec3(0.02, 0.07, 0.13), w); c *= mix(1.0, 0.55, uDark);
  vec3 pa = mix(mix(vec3(0.975, 0.965, 0.93), vec3(0.86, 0.915, 0.955), smoothstep(0.35, 0.65, w)), mix(vec3(0.15, 0.21, 0.32), vec3(0.075, 0.12, 0.205), smoothstep(0.35, 0.65, w)), uDark); c = mix(c, pa, uPaper);
  vec4 k = texture(uInk, vUv); c = c * (1.0 - k.a) + k.rgb; o = vec4(mix(mix(vec3(0.93), vec3(0.4, 0.5, 0.65), uDark), c, smoothstep(0.002, 0.004, e)), 1.0); }` }));
MAPG.add(plate); const plinth = mesh(new T.BoxGeometry(200, 3, 160), new T.MeshBasicMaterial({ color: 0x24344a }), MAPG, [0, -1.56, 0]);

/* ---------- Die Fläche: Fehler (Berg = zu hoch, Tal = zu tief) oder Wahrscheinlichkeit ---------- */
const SHT = new T.DataTexture(new Float32Array(FC.UX * FC.UY), FC.UX, FC.UY, T.RedFormat, T.FloatType), SHU = { uS: { value: SHT }, uK: { value: 1 }, uB: { value: 0 }, uM: { value: 0 }, uR: { value: 1 }, uDark: PU.uDark, uCoast: { value: null } };
const sheet = new T.Mesh(new T.PlaneGeometry(200, 160, FC.UX - 1, FC.UY - 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: SHU, side: T.DoubleSide, transparent: true, glslVersion: T.GLSL3,
  vertexShader: `precision highp float; uniform sampler2D uS; uniform float uK, uB; out vec2 vUv; out float vS; out vec3 vN; float f(ivec2 p){ return texelFetch(uS, clamp(p, ivec2(0), ivec2(${FC.UX - 1}, ${FC.UY - 1})), 0).r; } void main(){ vUv = uv; ivec2 p = ivec2(round(vec2(uv.x * ${FC.UX - 1}.0, (1.0 - uv.y) * ${FC.UY - 1}.0))); vS = f(p); vec3 q = position; q.y = uB + vS * uK; float d = 2.0 * 200.0 / ${FC.UX - 1}.0; vN = normalize(vec3(-(f(p + ivec2(1, 0)) - f(p - ivec2(1, 0))) * uK / d, 1.0, -(f(p + ivec2(0, 1)) - f(p - ivec2(0, 1))) * uK / d)); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `precision highp float; uniform float uM, uR, uDark; uniform sampler2D uCoast; in vec2 vUv; in float vS; in vec3 vN; out vec4 o;
void main(){ vec3 c; float a = 0.93; if (uM < 0.5) { float u = clamp(vS / uR, -1.0, 1.0), k = pow(abs(u), 0.8); c = mix(vec3(0.95, 0.96, 0.97), u > 0.0 ? vec3(0.88, 0.27, 0.20) : vec3(0.13, 0.38, 0.86), k); a = mix(0.62, 0.95, smoothstep(0.02, 0.25, k)); }
  else { float u = clamp(vS, 0.0, 1.0); c = mix(vec3(0.96, 0.96, 0.92), vec3(0.99, 0.85, 0.45), smoothstep(0.0, 0.25, u)); c = mix(c, vec3(0.95, 0.50, 0.18), smoothstep(0.25, 0.55, u)); c = mix(c, vec3(0.78, 0.10, 0.30), smoothstep(0.55, 0.95, u)); a = mix(0.35, 0.96, smoothstep(0.0, 0.08, u)); }
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; c *= 0.58 + 0.5 * clamp(dot(n, normalize(vec3(-0.55, 0.65, -0.3))), 0.0, 1.0); c = mix(c, c * 0.8, uDark); float st = uM < 0.5 ? vS / (uR * 0.25) : vS * 5.0, w = fwidth(st) * 1.1, l = 1.0 - smoothstep(0.0, w, abs(fract(st + 0.5) - 0.5)); if (abs(st) > 0.5 && (uM < 0.5 || vS < 0.985)) c = mix(c, vec3(1.0), 0.45 * l); vec4 k = texture(uCoast, vUv); c = mix(c, vec3(0.08, 0.13, 0.22), k.a * 0.75); o = vec4(c, a); }` }));
sheet.renderOrder = 9; sheet.visible = false; MAPG.add(sheet);
{ const w = canvasTex(1280, 1024); SHU.uCoast.value = w.t; let n = -1; sheet.onBeforeRender = () => { if (n === COAST.length) return; n = COAST.length; const g = w.g; g.setTransform(1280 / PLW, 0, 0, 1280 / PLW, 0, 0); g.beginPath(); for (const r of COAST) { r.forEach((q, i) => { const p = PXp(q); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); } g.strokeStyle = '#101c30'; g.lineWidth = PLW / 600; g.stroke(); w.t.needsUpdate = true; }; }
let shA = null;                                                             // Werte der Fläche, gesetzt in 40-laeufe.js
const sheetAt = (x, n) => shA ? SHU.uB.value + FC.bil(shA, FC.UX, FC.UY, x, n) * SHU.uK.value : 0;

let inkKey = '';
const tq = () => { const h = S.play ? 3 : 1; return clamp(Math.round(S.t / h) * h, 0, 240); };
function drawPlate() { const key = [S.mode, S.view, S.cas, RDY(), S.view === 'lines' ? tq() : 0, S.map, S.hi, S.tru, S.mem, S.net, phone(), isDark(), COAST.length, HG.eu ? 1 : 0].join(); if (key !== inkKey) { inkKey = key; drawInk(); inkTex.t.needsUpdate = true; dirty = true; } }

/* ---------- Analyse ---------- */
let obsK = '', obsV = null;
function obsNow() { const k = S.cas + S.net + (FC.OBS ? 1 : 0); if (k === obsK) return obsV; const R = R0(); obsK = k; const truth = FC.member(R, 'z5', 50, 120), first = FC.member(R, 'z5', R.first === undefined ? (R.first = bestFirst(R)) : R.first, 120), O = FC.OBS ? FC.analyse(first, truth, S.net.split('')) : { A: first, e0: FC.err(first, truth), e1: FC.err(first, truth), P: [] }; O.truth = truth; O.first = first; O.E = O.A.map((v, i) => v - truth[i]); return obsV = O; }
// als erster Schätzwert dient der Lauf mit mittlerem Fehler nach fünf Tagen
function bestFirst(R) { const t = FC.member(R, 'z5', 50, 120), L = Array.from({ length: 50 }, (_, m) => [m, FC.err(FC.member(R, 'z5', m, 120), t)]).sort((a, b) => a[1] - b[1]); return L[32][0]; }
