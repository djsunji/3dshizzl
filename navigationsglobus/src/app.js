// ---------- state ----------
const $ = id => document.getElementById(id);
const KEY = 'navglobus.v1', MODES = ['pos', 'dep', 'conv', 'gc', 'var', 'chart', 'time', 'quiz'];
const DKEYS = ['coord', 'opts', 'calc', 'theory', 'qmore', 'all', 'help', 'about'];   // folded parts of the panel, by kind
const nowUTC = () => { const d = new Date(); return { day: Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()), tm: floor((d.getUTCHours() * 60 + d.getUTCMinutes()) / 5) * 5 }; };
const S = Object.assign({ A: { lat: 47 + 28 / 60, lon: 8.55 }, B: { lat: 40 + 38 / 60, lon: -(73 + 47 / 60) }, mode: 'dep', proj: 'lamb', p0: null, ca: true, cone: false, snap: true, caps: true, look: '', real: true, solo: false, open: {} }, nowUTC());
const view = { lon: -30, lat: 15, zoom: 1 };
let c = nav(S.A, S.B), userView = false, anim = null, raf = 0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const okPt = p => p && isFinite(p.lat) && isFinite(p.lon) && abs(p.lat) <= 90 && abs(p.lon) <= 180;
function restore(o) {
  if (!o || typeof o !== 'object') return;
  if (okPt(o.A)) S.A = { lat: +o.A.lat, lon: +o.A.lon };
  if (okPt(o.B)) S.B = { lat: +o.B.lat, lon: +o.B.lon };
  if (MODES.includes(o.mode)) S.mode = o.mode;
  if (['merc', 'lamb', 'ps'].includes(o.proj)) S.proj = o.proj;
  S.p0 = isFinite(o.p0) && o.p0 !== null && abs(o.p0) >= 5 && abs(o.p0) <= 85 ? +o.p0 : null;
  for (const k of ['ca', 'cone', 'snap', 'caps']) if (typeof o[k] === 'boolean') S[k] = o[k];
  if (o.v >= 2 && typeof o.real === 'boolean') S.real = o.real;   // before version 2 the flat chart colours were the default: the satellite image is now
  if ((o.look === 'light' || o.look === 'dark' || o.look === '') && !/[?&]theme=(dark|light)/.test(location.search)) S.look = o.look;   // in ATPLReady the app's mode wins
  if (o.open && typeof o.open === 'object') for (const k of DKEYS) if (typeof o.open[k] === 'boolean') S.open[k] = o.open[k];
}
// full screen (S.solo) is not kept: a reload starts with the menu
const snapshot = () => ({ v: 2, A: S.A, B: S.B, mode: S.mode, proj: S.proj, p0: S.p0, ca: S.ca, cone: S.cone, snap: S.snap, caps: S.caps, look: S.look, real: S.real, open: S.open });
function save() { try { localStorage.setItem(KEY, JSON.stringify(snapshot())); } catch (e) { /* storage may be unavailable */ } }
const VM = () => S.mode === 'quiz' ? quizMode() : S.mode;   // the topic whose construction is on the globe

// ---------- capitals ----------
const foldT = s => String(s).normalize('NFD').replace(/[\u0300-\u036f'’`´]/g, '').replace(/ß/g, 'ss').toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\b(saint|sankt)\b/g, 'st').trim();
const fold2 = s => foldT(String(s).replace(/[äÄ]/g, 'ae').replace(/[öÖ]/g, 'oe').replace(/[üÜ]/g, 'ue'));
const CAPS = (Array.isArray(window.CAPS) ? window.CAPS : []).map((q, i) => {
  const lat = q[3] / 60, lon = q[4] / 60, name = q[0] + ' ' + q[1];
  return { i, land: q[0], city: q[1], lat, lon, v: V(lat, lon), r: q[5], fl: foldT(q[0]), fc: foldT(q[1]), key: foldT(name + ' ' + q[2]) + ' ' + fold2(name) };
});
const capAt = p => CAPS.find(k => abs(k.lat - p.lat) < 1e-6 && abs(k.lon - p.lon) < 1e-6) || null;
function capSearch(text) {                               // country or capital, English or German, words in any order; best matches first
  const q = foldT(text), q2 = fold2(text); if (!q) return CAPS.slice();
  const ws = q.split(' '), ws2 = q2.split(' '), out = [];
  for (const k of CAPS) {
    const key = ' ' + k.key, lvl = w => !w ? 9 : key.includes(' ' + w) ? 1 : key.includes(w) ? 2 : 9;
    let s = k.fl.startsWith(q) || k.fc.startsWith(q) ? 0 : 1;
    if (s) for (let i = 0; i < ws.length; i++) s = max(s, min(lvl(ws[i]), lvl(ws2[i])));   // every word has to be found
    if (s < 9) out.push([s, k]);
  }
  return out.sort((a, b) => a[0] - b[0] || a[1].i - b[1].i).map(x => x[1]);
}
let capA = null, capB = null, hoverCap = null, pickCap = null;

// ---------- colours from the stylesheet ----------
const COL = {}, probe = document.createElement('i'); probe.hidden = true; document.body.append(probe);
const IMGK = ['ink', 'gc', 'rl', 'dep', 'sun', 'paper'], IMGMAP = new Map();   // page colour -> its colour on the satellite image
function readColours() {
  for (const k of ['paper', 'ink', 'sea', 'land', 'coast', 'gc', 'rl', 'dep', 'sun', 'night', 'img-ink', 'img-gc', 'img-rl', 'img-dep', 'img-sun', 'img-case', 'real-sea', 'real-land', 'real-air']) {
    probe.style.color = 'var(--' + k + ')';
    const s = getComputedStyle(probe).color, v = (s.match(/-?[\d.]+(?:e-?\d+)?/g) || [0, 0, 0]).slice(0, 3).map(Number);
    COL[k] = /^color\(/.test(s) ? v.map(x => round(x * 255)) : v;
  }
  COL.dark = COL.paper[0] + COL.paper[1] + COL.paper[2] < 380;
  IMGMAP.clear(); for (const k of IMGK) { const t = COL[k].join(','); if (!IMGMAP.has(t)) IMGMAP.set(t, k === 'paper' ? 'img-case' : 'img-' + k); }
}
const css = (k, a = 1) => 'rgba(' + COL[k][0] + ',' + COL[k][1] + ',' + COL[k][2] + ',' + a + ')';
function onImg(s) {                                      // on the satellite image a line keeps its meaning but takes the light image palette
  if (!S.real || typeof s !== 'string' || s.slice(0, 5) !== 'rgba(') return s;
  const i = s.lastIndexOf(','), k = IMGMAP.get(s.slice(5, i));
  return k ? 'rgba(' + COL[k].join(',') + s.slice(i) : s;
}
const FONT = ' Overpass, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

// ---------- coastlines ----------
function decodeLand(s) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', T = new Uint8Array(128);
  for (let i = 0; i < 64; i++) T[A.charCodeAt(i)] = i;
  let i = 0, x = 0, y = 0; const rings = [];
  const num = () => { let r = 0, sh = 0, b; do { b = T[s.charCodeAt(i++) & 127]; r |= (b & 31) << sh; sh += 5; } while (b & 32 && i < s.length); return r; };
  const zz = () => { const v = num(); return v & 1 ? -((v + 1) >> 1) : v >> 1; };
  while (i < s.length) { const n = num(), r = []; for (let k = 0; k < n; k++) { x += zz(); y += zz(); r.push([x / 50, y / 50]); } if (r.length > 2) rings.push(r); }
  return rings;
}
let RINGS = []; try { if (typeof window.LAND === 'string') RINGS = decodeLand(window.LAND); } catch (e) { RINGS = []; }
function landMask(w) {                                   // equirectangular land mask, white = land
  const cv = document.createElement('canvas'); cv.width = w; cv.height = w / 2;
  const k = cv.getContext('2d'), sc = w / 360;
  k.fillStyle = '#000'; k.fillRect(0, 0, w, w / 2); k.fillStyle = '#fff'; k.beginPath();
  for (const r of RINGS) {
    const n = r.length, polar = abs(r[n - 1][0] - r[0][0]) > 180, pl = r[0][1] < 0 ? -90 : 90;
    for (const off of [-360, 0, 360]) {
      for (let i = 0; i < n; i++) { const X = (r[i][0] + off + 180) * sc, Y = (90 - r[i][1]) * sc; if (i) k.lineTo(X, Y); else k.moveTo(X, Y); }
      if (polar) { k.lineTo((r[n - 1][0] + off + 180) * sc, (90 - pl) * sc); k.lineTo((r[0][0] + off + 180) * sc, (90 - pl) * sc); }
      k.closePath();
    }
  }
  k.fill('evenodd'); return cv;
}
let ringVecs = null;                                     // only for the fallback without WebGL

// ---------- canvas, camera, projection ----------
const fig = $('fig'), glc = $('gl'), ov = $('ov'), ctx = ov.getContext('2d');
const CAM = 6, HZ = 1 / CAM;
let W = 1, H = 1, dpr = 1, cx = 0, cy = 0, UI = [], R0 = 100, Rpx = 100, F = 1, E = [0, 1, 0], N = [0, 0, 1], C = [1, 0, 0];
function setCam() {
  const l = view.lon * RAD, p = view.lat * RAD;
  C = [cos(p) * cos(l), cos(p) * sin(l), sin(p)]; E = [-sin(l), cos(l), 0]; N = [-sin(p) * cos(l), -sin(p) * sin(l), cos(p)];
  Rpx = R0 * view.zoom; F = Rpx * sqrt(CAM * CAM - 1);
}
const P = g => { const z = dot(g, C), w = F / (CAM - z); return [cx + dot(g, E) * w, cy - dot(g, N) * w, z]; };
function unproject(x, y) {
  const px = x - cx, py = cy - y, L = hypot(px, py, F), rd = [px / L, py / L, -F / L], b = CAM * rd[2], h = b * b - (CAM * CAM - 1);
  if (h < 0) return null;
  const t = -b - sqrt(h), v = [t * rd[0], t * rd[1], CAM + t * rd[2]];
  return nrm([v[0] * E[0] + v[1] * N[0] + v[2] * C[0], v[0] * E[1] + v[1] * N[1] + v[2] * C[1], v[0] * E[2] + v[1] * N[2] + v[2] * C[2]]);
}
function hidden(g) {                                     // is a point in space behind the globe?
  const x = dot(g, E), y = dot(g, N), z = dot(g, C) - CAM, a = x * x + y * y + z * z, b = CAM * z, h = b * b - a * (CAM * CAM - 1);
  if (h <= 0) return false;
  const t = (-b - sqrt(h)) / a; return t > 0 && t < 1 - 1e-4;
}
const dg = px => min(22, px / (Rpx * 1.1832) * DEG);     // screen pixels -> degrees of arc at the centre of the view

// ---------- WebGL globe ----------
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uC; uniform float uF, uR, uReal; uniform mat3 uM; uniform sampler2D uT, uI;
uniform vec3 uSea, uLand, uCoast, uNight, uTint, uHalo, uHaloP; uniform vec4 uSun, uGore;
const float CAM = 6.0;
void main(){
  vec2 p = gl_FragCoord.xy - uC; float r = length(p);
  float a = clamp(uR - r + .5, 0., 1.);
  vec2 q = p - vec2(.045, -.075) * uR * uHaloP.y;
  float ha = uHaloP.x * smoothstep(uHaloP.z, 0., (length(q) - uR) / uR);
  vec4 o = vec4(uHalo * ha, ha) * (1. - a);
  // the point of the globe under the pixel, for every pixel (outside the disc the nearest one), so that derivatives are defined everywhere
  vec3 rd = normalize(vec3(p, -uF));
  float b = CAM * rd.z, h = b * b - (CAM * CAM - 1.);
  vec3 n = normalize(vec3(0., 0., CAM) + (-b - sqrt(max(h, 0.))) * rd);
  vec3 g = uM * n;
  float lon = atan(g.y, g.x), lat = asin(clamp(g.z, -1., 1.));
  vec2 uv = vec2(lon / 6.2831853 + .5, .5 - lat / 3.14159265);
  float m = texture2D(uT, uv).r;
#ifdef DER
  float w = clamp(fwidth(m) * .9, .02, .45);
  float u2 = fract(uv.x + .5) - .5;                      // continuous across the date line, where uv.x jumps from 1 to 0
  vec3 img = texture2D(uI, vec2(fwidth(uv.x) > fwidth(u2) + .001 ? u2 : uv.x, uv.y)).rgb;
#else
  float w = .12;
  vec3 img = texture2D(uI, uv).rgb;
#endif
  if (a > 0.) {
    float land = smoothstep(.5 - w, .5 + w, m);
    vec3 col = mix(uSea, uLand, land);
    if (uReal > 1.5) col = img;                          // satellite image
    else if (uReal > .5) col = mix(col, vec3(.88, .91, .94), land * smoothstep(.84, .9, abs(g.z)));   // flat stand-in while it loads
    else col = mix(col, uCoast, (1. - smoothstep(0., 1.7 * w, abs(m - .5))) * .55);
    float dl = mod(lon - uGore.x + 12.5663706, 6.2831853);
    col = mix(col, uTint, uGore.z * step(dl, uGore.y));
    float s = dot(g, uSun.xyz);
    col = mix(col, uNight, uSun.w * (.34 * smoothstep(.012, -.012, s) + .26 * smoothstep(0., -.1045, s)));
    vec3 L = normalize(vec3(-.5, .6, .62));
    col *= .80 + .25 * smoothstep(-.35, 1., dot(n, L));
    vec3 v = normalize(vec3(0., 0., CAM) - n);
    col += (1. - land) * .09 * pow(max(dot(reflect(-L, n), v), 0.), 24.);
    col = mix(col, uCoast, .3 * smoothstep(.94, 1., r / uR));
    o += vec4(col, 1.) * a;
  }
  gl_FragColor = o;
}`;
let gl = null, DERX = false; const U = {};
function initGL() {
  try { gl = glc.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); } catch (e) { gl = null; }
  if (!gl) return;
  try {
    const der = gl.getExtension('OES_standard_derivatives'); DERX = !!der;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, (der ? '#extension GL_OES_standard_derivatives : enable\n#define DER 1\n' : '') + FRAG));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['uC', 'uF', 'uR', 'uReal', 'uM', 'uT', 'uI', 'uSea', 'uLand', 'uCoast', 'uNight', 'uTint', 'uHalo', 'uHaloP', 'uSun', 'uGore']) U[n] = gl.getUniformLocation(pr, n);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    const big = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096 && max(screen.width, screen.height) * (devicePixelRatio || 1) > 1500;
    if (RINGS.length) gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, landMask(big ? 4096 : 2048));
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 1, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array([0]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(U.uT, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());   // unit 1: the satellite image, a dark blue pixel until it is loaded
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([12, 42, 82, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(U.uI, 1); gl.activeTexture(gl.TEXTURE0);
    glc.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; redraw(); });
  } catch (e) { gl = null; }
}
// ---------- real colours: NASA Blue Marble, loaded the first time they are chosen ----------
let EARTH = null, earthTex = null, earthState = '';      // '' not asked for, 'load', 'ok', 'fail'
function upEarth() {                                     // the satellite image into texture unit 1
  if (!gl || !EARTH || earthTex) return;
  try {
    const mx = gl.getParameter(gl.MAX_TEXTURE_SIZE); let src = EARTH;
    if (EARTH.width > mx) { const cv = document.createElement('canvas'); cv.width = mx; cv.height = mx / 2; cv.getContext('2d').drawImage(EARTH, 0, 0, mx, mx / 2); src = cv; }
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    if (DERX) gl.generateMipmap(gl.TEXTURE_2D);           // without derivatives the smaller levels would show the date line as a seam
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, DERX ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const an = DERX && (gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic'));
    if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    earthTex = t;
  } catch (e) { earthTex = null; }
  gl.activeTexture(gl.TEXTURE0);
}
function loadEarth() {
  if (earthState || !gl) return;
  earthState = 'load'; let url = '';
  const viaImg = b => new Promise((ok, no) => { const im = new Image(); url = URL.createObjectURL(b); im.onload = () => ok(im); im.onerror = no; im.src = url; });
  // Offline in the ATPLReady apps the page is a file on the device, where fetch() cannot read files: then the image directly.
  const direct = () => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = 'earth.webp'; });
  fetch('earth.webp').then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
    .then(b => typeof createImageBitmap === 'function' ? createImageBitmap(b).catch(() => viaImg(b)) : viaImg(b), () => direct())
    .then(im => { EARTH = im; upEarth(); earthState = earthTex ? 'ok' : 'fail'; })
    .catch(() => { earthState = 'fail'; })
    .then(() => { if (EARTH && EARTH.close) EARTH.close(); EARTH = null; if (url) URL.revokeObjectURL(url); applyReal(); redraw(); });
}
let SUNV = null, GORE = null;                            // set by the topic that is drawn
function drawGL() {
  const u3 = (n, k) => gl.uniform3f(U[n], COL[k][0] / 255, COL[k][1] / 255, COL[k][2] / 255);
  gl.viewport(0, 0, glc.width, glc.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(U.uC, cx * dpr, (H - cy) * dpr); gl.uniform1f(U.uF, F * dpr); gl.uniform1f(U.uR, Rpx * dpr);
  gl.uniformMatrix3fv(U.uM, false, [E[0], E[1], E[2], N[0], N[1], N[2], C[0], C[1], C[2]]);
  const real = S.real ? (earthTex ? 2 : 1) : 0; gl.uniform1f(U.uReal, real);
  u3('uSea', real ? 'real-sea' : 'sea'); u3('uLand', real ? 'real-land' : 'land'); u3('uCoast', real ? 'real-air' : 'coast'); u3('uNight', 'night'); u3('uTint', real ? 'img-dep' : 'dep');
  u3('uHalo', COL.dark ? 'sea' : 'ink');
  if (COL.dark) gl.uniform3f(U.uHaloP, .5, 0, .07); else gl.uniform3f(U.uHaloP, .2, 1, .16);
  if (SUNV) gl.uniform4f(U.uSun, SUNV[0], SUNV[1], SUNV[2], 1); else gl.uniform4f(U.uSun, 0, 0, 1, 0);
  if (GORE) gl.uniform4f(U.uGore, GORE[0] * RAD, GORE[1] * RAD, real ? .18 : COL.dark ? .26 : .16, 0); else gl.uniform4f(U.uGore, 0, 0, 0, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function sphere2D() {                                    // fallback: flat sea disc with stroked coastlines
  if (!ringVecs) ringVecs = RINGS.map(r => r.map(q => V(q[1], q[0])));
  ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, 7); ctx.fillStyle = css(S.real ? 'real-sea' : 'sea'); ctx.fill();
  for (const r of ringVecs) sph(r, { c: S.real ? css('img-ink', .6) : css('coast'), w: 1 });
  const g = ctx.createRadialGradient(cx - Rpx * .35, cy - Rpx * .4, Rpx * .1, cx, cy, Rpx);
  g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.16)');
  ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, 7); ctx.fillStyle = g; ctx.fill();
}

// ---------- drawing primitives on the overlay ----------
function sph(pts, o) {                                   // polyline on the sphere; o.back = opacity of the far side
  let pg = null, pp = null, pv = false;
  ctx.beginPath();
  for (const g of pts) {
    const p = P(g), v = p[2] > HZ;
    if (pg) {
      if (v && pv) ctx.lineTo(p[0], p[1]);
      else if (v !== pv) {
        const t = (HZ - pp[2]) / (p[2] - pp[2]), q = P(nrm(lin(pg, g, 1 - t, t)));
        if (v) { ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); } else ctx.lineTo(q[0], q[1]);
      }
    } else if (v) ctx.moveTo(p[0], p[1]);
    pg = g; pp = p; pv = v;
  }
  const w = o.w || 1;
  if (S.real && w >= 1.8) { ctx.strokeStyle = css('img-case', .5); ctx.lineWidth = w + 2.6; ctx.setLineDash(o.dash || []); ctx.stroke(); }   // dark casing on the image
  ctx.strokeStyle = onImg(o.c); ctx.lineWidth = w; ctx.setLineDash(o.dash || []); ctx.stroke();
  if (o.back) {
    let on = false; ctx.beginPath();
    for (const g of pts) { const p = P(g); if (p[2] <= HZ) { if (on) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); on = true; } else on = false; }
    ctx.globalAlpha = o.back; ctx.lineWidth = max(1, (o.w || 1) * .55); ctx.setLineDash([2, 5]); ctx.stroke(); ctx.globalAlpha = 1;
  }
  ctx.setLineDash([]);
}
function line3(pts, o) {                                 // polyline in space, hidden where the globe covers it
  const sp = new Path2D(), fr = S.real ? new Path2D() : sp, inD = p => hypot(p[0] - cx, p[1] - cy) < Rpx; let pv = null, cur = null, nf = 0;
  for (const g of pts) {                                 // on the satellite image, the parts in front of the globe go to their own path
    if (hidden(g)) { pv = cur = null; continue; }
    const p = P(g);
    if (pv) { const f = fr !== sp && inD(p) && inD(pv), q = f ? fr : sp; if (f) nf++; if (q !== cur) { q.moveTo(pv[0], pv[1]); cur = q; } q.lineTo(p[0], p[1]); }
    pv = p;
  }
  const w = o.w || 1; ctx.setLineDash(o.dash || []);
  ctx.strokeStyle = o.c; ctx.lineWidth = w; ctx.stroke(sp);
  if (nf) { ctx.strokeStyle = css('img-case', .45); ctx.lineWidth = w + 2.4; ctx.stroke(fr); ctx.strokeStyle = onImg(o.c); ctx.lineWidth = w; ctx.stroke(fr); }
  ctx.setLineDash([]);
}
const mer = (lon, a = -90, b = 90, st = 2) => { const o = [], n = max(1, ceil(abs(b - a) / st)); for (let i = 0; i <= n; i++) o.push(V(a + (b - a) * i / n, lon)); return o; };
const par = (lat, l0 = -180, dl = 360, st = 2) => { const o = [], n = max(1, ceil(abs(dl) / st)); for (let i = 0; i <= n; i++) o.push(V(lat, l0 + dl * i / n)); return o; };
const at = (pts, f) => pts[round((pts.length - 1) * f)];
function arrow(g, brg, len, o) {                         // arrow along a great circle on the surface
  const pts = []; for (let i = 0; i <= 8; i++) pts.push(dest(g, brg, len * i / 8));
  sph(pts, o);
  const a = P(pts[7]), b = P(pts[8]);
  if (a[2] > HZ && b[2] > HZ) {
    const an = atan2(b[1] - a[1], b[0] - a[0]), h = 9;
    ctx.beginPath(); ctx.moveTo(b[0] + 3 * cos(an), b[1] + 3 * sin(an)); ctx.lineTo(b[0] - h * cos(an - .45), b[1] - h * sin(an - .45)); ctx.lineTo(b[0] - h * cos(an + .45), b[1] - h * sin(an + .45));
    ctx.closePath(); ctx.fillStyle = onImg(o.c); ctx.fill();
  }
}
function sector(g, b0, b1, rad, o) {                     // angle between two bearings at a point
  const n = max(3, ceil(abs(b1 - b0) / 5)), pts = [];
  for (let i = 0; i <= n; i++) pts.push(dest(g, b0 + (b1 - b0) * i / n, rad));
  if (o.fill) {
    const all = [g, ...pts].map(P);
    if (all.every(p => p[2] > HZ)) { ctx.beginPath(); all.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = onImg(o.fill); ctx.fill(); }
  }
  sph(pts, o);
}
function dot2(g, r, fill, stroke) { const p = P(g); if (p[2] <= HZ) return; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); if (fill) { ctx.fillStyle = onImg(fill); ctx.fill(); } if (stroke) { ctx.strokeStyle = onImg(stroke); ctx.lineWidth = 1.5; ctx.stroke(); } }
const labels = [], blocks = [];
function lab(t, g, o = {}) {                             // label at a point of the sphere (or o.xy on screen); placed later, by priority
  let x, y;
  if (o.xy) [x, y] = o.xy; else { const p = P(g); if (p[2] <= HZ + .015 && !o.space) return; if (o.space && hidden(g)) return; x = p[0]; y = p[1]; }
  labels.push({ t, x: x + (o.dx || 0), y: y + (o.dy || 0), c: o.c || css('ink'), pri: o.pri || 0, al: o.al || 'c', f: o.f || '600 13px', tag: o.tag, alts: o.alts });
}
const side = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = dx / (hypot(dx, dy) || 1); return [b[0] + (k > .4 ? 4 : k < -.4 ? -4 : 0), b[1] + (abs(k) <= .4 ? (dy > 0 ? 7 : -7) : 0), k > .4 ? 'l' : k < -.4 ? 'r' : 'c']; };
function labAt(t, g0, g, o = {}) {                       // label at g, aligned away from the point g0 it describes
  const a = P(g0), b = P(g), vis = b[2] > HZ + .015; let cand;
  if (!o.fb) { if (!vis) return; cand = [side(a, b)]; }
  else {                                                   // must stay readable near the limb: keep the direction, measure the offset on screen
    if (a[2] <= HZ + .015) return;
    const q = vis ? b : P(nrm(lin(g0, g, .97, .03))), L = hypot(q[0] - a[0], q[1] - a[1]); if (L < 1e-6) return;
    const ux = (q[0] - a[0]) / L, uy = (q[1] - a[1]) / L, d0 = vis ? max(L, 24) : 24;
    cand = [[d0, 0], [d0 + 22, 0], [36, .9], [36, -.9]].map(([d, w]) => side(a, [a[0] + (ux * cos(w) - uy * sin(w)) * d, a[1] + (ux * sin(w) + uy * cos(w)) * d]));
  }
  lab(t, null, { ...o, xy: [cand[0][0], cand[0][1]], al: cand[0][2], alts: cand.slice(1) });
}
function flushLabels() {
  labels.sort((a, b) => b.pri - a.pri);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  for (const l of labels) {
    ctx.font = l.f + FONT;
    const w = ctx.measureText(l.t).width, h = parseInt(l.f.slice(4), 10); let x0, b = null;
    for (const [x, y, al] of [[l.x, l.y, l.al]].concat(l.alts || [])) {   // first position that is on stage and free
      x0 = al === 'c' ? x - w / 2 : al === 'r' ? x - w : x;
      const q = [x0 - 4, y - h / 2 - 3, x0 + w + 4, y + h / 2 + 3];
      if (q[0] < 0 || q[2] > W || q[1] < 0 || q[3] > H || blocks.some(u => q[0] < u[2] && q[2] > u[0] && q[1] < u[3] && q[3] > u[1])) continue;
      b = q; l.y = y; break;
    }
    if (!b) continue;
    blocks.push(b);
    if (l.tag) {                                           // key values sit on a small paper tag
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(b[0] - 2, b[1] - 1, b[2] - b[0] + 4, b[3] - b[1] + 2, 4); else ctx.rect(b[0] - 2, b[1] - 1, b[2] - b[0] + 4, b[3] - b[1] + 2);
      ctx.fillStyle = css('paper', .94); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = l.c; ctx.stroke();
    } else { ctx.lineWidth = 4; ctx.strokeStyle = css('paper', .9); ctx.strokeText(l.t, x0, l.y); }
    ctx.fillStyle = l.c; ctx.fillText(l.t, x0, l.y + 1);
  }
  labels.length = 0; blocks.length = 0;
}
const sLat = v => { const q = dm(v); return q[1] ? fLat(v) : q[0] + '°' + (v < 0 ? 'S' : 'N'); };
const sLon = v => { const q = dm(v); return q[1] ? fLon(v) : String(q[0]).padStart(3, '0') + '°' + (q[0] % 180 ? v < 0 ? 'W' : 'E' : ''); };
const fVar = d => abs(d).toFixed(1) + '°' + (d < 0 ? 'W' : 'E');

// ---------- base layers ----------
function graticule() {
  const z = view.zoom, st = z > 4.2 ? 2 : z > 2 ? 5 : 10, ls = z > 2 ? 10 : 30, res = clamp(4 / z, .6, 3);
  const va = hypot(W, H) / 2 >= Rpx * 1.15 ? 200 : asin(hypot(W, H) / 2 / (Rpx * 1.15)) * DEG + st;
  const lspan = abs(view.lat) + va >= 88 ? 400 : va / cos((abs(view.lat) + va) * RAD);
  for (let lo = -180; lo < 180; lo += st) {
    if (abs(wrap180(lo - view.lon)) > lspan) continue;
    const top = lo % 30 === 0 ? 90 : 80, main = lo === 0 || lo === -180;
    sph(mer(lo, max(-top, view.lat - va), min(top, view.lat + va), res), { c: css('ink', main ? .8 : lo % 30 === 0 ? .4 : .2), w: main ? 1.4 : 1 });
  }
  for (let la = -80; la <= 80; la += st) {
    if (abs(la - view.lat) > va) continue;
    sph(par(la, view.lon - min(lspan, 180), 2 * min(lspan, 180), res), { c: css('ink', la === 0 ? .8 : la % 30 === 0 ? .4 : .2), w: la === 0 ? 1.4 : 1 });
  }
  const pl = ls === 30 ? (abs(view.lat) <= 42 ? 0 : view.lat > 0 ? 30 : -30) : round((view.lat - 14 / z) / 10) * 10, ml = floor((view.lon - ls / 2) / ls) * ls;
  for (let la = -90 + ls; la < 90; la += ls) if (abs(la) <= 80) lab(la ? abs(la) + '°' + (la < 0 ? 'S' : 'N') : '0°', V(la, ml), { al: 'l', dx: 5, dy: -9, c: css('ink', .85), pri: 1 });
  for (let lo = -180; lo < 180; lo += ls) lab(sLon(lo), V(pl, lo), { al: 'l', dx: 5, dy: 10, c: css('ink', .85), pri: 1 });
}
function axis() {                                        // the earth's axis as a pin through the poles
  for (const s of [1, -1]) {
    const pts = []; for (let i = 0; i <= 6; i++) pts.push([0, 0, s * (1 + .17 * i / 6)]);
    line3(pts, { c: css('ink'), w: 2.2 });
    const tip = [0, 0, s * 1.17]; if (hidden(tip)) continue;
    const p = P(tip); ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, 7); ctx.fillStyle = css('ink'); ctx.fill();
    lab(s > 0 ? 'North Pole' : 'South Pole', [0, 0, s * 1.17], { space: true, dy: s * (P([0, 0, s])[1] < p[1] ? 14 : -14), pri: 6, f: '800 13px' });
  }
}
function capitals() {                                    // capitals as small dots; names appear with zoom, by size of the city
  if (!S.caps || !CAPS.length) return;
  const z = view.zoom, r = clamp(1.25 + .5 * z, 1.8, 3.4), lv = z >= 3.6 ? 0 : z >= 2.3 ? 5 : z >= 1.5 ? 6 : z >= 1.12 ? 7 : 9;
  const hide = S.mode === 'quiz' ? quizHide() : '', hot = pickCap || hoverCap;
  ctx.fillStyle = css('ink', .85); ctx.strokeStyle = css('paper', .9); ctx.lineWidth = 1;
  for (const k of CAPS) {
    const p = P(k.v); if (p[2] <= HZ + .012 || p[0] < -6 || p[0] > W + 6 || p[1] < -6 || p[1] > H + 6) continue;
    ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill(); ctx.stroke();
    if (k === hot || (k === capA && !hide.includes('A')) || (k === capB && !hide.includes('B'))) continue;
    if (k.r >= lv) lab(k.city, null, { xy: [p[0] + r + 4, p[1]], al: 'l', pri: k.r / 10, c: css('ink', .92), f: '600 12px', alts: [[p[0] - r - 4, p[1], 'r'], [p[0], p[1] - r - 9, 'c'], [p[0], p[1] + r + 9, 'c']] });
  }
  if (hot) {
    const p = P(hot.v); if (p[2] <= HZ + .012) return;
    ctx.beginPath(); ctx.arc(p[0], p[1], r + 4.5, 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = onImg(css('ink')); ctx.stroke();
    if (!pickCap) lab(hot.city + ', ' + hot.land, null, { xy: [p[0], p[1] - r - 17], pri: 9.5, f: '800 13px', tag: true, alts: [[p[0], p[1] + r + 18, 'c'], [p[0] + r + 12, p[1], 'l'], [p[0] - r - 12, p[1], 'r']] });
  }
}
function points() {
  const hide = S.mode === 'quiz' ? quizHide() : '', pa = P(c.a), pb = P(c.b);
  // Two points almost on top of each other: the badge of the left one goes to its left, so that neither badge covers the other.
  const left = !hide && abs(pa[0] - pb[0]) < 26 && abs(pa[1] - pb[1]) < 26 ? (pa[0] <= pb[0] ? 'A' : 'B') : '';
  for (const k of ['A', 'B']) {
    if (hide.includes(k)) continue;
    const p = k === 'A' ? pa : pb, v = p[2] > HZ, cp = k === 'A' ? capA : capB, lf = k === left;
    ctx.beginPath(); ctx.arc(p[0], p[1], v ? 6.5 : 5, 0, 7);
    if (v) { ctx.fillStyle = css('ink'); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = css('paper'); ctx.stroke(); }
    else { ctx.setLineDash([2, 3]); ctx.lineWidth = 1.5; ctx.strokeStyle = css('ink', .7); ctx.stroke(); ctx.setLineDash([]); }
    const x = lf ? p[0] - 29 : p[0] + 9, y = p[1] - 27;
    ctx.globalAlpha = v ? 1 : .55; ctx.fillStyle = css('ink'); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, 20, 20, 4) : ctx.rect(x, y, 20, 20); ctx.fill();
    ctx.font = '800 14px' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = css('paper'); ctx.fillText(k, x + 10, y + 11); ctx.globalAlpha = 1;
    blocks.push([x - 2, y - 2, x + 22, y + 22], [p[0] - 8, p[1] - 8, p[0] + 8, p[1] + 8]);
    if (cp && v && S.caps) lab(cp.city, null, lf ? { xy: [x - 6, y + 10], al: 'r', pri: 8.6, f: '800 13px', alts: [[p[0], p[1] + 19, 'c'], [p[0], y - 9, 'c']] }
      : { xy: [x + 26, y + 10], al: 'l', pri: 8.6, f: '800 13px', alts: left ? [[p[0], p[1] + 19, 'c'], [p[0], y - 9, 'c']] : [[p[0] - 12, y + 10, 'r'], [p[0], p[1] + 19, 'c'], [p[0], y - 9, 'c']] });
  }
}

// ---------- topics: what is drawn on the globe ----------
function depRows() {
  const rows = [];
  if (abs(c.dlat) < 1e-9) rows.push({ lat: S.A.lat, name: 'Latitude', main: true, f: .5 });
  else rows.push({ lat: S.A.lat, name: 'Latitude A', f: .26 }, { lat: S.B.lat, name: 'Latitude B', f: .74 }, { lat: c.mlat, name: 'Mean latitude', main: true, f: .5 });
  if (!rows.some(r => abs(r.lat) < 1e-9)) rows.push({ lat: 0, name: 'Equator', eq: true, f: .5 });
  return rows;
}
let MAG = null;
const magYear = () => { const d = new Date(), y = d.getUTCFullYear(); return y + (d - Date.UTC(y, 0, 1)) / (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)); };
const magF = magModel(magYear());
const LEV = []; for (let L = -90; L <= 90; L += 10) LEV.push(L);
function ensureMag() {
  if (MAG) return MAG;
  const iso = isogons(magF, 2, LEV), vec = {}, anchors = [];
  for (const L of LEV) vec[L] = iso.lines[L].map(s => [V(s[0], s[1]), V(s[2], s[3])]);
  for (const la of [-44, 0, 44]) {
    const row = iso.grid[(la + 88) / 2];
    for (let j = 0; j < row.length - 1; j++) {
      const a = row[j], b = row[j + 1]; if (abs(a - b) > 40) continue;
      for (const L of LEV) if ((a <= L) !== (b <= L)) anchors.push({ L, g: V(la, -180 + 2 * (j + (L - a) / (b - a))) });
    }
  }
  MAG = { vec, anchors, np: dipPole(magF, 86, 140), sp: dipPole(magF, -64, 136) };
  return MAG;
}
function tangentCone(phi, lons, fan) {                   // cone touching the globe along the parallel phi; returns its apex if drawn
  const s = phi < 0 ? -1 : 1, f = abs(phi) * RAD, s0 = cos(f) / sin(f), up = min(s0, 2.4), dn = .75;
  const gen = (lon, u0, u1) => { const o = [], l = lon * RAD; for (let i = 0; i <= 20; i++) { const u = u0 + (u1 - u0) * i / 20, r = cos(f) - u * sin(f), h = s * (sin(f) + u * cos(f)); o.push([r * cos(l), r * sin(l), h]); } return o; };
  const ring = u => { const o = []; for (let lo = 0; lo <= 360; lo += 5) { const r = cos(f) - u * sin(f); o.push([r * cos(lo * RAD), r * sin(lo * RAD), s * (sin(f) + u * cos(f))]); } return o; };
  if (fan) {
    const a = P([0, 0, s / sin(f)]), edge = par(phi, lons[0], lons[1] - lons[0], 2);
    if (up === s0 && !hidden([0, 0, s / sin(f)]) && edge.every(g => dot(g, C) > HZ)) {
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); for (const g of edge) { const p = P(g); ctx.lineTo(p[0], p[1]); } ctx.closePath(); ctx.fillStyle = css('dep', .16); ctx.fill();
    }
    for (const lo of lons) line3(gen(lo, -dn, up), { c: css('ink'), w: 1.8 });
    sph(par(phi, lons[0], lons[1] - lons[0], 1.5), { c: css('dep'), w: 4 });
  } else {
    for (let lo = 0; lo < 360; lo += 15) line3(gen(lo, -dn, up), { c: css('ink', .5), w: 1 });
    line3(ring(-dn), { c: css('ink', .6), w: 1.2 }); if (up < s0) line3(ring(up), { c: css('ink', .6), w: 1.2 });
    sph(par(phi), { c: css('dep'), w: 3 });
  }
  if (up === s0) {
    const apex = [0, 0, s / sin(f)];
    if (!hidden(apex)) { const p = P(apex); ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, 7); ctx.fillStyle = css('ink'); ctx.fill(); lab('Cone apex', apex, { space: true, al: 'l', dx: 9, pri: 7 }); }
    return apex;
  }
  return null;
}
const P0 = () => { if (S.p0 !== null) return S.p0; let v = round(c.mlat); if (abs(v) < 5) v = c.mlat < 0 ? -5 : 5; return clamp(v, -85, 85); };
const coneLat = () => abs(c.mlat) < 4 ? null : c.mlat;
const DRAW = {
  pos() {
    const { A, B } = S, hasLat = abs(c.dlat) > 1e-9, hasLon = abs(c.dlon) > 1e-9;
    sph(par(A.lat), { c: css('dep', .9), w: 1.6 }); if (hasLat) sph(par(B.lat), { c: css('dep', .9), w: 1.6 });
    sph(mer(A.lon), { c: css('ink', .9), w: 1.6 }); if (hasLon) sph(mer(B.lon), { c: css('ink', .9), w: 1.6 });
    if (hasLat) {
      const m = mer(A.lon, A.lat, B.lat, 1); sph(m, { c: css('gc'), w: 5, back: .35 });
      lab('ch.lat ' + fDM(c.dlat) + ' = ' + fNM(abs(c.dlat) * 60), at(m, .5), { c: css('gc'), pri: 9, al: c.dlon > 0 ? 'r' : 'l', dx: c.dlon > 0 ? -14 : 14, f: '800 14px', tag: true });
    }
    if (hasLon) {
      const p = par(B.lat, A.lon, c.dlon, 1); sph(p, { c: css('dep'), w: 5, back: .35 });
      lab('ch.long ' + fDM(c.dlon) + ' ' + (c.dlon > 0 ? 'E' : 'W'), at(p, .5), { c: css('dep'), pri: 9, dy: c.dlat >= 0 ? -19 : 19, f: '800 14px', tag: true });
    }
    if (hasLat && hasLon) dot2(V(B.lat, A.lon), 4.5, css('paper'), css('ink'));
    lab('Equator', V(0, view.lon + 24 / view.zoom), { dy: -10, pri: 3 });
    lab('Prime meridian', V(view.lat + 24 / view.zoom, 0), { al: 'l', dx: 7, pri: 3 });
    lab('Date line 180°', V(view.lat + 24 / view.zoom, 180), { al: 'l', dx: 7, pri: 3 });
  },
  dep() {
    const { A, B } = S; if (abs(c.dlon) < 1e-9) return;
    sph(mer(A.lon), { c: css('ink'), w: 2 }); sph(mer(B.lon), { c: css('ink'), w: 2 });
    for (const r of depRows()) {
      const p = par(r.lat, A.lon, c.dlon, 1.5);
      sph(p, { c: css('dep'), w: r.main ? 6 : r.eq ? 2.5 : 3.5, dash: r.eq ? [7, 6] : null, back: .3 });
      lab((r.eq ? 'Equator' : sLat(r.lat)) + ': ' + fNM(c.dep(r.lat)), at(p, r.f), { c: css('dep'), pri: r.main ? 9 : r.eq ? 6 : 7, dy: r.main ? 21 : 16, f: r.main ? '800 15px' : '600 13px', tag: r.main });
    }
  },
  conv() {
    const { A } = S; if (c.same) return;
    const r = dg(30), L = dg(66);
    sph(mer(A.lon), { c: css('ink'), w: 2 }); sph(mer(S.B.lon), { c: css('ink'), w: 2 });
    const cl = coneLat(); if (S.cone && cl !== null) tangentCone(cl, [A.lon, A.lon + c.dlon], true);
    if (S.ca) sph(rlPath(A, c, 90), { c: css('rl'), w: 2.5, back: .3 });
    sph(gcPath(c, 0, c.d, 90), { c: css('gc'), w: 3.5, back: .3 });
    sph(gcPath(c, c.d, c.d + L * .9, 8), { c: css('gc'), w: 2, dash: [4, 4] });
    sector(c.a, 0, c.t1, r, { c: css('gc'), w: 1.5, fill: css('gc', .14) });
    labAt(fTrk(c.t1), c.a, dest(c.a, c.t1 + 180, r * 1.6), { c: css('gc'), pri: 7, fb: 1 });
    labAt(fTrk(c.t2), c.b, dest(c.b, c.t2, L * 1.02), { c: css('gc'), pri: 7, fb: 1 });
    sector(c.b, 0, c.t2, r * .8, { c: css('gc'), w: 1.5 });
    if (abs(c.dT) > .05) {
      sector(c.b, 0, c.dT, r * 1.45, { c: css('gc'), w: 2, fill: css('gc', .34) });
      arrow(c.b, c.dT, L, { c: css('ink', .8), w: 1.6, dash: [4, 3] });
      const tip = P(dest(c.b, c.dT, L * 1.06)), sd = c.dT > 0 ? 1 : -1;
      if (tip[2] > HZ) lab('A’s north', null, { xy: [tip[0] + sd * 6, tip[1] - 6], al: sd > 0 ? 'l' : 'r', pri: 6 });
      lab('Convergency ' + fDeg(abs(c.dT)) + (fDeg(c.conv) === fDeg(abs(c.dT)) ? '' : ' (exact)'), dest(c.b, c.dT / 2, L * 1.62), { c: css('gc'), pri: 9, f: '800 14px', tag: true });
    }
    for (const g of [c.a, c.b]) {
      arrow(g, 0, L, { c: css('ink'), w: 2 });
      const tip = P(dest(g, 0, L * 1.06)), sd = g === c.b && abs(c.dT) > .05 ? (c.dT > 0 ? -1 : 1) : 0;
      if (tip[2] > HZ) lab('N', null, { xy: [tip[0] + sd * 6, tip[1] - (sd ? 6 : 10)], al: sd > 0 ? 'l' : sd < 0 ? 'r' : 'c', pri: 6, f: '800 13px' });
    }
    if (S.ca) {
      const d1 = wrap180(c.rlT - c.t1), d2 = wrap180(c.rlT - c.t2);
      for (const [g, t, d] of [[c.a, c.t1, d1], [c.b, c.t2 + 180, d2]]) {   // wedge between great circle and rhumb line at each end
        if (abs(d) <= .05) continue;
        sector(g, t, t + d, r * 2, { c: css('rl'), w: 2.5 });
        const m = P(dest(g, t + d / 2, r * 2)), o = P(dest(g, t + d * 1.5, r * 2)); if (m[2] <= HZ + .015) continue;
        const L = hypot(o[0] - m[0], o[1] - m[1]) || 1, nx = (o[0] - m[0]) / L, ny = (o[1] - m[1]) / L;   // label beside the arc, on the rhumb line's side first
        lab('CA ' + fDeg(abs(d)) + (fDeg(c.ca) === fDeg(abs(d)) ? '' : ' (exact)'), null, { xy: [m[0] + nx * 16, m[1] + ny * 14], c: css('rl'), pri: 8, alts: [[m[0] - nx * 16, m[1] - ny * 14, 'c']] });
      }
    }
  },
  gc() {
    const { A } = S; if (c.same) return;
    const r = dg(26), L = dg(54), up = c.mlat >= 0 ? -1 : 1;
    sph(gcPath(c, 0, 360, 180), { c: css('gc', .5), w: 1.2, back: .22 });
    const rp = rlPath(A, c, 120), gp = gcPath(c, 0, c.d, 120);
    sph(rp, { c: css('rl'), w: 3, back: .3 }); sph(gp, { c: css('gc'), w: 4, back: .35 });
    for (const [g, t] of [[c.a, c.t1], [c.b, c.t2]]) {
      arrow(g, 0, L, { c: css('ink'), w: 1.6 }); labAt('N', g, dest(g, 0, L * 1.1), { pri: 5, f: '800 13px' });
      sector(g, 0, t, r, { c: css('gc'), w: 1.5, fill: css('gc', .14) });
    }
    labAt(fTrk(c.t1), c.a, dest(c.a, c.t1 + 180, r * 1.7), { c: css('gc'), pri: 8, fb: 1 });
    labAt(fTrk(c.t2), c.b, dest(c.b, c.t2, r * 1.7), { c: css('gc'), pri: 8, fb: 1 });
    for (const f of [.25, .75]) { const g = gcPoint(c, c.d * f); dot2(g, 3.5, css('gc')); lab(fTrk(gcTrack(c, c.d * f)), g, { c: css('gc'), dy: -up * 14, pri: 6 }); }
    lab('Great circle ' + fNM(c.nm), at(gp, .5), { c: css('gc'), dy: up * 19, pri: 9, f: '800 14px', tag: true });
    lab('Rhumb line ' + fNM(c.rlNM) + ', ' + fTrk(c.rlT), at(rp, .5), { c: css('rl'), dy: -up * 20, pri: 9, f: '800 14px', tag: true });
    if (c.vx && abs(c.vx.lat) < 89.9) {
      const p = P(c.vx.v);
      if (p[2] > HZ) { ctx.beginPath(); ctx.moveTo(p[0], p[1] - 7); ctx.lineTo(p[0] + 6.5, p[1] + 5); ctx.lineTo(p[0] - 6.5, p[1] + 5); ctx.closePath(); ctx.fillStyle = css('gc'); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = css('paper'); ctx.stroke(); }
      lab('Vertex ' + fLat(c.vx.lat), c.vx.v, { c: css('gc'), dy: up * (abs(c.vx.s / c.d - .5) < .3 ? 43 : 18), pri: 7 });
    }
  },
  var() {
    const M = ensureMag(), L = dg(64), r = dg(34);
    for (const lv of LEV) {
      ctx.beginPath();
      for (const s of M.vec[lv]) { const p = P(s[0]), q = P(s[1]); if (p[2] > HZ && q[2] > HZ) { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); } }
      const lw = lv === 0 ? 2.4 : 1.3;
      if (S.real && !lv) { ctx.strokeStyle = css('img-case', .5); ctx.lineWidth = lw + 2.6; ctx.stroke(); }
      ctx.strokeStyle = onImg(css(lv === 0 ? 'ink' : lv > 0 ? 'rl' : 'dep', lv === 0 ? 1 : .9)); ctx.lineWidth = lw; ctx.stroke();
    }
    for (const a of M.anchors) lab(a.L ? abs(a.L) + '°' + (a.L > 0 ? 'E' : 'W') : 'Agonic 0°', a.g, { c: css(a.L === 0 ? 'ink' : a.L > 0 ? 'rl' : 'dep'), pri: a.L === 0 ? 4 : 2, f: a.L === 0 ? '800 13px' : '600 13px' });
    for (const [q, name] of [[M.np, 'Magnetic north pole'], [M.sp, 'Magnetic south pole']]) {
      const g = V(q.lat, q.lon), p = P(g); if (p[2] <= HZ) continue;
      ctx.beginPath(); ctx.moveTo(p[0], p[1] - 8); ctx.lineTo(p[0] + 6, p[1]); ctx.lineTo(p[0], p[1] + 8); ctx.lineTo(p[0] - 6, p[1]); ctx.closePath();
      ctx.fillStyle = css('gc'); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = css('paper'); ctx.stroke();
      lab(name, g, { dy: -18, pri: 7, f: '800 13px' });
    }
    if (!c.same) sph(gcPath(c, 0, c.d, 90), { c: css('ink', .75), w: 1.6, dash: [5, 4], back: .2 });
    for (const [g, q] of [[c.a, S.A], [c.b, S.B]]) {
      const v = magF(q.lat)(q.lon).d;
      if (abs(v) > .05) sector(g, 0, v, r, { c: css('gc'), w: 1.5, fill: css('gc', .3) });
      arrow(g, 0, L, { c: css('ink'), w: 2 }); arrow(g, v, L, { c: css('gc'), w: 2.4 });
      const side = v < 0 ? -1 : 1, pn = P(dest(g, 0, L * 1.08)), pm = P(dest(g, v, L * 1.08));
      if (pn[2] > HZ) lab('TN', null, { xy: [pn[0] - side * 5, pn[1] - 8], al: side > 0 ? 'r' : 'l', pri: 6, f: '800 13px' });
      if (pm[2] > HZ) lab('MN', null, { xy: [pm[0] + side * 5, pm[1] - 8], al: side > 0 ? 'l' : 'r', c: css('gc'), pri: 6, f: '800 13px' });
      lab('Variation ' + fVar(v), dest(g, 180, r * .9), { c: css('gc'), pri: 9, f: '800 14px', tag: true, dy: 12 });
    }
  },
  chart() {
    const { A } = S, s = c.mlat < 0 ? -1 : 1, o = { c: css('ink', .5), w: 1 }, rim = { c: css('ink', .65), w: 1.2 };
    if (!c.same) { sph(rlPath(A, c, 90), { c: css('rl'), w: 3, back: .3 }); sph(gcPath(c, 0, c.d, 90), { c: css('gc'), w: 3.5, back: .3 }); }
    if (S.proj === 'lamb') { tangentCone(P0(), null, false); lab('Parallel of origin ' + sLat(P0()), V(P0(), view.lon), { c: css('dep'), dy: 14, pri: 7, f: '800 13px' }); }
    else if (S.proj === 'merc') {
      const h = 1.15, ring = z => { const q = []; for (let lo = 0; lo <= 360; lo += 5) q.push([cos(lo * RAD), sin(lo * RAD), z]); return q; };
      for (let lo = 0; lo < 360; lo += 15) { const q = []; for (let i = 0; i <= 16; i++) q.push([cos(lo * RAD), sin(lo * RAD), -h + 2 * h * i / 16]); line3(q, o); }
      line3(ring(h), rim); line3(ring(-h), rim); sph(par(0), { c: css('dep'), w: 3 });
      lab('Tangent at the equator', V(0, view.lon), { c: css('dep'), dy: 14, pri: 7, f: '800 13px' });
    } else {
      const R1 = 1.25;
      for (let lo = 0; lo < 360; lo += 15) { const q = []; for (let i = 0; i <= 12; i++) q.push([R1 * i / 12 * cos(lo * RAD), R1 * i / 12 * sin(lo * RAD), s]); line3(q, o); }
      for (const rr of [.42, .84, R1]) { const q = []; for (let lo = 0; lo <= 360; lo += 5) q.push([rr * cos(lo * RAD), rr * sin(lo * RAD), s]); line3(q, rr === R1 ? rim : o); }
      lab('Projection plane at the ' + (s > 0 ? 'North Pole' : 'South Pole'), [R1 * cos((view.lon - 62) * RAD), R1 * sin((view.lon - 62) * RAD), s], { space: true, al: 'r', dx: -8, dy: s * 8, c: css('dep'), pri: 7, f: '800 13px' });
    }
  },
  time() {
    const sn = sun(S.day + S.tm * 6e4), sv = V(sn.dec, sn.lon), u = nrm(cross(sv, abs(sv[2]) > .99 ? [1, 0, 0] : [0, 0, 1])), w = cross(sv, u);
    const circ = ang => { const o = []; for (let i = 0; i <= 120; i++) o.push(lin(sv, lin(u, w, cos(i * 3 * RAD), sin(i * 3 * RAD)), cos(ang * RAD), sin(ang * RAD))); return o; };
    for (const [la, name] of [[23.44, 'Tropic of Cancer'], [-23.44, 'Tropic of Capricorn'], [66.56, 'Arctic Circle'], [-66.56, 'Antarctic Circle']]) {
      sph(par(la), { c: css('dep', .9), w: 1.3, dash: [7, 5] }); lab(name, V(la, view.lon + 18 / view.zoom), { c: css('dep'), dy: -10, pri: 3 });
    }
    sph(circ(90), { c: css('ink'), w: 1.8 }); sph(circ(96), { c: css('ink', .8), w: 1.2, dash: [5, 4] });
    sph(mer(sn.lon), { c: css('sun'), w: 2.5 });
    lab('Noon (apparent solar time)', V(sn.dec + (sn.dec > 0 ? -1 : 1) * 30 / view.zoom, sn.lon), { al: 'l', dx: 7, pri: 4 });
    for (const q of [S.A, S.B]) sph(mer(q.lon), { c: css('ink', .9), w: 1.5 });
    const p = P(sv);
    if (p[2] > HZ) {
      ctx.strokeStyle = css('sun'); ctx.lineWidth = 2.5; ctx.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * PI / 4; ctx.moveTo(p[0] + 12 * cos(a), p[1] + 12 * sin(a)); ctx.lineTo(p[0] + 18 * cos(a), p[1] + 18 * sin(a)); }
      ctx.stroke(); ctx.beginPath(); ctx.arc(p[0], p[1], 8.5, 0, 7); ctx.fillStyle = css('sun'); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = css('ink'); ctx.stroke();
      blocks.push([p[0] - 19, p[1] - 19, p[0] + 19, p[1] + 19]);
      lab('Sun overhead', sv, { dy: -29, pri: 7, f: '800 13px' });
    }
    for (const [g, q] of [[c.a, S.A], [c.b, S.B]]) { const s = P(g); lab('LMT ' + fHM(S.tm / 60 + q.lon / 15), g, { al: 'l', dx: 42, dy: -17, pri: 9, f: '800 14px', tag: true, alts: [[s[0] - 14, s[1] - 17, 'r'], [s[0], s[1] + 24, 'c']] }); }
  },
  quiz() {                                               // open question: only the meridians and parallels of the given points
    const hide = quizHide();
    for (const [k, q] of [['A', S.A], ['B', S.B]]) {
      if (hide.includes(k) || (k === 'B' && c.same)) continue;
      sph(mer(q.lon), { c: css('ink', .8), w: 1.4 }); sph(par(q.lat), { c: css('dep', .85), w: 1.4 });
    }
  }
};
function draw() {
  raf = 0; if (anim) anim(); setCam();
  const vm = VM();
  SUNV = vm === 'time' ? (q => V(q.dec, q.lon))(sun(S.day + S.tm * 6e4)) : null;
  GORE = vm === 'dep' && abs(c.dlon) > 1e-9 ? [c.dlon > 0 ? S.A.lon : S.A.lon + c.dlon, abs(c.dlon)] : null;
  if (gl) drawGL();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (!gl) sphere2D();
  ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, 7); ctx.strokeStyle = css('ink', S.real ? .5 : .9); ctx.lineWidth = 1.2; ctx.stroke();
  graticule(); capitals(); axis(); DRAW[vm](); points(); blocks.push(...UI); flushLabels();
  if (anim) redraw();
}
function redraw() { if (!raf) raf = requestAnimationFrame(draw); }

// ---------- view: framing, zoom, animation ----------
function go(t, ms = 750) {
  if (reduced || !ms) { anim = null; Object.assign(view, t); redraw(); return; }
  const s = { ...view }, dl = wrap180(t.lon - s.lon), t0 = performance.now();
  anim = () => { const k = min(1, (performance.now() - t0) / ms), e = 1 - (1 - k) ** 3; view.lon = wrap180(s.lon + dl * e); view.lat = s.lat + (t.lat - s.lat) * e; view.zoom = s.zoom * (t.zoom / s.zoom) ** e; if (k >= 1) anim = null; };
  redraw();
}
function frame(ms) {
  const { A, B } = S, pts = [c.a, c.b], space = [], vm = VM(); let zmax = 3.2;
  if (vm === 'pos') pts.push(V(B.lat, A.lon));
  if (vm === 'dep') pts.push(V(0, A.lon), V(0, A.lon + c.dlon), V(c.mlat, A.lon + c.dlon / 2));
  if (vm === 'conv') { pts.push(dest(c.a, 0, 14), dest(c.b, 0, 14)); const cl = coneLat(); if (S.cone && cl !== null && abs(cl) > 23) space.push([0, 0, 1 / sin(cl * RAD)]); }
  if (vm === 'gc' && c.vx && c.vx.on) pts.push(c.vx.v);
  if (vm === 'chart') zmax = S.proj === 'merc' ? .8 : .9;
  if (vm === 'time' || vm === 'var') zmax = 1;
  let m = [0, 0, 0]; for (const p of pts.concat(space)) m = lin(m, nrm(p), 1, 1);
  if (vm === 'time') { const sn = sun(S.day + S.tm * 6e4); m = lin(m, V(sn.dec, sn.lon), 1, .7); }
  if (hypot(...m) < 1e-6) m = c.a;
  m = nrm(m);
  let mid = lin(c.a, c.b, 1, 1); mid = hypot(...mid) < 1e-6 ? gcPoint(c, c.d / 2) : nrm(mid);
  for (let k = 0; k < 7 && min(dot(m, c.a), dot(m, c.b)) < .34; k++) m = nrm(lin(m, mid, 1, 1));   // A and B come first: both on the near side, clear of the limb
  const q = LL(m), t = { lon: q.lon, lat: clamp(q.lat, -70, 70), zoom: 1 }, keep = { ...view };
  let far = 0; for (const p of pts) far = max(far, acos(clamp(dot(p, m), -1, 1)));
  let z = clamp(.6 / sin(min(far + .06, PI / 2)), 1, zmax);                 // whole globe in view unless A and B are close together
  if (space.length) {
    Object.assign(view, t); setCam();
    for (const p of space) { const s = P(p); z = min(z, max(.5, (W / 2 - 54) / (abs(s[0] - cx) || 1e-6)), max(.5, (H / 2 - 40) / (abs(s[1] - cy) || 1e-6))); }
    Object.assign(view, keep); setCam();
  }
  t.zoom = z; userView = false; go(t, ms);
}
const seen = g => { const p = P(g); return p[2] > HZ + .02 && p[0] > 12 && p[0] < W - 12 && p[1] > 12 && p[1] < H - 12; };   // on the near side and inside the stage
function zoomBy(f, ms) { go({ lon: view.lon, lat: view.lat, zoom: clamp(view.zoom * f, .45, 7) }, ms); userView = true; }

// ---------- panel: readout, worked sums, table ----------
const li = (a, b, k) => '<li' + (k ? ' class="' + k + '"' : '') + '><span>' + a + '</span>' + (b ? '<b>' + b + '</b>' : '') + '</li>';
const EW = v => abs(v) < 1e-9 ? '' : v > 0 ? 'E' : 'W', NS = v => abs(v) < 1e-9 ? '' : v < 0 ? 'S' : 'N';
const hm0 = h => { const t = round(abs(h) * 60); return floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const sg = v => (v < 0 ? '−' : '+') + NB;
function setRead(a, b) { ['l', 'v', 's'].forEach((k, i) => { $('r1' + k).textContent = a[i]; $('r2' + k).textContent = b[i]; }); }
function evText(e, lon) {                                // sunrise/sunset pair as local mean time and UTC
  if (e.rise === 'day') return ['Polar day', 'The sun does not set'];
  if (e.rise === 'night') return ['Polar night', 'The sun does not rise'];
  const h = t => (t - S.day) / 36e5, mark = t => h(t) < 0 ? ' (day before)' : h(t) >= 24 ? ' (next day)' : '';
  return [fHM(h(e.rise) + lon / 15) + ' / ' + fHM(h(e.set) + lon / 15), fHM(h(e.rise)) + mark(e.rise) + ' / ' + fHM(h(e.set)) + mark(e.set)];
}
const PANEL = {
  pos() {
    const { A, B } = S, over = abs(B.lon - A.lon) > 180;
    setRead(['Change of latitude (ch.lat)', fDM(c.dlat) + NB + NS(c.dlat), fNM(abs(c.dlat) * 60) + ' along the meridian'],
      ['Change of longitude (ch.long)', fDM(c.dlon) + NB + EW(c.dlon), over ? 'shorter way, across the date line' : 'shorter way from A to B']);
    return li('ch.lat = lat B − lat A = ' + fLat(B.lat) + ' − ' + fLat(A.lat), fDM(c.dlat) + NB + NS(c.dlat), 't')
      + li('As a distance: ' + fInt(abs(c.dlat) * 60) + '′ × 1 NM per minute of arc', fNM(abs(c.dlat) * 60))
      + li('ch.long = long B − long A = ' + fLon(B.lon) + ' − ' + fLon(A.lon) + (over ? ', taken across 180°' : ''), fDM(c.dlon) + NB + EW(c.dlon), 't')
      + li('Mean latitude = (lat A + lat B) ÷ 2', fLat(c.mlat));
  },
  dep() {
    const rows = depRows(), main = rows.find(r => r.main), mix = S.A.lat * S.B.lat < 0, q = dm(c.dlon);
    setRead(['Departure on ' + (rows.length > 2 ? 'mean latitude ' : 'latitude ') + sLat(main.lat), fNM(c.dep(main.lat)), fInt(c.dlm) + '′ × cos ' + fDeg(abs(main.lat), 2)],
      ['Change of longitude (ch.long)', fDM(c.dlon) + NB + EW(c.dlon), fNM(c.dlm) + ' at the equator']);
    let h = li('ch.long = ' + fDM(c.dlon) + ' = ' + q[0] + ' × 60′ + ' + mm(q[1]) + '′', fInt(c.dlm) + '′')
      + li('Departure (NM) = ch.long (′) × cos latitude', '');
    for (const r of rows) h += li(r.name + ' ' + (r.eq ? '0°' : sLat(r.lat)) + ': ' + fInt(c.dlm) + ' × ' + cos(r.lat * RAD).toFixed(4), fNM(c.dep(r.lat)), r.main ? 't' : '');
    if (abs(c.dlat) > 1e-9) h += li('East-west part of the rhumb line, exact', fNM(c.ew));
    if (mix) h += li('A and B are in different hemispheres: the mean latitude says little here, the exact east-west part counts.', '', 'n');
    return h;
  },
  conv() {
    const hemi = abs(c.mlat) < 1e-9 ? 'Mean latitude 0°: increase and decrease cancel out' : (c.mlat > 0 ? 'Northern' : 'Southern') + ' hemisphere, flying ' + (c.dlon >= 0 ? 'east' : 'west') + ': the great-circle track ' + (c.convS > 0 ? 'increases' : 'decreases');
    const s = c.convS >= 0 ? 1 : -1;
    setRead(['Convergency', fDeg(c.conv), fDeg(abs(c.dlon), 2) + ' × sin ' + fDeg(abs(c.mlat), 2)], ['Conversion angle', fDeg(c.ca), 'half the convergency']);
    if (c.same) return li('A and B are at the same place.', '', 'n');
    return li('ch.long = ' + fDM(c.dlon) + NB + EW(c.dlon), fDeg(abs(c.dlon), 2))
      + li('Mean latitude = (' + fLat(S.A.lat) + ' + ' + fLat(S.B.lat) + ') ÷ 2', fLat(c.mlat))
      + li('Convergency = ch.long × sin mean lat = ' + abs(c.dlon).toFixed(2) + ' × ' + abs(sin(c.mlat * RAD)).toFixed(4), fDeg(c.conv), 't')
      + li('Conversion angle = convergency ÷ 2', fDeg(c.ca), 't')
      + li(hemi, '', 'n')
      + li('Great-circle track at A and at B, exact', fTrk(c.t1) + ' / ' + fTrk(c.t2))
      + li('Exact convergency = change of the great-circle track', sg(c.dT) + fDeg(abs(c.dT)))
      + li('Rhumb line ≈ great-circle track at A ' + (s > 0 ? '+' : '−') + ' CA = ' + fTrk(c.t1) + ' ' + (s > 0 ? '+' : '−') + ' ' + fDeg(c.ca), fTrk(wrap360(c.t1 + s * c.ca)))
      + li('Rhumb line track, exact', fTrk(c.rlT))
      + li('Exact conversion angle at A and at B', fDeg(abs(wrap180(c.rlT - c.t1))) + ' / ' + fDeg(abs(wrap180(c.rlT - c.t2))));
  },
  gc() {
    const more = c.rlNM - c.nm;
    setRead(['Great circle', fNM(c.nm), c.same ? 'A and B at the same place' : 'track ' + fTrk(c.t1) + ' at A, ' + fTrk(c.t2) + ' at B'],
      ['Rhumb line', fNM(c.rlNM), c.same ? '' : 'track ' + fTrk(c.rlT) + ', ' + fNM(more) + ' longer']);
    if (c.same) return li('A and B are at the same place.', '', 'n');
    let h = li('cos d = sin φA × sin φB + cos φA × cos φB × cos ch.long', 'd = ' + fDeg(c.d, 2))
      + li('Great-circle distance = d × 60 NM', fNM(c.nm) + ' (' + fInt(c.nm * 1.852) + NB + 'km)', 't')
      + li('Initial track at A, final track at B', fTrk(c.t1) + ' / ' + fTrk(c.t2));
    if (c.anti) h += li('A and B are almost exactly opposite each other: the great circle is not unique.', '', 'n');
    if (c.vx) h += li('Vertex, ' + (c.vx.on ? 'on the route' : 'on the extension of the route'), fLat(c.vx.lat) + ' ' + fLon(c.vx.lon));
    h += li('Rhumb line: tan track = ch.long ÷ difference of meridional parts', fTrk(c.rlT))
      + li(abs(c.dlat) > 1e-9 ? 'Rhumb line distance = ch.lat ÷ cos track' : 'Rhumb line distance = departure', fNM(c.rlNM), 't')
      + li('Extra distance on the rhumb line', fNM(more) + ' (' + (more / c.nm * 100).toFixed(1) + NB + '%)');
    if (abs(c.dlat) > 1e-9 && abs(c.dlon) > 1e-9) h += li('Short-leg approximation: √(ch.lat² + departure²) on the mean latitude', fNM(hypot(c.dlat * 60, c.dep(c.mlat))));
    return h;
  },
  var() {
    const M = ensureMag(), fa = magF(S.A.lat)(S.A.lon), fb = magF(S.B.lat)(S.B.lon);
    const mt = (t, v) => isFinite(t) ? fTrk(wrap360(t - v)) : '–';
    setRead(['Variation at A', fVar(fa.d), c.same ? '' : 'TT ' + fTrk(c.t1) + ' = MT ' + mt(c.t1, fa.d)], ['Variation at B', fVar(fb.d), c.same ? '' : 'TT ' + fTrk(c.t2) + ' = MT ' + mt(c.t2, fb.d)]);
    const pt = (n, q, f, t) => li('Variation at ' + n + ' (' + fLat(q.lat) + ' ' + fLon(q.lon) + ')', fVar(f.d), 't')
      + (isFinite(t) ? li('Magnetic track at ' + n + ' = TT ' + (f.d < 0 ? '+ variation west' : '− variation east') + ' = ' + fTrk(t) + ' ' + (f.d < 0 ? '+' : '−') + ' ' + fDeg(abs(f.d)), mt(t, f.d)) : '')
      + li('Dip and horizontal component H at ' + n, fDeg(f.i) + ', ' + (f.h / 1000).toFixed(1) + NB + 'µT');
    return pt('A', S.A, fa, c.t1) + pt('B', S.B, fb, c.t2)
      + li('Magnetic north pole (dip pole)', fLat(M.np.lat) + ' ' + fLon(M.np.lon)) + li('Magnetic south pole (dip pole)', fLat(M.sp.lat) + ' ' + fLon(M.sp.lon));
  },
  chart() {
    const p0 = P0(), k = S.proj, ref = k === 'lamb' ? p0 : k === 'ps' ? (c.mlat < 0 ? -90 : 90) : 0;
    const cc = k === 'merc' ? 0 : k === 'lamb' ? abs(c.dlon) * sin(abs(p0) * RAD) : abs(c.dlon);
    const name = { merc: 'Mercator', lamb: 'Lambert', ps: 'polar stereographic' }[k];
    setRead(['Chart convergency, ' + name, fDeg(cc), k === 'merc' ? 'meridians are parallel' : k === 'lamb' ? fDeg(abs(c.dlon), 2) + ' × sin ' + fDeg(abs(p0), 1) : 'equal to ch.long'],
      ['Earth convergency', fDeg(c.conv), 'on mean latitude ' + sLat(c.mlat)]);
    $('p0row').hidden = k !== 'lamb'; $('phi0').value = fLat(p0); $('phi0').classList.remove('bad');
    for (const b of $('proj').children) b.setAttribute('aria-pressed', b.dataset.p === k);
    const sc = q => { const v = chartScale(k, q.lat, ref); return isFinite(v) && v < 1e3 ? '×' + v.toFixed(3) : '×∞'; };
    const txt = { merc: ['Chart convergency = 0, all meridians are parallel straight lines', 'Curve, bulging towards the pole (concave to the equator)', 'Straight line', 'Scale at A and B (1 at the equator, grows with 1 ÷ cos lat)'],
      lamb: ['Chart convergency = ch.long × sin φ0 = ' + abs(c.dlon).toFixed(2) + ' × ' + sin(abs(p0) * RAD).toFixed(4), 'Nearly straight, slightly concave to the parallel of origin', 'Curve, concave to the pole', 'Scale at A and B (1 at the parallel of origin)'],
      ps: ['Chart convergency = ch.long', 'Nearly straight near the pole, otherwise concave to the pole', 'Curve, concave to the pole (a spiral)', 'Scale at A and B (1 at the pole)'] }[k];
    drawChart(k, ref);
    return li(txt[0], fDeg(cc), 't') + li('Earth convergency on mean latitude ' + sLat(c.mlat), fDeg(c.conv))
      + li('Great circle on the chart', txt[1], 'w') + li('Rhumb line on the chart', txt[2], 'w') + li(txt[3], sc(S.A) + ' / ' + sc(S.B))
      + li('For comparison: Mercator ' + fDeg(0) + ', Lambert ' + fDeg(abs(c.dlon) * sin(abs(p0) * RAD)) + ', polar stereographic ' + fDeg(abs(c.dlon)), '', 'n');
  },
  time() {
    const t = S.day + S.tm * 6e4, sn = sun(t), ut = S.tm / 60, d = new Date(S.day);
    const off = q => 'UTC ' + (q.lon < 0 ? '−' : '+') + ' ' + hm0(q.lon / 15);
    setRead(['Local mean time at A (LMT)', fHM(ut + S.A.lon / 15), off(S.A)], ['Local mean time at B (LMT)', fHM(ut + S.B.lon / 15), off(S.B)]);
    $('tmo').textContent = fHM(ut) + ' UTC';
    const ds = d.toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
    const pt = (n, q) => {
      const r = evText(sunEvents(q.lat, q.lon, S.day, -0.833), q.lon), w = evText(sunEvents(q.lat, q.lon, S.day, -6), q.lon);
      return li('LMT ' + n + ' = UTC ' + (q.lon < 0 ? '−' : '+') + ' ' + fLon(q.lon) + ' ÷ 15 = ' + fHM(ut) + ' ' + (q.lon < 0 ? '−' : '+') + ' ' + hm0(q.lon / 15), fHM(ut + q.lon / 15), 't')
        + li(n + ': sunrise / sunset in LMT', r[0]) + (r[0].includes('/') ? li(n + ': the same in UTC', r[1]) : li(r[1], '', 'n'))
        + li(n + ': civil twilight from / to in LMT', w[0].includes('/') ? w[0] : w[0] === 'Polar day' ? 'no darkness' : 'none');
    };
    return li('Moment', fHM(ut) + ' UTC, ' + ds) + pt('A', S.A) + pt('B', S.B)
      + li('Difference of LMT = ch.long × 4 min per degree = ' + fDeg(abs(c.dlon), 2) + ' × 4 min', fDur(abs(c.dlon) / 15))
      + li('Sun overhead at', fLat(sn.dec) + ' ' + fLon(sn.lon))
      + li('Declination of the sun and equation of time', sg(sn.dec) + fDeg(abs(sn.dec)) + ', ' + sg(sn.eot) + abs(sn.eot).toFixed(1) + NB + 'min');
  }
};
function drawChart(k, ref) {                             // small flat picture of the chosen projection
  const svg = $('chart'), w = svg.clientWidth, h = svg.clientHeight; if (!w || !h) return;
  const { A } = S, l0 = A.lon + c.dlon / 2, g = [], r = [], n = 60;
  for (let i = 0; i <= n; i++) {
    const q = LL(gcPoint(c, c.d * i / n)), e = rlLL(A, c, i / n);
    g.push([q.lat, c.same ? 0 : wrap180(q.lon - l0)]); r.push([e.lat, e.lon - l0]);
  }
  const all = g.concat(r), X = q => chartXY(k, q[0], q[1], ref), xy = all.map(X);
  let x0 = min(...xy.map(q => q[0])), x1 = max(...xy.map(q => q[0])), y0 = min(...xy.map(q => q[1])), y1 = max(...xy.map(q => q[1]));
  const sc = min((w - 70) / max(x1 - x0, .02), (h - 60) / max(y1 - y0, .02)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const T = q => { const p = X(q); return (w / 2 + (p[0] - mx) * sc).toFixed(1) + ' ' + (h / 2 - (p[1] - my) * sc).toFixed(1); };
  const path = pts => 'M' + pts.map(T).join('L');
  const la0 = max(-80, floor((min(...all.map(q => q[0])) - 25) / 10) * 10), la1 = min(80, ceil((max(...all.map(q => q[0])) + 25) / 10) * 10);
  const dl = min(175, max(...all.map(q => abs(q[1]))) + 50);
  let grid = '';
  for (let la = la0; la <= la1; la += 10) { const pts = []; for (let d = -dl; d <= dl; d += 2.5) pts.push([la, d]); grid += path(pts); }
  for (let lo = ceil((l0 - dl) / 10) * 10; lo <= l0 + dl; lo += 10) { const pts = []; for (let la = la0; la <= la1; la += 2.5) pts.push([la, lo - l0]); grid += path(pts); }
  const pa = T(g[0]).split(' '), pb = T(g[n]).split(' ');
  svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  svg.innerHTML = '<path d="' + grid + '" fill="none" stroke="var(--ink)" stroke-opacity=".28"/>'
    + '<path d="' + path(r) + '" fill="none" stroke="var(--rl)" stroke-width="3" stroke-linecap="round"/>'
    + '<path d="' + path(g) + '" fill="none" stroke="var(--gc)" stroke-width="3" stroke-linecap="round"/>'
    + '<circle cx="' + pa[0] + '" cy="' + pa[1] + '" r="5" fill="var(--ink)"/><circle cx="' + pb[0] + '" cy="' + pb[1] + '" r="5" fill="var(--ink)"/>'
    + '<text x="' + pa[0] + '" y="' + (pa[1] - 11).toFixed(1) + '" text-anchor="middle">A</text><text x="' + pb[0] + '" y="' + (pb[1] - 11).toFixed(1) + '" text-anchor="middle">B</text>';
}
const KEYS = { pos: [['gc', 'ch.lat along the meridian'], ['dep', 'ch.long along the parallel']], dep: [['dep', 'Departure on each parallel']],
  conv: [['gc', 'Great circle'], ['rl', 'Rhumb line']], gc: [['gc', 'Great circle'], ['rl', 'Rhumb line']],
  var: [['rl', 'Variation east'], ['dep', 'Variation west'], ['ink', 'Agonic line'], ['gc', 'Magnetic north']],
  chart: [['gc', 'Great circle'], ['rl', 'Rhumb line'], ['dep', 'Tangent circle']], time: [['sun', 'Noon meridian'], ['dep', 'Tropics and polar circles'], ['ink', 'Day and night']], quiz: [] };
let keyFor = '';
function render() {
  c = nav(S.A, S.B); capA = capAt(S.A); capB = capAt(S.B);
  const vm = VM(), quiz = S.mode === 'quiz';
  KEYS.chart[2] = S.proj === 'ps' ? ['ink', 'Projection plane'] : ['dep', S.proj === 'lamb' ? 'Parallel of origin' : 'Tangent circle'];
  if (keyFor !== vm + S.proj) { keyFor = vm + S.proj; const k = $('key'); k.innerHTML = KEYS[vm].map(q => '<span><i style="background:var(--' + q[0] + ')"></i>' + q[1] + '</span>').join(''); k.hidden = !KEYS[vm].length; layout(); }
  for (const b of $('tabs').querySelectorAll('[data-m]')) b.setAttribute('aria-pressed', b.dataset.m === S.mode);
  for (const s of document.querySelectorAll('section[data-m]')) s.hidden = s.dataset.m !== S.mode;
  $('secpos').hidden = $('secall').hidden = quiz; soloTitles();
  const app = document.querySelector('.app'); if (app.classList.contains('quiz') !== quiz) { app.classList.toggle('quiz', quiz); if (S.solo) layout(); }   // «Info» becomes «Task»: the row of buttons is measured again
  $('r1v').className = '';
  $('acoord').textContent = fLat(S.A.lat) + ' ' + fLon(S.A.lon); $('bcoord').textContent = fLat(S.B.lat) + ' ' + fLon(S.B.lon);
  $('c-' + S.mode).innerHTML = PANEL[S.mode]();
  const fa = magF(S.A.lat)(S.A.lon).d, fb = magF(S.B.lat)(S.B.lon).d, T = { a: fLat(S.A.lat) + ' ' + fLon(S.A.lon), b: fLat(S.B.lat) + ' ' + fLon(S.B.lon),
    dlat: fDM(c.dlat) + NB + NS(c.dlat) + ' = ' + fNM(abs(c.dlat) * 60), dlon: fDM(c.dlon) + NB + EW(c.dlon), mlat: fLat(c.mlat),
    dep: [S.A.lat, S.B.lat, c.mlat].map(v => fNM(c.dep(v))).join(' / '), conv: fDeg(c.conv), ca: fDeg(c.ca),
    gcd: fNM(c.nm) + ' / ' + fInt(c.nm * 1.852) + NB + 'km', gct: fTrk(c.t1) + ' / ' + fTrk(c.t2), vx: c.vx && !c.same ? fLat(c.vx.lat) + ' ' + fLon(c.vx.lon) : '–',
    rlt: fTrk(c.rlT), rld: fNM(c.rlNM), lmt: fDur(abs(c.dlon) / 15) + (abs(c.dlon) < 1e-9 ? '' : c.dlon > 0 ? ', B ahead' : ', B behind'), var: fVar(fa) + ' / ' + fVar(fb) };
  for (const k in T) $('v-' + k).textContent = T[k];
  save(); redraw();
}
function syncPreset() {                                  // show the example that matches the two positions, if any
  let v = '';
  for (const o of $('preset').options) { const q = o.value.split(',').map(Number); if (q.length >= 4 && abs(q[0] - S.A.lat) < 1e-4 && abs(q[1] - S.A.lon) < 1e-4 && abs(q[2] - S.B.lat) < 1e-4 && abs(q[3] - S.B.lon) < 1e-4) { v = o.value; break; } }
  $('preset').value = v;
}
const capName = k => k.city + ', ' + k.land;          // no middle dot anywhere: Overpass draws it without any width
function fields() {
  $('alat').value = fLat(S.A.lat); $('alon').value = fLon(S.A.lon); $('blat').value = fLat(S.B.lat); $('blon').value = fLon(S.B.lon);
  for (const k of ['alat', 'alon', 'blat', 'blon']) $(k).classList.remove('bad'); $('err').hidden = true; syncPreset(); syncCaps();
}
function syncCaps() { for (const [id, pt] of [['acity', 'A'], ['bcity', 'B']]) { const el = $(id); if (document.activeElement === el && el.getAttribute('aria-expanded') === 'true') continue; const k = capAt(S[pt]); el.value = k ? capName(k) : ''; } }
function setPt(pt, p) {                                  // put A or B on a position and bring it into view
  S[pt] = { lat: p.lat, lon: p.lon }; $('preset').value = ''; fields(); render();
  if (!userView || !seen(V(p.lat, p.lon))) frame();
}

// ---------- interaction ----------
for (const [id, pt, key] of [['alat', 'A', 'lat'], ['alon', 'A', 'lon'], ['blat', 'B', 'lat'], ['blon', 'B', 'lon']]) {
  const el = $(id), read = fin => {
    const v = parseAng(el.value, key === 'lat');
    el.classList.toggle('bad', v === null && (fin || el.value.trim() !== ''));
    $('err').hidden = !document.querySelector('.ll input.bad');
    if (v === null) return;
    S[pt][key] = v; syncPreset(); syncCaps(); render();
    if (fin) { el.value = key === 'lat' ? fLat(v) : fLon(v); if (!userView || !seen(V(S[pt].lat, S[pt].lon))) frame(); }
  };
  el.addEventListener('input', () => read(false)); el.addEventListener('change', () => read(true));
}
$('preset').addEventListener('change', e => {
  const v = e.target.value.split(','); if (v.length < 4) return;
  S.A = { lat: +v[0], lon: +v[1] }; S.B = { lat: +v[2], lon: +v[3] }; if (v[4]) S.mode = v[4];
  fields(); render(); frame();
});
$('swap').addEventListener('click', () => { [S.A, S.B] = [S.B, S.A]; $('preset').value = ''; fields(); render(); if (!userView) frame(); });
$('snap').addEventListener('change', e => { S.snap = e.target.checked; save(); });
function setMode(m) {
  const was = S.mode; S.mode = m; closePick();
  if (m === 'quiz') { if (was !== 'quiz') quizEnter(was); render(); quizFrame(); return; }
  if (was === 'quiz') quizLeave();                       // leaving practice: the person's own points, chart and time come back
  render(); if (!userView || was === 'quiz' || m === 'chart' || !(seen(c.a) || seen(c.b))) frame();
}
$('tabs').addEventListener('click', e => {
  const b = e.target.closest('button[data-m]'); if (!b) return;
  if (S.solo && b.dataset.m === 'quiz' && !soloInfo) soloPart('info', true);   // practising in full screen: the task shows at once
  setMode(b.dataset.m);
});
$('kcaps').addEventListener('change', e => { S.caps = e.target.checked; hoverCap = null; closePick(); save(); redraw(); });
$('kca').addEventListener('change', e => { S.ca = e.target.checked; render(); });
$('kcone').addEventListener('change', e => { S.cone = e.target.checked; render(); frame(); });
for (const [id, s] of [['depW', -1], ['depE', 1]]) $(id).addEventListener('click', () => {
  const nm = +$('depnm').value, cl = cos(S.A.lat * RAD); if (!(nm > 0) || cl < 1e-6) return;
  const dl = min(180, nm / 60 / cl); S.B = { lat: S.A.lat, lon: wrap180(S.A.lon + s * dl) }; $('preset').value = ''; fields(); render(); frame();
});
$('proj').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.proj = b.dataset.p; render(); frame(); });
$('phi0').addEventListener('change', e => { const v = parseAng(e.target.value, true); if (v === null || abs(v) < 5 || abs(v) > 85) { e.target.classList.add('bad'); return; } S.p0 = v; render(); });
$('p0auto').addEventListener('click', () => { S.p0 = null; render(); });
const dateStr = ms => { const d = new Date(ms); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); };
function timeFields() { $('date').value = dateStr(S.day); $('tm').value = S.tm; }
$('date').addEventListener('change', e => { const q = e.target.value.split('-').map(Number); if (q.length === 3 && q[0] > 1900 && q[0] < 2200) { S.day = Date.UTC(q[0], q[1] - 1, q[2]); render(); } });
$('tm').addEventListener('input', e => { S.tm = +e.target.value; render(); });
$('now').addEventListener('click', () => { Object.assign(S, nowUTC()); timeFields(); render(); });
const fit = () => { closePick(); if (S.mode === 'quiz') quizFrame(); else frame(); };
$('zin').addEventListener('click', () => zoomBy(1.4, 300)); $('zout').addEventListener('click', () => zoomBy(1 / 1.4, 300)); $('zfit').addEventListener('click', fit);

// light or dark: the person's own choice (S.look) wins over the viewer's theme; '' follows the viewer
// In ATPLReady (theme= in the address, Dejan 12.12.2026) the app's mode always wins: the stored choice is ignored and the switch hidden.
const APP_THEME = /[?&]theme=(dark|light)/.test(location.search);
if (APP_THEME) { S.look = ''; $('look').hidden = true; }
const rootEl = document.documentElement, darkMQ = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => S.look ? S.look === 'dark' : rootEl.getAttribute('data-theme') ? rootEl.getAttribute('data-theme') === 'dark' : darkMQ.matches;
function applyLook() {
  if (S.look) rootEl.setAttribute('data-look', S.look); else rootEl.removeAttribute('data-look');
  const d = isDark(), b = $('look'); b.setAttribute('aria-label', d ? 'Switch to light view' : 'Switch to dark view'); b.title = d ? 'Light view' : 'Dark view';
}
$('look').addEventListener('click', () => { if (APP_THEME) return; S.look = isDark() ? 'light' : 'dark'; applyLook(); save(); readColours(); redraw(); });

// real colours (satellite image) or the colours of a chart: a choice of its own, with either look
function applyReal() {
  const b = $('real'); b.setAttribute('aria-pressed', S.real ? 'true' : 'false'); $('kreal').checked = S.real; fig.classList.toggle('real', S.real);
  if (S.real && earthState === 'load') b.setAttribute('aria-busy', 'true'); else b.removeAttribute('aria-busy');
}
function setReal(on) { S.real = on; if (on) loadEarth(); applyReal(); save(); redraw(); }
$('real').addEventListener('click', () => setReal(!S.real));
$('kreal').addEventListener('change', e => setReal(e.target.checked));

// full screen: the globe filling the window (data-solo on the root), and the browser's own full screen where the page may ask for it.
// Not kept: a reload starts with the menu. The same yellow button, F and Esc bring the menu back. In full screen «Menu» (M) shows the
// tiles and «Info» (I) the readout with the panel, «Task» while practising (data-smenu, data-sinfo); both stay as chosen for the visit.
const FS_OK = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
let soloY = 0, fsWas = false, soloMenu = false, soloInfo = false;
function applySolo() {
  for (const [a, on] of [['data-solo', S.solo], ['data-smenu', soloMenu], ['data-sinfo', soloInfo]]) if (on) rootEl.setAttribute(a, ''); else rootEl.removeAttribute(a);
  const b = $('fs'); b.setAttribute('aria-pressed', S.solo ? 'true' : 'false'); b.title = S.solo ? 'Exit full screen (F or Esc)' : 'Full screen (F)';
  soloTitles();
}
function soloTitles() {
  const m = $('smenu'), i = $('sinfo');
  m.setAttribute('aria-expanded', soloMenu ? 'true' : 'false'); m.title = (soloMenu ? 'Hide' : 'Show') + ' the menu (M)';
  i.setAttribute('aria-expanded', soloInfo ? 'true' : 'false'); i.title = (soloInfo ? 'Hide' : 'Show') + (S.mode === 'quiz' ? ' the task (I)' : ' the info (I)');
}
function soloPart(k, on) {                                // full screen: show or hide the menu (k 'menu') or the readout with the panel (k 'info')
  const f = document.activeElement, b = $(k === 'menu' ? 'smenu' : 'sinfo');
  if (k === 'menu') soloMenu = on; else soloInfo = on;
  applySolo(); if (!S.solo) return;
  if (!on && f && f !== b && f !== document.body && !f.offsetParent) b.focus({ preventScroll: true });   // the focus was in the part now hidden
  closePick(); layout(); redraw();
}
$('smenu').addEventListener('click', () => soloPart('menu', !soloMenu));
$('sinfo').addEventListener('click', () => soloPart('info', !soloInfo));
function setSolo(on) {
  if (on === S.solo) return;
  const f = document.activeElement;
  if (on) soloY = window.scrollY;
  S.solo = on; closePick(); applySolo();
  if (on && f && f !== ov && f !== $('fs') && f !== document.body && !f.offsetParent) ov.focus({ preventScroll: true });   // focus was on a part that is now hidden
  if (!on) window.scrollTo(0, soloY);
  layout(); redraw();
}
function fsCall(on) {                                    // the browser's full screen, where the browser and the page's frame allow it
  const d = document, r = d.documentElement, fn = on ? r.requestFullscreen || r.webkitRequestFullscreen : d.exitFullscreen || d.webkitExitFullscreen;
  if (!FS_OK || !fn || on === !!fsEl()) return;
  try { const q = fn.call(on ? r : d); if (q && q.catch) q.catch(() => {}); } catch (e) { /* not allowed here */ }
}
function toggleFull() { const on = !S.solo; setSolo(on); fsCall(on); }
for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => {   // the browser left full screen (its own Esc): the menu comes back too
  const on = !!fsEl(); if (fsWas && !on && S.solo) setSolo(false); fsWas = on;
});
$('fs').addEventListener('click', toggleFull);
document.addEventListener('keydown', e => {                // F full screen, Esc back; in full screen M the menu, I the info
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
  const t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)), k = (e.key || '').toLowerCase();
  if (e.key === 'Escape') { if (S.solo) { e.preventDefault(); setSolo(false); fsCall(false); } return; }
  if (typing || e.repeat) return;
  if (S.solo && (k === 'm' || k === 'i')) { e.preventDefault(); if (k === 'm') soloPart('menu', !soloMenu); else soloPart('info', !soloInfo); }
});

// folded parts of the panel: every part of one kind (data-k) opens and closes with the others, and stays as the person left it
function applyOpen() { for (const el of document.querySelectorAll('details[data-k]')) el.open = !!S.open[el.dataset.k]; }
for (const el of document.querySelectorAll('details[data-k]')) el.addEventListener('toggle', () => {
  const k = el.dataset.k; if (!!S.open[k] === el.open) return;
  S.open[k] = el.open; for (const o of document.querySelectorAll('details[data-k="' + k + '"]')) if (o !== el) o.open = el.open;
  save();
});

// capital pickers: a search field with a list for each point
const coarse = window.matchMedia ? window.matchMedia('(pointer:coarse)') : { matches: false };
for (const [id, pt] of [['acity', 'A'], ['bcity', 'B']]) {
  const el = $(id), list = $(id.replace('city', 'list')); let items = [], act = -1;
  const close = () => { list.hidden = true; el.setAttribute('aria-expanded', 'false'); el.removeAttribute('aria-activedescendant'); act = -1; };
  const mark = i => {
    act = i; for (const o of list.children) o.setAttribute('aria-selected', +o.dataset.i === i);
    const o = i >= 0 ? list.children[i] : null;
    if (o) { el.setAttribute('aria-activedescendant', o.id); list.scrollTop = clamp(list.scrollTop, o.offsetTop + o.offsetHeight - list.clientHeight + 4, o.offsetTop - 4); } else el.removeAttribute('aria-activedescendant');
  };
  const open = all => {
    items = capSearch(all ? '' : el.value); list.textContent = '';
    if (!items.length) { const o = document.createElement('li'); o.className = 'none'; o.setAttribute('role', 'presentation'); o.textContent = 'No capital found'; list.append(o); }
    items.forEach((k, i) => {
      const o = document.createElement('li'), b = document.createElement('b'), n = document.createElement('span'), q = document.createElement('small');
      o.id = id + '-' + i; o.setAttribute('role', 'option'); o.dataset.i = i; b.textContent = k.land; n.textContent = k.city; q.textContent = fLat(k.lat) + ' ' + fLon(k.lon);
      o.append(b, n, q); list.append(o);
    });
    list.hidden = false; el.setAttribute('aria-expanded', 'true'); list.scrollTop = 0; reveal();
    mark(all ? items.indexOf(capAt(S[pt])) : items.length ? 0 : -1);
  };
  const reveal = () => {                                   // keeps the open list inside the visible area, also above an on-screen keyboard
    if (list.hidden) return;
    const vv = window.visualViewport, top = vv ? vv.offsetTop : 0, bot = top + (vv ? vv.height : innerHeight);
    list.style.maxHeight = '';
    const over = list.getBoundingClientRect().bottom + 8 - bot, room = el.getBoundingClientRect().top - 30 - top;
    if (over > 1 && room > 1) { const dy = min(over, room), pn = el.closest('.panel'), was = pn.scrollTop; pn.scrollTop += dy; if (abs(pn.scrollTop - was) < 1) window.scrollBy(0, dy); }
    const space = bot - list.getBoundingClientRect().top - 8;
    if (space < list.offsetHeight) list.style.maxHeight = max(88, space) + 'px';
  };
  if (window.visualViewport) window.visualViewport.addEventListener('resize', reveal);
  const choose = k => { close(); el.value = capName(k); setPt(pt, k); if (coarse.matches) el.blur(); };   // on a touch screen the keyboard gives the globe back
  el.addEventListener('focus', () => el.select());
  el.addEventListener('click', () => { if (list.hidden) open(true); });
  el.addEventListener('input', () => open(false));
  el.addEventListener('keydown', e => {
    const n = items.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (list.hidden) open(true); else if (n) mark(e.key === 'ArrowDown' ? (act + 1) % n : act <= 0 ? n - 1 : act - 1); }
    else if (e.key === 'Enter' && !list.hidden && items[act]) { e.preventDefault(); choose(items[act]); }
    else if (e.key === 'Escape' && !list.hidden) { e.preventDefault(); close(); syncCaps(); }
  });
  el.addEventListener('blur', () => { close(); syncCaps(); });
  list.addEventListener('pointerdown', e => e.preventDefault());   // the field keeps the focus while an entry is chosen
  list.addEventListener('mousedown', e => e.preventDefault());
  list.addEventListener('click', e => { const o = e.target.closest('[role=option]'); if (o) choose(items[+o.dataset.i]); });
}

const ptrs = new Map(); let drag = null;
const xy = e => { const r = ov.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const hit = (x, y) => { if (S.mode === 'quiz') return null; let best = null, bd = 26; for (const k of ['B', 'A']) { const p = P(k === 'A' ? c.a : c.b), d = hypot(p[0] - x, p[1] - y); if (p[2] > HZ && d < bd) { bd = d; best = k; } } return best; };
const capHit = (x, y, rad) => { if (!S.caps) return null; let best = null, bd = rad; for (const k of CAPS) { const p = P(k.v); if (p[2] <= HZ + .012) continue; const d = hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = k; } } return best; };
function openPick(k) {                                   // small card at a capital: put A or B there
  const p = P(k.v), el = $('pick'); pickCap = k; hoverCap = null;
  $('pickn').textContent = k.city + ', ' + k.land; $('pickp').textContent = fLat(k.lat) + ' ' + fLon(k.lon);
  el.hidden = false; const w = el.offsetWidth, h = el.offsetHeight;
  el.style.left = clamp(p[0] - w / 2, 6, max(6, W - w - 6)) + 'px'; el.style.top = (p[1] + 16 + h > H - 6 ? max(6, p[1] - 16 - h) : p[1] + 16) + 'px';
  redraw();
}
function closePick() { if (!pickCap) return; pickCap = null; $('pick').hidden = true; redraw(); }
for (const pt of ['A', 'B']) $('pick' + pt).addEventListener('click', () => { const k = pickCap; closePick(); if (k) setPt(pt, k); });
$('pick').addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closePick(); ov.focus(); } });   // Esc closes the card first, not the full screen
ov.addEventListener('pointerdown', e => {
  const [x, y] = xy(e); ptrs.set(e.pointerId, [x, y]); try { ov.setPointerCapture(e.pointerId); } catch (er) { /* pointer already gone */ }
  anim = null; closePick();
  if (ptrs.size === 2) { const q = [...ptrs.values()]; drag = { pinch: hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]), zoom: view.zoom }; return; }
  const k = hit(x, y); drag = k ? { pt: k } : { x, y, lon: view.lon, lat: view.lat, tap: true }; if (!k) ov.style.cursor = 'grabbing';
});
ov.addEventListener('pointermove', e => {
  const [x, y] = xy(e);
  if (!ptrs.has(e.pointerId)) {
    const k = hit(x, y), h = k || e.pointerType !== 'mouse' ? null : capHit(x, y, 9);
    ov.style.cursor = k ? 'move' : h && S.mode !== 'quiz' ? 'pointer' : 'grab';
    if (h !== hoverCap) { hoverCap = h; redraw(); }
    return;
  }
  ptrs.set(e.pointerId, [x, y]); if (!drag) return;
  if (drag.pinch) { if (ptrs.size < 2) return; const q = [...ptrs.values()]; view.zoom = clamp(drag.zoom * hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) / drag.pinch, .45, 7); userView = true; redraw(); return; }
  if (drag.pt) {
    const g = unproject(x, y); if (!g) return;
    let q = LL(g); if (S.snap) { const k = capHit(x, y, 11); q = k ? { lat: k.lat, lon: k.lon } : { lat: round(q.lat), lon: round(q.lon) }; }
    S[drag.pt] = { lat: clamp(q.lat, -90, 90), lon: wrap180(q.lon) }; $('preset').value = ''; fields(); render(); return;
  }
  if (drag.tap) { if (hypot(x - drag.x, y - drag.y) < 5) return; drag.tap = false; drag.x = x; drag.y = y; }   // a click stays a click
  const k = DEG / (Rpx * 1.1832);
  view.lat = clamp(drag.lat + (y - drag.y) * k, -90, 90); view.lon = wrap180(drag.lon - (x - drag.x) * k / max(cos(view.lat * RAD), .25)); userView = true; redraw();
});
const up = e => {
  const [x, y] = xy(e), d = drag, one = ptrs.size === 1;
  ptrs.delete(e.pointerId); drag = null; ov.style.cursor = 'grab';
  if (e.type === 'pointerup' && d && d.tap && one && S.mode !== 'quiz') { const k = capHit(x, y, e.pointerType === 'mouse' ? 10 : 20); if (k) openPick(k); }
};
ov.addEventListener('pointerup', up); ov.addEventListener('pointercancel', up);
ov.addEventListener('pointerleave', () => { if (hoverCap) { hoverCap = null; redraw(); } });
ov.addEventListener('wheel', e => {
  if (!e.ctrlKey && !S.solo && getComputedStyle(document.querySelector('.panel')).overflowY !== 'auto') return;   // stacked layout: let the page scroll
  e.preventDefault(); anim = null; closePick(); view.zoom = clamp(view.zoom * exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), .45, 7); userView = true; redraw();
}, { passive: false });
ov.addEventListener('keydown', e => {
  const st = 6 / view.zoom, k = e.key;
  if (k === 'Escape') { if (pickCap) { e.preventDefault(); closePick(); } return; }
  if (k === 'ArrowLeft') view.lon = wrap180(view.lon - st); else if (k === 'ArrowRight') view.lon = wrap180(view.lon + st);
  else if (k === 'ArrowUp') view.lat = min(90, view.lat + st); else if (k === 'ArrowDown') view.lat = max(-90, view.lat - st);
  else if (k === '+' || k === '=') view.zoom = min(7, view.zoom * 1.25); else if (k === '-') view.zoom = max(.45, view.zoom / 1.25);
  else if (k === 'Home') { fit(); return; } else return;
  e.preventDefault(); anim = null; closePick(); userView = true; redraw();
});

// ---------- layout ----------
function layout() {                                      // globe centred in the stage above the legend; labels keep clear of legend and buttons
  const k = $('key'), t = document.querySelector('.tools'), b = $('fsbar'), bs = [...b.children].filter(e => e.offsetParent);
  b.classList.remove('tight'); if (bs.length > 1 && bs[bs.length - 1].offsetTop > bs[0].offsetTop + 2) b.classList.add('tight');   // the row of buttons would wrap: words only
  const rd = document.querySelector('.read'), kh = k.offsetHeight, bot = H - (rd && rd.offsetParent ? rd.offsetHeight + 22 : 4), bb = b.offsetTop + b.offsetHeight + 6;   // legend at the top, readout card at the bottom of the stage
  let top = kh + 12; cx = W / 2; R0 = .4 * min(W, H);
  if (S.solo && b.offsetLeft + b.offsetWidth > cx - R0 / 2 && (top + bot) / 2 - R0 < bb) { top = bb; R0 = max(.82 * R0, min(R0, (bot - top) / 2 - 2)); }   // full screen: the row of buttons reaches over the globe, which moves below it
  cy = (top + bot) / 2;
  UI = [[k.offsetLeft, k.offsetTop, k.offsetLeft + k.offsetWidth, k.offsetTop + k.offsetHeight], rd ? [rd.offsetLeft, rd.offsetTop, rd.offsetLeft + rd.offsetWidth, H] : [0, 0, 0, 0], [t.offsetLeft - 4, 0, t.offsetLeft + t.offsetWidth + 4, t.offsetTop + t.offsetHeight + 4],
    [b.offsetLeft - 4, 0, b.offsetLeft + b.offsetWidth + 4, b.offsetTop + b.offsetHeight + 4]];
}
function resize() {
  W = fig.clientWidth; H = fig.clientHeight; if (!W || !H) return;
  closePick(); dpr = min(window.devicePixelRatio || 1, 2.5);
  for (const cv of [glc, ov]) { cv.width = round(W * dpr); cv.height = round(H * dpr); }
  layout();
  if (S.mode === 'chart') $('c-chart').innerHTML = PANEL.chart();
  draw();
}
