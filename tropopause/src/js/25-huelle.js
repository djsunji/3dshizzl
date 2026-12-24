// Die Tropopause als Fläche um die Erde (Höhe aus den Daten, 64-fach überhöht), der Schnitt von Pol zu Pol, Wolken darunter und die Marke an einem Ort.
const RAMPH = [[5, 72, 46, 160], [7, 46, 92, 214], [9, 44, 160, 226], [11, 92, 206, 176], [13, 240, 214, 92], [15, 248, 142, 60], [17, 226, 52, 74]], RAMPT = [[-88, 92, 36, 150], [-78, 70, 70, 206], [-68, 52, 138, 232], [-60, 96, 200, 226], [-52, 236, 226, 150], [-44, 248, 156, 74], [-36, 214, 58, 60]];
const RAMPA = [[-80, 66, 44, 150], [-65, 56, 96, 210], [-50, 92, 172, 232], [-35, 158, 214, 226], [-20, 238, 230, 178], [0, 248, 178, 96], [15, 232, 104, 66], [30, 190, 40, 56]], RAMPU = [[-40, 24, 120, 98], [0, 236, 242, 247], [30, 178, 218, 240], [50, 92, 186, 226], [70, 255, 214, 96], [95, 250, 122, 62], [130, 206, 30, 96]];
function rampC(R, v) { let i = 0; while (i < R.length - 2 && v > R[i + 1][0]) i++; const a = R[i], b = R[i + 1], u = clamp((v - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; }
const rampT = (R, a, b) => { const D = new Uint8Array(256 * 4); for (let i = 0; i < 256; i++) { const c = rampC(R, lerp(a, b, i / 255)); D.set([c[0], c[1], c[2], 255], i * 4); } const t = new T.DataTexture(D, 256, 1, T.RGBAFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; };
const RT_H = rampT(RAMPH, 4, 18), RT_T = rampT(RAMPT, -90, -34);
// Felder als Texturen: r Höhe (km), g Temperatur (°C), b Wind (kt), Zeile 0 = Nordpol
const hf = T.DataUtils.toHalfFloat;
function fieldTex(nx, ny, get) { const D = new Uint16Array(nx * ny * 4); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = get(i, j), o = (j * nx + i) * 4; D[o] = hf(v[0]); D[o + 1] = hf(v[1]); D[o + 2] = hf(v[2]); D[o + 3] = hf(1); } const t = new T.DataTexture(D, nx, ny, T.RGBAFormat, T.HalfFloatType); t.wrapS = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; }
const FT = {};
const yearTex = a => FT['y' + a] || (FT['y' + a] = (() => { const F = TP.WX.jahr.F, n = 7200 + 120, o = a * 7320, k = [250, 300].map(p => TP.WX.jahr.lv.indexOf(p)); return fieldTex(120, 61, (i, j) => [F.zt.a[o + j * 120 + i], F.tt.a[o + j * 120 + i] - 273.15, Math.max(...k.map(q => TP.harm('u', q, a + 0.5, i * 3, 90 - j * 3))) * TP.KTS]); })());
const dayTex = a => FT['d' + a] || (FT['d' + a] = (() => { const F = TP.WX.tage.F, o = a * 360 * 181; return fieldTex(360, 181, (i, j) => [F.zt.a[o + j * 360 + i], F.tt.a[o + j * 360 + i] - 273.15, F.w.a[o + j * 360 + i] * TP.KTS]); })());
const cloudTex = a => FT['c' + a] || (FT['c' + a] = (() => { const F = TP.WX.tage.F, [, ny, nx] = F.tc.sh, o = a * nx * ny; return fieldTex(nx, ny, (i, j) => [F.tc.a[o + j * nx + i], F.top.a[o + j * nx + i], 0]); })());
const HU = { tA: { value: null }, tB: { value: null }, uK: { value: 0 }, uN: { value: new T.Vector2(120, 61) }, tR: { value: RT_H }, uCol: { value: 0 }, uOp: { value: 0.8 }, uSun: LOK, uCam: CAML, uCut: { value: new T.Vector4(0, 0, 1, 0) }, uJet: { value: 0 }, uT: { value: 0 }, uFade: { value: new T.Vector4(0, 1, 0, 0) }, uFl: { value: 0 } };
const FELD_GL = `uniform sampler2D tA, tB; uniform float uK; uniform vec2 uN; const float PI = 3.14159265;
vec2 fuv(vec3 d){ float lo = atan(-d.z, d.x) / (2.0 * PI), la = asin(clamp(d.y, -1.0, 1.0)) / PI; return vec2(lo + 0.5 / uN.x, (0.5 - la) * (uN.y - 1.0) / uN.y + 0.5 / uN.y); }
vec3 feld(vec3 d){ vec2 u = fuv(d); return mix(textureLod(tA, u, 0.0).rgb, textureLod(tB, u, 0.0).rgb, uK); }
// weich abgetastet, sonst sieht man das Gitter der Daten
vec3 feldW(vec3 d){ vec3 e = normalize(cross(vec3(0.0, 1.0, 0.0), d) + vec3(1e-5)), n = cross(d, e); float s = 1.7 / uN.y; return feld(d) * 0.28 + 0.12 * (feld(normalize(d + e * s)) + feld(normalize(d - e * s)) + feld(normalize(d + n * s)) + feld(normalize(d - n * s))) + 0.06 * (feld(normalize(d + (e + n) * s)) + feld(normalize(d - (e + n) * s)) + feld(normalize(d + (e - n) * s)) + feld(normalize(d - (e - n) * s))); }`;
const SHELL = new T.Mesh(new T.SphereGeometry(1, COARSE ? 300 : 480, COARSE ? 150 : 240), new T.ShaderMaterial({ uniforms: HU, side: T.DoubleSide, transparent: true,
  vertexShader: `${FELD_GL} varying vec3 vP; void main(){ vec3 d = normalize(position), p = d * (${RE.toFixed(1)} + feldW(d).r); vP = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
  fragmentShader: `${FELD_GL} uniform sampler2D tR; uniform float uCol, uOp, uJet, uT, uFl; uniform vec3 uSun, uCam; uniform vec4 uCut, uFade; varying vec3 vP;
void main(){ vec3 d = normalize(vP); if (uCut.w > 0.5 && dot(vP, uCut.xyz) > 0.0) discard; float fa = 1.0; if (uFade.w > 0.0) { fa = 1.0 - smoothstep(uFade.w * 0.72, uFade.w, acos(clamp(dot(d, uFade.xyz), -1.0, 1.0))); if (fa < 0.01) discard; }
  vec3 f = feldW(d), e = normalize(cross(vec3(0.0, 1.0, 0.0), d) + vec3(1e-5)), n = cross(d, e); float s = 1.6 / uN.y, gx = (feldW(normalize(d + e * s)).r - feldW(normalize(d - e * s)).r) / (2.0 * s), gy = (feldW(normalize(d + n * s)).r - feldW(normalize(d - n * s)).r) / (2.0 * s);
  vec3 N = normalize(d - (e * gx + n * gy) / 100.0 * 1.15), W = normalize(uCam - vP), L = normalize(uSun); if (dot(N, W) < 0.0) N = -N; float v = uCol < 0.5 ? (f.r - 4.0) / 14.0 : (f.g + 90.0) / 56.0; vec3 c = texture2D(tR, vec2(clamp(v, 0.004, 0.996), 0.5)).rgb;
  float nl = max(dot(N, L), 0.0), fr = pow(1.0 - max(dot(N, W), 0.0), 3.0); c = c * (0.50 + 0.66 * nl) + vec3(1.0) * pow(max(dot(N, normalize(L + W)), 0.0), 48.0) * 0.26 + fr * vec3(0.30, 0.38, 0.52);
  float w = fwidth(f.r), g = abs(fract(f.r - 0.5) - 0.5) / max(w, 1e-4); c = mix(c, vec3(1.0), (1.0 - smoothstep(0.7, 1.5, g)) * 0.42 * (1.0 - smoothstep(0.15, 0.55, w)));
  float jt = uJet * smoothstep(62.0, 105.0, f.b); c = mix(c, vec3(1.0, 0.97, 0.80), jt * 0.85);
  if (uFl > 0.5) { float q = abs(f.r - uFl) / max(w, 1e-4); c = mix(c, vec3(0.05, 0.08, 0.16), 1.0 - smoothstep(1.4, 2.4, q)); }
  gl_FragColor = vec4(c, clamp(uOp + fr * 0.25 + jt * 0.2, 0.0, 1.0) * fa); }` })); SHELL.frustumCulled = false; SHELL.renderOrder = 4; gG.add(SHELL);

/* ---------- Schnitt von Pol zu Pol: ein Ring über dem Längenkreis und seinem Gegenstück ---------- */
const RTOP = 20, RINGC = canvasTex(2048, 300), RING = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ map: RINGC.t, side: T.DoubleSide })); RINGC.t.wrapS = T.RepeatWrapping; gG.add(RING);
{ const n = 240, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; for (const [h, v] of [[0.05, 0], [RTOP, 1]]) { P.push(Math.cos(a) * (RE + h), Math.sin(a) * (RE + h), 0); U.push(i / n, v); } if (i < n) { const o = i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } RING.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3)); RING.geometry.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); RING.geometry.setIndex(I); }
// Winkel a im Ring → Breite und Länge
const ringLL = (a, lon) => { const d = a / DEG; return d <= 90 ? [lon, d] : d < 270 ? [lon + 180, 180 - d] : [lon, d - 360]; };
let ringKey = '';
function drawRing() {
  const key = [S.m.toFixed(1), Math.round(S.lon), S.wall].join(); if (key === ringKey) return; ringKey = key; const { c, g, t } = RINGC, W = c.width, H = c.height, nx = 240, ny = 100, o = drawRing.c || (drawRing.c = document.createElement('canvas')); o.width = nx; o.height = ny; const q = o.getContext('2d'), im = q.createImageData(nx, ny), lon = Math.round(S.lon), G = [], zt = [];
  for (let i = 0; i < nx; i++) { const [lo, la] = ringLL((i + 0.5) / nx * TAU, lon), P = TP.yearProf(S.m, lo, la); zt.push(TP.yearAt('zt', S.m, lo, la)); G.push(P); for (let j = 0; j < ny; j++) { const h = (1 - (j + 0.5) / ny) * RTOP, v = TP.onH(P, h, S.wall), col = S.wall === 'T' ? rampC(RAMPA, v) : rampC(RAMPU, v * TP.KTS), k = (j * nx + i) * 4; im.data[k] = col[0]; im.data[k + 1] = col[1]; im.data[k + 2] = col[2]; im.data[k + 3] = 255; } }
  q.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(o, 0, 0, W, H); const X = i => (i + 0.5) / nx * W, Y = h => (1 - h / RTOP) * H;
  g.lineWidth = 1.6; g.strokeStyle = 'rgba(14,27,44,.42)'; for (const v of S.wall === 'T' ? [-70, -60, -50, -40, -30, -20, -10, 0, 10, 20] : [-40, -20, 20, 40, 60, 80, 100]) isoG(g, G, v / (S.wall === 'T' ? 1 : TP.KTS), S.wall, X, Y);
  const tl = (w, s) => { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); for (let i = -1; i <= nx; i++) { const x = X(i), y = Y(zt[(i + nx) % nx]); i < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }; tl(13, 'rgba(255,255,255,.9)'); tl(7, '#7c3aed'); t.needsUpdate = true;
}
// Höhenlinien eines Feldes aus Säulen (Marching Squares auf einem Raster von 0.5 km)
function isoG(g, G, lv, f, X, Y, wrap) { const nz = 40, A = G.map(P => { const r = []; for (let j = 0; j <= nz; j++) r.push(TP.onH(P, j * 0.5, f) - lv); return r; }); g.beginPath(); for (let i = 0; i < G.length - 1; i++) for (let j = 0; j < nz; j++) { const a = A[i][j], b = A[i + 1][j], c = A[i + 1][j + 1], d = A[i][j + 1], P = []; if (a > 0 !== b > 0) P.push([i + a / (a - b), j]); if (b > 0 !== c > 0) P.push([i + 1, j + b / (b - c)]); if (d > 0 !== c > 0) P.push([i + d / (d - c), j + 1]); if (a > 0 !== d > 0) P.push([i, j + a / (a - d)]); for (let k = 0; k + 1 < P.length; k += 2) { g.moveTo(X(P[k][0]), Y(P[k][1] * 0.5)); g.lineTo(X(P[k + 1][0]), Y(P[k + 1][1] * 0.5)); } } g.stroke(); }

/* ---------- Marke an einem Ort: Säule vom Boden bis zur Tropopause ---------- */
const PIN = tubes(3.2); gG.add(PIN); PIN.renderOrder = 8; PIN.material.depthTest = true; let pinKey = '', pinTop = V(0, 0, 0);
function drawPin() { const z = tropAt(S.lon, S.lat)[0], k = [S.lon, S.lat, z.toFixed(2)].join(); pinTop.copy(P3(S.lon, S.lat, z)); if (k === pinKey) return; pinKey = k; const ring = (h, r, c, a) => { const n = northV(S.lon, S.lat), u = P3(S.lon, S.lat).normalize(), e = V(0, 0, 0).crossVectors(n, u), o = P3(S.lon, S.lat, h); return { p: [...Array(28)].map((_, i) => o.clone().addScaledVector(e, Math.cos(i / 28 * TAU) * r).addScaledVector(n, Math.sin(i / 28 * TAU) * r)), c, a, closed: true }; }; tubeGeo([{ p: [P3(S.lon, S.lat, 0), P3(S.lon, S.lat, z + 0.4)], c: '#ff2f86' }, ring(z + 0.35, 1.5, '#ff2f86'), ring(0.4, 0.9, '#ffffff', 0.9)], PIN.geometry); }

/* ---------- Bild der Zeit einstellen ---------- */
function setField() {
  let a, b, k; if (S.mode === 'flight') { a = b = RN.k === 'hot' ? 15 : 9; k = 0; HU.tA.value = dayTex(a); HU.tB.value = dayTex(b); HU.uN.value.set(360, 181); }
  else if (S.src === 'year') { const x = ((S.m - 0.5) % 12 + 12) % 12; a = Math.floor(x); b = (a + 1) % 12; k = x - a; HU.tA.value = yearTex(a); HU.tB.value = yearTex(b); HU.uN.value.set(120, 61); }
  else { a = Math.min(15, Math.floor(S.t)); b = a >= 14 ? a : a + 1; k = S.t - a; HU.tA.value = dayTex(a); HU.tB.value = dayTex(b); HU.uN.value.set(360, 181); }
  HU.uK.value = k; HU.uCol.value = S.col === 'T' ? 1 : 0; HU.tR.value = S.col === 'T' ? RT_T : RT_H; HU.uJet.value = S.jet && S.mode === 'globe' ? 1 : 0; if (S.mode === 'flight' || S.src === 'days') { CU.tA.value = cloudTex(a); CU.tB.value = cloudTex(b); CU.uK.value = k; }
}
