// Erde und Kartenflächen: Landmaske aus den Küstenlinien des Navigationsglobus (window.LAND), ein Kartenbild im Shader
// (Meer, Land, Küste, Gradnetz alle 10°, Standardparallelen), die Erdkugel, Zylinder, Kegel oder Ebene darum,
// Abrollen bis zur flachen Karte, Projektionsstrahlen («Licht») und alle Linien auf Kugel und Karte.

/* ---------- Landmaske ---------- */
function decodeLand(s) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', TB = new Uint8Array(128);
  for (let i = 0; i < 64; i++) TB[A.charCodeAt(i)] = i;
  let i = 0, x = 0, y = 0; const rings = [];
  const num = () => { let r = 0, sh = 0, b; do { b = TB[s.charCodeAt(i++) & 127]; r |= (b & 31) << sh; sh += 5; } while (b & 32 && i < s.length); return r; };
  const zz = () => { const v = num(); return v & 1 ? -((v + 1) >> 1) : v >> 1; };
  while (i < s.length) { const n = num(), r = []; for (let k = 0; k < n; k++) { x += zz(); y += zz(); r.push([x / 50, y / 50]); } if (r.length > 2) rings.push(r); }
  return rings;
}
let RINGS = []; try { if (typeof window.LAND === 'string') RINGS = decodeLand(window.LAND); } catch (e) { RINGS = []; }
// Plattkarte (equirectangular) der Landmassen, weiss = Land; wie im Navigationsglobus
function landMask(w, blur) {
  const c = document.createElement('canvas'); c.width = w; c.height = w / 2;
  const k = c.getContext('2d'), sc = w / 360;
  k.fillStyle = '#000'; k.fillRect(0, 0, w, w / 2); k.fillStyle = '#fff'; if (blur) k.filter = 'blur(' + blur + 'px)'; k.beginPath();
  for (const r of RINGS) {
    const n = r.length, polar = Math.abs(r[n - 1][0] - r[0][0]) > 180, pl = r[0][1] < 0 ? -90 : 90;
    for (const off of [-360, 0, 360]) {
      for (let i = 0; i < n; i++) { const X = (r[i][0] + off + 180) * sc, Y = (90 - r[i][1]) * sc; if (i) k.lineTo(X, Y); else k.moveTo(X, Y); }
      if (polar) { k.lineTo((r[n - 1][0] + off + 180) * sc, (90 - pl) * sc); k.lineTo((r[0][0] + off + 180) * sc, (90 - pl) * sc); }
      k.closePath();
    }
  }
  k.fill('nonzero');
  return c;
}
const MASKW = Math.min(4096, renderer.capabilities.maxTextureSize || 4096) >= 4096 && !matchMedia('(max-width:820px)').matches ? 4096 : 2048;
const maskCv = landMask(MASKW, MASKW / 2048);
const maskTex = new T.CanvasTexture(maskCv);
maskTex.wrapS = T.RepeatWrapping; maskTex.minFilter = T.LinearFilter; maskTex.magFilter = T.LinearFilter; maskTex.generateMipmaps = false;
// Für die Karten im Menü: Maske als Zahlen (1024 × 512 genügt)
const MASK2D = (() => { const c = landMask(1024), d = c.getContext('2d').getImageData(0, 0, 1024, 512).data, a = new Uint8Array(1024 * 512); for (let i = 0; i < a.length; i++) a[i] = d[i * 4]; return a; })();
const isLand = (lat, lon) => { const x = Math.floor((wrap180(lon) + 180) / 360 * 1024) & 1023, y = clamp(Math.floor((90 - lat) / 180 * 512), 0, 511); return MASK2D[y * 1024 + x] > 127; };

/* ---------- Kartenbild im Shader ---------- */
const MU = {
  uMask: { value: maskTex }, uSea: { value: new T.Color() }, uLand: { value: new T.Color() }, uGrid: { value: new T.Color() }, uStdC: { value: new T.Color() },
  uPaper: { value: new T.Color() }, uGlow: { value: new T.Color(C.light) }, uS1: { value: 30 }, uS2: { value: 60 }, uStdOn: { value: 1 }, uGridOn: { value: 1 }, uL: { value: SUN },
};
const MAP_FS = `uniform sampler2D uMask; uniform vec3 uSea; uniform vec3 uLand; uniform vec3 uGrid; uniform vec3 uStdC; uniform vec3 uPaper; uniform vec3 uGlow;
uniform float uS1; uniform float uS2; uniform float uStdOn; uniform float uGridOn; uniform vec3 uL;
uniform float uRev; uniform float uMode; uniform float uOp; uniform float uGlobe;
varying vec2 vLL; varying vec3 vW; varying vec3 vP;
void main(){
  vec2 ll = vLL;
  if (uGlobe > 0.5) { vec3 p = normalize(vP); ll = vec2(degrees(atan(p.x, p.z)), degrees(asin(clamp(p.y, -1.0, 1.0)))); }
  float m = texture2D(uMask, vec2(ll.x / 360.0 + 0.5, ll.y / 180.0 + 0.5)).r;
  vec3 c = mix(uSea, uLand, smoothstep(0.35, 0.65, m));
  float cw = fwidth(m) + 1e-4;
  c = mix(c, uGrid, (1.0 - smoothstep(0.0, 1.6 * cw, abs(m - 0.5))) * 0.55);
  vec2 w = vec2(min(fwidth(ll.x), fwidth(mod(ll.x + 360.0, 360.0))), fwidth(ll.y)) + 1e-5;
  vec2 g = abs(fract(ll / 10.0 + 0.5) - 0.5) * 10.0;
  float gl = max(1.0 - smoothstep(0.35 * w.x, 1.3 * w.x, g.x), 1.0 - smoothstep(0.35 * w.y, 1.3 * w.y, g.y));
  if (ll.y > 89.0 || ll.y < -89.0) gl *= 0.0;
  float eq = max(1.0 - smoothstep(0.9 * w.y, 2.0 * w.y, abs(ll.y)), 1.0 - smoothstep(0.9 * w.x, 2.0 * w.x, abs(ll.x)));
  c = mix(c, uGrid, max(gl * 0.5, eq * 0.75) * uGridOn);
  float sd = min(abs(ll.y - uS1), abs(ll.y - uS2));
  c = mix(c, uStdC, (1.0 - smoothstep(1.1 * w.y, 2.4 * w.y, sd)) * uStdOn);
  float a = uOp;
  if (uGlobe < 0.5) {
    // Licht: das Bild entsteht zuerst dort, wo die Fläche die Erde berührt
    float d = uMode < 0.5 ? abs(ll.y) : uMode < 1.5 ? ((ll.y > uS1 && ll.y < uS2) ? 0.0 : sd) : 90.0 - ll.y;
    float rv = 1.0 - smoothstep(uRev - 2.0, uRev + 2.0, d);
    float edge = (1.0 - smoothstep(0.0, 3.5, abs(d - uRev))) * step(0.5, uRev) * (1.0 - step(89.0, uRev));
    c = mix(uPaper, c, rv) + uGlow * edge * 0.55;
    a = mix(uOp * 0.55, uOp, rv);
  }
  vec3 n = uGlobe > 0.5 ? normalize(vW) : normalize(cross(dFdx(vW), dFdy(vW)));
  float sh = uGlobe > 0.5 ? 0.72 + 0.34 * max(dot(n, uL), 0.0) : 0.86 + 0.16 * abs(dot(n, uL));
  gl_FragColor = vec4(c * sh, a);
}`;
const SURF_VS = 'attribute vec2 aLL; varying vec2 vLL; varying vec3 vW; varying vec3 vP; void main(){ vLL = aLL; vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
function mapMat(globe, o) {
  return new T.ShaderMaterial(Object.assign({
    uniforms: Object.assign({}, MU, { uRev: { value: 90 }, uMode: { value: 0 }, uOp: { value: 1 }, uGlobe: { value: globe ? 1 : 0 } }),
    vertexShader: SURF_VS, fragmentShader: MAP_FS, extensions: { derivatives: true },
  }, o));
}
themeHooks.push(() => { MU.uSea.value.set(TH.sea); MU.uLand.value.set(TH.land); MU.uGrid.value.set(TH.grid); MU.uStdC.value.set(TH.std); MU.uPaper.value.set(TH.paper); });

/* ---------- Erdkugel und Achse ---------- */
const EARTH = group(scene);
const globeMat = mapMat(true, { transparent: true });
const globe = mesh(new T.SphereGeometry(RE, 160, 96), globeMat, EARTH);
globe.renderOrder = 0;
const axisL = tubes(1.4); axisL.geometry = tubeGeo([{ p: [V(0, -RE * 1.9, 0), V(0, RE * 2.6, 0)], c: C.grey, a: 0.7, dash: 28 }]); EARTH.add(axisL);

/* ---------- Kartenfläche: Gitter in Länge und Breite, flache Koordinaten aus 05-rechnen ---------- */
const SF = { P: null, kind: 'merc', nx: 0, ny: 0, XY: null, LL: null, bb: null, A: [0, 0, 1], Tgt: [0, 0, 0], u1: 0, s: 0, cb0: 0 };
const surfGeo = new T.BufferGeometry();
const SURF_O = { transparent: true, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 };
const surfMatF = mapMat(false, Object.assign({ side: T.FrontSide }, SURF_O)), surfMatB = mapMat(false, Object.assign({ side: T.BackSide }, SURF_O));
const surfB = mesh(surfGeo, surfMatB, scene), surfF = mesh(surfGeo, surfMatF, scene);
surfB.renderOrder = 1; surfF.renderOrder = 2; surfB.frustumCulled = surfF.frustumCulled = false;
function buildSurface() {
  const P = makeProj(S.proj, S.s1, S.s2); SF.P = P; SF.kind = S.proj;
  const dl = 2.5, lons = [], lats = [];
  for (let l = -180; l <= 180 + 1e-9; l += dl) lons.push(l);
  for (let f = P.lat0; f <= P.lat1 - 1e-9; f += 1) lats.push(f);
  lats.push(S.proj === 'merc' ? P.lat1 : S.proj === 'lamb' ? 89.6 : 90);
  const nx = lons.length, ny = lats.length, N = nx * ny;
  const XY = new Float32Array(N * 2), LL = new Float32Array(N * 2);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, xy = P.xy(lats[j], lons[i]);
    XY[k * 2] = xy[0]; XY[k * 2 + 1] = xy[1]; LL[k * 2] = lons[i]; LL[k * 2 + 1] = lats[j];
    x0 = Math.min(x0, xy[0]); x1 = Math.max(x1, xy[0]); y0 = Math.min(y0, xy[1]); y1 = Math.max(y1, xy[1]);
  }
  const idx = new Uint32Array((nx - 1) * (ny - 1) * 6); let ii = 0;
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
    idx[ii++] = a; idx[ii++] = b; idx[ii++] = c; idx[ii++] = b; idx[ii++] = d; idx[ii++] = c;
  }
  Object.assign(SF, { nx, ny, XY, LL, bb: { x0, x1, y0, y1, xm: (x0 + x1) / 2, ym: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 } });
  // Anker der Fläche (in Erdradien): Zylinder vorne am Äquator, Kegel an der Spitze, Ebene am Nordpol
  if (S.proj === 'merc') SF.A = [0, 0, 1];
  else if (S.proj === 'lamb') {
    const n = P.n, cb = Math.sqrt(1 - n * n); SF.cb0 = cb;
    const ya = P.std.map(s => Math.sin(s * RAD) + P.rho(s) * cb).reduce((a, b) => a + b) / P.std.length;
    SF.A = [0, ya, 0];
  } else SF.A = [0, 1, 0];
  SF.Tgt = [1.45 + SF.bb.w / 2, 0, 0];
  surfGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage));
  surfGeo.setAttribute('aLL', new T.BufferAttribute(LL, 2));
  surfGeo.setIndex(new T.BufferAttribute(idx, 1));
  const mode = S.proj === 'merc' ? 0 : S.proj === 'lamb' ? 1 : 2;
  for (const m of [surfMatF, surfMatB]) m.uniforms.uMode.value = mode;
  MU.uS1.value = S.proj === 'lamb' ? S.s1 : S.proj === 'merc' ? 0 : 90; MU.uS2.value = S.proj === 'lamb' ? S.s2 : MU.uS1.value;
  SF.key = null;
}
// Lage eines Kartenpunkts (X, Y in Erdradien) im Raum für Abrollen u1 (0 = gewickelt, 1 = flach) und Verschieben s (auf den Kartentisch)
function surfPos(X, Y, out) {
  const u1 = SF.u1, s = SF.s, A = SF.A; let px, py, pz, rot = 0;
  if (SF.kind === 'merc') {
    if (u1 < 1e-4) { px = Math.sin(X); py = Y; pz = Math.cos(X); }
    else { const rc = 1 / Math.max(1 - u1, 1e-4), a = X / rc; px = rc * Math.sin(a); py = Y; pz = 1 + rc * (Math.cos(a) - 1); }
  } else if (SF.kind === 'lamb') {
    const n = SF.P.n, w = n + (1 - n) * u1, sb = w, cb = Math.sqrt(Math.max(0, 1 - w * w)), r = Math.hypot(X, Y), al = Math.atan2(X, -Y), az = al / w;
    px = A[0] + r * sb * Math.sin(az); py = A[1] - r * cb; pz = A[2] + r * sb * Math.cos(az); rot = 1;
  } else { px = X; py = 1; pz = -Y; rot = 1; }
  if (s > 0) {
    let qx = px - A[0], qy = py - A[1], qz = pz - A[2];
    if (rot) { const th = s * Math.PI / 2, c = Math.cos(th), sn = Math.sin(th), y2 = qy * c - qz * sn, z2 = qy * sn + qz * c; qy = y2; qz = z2; }
    const Dx = SF.Tgt[0] - A[0] - SF.bb.xm, Dy = SF.Tgt[1] - A[1] - SF.bb.ym, Dz = SF.Tgt[2] - A[2];
    px = A[0] + qx + s * Dx; py = A[1] + qy + s * Dy; pz = A[2] + qz + s * Dz;
  }
  return out.set(px * RE, py * RE, pz * RE);
}
const _p0 = V(0, 0, 0), _p1 = V(0, 0, 0), _p2 = V(0, 0, 0), _nn = V(0, 0, 0);
// Punkt auf der Fläche, ein wenig nach aussen gehoben (für Linien)
function surfPosUp(X, Y, out, up) {
  const e = 0.002;
  surfPos(X, Y, out); surfPos(X + e, Y, _p1); surfPos(X, Y + e, _p2);
  _p1.sub(out); _p2.sub(out); _nn.crossVectors(_p1, _p2);
  if (_nn.lengthSq() > 1e-16) out.addScaledVector(_nn.normalize(), up === undefined ? 0.18 : up);
  return out;
}
function placeSurface() {
  const key = SF.kind + SF.u1.toFixed(5) + SF.s.toFixed(5);
  if (SF.key === key) return; SF.key = key;
  const pos = surfGeo.attributes.position, a = pos.array, XY = SF.XY;
  for (let k = 0; k < SF.nx * SF.ny; k++) { surfPos(XY[k * 2], XY[k * 2 + 1], _p0); a[k * 3] = _p0.x; a[k * 3 + 1] = _p0.y; a[k * 3 + 2] = _p0.z; }
  pos.needsUpdate = true; surfGeo.computeBoundingSphere();
  linesDirty = true;
}

/* ---------- Linien: Strecke, Meridiane, Massstabskreise, Probe ---------- */
let linesDirty = true;
const gLines = tubes(3.2), gThin = tubes(1.8), sLines = tubes(3.8), sThin = tubes(2), rays = tubes(1.8, { depthTest: false });
for (const m of [gLines, gThin]) { m.renderOrder = 3; EARTH.add(m); }
for (const m of [sLines, sThin]) { m.renderOrder = 4; scene.add(m); }
rays.renderOrder = 5; scene.add(rays);
let ROUTE = null;
function computeRoute() {
  const d = ROUTES[S.route], a = ZRH.ll, b = d.ll;
  ROUTE = { d, gc: greatCircle(a, b, 120), rl: rhumbLine(a, b, 120), cv: convergency(a, b) };
  linesDirty = true;
}
// kleiner Kreis (Tissot) um lat, lon mit Winkelradius r (°)
function smallCircle(lat, lon, r, n) {
  const c = llVec(lat, lon), f = lat * RAD, l = lon * RAD, e = [Math.cos(l), 0, -Math.sin(l)], nn = [-Math.sin(f) * Math.sin(l), Math.cos(f), -Math.sin(f) * Math.cos(l)], out = [];
  const cr = Math.cos(r * RAD), sr = Math.sin(r * RAD);
  for (let i = 0; i <= (n || 40); i++) {
    const t = i / (n || 40) * TAU, ct = Math.cos(t), st = Math.sin(t);
    const p = [0, 1, 2].map(k => cr * c[k] + sr * (ct * nn[k] + st * e[k])), ll = vecLL(p);
    if (out.length) ll[1] = out[out.length - 1][1] + wrap180(ll[1] - out[out.length - 1][1]);
    out.push(ll);
  }
  return out;
}
const TISSOT = (() => { const a = []; for (const f of [0, 20, 40, 60, 75]) for (const l of [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180]) a.push([f, l]); return a; })();
// Liste der Linien: { ll: [[lat, lon] …], c, a, dash, thin }
function lineList() {
  const L = [];
  if (ROUTE) {
    if (S.gc) L.push({ ll: ROUTE.gc.pts, c: C.mag, a: 1 });
    if (S.rl) L.push({ ll: ROUTE.rl.pts, c: C.blue, a: 1, dash: 34 });
    if (S.mer) for (const p of [ZRH.ll, ROUTE.d.ll]) { const m = []; for (let f = -80; f <= 90; f += 2) m.push([f, p[1]]); L.push({ ll: m, c: C.green, a: 0.95, thin: 1 }); }
  }
  if (S.tissot) for (const [f, l] of TISSOT) L.push({ ll: smallCircle(f, l, 4.5, 36), c: C.orange, a: 0.95, thin: 1 });
  if (S.probeOn) L.push({ ll: smallCircle(S.probe, ZRH.ll[1], 5, 48), c: C.violet, a: 1 });
  return L;
}
// zerlegt eine Linie an den Rändern der Karte (Breiten ausserhalb) und an Sprüngen über den Schnitt bei ±180°
function splitFor(P, ll) {
  const out = []; let cur = [];
  for (let i = 0; i < ll.length; i++) {
    const [f, l0] = ll[i], l = wrap180(l0);
    const inside = f >= P.lat0 - 1e-9 && f <= P.lat1 + 1e-9;
    if (!inside) { if (cur.length > 1) out.push(cur); cur = []; continue; }
    if (cur.length && Math.abs(l - cur[cur.length - 1][1]) > 180) { if (cur.length > 1) out.push(cur); cur = []; }
    cur.push([f, l]);
  }
  if (cur.length > 1) out.push(cur);
  return out;
}
function rebuildLines() {
  linesDirty = false;
  const L = lineList(), gW = [], gT = [], sW = [], sT = [];
  for (const o of L) {
    const g = o.ll.map(([f, l]) => { const v = llVec(f, l); return V(v[0], v[1], v[2]).multiplyScalar(RE * 1.008); });
    (o.thin ? gT : gW).push({ p: g, c: o.c, a: o.a, dash: o.dash });
    for (const part of splitFor(SF.P, o.ll)) {
      const p = part.map(([f, l]) => { const xy = SF.P.xy(f, l); return surfPosUp(xy[0], xy[1], V(0, 0, 0)); });
      (o.thin ? sT : sW).push({ p, c: o.c, a: o.a, dash: o.dash ? Math.max(4, Math.round(o.dash * part.length / o.ll.length)) : 0 });
    }
  }
  gLines.geometry = tubeGeo(gW, gLines.geometry); gThin.geometry = tubeGeo(gT, gThin.geometry);
  sLines.geometry = tubeGeo(sW, sLines.geometry); sThin.geometry = tubeGeo(sT, sThin.geometry);
  dirty = true;
}

/* ---------- Projektionsstrahlen («Licht») ---------- */
// Ein Strahl geht von der Erdachse durch den Punkt auf der Kugel zum selben Punkt auf der Fläche. Bei der polarstereografischen
// Projektion treffen sich alle Strahlen im Südpol: eine echte Perspektive. Bei Mercator und Lambert liegt der Ursprung für
// jede Breite woanders: diese Karten sind gerechnet, nicht durchleuchtet.
function rayPoints() {
  const lons = [-75, -45, -15, 15, 45, 75];
  const lats = S.proj === 'merc' ? [-60, -30, 0, 30, 60] : S.proj === 'lamb' ? [10, S.s1, (S.s1 + S.s2) / 2, S.s2, 80] : [20, 45, 70];
  const a = []; for (const f of lats) for (const l of lons) a.push([f, l]);
  a.push(ZRH.ll);
  return a;
}
const srcDots = new T.InstancedMesh(new T.SphereGeometry(1, 16, 12), new T.MeshBasicMaterial({ color: new T.Color(C.light), transparent: true, opacity: 0.95, depthWrite: false }), 40);
srcDots.renderOrder = 6; srcDots.frustumCulled = false; scene.add(srcDots);
const lamp = new T.Sprite(new T.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,180,1)'); gr.addColorStop(0.25, 'rgba(255,207,74,0.85)'); gr.addColorStop(1, 'rgba(255,207,74,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })(), transparent: true, depthWrite: false, depthTest: false }));
lamp.renderOrder = 7; scene.add(lamp);
let RAYS = [];
function computeRays() {
  const u1 = SF.u1, s = SF.s; SF.u1 = 0; SF.s = 0;
  RAYS = rayPoints().map(([f, l]) => {
    const g = llVec(f, l), xy = SF.P.xy(f, l), p = surfPos(xy[0], xy[1], V(0, 0, 0)).divideScalar(RE);
    // Ursprung: wo die Gerade durch p und g die Achse trifft (Abstand zur Achse null)
    const rp = Math.hypot(p.x, p.z), rg = Math.hypot(g[0], g[2]);
    let src;
    if (Math.abs(rp - rg) < 1e-4) src = V(0, g[1], 0);
    else { const t = rp / (rp - rg); src = V(0, p.y + t * (g[1] - p.y), 0); }
    return { src: src.multiplyScalar(RE), g: V(...g).multiplyScalar(RE), p: p.multiplyScalar(RE), zrh: f === ZRH.ll[0] };
  }).filter(r => r.p.z > -RE * 0.2 || S.proj === 'polar');
  SF.u1 = u1; SF.s = s;
}
let rayKey = '';
function placeRays(grow, alpha) {
  const on = S.rays && alpha > 0.01 && grow > 0.001;
  rays.visible = srcDots.visible = on; lamp.visible = on && S.proj === 'polar';
  if (!on) return;
  const key = S.proj + S.s1 + S.s2 + grow.toFixed(3);
  if (key !== rayKey) {
    rayKey = key;
    const L = RAYS.map(r => { const e = r.src.clone().lerp(r.p, Math.min(1, grow * 1.05)); return { p: [r.src, e], c: r.zrh ? C.mag : C.light, a: r.zrh ? 1 : 0.85, a1: r.zrh ? 1 : 0.6 }; });
    rays.geometry = tubeGeo(L, rays.geometry);
    const m4 = new T.Matrix4(), seen = new Set(); let k = 0;
    for (const r of RAYS) { const key2 = r.src.y.toFixed(2); if (seen.has(key2)) continue; seen.add(key2); m4.makeScale(0.16, 0.16, 0.16).setPosition(r.src); srcDots.setMatrixAt(k++, m4); if (k >= 40) break; }
    srcDots.count = k; srcDots.instanceMatrix.needsUpdate = true;
    lamp.position.set(0, -RE, 0); lamp.scale.setScalar(RE * 0.5);
  }
  rays.material.uniforms.uA.value = alpha; srcDots.material.opacity = 0.95 * alpha; lamp.material.opacity = alpha;
}

/* ---------- Zeitablauf: Licht, Abrollen, auf den Kartentisch ---------- */
const REVMAX = { merc: 80, lamb: 62, polar: 80 };
function timeline(t) {
  const rev = smooth(t, TL.light, TL.lit) * (REVMAX[S.proj] + 4);
  const grow = smooth(t, TL.light, TL.light + 2.2), fade = 1 - smooth(t, TL.unroll, TL.unroll + 0.8);
  let u1 = smooth(t, TL.unroll, TL.flat), s = smooth(t, TL.flat, TL.move);
  if (S.proj === 'polar') { u1 = 0; s = smooth(t, TL.unroll + 1, TL.move); }
  return { rev, grow, fade, u1, s };
}
function applyTime() {
  const q = timeline(S.t);
  SF.u1 = q.u1; SF.s = q.s; placeSurface();
  const flat = Math.max(q.u1, q.s);
  for (const m of [surfMatF, surfMatB]) m.uniforms.uRev.value = q.rev;
  surfMatF.uniforms.uOp.value = lerp(0.82, 1, smooth(flat, 0.4, 1)); surfMatB.uniforms.uOp.value = lerp(0.45, 1, smooth(flat, 0.4, 1));
  placeRays(S.surf ? q.grow : 0, q.fade);
  surfF.visible = surfB.visible = S.surf;
  globeMat.uniforms.uOp.value = S.rays && S.surf ? lerp(1, 0.55, q.grow * q.fade) : 1;
  if (linesDirty) rebuildLines();
  const lineA = smooth(q.rev, 10, 40);
  sLines.material.uniforms.uA.value = sThin.material.uniforms.uA.value = lineA;
  sLines.visible = sThin.visible = lineA > 0.01 && S.surf;
  return q;
}
