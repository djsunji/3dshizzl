/* Bombardier CRJ900, interaktives Systemmodell (Lehrmodell, ATPLReady-Lackierung) */
(function () {
"use strict";
function init() {
/* ====================== GRUNDLAGEN ====================== */
const T = window.THREE, PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const hex = n => '#' + ('00000' + n.toString(16)).slice(-6);
const nf = (v, d) => v.toFixed(d || 0);
const stage = $('stage'), cv = $('cv');
const mq = q => window.matchMedia ? window.matchMedia(q) : { matches: false };
const PHONE = mq('(max-width: 900px)'), REDUCED = mq('(prefers-reduced-motion: reduce)').matches, TOUCH = mq('(pointer: coarse)').matches;
const LOW = TOUCH || PHONE.matches;                 // sparsamere Texturen und Schatten auf Telefon und Tablet
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' }); }
catch (e) { $('err').style.display = 'flex'; $('load').classList.add('done'); return; }
const DPR = Math.min(window.devicePixelRatio || 1, LOW ? 1.75 : 2);
renderer.setPixelRatio(DPR);
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
const MAXANI = renderer.capabilities.getMaxAnisotropy();

/* ---------- Mathe ---------- */
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const spow = (v, e) => v < 0 ? -Math.pow(-v, e) : Math.pow(v, e);
const lin = h => new T.Color(h).convertSRGBToLinear();
const V = (x, y, z) => new T.Vector3(x, y, z);
const range = (a, b, n) => { const o = []; for (let i = 0; i <= n; i++) o.push(a + (b - a) * i / n); return o; };
const stepsBy = (a, b, d) => range(a, b, Math.max(1, Math.ceil(Math.abs(b - a) / d - 1e-6)));
const uniq = a => a.slice().sort((p, q) => p - q).filter((v, i, r) => !i || v - r[i - 1] > 1e-5);
/* monotone kubische Interpolation durch Stützpunkte [[x,y],...] */
function pchip(pts) {
  const n = pts.length, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else { const h0 = xs[i] - xs[i - 1], h1 = xs[i + 1] - xs[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
  }
  return x => {
    if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

/* ---------- Szene, Kamera ---------- */
const GY = -2.82;                        // Boden (Reifenaufstandsfläche) im Raum
/* Das CRJ900 steht am Boden rund 1,6° mit der Nase nach unten (Türschwellen 1,73 m vorn, 2,35 m hinten). Das Flugzeug ist in seinen
   eigenen Achsen gebaut; die Neigung bekommt die Gruppe FLY (07e). gyAt = Bodenhöhe im Flugzeugsystem an der Station x */
const TILT = 1.6 * PI / 180, gyAt = x => -2.43 - (x - 4.22) * Math.tan(TILT);
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(30, 1, 0.1, 2400);
camera.position.set(-14, 7, 28);
const controls = new T.OrbitControls(camera, cv);
controls.target.set(17, -0.6, 0);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 0.4; controls.maxDistance = 170;
controls.zoomSpeed = 1.0; controls.rotateSpeed = 0.7; controls.screenSpacePanning = true;
controls.maxPolarAngle = PI * 0.6;

let shadowDirty = true;
/* Licht, Himmel, Spiegelungen und Vorfeld: siehe 01b-zurich.js */

const root = new T.Group(); scene.add(root);

/* ---------- Geometrie-Helfer ---------- */
/* Gitterfläche: f(u,v) -> [x,y,z]; Dreiecke so gewickelt, dass (du x dv) die Vorderseite ist.
   o.uv(u,v) Texturkoordinaten, o.skip(u0,u1,v0,v1) lässt Felder aus, o.seam mittelt die Normalen der ersten und letzten v-Reihe */
function gridGeo(us, vs, f, o) {
  o = o || {};
  const nu = us.length, nv = vs.length, pos = new Float32Array(nu * nv * 3), uv = new Float32Array(nu * nv * 2), idx = [];
  let k = 0;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const p = f(us[i], vs[j]); pos[k * 3] = p[0]; pos[k * 3 + 1] = p[1]; pos[k * 3 + 2] = p[2];
    if (o.uv) { const q = o.uv(us[i], vs[j]); uv[k * 2] = q[0]; uv[k * 2 + 1] = q[1]; }
    k++;
  }
  for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) {
    if (o.skip && o.skip(us[i], us[i + 1], vs[j], vs[j + 1])) continue;
    const a = i * nv + j, b = (i + 1) * nv + j, c = i * nv + j + 1, d = (i + 1) * nv + j + 1;
    if (o.flip) idx.push(a, c, b, c, d, b); else idx.push(a, b, c, c, b, d);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  if (o.seam) {
    const n = g.attributes.normal;
    for (let i = 0; i < nu; i++) {
      const a = i * nv, b = i * nv + nv - 1, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1;
      n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l);
    }
  }
  return g;
}
/* Geometrie einfärben (Eckenfarben), für zusammengefasste mehrfarbige Bauteile */
function tint(g, hex) {
  const c = lin(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new T.BufferAttribute(a, 3)); return g;
}
/* Geometrien zusammenfassen (position/normal/uv, wahlweise color; indiziert) */
function merge(list) {
  list = list.filter(Boolean);
  let nv = 0, ni = 0, hasC = false;
  list.forEach(g => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; if (g.attributes.color) hasC = true; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = hasC ? new Float32Array(nv * 3).fill(1) : null, idx = new Uint32Array(ni);
  let vo = 0, io = 0;
  list.forEach(g => {
    if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, cc = g.attributes.color, c = p.count;
    pos.set(p.array.subarray(0, c * 3), vo * 3); nor.set(n.array.subarray(0, c * 3), vo * 3);
    if (u) uv.set(u.array.subarray(0, c * 2), vo * 2);
    if (cc) col.set(cc.array.subarray(0, c * 3), vo * 3);
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[io + i] = a[i] + vo; io += a.length; }
    else { for (let i = 0; i < c; i++) idx[io + i] = vo + i; io += c; }
    vo += c;
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  if (col) g.setAttribute('color', new T.BufferAttribute(col, 3));
  g.setIndex(new T.BufferAttribute(idx, 1)); return g;
}
/* Spiegelung an der Symmetrieebene (z -> -z) mit umgedrehter Wicklung */
function mirrorZ(g) {
  const m = g.clone(); m.scale(1, 1, -1);
  if (m.index) { const a = m.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } m.index.needsUpdate = true; }
  return m;
}
const both = g => merge([g, mirrorZ(g)]);
function place(g, x, y, z, o) { if (o) { if (o.rx) g.rotateX(o.rx); if (o.ry) g.rotateY(o.ry); if (o.rz) g.rotateZ(o.rz); } g.translate(x, y, z); return g; }
function box(w, h, d, x, y, z, o) { return place(new T.BoxGeometry(w, h, d), x, y, z, o); }
/* Quader mit gerundeten Kanten (Radius r) */
function rbox(w, h, d, r, x, y, z, o) {
  const sg = (o && o.seg) || 3, g = new T.BoxGeometry(w, h, d, sg, sg, sg), p = g.attributes.position, n = g.attributes.normal;
  r = Math.min(r, w / 2, h / 2, d / 2);
  const a = w / 2 - r, b = h / 2 - r, c = d / 2 - r, v = V(), q = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); q.set(clamp(v.x, -a, a), clamp(v.y, -b, b), clamp(v.z, -c, c));
    v.sub(q); if (v.lengthSq() < 1e-12) v.fromBufferAttribute(n, i); v.normalize();
    n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, q.x + v.x * r, q.y + v.y * r, q.z + v.z * r);
  }
  return place(g, x || 0, y || 0, z || 0, o);
}
function cyl(r0, r1, len, ax, x, y, z, seg, open) {   // ax: 'x' | 'y' | 'z'; r0 am positiven Ende
  const g = new T.CylinderGeometry(r0, r1, len, seg || 16, 1, !!open);
  if (ax === 'x') g.rotateZ(-PI / 2); else if (ax === 'z') g.rotateX(PI / 2);
  g.translate(x, y, z); return g;
}
/* Zylinder zwischen zwei Punkten */
function rod(a, b, r, seg, r2) {
  const A = a.isVector3 ? a : V(a[0], a[1], a[2]), B = b.isVector3 ? b : V(b[0], b[1], b[2]), d = B.clone().sub(A), L = d.length();
  const g = new T.CylinderGeometry(r2 == null ? r : r2, r, L, seg || 10);
  g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())));
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); return g;
}
function sph(r, x, y, z, sx, sy, sz, ws, hs) { const g = new T.SphereGeometry(r, ws || 18, hs || 12); g.scale(sx || 1, sy || 1, sz || 1); g.translate(x, y, z); return g; }
/* Rohr entlang Stützpunkten; uv.x = Bogenlänge in Metern (für die Strömungsanzeige) */
function tube(pts, r, o) {
  o = o || {};
  const v = pts.map(p => p.isVector3 ? p : V(p[0], p[1], p[2]));
  let len = 0; for (let i = 1; i < v.length; i++) len += v[i].distanceTo(v[i - 1]);
  const cu = v.length === 2 ? new T.LineCurve3(v[0], v[1]) : new T.CatmullRomCurve3(v, false, 'catmullrom', o.tension == null ? 0.12 : o.tension);
  const g = new T.TubeGeometry(cu, v.length === 2 ? 1 : Math.max(6, Math.min(360, Math.round(len * (o.dens || 5)))), r, o.rs || 6, false);
  const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * len);
  return g;
}
function lathe(pts, seg, ax) {   // Profil [[Radius, Höhe], ...] um die y-Achse, wahlweise auf x oder z gelegt
  const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg || 32);
  if (ax === 'x') g.rotateZ(-PI / 2); else if (ax === 'z') g.rotateX(PI / 2);
  return g;
}
/* Körper aus Querschnitten: secs = [{x, y0, y1, w, z}] entlang x, superelliptischer Querschnitt mit Exponent n */
function loft(secs, n, seg) {
  const as = range(0, TAU, seg || 20), e = 2 / (n || 2.6);
  return gridGeo(secs.map((_, i) => i), as, (i, a) => { const s = secs[i]; return [s.x, (s.y0 + s.y1) / 2 + (s.y1 - s.y0) / 2 * spow(Math.sin(a), e), (s.z || 0) + s.w * spow(Math.cos(a), e)]; }, { seam: true });
}

/* ---------- Werkstoffe ---------- */
function mat(color, o) {
  o = o || {};
  const P = { color: lin(color), metalness: o.metal == null ? 0.3 : o.metal, roughness: o.rough == null ? 0.5 : o.rough, side: o.side == null ? T.DoubleSide : o.side, map: o.map || null };
  let m;
  if (o.cc) { P.clearcoat = o.cc; P.clearcoatRoughness = o.ccr == null ? 0.08 : o.ccr; m = new T.MeshPhysicalMaterial(P); } else m = new T.MeshStandardMaterial(P);
  if (o.op) { m.transparent = true; m.opacity = o.op; m.depthWrite = false; }
  if (o.glow) { m.emissive = lin(o.glow); m.emissiveIntensity = o.gi == null ? 1 : o.gi; }
  if (o.vc) m.vertexColors = true;
  m.envMapIntensity = o.env == null ? 0.85 : o.env;
  return m;
}
const PAINT = { metal: 0.0, rough: 0.42, cc: 0.6, ccr: 0.09, env: 0.7, side: T.FrontSide };   // glänzender Decklack
const paint = (o) => Object.assign({}, PAINT, o || {});

/* ---------- Bauteil-Register ---------- */
const comps = [], byId = {};
function comp(d) {
  const c = Object.assign({ vis: true, ghost: false, mats: [], clip: false, label: true, facts: [], parts: [], anchor: [0, 0, 0], color: 0xcccccc, cast: false, recv: false }, d);
  c.g = new T.Group(); c.g.name = c.id; root.add(c.g);
  c.m = (col, o) => { const m = mat(col, o); c.mats.push(m); return m; };
  c.add = (geo, m, parent, sub, o) => {
    const me = new T.Mesh(geo, m); if (sub) me.userData.sub = sub;
    me.castShadow = o && o.cast != null ? o.cast : c.cast; me.receiveShadow = o && o.recv != null ? o.recv : c.recv;
    (parent || c.g).add(me); return me;
  };
  comps.push(c); byId[c.id] = c; return c;
}
/* Drehgelenk: Gruppe um die Achse A->B; Teile im inneren Knoten behalten Weltkoordinaten */
function pivot(parent, A, B, side) {
  const g = new T.Group(); g.position.copy(A); parent.add(g);
  const inner = new T.Group(); inner.position.copy(A).multiplyScalar(-1); g.add(inner);
  return { g, inner, A: A.clone(), ax: B.clone().sub(A).normalize(), side: side || 1 };
}
function setPivot(p, ang, off) { p.g.quaternion.setFromAxisAngle(p.ax, ang); p.g.position.copy(p.A); if (off) p.g.position.add(off); }
/* Punkt in das Bezugssystem eines Gelenks umrechnen, das um ang verdreht ist (für Teile, die in Endlage konstruiert werden) */
function unrot(geo, A, ax, ang) {
  const m = new T.Matrix4().makeTranslation(A.x, A.y, A.z).multiply(new T.Matrix4().makeRotationAxis(ax, -ang)).multiply(new T.Matrix4().makeTranslation(-A.x, -A.y, -A.z));
  geo.applyMatrix4(m); return geo;
}
const SIDES = [1, -1];
const sideGeo = (g, side) => side > 0 ? g : mirrorZ(g);
const sideV = (v, side) => V(v.x, v.y, v.z * side);

/* ====================== RUMPF-GEOMETRIE ======================
   Achsen: x nach hinten (0 = Radomspitze), y nach oben (0 = Rumpfmitte), z nach links (Backbord).
   Querschnitt: Superellipse mit eigenem Exponenten für die obere und die untere Hälfte */
const LEN = 36.24;
const FLEN = 33.50;                       // Rumpfende (APU-Auslass); die Höhenflossenspitze reicht bis 36,24 m
/* Radom: glatte Reihe y0 + k0·√x + k1·x (runde Spitze mit Radius k0²/2), zwischen X1 und X2 weich in die Stützpunkte f */
const radSer = (f, y0, k, X1, X2) => x => {
  if (x >= X2) return f(x);
  const q = Math.max(0, x), v = y0 + k[0] * Math.sqrt(q) + k[1] * q;
  if (x <= X1) return v;
  const u = (x - X1) / (X2 - X1);
  return v + (f(x) - v) * u * u * u * (10 - 15 * u + 6 * u * u);
};
/* Bombardier CRJ900: runder Rumpf mit 2,69 m Durchmesser (APM CSP C-020), spitze, leicht gesenkte Nase, Heck mit Aufwärtsschwung.
   Länge, Durchmesser, Türen und Ausstiege nach APM; die Kurven dazwischen sind angenähert */
const RF = 1.345;
const FT = radSer(pchip([[0.10, -0.462], [0.25, -0.372], [0.40, -0.290], [0.65, -0.150], [0.92, 0.005], [1.30, 0.205], [1.68, 0.395], [1.98, 0.595], [2.28, 0.790], [2.60, 0.980], [2.95, 1.130], [3.45, 1.268], [4.07, 1.335], [4.6, RF], [26.2, RF], [27.6, 1.305], [28.9, 1.200], [30.7, 1.040], [31.9, 0.880], [33.0, 0.680], [33.50, 0.560]]), -0.62, [0.42, 0.25], 0.10, 0.42);
const FB = radSer(pchip([[0.10, -0.775], [0.25, -0.880], [0.40, -0.945], [0.65, -1.005], [0.92, -1.050], [1.46, -1.145], [2.27, -1.270], [2.95, -1.325], [4.07, -RF], [25.2, -RF], [26.4, -1.325], [27.8, -1.190], [28.9, -1.010], [30.7, -0.625], [31.9, -0.330], [33.0, -0.025], [33.50, 0.110]]), -0.62, [-0.42, -0.22], 0.10, 0.42);
const FW = radSer(pchip([[0.10, 0.170], [0.25, 0.292], [0.40, 0.390], [0.65, 0.535], [0.92, 0.675], [1.46, 0.900], [2.04, 1.070], [2.50, 1.185], [2.95, 1.285], [3.45, 1.332], [4.07, RF], [25.2, RF], [26.4, 1.320], [27.8, 1.180], [28.9, 1.020], [30.7, 0.630], [31.9, 0.400], [33.0, 0.250], [33.50, 0.185]]), 0, [0.42, 0.37], 0.10, 0.42);
const NU = pchip([[0, 2], [1.3, 2], [2.0, 1.92], [2.7, 1.9], [3.6, 2], [37, 2]]);
const NL = pchip([[0, 2], [37, 2]]);
function sec(x) { const t = FT(x), b = FB(x); return { w: FW(x), yc: (t + b) / 2, hh: (t - b) / 2, nu: NU(x), nl: NL(x) }; }
/* Punkt auf der Rumpfhaut: t = Umfangswinkel (0 = links, PI/2 = oben, PI = rechts, -PI/2 = unten), off = Abstand nach aussen */
function fpt(x, t, off) {
  const s = sec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? s.nu : s.nl, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  let y = s.yc + s.hh * b, z = s.w * a;
  if (off) { const nz = spow(a, n - 1) / s.w, ny = spow(b, n - 1) / s.hh, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
  return [x, y, z];
}
const fv3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
/* Aussennormale in der Querschnittsebene */
function fnorm(x, t) { const s = sec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? s.nu : s.nl, e = 2 / n, nz = spow(spow(ct, e), n - 1) / s.w, ny = spow(spow(st, e), n - 1) / s.hh, l = Math.hypot(nz, ny) || 1; return V(0, ny / l, nz / l); }
/* halbe Rumpfbreite auf Höhe y, wahlweise um inset nach innen */
function halfW(x, y, inset) { const s = sec(x), q = (y - s.yc) / s.hh, n = q >= 0 ? s.nu : s.nl, aq = Math.abs(q); return aq >= 1 ? 0 : Math.max(0, s.w * Math.pow(1 - Math.pow(aq, n), 1 / n) - (inset || 0)); }
/* Höhe der Haut über (up) oder unter der Mitte bei seitlichem Abstand z */
function yOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, q = Math.min(1, Math.abs(z) / s.w), h = s.hh * Math.pow(1 - Math.pow(q, n), 1 / n); return up ? s.yc + h : s.yc - h; }
/* Umfangswinkel für Höhe y auf einer Seite (+1 links, -1 rechts) */
function tOf(x, y, side) { const s = sec(x), q = clamp((y - s.yc) / s.hh, -1, 1), n = q >= 0 ? s.nu : s.nl, a = Math.asin(spow(q, n / 2)); return side > 0 ? a : PI - a; }
/* Umfangswinkel für seitlichen Abstand z auf der Ober- oder Unterseite */
function tOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, a = Math.acos(spow(clamp(z / s.w, -1, 1), n / 2)); return up ? a : (-a < -PI / 2 ? TAU - a : -a); }
/* Umfangswinkel des Hautpunkts, der einem beliebigen Raumpunkt am nächsten liegt (radiale Projektion) */
function tOfP(x, y, z) { const s = sec(x), a = (y - s.yc) / s.hh, b = z / s.w, n = a >= 0 ? s.nu : s.nl; let t = Math.atan2(spow(a, n / 2), spow(b, n / 2)); if (t < -PI / 2) t += TAU; return t; }
const NT = LOW ? 104 : 136;
const TS = range(-PI / 2, 3 * PI / 2, NT);
const FLOOR = -0.70;                      // Oberkante Kabinenboden
const CFLOOR = -1.24;                     // Frachtraumboden
const skinUV = (xx, t) => [xx / LEN, (t + PI / 2) / TAU];
/* CRJ900: Kopie von gemeinsam/volumenwolken.js ohne module.exports */
/* ---------- Volumenwolken: Ballen-Liste → 3D-Dichtefeld → Raymarching (Dejan 16.12.2026: nie mehr Wolken aus Kugeln) ----------
     const W = makeVolumenWolke(T, liste, { sun: V(…), uniforms: {…} });   // null ohne WebGL2 → alte Darstellung behalten
     scene.add(W.mesh);
   liste: [[x, y, z, rx, ry, rz, licht 0..1, auftritt 0..1], …] wie bisher für die Ballen (Mittelpunkt und Halbachsen).
   Die Ballen werden nicht gezeichnet: sie werden in ein Gitter (bis 96 Zellen je Achse) eingetragen, das ergibt die
   Grobform. Beim Zeichnen läuft ein Strahl durch den Kasten, die Form wird von 3D-Rauschen (Perlin-Worley) angefressen
   (quellende Ränder statt Kugeln), Licht nach Beer-Lambert zur Sonne, unten grau, oben hell.
   Uniforms, die von aussen gesetzt werden dürfen (gleiche Namen wie bei den alten Ballen-Shadern):
     uOp (Deckkraft), uProg (0..1: Ballen mit auftritt < uProg sind da: die Wolke wächst), uDark (Nachtfarben),
     uFlash (Blitz von innen), uTint (Farbe), uSun (Richtung zur Sonne), uT (Zeit, s).
   Wer schon Uniform-Objekte hat, gibt sie in o.uniforms mit: dieselben Objekte werden übernommen.
   o.density (Auslöschung je Bildeinheit bei voller Dichte, Standard 9 / Grösse des kleinsten Ballens),
   o.noise (Rauschfrequenz je Einheit), o.steps, o.logdepth (true: Chunks für logarithmicDepthBuffer),
   o.colorChunks (true: Tonemapping und Farbraum wie bei Standardmaterialien). Läuft mit three r147 (WebGL2). */
function makeVolumenWolke(T, list, o) {
  o = o || {};
  const D3 = T.Data3DTexture || T.DataTexture3D;
  if (!D3 || !list || !list.length) return null;
  if (o.renderer && o.renderer.capabilities && !o.renderer.capabilities.isWebGL2) return null;
  // ---- Rauschen: 48³, kachelbar, Worley (quellend) gemischt mit Wertrauschen, einmal für alle Wolken ----
  if (!makeVolumenWolke.noise) {
    const N = 48, raw = new Float32Array(N * N * N), data = new Uint8Array(N * N * N);
    let s = 4242; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const grids = [3, 6, 12].map(c => { const a = new Float32Array(c * c * c * 3); for (let i = 0; i < a.length; i++) a[i] = R(); return { c, a }; });
    const worley = (x, y, z, g) => {
      const c = g.c, px = x * c, py = y * c, pz = z * c, ix = Math.floor(px), iy = Math.floor(py), iz = Math.floor(pz); let d = 9;
      for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const cx = ix + i, cy = iy + j, cz = iz + k, w = ((((cz % c) + c) % c * c + ((cy % c) + c) % c) * c + ((cx % c) + c) % c) * 3;
        const dx = cx + g.a[w] - px, dy = cy + g.a[w + 1] - py, dz = cz + g.a[w + 2] - pz, e = dx * dx + dy * dy + dz * dz; if (e < d) d = e;
      }
      return Math.sqrt(d);
    };
    const vh = (x, y, z, p) => { x = ((x % p) + p) % p; y = ((y % p) + p) % p; z = ((z % p) + p) % p; let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const vn = (x, y, z, p) => {
      const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), sz = fz * fz * (3 - 2 * fz); let r = 0;
      for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) r += vh(ix + i, iy + j, iz + k, p) * (i ? sx : 1 - sx) * (j ? sy : 1 - sy) * (k ? sz : 1 - sz);
      return r;
    };
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N, w = z / N;
      const wf = (1 - worley(u, v, w, grids[0])) * 0.625 + (1 - worley(u, v, w, grids[1])) * 0.25 + (1 - worley(u, v, w, grids[2])) * 0.125;
      const pf = vn(u * 4, v * 4, w * 4, 4) * 0.55 + vn(u * 8, v * 8, w * 8, 8) * 0.3 + vn(u * 16, v * 16, w * 16, 16) * 0.15;
      raw[(z * N + y) * N + x] = wf * 0.7 + pf * 0.3;
    }
    const so = Float32Array.from(raw).sort(), lo = so[Math.floor(so.length * 0.01)], hi = so[Math.floor(so.length * 0.99)];
    for (let i = 0; i < raw.length; i++) data[i] = Math.round(Math.max(0, Math.min(1, (raw[i] - lo) / (hi - lo))) * 255);
    const t = new D3(data, N, N, N); t.format = T.RedFormat; t.type = T.UnsignedByteType;
    t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
    makeVolumenWolke.noise = t;
  }
  // ---- Grobform: Ballen ins Gitter eintragen (R Dichte, G Auftritt, B Licht) ----
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; let rmin = 1e9;
  for (const p of list) for (let a = 0; a < 3; a++) { const r = p[3 + a] * 1.25; mn[a] = Math.min(mn[a], p[a] - r); mx[a] = Math.max(mx[a], p[a] + r); }
  { const rs = list.map(p => Math.min(p[3], p[5])).sort((a, b) => a - b); rmin = rs[Math.floor(rs.length / 2)]; }
  const ext = [0, 1, 2].map(a => mx[a] - mn[a]), big = Math.max(...ext), MAXN = o.res || 96;
  const cell = Math.max(big / MAXN, Math.cbrt(ext[0] * ext[1] * ext[2] / 600000));
  const n = ext.map(e => Math.max(4, Math.min(MAXN, Math.ceil(e / cell) + 1)));
  const NX = n[0], NY = n[1], NZ = n[2], den = new Float32Array(NX * NY * NZ), rev = new Float32Array(NX * NY * NZ).fill(2), sh = new Float32Array(NX * NY * NZ);
  const ci = (v, a) => (v - mn[a]) / ext[a] * (n[a] - 1);
  for (const p of list) {
    const [x, y, z, rx, ry, rz, li, rv] = p, k = 1.2;
    const x0 = Math.max(0, Math.floor(ci(x - rx * k, 0))), x1 = Math.min(NX - 1, Math.ceil(ci(x + rx * k, 0)));
    const y0 = Math.max(0, Math.floor(ci(y - ry * k, 1))), y1 = Math.min(NY - 1, Math.ceil(ci(y + ry * k, 1)));
    const z0 = Math.max(0, Math.floor(ci(z - rz * k, 2))), z1 = Math.min(NZ - 1, Math.ceil(ci(z + rz * k, 2)));
    for (let iz = z0; iz <= z1; iz++) for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
      const px = mn[0] + ix / (NX - 1) * ext[0], py = mn[1] + iy / (NY - 1) * ext[1], pz = mn[2] + iz / (NZ - 1) * ext[2];
      const q = Math.sqrt(((px - x) / rx) ** 2 + ((py - y) / ry) ** 2 + ((pz - z) / rz) ** 2);
      if (q >= 1.2) continue;
      const f = q <= 0.5 ? 1 : 1 - (q - 0.5) / 0.7, i = (iz * NY + iy) * NX + ix, ff = f * f * (3 - 2 * f);
      if (ff > 0.25 && (rv || 0) < rev[i]) rev[i] = rv || 0;
      if (ff > den[i]) { den[i] = ff; sh[i] = li === undefined ? 0.7 : li; }
    }
  }
  const tex = new Uint8Array(NX * NY * NZ * 4);
  for (let i = 0; i < den.length; i++) { tex[i * 4] = Math.round(den[i] * 255); tex[i * 4 + 1] = Math.round(Math.min(1, rev[i]) * 255); tex[i * 4 + 2] = Math.round(sh[i] * 255); tex[i * 4 + 3] = 255; }
  const shape = new D3(tex, NX, NY, NZ); shape.format = T.RGBAFormat; shape.type = T.UnsignedByteType;
  shape.magFilter = shape.minFilter = T.LinearFilter; shape.wrapS = shape.wrapT = shape.wrapR = T.ClampToEdgeWrapping; shape.unpackAlignment = 1; shape.needsUpdate = true;
  // ---- Material ----
  const U = o.uniforms || {}, un = (k, v) => U[k] || { value: v };
  const uniforms = {
    uOp: un('uOp', 0.92), uProg: un('uProg', 1), uDark: un('uDark', 0), uFlash: un('uFlash', 0), uTint: un('uTint', new T.Color('#ffffff')),
    uSun: un('uSun', o.sun || new T.Vector3(0.4, 0.7, 0.5).normalize()), uT: un('uT', 0),
    tShape: { value: shape }, tNoise: { value: makeVolumenWolke.noise }, uMin: { value: new T.Vector3(mn[0], mn[1], mn[2]) }, uExt: { value: new T.Vector3(ext[0], ext[1], ext[2]) },
    uDens: { value: o.density || 9 / Math.max(0.05, rmin) }, uNoise: { value: o.noise || 0.55 / Math.max(0.05, rmin) }, uSteps: { value: o.steps || (typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches ? 100 : 150) }, uLight: { value: Math.max(cell * 1.5, rmin * 0.35) }
  };
  const LD = !!o.logdepth;
  const vs = `varying vec3 vP; varying vec3 vRo;
${LD ? '#include <common>\n#include <logdepthbuf_pars_vertex>' : ''}
void main(){ vP = position; vRo = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
${LD ? '#include <logdepthbuf_vertex>' : ''} }`;
  const fs = `precision highp sampler3D;
uniform sampler3D tShape; uniform sampler3D tNoise; uniform vec3 uMin; uniform vec3 uExt; uniform float uDens; uniform float uNoise; uniform int uSteps; uniform float uLight;
uniform float uOp; uniform float uProg; uniform float uDark; uniform float uFlash; uniform vec3 uTint; uniform vec3 uSun; uniform float uT;
varying vec3 vP; varying vec3 vRo;
${LD ? '#include <logdepthbuf_pars_fragment>' : ''}
float hash12(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// Dichte und Licht (Grobform) an p
vec2 dens(vec3 p){
  vec4 g = texture(tShape, (p - uMin) / uExt);
  float s = g.r * smoothstep(g.g, g.g + 0.07, uProg);
  if (s < 0.02) return vec2(0.0, g.b);
  vec3 q = p * uNoise + vec3(uT * 0.004, -uT * 0.008, 0.0);
  float nz = texture(tNoise, q).r * 0.62 + texture(tNoise, q * 2.3 + 0.37).r * 0.28 + texture(tNoise, q * 5.1 + 0.71).r * 0.1;
  float d = (nz - (1.0 - s) * 0.9) / max(s, 0.05) * 1.3;
  return vec2(clamp(d, 0.0, 1.0), g.b);
}
void main(){
  vec3 ro = vRo, rd = normalize(vP - vRo), bmax = uMin + uExt;
  vec3 t0 = (uMin - ro) / rd, t1 = (bmax - ro) / rd, tmn = min(t0, t1), tmx = max(t0, t1);
  float tn = max(max(max(tmn.x, tmn.y), tmn.z), 0.0), tf = min(min(tmx.x, tmx.y), tmx.z);
  if (tf <= tn) discard;
  float dt = (tf - tn) / float(uSteps), big = max(dt, length(uExt) / float(uSteps));
  dt = min(dt, big * 0.6);
  float t = tn + dt * hash12(gl_FragCoord.xy);
  vec3 L = normalize(uSun); vec3 col = vec3(0.0); float Tr = 1.0;
  for (int i = 0; i < 400; i++) {
    if (t > tf || Tr < 0.02) break;
    vec3 p = ro + rd * t; vec2 dr = dens(p);
    if (dr.x > 0.001) {
      float sl = 0.0; vec3 lp = p; float ls = uLight;
      for (int k = 0; k < 4; k++) { lp += L * ls; sl += dens(lp).x * ls; ls *= 1.7; }
      float sun = exp(-sl * uDens * 0.35), ms = exp(-sl * uDens * 0.08);
      vec3 base = mix(vec3(0.58, 0.63, 0.73), vec3(1.0, 1.0, 0.98), smoothstep(0.0, 0.85, dr.y));
      vec3 lc = uTint * base * (0.4 + 0.55 * sun + 0.18 * ms);
      lc = mix(lc, lc * vec3(0.34, 0.38, 0.52), uDark);
      lc += vec3(0.72, 0.78, 1.0) * uFlash * (1.1 - dr.y * 0.5);
      float a = 1.0 - exp(-dr.x * uDens * dt);
      col += Tr * a * lc; Tr *= 1.0 - a;
      t += dt;
    } else t += dr.x <= 0.0 && texture(tShape, (p - uMin) / uExt).r < 0.02 ? big : dt;
  }
  float al = (1.0 - Tr) * uOp; if (al < 0.003) discard;
  gl_FragColor = vec4(col * uOp, al);
${o.colorChunks ? '#include <tonemapping_fragment>\n#include <encodings_fragment>' : ''}
${LD ? '#include <logdepthbuf_fragment>' : ''}
}`;
  const mat = new T.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, side: T.FrontSide,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
  const geo = new T.BoxGeometry(ext[0], ext[1], ext[2]); geo.translate(mn[0] + ext[0] / 2, mn[1] + ext[1] / 2, mn[2] + ext[2] / 2);
  const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false;
  // Kamera im Kasten: Rückseiten zeichnen, sonst Vorderseiten (dann verdeckt Gelände hinter der Wolke sie nicht)
  const inv = new T.Matrix4(), cp = new T.Vector3();
  mesh.onBeforeRender = (r, s, cam) => {
    inv.copy(mesh.matrixWorld).invert(); cp.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv);
    const m = 0.02 * big, inside = cp.x > mn[0] - m && cp.x < mx[0] + m && cp.y > mn[1] - m && cp.y < mx[1] + m && cp.z > mn[2] - m && cp.z < mx[2] + m;
    mat.side = inside ? T.BackSide : T.FrontSide;
  };
  return { mesh, material: mat, uniforms, dispose() { geo.dispose(); mat.dispose(); shape.dispose(); } };
}
/* ====================== UMGEBUNG: STANDPLATZ AM FLUGHAFEN ZÜRICH ======================
   Klarer Tag. Aussenstandplatz auf dem Vorfeld: Betonplatten, gelbe Rollführungslinie mit Haltemarke, rote Geräte-Sperrlinie,
   Servicestrasse. Dahinter ein Dock, der Tower, Hangars, bewaldete Hügel und am Horizont die Alpen im Dunst.
   Die Umgebung bleibt gedämpft und ruhig, damit das Flugzeug im Vordergrund steht. */
const ENV = { g: new T.Group(), gse: new T.Group(), gpu: new T.Group() };
scene.add(ENV.g); ENV.g.add(ENV.gse, ENV.gpu);
const HORIZON = 0x9db3c8;
scene.background = new T.Color(HORIZON);
scene.fog = new T.Fog(HORIZON, 160, 2600);
const SUN_DIR = V(-30, 64, 34).normalize();

/* Himmel: dunstiger Horizont, nach oben tiefes Blau; ein heller Schimmer in Sonnenrichtung */
(function () {
  const g = new T.SphereGeometry(2000, 64, 32), p = g.attributes.position, col = new Float32Array(p.count * 3);
  const c0 = lin(HORIZON), c1 = lin(0x5d8cc4), c2 = lin(0x1f4f98), c = new T.Color(), sd = V(SUN_DIR.x, 0, SUN_DIR.z).normalize(), d = V();
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 2000;
    if (h <= 0) c.copy(c0); else if (h < 0.16) c.copy(c0).lerp(c1, sstep(0, 0.16, h)); else c.copy(c1).lerp(c2, sstep(0.16, 0.75, h));
    d.set(p.getX(i), 0, p.getZ(i)).normalize(); const glow = Math.pow(Math.max(0, d.dot(sd)), 6) * (1 - sstep(0, 0.5, Math.abs(h))) * 0.22;
    col[i * 3] = c.r + glow; col[i * 3 + 1] = c.g + glow * 0.95; col[i * 3 + 2] = c.b + glow * 0.8;
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true, fog: false, depthWrite: false }));
  m.renderOrder = -10; m.frustumCulled = false; scene.add(m); ENV.sky = m;
})();

/* Spiegelungen: Himmelskuppel mit Sonne, darunter grauer Boden; der Horizont spiegelt sich als Linie im Lack.
   ENV_K dämpft das Umgebungslicht: dunkle Farben bleiben dunkel, Weiss läuft nicht aus (Kontrast) */
const ENV_K = 0.6;
(function () {
  const es = new T.Scene();
  const dome = new T.Mesh(new T.SphereGeometry(60, 64, 32), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }));
  const p = dome.geometry.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 60; let r, g, b;
    if (h >= 0) { const k = Math.pow(h, 0.55); r = lerp(0.78, 0.16, k); g = lerp(0.84, 0.30, k); b = lerp(0.92, 0.62, k); }
    else { const k = Math.min(1, -h * 4); r = lerp(0.30, 0.12, k); g = lerp(0.31, 0.12, k); b = lerp(0.32, 0.13, k); }
    col[i * 3] = r * ENV_K; col[i * 3 + 1] = g * ENV_K; col[i * 3 + 2] = b * ENV_K;
  }
  dome.geometry.setAttribute('color', new T.BufferAttribute(col, 3)); es.add(dome);
  const sunM = new T.Mesh(new T.SphereGeometry(2.6, 16, 8), new T.MeshBasicMaterial({ color: new T.Color(40 * ENV_K, 37 * ENV_K, 33 * ENV_K) }));
  sunM.position.copy(SUN_DIR).multiplyScalar(50); es.add(sunM);
  /* dunkle Gebäudekanten am Horizont brechen die Spiegelung auf */
  const bm = new T.MeshBasicMaterial({ color: new T.Color(0.20 * ENV_K, 0.22 * ENV_K, 0.25 * ENV_K), side: T.DoubleSide });
  [[-0.6, 0.5, 7], [0.9, 0.35, 5], [2.3, 0.6, 4], [3.6, 0.4, 9], [5.0, 0.3, 6]].forEach(q => {
    const m = new T.Mesh(new T.PlaneGeometry(q[2] * 6, q[1] * 9), bm); m.position.set(Math.cos(q[0]) * 55, q[1] * 4.5, Math.sin(q[0]) * 55); m.lookAt(0, q[1] * 4.5, 0); es.add(m);
  });
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(es, 0.02).texture;
  pm.dispose();
})();
const hemi = new T.HemisphereLight(0xd3e2f2, 0x4a4b4c, 0.22); scene.add(hemi);
const sun = new T.DirectionalLight(0xfff1df, 1.3); sun.position.set(18 - 30 * 1.2, 62 * 1.0, 34 * 1.2); sun.target.position.set(18, -2, 0); scene.add(sun, sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(LOW ? 2048 : 4096, LOW ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 20, bottom: -20, near: 20, far: 140 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.045; sun.shadow.radius = 2.0;
const rim = new T.DirectionalLight(0xbcd4f0, 0.35); rim.position.set(70, 18, -55); scene.add(rim);

/* ---------- Boden: Gras, Rollwege, Vorfeld aus Betonplatten ---------- */
const APRON = { x0: -70, x1: 150, z0: -160, z1: 150 };
(function () {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* Gras und Rollwege als grosse, grobe Textur */
  const N = 1024, S = 3400, cg = document.createElement('canvas'); cg.width = cg.height = N; const q = cg.getContext('2d');
  q.fillStyle = '#5f6d4e'; q.fillRect(0, 0, N, N);
  for (let i = 0; i < 26000; i++) { const g = rnd(); q.fillStyle = g < 0.5 ? 'rgba(84,98,64,.18)' : 'rgba(140,150,110,.12)'; q.fillRect(rnd() * N, rnd() * N, 2 + rnd() * 4, 2 + rnd() * 4); }
  const W2P = (x, z) => [(x + S / 2) / S * N, (z + S / 2) / S * N];
  const rect = (x0, x1, z0, z1, col) => { const a = W2P(x0, z0), b = W2P(x1, z1); q.fillStyle = col; q.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); };
  rect(APRON.x0 - 30, APRON.x1 + 20, APRON.z0 - 120, APRON.z1 + 160, '#7f8387');      // weitere Vorfeldflächen
  rect(160, 205, -1200, 1200, '#7d8186');                                               // Rollweg hinter dem Stand
  rect(420, 480, -1200, 1200, '#6f7378');                                               // Piste in der Ferne
  rect(-300, -100, -1200, 1200, '#7f8387');                                             // Vorfeld vor dem Dock
  const tg = new T.CanvasTexture(cg); tg.encoding = T.sRGBEncoding; tg.anisotropy = MAXANI;
  const gnd = new T.Mesh(new T.PlaneGeometry(S, S), new T.MeshStandardMaterial({ map: tg, roughness: 0.96, metalness: 0 }));
  gnd.rotation.x = -PI / 2; gnd.position.set(0, GY - 0.03, 0); gnd.receiveShadow = true; ENV.g.add(gnd);

  /* Betonplatten 5 m x 5 m mit Fugen, leicht fleckig; eine Kachel = 20 m */
  const M = 1024, cc = document.createElement('canvas'); cc.width = cc.height = M; const x = cc.getContext('2d');
  x.fillStyle = '#868a8e'; x.fillRect(0, 0, M, M);
  for (let i = 0; i < 16; i++) { const px = (i % 4) * M / 4, pz = Math.floor(i / 4) * M / 4, g = 128 + rnd() * 18 | 0; x.fillStyle = 'rgba(' + g + ',' + (g + 3) + ',' + (g + 6) + ',.55)'; x.fillRect(px, pz, M / 4, M / 4); }
  for (let i = 0; i < 14000; i++) { const g = 105 + rnd() * 70 | 0; x.fillStyle = 'rgba(' + g + ',' + (g + 2) + ',' + (g + 5) + ',' + (0.05 + rnd() * 0.12) + ')'; const s = 1 + rnd() * 4; x.fillRect(rnd() * M, rnd() * M, s, s); }
  for (let i = 0; i < 10; i++) { const cx = rnd() * M, cy = rnd() * M, r = 30 + rnd() * 110, gr = x.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, rnd() < 0.6 ? 'rgba(60,62,66,.10)' : 'rgba(190,192,196,.10)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
  x.strokeStyle = 'rgba(48,50,54,.80)'; x.lineWidth = 2.5;
  for (let k = 0; k <= 4; k++) { const v = k * M / 4 + (k === 4 ? -1.5 : 1.5); x.beginPath(); x.moveTo(v, 0); x.lineTo(v, M); x.moveTo(0, v); x.lineTo(M, v); x.stroke(); }
  const tc = new T.CanvasTexture(cc); tc.encoding = T.sRGBEncoding; tc.wrapS = tc.wrapT = T.RepeatWrapping; tc.anisotropy = MAXANI;
  const w = APRON.x1 - APRON.x0, d = APRON.z1 - APRON.z0; tc.repeat.set(w / 20, d / 20);
  const ap = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map: tc, roughness: 0.92, metalness: 0 }));
  ap.rotation.x = -PI / 2; ap.position.set((APRON.x0 + APRON.x1) / 2, GY, (APRON.z0 + APRON.z1) / 2); ap.receiveShadow = true; ENV.g.add(ap);

  /* weicher Kontaktschatten unter Rumpf und Flügel */
  const c2 = document.createElement('canvas'); c2.width = c2.height = 256;
  const y = c2.getContext('2d'), gr = y.createRadialGradient(128, 128, 6, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.40)'); gr.addColorStop(0.55, 'rgba(0,0,0,.15)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  y.fillStyle = gr; y.fillRect(0, 0, 256, 256);
  const st = new T.CanvasTexture(c2), mS = new T.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  ENV.contact = [];
  [[18, 0, 38, 8], [19, 0, 10, 27]].forEach(r => { const m = new T.Mesh(new T.PlaneGeometry(r[2], r[3]), mS); m.rotation.x = -PI / 2; m.position.set(r[0], GY + 0.002, r[1]); m.renderOrder = -5; ENV.g.add(m); ENV.contact.push(m); });
})();

/* ---------- Standmarkierung (eine transparente Textur über dem Beton) ----------
   Gelb: Rollführungslinie mit Bogen vom Rollweg, Haltemarke am Bugrad mit Typ, Standnummer. Rot: Geräte-Sperrlinie.
   Weiss: Servicestrasse vor der Nase und Abstellflächen für Bodengeräte. */
const STAND = { name: 'C21', x0: -40, x1: 200, z0: -60, z1: 60, stopX: 2.36 };
(function () {
  const K = LOW ? 10 : 16, W = (STAND.x1 - STAND.x0) * K, H = (STAND.z1 - STAND.z0) * K;
  const cvs = document.createElement('canvas'); cvs.width = W; cvs.height = H; const q = cvs.getContext('2d');
  const P = (x, z) => [(x - STAND.x0) * K, (STAND.z1 - z) * K];
  const YEL = '#e7b21a', RED = '#c8322c', WHT = '#eceeef';
  const poly = (pts, col, w, dash) => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.strokeStyle = col; q.lineWidth = w * K; q.setLineDash(dash ? dash.map(v => v * K) : []); q.stroke(); q.setLineDash([]); };
  q.lineCap = 'butt'; q.lineJoin = 'round';
  /* Rollführungslinie: vom Rollweg (x = 182) im Bogen auf die Mittellinie, gerade bis zur Haltemarke */
  const lead = [[STAND.stopX, 0]]; for (let a = 0; a <= 40; a++) { const t = a / 40 * PI / 2; lead.push([142 + 40 * Math.sin(t), -40 + 40 * Math.cos(t)]); }
  poly(lead, 'rgba(25,26,28,.30)', 0.40); poly(lead, YEL, 0.18);
  poly([[182, -60], [182, 60]], 'rgba(25,26,28,.30)', 0.40); poly([[182, -60], [182, 60]], YEL, 0.18);     // Mittellinie des Rollwegs, dunkel eingefasst
  /* Haltemarke quer zur Linie, mit Typenbezeichnung für den Piloten lesbar (Blick nach vorn = -x) */
  poly([[STAND.stopX, -1.6], [STAND.stopX, 1.6]], YEL, 0.25);
  const txt = (s, x, z, size, col, rot, bg) => {
    const r = P(x, z); q.save(); q.translate(r[0], r[1]); q.rotate(rot); q.font = '700 ' + size * K + 'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
    q.textAlign = 'center'; q.textBaseline = 'middle';
    if (bg) { const w = q.measureText(s).width + size * K * 0.5; q.fillStyle = bg; q.fillRect(-w / 2, -size * K * 0.62, w, size * K * 1.24); }
    q.fillStyle = col; q.fillText(s, 0, 0); q.restore();
  };
  txt('CRJ9', STAND.stopX - 1.3, -2.6, 0.9, YEL, -PI / 2);
  txt(STAND.name, 58, 0, 4.2, YEL, -PI / 2, '#22262a');                       // Standnummer auf der Führungslinie, vom Cockpit lesbar
  /* Geräte-Sperrlinie (rot) um die Flugzeugfläche, Servicestrasse vor der Nase */
  poly([[-5, -16], [41, -16], [41, 16], [-5, 16], [-5, -16]], RED, 0.15);
  poly([[-9, -60], [-9, 60]], WHT, 0.15); poly([[-19, -60], [-19, 60]], WHT, 0.15); poly([[-14, -60], [-14, 60]], WHT, 0.12, [3, 3]);
  /* Abstellflächen für Bodengeräte, weiss umrandet mit Schrägschraffur */
  [[10, 28, 24, 34], [28, 44, 24, 34], [10, 28, -34, -24]].forEach(b => {
    poly([[b[0], b[2]], [b[1], b[2]], [b[1], b[3]], [b[0], b[3]], [b[0], b[2]]], WHT, 0.12);
  });
  txt('GSE', 19, 29, 1.6, WHT, 0); txt('GSE', 36, 29, 1.6, WHT, 0); txt('GSE', 19, -29, 1.6, WHT, PI);
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const m = new T.Mesh(new T.PlaneGeometry(STAND.x1 - STAND.x0, STAND.z1 - STAND.z0), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.75, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.rotation.x = -PI / 2; m.position.set((STAND.x0 + STAND.x1) / 2, GY + 0.004, (STAND.z0 + STAND.z1) / 2); m.receiveShadow = true; m.renderOrder = -4; ENV.g.add(m);
})();

/* ---------- Bauten in gedämpften Farben ---------- */
(function () {
  /* Fassadentextur: Glasbänder und helle Brüstungen */
  const fc = document.createElement('canvas'); fc.width = 256; fc.height = 256; const f = fc.getContext('2d');
  f.fillStyle = '#b4babf'; f.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 4; r++) { f.fillStyle = '#4d5b68'; f.fillRect(0, r * 64 + 14, 256, 40); f.fillStyle = 'rgba(160,190,215,.25)'; f.fillRect(0, r * 64 + 14, 256, 10); for (let k = 0; k < 8; k++) { f.fillStyle = '#9aa3ab'; f.fillRect(k * 32, r * 64 + 14, 2, 40); } }
  const ft = new T.CanvasTexture(fc); ft.encoding = T.sRGBEncoding; ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.anisotropy = 4;
  const mF = new T.MeshStandardMaterial({ map: ft, roughness: 0.55, metalness: 0.1 }), mR = new T.MeshStandardMaterial({ color: lin(0xb7bcc1), roughness: 0.8 });
  const block = (x0, x1, z0, z1, h, rep) => {
    const g = new T.BoxGeometry(x1 - x0, h, z1 - z0); g.translate((x0 + x1) / 2, GY + h / 2, (z0 + z1) / 2);
    const uv = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) { const hz = Math.abs(n.getX(i)) > 0.5 ? (z1 - z0) : (x1 - x0); uv.setXY(i, uv.getX(i) * hz / (rep || 16), uv.getY(i) * h / 16); }
    return g;
  };
  /* Dock vor der Nase, quer zur Flugzeugachse, mit angedockten Fluggastbrücken */
  const dock = [block(-292, -266, -260, 230, 17)], roof = [box(30, 1.2, 494, -279, GY + 17.6, -15)];
  const brM = new T.MeshStandardMaterial({ color: lin(0xa9b0b6), roughness: 0.6, metalness: 0.2 });
  const br = [];
  [-200, -120, 70, 150].forEach(z => { br.push(box(26, 3.4, 4, -253, GY + 6.0, z)); br.push(box(5, 4, 5, -238, GY + 6.0, z)); br.push(cyl(0.5, 0.5, 4.5, 'y', -238, GY + 2.2, z, 8)); });
  ENV.g.add(new T.Mesh(merge(dock), mF), new T.Mesh(merge(roof), mR), new T.Mesh(merge(br), brM));
  /* Tower: schlanker Schaft, breite Kanzel mit Glasband, Antennen */
  const TWX = -150, TWZ = -470, tw = [cyl(3.6, 4.2, 40, 'y', TWX, GY + 20, TWZ, 20), cyl(8.5, 7.2, 3.0, 'y', TWX, GY + 41.5, TWZ, 24), cyl(7.6, 7.6, 1.0, 'y', TWX, GY + 47.6, TWZ, 24), cyl(9.0, 9.0, 0.8, 'y', TWX, GY + 48.5, TWZ, 24), cyl(0.25, 0.25, 9, 'y', TWX, GY + 53, TWZ, 6)];
  const twG = new T.MeshStandardMaterial({ color: lin(0x3e4c58), roughness: 0.2, metalness: 0.5 });
  ENV.g.add(new T.Mesh(merge(tw), mR), new T.Mesh(cyl(8.2, 8.2, 3.6, 'y', TWX, GY + 45.3, TWZ, 24, true), twG));
  /* Hangars in der Ferne (Bogendach), ein Parkhaus, Bürobauten */
  const hg = [];
  [[300, 380, 180, 260, 26], [390, 470, 180, 260, 26]].forEach(b => { hg.push(block(b[0], b[1], b[2], b[3], b[4] - 6, 40)); hg.push(place(new T.CylinderGeometry(40, 40, b[3] - b[2], 24, 1, false, -0.55, 1.1), (b[0] + b[1]) / 2, GY + b[4] - 6 - 40 * Math.cos(0.55), (b[2] + b[3]) / 2, { rx: PI / 2 })); });
  hg.push(block(-320, -240, 120, 220, 22, 20), block(-360, -300, -40, 40, 14, 20), block(-420, -330, 260, 330, 30, 20));
  ENV.g.add(new T.Mesh(merge(hg), new T.MeshStandardMaterial({ color: lin(0xc3c8cc), roughness: 0.75 })));
})();

/* ---------- Bewaldete Hügel rundum und die Alpen im Süden ---------- */
(function () {
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* Hügelkranz: Ring mit sanft wechselnder Höhe, dunkles Waldgrün, wird vom Dunst aufgehellt */
  const NA = 220, R = 1350, hills = [], ph = [rnd() * 6, rnd() * 6, rnd() * 6];
  const hh = a => Math.max(0, 22 + 26 * Math.sin(a * 3 + ph[0]) + 14 * Math.sin(a * 7 + ph[1]) + 8 * Math.sin(a * 17 + ph[2]));
  const pos = [], col = [], idx = [], cF = lin(0x3c4a35), cT = lin(0x52603f);
  for (let i = 0; i <= NA; i++) {
    const a = i / NA * TAU, h = hh(a), r2 = R + 120 * Math.sin(a * 2.3 + 1);
    pos.push(Math.cos(a) * r2, GY - 1, Math.sin(a) * r2, Math.cos(a) * (r2 + 60), GY + h, Math.sin(a) * (r2 + 60));
    col.push(cF.r, cF.g, cF.b, cT.r, cT.g, cT.b);
    if (i < NA) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  hills.push(g);
  ENV.g.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
  /* Alpenkette: zackige Silhouette weit hinten, unten im Dunst, oben verschneit; nicht vom Nebel erfasst, sondern selbst dunstig gefärbt */
  const NB = 520, RA = 1900, a0 = -1.95, a1 = 0.55, P2 = [], C2 = [], I2 = [];
  const cHaze = lin(HORIZON), cRock = lin(0x7d90a6), cSnow = lin(0xeef3f8);
  const peaks = []; for (let i = 0; i < 70; i++) peaks.push([a0 + rnd() * (a1 - a0), 16 + rnd() * 36, 0.03 + rnd() * 0.07]);
  const ah = a => { let h = 9 + 5 * Math.sin(a * 23) + 3 * Math.sin(a * 61 + 1); peaks.forEach(p => { const d = Math.abs(a - p[0]) / p[2]; h = Math.max(h, p[1] * Math.max(0, 1 - Math.pow(d, 0.8)) * (0.9 + 0.1 * Math.sin(a * 420))); }); const e = Math.min(sstep(a0, a0 + 0.25, a), 1 - sstep(a1 - 0.25, a1, a)); return h * e; };
  for (let i = 0; i <= NB; i++) {
    const a = lerp(a0, a1, i / NB), h = ah(a), x = Math.cos(a) * RA, z = Math.sin(a) * RA, sn = sstep(24, 44, h);
    P2.push(x, GY + 14, z, x, GY + 14 + h, z);
    const top = cRock.clone().lerp(cSnow, sn).lerp(cHaze, 0.5);
    C2.push(cHaze.r, cHaze.g, cHaze.b, top.r, top.g, top.b);
    if (i < NB) { const k = i * 2; I2.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(P2, 3)); g2.setAttribute('color', new T.Float32BufferAttribute(C2, 3)); g2.setIndex(I2);
  const mA = new T.Mesh(g2, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false, depthWrite: false }));
  mA.renderOrder = -9; mA.frustumCulled = false; ENV.g.add(mA);
})();

/* ---------- Bodengeräte am Stand: Keile, Pylonen, Bodenstromgerät ---------- */
(function () {
  const mCone = new T.MeshStandardMaterial({ color: lin(0xf2601c), roughness: 0.6 }), mBand = new T.MeshStandardMaterial({ color: lin(0xf2f2f0), roughness: 0.5 }), mBase = new T.MeshStandardMaterial({ color: lin(0x1d1f22), roughness: 0.9 });
  const cones = [], bands = [], bases = [];
  [[22.6, 13.7], [22.6, -13.7], [9.5, 3.4], [9.5, -3.4], [37.6, 0], [-1.6, 0]].forEach(p => {
    cones.push(cyl(0.035, 0.17, 0.72, 'y', p[0], GY + 0.40, p[1], 16)); bands.push(cyl(0.085, 0.115, 0.12, 'y', p[0], GY + 0.47, p[1], 16, true));
    bases.push(box(0.42, 0.04, 0.42, p[0], GY + 0.02, p[1]));
  });
  ENV.gse.add(new T.Mesh(merge(cones), mCone), new T.Mesh(merge(bands), mBand), new T.Mesh(merge(bases), mBase));
  /* Radkeile vor und hinter den Rädern (gelb) */
  const ch = [], mCh = new T.MeshStandardMaterial({ color: lin(0xd9a81c), roughness: 0.7 });
  [[2.36, 0.75]].forEach(p => { [-0.42, 0.42].forEach(dx => ch.push(box(0.2, 0.14, 0.85, p[0] + dx, GY + 0.08, 0))); });
  [2.035, -2.035].forEach(z => [-0.55, 0.55].forEach(dx => ch.push(box(0.24, 0.18, 1.05, 19.66 + dx, GY + 0.10, z))));
  ENV.gse.add(new T.Mesh(merge(ch), mCh));
  ENV.gse.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  /* Bodenstromgerät rechts vor dem Bug mit Kabel zur Steckdose unter dem Bug (nur bei Bodenstrom) */
  const mG = new T.MeshStandardMaterial({ color: lin(0xd8dcdf), roughness: 0.55 }), mD = new T.MeshStandardMaterial({ color: lin(0x2a2e33), roughness: 0.7 });
  ENV.gpu.add(new T.Mesh(merge([rbox(2.6, 1.3, 1.4, 0.08, 1.2, GY + 0.95, -4.6), box(2.5, 0.12, 1.3, 1.2, GY + 0.26, -4.6)]), mG));
  ENV.gpu.add(new T.Mesh(merge([cyl(0.3, 0.3, 0.18, 'z', 0.3, GY + 0.3, -3.92, 12), cyl(0.3, 0.3, 0.18, 'z', 2.1, GY + 0.3, -3.92, 12), cyl(0.3, 0.3, 0.18, 'z', 0.3, GY + 0.3, -5.28, 12), cyl(0.3, 0.3, 0.18, 'z', 2.1, GY + 0.3, -5.28, 12)]), mD));
  const cab = new T.CatmullRomCurve3([V(1.4, GY + 1.0, -3.88), V(2.0, GY + 0.06, -3.0), V(1.9, GY + 0.06, -1.3), V(1.42, -1.56, -0.56)]);
  ENV.gpu.add(new T.Mesh(new T.TubeGeometry(cab, 40, 0.035, 6, false), mD));
  ENV.gpu.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  ENV.gpu.visible = false;
})();

/* ---------- Im Flug: Land im Dunst weit unten, darüber echte Volumenwolken (3D-Textur, Raymarching) ----------
   Ohne WebGL2 lieber keine Wolken als Kugeln oder gemalte Flecken. */
const CLOUDS = (function () {
  const g = new T.Group(); g.visible = false; scene.add(g);
  let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* Felder, Wälder und ein Fluss, vom Dunst aufgehellt */
  const N = 1024, cg = document.createElement('canvas'); cg.width = cg.height = N; const q = cg.getContext('2d');
  q.fillStyle = '#7d8c6c'; q.fillRect(0, 0, N, N);
  for (let i = 0; i < 900; i++) { const w = 14 + rnd() * 60, h = 10 + rnd() * 40, k = rnd(); q.save(); q.translate(rnd() * N, rnd() * N); q.rotate(Math.floor(rnd() * 5) * 0.31); q.fillStyle = k < 0.3 ? '#6f7f58' : k < 0.55 ? '#93996d' : k < 0.75 ? '#a59f78' : k < 0.9 ? '#5b6f4d' : '#4d6146'; q.globalAlpha = 0.75; q.fillRect(-w / 2, -h / 2, w, h); q.restore(); }
  q.globalAlpha = 1; q.strokeStyle = '#7f98ab'; q.lineWidth = 7; q.beginPath(); for (let i = 0; i <= 40; i++) { const x = i / 40 * N, y = N * (0.52 + 0.1 * Math.sin(i * 0.4) + 0.04 * Math.sin(i * 1.1)); if (i) q.lineTo(x, y); else q.moveTo(x, y); } q.stroke();
  const tex = new T.CanvasTexture(cg); tex.encoding = T.sRGBEncoding; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(3, 3); tex.anisotropy = MAXANI;
  const land = new T.Mesh(new T.PlaneGeometry(7000, 7000), new T.MeshBasicMaterial({ map: tex, depthWrite: false }));
  land.rotation.x = -PI / 2; land.position.set(18, -950, 0); land.renderOrder = -8; land.frustumCulled = false; g.add(land);
  const U = { uOp: { value: 0.96 }, uSun: { value: SUN_DIR.clone() } }, forms = [], items = [];
  for (let f = 0; f < 3; f++) {
    const L = [], s = 34 + 12 * f, n = 15 + f * 3;
    for (let k = 0; k < n; k++) { const u = k / (n - 1), a = rnd() * TAU, d = s * (1 - 0.65 * u) * Math.sqrt(rnd()), r = s * (0.44 - 0.2 * u) * (0.8 + 0.4 * rnd()); L.push([Math.cos(a) * d * 1.5, r * 0.4 + s * 0.75 * u, Math.sin(a) * d * 1.2, r * 1.25, r, r * 1.15, 1, 0]); }
    let v = null; try { v = makeVolumenWolke(T, L, { renderer: renderer, uniforms: U, steps: LOW ? 34 : 52, res: 48, colorChunks: true }); } catch (e) { v = null; }
    if (!v) { forms.length = 0; break; }
    /* vor dem Tonemapping entmultiplizieren, damit die Ränder nicht dunkel werden */
    v.material.fragmentShader = v.material.fragmentShader.replace('#include <tonemapping_fragment>\n#include <encodings_fragment>', 'gl_FragColor.rgb /= max(al, 0.001); gl_FragColor = linearToOutputTexel(vec4(gl_FragColor.rgb * 0.92, 1.0)); gl_FragColor = vec4(gl_FragColor.rgb * al, al);');
    v.material.side = T.FrontSide; forms.push(v);
  }
  if (forms.length) [[-700, -430, -900, 5], [-250, -520, -1500, 6], [450, -470, -800, 5], [1100, -540, -1300, 6], [-1250, -500, -250, 6], [-150, -560, 520, 5], [650, -500, 1000, 6], [1400, -470, 250, 5], [-900, -480, 950, 6], [250, -540, -330, 4], [-1600, -540, 1500, 6], [1500, -560, 1600, 6]].forEach((p, i) => {
    const m = forms[i % 3].mesh.clone(); m.scale.multiplyScalar(p[3]); m.position.set(p[0], p[1], p[2]); m.rotation.y = 0; m.renderOrder = 3; m.raycast = () => {}; g.add(m); items.push({ m, x: p[0] });
  });
  /* mit der Fahrt nach hinten ziehen (v in m/s, verkleinert dargestellt) */
  const move = d => { tex.offset.x = (tex.offset.x - d / 2333) % 1; items.forEach(c => { c.x += d; if (c.x > 1900) c.x -= 3800; c.m.position.x = c.x; }); };
  return { g, items, move, volume: forms.length > 0 };
})();
/* Boden oder Flug: Flughafen und Bodengeräte aus, Wolken ein, Dunst weiter weg */
function setAir(on) {
  ENV.g.visible = !on; CLOUDS.g.visible = !!on;
  scene.fog.near = on ? 500 : 160; scene.fog.far = on ? 2300 : 2600;
}
/* ====================== RUMPFHAUT: LACK UND AUSSCHNITTE ====================== */
const ANIM = { slats: [], flaps: [], tabs: [], ail: [], spoil: [], elev: [], rud: [], ths: [], gearM: [], gearN: null, mDoors: [], nDoorsF: [], doors: [], stairs: [], cargo: [], radome: null, rat: null, apuFlap: null, steer: null, wheels: [] };
/* Lackierung ATPLReady: weisser Rumpf, Schriftzug ATPL dunkelblau + Ready hellblau, Leitwerk fast schwarzblau mit weissem Ring und AR-Monogramm */
const LIV = { navy: '#081446', sky: '#0868e2', tail: '#0b1a47', night: '#0b1a47', white: '#f6f7f8' }, NIGHT = 0x0b1a47;
/* Lackierung «Horizont» (ATPLReady): nachtblauer Rumpfboden, darüber ein signalblaues Band, das hinter dem Flügel breiter wird,
   ansteigt und parallel zur Vorderkante der Seitenflosse über den Rücken ins Leitwerk läuft. HZ = Oberkante des dunklen Bodens */
const HZ = pchip([[1.6, -1.02], [2.6, -0.96], [4.0, -0.90], [7.0, -0.84], [12.0, -0.80], [18.0, -0.76], [22.0, -0.62], [25.0, -0.40], [27.0, 0.02], [28.4, 0.60], [29.6, 1.30], [30.6, 1.9], [37, 2.1]]);
const HZW = x => 0.06 + 0.24 * sstep(14, 27.0, x), NAVYH = 0x34508f, TAILH = 0x0b1424;
const FONT_LIV = '"Montserrat", "Helvetica Neue", Helvetica, Arial, sans-serif';
const FONT_D = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
/* Türen nach APM CSP C-020: Mitte x, Breite, Unter- und Oberkante, Seiten (+1 links, -1 rechts). Links vorn die Fluggasttür mit
   eingebauter Treppe, rechts gegenüber die kleinere Servicetür, über dem Flügel zwei Notausstiege je Seite. Hinten gibt es keine Kabinentür. */
const XRAD = 0.62;                        // Stoss Radom/Rumpf
const DOORS = [
  { n: 1, x: 4.22, w: 0.91, y0: FLOOR, y1: FLOOR + 1.78, s: [1], nm: 'Passenger door with airstair (left)' },
  { n: 3, x: 4.47, w: 0.61, y0: FLOOR + 0.02, y1: FLOOR + 1.24, s: [-1], nm: 'Service door (right)' },
  { n: 2, x: 16.96, w: 0.51, y0: FLOOR + 0.16, y1: FLOOR + 1.25, s: [1, -1], nm: 'Forward overwing exit' },
  { n: 2, x: 18.00, w: 0.51, y0: FLOOR + 0.16, y1: FLOOR + 1.25, s: [1, -1], nm: 'Aft overwing exit' }
];
const doorName = (d, side) => d.nm + (d.n === 2 ? (side > 0 ? ' left' : ' right') : '');
/* Frachttüren, alle links: zwei tief unter dem Boden, die grosse hinten auf Kabinenhöhe vor dem Triebwerk; das Scharnier liegt unten */
const CARGO = [{ x0: 9.02, x1: 10.09, y0: -1.27, y1: -0.80, nm: 'Forward cargo door' }, { x0: 11.87, x1: 12.94, y0: -1.27, y1: -0.80, nm: 'Centre cargo door' }, { x0: 25.10, x1: 26.19, y0: -0.68, y1: 0.16, nm: 'Aft cargo door' }];
const WIN = { y0: 0.27, y1: 0.59, w: 0.25 }, WINX = [];
for (let xx = 5.75; xx <= 24.9; xx += 0.79) if (!DOORS.some(d => Math.abs(xx - d.x) < d.w / 2 + 0.16)) WINX.push(xx);
/* Cockpitfenster der linken Seite als Eckpunkte: {x, y} auf der Rumpfseite, {x, z} auf dem Rücken.
   CRJ900: je Seite nur zwei Scheiben, die grosse Frontscheibe und ein Seitenfenster */
const CWIN = [
  [{ x: 1.70, z: 0.045 }, { x: 2.30, y: 0.395 }, { x: 2.70, y: 0.765 }, { x: 2.27, z: 0.045 }],
  [{ x: 2.42, y: 0.395 }, { x: 3.30, y: 0.395 }, { x: 3.40, y: 0.415 }, { x: 3.445, y: 0.47 }, { x: 3.445, y: 0.66 }, { x: 3.41, y: 0.73 }, { x: 3.33, y: 0.765 }, { x: 2.80, y: 0.765 }]
];
const cwPt = (p, side) => p.z != null ? V(p.x, yOfZ(p.x, p.z, true), p.z * side) : V(p.x, p.y, halfW(p.x, p.y) * side);
/* Station x, an der die Haut durch den Punkt (y, z) läuft (die Nase wird nach hinten breiter) */
const xOfYZ = (y, z) => { let a = 0.3, b = 5.0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (halfW(m, y) >= Math.abs(z)) b = m; else a = m; } return b; };
/* Kante als Punktfolge auf der Haut: zwischen zwei Seitenpunkten in der Seitenansicht gerade, zwischen zwei Rückenpunkten
   in der Draufsicht, sonst (Ober- und Unterkante der Frontscheibe) in der Frontansicht gerade */
function cwEdge(a, b, side, n) {
  const A = cwPt(a, side), B = cwPt(b, side), R = [];
  for (let k = 0; k < n; k++) {
    const f = k / n;
    if (a.y != null && b.y != null) { const x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f); R.push(V(x, y, halfW(x, y) * side)); }
    else if (a.z != null && b.z != null) { const x = lerp(a.x, b.x, f), z = lerp(a.z, b.z, f); R.push(V(x, yOfZ(x, z, true), z * side)); }
    else { const y = lerp(A.y, B.y, f), z = lerp(A.z, B.z, f); R.push(V(xOfYZ(y, z), y, z)); }
  }
  return R;
}
/* Fensterebene (Schwerpunkt und Aussennormale der Eckpunkte) */
function cwPlane(W, side) {
  const P = W.map(p => cwPt(p, side)), c0 = P.reduce((m, p) => m.add(p), V(0, 0, 0)).multiplyScalar(1 / P.length);
  const nr = V(0, 0, 0); P.forEach((p, i) => nr.add(p.clone().sub(c0).cross(P[(i + 1) % P.length].clone().sub(c0)))); nr.normalize();
  if (nr.y * (c0.y - 0) + nr.z * c0.z < 0) nr.negate();
  return { P, c0, nr };
}
/* Fensterumriss, in der Fensterebene um d nach aussen versetzt (Gehrung an den Ecken); n Punkte je Kante */
function cwRing(W, side, d, n) {
  const { c0, nr } = cwPlane(W, side), P0 = cwPt(W[0], side), P1 = cwPt(W[1], side);
  const u = P1.clone().sub(P0); u.addScaledVector(nr, -u.dot(nr)).normalize(); const v = nr.clone().cross(u);
  const D = []; W.forEach((a, i) => D.push(...cwEdge(a, W[(i + 1) % W.length], side, n)));
  const Q = D.map(p => { const r = p.clone().sub(c0); return [r.dot(u), r.dot(v), r.dot(nr)]; });
  let a2 = 0; Q.forEach((q, i) => { const r = Q[(i + 1) % Q.length]; a2 += q[0] * r[1] - r[0] * q[1]; }); const sg = a2 > 0 ? 1 : -1;
  return Q.map((q, i) => {
    const a = Q[(i + Q.length - 1) % Q.length], b = Q[(i + 1) % Q.length], l1 = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1e-9, l2 = Math.hypot(b[0] - q[0], b[1] - q[1]) || 1e-9;
    const n1 = [sg * (q[1] - a[1]) / l1, -sg * (q[0] - a[0]) / l1], n2 = [sg * (b[1] - q[1]) / l2, -sg * (b[0] - q[0]) / l2];
    const m = [n1[0] + n2[0], n1[1] + n2[1]], lm = Math.hypot(m[0], m[1]) || 1e-9, k = d / Math.max(0.25, (m[0] * n1[0] + m[1] * n1[1]) / lm);
    return c0.clone().addScaledVector(u, q[0] + m[0] / lm * k).addScaledVector(v, q[1] + m[1] / lm * k).addScaledVector(nr, q[2]);
  });
}
const NLG_BAY = { x0: 0.98, x1: 2.72, xm: 2.02, hz: 0.29 }, MLG_BAY = { x0: 19.10, x1: 20.12, yTop: -0.74 };

const SKIN = (function () {
  const TW = LOW ? 2048 : 4096, TH = TW / 2, K = TW / 4096;
  const mk = col => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const q = c.getContext('2d'); q.fillStyle = col; q.fillRect(0, 0, TW, TH); return q; };
  const C = mk(LIV.white), A = mk('#fff'), G = mk('#000');
  const PX = x => x / LEN * TW, PY = t => (1 - (t + PI / 2) / TAU) * TH;
  const path = (q, pts) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.closePath(); };
  const xy = (x, y, side) => [PX(x), PY(tOf(x, y, side))];
  const fill = (q, pts, col) => { path(q, pts); q.fillStyle = col; q.fill(); };
  const stroke = (q, pts, col, w) => { path(q, pts); q.strokeStyle = col; q.lineWidth = w * K; q.lineJoin = 'round'; q.stroke(); };
  /* Rechteck mit runden Ecken in (x, y) auf einer Rumpfseite */
  function rr(x0, x1, y0, y1, r, side) {
    const P = [], n = 5, arc = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + PI / 2 * i / n; P.push(xy(cx + r * Math.cos(a), cy + r * Math.sin(a), side)); } };
    arc(x1 - r, y1 - r, 0); arc(x0 + r, y1 - r, PI / 2); arc(x0 + r, y0 + r, PI); arc(x1 - r, y0 + r, 3 * PI / 2); return P;
  }
  /* Rechteck auf der Rumpfunterseite, symmetrisch oder seitlich versetzt (z0..z1) */
  /* Rechteck auf der Rumpfunterseite zwischen den seitlichen Abständen za > zb; über die Mittellinie hinweg entstehen zwei Hälften (Naht der Textur) */
  const under = (x0, x1, za, zb) => {
    const half = (a, b, right) => { const tt = (x, z) => { const t = tOfZ(x, z, false); return right ? PI - t : t; }, P = []; stepsBy(x0, x1, 0.15).forEach(x => P.push([PX(x), PY(tt(x, a))])); stepsBy(x1, x0, 0.15).forEach(x => P.push([PX(x), PY(tt(x, b))])); return P; };
    const R = []; if (za > 0) R.push(half(za, Math.max(0, zb), false)); if (zb < 0) R.push(half(Math.max(0, -za), -zb, true)); return R;
  };
  const cwPoly = (W, side, d) => cwRing(W, side, d, 12).map(q => [PX(q.x), PY(tOfP(q.x, q.y, q.z))]);

  /* 1 Lackierung: Rumpf ganz weiss, ohne Zierstreifen; Farbe trägt nur das Leitwerk */
  /* 1 Lackierung «Horizont»: Band, dann der dunkle Boden (beide Seiten) */
  SIDES.forEach(side => { const xs = stepsBy(1.6, FLEN + 0.3, 0.1), P = xs.map(x => xy(x, HZ(x) + HZW(x), side)); xs.slice().reverse().forEach(x => P.push(xy(x, HZ(x) - 0.06, side))); fill(C, P, LIV.sky); });
  SIDES.forEach(side => { const xs = stepsBy(1.6, FLEN + 0.3, 0.1), P = xs.map(x => xy(x, HZ(x), side)), yb = side > 0 ? TH + 2 : -2; P.push([PX(FLEN + 0.3), yb], [PX(1.6), yb]); fill(C, P, LIV.night); });
  /* 2 Blechstösse */
  C.fillStyle = 'rgba(96,108,122,.30)';
  [3.75, 6.1, 8.6, 11.2, 14.4, 19.3, 21.9, 24.7, 27.2, 29.4, 31.3].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  [0.42, 1.02, -0.5, -1.05].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(3.75), PY(q) - K * 0.7, PX(27.2) - PX(3.75), 1.4 * K)));
  /* 3 Türen, Frachttüren, Klappen */
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      if (d.s.indexOf(side) < 0) return;
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2;
      stroke(C, rr(x0 - 0.012, x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.09, side), '#7b8591', 3);
      if (d.n === 2) { fill(C, rr(d.x - 0.11, d.x + 0.11, WIN.y0, WIN.y1, 0.07, side), "#16202b"); fill(A, rr(x0, x1, d.y0, d.y1, 0.08, side), '#000'); stroke(C, rr(x0 - 0.012, x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.09, side), '#7b8591', 3); return; }
      fill(C, rr(d.x - 0.11, d.x + 0.11, d.y1 - 0.62, d.y1 - 0.34, 0.05, side), '#b9c0c7'); fill(C, rr(d.x - 0.09, d.x + 0.09, d.y1 - 0.60, d.y1 - 0.36, 0.04, side), '#16202b');
      fill(C, rr(x0 + 0.09, x0 + 0.29, d.y0 + 0.52, d.y0 + 0.61, 0.02, side), '#69747f');
      stroke(C, rr(x0 - 0.06, x1 + 0.06, d.y1 + 0.05, d.y1 + 0.065, 0.005, side), '#8f99a3', 2);
      fill(A, rr(x0, x1, d.y0, d.y1, 0.08, side), '#000');
    });
    WINX.forEach(xx => {
      fill(C, rr(xx - WIN.w / 2 - 0.022, xx + WIN.w / 2 + 0.022, WIN.y0 - 0.022, WIN.y1 + 0.022, 0.09, side), '#aeb6be');
      const h = rr(xx - WIN.w / 2, xx + WIN.w / 2, WIN.y0, WIN.y1, 0.075, side); fill(A, h, '#000'); fill(G, h, '#fff');
    });
    /* Cockpitfenster: schmaler dunkler Rahmen mit Dichtung, feine Blechfuge aussen herum */
    CWIN.forEach(W => { stroke(C, cwPoly(W, side, 0.060), '#aeb6be', 1.2); fill(C, cwPoly(W, side, 0.042), '#d3d7da'); stroke(C, cwPoly(W, side, 0.042), '#9aa3ab', 1.6); C.setLineDash([1.3 * K, 3.2 * K]); stroke(C, cwPoly(W, side, 0.029), '#959ca3', 1.2); C.setLineDash([]); fill(C, cwPoly(W, side, 0.013), '#58544e'); fill(A, cwPoly(W, side, 0.008), '#000'); fill(G, cwPoly(W, side, 0.016), '#fff'); });
  });
  /* Mittelpfosten zwischen den Frontscheiben: hell wie die Rahmen (Fotos NASA 515, Aviogenex), rund 0,10 m breit */
  (function () { const P = [], xs = stepsBy(CWIN[0][0].x - 0.045, CWIN[0][3].x + 0.05, 0.04), at = (x, z) => [PX(x), PY(tOfP(x, yOfZ(x, Math.abs(z), true), z))]; xs.forEach(x => P.push(at(x, 0.03))); xs.slice().reverse().forEach(x => P.push(at(x, -0.03))); fill(C, P, '#d3d7da'); })();
  CARGO.forEach(d => { stroke(C, rr(d.x0 - 0.012, d.x1 + 0.012, d.y0 - 0.012, d.y1 + 0.012, 0.07, 1), '#7b8591', 3); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.06, 1), '#000'); });
  /* Bugfahrwerksschacht (offen), Hauptfahrwerksschacht (unter der Verkleidung), Wartungsklappen */
  const nb = NLG_BAY;
  under(nb.x0, nb.x1, nb.hz, -nb.hz).forEach(P => fill(A, P, '#000'));
  SIDES.forEach(side => { const P = []; [MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05].forEach((x, i) => { const a = xy(x, MLG_BAY.yTop, side), b = [PX(x), PY(side > 0 ? -PI / 2 : 3 * PI / 2)]; if (i) P.push(b, a); else P.push(a, b); }); fill(A, P, '#000'); });
  [[3.1, 3.7, 0.24, -0.24], [6.0, 6.5, 0.26, -0.26], [28.1, 28.66, 0.24, -0.24], [29.6, 30.3, 0.22, -0.22], [nb.x0, nb.xm, nb.hz, -nb.hz]].forEach(q => under(q[0], q[1], q[2], q[3]).forEach(P => stroke(C, P, '#8a949e', 2.5)));
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas), gTex = new T.CanvasTexture(G.canvas); aTex.anisotropy = gTex.anisotropy = 4;
  return { tex, aTex, gTex };
})();

/* Schriftzug „ATPLReady“ als eigene Folie auf der Haut, schärfer als die Rumpftextur. Er wird eben in (x, y) gezeichnet und über die Höhe y
   auf die Haut gelegt, damit er von der Seite unverzerrt erscheint. Lage: über den Fenstern hinter der vorderen Tür. */
const TITLE = (function () {
  const capH = 0.34, yB = 0.70, x0 = 5.55, k = LOW ? 170 : 320, fs = capH / 0.70 * k;      // Versalhöhe und Grundlinie in m, Pixel je m
  const q0 = document.createElement('canvas').getContext('2d');
  q0.font = '700 ' + fs + 'px ' + FONT_LIV; const w1 = q0.measureText('ATPL').width;
  q0.font = '600 ' + fs + 'px ' + FONT_LIV; const w2 = q0.measureText('Ready').width;
  const pad = 0.05 * k, gap = 0.03 * fs, yT = yB + capH * 1.12, yL = yB - capH * 0.40;
  const cvs = document.createElement('canvas'); cvs.width = Math.ceil(w1 + gap + w2 + 2 * pad); cvs.height = Math.ceil((yT - yL) * k);
  const q = cvs.getContext('2d'), by = (yT - yB) * k; q.textBaseline = 'alphabetic';
  q.font = '700 ' + fs + 'px ' + FONT_LIV; q.fillStyle = LIV.navy; q.fillText('ATPL', pad, by);
  q.font = '600 ' + fs + 'px ' + FONT_LIV; q.fillStyle = LIV.sky; q.fillText('Ready', pad + w1 + gap, by);
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  return { tex, x0, x1: x0 + cvs.width / k, yT, yL };
})();

let c;
c = comp({
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [11.5, 1.42, 0.35],
  text: 'The fuselage is an aluminium alloy semi-monocoque with a circular cross-section of 2.69 m, inherited from the Challenger business jet. A circle is the ideal pressure vessel: the skin is loaded in tension only. The CRJ900 is a stretched CRJ700, with plugs ahead of and behind the wing. Inside there is room for four seats abreast. The cockpit has only four windows: two large windshields and two side windows. In the model, windows, doors and gear wells are real openings.',
  facts: [['Overall length', '36.24 m'], ['Fuselage length', '33.50 m'], ['Diameter', '2.69 m, circular'], ['Cabin width', '2.55 m'], ['Differential pressure', 'warning above approx. 8.6 psi'], ['Material', 'Aluminium alloys'], ['First flight', '21 February 2001']],
  parts: ['Outer skin', 'Window panes', 'Cockpit windows', 'Windshield wipers', 'Inner lining', 'Tail cone']
});
(function () {
  const xs = uniq([].concat(stepsBy(XRAD, 5.0, 0.08), stepsBy(5.0, 25.2, 0.6), stepsBy(25.2, FLEN, 0.2)));
  const g = gridGeo(xs, TS, (xx, t) => fpt(xx, t), { uv: skinUV, seam: true });
  const mO = c.m(0xffffff, paint({ map: SKIN.tex })), mI = c.m(0xffffff, { metal: 0.1, rough: 0.75, side: T.BackSide, vc: true });
  /* Innenseite: Grundierung; wo sie durch Fensterausschnitte der Verkleidung sichtbar wird, in Verkleidungsfarbe */
  (function () { const P = g.attributes.position, n = P.count, a = new Float32Array(n * 3), cP = lin(0x8f9c74), cC = lin(0x6f7b87), cK = lin(0xe4e2dc);
    for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), q = x < 3.62 ? (y > FLOOR + 0.3 ? cC : cP) : (x < 27.2 && y > FLOOR + 0.2 ? cK : cP); a[i * 3] = q.r; a[i * 3 + 1] = q.g; a[i * 3 + 2] = q.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3)); })();
  [mO, mI].forEach(m => { m.alphaMap = SKIN.aTex; m.alphaTest = 0.5; });
  const skin = c.add(g, mO, null, 'Outer skin'); c.add(g, mI, null, 'Outer skin, inside with primer', { cast: false, recv: false });
  /* Schattenwurf mit Fensterausschnitten, damit Sonnenlicht durch die Scheiben fällt */
  skin.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: SKIN.aTex, alphaTest: 0.5 });
  /* Schriftzug: links von vorn nach hinten lesbar, rechts gespiegelt angeordnet (von aussen ebenfalls lesbar) */
  (function () {
    const xs = stepsBy(TITLE.x0, TITLE.x1, 0.08), xm = (TITLE.x0 + TITLE.x1) / 2, m = c.m(0xffffff, { map: TITLE.tex, metal: 0, rough: 0.8, side: T.FrontSide, env: 0.3 });
    m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
    SIDES.forEach(side => {
      const ts = range(tOf(xm, TITLE.yL, side), tOf(xm, TITLE.yT, side), 28);
      const g = gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.002), { flip: side < 0, uv: (xx, t) => { const u = (xx - TITLE.x0) / (TITLE.x1 - TITLE.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - TITLE.yL) / (TITLE.yT - TITLE.yL)]; } });
      c.add(g, m, null, 'ATPLReady lettering', { cast: false });
    });
  })();
  /* Scheiben: von aussen dunkel spiegelnd, von innen fast klar */
  const gg = gridGeo(uniq(stepsBy(5.4, 25.1, 0.5)), TS, (xx, t) => fpt(xx, t, -0.012), { uv: skinUV });
  const mG1 = c.m(0x0a141e, { metal: 0.9, rough: 0.05, op: 0.84, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.12, side: T.BackSide });
  [mG1, mG2].forEach(m => { m.alphaMap = SKIN.gTex; m.alphaTest = 0.5; m.envMapIntensity = 1.0; });
  /* Cockpitscheiben: je Fenster eine eigene Fläche (Fächer vom Mittelpunkt zum Rand, der unter dem Rahmen liegt).
     Alle Normalen zeigen aus der Fensterebene, damit die Scheiben wie flache Platten spiegeln und nicht wie gewölbte Blasen. */
  (function () {
    const pos = [], nor = [], idx = [], F = 8;
    SIDES.forEach(side => CWIN.forEach(W => {
      const nr = cwPlane(W, side).nr, R = cwRing(W, side, 0.022, 14).map(q => [q.x, tOfP(q.x, q.y, q.z)]), n = R.length, base = pos.length / 3;
      const cx = R.reduce((m, r) => m + r[0], 0) / n, ct = R.reduce((m, r) => m + r[1], 0) / n;
      for (let k = 0; k <= F; k++) for (let i = 0; i < n; i++) { const f = k / F, p = fpt(lerp(cx, R[i][0], f), lerp(ct, R[i][1], f), -0.012); pos.push(p[0], p[1], p[2]); nor.push(nr.x, nr.y, nr.z); }
      const P = i => V(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]), c0 = P(base), o = P(base + F * n).sub(c0).cross(P(base + F * n + 1).sub(c0)).dot(nr) > 0;
      for (let k = 0; k < F; k++) for (let i = 0; i < n; i++) {
        const a = base + k * n + i, b = base + k * n + (i + 1) % n, cc = base + (k + 1) * n + i, d = base + (k + 1) * n + (i + 1) % n;
        if (o) idx.push(a, cc, d, a, d, b); else idx.push(a, d, cc, a, b, d);
      }
    }));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    const m1 = c.m(0x1d2c3a, { metal: 0.75, rough: 0.06, op: 0.74, side: T.FrontSide }), m2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.12, side: T.BackSide });
    [m1, m2].forEach(m => { m.envMapIntensity = 1.0; });
    c.add(g, m1, null, 'Cockpit windows', { cast: false, recv: false }); c.add(g, m2, null, 'Cockpit windows', { cast: false, recv: false });
  })();
  c.add(gg, mG1, null, 'Windows', { cast: false, recv: false }); c.add(gg, mG2, null, 'Windows', { cast: false, recv: false });
  /* Cockpitfensterrahmen als Geometrie, damit sie auch aus der Nähe scharf bleiben: schmale Dichtung um jede Scheibe, heller Mittelpfosten */
  (function () {
    const F = [];
    SIDES.forEach(side => CWIN.forEach(W => {
      const xt = d => cwRing(W, side, d, 14).map(q => [q.x, tOfP(q.x, q.y, q.z)]), r0 = xt(0.004), r1 = xt(0.012); r0.push(r0[0]); r1.push(r1[0]);
      F.push(gridGeo(range(0, r0.length - 1, r0.length - 1), [0, 1], (i, f) => { const k = Math.round(i); return fpt(lerp(r0[k][0], r1[k][0], f), lerp(r0[k][1], r1[k][1], f), 0.0015); }));
    }));
    c.add(merge(F), c.m(0x3b3934, { metal: 0.05, rough: 0.62 }), null, 'Cockpit windows', { cast: false });
    const W = CWIN[0]; c.add(gridGeo(stepsBy(W[0].x - 0.03, W[3].x + 0.04, 0.02), [-1, 1], (x, u) => fpt(x, tOfZ(x, 0.028 * u, true), 0.0015)), c.m(0xc9ced2, { metal: 0.35, rough: 0.4 }), null, 'Cockpit windows', { cast: false });
  })();
  /* Scheibenwischer: je Frontscheibe ein Arm mit Wischblatt, in Ruhelage entlang der Unterkante, Drehpunkt aussen unten.
     Die Punkte werden auf die gewölbte Haut projiziert, damit nichts in der Haut verschwindet. */
  (function () {
    const WI = [], surf = (p, off) => fv3(p.x, tOfP(p.x, p.y, p.z), off);
    SIDES.forEach(side => {
      const W = CWIN[0], BC = cwPt(W[0], side), BO = cwPt(W[1], side), TC = cwPt(W[3], side), e = BO.clone().sub(BC);
      const w = TC.clone().sub(BC); w.addScaledVector(e, -w.dot(e) / e.lengthSq()).normalize();
      /* Ruhelage entlang der (in der Frontansicht geraden) Unterkante */
      const E = cwEdge(W[0], W[1], side, 40); E.push(BO);
      const at = (f, up) => { const k = clamp(f, 0, 1) * 40, i = Math.min(39, Math.floor(k)), p = E[i].clone().lerp(E[i + 1], k - i); if (f > 1) p.addScaledVector(e, f - 1); return p.addScaledVector(w, up); };
      WI.push(tube(range(0.14, 0.80, 10).map(f => surf(at(f, 0.030), 0.016)), 0.0042, { dens: 40, rs: 6, tension: 0 }));
      WI.push(tube(range(0.18, 0.76, 8).map(f => surf(at(f, 0.030), 0.025)), 0.0058, { dens: 40, rs: 6, tension: 0 }));
      const piv = surf(at(0.88, -0.032), 0.010);
      WI.push(tube([piv, surf(at(0.70, 0.004), 0.032), surf(at(0.50, 0.030), 0.032)], 0.0062, { dens: 40, rs: 6 }));
      WI.push(sph(0.016, piv.x, piv.y, piv.z, 1, 1, 1, 12, 8));
    });
    c.add(merge(WI), c.m(0x1e2226, { metal: 0.35, rough: 0.45 }), null, 'Windshield wipers', { cast: false });
  })();
  /* Innenverkleidung: Kabine hell, Cockpit graublau */
  const mL = c.m(0xdcdad3, { metal: 0, rough: 0.85, side: T.BackSide }), mLc = c.m(0x8793a0, { metal: 0, rough: 0.85, side: T.BackSide });
  [mL, mLc].forEach(m => { m.alphaMap = SKIN.aTex; m.alphaTest = 0.5; });
  c.add(gridGeo(uniq(stepsBy(3.62, 5.0, 0.12).concat(stepsBy(5.0, 25.2, 0.6), stepsBy(25.2, 27.2, 0.25))), TS, (xx, t) => fpt(xx, t, -0.07), { uv: skinUV }), mL, null, 'Cabin lining', { cast: false, recv: false });
  /* Cockpitverkleidung mit eigener, feiner Maske für die Fensterausschnitte (die Rumpfmaske ist hier zu grob und zeigt Treppenkanten) */
  const CKX0 = XRAD + 0.01, CKX1 = 3.62, ckUV = (xx, t) => [(xx - CKX0) / (CKX1 - CKX0), clamp(t / PI, 0, 1)];
  mLc.alphaMap = (function () {
    const W = LOW ? 768 : 1536, H = LOW ? 1024 : 2048, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const q = cv.getContext('2d');
    q.fillStyle = '#fff'; q.fillRect(0, 0, W, H); q.fillStyle = '#000';
    const poly = pts => { q.beginPath(); pts.forEach((p, i) => { const u = ckUV(p.x, tOfP(p.x, p.y, p.z)), X = u[0] * W, Y = (1 - u[1]) * H; if (i) q.lineTo(X, Y); else q.moveTo(X, Y); }); q.closePath(); q.fill(); };
    /* Die Verkleidung liegt 7 cm innen: Fensterrand zusätzlich von den Augpunkten beider Piloten und der Cockpitkamera auf die Verkleidung
       projizieren (Vereinigung), sonst verdeckt sie aus dem Sitz den oberen Teil der Scheiben */
    const EYES = [V(2.86, 0.66, 0.47), V(2.86, 0.66, -0.47), V(3.16, 0.72, -0.02)];
    const rho = P => { const s = sec(P.x), a = Math.abs(P.y - s.yc) / s.hh, b = Math.abs(P.z) / s.w, n = P.y >= s.yc ? s.nu : s.nl; return Math.pow(Math.pow(a, n) + Math.pow(b, n), 1 / n); };
    const onLining = (P, E) => {
      const u = E.clone().sub(P).normalize(); let lo = 0, hi = 0.8;
      for (let k = 0; k < 28; k++) { const s = (lo + hi) / 2, L = P.clone().addScaledVector(u, s), M = fv3(L.x, tOfP(L.x, L.y, L.z), -0.07); if (rho(L) > rho(M)) lo = s; else hi = s; }
      return P.clone().addScaledVector(u, (lo + hi) / 2);
    };
    SIDES.forEach(side => CWIN.forEach(Wn => { poly(cwRing(Wn, side, 0.022, 24)); const R = cwRing(Wn, side, 0.012, 24); EYES.forEach(E => poly(R.map(p => onLining(p, E)))); }));
    const t = new T.CanvasTexture(cv); t.anisotropy = 4; return t;
  })();
  c.add(gridGeo(stepsBy(CKX0, CKX1, 0.05), TS, (xx, t) => fpt(xx, t, -0.07), { uv: ckUV }), mLc, null, 'Cockpit lining', { cast: false, recv: true });
  /* Heckabschluss mit Abgasöffnung der APU */
  const e = sec(FLEN);
  c.add(gridGeo([1, 0.62], TS, (r, t) => [FLEN - (1 - r) * 0.04, e.yc + e.hh * r * Math.sin(t), e.w * r * Math.cos(t)]), c.m(0x6b7077, { metal: 0.8, rough: 0.35 }), null, 'APU exhaust');
})();

c = comp({
  id: 'radom', name: 'Radome', cat: 'Structure', ata: '53-15', color: 0xe6e8ea, clip: true, cast: true, recv: true, anchor: [0.2, 0.0, 0.2],
  text: 'The nose tip is a radar-transparent composite cover with a honeycomb core. It protects the weather radar antenna and hinges upwards for maintenance. Bonded lightning diverter strips conduct strikes to the metal structure behind it.',
  facts: [['Material', 'Composite sandwich'], ['Inside', 'Weather radar antenna, glide slope antenna'], ['Open', 'Hinges at the top'], ['Lightning protection', 'Diverter strips']],
  parts: ['Cover', 'Lightning diverter strips', 'Radome joint']
});
(function () {
  const xs = [0, 0.0015, 0.006, 0.014, 0.026, 0.042, 0.062, 0.088, 0.12, 0.16, 0.21, 0.27, 0.34, 0.42, 0.52, XRAD];
  const p = pivot(c.g, V(XRAD, FT(XRAD), 0.3), V(XRAD, FT(XRAD), -0.3), 1); ANIM.radome = p;
  const g = gridGeo(xs, TS, (xx, t) => fpt(xx, t), { seam: true });
  c.add(g, c.m(0xf0f1f2, paint({ rough: 0.5, cc: 0.6, ccr: 0.25 })), p.inner, 'Cover');
  c.add(g, c.m(0xbfae7c, { metal: 0, rough: 0.8, side: T.BackSide }), p.inner, 'Honeycomb core, inside', { cast: false, recv: false });
  /* Blitzableiterstreifen: acht Streifen strahlenförmig, keiner reicht bis zur Spitze */
  const L = [], RS = range(0, 7, 7).map(k => { const t = -PI / 2 + (k + 0.5) * TAU / 8; return [[0.20, t], [0.40, t], [0.57, t]]; });
  RS.forEach(S => { const pts = []; for (let i = 0; i < S.length - 1; i++) for (let k = 0; k < 6; k++) { const u = k / 6; pts.push(fpt(lerp(S[i][0], S[i + 1][0], u), lerp(S[i][1], S[i + 1][1], u), 0.002)); } const E = S[S.length - 1]; pts.push(fpt(E[0], E[1], 0.002)); L.push(tube(pts, 0.0045, { rs: 4, dens: 40 })); });
  c.add(merge(L), c.m(0x4b5056, { metal: 0.3, rough: 0.55 }), p.inner, 'Lightning diverter strips', { cast: false });
  /* Stoss zwischen Radom und Rumpf: schmale dunkle Fuge */
  const sp = []; for (let k = 0; k <= 96; k++) sp.push(fpt(XRAD - 0.002, -PI / 2 + k * TAU / 96, 0.0008));
  c.add(tube(sp, 0.003, { rs: 4, dens: 40 }), c.m(0x8e949a, { metal: 0.1, rough: 0.7 }), p.inner, 'Radome joint', { cast: false });
})();

/* ---------- Rumpfstruktur ---------- */
c = comp({
  id: 'struktur', name: 'Fuselage structure', short: 'Frames', cat: 'Structure', ata: '53', color: 0x8fa3b5, clip: true, vis: false, anchor: [30.2, 0.9, 0.5],
  text: 'Ring frames give the fuselage its round shape, and longitudinal stringers stiffen the skin against buckling; the model shows every second frame. Floor beams carry the cabin floor with the seat tracks. The pressure cabin ends at a flat bulkhead in the nose and at the aft pressure bulkhead behind the aft cargo compartment. Behind it, unpressurised, lies the aft equipment bay with the air conditioning packs, hydraulic systems 1 and 2 and the engine mounts. A keel beam carries the bending load past the main gear wells.',
  facts: [['Pressure bulkheads', 'forward behind the radome, aft behind the cargo compartment'], ['Aft equipment bay', 'unpressurised, between the engines'], ['Floor', '2.13 m wide, 1.89 m headroom'], ['Seat rails', 'in the floor, 2 per seat block']],
  parts: ['Frames', 'Stringers', 'Floor cross beams', 'Seat rails', 'Forward pressure bulkhead', 'Aft pressure bulkhead', 'Keel beam', 'Engine mount frames']
});
(function () {
  const F = [], S = [], B = [];
  const frame = (xx, d1, ta, tb) => { const K = [[-0.022, 0.012], [0.022, 0.012], [0.022, d1], [-0.022, d1], [-0.022, 0.012]]; return gridGeo([0, 1, 2, 3, 4], range(ta, tb, Math.max(8, Math.round(72 * (tb - ta) / TAU))), (k, t) => fpt(xx + K[k][0], t, -K[k][1])); };
  for (let xx = 0.74; xx < 32.4; xx += 0.508) {
    const bay = xx > MLG_BAY.x0 - 0.3 && xx < MLG_BAY.x1 + 0.3, nb = xx > NLG_BAY.x0 && xx < NLG_BAY.x1, d1 = xx < 2.6 || xx > 28 ? 0.045 : 0.06;
    if (bay) { const tl = tOf(xx, MLG_BAY.yTop, 1); F.push(frame(xx, d1, tl, PI - tl)); }
    else if (nb) { const tl = tOfZ(xx, NLG_BAY.hz + 0.03, false); F.push(frame(xx, d1, tl, 3 * PI / 2 - (tl + PI / 2))); }
    else F.push(frame(xx, d1, -PI / 2, 3 * PI / 2));
    if (xx > 3.6 && xx < 27.1) {
      const w = halfW(xx, FLOOR - 0.1, 0.1); if (w > 0.3) B.push(box(0.045, 0.15, 2 * w, xx, FLOOR - 0.1, 0));
      if ((xx > 8.6 && xx < 15.2) && halfW(xx, CFLOOR - 0.06, 0.1) > 0.3) { B.push(box(0.045, 0.08, 2 * halfW(xx, CFLOOR - 0.06, 0.1), xx, CFLOOR - 0.06, 0)); SIDES.forEach(s => B.push(rod([xx, FLOOR - 0.17, 0.72 * s], [xx, CFLOOR + 0.06, 0.40 * s], 0.016, 5))); }
    }
  }
  for (let k = 0; k < 28; k++) {
    const t = -PI / 2 + TAU * (k + 0.5) / 28, pts = [];
    for (let xx = 0.8; xx <= 32.3; xx += 0.9) pts.push(fpt(xx, t, -0.03));
    S.push(tube(pts, 0.012, { rs: 4, dens: 1.2 }));
  }
  [-1.02, -0.36, 0.36, 1.02].forEach(z => B.push(box(20.2, 0.03, 0.045, 14.9, FLOOR - 0.016, z)));
  B.push(box(6.4, 0.24, 0.26, 18.6, -1.44, 0));
  const m = c.m(0x8fa3b5, { metal: 0.55, rough: 0.45 });
  c.add(merge(F), m, null, 'Frames'); c.add(merge(S), m, null, 'Stringers'); c.add(merge(B), c.m(0x7c90a3, { metal: 0.5, rough: 0.5 }), null, 'Cross beams, seat rails, keel beam');
  /* verstärkte Spanten der Triebwerksaufhängung */
  c.add(merge([26.35, 27.55].map(x => frame(x, 0.13, -PI / 2, 3 * PI / 2))), c.m(0xb98a4a, { metal: 0.5, rough: 0.45 }), null, 'Engine mount frames');
  const mB = c.m(0x9fb1c1, { metal: 0.4, rough: 0.5 }), s1 = sec(XRAD);
  c.add(gridGeo(range(0, 1, 6), TS, (r, t) => { const p = fpt(XRAD, t, -0.015); return [XRAD, lerp(s1.yc, p[1], r), p[2] * r]; }), mB, null, 'Forward pressure bulkhead');
  const xb = 27.2, sb = sec(xb);
  c.add(gridGeo(range(0, 1, 10), TS, (r, t) => { const p = fpt(xb, t, -0.02); return [xb + 0.28 * (1 - r * r), lerp(sb.yc, p[1], r), p[2] * r]; }), mB, null, 'Aft pressure bulkhead');
})();

/* ====================== RUMPF-FLÜGEL-VERKLEIDUNG ====================== */
const BF = { x0: 13.75, x1: 24.2, y0: -1.05 };
function bfSec(x) { const k = sstep(BF.x0, 16.2, x) * (1 - sstep(21.6, BF.x1, x)); return { k, hw: lerp(0.72, 1.385, k), hb: lerp(0.27, 0.725, k), ht: lerp(0.10, 0.46, k), n: lerp(2, 2.7, k) }; }
/* Punkt auf der Verkleidung: t wie am Rumpf (0 links, -PI/2 unten) */
function bfPt(x, t, off) {
  const s = bfSec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? 2 : s.n, h = st >= 0 ? s.ht : s.hb, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  let y = BF.y0 + h * b, z = s.hw * a;
  if (off) { const nz = spow(a, n - 1) / s.hw, ny = spow(b, n - 1) / h, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
  return [x, y, z];
}
const bfT = (x, z) => { const s = bfSec(x); return -Math.acos(Math.pow(clamp(z / s.hw, 0, 1), s.n / 2)); };   // Unterseite links, z > 0
const MDOOR = { z0: 0.36, z1: 1.30 };
c = comp({
  id: 'verkleidung', name: 'Wing-to-body fairing', short: 'Fairing', cat: 'Structure', ata: '53-95', color: 0xdfe2e5, cast: true, recv: true, label: false, anchor: [22.4, -1.5, 1.0],
  text: 'The wing passes under the cabin floor, so the round fuselage gets a large fairing below. It smooths the airflow and carries no loads. Inside are the centre wing box with the centre tank, the main gear wells and hydraulic system 3. The main wheels lie in open wells: there are no main wheel doors, brush seals around the wheels close the gap.',
  facts: [['Material', 'Composite panels'], ['Inside', 'Centre wing box, main gear wells, hydraulic system 3'], ['Load-carrying', 'no, fairing only'], ['Main wheel doors', 'none, brush seals around the wheels']],
  parts: ['Fairing panels', 'Landing lights in the wing root', 'Gear bay']
});
(function () {
  const XM = (MLG_BAY.x0 + MLG_BAY.x1) / 2, SL = 0.17, tA = bfT(XM, MDOOR.z0), tB = bfT(XM, MDOOR.z1);
  const xs = uniq(stepsBy(BF.x0, BF.x1, 0.25).concat([MLG_BAY.x0, MLG_BAY.x1, XM - SL, XM + SL])), ts = uniq(range(-PI / 2, 3 * PI / 2, 80).concat([tA, tB, 0, 0.25, PI, PI - 0.25, PI - tA, PI - tB]));
  const inHole = (x0, x1, t0, t1) => { const xm = (x0 + x1) / 2, tm = (t0 + t1) / 2; return (xm > MLG_BAY.x0 && xm < MLG_BAY.x1 && ((tm > tA && tm < tB) || (tm > PI - tB && tm < PI - tA))) || (xm > XM - SL && xm < XM + SL && ((tm > tB && tm < 0.25) || (tm > PI - 0.25 && tm < PI - tB))); };
  const mP = c.m(NIGHT, paint({ rough: 0.45 }));
  c.add(gridGeo(xs, ts, (xx, t) => bfPt(xx, t), { skip: inHole }), mP, null, 'Fairing panels');
  /* Schacht: dunkle Auskleidung mit Stirnwänden */
  const mD = c.m(0x30363d, { metal: 0.3, rough: 0.7 }), L = [gridGeo([MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05], range(-PI / 2, 3 * PI / 2, 60), (xx, t) => bfPt(xx, t, -0.035))];
  [MLG_BAY.x0 - 0.05, MLG_BAY.x1 + 0.05].forEach(xx => L.push(gridGeo([0, 1], range(-PI / 2, 3 * PI / 2, 60), (r, t) => { const p = bfPt(xx, t, -0.035); return [xx, lerp(-1.1, p[1], r), p[2] * r]; })));
  c.add(merge(L), mD, null, 'Gear bay', { cast: false, recv: false });
  /* Bürstendichtung rund um die Radschächte */
  const B = [], ring = (ts, xs2) => { ts.forEach(t => B.push(tube(stepsBy(MLG_BAY.x0, MLG_BAY.x1, 0.2).map(x => bfPt(x, t, 0.004)), 0.014, { rs: 5 }))); xs2.forEach(x => B.push(tube(range(ts[0], ts[1], 8).map(t => bfPt(x, t, 0.004)), 0.014, { rs: 5 }))); };
  ring([tA, tB], [MLG_BAY.x0, MLG_BAY.x1]); ring([PI - tB, PI - tA], [MLG_BAY.x0, MLG_BAY.x1]);
  c.add(merge(B), c.m(0x1c2126, { metal: 0, rough: 0.95 }), null, 'Brush seals of the gear bay', { cast: false });
})();

/* ====================== TÜREN ====================== */
c = comp({
  id: 'tueren', name: 'Doors', cat: 'Structure', ata: '52', color: 0xb8c4cf, clip: true, cast: true, recv: true, label: false, anchor: [4.6, 0.9, 1.5],
  text: 'Passengers use only one door, at the front left. It is hinged at the bottom, swings out and down, and its inside is the stair: the CRJ900 needs no steps and no jet bridge. Opposite is the smaller service door for catering. Above the wing there are two emergency exits per side; there is no cabin door at the rear, because the aft cargo compartment and the engines are there. The three cargo doors are all on the left: two low under the floor, and the large one at cabin height just ahead of the left engine. A hatch in the cockpit roof is the escape route for the pilots.',
  facts: [['Passenger door', '0.91 × 1.78 m, with airstair'], ['Service door', '0.61 × 1.22 m, right'], ['Emergency exits', '2 per side above the wing, 0.51 × 1.09 m'], ['Aft cargo door', '1.09 × 0.84 m, left'], ['Under-floor cargo doors', '2 × 1.07 × 0.51 m, left'], ['Sill height', '1.73 m front, 2.35 m aft cargo']],
  parts: ['Passenger door with stair', 'Service door', 'Overwing emergency exits', 'Forward and centre cargo doors', 'Aft cargo door', 'Crew escape hatch']
});
const STAIR_ANG = 2.45;                   // Öffnungswinkel der Treppentür (rad)
(function () {
  const mO = c.m(0xffffff, paint({ map: SKIN.tex, side: T.DoubleSide })), mI = c.m(0xd3d8dd, { metal: 0.1, rough: 0.6 }), mA = c.m(0x8d99a5, { metal: 0.7, rough: 0.35 }), mS = c.m(0x9aa2a9, { metal: 0.05, rough: 0.8 });
  /* Türblatt als Ausschnitt der Rumpfhaut: aussen mit Lack, innen Verkleidung und Rand */
  function leaf(x0, x1, y0, y1, side, dI) {
    const us = stepsBy(x0, x1, 0.2), vs = range(0, 1, 10), f = off => (xx, v) => fpt(xx, tOf(xx, lerp(y0, y1, v), side), off);
    const outer = gridGeo(us, vs, f(0.004), { uv: (xx, v) => skinUV(xx, tOf(xx, lerp(y0, y1, v), side)), flip: side < 0 });
    const per = []; us.forEach(xx => per.push([xx, y0])); vs.forEach(v => per.push([x1, lerp(y0, y1, v)])); us.slice().reverse().forEach(xx => per.push([xx, y1])); vs.slice().reverse().forEach(v => per.push([x0, lerp(y0, y1, v)]));
    const rim = gridGeo([0.004, -dI], per.map((_, i) => i), (off, i) => fpt(per[i][0], tOf(per[i][0], per[i][1], side), off));
    return { outer, inner: merge([gridGeo(us, vs, f(-dI), { flip: side > 0 }), rim]) };
  }
  DOORS.forEach(d => d.s.forEach(side => {
    const x0 = d.x - d.w / 2 - 0.006, x1 = d.x + d.w / 2 + 0.006, nm = doorName(d, side), L = leaf(x0, x1, d.y0 - 0.006, d.y1 + 0.006, side, d.n === 1 ? 0.06 : 0.09);
    let grp;
    if (d.n === 1) {
      /* Fluggasttür mit Treppe: Scharnier an der Unterkante, klappt nach aussen unten; die Stufen sitzen auf der Innenseite */
      const h = fpt(d.x, tOf(d.x, d.y0, side), 0.01), p = pivot(c.g, V(x0, h[1], h[2]), V(x1, h[1], h[2]), side); grp = p.inner; ANIM.stairs.push(p);
      const TR = [], SG = [], HR = [];
      const skinIn = y => halfW(d.x, y, 0.07);
      for (let k = 0; k < 6; k++) { const y = d.y0 + 0.17 + k * 0.265, z = skinIn(y); TR.push(rbox(d.w * 0.74, 0.035, 0.24, 0.01, d.x, y, z - 0.10, { rx: 0 })); }
      [-1, 1].forEach(q => { const X = d.x + q * d.w * 0.39; for (let k = 0; k < 7; k++) { const y0 = d.y0 + 0.05 + k * 0.24, y1 = y0 + 0.24; SG.push(rod([X, y0, skinIn(y0) - 0.10], [X, y1, skinIn(y1) - 0.10], 0.022, 6)); }
        HR.push(tube([V(X, d.y0 + 0.10, skinIn(d.y0 + 0.1) - 0.06), V(X, d.y0 + 0.24, skinIn(d.y0 + 0.24) - 0.40), V(X, d.y0 + 0.95, skinIn(d.y0 + 0.95) - 0.42), V(X, d.y1 - 0.14, skinIn(d.y1 - 0.14) - 0.12)], 0.013, { rs: 6, tension: 0.3 })); });
      /* Stufen liegen bei offener Tür waagrecht: im geschlossenen Zustand entsprechend geneigt eingebaut */
      const gT = merge(TR.map((g, k) => { const y = d.y0 + 0.17 + k * 0.265, z = skinIn(y) - 0.10; g.translate(0, -y, -z); g.rotateX(-STAIR_ANG); g.translate(0, y, z); return g; }));
      c.add(gT, c.m(0x4a525b, { metal: 0.3, rough: 0.8 }), grp, 'Airstair steps'); c.add(merge(SG), mA, grp, 'Airstair stringers', { cast: false }); c.add(merge(HR), c.m(0xd8b23a, { metal: 0.4, rough: 0.4 }), grp, 'Airstair handrails', { cast: false });
    } else {
      grp = new T.Group(); c.g.add(grp);
      const zz = halfW(d.x, d.y0 + 0.62, 0.10) * side; c.add(box(0.24, 0.04, 0.03, d.x, d.y0 + 0.62, zz), mA, grp, 'Handle, ' + nm, { cast: false });
      if (d.n === 3) ANIM.doors.push({ g: grp, side, w: d.w });      // Notausstiege über dem Flügel bleiben zu
    }
    c.add(L.outer, mO, grp, nm); c.add(L.inner, mI, grp, nm, { cast: false });
  }));
  CARGO.forEach(d => {
    const h = fpt((d.x0 + d.x1) / 2, tOf((d.x0 + d.x1) / 2, d.y0, 1), 0.006), p = pivot(c.g, V(d.x0, h[1], h[2]), V(d.x1, h[1], h[2]), 1);
    const L = leaf(d.x0 - 0.006, d.x1 + 0.006, d.y0 - 0.006, d.y1 + 0.006, 1, 0.06);
    c.add(L.outer, mO, p.inner, d.nm); c.add(L.inner, mI, p.inner, d.nm, { cast: false });
    p.big = d.y1 > 0; ANIM.cargo.push(p);
  });
  /* Notausstieg der Piloten im Cockpitdach */
  const hx = 3.36, hs = []; [[-0.235, -0.25], [0.235, -0.25], [0.235, 0.25], [-0.235, 0.25], [-0.235, -0.25]].forEach((q, i, a) => { if (i) for (let k = 0; k <= 6; k++) { const x = hx + lerp(a[i - 1][0], q[0], k / 6), z = lerp(a[i - 1][1], q[1], k / 6); hs.push([x, yOfZ(x, z, true) + 0.002, z]); } });
  c.add(tube(hs, 0.004, { rs: 4, dens: 30, tension: 0 }), c.m(0x59636d, { metal: 0.3, rough: 0.6 }), null, 'Crew escape hatch in the roof', { cast: false });
})();
/* ====================== TRAGFLÄCHEN-PROFILE ====================== */
const NACA = f => 5 * (0.2969 * Math.sqrt(f) - 0.1260 * f - 0.3516 * f * f + 0.2843 * f * f * f - 0.1036 * f * f * f * f);
/* Punkt auf einem Profil: D = Flächendefinition, s = Spannweitenstation, f = Sehnenanteil, side +1 oben, -1 unten, 0 Skelettlinie */
function foilPt(D, s, f, side, sc) {
  f = clamp(f, 0, 1);
  const le = D.le(s), c = D.ch(s), t = D.tc(s), tw = D.tw ? D.tw(s) : 0, cam = D.cam || 0;
  const h = c * (cam * 4 * f * (1 - f) + side * NACA(f) * t * (sc || 1));
  const dx = f * c - 0.25 * c, xq = le + 0.25 * c;
  return D.pt(xq + dx * Math.cos(tw) + h * Math.sin(tw), h * Math.cos(tw) - dx * Math.sin(tw), s);
}
const fv = (D, s, f, side, sc) => { const p = foilPt(D, s, f, side, sc); return V(p[0], p[1], p[2]); };
/* geschlossener Flächenabschnitt zwischen den Stationen ss, Sehnenbereich f0..f1 (Zahl oder Funktion der Station), mit Endkappen.
   o.nose: gerundete Nase vor f0, o.inv: Wicklung umkehren (Seitenleitwerk), o.uv(s, f, side) */
function foilGeo(D, ss, f0, f1, o) {
  o = o || {};
  const nF = o.nF || 12, sc = o.sc || 1, F0 = typeof f0 === 'function' ? f0 : () => f0, F1 = typeof f1 === 'function' ? f1 : () => f1;
  const cu = range(0, 1, nF).map(i => 0.5 * (1 - Math.cos(PI * i))), loop = [];
  for (let i = nF; i >= 0; i--) loop.push([cu[i], 1]);
  if (o.nose) loop.push([-1, 0]);
  for (let i = 0; i <= nF; i++) loop.push([cu[i], -1]);
  loop.push(loop[0]);
  const fOf = (s, L) => { const a = F0(s), b = F1(s); return L[0] < 0 ? a - o.nose : a + (b - a) * L[0]; };
  const pt = (s, k) => { const L = loop[k]; return foilPt(D, s, fOf(s, L), L[1], sc); };
  const parts = [gridGeo(ss, loop.map((_, k) => k), pt, { flip: !o.inv, uv: o.uv ? (s, k) => o.uv(s, Math.max(0, fOf(s, loop[k])), loop[k][1]) : null })];
  if (o.caps !== false) [ss[0], ss[ss.length - 1]].forEach((s, e) => {
    const P = loop.map((L, k) => pt(s, k)), C = [0, 0, 0];
    P.forEach(p => { C[0] += p[0] / P.length; C[1] += p[1] / P.length; C[2] += p[2] / P.length; });
    const pos = [C[0], C[1], C[2]], idx = [];
    P.forEach(p => pos.push(p[0], p[1], p[2]));
    for (let i = 1; i < P.length; i++) { if ((e === 1) !== !!o.inv) idx.push(0, i, i + 1); else idx.push(0, i + 1, i); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    parts.push(g);
  });
  return merge(parts);
}

/* ---------- Flügel (Station s = Abstand von der Rumpfmitte, linke Seite) ---------- */
/* CRJ900: Spannweite 24,85 m mit Winglets, Flügelfläche 71,07 m², 26,9° Pfeilung bei 25 % Tiefe; Lage nach EASA-Datenblatt
   (Vorderkante der MAC 17,50 m hinter der Nase, MAC 3,38 m). Innen bis KINK eine fast gerade Hinterkante für Klappen und Fahrwerk */
const SB = 1.36, KINK = 4.72, TIP = 11.62;
const W = {
  le: s => 14.78 + 0.577 * s,
  te: s => s <= KINK ? 20.70 + 0.038 * s : 20.879 + (s - KINK) * 0.280,
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.128 : s <= KINK ? lerp(0.128, 0.112, (s - SB) / (KINK - SB)) : lerp(0.112, 0.100, (s - KINK) / (TIP - KINK)),
  yr: s => -1.235 + 0.040 * s,                               // 2,3° V-Stellung
  tw: s => s <= SB ? 0.045 : lerp(0.045, -0.02, (s - SB) / (TIP - SB)),   // Einstellwinkel an der Wurzel, Schränkung nach aussen
  cam: 0.014,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
/* zwei doppelt geschlitzte Klappen, aussen das Querruder, drei Vorflügel über fast die ganze Spannweite */
const FLAP_S = [[SB + 0.04, 4.70], [4.75, 8.12]], AIL_S = [8.17, 9.98];
const SLAT_S = [[2.05, 4.95], [5.00, 7.95], [8.00, 11.05]];
/* je Flügel zwei Bodenspoiler innen, dann der Flugspoiler und der Spoileron (Multifunktionsspoiler) */
const SPOIL_S = [[1.90, 3.05], [3.32, 4.55], [5.15, 6.05], [6.10, 6.92]];
const SPOIL_NM = ['Inboard ground spoiler', 'Outboard ground spoiler', 'Flight spoiler (multifunction, inboard)', 'Spoileron (multifunction, outboard)'];
const CF = s => s <= KINK ? 0.98 : lerp(0.98, 0.66, (s - KINK) / (8.12 - KINK));   // Klappentiefe in m
const fFlap = s => 1 - CF(s) / W.ch(s), fTab = s => 1 - 0.28 * CF(s) / W.ch(s), fFore = s => 1 - 0.84 * CF(s) / W.ch(s), fAil = 0.74;
const inSlat = s => SLAT_S.some(r => s > r[0] && s < r[1]);
const inFlap = s => FLAP_S.some(r => s > r[0] && s < r[1]);
/* Winglet: u = 0 an der Flügelspitze bis 1 an der Oberkante; Übergang weich gekrümmt, dann fast senkrecht, stark gepfeilt */
const WL = (function () {
  const N = 60, P = [[TIP, W.yr(TIP), 0]], len = 1.44; let y = W.yr(TIP), z = TIP;
  for (let i = 1; i <= N; i++) { const u = (i - 0.5) / N, a = lerp(2.3, 66, sstep(0, 0.42, u)) * D2R, d = len / N; y += Math.sin(a) * d; z += Math.cos(a) * d; P.push([z, y, a]); }
  return u => { const k = clamp(u, 0, 1) * N, i = Math.min(N - 1, Math.floor(k)), f = k - i, a = P[i], b = P[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; };
})();
const SD = {
  le: u => W.le(TIP) + 0.12 * u + 1.22 * Math.pow(u, 1.35), ch: u => lerp(W.ch(TIP), 0.42, Math.pow(u, 0.8)), tc: () => 0.09, cam: 0.008, tw: u => W.tw(TIP) * (1 - u),
  pt: (x, h, u) => { const q = WL(u), a = q[2]; return [x, q[1] + h * Math.cos(a), q[0] - h * Math.sin(a)]; }
};
/* T-Leitwerk: trimmbare Höhenflosse auf der Seitenflosse, leichte negative V-Form; Seitenflosse stark gepfeilt mit kleiner Rückenflosse */
/* Höhe über Grund 7,51 m (APM): Höhenflosse 3,92 m über der Rumpfmitte */
const HTY = 3.92;
const HT = { le: s => 32.35 + 0.66 * s, ch: s => 2.65 - 0.365 * s, tc: () => 0.095, cam: 0, pt: (x, h, s) => [x, HTY - 0.045 * s + h, s] };     // Spannweite 8,54 m
const HTIP = 4.27, HPIV = 34.25;           // Drehachse am hinteren Holm
const VT = {
  base: 0.75, H: 3.13, leL: h => 28.15 + 1.048 * h, te: h => 33.12 + 0.468 * h,
  le: h => VT.leL(h) - 1.7 * Math.pow(1 - clamp((h - 0.45) / 0.75, 0, 1), 2.0),
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.095 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};

/* Seitenleitwerk in ATPLReady-Farben: fast schwarzes Dunkelblau, weisser Ring mit AR-Monogramm, auf beiden Seiten lesbar.
   Die Textur liegt eben in (x, y) über Flosse und Ruder; VTL = Mitte des Rings und Kantenlänge der Textur in m */
const VTL = { xc: 32.15, yc: VT.base + 1.74, span: 1.9 };
const VTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const q = cvs.getContext('2d'); q.fillStyle = LIV.tail; q.fillRect(0, 0, N, N);
  const cx = N / 2, cy = N / 2, R = N * 0.40;                      // Ring 1,8 m Durchmesser
  q.strokeStyle = '#fff'; q.lineWidth = N * 0.024; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  /* Monogramm: A mit steilem rechten Schenkel dicht am R; Einheiten = Versalhöhe */
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]);                    // A
  line([[-0.47, 0.34], [-0.15, 0.34]]);                              // Querstrich
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);                                   // Bein des R
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const vtUV = (s, f, side) => { const x = VT.le(s) + f * VT.ch(s), y = VT.base + s; return [0.5 + side * (x - VTL.xc) / VTL.span, 0.5 + (y - VTL.yc) / VTL.span]; };

/* Flügeloberfläche: Rippen- und Holmlinien, Tankdeckel auf der Unterseite */
const WTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b3b9bf'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 12)) * N;
  x.strokeStyle = 'rgba(70,80,92,.13)'; x.lineWidth = N / 1024 * 1.2;
  [true, false].forEach(up => {
    [0.15, 0.62].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(11.6, up)); x.stroke(); });
    for (let s = SB; s < 11.5; s += 1.0) { x.beginPath(); x.moveTo(U(0.13), Vv(s, up)); x.lineTo(U(0.64), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.3; s < 10.0; s += 0.5) { x.beginPath(); x.ellipse(U(0.38), Vv(s, false), N * 0.035, N * 0.006, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 12];

/* ====================== FLÜGEL ====================== */
c = comp({
  id: 'fluegel', name: 'Wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [19.9, -0.75, 6.6],
  text: 'The wing is a two-spar aluminium box with a supercritical-type transonic aerofoil and about 27° sweep; the box is also the fuel tank. Because the engines hang on the rear fuselage, nothing disturbs the wing: slats and flaps run without a gap. The price is that no engine weight relieves the wing root in bending. The CRJ900 wing stems from the CRJ700: slats were new on that model, the first CRJ100 and CRJ200 had a hard leading edge without slats.',
  facts: [['Wingspan', '24.85 m with winglets'], ['Wing area', '71.07 m²'], ['Sweep', 'approx. 27° (at 25 % chord)'], ['Dihedral', 'approx. 2.3°'], ['Aspect ratio', 'approx. 8.7'], ['MAC', '3.38 m']],
  parts: ['Wing box', 'Fixed leading edge', 'Trailing edge', 'Flap track fairings']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part) {
  const xa = W.le(s) + 0.56 * W.ch(s), xb = W.te(s) + 0.42, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.75)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    secs.push({ x: xx, y1: yl + 0.05 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.175 * sh - 0.015, w: 0.02 + 0.072 * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
const CANOE_S = [3.35, 5.55, 7.45];
(function () {
  const L = [], WB = uniq([0, SB, SB + 0.04, 2.05, 4.70, 4.75, 4.95, 5.00, 7.95, 8.00, 8.12, 8.17, 9.98, 11.05, TIP]);
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = i === 0 ? 0.74 : inFlap(m) ? (s => fFlap(s) + 0.05) : (m > AIL_S[0] && m < AIL_S[1]) ? fAil + 0.012 : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.8), inSlat(m) ? 0.12 : 0, f1, { nF: 16, nose: inSlat(m) ? 0.035 : 0, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

c = comp({
  id: 'sharklet', name: 'Winglets', cat: 'Structure', ata: '57-30', color: 0xdfe4ea, cast: true, recv: true, anchor: [22.9, 0.2, 12.4],
  text: 'The winglets stand almost upright on the wingtips. They weaken the tip vortex and so lower induced drag, as if the wing had more span, but with less bending moment at the root. From serial number 15036 the CRJ900 has larger winglets that increase the span from 23.24 to 24.85 m. The navigation lights (red left, green right) and strobe lights sit at the tip.',
  facts: [['Span with winglets', '24.85 m (earlier aircraft 23.24 m)'], ['Benefit', 'less induced drag'], ['Navigation light', 'red left, green right'], ['Static dischargers', 'on the trailing edge']], parts: ['Winglet', 'Navigation light', 'Static dischargers']
});
c.add(both(foilGeo(SD, range(0, 1, 26), 0, 1, { nF: 14 })), c.m(0xffffff, paint({ rough: 0.4 })), null, 'Winglet');
SIDES.forEach(side => c.add(sph(0.026, W.le(TIP) + 0.16, W.yr(TIP) + 0.012, (TIP + 0.035) * side, 3.2, 0.75, 0.8, 14, 8), c.m(side > 0 ? 0xff3b30 : 0x38e070, { glow: side > 0 ? 0xff2a20 : 0x20d060, gi: 0.9, metal: 0, rough: 0.2 }), null, side > 0 ? 'Red navigation light' : 'Green navigation light', { cast: false }));
c.add(both(merge([].concat([10.2, 10.7, 11.2].map(s => { const p = fv(W, s, 1, 0); return rod(p, p.clone().add(V(0.13, 0, 0)), 0.004, 5); }), [0.55, 0.85].map(u => { const p = foilPt(SD, u, 1, 0), q = V(p[0], p[1], p[2]); return rod(q, q.clone().add(V(0.13, 0, 0)), 0.004, 5); })))), c.m(0x2a2e33, { metal: 0.3, rough: 0.6 }), null, 'Static dischargers', { cast: false });

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [20.4, -0.75, 7.6],
  text: 'The front and rear spars together with the upper and lower skins form the load-carrying wing box. Ribs hold the shape and divide the tank. Below the cabin floor the centre wing box joins both halves; it holds the centre tank. Behind the rear spar the main landing gear is attached.',
  facts: [['Spars', '2 (at approx. 15 % and 62 % chord)'], ['Centre box', 'below the cabin floor, also the centre tank'], ['Gear support beam', 'between rear spar and fuselage']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Centre wing box', 'Gear support beam']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, 11.4, 0.5)));
  [0.15, 0.62].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.15, 0.62, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  P.push(rod(fv(W, 1.45, 0.76, 0), fv(W, 2.6, 0.72, 0), 0.055, 8));
  c.add(both(merge(P)), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorfluegel', name: 'Slats', short: 'Slats', cat: 'Flight controls', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [18.6, -0.9, 7.0],
  text: 'Three slats per wing run forward and down on curved tracks and open a slot. High-energy air flows through it onto the upper surface, so the flow stays attached up to a larger angle of attack. A power drive unit with two electric motors turns a torque shaft, and ball screw actuators push the slats out. They extend with the first flap position; bleed air heats them against ice.',
  facts: [['Number', '3 per wing'], ['Drive', 'power drive unit, two electric motors'], ['Extended', 'from flap position 1'], ['Anti-ice', 'bleed air through piccolo tubes']],
  parts: ['Slats 1 to 3', 'Guide tracks', 'Ball screw actuators', 'Torque shaft']
});
(function () {
  const m = c.m(0xd3d8dc, { metal: 0.9, rough: 0.3, side: T.FrontSide });
  SLAT_S.forEach((r, i) => {
    const g = foilGeo(W, stepsBy(r[0] + 0.012, r[1] - 0.012, 0.7), 0, 0.125, { sc: 1.02, nF: 10 });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], 0.12, 0), side), sideV(fv(W, r[1], 0.12, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Slats ' + (i + 1)); ANIM.slats.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [21.4, -1.3, 6.2],
  text: 'An inboard and an outboard double-slotted flap per wing. They run aft and down on tracks: at first mainly aft for more wing area, then down for more camber and drag. Two electric motors drive them through a common shaft; if one motor fails, the flaps still move at half speed. If the two sides disagree, brakes stop the system so that no asymmetry can build up. If normal AC power is lost, the air-driven generator still supplies the flaps.',
  facts: [['Number', '2 per wing, double-slotted'], ['Positions', '0, 1, 8, 20, 30, 45'], ['Take-off', '8 or 20'], ['Landing', 'normally 45'], ['Drive', 'two electric motors, half speed with one']],
  parts: ['Inboard flap', 'Outboard flap', 'Flap vanes', 'Flap track fairings', 'Torque shaft']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 })), mf = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.7), nm = i ? 'Outboard flap' : 'Inboard flap';
    const g = merge([foilGeo(W, ss, fFlap, s => fFore(s) - 0.004, { sc: 0.96, nF: 7, nose: 0.02 }), foilGeo(W, ss, s => fFore(s) + 0.012, s => fTab(s) + 0.01, { sc: 0.94, nF: 8, nose: 0.012 })]), gt = foilGeo(W, ss, fTab, 1, { sc: 0.96, nF: 6, nose: 0.008 });
    const cs = CANOE_S.filter(q => q > r[0] && q < r[1]), fair = cs.length ? merge(cs.map(q => canoe(q, 1))) : null;
    SIDES.forEach(side => {
      const hl = f => [sideV(fv(W, r[0], f(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], f(r[1]) + 0.02, 0), side)];
      const a = hl(fFlap), p = pivot(c.g, a[0], a[1], side);
      c.add(sideGeo(g, side), m, p.inner, nm); if (fair) c.add(sideGeo(fair, side), mf, p.inner, 'Flap track fairing, moving part');
      const b = hl(fTab), pt = pivot(p.inner, b[0], b[1], side);
      c.add(sideGeo(gt, side), m, pt.inner, nm + ', trailing edge');
      p.cf = CF((r[0] + r[1]) / 2); ANIM.flaps.push(p); ANIM.tabs.push(pt);
    });
  });
})();

c = comp({
  id: 'querruder', name: 'Ailerons', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [21.9, -0.75, 9.2],
  text: 'The control wheels move the ailerons through cables and hydraulic power control units (PCU), two per aileron: left from systems 1 and 3, right from systems 2 and 3. There is no manual reversion: without hydraulics nothing moves, which is why there are three systems. Flutter dampers keep the surface quiet if hydraulic pressure is lost. If one side jams, the pilots pull the ROLL DISC handle, which separates the two wheels, and each flies his own side together with the spoilerons.',
  facts: [['Drive', '2 hydraulic PCUs per aileron'], ['Hydraulics', 'left 1 + 3, right 2 + 3'], ['Controls', 'cables from the control wheel'], ['Jam', 'ROLL DISC handle separates the sides'], ['Help in roll', 'spoilerons, fly-by-wire']],
  parts: ['Left aileron', 'Right aileron', 'Power control units', 'Flutter dampers']
});
(function () {
  const g = foilGeo(W, stepsBy(AIL_S[0], AIL_S[1], 0.7), fAil, 1.0, { sc: 0.97, nF: 9, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fAil + 0.01, 0), side), sideV(fv(W, AIL_S[1], fAil + 0.01, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left aileron' : 'Right aileron'); ANIM.ail.push(p);
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [20.9, -0.75, 5.8],
  text: 'Four panels per wing. The two outer ones are multifunction spoilers: they help the ailerons in roll, act as speed brake in flight and dump lift after landing. They are fly-by-wire, commanded by two spoiler and stabiliser control units (SSCU). The two inner ones are ground spoilers and only extend on the runway. Together they put the weight on the wheels so that the brakes can grip.',
  facts: [['Number', '4 per wing (2 multifunction, 2 ground)'], ['Roll', 'multifunction spoilers, electrically signalled'], ['Speed brake', 'flight spoiler lever, multifunction spoilers'], ['On the ground', 'all panels, with weight on wheels'], ['Control', '2 spoiler and stabiliser control units (SSCU)']],
  parts: SPOIL_NM.slice()
});
const spF1 = s => fFlap(s) + 0.05, spF0 = s => spF1(s) - (s < KINK ? 0.42 / W.ch(s) : 0.155);
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.005]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.02]); loop.push(loop[0]);
  SPOIL_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0], r[1], 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(spF0(s), spF1(s), loop[k][0]), 1); p[1] += loop[k][1]; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], spF0(r[0]), 1), side), sideV(fv(W, r[1], spF0(r[1]), 1), side), side);
      c.add(sideGeo(g, side), m, p.inner, SPOIL_NM[i] + (side > 0 ? ' left' : ' right')); p.n = i + 1; ANIM.spoil.push(p);
    });
  });
})();

/* ====================== T-LEITWERK ====================== */
c = comp({
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [33.9, 3.9, 2.4],
  text: 'The stabiliser sits on top of the fin, clear of the engine jets and of the wing downwash. The whole surface is trimmable: an electric actuator with two motors turns a jackscrew in the fin and tilts it about a hinge at the rear spar. The clacker sounds if it runs for more than 3 seconds. The weak point of every T-tail is the deep stall: at a very large angle of attack the turbulent wake of the wing covers the elevators. That is why the CRJ has a stick pusher.',
  facts: [['Span', '8.54 m'], ['Area', '15.91 m²'], ['Trim range', '+2° to −13°'], ['Drive', 'jackscrew, two electric motors'], ['Design', 'T-tail'], ['Protection', 'stick shaker and stick pusher']],
  parts: ['Stabilizer', 'Trim jackscrew', 'Hinge at the rear spar', 'Bullet fairing']
});
const THS = pivot(c.g, V(HPIV, HTY, -1), V(HPIV, HTY, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 0.16, 1], [0.16, 3.62, 0.72], [3.62, HTIP, 1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], 0.6), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
  c.add(both(foilGeo(HT, stepsBy(0.20, HTIP - 0.05, 0.6), 0, 0.075, { nF: 8, sc: 1.012, caps: false })), c.m(0xd3d8dc, { metal: 0.9, rough: 0.3, side: T.FrontSide }), THS.inner, 'Leading edge, bare metal', { cast: false });
  /* Trimmspindel vorn in der Flosse */
  c.add(merge([rod([33.0, 2.95, 0], [32.92, HTY - 0.02, 0], 0.03, 12), rbox(0.26, 0.24, 0.16, 0.03, 33.01, 2.90, 0)]), c.m(0xc3c9cf, { metal: 0.8, rough: 0.3 }), null, 'Trim jackscrew with electric motors', { cast: false });
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [35.6, 3.75, 2.2],
  text: 'Two elevators control pitch. Each has three hydraulic power control units, one per hydraulic system, so a single system can still move it. The control columns are linked to them by cables through the fin; a feel unit makes the column heavier with stabiliser setting. If one side jams, the PITCH DISC handle separates the two columns and the pilots fly with one elevator.',
  facts: [['Drive', '3 PCUs per elevator, one per hydraulic system'], ['Controls', 'cables from the control column'], ['Jam', 'PITCH DISC handle separates the sides'], ['Stall protection', 'the stick pusher moves the columns forward']], parts: ['Left elevator', 'Right elevator', 'Power control units', 'Flutter dampers']
});
(function () {
  const g = foilGeo(HT, stepsBy(0.18, 3.60, 0.5), 0.71, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(HPIV, HTY, -1), V(HPIV, HTY, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 0.18, 0.72, 0), side), sideV(fv(HT, 3.60, 0.72, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left elevator' : 'Right elevator'); ANIM.elev.push(p); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: NAVYH, cast: true, recv: true, anchor: [30.6, 2.4, 0.2],
  text: 'The fin is short and strong: it carries the whole horizontal tail, so bending and torsion are much higher than on a conventional tail. In return the stabiliser on top acts like an end plate and makes the fin more effective, so it can be smaller. With the engines close to the centreline, the yawing moment after an engine failure is small. The aft equipment bay lies below it, with a ram air inlet at the root for the heat exchangers.',
  facts: [['Height above ground', '7.51 m'], ['Area', '11.09 m²'], ['Load', 'carries the horizontal tail'], ['End-plate effect', 'the stabiliser raises the lift of the fin']], parts: ['Fin', 'Leading edge', 'Dorsal fin with ram air inlet', 'Bullet fairing']
});
/* Flossenwurzel und Rückenflosse enden knapp unter der Rumpfhaut */
const vtClip = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), yl = yOfZ(clamp(x, 0.2, FLEN - 0.05), Math.abs(p.getZ(i)), true) - 0.05; if (y < yl) p.setY(i, yl); } g.computeVertexNormals(); return g; };
(function () {
  const mV = c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 }));
  c.add(vtClip(merge([[0, 0.34, 1], [0.34, 2.80, 0.72], [2.80, VT.H, 1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], 0.2), 0, r[2], { nF: 16, inv: true, uv: vtUV })))), mV, null, 'Fin');
  /* Haube am Kreuzungspunkt von Seiten- und Höhenflosse */
  const B = [], P = [[31.05, 0.012], [31.2, 0.07], [31.45, 0.125], [31.9, 0.185], [32.6, 0.225], [33.6, 0.235], [34.4, 0.20], [35.0, 0.13], [35.45, 0.05], [35.6, 0.01]];
  P.forEach(q => B.push({ x: q[0], y0: HTY - 0.02 - q[1] * 1.25, y1: HTY - 0.02 + q[1] * 1.35, w: q[1] }));
  c.add(loft(B, 2, 24), c.m(NIGHT, paint({ rough: 0.4 })), null, 'Bullet fairing');
  /* Staulufteinlass an der Wurzel der Rückenflosse */
  c.add(rbox(0.26, 0.10, 0.17, 0.04, 27.62, FT(27.62) + 0.045, 0), c.m(0x13235c, paint({ rough: 0.35 })), null, 'Ram air inlet');
  c.add(box(0.01, 0.065, 0.125, 27.488, FT(27.62) + 0.05, 0), c.m(0x101418, { metal: 0.1, rough: 0.9 }), null, 'Ram air inlet', { cast: false });
})();
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [33.9, 2.1, 0.2],
  text: 'Three hydraulic power control units, one per system, move the rudder; the pedals reach them through cables. A rudder limiter reduces the travel with rising speed, from 33° at low speed to only 4° at high speed, because the same deflection would otherwise overload the fin. Two yaw dampers move the rudder on their own against Dutch roll, which is pronounced on a swept wing with a T-tail.',
  facts: [['Deflection', '±33° at low speed, down to ±4° at high speed'], ['Drive', '3 PCUs (systems 1, 2 and 3)'], ['Yaw damper', '2 channels against Dutch roll'], ['Jam', 'breakout mechanism in the pedals']], parts: ['Rudder surface', 'Three power control units', 'Rudder limiter', 'Yaw dampers']
});
(function () {
  const g = foilGeo(VT, stepsBy(0.36, 2.78, 0.2), 0.71, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
  const p = pivot(c.g, fv(VT, 0.36, 0.72, 0), fv(VT, 2.78, 0.72, 0), 1);
  c.add(g, c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })), p.inner); ANIM.rud.push(p);
})();
/* ====================== FAHRWERK ====================== */
/* Reifen als Drehkörper (Achse z, Mitte im Ursprung): R Aussenradius, Wd Breite, rr Felgenradius */
function tyreGeo(R, Wd, rr) {
  /* Querschnitt: Wulst an der Felge, gewölbte Flanke, Schulter und eine leicht ballige Lauffläche mit vier Längsrillen */
  const h = Wd / 2, d = R - rr, P = [], flank = [[0, 0.78], [0.10, 0.93], [0.30, 1.0], [0.55, 0.985], [0.78, 0.90], [0.92, 0.74]];
  const crown = z => R * (1 - 0.014 * Math.pow(z / (0.58 * h), 2)), gw = 0.032 * h, gd = 0.013 * R;
  flank.forEach(q => P.push([rr + q[0] * d, -q[1] * h]));
  P.push([crown(-0.58 * h), -0.58 * h]);
  [-0.36, -0.12, 0.12, 0.36].forEach(k => { const z = k * h; P.push([crown(z - gw), z - gw], [crown(z) - gd, z - gw * 0.55], [crown(z) - gd, z + gw * 0.55], [crown(z + gw), z + gw]); });
  P.push([crown(0.58 * h), 0.58 * h]);
  flank.slice().reverse().forEach(q => P.push([rr + q[0] * d, q[1] * h]));
  return lathe(P, 56, 'z');
}
function wheelGeo(R, Wd, rr) {   // Felge mit Felgenhorn, Tiefbett, Radscheibe und Nabenkappe, Aussenseite +z
  const h = Wd / 2;
  return lathe([[0.001, h * 0.80], [rr * 0.16, h * 0.79], [rr * 0.27, h * 0.70], [rr * 0.30, h * 0.52], [rr * 0.44, h * 0.46], [rr * 0.80, h * 0.46], [rr * 0.86, h * 0.56], [rr * 0.93, h * 0.60], [rr * 0.97, h * 0.84], [rr * 1.05, h * 0.90], [rr * 1.06, h * 0.80], [rr, h * 0.74],
    [rr, -h * 0.74], [rr * 1.06, -h * 0.80], [rr * 1.05, -h * 0.90], [rr * 0.95, -h * 0.84], [rr * 0.90, -h * 0.5], [rr * 0.5, -h * 0.4], [0.001, -h * 0.4]], 40, 'z');
}
/* Zubehör der Felge: Zuganker am Rand, Erleichterungsbohrungen (dunkel) in der Radscheibe, Ventil. o = Aussenseite (+1/-1) */
function wheelBits(rr, Wd, x, y, z, o, nB, nH) {
  const h = Wd / 2, bolts = [], holes = [];
  for (let i = 0; i < nB; i++) { const a = i / nB * TAU; bolts.push(cyl(rr * 0.035, rr * 0.035, 0.012, 'z', x + rr * 0.895 * Math.cos(a), y + rr * 0.895 * Math.sin(a), z + o * (h * 0.585 + 0.004), 6)); }
  for (let i = 0; i < nH; i++) { const a = (i + 0.5) / nH * TAU; holes.push(cyl(rr * 0.115, rr * 0.115, 0.004, 'z', x + rr * 0.62 * Math.cos(a), y + rr * 0.62 * Math.sin(a), z + o * (h * 0.46 + 0.0025), 14)); }
  bolts.push(rod([x + rr * 0.97, y, z + o * h * 0.80], [x + rr * 0.93, y, z + o * (h * 0.80 + 0.035)], 0.005, 5));
  return { bolts, holes };
}
/* Stab-Gitter, das zur Laufzeit zwischen zwei Punkten ausgerichtet wird */
const _yA = V(0, 1, 0), _dA = V();
function stick(mat, r, seg, parent, sub) { const g = new T.CylinderGeometry(r, r, 1, seg || 10); g.translate(0, 0.5, 0); const m = new T.Mesh(g, mat); if (sub) m.userData.sub = sub; parent.add(m); m.castShadow = true; return m; }
function aim(m, A, B) { _dA.copy(B).sub(A); const L = _dA.length(); m.position.copy(A); m.quaternion.setFromUnitVectors(_yA, _dA.multiplyScalar(1 / (L || 1))); m.scale.set(1, L || 1e-4, 1); }
/* Knickstrebe: Kniepunkt aus zwei Stablängen a, b zwischen A und B; fd = Richtung, in die das Knie ausweicht */
function knee(A, B, a, b, fd) {
  const d = B.clone().sub(A), L = Math.min(d.length(), a + b - 1e-6), u = d.clone().normalize();
  const k = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - k * k));
  const n = fd.clone().addScaledVector(u, -fd.dot(u)).normalize();
  return A.clone().addScaledVector(u, k).addScaledVector(n, h);
}
const GEAR = { MP: V(19.60, -1.16, 2.06), MA: V(19.60, gyAt(19.60) + 0.457, 2.035), MR: 90 * D2R, NP: V(2.52, -0.98, 0), NA: V(2.30, gyAt(2.30) + 0.26, 0), NR: -84 * D2R, act: [], brace: null };

c = comp({
  id: 'hauptfahrwerk', name: 'Main landing gear', cat: 'Landing gear', ata: '32-10', color: 0x9aa7b3, cast: true, recv: true, anchor: [19.9, -2.1, 2.8],
  text: 'Two short legs with two wheels each. Because the engines are not under the wing, the gear can be short and light and the aircraft sits low. The legs swing inwards, and the wheels lie flat in the belly. There are no main wheel doors: brush seals around the wheels close the gap, and a leg door covers the strut. System 3 raises and lowers the gear. If it fails, a handle releases the uplocks, the gear falls by gravity, and system 2 pushes the main legs into the lock.',
  facts: [['Track', '4.07 m'], ['Wheelbase', '17.30 m'], ['Tyres', 'H36 × 12.0-18'], ['Actuation', 'hydraulic system 3'], ['Brakes', 'inboard system 3, outboard system 2, with anti-skid'], ['V_LE | V_LO', '220 kt | 220 kt extend, 200 kt retract']],
  parts: ['Shock strut', 'Piston tube', 'Torque link', 'Side brace', 'Actuators', 'Wheels and brakes', 'Leg door', 'Gear bay']
});
(function () {
  const mS = c.m(0xd2d6da, { metal: 0.45, rough: 0.38 }), mC = c.m(0xeef2f5, { metal: 1, rough: 0.1 }), mT = c.m(0x2d2f32, { metal: 0, rough: 0.9, env: 0.45 }), mW = c.m(0xc9ced3, { metal: 0.55, rough: 0.42 }), mB = c.m(0x2c2e31, { metal: 0.55, rough: 0.6 }), mH = c.m(0x2a2d31, { metal: 0.3, rough: 0.5 });
  const P = GEAR.MP, A = GEAR.MA, d = A.clone().sub(P), L = d.length(); d.normalize();
  const at = k => P.clone().addScaledVector(d, k);
  const S = [], C = [], H = [];
  /* Federbein: Kopf mit Lagerachse, Zylinder mit Bund und Stopfbuchse, verchromtes Kolbenrohr, Achsträger */
  S.push(rod(at(-0.11), at(0.14), 0.112, 20), rod(at(0.10), at(0.60), 0.092, 20), rod(at(0.565), at(0.635), 0.104, 20), rod(at(0.30), at(0.335), 0.100, 20));
  S.push(cyl(0.07, 0.07, 0.74, 'x', P.x, P.y, P.z, 16)); [-0.35, 0.35].forEach(dx => S.push(cyl(0.092, 0.092, 0.07, 'x', P.x + dx, P.y, P.z, 16)));
  C.push(rod(at(0.60), at(L - 0.10), 0.062, 18));
  S.push(rod(at(L - 0.17), at(L + 0.035), 0.086, 18), rod(V(A.x, A.y, A.z - 0.125), V(A.x, A.y, A.z + 0.125), 0.078, 18), rod(V(A.x, A.y, A.z - 0.43), V(A.x, A.y, A.z + 0.43), 0.042, 14));
  /* Drehmomentschere vorn: zwei Gabelarme mit Bolzen an Zylinder, Knie und Achsträger */
  const t1 = at(0.50).add(V(-0.125, 0, 0)), t2 = at(L - 0.13).add(V(-0.125, 0, 0)), tk = t1.clone().lerp(t2, 0.5).add(V(-0.21, 0, 0));
  S.push(rod(at(0.50), t1, 0.03, 8), rod(at(L - 0.13), t2, 0.03, 8));
  [-0.05, 0.05].forEach(dz => { const o = V(0, 0, dz); S.push(rod(t1.clone().add(o), tk.clone().add(o), 0.019, 6, 0.014), rod(t2.clone().add(o), tk.clone().add(o), 0.019, 6, 0.014)); });
  [t1, t2, tk].forEach(q => S.push(rod(q.clone().add(V(0, 0, -0.075)), q.clone().add(V(0, 0, 0.075)), 0.017, 8)));
  /* Streben zur Lagerachse, Verriegelungsöse, Bremsleitungen */
  S.push(rod(at(0.42), V(P.x + 0.34, P.y + 0.03, P.z), 0.036, 10), rod(at(0.42), V(P.x - 0.34, P.y + 0.03, P.z), 0.032, 10));
  S.push(rod(at(0.22).add(V(0.10, 0, -0.05)), at(0.22).add(V(0.10, 0, 0.05)), 0.03, 10), rod(at(0.22), at(0.22).add(V(0.10, 0, 0)), 0.035, 8));
  [-1, 1].forEach(k => H.push(tube([at(0.06).add(V(0.12, 0, 0)), at(0.5).add(V(0.125, 0, 0.02 * k)), at(L - 0.2).add(V(0.105, 0, 0.05 * k)), V(A.x + 0.07, A.y + 0.10, A.z + 0.13 * k), V(A.x + 0.10, A.y + 0.04, A.z + 0.175 * k)], 0.008, { rs: 5 })));
  const T1 = [], W1 = [], B1 = [];
  [-0.27, 0.27].forEach(dz => {
    const z = A.z + dz, o = dz > 0 ? 1 : -1;
    const t = tyreGeo(0.457, 0.30, 0.235); t.translate(A.x, A.y, z); T1.push(t);
    const w = wheelGeo(0.457, 0.30, 0.235); if (o < 0) w.scale(1, 1, -1); w.translate(A.x, A.y, z); W1.push(w);
    const wb = wheelBits(0.235, 0.30, A.x, A.y, z, o, 12, 9); W1.push(...wb.bolts); B1.push(...wb.holes);
    /* Bremse auf der Innenseite des Rads: Scheibenpaket im Rad, Trägerplatte mit sechs Kolbengehäusen, Momentenstütze */
    B1.push(cyl(0.205, 0.205, 0.13, 'z', A.x, A.y, z - o * 0.075, 28), cyl(0.165, 0.165, 0.03, 'z', A.x, A.y, z - o * 0.15, 24));
    for (let i = 0; i < 6; i++) { const q = (i + 0.5) / 6 * TAU; B1.push(cyl(0.03, 0.03, 0.05, 'z', A.x + 0.125 * Math.cos(q), A.y + 0.125 * Math.sin(q), z - o * 0.165, 10)); }
    S.push(rod(V(A.x + 0.13, A.y + 0.05, z - o * 0.16), at(L - 0.20).add(V(0.07, 0, 0)), 0.014, 6));
  });
  /* Beinklappe: deckt im eingefahrenen Zustand den Schlitz in Flügel und Verkleidung */
  const nrm = V(0, d.z, -d.y), LD = gridGeo(range(-0.125, 0.125, 6), range(0.02, 0.66, 8), (w, k) => { const q = P.clone().addScaledVector(d, k).addScaledVector(nrm, 0.135 - 1.4 * w * w); return [q.x + w * (1 - 0.3 * k), q.y, q.z]; });
  /* zwei Halter verbinden die Klappe mit dem Bein */
  [0.18, 0.55].forEach(k => S.push(rod(at(k), at(k).addScaledVector(nrm, 0.13), 0.016, 6)));
  const mD = c.m(0xb3b9bf, paint({ side: T.DoubleSide, rough: 0.46 }));
  SIDES.forEach(side => {
    const pv = pivot(c.g, sideV(P, side), sideV(P, side).add(V(1, 0, 0)), side), nm = side > 0 ? ' left' : ' right';
    const add = (list, m, sub) => c.add(sideGeo(merge(list), side), m, pv.inner, sub + nm);
    add(S, mS, 'Shock strut and braces'); add(C, mC, 'Piston tube'); add(H, mH, 'Brake lines'); add(T1, mT, 'Tyres H36 × 12.0-18'); add(W1, mW, 'Rims'); add(B1, mB, 'Brakes');
    c.add(sideGeo(LD, side), mD, pv.inner, 'Leg door' + nm);
    pv.side = side; ANIM.gearM.push(pv);
    /* Einfahrzylinder: Gehäuse fest im Flügel, Kolbenstange am Bein */
    const S1 = sideV(V(19.88, -1.02, 1.30), side), arm = V(0.20, 0, 0);
    const tubeM = stick(mS, 0.05, 12, c.g, 'Retraction actuator' + nm), rodM = stick(mC, 0.028, 10, c.g, 'Retraction actuator' + nm);
    GEAR.act.push({ pv, side, S1, loc: at(0.3).add(arm), tubeM, rodM });
  });
  /* Längen des Einfahrzylinders aus den Endlagen */
  GEAR.act.forEach(a => {
    const p = q => sideV(q, a.side), w = ang => { const v = p(a.loc).sub(a.pv.A); v.applyAxisAngle(V(1, 0, 0), ang * a.side); return v.add(a.pv.A); };
    const d0 = w(0).distanceTo(a.S1), d1 = w(GEAR.MR).distanceTo(a.S1); a.Lt = Math.min(d0, d1) * 0.96; a.Lr = Math.max(Math.max(d0, d1) - a.Lt + 0.06, 0.2); a.w = w;
  });
  /* keine Hauptradklappen: Bürstendichtungen siehe Verkleidung (02) */
})();

c = comp({
  id: 'bugfahrwerk', name: 'Nose landing gear', cat: 'Landing gear', ata: '32-20', color: 0x9aa7b3, cast: true, recv: true, anchor: [2.2, -1.9, 0.5],
  text: 'The nose gear with two small wheels retracts forward into the well under the cockpit, against the airflow; when it is released in an emergency, the airflow therefore helps to push it down and locked. It is steered hydraulically with system 3: up to 80° with the hand wheel (tiller) at the left of the captain, up to 8° with the pedals. If steering fails, the wheels caster freely and the crew steers with the brakes and rudder.',
  facts: [['Tyres', 'H20.5 × 6.75-10'], ['Steering', '±80° tiller, ±8° pedals'], ['Retraction', 'forward, hydraulic system 3'], ['Doors', 'forward doors and one aft door on the leg']],
  parts: ['Shock strut', 'Steering', 'Drag strut', 'Wheels', 'Taxi lights', 'Forward doors', 'Aft doors', 'Gear bay']
});
(function () {
  const mS = c.m(0xd2d6da, { metal: 0.45, rough: 0.38 }), mC = c.m(0xeef2f5, { metal: 1, rough: 0.1 }), mT = c.m(0x2d2f32, { metal: 0, rough: 0.9, env: 0.45 }), mW = c.m(0xc9ced3, { metal: 0.55, rough: 0.42 }), mH = c.m(0x2c2e31, { metal: 0.55, rough: 0.6 });
  const P = GEAR.NP, A = GEAR.NA, d = A.clone().sub(P), L = d.length(); d.normalize();
  const at = k => P.clone().addScaledVector(d, k);
  const pv = pivot(c.g, P, P.clone().add(V(0, 0, 1)), 1); ANIM.gearN = pv;
  const S = [rod(at(-0.09), at(0.12), 0.085, 18), rod(at(0.08), at(0.62), 0.068, 18), rod(at(0.59), at(0.645), 0.078, 18), cyl(0.05, 0.05, 0.5, 'z', P.x, P.y, P.z, 12)];
  SIDES.forEach(s => S.push(cyl(0.068, 0.068, 0.05, 'z', P.x, P.y, 0.235 * s, 14)));
  S.push(rod(at(0.40).add(V(0, 0, -0.08)), at(0.40).add(V(0, 0, 0.08)), 0.085, 18));                                      // Lenkmanschette
  SIDES.forEach(s => S.push(rod(at(0.32).add(V(0.05, 0, 0.1 * s)), at(0.44).add(V(-0.2, 0, 0.12 * s)), 0.026, 8)));          // Lenkzylinder
  S.push(rod(V(A.x, A.y, -0.25), V(A.x, A.y, 0.25), 0.03, 12), rod(V(A.x, A.y, -0.07), V(A.x, A.y, 0.07), 0.052, 14), rod(at(L - 0.13), at(L + 0.02), 0.058, 14));
  const t1 = at(0.62).add(V(0.095, 0, 0)), t2 = at(L - 0.10).add(V(0.095, 0, 0)), tk = t1.clone().lerp(t2, 0.5).add(V(0.15, 0, 0));
  S.push(rod(at(0.62), t1, 0.02, 6), rod(at(L - 0.10), t2, 0.02, 6));
  [-0.035, 0.035].forEach(dz => { const o = V(0, 0, dz); S.push(rod(t1.clone().add(o), tk.clone().add(o), 0.013, 6, 0.010), rod(t2.clone().add(o), tk.clone().add(o), 0.013, 6, 0.010)); });
  [t1, t2, tk].forEach(q => S.push(rod(q.clone().add(V(0, 0, -0.052)), q.clone().add(V(0, 0, 0.052)), 0.012, 8)));
  const lp = at(0.56).add(V(-0.13, 0, 0)); S.push(box(0.05, 0.05, 0.28, lp.x + 0.03, lp.y, 0));
  c.add(merge(S), mS, pv.inner, 'Shock strut, steering and axle');
  c.add(rod(at(0.60), at(L - 0.05), 0.05, 14), mC, pv.inner, 'Piston tube');
  const T1 = [], W1 = [], H1 = [];
  [-0.16, 0.16].forEach(dz => { const o = dz > 0 ? 1 : -1, t = tyreGeo(0.26, 0.17, 0.127); t.translate(A.x, A.y, dz); T1.push(t); const w = wheelGeo(0.26, 0.17, 0.127); if (o < 0) w.scale(1, 1, -1); w.translate(A.x, A.y, dz); W1.push(w); const wb = wheelBits(0.127, 0.17, A.x, A.y, dz, o, 8, 6); W1.push(...wb.bolts); H1.push(...wb.holes); });
  c.add(merge(T1), mT, pv.inner, 'Tyres H20.5 × 6.75-10'); c.add(merge(W1), mW, pv.inner, 'Rims'); c.add(merge(H1), mH, pv.inner, 'Rims', { cast: false });
  const LT = []; [-0.1, 0.1].forEach(z => LT.push(cyl(0.05, 0.04, 0.09, 'x', lp.x - 0.04, lp.y, z, 14)));
  c.add(merge(LT), c.m(0xf3f0e2, { metal: 0.3, rough: 0.2, glow: 0x6a6658, gi: 0.4 }), pv.inner, 'Taxi lights');
  /* Knickstrebe: oben vorn im Schacht, unten am Bein */
  GEAR.brace = { S1: V(1.62, -0.72, 0), loc: at(0.36), a: 0, b: 0, m1: stick(mS, 0.034, 10, c.g, 'Drag strut'), m2: stick(mS, 0.034, 10, c.g, 'Drag strut') };
  const B = GEAR.brace, L0 = B.loc.distanceTo(B.S1); B.a = L0 * 0.5; B.b = L0 * 0.5 + 1e-4;
  /* Schacht */
  const nb = NLG_BAY, mBay = c.m(0x3b4249, { metal: 0.3, rough: 0.7 }), Y1 = -0.72, BW = [];
  const yb = x => FB(x) + 0.03;
  BW.push(gridGeo(stepsBy(nb.x0, nb.x1, 0.25), [-nb.hz, nb.hz], (x, z) => [x, Y1, z]));
  SIDES.forEach(s => BW.push(gridGeo(stepsBy(nb.x0, nb.x1, 0.25), [0, 1], (x, k) => [x, lerp(yb(x), Y1, k), nb.hz * s])));
  [nb.x0, nb.x1].forEach(x => BW.push(gridGeo([-nb.hz, nb.hz], [0, 1], (z, k) => [x, lerp(yb(x), Y1, k), z])));
  c.add(merge(BW), mBay, null, 'Gear bay', { cast: false });
  /* Klappen: vorn schliessen nach dem Fahren, hinten bleiben bei ausgefahrenem Fahrwerk offen */
  const mD = c.m(0xffffff, paint({ map: SKIN.tex, side: T.FrontSide })), mI = c.m(0x8f9a8a, { metal: 0.2, rough: 0.7, side: T.BackSide });
  [[nb.x0 + 0.01, nb.xm - 0.01, ANIM.nDoorsF, 'Forward nose gear door'], [nb.xm + 0.01, nb.x1 - 0.01, ANIM.nDoorsA = [], 'Aft nose gear door']].forEach(q => SIDES.forEach(side => {
    const tz = x => tOfZ(x, nb.hz - 0.01, false), tt = (x, k) => side > 0 ? lerp(-PI / 2, tz(x), k) : lerp(-PI / 2, -PI - tz(x), k);
    const g = gridGeo(stepsBy(q[0], q[1], 0.15), range(0, 1, 6), (x, k) => fpt(x, tt(x, k), 0.005), { uv: (x, k) => { const t = tt(x, k); return skinUV(x, t < -PI / 2 ? t + TAU : t); }, flip: side < 0 });
    const a = fpt(q[0], tt(q[0], 1), 0.005), b = fpt(q[1], tt(q[1], 1), 0.005), p = pivot(c.g, V(a[0], a[1], a[2]), V(b[0], b[1], b[2]), side);
    c.add(g, mD, p.inner, q[3] + (side > 0 ? ' left' : ' right')); c.add(g, mI, p.inner, q[3] + ', inside', { cast: false });
    q[2].push(p);
  }));
})();

/* Fahrwerk in Stellung g (1 = ausgefahren und verriegelt, 0 = eingefahren). Klappen öffnen nur während der Bewegung */
const _xA = V(1, 0, 0), _zA = V(0, 0, 1);
function poseGear(g) {
  const r = sstep(0.15, 0.85, g), door = sstep(0, 0.15, g) * (1 - sstep(0.85, 1, g)), ang = 1 - r;
  ANIM.gearM.forEach(p => setPivot(p, GEAR.MR * ang * p.side));
  if (ANIM.gearN) setPivot(ANIM.gearN, GEAR.NR * ang);
  ANIM.mDoors.forEach(p => setPivot(p, 88 * D2R * door * p.side));
  ANIM.nDoorsF.forEach(p => setPivot(p, -88 * D2R * door * p.side));
  (ANIM.nDoorsA || []).forEach(p => setPivot(p, -84 * D2R * sstep(0.1, 0.45, g) * p.side));
  GEAR.act.forEach(a => {
    const S2 = a.w(GEAR.MR * ang), dir = S2.clone().sub(a.S1).normalize();
    aim(a.tubeM, a.S1, a.S1.clone().addScaledVector(dir, a.Lt)); aim(a.rodM, S2, S2.clone().addScaledVector(dir, -a.Lr));
  });
  const B = GEAR.brace;
  if (B) { const S2 = B.loc.clone().sub(GEAR.NP).applyAxisAngle(_zA, GEAR.NR * ang).add(GEAR.NP), K = knee(B.S1, S2, B.a, B.b, V(-0.3, -1, 0)); aim(B.m1, B.S1, K); aim(B.m2, K, S2); }
}
/* ====================== TRIEBWERKE: GENERAL ELECTRIC CF34-8C5 (eigenes Schnittmodell) ======================
   Lokale Achsen: x nach hinten ab der Einlauflippe, y oben, z seitlich; Triebwerksmitte (XE, YE, ±ZE) am Heckrumpf.
   Bauform: Zweiwellen-Mantelstrom, Nebenstromverhältnis ca. 5 : 1, 1 Fan-Stufe (N1), 10-stufiger Hochdruckverdichter (N2),
   Ringbrennkammer, 2-stufige Hochdruck- und 4-stufige Niederdruckturbine, getrennte Düsen,
   Schubumkehrer mit verschiebbarer Haube und Umlenkgittern (Cascades) nur im Fan-Strom. */
const XE = 25.35, YE = 0.70, ZE = 2.40;
const EN = { R: 0.76, L: 3.52, FN: 2.52, RV: 1.62 };        // grösster Radius, Gesamtlänge, Ende der Fan-Düse, Beginn der Schiebehaube
/* Gondelprofil aussen und Fan-Kanal innen (Radius über x), Kernverkleidung und Düsenkegel */
const enOut = pchip([[0, 0.565], [0.04, 0.615], [0.15, 0.67], [0.45, 0.735], [0.9, 0.76], [1.5, 0.755], [2.0, 0.705], [2.52, 0.615]]);
const enIn = pchip([[0, 0.565], [0.05, 0.530], [0.25, 0.520], [0.55, 0.570], [0.8, 0.592], [1.3, 0.598], [1.8, 0.63], [2.2, 0.622], [2.52, 0.598]]);
const enCore = pchip([[1.0, 0.315], [1.3, 0.37], [1.8, 0.44], [2.3, 0.445], [2.75, 0.385], [3.2, 0.315]]);
/* kurzer, stumpfer Düsenkegel */
const enPlug = pchip([[2.72, 0.20], [2.95, 0.205], [3.18, 0.165], [3.36, 0.105], [3.47, 0.055], [3.52, 0.02]]);
function buildCF34(no) {
  const root = new T.Group(), comps = [], byId = {}, SPIN = [];
  const mk = (id, name, spool, inner) => { const c = { id, name, spool: spool || 0, g: new T.Group(), stat: new T.Group(), rot: new T.Group(), inner: !!inner }; c.g.add(c.stat, c.rot); root.add(c.g); comps.push(c); byId[id] = c; return c; };
  const add = (c, geo, m, rot) => { const me = new T.Mesh(geo, m); (rot ? c.rot : c.stat).add(me); return me; };
  const shell = (f, x0, x1, n, seg) => lathe(range(x0, x1, n).map(x => [f(x), x]), seg || 48, 'x');
  const disc = (x, r0, r1, w) => lathe([[r0, x - w / 2], [r1, x - w / 2], [r1, x + w / 2], [r0, x + w / 2]], 32, 'x');
  /* Schaufelkranz: n Schaufeln von r0 bis r1 in Station x, Sehne ch, Anstellung st */
  function blades(x, r0, r1, n, ch, st, th) {
    const L = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, g = new T.BoxGeometry(ch, r1 - r0, th || 0.006); g.translate(0, (r0 + r1) / 2, 0); g.applyMatrix4(new T.Matrix4().makeRotationY(st)); g.rotateX(a); g.translate(x, 0, 0); L.push(g); }
    return merge(L);
  }
  /* Fan-Schaufel mit breiter Sehne: innen flach, aussen stark verdreht und nach hinten gepfeilt */
  function fanBlades(n) {
    const L = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU;
      L.push(gridGeo(range(0, 1, 9), range(0, 1, 7), (r, f) => {
        const R = lerp(0.19, 0.583, r), ch = lerp(0.15, 0.20, r), st = lerp(0.35, 1.05, r), k = f - 0.5, b = 0.018 * Math.sin(PI * f);
        const x = 0.80 + 0.03 * r * r + k * ch * Math.cos(st) + b * Math.sin(st), t = k * ch * Math.sin(st) - b * Math.cos(st), q = a + t / R;
        return [x, R * Math.cos(q), R * Math.sin(q)];
      }));
    }
    return merge(L);
  }
  const mPaint = mat(0xf2f4f6, paint({ rough: 0.35, side: T.DoubleSide })), mLip = mat(0xd9dde1, { metal: 1, rough: 0.16 }), mDuct = mat(0x8a929a, { metal: 0.4, rough: 0.55, side: T.DoubleSide });
  const inlet = mk('inlet', 'Air intake');
  add(inlet, shell(enOut, 0.10, 0.62, 12), mPaint); add(inlet, shell(enIn, 0.10, 0.72, 14), mDuct);
  add(inlet, lathe(range(0.10, 0, 8).map(x => [enIn(x), x]).concat(range(0, 0.10, 8).slice(1).map(x => [enOut(x), x])), 48, 'x'), mLip);
  /* feste Fan-Haube */
  const cowl = mk('fancowl', 'Fan cowl');
  add(cowl, shell(enOut, 0.62, EN.RV, 16), mPaint); add(cowl, shell(enIn, 0.72, EN.RV, 14), mDuct);
  [0.62, EN.RV - 0.005].forEach(x => add(cowl, lathe([[enOut(x) + 0.001, x - 0.004], [enOut(x) + 0.003, x], [enOut(x) + 0.001, x + 0.004]], 48, 'x'), mat(0x7c858d, { metal: 0.6, rough: 0.4 })));
  /* Schubumkehrer: Haube fährt 0,45 m nach hinten, Sperrklappen schliessen den Fan-Kanal, die Gitter lenken nach vorn */
  const rev = mk('reverser', 'Thrust reverser (translating cowl and cascades)');
  const sleeve = new T.Group(); rev.stat.add(sleeve);
  [[enOut, mPaint], [x => lerp(enIn(x), enOut(x) - 0.012, x > 2.45 ? (x - 2.45) / 0.07 * 0.6 : 0), mDuct]].forEach(q => sleeve.add(new T.Mesh(shell(q[0], EN.RV + 0.005, EN.FN, 18), q[1])));
  const CA = [];
  range(EN.RV + 0.02, EN.RV + 0.42, 8).forEach(x => CA.push(lathe([[enOut(x) - 0.085, x + 0.02], [enOut(x) - 0.035, x - 0.018]], 48, 'x')));
  for (let i = 0; i < 20; i++) { const a = (i + 0.5) / 20 * TAU, g = box(0.42, 0.04, 0.012, EN.RV + 0.22, 0.645, 0); g.rotateX(a); CA.push(g); }
  add(rev, merge(CA), mat(0x4a5259, { metal: 0.75, rough: 0.4, side: T.DoubleSide }));
  const DR = [];
  for (let i = 0; i < 10; i++) {
    const h = new T.Group(); h.rotation.x = (i + 0.5) / 10 * TAU; sleeve.add(h);
    const p = new T.Group(); p.position.set(1.78, 0.612, 0); h.add(p);
    p.add(new T.Mesh(box(0.20, 0.010, 0.33, 0.10, 0, 0), mat(0xaab1b8, { metal: 0.6, rough: 0.4 }))); DR.push(p);
  }
  const mFan = mat(0x6a737c, { metal: 0.9, rough: 0.28, side: T.DoubleSide }), mLP = mat(0x4f9fd0, { metal: 0.6, rough: 0.35 }), mHP = mat(0x2fb3a8, { metal: 0.6, rough: 0.35 }), mHot = mat(0xd9643a, { metal: 0.6, rough: 0.4 }), mLPT = mat(0xd39a3a, { metal: 0.6, rough: 0.4 });
  const fan = mk('fan', 'Fan and spinner', 1, false);
  add(fan, lathe([[0.001, 0.46], [0.05, 0.49], [0.10, 0.55], [0.15, 0.64], [0.185, 0.74], [0.195, 0.90]], 28, 'x'), mat(0x2c3238, { metal: 0.6, rough: 0.35 }), true);
  { const pts = range(0, 1, 30).map(f => { const r = lerp(0.02, 0.17, f), x = pchip([[0.001, 0.46], [0.05, 0.49], [0.10, 0.55], [0.15, 0.64], [0.185, 0.74]])(r) - 0.004, a = f * 5; return V(x, r * Math.cos(a), r * Math.sin(a)); });
    add(fan, tube(pts, 0.006, 5), mat(0xf4f4f0, { metal: 0, rough: 0.6 }), true); }
  add(fan, merge([fanBlades(28), disc(0.80, 0.06, 0.19, 0.14)]), mFan, true);
  /* Leitschaufeln hinter dem Fan */
  const ogv = mk('ogv', 'Outlet guide vanes', 0, false);
  add(ogv, blades(1.16, 0.34, 0.598, 40, 0.10, 0.12, 0.007), mat(0x9aa3ac, { metal: 0.6, rough: 0.4 }));
  const casing = mk('casing', 'Core cowl and case', 0, false);
  add(casing, shell(enCore, 1.02, 3.2, 24), mat(0xaab1b8, { metal: 0.75, rough: 0.35, side: T.DoubleSide }));
  const hpc = mk('hpc', 'High-pressure compressor (10 stages)', 2, true);
  const H1 = []; for (let i = 0; i < 10; i++) { const x = 1.22 + i * 0.066, r1 = 0.285 - i * 0.0085, r0 = lerp(0.155, 0.185, i / 9); H1.push(blades(x, r0, r1, 32 + i * 4, 0.034, 0.65, 0.004), disc(x, 0.10, r0, 0.028)); }
  H1.push(shell(x => lerp(0.15, 0.18, (x - 1.2) / 0.63), 1.2, 1.83, 6)); add(hpc, merge(H1), mHP, true);
  const comb = mk('comb', 'Annular combustor', 0, true);
  const flame = new T.Mesh(lathe([[0.215, 1.92], [0.235, 1.98], [0.235, 2.10], [0.225, 2.17], [0.265, 2.17], [0.30, 2.10], [0.30, 1.98], [0.265, 1.92], [0.215, 1.92]], 40, 'x'), mHot); comb.stat.add(flame);
  { const N = []; for (let i = 0; i < 18; i++) { const g = rod(V(1.90, 0.345, 0), V(1.94, 0.25, 0), 0.007, 6); g.rotateX(i / 18 * TAU); N.push(g); } N.push(new T.TorusGeometry(0.35, 0.009, 6, 48).rotateY(PI / 2).translate(1.90, 0, 0)); add(comb, merge(N), mat(0xd8b04a, { metal: 0.8, rough: 0.3 })); }
  const hpt = mk('hpt', 'High-pressure turbine (2 stages)', 2, true);
  add(hpt, merge([2.23, 2.33].map(x => merge([blades(x, 0.215, 0.292, 58, 0.04, -0.6, 0.007), disc(x, 0.09, 0.215, 0.05)]))), mHot, true);
  const lpt = mk('lpt', 'Low-pressure turbine (4 stages)', 1, true);
  const T3 = []; [2.44, 2.53, 2.62, 2.71].forEach((x, i) => T3.push(blades(x, 0.22, 0.315 + i * 0.012, 66 + i * 6, 0.045, -0.55, 0.006), disc(x, 0.07, 0.22, 0.035)));
  add(lpt, merge(T3), mLPT, true);
  const shafts = mk('shafts', 'Shafts N1 and N2', 0, true);
  add(shafts, cyl(0.04, 0.04, 1.95, 'x', 1.75, 0, 0, 14), mat(0x4c8fd9, { metal: 0.7, rough: 0.3 }));
  add(shafts, cyl(0.085, 0.085, 1.15, 'x', 1.78, 0, 0, 16, true), mat(0xe27b3b, { metal: 0.7, rough: 0.3, side: T.DoubleSide }));
  const mixer = mk('mixer', 'Core nozzle and exhaust cone', 0, false);
  add(mixer, merge([shell(enPlug, 2.74, 3.52, 20), sph(0.02, 3.52, 0, 0, 0.5, 1, 1, 12, 8)]), mat(0x7c746a, { metal: 0.85, rough: 0.45 }));
  add(mixer, shell(x => enCore(x) - 0.018, 2.75, 3.2, 8), mat(0x4e4740, { metal: 0.8, rough: 0.5, side: T.DoubleSide }));
  /* Anbaugeräte unten am Kerntriebwerk */
  const agb = mk('agb', 'Accessories: gearbox, integrated drive generator, hydraulic pump, fuel unit, starter, oil tank', 0, true);
  add(agb, merge([rbox(0.56, 0.09, 0.26, 0.03, 1.62, -0.33, 0), cyl(0.075, 0.075, 0.24, 'x', 1.42, -0.355, 0.11, 18), cyl(0.055, 0.055, 0.20, 'x', 1.80, -0.36, -0.10, 16), cyl(0.05, 0.05, 0.16, 'x', 1.80, -0.36, 0.09, 14), rbox(0.18, 0.09, 0.12, 0.02, 1.44, -0.36, -0.09), sph(0.06, 1.62, -0.30, 0.20, 1.6, 1, 1)]), mat(0xd9a54a, { metal: 0.5, rough: 0.45 }));
  function setReverser(k) { sleeve.position.x = 0.45 * k; DR.forEach(p => { p.rotation.z = -1.32 * sstep(0.25, 1, k); }); }
  return { root, comps, byId, SPIN, setReverser, getFlame: () => flame, no };
}

comp({
  id: 'gondel', name: 'Engine nacelles', short: 'Nacelle', cat: 'Engines', ata: '71', color: 0xc8cfd6, anchor: [XE + 0.6, YE + 0.9, ZE + 0.4], engine: true,
  text: 'The nacelles sit high on the rear fuselage. That keeps them away from stones and slush, lets the aircraft sit low on short gear legs, and gives little yaw if one engine fails. The inlet lip is heated with bleed air. For reverse thrust the rear part of the cowl slides aft, blocker doors close the fan duct, and the cascades turn only the fan air forward; the hot core jet still flows aft. The left reverser uses hydraulic system 1, the right one system 2.',
  facts: [['Position', 'rear fuselage, on horizontal pylons'], ['Intake', 'lip anti-iced with bleed air'], ['Thrust reverser', 'translating cowl with cascades, fan air only'], ['Hydraulics', 'left system 1, right system 2']],
  parts: ['Air intake', 'Fan cowl', 'Thrust reverser']
});
comp({
  id: 'triebwerk', name: 'General Electric CF34-8C5 engine', short: 'CF34', cat: 'Engines', ata: '72', color: 0x9fb4c8, anchor: [XE + 3.0, YE + 0.25, ZE + 0.4], engine: true,
  text: 'Two CF34-8C5 high-bypass turbofans. The low-pressure spool (N1) carries the single fan and is driven by four turbine stages; the high-pressure spool (N2) carries ten compressor stages and two turbine stages. Most of the air bypasses the core, about 5 parts to 1, which makes the engine quiet and economical. FADEC computers control the thrust. If one engine fails on take-off, automatic power reserve (APR) raises the other one to its maximum thrust.',
  facts: [['Maximum thrust', '64.5 kN (14,510 lbf) with APR'], ['Fan diameter', '1.17 m'], ['Bypass ratio', 'approx. 5:1'], ['Stages', '1 fan, 10 HP compressor | 2 HP, 4 LP turbine'], ['Combustor', 'annular'], ['Control', 'FADEC, two channels, N1 is the thrust setting']],
  parts: ['Fan', 'Outlet guide vanes', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Shafts', 'Core nozzle and exhaust cone']
});
comp({
  id: 'anbau', name: 'Engine accessories', short: 'Accessories', cat: 'Engines', ata: '73–80', color: 0xd9a54a, label: false, anchor: [XE + 1.6, YE - 0.45, ZE + 0.2], engine: true,
  text: 'The N2 spool drives a gearbox below the core. On it sit the integrated drive generator (IDG), which turns at a constant 12,000 rpm whatever the engine speed, the hydraulic pump, the fuel pump and metering unit, the oil pumps and the air turbine starter. The starter runs on bleed air from the APU, the other engine or a ground cart.',
  facts: [['Generator', 'IDG, 40 kVA, 115 V, 400 Hz'], ['Hydraulic pump', 'left engine system 1, right engine system 2'], ['Fuel', 'pump and metering unit, controlled by FADEC'], ['Starting', 'air turbine starter']],
  parts: ['Gearbox', 'Integrated drive generator', 'Hydraulic pump', 'Fuel metering unit', 'Starter', 'Oil tank']
});
c = comp({
  id: 'pylone', name: 'Engine pylons', short: 'Pylon', cat: 'Engines', ata: '54', color: 0xc3cad1, label: false, cast: true, recv: true, anchor: [XE + 1.9, YE + 0.2, 1.55], engine: true,
  text: 'A short horizontal pylon connects each nacelle to strong frames in the rear fuselage. Fuel, bleed air, hydraulics and cables cross through it. In a fire the crew pushes the fire switch, and shut-off valves close all these lines at once.',
  facts: [['Design', 'short horizontal strut to two strong frames'], ['Lines', 'fuel, bleed air, hydraulics, electrics'], ['Fire', 'shut-off valves outside the nacelle']],
  parts: ['Pylon', 'Mount beams', 'Firewall']
});
(function () {
  /* waagrechtes Profil vom Rumpf bis in die Gondel */
  const PY = { le: s => 25.75 + 0.22 * (s - 0.8), ch: s => 3.05 - 0.25 * (s - 0.8), tc: () => 0.10, cam: 0, pt: (x, h, s) => [x, 0.60 + h + 0.03 * (s - 0.8), s] };
  c.add(both(foilGeo(PY, [0.70, 1.0, 1.3, 1.6, 1.85, 2.02], 0, 1, { nF: 18 })), c.m(0xffffff, paint({ rough: 0.4 })), null, 'Pylon');
  c.add(both(merge([26.35, 27.55].map(x => box(0.09, 0.16, 1.2, x, 0.62, 1.45)))), c.m(0x8a939b, { metal: 0.7, rough: 0.4 }), null, 'Mount beams', { cast: false });
})();
const MAPE = { inlet: 'gondel', fancowl: 'gondel', reverser: 'gondel', agb: 'anbau' };
const ENG = [];
SIDES.forEach(side => {
  const E = buildCF34(side > 0 ? 1 : 2); E.side = side; ENG.push(E);
  const hold = {};
  ['gondel', 'triebwerk', 'anbau', 'pylone'].forEach(id => { const h = new T.Group(); h.position.set(XE, YE, ZE * side); byId[id].g.add(h); hold[id] = h; });
  E.comps.forEach(ec => {
    const id = MAPE[ec.id] || 'triebwerk';
    hold[id].add(ec.g);
    const nm = ec.name + ' · Engine ' + E.no + (side > 0 ? ' (left)' : ' (right)'), sh = id === 'gondel';
    ec.g.traverse(o => { if (o.isMesh) { o.userData.sub = nm; o.castShadow = sh; o.receiveShadow = sh; } });
  });
});
/* ====================== COCKPIT DES CRJ900: SECHS BILDSCHIRME (COLLINS PRO LINE 4), STEUERHÖRNER ======================
   Instrumentenbrett, Überkopfpaneel und Sockel sind Canvas-Texturen (gezeichnet in mm, Ursprung oben links);
   die Bildschirme werden je nach Zustand neu gezeichnet. Augpunkt des Kapitäns lokal ca. (2.92, 0.90, 0.51), im Flugzeug um (CKX, CKY) verschoben. */
const FONT_P = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
const GRN = '#3ce46c', CYN = '#33d3ff', AMB = '#ff9d1e', MAG = '#ff55ee', WHT = '#f1f3f5', YEL = '#ffdf1f', RED = '#ff3a33';
const CKPAN = '#5b6067', CKPAN2 = '#4c5157';                 // graues Paneel
/* Das Cockpit ist lokal gebaut und als Ganzes an die Lage der Scheiben gesetzt */
const CKX = -0.14, CKY = -0.28, CFL = FLOOR - CKY, CKR = 3.84;
const hW = (x, y, i) => halfW(x + CKX, y + CKY, i), yZ = (x, z) => yOfZ(x + CKX, z, true) - CKY;
c = comp({
  id: 'cockpit', name: 'Cockpit', cat: 'Cabin and cargo', ata: '31', color: 0x5b6b7c, clip: true, cast: true, recv: true, anchor: [2.35, 0.5, 0.8],
  text: 'A glass cockpit with six screens (Collins Pro Line 4). Outside in front of each pilot is the primary flight display (PFD), next to it the multifunction display (MFD) with route, radar or checklists. The two screens in the middle belong to the EICAS: on the left engine data, gear, flaps and the warning messages, on the right status and system diagrams. Pilots fly with control wheels and columns that are linked to the hydraulic control units by cables. On the glareshield sits the flight control panel for autopilot and flight director. The overhead panel follows the dark cockpit idea: no light means normal.',
  facts: [['Crew', '2 pilots'], ['Displays', '6 screens: 2 PFD, 2 MFD, 2 EICAS'], ['Avionics', 'Collins Pro Line 4'], ['Controls', 'control wheels, cables to hydraulic PCUs'], ['Navigation', '2 flight management systems (FMS) with CDUs'], ['Stall warning', 'stick shaker, then stick pusher']],
  parts: ['Primary flight displays', 'Multifunction displays', 'EICAS displays', 'Flight control panel', 'Thrust levers', 'Flap and spoiler levers', 'Stabiliser trim switches', 'FMS control units', 'Control columns', 'Overhead panel', 'Pilot seats']
});
const CKM = {
  S: c.m(0x5f656c, { metal: 0.1, rough: 0.7 }), SD: c.m(0x474c52, { metal: 0.1, rough: 0.75 }), G: c.m(0x1e2124, { metal: 0.05, rough: 0.88 }),
  MET: c.m(0xc3c9cf, { metal: 0.9, rough: 0.28 }), BLK: c.m(0x16191c, { metal: 0.15, rough: 0.5 }), GRIP: c.m(0x2a2e33, { metal: 0.1, rough: 0.55 }),
  WH: c.m(0xdfe3e6, { metal: 0.05, rough: 0.5 }), CRM: c.m(0xc9c1a8, { metal: 0.05, rough: 0.6 })
};
const COCKPIT = { thr: [], rev: [], sb: null, flap: null, yoke: [], col: [], ped: [], gear: null };
/* Zeichenfläche als Textur */
function ckCanvas(wmm, hmm, k) { const cv = document.createElement('canvas'); cv.width = Math.round(wmm * k); cv.height = Math.round(hmm * k); const x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return { cv, x, t, w: wmm, h: hmm, k }; }
const ptxt = (x, s, X, Y, sz, col, al, w, f) => { x.font = (w || 600) + ' ' + sz + 'px ' + (f || FONT_P); x.fillStyle = col || '#e6e8e3'; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.fillText(s, X, Y); };
const pline = (x, pts, col, w, close) => { x.strokeStyle = col; x.lineWidth = w || 1; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); if (close) x.closePath(); x.stroke(); };
const pbox = (x, X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
/* Bildschirmrahmen; f zeichnet in einem Feld von 200 × 230 mm */
function screen(x, X, Y, f) {
  pbox(x, X - 9, Y - 9, 218, 248, '#26292d'); x.strokeStyle = '#7b8188'; x.lineWidth = 1; x.strokeRect(X - 9, Y - 9, 218, 248);
  x.save(); x.beginPath(); x.rect(X, Y, 200, 230); x.clip(); x.translate(X, Y); pbox(x, 0, 0, 200, 230, '#030506'); f(x); x.restore();
}
/* Band mit Skala (Fahrt oder Höhe) */
function tape(x, X, w, v, pxu, step, lab, right) {
  x.save(); x.beginPath(); x.rect(X, 24, w, 112); x.clip(); pbox(x, X, 24, w, 112, '#2a2f35');
  const n0 = Math.floor((v - 56 / pxu) / step), n1 = Math.ceil((v + 56 / pxu) / step);
  for (let n = Math.max(0, n0); n <= n1; n++) { const y = 80 - (n * step - v) * pxu; pline(x, right ? [[X, y], [X + 5, y]] : [[X + w - 5, y], [X + w, y]], WHT, 0.8); const l = lab(n * step); if (l) ptxt(x, l, right ? X + 7 : X + w - 7, y, 8, WHT, right ? 'left' : 'right', 500); }
  x.restore();
}
/* Hauptfluganzeige: Fluglage, Fahrt, Höhe, Steigrate, unten der Kurskreisel */
function drawPFD(x, s) {
  const cx = 92, cy = 80, r = 56;
  x.save(); x.beginPath(); x.rect(cx - 50, 24, 100, 112); x.clip(); x.translate(cx, cy); x.rotate(-s.roll * D2R);
  const k = 2.0, py = s.pitch * k; pbox(x, -120, -200 + py, 240, 200, '#1f7fd6'); pbox(x, -120, py, 240, 200, '#7a4a1f'); pline(x, [[-120, py], [120, py]], WHT, 1);
  for (let p = -30; p <= 30; p += 5) if (p) { const y = py - p * k, w = p % 10 ? 7 : 15; pline(x, [[-w, y], [w, y]], WHT, 0.8); if (p % 10 === 0) ptxt(x, String(Math.abs(p)), w + 7, y, 7, WHT); }
  pline(x, [[0, -r + 4], [-4, -r + 11], [4, -r + 11]], WHT, 1, true); x.restore();
  [-45, -30, -20, -10, 0, 10, 20, 30, 45].forEach(a => { const q = (a - 90) * D2R; pline(x, [[cx + (r - 3) * Math.cos(q), cy + (r - 3) * Math.sin(q)], [cx + (r + 1) * Math.cos(q), cy + (r + 1) * Math.sin(q)]], WHT, 0.8); });
  x.fillStyle = '#050505'; x.strokeStyle = WHT; x.lineWidth = 0.8; [[1], [-1]].forEach(q => { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 34 * q[0], cy + 13); x.lineTo(cx + 22 * q[0], cy + 13); x.closePath(); x.fill(); x.stroke(); });
  if (s.fd) { x.strokeStyle = MAG; x.lineWidth = 1.6; x.beginPath(); x.moveTo(cx - 36, cy + 12 - s.fdp); x.lineTo(cx, cy - 1 - s.fdp); x.lineTo(cx + 36, cy + 12 - s.fdp); x.stroke(); }
  if (s.stall) ptxt(x, 'STALL', cx, 42, 13, RED, 'center', 700);
  tape(x, 2, 36, Math.max(40, s.ias), 0.9, 10, v => v % 20 ? '' : String(v));
  if (s.vfe) { const y = 80 - (s.vfe - Math.max(40, s.ias)) * 0.9; if (y > 24) { x.fillStyle = RED; for (let yy = Math.min(136, y); yy > 24; yy -= 7) x.fillRect(35, yy - 4, 3, 4); } }
  pbox(x, 4, 72, 28, 16, '#000'); x.strokeStyle = WHT; x.strokeRect(4, 72, 28, 16); ptxt(x, String(Math.max(40, Math.round(s.ias))), 18, 80.5, 11, WHT, 'center', 600);
  ptxt(x, s.mach > 0.4 ? 'M ' + s.mach.toFixed(2).slice(1) : '', 18, 144, 9, WHT);
  tape(x, 146, 36, s.alt, 0.11, 100, v => v % 200 ? '' : String(v), true);
  pbox(x, 148, 72, 36, 16, '#000'); x.strokeStyle = WHT; x.strokeRect(148, 72, 36, 16); ptxt(x, String(s.alt), 166, 80.5, 10.5, WHT, 'center', 600); ptxt(x, s.alt > 18000 ? 'STD' : '1013', 166, 144, 9, CYN);
  const vy = v => 80 - Math.sign(v) * Math.sqrt(Math.min(1, Math.abs(v) / 4000)) * 46; [-4000, -2000, -1000, 0, 1000, 2000, 4000].forEach(v => pline(x, [[186, vy(v)], [190, vy(v)]], WHT, 0.8)); pline(x, [[198, 80], [188, vy(s.vs)]], GRN, 1.6);
  ptxt(x, s.ap ? 'AP' : '', 92, 7, 9, GRN, 'center', 700); ptxt(x, s.to ? 'TO' : s.fd ? 'HDG' : '', 60, 17, 9, GRN); ptxt(x, s.to ? 'TO' : s.fd ? (s.alt > 3000 ? 'ALTS' : 'GS') : '', 124, 17, 9, GRN);
  /* Kurskreisel */
  const hx = 92, hy = 196, hr = 40; x.save(); x.translate(hx, hy); x.rotate(-s.hdg * D2R); x.strokeStyle = WHT; x.lineWidth = 0.8;
  for (let h = 0; h < 360; h += 10) { const a = h * D2R - PI / 2, b = h % 30 === 0; pline(x, [[(hr - (b ? 6 : 3)) * Math.cos(a), (hr - (b ? 6 : 3)) * Math.sin(a)], [hr * Math.cos(a), hr * Math.sin(a)]], WHT, 0.8); if (b) { x.save(); x.rotate(h * D2R); ptxt(x, { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[h] || String(h / 10), 0, -hr + 11, 8, WHT); x.restore(); } }
  x.rotate(s.crs * D2R); pline(x, [[0, -hr + 14], [0, -14]], GRN, 1.6); pline(x, [[0, 14], [0, hr - 14]], GRN, 1.6); pline(x, [[s.dev * 10, -13], [s.dev * 10, 13]], GRN, 1.6); x.restore();
  pline(x, [[hx, hy - hr - 1], [hx - 3, hy - hr - 6], [hx + 3, hy - hr - 6]], WHT, 1, true); pline(x, [[hx, hy - 5], [hx, hy + 6]], WHT, 1.2); pline(x, [[hx - 5, hy - 1], [hx + 5, hy - 1]], WHT, 1.2);
  ptxt(x, String(s.hdg).padStart(3, '0'), 150, 160, 9, WHT); ptxt(x, s.alt > 3000 ? 'FMS1' : 'LOC1', 22, 162, 9, GRN); ptxt(x, 'CRS ' + s.crs, 22, 174, 8, GRN);
}
/* Kartenanzeige mit Kompassbogen, Route und Wetterradar */
function drawMFD(x, s) {
  const cx = 100, cy = 178, r = 130;
  if (s.radar) [[60, 88, 18, '#0e6b2a'], [66, 84, 11, '#b8a400'], [69, 81, 5, '#c02818'], [146, 118, 13, '#0e6b2a'], [150, 116, 6, '#b8a400']].forEach(q => { x.fillStyle = q[3]; x.beginPath(); x.ellipse(q[0], q[1], q[2], q[2] * 0.7, 0.4, 0, TAU); x.fill(); });
  x.strokeStyle = WHT; x.lineWidth = 0.9; x.beginPath(); x.arc(cx, cy, r, -PI / 2 - 0.86, -PI / 2 + 0.86); x.stroke();
  x.save(); x.setLineDash([3, 3]); x.beginPath(); x.arc(cx, cy, r / 2, -PI / 2 - 0.86, -PI / 2 + 0.86); x.stroke(); x.restore();
  for (let h = -50; h <= 50; h += 5) { const hd = Math.round((s.hdg + h) / 5) * 5, a = (hd - s.hdg) * D2R - PI / 2, b = hd % 10 === 0; if (Math.abs(hd - s.hdg) > 48) continue; pline(x, [[cx + r * Math.cos(a), cy + r * Math.sin(a)], [cx + (r - (b ? 6 : 3)) * Math.cos(a), cy + (r - (b ? 6 : 3)) * Math.sin(a)]], WHT, 0.8); if (hd % 30 === 0) ptxt(x, String(((hd + 360) % 360) / 10), cx + (r - 12) * Math.cos(a), cy + (r - 12) * Math.sin(a), 8, WHT); }
  const R = [[100, 178], [100, 120], [118, 84], [104, 40]]; pline(x, R, MAG, 1.3); R.slice(1).forEach((p, i) => { x.fillStyle = i ? WHT : MAG; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k * PI / 4, q = k % 2 ? 1.6 : 4.5; x[k ? 'lineTo' : 'moveTo'](p[0] + q * Math.cos(a), p[1] + q * Math.sin(a)); } x.fill(); ptxt(x, ['VEBIT', 'TRA', 'KPT'][i], p[0] + 8, p[1] + 1, 8, i ? WHT : MAG, 'left'); });
  pline(x, [[cx, cy - 6], [cx, cy + 8]], WHT, 1.4); pline(x, [[cx - 7, cy], [cx + 7, cy]], WHT, 1.4); pline(x, [[cx - 3, cy + 7], [cx + 3, cy + 7]], WHT, 1.4);
  ptxt(x, 'HDG ' + String(s.hdg).padStart(3, '0'), 100, 30, 10, WHT); ptxt(x, 'FMS1', 4, 10, 10, MAG, 'left'); ptxt(x, 'VEBIT', 4, 22, 9, MAG, 'left'); ptxt(x, s.air ? 'TAS ' + Math.round(s.tas) : 'TAS ---', 196, 10, 9, WHT, 'right'); ptxt(x, s.radar ? 'WX' : 'WX OFF', 196, 22, 9, s.radar ? GRN : CYN, 'right'); ptxt(x, '40', 40, 134, 8, WHT);
  ptxt(x, 'TERM', 4, 222, 8, GRN, 'left');
}
/* Rundanzeige des EICAS */
function arcDial(x, X, Y, r, v, max, red, dig, col) {
  const a0 = PI * 0.75, a = q => a0 + PI * 1.4 * clamp(q / max, 0, 1);
  x.lineWidth = 1.4; x.strokeStyle = WHT; x.beginPath(); x.arc(X, Y, r, a0, a(red)); x.stroke(); x.strokeStyle = RED; x.beginPath(); x.arc(X, Y, r, a(red), a(max)); x.stroke();
  for (let i = 0; i <= 10; i++) { const q = a(max * i / 10); pline(x, [[X + r * Math.cos(q), Y + r * Math.sin(q)], [X + (r - 4) * Math.cos(q), Y + (r - 4) * Math.sin(q)]], WHT, 0.8); }
  pline(x, [[X, Y], [X + (r - 3) * Math.cos(a(v)), Y + (r - 3) * Math.sin(a(v))]], col || GRN, 2); ptxt(x, dig, X + 4, Y + r * 0.62, 11, col || GRN, 'left', 600);
}
/* EICAS 1: Triebwerke, Meldungen, Fahrwerk, Vorflügel und Klappen, Kraftstoff */
function drawED1(x, s) {
  [0, 1].forEach(e => { const X = 34 + e * 66, g = s.eng[e]; arcDial(x, X, 34, 26, g.n1, 110, 98.6, g.n1.toFixed(1)); arcDial(x, X, 92, 22, g.itt, 1100, 945, String(g.itt)); ptxt(x, g.n2.toFixed(1), X, 130, 10.5, GRN); ptxt(x, String(g.ff), X, 143, 10.5, GRN); ptxt(x, String(g.oilT), X, 156, 10.5, GRN); ptxt(x, String(g.oilP), X, 169, 10.5, g.oilP < 25 ? RED : GRN);
    if (s.rev > 0.9 && g.n1 > 5) ptxt(x, 'REV', X, 20, 9, GRN, 'center', 700); });
  [['N1', 40], ['ITT', 98], ['N2', 130], ['FF', 143], ['OIL T', 156], ['OIL P', 169]].forEach(q => ptxt(x, q[0], 67, q[1], 7.5, CYN));
  s.msgs.forEach((m, i) => { if (i < 11) ptxt(x, m[0], 136, 12 + i * 12, 8.6, m[1], 'left', 600); });
  pline(x, [[4, 178], [130, 178]], '#6c747c', 0.8); ptxt(x, 'GEAR', 20, 186, 7.5, CYN);
  [[20, 200], [10, 216], [30, 216]].forEach(p => { pbox(x, p[0] - 8, p[1] - 6, 16, 12, s.gearTr ? '#a86a00' : s.gearDn ? '#0f8a35' : '#1a1e22'); ptxt(x, s.gearTr ? '//' : s.gearDn ? 'DN' : 'UP', p[0], p[1] + 0.5, 8, WHT); });
  ptxt(x, 'SLATS / FLAPS', 88, 186, 7.5, CYN); pline(x, [[56, 208], [70, 200], [104, 200], [122, 206]], WHT, 1); const sx = 56 - 6 * s.slat, sy = 208 + 5 * s.slat; pline(x, [[sx, sy], [66 - 6 * s.slat, 201 + 4 * s.slat]], GRN, 2.4); const fa = s.flap * D2R; pline(x, [[106, 202], [106 + 18 * Math.cos(fa), 202 + 18 * Math.sin(fa)]], GRN, 2.4); ptxt(x, String(Math.round(s.flap)), 92, 218, 11, GRN);
  ptxt(x, 'FUEL KGS', 165, 186, 7.5, CYN); ptxt(x, String(s.fq[0]), 150, 199, 10, GRN); ptxt(x, String(s.fq[1]), 184, 199, 10, GRN); ptxt(x, String(s.fq[2]), 167, 211, 10, GRN); ptxt(x, 'TOT ' + (s.fq[0] + s.fq[1] + s.fq[2]), 167, 223, 9.5, GRN);
}
/* EICAS 2: Status, Trimmung, Kabinendruck, APU und Hydraulikschema */
function drawED2(x, s) {
  ptxt(x, 'STATUS', 100, 9, 10, WHT, 'center', 700);
  ptxt(x, 'TRIMS', 42, 24, 8, CYN); ptxt(x, 'STAB', 20, 38, 8, WHT); pline(x, [[42, 32], [42, 72]], WHT, 1); const ty = 36 + clamp((s.ths + 2) / 15, 0, 1) * 34; pline(x, [[42, ty], [52, ty - 4], [52, ty + 4]], GRN, 1, true); ptxt(x, (s.ths + 2).toFixed(1), 20, 50, 10, GRN);
  pline(x, [[66, 50], [106, 50]], WHT, 1); ptxt(x, 'AIL', 86, 42, 7.5, WHT); pline(x, [[86, 50], [82, 57], [90, 57]], GRN, 1, true); ptxt(x, 'RUD', 86, 64, 7.5, WHT); pline(x, [[66, 71], [106, 71]], WHT, 1); pline(x, [[86, 71], [82, 77], [90, 77]], GRN, 1, true);
  ptxt(x, 'CABIN', 160, 24, 8, CYN); [['C ALT', s.cabAlt], ['RATE', '0'], ['ΔP', s.dp.toFixed(1)], ['CREW OXY', '1720']].forEach((q, i) => { ptxt(x, q[0], 128, 36 + i * 12, 8, WHT, 'left'); ptxt(x, String(q[1]), 194, 36 + i * 12, 9.5, GRN, 'right'); });
  ptxt(x, 'APU', 24, 90, 8, CYN); ptxt(x, 'RPM ' + s.apuN, 24, 101, 9, s.apuN > 5 ? GRN : WHT); pline(x, [[4, 112], [196, 112]], '#6c747c', 0.8);
  ptxt(x, 'HYDRAULIC', 100, 121, 9, WHT, 'center', 700);
  const C = [[34, 'SYS 1', '1A', '1B'], [166, 'SYS 2', '2A', '2B'], [100, 'SYS 3', '3A', '3B']];
  C.forEach((q, i) => { const on = s.hp[i] > 1800, col = on ? GRN : AMB; x.strokeStyle = WHT; x.lineWidth = 1; x.strokeRect(q[0] - 13, 132, 26, 20); ptxt(x, q[1], q[0], 142, 8, WHT); [-1, 1].forEach((d, j) => { const pX = q[0] + d * 13, run = s.pump[i][j]; pline(x, [[pX, 152], [pX, 162]], WHT, 1); x.strokeStyle = run ? GRN : WHT; x.lineWidth = 1.3; x.beginPath(); x.arc(pX, 170, 8, 0, TAU); x.stroke(); ptxt(x, q[2 + j], pX, 170.5, 8, run ? GRN : WHT); pline(x, [[pX, 178], [pX, 188], [q[0], 188]], run ? GRN : WHT, 1.2); }); pline(x, [[q[0], 188], [q[0], 200]], col, 1.6); ptxt(x, String(s.hp[i]), q[0], 210, 10.5, col); });
  ptxt(x, 'PSI', 100, 223, 8, CYN);
}
/* ---------- Instrumentenbrett: 1,80 m breit, 0,60 m hoch ---------- */
const MIPW = 1800, MIPH = 600, MIPK = LOW ? 1.1 : 1.8;
const MIPC = ckCanvas(MIPW, MIPH, MIPK);
const MIP_X0 = 2.36, MIP_X1 = 2.45, MIP_Y0 = 0.68, MIP_Y1 = 0.08, MIP_Z = 0.90;
function drawMIP(s) {
  const x = MIPC.x; pbox(x, 0, 0, MIPW, MIPH, CKPAN); pbox(x, 660, 0, 480, MIPH, CKPAN2);
  x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 1.5; [[14, 12, 632, 576], [660, 12, 480, 576], [1154, 12, 632, 576]].forEach(r => x.strokeRect(r[0], r[1], r[2], r[3]));
  screen(x, 180, 60, c2 => drawPFD(c2, s)); screen(x, 412, 60, c2 => drawMFD(c2, s));
  screen(x, 688, 60, c2 => drawED1(c2, s)); screen(x, 912, 60, c2 => drawED2(c2, s));
  screen(x, 1188, 60, c2 => drawMFD(c2, s)); screen(x, 1420, 60, c2 => drawPFD(c2, s));
  /* Master Warning und Master Caution */
  [[400, 1], [1400, -1]].forEach(q => { [['MASTER', 'WARNING', '#5a1612', '#ff3b30', s.warn], ['MASTER', 'CAUTION', '#4a3207', '#ffaa1f', s.caution]].forEach((w, i) => { const X = q[0] - 34 + i * 68; pbox(x, X - 28, 20, 56, 24, w[4] ? w[3] : w[2]); [0, 1].forEach(j => ptxt(x, w[j], X, 27 + j * 10, 8.5, w[4] ? '#1a0b05' : 'rgba(255,255,255,.45)', 'center', 700)); }); });
  /* integriertes Ersatzinstrument, Fahrwerkshebel, Notentriegelung */
  pbox(x, 832, 330, 136, 128, '#1b1d20'); x.save(); x.beginPath(); x.rect(842, 340, 116, 108); x.clip(); x.translate(900, 394); x.save(); x.rotate(-s.roll * D2R); const py = s.pitch * 2.2; pbox(x, -120, -200 + py, 240, 200, '#1f7fd6'); pbox(x, -120, py, 240, 200, '#7a4a1f'); x.restore();
  pline(x, [[-26, 0], [-8, 0], [-8, 5]], YEL, 2); pline(x, [[26, 0], [8, 0], [8, 5]], YEL, 2); pbox(x, -58, -12, 26, 24, '#000'); ptxt(x, String(Math.max(30, Math.round(s.ias))), -45, 0, 12, WHT); pbox(x, 28, -12, 30, 24, '#000'); ptxt(x, String(s.alt), 43, 0, 10.5, WHT); x.restore(); ptxt(x, 'STANDBY', 900, 468, 10, '#d5d9dd');
  pbox(x, 1010, 340, 90, 200, '#2a2d31'); ptxt(x, 'LANDING GEAR', 1055, 352, 11, '#e6e8ea', 'center', 700); ptxt(x, 'UP', 1055, 380, 12, '#e6e8ea'); ptxt(x, 'DN', 1055, 525, 12, '#e6e8ea');
  pbox(x, 700, 340, 90, 120, '#2a2d31'); ptxt(x, 'NOSE DOOR', 745, 352, 10, '#e6e8ea'); ptxt(x, 'ANTI-SKID', 745, 410, 10, '#e6e8ea'); [372, 430].forEach(y => { x.fillStyle = '#cfd4d6'; x.fillRect(742, y, 6, 16); });
  [[270, 'CAPTAIN'], [1530, 'FIRST OFFICER']].forEach(q => { ptxt(x, q[1], q[0], 560, 14, '#c9ced3', 'center', 700); [-60, 0, 60].forEach(d => { x.fillStyle = '#17191c'; x.beginPath(); x.arc(q[0] + d, 400, 20, 0, TAU); x.fill(); x.fillStyle = '#7d848b'; x.beginPath(); x.arc(q[0] + d, 400, 9, 0, TAU); x.fill(); }); ptxt(x, 'AIR', q[0], 440, 10, '#c9ced3'); });
  MIPC.t.needsUpdate = true;
}
/* ---------- Überkopfpaneel: statische Textur; Leuchttasten sind im Normalzustand dunkel ---------- */
const OVHW = 820, OVHH = 760, OVHC = ckCanvas(OVHW, OVHH, LOW ? 0.9 : 1.4);
(function () {
  const x = OVHC.x; pbox(x, 0, 0, OVHW, OVHH, CKPAN);
  const box2 = (X, Y, w, h, t) => { x.strokeStyle = '#dfe3dc'; x.lineWidth = 1; x.strokeRect(X, Y, w, h); ptxt(x, t, X + w / 2, Y + 10, 11, '#eef0f2', 'center', 700); };
  const sw = (X, Y, l) => { x.fillStyle = '#16191b'; x.beginPath(); x.arc(X, Y, 7, 0, TAU); x.fill(); pbox(x, X - 1.8, Y - 14, 3.6, 14, '#cfd4d6'); ptxt(x, l, X, Y + 15, 8.5, '#eef0f2'); };
  const pb = (X, Y, l) => { pbox(x, X - 16, Y - 12, 32, 24, '#111417'); x.strokeStyle = '#8b9299'; x.strokeRect(X - 16, Y - 12, 32, 24); ptxt(x, l, X, Y + 20, 8.5, '#eef0f2'); };
  box2(20, 20, 380, 170, 'ELECTRICAL POWER'); ['IDG 1', 'GEN 1', 'APU GEN', 'AC', 'GEN 2', 'IDG 2'].forEach((t, i) => (i === 0 || i === 5 || i === 3 ? pb : sw)(55 + i * 62, 80, t)); ['BATT MASTER', 'DC SERVICE', 'AC ESS XFER'].forEach((t, i) => sw(100 + i * 110, 145, t));
  box2(420, 20, 380, 170, 'FUEL · APU'); ['L BOOST', 'XFLOW L', 'GRAVITY', 'XFLOW R', 'R BOOST'].forEach((t, i) => pb(470 + i * 70, 80, t)); ['PWR FUEL', 'START STOP'].forEach((t, i) => pb(560 + i * 110, 145, t));
  box2(20, 205, 380, 150, 'BLEED AIR'); ['BLEED L', 'SOURCE', 'ISOL', 'MANUAL', 'BLEED R'].forEach((t, i) => pb(70 + i * 70, 270, t));
  box2(420, 205, 380, 150, 'ENGINE START · FIRE'); ['START L', 'STOP L', 'IGN', 'STOP R', 'START R'].forEach((t, i) => pb(470 + i * 70, 270, t));
  box2(20, 370, 380, 150, 'HYDRAULIC'); ['1B', '3A', '3B', '2B'].forEach((t, i) => sw(80 + i * 85, 445, t)); ptxt(x, 'AUTO', 210, 415, 9, '#eef0f2');
  box2(420, 370, 380, 150, 'CABIN PRESS'); ['PRESS CONT', 'MAN ALT', 'MAN RATE', 'EMER DEPRESS'].forEach((t, i) => (i % 3 ? sw : pb)(475 + i * 90, 445, t));
  box2(20, 535, 380, 100, 'AIR CONDITIONING'); ['L PACK', 'RECIRC', 'RAM AIR', 'CARGO', 'R PACK'].forEach((t, i) => pb(70 + i * 70, 585, t));
  box2(420, 535, 380, 100, 'ANTI-ICE'); ['WING', 'COWL L', 'COWL R', 'WSHLD L', 'WSHLD R', 'PROBES'].forEach((t, i) => sw(455 + i * 62, 595, t));
  box2(20, 650, 780, 90, 'LIGHTS'); ['LDG L', 'LDG NOSE', 'LDG R', 'TAXI', 'NAV', 'BEACON', 'STROBE', 'LOGO', 'WING INSP', 'NO SMOKING', 'SEAT BELTS'].forEach((t, i) => sw(65 + i * 69, 700, t));
  OVHC.t.needsUpdate = true;
})();
/* ---------- Mittelsockel: zwei FMS-Bediengeräte, Hebelfeld, Trimmung, Funk ---------- */
const PEDC = ckCanvas(420, 900, LOW ? 1.0 : 1.5);
(function () {
  const x = PEDC.x; pbox(x, 0, 0, 420, 900, '#3d4248');
  const unit = (X, Y, w, h, t) => { pbox(x, X, Y, w, h, '#24282c'); if (t) ptxt(x, t, X + w / 2, Y + 11, 11, '#e2e6ea', 'center', 700); };
  [16, 214].forEach(X => { unit(X, 8, 190, 196); pbox(x, X + 22, 20, 146, 78, '#04110a'); ['ACT LEGS', '266°  12.4NM', 'VEBIT', 'TRA', 'KPT'].forEach((s, i) => ptxt(x, s, X + 28, 30 + i * 14, 10.5, i ? GRN : WHT, 'left', 500, MONO)); for (let r = 0; r < 6; r++) for (let q = 0; q < 9; q++) pbox(x, X + 14 + q * 18.6, 106 + r * 15.5, 14, 11, '#4b5157'); });
  ptxt(x, 'FLT SPLR', 46, 235, 11, '#eef0f2'); ptxt(x, 'THRUST', 210, 235, 12, '#eef0f2'); ptxt(x, 'SLATS / FLAPS', 370, 235, 11, '#eef0f2'); [0, 1, 8, 20, 30, 45].forEach((f, i) => ptxt(x, String(f), 404, 262 + i * 30, 12, '#eef0f2', 'right')); ['RET', '1/4', '1/2', '3/4', 'MAX'].forEach((f, i) => ptxt(x, f, 12, 262 + i * 36, 10, '#eef0f2', 'left'));
  unit(16, 470, 120, 90, 'STAB TRIM'); ['CH 1', 'CH 2'].forEach((t, i) => { pbox(x, 30 + i * 50, 495, 36, 30, '#0f1214'); ptxt(x, t, 48 + i * 50, 540, 10, '#e2e6ea'); }); unit(150, 470, 120, 90, 'YAW DAMPER'); [0, 1].forEach(i => { pbox(x, 164 + i * 50, 495, 36, 30, '#0f1214'); ptxt(x, String(i + 1), 182 + i * 50, 540, 10, '#e2e6ea'); }); unit(284, 470, 120, 90, 'ENGINE SYNC');
  [16, 214].forEach((X, i) => { unit(X, 575, 190, 110, 'RADIO TUNING ' + (i + 1)); pbox(x, X + 16, 595, 158, 52, '#04110a'); ptxt(x, 'COM' + (i + 1) + ' ' + ['118.100', '121.500'][i], X + 24, 609, 12, GRN, 'left', 500, MONO); ptxt(x, 'NAV' + (i + 1) + ' ' + ['110.50', '113.80'][i], X + 24, 630, 12, GRN, 'left', 500, MONO); });
  unit(16, 700, 388, 80, 'EICAS CONTROL PANEL'); ['PRI', 'STAT', 'ECS', 'HYD', 'ELEC', 'FUEL', 'F/CTL', 'A/ICE', 'DOORS'].forEach((t, i) => { pbox(x, 26 + i * 42, 728, 34, 24, '#0f1214'); ptxt(x, t, 43 + i * 42, 741, 9.5, '#e2e6ea'); });
  unit(16, 795, 185, 90, 'ROLL DISC · PITCH DISC'); unit(219, 795, 185, 90, 'AILERON / RUDDER TRIM');
  PEDC.t.needsUpdate = true;
})();
/* Bedienfeld des Autopiloten auf dem Blendschutz (Flight Control Panel) */
const APC = ckCanvas(700, 90, LOW ? 1.4 : 2.0);
(function () {
  const x = APC.x; pbox(x, 0, 0, 700, 90, '#1d2022'); pbox(x, 4, 4, 692, 82, CKPAN);
  ['FD', 'AP ENG', 'TURB', 'SPEED', 'APPR', 'HDG', 'NAV', '1/2 BANK', 'ALT', 'VS', 'VNAV', 'XFR', 'AP DISC'].forEach((t, i) => { const X = 32 + i * 53; if (i === 3 || i === 5 || i === 8) { x.fillStyle = '#121416'; x.beginPath(); x.arc(X, 34, 14, 0, TAU); x.fill(); x.fillStyle = '#7d848b'; x.beginPath(); x.arc(X, 34, 8, 0, TAU); x.fill(); } else if (i === 12) pbox(x, X - 24, 24, 48, 22, '#b3221c'); else pbox(x, X - 18, 23, 36, 22, '#121416'); ptxt(x, t, X, 66, 11, '#eef0f2'); });
  APC.t.needsUpdate = true;
})();

(function () {
  const S = [], SD = [], G = [], BK = [], ME = [];
  const quad = (a, b, c3, d) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([a, b, c3, a, c3, d].flatMap(p => [p.x, p.y, p.z]), 3)); g.computeVertexNormals(); return g; };
  /* Teppichboden */
  c.add(gridGeo(stepsBy(1.9, CKR, 0.1), range(-1, 1, 10), (x, u) => [x, CFL + 0.003, u * hW(x, CFL, 0.07)], { flip: true }), c.m(0x2b323a, { metal: 0, rough: 0.96 }), null, 'Cockpit floor');
  /* Instrumentenbrett: leicht nach hinten geneigt, Textur in mm */
  const mipG = gridGeo([0, 1], range(0, 1, 8), (u, v) => { const x = lerp(MIP_X0, MIP_X1, v), y = lerp(MIP_Y0, MIP_Y1, v); return [x, y, lerp(1, -1, u) * Math.min(MIP_Z, hW(x, y, 0.05))]; }, { uv: (u, v) => [u, 1 - v], flip: true });
  const mipM = c.add(mipG, c.m(0xffffff, { map: MIPC.t, metal: 0, rough: 0.55, glow: 0xffffff, gi: 0.30 }), null, 'Instrument panel with six displays');
  mipM.material.emissiveMap = MIPC.t;
  /* Rahmen und Fussraum unter dem Brett */
  SD.push(gridGeo(range(CFL, MIP_Y1, 3), range(-1, 1, 10), (y, u) => [MIP_X1 + 0.02, y, u * Math.min(MIP_Z, hW(MIP_X1, y, 0.06))]));
  /* Blendschutz mit Autopilotfeld */
  { const B0 = cwPt(CWIN[0][0], 1), B1 = cwPt(CWIN[0][1], 1), zB = Math.min(1.0, hW(2.36, 0.72, 0.05));
    G.push(gridGeo(range(-1, 1, 16), range(0, 1, 6), (u, f) => { const a = Math.abs(u), fx = lerp(B0.x, B1.x, a) - CKX - 0.005, fy = lerp(B0.y, B1.y, a) - CKY + 0.004, fz = lerp(B0.z, B1.z, a) * 0.97, x = lerp(2.36, fx, f), y = lerp(0.72, fy, f), z = Math.sign(u) * Math.min(lerp(a * zB, fz, f), hW(x, y, 0.02)); return [x, y, z]; })); }
  G.push(gridGeo(range(-1, 1, 16), [0, 1], (u, f) => [lerp(2.36, 2.38, f), lerp(0.72, 0.68, f), u * Math.min(0.95, hW(2.36, 0.72, 0.05))]));
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [2.355 + 0.004 * v, lerp(0.735, 0.685, v), lerp(0.36, -0.36, u)], { uv: (u, v) => [u, 1 - v], flip: true }), c.m(0xffffff, { map: APC.t, metal: 0, rough: 0.6 }), null, 'Flight control panel (autopilot)');
  /* Mittelsockel */
  const PZ = 0.21, PX0 = 2.47, PX1 = 3.35, PY0 = 0.0, PY1 = 0.16;
  SIDES.forEach(sd => S.push(gridGeo([0, 1], [0, 1], (u, v) => [lerp(PX0, PX1, u), lerp(CFL, u < 0.5 ? PY1 : PY0, v), PZ * sd])));
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [lerp(PX1, PX0, v) , lerp(PY0, PY1, sstep(0, 0.35, v)) + 0.001, lerp(PZ, -PZ, u)], { uv: (u, v) => [u, v], flip: true }), c.m(0xffffff, { map: PEDC.t, metal: 0, rough: 0.6 }), null, 'Centre pedestal with FMS control units and levers');
  /* Überkopfpaneel */
  const OX0 = 2.88, OX1 = 3.62, OY0 = yZ(OX0, 0.42) - 0.10, OY1 = yZ(OX1, 0.42) - 0.10;
  c.add(gridGeo([0, 1], [0, 1], (u, v) => [lerp(OX0, OX1, v), lerp(OY0, OY1, v), lerp(0.42, -0.42, u)], { uv: (u, v) => [u, 1 - v] }), c.m(0xffffff, { map: OVHC.t, metal: 0, rough: 0.6 }), null, 'Overhead panel');
  SIDES.forEach(sd => S.push(gridGeo([0, 1], [0, 1], (u, v) => [lerp(OX0, OX1, u), lerp(lerp(OY0, OY1, u) - 0.002, yZ(lerp(OX0, OX1, u), 0.42), v), 0.42 * sd])));
  /* Schubhebel mit Umkehrhebeln, Speed-Brake- und Klappenhebel */
  const thrPiv = V(2.95, PY1 - 0.02, 0);
  [0.06, -0.06].forEach((z, k) => {
    const g = new T.Group(); g.position.copy(thrPiv); c.g.add(g); COCKPIT.thr.push(g);
    const m = new T.Mesh(merge([box(0.016, 0.24, 0.022, 0, 0.12, z), rbox(0.05, 0.03, 0.08, 0.012, -0.01, 0.245, z * 0.6)]), CKM.MET); g.add(m);
    const r = new T.Group(); r.position.set(-0.02, 0.2, z); g.add(r); COCKPIT.rev.push(r);
    r.add(new T.Mesh(box(0.012, 0.07, 0.012, 0.025, 0.035, 0), CKM.BLK));
  });
  const sbG = new T.Group(); sbG.position.set(2.98, PY1, 0.17); c.g.add(sbG); COCKPIT.sb = sbG; sbG.add(new T.Mesh(merge([box(0.012, 0.16, 0.012, 0, 0.08, 0), rbox(0.05, 0.03, 0.03, 0.01, 0, 0.17, 0)]), CKM.MET));
  const flG = new T.Group(); flG.position.set(2.98, PY1, -0.17); c.g.add(flG); COCKPIT.flap = flG; flG.add(new T.Mesh(merge([box(0.012, 0.15, 0.012, 0, 0.075, 0), rbox(0.04, 0.035, 0.05, 0.01, 0, 0.16, 0)]), CKM.WH));
  /* Fahrwerkshebel am Brett */
  const gl = new T.Group(); gl.position.set(MIP_X0 + 0.03, 0.26, -0.155); c.g.add(gl); COCKPIT.gear = gl;
  gl.add(new T.Mesh(merge([box(0.05, 0.012, 0.012, 0.025, 0, 0), cyl(0.022, 0.022, 0.03, 'z', 0.06, 0, 0, 16)]), CKM.WH));
  /* Steuersäulen mit Steuerhörnern, Pedale */
  SIDES.forEach(sd => {
    const z = 0.51 * sd, col = new T.Group(); col.position.set(2.58, CFL + 0.05, z); c.g.add(col); COCKPIT.col.push(col);
    col.add(new T.Mesh(merge([box(0.06, 0.78, 0.08, 0.06, 0.39, 0, { rz: -0.12 }), box(0.1, 0.06, 0.12, 0.0, 0.02, 0)]), CKM.SD));
    const yk = new T.Group(); yk.position.set(0.14, 0.82, 0); col.add(yk); COCKPIT.yoke.push(yk);
    const L = [box(0.05, 0.06, 0.1, 0, 0, 0)]; SIDES.forEach(q => { L.push(rbox(0.03, 0.16, 0.035, 0.012, 0.01, 0.04, 0.17 * q, { rx: -0.25 * q }), rbox(0.03, 0.035, 0.18, 0.012, 0.01, -0.03, 0.09 * q)); });
    yk.add(new T.Mesh(merge(L), CKM.GRIP)); yk.add(new T.Mesh(box(0.02, 0.03, 0.06, 0.03, 0.01, 0), CKM.CRM));
    const pd = new T.Group(); c.g.add(pd); COCKPIT.ped.push(pd);
    [-1, 1].forEach(q => { const p = new T.Mesh(rbox(0.05, 0.2, 0.1, 0.015, 0, CFL + 0.17, z + q * 0.1, { rz: 0.35 }), CKM.BLK); p.position.x = 2.55; p.userData.q = q * sd; pd.add(p); });
    /* Sitze */
    const st = [rbox(0.5, 0.12, 0.5, 0.05, 3.1, CFL + 0.48, z), rbox(0.12, 0.8, 0.5, 0.05, 3.35, CFL + 0.95, z, { rz: -0.18 }), rbox(0.1, 0.18, 0.3, 0.04, 3.42, CFL + 1.42, z, { rz: -0.18 }), box(0.3, 0.4, 0.3, 3.1, CFL + 0.22, z)];
    SIDES.forEach(q => st.push(rbox(0.34, 0.05, 0.06, 0.02, 3.12, CFL + 0.72, z + q * 0.26)));
    S.push(merge(st.slice(3))); c.add(merge(st.slice(0, 3)), c.m(0x2a3440, { metal: 0, rough: 0.9 }), null, 'Pilot seats');
  });
  /* Handrad der Bugradlenkung links */
  BK.push(cyl(0.07, 0.07, 0.02, 'y', 2.72, 0.12, 0.90, 20), cyl(0.012, 0.012, 0.05, 'y', 2.72, 0.15, 0.95, 8));
  /* Rückwand hinter dem Cockpit mit Tür */
  SD.push(gridGeo(range(-1, 1, 12), [0, 1], (u, v) => { const y = lerp(CFL, yZ(CKR, Math.abs(u) * 1.2) - 0.05, v); return [CKR, y, u * Math.min(hW(CKR, y, 0.07), 1.6)]; }));
  c.add(merge(S), CKM.S, null, 'Pedestal, columns, panel boxes'); c.add(merge(SD), CKM.SD, null, 'Footwell and rear wall'); c.add(merge(G), CKM.G, null, 'Glareshield');
  c.add(merge(BK), CKM.BLK, null, 'Nose wheel steering (tiller)');
  const L = new T.PointLight(0xfff0dc, 0.85, 3.0, 2); L.position.set(2.95 + CKX, 1.0 + CKY, 0); root.add(L); COCKPIT.light = L;
})();

/* Innenraumlicht: Im geschlossenen Cockpit kommt das indirekte Licht nur durch die Scheiben (OCC = 1 bei geschlossenem Rumpf) */
const OCC = { value: 1 }, OCC_INV = { value: new T.Matrix4() };       // OCC_INV: Welt -> Flugzeugachsen (Bodenlage, Fluglage)
function syncOccInv() { root.updateMatrixWorld(); OCC_INV.value.copy(root.matrixWorld).invert(); }
const OCC_GLSL = `
uniform float uOcc; varying vec3 vOccP; varying vec3 vOccN;
float ckOcc(vec3 p, vec3 n) {
  float h = smoothstep(-0.75, 0.80, p.y), o = mix(0.22, 0.5, h);
  o *= mix(0.55, 1.0, clamp(smoothstep(2.16, 2.56, p.x) + smoothstep(-0.28, 0.12, p.y), 0.0, 1.0));
  o *= 1.0 - 0.35 * max(n.y, 0.0);
  float sz = p.z >= 0.0 ? 1.0 : -1.0;
  o += 0.24 * max(-n.x, 0.0) * smoothstep(0.02, 0.72, p.y);
  o += 0.20 * max(n.z * sz, 0.0) * smoothstep(0.22, 0.82, p.y) * smoothstep(2.36, 2.76, p.x);
  return clamp(o, 0.08, 1.0);
}`;
const OCC_LFB = (function () {
  const s = T.ShaderChunk.lights_fragment_begin, i = s.indexOf('i < NUM_DIR_LIGHTS'), j = s.indexOf('RE_Direct( directLight', i);
  return s.slice(0, j) + '#if ( UNROLLED_LOOP_INDEX >= NUM_DIR_LIGHT_SHADOWS )\n\t\tdirectLight.color *= ckK;\n\t\t#endif\n\t\t' + s.slice(j);
})();
function occCompile(sh) {
  sh.uniforms.uOcc = OCC; sh.uniforms.uFlyInv = OCC_INV;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uFlyInv; varying vec3 vOccP; varying vec3 vOccN;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nmat4 occM = uFlyInv * modelMatrix; vOccP = (occM * vec4(transformed, 1.0)).xyz; vOccN = mat3(occM) * objectNormal;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + OCC_GLSL)
    .replace('#include <lights_fragment_begin>', 'float ckK = mix(1.0, ckOcc(vOccP, normalize(vOccN) * faceDirection), uOcc);\n' + OCC_LFB)
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= ckK; reflectedLight.indirectSpecular *= ckK;');
}
function occPatch(m) { if (m && m.isMeshStandardMaterial && m.onBeforeCompile !== occCompile) { m.onBeforeCompile = occCompile; m.needsUpdate = true; } }
byId.cockpit.g.position.set(CKX, CKY, 0);
byId.cockpit.g.traverse(o => { if (o.isMesh && !o.material.map) [].concat(o.material).forEach(occPatch); });
byId.rumpf.g.traverse(o => { if (o.isMesh && o.userData.sub === 'Cockpit lining') occPatch(o.material); });

/* ---------- Zustand auf Hebel und Steuer übertragen ---------- */
const FLAP_DET = [0, 1, 8, 20, 30, 45];
COCKPIT.anim = function (A) {
  const th = A.rev > 0.05 ? 0.42 : 0.42 - A.thr * 0.75;
  COCKPIT.thr.forEach(g => { g.rotation.z = th; });
  COCKPIT.rev.forEach(r => { r.rotation.z = A.rev > 0.05 ? -1.2 * sstep(0, 1, A.rev) : 0; });
  if (COCKPIT.sb) COCKPIT.sb.rotation.z = 0.35 - 0.7 * Math.max(A.sb, A.gs);
  if (COCKPIT.flap) COCKPIT.flap.rotation.z = 0.35 - A.conf / 5 * 0.75;
  COCKPIT.col.forEach(g => { g.rotation.z = -A.pitch * 0.14; });
  COCKPIT.yoke.forEach(g => { g.rotation.x = A.roll * 0.8; });
  COCKPIT.ped.forEach(g => g.children.forEach(p => { p.position.x = 2.55 - p.userData.q * A.yaw * 0.04; }));
  if (COCKPIT.gear) COCKPIT.gear.position.y = A.gearCmd ? 0.18 : 0.26;
};
/* ====================== KABINE ====================== */
c = comp({
  id: 'kabine', name: 'Passenger cabin', short: 'Cabin', cat: 'Cabin and cargo', ata: '25', color: 0x4b6a8f, clip: true, cast: false, recv: true, anchor: [14, 1.1, 0.3],
  text: 'Seats stand 2 + 2 on both sides of one aisle, so nobody sits in the middle. The floor is lower than on earlier CRJs relative to the windows, which gives more headroom: 1.89 m in the aisle. Boarding is through the front left door with its built-in airstair, so the aircraft needs no jet bridge. Two overwing exits per side, the passenger door and the service door serve for evacuation. The aft bulkhead of the cabin separates it from the baggage compartment at the same floor level.',
  facts: [['Typical', '76 to 90 seats'], ['Maximum', '90 seats (EASA type certificate)'], ['Cabin width', '2.55 m'], ['Aisle height', '1.89 m'], ['Layout', '2 + 2']],
  parts: ['Cabin floor', 'Seats (2 + 2)', 'Overhead bins', 'Ceiling lights', 'Galley', 'Wardrobe', 'Lavatory', 'Aft cabin wall']
});
const CABIN = { y: 0 };
const ROWS = range(0, 21, 21).map(i => 6.05 + i * 0.787);           // 22 Reihen mit 79 cm Abstand
(function () {
  /* Texturen: Teppich, Gepäckfachklappen mit Fugen und Griffen, Passagier-Service-Einheiten */
  const cvT = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  let sd = 5; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const CARPET = cvT(256, 256, (x, w, h) => { x.fillStyle = '#34445b'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { x.fillStyle = rr() < 0.5 ? 'rgba(20,28,40,0.5)' : 'rgba(90,110,140,0.35)'; x.fillRect(rr() * w, rr() * h, 2, 2); } x.strokeStyle = 'rgba(120,140,170,0.25)'; x.lineWidth = 3; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(0, k * 64 + 32); x.lineTo(w, k * 64 + 32); x.stroke(); } });

  const BIN = cvT(256, 256, (x, w, h) => { x.fillStyle = '#efede8'; x.fillRect(0, 0, w, h); x.fillStyle = '#a7aaad'; x.fillRect(0, 0, 3, h); x.fillStyle = 'rgba(0,0,0,0.06)'; x.fillRect(3, 0, 6, h); x.fillStyle = '#8f959b'; x.fillRect(w / 2 - 22, h - 70, 44, 11); x.fillStyle = '#5d6369'; x.fillRect(w / 2 - 16, h - 67, 32, 5); x.fillStyle = '#d8d6d0'; x.fillRect(0, h - 24, w, 3); });
  const PSU = cvT(512, 128, (x, w, h) => { x.fillStyle = '#dedcd6'; x.fillRect(0, 0, w, h); x.fillStyle = '#c4c2bc'; x.fillRect(0, 0, w, 6); x.fillRect(0, h - 6, w, 6);
    for (let k = 0; k < 3; k++) { const cx = 70 + k * 46; x.fillStyle = '#3a3f45'; x.beginPath(); x.arc(cx, 42, 13, 0, TAU); x.fill(); x.fillStyle = '#fff6df'; x.beginPath(); x.arc(cx, 42, 6, 0, TAU); x.fill(); x.fillStyle = '#9ba1a7'; x.beginPath(); x.arc(cx, 88, 11, 0, TAU); x.fill(); x.fillStyle = '#4c5258'; x.beginPath(); x.arc(cx, 88, 4, 0, TAU); x.fill(); }
    x.fillStyle = '#2a2f35'; x.fillRect(300, 30, 120, 40); x.strokeStyle = '#e9edf0'; x.lineWidth = 3; x.beginPath(); x.arc(334, 50, 12, 0, TAU); x.moveTo(326, 42); x.lineTo(342, 58); x.stroke(); x.strokeRect(372, 44, 30, 12); x.beginPath(); x.moveTo(387, 44); x.lineTo(387, 56); x.stroke(); x.fillStyle = '#9aa0a6'; for (let k = 0; k < 9; k++) x.fillRect(448 + (k % 3) * 14, 34 + (k / 3 | 0) * 14, 8, 8); });
  PSU.repeat.set(1, 1);
  c.add(gridGeo(stepsBy(CKR + CKX, 24.7, 0.5), [-1, 1], (x, u) => [x, FLOOR, u * halfW(x, FLOOR, 0.05)], { uv: (x, u) => [x * 1.6, u * 3.4] }), c.m(0xffffff, { map: CARPET, metal: 0, rough: 0.95 }), null, 'Cabin floor with carpet');
  /* Sitz aus abgerundeten Teilen mit Eckenfarben: Polster, Kopfteil, Armlehnen, Gestell */
  function seatGeo(w, dpt, cFab, cHead, j) {
    const L = [];
    L.push(tint(rbox(dpt, 0.13, w - 0.04, 0.05, 0, 0.47, 0), cFab));
    L.push(tint(rbox(0.10, j ? 0.82 : 0.66, w - 0.03, 0.05, dpt * 0.5 + 0.02, j ? 0.93 : 0.84, 0, { rz: -0.14 }), cFab));
    L.push(tint(rbox(0.05, 0.2, w - 0.1, 0.03, dpt * 0.5 - 0.02, j ? 1.22 : 1.07, 0, { rz: -0.14 }), cHead));
    [-1, 1].forEach(s => { L.push(tint(rbox(dpt * 0.75, j ? 0.12 : 0.05, j ? 0.1 : 0.045, 0.02, 0.02, j ? 0.6 : 0.66, s * (w / 2 - (j ? 0.04 : 0.01))), j ? cFab : 0x8c949c)); L.push(tint(box(0.04, 0.4, 0.035, -0.05, 0.2, s * (w / 2 - 0.08)), 0x6c747c)); });
    return merge(L);
  }
  const putSeats = (geo, list, nm, mat) => { const im = new T.InstancedMesh(geo, mat, list.length), M = new T.Matrix4(); list.forEach((p, i) => { M.makeTranslation(p[0], FLOOR, p[1]); im.setMatrixAt(i, M); }); im.userData.sub = nm; im.receiveShadow = true; c.g.add(im); return list.length; };
  const mS = c.m(0xffffff, { metal: 0, rough: 0.85, vc: true });
  const Y = [];
  ROWS.forEach(x => [-0.99, -0.53, 0.53, 0.99].forEach(z => Y.push([x, z])));
  CABIN.y = putSeats(seatGeo(0.44, 0.46, 0x2c3f5e, 0xe8eaec, false), Y, 'Passenger seats (2 + 2)', mS);
  /* Gepäckfächer mit Lichtband */
  const prof = [[1.32, 0.61], [1.02, 0.61], [0.60, 0.64], [0.53, 0.72], [0.52, 0.96], [0.80, 1.03], [1.32, 1.03]];
  const shp = new T.Shape(); prof.forEach((p, i) => i ? shp.lineTo(p[0], p[1]) : shp.moveTo(p[0], p[1]));
  const B = [], LS = [], PS = [];
  [[5.6, 14.0], [14.05, 23.0]].forEach(r => SIDES.forEach(s => {
    const g = new T.ExtrudeGeometry(shp, { depth: r[1] - r[0], bevelEnabled: false }); g.rotateY(PI / 2); g.scale(1, 1, -1); g.translate(r[0], 0, 0);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = Math.abs(p.getZ(i)), y = p.getY(i); p.setZ(i, Math.min(z, halfW(x, y, 0.07)) * s); }
    const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.18, (p.getY(i) - 0.59) / 0.46);
    g.computeVertexNormals(); B.push(g);
    /* Passagier-Service-Einheit unter dem Fach: Leselampen, Luftdüsen, Anzeigen */
    PS.push(gridGeo(stepsBy(r[0], r[1], 0.5), [0.66, 0.92], (x, z) => [x, 0.628 - (z - 0.66) * 0.07, z * s], { uv: (x, z) => [x / 0.787, (z - 0.66) / 0.26] }));
    LS.push(box(r[1] - r[0], 0.02, 0.06, (r[0] + r[1]) / 2, 1.05, 0.68 * s));
  }));
  c.add(merge(B), c.m(0xffffff, { map: BIN, metal: 0, rough: 0.5, glow: 0xeceae4, gi: 0.16 }), null, 'Overhead bins');
  c.add(merge(PS), c.m(0xffffff, { map: PSU, metal: 0, rough: 0.6, glow: 0xdedcd6, gi: 0.1 }), null, 'Passenger service units');
  c.add(merge(LS), c.m(0xfff1dc, { glow: 0xfff1dc, gi: 1.6, metal: 0, rough: 1 }), null, 'Ceiling lights');
  c.add(gridGeo(stepsBy(CKR + CKX, 24.7, 0.6), range(-0.62, 0.62, 6), (x, z) => [x, 1.19 - 0.12 * Math.pow(z / 0.62, 2), z]), c.m(0xf2f0ea, { metal: 0, rough: 0.7, glow: 0xf6f0e4, gi: 0.32, side: T.DoubleSide }), null, 'Ceiling panels');
  /* Bordküche rechts hinter der Servicetür, Garderobe links, hinten Toilette und Küchenschrank, Rückwand der Kabine */
  const wall = (x0, x1, z0, z1, top) => gridGeo([0, 1, 2, 3, 4, 5], [0, 1], (i, v) => { const q = [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0], [x0, z0]][i], y = lerp(FLOOR, top, v); return [q[0], y, Math.sign(q[1]) * Math.min(Math.abs(q[1]), halfW(q[0], y, 0.06))]; });
  c.add(merge([wall(5.02, 5.52, -0.34, -1.3, 1.02), wall(23.35, 24.65, -0.30, -1.3, 1.02)]), c.m(0xbfc6cd, { metal: 0.5, rough: 0.35 }), null, 'Galleys');
  c.add(merge([0, 1, 2].map(i => rbox(0.012, 0.42, 0.26, 0.004, 5.008, -0.28 + (i > 1 ? 0.48 : 0), -0.52 - (i % 2) * 0.3))), c.m(0x8e969e, { metal: 0.7, rough: 0.35 }), null, 'Galley trolleys and ovens');
  c.add(wall(4.86, 5.36, 0.34, 1.3, 1.02), c.m(0x33475f, { metal: 0, rough: 0.8 }), null, 'Wardrobe');
  c.add(merge([wall(23.35, 24.65, 0.30, 1.3, 1.02), box(0.02, 1.55, 0.5, 23.34, 0.10, 0.62)]), c.m(0xe2e4e6, { metal: 0.05, rough: 0.5 }), null, 'Lavatory');
  c.add(gridGeo([FLOOR, -0.2, 0.3, 0.8, 1.18], range(-1, 1, 12), (y, u) => [24.72, y, u * halfW(24.72, y, 0.05)]), c.m(0xd9dce0, { metal: 0.05, rough: 0.7 }), null, 'Aft cabin wall');
})();
byId.kabine.facts.push(['In the model', CABIN.y + ' seats, ' + ROWS.length + ' rows']);

/* ====================== FRACHTRÄUME ====================== */
c = comp({
  id: 'fracht', name: 'Baggage compartments', short: 'Baggage', cat: 'Cabin and cargo', ata: '25-50', color: 0xaeb8c1, clip: true, recv: true, anchor: [26.0, 0.3, 0.7],
  text: 'The main compartment lies behind the cabin at floor level, ahead of the aft pressure bulkhead: 12.4 m³, high enough to stand in, loaded through a large door on the left. Two low compartments under the cabin floor add 4.4 m³. Everything is loaded by hand; containers do not fit. The aft baggage lies far behind the centre of gravity, so its weight matters a lot for the trim. The compartments have smoke detectors and a fire extinguishing system.',
  facts: [['Aft compartment', '12.4 m³, door on the left'], ['Under the floor', '4.4 m³, two doors on the left'], ['Loading', 'loose (bulk), by hand'], ['Fire', 'smoke detection and extinguishing']],
  parts: ['Aft baggage compartment', 'Compartments under the floor', 'Loose baggage', 'Nets']
});
(function () {
  const F = [], W2 = [];
  F.push(gridGeo(stepsBy(8.6, 15.2, 0.4), [-1, 1], (x, u) => [x, CFLOOR, u * halfW(x, CFLOOR, 0.03)]), gridGeo(stepsBy(24.8, 27.1, 0.3), [-1, 1], (x, u) => [x, FLOOR, u * halfW(x, FLOOR, 0.05)]));
  W2.push(gridGeo(stepsBy(24.8, 27.1, 0.3), range(-0.45, PI + 0.45, 24), (x, t) => { const p = fpt(x, t, -0.07); return [x, Math.min(p[1], 1.15), p[2]]; }));
  c.add(merge(F), c.m(0x5a646f, { metal: 0.4, rough: 0.6 }), null, 'Compartment floor');
  const bags = []; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, COL = [0x2b3a4e, 0x6b2f2f, 0x3d3d3d, 0x7a6a4f, 0x24485a];
  for (let i = 0; i < 46; i++) bags.push(tint(rbox(0.48 + rnd() * 0.2, 0.20 + rnd() * 0.06, 0.32 + rnd() * 0.08, 0.05, 8.9 + (i % 23) * 0.27, CFLOOR + 0.12 + (i > 22 ? 0.22 : 0), (rnd() - 0.5) * (i > 22 ? 0.8 : 0.45), { ry: rnd() * 0.4 }), COL[i % 5]));
  for (let i = 0; i < 44; i++) { const lay = Math.floor(i / 11), col = i % 11; bags.push(tint(rbox(0.55 + rnd() * 0.15, 0.24 + rnd() * 0.06, 0.38 + rnd() * 0.08, 0.05, 25.2 + (col % 4) * 0.5, FLOOR + 0.16 + lay * 0.28, (Math.floor(col / 4) - 1) * 0.52 + (rnd() - 0.5) * 0.1, { ry: (rnd() - 0.5) * 0.4 }), COL[(i * 3) % 5])); }
  c.add(merge(bags), c.m(0xffffff, { metal: 0, rough: 0.8, vc: true }), null, 'Loose baggage');
  c.add(merge([box(0.02, 0.42, 1.0, 8.65, CFLOOR + 0.22, 0), box(0.02, 0.42, 1.0, 15.15, CFLOOR + 0.22, 0), box(0.02, 1.5, 1.7, 24.95, FLOOR + 0.78, 0)]), c.m(0x7a8a5a, { metal: 0, rough: 0.9, op: 0.45 }), null, 'Nets');
  c.add(merge(W2), c.m(0xd7dadb, { metal: 0, rough: 0.8, side: T.DoubleSide }), null, 'Compartment lining', { recv: false });
})();
/* ====================== SYSTEME ====================== */
/* Strömungsanzeige: wandernde Streifen entlang der Leitungen (uv.x = Bogenlänge in m) */
const FLOW = (function () {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 4; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#000'); g.addColorStop(0.5, '#000'); g.addColorStop(0.78, '#fff'); g.addColorStop(0.86, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 128, 4); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1.4, 1); return t;
})();
const FLOWMATS = [];
function flowMat(cc, col, key, o) { const m = cc.m(col, Object.assign({ metal: 0.35, rough: 0.45, glow: col, gi: 0 }, o)); m.emissiveMap = FLOW; m.userData.flowKey = key; m.userData.noHi = false; FLOWMATS.push(m); return m; }
const onW = (s, f, h, side) => sideV(fv(W, s, f, h || 0), side || 1);
const engP = (s, y, z, side) => V(XE + s, YE + y, (ZE + z) * side);     // Punkt relativ zum Triebwerk (z nach aussen)
const PIPE = { feed: [], hyd: {} };

/* Weg vom Triebwerk durch den Pylon in den hinteren Geräteraum: k versetzt parallele Leitungen */
const viaPylon = (side, k) => [V(27.75 + 0.28 * k, 0.62, 1.95 * side), V(27.75 + 0.28 * k, 0.58, 1.25 * side), V(27.9 + 0.28 * k, 0.45, 0.95 * side)];

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [18.6, -0.6, 5.6],
  text: 'Three tanks: one in each wing and the centre tank in the centre wing box. Next to the wing root sits a collector tank on each side. Ejector pumps without moving parts keep it full, and from there a main ejector feeds the engine. Two electric boost pumps start automatically when the feed pressure is low. Centre tank fuel is transferred into the wing tanks. Because the engines sit at the tail, the feed lines run a long way through the fuselage. The APU is fed from the left collector tank. A crossflow pump corrects an imbalance between the wings.',
  facts: [['Capacity', 'approx. 10,990 L (8,890 kg)'], ['Wing tanks', 'approx. 4,200 L each'], ['Centre tank', 'approx. 2,590 L'], ['Feed', 'ejector pumps, 2 electric boost pumps as backup'], ['Refuelling', 'single point, right wing root']],
  parts: ['Wing tanks', 'Centre tank', 'Collector tanks', 'Vent tanks', 'Boost pumps', 'Engine feed lines', 'Crossflow pump', 'APU line', 'Refuelling coupling']
});
const FUEL = { mats: [], plane: new T.Plane(V(0, -1, 0), 2), y0: -1.52, y1: -0.62 };
const setFuel = () => { FUEL.plane.constant = lerp(FUEL.y0, FUEL.y1, A.fuel / 100); };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; FUEL.mats.push(mFuel); mFuel.userData.fuel = true;
  const T1 = [[0, SB, 'Centre tank'], [SB + 0.03, 10.0, 'Wing tank'], [10.05, 11.0, 'Vent tank']];
  T1.forEach((t, i) => {
    const g = foilGeo(W, stepsBy(t[0], t[1], 0.6), 0.16, 0.6, { sc: 0.86, nF: 8 }), gb = both(g);
    c.add(gb, shell, null, t[2] + (i ? ' (left and right)' : ''));
    if (i < 2) c.add(gb, mFuel, null, t[2] + ', fuel');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const col = onW(1.85, 0.52, -0.2, side);
    P.push(rbox(0.42, 0.24, 0.5, 0.04, col.x, col.y + 0.04, col.z), cyl(0.06, 0.06, 0.2, 'x', col.x + 0.34, col.y - 0.02, col.z, 12));
    PIPE.feed.push(tube([col, V(20.35, -1.05, 1.05 * side), V(21.5, -1.12, 0.62 * side), V(25.6, -1.1, 0.62 * side), V(27.2, -0.75, 0.75 * side)].concat(viaPylon(side, 0).reverse(), [engP(1.9, -0.1, -0.42, side), engP(1.8, -0.36, -0.10, side)]), 0.028));
    L.push(tube([V(16.9, -1.12, 0.25 * side), V(17.4, -1.16, 0.9 * side), col], 0.024));                         // Mitteltank -> Flügeltank
  });
  L.push(tube([onW(1.85, 0.52, -0.2, 1), V(18.6, -1.3, 0.6), V(18.6, -1.3, -0.6), onW(1.85, 0.52, -0.2, -1)], 0.026));       // Querverbindung
  L.push(tube([V(21.5, -1.12, 0.62), V(25.6, -1.02, 0.40), V(28.0, -0.8, 0.30), V(30.0, -0.35, 0.22), V(31.6, 0.05, 0.12)], 0.018));   // APU-Leitung
  const rc = onW(1.75, 0.10, -0.9, -1);
  L.push(tube([rc, onW(2.3, 0.35, -0.4, -1), onW(7.5, 0.35, -0.3, -1)], 0.024), tube([onW(2.3, 0.35, -0.4, -1), V(16.6, -1.22, 0), onW(2.3, 0.35, -0.4, 1), onW(7.5, 0.35, -0.3, 1)], 0.024));
  PIPE.feed.forEach(g => L.push(g));
  c.add(merge(L), mL, null, 'Fuel lines');
  P.push(box(0.26, 0.08, 0.20, rc.x, rc.y - 0.02, rc.z), cyl(0.09, 0.09, 0.2, 'z', 18.6, -1.3, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Collector tanks, boost pumps, crossflow pump, refuelling coupling');
})();

/* ====================== HYDRAULIK: SYSTEME 1, 2 UND 3 ====================== */
/* Stellzylinder-Positionen je Verbraucher und System */
const ACT = { 0: [], 1: [], 2: [] };
(function () {
  const add = (k, p, ax) => ACT[k].push({ p, ax: ax || 'x' });
  SIDES.forEach(side => {
    add(side > 0 ? 0 : 1, onW(8.75, 0.66, 0, side)); add(2, onW(9.25, 0.66, 0, side));                                  // Querruder: links 1 + 3, rechts 2 + 3
    [[0, 2], [1, 0], [2, 1], [3, 0]].forEach(q => { const r = SPOIL_S[q[0]], s = (r[0] + r[1]) / 2; add(q[1], sideV(fv(W, s, spF0(s) - 0.04, 0.35), side)); });   // Spoiler
    [0, 1, 2].forEach(k => add(k, sideV(fv(HT, 0.40 + k * 0.32, 0.60, 0), side)));                                      // Höhenruder: je drei Einheiten
  });
  [0, 1, 2].forEach(k => add(k, fv(VT, 0.75 + k * 0.6, 0.60, 0)));                                                     // Seitenruder: drei Einheiten
})();
const HYD = [
  { id: 'hyd_g', name: 'Hydraulic system 1', short: '1', col: 0x3fbf5f, k: 0,
    text: 'System 1 belongs to the left engine. Pump 1A is driven by that engine and runs all the time; the electric pump 1B is the backup and starts by itself as soon as the flaps leave position 0. The system supplies the rudder, both elevators, the left aileron, some of the spoilers and the left thrust reverser. All three systems are fully separate and never exchange fluid.',
    facts: [['Pressure', '3,000 psi (207 bar)'], ['Pump 1A', 'driven by the left engine'], ['Pump 1B', 'electric, automatic with flaps out'], ['Users', 'rudder, elevators, left aileron, spoilers, left reverser']],
    parts: ['Engine-driven pump 1A', 'Electric pump 1B', 'Reservoir', 'Lines', 'Power control units'] },
  { id: 'hyd_b', name: 'Hydraulic system 2', short: '2', col: 0x4d7dff, k: 1,
    text: 'System 2 belongs to the right engine. Pump 2A is engine-driven, the electric pump 2B is the backup with the same automatic logic. It supplies the rudder, both elevators, the right aileron, some of the spoilers, the outboard wheel brakes and the right thrust reverser. After an emergency gear extension it helps to push the main gear into the lock.',
    facts: [['Pressure', '3,000 psi (207 bar)'], ['Pump 2A', 'driven by the right engine'], ['Pump 2B', 'electric, automatic with flaps out'], ['Users', 'rudder, elevators, right aileron, spoilers, outboard brakes, right reverser']],
    parts: ['Engine-driven pump 2A', 'Electric pump 2B', 'Reservoir', 'Lines', 'Power control units'] },
  { id: 'hyd_y', name: 'Hydraulic system 3', short: '3', col: 0xffd23f, k: 2,
    text: 'System 3 has only electric pumps, so it does not depend on one particular engine. Pump 3A runs all the time. Pump 3B helps when the flaps are out, and after a total loss of generators it is driven by the air-driven generator (ADG). System 3 supplies the landing gear, the nose wheel steering, the inboard brakes and one unit on every primary flight control. So with the ADG alone the aircraft can still be flown.',
    facts: [['Pressure', '3,000 psi (207 bar)'], ['Pumps', '3A and 3B, both electric'], ['Emergency', '3B from the ADG'], ['Users', 'landing gear, nose wheel steering, inboard brakes, all primary flight controls']],
    parts: ['Electric pumps 3A and 3B', 'Reservoir', 'Lines', 'Power control units', 'Air-driven generator'] }
];
const RAT = { pv: null, blades: null };
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: 'Hydraulics ' + h.short, cat: 'Systems', ata: '29', color: h.col, vis: false, clip: true, text: h.text, facts: h.facts, parts: h.parts, anchor: [h.k < 2 ? 28.5 : 20.6, h.k < 2 ? -0.2 : -0.9, [0.5, -0.5, 0][h.k]] });
  const k = h.k, res = [V(28.45, -0.42, 0.42), V(28.45, -0.42, -0.42), V(20.75, -1.05, 0)][k], zk = [0.26, -0.26, 0][k], yk = -0.80, L = [], P = [];
  const mL = flowMat(c, h.col, h.id), mC = c.m(h.col, { metal: 0.5, rough: 0.35 });
  if (k < 2) L.push(tube([res, V(27.9, -0.78, zk), V(26.5, yk, zk), V(18.4, yk, zk)], 0.02));                       // Hauptstrang unter dem Boden nach vorn
  else L.push(tube([res, V(20.4, yk, 0), V(18.4, yk, 0)], 0.02), tube([res, V(22.0, -0.95, 0), V(26.5, yk, 0), V(28.2, -0.5, 0), V(29.6, 0.3, 0)], 0.02));
  SIDES.forEach(side => {
    if (k < 2 && side !== (k ? -1 : 1)) return L.push(tube([V(18.4, yk, zk), V(18.7, -0.98, 0.9 * side), onW(2.4, 0.60 + 0.02 * k, 0.1, side), onW(6.2, 0.60 + 0.02 * k, 0, side)], 0.016));
    const pts = [V(18.4, yk, zk), V(18.7, -0.98, 0.9 * side)]; stepsBy(2.4, 9.2, 0.9).forEach(s => pts.push(onW(s, 0.60 + 0.02 * k, 0.1 - 0.1 * k, side)));
    L.push(tube(pts, 0.018));
  });
  /* durch die Seitenflosse zum Seitenruder und in die Höhenflosse */
  L.push(tube([k < 2 ? res : V(29.6, 0.3, 0), V(30.6, 0.55, zk * 0.4), fv(VT, 0.75, 0.52 + 0.03 * k, 0), fv(VT, 1.9, 0.52 + 0.03 * k, 0), fv(VT, 2.75, 0.56 + 0.03 * k, 0)], 0.016));
  SIDES.forEach(side => L.push(tube([fv(VT, 2.75, 0.56 + 0.03 * k, 0), sideV(fv(HT, 0.2, 0.56, 0), side), sideV(fv(HT, 0.40 + k * 0.32, 0.56, 0), side)], 0.014)));
  ACT[k].forEach(a => P.push(cyl(0.035, 0.035, 0.24, a.ax, a.p.x - 0.06, a.p.y, a.p.z, 10)));
  if (k < 2) {                                                          // Triebwerkspumpe und Elektropumpe
    const side = k ? -1 : 1, edp = engP(1.80, -0.36, 0.09 * side, side);
    L.push(tube([edp, engP(2.0, -0.1, -0.45, side)].concat(viaPylon(side, 1), [res]), 0.02));
    P.push(cyl(0.06, 0.06, 0.2, 'x', edp.x, edp.y, edp.z, 12), cyl(0.075, 0.075, 0.28, 'x', 29.2, -0.55, 0.30 * side, 14));
    L.push(tube([V(29.2, -0.55, 0.30 * side), res], 0.016));
    if (k === 1) SIDES.forEach(s2 => L.push(tube([V(20.3, yk, zk), V(19.9, -0.86, 1.0 * s2), V(19.62, -1.15, 1.95 * s2)], 0.013)));
  } else {
    P.push(cyl(0.075, 0.075, 0.28, 'x', 21.25, -1.12, 0.24, 14), cyl(0.075, 0.075, 0.28, 'x', 21.25, -1.12, -0.24, 14));
    SIDES.forEach(side => L.push(tube([V(21.25, -1.12, 0.24 * side), res], 0.016), tube([V(20.2, yk, 0), V(19.85, -0.84, 1.0 * side), V(19.58, -1.12, 1.95 * side)], 0.016)));
    L.push(tube([V(18.4, yk, 0), V(15.2, -0.78, 0.12), V(7.0, -0.78, 0.12), V(3.0, -0.78, 0.12), V(GEAR.NP.x, -0.82, 0.08)], 0.016));
  }
  P.push(cyl(0.13, 0.13, 0.34, k < 2 ? 'y' : 'x', res.x, res.y, res.z, 18));
  c.add(merge(L), mL, null, 'Lines, system ' + h.short);
  c.add(merge(P), mC, null, 'Reservoir, pumps, actuators, system ' + h.short);
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrics and avionics bay', short: 'Electrics', cat: 'Systems', ata: '24', color: 0xb48cff, vis: false, clip: true, anchor: [5.6, -0.95, 0.7],
  text: 'An integrated drive generator (IDG) on each engine turns at a constant 12,000 rpm and gives 115 V AC at 400 Hz; the APU drives a third generator. Bus priority is automatic: if one generator fails, another takes over its bus. Four transformer rectifier units (TRU) make 28 V DC. Two batteries, one in the nose and one at the tail, carry the most important loads for a short time. If all AC power is lost in flight, the air-driven generator (ADG) drops out of the right side of the nose: a small propeller in the airstream feeds the essential bus, hydraulic pump 3B, slats, flaps and pitch trim.',
  facts: [['Generators', '2 IDG and 1 APU generator, 40 kVA each'], ['Alternating current', '115 V, 400 Hz'], ['Direct current', '28 V from 4 TRUs'], ['Batteries', '24 V: 17 Ah main, 43 Ah APU'], ['Emergency', 'air-driven generator, 15 kVA'], ['External power', 'receptacle at the front right']],
  parts: ['Avionics bay', 'Transformer rectifier units', 'Main battery', 'APU battery', 'Generator cables', 'External power receptacle']
});
const RACKX = [4.75, 5.35, 5.95];
(function () {
  const mR = c.m(0x3a4450, { metal: 0.5, rough: 0.5 }), mW = flowMat(c, 0xb48cff, 'elec'), mB = c.m(0x6b4fb8, { metal: 0.3, rough: 0.5 }), R = [];
  RACKX.forEach(xx => SIDES.forEach(side => R.push(rbox(0.54, 0.44, 0.34, 0.02, xx, -0.96, 0.44 * side))));
  c.add(merge(R), mR, null, 'Equipment racks in the avionics bay');
  c.add(merge([0, 1, 2, 3].map(i => rbox(0.24, 0.18, 0.18, 0.02, 3.3 + (i % 2) * 0.3, -0.98, i < 2 ? 0.32 : -0.32))), c.m(0x7f78a8, { metal: 0.5, rough: 0.4 }), null, 'Transformer rectifier units (4)');
  c.add(merge([rbox(0.26, 0.20, 0.20, 0.02, 0.98, -0.42, 0.24)]), mB, null, 'Main battery, 17 Ah');
  c.add(merge([rbox(0.34, 0.24, 0.24, 0.02, 30.0, -0.32, -0.28)]), mB, null, 'APU battery, 43 Ah');
  const L = [];
  SIDES.forEach(side => {
    L.push(tube([engP(1.42, -0.36, 0.11 * side, side), engP(2.1, -0.15, -0.46, side)].concat(viaPylon(side, 2), [V(27.6, -0.35, 1.02 * side), V(26.0, -0.80, 1.0 * side), V(18.5, -0.80, 1.02 * side), V(6.9, -0.80, 1.02 * side), V(6.2, -0.92, 0.62 * side)]), 0.024));
  });
  L.push(tube([V(31.35, 0.15, -0.2), V(29.8, -0.2, -0.42), V(27.6, -0.6, -0.85), V(26.0, -0.80, -0.92), V(6.9, -0.80, -0.92), V(6.2, -0.92, -0.5)], 0.02));
  L.push(tube([V(3.05, -1.18, -0.42), V(3.6, -1.0, -0.42), V(4.5, -0.92, -0.42)], 0.02), tube([V(0.98, -0.42, 0.24), V(2.2, -0.62, 0.62), V(3.3, -0.86, 0.40), V(4.5, -0.92, 0.42)], 0.016));
  c.add(merge(L), mW, null, 'Generator and feeder cables');
  c.add(rbox(0.24, 0.16, 0.05, 0.015, 3.05, -1.14, -halfW(3.05, -1.14) + 0.012), mB, null, 'External power receptacle');
})();
c = comp({
  id: 'adg', name: 'Air-driven generator (ADG)', short: 'ADG', cat: 'Systems', ata: '24', color: 0xb48cff, label: false, anchor: [1.12, -1.0, -1.02],
  text: 'If all AC generators fail in flight, a small propeller swings out of the right side of the nose into the airflow. It drives a generator that supplies the essential AC bus and pump 3B of hydraulic system 3. The crew can also deploy it by hand; it can only be stowed again on the ground.',
  facts: [['Output', '15 kVA, 115 V, 400 Hz'], ['Deploys', 'automatically when all AC generators are lost in flight, or by hand'], ['Supplies', 'essential AC bus and hydraulic pump 3B']],
  parts: ['Air-driven generator (ADG)', 'ADG propeller']
});
(function () {
  /* Air-Driven Generator: klappt rechts an der Nase in den Fahrtwind */
  const P = V(1.28, -0.70, -0.52), H = V(1.12, -1.00, -1.02), pv = pivot(c.g, P, P.clone().add(V(1, 0, 0)), 1); RAT.pv = pv;
  const mA = c.m(0xc9ced3, { metal: 0.8, rough: 0.35 });
  c.add(merge([rod(P, V(1.28, H.y, H.z), 0.035, 12), cyl(0.075, 0.075, 0.30, 'x', H.x + 0.13, H.y, H.z, 18)]), mA, pv.inner, 'Air-driven generator (ADG)');
  const hub = new T.Group(); hub.position.copy(H).add(V(-0.06, 0, 0)); pv.inner.add(hub); RAT.blades = hub;
  [merge([sph(0.05, 0, 0, 0, 1.4, 1, 1), rbox(0.02, 0.46, 0.05, 0.008, 0, 0, 0)])].forEach(g => { const m = new T.Mesh(g, c.m(0x24292e, { metal: 0.4, rough: 0.5 })); m.userData.sub = 'ADG propeller'; hub.add(m); });
  pv.g.visible = false;
})();

/* ====================== ZAPFLUFT UND KLIMA ====================== */
c = comp({
  id: 'zapfluft', name: 'Bleed air (pneumatics)', short: 'Bleed air', cat: 'Systems', ata: '36', color: 0xff6a3d, vis: false, clip: true, anchor: [15.6, -0.75, 1.9],
  text: 'Each engine gives compressed air from its high-pressure compressor: normally from the 6th stage, at low thrust from the 10th. The ducts meet in the aft equipment bay, where an isolation valve separates left and right. There the packs take their air, so the way is short. Only the wing anti-ice needs long ducts forward to the slats. Leak detection loops along the ducts warn of hot air escaping. The APU can also feed the manifold, on the ground and in flight up to 25,000 ft.',
  facts: [['Extraction', 'HP compressor, 6th and 10th stage'], ['Manifold pressure', 'approx. 45 psi'], ['Users', 'packs, wing and cowl anti-ice, engine start'], ['Coupling', 'isolation valve'], ['Leaks', 'dual detection loops along the ducts']],
  parts: ['Bleed valves', 'Manifold with isolation valve', 'Ducts to the wing', 'APU line', 'Ground connection']
});
(function () {
  const mD = flowMat(c, 0xff6a3d, 'bleed', { metal: 0.6, rough: 0.35 }), L = [], P = [];
  SIDES.forEach(side => {
    const wz = 0.80 * side;
    L.push(tube([engP(1.6, 0.27, -0.05, side), engP(1.9, 0.22, -0.42, side), V(28.62, 0.64, 1.95 * side), V(28.62, 0.60, 1.2 * side), V(28.70, 0.30, 0.45 * side), V(28.70, 0.30, 0.05 * side)], 0.042));
    L.push(tube([V(28.70, 0.30, 0.45 * side), V(28.2, -0.55, 0.72 * side), V(26.4, -0.97, wz), V(21.0, -1.02, wz), V(18.0, -0.84, 0.88 * side), V(15.4, -0.88, 0.92 * side), onW(1.9, 0.055, 0, side), onW(2.2, 0.055, 0, side)], 0.034));
    P.push(rbox(0.16, 0.14, 0.16, 0.03, 28.62, 0.62, 1.62 * side));
  });
  L.push(tube([V(28.70, 0.30, 0.45), V(28.70, 0.30, -0.45)], 0.042));
  L.push(tube([V(31.75, 0.40, 0.05), V(30.6, 0.36, 0.05), V(29.4, 0.34, 0.05), V(28.70, 0.30, 0.05)], 0.036));
  c.add(merge(L), mD, null, 'Bleed ducts');
  P.push(cyl(0.075, 0.075, 0.16, 'z', 28.70, 0.30, -0.12, 14), rbox(0.18, 0.05, 0.18, 0.02, 28.9, FB(28.9) + 0.03, -0.2));
  c.add(merge(P), c.m(0x8a5a40, { metal: 0.6, rough: 0.4 }), null, 'Bleed valves, isolation valve, ground connection');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x57e3c4, clip: true, vis: false, anchor: [29.4, 0.2, 0.7],
  text: 'Both packs stand in the aft equipment bay right behind the pressure bulkhead. Ram air from the inlet at the fin root cools the hot bleed air in heat exchangers, then the air cycle machine cools it further by expansion. The left pack mainly supplies the flight deck, the right one the cabin; each can serve both. The air leaves through the outflow valve in the aft pressure bulkhead. Its opening sets the cabin pressure, controlled by two automatic controllers with a manual backup.',
  facts: [['Packs', '2 air cycle machines in the aft equipment bay'], ['Ram air', 'inlet at the fin root'], ['Cabin altitude', 'caution above 8,500 ft, warning above 10,000 ft'], ['Differential pressure', 'warning above 8.6 psi'], ['Control', '2 automatic controllers, manual backup']],
  parts: ['Pack left and right', 'Heat exchangers', 'Ram air duct', 'Ceiling ducts', 'Flight deck duct', 'Outflow valve']
});
(function () {
  const mU = c.m(0x4e8f84, { metal: 0.5, rough: 0.4 }), mD = flowMat(c, 0x57e3c4, 'pack', { metal: 0.2, rough: 0.5 }), U = [], L = [];
  SIDES.forEach(side => {
    U.push(rbox(0.75, 0.30, 0.36, 0.04, 29.35, -0.05, 0.40 * side), cyl(0.13, 0.13, 0.22, 'z', 29.9, -0.02, 0.36 * side, 18));
    L.push(tube([V(29.0, 0.05, 0.40 * side), V(28.2, 0.5, 0.42 * side), V(27.3, 0.98, 0.36 * side), V(24.7, 1.10, 0.36 * side), V(5.6, 1.10, 0.36 * side)], 0.055, { dens: 2 }));
    [8, 12, 16, 20].forEach(x => L.push(tube([V(x, 1.10, 0.36 * side), V(x, 0.98, 0.84 * side), V(x, 0.55, 1.15 * side)], 0.03)));
  });
  L.push(tube([V(29.0, -0.1, 0.40), V(27.9, -0.62, 0.52), V(26.5, -0.93, 0.40), V(20.9, -0.93, 0.42), V(18.4, -0.78, 0.42), V(6.9, -0.78, 0.30), V(3.6, -0.78, 0.55), V(2.6, -0.55, 0.62)], 0.045));      // Leitung zum Cockpit
  U.push(rbox(0.5, 0.26, 0.7, 0.04, 29.35, 0.32, 0), tubeY(27.62, FT(27.62), 29.2, 0.42));
  U.push(cyl(0.11, 0.11, 0.07, 'x', 27.24, 0.45, -0.55, 20), rbox(0.10, 0.12, 0.12, 0.02, 27.33, 0.45, -0.72));
  function tubeY(x0, y0, x1, y1) { return tube([V(x0, y0, 0), V(28.4, 0.95, 0), V(x1, y1, 0)], 0.055, { rs: 10 }); }
  c.add(merge(U), mU, null, 'Packs, heat exchangers, ram air duct, outflow valve');
  c.add(merge(L), mD, null, 'Air ducts');
})();

/* ====================== APU ====================== */
c = comp({
  id: 'apu', name: 'Auxiliary power unit (APU)', short: 'APU', cat: 'Systems', ata: '49', color: 0xc9b58a, clip: true, anchor: [32.2, 0.75, 0.4],
  text: 'A small gas turbine in the tail cone, in its own fireproof compartment. On the ground it supplies electricity and bleed air, so the aircraft does not need ground equipment. In flight it is a reserve: its generator works up to 41,000 ft, its bleed air up to 25,000 ft, and it can be started up to 37,000 ft. The exhaust leaves through the tail cone. On the ground a fire is extinguished automatically.',
  facts: [['Generator', '40 kVA, up to 41,000 ft'], ['Bleed air', 'up to 25,000 ft'], ['Starting', 'up to 37,000 ft, from the APU battery'], ['Fuel', 'from the left collector tank'], ['Fire protection', 'own compartment, own bottle']],
  parts: ['Gas turbine', 'Gearbox', 'Generator', 'Air intake with door', 'Exhaust pipe', 'Firewall']
});
const APU = { flap: null };
(function () {
  const mA = c.m(0xc9b58a, { metal: 0.7, rough: 0.35 }), mE = c.m(0x5b5f64, { metal: 0.8, rough: 0.4 });
  const XF = 31.0, sF = sec(XF);
  c.add(gridGeo(range(0, 1, 4), TS, (r, t) => { const p = fpt(XF, t, -0.03); return [XF, lerp(sF.yc, p[1], r), p[2] * r]; }), c.m(0x9aa3ab, { metal: 0.6, rough: 0.4, op: 0.55 }), null, 'Firewall');
  c.add(merge([cyl(0.17, 0.20, 0.72, 'x', 32.05, 0.27, 0, 24), rbox(0.28, 0.24, 0.30, 0.04, 31.55, 0.22, 0), cyl(0.085, 0.085, 0.22, 'x', 31.32, 0.20, -0.12, 14), cyl(0.06, 0.06, 0.16, 'x', 31.34, 0.24, 0.12, 12)]), mA, null, 'Gas turbine, gearbox, generator');
  const end = sec(FLEN);
  c.add(merge([tube([V(32.4, 0.27, 0), V(32.9, 0.30, 0), V(FLEN - 0.01, end.yc, 0)], 0.10, { rs: 14 }), tube([V(31.62, 0.30, -0.08), V(31.5, 0.42, -0.26), V(31.45, 0.50, -0.36)], 0.08, { rs: 12 })]), mE, null, 'Exhaust pipe and air intake');
  /* Einlaufklappe rechts oben am Heckkonus, Scharnier vorn */
  const t0 = PI - 0.75, t1 = PI - 0.25, p = pivot(c.g, fv3(31.25, t0, 0.006), fv3(31.25, t1, 0.006), 1); APU.flap = p;
  c.add(gridGeo(stepsBy(31.25, 31.65, 0.08), range(t0, t1, 5), (x, t) => fpt(x, t, 0.007)), c.m(0xe6e8ea, paint({ side: T.DoubleSide })), p.inner, 'APU inlet door');
})();

/* ====================== WASSER, SAUERSTOFF, BRANDSCHUTZ ====================== */
c = comp({
  id: 'wasser', name: 'Water and waste', short: 'Water', cat: 'Systems', ata: '38', color: 0x6fb6ff, vis: false, clip: true, anchor: [23.6, -0.9, 0.5],
  text: 'A potable water tank under the cabin floor supplies the galley and the wash basin; a line brings the water forward. The lavatory at the rear has a waste tank that is emptied on the ground through a service panel on the outside. Heaters protect lines and drains, because outside air at cruise altitude is far below freezing.',
  facts: [['Potable water', 'tank under the floor'], ['Lavatory', 'waste tank, emptied on the ground'], ['Freeze protection', 'heated lines and drains']],
  parts: ['Potable water tank', 'Waste tank', 'Lines', 'Service connections']
});
(function () {
  c.add(merge([cyl(0.15, 0.15, 0.7, 'x', 23.2, -1.02, 0.12, 18), rbox(0.55, 0.30, 0.5, 0.05, 24.2, -1.00, 0.18), box(0.18, 0.02, 0.18, 24.2, FB(24.2) + 0.03, 0.1)]), c.m(0x4f86c6, { metal: 0.5, rough: 0.4 }), null, 'Potable water tank and waste tank');
  const mL = flowMat(c, 0x6fb6ff, 'water', { metal: 0.3, rough: 0.4 });
  c.add(merge([tube([V(22.85, -1.0, 0.12), V(21.8, -0.84, 0.52), V(18.4, -0.76, 0.60), V(6.9, -0.76, 0.60), V(5.6, -0.74, -0.40), V(5.4, -0.45, -0.75)], 0.014), tube([V(23.55, -1.0, 0.12), V(24.0, -0.76, 0.6), V(24.1, -0.2, 0.85)], 0.014)]), mL, null, 'Water lines');
})();
c = comp({
  id: 'sauerstoff', name: 'Oxygen', cat: 'Systems', ata: '35', color: 0x9be86f, vis: false, clip: true, anchor: [7.6, 0.9, -0.8],
  text: 'If cabin pressure is lost, the pilots put on quick-donning masks that are fed from a high-pressure cylinder. For the passengers, chemical generators sit in the service units above the seats. The masks drop when the cabin altitude climbs above about 14,000 ft; pulling a mask starts its generator. Its oxygen lasts long enough for an emergency descent to a level where everybody can breathe normally.',
  facts: [['Cockpit', 'high-pressure cylinder, quick-donning masks'], ['Cabin', 'chemical generators in the service units'], ['Deployment', 'automatic above approx. 14,000 ft cabin altitude']],
  parts: ['Crew bottle', 'Line to the masks', 'Chemical generators']
});
(function () {
  const mB = c.m(0x9be86f, { metal: 0.5, rough: 0.35 }), G = [];
  c.add(merge([cyl(0.09, 0.09, 0.48, 'x', 7.0, -1.02, -0.40, 16), sph(0.09, 7.24, -1.02, -0.40), sph(0.09, 6.76, -1.02, -0.40)]), mB, null, 'Crew oxygen bottle');
  c.add(tube([V(6.7, -1.02, -0.40), V(6.4, -0.78, -0.68), V(4.2, -0.78, -0.70), V(3.0, -0.72, -0.78), V(2.6, -0.25, -0.98)], 0.012), flowMat(c, 0x9be86f, 'oxy'), null, 'Line to the masks');
  ROWS.forEach(x => SIDES.forEach(s => G.push(box(0.16, 0.05, 0.22, x, 0.66, 0.80 * s))));
  c.add(merge(G), c.m(0xd6e8c8, { metal: 0.2, rough: 0.6 }), null, 'Chemical oxygen generators in the service units');
})();
c = comp({
  id: 'brandschutz', name: 'Fire protection', short: 'Fire protection', cat: 'Systems', ata: '26', color: 0xff4f4f, vis: false, clip: true, anchor: [28.0, 0.1, 0.5],
  text: 'Detection loops surround each engine and the APU. When one overheats, a warning light, a red message and the fire bell alert the crew. Pushing the ENG FIRE switch closes the fuel, hydraulic and bleed air valves, switches the generator off and arms the bottles. Two bottles can both be used for either engine. The APU has its own bottle, and the baggage compartments have smoke detectors and an extinguishing system.',
  facts: [['Engines', '2 bottles, each for either engine'], ['APU', '1 bottle, automatic on the ground'], ['Baggage', 'smoke detectors, extinguishing system'], ['Controls', 'ENG FIRE and BOTTLE switches']],
  parts: ['Engine fire bottles', 'APU fire bottle', 'Baggage compartment bottles', 'Extinguishing lines', 'Fire detection loops']
});
(function () {
  const mR = c.m(0xd73a3a, { metal: 0.4, rough: 0.35 }), B = [], L = [];
  SIDES.forEach(side => { B.push(sph(0.10, 27.75, 0.15, 0.20 * side)); L.push(tube([V(27.75, 0.15, 0.20 * side)].concat(viaPylon(side, 0.5).reverse(), [engP(2.0, 0.15, -0.46, side), engP(1.55, 0.40, 0, side)]), 0.012)); });
  B.push(sph(0.09, 30.6, 0.30, 0.22), sph(0.09, 22.2, -1.02, 0.35), sph(0.07, 22.2, -1.05, -0.35));
  L.push(tube([V(30.6, 0.30, 0.22), V(31.2, 0.42, 0.18), V(31.8, 0.50, 0.12)], 0.012), tube([V(22.2, -1.02, 0.35), V(24.0, -0.80, 0.75), V(25.0, -0.76, 0.8), V(25.4, 1.05, 0.40)], 0.012), tube([V(22.2, -1.05, -0.35), V(21.0, -0.86, -0.55), V(18.4, -0.77, -0.55), V(15.0, -0.80, -0.35), V(9.0, -0.80, -0.35)], 0.012));
  SIDES.forEach(side => { const g = new T.TorusGeometry(0.50, 0.007, 6, 48); g.rotateY(PI / 2); g.translate(XE + 1.75, YE, ZE * side); L.push(g); });
  c.add(merge(B), mR, null, 'Fire extinguisher bottles');
  c.add(merge(L), flowMat(c, 0xff4f4f, 'fire'), null, 'Extinguishing lines and detection loops');
})();

/* ====================== SENSOREN UND ANTENNEN ====================== */
c = comp({
  id: 'sensoren', name: 'Sensors and antennas', short: 'Antennas', cat: 'Avionics and lights', ata: '34', color: 0x6c7a88, clip: true, anchor: [8.6, 1.75, 0.1],
  text: 'The weather radar sweeps inside the radome. Pitot-static probes on both sides of the nose measure total and static pressure for two air data computers and the standby instrument. Two angle-of-attack vanes feed the stall protection computer: it switches on continuous ignition, then the stick shaker and finally the stick pusher. The antennas on top and below serve radio, transponder, TCAS, distance measuring, GPS and the radio altimeter.',
  facts: [['Air data', 'pitot-static probes, 2 air data computers'], ['Stall protection', '2 vanes: ignition, shaker, pusher'], ['Navigation', 'VOR/ILS, DME, ADF, GPS, attitude and heading systems'], ['Warnings', 'TCAS, terrain warning (EGPWS)']],
  parts: ['Weather radar', 'Pitot-static probes', 'Angle-of-attack vanes', 'Temperature probe', 'VHF', 'ATC and TCAS', 'DME', 'GPS', 'Radio altimeter']
});
const PROBES = [[1.98, -0.16, 1], [1.98, -0.16, -1], [2.18, -0.30, 1], [2.18, -0.30, -1]], VANES = [[2.62, -0.36, 1], [2.62, -0.36, -1]];
const RADAR = new T.Group();
(function () {
  const mA = c.m(0x2c3440, { metal: 0.4, rough: 0.45 }), mW = c.m(0xf2f4f6, paint()), mP = c.m(0xb7c0c8, { metal: 0.9, rough: 0.25 });
  RADAR.position.set(0.72, -0.60, 0); c.g.add(RADAR);
  const ri = new T.Group(); ri.position.set(-0.72, 0.60, 0); RADAR.add(ri);
  c.add(merge([cyl(0.25, 0.25, 0.03, 'x', 0.55, -0.60, 0, 32), box(0.16, 0.06, 0.06, 0.64, -0.60, 0)]), mA, ri, 'Weather radar antenna');
  c.add(box(0.12, 0.26, 0.26, 0.80, -0.58, 0), mA, null, 'Radar transceiver');
  const blade = (xx, t, h, len, thick) => {
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len * 0.95, h); s.lineTo(len * 0.55, h); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: thick || 0.03, bevelEnabled: false }); g.translate(-len / 2, -0.02, -(thick || 0.03) / 2);
    const p = fpt(xx, t, 0), n = fnorm(xx, t), zA = V(1, 0, 0).cross(n);
    g.applyMatrix4(new T.Matrix4().makeBasis(V(1, 0, 0), n, zA).setPosition(p[0], p[1], p[2])); return g;
  };
  const top = PI / 2, bot = -PI / 2, A2 = [];
  [[5.2, top, 0.05, 0.24], [7.4, top, 0.24, 0.36], [9.4, top, 0.06, 0.2], [20.6, top, 0.24, 0.36], [6.3, bot, 0.07, 0.2], [8.2, bot, 0.24, 0.36], [7.2, bot, 0.09, 0.16], [22.9, bot, 0.09, 0.18]].forEach(a => A2.push(blade(a[0], a[1], a[2], a[3])));
  c.add(merge(A2), mW, null, 'Antennas (VHF, ATC, TCAS, DME, marker)');
  c.add(merge([sph(0.16, 11.2, FT(11.2), 0, 1.5, 0.2, 0.9), sph(0.10, 6.4, FT(6.4), 0, 1.2, 0.2, 1), box(0.2, 0.02, 0.16, 24.6, FB(24.6) - 0.005, 0.3), box(0.2, 0.02, 0.16, 24.6, FB(24.6) - 0.005, -0.3)]), mW, null, 'GPS and ADF antennas, radio altimeter antennas');
  const P = [];
  PROBES.forEach(q => {
    const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0), e = b.clone().addScaledVector(fnorm(q[0], t), 0.10);
    P.push(rod(b, e, 0.014, 6), cyl(0.010, 0.010, 0.22, 'x', e.x - 0.10, e.y, e.z, 8));
  });
  VANES.forEach(q => { const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0.002), n = fnorm(q[0], t); P.push(rod(b, b.clone().addScaledVector(n, 0.012), 0.045, 18), rod(b, b.clone().addScaledVector(n, 0.06), 0.008, 6), box(0.10, 0.03, 0.012, b.x + 0.05, b.y + n.y * 0.06, b.z + n.z * 0.06)); });
  { const t = tOf(2.4, -0.55, -1), b = fv3(2.4, t, 0), n = fnorm(2.4, t); P.push(rod(b, b.clone().addScaledVector(n, 0.09), 0.018, 8)); }
  c.add(merge(P), mP, null, 'Pitot-static probes, angle-of-attack vanes, temperature probe');
})();

/* ====================== AUSSENBELEUCHTUNG ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xff5a5a, label: false, anchor: [22.6, 0.4, 12.4],
  text: 'Navigation lights show the direction of flight: red left, green right, white at the tail. White strobe lights at the wingtips and tail and red beacons on top and bottom make the aircraft visible. Landing lights sit in the wing roots and on the nose gear, together with the taxi lights. Logo lights shine on the fin, inspection lights on the wing leading edge and the engine inlets.',
  facts: [['Navigation lights', 'red left, green right, white aft'], ['Strobe', 'white, wingtips and tail'], ['Beacon', 'red, top and bottom'], ['Landing lights', 'wing roots and nose gear']],
  parts: ['Navigation lights', 'Strobes', 'Beacons', 'Landing lights', 'Logo lights', 'Wing inspection lights']
});
const LIGHTS = [];
(function () {
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 128;
  const x = cvs.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(255,255,255,.7)'); gr.addColorStop(0.45, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const glowTex = new T.CanvasTexture(cvs);
  const add = (p, col, kind, size, nm) => {
    const m = c.m(col, { glow: col, gi: 0.15, metal: 0.1, rough: 0.2 }); m.userData.noHi = true;
    /* kleine Linsen statt Kugeln: Landescheinwerfer 11 cm, Warnblinker als flache Kuppel, Positions- und Blitzlichter 4 cm */
    const r = kind === 'land' ? 0.055 : kind === 'beacon' ? 0.038 : 0.02;
    c.add(kind === 'beacon' ? sph(r, p.x, p.y, p.z, 1.7, 0.9, 1, 14, 10) : sph(r, p.x, p.y, p.z, 1.5, 1, 1, 12, 8), m, null, nm);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: col, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false }));
    sp.position.copy(p); sp.scale.setScalar(size); sp.raycast = () => {}; sp.visible = false; c.g.add(sp);
    LIGHTS.push({ m, sp, kind, col, size });
  };
  SIDES.forEach(side => {
    const tip = sideV(fv(W, TIP - 0.04, 0.04, 0), side); tip.x -= 0.04;
    add(tip, side > 0 ? 0xff2a2a : 0x2aff6a, 'nav', 2.2, side > 0 ? 'Red navigation light' : 'Green navigation light');
    add(tip.clone().add(V(0.3, 0.03, 0)), 0xffffff, 'strobe', 6, 'Strobe');
    add(sideV(fv(W, 1.75, 0.01, 0), side), 0xfff3d6, 'land', 4.5, 'Landing lights');
    add(sideV(fv(HT, 1.2, 0.35, -1.0), side), 0xfff3d6, 'logo', 2.0, 'Logo lights');
    add(V(13.4, 0.05, side * (halfW(13.4, 0.05) + 0.01)), 0xfff3d6, 'scan', 1.6, 'Wing inspection light');
  });
  add(V(FLEN + 0.012, sec(FLEN).yc + 0.185, 0), 0xffffff, 'nav', 1.8, 'White tail light');
  add(V(FLEN + 0.012, sec(FLEN).yc - 0.185, 0), 0xffffff, 'strobe', 4.5, 'Tail strobe');
  add(V(14.2, FT(14.2) + 0.012, 0), 0xff2a1a, 'beacon', 3.0, 'Upper beacon');
  add(V(17.6, -1.79, 0), 0xff2a1a, 'beacon', 3.0, 'Lower beacon');
})();
/* ====================== EIS- UND REGENSCHUTZ (ATA 30) ======================
   Beheizte Vorflügelnasen 1 bis 3 mit Piccolo-Rohren (fahren mit den Vorflügeln aus), Einlauflippen der Triebwerke,
   beheizte Cockpitscheiben und Sonden. Die Flächen glühen, solange die Heizung arbeitet. */
c = comp({
  id: 'eisschutz', name: 'Ice and rain protection', short: 'Ice protection', cat: 'Systems', ata: '30', color: 0xff70d0, vis: false, clip: true, anchor: [18.9, -0.6, 7.6],
  text: 'Hot bleed air keeps the wing leading edges with their slats and the inlet lips of both engines free of ice. Two ice detectors warn the crew. Clean wings matter a lot here: the CRJ wing is very sensitive to roughness on the leading edge, and even a thin layer of frost can cost much of the maximum lift. The horizontal tail has no ice protection. Windshields, side windows and probes are heated electrically; two wipers remove rain.',
  facts: [['Wing', 'bleed air, all slats'], ['Engines', 'bleed air, inlet lips'], ['Tail', 'not heated'], ['Windows', 'electric, against ice and fogging'], ['Probes', 'electric'], ['Before take-off', 'wing free of ice, snow and frost']],
  parts: ['Piccolo tubes', 'Heated slat leading edges', 'Inlet lips', 'Windshield heating', 'Probe heating', 'Windshield wipers']
});
const ICE = { wing: [], eng: [], heat: [] };
(function () {
  const glow = (col, op) => { const m = c.m(col, { metal: 0.1, rough: 0.45, op, glow: 0xff2aa0, gi: 0 }); m.userData.noHi = false; return m; };
  /* 1 Flügel: eigene Gelenke mit derselben Achse wie die Vorflügel 3 bis 5, damit die Heizzone mitfährt */
  const mN = glow(0xff8fd8, 0.42), mP = flowMat(c, 0xff70d0, 'wai', { metal: 0.5, rough: 0.35 });
  ICE.wing.push(mN);
  [0, 1, 2].forEach(i => {
    const r = SLAT_S[i], g = foilGeo(W, stepsBy(r[0] + 0.05, r[1] - 0.05, 0.6), 0, 0.055, { sc: 1.07, nF: 6, caps: false });
    SIDES.forEach(side => {
      const sp = ANIM.slats[i * 2 + (side > 0 ? 0 : 1)], p = pivot(c.g, sp.A, sp.A.clone().add(sp.ax), sp.side); ANIM.slats.push(p);
      c.add(sideGeo(g, side), mN, p.inner, 'Heated slat leading edge ' + (i + 1) + (side > 0 ? ' left' : ' right'));
      c.add(tube(stepsBy(r[0] + 0.1, r[1] - 0.1, 0.45).map(s => onW(s, 0.05, 0, side)), 0.026), mP, p.inner, 'Slat piccolo tube ' + (i + 1));
    });
  });
  /* Zuleitung vom Pylon zum ersten beheizten Vorflügel */
  const L = [];
  SIDES.forEach(side => L.push(tube([V(15.4, -0.88, 0.92 * side), onW(1.9, 0.07, 0, side), onW(2.3, 0.06, 0, side)], 0.026)));
  /* 2 Triebwerke: Ringkanal in der Einlauflippe, Leitung vom Hochdruckverdichter oben durch die Gondel */
  const mE = glow(0xff8fd8, 0.55); ICE.eng.push(mE);
  SIDES.forEach(side => {
    const g = new T.TorusGeometry(0.565, 0.03, 10, 60); g.rotateY(PI / 2); g.translate(XE + 0.035, YE, ZE * side);
    c.add(g, mE, null, 'Engine intake lip ' + (side > 0 ? '1' : '2'));
    L.push(tube([engP(1.55, 0.28, 0, side), engP(1.45, 0.66, 0, side), engP(0.8, 0.68, 0, side), engP(0.25, 0.60, 0, side), engP(0.06, 0.565, 0, side)], 0.022));
  });
  c.add(merge(L), mP, null, 'Anti-ice bleed ducts');
  /* 3 Cockpitscheiben: dünne Heizfolie knapp über dem Glas; Frontscheiben kräftiger (Eis und Beschlag), Seitenfenster schwach (Beschlag) */
  const fan = (Wn, side, off) => {
    const R = cwRing(Wn, side, 0.03, 14).map(q => [q.x, tOfP(q.x, q.y, q.z)]), n = R.length, pos = [], idx = [], F = 6;
    const cx = R.reduce((m, r) => m + r[0], 0) / n, ct = R.reduce((m, r) => m + r[1], 0) / n;
    for (let k = 0; k <= F; k++) for (let i = 0; i < n; i++) { const f = k / F, p = fpt(lerp(cx, R[i][0], f), lerp(ct, R[i][1], f), off); pos.push(p[0], p[1], p[2]); }
    for (let k = 0; k < F; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n, cc = (k + 1) * n + i, d = (k + 1) * n + (i + 1) % n; idx.push(a, cc, d, a, d, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const mWs = glow(0xff9be0, 0.34), mWf = glow(0xffb5ea, 0.2); ICE.heat.push(mWs, mWf);
  c.add(merge(SIDES.map(side => fan(CWIN[0], side, 0.006))), mWs, null, 'Windshield heating (ice and fogging)', { cast: false });
  c.add(merge([].concat(...SIDES.map(side => CWIN.slice(1).map(Wn => fan(Wn, side, 0.006))))), mWf, null, 'Side window heating (fogging)', { cast: false });
  /* 4 Sonden: Staurohre, Anstellwinkelgeber, statische Anschlüsse */
  const mS = glow(0xff70d0, 0.75), S = []; ICE.heat.push(mS);
  PROBES.forEach(q => {
    const t = tOf(q[0], q[1], q[2]), e = fv3(q[0], t, 0).addScaledVector(fnorm(q[0], t), 0.10);
    S.push(cyl(0.024, 0.024, 0.26, 'x', e.x - 0.11, e.y, e.z, 10));
  });
  VANES.forEach(q => { const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0.05); S.push(box(0.13, 0.045, 0.03, b.x + 0.04, b.y, b.z)); });
  c.add(merge(S), mS, null, 'Probe heating (pitot-static probes, angle-of-attack vanes)', { cast: false });
})();

/* ====================== AVIONIK-RECHNER UND FLUGSCHREIBER ======================
   Einschübe an den Geräteschränken im Avionikraum (Gangseite), farbig nach Aufgabe. Jeder Einschub ist einzeln anklickbar. */
c = comp({
  id: 'rechner', name: 'Avionics units and flight recorder', short: 'Avionics', cat: 'Avionics and lights', ata: '22 23 31 34', color: 0x7fdcff, vis: false, clip: true, anchor: [5.35, -0.9, 0.15],
  text: 'Under the forward cabin floor the computers sit in racks. The Collins Pro Line 4 system puts many functions together in an integrated avionics cabinet: flight control computers for autopilot and flight director, display and warning processing, radios and navigation receivers. Separate units handle stall protection, slats and flaps, spoilers and stabiliser trim. Each important function exists twice. The flight data and voice recorders sit at the tail, where they are most likely to survive an accident.',
  facts: [['System', 'Collins Pro Line 4'], ['Autopilot', '2 flight control computers'], ['Attitude and heading', '2 systems (AHRS) or inertial reference'], ['Navigation', '2 FMS, VOR/ILS, DME, ADF, GPS'], ['Recorders', 'flight data and cockpit voice recorder at the tail']],
  parts: ['Flight control computers', 'EICAS data units', 'Attitude and heading', 'VOR/ILS', 'DME', 'Transponder', 'Radio altimeter', 'Stall protection computer', 'Spoiler and stabiliser control units', 'Slat and flap control unit', 'Recorders']
});
(function () {
  const G = {
    fc: c.m(0x4d7dff, { metal: 0.4, rough: 0.45 }), fg: c.m(0x3fd6ff, { metal: 0.4, rough: 0.45 }), nav: c.m(0x58d68d, { metal: 0.4, rough: 0.45 }),
    ind: c.m(0xffb224, { metal: 0.4, rough: 0.45 }), sys: c.m(0xa79bd0, { metal: 0.4, rough: 0.45 }), com: c.m(0xc5e86c, { metal: 0.4, rough: 0.45 })
  };
  const R = {
    1: [['fc', 'Flight control computer 1 (autopilot)'], ['fg', 'EICAS data concentrator 1'], ['ind', 'Attitude and heading computer 1'], ['ind', 'Air data computer 1'], ['nav', 'VOR/ILS 1 · receiver'], ['nav', 'FMS computer 1']],
    2: [['nav', 'ADF receiver'], ['nav', 'DME 1 · distance measuring'], ['nav', 'ATC 1 · transponder'], ['nav', 'Radio altimeter'], ['com', 'VHF 1 · voice radio'], ['com', 'Audio and interphone unit']],
    3: [['sys', 'Stall protection computer (shaker and pusher)'], ['sys', 'Spoiler and stabiliser control unit 1'], ['sys', 'Slat and flap electronic control unit'], ['sys', 'Proximity sensor unit (gear and doors)'], ['sys', 'Anti-skid and brake control unit'], ['sys', 'Steering control unit']],
    '-1': [['fc', 'Flight control computer 2 (autopilot)'], ['fg', 'EICAS data concentrator 2'], ['ind', 'Attitude and heading computer 2'], ['ind', 'Air data computer 2'], ['nav', 'VOR/ILS 2 · receiver'], ['nav', 'FMS computer 2']],
    '-2': [['nav', 'GPS receiver'], ['nav', 'DME 2 · distance measuring'], ['nav', 'ATC 2 · transponder'], ['nav', 'TCAS computer'], ['com', 'VHF 2 · voice radio'], ['nav', 'EGPWS · terrain warning']],
    '-3': [['sys', 'Generator control unit 1'], ['sys', 'Generator control unit 2'], ['sys', 'Generator control unit APU'], ['sys', 'Spoiler and stabiliser control unit 2'], ['sys', 'Anti-ice and leak detection controller'], ['sys', 'Cabin pressure controller']]
  };
  const XR = RACKX;
  Object.keys(R).forEach(key => {
    const k = +key, side = k > 0 ? 1 : -1, x0 = XR[Math.abs(k) - 1];
    R[key].forEach((u, j) => {
      const col = j % 3, row = Math.floor(j / 3), x = x0 + (col - 1) * 0.165, y = -0.855 - row * 0.20;
      c.add(rbox(0.145, 0.18, 0.06, 0.008, x, y, side * 0.25), G[u[0]], null, u[1]);
    });
  });
  /* Flugschreiber unter dem Kabinenboden hinten, Notsender oben im Heck */
  const mO = c.m(0xff6a00, { metal: 0.2, rough: 0.5 });
  c.add(rbox(0.30, 0.14, 0.16, 0.02, 30.4, 0.10, 0.25), mO, null, 'FDR · flight data recorder');
  c.add(rbox(0.30, 0.14, 0.16, 0.02, 30.4, 0.10, -0.25), mO, null, 'CVR · cockpit voice recorder');
  c.add(rbox(0.3, 0.12, 0.2, 0.02, 28.6, 0.85, 0.12), c.m(0xffd23f, { metal: 0.2, rough: 0.5 }), null, 'ELT · emergency locator transmitter');
})();
/* ====================== SYSTEMFÜHRER NACH ATA-KAPITELN ======================
   Je System: gezeigte Bauteile (comps, deckend), Umfeld (ctx, deckend), Kamera (view), Kurztext, Ablauf, Cockpit, Prüfungswissen
   für die EASA-ATPL-Theorie (021, 022, 040, 050, 062, 081) und Vorführ-Schaltflächen (act). Werte gelten für den CRJ900, gerundet;
   Ausstattung und Zahlen unterscheiden sich je nach Baujahr und Betreiber. Quellen: siehe README. */
const SYSDOC = [
  { id: 'klima', ata: '21', name: 'Air conditioning and pressurisation', col: 0x57e3c4, comps: ['klima', 'zapfluft'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [0.35, 0.42, 0.84], t: [28.6, 0.1, 0], span: 9.5 }, act: ['apu', 'eng'],
    kurz: 'Two packs behind the aft pressure bulkhead turn hot bleed air into cool cabin air. Pressure builds up because air keeps flowing in while the outflow valve lets it out only in a throttled way. The valve sits in the aft pressure bulkhead.',
    ablauf: [
      'Bleed air from the engines or the APU reaches the packs directly in the aft equipment bay.',
      'In the pack a heat exchanger cools the air with ram air, a compressor raises its pressure and temperature, a second heat exchanger cools it again, and in the turbine it expands and becomes very cold (air cycle machine).',
      'Warm bleed air is mixed in until the selected temperature is reached. The left pack mainly supplies the flight deck, the right one the cabin; if one pack fails, the other serves both.',
      'Ducts along the ceiling bring the air to the cabin, a separate duct under the floor to the flight deck.',
      'One of two automatic controllers sets the outflow valve. The crew only enters the landing elevation; the other controller takes over after a failure, and there is a manual mode.'
    ],
    cockpit: 'Overhead panel: PACK switches, temperature selectors for cockpit and cabin, RAM AIR; CABIN PRESS panel with PRESS CONTROL, manual altitude and rate, EMER DEPRESS. Cabin altitude, rate and differential pressure are on the EICAS status page.',
    pruef: [
      'CABIN ALT caution above 8,500 ft and warning above 10,000 ft cabin altitude; passenger masks at about 14,000 ft; DIFF PRESS warning above 8.6 psi.',
      'Safety valves open at a maximum pressure differential; they also let air in when the pressure outside is higher (negative differential, limit −0.5 psi).',
      'Time of useful consciousness (TUC): FL 250 approx. 3–5 min, FL 300 approx. 1–2 min, FL 350 approx. 30–60 s, FL 400 approx. 15–20 s; shorter in a rapid decompression.',
      'Rapid decompression: bang, fog, cold, ear pain. Oxygen masks on first, then emergency descent.',
      'If inflow and outflow are equal, the cabin altitude stays constant. Opening the outflow valve makes the cabin climb.'
    ] },
  { id: 'autoflug', ata: '22', name: 'Autopilot and flight director', col: 0x3fd6ff, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_cruise', 'ph_ldg', 'ph_park'],
    kurz: 'One autopilot with two flight control computers (Collins Pro Line 4). It flies attitude, heading, altitude, speed by pitch, the FMS route and ILS approaches. Most CRJ900 have no autothrottle: the pilots set the thrust by hand, even when the autopilot is flying.',
    ablauf: [
      'On the flight control panel on the glareshield the crew selects heading, altitude, vertical speed or navigation source.',
      'Both flight control computers calculate the commands; one of them is the active source for autopilot and flight director.',
      'The flight director shows the command as magenta bars on the primary flight display (PFD). The autopilot follows the same command.',
      'Servos move the control cables, so the control wheels move visibly.',
      'On an ILS the system captures the localizer first and then the glide slope. In the model: choose approach and look at the PFD from the pilot\'s seat.'
    ],
    cockpit: 'Flight control panel with FD, AP ENG, SPEED, APPR, HDG, NAV, 1/2 BANK, ALT, VS and AP DISC; disconnect button on each control wheel; TOGA buttons on the thrust levers; mode display at the top of the PFD.',
    pruef: [
      'The inner control loop stabilises attitude, the outer loop guides onto heading, altitude or beam.',
      'Fail-passive: a failure disconnects the autopilot without a large deviation. Fail-operational: the landing is completed automatically even after a failure.',
      'Without autothrottle the energy is the pilot\'s job: in ALT hold with too little thrust the autopilot keeps pulling until the stick shaker comes.',
      'Yaw dampers (two channels) work independently of the autopilot against Dutch roll.',
      'The stick shaker disconnects the autopilot automatically.'
    ] },
  { id: 'funk', ata: '23', name: 'Radio and communication', col: 0xc5e86c, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.32, 0.72, 0.62], t: [12.5, 0.2, 0], span: 25 }, act: [],
    kurz: 'Two VHF radios for voice, a third one often for data (ACARS), HF as an option. The blade antennas stand on top and below the fuselage. Added to this are the interphone, the cabin address system and the cockpit voice recorder.',
    ablauf: [
      'The pilots tune all radios on two radio tuning units on the pedestal or through the FMS control units.',
      'On the audio control panel each pilot selects which radio to hear and on which one to transmit.',
      'VHF reaches line of sight: the higher the aircraft, the farther.',
      'ACARS sends short data messages, for example load data and weather, automatically.',
      'The cockpit voice recorder sits at the tail, where it is most likely to survive an accident.'
    ],
    cockpit: 'Radio tuning units and audio panels on the pedestal; push-to-talk switch on each control wheel; EMER call to the cabin on the overhead panel.',
    pruef: [
      'VHF 118–137 MHz, channel spacing 8.33 kHz or 25 kHz; range approx. 1.23 · (√h₁ + √h₂) NM with h in ft.',
      'HF 2–30 MHz, sky wave; higher frequencies by day, lower at night.',
      'Transponder mode A (identity), C (altitude), S (selective, with data exchange). Codes 7500 hijack, 7600 radio failure, 7700 emergency.',
      'Emergency locator transmitter (ELT) on 121.5 and 406 MHz.'
    ] },
  { id: 'elektrik', ata: '24', name: 'Electrical power', col: 0xb48cff, comps: ['elektrik', 'adg'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [-0.62, 0.22, -0.75], t: [9, -0.6, 0], span: 22 }, act: ['ext', 'apu', 'eng', 'rat'],
    kurz: 'Three equal generators of 40 kVA: one integrated drive generator (IDG) per engine and one on the APU. Four transformer rectifiers make direct current, two batteries bridge gaps. If all AC power is lost in flight, the air-driven generator (ADG) drops out of the right side of the nose.',
    ablauf: [
      'On the ground, electricity comes from the APU or from a ground power unit at the receptacle on the front right.',
      'After engine start the IDGs take over automatically. A hydromechanical drive keeps them at 12,000 rpm whatever the engine speed, so the frequency stays at 400 Hz.',
      'If a generator fails, the automatic bus priority connects its bus to another source: AC bus 1 first looks for IDG 1, then the APU, IDG 2 and external power.',
      'Four transformer rectifier units (TRU) supply 28 V DC. The main battery (17 Ah) and the APU battery (43 Ah) cover interruptions and start the APU.',
      'If all AC power is gone, the ADG deploys by itself and feeds with 15 kVA: the AC essential bus, hydraulic pump 3B, slats and flaps and one stabiliser trim channel. In the model: choose cruise under Controls, then press "Air-driven generator".'
    ],
    cockpit: 'Overhead panel ELECTRICAL POWER: IDG disconnect, GEN 1, APU GEN, GEN 2, AC power for the ground unit, BATTERY MASTER, DC SERVICE. ADG handle on the pedestal for manual deployment. The AC and DC electrical pages on EICAS show all buses.',
    pruef: [
      'AC 115/200 V, 400 Hz, three phases; the high frequency allows small, light transformers and motors.',
      'IDG = constant speed drive and generator in one unit. On overheating or low oil pressure it is disconnected; it can only be reconnected on the ground.',
      'A disconnected generator and a disconnected drive are different things: opening the generator breaker is reversible in flight.',
      'A ram air turbine loses power with speed: near the landing speed the ADG gives less and less.',
      'Nickel-cadmium batteries can go into thermal runaway: monitor the temperature.'
    ] },
  { id: 'kabine', ata: '25', name: 'Cabin and emergency equipment', col: 0xe8d3b0, comps: ['kabine', 'sauerstoff'], ctx: ['tueren'], cut: 'oben', view: 'top', act: [],
    kurz: 'Two seats left and two right of one aisle, up to 90 seats. The cabin is 2.55 m wide and 1.89 m high in the aisle. Large bags do not fit into the overhead bins of regional jets, so they are handed over at the aircraft and stowed in the baggage compartment.',
    ablauf: [
      'Boarding is through the front left door over the built-in airstair or a bridge.',
      'Exits: passenger door at the front left, service door at the front right and two overwing exits on each side.',
      'The passenger door sill is so low that no slide is needed: passengers walk down the stair.',
      'Over the wing, passengers climb out onto the wing and slide off over the trailing edge with the flaps extended.',
      'Emergency lights and floor path marking lead to the exits; they have their own batteries.'
    ],
    cockpit: 'Switches for NO SMOKING, SEAT BELTS and EMER LTS on the overhead panel; the DOORS page on EICAS shows every door.',
    pruef: [
      'Evacuation within 90 seconds using half of the exits (CS 25.803).',
      'One flight attendant per 50 passenger seats or part of it: 90 seats need two.',
      'The maximum number of seats follows from the exits, not from the cabin length.',
      'Protective breathing equipment (PBE) for the crew, halon fire extinguishers for cabin fires.'
    ] },
  { id: 'feuer', ata: '26', name: 'Fire protection', col: 0xff4f4f, comps: ['brandschutz'], ctx: ['triebwerk', 'pylone', 'apu', 'fracht'],
    view: { dir: [0.45, 0.42, 0.78], t: [27.2, 0.1, 0.4], span: 14 }, flow: ['fire'], act: [],
    kurz: 'Detection loops report fire or overheat at the engines, the APU and in the main gear bay. Two bottles serve either engine, the APU has its own. The baggage compartments have smoke detectors and an extinguishing system.',
    ablauf: [
      'Two detection loops per zone measure the temperature along their whole length. Both must report before the fire warning comes; this avoids false alarms.',
      'Warning: fire bell, MASTER WARNING, a red message on EICAS and the red ENG FIRE PUSH switch on the glareshield.',
      'The crew sets the thrust lever to idle and shut-off, then pushes ENG FIRE PUSH: fuel, hydraulic and bleed valves close, the generator goes off line and the bottles are armed.',
      'BOTTLE 1 discharges the first bottle. If the warning stays on, the second one follows.',
      'An APU fire on the ground shuts the APU down and discharges its bottle automatically.'
    ],
    cockpit: 'ENG FIRE PUSH and BOTTLE switches on the glareshield, APU FIRE PUSH, CARGO SMOKE PUSH; test panel for the detection loops on the overhead panel.',
    pruef: [
      'Fire classes: A solids, B liquids, C gases, D metals. Water only for class A, halon for A, B and C.',
      'Detection loops: with a eutectic salt the resistance drops with heat, with gas the pressure rises. Smoke detectors are optical or ionising.',
      'Cargo compartment class C: smoke detector, extinguisher that the crew can use from the cockpit, and control of the ventilation.',
      'Brake fire: the fire brigade approaches from the front or rear, not from the side, because rims can burst.'
    ] },
  { id: 'steuerung', ata: '27', name: 'Flight controls', col: 0x4d7dff, comps: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hoehenleitwerk'], ctx: [],
    view: { dir: [0.42, 0.62, 0.66], t: [22, 0.2, 0], span: 31 }, act: ['ctl', 'flaps'],
    kurz: 'Control wheels, columns and pedals move hydraulic power control units (PCU) through cables. Spoilers, slats, flaps and stabiliser trim are controlled electrically. There is no mechanical backup without hydraulics, but every primary control surface is supplied by several of the three systems.',
    ablauf: [
      'Roll: each aileron has two PCUs, the left one from systems 1 and 3, the right one from systems 2 and 3. The multifunction spoilers help, signalled by wire.',
      'Pitch: each elevator has three PCUs, one per system. A feel unit gives the column an artificial force.',
      'Yaw: three PCUs on the rudder. A limiter reduces the travel from 33° at low speed to 4° at high speed.',
      'Trim: a jackscrew with two electric motors tilts the whole stabiliser between +2° and −13°. A clacker sounds when it runs longer than 3 seconds. The captain\'s switch has priority.',
      'High lift: slats and flaps have electric drives with two motors each. With one motor they move at half speed.',
      'After landing all spoilers extend when both main gears carry weight; that puts the load on the wheels.'
    ],
    cockpit: 'Control wheels with split trim switches and STAB TRIM disconnect; ROLL DISC and PITCH DISC handles; SLATS/FLAPS lever 0, 1, 8, 20, 30, 45; FLIGHT SPOILER lever; STAB TRIM CH 1 and CH 2 switches. The F/CTL page on EICAS shows every surface.',
    pruef: [
      'Irreversible controls: air loads do not reach the column, so artificial feel is necessary, and flutter dampers hold the surface if pressure is lost.',
      'Jammed elevator or aileron: disconnect the two sides and fly with the free one.',
      'Runaway stabiliser: hold the column, press the disconnect button on the wheel, switch both trim channels off.',
      'Large rudder deflection at high speed can overload the fin: that is why there is a rudder limiter.',
      'Aileron reversal at high speed: the wing twists; spoilers do not have this problem.'
    ] },
  { id: 'kraftstoff', ata: '28', name: 'Fuel system', col: 0xff9c33, comps: ['kraftstoff'], ctx: ['triebwerk', 'pylone', 'apu'], view: 'top', act: ['eng', 'apu'],
    kurz: 'About 8,890 kg in two wing tanks and a centre tank. Ejector pumps without moving parts feed the engines, electric boost pumps are the backup. The feed lines run through the fuselage to the tail.',
    ablauf: [
      'Refuelling is through a single point at the right wing root; valves stop each tank at the selected quantity.',
      'Scavenge ejectors collect fuel from the wing and keep the collector tank at each wing root full, even in a sideslip or climb.',
      'From the collector tank the main ejector feeds the engine. It works with fuel under pressure from the engine-driven pump.',
      'For the engine start, and when the feed pressure drops, the two electric boost pumps run automatically.',
      'Transfer ejectors move the centre tank fuel into the wing tanks as soon as there is room.',
      'If the wings become unequal, the crossflow pump moves fuel to the lighter side, automatically or by hand. A gravity crossflow valve is the backup.'
    ],
    cockpit: 'FUEL panel: L and R BOOST PUMP, XFLOW AUTO OVERRIDE, L and R XFLOW, GRAVITY XFLOW. Quantities on EICAS, the FUEL page shows pumps and valves.',
    pruef: [
      'Ejector (jet pump, Venturi principle): a fast motive flow draws fuel along. No moving parts, no heat source in the tank.',
      'Fuel in the wing relieves the wing root in flight. That matters more here, because no engines hang under the wing.',
      'Jet A-1: freezing point at most −47 °C, density about 0.8 kg/l.',
      'After a leak do not open the crossflow: the good side would drain through the leak.',
      'Tank vents keep the pressure balanced and are used to protect the structure during refuelling.'
    ] },
  { id: 'hydraulik', ata: '29', name: 'Hydraulics', col: 0x3fbf5f, comps: ['hyd_g', 'hyd_b', 'hyd_y'], ctx: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'],
    view: 'top', act: ['eng', 'eng1', 'yelec', 'rat'],
    kurz: 'Three separate systems at 3,000 psi, each with two pumps. Systems 1 and 2 have an engine-driven pump and an electric backup, system 3 has two electric pumps. In the model system 1 is green, 2 is blue and 3 is yellow.',
    ablauf: [
      'Pump 1A sits on the left engine, pump 2A on the right one. "Engine 1 only" shows that system 2 then has no main pump.',
      'The electric pumps 1B, 2B and 3B are normally on AUTO. They run as soon as the flaps leave 0 and electricity is available: so there is double pressure for take-off and landing.',
      'Pump 3A runs continuously and supplies landing gear, nose wheel steering and the inboard brakes.',
      'Pumps 1B and 2B are fed from the generator of the opposite side. So the loss of one engine does not take both pumps of one system.',
      'If all generators fail, the air-driven generator feeds pump 3B. System 3 then still moves both ailerons, both elevators and the rudder.'
    ],
    cockpit: 'HYDRAULIC panel on the overhead with switches 1B, 2B, 3A, 3B (OFF, AUTO, ON). The HYD page on EICAS shows pumps, pressures, temperatures, brake pressure and fluid quantities.',
    pruef: [
      'Pressure p = F / A: small pistons with high pressure produce large forces. The fluid is practically incompressible.',
      'Three independent systems and no fluid exchange: one leak can empty only one system.',
      'Constant-pressure, variable-delivery pumps (axial piston with swash plate) are standard.',
      'An accumulator smooths pressure peaks and holds pressure for the parking brake.',
      'Hydraulic fluid of the phosphate ester type (Skydrol) is fire-resistant, but irritates the skin and damages paint.'
    ] },
  { id: 'eis', ata: '30', name: 'Ice and rain protection', col: 0xff70d0, comps: ['eisschutz'], ctx: ['zapfluft', 'triebwerk', 'pylone'],
    view: { dir: [-0.72, 0.5, 0.48], t: [17.5, -0.5, 5.0], span: 17 }, act: ['ai', 'eng'],
    kurz: 'Hot bleed air heats the slats and the engine inlet lips, electricity the windows and probes. The horizontal tail is not heated. Two ice detectors warn the crew.',
    ablauf: [
      'The wing anti-ice valves regulate the temperature of the leading edge. The hot air flows through perforated piccolo tubes and leaves through slots.',
      'The cowl anti-ice valves lead bleed air into the inlet lips of the engines.',
      'An ICE message comes from two ice detectors at the nose: amber when the protection is off, green when it is on.',
      'Leak detection loops along the ducts report escaping hot air before it damages the structure.',
      'In the model: select "Anti-ice on". Without a running engine there is no hot air.'
    ],
    cockpit: 'ANTI-ICE panel on the overhead: WING, L and R COWL, LH and RH WSHLD, PROBES. The A/ICE page on EICAS shows temperatures and valves.',
    pruef: [
      'Icing conditions: TAT +10 °C or below with visible moisture (clouds, fog with visibility below 1,500 m, rain, snow); on the ground also on a wet or snowy runway.',
      'Even frost as rough as sandpaper can reduce CLmax strongly and increase drag. Clean aircraft concept: no take-off with ice, snow or frost on the wing.',
      'Several take-off accidents of the smaller sister types without slats (CRJ200, Challenger) were caused by contaminated leading edges.',
      'Anti-icing prevents ice, de-icing removes it. Hot bleed air costs thrust.',
      'Clear ice (large droplets, 0 to −10 °C) is the most dangerous; rime ice (small droplets, colder) forms at the front.'
    ] },
  { id: 'anzeigen', ata: '31', name: 'Displays, warnings, recorders', col: 0xffb224, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_park', 'ph_to', 'ph_cruise'],
    kurz: 'Six screens show everything: two primary flight displays (PFD), two multifunction displays (MFD) and two EICAS displays in the middle. EICAS stands for engine indication and crew alerting system. A standby instrument works independently of them.',
    ablauf: [
      'PFD: attitude in the middle, speed tape on the left, altitude tape and vertical speed on the right, autopilot modes at the top, compass below.',
      'MFD: route from the FMS, weather radar, traffic (TCAS), terrain, or checklists.',
      'EICAS 1: N1, ITT, N2, fuel flow, oil, the messages, gear and flap position and fuel quantity.',
      'EICAS 2: status page or system diagrams that the crew selects on the EICAS control panel. In the model it shows the hydraulic systems live.',
      'If a screen fails, its contents can be switched to another one with the reversion switches.'
    ],
    cockpit: 'Six screens, integrated standby instrument, MASTER WARNING and MASTER CAUTION lights, EICAS control panel on the pedestal, reversionary panels at the side.',
    pruef: [
      'Message colours: red = warning, act immediately; amber = caution, soon; cyan = advisory; white = status.',
      'The dark cockpit principle: in normal operation no light is on in the overhead panel.',
      'ITT = interturbine temperature: measured between the high-pressure and low-pressure turbine, because the turbine inlet itself is too hot for probes.',
      'Flight data recorder: at least 25 hours; cockpit voice recorder: 2 hours, on newer aircraft 25 hours.',
      'Altitude tape: 1013 hPa (STD) above the transition altitude.'
    ] },
  { id: 'fahrwerk', ata: '32', name: 'Landing gear and brakes', col: 0xd9dee4, comps: ['hauptfahrwerk', 'bugfahrwerk'], ctx: ['hyd_g', 'hyd_b', 'hyd_y'],
    view: { dir: [-0.62, -0.10, 0.78], t: [11.5, -1.9, 0], span: 21 }, act: ['gear'],
    kurz: 'Tricycle gear with two wheels per leg. Because the engines sit at the tail, the legs can be short. System 3 moves the gear and the nose wheel steering, the main wheels retract inwards into the belly without doors of their own.',
    ablauf: [
      'UP: system 3 unlocks and retracts the legs. The main legs swing inwards, the nose leg forwards.',
      'The spinning wheels are braked during retraction. The nose doors close; brush seals close the gap around the main wheels.',
      'DOWN: the uplocks open, the legs extend and lock. Proximity sensors report the position to EICAS.',
      'Emergency: the LANDING GEAR MANUAL RELEASE handle opens the uplocks. The gear falls by gravity; system 2 pushes the main legs into the lock, and the airflow helps the nose leg.',
      'Braking: system 3 feeds the inboard, system 2 the outboard brakes. Anti-skid releases each wheel that is about to lock.'
    ],
    cockpit: 'Landing gear lever and ANTI-SKID switch on the centre panel; tiller at the left of the captain; MANUAL RELEASE handle on the pedestal; gear position and brake temperatures on EICAS.',
    pruef: [
      'VLO = maximum speed for operating the gear (extend 220 kt, retract 200 kt), VLE = with gear extended (220 kt).',
      'Anti-skid compares the wheel speeds and reduces the pressure on a wheel that slows down too fast.',
      'Aquaplaning speed on a spinning tyre ≈ 9 · √p (kt, p in psi); on a wheel that does not turn yet ≈ 7.7 · √p.',
      'The shock strut contains oil and nitrogen: the gas is the spring, the oil through an orifice is the damper.',
      'Fusible plugs in the wheels let the air out before an overheated tyre bursts.',
      'The aircraft stands with its nose 1.6° low. This shows in the model as well.'
    ] },
  { id: 'licht', ata: '33', name: 'Lighting', col: 0xff5a5a, comps: ['licht'], ctx: [], view: 'home', act: ['light'],
    kurz: 'Navigation lights show the direction of flight: red left, green right, white at the tail. White strobes and red beacons make the aircraft visible. Landing and taxi lights shine forward from the wing roots and the nose gear.',
    ablauf: [
      'BEACON on: engines are running or are about to start. Ground staff keep away.',
      'NAV lights are on whenever the aircraft is powered in the dark.',
      'STROBE lights are switched on when entering the runway.',
      'LANDING lights are normally on below 10,000 ft, also by day, against bird strikes and for visibility.',
      'With the wing inspection lights the crew checks the leading edge for ice at night.'
    ],
    cockpit: 'EXTERNAL LTS and LANDING LTS panels at the bottom of the overhead panel; integral lighting and dome light.',
    pruef: [
      'Navigation lights: red left and green right visible from ahead to 110° to each side, white over 140° to the rear.',
      'If you see green and red at the same height, an aircraft is coming towards you.',
      'If you see only white, you follow it. If you see red on the right-hand side, the other one has the right of way.',
      'Strobes can dazzle in cloud: switch them off if necessary.'
    ] },
  { id: 'navigation', ata: '34', name: 'Air data and navigation', col: 0x58d68d, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.5, 0.12, 0.86], t: [2.4, -0.3, 0], span: 8 }, act: ['radar'],
    kurz: 'Pitot-static probes and temperature probe feed two air data computers. Attitude and heading come from two reference systems, the position from GPS and the two flight management systems (FMS). Weather radar, TCAS and EGPWS warn of thunderstorms, traffic and terrain.',
    ablauf: [
      'The probes measure total pressure and static pressure. The air data computers calculate speed, altitude, Mach number and vertical speed.',
      'Two angle-of-attack vanes on the nose feed the stall protection computer.',
      'The FMS combines GPS, DME and VOR into one position and guides along the route; the crew enters it on two control units on the pedestal.',
      'The weather radar sends pulses in the X band; rain reflects them. In the model: switch the radar on and watch the antenna.',
      'TCAS asks the transponders of other aircraft and commands climb or descend if a collision threatens. EGPWS compares the position with a terrain database.'
    ],
    cockpit: 'FMS control units on the pedestal, navigation source selection next to the displays, weather radar panel, transponder and TCAS control through the radio tuning units.',
    pruef: [
      'Blocked static port: the altimeter stays, the airspeed reads too low in the climb and too high in the descent.',
      'Blocked pitot tube (drain closed as well): the airspeed indicator behaves like an altimeter, reads more in the climb.',
      'TCAS resolution advisory (RA): follow it at once, even against an ATC instruction.',
      'Radar: the antenna tilt decides what you see. A heavy storm can hide another one behind it (attenuation).',
      'Raw static pressure is wrong near the skin (position error); the computer corrects it.'
    ] },
  { id: 'sauerstoff', ata: '35', name: 'Oxygen', col: 0x9be86f, comps: ['sauerstoff'], ctx: ['kabine'], cut: 'oben', view: { dir: [-0.15, 0.95, 0.27], t: [11, 0, 0], span: 18 }, flow: ['oxy'], act: [],
    kurz: 'The pilots have quick-donning masks on a high-pressure cylinder. For the passengers, chemical oxygen generators sit above the seats; pulling on the mask starts them.',
    ablauf: [
      'The masks in the cabin drop automatically at about 14,000 ft cabin altitude or by switch.',
      'Pulling the mask fires the generator: sodium chlorate burns and gives off oxygen. It gets hot and cannot be stopped.',
      'The supply lasts for an emergency descent to about 10,000 ft.',
      'The cockpit masks can be put on with one hand within 5 seconds. They supply diluted oxygen, 100 % or overpressure against smoke.'
    ],
    cockpit: 'Mask boxes at the side of each pilot with N, 100 % and EMERGENCY; PASS OXY switch; crew oxygen pressure on the EICAS status page.',
    pruef: [
      'Above FL 250 quick-donning masks must be available for the pilots (within 5 seconds, with one hand).',
      'Oxygen under pressure and oil or grease: danger of explosion.',
      'Demand regulator: supplies only when breathing in. Continuous flow: simple, used for passengers.',
      'Hypoxia: loss of judgement comes before symptoms are noticed. Masks on first, then checklist.'
    ] },
  { id: 'pneumatik', ata: '36', name: 'Pneumatics (bleed air)', col: 0xff6a3d, comps: ['zapfluft'], ctx: ['triebwerk', 'pylone', 'apu', 'klima'],
    view: { dir: [-0.30, 0.66, 0.68], t: [22.5, -0.2, 0], span: 21 }, act: ['apu', 'eng'],
    kurz: 'Compressed air of about 45 psi from the engines or the APU supplies air conditioning, pressurisation, anti-ice and engine start. Because the engines sit at the tail, the manifold is short; only the wing anti-ice ducts run far forward.',
    ablauf: [
      'At normal thrust the 6th compressor stage supplies the air, at low thrust the 10th stage takes over through its valve.',
      'Regulating valves keep the manifold at about 45 psi.',
      'The isolation valve separates left and right. For engine start or after a failure it opens, so that one source feeds both sides.',
      'The APU supplies bleed air on the ground and up to 25,000 ft, for example for take-off with full engine thrust.',
      'Two leak detection loops run along every duct. If one reports, the crew closes the valve of that side.'
    ],
    cockpit: 'BLEED AIR panel on the overhead with BLEED SOURCE, ISOL and MANUAL selection; the ECS page on EICAS shows pressures and valves.',
    pruef: [
      'Bleed air costs thrust and fuel: at a given thrust the turbine temperature rises.',
      'Low stage in normal operation, high stage at idle: the high stage alone would waste energy.',
      'Check valves prevent air of the high stage from flowing back into the low stage.',
      'A leak near structure or wiring is dangerous because of temperatures of several hundred degrees.'
    ] },
  { id: 'wasser', ata: '38', name: 'Water and waste', col: 0x6fb6ff, comps: ['wasser'], ctx: ['kabine'], view: { dir: [-0.45, 0.4, 0.8], t: [21, -0.6, 0], span: 14 }, flow: ['water'], act: [],
    kurz: 'A potable water tank under the cabin floor supplies galley and wash basin. The lavatory at the rear has a waste tank that ground staff empty through a service panel.',
    ablauf: [
      'Ground staff fill the potable water tank through a service panel on the fuselage.',
      'The water is brought to the galley at the front and the lavatory at the rear.',
      'Water from the basin leaves through a heated drain mast or is collected.',
      'Waste is collected in the tank and emptied on the ground with a vehicle.'
    ],
    cockpit: 'No controls in the cockpit; heaters work automatically.',
    pruef: [
      'Blue ice: a leaking waste valve forms ice on the outside that can fall off and hit an engine at the tail.',
      'Potable water is drained when the aircraft stands in freezing temperatures without power.',
      'Water spills in the cabin floor area cause corrosion and can damage electronics below.'
    ] },
  { id: 'apu', ata: '49', name: 'Auxiliary power unit (APU)', col: 0xc9b58a, comps: ['apu'], ctx: ['zapfluft', 'elektrik'], view: { dir: [0.62, 0.34, -0.72], t: [31.9, 0.4, 0], span: 7.5 }, act: ['apu'],
    kurz: 'A small gas turbine in the tail cone gives electricity and bleed air. On the ground it makes the aircraft independent, in flight it is a reserve for the generators.',
    ablauf: [
      'START: the inlet door opens and an electric motor on the APU battery turns the turbine.',
      'An electronic control unit adds fuel and ignition and watches speed and temperature.',
      'At 95 % speed the APU is ready: it keeps its speed constant, so the generator runs without a constant speed drive.',
      'After an engine or generator failure it takes over the electrical load. It can be started up to 37,000 ft.',
      'Before switching it off, the bleed air is taken away so that the turbine cools down.'
    ],
    cockpit: 'APU panel on the overhead: PWR FUEL and START/STOP; speed and temperature on the EICAS status page; APU FIRE PUSH on the glareshield.',
    pruef: [
      'Electrical power has priority over bleed air: if the temperature gets too high, the control unit reduces the bleed air.',
      'Automatic shutdown on the ground, among other things for fire, overspeed, overtemperature and low oil pressure; in flight fewer faults shut it down.',
      'The generator works up to 41,000 ft, bleed air is limited to 25,000 ft, because the thin air is not enough for both.',
      'The dispatch without APU is possible within limits (MEL), but not for every route.'
    ] },
  { id: 'tueren', ata: '52', name: 'Doors and emergency exits', col: 0xf2c14e, comps: ['tueren', 'fracht'], ctx: ['kabine'], view: 'side', act: ['door'],
    kurz: 'The passenger door at the front left folds down and is the stair at the same time. Opposite it is the service door. Over the wing there are two exits per side. All baggage doors are on the left.',
    ablauf: [
      'The airstair door is hinged at the bottom. It folds outwards and forms the steps; a cable with a counterbalance slows it down.',
      'The service door at the right is used for catering and as an emergency exit.',
      'Overwing exits: unlock from inside, take the hatch out of the frame and throw it outside.',
      'The large aft baggage door lies just ahead of the left engine. Loading is only allowed when that engine stands still.',
      'Sensors report every door to EICAS. If one is not locked, a warning comes at take-off thrust.'
    ],
    cockpit: 'DOORS page on EICAS with a drawing of all doors; escape hatch in the cockpit ceiling for the pilots.',
    pruef: [
      'Plug door: cabin pressure presses it into the frame, so it cannot open in flight. Doors that open outwards need strong locks and sensors.',
      'Total force on a door = pressure difference × area: with 8 psi (55 kPa) and 1.6 m² about 88 kN.',
      'The flight crew needs its own emergency exits: windows that open or a hatch.',
      'Exits over the wing: with flaps extended the way to the ground is shorter.'
    ] },
  { id: 'triebwerke', ata: '70–80', name: 'GE CF34-8C5 engines', col: 0x9fb4c8, comps: ['triebwerk', 'gondel', 'anbau', 'pylone'], ctx: [], view: 'eng', act: ['eng', 'rev'],
    kurz: 'Two high-bypass turbofans of 64.5 kN each (with automatic power reserve) sit on pylons at the rear fuselage. The bypass ratio is about 5:1. FADEC computers control them; the thrust is set by the fan speed N1.',
    ablauf: [
      'Start: bleed air drives the starter, which turns the N2 spool. At 20 % N2 the crew moves the thrust lever to idle: fuel and ignition come on.',
      'The fan pushes most of the air past the core. This cold jet makes most of the thrust.',
      'The rest is compressed in ten stages, burnt in the annular combustor and drives two high-pressure and four low-pressure turbine stages.',
      'If one engine fails during take-off, the automatic power reserve (APR) raises the other one to maximum thrust.',
      'Reverse thrust: the rear cowl slides aft, blocker doors close the fan duct, and cascades turn the fan air forwards. In the model: start the engines, then "Thrust reverser".'
    ],
    cockpit: 'Thrust levers with SHUT OFF, IDLE, CLIMB, TOGA and MAX POWER positions, reverse levers in front of them; ENG START panel on the overhead; N1, ITT, N2, fuel flow, oil and vibration on EICAS.',
    pruef: [
      'Thrust F = ṁ · (v jet − v aircraft): a large air mass accelerated a little is more efficient than a small mass accelerated a lot.',
      'Propulsive efficiency rises with the bypass ratio, noise falls.',
      'Engines at the tail: clean wing, short gear, little yaw after a failure. In return: heavier fuselage, less relief of the wing, long fuel lines, tail-heavy when empty.',
      'Hot start: ITT too high. Hung start: speed stays too low. Wet start: no ignition. Shut the fuel off in all three cases.',
      'Reverse thrust works best at high speed; at low speed the engine can suck in its own exhaust and dirt.'
    ] },
  { id: 'struktur', ata: '51–57', name: 'Fuselage, wing and tail', col: 0x8fa3b5, comps: ['struktur', 'fluegelstruktur'], ctx: ['hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'], view: 'home', act: [],
    kurz: 'A slim aluminium fuselage with 2.69 m diameter, stretched from the business jet Challenger over the CRJ100/200 and CRJ700. At the tail the fuselage carries a lot: engines, fin and the stabiliser on top.',
    ablauf: [
      'Semi-monocoque: frames give the shape, stringers stiffen the skin, and the skin carries loads as well.',
      'The pressurised part ends at the aft pressure bulkhead behind the baggage compartment. Behind it lie the aft equipment bay, the fin and the APU without cabin pressure.',
      'Two strong frames carry the engine pylons.',
      'The wing has two spars and a centre box, which is also a tank. Winglets increase the span to 24.85 m.',
      'The fin carries the stabiliser: its bending and torsion go through strong frames into the fuselage.'
    ],
    cockpit: 'No controls. The speed limits VMO/MMO 330 kt and 0.85 and the turbulence speed protect the structure.',
    pruef: [
      'Hoop stress in the fuselage skin σ = p · r / t; it is twice as high as the longitudinal stress. A smaller radius needs a thinner skin.',
      'Safe-life: replace after a fixed life. Fail-safe: other parts take over. Damage tolerance: cracks grow slowly and are found during inspections.',
      'Load factors for large aeroplanes (CS-25): at least +2.5 g to −1 g, with flaps +2 g to 0 g.',
      'Fatigue counts in flight cycles: regional jets fly many short legs and collect pressure cycles quickly.',
      'Without engines under the wing, only the fuel relieves the bending moment at the wing root.'
    ] }
];
/* ====================== FLUGPHYSIK (ATPL 081): MODELL UND LEKTIONEN ======================
   Vereinfachtes, in sich stimmiges Lehrmodell des CRJ900: ISA-Atmosphäre, Auftriebskurven je Konfiguration mit Machzahleinfluss,
   Widerstandspolare mit Wellenwiderstand, Druckpunkt, Neutralpunkt und Leitwerkslast aus dem Momentengleichgewicht um den Schwerpunkt.
   Alle Zahlen sind gerundete Lehrwerte, keine Herstellerdaten. Winkel in Grad, Anstellwinkel bezogen auf die Rumpflängsachse. */
const KT = 0.514444, G0 = 9.80665, P0 = 101325, A0S = 340.294;
function isa(hft) {
  const h = hft * 0.3048; let Tk, p;
  if (h <= 11000) { Tk = 288.15 - 0.0065 * h; p = P0 * Math.pow(Tk / 288.15, 5.25588); }
  else { Tk = 216.65; p = 22632.1 * Math.exp(-(h - 11000) / 6341.62); }
  return { T: Tk, p, rho: p / (287.053 * Tk), a: Math.sqrt(1.4 * 287.053 * Tk) };
}
const casToM = (v, p) => Math.sqrt(5 * (Math.pow(P0 * (Math.pow(1 + 0.2 * Math.pow(v / A0S, 2), 3.5) - 1) / p + 1, 2 / 7) - 1));
const mToCas = (M, p) => A0S * Math.sqrt(5 * (Math.pow(p * (Math.pow(1 + 0.2 * M * M, 3.5) - 1) / P0 + 1, 2 / 7) - 1));

/* Je Konfiguration: CL bei α = 0, kritischer Anstellwinkel bei kleiner Machzahl, CLmax, CD0-Zuschlag, Cm am aerodynamischen Zentrum */
const AERO = {
  S: 71.07, b: 24.85, k: 0.045, cd0: 0.0200, gear: 0.018, np: 0.47, ys: -1.0,      // ys < 0: Triebwerke über dem Schwerpunkt
  /* CRJ900: Vorflügel ab Klappen 1 aus, doppelt geschlitzte Klappen bis 45° */
  conf: [[0.20, 14.0, 1.45, 0, -0.09], [0.24, 16.5, 1.68, 0.008, -0.10], [0.44, 16.2, 1.80, 0.014, -0.15], [0.66, 15.6, 1.95, 0.026, -0.21], [0.92, 14.6, 2.06, 0.046, -0.27], [1.14, 14.0, 2.16, 0.078, -0.32]],
  name: ['0', '1', '8', '20', '30', '45'],
  /* Faktor auf CLmax mit der Machzahl: Buffet-Grenze sinkt im Transschall */
  mk: pchip([[0, 1], [0.25, 1], [0.45, 0.9], [0.6, 0.76], [0.7, 0.65], [0.76, 0.58], [0.8, 0.51], [0.84, 0.42], [0.86, 0.34], [0.88, 0.24], [0.9, 0.16], [1, 0.1]])
};
/* Mittlere aerodynamische Flügeltiefe: Länge und Lage nach EASA-Datenblatt; aerodynamisches Zentrum des Höhenleitwerks aus der Geometrie */
const MACG = (function () {
  let ah = 0, xh = 0; const nh = 200, dh = HTIP / nh;
  for (let i = 0; i < nh; i++) { const s = (i + 0.5) * dh, c = HT.ch(s); ah += c * dh; xh += c * (HT.le(s) + 0.25 * c) * dh; }
  const mac = 3.38, xle = 17.50, ym = 4.72;
  return { mac, xle, ym, xht: xh / ah, yR: W.yr(ym) + 0.5, xRef: xle + 0.25 * mac, yRef: -0.55 };
})();

function pfCL(al, k, M) {
  const C = AERO.conf[k], pg = 1 / Math.sqrt(1 - Math.pow(Math.min(M, 0.9) * 0.9063, 2));
  const a = (C[2] - C[0]) / (C[1] - 1.5) * pg, cmax = C[2] * AERO.mk(M), ac = 1.5 + (cmax - C[0]) / a;
  let cl;
  if (al <= ac - 3) cl = C[0] + a * al;
  else if (al <= ac) cl = cmax - 1.5 * a * Math.pow((ac - al) / 3, 2);
  else cl = cmax * (1 - 0.3 * (1 - Math.exp(-(al - ac) / 2.2)));
  return { cl, a, cmax, ac };
}
function pfAlpha(cl, k, M) {
  const r = pfCL(0, k, M), C = AERO.conf[k];
  if (cl >= r.cmax) return r.ac;
  if (cl <= C[0] + r.a * (r.ac - 3)) return (cl - C[0]) / r.a;
  return r.ac - 3 * Math.sqrt((r.cmax - cl) / (1.5 * r.a));
}
const pfMcrit = cl => clamp(0.775 - 0.10 * (cl - 0.5), 0.64, 0.80);   // modernes Transschallprofil
/* Machzahl, bei der das Flugzeug mit Anstellwinkel al das geforderte Lastvielfache trägt (jenseits des Abrisses: Abrissgrenze) */
function pfMachFor(al, k, Lr, p, M0) {
  let M = M0 || 0.3;
  for (let i = 0; i < 40; i++) { const r = pfCL(al, k, M), cle = al <= r.ac ? Math.max(0.04, r.cl) : r.cmax; M = lerp(M, Math.min(0.95, Math.sqrt(Lr / (0.7 * p * AERO.S * cle))), 0.55); }
  return M;
}
function pfStallM(k, Lr, p) { let M = 0.3; for (let i = 0; i < 40; i++) M = lerp(M, Math.min(0.95, Math.sqrt(Lr / (0.7 * p * AERO.S * pfCL(0, k, M).cmax))), 0.55); return M; }

/* Gleichgewicht für den eingestellten Zustand st; dAl = Störung des Anstellwinkels (Böe) bei gleicher Fahrt */
function pfSolve(st) {
  const at = isa(st.alt), Wn = st.mass * 1000 * G0, k = st.conf, C = AERO.conf[k], S = AERO.S;
  const cg = Math.cos(st.gam * D2R), nz = cg / Math.cos(st.phi * D2R), Lreq = Wn * nz;
  let M, al, lim = '';
  const pushAt = MM => pfAlpha(0.97 * pfCL(0, k, MM).cmax, k, MM);                 // Stick Pusher kurz vor dem kritischen Anstellwinkel
  const alLim = MM => st.law ? pushAt(MM) : pfCL(0, k, MM).ac;
  if (st.prim === 'alpha') {
    al = st.alpha;
    M = pfMachFor(al, k, Lreq, at.p, 0.4);
    if (st.law && al > pushAt(M)) { lim = 'push'; for (let i = 0; i < 6; i++) { al = pushAt(M); M = pfMachFor(al, k, Lreq, at.p, M); } }
    if (M > 0.92 || mToCas(M, at.p) / KT > 400) { st = Object.assign({}, st, { prim: 'ias', ias: Math.min(400, mToCas(Math.min(M, 0.92), at.p) / KT) }); M = null; }
  }
  if (st.prim === 'ias') {
    M = casToM(clamp(st.ias, 60, 420) * KT, at.p);
    const clr = Lreq / (0.7 * at.p * M * M * S), r = pfCL(0, k, M), lm = alLim(M);
    if (clr >= r.cmax || pfAlpha(clr, k, M) > lm) {
      al = lm; lim = 'vs';
      for (let i = 0; i < 6; i++) { M = pfMachFor(al, k, Lreq, at.p, M); al = alLim(M); }
    } else al = pfAlpha(clr, k, M);
  }
  const aI = al + (st.dAl || 0), r = pfCL(aI, k, M), cl = r.cl, q = 0.7 * at.p * M * M;
  const mc = pfMcrit(cl), sh = sstep(mc, mc + 0.15, M);
  const cd0 = AERO.cd0 + C[3] + (st.gear ? AERO.gear : 0), cdi = AERO.k * cl * cl * (k ? 1.08 : 1), cdw = M > mc ? 20 * Math.pow(M - mc, 4) : 0;
  const cds = Math.min(0.25, aI > r.ac - 2 ? 0.004 * Math.pow(aI - (r.ac - 2), 2) : 0), cd = cd0 + cdi + cdw + cds;
  const L = q * S * cl, D = q * S * cd, Treq = Math.max(0, D + Wn * Math.sin(st.gam * D2R));
  const Tmax = 129000 * (at.rho / 1.225) * (1 - 0.25 * M);
  /* Druckpunkt, Schwerpunkt, Neutralpunkt (x in m ab Radomspitze) und Leitwerkslast aus dem Momentengleichgewicht */
  const xac = MACG.xle + (0.25 + 0.10 * sh) * MACG.mac, cmac = C[4] - 0.06 * sstep(mc, mc + 0.12, M);
  const xcp = Math.min(MACG.xle + MACG.mac, xac - cmac / Math.max(0.12, cl) * MACG.mac + 0.10 * sstep(0, 4, aI - r.ac) * MACG.mac);
  const xcg = MACG.xle + st.cg / 100 * MACG.mac, xnp = MACG.xle + (AERO.np + 0.06 * sh) * MACG.mac;
  const Lt = -(L * (xcp - xcg) - Treq * AERO.ys) / (MACG.xht - xcp);
  const tas = M * at.a, tp = Math.tan(st.phi * D2R);
  const pct = x => (x - MACG.xle) / MACG.mac * 100;
  return {
    at, M, tas, ias: mToCas(M, at.p) / KT, q, nz, Wn, Lreq, L, D, Treq, Tmax, thr: clamp(Treq / Tmax, 0, 1), cl, cd, cd0, cdi, cdw, cds, ld: cl / cd,
    al, aI, ac: r.ac, cmax: r.cmax, a: r.a, stall: aI > r.ac + 0.05, lim, gam: st.gam, phi: st.phi, conf: k,
    vs1: mToCas(pfStallM(k, Wn * cg, at.p), at.p) / KT, vsn: mToCas(pfStallM(k, Lreq, at.p), at.p) / KT,
    mc, shock: sstep(mc, mc + 0.05, M), xs: 0.38 + 0.35 * sstep(mc, mc + 0.18, M), sh,
    xac, xcp, xcg, xnp, acP: pct(xac), cpP: pct(xcp), cgP: st.cg, npP: pct(xnp), sm: (xnp - xcg) / MACG.mac, Lt, Lw: L - Lt,
    buf: cl > r.cmax * 0.985 ? (M > mc + 0.04 ? 'high' : 'low') : null, nBuf: r.cmax * q * S / Wn,
    mmo: M > 0.85, vmo: mToCas(M, at.p) / KT > 330.5, radius: tp > 1e-4 ? tas * tas / (G0 * tp) : Infinity, rate: tp > 1e-4 ? G0 * tp / tas / D2R : 0,
    prot: { prot: pfAlpha(0.80 * r.cmax, k, M), floor: pfAlpha(0.88 * r.cmax, k, M), max: pushAt(M) },   // Annäherung, Stick Shaker, Stick Pusher
    wake: sstep(16, 21, aI) * (1 - sstep(36, 44, aI))                                         // Höhenleitwerk im Nachlauf des Flügels (Lehrwert aus der Geometrie)
  };
}
/* Buffet-Grenzen über der Höhe für Masse m (t) und Lastvielfaches n, glatte Konfiguration */
function pfEnvelope(m, n) {
  const out = [], Wn = m * 1000 * G0 * n;
  for (let h = 10000; h <= 45000; h += 500) {
    const p = isa(h).p, ok = M => 0.7 * p * M * M * AERO.S * AERO.conf[0][2] * AERO.mk(M) >= Wn;
    let lo = null, hi = null;
    for (let M = 0.2; M <= 0.95; M += 0.002) if (ok(M)) { if (lo === null) lo = M; hi = M; }
    out.push({ h, lo, hi });
  }
  return out;
}

/* ---------- Lektionen ---------- */
const LESSONS = [
  { id: 'kraefte', name: 'Forces in flight', sub: 'Lift, weight, thrust, drag', view: 'pside', chart: 'drag',
    set: { prim: 'ias', ias: 265, alt: 35000, mass: 34, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>In unaccelerated straight flight the four forces cancel out: lift L carries the weight W, and thrust T balances drag D. Lift acts perpendicular to the oncoming flow, drag parallel to it.</p><p>Thrust, drag and tail force are drawn five times larger: in cruise the CRJ900 carries about 34 t with only about 2 t of thrust; the L/D ratio is about 16.</p>' +
      '<div class="fx">L = ½ ρ v² S C<sub>L</sub> · D = ½ ρ v² S C<sub>D</sub></div><h3>Remember</h3><ul>' +
      '<li>Climb: L = W · cos γ and T = D + W · sin γ. In the climb lift is smaller than weight, thrust takes the rest.</li>' +
      '<li>The climb angle depends on excess thrust (sin γ = (T − D) / W), the rate of climb on excess power.</li>' +
      '<li>Glide without thrust: glide ratio = L/D. With L/D = 16 you get about 160 km from 33,000 ft (10 km).</li>' +
      '<li>The engines sit above the centre of gravity: more thrust lowers the nose, less thrust raises it. On aircraft with engines under the wing it is the other way round.</li></ul>' +
      '<p class="try">Try it: set flight path angle γ to +3° and watch the thrust arrow.</p>' },
  { id: 'winkel', name: 'Angle of attack, attitude, flight path', sub: 'α, θ and γ', view: 'pnose', chart: 'cl',
    set: { prim: 'ias', ias: 140, alt: 2000, mass: 32, cg: 25, conf: 5, gear: true, gam: -3, phi: 0 }, show: { forces: 0, angles: 1, ruler: 0, flow: 1 },
    html: '<p>Three angles are often confused. The pitch attitude θ measures the longitudinal axis against the horizon, the flight path angle γ the flight path against the horizon, and the angle of attack α the longitudinal axis against the oncoming flow. Without bank, θ = α + γ.</p><p>On the 3° glide path with flaps 45 the CRJ flies with its nose almost level although it descends: γ is negative, α clearly positive.</p><p class="key">In the picture: <span style="--c:#f2f6fa">horizon</span> white dashed, <span style="--c:#ffe066">flight path</span> yellow, <span style="--c:#9fe8ff">longitudinal axis</span> light blue. The arcs show <span style="--c:#ff8ad1">α</span>, <span style="--c:#9fe8ff">θ</span> and <span style="--c:#ffe066">γ</span>.</p>' +
      '<div class="fx">θ = α + γ</div><h3>Remember</h3><ul>' +
      '<li>Angle of attack always refers to the airflow, not to the horizon.</li>' +
      '<li>Less speed at the same mass needs more angle of attack, because C<sub>L</sub> = 2W / (ρ v² S) must rise.</li>' +
      '<li>The angle of incidence between wing chord and longitudinal axis is built in; here it is included in the fuselage angle of attack.</li>' +
      '<li>In the flare before touchdown α increases and the path becomes flatter.</li></ul>' +
      '<p class="try">Try it: change the flight path angle between −3° and +8°. The angle of attack stays almost the same, the pitch attitude follows the path.</p>' },
  { id: 'stall', name: 'Lift and stall', sub: 'CL-α curve, critical angle of attack', view: 'pwing', chart: 'cl',
    set: { prim: 'alpha', alpha: 8, alt: 5000, mass: 34, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, law: false }, show: { forces: 0, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Lift grows almost linearly with angle of attack until the flow on the upper surface starts to separate from the trailing edge. At the critical angle of attack C<sub>L,max</sub> is reached; beyond it lift collapses: the stall.</p><p>The wool tufts on the left wing show it: they lie flat while the flow is attached and flutter or point forwards where it has separated. The stick pusher is switched off here, so that you can see the full stall.</p>' +
      '<div class="fx">V<sub>S</sub> = √( 2 W / (ρ S C<sub>L,max</sub>) )</div><h3>Remember</h3><ul>' +
      '<li>In the same configuration an aircraft stalls at the same critical angle of attack, whatever the mass, bank or attitude.</li>' +
      '<li>V<sub>S</sub> grows with √mass and with √n: by 41 % in a 60° bank (n = 2).</li>' +
      '<li>Swept wings tend to stall at the tips. These lie behind the centre of gravity, so the centre of pressure moves forwards and the nose rises (pitch-up). Remedies: washout, slats, wing fences, vortex generators.</li>' +
      '<li>Ice or frost on the leading edge lowers both C<sub>L,max</sub> and the critical angle of attack: the wing can stall before the warning comes.</li>' +
      '<li>Recovery: first reduce angle of attack (nose down), then thrust, then wings level.</li></ul>' +
      '<p class="try">Try it: pull the angle of attack beyond the critical value and watch the tufts.</p>' },
  { id: 'cp', name: 'Centre of pressure and neutral point', sub: 'CP, AC, NP in % MAC', view: 'pmid', chart: 'profil',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 34, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 1, flow: 1 },
    html: '<p>The centre of pressure (CP) is the point where the resultant aerodynamic force acts. On a cambered aerofoil it moves forwards as the angle of attack increases and aft as it decreases, because the pressure distribution shifts.</p><p>For stability it is easier to work with the aerodynamic centre (AC): there the pitching moment does not change with angle of attack. In subsonic flow it lies at about 25 % of the mean aerodynamic chord (MAC), which is 3.38 m long on the CRJ900.</p>' +
      '<div class="fx">x<sub>CP</sub> = x<sub>AC</sub> − C<sub>m,AC</sub> / C<sub>L</sub> · MAC</div><h3>Remember</h3><ul>' +
      '<li>Besides lift, a fixed nose-down moment from the camber acts at the AC (C<sub>m,AC</sub> &lt; 0).</li>' +
      '<li>The neutral point (NP) is the AC of the whole aircraft including the tail; it lies behind the AC of the wing.</li>' +
      '<li>Flaps move the centre of pressure aft and create a nose-down moment.</li>' +
      '<li>In transonic flow AC and CP move aft (see Mach tuck).</li>' +
      '<li>Positions are given in % MAC: 0 % is the leading edge, 100 % the trailing edge of the MAC.</li></ul>' +
      '<p class="try">Try it: reduce speed slowly. The MAC ruler on the left wing and the «Aerofoil» diagram show how the centre of pressure moves forwards.</p>' },
  { id: 'stab', name: 'Centre of gravity and stability', sub: 'Static margin, gust, tail load', view: 'pmid', chart: 'stab',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 34, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 1, flow: 1 },
    html: '<p>An aircraft is longitudinally statically stable if the centre of gravity (CG) lies ahead of the neutral point (NP). If a gust raises the angle of attack, the extra lift acts at the neutral point behind the CG and pushes the nose back.</p><p>The distance between CG and NP in % MAC is called the static margin. Trigger a gust with different CG positions.</p>' +
      '<div class="fx">Static margin = x<sub>NP</sub> − x<sub>CG</sub> (in % MAC)</div><h3>Remember</h3><ul>' +
      '<li>CG forward: very stable, hard to rotate, higher stall speed (more downforce on the tail), more trim drag.</li>' +
      '<li>CG aft: less stable, small control forces, lower fuel burn; unstable behind the NP.</li>' +
      '<li>With engines and the main baggage compartment at the tail, loading changes the CG a lot: an empty CRJ is tail-heavy, passengers in front bring the CG forward.</li>' +
      '<li>Statically stable means the aircraft wants to return; dynamically stable means the oscillation dies out.</li>' +
      '<li>The CG limits are in the load and trim sheet; the take-off trim is set from it.</li></ul>' +
      '<p class="try">Try it: set the CG to 15 %, 45 % and 52 % MAC and press «Gust» each time.</p>' },
  { id: 'drag', name: 'Drag and performance', sub: 'VMD, L/D, back side of the curve', view: 'p34', chart: 'drag',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 34, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>Total drag consists of parasite drag (form, friction, interference), which grows with v², and induced drag as a result of lift, which falls with 1/v². Where both are equal, drag is smallest: at V<sub>MD</sub>. L/D is greatest there as well.</p>' +
      '<div class="fx">C<sub>D</sub> = C<sub>D0</sub> + k · C<sub>L</sub>² · k = 1 / (π · e · Λ)</div><h3>Remember</h3><ul>' +
      '<li>Below V<sub>MD</sub> (back side of the drag curve) flying slower needs more thrust: the speed is unstable.</li>' +
      '<li>More mass moves V<sub>MD</sub> to a higher speed (V<sub>MD</sub> ~ √W); the best L/D stays the same.</li>' +
      '<li>Jet aircraft: longest endurance at V<sub>MD</sub>, longest range at about 1.32 V<sub>MD</sub>.</li>' +
      '<li>Flaps and gear raise C<sub>D0</sub> strongly and lower V<sub>MD</sub>.</li>' +
      '<li>Ground effect within one wingspan of the ground reduces induced drag: the aircraft floats in the flare.</li></ul>' +
      '<p class="try">Try it: change mass and altitude and follow in the diagram how V<sub>MD</sub> moves.</p>' },
  { id: 'turn', name: 'Turning flight', sub: 'Load factor, radius, rate of turn', view: 'pfront', chart: 'turn',
    set: { prim: 'ias', ias: 250, alt: 10000, mass: 34, cg: 25, conf: 0, gear: false, gam: 0, phi: 30 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>In a turn, lift tilts with the aircraft. Only its vertical part carries the weight, the horizontal part pulls the aircraft into the turn as centripetal force. To hold altitude, lift must grow: load factor n = 1 / cos φ. In a 60° bank the wing carries twice the weight.</p>' +
      '<div class="fx">n = 1 / cos φ · V<sub>S,turn</sub> = V<sub>S</sub> · √n<br>r = v² / (g · tan φ) · ω = g · tan φ / v</div><h3>Remember</h3><ul>' +
      '<li>Standard rate turn (rate one): 3°/s, 360° in 2 min; bank needed ≈ TAS/10 + 7 (degrees, TAS in kt).</li>' +
      '<li>More speed at the same bank: larger radius, lower rate of turn.</li>' +
      '<li>The CRJ900 has no bank angle protection: the pilots respect the limits themselves. High up the autopilot can be set to half bank to keep the margin to buffet.</li>' +
      '<li>In a turn the angle of attack increases; the stall speed grows with √n.</li></ul>' +
      '<p class="try">Try it: set bank to 60°. The load factor doubles.</p>' },
  { id: 'hl', name: 'Slats and flaps', sub: 'Slot, camber, area', view: 'pflap', chart: 'cl',
    set: { prim: 'ias', ias: 165, alt: 2000, mass: 34, cg: 25, conf: 3, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1 },
    html: '<p>The slats extend already with flaps 1. They mainly push out the critical angle of attack: high-energy air flows through the slot onto the upper surface and keeps the boundary layer attached longer. The double-slotted flaps increase camber and area: the whole C<sub>L</sub> curve moves up, and the critical angle of attack becomes smaller again.</p><p>The small CRJ100 and CRJ200 have no slats. They fly the approach with the nose clearly below the horizon and are more sensitive to ice on the leading edge. The slats came with the CRJ700.</p><h3>Remember</h3><ul>' +
      '<li>CRJ900: flap positions 0, 1, 8, 20, 30 and 45. Take-off with 8 or 20, landing normally with 45.</li>' +
      '<li>With flaps the same speed is flown at a lower angle of attack: the nose is lower and the view on the approach is better.</li>' +
      '<li>Flaps create a nose-down moment; the centre of pressure moves aft.</li>' +
      '<li>Each position has a maximum speed (V<sub>FE</sub>): 230 kt with flaps 1 and 8, 220 with 20, 185 with 30, 170 with 45.</li>' +
      '<li>If the slats or flaps are asymmetric, the system stops and brakes hold them.</li></ul>' +
      '<p class="try">Try it: at the same speed, step the flaps from 0 to 45.</p>' },
  { id: 'mach', name: 'Mach tuck and shock wave', sub: 'Mcrit, shock, MMO', view: 'pmach', chart: 'profil',
    set: { prim: 'ias', ias: 278, alt: 35000, mass: 34, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, mtrim: false }, show: { forces: 0, angles: 0, ruler: 1, flow: 1 },
    html: '<p>Above the critical Mach number M<sub>crit</sub> the flow over the wing locally reaches the speed of sound although the aircraft flies slower. A shock wave forms. As the Mach number rises it moves aft, and the centre of pressure with it: the aircraft becomes nose-heavy and wants to lower the nose. This is Mach tuck.</p><p>Behind the shock the flow can separate: shaking (high-speed buffet) and a steep rise in wave drag.</p><h3>Remember</h3><ul>' +
      '<li>CRJ900: M<sub>MO</sub> = 0.85 and V<sub>MO</sub> = 330 kt at low altitude; above that the overspeed warning clacks.</li>' +
      '<li>Against Mach tuck, Mach trim moves the stabiliser as the Mach number rises. If it has failed, a lower maximum Mach number applies.</li>' +
      '<li>Sweep raises M<sub>crit</sub>: only the Mach number perpendicular to the leading edge counts (M · cos sweep angle).</li>' +
      '<li>Supercritical aerofoils with a flat upper surface weaken the shock and delay the drag rise (M<sub>DD</sub>).</li>' +
      '<li>Climbing at constant IAS makes the Mach number rise steadily; that is why you fly by Mach number up high.</li></ul>' +
      '<p class="try">Try it: Mach trim is off. Increase speed above M 0.85, then switch on the trim.</p>' },
  { id: 'coffin', name: 'High altitude and coffin corner', sub: 'Buffet limits, 1.3 g margin', view: 'pside', chart: 'mach',
    set: { prim: 'ias', ias: 240, alt: 37000, mass: 36, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 1, angles: 0, ruler: 0, flow: 1 },
    html: '<p>At high altitude the air is thin. The required lift needs a high true airspeed or a large angle of attack. The stall speed rises as a Mach number, while the Mach number at which high-speed buffet starts goes down. Where both limits meet is the aerodynamic ceiling: the coffin corner.</p><h3>Remember</h3><ul>' +
      '<li>In airline operation a 0.3 g margin to buffet is kept (1.3 g limit) to leave room for gusts and turns.</li>' +
      '<li>Heavier means lower: optimum and maximum cruise altitude go down with mass.</li>' +
      '<li>Turns at high altitude need more lift (n), and the margin to buffet shrinks: small bank angles.</li>' +
      '<li>If the crew climbs too high for the mass or the temperature, the speed bleeds off slowly behind the drag curve, and thrust is no longer enough to recover it without descending.</li></ul>' +
      '<p class="try">Try it: increase the mass to 38 t and move the altitude towards FL 410 (service ceiling of the CRJ900).</p>' },
  { id: 'wirbel', name: 'Wing tip vortices and wake turbulence', sub: 'Induced drag, winglets, separation', view: 'prear', chart: 'drag',
    set: { prim: 'ias', ias: 190, alt: 3000, mass: 36, cg: 25, conf: 0, gear: false, gam: 0, phi: 0 }, show: { forces: 0, angles: 0, ruler: 0, flow: 1, vortex: 1 },
    html: '<p>The pressure under the wing is higher than above it. At the wingtips the air therefore flows around the edge from below to above: tip vortices form, which sink behind the aircraft as wake turbulence. They deflect the air at the wing downwards (downwash), tilt the lift backwards and so create induced drag.</p><p>The winglets of the CRJ spread the vortex over a greater height and make it weaker. That works like more span, but with less bending moment at the root.</p><h3>Remember</h3><ul>' +
      '<li>Vortices are strongest behind a heavy, slow aircraft with the flaps retracted (heavy, slow, clean).</li>' +
      '<li>Vortices sink at about 300 to 500 ft/min to roughly 900 ft below the flight path and drift with the wind; on the ground they move apart sideways.</li>' +
      '<li>A light crosswind of about 3 kt is dangerous: it can hold a vortex right over the runway.</li>' +
      '<li>With 38 t the CRJ900 is in the ICAO category MEDIUM, at its lighter end: behind a HEAVY it needs 5 NM on approach.</li>' +
      '<li>A high aspect ratio (span² / area) reduces induced drag.</li></ul>' +
      '<p class="try">Try it: reduce speed or extend the flaps and watch the vortex strength.</p>' },
  { id: 'law', name: 'Stick shaker and stick pusher', sub: 'Warning, push, critical α', view: 'pnose', chart: 'cl',
    set: { prim: 'alpha', alpha: 9, alt: 5000, mass: 34, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, law: true }, show: { forces: 0, angles: 1, ruler: 0, flow: 1 },
    html: '<p>The CRJ has no angle of attack limit like a fly-by-wire Airbus. Instead a stall protection computer reads two angle-of-attack vanes on the nose and acts in steps: first it switches on the ignition so that the engines keep running in disturbed air, then the stick shaker shakes the columns and the autopilot disconnects. If the angle still grows, the stick pusher moves both columns forward, just before the critical angle of attack.</p><h3>Remember</h3><ul>' +
      '<li>Shaker = warning, pusher = the aircraft pushes the nose down itself. The pusher acts for the pilots only for a moment: then they have to recover.</li>' +
      '<li>The trigger angles are corrected for Mach number and for the rate at which the angle of attack grows.</li>' +
      '<li>If the pusher works wrongly, the pilots switch it off with the autopilot disconnect button or the STALL PTCT switches.</li>' +
      '<li>Recovery: reduce angle of attack, wings level, thrust as needed. Do not hold altitude by pulling.</li>' +
      '<li>With engines above the CG, full thrust does not help to raise the nose but pushes it slightly down.</li></ul>' +
      '<p class="try">Try it: slowly increase the angle of attack. First the shaker warns, then the pusher stops the angle. Switch «Stick pusher» off to go beyond it.</p>' },
  { id: 'tstall', name: 'Deep stall of the T-tail', sub: 'Tail in the wake of the wing', view: 'pdeep', chart: 'cl',
    set: { prim: 'alpha', alpha: 10, alt: 15000, mass: 34, cg: 35, conf: 0, gear: false, gam: -4, phi: 0, law: false }, show: { forces: 0, angles: 1, ruler: 0, flow: 1, wake: 1 },
    html: '<p>In normal flight the T-tail works in clean air, high above the wake of the wing. That is its advantage. But if the angle of attack grows far beyond the stall, the broad, slow wake of the separated wing flow rises and reaches the tail. The elevators then lose most of their effect, exactly when the pilots need them to lower the nose. The aircraft can stay locked in this attitude and sink steeply: a deep stall (super stall).</p>' +
      '<div class="fx">wake reaches the tail at about α ≈ 20° (from the model geometry)</div><h3>Remember</h3><ul>' +
      '<li>At risk: T-tail together with a swept wing whose tips stall first (pitch-up), and engines at the tail whose nacelles add their own wake.</li>' +
      '<li>The pitching moment becomes nose-up or zero at a high angle: a second, stable trim point where nothing brings the nose down.</li>' +
      '<li>The engines can surge or flame out because their inlets lie in the wake as well.</li>' +
      '<li>That is why such aircraft need a stick pusher: it keeps the angle of attack below the critical value, so the deep stall is never reached.</li>' +
      '<li>An aft centre of gravity makes the deep stall more likely.</li></ul>' +
      '<p class="try">Try it: increase the angle of attack slowly to 30° and watch the wake climb to the tail. Then switch the stick pusher on.</p>' }
];
/* ====================== FLUGPHYSIK: DARSTELLUNG IM 3D-BILD ======================
   Das Flugzeug dreht um den Bezugspunkt (25 % MAC). Kräfte, Winkel und Linien liegen als Überlagerung im Raum und bleiben
   immer sichtbar; Wollfäden, Verdichtungsstoss und MAC-Lineal fliegen im Flugzeugsystem mit. */
const FLY = new T.Group(); scene.add(FLY); FLY.add(root);
const R0 = V(MACG.xRef, MACG.yRef, 0);
FLY.position.copy(R0); root.position.copy(R0).multiplyScalar(-1);
/* Am Boden steht der CRJ900 mit 1,6° tieferer Nase: um R0 gedreht und so weit verschoben, dass die Haupträder den Boden (GY) berühren */
function groundPose() {
  FLY.quaternion.setFromAxisAngle(V(0, 0, 1), TILT); FLY.position.copy(R0); FLY.updateMatrixWorld(true);
  FLY.position.y += GY - V(19.60, gyAt(19.60), 0).applyMatrix4(root.matrixWorld).y; FLY.updateMatrixWorld(true); syncOccInv();
}
function flightPose() { FLY.position.copy(R0); FLY.updateMatrixWorld(true); }
groundPose();
const PF = {
  prim: 'ias', ias: 270, alpha: 2, alt: 35000, mass: 34, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, law: false, mtrim: true,
  dAl: 0, dAlV: 0, gust: 0, gustT: 0, lesson: 0, chart: 'drag', t: 0, shT: 0,
  show: { forces: 1, angles: 0, ruler: 0, flow: 1, vortex: 0, shock: 1, wake: 0 }
};
let PR = pfSolve(PF);
const PO = { g: new T.Group(), body: new T.Group(), L: {} };
scene.add(PO.g); root.add(PO.body); PO.g.visible = PO.body.visible = false;
const UPV = V(0, 1, 0), ONE3 = V(1, 1, 1);
const OV = (col, op) => new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op == null ? 1 : op, depthTest: false, depthWrite: false, fog: false, toneMapped: false });
const OVK = OV(0x08101a, 0.5);
const PCOL = { L: 0x44d07f, W: 0xffb224, T: 0x38b6ff, D: 0xff6b6b, Lt: 0xc79bff, path: 0xffe066, axis: 0x9fe8ff, hor: 0xf2f6fa, alpha: 0xff8ad1, cg: 0xffb224, cp: 0x44d07f, np: 0xc79bff, ac: 0xb8c4ce };

/* ---------- Bausteine: Pfeil, Linie, Bogen (mit dunkler Kontur für jeden Hintergrund) ---------- */
function mkArrow(col, r, op) {
  const g = new T.Group(), hl = r * 7, mc = OV(col, op == null ? 1 : op), P = [];
  [[OVK, r * 1.9, r * 3.5, hl + r * 1.8, 30], [mc, r, r * 2.5, hl, 31]].forEach(q => {
    const s = new T.Mesh(new T.CylinderGeometry(q[1], q[1], 1, 10), q[0]), h = new T.Mesh(new T.ConeGeometry(q[2], q[3], 16), q[0]);
    s.renderOrder = h.renderOrder = q[4]; s.frustumCulled = h.frustumCulled = false; g.add(s, h); P.push({ s, h, hl: q[3] });
  });
  g.userData = { P, hl, r, mc }; PO.g.add(g); return g;
}
function setArrow(a, p, dir, len) {
  const u = a.userData, k = Math.min(1, len * 0.5 / u.hl), hl = u.hl * k, sl = Math.max(0.001, len - hl), e = u.r;
  a.position.copy(p); a.quaternion.setFromUnitVectors(UPV, dir); a.visible = len > 0.06;
  const o = u.P[0], i = u.P[1];
  i.s.scale.set(1, sl, 1); i.s.position.set(0, sl / 2, 0); i.h.scale.setScalar(k); i.h.position.set(0, sl + hl / 2, 0);
  o.s.scale.set(1, sl + e, 1); o.s.position.set(0, (sl - e) / 2, 0); o.h.scale.setScalar(k); o.h.position.set(0, sl - 0.9 * e * k + o.hl * k / 2, 0);
}
function mkLine(col, len, r, dash) {
  const g = new T.Group(), segs = [];
  if (dash) for (let y = 0; y < len - 0.01; y += dash * 1.75) segs.push([y, Math.min(len, y + dash)]); else segs.push([0, len]);
  [[OVK, r * 2.3, 30], [OV(col, 0.95), r, 31]].forEach(q => {
    const m = new T.Mesh(merge(segs.map(s => { const c = new T.CylinderGeometry(q[1], q[1], s[1] - s[0], 8, 1, true); c.translate(0, (s[0] + s[1]) / 2, 0); return c; })), q[0]);
    m.renderOrder = q[2]; m.frustumCulled = false; g.add(m);
  });
  PO.g.add(g); return g;
}
const setDir = (o, p, dir) => { o.position.copy(p); o.quaternion.setFromUnitVectors(UPV, dir); };
function mkArc(col) {
  const N = 56, A = { g: new T.Group(), N, parts: [] };
  const mk = OVK.clone(), mc = OV(col, 0.95); mk.side = mc.side = T.DoubleSide;
  [[mk, 0.2, 30], [mc, 0.1, 31]].forEach(q => {
    const geo = new T.BufferGeometry(), idx = [];
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * 6), 3));
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    geo.setIndex(idx); const m = new T.Mesh(geo, q[0]); m.renderOrder = q[2]; m.frustumCulled = false; A.g.add(m); A.parts.push({ m, w: q[1] });
  });
  PO.g.add(A.g); return A;
}
/* Bogen um c mit Radius r von Winkel a0 bis a1 (Bogenmass); Ebene 'xy' (Seitenansicht) oder 'yz' (von vorn, 0 = senkrecht nach oben) */
function setArc(A, c, r, a0, a1, plane, wk) {
  A.parts.forEach(q => {
    const p = q.m.geometry.attributes.position, w = q.w * (wk || 1);
    for (let i = 0; i <= A.N; i++) {
      const a = lerp(a0, a1, i / A.N);
      for (let s = 0; s < 2; s++) {
        const rr = r + (s ? w : -w);
        if (plane === 'yz') p.setXYZ(i * 2 + s, c.x, c.y + rr * Math.cos(a), c.z - rr * Math.sin(a));
        else p.setXYZ(i * 2 + s, c.x + rr * Math.cos(a), c.y + rr * Math.sin(a), c.z);
      }
    }
    p.needsUpdate = true;
  });
  A.g.visible = Math.abs(a1 - a0) > 0.003;
}
function mkDot(col, r) { const g = new T.Group(); [[OVK, r * 1.45, 30], [OV(col), r, 31]].forEach(q => { const m = new T.Mesh(new T.SphereGeometry(q[1], 16, 10), q[0]); m.renderOrder = q[2]; g.add(m); }); return g; }

/* ---------- Überlagerungen anlegen ---------- */
const POV = {
  L: mkArrow(PCOL.L, 0.11), W: mkArrow(PCOL.W, 0.11), T: mkArrow(PCOL.T, 0.08), D: mkArrow(PCOL.D, 0.08), Lt: mkArrow(PCOL.Lt, 0.08),
  Lv: mkArrow(PCOL.L, 0.06, 0.65), Lh: mkArrow(PCOL.L, 0.06, 0.65),
  hor: mkLine(PCOL.hor, 48, 0.045, 0.9), path: mkLine(PCOL.path, 38, 0.05), pathB: mkLine(PCOL.path, 12, 0.04, 0.7), axis: mkLine(PCOL.axis, 50, 0.05),
  vert: mkLine(PCOL.hor, 14, 0.04, 0.7), horZ: mkLine(PCOL.hor, 28, 0.04, 0.7),
  aA: mkArc(PCOL.alpha), aT: mkArc(PCOL.axis), aG: mkArc(PCOL.path), aP: mkArc(PCOL.hor), mom: mkArc(0xff5d5d),
  momH: (function () { const g = new T.Group(); [[OVK, 0.55, 1.5, 30], [OV(0xff5d5d), 0.36, 1.15, 31]].forEach(q => { const m = new T.Mesh(new T.ConeGeometry(q[1], q[2], 14), q[0]); m.renderOrder = q[3]; m.frustumCulled = false; g.add(m); }); PO.g.add(g); return g; })()
};
/* MAC-Lineal über dem linken Flügel an der Station der MAC, mit Marken für Schwerpunkt, Druckpunkt, AC und Neutralpunkt */
const RUL = (function () {
  const g = new T.Group(), y = MACG.yR, z = MACG.ym, x0 = MACG.xle, L = MACG.mac, K = [];
  const bar = new T.Mesh(new T.BoxGeometry(L, 0.07, 0.07), OV(0xe3eaf0, 0.95)); bar.position.set(x0 + L / 2, y, z); bar.renderOrder = 31; K.push(bar);
  const bk = new T.Mesh(new T.BoxGeometry(L + 0.1, 0.16, 0.16), OVK); bk.position.copy(bar.position); bk.renderOrder = 30; K.push(bk);
  [0, 0.25, 0.5, 0.75, 1].forEach(f => { const t = new T.Mesh(new T.BoxGeometry(0.05, f % 0.5 ? 0.2 : 0.34, 0.05), OV(0xe3eaf0, 0.95)); t.position.set(x0 + f * L, y, z); t.renderOrder = 31; K.push(t); });
  K.forEach(o => { o.frustumCulled = false; g.add(o); });
  const M = { cg: mkDot(PCOL.cg, 0.16), cp: mkDot(PCOL.cp, 0.14), ac: mkDot(PCOL.ac, 0.1), np: mkDot(PCOL.np, 0.14) };
  Object.keys(M).forEach(k => { M[k].position.set(x0, y, z); g.add(M[k]); });
  PO.body.add(g); return { g, M, y, z };
})();
/* Wollfäden auf der Oberseite des linken Flügels */
const TUFT = (function () {
  const L = [];
  stepsBy(2.1, 11.2, 0.8).forEach(s => [0.14, 0.27, 0.40, 0.53, 0.65].forEach(f => { const p = fv(W, s, f, 1); p.y += 0.035; L.push({ s, f, p, ph: Math.random() * TAU, sep: 0 }); }));
  const geo = new T.BoxGeometry(0.62, 0.02, 0.06); geo.translate(0.31, 0, 0);
  const im = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: 0xff3b1f, fog: false, toneMapped: false }), L.length); im.frustumCulled = false; PO.body.add(im);
  return { im, L, m4: new T.Matrix4(), q: new T.Quaternion(), e: new T.Euler(0, 0, 0, 'YZX') };
})();
/* Verdichtungsstoss und Überschallgebiet auf der Flügeloberseite (beide Seiten) */
const SHK = { m1: new T.MeshBasicMaterial({ color: 0x7fdcff, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false, fog: false, toneMapped: false }), m2: new T.MeshBasicMaterial({ color: 0x2fa8ff, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false, fog: false, toneMapped: false }), sheet: null, zone: null, key: '' };
function buildShock(xs, k) {
  const key = xs.toFixed(3) + '|' + k.toFixed(2); if (key === SHK.key) return; SHK.key = key;
  [SHK.sheet, SHK.zone].forEach(o => { if (o) { o.geometry.dispose(); PO.body.remove(o); } });
  const ss = stepsBy(1.7, 11.5, 0.4), h = 0.10 + 0.45 * k;
  const sheet = gridGeo(ss, [0, 1], (s, u) => { const p = foilPt(W, s, xs, 1); return [p[0], p[1] + 0.01 + u * h * (1 - 0.55 * s / TIP), p[2]]; });
  const zone = gridGeo(ss, range(0.06, xs, 10), (s, f) => { const p = foilPt(W, s, f, 1); return [p[0], p[1] + 0.014 + 0.05 * k * Math.sin(PI * (f - 0.06) / (xs - 0.06)), p[2]]; });
  SHK.sheet = new T.Mesh(both(sheet), SHK.m1); SHK.zone = new T.Mesh(both(zone), SHK.m2);
  SHK.sheet.renderOrder = SHK.zone.renderOrder = 6; SHK.sheet.frustumCulled = SHK.zone.frustumCulled = false; PO.body.add(SHK.sheet, SHK.zone);
}
/* Anströmung: Streifen, die mit der relativen Luftströmung am Flugzeug vorbeiziehen */
const STRK = (function () {
  const n = LOW ? 46 : 80, im = new T.InstancedMesh(new T.BoxGeometry(2.6, 0.04, 0.04), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false, fog: false }), n), P = [];
  const seed = p => { p.set(p.x, lerp(-13, 15, Math.random()), lerp(-26, 26, Math.random())); if (Math.abs(p.z) < 3 && Math.abs(p.y) < 3) p.y += p.y < 0 ? -3.5 : 3.5; return p; };
  for (let i = 0; i < n; i++) P.push(seed(V(lerp(-50, 62, Math.random()), 0, 0)));
  im.frustumCulled = false; im.renderOrder = 4; PO.g.add(im);
  return { im, P, n, seed, m4: new T.Matrix4(), v: V() };
})();
/* Randwirbel: Doppelwendel ab den Winglets, Achse in Richtung der Anströmung */
const VORT = (function () {
  const curve = ph => { const P = []; for (let x = 0; x <= 90; x += 0.3) { const r = 0.18 + 1.6 * (1 - Math.exp(-x / 14)), a = x * TAU / 6.5 + ph; P.push(V(x, r * Math.cos(a), r * Math.sin(a))); } return new T.CatmullRomCurve3(P); };
  const geo = merge([new T.TubeGeometry(curve(0), 700, 0.05, 5), new T.TubeGeometry(curve(PI), 700, 0.05, 5)]);
  const m = new T.MeshBasicMaterial({ color: 0xf4f9ff, transparent: true, opacity: 0.5, depthWrite: false, fog: false });
  const sp = SD.pt(SD.le(1) + 0.55 * SD.ch(1), 0, 1), tip = V(sp[0], sp[1], sp[2]);
  return { m, tip, g: SIDES.map(side => { const o = new T.Group(), me = new T.Mesh(geo, m); me.frustumCulled = false; o.add(me); PO.g.add(o); return { o, me, side }; }) };
})();

/* Nachlauf des abgelösten Flügels: kurze, zitternde Striche hinter dem Flügel; ihre Bahn folgt der Anströmung, die Dicke wächst mit der Ablösung */
const WAKE = (function () {
  const n = LOW ? 150 : 260, im = new T.InstancedMesh(new T.BoxGeometry(0.75, 0.05, 0.05), new T.MeshBasicMaterial({ color: 0xffa24a, transparent: true, opacity: 0.75, depthWrite: false, fog: false, toneMapped: false }), n), P = [];
  for (let i = 0; i < n; i++) P.push({ x: Math.random() * 20, h: Math.random(), s: lerp(1.6, 9.5, Math.random()) * (i % 2 ? 1 : -1), ph: Math.random() * TAU });
  im.frustumCulled = false; im.renderOrder = 5; im.visible = false; PO.g.add(im);
  return { im, P, n, m4: new T.Matrix4(), q: new T.Quaternion(), e: new T.Euler(), sc: V(1, 1, 1) };
})();

/* ---------- Beschriftungen im Bild ---------- */
const pofLblEl = $('pofLabels');
function plbl(key, col, cls) { const el = document.createElement('div'); el.className = 'plbl' + (cls ? ' ' + cls : ''); el.style.setProperty('--c', hex(col)); pofLblEl.appendChild(el); const o = { el, p: V(), d: V(), hd: false, on: false, txt: '' }; PO.L[key] = o; return o; }
[['aA', PCOL.alpha, 'ang'], ['aT', PCOL.axis, 'ang'], ['aG', PCOL.path, 'ang'], ['aP', PCOL.hor, 'ang'], ['mom', 0xff5d5d, 'warn'],
 ['L', PCOL.L], ['W', PCOL.W], ['T', PCOL.T], ['D', PCOL.D], ['Lt', PCOL.Lt], ['hor', PCOL.hor], ['path', PCOL.path], ['axis', PCOL.axis], ['cg', PCOL.cg, 'mk'], ['cp', PCOL.cp, 'mk'], ['np', PCOL.np, 'mk'], ['ac', PCOL.ac, 'mk'],
 ['Lv', PCOL.L], ['Lh', PCOL.L], ['shock', 0x9fe8ff], ['vort', 0xf4f9ff], ['wake', 0xffa24a, 'warn'], ['wind', 0xffffff]].forEach(q => plbl(q[0], q[1], q[2]));
function setL(key, on, p, txt, dir) { const o = PO.L[key]; o.on = !!on; if (on) { o.p.copy(p); o.hd = !!dir; if (dir) o.d.copy(dir).normalize(); if (txt !== o.txt) { o.txt = txt; o.el.textContent = txt; o.w = 0; } } }
const _pv = V(), _pv2 = V();
/* Beschriftung am Punkt; mit Richtung liegt sie jenseits des Punkts (Pfeilspitze, Bogen), ohne ihn zu verdecken */
const LBL_BLOCK = ['pofHud', 'pofBar'].map(id => $(id));
function drawPofLabels(Wd, Hd) {
  /* HUD und Werkzeugleiste gelten als belegt: keine Beschriftung darunter */
  const placed = [], br = pofLblEl.getBoundingClientRect();
  LBL_BLOCK.forEach(el => { const b = el.getBoundingClientRect(); if (b.width) placed.push([b.left - br.left - 4, b.top - br.top - 4, b.right - br.left + 4, b.bottom - br.top + 4]); });
  Object.keys(PO.L).forEach(k => {
    const o = PO.L[k]; let vis = o.on && S.mode === 'pof';
    if (vis) { _pv.copy(o.p).project(camera); vis = _pv.z < 1 && Math.abs(_pv.x) < 1.1 && Math.abs(_pv.y) < 1.1; }
    if (vis) {
      if (!o.w) { o.w = o.el.offsetWidth; o.h = o.el.offsetHeight; }
      const w = o.w, h = o.h; let cx = (_pv.x + 1) / 2 * Wd, cy = (1 - _pv.y) / 2 * Hd;
      if (o.hd) {
        _pv2.copy(o.d).multiplyScalar(4).add(o.p).project(camera);
        let dx = (_pv2.x + 1) / 2 * Wd - cx, dy = (1 - _pv2.y) / 2 * Hd - cy; const l = Math.hypot(dx, dy);
        if (l > 0.5) { dx /= l; dy /= l; const off = Math.min(Math.abs(dx) > 1e-3 ? w / 2 / Math.abs(dx) : 1e9, Math.abs(dy) > 1e-3 ? h / 2 / Math.abs(dy) : 1e9) + 6; cx += dx * off; cy += dy * off; }
      }
      /* am Rand nach innen schieben statt ausblenden */
      const x = Math.round(clamp(cx - w / 2, 2, Wd - 2 - w)), y = Math.round(clamp(cy - h / 2, 2, Hd - 2 - h));
      const r = [x, y, x + w, y + h];
      if (w > Wd - 4 || placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) vis = false;
      else { placed.push(r); o.el.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
    }
    o.el.style.visibility = vis ? 'visible' : 'hidden';
  });
}

/* ---------- Bild je Zustand aktualisieren ---------- */
const QW = new T.Quaternion(), QB = new T.Quaternion(), _q1 = new T.Quaternion(), _e = new T.Euler(), XA = V(1, 0, 0), ZA = V(0, 0, 1);
const bw = (x, y, z) => V(x, y, z).applyMatrix4(root.matrixWorld);
const kN = n => nf(n / 1000, 0) + ' kN', deg = (v, d) => (v < -0.05 ? '−' : '') + nf(Math.abs(v), d == null ? 1 : d) + '°';
let pofTuck = 0;
const tuckOf = R => PF.mtrim ? 0 : -7 * sstep(R.mc + 0.01, R.mc + 0.13, R.M);
function pofPose() {
  const R = PR;
  pofTuck = tuckOf(R);
  QW.setFromAxisAngle(ZA, -R.gam * D2R).multiply(_q1.setFromAxisAngle(XA, -R.phi * D2R));
  QB.copy(QW).multiply(_q1.setFromAxisAngle(ZA, -(R.aI + pofTuck) * D2R));
  if (!FLY.quaternion.equals(QB)) { FLY.quaternion.copy(QB); PF.shT = Math.max(PF.shT, 0.0001); }
  FLY.updateMatrixWorld(true); syncOccInv();
}
function pofOverlay() {
  const R = PR, sh = PF.show, Ls = 6.5, C = R0.clone(), turn = LESSONS[PF.lesson].id === 'turn';
  const up = UPV.clone().applyQuaternion(QW), wind = XA.clone().applyQuaternion(QW), fwd = XA.clone().negate().applyQuaternion(QB);
  /* Kräfte */
  const cpW = bw(R.xcp, RUL.y, RUL.z), cgW = bw(R.xcg, RUL.y, RUL.z), eW = bw(XE - 0.2, YE, ZE), tW = bw(MACG.xht, HTY - 0.08, 1.9);
  const f = sh.forces;
  const oL = turn ? C : cpW, oW = turn ? C : cgW, lenL = (turn ? R.L : R.Lw) / R.Wn * Ls;
  setArrow(POV.L, oL, up, f ? lenL : 0); setArrow(POV.W, oW, V(0, -1, 0), f ? Ls : 0);
  setArrow(POV.T, eW, fwd, f && !turn ? R.Treq / R.Wn * Ls * 5 : 0); setArrow(POV.D, cpW, wind, f && !turn ? R.D / R.Wn * Ls * 5 : 0);
  setArrow(POV.Lt, tW, R.Lt < 0 ? up.clone().negate() : up, f && !turn ? Math.abs(R.Lt) / R.Wn * Ls * 5 : 0);
  const dn = V(0, -1, 0), ltd = R.Lt < 0 ? up.clone().negate() : up;
  setL('L', f && lenL > 0.3, oL.clone().addScaledVector(up, lenL), (turn ? 'Lift ' : 'Wing lift ') + kN(turn ? R.L : R.Lw), up);
  setL('W', f, oW.clone().add(V(0, -Ls, 0)), 'Weight ' + kN(R.Wn), dn);
  setL('T', f && !turn, eW.clone().addScaledVector(fwd, R.Treq / R.Wn * Ls * 5), 'Thrust ×5 · ' + kN(R.Treq), fwd);
  setL('D', f && !turn, cpW.clone().addScaledVector(wind, R.D / R.Wn * Ls * 5), 'Drag ×5 · ' + kN(R.D), wind);
  setL('Lt', f && !turn && Math.abs(R.Lt) > 500, tW.clone().addScaledVector(ltd, Math.abs(R.Lt) / R.Wn * Ls * 5), 'Tail ×5 · ' + (R.Lt < 0 ? 'Downforce ' : 'Lift ') + kN(Math.abs(R.Lt)), ltd);
  /* Kurve von vorn: senkrechter und waagrechter Anteil des Auftriebs, Querneigung */
  const tv = f && turn && R.phi > 0.5, Lv = R.L * Math.cos(R.phi * D2R) / R.Wn * Ls, Lh = R.L * Math.sin(R.phi * D2R) / R.Wn * Ls, hz = V(0, 0, -1);
  setArrow(POV.Lv, C, V(0, 1, 0), tv ? Lv : 0); setArrow(POV.Lh, C, hz, tv ? Lh : 0);
  setL('Lv', tv, C.clone().add(V(0, Lv * 0.6, 0)), 'carries the weight', V(0, 0, 1));
  setL('Lh', tv, C.clone().add(V(0, 0, -Lh)), 'Centripetal force', hz);
  POV.vert.visible = POV.horZ.visible = !!(turn && f);
  setDir(POV.vert, C, V(0, 1, 0)); setDir(POV.horZ, C.clone().add(V(0, 0, 10)), hz);
  if (turn && f && R.phi > 0.5) { const hp = R.phi * D2R / 2, rd = V(0, Math.cos(hp), -Math.sin(hp)); setArc(POV.aP, C, 4.8, 0, R.phi * D2R, 'yz', 1.0); setL('aP', true, C.clone().addScaledVector(rd, 5.0), 'φ ' + deg(R.phi, 0), rd); }
  else { POV.aP.g.visible = false; setL('aP', false); }
  /* Winkel in der Seitenansicht: Horizont, Flugbahn, Längsachse */
  const a = !!sh.angles && !turn, th = Math.asin(clamp(fwd.y, -1, 1)) / D2R, g = R.gam;
  [POV.hor, POV.path, POV.pathB, POV.axis].forEach(o => { o.visible = a; });
  if (a) {
    setDir(POV.hor, C.clone().add(V(7, 0, 0)), V(-1, 0, 0));
    const pv = V(-Math.cos(g * D2R), Math.sin(g * D2R), 0); setDir(POV.path, C, pv); setDir(POV.pathB, C, pv.clone().negate());
    setDir(POV.axis, C.clone().addScaledVector(fwd, -9), fwd);
    const aA = (R.aI + pofTuck), rA = 19, rT = 22, rG = 25, eL = 28, vU = V(0, 1, 0), vD = V(0, -1, 0), onL = (d, r) => C.clone().addScaledVector(d, r);
    setArc(POV.aA, C, rA, PI - th * D2R, PI - g * D2R, 'xy', 1.2); setArc(POV.aT, C, rT, PI - th * D2R, PI, 'xy'); setArc(POV.aG, C, rG, PI - g * D2R, PI, 'xy');
    /* Winkelwerte am Bogenende, ausserhalb des Winkels: so bleiben auch kleine Winkel lesbar */
    setL('aA', true, onL(pv, rA), 'α ' + deg(aA), aA >= 0 ? vD : vU);
    setL('aT', Math.abs(th) > 0.05, onL(fwd, rT), 'θ ' + deg(th), th >= 0 ? vU : vD);
    setL('aG', Math.abs(g) > 0.05, onL(pv, rG), 'γ ' + deg(g), g >= 0 ? vU : vD);
    /* Namen der drei Linien an ihren Enden */
    setL('hor', true, C.clone().add(V(-eL, 0, 0)), 'Horizon', V(-1, 0, 0));
    setL('path', true, onL(pv, eL), 'Flight path', pv);
    setL('axis', true, onL(fwd, eL), 'Longitudinal axis', fwd);
  } else { [POV.aA, POV.aT, POV.aG].forEach(o => { o.g.visible = false; }); ['aA', 'aT', 'aG', 'hor', 'path', 'axis'].forEach(k => setL(k, false)); }
  /* MAC-Lineal mit Marken */
  RUL.g.visible = !!sh.ruler;
  const rm = { cg: R.xcg, cp: R.xcp, ac: R.xac, np: R.xnp }, rt = { cg: 'CG ' + nf(R.cgP, 0) + ' %', cp: 'CP ' + nf(R.cpP, 0) + ' %', ac: 'AC ' + nf(R.acP, 0) + ' %', np: 'NP ' + nf(R.npP, 0) + ' %' }, dy = { cg: -0.75, cp: 0.75, ac: -1.4, np: 1.4 };
  /* Marken über dem Lineal rechts daneben, darunter links: so bleiben Auftriebs- und Gewichtspfeil frei */
  Object.keys(rm).forEach(k => { RUL.M[k].position.x = rm[k]; setL(k, sh.ruler, bw(rm[k], RUL.y + dy[k], RUL.z), rt[k], V(dy[k] > 0 ? 1 : -1, 0, 0)); });
  /* Mach Tuck: kopflastiges Moment, solange nicht getrimmt */
  const mo = pofTuck < -0.3;
  POV.mom.g.visible = POV.momH.visible = mo;
  if (mo) {
    const cc = bw(R.xcg, -0.45, 0), r = 3.1, a0 = 0.45, a1 = 2.35; setArc(POV.mom, cc, r, a0, a1, 'xy', 2);
    POV.momH.position.set(cc.x + r * Math.cos(a1), cc.y + r * Math.sin(a1), cc.z); POV.momH.quaternion.setFromUnitVectors(UPV, V(-Math.sin(a1), Math.cos(a1), 0));
    setL('mom', true, cc.clone().add(V(0, r + 1.0, 0)), 'Mach tuck: nose drops');
  } else setL('mom', false);
  /* Stoss */
  const sk = sh.shock ? R.shock : 0;
  if (sk > 0.02) { buildShock(R.xs, sk); SHK.sheet.visible = SHK.zone.visible = true; SHK.m1.opacity = 0.4 + 0.45 * sk; SHK.m2.opacity = 0.18 + 0.27 * sk; setL('shock', true, bw(foilPt(W, 6.5, R.xs, 1)[0], W.yr(6.5) + 0.7, 6.5), 'Shock wave', up); }
  else { if (SHK.sheet) SHK.sheet.visible = SHK.zone.visible = false; setL('shock', false); }
  /* Nachlauf und Höhenleitwerk */
  const wk = sh.wake && R.aI > R.ac - 1; WAKE.im.visible = !!wk;
  setL('wake', !!sh.wake, bw(35.2, 4.3, 0), R.wake > 0.5 ? 'Tail in the wake: elevators lose effect' : wk ? 'Tail still in clean air, wake below' : 'Tail in clean air', V(0, 1, 0));
  /* Strömung, Fäden, Wirbel: Sichtbarkeit */
  STRK.im.visible = !!sh.flow; TUFT.im.visible = !!sh.flow;
  VORT.g.forEach(v => { v.o.visible = !!sh.vortex; });
  const vt = bw(VORT.tip.x, VORT.tip.y, VORT.tip.z);
  setL('vort', !!sh.vortex, vt.clone().addScaledVector(wind, 19).add(V(0, 2.4, 0)), 'Tip vortex');
  setL('wind', !!sh.flow && !turn, C.clone().addScaledVector(wind, -29).add(V(0, 6.5, 0)), 'Airflow');
}
/* Animation je Bild: Böe, Streifen, Fäden, Wirbel, Wolken */
function pofFrame(dt) {
  PF.t += dt; let changed = false;
  if (PF.gust) {
    const sm = PR.sm, w0 = TAU / 2.8, K = w0 * w0 / 0.2, Cd = 2 * 0.42 * w0;
    PF.dAlV += (-K * sm * PF.dAl - Cd * PF.dAlV) * dt; PF.dAl = clamp(PF.dAl + PF.dAlV * dt, -14, 14); PF.gustT += dt;
    if (Math.abs(PF.dAl) >= 14) PF.dAlV = 0;
    pofRec();
    if ((Math.abs(PF.dAl) < 0.03 && Math.abs(PF.dAlV) < 0.05 && PF.gustT > 1) || PF.gustT > 12) { PF.gust = 0; PF.dAl = 0; PF.dAlV = 0; }
    changed = true;
  }
  if (changed) { PR = pfSolve(PF); pofSync(); }
  pofPose(); pofOverlay();
  const R = PR, wind = XA.clone().applyQuaternion(QW), v = 10 + R.tas * 0.11;
  /* Streifen ziehen mit der Anströmung vorbei */
  if (STRK.im.visible) {
    for (let i = 0; i < STRK.n; i++) {
      const p = STRK.P[i]; p.x += v * dt; if (p.x > 62) { p.x -= 112; STRK.seed(p); }
      STRK.v.copy(p).applyQuaternion(QW).add(R0); STRK.m4.compose(STRK.v, QW, ONE3); STRK.im.setMatrixAt(i, STRK.m4);
    }
    STRK.im.instanceMatrix.needsUpdate = true;
  }
  /* Fäden: anliegend ruhig, abgelöst flatternd und teils nach vorn */
  if (TUFT.im.visible) {
    const slats = R.conf > 0;
    TUFT.L.forEach((t, i) => {
      const acl = R.ac + (slats ? -1 + 2.5 * t.s / TIP : 1.5 - 3 * t.s / TIP), front = 1 - clamp((R.aI - acl + 2) / 5, 0, 1);
      let tg = t.f > front ? 1 : 0; if (R.buf === 'high' && t.f > R.xs) tg = 1;
      t.sep = lerp(t.sep, tg, Math.min(1, dt * 4));
      const T1 = PF.t, ps = t.sep * (1.5 * Math.sin(T1 * 7.3 + t.ph) + 1.0 * Math.sin(T1 * 12.7 + 2 * t.ph) + PI * 0.55 * (1 + Math.sin(T1 * 1.4 + t.ph))) + (1 - t.sep) * 0.05 * Math.sin(T1 * 9 + t.ph);
      TUFT.e.set(0, ps, t.sep * 0.35 * (0.6 + Math.sin(T1 * 11 + t.ph))); TUFT.q.setFromEuler(TUFT.e); TUFT.m4.compose(t.p, TUFT.q, ONE3); TUFT.im.setMatrixAt(i, TUFT.m4);
    });
    TUFT.im.instanceMatrix.needsUpdate = true;
  }
  /* Wirbel: Stärke ~ Gewicht / (Dichte · Geschwindigkeit) */
  if (PF.show.vortex) {
    const s = clamp(R.Lreq / (R.at.rho * R.tas) / 7600, 0.12, 1.3) * (R.conf >= 3 ? 0.85 : 1);
    VORT.m.opacity = 0.14 + 0.45 * Math.min(1, s);
    VORT.g.forEach(o => { const t = o.side > 0 ? VORT.tip : V(VORT.tip.x, VORT.tip.y, -VORT.tip.z); o.o.position.copy(bw(t.x, t.y, t.z)); o.o.quaternion.copy(QW); o.me.rotation.x -= o.side * dt * 2.6 * s; });
  }
  /* Nachlauf: Anfang an der Flügelhinterkante, dann mit der Anströmung nach hinten; je grösser der Anstellwinkel, desto dicker */
  if (WAKE.im.visible) {
    const thick = 0.5 + 3.2 * sstep(R.ac - 1, R.ac + 12, R.aI);
    WAKE.P.forEach((p, i) => {
      p.x += dt * (4 + 5 * (1 - p.h * 0.3)); if (p.x > 20) p.x -= 20;
      const s = Math.abs(p.s), a = foilPt(W, s, 0.35 + 0.6 * p.h, 1), T1 = PF.t;
      STRK.v.set(a[0], a[1], p.s).applyMatrix4(root.matrixWorld).addScaledVector(wind, p.x);
      _pv.copy(UPV).applyQuaternion(QW); STRK.v.addScaledVector(_pv, (p.h - 0.35) * thick * (0.35 + p.x / 14) + 0.18 * Math.sin(T1 * 5 + p.ph));
      WAKE.e.set(0, 0.9 * Math.sin(T1 * 4.1 + p.ph), 1.1 * Math.sin(T1 * 5.3 + 2 * p.ph)); WAKE.q.setFromEuler(WAKE.e).premultiply(QW);
      WAKE.sc.setScalar(sstep(0, 1.5, p.x) * (1 - sstep(16, 20, p.x)) + 0.001); WAKE.m4.compose(STRK.v, WAKE.q, WAKE.sc); WAKE.im.setMatrixAt(i, WAKE.m4);
    });
    WAKE.im.instanceMatrix.needsUpdate = true;
  }
  CLOUDS.move(dt * R.tas * 0.35);
  if (PF.shT > 0) { PF.shT += dt; if (PF.shT > 0.35) { PF.shT = 0; shadowDirty = true; } }
  return true;
}
/* ====================== BEDIENUNG UND DARSTELLUNG ====================== */
let dirty = true;
const S = { sel: null, hit: '', cut: 'aus', cutX: 14, labels: false, preset: 'aussen', view: 'home', inside: false, mode: 'model', doc: null, lblOnly: null };

/* ---------- Bauteile vorbereiten: Werkstoffe einsammeln, Treffer zuordnen ---------- */
byId.verkleidung.clip = true;
const CLIPQ = ['bugfahrwerk'];          // nur beim Querschnitt mitschneiden
const SELC = lin(0x5c3c00);
comps.forEach(c => {
  const set = new Set();
  c.g.traverse(o => { if (o.isMesh) { o.userData.c = c; o.userData.cs0 = o.castShadow; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => set.add(m)); } });
  c.all = Array.from(set);
  c.mats = c.all.filter(m => m.isMeshStandardMaterial);
  c.mats.forEach(m => { m.userData.e0 = m.emissive.clone(); m.userData.o0 = { t: m.transparent, o: m.opacity, d: m.depthWrite }; });
  if (c.clip || CLIPQ.indexOf(c.id) >= 0) c.all.forEach(m => { m.clipShadows = true; if (!m.clippingPlanes) m.clippingPlanes = []; });
});
LIGHTS.forEach(l => { l.m.userData.noHi = true; });

function applyGhost(c) {
  c.mats.forEach(m => {
    const o = m.userData.o0;
    if (o.env == null) { o.env = m.envMapIntensity; o.cc = m.clearcoat || 0; }
    if (c.ghost) { m.transparent = true; m.opacity = Math.min(o.o, 0.13); m.depthWrite = false; m.envMapIntensity = 0.25; if (m.isMeshPhysicalMaterial) m.clearcoat = 0; }
    else { m.transparent = o.t; m.opacity = o.o; m.depthWrite = o.d; m.envMapIntensity = o.env; if (m.isMeshPhysicalMaterial) m.clearcoat = o.cc; }
    if (m.userData.u && m.userData.u.uHatch) m.userData.u.uHatch.value = c.ghost || m.userData.solid === false ? 0 : 1;
    m.needsUpdate = true;
  });
  c.g.traverse(o => { if (o.isMesh) o.castShadow = !c.ghost && !!o.userData.cs0; });
  shadowDirty = true; dirty = true;
}
function applyHi(c) {
  const on = S.sel === c;
  c.mats.forEach(m => { if (m.userData.noHi) return; m.emissive.copy(m.userData.e0); if (on) m.emissive.add(SELC); });
  dirty = true;
}
/* Innere Triebwerksteile nur zeichnen, wenn die Gondel offen oder durchsichtig ist */
function engInner() { const g = byId.gondel, closed = g.vis && !g.ghost; ENG.forEach(E => E.comps.forEach(ec => { if (ec.inner) ec.g.visible = !closed; })); }
function applyVis() {
  comps.forEach(c => { c.g.visible = c.vis; if (c.row) { c.chk.checked = c.vis; c.row.classList.toggle('off', !c.vis); c.ghBtn.setAttribute('aria-pressed', c.ghost); } });
  engInner(); syncPresets(); syncLegend(); syncOcc(); shadowDirty = true; dirty = true;
}
/* Cockpit innen abgedunkelt, solange der Rumpf geschlossen ist */
function syncOcc() { const r = byId.rumpf; OCC.value = r.vis && !r.ghost && (S.cut === 'aus' || (S.cut === 'quer' && S.cutX < 1.6)) ? 1 : 0; }
const CUTS = { aus: [], laengs: [new T.Plane(V(0, 0, -1), 0.20)], oben: [new T.Plane(V(0, -1, 0), 0.55)], quer: [new T.Plane(V(1, 0, 0), -12)] };
/* Schnittebenen gelten in Flugzeugachsen; three.js schneidet in Weltachsen, darum Kopien mit der Lage des Flugzeugs (1,6° Neigung am Boden) */
const CUTW = {}; Object.keys(CUTS).forEach(k => { CUTW[k] = CUTS[k].map(p => p.clone()); });
const FUELW = FUEL.plane.clone();
function syncPlanes() {
  root.updateMatrixWorld(); CUTS.quer[0].constant = -S.cutX;
  Object.keys(CUTS).forEach(k => CUTS[k].forEach((p, i) => CUTW[k][i].copy(p).applyMatrix4(root.matrixWorld)));
  FUELW.copy(FUEL.plane).applyMatrix4(root.matrixWorld);
}
function applyCut() {
  syncPlanes(); const pl = CUTW[S.cut];
  comps.forEach(c => { const q = CLIPQ.indexOf(c.id) >= 0; if (c.clip || q) c.all.forEach(m => { m.clippingPlanes = m.userData.fuel ? [FUELW].concat(pl) : (q && S.cut !== 'quer' ? [] : pl); m.needsUpdate = true; }); });
  $('cutX').hidden = S.cut !== 'quer';
  syncOcc(); syncBar(); shadowDirty = true; dirty = true;
}

/* ---------- Systemliste ---------- */
const CAT_ORDER = ['Structure', 'Flight controls', 'Landing gear', 'Engines', 'Systems', 'Cabin and cargo', 'Avionics and lights'];
const listEl = $('list'), infoEl = $('info');
const ICON_GHOST = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor"/></svg>';
CAT_ORDER.forEach(cat => {
  const ids = comps.filter(c => c.cat === cat); if (!ids.length) return;
  const h = document.createElement('div'); h.className = 'grp-h'; h.innerHTML = '<h3>' + esc(cat) + '</h3><button type="button" data-cat="' + esc(cat) + '">all on/off</button>'; listEl.appendChild(h);
  const ul = document.createElement('ul');
  ids.forEach(c => {
    const li = document.createElement('li'); li.className = 'row'; li.dataset.id = c.id;
    li.innerHTML = '<input type="checkbox" aria-label="' + esc(c.name) + ' show"><button type="button" class="nm"><i class="sw" style="background:' + hex(c.color) + '"></i><span>' + esc(c.name) + '</span><small>' + esc(c.ata) + '</small></button><button type="button" class="gh" aria-pressed="false" aria-label="' + esc(c.name) + ' transparent" title="Transparent">' + ICON_GHOST + '</button>';
    ul.appendChild(li); c.row = li; c.chk = li.firstChild; c.ghBtn = li.lastChild;
  });
  listEl.appendChild(ul);
});
listEl.addEventListener('change', e => { const li = e.target.closest('.row'); if (!li) return; byId[li.dataset.id].vis = e.target.checked; S.preset = null; applyVis(); });
listEl.addEventListener('click', e => {
  const gb = e.target.closest('[data-cat]');
  if (gb) { const cs = comps.filter(c => c.cat === gb.dataset.cat), any = cs.some(c => c.vis); cs.forEach(c => { c.vis = !any; }); S.preset = null; applyVis(); return; }
  const li = e.target.closest('.row'); if (!li) return; const c = byId[li.dataset.id];
  if (e.target.closest('.gh')) { c.ghost = !c.ghost; if (c.ghost) c.vis = true; applyGhost(c); S.preset = null; applyVis(); if (S.sel === c) renderInfo(); }
  else if (e.target.closest('.nm')) { if (!c.vis) { c.vis = true; applyVis(); } select(c, '', true); }
});

/* ---------- Ansichten ---------- */
const ALL = comps.map(c => c.id), without = (a, b) => a.filter(x => b.indexOf(x) < 0);
const SKINS = ['rumpf', 'radom', 'verkleidung', 'tueren', 'fluegel', 'sharklet', 'hoehenleitwerk', 'seitenleitwerk', 'gondel'];
const CTRL = ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder'];
const SYS = ['kraftstoff', 'hyd_g', 'hyd_b', 'hyd_y', 'elektrik', 'zapfluft', 'klima', 'apu', 'wasser', 'sauerstoff', 'brandschutz', 'eisschutz', 'rechner'];
const GEARS = ['hauptfahrwerk', 'bugfahrwerk'], ENGS = ['triebwerk', 'anbau', 'pylone'];
const PRESETS = [
  { id: 'aussen', name: 'Exterior', vis: without(ALL, ['struktur', 'fluegelstruktur'].concat(SYS)).concat(['apu']), ghost: [], cut: 'aus', view: 'home' },
  { id: 'roentgen', name: 'X-ray', vis: without(ALL, ['struktur', 'fluegelstruktur', 'kabine']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'struktur', name: 'Structure', vis: ['rumpf', 'struktur', 'fluegelstruktur', 'fluegel', 'sharklet', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung', 'gondel'].concat(CTRL, GEARS, ENGS), ghost: ['rumpf', 'fluegel', 'sharklet', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung'], cut: 'aus', view: 'home' },
  { id: 'systeme', name: 'All systems', vis: SKINS.concat(CTRL, GEARS, ENGS, SYS, ['sensoren', 'licht', 'adg']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'hydraulik', name: 'Hydraulics', vis: SKINS.concat(CTRL, GEARS, ['triebwerk', 'pylone', 'hyd_g', 'hyd_b', 'hyd_y', 'adg']), ghost: SKINS, cut: 'aus', view: 'top' },
  { id: 'kraftstoff', name: 'Fuel', vis: SKINS.concat(['triebwerk', 'pylone', 'kraftstoff', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'luft', name: 'Air and air conditioning', vis: SKINS.concat(['triebwerk', 'pylone', 'zapfluft', 'klima', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kabine', name: 'Cabin', vis: without(ALL, ['struktur', 'fluegelstruktur'].concat(SYS)).concat(['apu']), ghost: [], cut: 'oben', view: 'top' },
  { id: 'triebwerk', name: 'Engines exposed', vis: without(ALL, ['struktur', 'fluegelstruktur', 'gondel'].concat(SYS)).concat(['apu']), ghost: [], cut: 'aus', view: 'eng' }
];
const presetEl = $('presets');
PRESETS.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.name; b.dataset.p = p.id; presetEl.appendChild(b); p.btn = b; });
function syncPresets() { PRESETS.forEach(p => p.btn.setAttribute('aria-pressed', S.preset === p.id)); }
function runPreset(p, dur) {
  comps.forEach(c => { c.vis = p.vis.indexOf(c.id) >= 0; const g = p.ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
  S.preset = p.id; S.cut = p.cut; applyCut(); applyVis(); goView(p.view, dur);
  if (S.sel) renderInfo();
}
presetEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) runPreset(PRESETS.filter(p => p.id === b.dataset.p)[0]); });

/* ---------- Kamera ---------- */
const VIEWS = {
  home: { dir: [-0.62, 0.26, 0.72], t: [17.4, 0.0, 0], span: 24 }, side: { dir: [0, 0.03, 1], t: [18.1, 0.7, 0], span: 31 },
  top: { dir: [0.0001, 1, 0.012], t: [18.0, 0, 0], span: 38 }, front: { dir: [-1, 0.1, 0.06], t: [14, 0.5, 0], span: 22 },
  rear: { dir: [1, 0.20, 0.42], t: [22, 0.6, 0], span: 24 }, eng: { dir: [-0.80, 0.24, 0.62], t: [XE + 1.4, YE + 0.4, ZE], span: 6.2 },
  cockpit: { pos: [3.38, 0.62, 0.0], t: [2.30, 0.10, 0], fov: 72 }, pilot: { pos: [2.80, 0.58, 0.51], t: [2.0, 0.42, 0.47], fov: 68 },
  cabin: { pos: [22.9, 0.62, 0.0], t: [8, 0.30, 0], fov: 62 }
};
let camAnim = null;
function flyTo(pos, tgt, dur) {
  if (REDUCED || dur === 0) { camera.position.copy(pos); controls.target.copy(tgt); camAnim = null; dirty = true; return; }
  camAnim = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, k: 0, dur: dur || 1.1 };
}
function stepCam(dt) {
  if (!camAnim) return false;
  camAnim.k = Math.min(1, camAnim.k + dt / camAnim.dur); const e = sstep(0, 1, camAnim.k);
  camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e);
  if (camAnim.k >= 1) camAnim = null; return true;
}
function distFor(span) {
  const vf = camera.fov * D2R / 2, hf = Math.atan(Math.tan(vf) * camera.aspect);
  return span / 2 / Math.tan(Math.min(vf, hf)) * 1.06 + span * 0.1;
}
function setInside(on) {
  S.inside = on; document.body.classList.toggle('inside', on);
  camera.near = on ? 0.03 : 0.1; camera.updateProjectionMatrix();
  controls.minDistance = on ? 0.02 : 0.4; controls.maxDistance = on ? 2.0 : S.mode === 'pof' ? 240 : 170; controls.maxPolarAngle = on ? PI * 0.97 : S.mode === 'pof' ? PI * 0.96 : PI * 0.6;
  controls.rotateSpeed = on ? 0.45 : 0.7;
}
function goView(v, dur) {
  const w = VIEWS[v]; if (!w) return; S.view = v;
  const inside = !!w.pos; if (inside || S.inside) dur = 0;      // durch die Rumpfhaut wird nicht geflogen
  if (inside) {
    /* Innenansicht: Rumpf geschlossen und deckend, Innenraum sichtbar */
    ['rumpf', 'tueren', 'cockpit', 'kabine'].forEach(id => { const c = byId[id]; c.vis = true; if (c.ghost) { c.ghost = false; applyGhost(c); } });
    if (S.cut !== 'aus') { S.cut = 'aus'; applyCut(); }
    S.preset = null; applyVis();
  }
  setInside(inside);
  const fov = inside ? w.fov : 30; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  if (inside) { root.updateMatrixWorld(); const p = V(w.pos[0], w.pos[1], w.pos[2]).applyMatrix4(root.matrixWorld), t = V(w.t[0], w.t[1], w.t[2]).applyMatrix4(root.matrixWorld); flyTo(p, p.clone().addScaledVector(t.sub(p).normalize(), 0.25), dur); }
  else {
    const portrait = camera.aspect < 0.9, dd = v === 'top' && portrait ? [0.012, 1, 0.0001] : w.dir;      // Draufsicht im Hochformat mit der Nase nach oben
    const d = V(dd[0], dd[1], dd[2]).normalize(), t = V(w.t[0], w.t[1], w.t[2]); flyTo(t.clone().addScaledVector(d, distFor(v === 'top' && portrait ? 44 : v === 'home' && camera.aspect < 1.15 ? 33 : w.span)), t, dur);
  }
  syncBar(); dirty = true;
}
function focusComp(c) {
  if (S.inside) setInside(false);
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  const b = new T.Box3(); c.g.traverseVisible(o => { if (o.isMesh) b.expandByObject(o); });
  if (b.isEmpty()) b.setFromObject(c.g); if (b.isEmpty()) return;
  const ctr = b.getCenter(V()), size = b.getSize(V()).length();
  const dir = camera.position.clone().sub(controls.target).normalize();
  flyTo(ctr.clone().addScaledVector(dir, Math.max(3, distFor(size * 0.72))), ctr); S.view = null; syncBar();
}

/* ---------- Infokarte ---------- */
const INTRO = '<div class="ih"><h2>Choose a part</h2></div><p class="txt" style="margin-top:8px">' + (TOUCH ? 'A tap' : 'A click') + ' on a part in the model or in the list shows its function, data and components. The tick box shows or hides a system, the half circle makes it transparent.</p>';
const FLOWHINT = { kraftstoff: 'fuel', hyd_g: 'hyd_g', hyd_b: 'hyd_b', hyd_y: 'hyd_y', elektrik: 'elec', zapfluft: 'bleed', klima: 'pack', wasser: 'water', sauerstoff: 'oxy', brandschutz: 'fire', eisschutz: 'wai' };
function renderInfo() {
  const c = S.sel;
  infoEl.hidden = !c && !PHONE.matches;
  if (!c) { infoEl.innerHTML = INTRO; return; }
  infoEl.innerHTML = '<div class="ih"><h2>' + esc(c.name) + '</h2><button type="button" data-act="close" aria-label="Close" title="Close">✕</button></div>' +
    '<p class="meta"><span>ATA ' + esc(c.ata) + '</span><span>' + esc(c.cat) + '</span></p>' +
    (S.hit ? '<p class="hit">Clicked: ' + esc(S.hit) + '</p>' : '') +
    (FLOWHINT[c.id] ? '<p class="live" id="liveStat"></p>' : '') + '<p class="txt">' + esc(c.text) + '</p>' +
    (c.facts.length ? '<dl class="facts">' + c.facts.map(f => '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>').join('') + '</dl>' : '') +
    (c.parts.length ? '<h3>Components</h3><ul class="parts">' + c.parts.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') +
    '<div class="acts"><button type="button" class="btn" data-act="focus">Fly to</button><button type="button" class="btn" data-act="iso">Show only this</button>' +
    '<button type="button" class="btn" data-act="ghost" aria-pressed="' + c.ghost + '">' + (c.ghost ? 'Show opaque' : 'Transparent') + '</button><button type="button" class="btn" data-act="hide">' + (c.vis ? 'Hide' : 'Show') + '</button></div>' +
    (c.engine && ENG_URL ? '<p class="src">The engine comes from the cutaway model <a href="' + ENG_URL + '" target="_blank" rel="noopener">LEAP-1A engine 3D</a>; there every module can be cut open on its own.</p>' : '');
  infoEl.scrollTop = 0; lastLive = ''; syncLive(true);
}
infoEl.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'), c = S.sel; if (!b || !c) return;
  const a = b.dataset.act;
  if (a === 'close') { select(null); return; }
  if (a === 'focus') { if (!c.vis) { c.vis = true; applyVis(); } focusComp(c); return; }
  if (a === 'iso') { comps.forEach(x => { x.vis = x === c; }); if (c.ghost) { c.ghost = false; applyGhost(c); } S.preset = null; applyVis(); focusComp(c); }
  if (a === 'ghost') { c.ghost = !c.ghost; if (c.ghost) c.vis = true; applyGhost(c); S.preset = null; applyVis(); }
  if (a === 'hide') { c.vis = !c.vis; S.preset = null; applyVis(); }
  renderInfo();
});
function select(c, hit, fromList) {
  const prev = S.sel; S.sel = c || null; S.hit = hit || '';
  if (prev && prev !== c) applyHi(prev);
  if (c) { applyHi(c); if (!fromList && c.row.scrollIntoView) c.row.scrollIntoView({ block: 'nearest' }); if (PHONE.matches) setTab('info'); }
  comps.forEach(x => x.row && x.row.classList.toggle('sel', x === S.sel));
  renderInfo(); syncLegend(); dirty = true;
}
PHONE.addEventListener && PHONE.addEventListener('change', renderInfo);

/* ---------- Ansichtsleiste und Reiter ---------- */
function syncBar() {
  document.querySelectorAll('#cutSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.cut));
  document.querySelectorAll('#lblSeg button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.l === '1') === S.labels));
  const lv = S.mode === 'pof' ? LESSONS[PF.lesson].view : '', own = !!document.querySelector('#pofCam [data-v="' + lv + '"]');
  document.querySelectorAll('#camSeg button, #pofCam button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view || (b.dataset.v === 'lesson' && !own && S.view === lv)));
}
$('cutSeg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; S.cut = b.dataset.c; S.preset = null;
  if (S.inside && S.cut !== 'aus') goView('home');
  applyCut(); syncPresets();
});
$('cutX').addEventListener('input', e => { S.cutX = +e.target.value; syncPlanes(); syncOcc(); shadowDirty = true; dirty = true; });
$('lblSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.labels = b.dataset.l === '1'; syncBar(); dirty = true; });
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
function setTab(t) { document.body.dataset.tab = t; document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t)); dirty = true; }
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); });

/* ---------- Flugzeugzustand ---------- */
/* CRJ900: Vorflügel fahren mit Klappen 1 aus und ab 20 ganz; Klappenwinkel = Rastenzahl */
const CONF = [[0, 0, '0'], [20, 1, '1'], [20, 8, '8'], [20, 20, '20'], [25, 30, '30'], [25, 45, '45']];
const VFE = [330, 230, 230, 220, 185, 170];        // Klappengrenzgeschwindigkeiten nach EASA-Datenblatt (kt)
const A = {
  gear: 1, gearCmd: 1, conf: 0, slat: 0, flap: 0, sb: 0, sbCmd: 0, gs: 0, gsCmd: 0,
  roll: 0, rollCmd: 0, pitch: 0, pitchCmd: 0, yaw: 0, yawCmd: 0, ths: 2, thsCmd: 2,
  door: 0, doorCmd: 0, eng: [false, false], thr: 0, n1: [0, 0], n2: [0, 0], ang1: [0, 0], ang2: [0, 0], rev: 0, revCmd: 0,
  apu: false, apuN: 0, apuFlap: 0, ext: false, yelec: false, ratCmd: false, rat: 0, ratAng: 0, fuel: 62,
  lights: false, radar: false, air: false, ias: 0, iasCmd: 0, alt: 0, altCmd: 0, hp: [0, 0, 0], pump: null, adg: false, gen0: false, t: 0, ai: false
};
const toward = (x, t, r) => x < t ? Math.min(t, x + r) : Math.max(t, x - r);
const run = k => A.n2[k] > 0.5;
const FS = {};   // Strömung je System
function systems(dt) {
  const any = run(0) || run(1);
  const gen = any || A.apuN > 0.95 || A.ext, bleed = any || A.apuN > 0.95;
  /* System 1 und 2: Triebwerkspumpe (A) und Elektropumpe (B, automatisch mit Klappen oder von Hand); System 3: zwei Elektropumpen, 3B auch vom ADG */
  A.adg = A.air && A.rat > 0.9; const aux = gen && (A.yelec || (A.conf > 0 && (any || A.apuN > 0.95)));
  A.pump = [[run(0), aux], [run(1), aux], [gen && (any || A.yelec), aux || (A.adg && !gen)]];
  const tgt = A.pump.map(p => p[0] || p[1] ? 3000 : 0);
  A.hp = A.hp.map((p, i) => toward(p, tgt[i], dt * (tgt[i] > p ? 2600 : 700)));
  FS.fuel = A.n2[0] > 0.05 || A.n2[1] > 0.05 || A.apuN > 0.1;
  FS.hyd_g = A.hp[0] > 1500; FS.hyd_b = A.hp[1] > 1500; FS.hyd_y = A.hp[2] > 1500;
  FS.elec = gen || A.adg; FS.bleed = bleed; FS.pack = bleed;
  const df = S.mode === 'sys' && S.doc && S.doc.flow || [];
  FS.water = S.sel === byId.wasser || df.indexOf('water') >= 0; FS.oxy = S.sel === byId.sauerstoff || df.indexOf('oxy') >= 0; FS.fire = S.sel === byId.brandschutz || df.indexOf('fire') >= 0;
  FS.wai = A.ai && (run(0) || run(1));
}
function poseSum() { return A.gear + A.slat + A.flap + A.sb + A.gs + A.roll + A.pitch + A.yaw + A.ths + A.door + A.rev + A.rat + A.apuFlap; }
function step(dt) {
  A.t += dt;
  const before = poseSum();
  A.gear = toward(A.gear, A.gearCmd, dt / 7);
  A.slat = toward(A.slat, CONF[A.conf][0], dt * 9); A.flap = toward(A.flap, CONF[A.conf][1], dt * 6);
  A.sb = toward(A.sb, A.sbCmd, dt * 1.5); A.gs = toward(A.gs, A.gsCmd, dt * 1.5);
  A.roll = toward(A.roll, A.rollCmd, dt * 2.5); A.pitch = toward(A.pitch, A.pitchCmd, dt * 2.5); A.yaw = toward(A.yaw, A.yawCmd, dt * 2.5);
  A.ths = toward(A.ths, A.thsCmd, dt * 2.5);
  A.door = toward(A.door, A.doorCmd, dt / 4);
  A.rev = toward(A.rev, A.revCmd, dt / 2);
  A.rat = toward(A.rat, A.ratCmd ? 1 : 0, dt / 1.4);
  A.apuFlap = toward(A.apuFlap, A.apu || A.apuN > 0.02 ? 1 : 0, dt / 1.6);
  A.apuN = toward(A.apuN, A.apu && A.apuFlap > 0.99 ? 1 : 0, dt * (A.apu ? 0.16 : 0.1));
  for (let k = 0; k < 2; k++) {
    const thrE = A.rev > 0.5 ? 0.62 : A.thr;
    if (A.eng[k]) {
      A.n2[k] = toward(A.n2[k], 0.6 + 0.4 * A.n1[k], dt * 0.12);
      const n1t = A.n2[k] > 0.55 ? 0.2 + 0.72 * thrE : A.n2[k] * 0.3;
      A.n1[k] = toward(A.n1[k], n1t, dt * (n1t > A.n1[k] ? 0.14 : 0.1));
    } else { A.n2[k] = toward(A.n2[k], 0, dt * 0.08); A.n1[k] = toward(A.n1[k], 0, dt * 0.06); }
    A.ang1[k] = (A.ang1[k] + A.n1[k] * 5.2 * dt) % TAU; A.ang2[k] = (A.ang2[k] + A.n2[k] * 9.0 * dt) % TAU;
  }
  if (A.air && !run(0) && !run(1) && A.apuN < 0.95 && A.gen0) A.ratCmd = true;       // Verlust aller Generatoren im Flug: ADG fährt selbst aus
  A.gen0 = A.air && (run(0) || run(1) || A.apuN > 0.95) || (A.air && A.gen0);
  if (A.rat > 0.9 && A.air) A.ratAng = (A.ratAng + dt * 24) % TAU;
  A.ias = toward(A.ias, A.iasCmd, dt * 25); A.alt = toward(A.alt, A.altCmd, dt * 2500);
  systems(dt);
  const moved = Math.abs(before - poseSum()) > 1e-7;
  applyAnim();
  const flowing = Object.keys(FS).some(k => FS[k]);
  return { moved, active: moved || A.n1[0] > 0.001 || A.n1[1] > 0.001 || A.n2[0] > 0.001 || A.n2[1] > 0.001 || A.apuN > 0.001 || A.lights || A.radar || A.eng[0] || A.eng[1] || flowing || (A.rat > 0.9 && A.air) };
}
let flowT = 0;
function applyAnim() {
  ANIM.slats.forEach(p => { const k = A.slat / 25, ch = W.ch(Math.abs(p.A.z)); setPivot(p, A.slat * D2R * p.side, V(-0.06 * ch * k, -0.032 * ch * k, 0)); });
  ANIM.flaps.forEach(p => { const k = sstep(0, 22, A.flap) , a = A.flap * 0.82; setPivot(p, -a * D2R * p.side, V(0.42 * p.cf * k, -0.10 * p.cf * k, 0)); });
  ANIM.tabs.forEach(p => { const e = Math.max(0, A.flap - 8) / 37 * 18; setPivot(p, -e * D2R * p.side); });
  ANIM.ail.forEach(p => { const down = (p.side > 0 ? A.roll : -A.roll) * 20; setPivot(p, -down * D2R * p.side); });
  ANIM.spoil.forEach(p => {
    /* Multifunktionsspoiler (3, 4) helfen beim Rollen und als Speed Brake; am Boden fahren alle aus */
    const up = p.side < 0 ? Math.max(0, A.roll) : Math.max(0, -A.roll); let a = 0;
    if (p.n >= 3) a = Math.max(a, up * 35, A.sb * 33); a = Math.max(a, A.gs * (p.n >= 3 ? 40 : 45));
    setPivot(p, a * D2R * p.side);
  });
  ANIM.ths.forEach(p => setPivot(p, A.ths * D2R));
  ANIM.elev.forEach(p => { const up = A.pitch > 0 ? A.pitch * 24 : A.pitch * 18; setPivot(p, up * D2R * p.side); });
  ANIM.rud.forEach(p => setPivot(p, A.yaw * (A.ias > 200 ? 6 : 30) * D2R));
  poseGear(A.gear);
  const k1 = sstep(0, 0.3, A.door), k2 = sstep(0.25, 1, A.door);
  ANIM.doors.forEach(d => d.g.position.set(-(d.w + 0.12) * k2, 0.05 * k1, d.side * 0.24 * k1));
  ANIM.stairs.forEach(p => setPivot(p, STAIR_ANG * sstep(0, 1, A.door)));
  ANIM.cargo.forEach(p => setPivot(p, (p.big ? 2.3 : 1.9) * sstep(0.1, 1, A.door)));
  if (RAT.pv) { RAT.pv.g.visible = A.rat > 0.01; setPivot(RAT.pv, -2.2 * (1 - sstep(0, 1, A.rat))); RAT.blades.rotation.x = A.ratAng; }
  if (APU.flap) setPivot(APU.flap, 0.62 * sstep(0, 1, A.apuFlap));
  ENG.forEach(E => {
    const k = E.no - 1;
    E.comps.forEach(ec => { if (ec.spool) ec.rot.rotation.x = -(ec.spool === 1 ? A.ang1[k] : A.ang2[k]); });
    E.SPIN.forEach(o => { o.g.rotation.x = -(o.spool === 1 ? A.ang1[k] : A.ang2[k]); });
    const rv = sstep(0, 1, A.rev) * (A.eng[k] || A.n2[k] > 0.3 ? 1 : 0.0001);
    if (E.revSet !== rv) { E.revSet = rv; E.setReverser(rv); }
    const fm = E.getFlame().material; fm.emissive.setHex(0xff5a10); fm.emissiveIntensity = A.eng[k] && A.n2[k] > 0.5 ? 0.8 + 0.9 * A.thr + 0.08 * Math.sin(A.t * 31) : 0;
  });
  RADAR.rotation.y = A.radar ? Math.sin(A.t * 1.3) * 1.0 : RADAR.rotation.y * 0.9;
  const ph = A.t % 1, strobe = A.lights && (ph < 0.05 || (ph > 0.13 && ph < 0.18)), beacon = (A.lights || A.eng[0] || A.eng[1] || A.n2[0] > 0.05 || A.n2[1] > 0.05) && ((A.t * 1.1) % 1) < 0.14;
  LIGHTS.forEach(l => {
    const on = l.kind === 'strobe' ? strobe : l.kind === 'beacon' ? beacon : A.lights;
    l.m.emissiveIntensity = on ? 3 : 0.15; l.sp.visible = on; l.sp.material.opacity = on ? 0.9 : 0;
  });
  /* Cockpit: Hebel, Schalter, Leuchttasten */
  COCKPIT.anim(A);
  /* Strömung in den Leitungen */
  FLOWMATS.forEach(m => { const on = !!FS[m.userData.flowKey]; m.emissiveIntensity = on ? 1.7 : 0; });
  /* Eisschutz: beheizte Zonen glühen, solange sie geheizt werden */
  const engOn = run(0) || run(1), wai = !!FS.wai, eai = A.ai && engOn, heat = engOn || A.ai;
  ICE.wing.forEach(m => { m.emissiveIntensity = wai ? 1.6 : 0; });
  ICE.eng.forEach(m => { m.emissiveIntensity = eai ? 1.6 : 0; });
  ICE.heat.forEach(m => { m.emissiveIntensity = heat ? 1.2 : 0; });
  /* Bodengeräte: Keile und Pylonen nur bei stehenden Triebwerken, Bodenstromgerät nur mit Bodenstrom */
  const gv = !A.air && !A.eng[0] && !A.eng[1], pv = A.ext && !A.air;
  if (ENV.gse.visible !== gv || ENV.gpu.visible !== pv) { ENV.gse.visible = gv; ENV.gpu.visible = pv; shadowDirty = true; }
}

/* ---------- Cockpitanzeigen ---------- */
let duKey = '', duT = -1e9, altPrev = 0, vsF = 0;
const CKC = V(2.60, 0.28, 0);
function drawDU(now) {
  if (now - duT < 120) return; const dts = Math.min(1, Math.max(0.05, (now - duT) / 1000)); duT = now;
  const appr = A.air && A.gearCmd, any = run(0) || run(1), to = !A.air && run(0) && run(1) && A.thr > 0.5, elec = FS.elec;
  vsF = lerp(vsF, clamp((A.alt - altPrev) / dts * 60, -6000, 6000), 0.5); altPrev = A.alt;
  const eng = [0, 1].map(k => { const n1 = A.n1[k], n2 = A.n2[k], lit = n2 > 0.3; return { n1: Math.round(n1 * 1000) / 10, n2: Math.round(n2 * 1000) / 10, itt: lit ? Math.round(420 + n1 * 420) : Math.round(20 + n2 * 300), ff: lit ? Math.round((180 + 1330 * n1 * n1) / 10) * 10 : 0, oilT: lit ? 96 : 24, oilP: lit ? Math.round(35 + 45 * n2) : 0 }; });
  const at = isa(A.alt), mach = casToM(Math.max(0, A.ias) * KT, at.p), gearDn = A.gear > 0.999, gearTr = A.gear > 0.001 && A.gear < 0.999, hp = A.hp.map(p => Math.round(p / 50) * 50);
  /* EICAS-Meldungen: rot Warnung, bernstein Vorsicht, grün Hinweis, weiss Status */
  const m = [], add = (t, col) => m.push([t, col]);
  if (!any && A.air) add('ENG FLAMEOUT', RED); if (A.door > 0.02 && any) add('PASSENGER DOOR', RED); if (to && (A.conf < 2 || A.conf > 3)) add('CONFIG FLAPS', RED); if (to && A.gs > 0.1) add('CONFIG SPLRS', RED);
  [0, 1, 2].forEach(i => { if (hp[i] < 1800 && (any || A.air)) add('HYD ' + (i + 1) + ' LO PRESS', AMB); });
  if (any && !(run(0) && run(1))) add((run(0) ? 'R' : 'L') + ' ENGINE SHUTDOWN', WHT); if (any && !(run(0) && run(1)) && A.apuN < 0.95) add('GEN ' + (run(0) ? '2' : '1') + ' OFF', AMB);
  if (A.door > 0.02 && !any) { add('PASSENGER DOOR', AMB); add('SERVICE DOOR', AMB); add('AFT CARGO DOOR', AMB); }
  if (A.fuel < 12) add('FUEL LO QTY', AMB);
  if (A.rat > 0.9) add('ADG DEPLOYED', GRN); if (A.ai && any) { add('WING A/ICE ON', GRN); add('COWL A/ICE ON', GRN); }
  if (A.gs > 0.5) add('GND SPLR DEPLOY', GRN); if (A.sb > 0.05) add('FLT SPLR DEPLOY', GRN); if (phase === 'park') add('PARKING BRAKE ON', GRN);
  if (A.apuN > 0.95) add('APU GEN ' + (any ? 'STBY' : 'ON'), WHT); else if (A.apu) add('APU START', WHT); if (A.ext) add('EXT AC ON', WHT); if (!elec) add('BATTERY ONLY', AMB);
  const fq = [0.43, 0.43, 0].map((q, i) => { const w = Math.min(1, A.fuel / 76.4), ce = Math.max(0, (A.fuel - 76.4) / 23.6); return Math.round((i < 2 ? 3396 * w : 2096 * ce) / 10) * 10; });
  const s = {
    ias: Math.round(A.ias), mach: Math.round(mach * 100) / 100, tas: Math.round(mach * at.a / KT), alt: Math.round(A.alt / 10) * 10, vs: Math.round(vsF / 50) * 50, air: A.air, radar: A.radar,
    roll: A.roll * 25, pitch: Math.round(((A.air ? (appr ? 0.5 : 2.2) : -1.6) + A.pitch * 8) * 10) / 10, hdg: 266, crs: 266, dev: appr ? 0.3 : 0,
    fd: A.air || to, fdp: to ? 14 : 0, to, ap: A.air && !appr, stall: false, vfe: A.air ? (A.conf ? VFE[A.conf] : mach > 0.5 ? Math.round(mToCas(0.85, at.p) / KT) : 330) : 0, warn: m.some(q => q[1] === RED), caution: m.some(q => q[1] === AMB) && (any || A.air),
    eng, msgs: m, rev: Math.round(A.rev * 10) / 10, slat: Math.round(A.slat) / 25, flap: Math.round(A.flap), gearDn, gearTr, fq, ths: Math.round(A.ths * 10) / 10,
    cabAlt: Math.round(clamp((A.alt - 8000) / 33000, 0, 1) * 80) * 100, dp: Math.round(clamp(A.alt / 41000 * 8.3, 0, 8.3) * 10) / 10, apuN: Math.round(A.apuN * 100), hp, pump: A.pump || [[0, 0], [0, 0], [0, 0]]
  };
  const key = JSON.stringify(s); if (key === duKey) return; duKey = key;
  drawMIP(s);
  dirty = true;
}

/* ---------- Bedienfeld ---------- */
const PH = {
  park: { gearCmd: 1, conf: 0, sbCmd: 0, gsCmd: 0, eng: [false, false], thr: 0, revCmd: 0, doorCmd: 0, lights: false, radar: false, apu: true, yelec: false, ratCmd: false, air: false, iasCmd: 0, altCmd: 0, thsCmd: 2 },
  to: { gearCmd: 1, conf: 2, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 1, revCmd: 0, doorCmd: 0, lights: true, radar: true, apu: false, yelec: false, ratCmd: false, air: false, iasCmd: 145, altCmd: 0, thsCmd: 4 },
  cruise: { gearCmd: 0, conf: 0, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.75, revCmd: 0, doorCmd: 0, lights: false, radar: true, apu: false, yelec: false, ratCmd: false, air: true, iasCmd: 270, altCmd: 35000, thsCmd: 1 },
  ldg: { gearCmd: 1, conf: 5, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.3, revCmd: 0, doorCmd: 0, lights: true, radar: true, apu: false, yelec: false, ratCmd: false, air: true, iasCmd: 140, altCmd: 1500, thsCmd: 5 },
  roll: { gearCmd: 1, conf: 5, sbCmd: 0, gsCmd: 1, eng: [true, true], thr: 0, revCmd: 1, doorCmd: 0, lights: true, radar: false, apu: false, yelec: false, ratCmd: false, air: false, iasCmd: 70, altCmd: 0, thsCmd: 5 }
};
let phase = 'park';
function setPhase(p) { phase = p; if (!PH[p].air) A.gen0 = false; const o = PH[p]; Object.keys(o).forEach(k => { A[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; }); A.rollCmd = A.pitchCmd = A.yawCmd = 0; syncCtl(); }
$('phases').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPhase(b.dataset.p); });
const ctl = { gear: $('gearBtn'), door: $('doorBtn'), gs: $('gsBtn'), rev: $('revBtn'), light: $('lightBtn'), radar: $('radarBtn') };
const anyCmd = () => { phase = null; syncCtl(); };
ctl.gear.addEventListener('click', () => { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) { A.air = true; if (A.doorCmd) A.doorCmd = 0; } anyCmd(); });
ctl.door.addEventListener('click', () => { A.doorCmd = A.doorCmd ? 0 : 1; anyCmd(); });
ctl.gs.addEventListener('click', () => { A.gsCmd = A.gsCmd ? 0 : 1; anyCmd(); });
ctl.rev.addEventListener('click', () => { A.revCmd = A.revCmd ? 0 : 1; if (A.revCmd) { A.thr = 0; if (!A.eng[0] && !A.eng[1]) A.eng = [true, true]; } anyCmd(); });   // ohne laufendes Triebwerk fährt die Schubumkehr nicht aus
ctl.light.addEventListener('click', () => { A.lights = !A.lights; anyCmd(); });
ctl.radar.addEventListener('click', () => { A.radar = !A.radar; anyCmd(); });
$('engBtns').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b) return; const k = +b.dataset.e; A.eng[k] = !A.eng[k]; if (!A.eng[0] && !A.eng[1]) { A.thr = 0; A.revCmd = 0; } anyCmd(); });
$('sysBtns').addEventListener('click', e => {
  const b = e.target.closest('[data-s]'); if (!b) return; const s = b.dataset.s;
  if (s === 'apu') A.apu = !A.apu; if (s === 'ext') A.ext = !A.ext; if (s === 'yelec') A.yelec = !A.yelec; if (s === 'rat') { A.ratCmd = !A.ratCmd; if (A.ratCmd) zeigeTeile({ ids: ['adg'], dir: [-0.5, -0.12, -0.86] }); }
  anyCmd();
});
$('flapSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A.conf = +b.dataset.f; anyCmd(); });
$('sbS').addEventListener('input', e => { A.sbCmd = e.target.value / 100; anyCmd(); });
$('thrS').addEventListener('input', e => { A.thr = e.target.value / 100; if (A.thr > 0 && !A.eng[0] && !A.eng[1]) A.eng = [true, true]; if (A.thr > 0) A.revCmd = 0; anyCmd(); });
$('thsS').addEventListener('input', e => { A.thsCmd = e.target.value / 10; anyCmd(); });
$('fuelS').addEventListener('input', e => { A.fuel = +e.target.value; setFuel(); syncPlanes(); shadowDirty = true; anyCmd(); });
[['rollS', 'rollCmd'], ['pitchS', 'pitchCmd'], ['yawS', 'yawCmd']].forEach(q => $(q[0]).addEventListener('input', e => { A[q[1]] = e.target.value / 100; anyCmd(); }));
$('ctrNeutral').addEventListener('click', () => { A.rollCmd = A.pitchCmd = A.yawCmd = 0; anyCmd(); });
const thrName = t => t < 0.02 ? 'IDLE' : t < 0.6 ? 'Part' : t < 0.8 ? 'Climb' : t < 0.97 ? 'MCT' : 'TOGA';
function syncCtl() {
  document.querySelectorAll('#phases button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === phase));
  document.querySelectorAll('#flapSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === A.conf));
  document.querySelectorAll('#engBtns [data-e]').forEach(b => b.setAttribute('aria-pressed', !!A.eng[+b.dataset.e]));
  const sv = { apu: A.apu, ext: A.ext, yelec: A.yelec, rat: A.ratCmd };
  document.querySelectorAll('#sysBtns [data-s]').forEach(b => b.setAttribute('aria-pressed', !!sv[b.dataset.s]));
  ctl.gear.textContent = A.gearCmd ? 'Retract gear' : 'Extend gear';
  ctl.door.textContent = A.doorCmd ? 'Close doors' : 'Open doors'; ctl.door.setAttribute('aria-pressed', !!A.doorCmd);
  ctl.gs.setAttribute('aria-pressed', !!A.gsCmd); ctl.gs.textContent = A.gsCmd ? 'Retract ground spoilers' : 'Extend ground spoilers';
  ctl.rev.setAttribute('aria-pressed', !!A.revCmd); ctl.light.setAttribute('aria-pressed', A.lights); ctl.light.textContent = A.lights ? 'Lights off' : 'Lights on';
  ctl.radar.setAttribute('aria-pressed', A.radar);
  $('sbS').value = Math.round(A.sbCmd * 100); $('sbOut').textContent = Math.round(A.sbCmd * 100) + ' %';
  $('thrS').value = Math.round(A.thr * 100); $('thrOut').textContent = A.revCmd ? 'REV' : thrName(A.thr);
  $('thsS').value = Math.round(A.thsCmd * 10); $('thsOut').textContent = (A.thsCmd > 0.04 ? '−' : A.thsCmd < -0.04 ? '+' : '') + nf(Math.abs(A.thsCmd), 1) + '°';
  $('fuelS').value = Math.round(A.fuel); $('fuelOut').textContent = Math.round(A.fuel) + ' %';
  [['rollS', 'rollCmd', 'rollOut'], ['pitchS', 'pitchCmd', 'pitchOut'], ['yawS', 'yawCmd', 'yawOut']].forEach(q => { $(q[0]).value = Math.round(A[q[1]] * 100); $(q[2]).textContent = Math.round(A[q[1]] * 100); });
  lastLive = ''; dirty = true;
}
let lastLive = '';
function syncLive(force) {
  const g = A.gear >= 0.999 ? 'down' : A.gear <= 0.001 ? 'up' : A.gearCmd ? 'extending …' : 'retracting …';
  const f = CONF[A.conf][2] + (A.conf ? ' | ' + Math.round(A.flap) + '°' : '') + (A.slat > 24.9 ? ' | slats 25°' : A.slat > 19.9 && A.slat < 20.1 ? ' | slats 20°' : A.slat > 0.1 ? ' | slats moving' : '');
  const n = 'N1 ' + Math.round(A.n1[0] * 100) + ' | ' + Math.round(A.n1[1] * 100) + ' %';
  const src = [run(0) || run(1) ? 'Engines' : '', A.apuN > 0.95 ? 'APU' : A.apu ? 'APU starting' : '', A.ext ? 'External power' : '', A.adg ? 'ADG' : ''].filter(Boolean);
  const sys = src.length ? src.join(', ') : 'battery only';
  const hp = A.hp.map(p => Math.round(p / 50) * 50);
  const chips = [['Navigation lights', A.lights], ['Strobe', A.lights], ['Beacon', A.lights || A.eng[0] || A.eng[1]], ['Landing light', A.lights], ['Thrust reverser', A.rev > 0.5], ['Ground spoilers', A.gs > 0.5]];
  const live = S.sel && FLOWHINT[S.sel.id] ? liveText(S.sel.id, hp) : '';
  const dl = S.mode === 'sys' && S.doc ? sysLive(S.doc) : '';
  const key = g + f + n + sys + hp.join() + chips.map(x => x[1] ? 1 : 0).join('') + live + dl;
  if (key === lastLive && !force) return; lastLive = key;
  if (S.mode === 'sys') syncDoc(dl);
  $('gearOut').textContent = g; $('flapOut').textContent = f; $('n1Out').textContent = n; $('sysOut').textContent = sys;
  $('hydOut').innerHTML = [['1', 0x3fbf5f], ['2', 0x4d7dff], ['3', 0xffd23f]].map((h, i) => '<span class="' + (hp[i] > 1500 ? 'on' : '') + '" style="--c:' + hex(h[1]) + '"><b>' + h[0] + '</b>' + hp[i] + ' psi</span>').join('');
  $('stat').innerHTML = chips.map(x => '<span class="' + (x[1] ? 'on' : '') + '">' + x[0] + '</span>').join('');
  const ls = $('liveStat'); if (ls) ls.textContent = live;
  syncLegend();
}
function liveText(id, hp) {
  const on = FS[FLOWHINT[id]];
  if (id.indexOf('hyd_') === 0) {
    const i = ['hyd_g', 'hyd_b', 'hyd_y'].indexOf(id), P = A.pump || [[], [], []], src = [P[i][0] ? (i < 2 ? 'engine-driven pump ' : 'electric pump ') + (i + 1) + 'A' : '', P[i][1] ? 'electric pump ' + (i + 1) + 'B' + (A.adg && i === 2 ? ' from the ADG' : '') : ''].filter(Boolean).join(' and ');
    return 'Now: ' + hp[i] + ' psi' + (src ? ', source ' + src + '.' : ', no pump running. Start ' + (i < 2 ? 'engine ' + (i + 1) : 'an engine') + ' or switch on the B pumps under Controls › Systems (needs electricity).');
  }
  if (id === 'kraftstoff') return 'Now: ' + Math.round(A.fuel) + ' % full, ' + (on ? 'pumps feed ' + [run(0) || A.eng[0] ? 'engine 1' : '', run(1) || A.eng[1] ? 'engine 2' : '', A.apuN > 0.1 ? 'APU' : ''].filter(Boolean).join(', ') : 'no user in operation') + '.';
  if (id === 'elektrik') return on ? 'Now: network supplied by ' + [run(0) ? 'IDG 1' : '', run(1) ? 'IDG 2' : '', A.apuN > 0.95 ? 'APU generator' : '', A.ext ? 'external power' : '', A.adg ? 'the air-driven generator' : ''].filter(Boolean).join(', ') + '.' : 'Now: battery only. Switch on the APU or external power under Controls › Systems.';
  if (id === 'zapfluft' || id === 'klima') return on ? 'Now: bleed air from ' + [run(0) ? 'engine 1' : '', run(1) ? 'engine 2' : '', A.apuN > 0.95 && !(run(0) || run(1)) ? 'the APU' : ''].filter(Boolean).join(', ') + (id === 'klima' ? '; both packs running.' : '.') : 'Now: no bleed air. Start the APU or an engine.';
  return 'The stripes show the path of the medium while the system is selected.';
}
/* Legende der sichtbaren Systeme mit Strömungszustand */
const LEG = [['kraftstoff', 'fuel', 'Fuel'], ['hyd_g', 'hyd_g', 'Hydraulics 1'], ['hyd_b', 'hyd_b', 'Hydraulics 2'], ['hyd_y', 'hyd_y', 'Hydraulics 3'], ['elektrik', 'elec', 'Electrics'], ['zapfluft', 'bleed', 'Bleed air'], ['klima', 'pack', 'Conditioned air'], ['eisschutz', 'wai', 'Wing anti-ice']];
let legKey = '';
function syncLegend() {
  const rows = LEG.filter(l => byId[l[0]].vis && !byId[l[0]].ghost);
  const key = rows.map(l => l[0] + (FS[l[1]] ? 1 : 0)).join();
  if (key === legKey) return; legKey = key;
  $('legend').innerHTML = rows.length >= 2 || (rows.length && S.preset !== 'aussen') ? rows.map(l => '<span class="' + (FS[l[1]] ? '' : 'off') + '" style="--c:' + hex(byId[l[0]].color) + '"><i></i>' + l[2] + ' <em>' + (FS[l[1]] ? 'flowing' : 'stopped') + '</em></span>').join('') : '';
}

/* ---------- Beschriftung ---------- */
const labelsEl = $('labels');
const PRIO = ['rumpf', 'fluegel', 'triebwerk', 'seitenleitwerk', 'hoehenleitwerk', 'hauptfahrwerk', 'bugfahrwerk', 'cockpit', 'kabine', 'fracht', 'kraftstoff', 'hyd_g', 'hyd_b', 'hyd_y', 'zapfluft', 'klima', 'elektrik', 'apu', 'wasser', 'sauerstoff', 'brandschutz', 'struktur', 'fluegelstruktur'];
const prio = c => { const i = PRIO.indexOf(c.id); return i < 0 ? 50 + comps.indexOf(c) : i; };
const LBL = comps.filter(c => c.label).sort((a, b) => prio(a) - prio(b)).map(c => { const el = document.createElement('div'); el.className = 'lbl'; el.textContent = c.short || c.name; el.style.setProperty('--c', hex(c.color)); labelsEl.appendChild(el); return { c, el, p: V(c.anchor[0], c.anchor[1], c.anchor[2]), w: 0, h: 0 }; });
const _v = V();
function drawLabels(W, H) {
  const show = S.labels && !S.inside && S.mode !== 'pof', placed = [];
  const order = S.sel ? LBL.slice().sort((a, b) => (b.c === S.sel) - (a.c === S.sel)) : LBL;
  order.forEach(l => {
    let vis = show && l.c.vis && (!S.lblOnly || S.lblOnly.indexOf(l.c.id) >= 0);
    if (vis) { _v.copy(l.p).applyMatrix4(root.matrixWorld).project(camera); vis = _v.z < 1 && Math.abs(_v.x) < 1.05 && Math.abs(_v.y) < 1.05; }
    if (vis) {
      if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
      const x = (_v.x + 1) / 2 * W, y = (1 - _v.y) / 2 * H, r = [x - l.w / 2 - 3, y - l.h / 2 - 2, x + l.w / 2 + 3, y + l.h / 2 + 2];
      if (r[0] < 2 || r[2] > W - 2 || r[1] < 2 || r[3] > H - 2 || placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) vis = false;
      else { placed.push(r); l.el.style.transform = 'translate(' + Math.round(x - l.w / 2) + 'px,' + Math.round(y - l.h / 2) + 'px)'; }
    }
    l.el.style.visibility = vis ? 'visible' : 'hidden';
    l.el.classList.toggle('sel', l.c === S.sel);
  });
}

/* ---------- Anklicken ---------- */
const ray = new T.Raycaster(), ndc = new T.Vector2();
function pick(ev) {
  if (S.mode === 'pof') return null;
  const r = cv.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); ray.near = camera.near;
  const targets = comps.filter(c => c.vis && !c.ghost).map(c => c.g);
  const hits = ray.intersectObjects(targets, true), pl = CUTW[S.cut];
  for (const h of hits) {
    let o = h.object, ok = true; while (o && o !== root) { if (!o.visible) { ok = false; break; } o = o.parent; }
    if (!ok) continue;
    const c = h.object.userData.c; if (!c || c.ghost) continue;
    if ((c.clip || (S.cut === 'quer' && CLIPQ.indexOf(c.id) >= 0)) && pl.some(p => p.distanceToPoint(h.point) < 0)) continue;
    const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material;
    if (m.userData && m.userData.fuel && FUELW.distanceToPoint(h.point) < 0) continue;
    return { c, sub: h.object.userData.sub || '' };
  }
  return null;
}
let down = null;
cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; $('hint').classList.add('gone'); });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down = null; return; }
  down = null; const h = pick(e);
  if (S.mode === 'sys') { if (h) sysPick(h.c, h.sub); return; }
  if (S.mode === 'model') select(h ? h.c : null, h ? h.sub : '');
});
cv.addEventListener('dblclick', e => { if (S.mode === 'pof') return; const h = pick(e); if (!h) return; if (S.mode === 'sys') sysPick(h.c, h.sub); else select(h.c, h.sub); focusComp(h.c); });
controls.addEventListener('change', () => { dirty = true; });
controls.addEventListener('start', () => { camAnim = null; if (S.view) { S.view = null; syncBar(); } });

/* ---------- Bildaufbau ---------- */
let CW = 1, CH = 1;
function resize() {
  const r = stage.getBoundingClientRect(); CW = Math.max(1, r.width); CH = Math.max(1, r.height);
  renderer.setSize(CW, CH, false); camera.aspect = CW / CH;
  /* Flugphysik am Handy: Bildmitte nach unten, unter die Werte */
  if (S.mode === 'pof' && CW < 640) camera.setViewOffset(CW, CH, 0, -0.09 * CH, CW, CH); else camera.clearViewOffset();
  camera.updateProjectionMatrix(); dirty = true;
}
const ro = new ResizeObserver(resize); ro.observe(stage); resize();
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  const st = step(dt), cam = stepCam(dt), md = modeFrame(dt);
  controls.update();
  if (st.active) syncLive();
  if (byId.cockpit.vis && camera.position.distanceToSquared(CKC) < 400) drawDU(now);
  if (st.moved) shadowDirty = true;
  if (Object.keys(FS).some(k => FS[k])) { flowT += dt; FLOW.offset.x = -flowT * 0.9; }
  if (dirty || st.active || cam || md) {
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera); drawLabels(CW, CH); if (S.mode === 'pof') drawPofLabels(CW, CH); dirty = false;
  }
}
/* ====================== MODI: MODELL, SYSTEMFÜHRER, FLUGPHYSIK ====================== */
Object.assign(VIEWS, {
  pside: { dir: [0.02, 0.10, 1], t: [R0.x - 1.5, 0.4, 0], span: 44 }, pmid: { dir: [0.03, 0.13, 1], t: [R0.x + 1, 0.3, 0], span: 21 }, pnose: { dir: [0.02, 0.06, 1], t: [2, 0.2, 0], span: 33 },
  p34: { dir: [-0.55, 0.32, 0.77], t: [R0.x - 0.5, 0, 0], span: 36 }, pfront: { dir: [-1, 0.14, 0.06], t: [R0.x, 0.3, 0], span: 31 },
  pwing: { dir: [-0.14, 0.95, 0.30], t: [19.3, -0.9, 6.2], span: 13.5 }, prear: { dir: [0.72, 0.38, 0.58], t: [24, 0, 2], span: 42 },
  ptop: { dir: [0.0001, 1, 0.012], t: [R0.x, 0, 0], span: 38 }, pdeep: { dir: [0.10, 0.07, 1], t: [24.5, 1.4, 0], span: 27 },
  pmach: { dir: [-0.5, 0.55, 0.68], t: [R0.x, -0.4, 2.0], span: 25 }, pflap: { dir: [0.55, 0.6, 0.58], t: [20.6, -1.0, 5.4], span: 11.5 }
});
const MODE_TABS = { model: ['Parts', 'Info', 'Controls', 'View'], sys: ['Systems', 'Explanation', 'Controls', 'View'], pof: ['Lessons', 'Diagram', 'Controls', 'View'] };
function setMode(m) {
  if (m === S.mode || !MODE_TABS[m]) return;
  if (S.mode === 'pof') leavePof();
  if (S.mode === 'sys') leaveSys();
  S.mode = m; document.body.dataset.mode = m; resize();
  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS[m][i]; });
  if (m === 'model') { S.lblOnly = null; select(null); runPreset(PRESETS[0]); }
  if (m === 'sys') enterSys();
  if (m === 'pof') enterPof();
  setTab('teile'); lastLive = ''; syncLive(true); dirty = true;
}
$('modes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m); });
document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS.model[i]; });

/* ====================== SYSTEMFÜHRER ====================== */
const sysListEl = $('sysList'), docEl = $('doc');
const SHELL = SKINS.concat(CTRL);
const SOLID_DOCS = ['licht', 'tueren', 'triebwerke', 'kabine'];      // System liegt aussen: Hülle bleibt deckend
const DOCX = { triebwerke: { ghost: ['gondel'] } };
SYSDOC.forEach((d, i) => {
  const li = document.createElement('li');
  li.innerHTML = '<button type="button" data-i="' + i + '"><span class="ata"><i style="--c:' + hex(d.col) + '"></i>' + esc(d.ata) + '</span><b>' + esc(d.name) + '</b></button>';
  sysListEl.appendChild(li); d.btn = li.firstChild;
});
sysListEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; showSysDoc(SYSDOC[+b.dataset.i]); if (PHONE.matches) { setTab('info'); showTop(docEl); } });
function flyView(w, dur) {
  if (S.inside) { setInside(false); dur = 0; }
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  const d = V(w.dir[0], w.dir[1], w.dir[2]).normalize(), t = V(w.t[0], w.t[1], w.t[2]);
  flyTo(t.clone().addScaledVector(d, distFor(w.span * (camera.aspect < 1.15 && w.span > 30 ? 1.1 : 1))), t, dur); S.view = null; syncBar();
}
function showSysDoc(d, keepView) {
  S.doc = d; S.hit = ''; DEMO.id = null;
  const on = new Set(d.comps.concat(d.ctx || [], GEARS)), solid = SOLID_DOCS.indexOf(d.id) >= 0, gh = DOCX[d.id] && DOCX[d.id].ghost || [];
  comps.forEach(c => {
    let vis = on.has(c.id), ghost = false;
    if (!vis && SHELL.indexOf(c.id) >= 0) { vis = true; ghost = !solid; }
    if (gh.indexOf(c.id) >= 0) { vis = true; ghost = true; }
    c.vis = vis; if (c.ghost !== ghost) { c.ghost = ghost; applyGhost(c); }
  });
  S.cut = d.cut || 'aus'; applyCut(); S.preset = null; applyVis();
  S.lblOnly = d.comps.concat(d.ctx || []);
  if (!keepView) { if (typeof d.view === 'string') goView(d.view); else if (d.view) flyView(d.view); else goView('home'); }
  SYSDOC.forEach(x => x.btn.setAttribute('aria-current', x === d));
  if (d.btn.scrollIntoView && !PHONE.matches) d.btn.scrollIntoView({ block: 'nearest' });
  renderDoc(); lastLive = ''; syncLive(true); dirty = true;
}
/* Vorführ-Schaltflächen je System */
const ACTS = {
  apu: { t: () => A.apu ? 'Stop APU' : 'Start APU', on: () => A.apu, run: () => { A.apu = !A.apu; } },
  ext: { t: () => A.ext ? 'Disconnect external power' : 'Connect external power', on: () => A.ext, run: () => { A.ext = !A.ext; } },
  eng: { t: () => A.eng[0] || A.eng[1] ? 'Shut down engines' : 'Start engines', on: () => A.eng[0] && A.eng[1], run: () => { const o = !(A.eng[0] || A.eng[1]); A.eng = [o, o]; if (!o) { A.thr = 0; A.revCmd = 0; } } },
  eng1: { t: () => 'Engine 1 only', on: () => A.eng[0] && !A.eng[1], run: () => { const o = !(A.eng[0] && !A.eng[1]); A.eng = [o, false]; if (!o) A.thr = 0; } },
  yelec: { t: () => 'B pumps on', on: () => A.yelec, run: () => { A.yelec = !A.yelec; } },
  rat: { t: () => A.ratCmd ? 'Stow air-driven generator' : 'Air-driven generator', on: () => A.ratCmd, run: () => { A.ratCmd = !A.ratCmd; if (A.ratCmd && !A.air) { setPhase('cruise'); A.gear = 0; A.gearCmd = 0; A.ratCmd = true; } if (A.ratCmd) { A.eng = [false, false]; A.n2 = [0, 0]; A.n1 = [0, 0]; A.thr = 0; A.apu = false; A.apuN = 0; } else A.eng = [true, true]; } },
  gear: { t: () => A.gearCmd ? 'Retract gear' : 'Extend gear', on: () => !A.gearCmd, run: () => { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) { A.air = true; A.doorCmd = 0; } } },
  door: { t: () => A.doorCmd ? 'Close doors' : 'Open doors', on: () => !!A.doorCmd, run: () => { A.doorCmd = A.doorCmd ? 0 : 1; } },
  light: { t: () => A.lights ? 'Lights off' : 'Lights on', on: () => A.lights, run: () => { A.lights = !A.lights; } },
  radar: { t: () => 'Weather radar', on: () => A.radar, run: () => { A.radar = !A.radar; } },
  ai: { t: () => A.ai ? 'Anti-ice off' : 'Anti-ice on', on: () => A.ai, run: () => { A.ai = !A.ai; } },
  ctl: { t: () => DEMO.id === 'ctl' ? 'Stop demonstration' : 'Demonstrate controls', on: () => DEMO.id === 'ctl', run: () => startDemo('ctl') },
  flaps: { t: () => DEMO.id === 'flaps' ? 'Stop demonstration' : 'Cycle the flaps', on: () => DEMO.id === 'flaps', run: () => startDemo('flaps') },
  rev: { t: () => 'Thrust reverser', on: () => !!A.revCmd, run: () => { if (!A.eng[0] && !A.eng[1]) A.eng = [true, true]; A.revCmd = A.revCmd ? 0 : 1; if (A.revCmd) A.thr = 0; } },
  ph_park: { t: () => 'Parked', on: () => phase === 'park', run: () => setPhase('park') },
  ph_to: { t: () => 'Take-off', on: () => phase === 'to', run: () => setPhase('to') },
  ph_cruise: { t: () => 'Cruise', on: () => phase === 'cruise', run: () => setPhase('cruise') },
  ph_ldg: { t: () => 'Approach', on: () => phase === 'ldg', run: () => setPhase('ldg') }
};
const DEMO = { id: null, t: 0, i: 0 };
const DEMOS = {
  ctl: [[0, { rollCmd: 0, pitchCmd: 0, yawCmd: 0, sbCmd: 0 }], [0.3, { rollCmd: -1 }], [2.3, { rollCmd: 1 }], [4.3, { rollCmd: 0, pitchCmd: 1 }], [6.1, { pitchCmd: -1 }], [7.9, { pitchCmd: 0, yawCmd: 1 }], [9.5, { yawCmd: -1 }], [11.1, { yawCmd: 0, sbCmd: 1 }], [13.0, { sbCmd: 0 }], [14.4, null]],
  flaps: [[0, { conf: 0 }], [0.4, { conf: 1 }], [3.4, { conf: 2 }], [6.0, { conf: 3 }], [8.6, { conf: 4 }], [11.2, { conf: 5 }], [15.0, { conf: 0 }], [20.0, null]]
};
function startDemo(id) { if (DEMO.id === id) { DEMO.id = null; return; } DEMO.id = id; DEMO.t = 0; DEMO.i = 0; }
function stepDemo(dt) {
  if (!DEMO.id) return false;
  DEMO.t += dt; const q = DEMOS[DEMO.id];
  while (DEMO.id && DEMO.i < q.length && q[DEMO.i][0] <= DEMO.t) {
    const o = q[DEMO.i][1]; DEMO.i++;
    if (!o) DEMO.id = null; else Object.assign(A, o);
    syncCtl(); lastLive = '';
  }
  return true;
}
/* Weiter-Leiste (Projektregel: der Weiter-Knopf ist immer sichtbar und bedienbar): liegt fest unten im Menü, am Handy über der
   Reiterleiste. Im Reiter Systems blättert sie die Kapitel, in Flight physics die Lektionen; in den anderen Reitern führt sie zu dem
   zurück, was zuletzt offen war. */
const NX = document.createElement('div'); NX.className = 'rl-away crj-next'; NX.hidden = true;
(document.querySelector('.ar-side') || document.body).appendChild(NX);
let nxLast = '';                                                  // 'sys' oder 'pof': zuletzt gelesen
/* Handy: Anfang des Textes unter das stehende Bild rollen (scrollIntoView würde ihn dahinter verstecken) */
function showTop(el) { window.scrollBy({ top: el.getBoundingClientRect().top - stage.getBoundingClientRect().bottom - 8, behavior: REDUCED ? 'auto' : 'smooth' }); }
function nextBar() {
  if (S.mode === 'sys' && S.doc) nxLast = 'sys'; else if (S.mode === 'pof') nxLast = 'pof';
  const at = document.querySelector('.ar-tab[aria-selected=true]'), tab = at ? at.dataset.tab : '';
  if (tab === 'controls' && S.mode === 'sys' && document.body.dataset.rp !== 'ctl') document.body.dataset.rp = 'ctl';   // sonst bliebe der Reiter leer
  const sys = nxLast === 'sys', list = sys ? SYSDOC : LESSONS, i = sys ? SYSDOC.indexOf(S.doc) : PF.lesson, on = !!nxLast && i >= 0 && !(tab === 'systems' && !S.doc);
  NX.hidden = !on; document.body.classList.toggle('rl-away-on', on); if (!on) return;
  const here = tab === (sys ? 'systems' : 'physics'), p = list[i - 1], n = list[i + 1], no = k => sys ? 'Chapter ' + (k + 1) : 'Lesson ' + (k + 1);
  const l = here ? (p ? [i - 1, '‹ ' + no(i - 1), p.name] : null) : [i, '‹ Back to ' + no(i).toLowerCase(), list[i].name];
  NX.innerHTML = (l ? '<button type="button" class="rl-aw-l" data-g="' + l[0] + '"><small>' + l[1] + '</small><b>' + esc(l[2]) + '</b></button>' : '<span class="rl-aw-l"><small>' + no(i) + ' of ' + list.length + '</small><b>' + esc(list[i].name) + '</b></span>') +
    '<button type="button" class="rl-btn p" data-g="' + (n ? i + 1 : 0) + '" title="' + esc((n || list[0]).name) + '">' + (n ? 'Next ›' : 'Start again') + '</button>';
}
NX.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  const k = +b.dataset.g, sys = nxLast === 'sys', back = k === (sys ? SYSDOC.indexOf(S.doc) : PF.lesson), t = sys ? 'systems' : 'physics', at = document.querySelector('.ar-tab[aria-selected=true]');
  if (!at || at.dataset.tab !== t) Rahmen.show(t);
  if (!back) { if (sys) showSysDoc(SYSDOC[k]); else loadLesson(k); }
  nextBar();
  const pn = document.querySelector('[data-panel=' + t + ']'), el = sys ? docEl : lesTextEl;
  if (PHONE.matches) showTop(el); else if (pn) pn.scrollTop = sys ? 0 : Math.max(0, el.getBoundingClientRect().top - pn.getBoundingClientRect().top + pn.scrollTop - 12);
});
document.querySelectorAll('.ar-tab').forEach(b => new MutationObserver(nextBar).observe(b, { attributes: true, attributeFilter: ['aria-selected'] }));
function renderDoc() {
  const d = S.doc; if (!d) { docEl.innerHTML = ''; nextBar(); return; }
  const acts = (d.act || []).filter(k => ACTS[k]);
  docEl.innerHTML =
    '<div class="dh"><div><span class="ata"><i style="background:' + hex(d.col) + '"></i>ATA ' + esc(d.ata) + '</span><h2>' + esc(d.name) + '</h2></div></div>' +
    '<p class="kurz">' + esc(d.kurz) + '</p>' + (S.hit ? '<p class="hit">Clicked: ' + esc(S.hit) + '</p>' : '') +
    (acts.length ? '<div class="demo">' + acts.map(k => '<button type="button" class="btn" data-a="' + k + '" aria-pressed="false"></button>').join('') + '</div>' : '') +
    '<p class="live" id="docLive"></p>' +
    '<h3>How it works</h3><ol class="steps">' + d.ablauf.map(t => '<li><span>' + esc(t) + '</span></li>').join('') + '</ol>' +
    '<h3>In the cockpit</h3><p class="cock">' + esc(d.cockpit) + '</p>' +
    '<h3>ATPL exam knowledge</h3><ul class="exam">' + d.pruef.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '<h3>In the model</h3><ul class="chips">' + d.comps.map(id => byId[id]).filter(Boolean).map(c => '<li><button type="button" data-c="' + c.id + '" title="Fly to"><i style="--c:' + hex(c.color) + '"></i>' + esc(c.name) + '</button></li>').join('') + '</ul>' +
    '<button type="button" class="btn rpopen" data-a="_ctl" style="width:100%;margin-top:16px">Open full control panel</button>';
  docEl.scrollTop = 0; syncDoc(); nextBar();
}
function syncDoc(dl) {
  const d = S.doc; if (!d || S.mode !== 'sys') return;
  const el = $('docLive'); if (el) el.textContent = dl != null ? dl : sysLive(d);
  docEl.querySelectorAll('.demo [data-a]').forEach(b => { const a = ACTS[b.dataset.a], t = a.t(); if (b.textContent !== t) b.textContent = t; b.setAttribute('aria-pressed', !!a.on()); });
}
docEl.addEventListener('click', e => {
  const a = e.target.closest('[data-a]'), c = e.target.closest('[data-c]');
  if (a) {
    if (a.dataset.a === '_ctl') { document.body.dataset.rp = 'ctl'; return; }
    const k = a.dataset.a; ACTS[k].run(); if (k.indexOf('ph_') === 0) syncCtl(); else anyCmd();
    lastLive = ''; syncLive(true); return;
  }
  if (c) { const cc = byId[c.dataset.c]; if (cc) { if (!cc.vis) { cc.vis = true; applyVis(); } focusComp(cc); } }
});
$('rpBack').addEventListener('click', () => { delete document.body.dataset.rp; });
function sysPick(c, sub) {
  const d = S.doc && S.doc.comps.indexOf(c.id) >= 0 ? S.doc : SYSDOC.filter(x => x.comps.indexOf(c.id) >= 0)[0];
  if (!d) return;
  if (d !== S.doc) showSysDoc(d, true);
  S.hit = sub || c.name; renderDoc(); delete document.body.dataset.rp;
  if (PHONE.matches) setTab('info');
}
function sysLive(d) {
  const hp = A.hp.map(p => Math.round(p / 50) * 50), eng = run(0) || run(1);
  switch (d.id) {
    case 'hydraulik': return 'Now: system 1 ' + hp[0] + ' psi, system 2 ' + hp[1] + ' psi, system 3 ' + hp[2] + ' psi' + (A.adg ? ' (pump 3B from the ADG).' : A.conf && (eng || A.apuN > 0.95) ? '; the B pumps run because the flaps are out.' : '.');
    case 'elektrik': return liveText('elektrik', hp);
    case 'klima': return liveText('klima', hp);
    case 'pneumatik': return liveText('zapfluft', hp);
    case 'kraftstoff': return liveText('kraftstoff', hp);
    case 'eis': return 'Now: ' + (FS.wai ? 'Wing and engine intakes are heated with bleed air' : A.ai ? 'Anti-ice selected, but without an engine running there is no hot air' : 'Wing and engine anti-ice off') + (eng || A.ai ? '; probes and windows are heated electrically.' : '; probes are heated only with an engine running.');
    case 'apu': return 'Now: ' + (A.apuN > 0.95 ? 'APU running at 100 % and supplying electricity and bleed air.' : A.apu ? 'APU starting, speed ' + Math.round(A.apuN * 100) + ' %.' : 'APU off' + (A.apuFlap > 0.02 ? ', the air inlet closes.' : '.'));
    case 'triebwerke': return 'Now: N1 ' + Math.round(A.n1[0] * 100) + ' | ' + Math.round(A.n1[1] * 100) + ' %, N2 ' + Math.round(A.n2[0] * 100) + ' | ' + Math.round(A.n2[1] * 100) + ' %' + (A.rev > 0.5 ? ', reverser open.' : '.');
    case 'fahrwerk': return 'Now: landing gear ' + (A.gear >= 0.999 ? 'down and locked' : A.gear <= 0.001 ? 'up, doors closed' : A.gearCmd ? 'extending' : 'retracting') + '.';
    case 'tueren': return 'Now: doors ' + (A.door >= 0.999 ? 'open' : A.door <= 0.001 ? 'closed' : A.doorCmd ? 'opening' : 'closing') + '.';
    case 'licht': return 'Now: exterior lights ' + (A.lights ? 'on, strobes and beacon flashing' : 'off') + (A.radar ? ', the weather radar is scanning' : '') + '.';
    case 'steuerung': return DEMO.id === 'ctl' ? 'Demonstration: ailerons with multifunction spoilers, elevators, rudder, then speed brake.' : 'Now: flaps ' + CONF[A.conf][2] + ', slats ' + (A.slat > 19.9 ? 'extended' : A.slat < 0.1 ? 'retracted' : 'moving') + ', stabiliser ' + (A.ths > 0 ? '−' : '+') + nf(Math.abs(A.ths), 1) + '°.';
    case 'feuer': return 'The red stripes show the path of the extinguishing agent from the bottles to the engines, APU and baggage compartments.';
    case 'sauerstoff': return 'The stripes show the path of the oxygen to the cockpit and cabin.';
    case 'wasser': return 'The stripes show fresh water on its way to the galley and the lavatory.';
    case 'autoflug': case 'anzeigen': return 'Now: ' + ({ park: 'Parked', to: 'Take-off', cruise: 'Cruise', ldg: 'Approach', roll: 'Roll-out' }[phase] || 'freely chosen state') + '. The screens in the cockpit show the matching state.';
    case 'navigation': return A.radar ? 'Now: the radar antenna in the nose sweeps, and the image appears on the multifunction displays.' : 'Now: weather radar off.';
    default: return '';
  }
}
function enterSys() { select(null); showSysDoc(S.doc || SYSDOC[0]); }
function leaveSys() { DEMO.id = null; S.lblOnly = null; S.hit = ''; delete document.body.dataset.rp; }

/* ====================== FLUGPHYSIK ====================== */
const lesListEl = $('lesList'), lesTextEl = $('lesText');
LESSONS.forEach((L, i) => {
  const li = document.createElement('li');
  li.innerHTML = '<button type="button" data-i="' + i + '"><span>' + (i + 1) + '</span>' + esc(L.name) + '</button>';
  lesListEl.appendChild(li); L.btn = li.firstChild;
});
lesListEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; loadLesson(+b.dataset.i); if (PHONE.matches) showTop(lesTextEl); });
const PF0 = { prim: 'ias', ias: 250, alpha: 2, alt: 10000, mass: 34, cg: 25, conf: 0, gear: false, gam: 0, phi: 0, law: true, mtrim: true };
const STAB = { runs: [], cur: null };
function loadLesson(i, keepCam) {
  const L = LESSONS[i]; PF.lesson = i;
  Object.assign(PF, PF0, L.set, { dAl: 0, dAlV: 0, gust: 0, gustT: 0 });
  PF.show = Object.assign({ forces: 0, angles: 0, ruler: 0, flow: 1, vortex: 0, shock: 1, wake: 0 }, L.show);
  PF.chart = L.chart; STAB.runs = []; STAB.cur = null;
  lesTextEl.innerHTML = '<h2>' + esc(L.name) + '</h2><p class="sub">Lesson ' + (i + 1) + ' of ' + LESSONS.length + ' · ' + esc(L.sub) + '</p>' + L.html;
  lesTextEl.scrollTop = 0;
  LESSONS.forEach((x, k) => x.btn.setAttribute('aria-current', k === i));
  PR = pfSolve(PF); pofSync();
  if (!keepCam) goView(L.view);
  nextBar();
}
/* Flugzeugzustand aus dem Rechenmodell: Klappen, Fahrwerk, Schub, Trimmung, Anzeigen */
function pofSync(skip) {
  const R = PR;
  A.conf = PF.conf; A.gearCmd = PF.gear ? 1 : 0; A.thr = R.thr; A.eng = [true, true]; A.air = true;
  A.thsCmd = clamp(1.5 + (-R.Lt / R.Wn) * 60 + (PF.mtrim ? 2 * R.sh : 0), -2, 13);
  A.pitchCmd = R.lim === 'push' ? -0.5 : R.stall || R.lim ? 0.7 : 0;
  A.iasCmd = A.ias = R.ias; A.altCmd = A.alt = PF.alt;
  syncPofCtl(skip); pofHud(); drawChart(); dirty = true;
}
const SLD = [['pIas', v => { PF.prim = 'ias'; PF.ias = v; }], ['pAl', v => { PF.prim = 'alpha'; PF.alpha = v; }], ['pGam', v => { PF.gam = v; }], ['pPhi', v => { PF.phi = v; }],
  ['pAlt', v => { PF.alt = v; }], ['pMass', v => { PF.mass = v; }], ['pCg', v => { PF.cg = v; }]];
SLD.forEach(q => { const el = $(q[0]); el.addEventListener('input', () => { q[1](+el.value); PR = pfSolve(PF); pofSync(q[0]); }); el.addEventListener('change', () => pofSync()); });
const ftTxt = v => v >= 10000 ? 'FL ' + Math.round(v / 100) : String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ft';
function syncPofCtl(skip) {
  const R = PR, set = (id, v, t) => { if (id !== skip) $(id).value = v; $(id + 'O').textContent = t; };
  set('pIas', Math.round(R.ias), Math.round(R.ias) + ' kt'); set('pAl', Math.round(R.aI * 10) / 10, deg(R.aI));
  set('pGam', PF.gam, deg(PF.gam)); set('pPhi', PF.phi, nf(PF.phi, 0) + '°'); set('pAlt', PF.alt, ftTxt(PF.alt));
  set('pMass', PF.mass, nf(PF.mass, 1) + ' t'); set('pCg', PF.cg, nf(PF.cg, 0) + ' % MAC');
  document.querySelectorAll('#pConf button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === PF.conf));
  $('pConfO').textContent = PF.conf ? 'Flaps ' + AERO.name[PF.conf] + ' · slats out' : 'Flaps 0';
  $('pGear').setAttribute('aria-pressed', !!PF.gear); $('pTrim').setAttribute('aria-pressed', !!PF.mtrim); $('pLaw').setAttribute('aria-pressed', !!PF.law);
  document.querySelectorAll('#pofShow [data-k]').forEach(b => b.setAttribute('aria-pressed', !!PF.show[b.dataset.k]));
}
$('pConf').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; PF.conf = +b.dataset.f; PR = pfSolve(PF); pofSync(); });
$('pGear').addEventListener('click', () => { PF.gear = !PF.gear; PR = pfSolve(PF); pofSync(); });
$('pTrim').addEventListener('click', () => { PF.mtrim = !PF.mtrim; PR = pfSolve(PF); pofSync(); });
$('pLaw').addEventListener('click', () => { PF.law = !PF.law; PR = pfSolve(PF); pofSync(); });
$('pofReset').addEventListener('click', () => loadLesson(PF.lesson, true));
$('pGust').addEventListener('click', () => {
  PF.gust = 1; PF.gustT = 0; PF.dAl = 3.5; PF.dAlV = 0;
  STAB.cur = { cg: PF.cg, sm: PR.sm, pts: [[0, 3.5]] }; STAB.runs.push(STAB.cur); if (STAB.runs.length > 4) STAB.runs.shift();
  PF.chart = 'stab'; PR = pfSolve(PF); pofSync();
});
function pofRec() { if (STAB.cur && PF.gust) STAB.cur.pts.push([PF.gustT, PF.dAl]); }
$('pofShow').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; PF.show[k] = PF.show[k] ? 0 : 1; syncPofCtl(); dirty = true; });
$('pofCam').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) goView(b.dataset.v === 'lesson' ? LESSONS[PF.lesson].view : b.dataset.v); });
$('chartSeg').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { PF.chart = b.dataset.c; CHT.hx = null; drawChart(); } });

/* ---------- Werte und Warnungen im Bild ---------- */
const hudEl = $('pofHud');
function pofHud() {
  const R = PR, tk = tuckOf(R), al = R.aI + tk, ga = R.gam * D2R, ph = R.phi * D2R;
  const th = Math.asin(clamp(Math.cos(al * D2R) * Math.sin(ga) + Math.sin(al * D2R) * Math.cos(ph) * Math.cos(ga), -1, 1)) / D2R;
  const cells = [['IAS', Math.round(R.ias) + ' kt'], ['Mach', nf(R.M, 2)], ['Height', ftTxt(PF.alt)], ['Mass', nf(PF.mass, 1) + ' t', 'x'],
    ['α angle of attack', deg(al), '', PCOL.alpha], ['θ attitude', deg(th), '', PCOL.axis], ['γ path', deg(R.gam), '', PCOL.path], ['φ bank', nf(R.phi, 0) + '°', 'x'],
    ['n load', nf(R.nz, 2) + ' g'], ['C<sub>L</sub>', nf(R.cl, 2)], ['L/D', nf(R.ld, 1), 'x'], ['V<sub>S</sub>', Math.round(R.vsn) + ' kt', 'x'],
    ['TAS', Math.round(R.tas / KT) + ' kt', 'x'], ['thrust needed', kN(R.Treq), 'x'], ['Centre of gravity', nf(PF.cg, 0) + ' % MAC', 'x'], ['Static margin', nf(R.sm * 100, 0) + ' % MAC', 'x']];
  const st = [];
  if (R.stall) st.push(['crit', '✕', R.wake > 0.5 ? 'Deep stall: tail in the wake' : 'Stall']);
  if (R.lim === 'vs') st.push(['crit', '✕', 'Slower than V_S: altitude cannot be held']);
  if (R.lim === 'push') st.push(['crit', '!', 'Stick pusher: nose is pushed down']);
  else if (PF.law && R.aI >= R.prot.floor) st.push(['warn', '!', 'Stick shaker']);
  else if (PF.law && R.aI >= R.prot.prot) st.push(['ser', '!', 'Close to the stick shaker']);
  if (R.buf) st.push(['ser', '!', R.buf === 'high' ? 'Buffet from shock' : 'Buffet before the stall']);
  if (tk < -0.3) st.push(['crit', '✕', 'Mach tuck: nose drops']);
  if (R.mmo) st.push(['ser', '!', 'Above M_MO 0.85']);
  if (R.vmo) st.push(['ser', '!', 'Above V_MO 330 kt']);
  if (PF.conf && R.ias > VFE[PF.conf] + 1) st.push(['ser', '!', 'Above V_FE ' + VFE[PF.conf] + ' kt']);
  if (PF.gear && R.ias > 221) st.push(['ser', '!', 'Landing gear: above V_LE 220 kt']);
  if (R.sm < -0.005) st.push(['crit', '✕', 'Unstable: CG behind NP']); else if (R.sm < 0.04) st.push(['warn', '!', 'Barely stable']);
  if (R.nz > 2.5) st.push(['crit', '✕', 'Above 2.5 g']); else if (R.phi > 67) st.push(['warn', '!', 'Bank above 67°']);
  if (R.Treq > R.Tmax) st.push(['warn', '!', 'Not enough thrust']);
  if (!st.length) st.push(['good', '✓', 'In balance · buffet margin ' + nf(R.nBuf, 2) + ' g']);
  if (R.shock > 0.25 && !R.buf) st.push(['info', 'i', 'Shock wave on the wing']);
  hudEl.innerHTML = '<dl>' + cells.map(c => '<div' + (c[2] ? ' class="x"' : '') + '><dt>' + (c[3] && PF.show.angles && LESSONS[PF.lesson].id !== 'turn' ? '<i style="--c:' + hex(c[3]) + '"></i>' : '') + c[0] + '</dt><dd>' + c[1] + '</dd></div>').join('') + '</dl>' +
    '<div class="st">' + st.map(s => '<span class="' + s[0] + '"><b aria-hidden="true">' + s[1] + '</b>' + esc(s[2]).replace(/_(MO|LE|FE|S)/g, '<sub>$1</sub>') + '</span>').join('') + '</div>';
}

/* ---------- Ein- und Ausstieg ---------- */
function enterPof() {
  select(null); S.lblOnly = null; DEMO.id = null;
  runPreset(PRESETS[0], 0); flightPose(); setAir(true); phase = null;
  Object.assign(A, { air: true, eng: [true, true], doorCmd: 0, door: 0, apu: false, apuN: 0, apuFlap: 0, ext: false, yelec: false, ratCmd: false, rat: 0, adg: false, gen0: false, lights: false,
    revCmd: 0, rev: 0, sbCmd: 0, sb: 0, gsCmd: 0, gs: 0, rollCmd: 0, roll: 0, yawCmd: 0, yaw: 0, ai: false });
  PO.g.visible = PO.body.visible = true; setInside(false);
  loadLesson(PF.lesson || 0);
  A.gear = A.gearCmd; A.slat = CONF[A.conf][0]; A.flap = CONF[A.conf][1]; A.ths = A.thsCmd; A.pitch = A.pitchCmd;
  const n1 = 0.2 + 0.72 * A.thr; A.n1 = [n1, n1]; A.n2 = [0.6 + 0.4 * n1, 0.6 + 0.4 * n1];
  systems(0); applyAnim(); syncCtl(); shadowDirty = true; dirty = true;
}
function leavePof() {
  PO.g.visible = PO.body.visible = false; groundPose(); syncPlanes();
  PF.gust = 0; PF.dAl = 0; PF.dAlV = 0; CHT.hx = null;
  Object.keys(PO.L).forEach(k => { PO.L[k].on = false; PO.L[k].el.style.visibility = 'hidden'; });
  setAir(false); setPhase('park'); A.gear = 1; A.slat = 0; A.flap = 0; A.pitch = 0; A.ths = A.thsCmd;
  /* am Standplatz sofort im Ruhezustand: Triebwerke stehen, Hydraulik drucklos, Tür offen, APU läuft */
  A.n1 = [0, 0]; A.n2 = [0, 0]; A.hp = [0, 0, 0]; A.door = A.doorCmd; A.apuN = 1; A.apuFlap = 1; A.rev = 0; A.sb = 0; A.gs = 0;
  systems(0); applyAnim(); syncLive(true); shadowDirty = true; dirty = true;
}
function modeFrame(dt) {
  if (S.mode === 'sys') return stepDemo(dt);
  if (S.mode === 'pof') return pofFrame(dt);
  return false;
}

/* ====================== DIAGRAMME ====================== */
const KC = { grid: '#24323f', axis: '#3a4a5a', t1: '#e3eaf0', t2: '#8c9cab', surf: '#121b25', blue: '#338ced', orange: '#e76624', aqua: '#00a888', gray: '#465768', lift: '#44d07f' };
const CHT = { cv: $('pc'), tip: $('pcTip'), leg: $('pcLeg'), cap: $('pcCap'), sub: $('pcSub'), w: 0, h: 0, hx: null, hy: null, tipOn: false, env: {} };
const KF_T = '500 10.5px "IBM Plex Mono", ui-monospace, Menlo, monospace', KF_L = '500 11.5px "Barlow", "Segoe UI", Arial, sans-serif';
function cBegin() {
  const r = CHT.cv.getBoundingClientRect(); if (r.width < 20 || r.height < 20) return null;
  const d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
  if (CHT.cv.width !== w || CHT.cv.height !== h) { CHT.cv.width = w; CHT.cv.height = h; }
  const g = CHT.cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height);
  g.lineJoin = 'round'; g.lineCap = 'round'; CHT.w = r.width; CHT.h = r.height; return g;
}
function cAxes(g, o) {
  const P = { l: o.pl || 38, r: CHT.w - 8, t: 26, b: CHT.h - 34 };
  const X = v => P.l + (v - o.x0) / (o.x1 - o.x0) * (P.r - P.l), Y = v => P.b - (v - o.y0) / (o.y1 - o.y0) * (P.b - P.t);
  g.lineWidth = 1; g.strokeStyle = KC.grid; g.beginPath();
  o.yt.forEach(v => { const y = Math.round(Y(v)) + 0.5; g.moveTo(P.l, y); g.lineTo(P.r, y); });
  o.xt.forEach(v => { const x = Math.round(X(v)) + 0.5; g.moveTo(x, P.t); g.lineTo(x, P.b); });
  g.stroke();
  g.strokeStyle = KC.axis; g.beginPath(); g.moveTo(P.l + 0.5, P.t); g.lineTo(P.l + 0.5, P.b + 0.5); g.lineTo(P.r, P.b + 0.5); g.stroke();
  g.font = KF_T; g.fillStyle = KC.t2; g.textAlign = 'right'; g.textBaseline = 'middle';
  o.yt.forEach(v => g.fillText(o.fy(v), P.l - 5, Y(v)));
  g.textAlign = 'center'; g.textBaseline = 'top';
  /* Randbeschriftungen nach innen ausrichten, damit nichts abgeschnitten wird */
  o.xt.forEach(v => { const t = o.fx(v), x = X(v), hw = g.measureText(t).width / 2; g.textAlign = x + hw > CHT.w - 1 ? 'right' : 'center'; g.fillText(t, g.textAlign === 'right' ? CHT.w - 1 : x, P.b + 5); });
  g.font = KF_L; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillText(o.yl, 2, 12);
  g.textAlign = 'right'; g.fillText(o.xl, P.r, CHT.h - 3);
  return { P, X, Y, Xi: px => o.x0 + (px - P.l) / (P.r - P.l) * (o.x1 - o.x0) };
}
function cClip(g, P) { g.save(); g.beginPath(); g.rect(P.l + 1, P.t - 3, P.r - P.l + 2, P.b - P.t + 3); g.clip(); }
function cLine(g, pts, col, w, dash) {
  if (pts.length < 2) return;
  g.save(); g.strokeStyle = col; g.lineWidth = w || 2; if (dash) g.setLineDash(dash);
  g.beginPath(); pts.forEach((p, i) => { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); g.restore();
}
function cDot(g, x, y, col, r) { r = r || 4.5; g.beginPath(); g.arc(x, y, r + 2, 0, TAU); g.fillStyle = KC.surf; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = col; g.fill(); }
/* Beschriftung mit Flächenhintergrund, damit sie über Linien lesbar bleibt */
function cTag(g, s, x, y, al, col, font) {
  g.font = font || KF_T; const w = g.measureText(s).width, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x;
  g.fillStyle = 'rgba(18,27,37,.9)'; g.fillRect(x0 - 3, y - 7, w + 6, 14);
  g.fillStyle = col || KC.t2; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s, x0, y + 0.5);
}
function cCross(g, P, x) { g.save(); g.strokeStyle = 'rgba(227,234,240,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(x) + 0.5, P.t); g.lineTo(Math.round(x) + 0.5, P.b); g.stroke(); g.restore(); }
function cTip(html, x, y) {
  const t = CHT.tip; t.innerHTML = html; t.hidden = false; CHT.tipOn = true;
  const w = t.offsetWidth, h = t.offsetHeight; let left = x + 14; if (left + w > CHT.w - 2) left = x - 14 - w;
  t.style.transform = 'translate(' + Math.round(Math.max(2, left)) + 'px,' + Math.round(clamp(y - h / 2, 2, CHT.h - h - 2)) + 'px)';
}
function cLegend(items) { CHT.leg.innerHTML = items.map(q => '<span><i class="' + (q[2] || '') + '" style="--c:' + q[1] + '"></i>' + q[0] + '</span>').join(''); }
const nice = (v, n) => { const r = v / (n || 4), p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; };
const ticks = (a, b, s) => { const t = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9; v += s) t.push(Math.round(v * 1e6) / 1e6); return t; };
const sub = s => s.replace(/_(\{([^}]*)\}|[A-Za-z]+)/g, (m, a, b) => '<sub>' + (b || a) + '</sub>');
const tipRow = (col, s) => '<div>' + (col ? '<i style="--c:' + col + '"></i>' : '') + s + '</div>';

const CHARTS = {
  /* Auftriebskurven: aktuelle Konfiguration blau, die übrigen grau bei kleiner Machzahl */
  cl(g) {
    const R = PR, M = R.M, k0 = R.conf, xm = R.aI > 23.5 || LESSONS[PF.lesson].id === 'tstall' ? 40 : 24;
    const A1 = cAxes(g, { x0: -4, x1: xm, y0: -0.4, y1: 2.5, xt: xm > 24 ? [0, 10, 20, 30, 40] : [0, 5, 10, 15, 20], yt: [0, 0.5, 1, 1.5, 2, 2.5], fx: v => v + '°', fy: v => nf(v, 1), xl: 'Angle of attack α', yl: 'Lift coefficient CL' });
    const { P, X, Y } = A1, crv = (k, m) => { const pts = []; for (let a = -4; a <= xm + 0.001; a += 0.25) pts.push([X(a), Y(pfCL(a, k, m).cl)]); return pts; };
    cClip(g, P);
    for (let k = 0; k < 6; k++) if (k !== k0 || M > 0.3) cLine(g, crv(k, 0.2), KC.gray, 1.5);
    const clr = R.Lreq / (R.q * AERO.S);
    cLine(g, [[P.l, Y(clr)], [P.r, Y(clr)]], KC.t2, 1, [4, 4]);
    const vl = [['α crit ' + nf(R.ac, 1) + '°', R.ac]];
    if (PF.law) vl.push(['Shaker', R.prot.floor], ['Pusher', R.prot.max]);
    vl.forEach(q => cLine(g, [[X(q[1]), P.t], [X(q[1]), P.b]], KC.t2, 1, [4, 4]));
    cLine(g, crv(k0, M), KC.blue, 2);
    g.restore();
    /* Namen am rechten Ende der Kurven, die aktuelle Stellung zuerst; was sich überdecken würde, entfällt */
    const ends = [[AERO.name[k0], Y(pfCL(xm, k0, M).cl), KC.t1]];
    for (let k = 5; k >= 0; k--) if (k !== k0 || M > 0.3) ends.push([AERO.name[k], Y(pfCL(xm, k, 0.2).cl), KC.t2]);
    const used = [];
    ends.forEach(q => { const y = clamp(q[1], P.t + 6, P.b - 6); if (used.some(u => Math.abs(u - y) < 12)) return; used.push(y); cTag(g, q[0], P.r - 1, y, 'right', q[2]); });
    cTag(g, 'CL needed ' + nf(clr, 2), P.l + 5, Y(clr) + (Y(clr) > P.t + 16 ? -9 : 9), 'left');
    vl.forEach((q, i) => cTag(g, q[0], X(q[1]) + (i ? -3 : 3), P.b - 8 - i * 15, i ? 'right' : 'left'));
    cDot(g, X(R.aI), Y(R.cl), KC.blue, 5);
    if (CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const a = clamp(A1.Xi(CHT.hx), -4, xm), c = pfCL(a, k0, M); cCross(g, P, X(a)); cDot(g, X(a), Y(c.cl), KC.blue, 4);
      cTip(tipRow(KC.blue, 'α ' + nf(a, 1) + '° · CL ' + nf(c.cl, 2)) + (a > c.ac ? tipRow(null, 'Flow separated') : ''), X(a), Y(c.cl));
    }
    cLegend([['Flaps ' + AERO.name[k0] + ' at M ' + nf(M, 2), KC.blue], ['other settings, M 0.2', KC.gray], ['CL needed', KC.t2, 'dash'], ['current', KC.blue, 'dot']]);
    CHT.cap.innerHTML = 'Critical angle of attack <b>' + nf(R.ac, 1) + '°</b>, C<sub>L,max</sub> <b>' + nf(R.cmax, 2) + '</b>' + (M > 0.4 ? ' (at low Mach number ' + nf(AERO.conf[k0][2], 2) + ')' : '') + '. For ' + nf(PF.mass, 0) + ' t and ' + Math.round(R.ias) + ' kt you need: C<sub>L</sub> <b>' + nf(clr, 2) + '</b>, so α <b>' + nf(R.al, 1) + '°</b>.';
  },
  /* Widerstand über der Fahrt: gesamt, parasitär, induziert */
  drag(g) {
    const R = PR, st = Object.assign({}, PF, { prim: 'ias', dAl: 0, gust: 0 }), vs = R.vsn;
    const vM = mToCas(0.87, R.at.p) / KT, x0 = Math.max(100, Math.floor((vs - 8) / 20) * 20), x1 = Math.min(380, Math.ceil(Math.max(vM, R.ias + 20) / 20) * 20);
    const pts = []; for (let i = 0; i <= 100; i++) { st.ias = lerp(Math.max(x0, vs), x1, i / 100); const r = pfSolve(st); if (r.lim) continue; pts.push({ v: st.ias, D: r.D / 1000, p: r.q * AERO.S * (r.cd0 + r.cdw) / 1000, i: r.q * AERO.S * r.cdi / 1000, ld: r.ld }); }
    if (pts.length < 3) return;
    const md = pts.reduce((m, s) => s.D < m.D ? s : m, pts[0]), dmax = Math.min(Math.max.apply(null, pts.map(s => s.D)), md.D * 2.6), ys = nice(dmax, 4), y1 = Math.ceil(dmax / ys) * ys;
    const xs = x1 - x0 > 200 ? 50 : 40, A1 = cAxes(g, { x0, x1, y0: 0, y1, xt: ticks(x0, x1, xs), yt: ticks(0, y1, ys), fx: v => String(v), fy: v => String(Math.round(v)), xl: 'Speed IAS (kt)', yl: 'Drag (kN)' });
    const { P, X, Y } = A1;
    g.fillStyle = 'rgba(140,156,171,.07)'; g.fillRect(P.l + 1, P.t, X(md.v) - P.l - 1, P.b - P.t);
    cClip(g, P);
    const refs = [['V_S ' + Math.round(vs), vs]]; if (330 < x1) refs.push(['V_MO', 330]); const mmo = mToCas(0.85, R.at.p) / KT; if (mmo < x1 && mmo < 330) refs.push(['M_MO', mmo]);
    refs.forEach(q => cLine(g, [[X(q[1]), P.t], [X(q[1]), P.b]], KC.t2, 1, [4, 4]));
    cLine(g, pts.map(s => [X(s.v), Y(s.p)]), KC.orange, 2); cLine(g, pts.map(s => [X(s.v), Y(s.i)]), KC.aqua, 2); cLine(g, pts.map(s => [X(s.v), Y(s.D)]), KC.blue, 2);
    g.restore();
    g.font = KF_L; g.fillStyle = KC.t2; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; if (X(md.v) - P.l > 70) g.fillText('Back side', P.l + 6, P.t + 12);
    refs.forEach((q, i) => cTag(g, q[0].replace('_', ''), X(q[1]) + 3, P.b - 8 - i * 15, 'left'));
    cDot(g, X(md.v), Y(md.D), KC.blue, 4); cTag(g, 'VMD ' + Math.round(md.v), X(md.v), Y(md.D) + 14, 'center', KC.t1);
    const cd = R.D / 1000; if (!R.lim && R.ias >= x0 && R.ias <= x1) cDot(g, X(R.ias), Y(Math.min(cd, y1)), KC.t1, 5);
    if (CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const v = A1.Xi(CHT.hx), s = pts.reduce((m, q) => Math.abs(q.v - v) < Math.abs(m.v - v) ? q : m, pts[0]);
      cCross(g, P, X(s.v)); [[s.p, KC.orange], [s.i, KC.aqua], [s.D, KC.blue]].forEach(q => { if (q[0] <= y1) cDot(g, X(s.v), Y(q[0]), q[1], 3.5); });
      cTip(tipRow(null, Math.round(s.v) + ' kt · L/D ' + nf(s.ld, 1)) + tipRow(KC.blue, 'total ' + nf(s.D, 0) + ' kN') + tipRow(KC.orange, 'parasite ' + nf(s.p, 0) + ' kN') + tipRow(KC.aqua, 'induced ' + nf(s.i, 0) + ' kN'), X(s.v), Y(Math.min(s.D, y1)));
    }
    cLegend([['total', KC.blue], ['parasite', KC.orange], ['induced', KC.aqua], ['current', KC.t1, 'dot']]);
    CHT.cap.innerHTML = 'V<sub>MD</sub> ≈ <b>' + Math.round(md.v) + ' kt</b>, there L/D ≈ <b>' + nf(md.ld, 1) + '</b>. Now ' + Math.round(R.ias) + ' kt: L/D <b>' + nf(R.ld, 1) + '</b>, drag <b>' + kN(R.D) + '</b>' +
      (R.ias < md.v - 3 ? '. Back side of the curve: slower means more thrust.' : '.') + (R.cdw * R.q * AERO.S > 2000 ? ' Wave drag <b>' + kN(R.cdw * R.q * AERO.S) + '</b>.' : '');
  },
  /* Buffet-Grenzen über Machzahl und Höhe */
  mach(g) {
    const R = PR, key = PF.mass.toFixed(1);
    if (!CHT.env[key]) CHT.env = { [key]: { a: pfEnvelope(PF.mass, 1), b: pfEnvelope(PF.mass, 1.3) } };
    const E = CHT.env[key], A1 = cAxes(g, { x0: 0.3, x1: 0.9, y0: 100, y1: 450, xt: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], yt: [100, 150, 200, 250, 300, 350, 400, 450], fx: v => nf(v, 1), fy: v => String(v), xl: 'Mach number', yl: 'Flight level FL', pl: 34 });
    const { P, X, Y } = A1, top = e => e.filter(q => q.lo != null).pop();
    const loop = e => { const a = e.filter(q => q.lo != null); return a.map(q => [X(q.lo), Y(q.h / 100)]).concat(a.slice().reverse().map(q => [X(q.hi), Y(q.h / 100)])); };
    cClip(g, P);
    const vmo = []; for (let h = 10000; h <= 45000; h += 500) vmo.push([X(casToM(330 * KT, isa(h).p)), Y(h / 100)]);
    cLine(g, vmo, KC.t2, 1, [4, 4]); cLine(g, [[X(0.85), P.t], [X(0.85), P.b]], KC.t2, 1, [4, 4]);
    cLine(g, loop(E.b), KC.orange, 2); cLine(g, loop(E.a), KC.blue, 2);
    g.restore();
    cTag(g, 'MMO', X(0.85) + 3, P.t + 6, 'left'); cTag(g, 'VMO', X(casToM(330 * KT, isa(14000).p)) - 3, Y(140), 'right');
    const t1 = top(E.a), t2 = top(E.b);
    if (t1) cTag(g, 'FL ' + Math.round(t1.h / 100), X((t1.lo + t1.hi) / 2), Y(t1.h / 100) - 9, 'center', KC.t1);
    const ok = PF.alt >= 10000; if (ok) cDot(g, X(clamp(R.M, 0.3, 0.9)), Y(PF.alt / 100), KC.t1, 5);
    if (CHT.hx != null && CHT.hy != null && CHT.hy > P.t && CHT.hy < P.b) {
      const fl = clamp((P.b - CHT.hy) / (P.b - P.t) * 350 + 100, 100, 450), h = Math.round(fl * 100 / 500) * 500, q1 = E.a.filter(q => q.h === h)[0], q2 = E.b.filter(q => q.h === h)[0];
      g.save(); g.strokeStyle = 'rgba(227,234,240,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(P.l, Math.round(Y(h / 100)) + 0.5); g.lineTo(P.r, Math.round(Y(h / 100)) + 0.5); g.stroke(); g.restore();
      const f = q => q && q.lo != null ? 'M ' + nf(q.lo, 2) + '–' + nf(q.hi, 2) : 'no flight possible';
      cTip(tipRow(null, 'FL ' + Math.round(h / 100)) + tipRow(KC.blue, '1 g: ' + f(q1)) + tipRow(KC.orange, '1.3 g: ' + f(q2)), CHT.hx, Y(h / 100));
    }
    cLegend([['Buffet limits 1 g', KC.blue], ['with 0.3 g margin (1.3 g)', KC.orange], ['MMO, VMO', KC.t2, 'dash'], ['current', KC.t1, 'dot']]);
    CHT.cap.innerHTML = 'At <b>' + nf(PF.mass, 0) + ' t</b> the buffet limits meet at <b>FL ' + (t1 ? Math.round(t1.h / 100) : '–') + '</b>, with 0.3 g margin at <b>FL ' + (t2 ? Math.round(t2.h / 100) : '–') + '</b>.' +
      (ok ? ' Now M ' + nf(R.M, 2) + ' at ' + ftTxt(PF.alt) + ': buffet starts at <b>' + nf(R.nBuf, 2) + ' g</b>.' : ' Below FL 100 the point is not drawn.');
  },
  /* Kurvenflug: Lastvielfaches und Anstieg der Überziehgeschwindigkeit */
  turn(g) {
    const R = PR, A1 = cAxes(g, { x0: 0, x1: 80, y0: 1, y1: 5, xt: [0, 15, 30, 45, 60, 75], yt: [1, 2, 3, 4, 5], fx: v => v + '°', fy: v => String(v), xl: 'Bank φ', yl: 'Factor' });
    const { P, X, Y } = A1, n = p => 1 / Math.cos(p * D2R), pts = f => { const a = []; for (let p = 0; p <= 80; p += 1) a.push([X(p), Y(Math.min(5.3, f(p)))]); return a; };
    cClip(g, P);
    cLine(g, [[P.l, Y(2.5)], [P.r, Y(2.5)]], KC.t2, 1, [4, 4]); 
    cLine(g, pts(p => Math.sqrt(n(p))), KC.orange, 2); cLine(g, pts(n), KC.blue, 2);
    g.restore();
    cTag(g, '2.5 g', P.l + 4, Y(2.5) - 9, 'left');
    const p0 = R.phi; cDot(g, X(p0), Y(Math.sqrt(n(p0))), KC.orange, 4.5); cDot(g, X(p0), Y(Math.min(5, n(p0))), KC.blue, 5);
    const tasK = R.tas / KT;
    if (CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const p = clamp(Math.round(A1.Xi(CHT.hx)), 0, 80), nn = n(p), rr = p > 0 ? R.tas * R.tas / (G0 * Math.tan(p * D2R)) : Infinity;
      cCross(g, P, X(p)); cDot(g, X(p), Y(Math.min(5, nn)), KC.blue, 3.5); cDot(g, X(p), Y(Math.sqrt(nn)), KC.orange, 3.5);
      cTip(tipRow(null, 'φ ' + p + '°') + tipRow(KC.blue, 'n ' + nf(nn, 2) + ' g') + tipRow(KC.orange, 'V_S × ' + nf(Math.sqrt(nn), 2)) + (p > 0 ? tipRow(null, 'Radius ' + nf(rr / 1000, 1) + ' km') : ''), X(p), Y(Math.min(5, nn)));
    }
    cLegend([['Load factor n = 1/cos φ', KC.blue], ['Factor on V_S = √n', KC.orange], ['Load limit 2.5 g', KC.t2, 'dash']].map(q => [sub(q[0]), q[1], q[2]]));
    CHT.cap.innerHTML = 'φ <b>' + nf(p0, 0) + '°</b>: n <b>' + nf(R.nz, 2) + ' g</b>, V<sub>S</sub> <b>' + Math.round(R.vsn) + ' kt</b> instead of ' + Math.round(R.vs1) + ' kt' +
      (p0 > 0.5 ? '. At ' + Math.round(tasK) + ' kt TAS: radius <b>' + nf(R.radius / 1000, 1) + ' km</b>, rate of turn <b>' + nf(R.rate, 1) + '°/s</b>.' : '. Set the bank to see radius and rate of turn.');
  },
  /* Antwort auf eine Böe: Störung des Anstellwinkels über der Zeit */
  stab(g) {
    const R = PR, runs = STAB.runs, big = runs.some(r => r.pts.some(p => Math.abs(p[1]) > 5.5)), ym = big ? 15 : 6;
    const A1 = cAxes(g, { x0: 0, x1: 12, y0: -ym, y1: ym, xt: [0, 2, 4, 6, 8, 10, 12], yt: big ? [-15, -10, -5, 0, 5, 10, 15] : [-6, -4, -2, 0, 2, 4, 6], fx: v => v + ' s', fy: v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), xl: 'Time after the gust', yl: 'Change Δα (°)' });
    const { P, X, Y } = A1;
    g.strokeStyle = KC.axis; g.lineWidth = 1; g.beginPath(); g.moveTo(P.l, Math.round(Y(0)) + 0.5); g.lineTo(P.r, Math.round(Y(0)) + 0.5); g.stroke();
    cClip(g, P);
    runs.forEach((r, i) => { if (r !== STAB.cur || i < runs.length - 1) cLine(g, r.pts.map(p => [X(p[0]), Y(p[1])]), KC.gray, 1.5); });
    const cur = runs[runs.length - 1]; if (cur) cLine(g, cur.pts.map(p => [X(p[0]), Y(p[1])]), KC.blue, 2);
    g.restore();
    runs.forEach((r, i) => { const p = r.pts[r.pts.length - 1]; if (p) cTag(g, 'CG ' + nf(r.cg, 0) + ' %', Math.min(X(p[0]) + 4, P.r - 52), clamp(Y(p[1]), P.t + 7, P.b - 7) + (i === runs.length - 1 ? 0 : -12 * (runs.length - 1 - i)), 'left', i === runs.length - 1 ? KC.t1 : KC.t2); });
    if (!runs.length) { g.font = KF_L; g.fillStyle = KC.t2; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('«Trigger gust» starts a test.', (P.l + P.r) / 2, Y(ym * 0.55)); }
    if (cur && CHT.hx != null && CHT.hx > P.l && CHT.hx < P.r) {
      const t = A1.Xi(CHT.hx), p = cur.pts.reduce((m, q) => Math.abs(q[0] - t) < Math.abs(m[0] - t) ? q : m, cur.pts[0]);
      cCross(g, P, X(p[0])); cDot(g, X(p[0]), Y(p[1]), KC.blue, 3.5); cTip(tipRow(KC.blue, nf(p[0], 1) + ' s · Δα ' + deg(p[1])), X(p[0]), Y(p[1]));
    }
    cLegend(runs.length > 1 ? [['last test', KC.blue], ['earlier tests', KC.gray]] : runs.length ? [['Test', KC.blue]] : []);
    const sm = R.sm * 100;
    CHT.cap.innerHTML = 'Static margin now <b>' + nf(sm, 0) + ' % MAC</b> (CG ' + nf(PF.cg, 0) + ' %, NP ' + nf(R.npP, 0) + ' %): ' +
      (sm > 10 ? 'stable, the disturbance dies out quickly.' : sm > 2 ? 'weakly stable, slow and soft return.' : sm > -0.5 ? 'neutral, the disturbance remains.' : 'unstable, the angle of attack keeps growing.');
  },
  /* Profil mit Druckverteilung, Druckpunkt und Stoss */
  profil(g) {
    const R = PR, Wd = CHT.w, Hd = CHT.h, k = R.conf, cf = CONF[k], sl = cf[0] / 25, fl = Math.min(1, cf[1] / 30);
    const c = Math.min(Wd - 70, 250), xo = (Wd - c) / 2 + 10, yo = Hd * 0.6, al = R.aI * D2R, ca = Math.cos(-al), sa = Math.sin(-al);
    const tc = 0.115, cam = x => x < 0.4 ? 0.02 / 0.16 * (0.8 * x - x * x) : 0.02 / 0.36 * (0.2 + 0.8 * x - x * x);
    const yt = x => 5 * tc * (0.2969 * Math.sqrt(Math.max(0, x)) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x);
    const rot = (p, o, a, t) => { const dx = p[0] - o[0], dy = p[1] - o[1], c1 = Math.cos(a), s1 = Math.sin(a); return [o[0] + dx * c1 - dy * s1 + t[0], o[1] + dx * s1 + dy * c1 + t[1]]; };
    const slatT = p => sl ? rot(p, [0.14, -0.01], -cf[0] * D2R * 0.8, [-0.03 * sl, -0.025 * sl]) : p, flapT = p => fl ? rot(p, [0.74, -0.03], -cf[1] * D2R, [0.07 * fl, -0.02 * fl]) : p;
    const el = x => sl && x < 0.13 ? slatT : fl && x > 0.76 ? flapT : (p => p);
    const pt = (x, s) => { const p = [x, cam(x) + s * yt(x)]; return el(x)(p); };
    const scr = p => { const dx = p[0] - 0.25, dy = p[1]; return [xo + (0.25 + dx * ca - dy * sa) * c, yo - (dx * sa + dy * ca) * c]; };
    const poly = (a, b, close) => { const P2 = []; for (let i = 0; i <= 40; i++) P2.push(scr(pt(lerp(a, b, i / 40), 1))); for (let i = 40; i >= 0; i--) P2.push(scr(pt(lerp(a, b, i / 40), -1))); return P2; };
    /* Druckbeiwerte: Anteil aus dem Anstellwinkel (Spitze an der Vorderkante) und aus der Wölbung, Dickenanteil auf beiden Seiten gleich */
    const cmac = AERO.conf[k][4] - 0.06 * sstep(R.mc, R.mc + 0.12, R.M), clc = 4 * Math.abs(cmac), cla = R.cl - clc;
    const sep = R.aI > R.ac - 2 ? clamp(1 - (R.aI - (R.ac - 2)) / 5, 0.08, 1) : 1, sepS = R.buf === 'high' ? R.xs : 1, xsep = Math.min(sep, sepS);
    const cpS = R.M > 0.3 ? (2 / (1.4 * R.M * R.M)) * (Math.pow((2 + 0.4 * R.M * R.M) / 2.4, 3.5) - 1) : -9;
    const Cp = x => {
      const xx = clamp(x, 0.015, 0.995), dcp = cla * (2 / PI) * Math.sqrt((1 - xx) / xx) + clc * (8 / PI) * Math.sqrt(xx * (1 - xx)), th = 0.22 * Math.sin(PI * xx) * (1 - 0.5 * xx);
      let u = -0.68 * dcp - th; const l = 0.32 * dcp - th;
      if (R.shock > 0.02) { const kk = R.shock; if (xx < R.xs) u = lerp(u, Math.min(u, cpS * 1.15), kk); else u = lerp(u, u * 0.55, kk); }
      if (xx > xsep) { const us = -0.68 * (cla * (2 / PI) * Math.sqrt((1 - xsep) / xsep) + clc * (8 / PI) * Math.sqrt(xsep * (1 - xsep))) - 0.1; u = lerp(u, Math.max(us, -0.6) * 0.5, 1); }
      return [u, l];
    };
    /* Anströmung */
    g.save(); g.strokeStyle = KC.t2; g.fillStyle = KC.t2; g.lineWidth = 1.5;
    [-28, 0, 28].forEach(dy => { const y = yo - 20 + dy, x1 = xo - 14; g.beginPath(); g.moveTo(6, y); g.lineTo(x1 - 6, y); g.stroke(); g.beginPath(); g.moveTo(x1, y); g.lineTo(x1 - 7, y - 3.5); g.lineTo(x1 - 7, y + 3.5); g.closePath(); g.fill(); });
    g.restore();
    /* Sehne und Winkel */
    const le = scr([0, 0]), te = scr([1, 0]);
    cLine(g, [[le[0] - (te[0] - le[0]) * 0.22, le[1] - (te[1] - le[1]) * 0.22], te], KC.t2, 1, [3, 4]);
    /* Druckpfeile */
    const ar = (p, n, L, out, col) => {
      if (L < 1.5) return; const a = out ? p : [p[0] + n[0] * L, p[1] + n[1] * L], b = out ? [p[0] + n[0] * L, p[1] + n[1] * L] : p, d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], h = Math.min(5, L * 0.45);
      g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0] - d[0] * h * 0.6, b[1] - d[1] * h * 0.6); g.stroke();
      g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - d[0] * h - d[1] * h * 0.5, b[1] - d[1] * h + d[0] * h * 0.5); g.lineTo(b[0] - d[0] * h + d[1] * h * 0.5, b[1] - d[1] * h - d[0] * h * 0.5); g.closePath(); g.fill();
    };
    const SC = 30, env = { u: [], l: [] };
    const XS = [0.02, 0.045, 0.08, 0.12, 0.17, 0.23, 0.29, 0.35, 0.41, 0.47, 0.53, 0.59, 0.65, 0.71, 0.79, 0.86, 0.93];
    XS.forEach(x => {
      const cp = Cp(x);
      [[1, cp[0]], [-1, cp[1]]].forEach(q => {
        const s = q[0], v = q[1], p = scr(pt(x, s)), p2 = scr(pt(x + 0.004, s)), t = [p2[0] - p[0], p2[1] - p[1]], tl = Math.hypot(t[0], t[1]) || 1;
        let n = [t[1] / tl, -t[0] / tl]; if (s < 0) n = [-n[0], -n[1]];
        const L = Math.min(78, Math.abs(v) * SC), suction = v < 0;
        ar(p, n, L, suction, suction ? KC.blue : KC.orange);
        (s > 0 ? env.u : env.l).push([p[0] + n[0] * L, p[1] + n[1] * L]);
      });
    });
    g.globalAlpha = 0.55; cLine(g, env.u, KC.blue, 1); cLine(g, env.l, KC.orange, 1); g.globalAlpha = 1;
    /* Profil zeichnen */
    const fillP = P2 => { g.beginPath(); P2.forEach((p, i) => { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = '#c9d3dc'; g.fill(); g.strokeStyle = '#0c131b'; g.lineWidth = 1; g.stroke(); };
    if (sl) fillP(poly(0, 0.13)); fillP(poly(sl ? 0.035 : 0, fl ? 0.76 : 1)); if (fl) fillP(poly(0.765, 1));
    /* Abgelöste Strömung */
    if (xsep < 0.97) {
      g.save(); g.strokeStyle = KC.t2; g.lineWidth = 1.2; g.beginPath();
      for (let i = 0; i <= 30; i++) { const x = lerp(xsep, 1, i / 30), p = scr(pt(x, 1)), h = 7 + 10 * (x - xsep) / (1 - xsep + 1e-6); g.lineTo(p[0] + Math.sin(i * 1.7) * 2.5, p[1] - h + Math.sin(i * 2.3) * 3); }
      g.stroke(); g.restore(); const p = scr(pt((xsep + 1) / 2, 1)); cTag(g, 'separated', p[0], p[1] - 26, 'center');
    }
    /* Stoss */
    if (R.shock > 0.05) { const p = scr(pt(R.xs, 1)), q = scr([R.xs, 0.32]); cLine(g, [p, [p[0] + (q[0] - p[0]) * 0.55, p[1] + (q[1] - p[1]) * 0.55]], KC.t1, 2.5); cTag(g, 'Shock', p[0] + 4, p[1] - 34, 'left', KC.t1); }
    /* Auftrieb im Druckpunkt, AC */
    const xcp = clamp(R.cpP / 100, -0.2, 1.2), cpp = scr([xcp, 0]), Ll = clamp(R.cl * 46, 14, 96);
    g.strokeStyle = KC.lift; g.fillStyle = KC.lift; g.lineWidth = 3; g.beginPath(); g.moveTo(cpp[0], cpp[1]); g.lineTo(cpp[0], cpp[1] - Ll + 7); g.stroke();
    g.beginPath(); g.moveTo(cpp[0], cpp[1] - Ll); g.lineTo(cpp[0] - 5.5, cpp[1] - Ll + 10); g.lineTo(cpp[0] + 5.5, cpp[1] - Ll + 10); g.closePath(); g.fill();
    cDot(g, cpp[0], cpp[1], KC.lift, 4); const acp = scr([R.acP / 100, 0]); cDot(g, acp[0], acp[1], KC.t2, 3);
    cTag(g, 'CP ' + nf(R.cpP, 0) + ' %', cpp[0] + 8, cpp[1] - Ll + 6, 'left', KC.t1);
    cTag(g, 'AC', acp[0], acp[1] + 14, 'center');
    cTag(g, 'α ' + deg(R.aI), 8, yo + 22, 'left', KC.t1); cTag(g, 'Airflow', 8, yo - 58, 'left');
    if (CHT.hx != null) {
      const x = clamp((CHT.hx - xo) / c, 0.02, 0.98), cp = Cp(x), p = scr(pt(x, 1));
      cCross(g, { t: 4, b: Hd - 4 }, p[0]);
      cTip(tipRow(null, 'x/c ' + nf(x * 100, 0) + ' %') + tipRow(KC.blue, 'Cp upper ' + (cp[0] < 0 ? '−' : '+') + nf(Math.abs(cp[0]), 2)) + tipRow(KC.orange, 'Cp lower ' + (cp[1] < 0 ? '−' : '+') + nf(Math.abs(cp[1]), 2)), p[0], 40);
    }
    cLegend([['Suction (low pressure)', KC.blue], ['Overpressure', KC.orange], ['Lift at the centre of pressure', KC.lift]]);
    CHT.cap.innerHTML = 'C<sub>L</sub> <b>' + nf(R.cl, 2) + '</b>, centre of pressure at <b>' + nf(R.cpP, 0) + ' %</b> of chord, AC at ' + nf(R.acP, 0) + ' %. ' +
      (R.shock > 0.05 ? 'Locally supersonic up to the shock at ' + nf(R.xs * 100, 0) + ' %; behind it the pressure jumps up.' : xsep < 0.97 ? 'The flow separates ' + nf(xsep * 100, 0) + ' % of chord.' : 'More angle of attack moves the centre of pressure forwards.');
  }
};
const CHART_SUB = { cl: 'Lift versus angle of attack', drag: 'Drag versus speed', mach: 'Buffet limits', turn: 'Turning flight', stab: 'Response to a gust', profil: 'Pressure distribution on the aerofoil' };
function drawChart() {
  if (S.mode !== 'pof') return;
  document.querySelectorAll('#chartSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === PF.chart));
  CHT.sub.textContent = CHART_SUB[PF.chart] || '';
  const g = cBegin(); if (!g) return;
  CHT.tipOn = false; (CHARTS[PF.chart] || CHARTS.drag)(g);
  if (!CHT.tipOn) CHT.tip.hidden = true;
}
CHT.cv.addEventListener('pointermove', e => { const r = CHT.cv.getBoundingClientRect(); CHT.hx = e.clientX - r.left; CHT.hy = e.clientY - r.top; drawChart(); });
CHT.cv.addEventListener('pointerleave', () => { CHT.hx = CHT.hy = null; drawChart(); });
new ResizeObserver(() => drawChart()).observe(CHT.cv);
/* ====================== START ====================== */
setFuel(); syncPlanes();
runPreset(PRESETS[0], 0);
setPhase('park');
syncBar(); syncLive(true); renderInfo(); applyAnim(); drawDU(1e9);
/* Startzustand: Parkposition, Türen zu (Dejan 15.12.2026), APU läuft schon */
A.door = 0; A.apuFlap = 1; A.apuN = 1; systems(0); applyAnim(); drawDU(2e9);
$('load').classList.add('done');
window.A321 = {
  camera, controls, scene, renderer, comps, byId, T, A, S, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, poseGear, groundPose,
  setMode, showSysDoc, loadLesson, SYSDOC, LESSONS, PF, pr: () => PR, drawChart, setPF: o => { Object.assign(PF, o); PR = pfSolve(PF); pofSync(); },
  touch: () => { shadowDirty = true; dirty = true; }, shadow: () => { shadowDirty = true; dirty = true; }
};
requestAnimationFrame(frame);
window.READY = true;
/* ---------- Bedienung zeigt, was sich bewegt (gemeinsam für die Flugzeugseiten) ----------
   Dejan 16.12.2026: Nach dem Anklicken eines Teils blieb die Kamera dort; fuhr man dann im Reiter «Controls» das
   Fahrwerk aus, sah man es nicht. Jetzt: Ein Knopf der Bedienung blendet die betroffenen Teile ein und fliegt die
   Kamera hin, wenn diese nicht schon gut im Bild sind. Wird von build.sh nach js/*.js in init() angehängt. */
const ZEIGEN = {
  gearBtn: { ids: ['hauptfahrwerk', 'rumpffahrwerk', 'bugfahrwerk'], dir: [-0.5, 0.06, 0.86] },
  doorBtn: { ids: ['tueren'], dir: [-0.25, 0.12, 0.96] },
  gsBtn: { ids: ['spoiler'], dir: [0.55, 0.62, 0.56] },
  revBtn: { ids: ['gondel'], dir: [0.62, 0.18, 0.76] }
};
function zeigeTeile(z) {
  const cs = z.ids.map(id => comps.filter(c => c.id === id)[0]).filter(Boolean); if (!cs.length) return;
  let neu = false;
  cs.forEach(c => { if (!c.vis) { c.vis = true; neu = true; } if (c.ghost) { c.ghost = false; applyGhost(c); neu = true; } });
  if (neu) { S.preset = null; applyVis(); }
  const b = new T.Box3(); cs.forEach(c => b.expandByObject(c.g)); if (b.isEmpty()) return;
  /* schon gut im Bild? Mittelpunkt und Ecken im Sichtfeld, Teil gross genug, Kamera aussen */
  camera.updateMatrixWorld(); const ctr = b.getCenter(V()), size = b.getSize(V()).length();
  let drin = !S.inside;
  if (drin) {
    const pts = [ctr, V(b.min.x, b.min.y, b.min.z), V(b.max.x, b.min.y, b.max.z), V(b.min.x, b.max.y, b.max.z), V(b.max.x, b.max.y, b.min.z)];
    for (const p of pts) { const q = p.clone().project(camera); if (q.z > 1 || Math.abs(q.x) > 0.95 || Math.abs(q.y) > 0.95) { drin = false; break; } }
    if (drin) { const d = camera.position.distanceTo(ctr), px = size / (2 * d * Math.tan(camera.fov * D2R / 2)); if (px < 0.12) drin = false; }
    if (drin) drin = sichtbar(cs);
  }
  if (drin) return;
  if (S.inside) setInside(false);
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  const dir = V(z.dir[0], z.dir[1], z.dir[2]).normalize();
  flyTo(ctr.clone().addScaledVector(dir, Math.max(6, distFor(size * 1.15))), ctr); S.view = null; syncBar(); dirty = true;
}
/* verdeckt? Strahlen von der Kamera zu einigen Bauteilen der Gruppe: trifft der erste sichtbare Treffer die Gruppe? */
const zRay = new T.Raycaster();
function sichtbar(cs) {
  const ms = []; cs.forEach(c => c.g.traverseVisible(o => { if (o.isMesh) ms.push(o); })); if (!ms.length) return false;
  const n = Math.min(8, ms.length), alle = comps.filter(c => c.vis).map(c => c.g); let gesehen = 0;
  const offen = o => { for (let x = o; x; x = x.parent) if (!x.visible) return false; const m = Array.isArray(o.material) ? o.material[0] : o.material; return !(m && m.transparent && m.opacity < 0.5); };
  const zuGruppe = o => { for (let x = o; x; x = x.parent) for (const c of cs) if (c.g === x) return true; return false; };
  for (let i = 0; i < n; i++) {
    const m = ms[Math.floor(i * ms.length / n)], p = new T.Box3().setFromObject(m).getCenter(V());
    const d = p.clone().sub(camera.position), L = d.length(); zRay.set(camera.position, d.normalize()); zRay.camera = camera; zRay.far = L + 0.5;
    const h = zRay.intersectObjects(alle, true).filter(x => !x.object.isSprite && offen(x.object))[0];
    if (h && zuGruppe(h.object)) gesehen++;
  }
  return gesehen >= Math.max(1, Math.ceil(n * 0.3));
}
Object.keys(ZEIGEN).forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener('click', () => zeigeTeile(ZEIGEN[id])); });
}
function start() { try { init(); } catch (e) { console.error('INITERR ' + (e && e.stack || e)); var el = document.getElementById('err'); if (el) { el.style.display = 'flex'; } var l = document.getElementById('load'); if (l) l.classList.add('done'); } }
var fl = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 40px "Barlow Condensed"'), document.fonts.load('500 40px "Barlow Condensed"')]) : Promise.resolve();
Promise.race([fl, new Promise(function (r) { setTimeout(r, 1800); })]).then(function () { requestAnimationFrame(function () { setTimeout(start, 30); }); }, function () { setTimeout(start, 30); });
})();
