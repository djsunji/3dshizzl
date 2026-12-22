/* Boeing 777-9 (777X), interaktives Lehrmodell */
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
/* Bodenlage nach Boeing (Bild 2-1): Das Flugzeug steht leicht kopflastig, die Rumpfmitte liegt an der Nase 5,32 m und am
   Hauptfahrwerk 5,68 m über Grund. Das Vorfeld wird darum um GPITCH gegen das Flugzeug geneigt (siehe 01b-env). */
const GY = -5.318, GPITCH = 0.00955;
const gnd = x => GY - GPITCH * x;        // Bodenhöhe unter der Station x, im Flugzeugsystem
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(30, 1, 0.1, 2400);
camera.position.set(-23, 9, 40);
const controls = new T.OrbitControls(camera, cv);
controls.target.set(32, -0.6, 0);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 0.4; controls.maxDistance = 300;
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
  if (o.nrm) { const n = g.attributes.normal; let q = 0; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const v = o.nrm(us[i], vs[j]); n.setXYZ(q++, v[0], v[1], v[2]); } }
  else if (o.seam) {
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
   Boeing 777-9: Gesamtlänge 76,73 m, Rumpf 75,21 m lang, kreisrund, 6,20 m breit. Querschnitt als Superellipse mit eigenem Exponenten oben und unten. */
const LEN = 75.21, LOA = 76.73;           // Rumpflänge; Gesamtlänge bis zu den Spitzen des Höhenleitwerks
/* Umriss aus den Boeing-Zeichnungen (Seitenansicht Bild 2-2, Draufsicht 1:500) abgegriffen: Oberkante FT, Unterkante FB, halbe Breite FW.
   SX rechnet die Längen der Seitenansicht auf den an den Türmassen geeichten Massstab um; das Heck endet bei der bemassten Rumpflänge.
   Nasenspitze 0,57 m unter der Rumpfmitte, voller Querschnitt (Ø 6,20 m) ab x = 10 m, Heck läuft in eine senkrechte Schneide aus. */
const SX = p => [p[0] < 30 ? p[0] * 0.9942 : Math.min(LEN, p[0] * 0.99726 - 0.03), p[1]];
const FT_T = pchip([[0, -0.57], [0.05, -0.44], [0.15, -0.30], [0.3, -0.12], [0.45, 0.02], [0.75, 0.25], [1.05, 0.44], [1.2, 0.55], [1.4, 0.77], [1.65, 1.03], [1.95, 1.27], [2.25, 1.45], [2.55, 1.60], [2.85, 1.73], [3.15, 1.85], [3.45, 1.95], [3.75, 2.05], [4.05, 2.13], [4.35, 2.22], [4.65, 2.30], [4.95, 2.39], [5.25, 2.46], [5.55, 2.54], [5.85, 2.60], [6.15, 2.66], [6.45, 2.71], [6.75, 2.77], [7.05, 2.82], [7.35, 2.86], [7.65, 2.90], [7.95, 2.95], [8.25, 2.98], [8.55, 3.02], [8.85, 3.04], [9.15, 3.07], [9.45, 3.085], [9.75, 3.095], [10.05, 3.10],
  [61, 3.10], [63, 3.05], [65, 2.95], [67, 2.82], [69, 2.68], [71, 2.52], [73, 2.33], [74.5, 2.05], [75.45, 1.89]].map(SX));
const FB_T = pchip([[0, -0.57], [0.02, -0.686], [0.05, -0.763], [0.1, -0.853], [0.2, -0.918], [0.3, -1.034], [0.4, -1.137], [0.5, -1.228], [0.6, -1.293], [0.75, -1.384], [0.9, -1.449], [1.0, -1.501], [1.2, -1.605], [1.4, -1.697], [1.6, -1.776], [1.8, -1.867], [2.0, -1.946], [2.2, -2.012], [2.4, -2.09], [2.6, -2.156], [2.8, -2.222], [3.0, -2.275], [3.3, -2.368], [3.6, -2.448], [4.0, -2.554], [4.5, -2.661], [5.0, -2.76], [5.5, -2.85], [6.0, -2.925], [6.5, -2.985], [7, -3.03], [7.5, -3.06], [8.5, -3.10],
  [57, -3.10], [58, -3.09], [59, -2.985], [60, -2.817], [61, -2.648], [62, -2.454], [63, -2.261], [64, -2.067], [65, -1.873], [66, -1.653], [67, -1.434], [68, -1.214], [69, -0.969], [70, -0.724], [71, -0.492], [72, -0.273], [73, -0.028], [74, 0.204], [75, 0.462], [75.45, 0.56]].map(SX));
const FW_T = pchip([[0, 0.02], [0.05, 0.12], [0.1, 0.216], [0.2, 0.355], [0.3, 0.451], [0.5, 0.584], [0.75, 0.73], [1, 0.882], [1.25, 1.015], [1.5, 1.142], [2, 1.39], [2.5, 1.593], [3, 1.77], [3.5, 1.929], [4, 2.069], [4.5, 2.215], [5, 2.354], [5.5, 2.481], [6, 2.595], [6.5, 2.703], [7, 2.798], [7.5, 2.868], [8, 2.944], [8.5, 3.001], [9, 3.039], [9.5, 3.065], [10, 3.078],
  [57, 3.078], [58, 3.05], [59, 3.01], [60, 2.94], [61, 2.84], [62, 2.72], [63, 2.59], [64, 2.44], [65, 2.27], [66, 2.035], [67, 1.815], [68, 1.61], [69, 1.41], [70, 1.26], [71, 1.11], [72, 0.895], [73, 0.615], [74, 0.33], [75.21, 0.06]].map(p => [p[0], p[1] * 3.10 / 3.078]));
/* Bug (x < 10,5 m): die abgegriffenen Werte sind über u = Wurzel(x) geglättet (Abweichung höchstens 2 cm). So ist die Radomspitze rund statt spitz,
   und die Haut bleibt frei von Wellen. Stützwerte im Abstand NOSE_DU. */
const NOSE_DU = 0.021651;
const noseTab = a => { const f = pchip(a.map((v, k) => [k * NOSE_DU, v])); return x => f(Math.sqrt(Math.max(0, x))); };
const FT_N = noseTab([-0.57, -0.5591, -0.5476, -0.5356, -0.5229, -0.5096, -0.4958, -0.4814, -0.4664, -0.4508, -0.4346, -0.4178, -0.4005, -0.3827, -0.3643, -0.3453, -0.3259, -0.3059, -0.2855, -0.2645, -0.2432, -0.2214, -0.1991, -0.1765, -0.1535, -0.1302, -0.1066, -0.0826, -0.0584, -0.0339, -0.0092, 0.0158, 0.041, 0.0665, 0.0921, 0.118, 0.1441, 0.1704, 0.197, 0.2237, 0.2508, 0.2781, 0.3056, 0.3334, 0.3616, 0.39, 0.4187, 0.4477, 0.4771, 0.5067, 0.5367, 0.5776, 0.6302, 0.689, 0.7464, 0.8024, 0.857, 0.9103, 0.9621, 1.0126, 1.0616, 1.1093, 1.1557, 1.2007, 1.2445, 1.2869, 1.3281, 1.3682, 1.407, 1.4447, 1.4814, 1.517, 1.5517, 1.5855, 1.6184, 1.6505, 1.6818, 1.7125, 1.7425, 1.7719, 1.8008, 1.8292, 1.8572, 1.8848, 1.912, 1.9389, 1.9655, 1.9919, 2.0181, 2.0441, 2.0699, 2.0956, 2.1212, 2.1467, 2.1721, 2.1974, 2.2226, 2.2477, 2.2728, 2.2977, 2.3226, 2.3473, 2.3719, 2.3964, 2.4208, 2.4449, 2.4689, 2.4927, 2.5163, 2.5397, 2.5628, 2.5857, 2.6084, 2.6307, 2.6528, 2.6746, 2.6962, 2.7174, 2.7382, 2.7588, 2.779, 2.7988, 2.8183, 2.8373, 2.8559, 2.8741, 2.8918, 2.9089, 2.9255, 2.9416, 2.957, 2.9717, 2.9858, 2.9991, 3.0117, 3.0235, 3.0344, 3.0445, 3.0537, 3.0621, 3.0695, 3.076, 3.0817, 3.0865, 3.0904, 3.0936, 3.0961, 3.0978, 3.099, 3.0997, 3.1001, 3.1002, 3.1001, 3.1001, 3.1]);
const FB_N = noseTab([-0.57, -0.5854, -0.601, -0.617, -0.6332, -0.6498, -0.6666, -0.6838, -0.7012, -0.719, -0.737, -0.7553, -0.7739, -0.7928, -0.812, -0.8314, -0.8512, -0.8711, -0.8914, -0.9119, -0.9326, -0.9535, -0.9747, -0.9961, -1.0176, -1.0393, -1.0612, -1.0832, -1.1053, -1.1276, -1.1499, -1.1722, -1.1947, -1.2171, -1.2396, -1.2621, -1.2845, -1.307, -1.3295, -1.3519, -1.3743, -1.3967, -1.4191, -1.4415, -1.4639, -1.4862, -1.5086, -1.531, -1.5534, -1.5758, -1.5982, -1.6206, -1.6431, -1.6657, -1.6882, -1.7108, -1.7335, -1.7562, -1.7789, -1.8017, -1.8246, -1.8475, -1.8704, -1.8933, -1.9163, -1.9394, -1.9624, -1.9855, -2.0086, -2.0317, -2.0548, -2.0779, -2.101, -2.1241, -2.1471, -2.1701, -2.1931, -2.2161, -2.2389, -2.2618, -2.2845, -2.3072, -2.3298, -2.3523, -2.3747, -2.397, -2.4191, -2.4412, -2.4631, -2.4848, -2.5064, -2.5278, -2.549, -2.57, -2.5908, -2.6114, -2.6317, -2.6518, -2.6716, -2.6912, -2.7104, -2.7293, -2.7479, -2.7662, -2.7841, -2.8016, -2.8187, -2.8354, -2.8517, -2.8675, -2.8828, -2.8977, -2.9121, -2.9259, -2.9392, -2.952, -2.9642, -2.9759, -2.987, -2.9975, -3.0074, -3.0168, -3.0256, -3.0338, -3.0414, -3.0485, -3.055, -3.061, -3.0664, -3.0714, -3.0758, -3.0797, -3.0832, -3.0863, -3.089, -3.0913, -3.0932, -3.0948, -3.0962, -3.0972, -3.0981, -3.0987, -3.0992, -3.0996, -3.0998, -3.0999, -3.1, -3.1, -3.1, -3.1, -3.1, -3.1, -3.1, -3.1, -3.1]);
const FW_N = noseTab([0, 0.0151, 0.0303, 0.0457, 0.0613, 0.0771, 0.093, 0.1092, 0.1255, 0.142, 0.1586, 0.1755, 0.1925, 0.2097, 0.2271, 0.2447, 0.2625, 0.2804, 0.2986, 0.3169, 0.3354, 0.3541, 0.373, 0.3921, 0.4114, 0.4309, 0.4505, 0.4704, 0.4905, 0.5108, 0.5313, 0.5521, 0.573, 0.5942, 0.6156, 0.6372, 0.659, 0.6811, 0.7034, 0.726, 0.7488, 0.7718, 0.795, 0.8185, 0.8422, 0.8661, 0.8903, 0.9146, 0.9392, 0.964, 0.9889, 1.0141, 1.0394, 1.0648, 1.0904, 1.1162, 1.1421, 1.1681, 1.1942, 1.2204, 1.2467, 1.2731, 1.2995, 1.3259, 1.3524, 1.3789, 1.4054, 1.432, 1.4585, 1.485, 1.5115, 1.5379, 1.5644, 1.5908, 1.6171, 1.6435, 1.6697, 1.696, 1.7222, 1.7483, 1.7745, 1.8006, 1.8266, 1.8527, 1.8787, 1.9047, 1.9307, 1.9567, 1.9826, 2.0086, 2.0346, 2.0605, 2.0865, 2.1124, 2.1384, 2.1644, 2.1903, 2.2163, 2.2423, 2.2682, 2.2941, 2.3199, 2.3457, 2.3715, 2.3971, 2.4227, 2.4482, 2.4735, 2.4987, 2.5237, 2.5486, 2.5732, 2.5975, 2.6217, 2.6455, 2.669, 2.6921, 2.7149, 2.7372, 2.7591, 2.7806, 2.8015, 2.8219, 2.8417, 2.861, 2.8796, 2.8976, 2.9149, 2.9315, 2.9474, 2.9625, 2.9768, 2.9904, 3.0031, 3.0151, 3.0262, 3.0364, 3.0459, 3.0544, 3.0622, 3.0691, 3.0753, 3.0806, 3.0852, 3.0891, 3.0923, 3.0948, 3.0968, 3.0983, 3.0993, 3.0999, 3.1002, 3.1003, 3.1003, 3.1002]);
const noseMix = (fn, ft) => x => x >= 10.9 ? ft(x) : x <= 10.3 ? fn(x) : lerp(fn(x), ft(x), sstep(10.3, 10.9, x));
const FT = noseMix(FT_N, FT_T), FB = noseMix(FB_N, FB_T), FW = noseMix(FW_N, FW_T);
/* Exponent der Superellipse: 2 = Ellipse. Über dem Cockpit ist der Querschnitt wegen der ebenen Scheiben schlanker (aus den Fensterecken ermittelt). */
const NU = pchip([[0, 2.0], [1.0, 2.0], [1.4, 1.78], [1.84, 1.56], [2.19, 1.6], [2.68, 1.84], [3.08, 2.0], [75.21, 2.0]]);
const NL = pchip([[0, 2.0], [75.21, 2.0]]);
function sec(x) { const t = FT(x), b = FB(x); return { w: Math.max(1e-4, FW(x)), yc: (t + b) / 2, hh: Math.max(1e-4, (t - b) / 2), nu: NU(x), nl: NL(x) }; }
/* Punkt auf der Rumpfhaut: t = Umfangswinkel (0 = links, PI/2 = oben, PI = rechts, -PI/2 = unten), off = Abstand nach aussen */
function fpt0(x, t, off) {
  const s = sec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? s.nu : s.nl, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  let y = s.yc + s.hh * b, z = s.w * a;
  if (off) { const nz = spow(a, n - 1) / s.w, ny = spow(b, n - 1) / s.hh, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
  return [x, y, z];
}
/* Ebene Cockpitscheiben: 02-fuselage setzt FLAT; dort wird die Haut auf die Scheibenebenen abgeflacht (var: vor dem Setzen ohne TDZ lesbar) */
var FLAT = null;
function fpt(x, t, off) {
  if (!FLAT || x < FLAT.x0 || x > FLAT.x1) return fpt0(x, t, off);
  const b = fpt0(x, t, 0), r = FLAT.f(b);
  if (!r) return off ? fpt0(x, t, off) : b;
  if (!off) return r.p;
  const o = fpt0(x, t, off), m = [0, 0, 0];
  for (let i = 0; i < 3; i++) m[i] = lerp((o[i] - b[i]) / off, r.n[i], r.w);
  const l = Math.hypot(m[0], m[1], m[2]) || 1;
  return [r.p[0] + m[0] / l * off, r.p[1] + m[1] / l * off, r.p[2] + m[2] / l * off];
}
/* halfW mit abgeflachter Haut an den Cockpitscheiben (für Einbauten innen) */
function halfWF(x, y, inset) {
  const w = halfW(x, y, 0);
  if (!FLAT || x < FLAT.x0 || x > FLAT.x1 || w <= 0) return Math.max(0, w - (inset || 0));
  let t = tOf(x, y, 1), p = fpt(x, t, 0);
  for (let k = 0; k < 4; k++) { const q = fpt(x, t + 1e-3, 0), dy = (q[1] - p[1]) / 1e-3; if (Math.abs(dy) < 1e-6) break; t += (y - p[1]) / dy; p = fpt(x, t, 0); }
  return Math.max(0, Math.min(w, p[2]) - (inset || 0));
}
/* Flächennormale der Rumpfhaut aus der Formel: keine sichtbaren Kanten an den Stössen getrennter Netze */
function fnrm(x, t) {
  const e = 2e-3, a = fpt(x, t + e), b = fpt(x, t - e), c = fpt(Math.min(LEN, x + e), t), d = fpt(Math.max(1e-4, x - e), t);
  const ux = c[0] - d[0], uy = c[1] - d[1], uz = c[2] - d[2], vy = a[1] - b[1], vz = a[2] - b[2];
  const nx = uy * vz - uz * vy, ny = -ux * vz, nz = ux * vy, l = Math.hypot(nx, ny, nz) || 1;
  return [nx / l, ny / l, nz / l];
}
const fv3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
function halfW(x, y, inset) { const s = sec(x), q = (y - s.yc) / s.hh, n = q >= 0 ? s.nu : s.nl, aq = Math.abs(q); return aq >= 1 ? 0 : Math.max(0, s.w * Math.pow(1 - Math.pow(aq, n), 1 / n) - (inset || 0)); }
function yOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, q = Math.min(1, Math.abs(z) / s.w), h = s.hh * Math.pow(1 - Math.pow(q, n), 1 / n); return up ? s.yc + h : s.yc - h; }
function tOf(x, y, side) { const s = sec(x), q = clamp((y - s.yc) / s.hh, -1, 1), n = q >= 0 ? s.nu : s.nl, a = Math.asin(spow(q, n / 2)); return side > 0 ? a : PI - a; }
function tOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, a = Math.acos(spow(clamp(z / s.w, -1, 1), n / 2)); return up ? a : (-a < -PI / 2 ? TAU - a : -a); }
function tOfP(x, y, z) { const s = sec(x), a = (y - s.yc) / s.hh, b = z / s.w, n = a >= 0 ? s.nu : s.nl; let t = Math.atan2(spow(a, n / 2), spow(b, n / 2)); if (t < -PI / 2) t += TAU; return t; }
const NT = LOW ? 112 : 160;
const TS = range(-PI / 2, 3 * PI / 2, NT);
const TS2 = TS.flatMap((t, i) => i ? [(TS[i - 1] + t) / 2, t] : [t]);   // doppelt so fein (Nase mit ebenen Scheiben)
const FLOOR = -0.56;                      // Oberkante Kabinenboden (Hauptdeck); Türschwellen 4,9 bis 5,4 m über Grund
const CFLOOR = -2.46;                     // Frachtraumboden (Schwelle der Frachttüren rund 3,0 bis 3,4 m über Grund)
const XN = 9.6;                           // Stoss zwischen Bugsektion (eigene, feinere Textur) und Rumpf
const skinUV = (xx, t) => [(xx - XN) / (LEN - XN), (t + PI / 2) / TAU];
const noseUV = (xx, t) => [xx / XN, (t + PI / 2) / TAU];
const GEARX = { nose: 5.89, main: 38.22 };   // Bugrad 5,89 m hinter der Nase, Radstand 32,33 m
/* ====================== UMGEBUNG: STANDPLATZ AM FLUGHAFEN ZÜRICH ======================
   Klarer Tag. Aussenstandplatz auf dem Vorfeld: Betonplatten, gelbe Rollführungslinie mit Haltemarke, rote Geräte-Sperrlinie,
   Servicestrasse. Dahinter ein Dock, der Tower, Hangars, bewaldete Hügel und am Horizont die Alpen im Dunst.
   Die Umgebung bleibt gedämpft und ruhig, damit das Flugzeug im Vordergrund steht. */
const ENV = { g: new T.Group(), gse: new T.Group(), gpu: new T.Group() };
scene.add(ENV.g); ENV.g.add(ENV.gse, ENV.gpu);
ENV.g.rotation.z = -GPITCH;                // das Flugzeug steht leicht kopflastig: das Vorfeld ist im Flugzeugsystem um 0,55° geneigt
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
const sun = new T.DirectionalLight(0xfff1df, 1.3); sun.position.set(38 - 30 * 1.9, 62 * 1.6, 34 * 1.9); sun.target.position.set(38, -3, 0); scene.add(sun, sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(LOW ? 2048 : 4096, LOW ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -52, right: 52, top: 46, bottom: -46, near: 40, far: 240 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.045; sun.shadow.radius = 2.0;
const rim = new T.DirectionalLight(0xbcd4f0, 0.35); rim.position.set(70, 18, -55); scene.add(rim);

/* ---------- Boden: Gras, Rollwege, Vorfeld aus Betonplatten ---------- */
const APRON = { x0: -90, x1: 200, z0: -170, z1: 170 };
(function () {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* Gras und Rollwege als grosse, grobe Textur */
  const N = 1024, S = 3400, cg = document.createElement('canvas'); cg.width = cg.height = N; const q = cg.getContext('2d');
  q.fillStyle = '#5f6d4e'; q.fillRect(0, 0, N, N);
  for (let i = 0; i < 26000; i++) { const g = rnd(); q.fillStyle = g < 0.5 ? 'rgba(84,98,64,.18)' : 'rgba(140,150,110,.12)'; q.fillRect(rnd() * N, rnd() * N, 2 + rnd() * 4, 2 + rnd() * 4); }
  const W2P = (x, z) => [(x + S / 2) / S * N, (z + S / 2) / S * N];
  const rect = (x0, x1, z0, z1, col) => { const a = W2P(x0, z0), b = W2P(x1, z1); q.fillStyle = col; q.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); };
  rect(APRON.x0 - 30, APRON.x1 + 20, APRON.z0 - 120, APRON.z1 + 160, '#73777b');      // weitere Vorfeldflächen
  rect(160, 205, -1200, 1200, '#7d8186');                                               // Rollweg hinter dem Stand
  rect(420, 480, -1200, 1200, '#6f7378');                                               // Piste in der Ferne
  rect(-300, -100, -1200, 1200, '#7f8387');                                             // Vorfeld vor dem Dock
  const tg = new T.CanvasTexture(cg); tg.encoding = T.sRGBEncoding; tg.anisotropy = MAXANI;
  const gnd = new T.Mesh(new T.PlaneGeometry(S, S), new T.MeshStandardMaterial({ map: tg, roughness: 0.96, metalness: 0 }));
  gnd.rotation.x = -PI / 2; gnd.position.set(0, GY - 0.03, 0); gnd.receiveShadow = true; ENV.g.add(gnd);

  /* Betonplatten 5 m x 5 m mit Fugen, leicht fleckig; eine Kachel = 20 m */
  const M = 1024, cc = document.createElement('canvas'); cc.width = cc.height = M; const x = cc.getContext('2d');
  x.fillStyle = '#74787d'; x.fillRect(0, 0, M, M);
  for (let i = 0; i < 16; i++) { const px = (i % 4) * M / 4, pz = Math.floor(i / 4) * M / 4, g = 112 + rnd() * 18 | 0; x.fillStyle = 'rgba(' + g + ',' + (g + 3) + ',' + (g + 6) + ',.55)'; x.fillRect(px, pz, M / 4, M / 4); }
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
  [[38, 0, 86, 17], [38, 0, 26, 74]].forEach(r => { const m = new T.Mesh(new T.PlaneGeometry(r[2], r[3]), mS); m.rotation.x = -PI / 2; m.position.set(r[0], GY + 0.002, r[1]); m.renderOrder = -5; ENV.g.add(m); ENV.contact.push(m); });
})();

/* ---------- Standmarkierung (eine transparente Textur über dem Beton) ----------
   Gelb: Rollführungslinie mit Bogen vom Rollweg, Haltemarke am Bugrad mit Typ, Standnummer. Rot: Geräte-Sperrlinie.
   Weiss: Servicestrasse vor der Nase und Abstellflächen für Bodengeräte. */
const STAND = { name: 'E27', x0: -40, x1: 260, z0: -70, z1: 70, stopX: GEARX.nose };
(function () {
  const K = LOW ? 10 : 16, W = (STAND.x1 - STAND.x0) * K, H = (STAND.z1 - STAND.z0) * K;
  const cvs = document.createElement('canvas'); cvs.width = W; cvs.height = H; const q = cvs.getContext('2d');
  const P = (x, z) => [(x - STAND.x0) * K, (STAND.z1 - z) * K];
  const YEL = '#e7b21a', RED = '#c8322c', WHT = '#eceeef';
  const poly = (pts, col, w, dash) => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.strokeStyle = col; q.lineWidth = w * K; q.setLineDash(dash ? dash.map(v => v * K) : []); q.stroke(); q.setLineDash([]); };
  q.lineCap = 'butt'; q.lineJoin = 'round';
  /* Rollführungslinie: vom Rollweg (x = 182) im Bogen auf die Mittellinie, gerade bis zur Haltemarke */
  const lead = [[STAND.stopX, 0]]; for (let a = 0; a <= 40; a++) { const t = a / 40 * PI / 2; lead.push([182 + 50 * Math.sin(t), -50 + 50 * Math.cos(t)]); }
  poly(lead, 'rgba(25,26,28,.30)', 0.40); poly(lead, YEL, 0.18);
  poly([[232, -70], [232, 70]], 'rgba(25,26,28,.30)', 0.40); poly([[232, -70], [232, 70]], YEL, 0.18);     // Mittellinie des Rollwegs, dunkel eingefasst
  /* Haltemarke quer zur Linie, mit Typenbezeichnung für den Piloten lesbar (Blick nach vorn = -x) */
  poly([[STAND.stopX, -1.6], [STAND.stopX, 1.6]], YEL, 0.25);
  const txt = (s, x, z, size, col, rot, bg) => {
    const r = P(x, z); q.save(); q.translate(r[0], r[1]); q.rotate(rot); q.font = '700 ' + size * K + 'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
    q.textAlign = 'center'; q.textBaseline = 'middle';
    if (bg) { const w = q.measureText(s).width + size * K * 0.5; q.fillStyle = bg; q.fillRect(-w / 2, -size * K * 0.62, w, size * K * 1.24); }
    q.fillStyle = col; q.fillText(s, 0, 0); q.restore();
  };
  txt('B777-9', STAND.stopX - 1.3, -3.2, 0.9, YEL, -PI / 2);
  txt(STAND.name, 100, 0, 5.0, YEL, -PI / 2, '#22262a');                       // Standnummer auf der Führungslinie, vom Cockpit lesbar
  /* Geräte-Sperrlinie (rot) um die Flugzeugfläche, Servicestrasse vor der Nase */
  poly([[-5, -40], [84, -40], [84, 40], [-5, 40], [-5, -40]], RED, 0.15);
  poly([[-9, -60], [-9, 60]], WHT, 0.15); poly([[-19, -60], [-19, 60]], WHT, 0.15); poly([[-14, -60], [-14, 60]], WHT, 0.12, [3, 3]);
  /* Abstellflächen für Bodengeräte, weiss umrandet mit Schrägschraffur */
  [[10, 28, 44, 54], [28, 46, 44, 54], [10, 28, -54, -44]].forEach(b => {
    poly([[b[0], b[2]], [b[1], b[2]], [b[1], b[3]], [b[0], b[3]], [b[0], b[2]]], WHT, 0.12);
  });
  txt('GSE', 19, 49, 1.6, WHT, 0); txt('GSE', 37, 49, 1.6, WHT, 0); txt('GSE', 19, -49, 1.6, WHT, PI);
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
  [[53.5, 37.2], [53.5, -37.2], [22.6, 9.9], [22.6, -9.9], [79.5, 0], [-1.6, 0]].forEach(p => {
    cones.push(cyl(0.035, 0.17, 0.72, 'y', p[0], GY + 0.40, p[1], 16)); bands.push(cyl(0.085, 0.115, 0.12, 'y', p[0], GY + 0.47, p[1], 16, true));
    bases.push(box(0.42, 0.04, 0.42, p[0], GY + 0.02, p[1]));
  });
  ENV.gse.add(new T.Mesh(merge(cones), mCone), new T.Mesh(merge(bands), mBand), new T.Mesh(merge(bases), mBase));
  /* Radkeile vor und hinter den Rädern (gelb) */
  const ch = [], mCh = new T.MeshStandardMaterial({ color: lin(0xd9a81c), roughness: 0.7 });
  [[GEARX.nose, 0.75]].forEach(p => { [-0.72, 0.72].forEach(dx => ch.push(box(0.22, 0.16, 1.2, p[0] + dx - 0.05, GY + 0.08, 0))); });
  [5.41, -5.41].forEach(z => [-2.27, 2.27].forEach(dx => ch.push(box(0.3, 0.22, 1.9, GEARX.main + dx - 0.05, GY + 0.11, z))));
  ENV.gse.add(new T.Mesh(merge(ch), mCh));
  ENV.gse.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  /* Bodenstromgerät rechts vor dem Bug mit Kabel zur Steckdose unter dem Bug (nur bei Bodenstrom) */
  const mG = new T.MeshStandardMaterial({ color: lin(0xd8dcdf), roughness: 0.55 }), mD = new T.MeshStandardMaterial({ color: lin(0x2a2e33), roughness: 0.7 });
  ENV.gpu.add(new T.Mesh(merge([rbox(2.6, 1.3, 1.4, 0.08, 1.2, GY + 0.95, -4.6), box(2.5, 0.12, 1.3, 1.2, GY + 0.26, -4.6)]), mG));
  ENV.gpu.add(new T.Mesh(merge([cyl(0.3, 0.3, 0.18, 'z', 0.3, GY + 0.3, -3.92, 12), cyl(0.3, 0.3, 0.18, 'z', 2.1, GY + 0.3, -3.92, 12), cyl(0.3, 0.3, 0.18, 'z', 0.3, GY + 0.3, -5.28, 12), cyl(0.3, 0.3, 0.18, 'z', 2.1, GY + 0.3, -5.28, 12)]), mD));
  const cab = new T.CatmullRomCurve3([V(1.4, GY + 1.0, -3.88), V(2.4, GY + 0.06, -3.2), V(3.6, GY + 0.06, -1.4), V(3.9, -2.7, -0.9)]);
  ENV.gpu.add(new T.Mesh(new T.TubeGeometry(cab, 40, 0.035, 6, false), mD));
  ENV.gpu.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  ENV.gpu.visible = false;
})();

/* ---------- Wolkendecke tief unter dem Flugzeug (nur im Flug) ---------- */
const CLOUDS = (function () {
  let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const N = LOW ? 512 : 1024, c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d');
  q.fillStyle = '#a9bccd'; q.fillRect(0, 0, N, N);
  /* weiche Ballen, über die Kanten gespiegelt, damit sich die Textur nahtlos wiederholt */
  const puff = (x, y, r, a, col) => {
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const cx = x + dx * N, cy = y + dy * N; if (cx + r < 0 || cx - r > N || cy + r < 0 || cy - r > N) continue;
      const g = q.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(0.55, 'rgba(' + col + ',' + a * 0.55 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
      q.fillStyle = g; q.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    }
  };
  for (let i = 0; i < 70; i++) puff(rnd() * N, rnd() * N, N * (0.02 + rnd() * 0.05), 0.22, '96,116,140');
  for (let i = 0; i < 300; i++) { const x = rnd() * N, y = rnd() * N, r = N * (0.025 + rnd() * 0.07); puff(x + r * 0.18, y + r * 0.22, r, 0.18, '110,128,150'); puff(x, y, r, 0.5 + rnd() * 0.35, '255,255,255'); }
  const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(9, 9); tex.anisotropy = MAXANI;
  const m = new T.Mesh(new T.PlaneGeometry(4600, 4600), new T.MeshBasicMaterial({ map: tex, depthWrite: false }));
  m.rotation.x = -PI / 2; m.position.set(38, -330, 0); m.renderOrder = -8; m.frustumCulled = false; m.visible = false; scene.add(m);
  return { m, tex };
})();
/* Boden oder Flug: Flughafen und Bodengeräte aus, Wolkendecke ein, Dunst weiter weg */
function setAir(on) {
  ENV.g.visible = !on; CLOUDS.m.visible = !!on;
  scene.fog.near = on ? 320 : 160; scene.fog.far = on ? 2300 : 2600;
}
/* ====================== RUMPF, RADOM, TÜREN, VERKLEIDUNG ====================== */
/* Lackierung ATPLReady «Horizont», von Dejan am 14.12.2026 für alle Flugzeuge gewählt (Vorlage: A321neo des Projekts): weisser Rumpf über
   nachtblauem Bauch, ein signalblaues Band wird nach hinten breiter und steigt vor der Seitenflosse über den Rumpfrücken; Heck, Leitwerk,
   Gondeln, Bauchverkleidung und Winglets nachtblau; Ring mit AR-Monogramm auf Leitwerk und Gondeln. */
const LIV = { navy: '#081446', sky: '#0868e2', night: '#0b1a47', tail: '#0b1a47', white: '#f6f7f8' }, NIGHT = 0x0b1a47;
/* Oberkante des dunklen Rumpfbodens in der Seitenansicht (x, y); hinter dem Flügel steigt sie mit der Pfeilung der Seitenflosse an */
const HZ = pchip([[2.0, -2.6], [4.0, -2.42], [7, -2.10], [11, -1.90], [17, -1.80], [26, -1.74], [36, -1.70], [44, -1.66], [50.2, -1.40], [54.8, -0.66], [58.0, 0.40], [60.15, 1.60], [62.0, 3.25], [63.25, 4.65], [76, 4.8]]);
const HZW = x => 0.13 + 0.70 * sstep(30, 58, x);                   // Höhe des hellblauen Bands darüber
/* Ring mit AR-Monogramm um (cx, cy), Ringradius R in Pixeln */
function livMono(q, cx, cy, R, col) {
  q.save(); q.strokeStyle = col; q.lineWidth = R * 0.06; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]); line([[-0.47, 0.34], [-0.15, 0.34]]);
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);
  q.restore();
}
const FUS = {};
const FONT_LIV = '"Montserrat", "Helvetica Neue", Helvetica, Arial, sans-serif';
/* Türen nach dem Boeing-Flughafenhandbuch (D6-86073, Bild 2-6): Mitte x ab Nase, Breite, Höhe. Vier Türpaare; ein fünftes Paar
   hinter dem Flügel (x 50,06 m) gibt es nur als Option für dichte Bestuhlung und ist hier nicht eingebaut. */
const DOORS = [{ n: 1, x: 6.76, w: 1.07, h: 1.88 }, { n: 2, x: 23.47, w: 1.07, h: 1.88 }, { n: 3, x: 42.72, w: 1.07, h: 1.88 }, { n: 4, x: 61.80, w: 1.07, h: 1.88 }];
DOORS.forEach(d => { d.y0 = FLOOR + 0.02; d.y1 = d.y0 + d.h; });
/* Frachttüren auf der rechten Seite: vorn 2,69 m, hinten 1,78 m, Bulk 0,91 m breit */
const CARGO = [{ x0: 10.465, x1: 13.155, y0: CFLOOR + 0.02, y1: CFLOOR + 1.72, nm: 'Forward cargo door' }, { x0: 52.63, x1: 54.41, y0: CFLOOR + 0.02, y1: CFLOOR + 1.72, nm: 'Aft cargo door' }, { x0: 58.145, x1: 59.055, y0: CFLOOR + 0.02, y1: CFLOOR + 1.16, nm: 'Bulk cargo door' }];
/* Kabinenfenster: Teilung 0,533 m (Spantabstand 21 Zoll), 0,28 × 0,43 m; Gruppen in der Boeing-Seitenansicht (Bild 2-2) ausgemessen.
   Jeweils [x des ersten Fensters, Anzahl]. Hinter dem Flügel sitzt in der Zeichnung die Options-Tür; ohne sie laufen die Fenster durch. */
const WIN = { y0: FLOOR + 0.89, y1: FLOOR + 1.32, w: 0.28 }, WINX = [];
[[8.166, 13], [15.63, 2], [17.23, 8], [22.04, 1], [24.75, 1], [25.81, 7], [30.09, 22], [44.18, 10], [49.52, 3], [51.38, 18]].forEach(g => { for (let i = 0; i < g[1]; i++) WINX.push(g[0] + i * 0.5332); });
/* Cockpitfenster der linken Seite, nach einem Boeing-Foto der N779XW eingemessen: Kamerapose aus Tür 1, Tür 2 und Bugrad (Restfehler 1,6 px),
   Glasecken aus dem Foto auf die Rumpfhaut zurückgerechnet. Die Boeing-Zeichnung zeichnet die Scheiben rund 0,12 m zu hoch.
   Frontscheibe (Nr. 1): Unter- und Oberkante waagrecht (0,50 / 0,955 m über der Rumpfmitte), Mittelpfosten 0,14 m.
   Seitenfenster Nr. 2 und Nr. 3: Oberkante bei 0,95 m, Unterkanten fallen zum Pfosten zwischen Nr. 2 und Nr. 3 ab (tiefster Punkt 0,32 m).
   Ecken als x mit Höhe y oder Abstand z von der Mitte; daraus wird ein Umriss mit gerundeten Ecken auf der Haut (x, Umfangswinkel t). */
const CW_DEF = [
  { n: 'Windshield', p: [{ x: 1.112, z: 0.07 }, { x: 1.77, y: 0.50 }, { x: 2.10, y: 0.955 }, { x: 1.575, z: 0.07 }] },
  { n: 'Side window 2', p: [{ x: 1.875, y: 0.49 }, { x: 2.40, y: 0.365 }, { x: 2.635, y: 0.95 }, { x: 2.20, y: 0.96 }] },
  { n: 'Side window 3', p: [{ x: 2.50, y: 0.32 }, { x: 3.02, y: 0.39 }, { x: 3.06, y: 0.94 }, { x: 2.72, y: 0.95 }] }
];
const s3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
/* Jede Scheibe ist eine ebene Platte: Ebene durch die Ecken (Newell-Normale), so weit nach innen gesetzt, dass alle Ecken auf oder unter
   der Haut liegen. FLAT drückt die Haut im Scheibenfeld und 4 cm darum ganz, bis 22 cm darum weich auf diese Ebene; so sind Kanten und
   Glas gerade, und Rahmen, Glas, Wischer und Blendschutz (alle über fpt gebaut) liegen von selbst in der Ebene. */
const CW_PL = (function () {
  const L = CW_DEF.map(def => {
    const P = def.p.map(p => { const t = p.z != null ? tOfZ(p.x, p.z, true) : tOf(p.x, p.y, 1), q = fpt0(p.x, t, 0); return V(q[0], q[1], q[2]); });
    const n = V(0, 0, 0), c = V(0, 0, 0);
    P.forEach((a, i) => { const b = P[(i + 1) % P.length]; n.x += (a.y - b.y) * (a.z + b.z); n.y += (a.z - b.z) * (a.x + b.x); n.z += (a.x - b.x) * (a.y + b.y); c.add(a); });
    n.normalize(); c.multiplyScalar(1 / P.length);
    if (n.y * (c.y - sec(c.x).yc) + n.z * c.z < 0) n.multiplyScalar(-1);
    const dmax = Math.max(...P.map(a => a.clone().sub(c).dot(n))); c.addScaledVector(n, dmax);
    return { n, c, P: P.map(a => a.clone().addScaledVector(n, -a.clone().sub(c).dot(n))) };
  });
  const mir = v => V(v.x, v.y, -v.z);
  return L.concat(L.map(w => ({ n: mir(w.n), c: mir(w.c), P: w.P.map(mir).reverse() })));
})();
CW_PL.forEach(w => {
  w.e1 = w.P[1].clone().sub(w.P[0]).normalize(); w.e2 = w.n.clone().cross(w.e1).normalize();
  const Q = w.P.map(p => [p.clone().sub(w.c).dot(w.e1), p.clone().sub(w.c).dot(w.e2)]);
  const ar = Q.reduce((s, a, i) => { const b = Q[(i + 1) % Q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), sg = ar > 0 ? 1 : -1;
  w.E = Q.map((a, i) => { const b = Q[(i + 1) % Q.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); const nx = sg * dy / l, ny = -sg * dx / l; return [nx, ny, nx * a[0] + ny * a[1]]; });
});
FLAT = {
  x0: 0.80, x1: 3.60, m0: 0.04, m1: 0.22,
  f(b) {
    let S = 0, dx = 0, dy = 0, dz = 0, nx = 0, ny = 0, nz = 0, wm = 0;
    for (const w of CW_PL) {
      const px = b[0] - w.c.x, py = b[1] - w.c.y, pz = b[2] - w.c.z, d = px * w.n.x + py * w.n.y + pz * w.n.z;
      if (d <= 0) continue;
      const u = px * w.e1.x + py * w.e1.y + pz * w.e1.z, v = px * w.e2.x + py * w.e2.y + pz * w.e2.z;
      let dist = -1e9; for (const E of w.E) dist = Math.max(dist, E[0] * u + E[1] * v - E[2]);
      const k = 1 - sstep(this.m0, this.m1, dist); if (k <= 0) continue;
      const s = d * k, a = s * s * s * s;
      S += a; dx += a * s * w.n.x; dy += a * s * w.n.y; dz += a * s * w.n.z; nx += a * w.n.x; ny += a * w.n.y; nz += a * w.n.z; wm = Math.max(wm, k);
    }
    if (!S) return null;
    const l = Math.hypot(nx, ny, nz) || 1;
    return { p: [b[0] - dx / S, b[1] - dy / S, b[2] - dz / S], n: [nx / l, ny / l, nz / l], w: wm };
  }
};
/* Punkt der (abgeflachten) Haut finden, der auf q liegt: Gauss-Newton in (x, t), Start mit dem Strahl aus der Rumpfmitte */
function skinXT(q) {
  let x = q.x, t = tOfP(q.x, q.y, q.z);
  for (let it = 0; it < 14; it++) {
    const f = fpt(x, t, 0), h = 1e-4, fx = fpt(x + h, t, 0), ft = fpt(x, t + h, 0);
    const r = [f[0] - q.x, f[1] - q.y, f[2] - q.z], J = [0, 1, 2].map(i => [(fx[i] - f[i]) / h, (ft[i] - f[i]) / h]);
    const a = J.reduce((s, j) => s + j[0] * j[0], 0), bb = J.reduce((s, j) => s + j[0] * j[1], 0), cc = J.reduce((s, j) => s + j[1] * j[1], 0);
    const g0 = J.reduce((s, j, i) => s + j[0] * r[i], 0), g1 = J.reduce((s, j, i) => s + j[1] * r[i], 0), det = a * cc - bb * bb || 1e-12;
    const ddx = -(cc * g0 - bb * g1) / det, ddt = -(a * g1 - bb * g0) / det; x += ddx; t += ddt;
    if (Math.abs(ddx) + Math.abs(ddt) < 1e-7) break;
  }
  return [x, t];
}
function outlineFlat(w, name, r) {
  const P = w.P, n = P.length, Q = [];
  for (let i = 0; i < n; i++) {
    const v = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n], ka = Math.min(0.45, r / v.distanceTo(a)), kb = Math.min(0.45, r / v.distanceTo(b));
    const pa = v.clone().lerp(a, ka), pb = v.clone().lerp(b, kb), pn = b.clone().lerp(v, Math.min(0.45, r / b.distanceTo(v)));
    for (let j = 0; j <= 6; j++) { const u = j / 6; Q.push(pa.clone().lerp(v, u).lerp(v.clone().lerp(pb, u), u)); }
    const m = Math.max(1, Math.round(pb.distanceTo(pn) / 0.05)); for (let j = 1; j < m; j++) Q.push(pb.clone().lerp(pn, j / m));
  }
  const out = Q.map(skinXT), c = out.reduce((m, p) => [m[0] + p[0] / out.length, m[1] + p[1] / out.length], [0, 0]);
  return { n: name, P: out, c, Q };
}
function outline(def, r) {
  const P = def.p.map(p => [p.x, p.z != null ? tOfZ(p.x, p.z, true) : tOf(p.x, p.y, 1)]), n = P.length, out = [];
  /* Kanten als gerade Strecken im Raum, auf die Haut gelegt: ebene Scheiben haben gerade Kanten, von aussen wie von innen */
  const d3 = (a, b) => s3(a[0], a[1]).distanceTo(s3(b[0], b[1])), mix = (a, b, k) => { const q = s3(a[0], a[1]).lerp(s3(b[0], b[1]), k); return [q.x, tOfP(q.x, q.y, q.z)]; };
  for (let i = 0; i < n; i++) {
    const v = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n], ka = Math.min(0.45, r / d3(v, a)), kb = Math.min(0.45, r / d3(v, b)), pa = mix(v, a, ka), pb = mix(v, b, kb);
    for (let j = 0; j <= 6; j++) { const u = j / 6, q0 = mix(pa, v, u), q1 = mix(v, pb, u); out.push(mix(q0, q1, u)); }
    const e0 = pb, e1 = mix(b, v, Math.min(0.45, r / d3(b, v))), m = Math.max(1, Math.round(d3(e0, e1) / 0.05));
    for (let j = 1; j < m; j++) out.push(mix(e0, e1, j / m));
  }
  const c = out.reduce((m, p) => [m[0] + p[0] / out.length, m[1] + p[1] / out.length], [0, 0]);
  return { n: def.n, P: out, c };
}
const CWIN = CW_DEF.map((d, i) => outlineFlat(CW_PL[i], d.n, 0.045));
const NLG_BAY = { x0: 3.05, x1: 6.35, hz: 0.60 }, MLG_BAY = { x0: GEARX.main - 2.4, x1: GEARX.main + 2.4 };

/* Hauttextur für einen Rumpfabschnitt xa..xb: Farbe und Ausschnitte (Alpha). Der Bug bekommt eine eigene, feinere Textur. */
function makeSkin(xa, xb, TW, TH) {
  const K = TW / (xb - xa) / 107;
  const mk = col => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const q = c.getContext('2d'); q.fillStyle = col; q.fillRect(0, 0, TW, TH); return q; };
  const C = mk(LIV.white), A = mk('#fff');
  const PX = x => (x - xa) / (xb - xa) * TW, PY = t => (1 - (t + PI / 2) / TAU) * TH;
  const inX = (x0, x1) => x1 > xa - 0.5 && x0 < xb + 0.5;
  const path = (q, pts) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.closePath(); };
  const xy = (x, y, side) => [PX(x), PY(tOf(x, y, side))];
  const fill = (q, pts, col) => { path(q, pts); q.fillStyle = col; q.fill(); };
  const stroke = (q, pts, col, w) => { path(q, pts); q.strokeStyle = col; q.lineWidth = w * K; q.lineJoin = 'round'; q.stroke(); };
  function rr(x0, x1, y0, y1, r, side) {
    const P = [], n = 6, arc = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + PI / 2 * i / n; P.push(xy(cx + r * Math.cos(a), cy + r * Math.sin(a), side)); } };
    arc(x1 - r, y1 - r, 0); arc(x0 + r, y1 - r, PI / 2); arc(x0 + r, y0 + r, PI); arc(x1 - r, y0 + r, 3 * PI / 2); return P;
  }
  /* Feld auf der Rumpfunterseite, symmetrisch zur Mitte: die Naht der Textur liegt am Kiel, darum zwei Hälften */
  const under = (x0, x1, hz) => [1, -1].map(sg => { const P = []; stepsBy(x0, x1, 0.1).forEach(x => P.push([PX(x), PY(tOfZ(x, hz * sg, false))])); stepsBy(x1, x0, 0.1).forEach(x => P.push([PX(x), sg > 0 ? TH + 4 : -4])); return P; });
  /* Bauch leicht abgedunkelt: gibt dem weissen Rumpf Tiefe */
  [[0, 0.2, 0], [1, 0.8, TH]].forEach(g => { const gr = C.createLinearGradient(0, g[2], 0, g[1] * TH); gr.addColorStop(0, 'rgba(150,160,172,.50)'); gr.addColorStop(0.55, 'rgba(170,180,190,.16)'); gr.addColorStop(1, 'rgba(190,198,206,0)'); C.fillStyle = gr; C.fillRect(0, Math.min(g[2], g[1] * TH), TW, 0.2 * TH); });
  /* Am Radom (eigenes Netz ohne Textur) beginnt die Abdunklung weich, sonst zeichnet sich der Stoss am Kinn ab */
  if (xa < 1) { const gr = C.createLinearGradient(0, 0, PX(4.8), 0); gr.addColorStop(0, LIV.white); gr.addColorStop(0.24, LIV.white); gr.addColorStop(1, 'rgba(246,247,248,0)'); C.fillStyle = gr; C.fillRect(0, 0, PX(4.8), TH); }
  /* Lackierung «Horizont»: Band und dunkler Bauch auf beiden Seiten; f0 = Unterkante (ohne: bis zum Kiel), f1 = Oberkante */
  const hzX = stepsBy(Math.max(2.0, xa - 0.3), Math.min(LEN, xb), 0.1);
  const hzFill = (f0, f1, col) => SIDES.forEach(side => {
    const P = hzX.map(x => xy(x, f1(x), side));
    hzX.slice().reverse().forEach(x => P.push(f0 ? xy(x, f0(x), side) : [PX(x), side > 0 ? TH + 4 : -4]));
    fill(C, P, col);
  });
  hzFill(x => HZ(x) - 0.08, x => HZ(x) + HZW(x), LIV.sky); hzFill(null, HZ, LIV.night);
  /* Blechstösse: Rumpfsektionen und Längsnähte */
  C.fillStyle = 'rgba(92,104,118,.30)';
  [XN, 19.2, 27.5, 45.6, 56.0, 64.2, 70.6].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  C.fillStyle = 'rgba(92,104,118,.20)';
  for (let x = 4.6; x < 70; x += 2.4) C.fillRect(PX(x) - K * 0.5, 0, K, TH);
  [0.20, 1.05, -0.42, -1.12].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(4.4), PY(q) - K * 0.7, PX(70) - PX(4.4), 1.4 * K)));
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2; if (!inX(x0, x1)) return;
      stroke(C, rr(x0 - 0.016, x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.13, side), '#6c7682', 3.2);
      /* schmales Türfenster, in der Boeing-Zeichnung 0,30 m hinter der Türmitte auf Höhe der Kabinenfenster */
      fill(C, rr(d.x + 0.30 - 0.10, d.x + 0.30 + 0.10, d.y0 + 0.89, d.y0 + 1.31, 0.08, side), '#9aa3ad'); fill(C, rr(d.x + 0.30 - 0.078, d.x + 0.30 + 0.078, d.y0 + 0.912, d.y0 + 1.288, 0.07, side), '#101820');
      fill(C, rr(x0 + 0.12, x0 + 0.40, d.y0 + 0.80, d.y0 + 0.90, 0.02, side), '#5b6670');
      stroke(C, rr(x0 + 0.06, x1 - 0.06, d.y0 + 0.02, d.y0 + 0.30, 0.03, side), 'rgba(92,104,118,.35)', 1.6);
      fill(A, rr(x0, x1, d.y0, d.y1, 0.12, side), '#000');
    });
    WINX.forEach(xx => {
      if (!inX(xx - 0.3, xx + 0.3)) return;
      fill(C, rr(xx - WIN.w / 2 - 0.03, xx + WIN.w / 2 + 0.03, WIN.y0 - 0.03, WIN.y1 + 0.03, 0.14, side), '#c3c9cf');
      fill(C, rr(xx - WIN.w / 2 - 0.012, xx + WIN.w / 2 + 0.012, WIN.y0 - 0.012, WIN.y1 + 0.012, 0.125, side), '#6f7a85');
      fill(A, rr(xx - WIN.w / 2, xx + WIN.w / 2, WIN.y0, WIN.y1, 0.115, side), '#000');
    });
    if (inX(1.1, 4)) CWIN.forEach(W => { const P = W.P.map(p => [PX(p[0]), PY(side > 0 ? p[1] : PI - p[1])]); stroke(C, P, '#2a3038', 4); fill(A, P, '#000'); });
    /* statische Druckabnehmer und Markierungen am Bug */
    if (inX(3, 6)) [[4.75, -0.95], [4.95, -0.95], [4.85, -1.2]].forEach(q => { const o = xy(q[0], q[1], side); C.fillStyle = '#9098a0'; C.beginPath(); C.arc(o[0], o[1], 3.2 * K, 0, TAU); C.fill(); });
  });
  /* APU-Auslass links am Heckkonus */
  if (inX(72, LEN)) { const E = range(0, TAU, 24).map(a => xy(73.75 + 0.50 * Math.cos(a), 1.12 + 0.21 * Math.sin(a), 1)); fill(C, E, '#aeb5bc'); fill(C, range(0, TAU, 24).map(a => xy(73.75 + 0.44 * Math.cos(a), 1.12 + 0.165 * Math.sin(a), 1)), '#1d2126'); }
  CARGO.forEach(d => { if (!inX(d.x0, d.x1)) return; stroke(C, rr(d.x0 - 0.016, d.x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.09, -1), '#6c7682', 3.2); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.08, -1), '#000'); });
  if (inX(NLG_BAY.x0, NLG_BAY.x1)) under(NLG_BAY.x0, NLG_BAY.x1, NLG_BAY.hz).forEach(P => fill(A, P, '#000'));
  [[13.5, 15.0], [20.0, 21.2], [62.5, 63.6]].forEach(q => { if (inX(q[0], q[1])) under(q[0], q[1], 0.5).forEach(P => stroke(C, P, 'rgba(92,104,118,.6)', 2.2)); });
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas); aTex.anisotropy = Math.min(8, MAXANI);
  return { tex, aTex };
}
const SKIN_N = makeSkin(0, XN, LOW ? 1024 : 2048, LOW ? 2048 : 4096), SKIN = makeSkin(XN, LEN, LOW ? 4096 : 8192, LOW ? 1024 : 2048);

/* Schriftzug eben in (x, y) gezeichnet und über die Höhe y auf die Haut gelegt; kleinere Zeile „777-9“ hinter Tür 5 */
function decal(lines, x0, yB, capH) {
  const k = LOW ? 110 : 200, q0 = document.createElement('canvas').getContext('2d');
  const W = lines.map(l => { q0.font = l[2] + ' ' + capH / 0.70 * k + 'px ' + FONT_LIV; return q0.measureText(l[0]).width; });
  const gap = 0.03 * capH / 0.7 * k, pad = 0.05 * k, yT = yB + capH * 1.12, yL = yB - capH * 0.40;
  const cvs = document.createElement('canvas'); cvs.width = Math.ceil(W.reduce((a, b) => a + b, 0) + gap * (W.length - 1) + 2 * pad); cvs.height = Math.ceil((yT - yL) * k);
  const q = cvs.getContext('2d'), by = (yT - yB) * k; let x = pad;
  lines.forEach((l, i) => { q.font = l[2] + ' ' + capH / 0.70 * k + 'px ' + FONT_LIV; q.fillStyle = l[1]; q.fillText(l[0], x, by); x += W[i] + gap; });
  const tex = new T.CanvasTexture(cvs); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  return { tex, x0, x1: x0 + cvs.width / k, yT, yL };
}
const TITLE = decal([['ATPL', LIV.navy, '700'], ['Ready', LIV.sky, '600']], 9.4, FLOOR + 1.66, 1.05);
const TYPE = decal([['777-9', LIV.navy, '700']], 52.3, FLOOR + 1.62, 0.46);

let c;
c = comp({
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [20, 3.2, 1.0],
  text: 'The 777-9 fuselage is a classic semi-monocoque of aluminium-lithium and aluminium alloys: skin, frames and stringers. Compared with the 777-300ER it is stretched by about 2.9 m; with an overall length of 76.73 m the 777-9 is the longest airliner. The cabin wall is built thinner, leaving about 10 cm more width inside than in the 777, and the windows are larger and sit higher.',
  facts: [['Overall length', '76.73 m (fuselage alone 75.21 m)'], ['Fuselage diameter', '6.20 m (circular)'], ['Cabin width', 'approx. 5.94 m (777: 5.84 m)'], ['Cabin altitude', '6,000 ft in cruise'], ['Windows', 'larger and higher than on the 777'], ['Material', 'Aluminium and Al-Li; tail and wing CFRP']],
  parts: ['Outer skin', 'Cabin windows', 'Cockpit windows', 'Tail cone', 'Inside']
});
(function () {
  const mI = c.m(0xdcd8cf, { metal: 0, rough: 0.85, side: T.BackSide, glow: 0xdcd8cf, gi: 0.22 }); mI.userData.noHi = true;
  const skinMat = (S, alpha) => { const m = c.m(0xffffff, paint({ map: S.tex })); if (alpha) { m.alphaMap = S.aTex; m.alphaTest = 0.5; } return m; };
  const mN = skinMat(SKIN_N, true), mM = skinMat(SKIN, true), mIN = mI.clone(), mIM = mI.clone(); c.mats.push(mIN, mIM);
  mIN.alphaMap = SKIN_N.aTex; mIM.alphaMap = SKIN.aTex; mIN.alphaTest = mIM.alphaTest = 0.5;
  const gN = gridGeo(uniq(stepsBy(1.10, 3.8, 0.025).concat(stepsBy(3.8, 4.2, 0.05), stepsBy(4.2, XN, 0.2))), TS2, (xx, t) => fpt(xx, t), { uv: noseUV, nrm: fnrm });
  const gM = gridGeo(uniq(stepsBy(XN, 56.8, 0.8).concat(stepsBy(56.8, LEN, 0.3))), TS, (xx, t) => fpt(xx, t), { uv: skinUV, nrm: fnrm });
  c.add(gN, mN, null, 'Outer skin, nose section'); c.add(gN, mIN, null, 'Inside of the skin', { cast: false, recv: false });
  c.add(gM, mM, null, 'Outer skin'); c.add(gM, mIM, null, 'Inside of the skin', { cast: false, recv: false });
  /* Heckschneide: der Konus endet in einer senkrechten Kante */
  c.add(gridGeo([0, 1], TS, (k, t) => { const p = fpt(LEN, t); return k ? [LEN + 0.05, p[1], 0] : p; }), c.m(NIGHT, paint({ side: T.DoubleSide })), null, 'Tail cone');
  [TITLE, TYPE].forEach((D, k) => {
    const xs = stepsBy(D.x0, D.x1, 0.1), xm = (D.x0 + D.x1) / 2, m = c.m(0xffffff, { map: D.tex, metal: 0, rough: 0.6, side: T.FrontSide, env: 0.3 });
    m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4;
    SIDES.forEach(side => {
      const ts = range(tOf(xm, D.yL, side), tOf(xm, D.yT, side), 24);
      c.add(gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.006), { flip: side < 0, uv: (xx, t) => { const u = (xx - D.x0) / (D.x1 - D.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - D.yL) / (D.yT - D.yL)]; } }), m, null, k ? 'Type designation 777-9' : 'ATPLReady lettering', { cast: false });
    });
  });
  /* Scheiben: aussen dunkel spiegelnd, innen fast klar. Kabinenfenster als kleine Felder hinter den Ausschnitten */
  const mG1 = c.m(0x0b131c, { metal: 0.85, rough: 0.05, op: 0.86, side: T.FrontSide }), mG2 = c.m(0xa9c6da, { metal: 0, rough: 0.1, op: 0.10, side: T.BackSide });
  mG1.envMapIntensity = 1.5; FUS.glass = [mG1, mG2];
  const G = [];
  SIDES.forEach(side => WINX.forEach(xx => {
    const ts = range(tOf(xx, WIN.y0 - 0.03, side), tOf(xx, WIN.y1 + 0.03, side), 2);
    G.push(gridGeo([xx - WIN.w / 2 - 0.03, xx, xx + WIN.w / 2 + 0.03], ts, (x, t) => fpt(x, t, -0.03), { flip: side < 0 }));
  }));
  /* Cockpitscheiben und Rahmen als eigene Geometrie über dem Ausschnitt */
  const FR = [], GC = [];
  SIDES.forEach(side => CWIN.forEach(W => {
    const n = W.P.length, idx = range(0, n, n).map(i => i % n), T2 = t => side > 0 ? t : PI - t;
    const at = (i, k, off) => { const p = W.P[i], x = lerp(W.c[0], p[0], k), t = lerp(W.c[1], p[1], k); return fpt(x, T2(t), off); };
    const kk = i => 0.021 / (s3(W.P[i][0], W.P[i][1]).distanceTo(s3(W.c[0], W.c[1])) || 1);
    FR.push(gridGeo(idx, [0, 1, 2, 3], (i, j) => { const k = kk(i); return at(i, [1 + k * 0.9, 1 + k * 0.5, 1 - k * 0.5, 1 - k * 1.1][j], [0.001, 0.012, 0.012, -0.02][j]); }, { flip: side > 0 }));
    GC.push(gridGeo(idx, [0, 0.3, 0.6, 0.85, 1.02], (i, k) => at(i, Math.max(k, 0.001), -0.02), { flip: side > 0 }));
  }));
  const gCab = merge(G), gCk = merge(GC);
  c.add(gCab, mG1, null, 'Cabin windows', { cast: false, recv: false }); c.add(gCab, mG2, null, 'Cabin windows', { cast: false, recv: false });
  c.add(gCk, mG1, null, 'Cockpit windows', { cast: false, recv: false }); c.add(gCk, mG2, null, 'Cockpit windows', { cast: false, recv: false });
  c.add(merge(FR), c.m(0x23282e, { metal: 0.3, rough: 0.5, side: T.DoubleSide }), null, 'Cockpit window frames', { cast: false });
  /* Mittelpfosten und Scheibenwischer */
  const wip = [];
  SIDES.forEach(side => { const P = [1.15, 1.29, 1.42, 1.54].map(x => s3(x, tOfZ(x, 0.17 * side, true), 0.028)); wip.push(rod(P[0], P[1], 0.011, 6), rod(P[1], P[3], 0.007, 5), rod(P[1].clone().add(V(0, 0, 0.012 * side)), P[3].clone().add(V(0, 0, 0.012 * side)), 0.009, 5), sph(0.025, P[0].x, P[0].y, P[0].z)); });
  c.add(merge(wip), c.m(0x1b1f24, { metal: 0.4, rough: 0.5 }), null, 'Windshield wipers', { cast: false });
  /* Heck: Auslass der APU */
})();

c = comp({
  id: 'radom', name: 'Radome', short: 'Radome', cat: 'Avionics and lights', ata: '53', color: 0xd9dde2, cast: true, anchor: [0.5, 0.1, 0.7],
  text: 'The composite nose cap is transparent to radar waves. Behind it the weather radar antenna turns; below it sits the glide slope receiver. The radome swings up for maintenance.',
  facts: [['Material', 'Glass-fibre sandwich'], ['Behind it', 'Weather radar with windshear warning, glide slope antennas']],
  parts: ['Radome', 'Weather radar antenna']
});
(function () {
  const xs = uniq([1e-6, 0.0003, 0.001, 0.003, 0.006, 0.01, 0.02, 0.035, 0.06, 0.08].concat(stepsBy(0.1, 1.10, 0.04), stepsBy(0.78, 1.10, 0.02)));   // endet genau am ersten Ring der Bugsektion
  c.add(gridGeo(xs, TS2, (xx, t) => fpt(xx, t), { nrm: fnrm }), c.m(0xf6f7f8, paint()), null, 'Radome');
})();
const RADAR = new T.Group(); RADAR.position.set(0.74, -0.57, 0); byId.radom.g.add(RADAR);
RADAR.add(new T.Mesh(merge([cyl(0.36, 0.36, 0.05, 'x', 0, 0, 0, 30), cyl(0.05, 0.05, 0.30, 'x', 0.18, 0, 0, 10)]), byId.radom.m(0x7f8a95, { metal: 0.6, rough: 0.4 })));

c = comp({
  id: 'tueren', name: 'Doors', short: 'Doors', cat: 'Cabin and cargo', ata: '52', color: 0xe2e6ea, cast: true, anchor: [23.47, 0.6, 3.25],
  text: 'The 777-9 has four large doors per side (1.07 × 1.88 m), one fewer than the 777-300ER; a fifth, smaller pair behind the wing is only an option for very dense seating. The doors are plug doors: cabin pressure presses them into the frame. To open, they lift, swing outwards and slide forward along the fuselage. Low on the right are the cargo doors for the forward, aft and bulk cargo holds.',
  facts: [['Doors', '1.07 × 1.88 m, 4 per side'], ['Door sill', '4.8 to 5.5 m above ground'], ['Option', '5th door pair 0.86 × 1.83 m'], ['Forward cargo door', '2.69 × 1.70 m'], ['Aft cargo door', '1.78 × 1.70 m (large: 2.69 m)'], ['Escape slides', 'in every door, dual lane']],
  parts: ['Cabin doors 1–4', 'Cargo doors', 'Escape slide packs']
});
const ANIM = { doors: [], cargo: [], slats: [], kru: [], flaps: [], flaperon: [], ail: [], spoil: [], elev: [], ths: [], rud: [] };
(function () {
  const mIn = c.m(0xd2ccc0, { rough: 0.7, side: T.BackSide }); FUS.doorMat = [SKIN_N, SKIN].map(S => c.m(0xffffff, paint({ map: S.tex })));
  SIDES.forEach(side => DOORS.forEach(d => {
    const g = new T.Group(); c.g.add(g);
    /* Der Ausschnitt in der Haut liegt zwischen zwei Höhen; im verjüngten Heck gehört dazu an jeder Stelle ein anderer Umfangswinkel */
    const xs = range(d.x - d.w / 2, d.x + d.w / 2, 6), tt = (xx, v) => lerp(tOf(xx, d.y0, side), tOf(xx, d.y1, side), v), UV = d.x < XN ? noseUV : skinUV;
    const geo = gridGeo(xs, range(0, 1, 14), (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: side < 0, uv: (xx, v) => UV(xx, tt(xx, v)) });
    c.add(geo, FUS.doorMat[d.x < XN ? 0 : 1], g, 'Door ' + d.n + (side > 0 ? ' links' : ' rechts')); c.add(geo, mIn, g, 'Door ' + d.n);
    ANIM.doors.push({ g, w: d.w, side });
  }));
  const mC = FUS.doorMat[1];   // Frachttüren tragen die Hauttextur: Band und dunkler Bauch laufen über sie hinweg
  CARGO.forEach(d => {
    const tTop = tOf((d.x0 + d.x1) / 2, d.y1, -1), A = fv3(d.x0, tTop, 0.01), B = fv3(d.x1, tTop, 0.01);
    const p = pivot(c.g, B, A); const vs = range(0, 1, 10), tt = (xx, v) => lerp(tOf(xx, d.y0, -1), tOf(xx, d.y1, -1), v);
    c.add(gridGeo(range(d.x0, d.x1, 6), vs, (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: true, uv: (xx, v) => skinUV(xx, tt(xx, v)) }), mC, p.inner, d.nm);
    c.add(gridGeo(range(d.x0, d.x1, 6), vs, (xx, v) => fpt(xx, tt(xx, v), 0.004), { flip: true }), mIn, p.inner, d.nm);
    ANIM.cargo.push(p);
  });
})();

c = comp({
  id: 'verkleidung', name: 'Wing-to-body fairing', short: 'Fairing', cat: 'Structure', ata: '53', color: 0xdfe3e7, cast: true, recv: true, clip: true, anchor: [34, -3.2, 2.6],
  text: 'The large belly fairing smooths the junction between wing and fuselage. Below it lie the centre wing box, the gear bays, the air conditioning packs and many lines. It is made of light composite panels and carries no loads.',
  facts: [['Length', 'approx. 22 m'], ['Material', 'Composite sandwich'], ['Below it', 'Centre wing box, main gear bay, packs']],
  parts: ['Belly fairing', 'Access panels']
});
(function () {
  /* Umriss aus der Boeing-Seitenansicht: Bauch bis 0,25 m unter dem Rumpf, hinten läuft die Verkleidung in eine Spitze aus */
  const yb = pchip([[23.9, -3.0], [26.1, -3.16], [28.9, -3.29], [32.2, -3.34], [41.8, -3.34], [44.3, -3.15], [45.8, -2.85], [46.8, -2.5]]);
  const yt = pchip([[23.9, -1.15], [40.3, -1.15], [42.8, -1.45], [44.8, -1.9], [46.8, -2.32]]);
  const wd = pchip([[23.9, 2.3], [26.1, 2.8], [28.9, 3.26], [32.2, 3.42], [41.8, 3.42], [44.3, 3.2], [45.8, 2.75], [46.8, 2.12]]);
  const secs = stepsBy(23.9, 46.8, 0.35).map(x => ({ x, y0: yb(x), y1: yt(x), w: wd(x) }));
  const g = loft(secs, 2.4, 48);
  c.add(g, c.m(NIGHT, paint()), null, 'Belly fairing');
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

/* ---------- Flügel der 777-9 (Station s = Abstand von der Rumpfmitte, linke Seite) ----------
   Grundriss aus der Boeing-Draufsicht 1:500 abgegriffen: Spannweite 71,75 m (gefaltet 64,85 m), Vorderkante 32,7° gepfeilt mit Übergangsbogen
   an der Wurzel (x 26,24 m), Hinterkante innen fast gerade bis zum Knick bei s = 12,4 m, Spitze nach hinten ausgezogen (raked) bis x 51,4 m.
   Höhe über der Spannweite aus der Vorderansicht (Flügel am Boden, durchhängend). Bei s = 32,43 liegt das Gelenk der klappbaren Spitze:
   am Boden steht sie hoch (Spannweite 64,85 m, ICAO-Code E), vor dem Start klappt sie herunter und verriegelt (71,75 m, Code F). */
const SB = 3.10, KINK = 12.4, RAKE = 32.1, FOLD = 32.43, TIP = 35.875, FOLD_ANG = 86 * D2R;
const W_LET = pchip([[32.1, 45.946], [33.3, 46.80], [34.5, 48.24], [35.2, 49.27], [35.7, 50.37], [35.875, 51.02]]);
const W_TET = pchip([[32.1, 48.787], [33.3, 49.33], [34.5, 50.08], [35.2, 50.72], [35.7, 51.28], [35.875, 51.40]]);
const W_Y = pchip([[0, -1.66], [3.1, -1.50], [6, -1.07], [8, -0.74], [10.6, -0.30], [13, 0.11], [16, 0.52], [20, 1.02], [24, 1.45], [28, 1.88], [30, 2.10], [32.4, 2.34], [34, 2.40], [35.9, 2.42]]);
const W = {
  le: s => { s = Math.max(s, SB); return s > RAKE ? W_LET(s) : 25.29 + 0.6435 * s - 1.04 * Math.pow(1 - clamp((s - SB) / 1.6, 0, 1), 2); },
  te: s => s <= KINK ? 41.25 + Math.max(0, s - SB) * 0.0677 : s <= RAKE ? 41.88 + (s - KINK) * 0.3506 : W_TET(s),
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.118 : s <= KINK ? lerp(0.118, 0.105, (s - SB) / (KINK - SB)) : lerp(0.105, 0.085, (s - KINK) / (TIP - KINK)),
  yr: s => W_Y(s),
  tw: s => s <= SB ? 0.04 : lerp(0.04, -0.03, (s - SB) / (TIP - SB)),
  cam: 0.02,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
/* Hinterkanten-Klappen: Innenklappe, Flaperon (hinter dem Triebwerk), Aussenklappe, Querruder */
const FLAP_S = [[SB + 0.05, 12.3], [15.1, 25.6]], FLPR_S = [12.42, 14.98], AIL_S = [25.72, 31.95];
const SLAT_S = [[4.8, 8.7], [12.6, 15.8], [15.85, 19.05], [19.1, 22.3], [22.35, 25.55], [25.6, 28.8], [28.85, 32.05]];
const SPOIL_S = [[4.1, 7.0], [7.05, 10.6], [15.35, 17.35], [17.4, 19.4], [19.45, 21.45], [21.5, 23.5], [23.55, 25.5]];
const CFK = s => s <= KINK ? 0.30 : s < FLPR_S[1] + 0.05 ? 0.27 : s < AIL_S[0] - 0.05 ? 0.26 : 0.24;   // Klappentiefe als Anteil der Profiltiefe
const fFlap = s => 1 - CFK(s);
const inSlat = s => SLAT_S.some(r => s > r[0] && s < r[1]);
const inTE = s => FLAP_S.some(r => s > r[0] && s < r[1]) || (s > FLPR_S[0] && s < FLPR_S[1]) || (s > AIL_S[0] && s < AIL_S[1]);
const XE = 25.94, YE = -2.42, ZE = 10.64;                     // Triebwerk: Einlauflippe 25,96 m hinter der Nase, Achse 10,64 m neben der Mitte (Boeing Bild 2-1)
const WTEX = (function () {
  const N = LOW ? 1024 : 2048, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b5bbc1'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 36)) * N;
  x.strokeStyle = 'rgba(70,80,92,.30)'; x.lineWidth = N / 1024 * 1.2;
  [true, false].forEach(up => {
    [0.13, 0.66].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(36, up)); x.stroke(); });
    for (let s = SB; s < FOLD; s += 0.66) { x.beginPath(); x.moveTo(U(0.12), Vv(s, up)); x.lineTo(U(0.67), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.4; s < 30; s += 1.32) { x.beginPath(); x.ellipse(U(0.4), Vv(s, false), N * 0.03, N * 0.005, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 36];

/* Höhenleitwerk: Spannweite 24,56 m, Vorderkante 38° gepfeilt, Spitzen reichen bis x 76,7 m (Gesamtlänge).
   Seitenleitwerk: Vorderkante 44° gepfeilt mit Rückenflosse, Oberkante 19,5 m über Grund. h = Höhe über VT.base. */
const HT = { le: s => 65.12 + 0.785 * s + 0.95 * Math.pow(Math.max(0, s - 11.4) / 0.88, 2.4), te: s => 71.92 + 0.385 * s, ch: s => HT.te(s) - HT.le(s), tc: () => 0.09, cam: 0, pt: (x, h, s) => [x, 0.72 + 0.133 * s + h, s], tw: () => 0 };
const HT_TIP = 12.28, HT_PIV = 69.3, HT_Y = 0.86;
const VT = {
  base: 2.25, H: 11.30, leL: h => 62.185 + 0.9711 * h, te: h => 71.62 + 0.388 * h,
  le: h => VT.leL(h) - 3.3 * Math.pow(1 - clamp((h - 0.4) / 2.0, 0, 1), 2) + 1.2 * Math.pow(clamp((h - 10.5) / 0.8, 0, 1), 2.2),
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.085 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};
const fRud = h => (68.83 + (h - 0.8) * 0.5758 - VT.le(h)) / VT.ch(h);   // Drehachse des Seitenruders als Anteil der Profiltiefe
const VTL = { xc: 70.43, yc: VT.base + 5.2, span: 5.0 };
const VTEX = (function () {
  const N = LOW ? 512 : 1024, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const q = cvs.getContext('2d'); q.fillStyle = LIV.tail; q.fillRect(0, 0, N, N);
  const cx = N / 2, cy = N / 2, R = N * 0.40;
  q.strokeStyle = '#fff'; q.lineWidth = N * 0.024; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.stroke();
  const h = R * 0.98, ox = cx + 0.02 * h, oy = cy + 0.5 * h, P = (x, y) => [ox + x * h, oy - y * h];
  q.lineWidth = 0.118 * h; q.lineJoin = 'miter'; q.miterLimit = 6; q.lineCap = 'butt';
  const line = pts => { q.beginPath(); pts.forEach((p, i) => { const r = P(p[0], p[1]); if (i) q.lineTo(r[0], r[1]); else q.moveTo(r[0], r[1]); }); q.stroke(); };
  line([[-0.60, 0], [-0.24, 1.0], [-0.11, 0]]); line([[-0.47, 0.34], [-0.15, 0.34]]);
  q.beginPath(); { const a = P(0.05, -0.0), b = P(0.05, 1.0), c1 = P(0.30, 1.0), r = 0.255 * h, m = P(0.30, 0.49);
    q.moveTo(a[0], a[1]); q.lineTo(b[0], b[1]); q.lineTo(c1[0], c1[1]); q.arc(m[0], m[1] - r, r, -PI / 2, PI / 2); const d = P(0.05, 0.49); q.lineTo(d[0], d[1]); } q.stroke();
  line([[0.25, 0.49], [0.55, 0]]);
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const vtUV = (s, f, side) => { const x = VT.le(s) + f * VT.ch(s), y = VT.base + s; return [0.5 + side * (x - VTL.xc) / VTL.span, 0.5 + (y - VTL.yc) / VTL.span]; };

/* ====================== FLÜGEL ====================== */
c = comp({
  id: 'fluegel', name: 'CFRP wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [40, 1.0, 20],
  text: 'The 777X wing is the largest Boeing has ever built, and the first Boeing wing of this size made of carbon-fibre-reinforced plastic (CFRP). Spars and skins are baked in autoclaves in Everett. Compared with the 777 it is about 7 m longer, thinner and more slender: the higher aspect ratio lowers induced drag. So that the 777-9 still fits every 777 gate, the tips fold up on the ground.',
  facts: [['Wingspan', '71.75 m in flight, 64.85 m with the tips folded'], ['Wing area', 'approx. 517 m²'], ['Sweep', 'Leading edge approx. 33°'], ['Aspect ratio', 'approx. 10 (777-300ER: 9)'], ['Material', 'CFRP spars and skins']],
  parts: ['Wing box', 'Fixed leading edge', 'Trailing edge', 'Flap track fairings', 'Folding hinge']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part) {
  const xa = W.le(s) + 0.50 * W.ch(s), xb = W.te(s) + 1.5, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.75)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    secs.push({ x: xx, y1: yl + 0.08 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.62 * sh - 0.02, w: 0.04 + 0.22 * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
/* Fünf Verkleidungen je Seite, an einem Foto der N779XW von unten gezählt: eine an der Innenklappe, vier an der Aussenklappe */
const CANOE_S = [7.4, 15.5, 18.65, 21.8, 24.95];
(function () {
  const L = [], WB = uniq([1.0, SB, 3.5, 3.9, 4.3].concat(...SLAT_S, FLAP_S[0], FLAP_S[1], FLPR_S, AIL_S, [KINK, FOLD]));
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = m < SB ? 1 : inTE(m) ? (s => fFlap(s) + 0.035) : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.9), inSlat(m) ? 0.11 : 0, f1, { nF: 16, nose: inSlat(m) ? 0.03 : 0, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

/* Klappbare Flügelspitze (Folding Wingtip) ab der Station FOLD: 3,45 m lang, stark gepfeilt (raked), ohne Ruder, Vorflügel und Tank.
   Das Gelenk liegt in Flugrichtung an der Flügeloberseite; am Boden schwenkt die Spitze um FOLD_ANG nach oben.
   Gebaut wird sie ausgeklappt (Flugstellung); ANIM.fold hält die beiden Gelenke: setPivot(p, -FOLD_ANG * k * p.side), k = 1 hochgeklappt. */
c = comp({
  id: 'fluegelspitze', name: 'Folding wingtips', short: 'Wingtip', cat: 'Structure', ata: '57', color: 0x6ad1ff, cast: true, recv: true, anchor: [48.6, 3.0, 33.8],
  text: 'The 777-9 is the first airliner with folding wingtips. In flight the long, raked tips give a span of 71.75 m: the high aspect ratio lowers induced drag. On the ground the outer 3.45 m of each wing swing upwards, so the span shrinks to 64.85 m and the aircraft fits the same gates and taxiways as a 777-300ER (ICAO code E instead of F). The tips carry no fuel, no slats and no control surfaces; a hinge at the upper skin, an actuator and locking pins hold them. They are extended and locked before take-off; if they are not, the take-off configuration warning sounds. After landing they fold again once the aircraft has slowed down.',
  facts: [['Span, tips extended', '71.75 m (ICAO code F)'], ['Span, tips folded', '64.85 m (ICAO code E)'], ['Length of each tip', 'approx. 3.45 m'], ['Fold time', 'about 20 s'], ['In the tip', 'no fuel, no slats, no control surfaces'], ['Protection', 'locked in flight; take-off warning if not extended']],
  parts: ['Folding tip left', 'Folding tip right', 'Hinge and latch lugs']
});
(function () {
  const ss = uniq(stepsBy(FOLD + 0.012, 35.0, 0.22).concat(stepsBy(35.0, TIP - 0.012, 0.07)));
  const g = foilGeo(W, ss, 0, 1, { nF: 16, uv: wingUV });
  /* Verriegelungsaugen an der Wurzelrippe der Spitze: nur hochgeklappt zu sehen, ausgeklappt stecken sie im Flügel */
  const lug = merge([0.22, 0.36, 0.5, 0.64].map(f => { const p = foilPt(W, FOLD, f, -1), h = W.ch(FOLD) * W.tc(FOLD) * 0.5; return merge([box(0.16, h, 0.10, p[0], p[1] + h * 0.62, FOLD - 0.045), cyl(0.045, 0.045, 0.05, 'x', p[0], p[1] + h * 0.55, FOLD - 0.085, 10)]); }));
  const m = c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), mL = c.m(0xc9ced3, { metal: 0.7, rough: 0.4 });
  ANIM.fold = [];
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, FOLD, 0.16, 1), side), sideV(fv(W, FOLD, 0.74, 1), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Folding tip left' : 'Folding tip right'); c.add(sideGeo(lug, side), mL, p.inner, 'Hinge and latch lugs');
    ANIM.fold.push(p);
  });
})();
const poseFold = k => ANIM.fold.forEach(p => setPivot(p, -FOLD_ANG * sstep(0, 1, k) * p.side));   // 0 = Flugstellung, 1 = hochgeklappt

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [37, 0.0, 14],
  text: 'The CFRP front and rear spars form the load-carrying wing box with the upper and lower skins; it is also the tank. Ribs divide it into sections. In the middle of the fuselage the centre wing box joins both halves. The main landing gear hangs on the rear spar and an auxiliary spar.',
  facts: [['Spars', '2 of CFRP (approx. 13 % and 66 % chord)'], ['Spar length', 'about 32 m per side'], ['Centre box', 'below the cabin floor, also the centre tank'], ['Manufacture', 'Composite Wing Center, Everett']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Centre wing box', 'Gear support beam']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, FOLD, 0.66)));
  [0.13, 0.66].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.13, 0.66, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  c.add(both(merge(P)), c.m(0x5f6e7d, { metal: 0.3, rough: 0.55 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorfluegel', name: 'Slats and Krueger flap', short: 'Slats', cat: 'Flight controls', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [38, 1.0, 18],
  text: 'Seven slats per side run forward and down on curved tracks. In the take-off position they lie close to the wing nose (sealed); for landing they open a slot through which high-energy air flows onto the upper surface. Between engine and fuselage a small Krueger flap closes the gap. They are driven via a torque shaft by a hydraulic drive unit (Liebherr) in the fuselage.',
  facts: [['Number', '7 slats per side, plus one Krueger flap'], ['Settings', 'retracted, sealed (take-off), with gap (landing)'], ['Drive', 'Drive unit with hydraulic motor, torque shaft'], ['Backup', 'electric backup drive']],
  parts: ['Slats 1 to 7', 'Krueger flap', 'Guide tracks', 'Torque shaft']
});
(function () {
  const m = c.m(0xd3d8dc, { metal: 0.9, rough: 0.3, side: T.FrontSide });
  SLAT_S.forEach((r, i) => {
    const g = foilGeo(W, stepsBy(r[0] + 0.015, r[1] - 0.015, 0.8), 0, 0.115, { sc: 1.02, nF: 10 });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], 0.11, 0), side), sideV(fv(W, r[1], 0.11, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Slats ' + (i + 1)); ANIM.slats.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [45, 0.6, 19],
  text: 'Per side, an inboard and an outboard flap run aft and down on tracks. The 777X uses single-slotted flaps; together with the spoilers that droop downwards (drooped spoilers) a cleanly shaped slot still forms. The flap positions on the lever are 1, 5, 15, 20, 25 and 30.',
  facts: [['Number', '2 per side, single-slotted'], ['Settings', 'UP, 1, 5, 15, 20, 25, 30'], ['Take-off', 'usually 5, 15 or 20'], ['Landing', '25 or 30'], ['Drive', 'hydraulic drive unit, torque tubes']],
  parts: ['Inner flap', 'Outer flap', 'Flap track fairings', 'Torque shaft']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.8), nm = i ? 'Outer flap' : 'Inner flap';
    const g = foilGeo(W, ss, fFlap, 1, { sc: 0.96, nF: 10, nose: 0.02 });
    const fair = merge(CANOE_S.filter(s => s > r[0] && s < r[1]).map(s => canoe(s, 1)));
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.02, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, nm); c.add(sideGeo(fair, side), m, p.inner, 'Flap track fairing, moving part');
      p.cf = CFK((r[0] + r[1]) / 2) * W.ch((r[0] + r[1]) / 2); ANIM.flaps.push(p);
    });
  });
})();

c = comp({
  id: 'flaperon', name: 'Flaperons', short: 'Flaperon', cat: 'Flight controls', ata: '27-10', color: 0xf2c94c, cast: true, recv: true, anchor: [42.6, 0.0, 13.7],
  text: 'Between the inboard and outboard flap, directly behind the engine, sits a flaperon on each side. It works as an aileron at all speeds and also droops with the flaps. Because it is further inboard than the aileron, it twists the wing less at high speed; the outboard ailerons are therefore locked in cruise.',
  facts: [['Position', 'behind the engine'], ['Functions', 'Roll at all speeds, flap function'], ['Droop', 'with the flaps'], ['Control', 'Fly-by-wire, 2 actuators']],
  parts: ['Left flaperon', 'Right flaperon']
});
(function () {
  const g = foilGeo(W, stepsBy(FLPR_S[0], FLPR_S[1], 0.6), fFlap, 1, { sc: 0.96, nF: 9, nose: 0.015 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, FLPR_S[0], fFlap(FLPR_S[0]) + 0.015, 0), side), sideV(fv(W, FLPR_S[1], fFlap(FLPR_S[1]) + 0.015, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left flaperon' : 'Right flaperon'); ANIM.flaperon.push(p);
  });
})();

c = comp({
  id: 'querruder', name: 'Aileron', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [47.6, 2.1, 28.8],
  text: 'The outboard ailerons support roll only at low speed. In cruise the flight controls lock them in neutral, because far out on the long, flexible wing they would twist it and reverse their effect (aileron reversal). With the flaps extended they droop slightly.',
  facts: [['Position', 'outboard, inboard of the folding tip'], ['Operation', 'active only at low speed'], ['Reason', 'avoid aileron reversal on the flexible wing'], ['Control', 'Fly-by-wire (BAE flight control computers)']],
  parts: ['Left aileron', 'Right aileron', 'Actuators']
});
(function () {
  const g = foilGeo(W, stepsBy(AIL_S[0], AIL_S[1], 0.6), fFlap, 1.0, { sc: 0.97, nF: 9, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fFlap(AIL_S[0]) + 0.012, 0), side), sideV(fv(W, AIL_S[1], fFlap(AIL_S[1]) + 0.012, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left aileron' : 'Right aileron'); ANIM.ail.push(p);
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [43.5, 1.3, 20],
  text: 'Seven spoilers on each upper wing surface destroy lift. The outer ones help with roll and act as a speed brake in flight; after touchdown all of them extend fully as ground spoilers. New on the 777X: with the flaps extended, the spoilers above the flaps tilt slightly downwards (drooped spoilers) and so shape the slot to the flap.',
  facts: [['Number', '7 per side'], ['Roll', 'outer spoilers'], ['Speed brake', 'in flight up to approx. 45 %'], ['Ground spoilers', 'all, up to approx. 60°'], ['New', 'Drooping with the flaps (drooped spoilers)']],
  parts: ['Spoilers 1 to 7']
});
const spF1 = s => fFlap(s) + 0.04, spF0 = s => spF1(s) - 1.15 / W.ch(s);
(function () {
  const m = c.m(0xbdc3c9, paint({ rough: 0.46 }));
  const loop = []; for (let i = 6; i >= 0; i--) loop.push([i / 6, 0.006]); for (let i = 0; i <= 6; i++) loop.push([i / 6, -0.03]); loop.push(loop[0]);
  SPOIL_S.forEach((r, i) => {
    const g = gridGeo(stepsBy(r[0], r[1], 0.5), loop.map((_, k) => k), (s, k) => { const p = foilPt(W, s, lerp(spF0(s), spF1(s), loop[k][0]), 1); p[1] += loop[k][1]; return p; }, { flip: true });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], spF0(r[0]), 1), side), sideV(fv(W, r[1], spF0(r[1]), 1), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Spoiler ' + (i + 1)); p.n = i + 1; ANIM.spoil.push(p);
    });
  });
})();

/* ====================== LEITWERK ====================== */
c = comp({
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer (THS)', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [72, 1.9, 8],
  text: 'The whole horizontal stabiliser is trimmable (stabiliser trim). It pivots on a bearing at the rear spar; at the front a screwjack with hydraulic motors moves it. As on the 777 it is made of CFRP. In normal operation the fly-by-wire system trims automatically to the selected speed; the pilots still feel a speed-dependent force on the control column.',
  facts: [['Wingspan', '24.56 m'], ['Sweep', 'Leading edge approx. 38°'], ['Material', 'CFRP'], ['Drive', 'Screwjack with 2 hydraulic motors'], ['Trim', 'automatic in normal mode']],
  parts: ['Stabilizer', 'Trim screwjack', 'Pivot at the rear spar']
});
const THS = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 2.0, 1, 0.8], [2.0, 11.4, 0.71, 0.8], [11.4, HT_TIP, 1, 0.11]].map(r => foilGeo(HT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [75.0, 1.9, 6.4],
  text: 'Two elevators control pitch. 777X pilots fly with control columns, not sidesticks; but the input goes electrically to the flight control computers, which command a pitch rate or load factor from it (C*U law) and move the elevators via actuators.',
  facts: [['Control', 'Fly-by-wire, control column'], ['Control law', 'C*U (pitch rate and speed)'], ['Actuators', '2 per surface, different hydraulic systems']], parts: ['Left elevator', 'Right elevator', 'Actuators']
});
(function () {
  const g = foilGeo(HT, stepsBy(2.05, 11.35, 0.8), 0.70, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  const T2 = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 2.05, 0.71, 0), side), sideV(fv(HT, 11.35, 0.71, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left elevator' : 'Right elevator'); ANIM.elev.push(p); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: 0x34508f, cast: true, recv: true, anchor: [71, 10.5, 0.4],
  text: 'The CFRP fin provides directional stability and must absorb the yawing moment if one of the large GE9X engines fails. At about 19.5 m tall, the 777-9 is as high as a six-storey building.',
  facts: [['Height above ground', '19.53 m (19.3 to 19.7 m depending on loading)'], ['Height above fuselage', 'approx. 10.5 m'], ['Sweep', 'Leading edge approx. 44°'], ['Material', 'CFRP'], ['In the tip', 'VOR and radio antennas']], parts: ['Fin', 'Dorsal fin', 'Tip']
});
c.add(merge([[-0.6, 0.5, 1, 0.22], [0.5, 2.5, h => fRud(h) + 0.012, 0.2], [2.5, 10.4, h => fRud(h) + 0.012, 0.5], [10.4, VT.H - 0.6, h => fRud(h) + 0.012, 0.12], [VT.H - 0.6, VT.H, 1, 0.1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [74.6, 7, 0.4],
  text: 'The rudder controls yaw. The 777 was the first Boeing with thrust asymmetry compensation (TAC): if an engine fails, the flight controls deflect the rudder themselves far enough that the aircraft flies almost straight. A yaw damper suppresses Dutch roll, and a limiter reduces the deflection at high speed.',
  facts: [['Control', 'Fly-by-wire, pedals'], ['Special feature', 'Thrust asymmetry compensation (TAC)'], ['Actuators', '3 parallel'], ['Limiter', 'depends on speed']], parts: ['Rudder surface', 'Actuators']
});
(function () {
  const g = foilGeo(VT, stepsBy(0.505, VT.H - 0.61, 0.4), fRud, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
  const p = pivot(c.g, fv(VT, 0.505, fRud(0.505) + 0.005, 0), fv(VT, VT.H - 0.61, fRud(VT.H - 0.61) + 0.005, 0), 1);
  c.add(g, c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })), p.inner); ANIM.rud.push(p);
})();
/* ====================== FAHRWERK ====================== */
/* Hauptfahrwerk: je Seite ein Drehgestell mit 3 Achsen und 6 Rädern (52 × 21.0R22), Spurweite 10,82 m (Aussenkante Reifen 12,75 m),
   Radabstand quer 1,40 m, Achsabstand 1,45 und 1,48 m, Radstand 32,33 m (Boeing Bild 2-1 und 7-2).
   Bugfahrwerk: 2 Räder (43 × 17.5R17), fährt nach vorn ein. Das hinterste Achspaar des Drehgestells lenkt beim Rollen mit. */
const MG = { x: GEARX.main, z: 5.41, top: -1.30, R: 0.66, W: 0.53, ax: 1.465, dz: 0.70 }, NG = { x: GEARX.nose, xt: GEARX.nose + 0.30, top: -2.02, R: 0.545, W: 0.44, dz: 0.39 };
const GEAR = { main: [], nose: null, steer: [] };
function wheelGeo(R, W, x, y, z) {
  const h = W / 2, tire = lathe([[R * 0.60, -h * 0.92], [R * 0.80, -h], [R * 0.93, -h * 0.9], [R * 0.99, -h * 0.62], [R, -h * 0.3], [R, h * 0.3], [R * 0.99, h * 0.62], [R * 0.93, h * 0.9], [R * 0.80, h], [R * 0.60, h * 0.92]], 36, 'z');
  tire.translate(x, y, z);
  const face = sg => lathe([[0.001, h * 0.62 * sg], [R * 0.16, h * 0.62 * sg], [R * 0.2, h * 0.38 * sg], [R * 0.46, h * 0.46 * sg], [R * 0.56, h * 0.8 * sg], [R * 0.61, h * 0.9 * sg]], 28, 'z').translate(x, y, z);
  return { tire, hub: merge([face(1), face(-1)]) };
}
c = comp({
  id: 'hauptfahrwerk', name: 'Main landing gear', short: 'Main landing gear', cat: 'Landing gear', ata: '32-10', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.main, -4.2, 6.4],
  text: 'Two main gears, each with a three-axle, six-wheel bogie, carry over 90% of the mass. The 777 was the first airliner with six-wheel bogies; this keeps the runway loading within limits despite a take-off mass of 351 t. The rearmost axle steers in tight turns so that the tyres do not scrub. The legs retract inwards into the well under the belly fairing. Every wheel has a carbon brake.',
  facts: [['Wheels', '12 (2 × 6)'], ['Tyres', '52 × 21.0R22, 15.4 bar'], ['Track', '10.82 m (outer tyre edge 12.75 m)'], ['Wheelbase', '32.33 m'], ['Steering', 'rearmost axle steers'], ['Brakes', 'Carbon, electrically controlled, with anti-skid']],
  parts: ['Shock strut', 'Bogie', 'Wheels and brakes', 'Side braces', 'Gear bay']
});
(function () {
  const mL = c.m(0xd3d7db, { metal: 0.75, rough: 0.32 }), mC = c.m(0xe9ecef, { metal: 0.95, rough: 0.12 }), mT = c.m(0x17191b, { metal: 0, rough: 0.9 }), mH = c.m(0xc2c7cc, { metal: 0.6, rough: 0.4 }), mB = c.m(0x4c535a, { metal: 0.6, rough: 0.5 }), mD = c.m(NIGHT, paint());
  SIDES.forEach(side => {
    const z0 = MG.z * side, T0 = V(MG.x, MG.top, (MG.z - 0.25) * side);
    const p = pivot(c.g, V(MG.x - 1, MG.top, T0.z), V(MG.x + 1, MG.top, T0.z), side);
    const yB = gnd(MG.x) + MG.R + 0.30, B = V(MG.x, yB, z0), M = T0.clone().lerp(B, 0.62), L = [], CH = [], tires = [], hubs = [], dk = [];
    L.push(rod(T0, M, 0.29, 20), cyl(0.33, 0.33, 0.16, 'y', M.x, M.y + 0.05, M.z, 20), cyl(0.31, 0.31, 0.12, 'y', lerp(T0.x, M.x, 0.45), lerp(T0.y, M.y, 0.45), lerp(T0.z, M.z, 0.45), 20));   // Federbein
    CH.push(rod(M, B, 0.17, 18));                                                                                   // verchromter Kolben
    L.push(rod(V(MG.x - 0.95, MG.top + 0.05, T0.z), V(MG.x + 0.95, MG.top + 0.05, T0.z), 0.17, 14));                  // Lagerachse
    const sA = V(MG.x, M.y + 0.35, M.z), dT = V(MG.x - 2.5, MG.top + 0.12, (MG.z - 0.2) * side), sT = V(MG.x + 0.1, MG.top + 0.18, (MG.z - 2.5) * side);
    L.push(rod(sA, dT, 0.095, 10), rod(sA, sT, 0.095, 10));                                                           // Knickstrebe vorn, Seitenstrebe innen
    L.push(rod(sA.clone().lerp(dT, 0.5), V(MG.x - 0.6, MG.top + 0.1, T0.z), 0.05, 8), rod(sA.clone().lerp(sT, 0.5), V(MG.x, MG.top + 0.1, T0.z - 0.5 * side), 0.05, 8));
    L.push(rod(V(MG.x + 0.30, M.y - 0.05, z0), V(MG.x + 0.72, lerp(M.y, yB, 0.5), z0), 0.06, 8), rod(V(MG.x + 0.72, lerp(M.y, yB, 0.5), z0), V(MG.x + 0.28, yB + 0.14, z0), 0.06, 8));   // Drehmomentschere
    L.push(rod(V(MG.x - MG.ax - 0.22, yB - 0.10, z0), V(MG.x + MG.ax + 0.22, yB - 0.10, z0), 0.17, 16), cyl(0.24, 0.24, 0.46, 'z', MG.x, yB - 0.06, z0, 18));   // Drehgestellträger
    L.push(rod(V(MG.x - MG.ax, yB + 0.16, z0 - 0.3 * side), V(MG.x + MG.ax, yB + 0.16, z0 - 0.3 * side), 0.03, 6));     // Bremsgestänge
    L.push(rod(V(MG.x - 0.5, yB + 0.08, z0), V(MG.x - 0.25, M.y - 0.1, z0), 0.07, 8));                               // Stellzylinder der Drehgestellneigung
    [-1, 0, 1].forEach(k => {
      const xa = MG.x + k * MG.ax, ya = gnd(xa) + MG.R;
      L.push(cyl(0.10, 0.10, MG.dz * 2 + 0.2, 'z', xa, ya, z0, 14), rod(V(xa, ya, z0), V(xa, yB - 0.10, z0), 0.10, 8));
      [-1, 1].forEach(e => { const w = wheelGeo(MG.R, MG.W, xa, ya, z0 + e * MG.dz); tires.push(w.tire); hubs.push(w.hub); dk.push(cyl(MG.R * 0.52, MG.R * 0.52, 0.26, 'z', xa, ya, z0 + e * (MG.dz - 0.30), 18)); });
    });
    /* Federbeinklappe aussen am Bein (trägt oft die Flottennummer) */
    const dz = z0 + 0.32 * side, dg = gridGeo([0, 1], [0, 1], (u, v) => [MG.x - 0.75 + 1.5 * u + 0.12 * v * (u < 0.5 ? 1 : -1), lerp(MG.top - 0.85, M.y - 0.35, v), dz + 0.10 * side * (1 - v)], { flip: side < 0 });
    c.add(merge(L), mL, p.inner, 'Shock strut, braces and bogie'); c.add(merge(CH), mC, p.inner, 'Piston rod'); c.add(merge(tires), mT, p.inner, 'Tyres'); c.add(merge(hubs), mH, p.inner, 'Rims'); c.add(merge(dk), mB, p.inner, 'Carbon brakes');
    c.add(dg, mD, p.inner, 'Shock strut door'); c.add(dg, c.m(0xd9dcdf, { rough: 0.6, side: T.BackSide }), p.inner, 'Shock strut door');
    GEAR.main.push(p);
  });
})();
c = comp({
  id: 'bugfahrwerk', name: 'Nose landing gear', short: 'Nose landing gear', cat: 'Landing gear', ata: '32-20', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.nose, -4.4, 0.8],
  text: 'The two-wheel nose gear steers the aircraft on the ground: up to ±70° with the tiller, a few degrees with the pedals. It retracts forwards into the bay below the cockpit, so in an emergency the airflow pushes it into the lock. For towing, the steering is disconnected.',
  facts: [['Wheels', '2'], ['Tyres', '43 × 17.5R17, 15 bar'], ['Steering', 'Tiller ±70°, pedals ±7°'], ['Retraction', 'forwards']],
  parts: ['Shock strut', 'Steering actuator', 'Wheels', 'Flaps']
});
(function () {
  const mL = c.m(0xd3d7db, { metal: 0.75, rough: 0.32 }), mC = c.m(0xe9ecef, { metal: 0.95, rough: 0.12 }), mT = c.m(0x17191b, { metal: 0, rough: 0.9 }), mH = c.m(0xc2c7cc, { metal: 0.6, rough: 0.4 });
  const p = pivot(c.g, V(NG.xt, NG.top, -1), V(NG.xt, NG.top, 1), 1);
  const ya = gnd(NG.x) + NG.R, T0 = V(NG.xt, NG.top, 0), B = V(NG.x, ya + 0.02, 0), M = T0.clone().lerp(B, 0.60), L = [], CH = [];
  L.push(rod(T0, M, 0.155, 16), cyl(0.19, 0.19, 0.22, 'y', M.x, M.y + 0.12, M.z, 16), rod(V(NG.xt, NG.top, -0.42), V(NG.xt, NG.top, 0.42), 0.09, 10));
  CH.push(rod(M, B, 0.095, 14));
  L.push(cyl(0.085, 0.085, NG.dz * 2 + 0.16, 'z', NG.x, ya, 0, 12));
  SIDES.forEach(e => {
    L.push(cyl(0.045, 0.045, 0.34, 'x', M.x + 0.02, M.y + 0.16, 0.24 * e, 8));                                         // Lenkzylinder
  });
  L.push(rod(V(M.x - 0.14, M.y - 0.02, 0), V(M.x - 0.40, lerp(M.y, ya, 0.5), 0), 0.035, 6), rod(V(M.x - 0.40, lerp(M.y, ya, 0.5), 0), V(B.x - 0.12, ya + 0.14, 0), 0.035, 6));   // Drehmomentschere vorn
  const tires = [], hubs = [];
  SIDES.forEach(e => { const w = wheelGeo(NG.R, NG.W, NG.x, ya, e * NG.dz); tires.push(w.tire); hubs.push(w.hub); });
  c.add(merge(L), mL, p.inner, 'Shock strut with steering'); c.add(merge(CH), mC, p.inner, 'Piston rod'); c.add(merge(tires), mT, p.inner, 'Tyres'); c.add(merge(hubs), mH, p.inner, 'Rims');
  GEAR.nose = p;
  /* Knickstreben nach hinten: oben fest am Schacht, unten am Federbein; sie folgen dem Bein beim Einfahren */
  GEAR.nbrace = SIDES.map(e => {
    const me = c.add(new T.CylinderGeometry(0.05, 0.05, 1, 8).translate(0, 0.5, 0), mL, null, 'Drag strut');
    return { me, H: V(NG.xt + 2.0, NG.top + 0.12, 0.34 * e), Q: V(M.x + 0.02, M.y + 0.45, 0.12 * e) };
  });
  /* Schachtklappen unter dem Bug: die vorderen schliessen nach dem Ausfahren wieder, die hinteren bleiben am Boden offen */
  const dm = c.m(0xffffff, paint({ map: SKIN_N.tex })), dmI = c.m(0xb9c0c8, { metal: 0.2, rough: 0.6, side: T.BackSide }), XS = 4.75;   // aussen die Rumpfhaut selbst (gleiche Textur), innen grau
  const mk = (xa, xb) => SIDES.map(side => {
    const yh = yOfZ((xa + xb) / 2, NLG_BAY.hz, false), q = pivot(c.g, V(xa, yh, NLG_BAY.hz * side), V(xb, yh, NLG_BAY.hz * side), side);
    const dg = gridGeo(stepsBy(xa, xb, 0.2), range(0, 1, 4), (x, f) => fpt(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false), 0.004), { flip: side > 0, uv: (x, f) => noseUV(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false)), nrm: (x, f) => fnrm(x, tOfZ(x, NLG_BAY.hz * (1 - f) * side, false)) });
    c.add(dg, dm, q.inner, 'Gear bay door'); c.add(dg, dmI, q.inner, 'Gear bay door, inside', { cast: false });
    return q;
  });
  GEAR.ndoors = mk(NLG_BAY.x0, XS); GEAR.ndoorsAft = mk(XS, NLG_BAY.x1);
})();
function poseGear(k) {
  const e = sstep(0, 1, 1 - k);                 // 0 = ausgefahren, 1 = eingefahren
  GEAR.main.forEach(p => setPivot(p, 1.50 * e * p.side));   // Lagerachse liegt im Flügel hinter dem Hinterholm; das Bein schwenkt in Flügelwurzel und Rumpf
  setPivot(GEAR.nose, -1.70 * e);
  GEAR.nbrace.forEach(b => {
    const q = b.Q.clone().sub(GEAR.nose.A).applyQuaternion(GEAR.nose.g.quaternion).add(GEAR.nose.A), d = q.sub(b.H), l = d.length();
    b.me.position.copy(b.H); b.me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); b.me.scale.set(1, l, 1);
  });
  const d = k > 0.999 || k < 0.001 ? 0 : sstep(0, 0.15, Math.min(1 - k, k * 4));
  GEAR.ndoors.forEach(q => setPivot(q, -1.45 * d * q.side));
  GEAR.ndoorsAft.forEach(q => setPivot(q, -1.5 * sstep(0, 0.2, k) * q.side));
}
/* ====================== TRIEBWERKE GE9X (aus dem GE9X-Schnittmodell übernommen) ======================
   Die Geometrie kommt aus ge9x-geo.js (window.buildGE9X), dem Schnittmodell der Seite ge9x/: Einlauf, Fanhauben, Schubumkehrer
   mit Kaskaden und Kernverkleidung, innen Fan mit 16 CFK-Schaufeln, Booster, 11-stufiger Hochdruckverdichter, Brennkammer,
   2 + 6 Turbinenstufen, Wellen, Lager und Anbaugeräte.
   Örtliche Achse x ab der Einlauflippe (XE); im Bausatz liegt die Lippe bei s = -1,42, darum sitzt er bei XE + 1,42.
   Gondel nach der Boeing-Seitenansicht: grösster Durchmesser 4,67 m, Unterkante 0,85 m über Grund. */
const ENG = [];
const ENG_URL = '../ge9x/', ENG_NAME = 'The Largest Turbofan (GE9X)';
const GE_LIP = 1.42;
const eTr = (g, side) => { g.translate(XE, YE, ZE * side); return g; };
/* Radien über x ab der Lippe: Gondel aussen und Kernverkleidung (für Pylon, Logo und Wirbelbleche); werden vom Bausatz überschrieben */
let NAC_R = x => 2.33, CORE_R = x => 1.14;
const KIT = (function () {
  if (typeof window === 'undefined' || !window.buildGE9X) return null;
  return () => window.buildGE9X(DPR);
})();
/* Teile des Bausatzes nach Bauteil der Liste: Gondelhaut zur Gondel, Aufhängungen zum Pylon, alles andere zum Triebwerk */
const MAPE = { inlet: 'gondel', fancowl: 'gondel', reverser: 'gondel', corecowl: 'gondel', mounts: 'pylone' };
const ENG_SHADOW = ['inlet', 'fancowl', 'reverser', 'corecowl'];
const ENG_KIT = [];
SIDES.forEach(side => {
  const E = { no: side > 0 ? 1 : 2, side, SPIN: [], setReverser: () => {} };
  if (KIT) {
    const K = KIT(); E.kit = K; E.SPIN = K.SPIN; E.setReverser = k => K.setReverser(k);
    NAC_R = x => K.fNaO(x - GE_LIP); CORE_R = x => K.fByI(Math.min(x - GE_LIP, 5.6));
    /* Flügelanschluss des Schnittmodells entfällt, der Pylon des Flugzeugs ersetzt ihn */
    const pl = K.byId.pylon; if (pl) { K.root.remove(pl.g); K.comps.splice(K.comps.indexOf(pl), 1); delete K.byId.pylon; }
    /* Fanhauben und Umkehrer in der Lackierung (Nachtblau), Lippe und Kernverkleidung bleiben, wie sie sind */
    ['inlet', 'fancowl', 'reverser'].forEach(id => { const ec = K.byId[id]; if (!ec) return; const c0 = new T.Color(ec.color).convertSRGBToLinear();
      ec.mats.forEach(m => { if (Math.abs(m.color.r - c0.r) + Math.abs(m.color.g - c0.g) + Math.abs(m.color.b - c0.b) < 1e-4) { m.color.copy(lin(NIGHT)); m.metalness = 0.1; m.roughness = 0.36; } }); });
  }
  ENG.push(E); ENG_KIT.push(E);
});
c = comp({
  id: 'gondel', name: 'Engine nacelle', short: 'Nacelle', cat: 'Engines', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [XE + 2.4, YE + 1.2, ZE + 2.0],
  text: 'With an outer diameter of about 4.7 m, the GE9X nacelle is wider than the fuselage of a Boeing 737 (3.76 m). At the front the inlet with heated lip, then the fan cowls, which hinge up for maintenance, at the rear the thrust reverser: a translating sleeve moves aft and uncovers cascades, blocker doors close the bypass duct and turn the air forward at an angle. Inside, the core cowl runs to the core nozzle.',
  facts: [['Outer diameter', 'approx. 4.7 m'], ['Length', 'approx. 6.5 m'], ['Fan diameter', '3.40 m (134 in)'], ['Thrust reverser', 'Translating sleeve with cascades, bypass flow only'], ['Ground clearance', 'approx. 0.85 m']],
  parts: ['Intake', 'Fan cowls', 'Thrust reverser translating sleeve', 'Cascades', 'Core cowl', 'Core nozzle']
});
(function () {
  /* Logo auf den Fanhauben: weisser Ring mit AR, als Folie knapp über der Haut */
  const LOGO = (function () { const N = LOW ? 256 : 512, cv = document.createElement('canvas'); cv.width = cv.height = N; livMono(cv.getContext('2d'), N / 2, N / 2, N * 0.40, '#ffffff');
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t; })();
  const mLogo = c.m(0xffffff, { map: LOGO, metal: 0, rough: 0.5, side: T.DoubleSide, env: 0.3 });
  mLogo.transparent = true; mLogo.depthWrite = false; mLogo.polygonOffset = true; mLogo.polygonOffsetFactor = -4; mLogo.polygonOffsetUnits = -4;
  const logoGeo = far => { const X0 = 1.75, S = 2.0, PH = 0.43;
    return gridGeo(range(0, 1, 10), range(0, 1, 10), (u, v) => { const x = X0 + S * u, r = NAC_R(x) + 0.012, a = (v * 2 - 1) * PH; return [x, r * Math.sin(a), (far ? -1 : 1) * r * Math.cos(a)]; }, { uv: (u, v) => [far ? 1 - u : u, v] }); };
  const mCh = c.m(0xc8ccd0, { metal: 0.9, rough: 0.22 });
  ENG.forEach(E => {
    const side = E.side;
    [false, true].forEach(far => c.add(eTr(logoGeo(far), side), mLogo, null, 'Logo ATPLReady', { cast: false }));
    /* Wirbelblech (Chine) oben an der Fanhaube, nur auf der Rumpfseite (auf Fotos der N779XW ist die Aussenseite glatt):
       hält bei grossem Anstellwinkel die Strömung über dem Flügel an */
    [side > 0 ? PI - 0.62 : 0.62].forEach(a => { const g = gridGeo([0, 0.5, 1], [0, 1], (u, v) => { const x = lerp(1.9, 3.6, u), r = NAC_R(x) - 0.012 + v * 0.32 * Math.sin(PI * Math.pow(u, 0.6)); return [x, r * Math.sin(a), r * Math.cos(a)]; }); c.add(eTr(g, side), mCh, null, 'Vortex strake (chine)'); });
  });
})();

c = comp({
  id: 'triebwerk', name: 'GE9X engine', short: 'GE9X', cat: 'Engines', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [XE + 1.6, YE - 0.8, ZE - 1.3],
  text: 'The GE9X from GE Aerospace is the largest airliner engine in the world; in testing it reached over 134,000 lbf (597 kN) of thrust. For the 777-9 it is rated at about 105,000 lbf. The fan has only 16 wide CFRP blades with steel leading edges, followed by 3 booster stages, an 11-stage high-pressure compressor with a pressure ratio of 27:1, a combustor with ceramic matrix composite (CMC) parts, 2 high-pressure and 6 low-pressure turbine stages. Overall pressure ratio above 60:1, more than any other airliner engine. GE quotes up to 10% lower fuel burn than the GE90-115B.',
  facts: [['Thrust', 'approx. 105,000 lbf (467 kN) rated; certified up to 134,300 lbf'], ['Fan', '3.40 m, 16 CFRP blades, 4th generation'], ['Compressor', '3 booster + 11 HP stages'], ['Turbine', '2 HD + 6 ND'], ['Overall pressure ratio', 'above 60:1'], ['Bypass ratio', 'approx. 10:1'], ['Special feature', 'over 100 CMC parts, 3D-printed parts']],
  parts: ['Fan and spinner', 'Guide vanes', 'Booster', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Exhaust cone']
});

c = comp({
  id: 'pylone', name: 'Engine mount (pylon)', short: 'Pylon', cat: 'Engines', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [XE + 5.4, YE + 2.7, ZE + 0.4],
  text: 'The pylon carries the engine of about 9 t under the wing and transfers thrust, weight and gyroscopic forces into the wing box. Fuel, hydraulic and bleed air lines as well as cables run inside it. So that the large fan has enough ground clearance, the GE9X sits far forward and high, closely coupled to the wing.',
  facts: [['Attachment', 'forward and aft fitting on the wing box'], ['Lines', 'Fuel, hydraulics, bleed air, electricity'], ['Firewall', 'separates engine and wing']], parts: ['Pylon box', 'Aerodynamic fairing', 'Firewall']
});
(function () {
  /* Der Pylon läuft von der Gondeloberseite in die Flügelnase: das GE9X sitzt so weit vorn und oben, dass der Gondelscheitel
     etwa auf Höhe der Flügeloberseite liegt. Unten folgt er der Kernverkleidung und läuft unter dem Flügel aus. */
  const xLE = W.le(ZE), fW = x => clamp((x - xLE) / W.ch(ZE), 0, 1), yTop = foilPt(W, ZE, 0.07, 1)[1] + 0.03, X0 = XE + 1.5, X1 = XE + 11.2;
  const yLow = x => x < XE + 6.45 ? YE + NAC_R(x - XE) - 0.3 : x < XE + 7.6 ? YE + CORE_R(x - XE) - 0.06 : lerp(YE + CORE_R(7.6) - 0.06, foilPt(W, ZE, fW(X1), -1)[1] + 0.02, sstep(XE + 7.6, X1, x));
  const yUp = x => x < xLE + 0.65 ? lerp(YE + NAC_R(x - XE) + 0.05, yTop, sstep(XE + 3.2, xLE + 0.65, x)) : foilPt(W, ZE, fW(x), -1)[1] + 0.22;
  const xs = uniq(stepsBy(X0, X1, 0.2).concat([xLE + 0.64, xLE + 0.66])), secs = xs.map(x => { const u = (x - X0) / (X1 - X0), yl = yLow(x); return { x, y0: yl - 0.05, y1: Math.max(yl + 0.1, yUp(x)), w: 0.36 * Math.sin(PI * clamp(u * 3.2, 0.12, 1) / 2) * (1 - 0.7 * sstep(0.8, 1, u)) + 0.035 }; });
  const g = loft(secs, 3.2, 20);
  c.add(merge([g.clone().translate(0, 0, ZE), g.clone().translate(0, 0, -ZE)]), c.m(0xe6e9ec, paint()), null, 'Pylon');
})();
/* Bausatz in die Bauteile der Liste hängen */
ENG_KIT.forEach(E => {
  const K = E.kit; if (!K) return;
  const hold = {};
  ['gondel', 'triebwerk', 'pylone'].forEach(id => { const h = new T.Group(); h.position.set(XE + GE_LIP, YE, ZE * E.side); byId[id].g.add(h); hold[id] = h; });
  K.comps.forEach(ec => {
    const id = MAPE[ec.id] || 'triebwerk', sh = ENG_SHADOW.indexOf(ec.id) >= 0;
    hold[id].add(ec.g); ec.g.visible = true;
    const nm = ec.name + ' · Engine ' + E.no + (E.side > 0 ? ' (left)' : ' (right)');
    ec.g.traverse(o => { if (o.isMesh) { o.userData.sub = nm; o.castShadow = sh; o.receiveShadow = sh;
      /* Schraffur der Schnittflächen gibt es hier nicht (kein Schnitt durchs Triebwerk); sonst wären durchsichtige Teile innen gestreift */
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.userData && m.userData.u) m.userData.u.uHatch.value = 0; }); } });
  });
});

/* ====================== FLÜGELBIEGUNG IM FLUG ======================
   Der lange CFK-Flügel hängt am Boden durch (so ist er gebaut, nach der Boeing-Vorderansicht) und biegt sich im Flug unter dem Auftrieb
   nach oben. Die Biegung rechnet der Vertex-Shader aller Werkstoffe im Bezugssystem des Flugzeugs (root): y += FLEX.u.value * flexAt(x, z).
   So folgen Flügel, Klappen, Spitzen, Gondeln und alles im Flügel gemeinsam, ohne dass eine Geometrie neu gebaut wird.
   FLEX.u.value: 0 = Boden (Vorgabe, Bild unverändert), 1 = Reiseflug mit 1 g; Durchbiegung an der Spitze FLEX.tip (geschätzt, rund 3 m).
   Andere Seiten stellen sie über ANIM.flex.value. flexPatch() nach dem Bau weiterer Teile noch einmal aufrufen. */
const FLEX = { u: { value: 0 }, mat: { value: new T.Matrix4() }, inv: { value: new T.Matrix4() }, tip: 2.9, s0: 4.0, frame: -1 };
const flexAt = (x, z) => { const k = clamp((Math.abs(z) - FLEX.s0) / (TIP - FLEX.s0), 0, 1); return FLEX.tip * k * k * (1 - sstep(56, 61, x)); };
ANIM.flex = FLEX.u;
function flexPatch() {
  const sync = function (renderer) {
    if (FLEX.u.value > 0 && renderer && FLEX.frame !== renderer.info.render.frame) { FLEX.frame = renderer.info.render.frame; FLEX.mat.value.copy(root.matrixWorld); FLEX.inv.value.copy(root.matrixWorld).invert(); }
  };
  root.traverse(o => {
    if (!o.isMesh || o.userData.flex) return; o.userData.flex = true;
    const before = o.onBeforeRender; o.onBeforeRender = function (renderer) { sync(renderer); return before.apply(this, arguments); };
    (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
      if (!m || m.userData.flex) return; m.userData.flex = true;
      const prev = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
      m.onBeforeCompile = function (sh, r) {
        if (prev) prev.call(this, sh, r);
        if (sh.vertexShader.indexOf('#include <project_vertex>') < 0) return;
        sh.uniforms.uFx = FLEX.u; sh.uniforms.uFxMat = FLEX.mat; sh.uniforms.uFxInv = FLEX.inv;
        sh.vertexShader = 'uniform float uFx;\nuniform mat4 uFxMat;\nuniform mat4 uFxInv;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' +
          'if (uFx > 0.0) {\n  vec4 fxW = modelMatrix * vec4(transformed, 1.0);\n  vec3 fxR = (uFxInv * fxW).xyz;\n  float fxK = clamp((abs(fxR.z) - ' + FLEX.s0.toFixed(3) + ') / ' + (TIP - FLEX.s0).toFixed(3) + ', 0.0, 1.0);\n' +
          '  fxW.xyz += (uFxMat * vec4(0.0, uFx * ' + FLEX.tip.toFixed(3) + ' * fxK * fxK * (1.0 - smoothstep(56.0, 61.0, fxR.x)), 0.0, 0.0)).xyz;\n  mvPosition = viewMatrix * fxW;\n  gl_Position = projectionMatrix * mvPosition;\n}\n');
      };
      m.customProgramCacheKey = function () { return key + '|flex|' + (prev ? prev.toString().length : 0); };
      m.needsUpdate = true;
    });
  });
}
flexPatch();
/* ====================== COCKPIT, KABINE, FRACHT ====================== */
/* Auge des Piloten nach Boeing (Bild 2-9): 3,63 m vor dem Bugrad, 0,53 m neben der Mitte, 5,90 m über Grund */
const CK = { panelX: 1.46, eyeX: 2.30, eyeY: 0.78, eyeZ: 0.53, bulk: 4.30, fl: FLOOR };
/* Anzeigen: einfache Canvas-Bilder im Stil des 777X-Cockpits (PFD, ND, EICAS, Mitte unten Multifunktion) */
function duTex(kind) {
  const N = 256, cv = document.createElement('canvas'); cv.width = N * 2; cv.height = Math.round(N * 0.72) * 2; const q = cv.getContext('2d'), H = cv.height / 2; q.scale(2, 2);
  q.fillStyle = '#05070a'; q.fillRect(0, 0, N, H);
  if (kind === 'pfd') {
    q.fillStyle = '#2b6fd6'; q.fillRect(70, 20, 116, 66); q.fillStyle = '#8a5a2b'; q.fillRect(70, 86, 116, 66);
    q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.moveTo(70, 86); q.lineTo(186, 86); q.stroke();
    q.strokeStyle = '#ffd400'; q.lineWidth = 4; q.beginPath(); q.moveTo(100, 88); q.lineTo(120, 88); q.moveTo(136, 88); q.lineTo(156, 88); q.stroke();
    q.fillStyle = '#3a3f46'; q.fillRect(14, 20, 44, 132); q.fillRect(198, 20, 44, 132);
    q.fillStyle = '#fff'; q.font = '600 15px monospace'; q.fillText('300', 18, 92); q.fillText('3500', 200, 92); q.fillStyle = '#36e05a'; q.fillText('SPD  VNAV  LNAV', 70, 14);
  } else if (kind === 'nd') {
    q.strokeStyle = '#fff'; q.lineWidth = 1.5; q.beginPath(); q.arc(N / 2, H - 10, 140, PI * 1.15, PI * 1.85); q.stroke();
    q.strokeStyle = '#d34cd3'; q.lineWidth = 2.5; q.beginPath(); q.moveTo(N / 2, H - 14); q.lineTo(N / 2 + 20, 70); q.lineTo(N / 2 - 30, 20); q.stroke();
    q.fillStyle = '#36e05a'; for (let i = 0; i < 14; i++) { q.globalAlpha = 0.5; q.beginPath(); q.arc(60 + (i * 37) % 140, 40 + (i * 23) % 70, 6 + i % 3 * 3, 0, TAU); q.fill(); } q.globalAlpha = 1;
    q.fillStyle = '#fff'; q.beginPath(); q.moveTo(N / 2, H - 22); q.lineTo(N / 2 - 8, H - 6); q.lineTo(N / 2 + 8, H - 6); q.fill();
  } else if (kind === 'eicas') {
    [[60, 'N1'], [150, 'N1']].forEach(p => { q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.arc(p[0], 50, 32, PI * 0.8, PI * 2.2); q.stroke(); q.strokeStyle = '#36e05a'; q.beginPath(); q.moveTo(p[0], 50); q.lineTo(p[0] + 25, 32); q.stroke(); q.fillStyle = '#fff'; q.font = '600 13px monospace'; q.fillText('92.4', p[0] - 14, 98); });
    q.fillStyle = '#5bd2ff'; q.font = '600 12px monospace'; ['SEATBELTS ON', 'APU RUNNING', 'FUEL 104.2'].forEach((t, i) => q.fillText(t, 20, 128 + i * 15));
  } else {
    q.fillStyle = '#0d1a2a'; q.fillRect(8, 8, N - 16, H - 16); q.strokeStyle = '#5bd2ff'; q.strokeRect(8, 8, N - 16, H - 16);
    q.fillStyle = '#fff'; q.font = '600 13px monospace'; ['ACT RTE 1 LEGS', 'ZRH   VIRGA1A', 'ARTIP  FL350', 'DOH   M.85'].forEach((t, i) => q.fillText(t, 18, 32 + i * 22));
  }
  const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t;
}
c = comp({
  id: 'cockpit', name: 'Cockpit', short: 'Cockpit', cat: 'Cabin and cargo', ata: '31', color: 0x8dc8ff, clip: true, anchor: [4.4, 0.8, 1.4],
  text: 'The 777X cockpit takes a lot from the 787: large displays, head-up displays and, for the first time at Boeing, touchscreens for some displays. It is flown with classic control columns, however; like the thrust levers they are motor-coupled to those of the other pilot and move with the autopilot. This keeps the 777 cockpit familiar, and the type rating can be extended with a short differences course.',
  facts: [['Crew', '2 pilots, plus seats for observers'], ['Displays', 'large LCDs, partly touchscreen'], ['Controls', 'Control column, fly-by-wire'], ['Head-up-Display', 'for both pilots'], ['Rest area', 'Crew rest above the cabin']],
  parts: ['Main instrument panel', 'Glareshield with MCP', 'Centre pedestal with thrust levers', 'Overhead panel', 'Pilot seats', 'Control columns']
});
(function () {
  const mDark = c.m(0x30353b, { metal: 0.2, rough: 0.7 }), mPanel = c.m(0x4a5057, { metal: 0.2, rough: 0.65 }), mGrey = c.m(0x7b838b, { metal: 0.3, rough: 0.5 }), mSeat = c.m(0x3a4048, { metal: 0, rough: 0.85 }), mFleece = c.m(0x9a9488, { metal: 0, rough: 0.95 }), mFloor = c.m(0x3b3f44, { rough: 0.9 }), mWall = c.m(0xb9b4a8, { rough: 0.85 });
  const y0 = CK.fl, X = CK.panelX, E = CK.eyeX;
  c.add(gridGeo(stepsBy(1.15, CK.bulk, 0.15), [-1, 1], (x, u) => [x, y0, u * halfWF(x, y0, 0.05)], { flip: true }), mFloor, null, 'Cockpit floor');
  /* Blendschutz: Haube von der Scheibenunterkante bis über die Instrumente, folgt der Rumpfwand */
  const GX0 = 1.24, gy = x => lerp(0.42, 0.45, (x - GX0) / (X + 0.24 - GX0)), mHood = c.m(0x1b1e22, { metal: 0, rough: 0.95 });
  const P = [gridGeo(stepsBy(GX0, X + 0.24, 0.06), range(-1, 1, 16), (x, u) => [x, gy(x), u * Math.min(1.5, halfWF(x, gy(x), 0.05))], { flip: true })];
  P.push(gridGeo(stepsBy(GX0, X + 0.24, 0.06), range(-1, 1, 16), (x, u) => [x, gy(x) - 0.05, u * Math.min(1.5, halfWF(x, gy(x), 0.05))]));
  P.push(gridGeo(range(-1, 1, 16), [0, 1], (u, v) => [X + 0.24, gy(X + 0.24) - 0.05 * v, u * Math.min(1.5, halfWF(X + 0.24, gy(X + 0.24), 0.05))]));
  /* Dunkle Verkleidung von der Haube bis knapp über die Scheibenunterkante: wie im Original liegt unter den Scheiben kein helles Wandstück */
  const coamY = pchip([[1.10, 0.52], [1.70, 0.52], [1.86, 0.505], [2.40, 0.38], [2.50, 0.335], [2.62, 0.345]]);
  SIDES.forEach(e => P.push(gridGeo(stepsBy(1.12, 2.62, 0.05), range(0, 1, 6), (x, v) => {
    const ya = gy(Math.max(GX0, x)) - 0.06, yb = Math.max(ya, Math.min(coamY(x), FT(x) - 0.003)), q = fpt(x, tOf(x, lerp(ya, yb, v), e), -0.03); return q;
  }, { flip: e > 0 })));
  c.add(merge(P), mHood, null, 'Glareshield');
  /* Hauptinstrumententafel, leicht nach vorn geneigt */
  const PY0 = y0 + 0.28, PY1 = 0.41, px = y => X + 0.20 - (y - 0.12) * 0.10;
  c.add(gridGeo(range(-1, 1, 2), range(PY0, PY1, 8), (u, y) => [px(y), y, u * halfWF(px(y), y, 0.04)]), mPanel, null, 'Main instrument panel');
  c.add(box(0.07, 0.085, 0.86, X + 0.235, 0.385, 0), mDark, null, 'Mode Control Panel (MCP)');
  { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 104; const q = cv.getContext('2d');
    q.fillStyle = '#3b4047'; q.fillRect(0, 0, 1024, 104); q.strokeStyle = '#20242a'; q.lineWidth = 3; q.strokeRect(2, 2, 1020, 100);
    [['IAS', '300', 150], ['HDG', '274', 400], ['V/S', '', 590], ['ALT', '35000', 790]].forEach(k => {
      q.fillStyle = '#0a0c0e'; q.fillRect(k[2] - 62, 12, 124, 34); q.fillStyle = '#ffb347'; q.font = '700 27px monospace'; q.textAlign = 'center'; q.fillText(k[1], k[2], 39);
      q.fillStyle = '#cfd5dc'; q.font = '600 13px sans-serif'; q.fillText(k[0], k[2] - 84, 34);
      q.fillStyle = '#15181c'; q.beginPath(); q.arc(k[2], 74, 17, 0, TAU); q.fill(); q.strokeStyle = '#8b939c'; q.lineWidth = 2; q.stroke(); });
    [40, 250, 300, 495, 690, 890, 940, 985].forEach((x, i) => { q.fillStyle = '#23272d'; q.fillRect(x - 17, 58, 34, 30); q.strokeStyle = '#8b939c'; q.lineWidth = 1.5; q.strokeRect(x - 17, 58, 34, 30); q.fillStyle = i % 3 === 0 ? '#36e05a' : '#4a5057'; q.fillRect(x - 11, 62, 22, 4); });
    const tx = new T.CanvasTexture(cv); tx.anisotropy = 8; const m = c.m(0xffffff, { map: tx, glow: 0xffffff, gi: 0.55, rough: 0.5, side: T.FrontSide }); m.emissiveMap = tx; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.84, 0.082); g.rotateY(PI / 2); g.translate(X + 0.2715, 0.385, 0); c.add(g, m, null, 'Mode Control Panel (MCP)'); }
  const kinds = [['pfd', 0.80], ['nd', 0.40], ['eicas', 0], ['nd', -0.40], ['pfd', -0.80]], DY = 0.145;
  kinds.forEach((k, i) => {
    const m = c.m(0xffffff, { map: duTex(k[0]), glow: 0xffffff, gi: 0.95, rough: 0.3, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.37, 0.27); g.rotateY(PI / 2); g.rotateZ(0.10); g.translate(px(DY) + 0.006, DY, k[1]);
    c.add(g, m, null, 'Display ' + ['PFD left', 'ND left', 'EICAS', 'ND right', 'PFD right'][i]);
  });
  /* Mittelkonsole mit unterer Anzeige, CDU, Schubhebeln, Klappen- und Bremsklappenhebel */
  const cs = [box(1.05, 0.50, 0.50, X + 0.74, y0 + 0.25, 0), box(0.30, 0.34, 0.50, X + 0.36, y0 + 0.36, 0, { rz: 0.5 })];
  c.add(merge(cs), mPanel, null, 'Centre pedestal');
  { const m = c.m(0xffffff, { map: duTex('mfd'), glow: 0xffffff, gi: 0.85, side: T.FrontSide }); m.emissiveMap = m.map; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.34, 0.25); g.rotateY(PI / 2); g.rotateZ(1.07); g.translate(X + 0.40, y0 + 0.495, 0); c.add(g, m, null, 'Lower multifunction display');
    SIDES.forEach(s => { const g2 = new T.PlaneGeometry(0.13, 0.17); g2.rotateX(-PI / 2); g2.rotateY(PI / 2); g2.translate(X + 0.66, y0 + 0.503, 0.14 * s); c.add(g2, m, null, 'CDU'); }); }
  const lev = [];
  SIDES.forEach(s => lev.push(rod(V(X + 0.92, y0 + 0.5, 0.05 * s), V(X + 0.86, y0 + 0.68, 0.05 * s), 0.016, 6), rbox(0.05, 0.05, 0.075, 0.02, X + 0.855, y0 + 0.70, 0.05 * s)));
  lev.push(rod(V(X + 1.02, y0 + 0.5, 0.19), V(X + 1.0, y0 + 0.62, 0.19), 0.012, 6), rbox(0.04, 0.03, 0.07, 0.012, X + 1.0, y0 + 0.63, 0.19), rod(V(X + 0.9, y0 + 0.5, -0.19), V(X + 0.87, y0 + 0.62, -0.19), 0.012, 6), rbox(0.04, 0.03, 0.05, 0.012, X + 0.87, y0 + 0.63, -0.19));
  c.add(merge(lev), mGrey, null, 'Thrust levers, flap lever, speed brake lever');
  /* Überkopfpaneel unter der Decke */
  const oy = x => FT(x) - 0.20;
  c.add(gridGeo(stepsBy(E - 0.02, E + 0.82, 0.14), [-1, 1], (x, u) => [x, oy(x), u * 0.36]), mPanel, null, 'Overhead panel');
  /* Seitenkonsolen mit Tiller */
  const YS = y0 + 0.58, sc = [], cxs = stepsBy(X + 0.26, CK.bulk - 0.05, 0.12), cz = (x, k) => Math.max(0.3, halfWF(x, YS, 0.03) - 0.30 * k);
  SIDES.forEach(s => {
    sc.push(gridGeo(cxs, [0, 1], (x, k) => [x, YS, cz(x, k) * s], { flip: s > 0 }), gridGeo(cxs, [0, 1], (x, k) => [x, lerp(YS, y0, k), cz(x, 1) * s], { flip: s > 0 }));
    sc.push(cyl(0.05, 0.05, 0.06, 'y', E - 0.42, YS + 0.04, (halfWF(E - 0.42, YS, 0.04) - 0.16) * s, 14));
  });
  c.add(merge(sc), mPanel, null, 'Side consoles with nose wheel steering (tiller)');
  /* Sitze: Piloten vorn, zwei Beobachter dahinter */
  const S2 = [], S3 = [], Y = [];
  const seat = (x, z, sc2) => { S2.push(rbox(0.50, 0.12, 0.50, 0.05, x, y0 + 0.48, z), rbox(0.13, 0.66, 0.48, 0.05, x + 0.27, y0 + 0.86, z, { rz: -0.14 }), rbox(0.11, 0.20, 0.28, 0.05, x + 0.335, y0 + 1.30, z, { rz: -0.14 }), cyl(0.10, 0.16, 0.40, 'y', x + 0.02, y0 + 0.21, z, 12));
    S2.push(rbox(0.36, 0.045, 0.07, 0.02, x + 0.05, y0 + 0.70, z + 0.27), rbox(0.36, 0.045, 0.07, 0.02, x + 0.05, y0 + 0.70, z - 0.27));
    S3.push(rbox(0.44, 0.03, 0.42, 0.015, x - 0.01, y0 + 0.55, z), rbox(0.03, 0.5, 0.40, 0.015, x + 0.205, y0 + 0.88, z, { rz: -0.14 })); };
  SIDES.forEach(side => {
    const z = CK.eyeZ * side;
    seat(E + 0.14, z); seat(E + 1.08, 0.36 * side);
    /* Steuerhorn: Säule und hornförmiges Rad */
    const cx = X + 0.52, cy = y0 + 0.68;
    Y.push(rod(V(cx + 0.10, y0, z), V(cx, cy - 0.06, z), 0.03, 8), cyl(0.04, 0.04, 0.07, 'x', cx, cy - 0.04, z, 10));
    const ring = new T.TorusGeometry(0.15, 0.017, 6, 20, PI * 1.25); ring.rotateZ(PI * 0.875 + PI); ring.rotateY(PI / 2); ring.translate(cx + 0.02, cy + 0.02, z); Y.push(ring);
    Y.push(box(0.03, 0.035, 0.28, cx + 0.02, cy - 0.035, z));
    /* Seitenruderpedale */
    [-0.16, 0.16].forEach(d => Y.push(box(0.03, 0.14, 0.10, X + 0.02, y0 + 0.17, z + d, { rz: 0.5 })));
  });
  c.add(merge(S2), mSeat, null, 'Pilot seats'); c.add(merge(S3), mFleece, null, 'Seat cover'); c.add(merge(Y), mDark, null, 'Control columns and pedals');
  /* Trennwand mit Cockpittür */
  c.add(gridGeo(range(-1, 1, 30), range(0, 1, 16), (u, v) => { const y = lerp(y0, FT(CK.bulk) - 0.06, v); return [CK.bulk, y, u * halfWF(CK.bulk, y, 0.06)]; }), mWall, null, 'Partition');
  c.add(box(0.03, 1.9, 0.62, CK.bulk - 0.02, y0 + 0.96, 0), c.m(0x8d8a82, { rough: 0.8 }), null, 'Cockpit door');
})();

c = comp({
  id: 'kabine', name: 'Cabin', short: 'Cabin', cat: 'Cabin and cargo', ata: '25', color: 0x4f8fd8, clip: true, anchor: [34, 0.3, 1.8],
  text: 'Typical are 426 seats in two classes, up to 450 and more by certification. Economy has 10 seats abreast (3-4-3); because the walls are thinner, each seat is a little wider than in the 777. Business class here sits in 1-2-1 suites with direct aisle access. The cabin has larger, higher windows, LED lighting, a lower cabin altitude (6,000 ft instead of 8,000 ft) and higher humidity. The rest areas for pilots and cabin crew lie above the cabin.',
  facts: [['Seats', '426 typical (2 classes), up to approx. 450'], ['Economy', '10 abreast, 3-4-3'], ['Cabin width', 'approx. 5.94 m'], ['Cabin altitude (pressure)', '6 000 ft'], ['In the model', '42 business suites, 380 economy seats']],
  parts: ['Business suites', 'Economy seats', 'Overhead bins', 'Galleys and toilets', 'Cabin floor']
});
(function () {
  const y0 = FLOOR, F = [], ECO = [], BUS = [], BIN = [], GAL = [];
  F.push(gridGeo(stepsBy(CK.bulk, 63.8, 0.5), [-1, 1], (x, u) => [x, y0, u * halfW(x, y0, 0.05)], { flip: true }), gridGeo(stepsBy(CK.bulk, 63.8, 0.5), [-1, 1], (x, u) => [x, y0 - 0.05, u * halfW(x, y0, 0.05)]));
  /* Business: 1-2-1 Suiten */
  let nb = 0, ne = 0;
  for (let x = 9.0; x < 21.6; x += 1.15) [[2.3, 0.62], [0.42, 0.55], [-0.42, 0.55], [-2.3, 0.62]].forEach(q => { const z = q[0]; if (Math.abs(z) > 2 && halfW(x, y0 + 0.6) < 2.75) return; BUS.push(rbox(0.95, 0.12, q[1], 0.04, x, y0 + 0.48, z), rbox(0.16, 0.7, q[1], 0.04, x + 0.42, y0 + 0.86, z), box(1.05, 1.05, 0.05, x - 0.05, y0 + 0.52, z + (z > 0 ? -1 : 1) * (q[1] / 2 + 0.03))); nb++; });
  /* Economy 3-4-3 */
  const EZ = [2.5, 2.04, 1.58, 0.69, 0.23, -0.23, -0.69, -1.58, -2.04, -2.5];
  const HEAD = [], LEGS = [];
  const eco = (xa, xb) => { for (let x = xa; x < xb; x += 0.79) EZ.forEach(z => { if (halfW(x, y0 + 0.9) < Math.abs(z) + 0.3) return; ECO.push(rbox(0.46, 0.11, 0.42, 0.04, x, y0 + 0.44, z), rbox(0.09, 0.70, 0.42, 0.035, x + 0.25, y0 + 0.82, z, { rz: -0.12 })); HEAD.push(rbox(0.07, 0.17, 0.30, 0.025, x + 0.275, y0 + 1.08, z, { rz: -0.12, seg: 1 })); LEGS.push(box(0.05, 0.38, 0.05, x, y0 + 0.19, z)); ne++; }); };
  eco(25.3, 41.4); eco(44.3, 60.5);
  /* Gepäckfächer und Decke: Querschnitt als Linienzug (z, Höhe über Boden), entlang der Kabine gezogen */
  const XB0 = 10.8, XB1 = 60.9, ext = (prof, sgn, xa, xb) => gridGeo(stepsBy(xa == null ? XB0 : xa, xb == null ? XB1 : xb, 1.0), prof.map((_, i) => i), (x, i) => [x, y0 + prof[i][1], Math.sign(prof[i][0]) * Math.min(Math.abs(prof[i][0]), halfW(x, y0 + prof[i][1], 0.07)) * sgn], { flip: sgn < 0 });
  const PB = [[2.74, 1.60], [2.30, 1.60], [2.02, 1.66], [1.88, 1.82], [1.86, 2.04], [1.95, 2.17], [2.20, 2.22]], PC = [[0.74, 2.10], [0.82, 1.88], [0.72, 1.74], [0.40, 1.69], [0, 1.68], [-0.40, 1.69], [-0.72, 1.74], [-0.82, 1.88], [-0.74, 2.10]];
  const CEIL = [], LED = [];
  SIDES.forEach(sg => {
    BIN.push(ext(PB, sg));
    CEIL.push(ext(range(0, 1, 10).map(u => [lerp(1.95, 0.74, u), 2.17 + lerp(0, -0.07, u) + 0.13 * Math.sin(PI * u)]), sg));
    LED.push(box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.185, 1.93 * sg), box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.115, 0.77 * sg));
  });
  BIN.push(ext(PC, 1));
  [XB0, XB1].forEach(x => { BIN.push(box(0.04, 0.44, 1.5, x, y0 + 1.90, 0)); const zo = Math.min(2.72, halfW(x, y0 + 2.22, 0.07)); SIDES.forEach(sg => BIN.push(box(0.04, 0.6, zo - 1.88, x, y0 + 1.92, (zo + 1.88) / 2 * sg))); });
  /* Bordküchen und Toiletten an den Türen */
  [[5.35, 1.1], [7.9, 0.8], [22.3, 0.9], [24.5, 0.7], [41.55, 0.9], [43.8, 0.7], [62.95, 1.2]].forEach(q => GAL.push(box(q[1], 1.95, 2.2, q[0], y0 + 0.98, 0)));
  c.add(merge(F), c.m(0x39414f, { rough: 0.95 }), null, 'Cabin floor');
  c.add(merge(BUS), c.m(0x6b7a8c, { rough: 0.7 }), null, 'Business suites');
  c.add(merge(ECO), c.m(0x1f3c78, { rough: 0.8 }), null, 'Economy seats'); c.add(merge(HEAD), c.m(0x9fb0c8, { rough: 0.8 }), null, 'Headrests'); c.add(merge(LEGS), c.m(0x55595e, { metal: 0.6, rough: 0.4 }), null, 'Seat frames');
  const lit = (col, gi) => { const m = c.m(col, { rough: 0.7, side: T.DoubleSide, glow: col, gi }); m.userData.noHi = true; return m; };
  c.add(merge(CEIL), lit(0xf4f2ee, 0.42), null, 'Cabin ceiling');
  c.add(merge(BIN), lit(0xe9e7e2, 0.30), null, 'Overhead bins');
  c.add(merge(LED), lit(0xfff6e6, 1.4), null, 'LED light strips');
  c.add(merge(GAL), c.m(0xcfd3d6, { metal: 0.3, rough: 0.5 }), null, 'Galleys and toilets');
  c.nb = nb; c.ne = ne; c.facts[4][1] = nb + ' business suites, ' + ne + ' Economy seats';
})();

c = comp({
  id: 'fracht', name: 'Cargo holds', short: 'Cargo', cat: 'Cabin and cargo', ata: '25-50', color: 0xc08a4e, clip: true, anchor: [18, -2.0, 1.0],
  text: 'Below the cabin floor are a forward and an aft cargo hold for containers and pallets and a bulk hold for loose baggage. The standard LD3 containers sit two abreast; roller tracks and drive rollers in the floor move them. The centre wing box and the gear bays lie between the holds.',
  facts: [['Forward cargo hold', 'up to approx. 24 LD3 (22 in the model)'], ['Aft cargo hold', 'up to approx. 20 LD3 (14 in the model)'], ['Bulk', 'aft, for loose baggage and animals'], ['Cargo doors', 'right: 2.69 m forward, 1.78 m aft']],
  parts: ['Forward cargo hold', 'Aft cargo hold', 'Bulk cargo hold', 'LD3-Container', 'Cargo floor']
});
(function () {
  const L = [], Fl = [];
  const ld3 = (x, z) => { const s = Math.sign(z), g = new T.BoxGeometry(1.53, 1.6, 1.56); g.translate(x, CFLOOR + 0.8, z); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < CFLOOR + 0.5 && Math.abs(p.getZ(i)) > Math.abs(z) + 0.5) p.setZ(i, z + s * 0.28); } g.computeVertexNormals(); return g; };
  for (let x = 9.6; x < 26.5; x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  for (let x = 45.4; x < 56.5; x += 1.6) [-0.82, 0.82].forEach(z => L.push(ld3(x, z)));
  Fl.push(box(18.0, 0.05, 2 * halfW(18, CFLOOR), 18.0, CFLOOR - 0.03, 0), box(13.6, 0.05, 2 * halfW(51, CFLOOR), 51.6, CFLOOR - 0.03, 0));
  c.add(merge(L), c.m(0xb9bec4, { metal: 0.6, rough: 0.45 }), null, 'LD3-Container');
  c.add(merge(Fl), c.m(0x55595e, { rough: 0.9 }), null, 'Cargo floor');
})();
/* ====================== SYSTEME ====================== */
const FLOW = (function () {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 4; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 0);
  g.addColorStop(0, '#000'); g.addColorStop(0.5, '#000'); g.addColorStop(0.78, '#fff'); g.addColorStop(0.86, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 128, 4); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.7, 1); return t;
})();
const FLOWMATS = [];
function flowMat(cc, col, key, o) { const m = cc.m(col, Object.assign({ metal: 0.35, rough: 0.45, glow: col, gi: 0 }, o)); m.emissiveMap = FLOW; m.userData.flowKey = key; FLOWMATS.push(m); return m; }
const onW = (s, f, h, side) => sideV(fv(W, s, f, h || 0), side || 1);
const engP = (x, y, z, side) => V(XE + x, YE + y, ZE * side + z * side);
const RT = 0.06;                                 // Rohrdicke im Modell (übertrieben, damit man sie sieht)

/* ====================== KRAFTSTOFF ====================== */
c = comp({
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [36, -1.4, 15],
  text: 'The 777-9 holds about 197,000 litres of fuel in three tanks: one main tank in each wing and the centre tank in the centre wing box, which extends into the wing roots. Outboard are the surge tanks. Each main tank has two boost pumps, the centre tank two stronger override pumps that feed first. Via crossfeed valves any tank can supply any engine. A fuel jettison system dumps fuel at the wingtips in an emergency to get down to landing mass.',
  facts: [['Usable fuel', '197 356 L (157 t)'], ['Tanks', '2 main tanks, centre tank, 2 surge tanks'], ['Pumps', '2 per main tank, 2 override pumps in the centre tank'], ['Fuel jettison', 'Nozzles near the wing tips'], ['Refuelling', 'Pressure refuelling under the left wing']],
  parts: ['Main tanks', 'Centre tank', 'Vent tanks', 'Feed pumps', 'Crossfeed valves', 'Fuel jettison nozzles', 'APU line', 'Refuelling station']
});
const FUEL = { plane: new T.Plane(V(0, -1, 0), 0) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; mFuel.userData.fuel = true;
  [[0, 7.5, 'Centre tank'], [7.55, 27.4, 'Main tank'], [27.45, 30.6, 'Vent tank']].forEach((t, i) => {
    const gb = both(foilGeo(W, stepsBy(t[0], t[1], 0.9), 0.14, 0.64, { sc: 0.86, nF: 8 }));
    c.add(gb, shell, null, t[2] + (i ? ' (left and right)' : '')); if (i < 2) c.add(gb, mFuel, null, t[2] + ', fuel');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const pump = onW(8.4, 0.2, -0.7, side);
    L.push(tube([pump, onW(ZE - 0.5, 0.2, -0.7, side), onW(ZE, 0.15, -0.6, side), engP(6.5, 2.0, 0, side), engP(5.0, 1.6, 0.0, side), engP(4.2, 1.15, 0.3, side)], RT));
    P.push(cyl(0.12, 0.12, 0.35, 'x', pump.x, pump.y, pump.z, 12), cyl(0.12, 0.12, 0.35, 'x', pump.x + 0.5, pump.y, pump.z, 12));
    L.push(tube([onW(9.5, 0.62, -0.7, side), onW(30.4, 0.62, -0.7, side), onW(31.2, 0.85, -0.9, side)], RT * 0.7));   // Schnellablassleitung
    P.push(cyl(0.08, 0.04, 0.4, 'x', onW(31.2, 0.95, -1, side).x, onW(31.2, 0.95, -1, side).y, onW(31.2, 0.95, -1, side).z, 10));
  });
  L.push(tube([onW(8.4, 0.2, -0.7, 1), V(33.5, -2.6, 1.2), V(33.5, -2.6, -1.2), onW(8.4, 0.2, -0.7, -1)], RT));         // Querspeiseleitung
  L.push(tube([V(33.5, -2.6, 1.2), V(36, -2.7, 1.5), V(46, -2.5, 1.5), V(60, -1.6, 1.2), V(67, -0.3, 0.8), V(69.9, 0.75, 0.3)], RT * 0.7));   // APU-Leitung
  const rc = onW(16.0, 0.3, -1, 1);
  L.push(tube([rc, onW(14.0, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, 1), onW(4.0, 0.35, -0.6, -1), onW(16, 0.35, -0.6, -1)], RT * 0.8));
  c.add(merge(L), mL, null, 'Fuel lines');
  P.push(box(0.7, 0.12, 0.5, rc.x, rc.y - 0.05, rc.z), cyl(0.2, 0.2, 0.3, 'z', 33.5, -2.6, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps, valves, refuelling station');
})();

/* ====================== HYDRAULIK: LINKS, MITTE, RECHTS ====================== */
const HYD = [
  { id: 'hyd_l', name: 'Left hydraulics', short: 'Hyd L', col: 0x3fbf5f, k: 0,
    text: 'The left system has an engine-driven pump (EDP) on the left GE9X and an electric AC motor pump (ACMP) as demand pump. It supplies flight control actuators and the left thrust reverser.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', 'EDP left, ACMP'], ['Users', 'Flight controls, left thrust reverser']], parts: ['Engine-driven pump', 'Electric pump', 'Reservoir', 'Lines'] },
  { id: 'hyd_c', name: 'Centre hydraulics', short: 'Hyd C', col: 0x4d7dff, k: 1,
    text: 'The centre system is the largest: two electric pumps (ACMP) and two air-driven pumps (ADP) running on bleed air, plus the ram air turbine (RAT) in the right wing-to-body fairing as emergency supply. It operates the landing gear, nose wheel steering, slats and flaps, the alternate brakes and flight control actuators.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', '2 ACMPs, 2 ADPs (bleed air), RAT'], ['Users', 'Landing gear, steering, slats, flaps, alternate brakes, control surfaces']], parts: ['Electric pumps', 'Air-driven pumps', 'Ram air turbine (RAT)', 'Reservoir', 'Lines'] },
  { id: 'hyd_r', name: 'Right hydraulics', short: 'Hyd R', col: 0xffd23f, k: 2,
    text: 'The right system has an engine-driven pump on the right GE9X and an electric demand pump. It supplies the normal brakes, flight control actuators and the right thrust reverser. Every control surface hangs on at least two of the three systems.',
    facts: [['Pressure', '3 000 psi (207 bar)'], ['Pumps', 'EDP right, ACMP'], ['Users', 'Normal brakes, flight controls, right thrust reverser']], parts: ['Engine-driven pump', 'Electric pump', 'Reservoir', 'Lines'] }
];
const RAT = {};
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: h.short, cat: 'Systems', ata: '29', color: h.col, clip: true, vis: false, anchor: h.k === 0 ? [44, -1.0, 12] : h.k === 1 ? [42, -2.9, 1.6] : [44, -1.0, -12], text: h.text, facts: h.facts, parts: h.parts });
  const mL = flowMat(c, h.col, h.id), L = [], P = [], f = 0.70 + h.k * 0.025, dy = (h.k - 1) * 0.12;
  const wingRun = side => [onW(SB + 0.3, f, -0.3, side), onW(12, f, -0.3, side), onW(20, f + 0.01, -0.3, side), onW(29, f + 0.02, -0.3, side)];
  const trunk = [V(37.5, -2.4 + dy, 0.4 * (1 - h.k)), V(46, -2.55 + dy, 0.4 * (1 - h.k)), V(58, -1.8 + dy, 0.3 * (1 - h.k)), V(66, 0.2 + dy, 0.2 * (1 - h.k)), V(69.0, 0.9 + dy, 0)];
  L.push(tube(trunk, RT)); L.push(tube([V(69.0, 0.9 + dy, 0), V(69.6, 2.5, 0.1 * (h.k - 1)), fv(VT, 3 + h.k * 2.5, fRud(3 + h.k * 2.5) - 0.03, 0)], RT * 0.8));
  SIDES.forEach(s => L.push(tube([V(69.0, 0.9 + dy, 0), sideV(fv(HT, 2.5 + h.k * 2.5, 0.68, 0), s)], RT * 0.8)));
  if (h.k !== 1) {
    const side = h.k === 0 ? 1 : -1;
    L.push(tube([engP(3.2, -1.25, 0.2, side), engP(5.5, 1.7, 0.15, side), engP(8.0, 1.95, 0, side), onW(ZE, f, -0.3, side)].concat(wingRun(side).slice(1)), RT));
    L.push(tube([onW(ZE, f, -0.3, side), onW(6.5, f, -0.3, side), V(37.5, -2.4 + dy, 0.4 * (1 - h.k))], RT));
    SIDES.forEach(s => s !== side && L.push(tube(wingRun(s), RT * 0.8)));
    P.push(cyl(0.18, 0.18, 0.45, 'x', XE + 3.2, YE - 1.25, (ZE + 0.2) * side, 14));
    P.push(cyl(0.3, 0.3, 0.8, 'x', 36.5, -2.4, side * 1.4, 16));
  } else {
    SIDES.forEach(s => L.push(tube(wingRun(s).slice(0, 2).reverse().concat([V(37.5, -2.4 + dy, 0)]), RT)));
    SIDES.forEach(s => L.push(tube([V(37.5, -2.4 + dy, 0), V(MG.x, -2.1, (MG.z - 1.2) * s)], RT * 0.8)));
    L.push(tube([V(37.5, -2.4 + dy, 0), V(30, -2.8, 0), V(15, -2.9, 0.3), V(6.5, -2.4, 0.3), V(NG.xt, NG.top, 0.2)], RT * 0.8));
    SIDES.forEach(s => L.push(tube([V(33, -2.6, 0), onW(4, 0.08, -0.4, s), onW(28, 0.08, -0.4, s)], RT * 0.7)));
    P.push(cyl(0.3, 0.3, 0.8, 'x', 36.5, -2.6, 0, 16), cyl(0.2, 0.2, 0.5, 'x', 33.8, -2.7, 1.0, 12), cyl(0.2, 0.2, 0.5, 'x', 33.8, -2.7, -1.0, 12));
    /* Stauluftturbine im rechten Flügel-Rumpf-Übergang: liegt eingefahren nach vorn in der Verkleidung, klappt nach unten aus */
    const A0 = V(42.6, -2.75, -2.2), p = pivot(c.g, V(42.6, -2.75, -2.6), V(42.6, -2.75, -1.8), 1);
    const g = merge([rod(A0, V(42.6, -4.2, -2.2), 0.08, 10), cyl(0.18, 0.18, 0.4, 'x', 42.5, -4.3, -2.2, 14), sph(0.16, 42.25, -4.3, -2.2, 1.2, 1, 1)]);
    c.add(g, c.m(0x6b737b, { metal: 0.7, rough: 0.4 }), p.inner, 'Ram air turbine (RAT)');
    const bl = new T.Group(); bl.position.set(42.25, -4.3, -2.2); p.inner.add(bl);
    c.add(merge([box(0.04, 1.2, 0.16, 0, 0, 0), box(0.04, 0.16, 1.2, 0, 0, 0)]), c.m(0x30353a, { rough: 0.5 }), bl, 'RAT propeller');
    RAT.g = p; RAT.blades = bl;
  }
  c.add(merge(L), mL, null, 'Hydraulic lines');
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps and reservoirs');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrical system', short: 'Electrics', cat: 'Systems', ata: '24', color: 0x9b8cff, clip: true, vis: false, anchor: [9, -1.6, 1.6],
  text: 'Each GE9X drives a main generator (IDG) with 115 V AC, plus the APU generator. An electrical load management system (ELMS from GE) distributes the power and sheds non-essential loads when power is short; according to GE it handles about 30% more power than on the 777. Two backup generators on the engines (twice as strong as on the 777) and the ram air turbine safeguard the flight controls. The equipment is in the electronics bay at the front under the cockpit.',
  facts: [['Main generators', '2 IDGs, plus APU generator'], ['Backup', '2 backup generators, RAT, batteries'], ['Distribution', 'ELMS (GE), 115 V AC, 28 V DC'], ['External power', '2 receptacles under the nose'], ['Electronics bay', 'below the cockpit']],
  parts: ['Generators', 'Backup generators', 'APU generator', 'Electronics bay', 'Main lines', 'Batterie']
});
(function () {
  const mL = flowMat(c, 0x9b8cff, 'elec'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(cyl(0.3, 0.3, 0.6, 'x', XE + 3.6, YE - 1.3, (ZE - 0.35) * side, 16), cyl(0.2, 0.2, 0.4, 'x', XE + 4.3, YE - 1.25, (ZE - 0.45) * side, 14));
    L.push(tube([engP(3.6, -1.3, -0.35, side), engP(5.8, 1.6, -0.1, side), engP(8.5, 2.0, 0, side), onW(ZE, 0.12, -0.2, side), onW(4, 0.12, -0.2, side), V(28, -1.4, 1.0 * side), V(15, -1.0, 1.6 * side), V(9.5, -1.2, 1.2 * side)], RT * 0.8));
  });
  L.push(tube([V(70.3, 0.85, 0.3), V(66, 0.0, 1.2), V(50, -0.5, 2.2), V(30, -0.4, 2.4), V(12, -0.6, 2.0), V(9.5, -1.2, 1.2)], RT * 0.8));
  L.push(tube([V(9.5, -1.2, 0), V(9, -0.7, 0.5), V(4.2, -0.7, 0.8), V(2.2, -0.2, 0.7)], RT * 0.7));
  for (let i = 0; i < 6; i++) P.push(box(0.55, 1.3, 0.5, 8.2 + (i % 3) * 0.65, -1.4, i < 3 ? 0.65 : -0.65));
  P.push(box(0.5, 0.3, 0.4, 7.6, -1.95, 0), cyl(0.18, 0.18, 0.35, 'x', 70.1, 0.9, 0.45, 14));
  c.add(merge(L), mL, null, 'Main lines'); c.add(merge(P), c.m(0x4a4f5a, { metal: 0.5, rough: 0.5 }), null, 'Generators and electronics bay');
})();

/* ====================== ZAPFLUFT, KLIMA, APU ====================== */
c = comp({
  id: 'zapfluft', name: 'Bleed air and anti-ice', short: 'Bleed air', cat: 'Systems', ata: '36', color: 0xf0663c, clip: true, vis: false, anchor: [33, -0.6, 8.8],
  text: 'Unlike the 787, the 777X still uses bleed air: hot compressed air is taken from the high-pressure compressor of the GE9X, cooled in the precooler on the pylon and led through ducts in the wing leading edge to the centre of the fuselage. There it feeds the air conditioning packs, the air-driven hydraulic pumps and tank pressurisation. A branch heats the slats (wing anti-ice); the inlet lips are heated separately. On the ground the APU supplies the bleed air.',
  facts: [['Source', 'GE9X HP compressor, APU on the ground'], ['Precooler', 'in the pylon'], ['Users', 'Packs, ADPs, wing and engine anti-ice'], ['Unlike the 787', 'the 787 is bleedless']],
  parts: ['Bleed valves', 'Precooler', 'Lines in the leading edge', 'Crossfeed', 'Slat anti-ice duct']
});
(function () {
  const mL = flowMat(c, 0xf0663c, 'bleed'), mW = flowMat(c, 0xff8d6a, 'wai'), L = [], A = [], P = [];
  SIDES.forEach(side => {
    L.push(tube([engP(4.8, 0.9, 0, side), engP(6.8, 1.8, 0, side), engP(8.2, 2.05, 0, side), onW(ZE, 0.08, 0.1, side), onW(6, 0.08, 0.1, side), onW(SB, 0.1, 0, side), V(31.5, -2.2, 1.2 * side)], RT * 1.2));
    P.push(box(0.8, 0.45, 0.5, XE + 7.2, YE + 2.05, ZE * side));
    A.push(tube([onW(11.4, 0.06, 0.2, side), onW(31.5, 0.06, 0.2, side)], RT * 0.8));
  });
  L.push(tube([V(31.5, -2.2, 1.2), V(31.5, -2.2, -1.2)], RT * 1.2));
  L.push(tube([V(31.5, -2.2, 0), V(40, -2.5, 0.6), V(55, -2.2, 0.6), V(64, -0.6, 0.5), V(69.8, 0.7, 0.4)], RT));
  c.add(merge(L), mL, null, 'Bleed ducts'); c.add(merge(A), mW, null, 'Slat anti-ice'); c.add(merge(P), c.m(0x707880, { metal: 0.7, rough: 0.4 }), null, 'Precooler');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x56c2f0, clip: true, vis: false, anchor: [31.5, -2.9, -2.4],
  text: 'Two air conditioning packs under the belly fairing cool the bleed air in air cycle machines with turbine and heat exchangers. In the mix manifold it is mixed with filtered cabin air and distributed via risers into the ceiling ducts. The 777X keeps the cabin altitude at 6,000 ft and humidifies the air more than the 777. Outflow valves at the rear control the pressure.',
  facts: [['Packs', '2 under the centre wing'], ['Cabin pressure altitude', '6 000 ft (777: 8 000 ft)'], ['Air mixing', 'about 50 % fresh air, HEPA filters'], ['Zones', 'several temperature zones']],
  parts: ['Air conditioning packs', 'Mixer unit', 'Risers', 'Ceiling ducts', 'Outflow valves']
});
(function () {
  const mL = flowMat(c, 0x56c2f0, 'pack'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(rbox(3.0, 0.9, 1.3, 0.15, 31.6, -2.85, 1.6 * side));
    L.push(tube([V(31.6, -2.4, 1.6 * side), V(30.2, -1.5, 0.6 * side), V(29.6, -1.1, 0)], RT * 1.2));
    L.push(tube([V(29.6, -1.1, 0), V(29.4, -0.7, 2.7 * side), V(29.4, 2.0, 2.2 * side), V(29.4, 2.45, 1.2 * side), V(9, 2.45, 1.2 * side)], RT * 1.1));
    L.push(tube([V(29.4, 2.45, 1.2 * side), V(63.5, 2.45, 1.2 * side)], RT * 1.1));
  });
  P.push(box(1.0, 0.8, 1.2, 29.6, -1.2, 0));
  c.add(merge(L), mL, null, 'Air distribution'); c.add(merge(P), c.m(0x8aa1b0, { metal: 0.5, rough: 0.5 }), null, 'Packs and mixer unit');
})();
c = comp({
  id: 'apu', name: 'Auxiliary power unit (APU)', short: 'APU', cat: 'Systems', ata: '49', color: 0xc77dff, clip: true, anchor: [70.6, 1.3, 1.1],
  text: 'A small gas turbine (auxiliary power unit) sits in the tail cone. On the ground it supplies electricity and bleed air for air conditioning and engine starting; in flight it serves as a backup, also for ETOPS long-haul flights over water. Before starting, the inlet door opens; the exhaust leaves the aircraft through the opening on the left at the tail edge. A firewall separates it from the fuselage.',
  facts: [['Position', 'Tail cone, behind the pressure bulkhead'], ['Power', 'Electricity and bleed air on the ground'], ['Exhaust', 'Exhaust on the left of the tail cone'], ['ETOPS', 'Can be started in flight']],
  parts: ['Gas turbine', 'Generator', 'Inlet flap', 'Exhaust pipe', 'Firewall']
});
const APU = {};
(function () {
  const m = c.m(0x8d949b, { metal: 0.8, rough: 0.35 });
  c.add(merge([cyl(0.42, 0.42, 1.4, 'x', 70.7, 0.95, 0, 20), cyl(0.26, 0.42, 0.5, 'x', 71.65, 0.95, 0, 18), tube([V(71.85, 0.95, 0), V(72.6, 1.0, 0.05), V(73.3, 1.08, 0.2), V(73.75, 1.12, 0.36)], 0.17, { rs: 12 })]), m, null, 'Gas turbine and exhaust pipe');
  c.add(box(0.05, 1.8, 2.0, 69.6, 1.0, 0), c.m(0x9a7b60, { rough: 0.6 }), null, 'Firewall');
  const xa = 69.9, xb = 71.0, tA = 0.62, p = pivot(c.g, fv3(xb, tA, 0.01), fv3(xb, tA + 0.32, 0.01), 1);
  c.add(gridGeo(range(xa, xb, 6), range(tA, tA + 0.32, 6), (x, t) => fpt(x, t, 0.012)), c.m(0xf6f7f8, paint()), p.inner, 'Inlet flap');
  APU.flap = p;
})();

/* ====================== LICHT UND SENSOREN ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xffe066, anchor: [50.6, 2.6, 36],
  text: 'Navigation lights (red left, green right, white aft) sit at the outer end of the fixed wing, just inboard of the folding tips. In addition white strobes flash, and red beacons on the top and bottom of the fuselage show that engines are running or about to start. Landing and taxi lights sit in the wing root and on the nose gear.',
  facts: [['Navigation lights', 'red left, green right, white aft'], ['Beacons', 'top and bottom, red'], ['Strobes', 'Wings and tail, white'], ['Lights', 'Wing root, nose gear']],
  parts: ['Navigation lights', 'Strobes', 'Beacons', 'Landing lights']
});
const LIGHTS = [];
const GLOW = (function () { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const q = cv.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); return new T.CanvasTexture(cv); })();
(function () {
  const lamp = (pos, col, kind, parent) => {
    const m = c.m(col, { glow: col, gi: 0.15, rough: 0.3 }); m.userData.noHi = true;
    const me = c.add(sph(0.06, pos.x, pos.y, pos.z, 1, 1, 1, 12, 8), m, parent, kind === 'nav' ? 'Navigation light' : kind === 'strobe' ? 'Strobe' : kind === 'beacon' ? 'Beacon' : 'Lights', { cast: false });
    const sm = new T.SpriteMaterial({ map: GLOW, color: col, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    const sp = new T.Sprite(sm); sp.position.copy(pos); sp.scale.set(1.0, 1.0, 1); sp.visible = false; (parent || c.g).add(sp);
    LIGHTS.push({ m, sp, kind });
  };
  SIDES.forEach(side => {
    /* Positionslicht vorn am Ende des festen Flügels (vor dem Klappgelenk), Strobe an der Hinterkante */
    lamp(sideV(fv(W, FOLD - 0.30, 0, 0), side).add(V(-0.05, 0, 0)), side > 0 ? 0xff2a2a : 0x2aff5a, 'nav'); lamp(sideV(fv(W, FOLD - 0.30, 1, 0), side).add(V(0.05, 0, 0)), 0xffffff, 'strobe');
    lamp(sideV(fv(W, SB + 0.75, 0.012, 0), side).add(V(-0.03, 0, 0)), 0xfff3d0, 'land');
  });
  lamp(V(LEN + 0.07, 1.25, 0), 0xffffff, 'strobe'); lamp(V(40, 3.14, 0), 0xff2020, 'beacon'); lamp(V(36, -3.43, 0), 0xff2020, 'beacon');
  lamp(V(NG.x + 0.3, -3.4, 0), 0xfff3d0, 'land');
})();
c = comp({
  id: 'sensoren', name: 'Air data sensors', short: 'Sensors', cat: 'Avionics and lights', ata: '34', color: 0x7ee0c2, anchor: [3.0, -0.5, 2.3],
  text: 'At the nose, pitot probes measure total pressure, static ports the ambient pressure, and angle-of-attack sensors and temperature probes the state of the air. From these the air data computers calculate airspeed, altitude, Mach number and angle of attack for the displays and the fly-by-wire.',
  facts: [['Pitot probes', '3, heated'], ['Angle-of-attack sensors', '2'], ['Temperature probes', 'TAT-Sonde'], ['Computers', 'Air data and inertial reference system']],
  parts: ['Pitot probes', 'Angle-of-attack sensors', 'Static ports', 'TAT-Sonde']
});
(function () {
  const P = [], mS = c.m(0x9aa3ab, { metal: 0.9, rough: 0.25 });
  [[2.85, -0.30, 1], [2.85, -0.72, 1], [2.85, -0.30, -1], [2.85, -0.72, -1]].forEach(q => { const t = tOf(q[0], q[1], q[2]), a = fv3(q[0], t, 0), b = fv3(q[0], t, 0.22); P.push(rod(a, b, 0.025, 6), rod(b, b.clone().add(V(-0.25, 0, 0)), 0.018, 6)); });
  SIDES.forEach(side => { const t = tOf(3.85, -0.85, side), a = fv3(3.85, t, 0), b = fv3(3.85, t, 0.12); P.push(rod(a, b, 0.02, 6), box(0.16, 0.02, 0.06, b.x - 0.05, b.y, b.z)); });
  c.add(merge(P), mS, null, 'Pitot probes and angle-of-attack sensors');
})();

/* ====================== STRUKTUR (Spanten) ====================== */
c = comp({
  id: 'struktur', name: 'Fuselage structure', short: 'Frames', cat: 'Structure', ata: '53-10', color: 0x8fa3b5, vis: false, clip: true, anchor: [52, 2.4, 2.6],
  text: 'Frames about 0.6 m apart give the fuselage its shape, and longitudinal stringers stiffen the skin. The cabin floor rests on floor beams, with the cargo floor below. At the front the pressure bulkhead behind the radome, and at the rear a domed pressure bulkhead ahead of the tail cone, close off the pressurised area.',
  facts: [['Frame spacing', 'approx. 0.6 m'], ['Pressure bulkheads', 'flat at the front, domed at the rear'], ['Differential pressure', 'approx. 0.6 bar']], parts: ['Frames', 'Stringers', 'Floor beams', 'Pressure bulkheads']
});
(function () {
  const F = [];
  for (let x = 2.2; x < 73; x += 1.2) F.push(gridGeo([0, 1], TS.filter((_, i) => i % 2 === 0), (k, t) => fpt(x + k * 0.05, t, -0.05)));
  [-PI / 2 + 0.4, -0.2, 0.3, 0.9, PI / 2, PI - 0.9, PI - 0.3, PI + 0.2].forEach(t => F.push(gridGeo(stepsBy(2.2, 66, 1.0), [0, 1], (x, k) => fpt(x, t + k * 0.02, -0.04))));
  F.push(lathe(range(0, 1, 10).map(u => [2.36 * Math.sin(u * PI / 2) + 0.01, 64.2 + 0.9 * Math.cos(u * PI / 2)]), 32, 'x').scale(1, 1.04, 1).translate(0, 0.46, 0));
  c.add(merge(F), c.m(0x8fa3b5, { metal: 0.5, rough: 0.45 }));
})();
/* ====================== BEDIENUNG UND DARSTELLUNG ====================== */
let dirty = true;
const S = { sel: null, hit: '', cut: 'aus', cutX: 30, labels: false, preset: 'aussen', view: 'home', inside: false, mode: 'model', stop: null, lblOnly: null, cmp: false };
const SELC = lin(0x5c3c00);
comps.forEach(c => {
  const set = new Set();
  c.g.traverse(o => { if (o.isMesh) { o.userData.c = c; o.userData.cs0 = o.castShadow; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => set.add(m)); } });
  c.all = Array.from(set);
  c.mats = c.all.filter(m => m.isMeshStandardMaterial);
  c.mats.forEach(m => { m.userData.e0 = m.emissive.clone(); m.userData.o0 = { t: m.transparent, o: m.opacity, d: m.depthWrite }; });
  if (c.clip) c.all.forEach(m => { m.clipShadows = true; if (!m.clippingPlanes) m.clippingPlanes = []; });
});
LIGHTS.forEach(l => { l.m.userData.noHi = true; });
if (RAT.g) byId.verkleidung.g.add(RAT.g.g);

function applyGhost(c) {
  c.mats.forEach(m => {
    const o = m.userData.o0;
    if (o.env == null) { o.env = m.envMapIntensity; o.cc = m.clearcoat || 0; o.at = m.alphaTest || 0; }
    if (c.ghost) { m.transparent = true; m.opacity = Math.min(o.o, 0.2); m.depthWrite = false; m.envMapIntensity = 0.25; m.alphaTest = o.at ? 0.02 : 0; if (m.isMeshPhysicalMaterial) m.clearcoat = 0; }
    else { m.transparent = o.t; m.opacity = o.o; m.depthWrite = o.d; m.envMapIntensity = o.env; m.alphaTest = o.at; if (m.isMeshPhysicalMaterial) m.clearcoat = o.cc; }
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
function applyVis() {
  comps.forEach(c => { c.g.visible = c.vis; if (c.row) { c.chk.checked = c.vis; c.row.classList.toggle('off', !c.vis); c.ghBtn.setAttribute('aria-pressed', c.ghost); } });
  syncPresets(); syncLegend(); shadowDirty = true; dirty = true;
}
const CUTS = { aus: [], laengs: [new T.Plane(V(0, 0, -1), 0.3)], oben: [new T.Plane(V(0, -1, 0), 1.08)], quer: [new T.Plane(V(1, 0, 0), -30)] };
function applyCut() {
  const pl = CUTS[S.cut]; CUTS.quer[0].constant = -S.cutX;
  comps.forEach(c => { if (c.clip) c.all.forEach(m => { m.clippingPlanes = m.userData.fuel ? [FUEL.plane].concat(pl) : pl; m.needsUpdate = true; }); });
  $('cutX').hidden = S.cut !== 'quer';
  syncBar(); shadowDirty = true; dirty = true;
}

/* ---------- Bauteilliste ---------- */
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
const SKINS = ['rumpf', 'radom', 'verkleidung', 'tueren', 'fluegel', 'fluegelspitze', 'hoehenleitwerk', 'seitenleitwerk', 'gondel'];
const CTRL = ['vorfluegel', 'klappen', 'flaperon', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder'];
const SYS = ['kraftstoff', 'hyd_l', 'hyd_c', 'hyd_r', 'elektrik', 'zapfluft', 'klima', 'apu', 'struktur', 'fluegelstruktur'];
const GEARS = ['hauptfahrwerk', 'bugfahrwerk'], ENGS = ['triebwerk', 'pylone'];
const PRESETS = [
  { id: 'aussen', name: 'Exterior', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'aus', view: 'home' },
  { id: 'roentgen', name: 'X-ray', vis: without(ALL, ['struktur', 'fluegelstruktur', 'kabine']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'struktur', name: 'Structure', vis: ['rumpf', 'struktur', 'fluegelstruktur', 'fluegel', 'fluegelspitze', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung', 'gondel'].concat(CTRL, GEARS, ENGS), ghost: ['rumpf', 'fluegel', 'fluegelspitze', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung'], cut: 'aus', view: 'home' },
  { id: 'hydraulik', name: 'Hydraulics', vis: SKINS.concat(CTRL, GEARS, ['triebwerk', 'pylone', 'hyd_l', 'hyd_c', 'hyd_r']), ghost: SKINS, cut: 'aus', view: 'top' },
  { id: 'kraftstoff', name: 'Fuel', vis: SKINS.concat(['triebwerk', 'pylone', 'kraftstoff', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'luft', name: 'Air and electricity', vis: SKINS.concat(['triebwerk', 'pylone', 'zapfluft', 'klima', 'elektrik', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kabine', name: 'Cabin', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'oben', view: 'top' },
  { id: 'triebwerk', name: 'GE9X open', vis: without(ALL, SYS).concat(['apu']), ghost: ['gondel'], cut: 'aus', view: 'eng' },
  { id: 'spitze', name: 'Wingtip', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'aus', view: 'tip' }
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
  home: { dir: [-0.76, 0.17, 0.62], t: [36, 0.8, 0], span: 62, vspan: 26 }, side: { dir: [0, 0.03, 1], t: [38.4, 2.6, 0], span: 80, vspan: 30 },
  top: { dir: [0.0001, 1, 0.012], t: [38.4, 0, 0], span: 78 }, front: { dir: [-1, 0.1, 0.06], t: [30, 2.5, 0], span: 74, vspan: 30 },
  rear: { dir: [1, 0.22, 0.34], t: [40, 3, 0], span: 72, vspan: 34 }, eng: { dir: [-0.78, 0.12, 0.62], t: [XE + 3.2, YE + 0.2, ZE], span: 12.5 },
  tip: { dir: [-0.66, 0.2, 0.72], t: [W.le(FOLD) + 1.8, W.yr(FOLD) + 1.5, FOLD - 0.6], span: 13 }, gear: { dir: [-0.55, 0.05, 0.84], t: [MG.x, -3.6, MG.z], span: 9 },
  hl: { dir: [0.72, 0.34, 0.6], t: [44.5, 0.4, 17], span: 26 },
  cockpit: { pos: [CK.bulk - 0.35, CK.eyeY + 0.15, -0.02], t: [CK.panelX - 0.5, CK.eyeY - 0.45, 0], fov: 70 }, pilot: { pos: [CK.eyeX, CK.eyeY, CK.eyeZ], t: [CK.eyeX - 3, CK.eyeY - 1.12, CK.eyeZ * 0.55], fov: 72 },
  cabin: { pos: [60.7, FLOOR + 1.62, 1.13], t: [20, FLOOR + 0.9, 1.0], fov: 66 }
};
let camAnim = null;
function flyTo(pos, tgt, dur) {
  if (REDUCED || dur === 0) { camera.position.copy(pos); controls.target.copy(tgt); camAnim = null; dirty = true; return; }
  camAnim = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, k: 0, dur: dur || 1.2 };
}
function stepCam(dt) {
  if (!camAnim) return false;
  camAnim.k = Math.min(1, camAnim.k + dt / camAnim.dur); const e = sstep(0, 1, camAnim.k);
  camera.position.lerpVectors(camAnim.p0, camAnim.p1, e); controls.target.lerpVectors(camAnim.t0, camAnim.t1, e);
  if (camAnim.k >= 1) camAnim = null; return true;
}
function distFor(span, vspan) {
  const vf = camera.fov * D2R / 2, hf = Math.atan(Math.tan(vf) * camera.aspect);
  return Math.max(span / 2 / Math.tan(hf), (vspan || span) / 2 / Math.tan(vf)) * 1.06 + span * 0.06;
}
function setInside(on) {
  S.inside = on; document.body.classList.toggle('inside', on);
  camera.near = on ? 0.03 : 0.1; camera.updateProjectionMatrix();
  controls.minDistance = on ? 0.02 : 0.4; controls.maxDistance = on ? 2.0 : 300; controls.maxPolarAngle = on ? PI * 0.97 : PI * 0.6;
  controls.rotateSpeed = on ? 0.45 : 0.7;
}
function goView(v, dur) {
  const w = VIEWS[v]; if (!w) return; S.view = v;
  const inside = !!w.pos; if (inside || S.inside) dur = 0;
  if (inside) {
    ['rumpf', 'tueren', 'cockpit', 'kabine'].forEach(id => { const c = byId[id]; c.vis = true; if (c.ghost) { c.ghost = false; applyGhost(c); } });
    if (S.cut !== 'aus') { S.cut = 'aus'; applyCut(); }
    S.preset = null; applyVis();
  }
  setInside(inside);
  const fov = inside ? w.fov : 30; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  if (inside) { const p = V(w.pos[0], w.pos[1], w.pos[2]), t = V(w.t[0], w.t[1], w.t[2]); flyTo(p, p.clone().addScaledVector(t.sub(p).normalize(), 0.25), dur); }
  else {
    const portrait = camera.aspect < 0.9, dd = v === 'top' && portrait ? [0.012, 1, 0.0001] : w.dir;
    const d = V(dd[0], dd[1], dd[2]).normalize(), t = V(w.t[0], w.t[1], w.t[2]); flyTo(t.clone().addScaledVector(d, v === 'top' && portrait ? distFor(74, 82) : distFor(w.span, w.vspan)), t, dur);
  }
  syncBar(); dirty = true;
}
function flyView(w, dur) {
  if (S.inside) { setInside(false); dur = 0; }
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  const d = V(w.dir[0], w.dir[1], w.dir[2]).normalize(), t = V(w.t[0], w.t[1], w.t[2]);
  flyTo(t.clone().addScaledVector(d, distFor(w.span, w.vspan)), t, dur); S.view = null; syncBar();
}
function focusComp(c) {
  if (S.inside) setInside(false);
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  const b = new T.Box3(); c.g.traverseVisible(o => { if (o.isMesh) b.expandByObject(o); });
  if (b.isEmpty()) b.setFromObject(c.g); if (b.isEmpty()) return;
  const ctr = b.getCenter(V()), size = b.getSize(V()).length();
  const dir = camera.position.clone().sub(controls.target).normalize();
  flyTo(ctr.clone().addScaledVector(dir, Math.max(4, distFor(size * 0.72))), ctr); S.view = null; syncBar();
}

/* ---------- Infokarte ---------- */
const INTRO = '<div class="ih"><h2>Choose a part</h2></div><p class="txt" style="margin-top:8px">' + (TOUCH ? 'A tap' : 'A click') + ' on a part in the model or in the list shows its function, data and components. The tick box shows or hides a system, the half circle makes it transparent. The tour at the top leads through the special features of the 777X.</p>';
const FLOWHINT = { kraftstoff: 'fuel', hyd_l: 'hyd_l', hyd_c: 'hyd_c', hyd_r: 'hyd_r', elektrik: 'elec', zapfluft: 'bleed', klima: 'pack' };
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
    ((c.id === 'triebwerk' || c.id === 'gondel') && ENG_KIT.some(E => E.kit) ? '<p class="src">The engine comes from the cutaway model <a href="' + ENG_URL + '" target="_blank" rel="noopener">' + ENG_NAME + '</a>; there every module can be cut open on its own.</p>' : '');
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
  document.querySelectorAll('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view));
  document.querySelectorAll('#cmpSeg button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.k === '1') === S.cmp));
}
$('cutSeg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; S.cut = b.dataset.c; S.preset = null;
  if (S.inside && S.cut !== 'aus') goView('home');
  applyCut(); syncPresets();
});
$('cutX').addEventListener('input', e => { S.cutX = +e.target.value; CUTS.quer[0].constant = -S.cutX; shadowDirty = true; dirty = true; });
$('lblSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.labels = b.dataset.l === '1'; syncBar(); dirty = true; });
$('camSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goView(b.dataset.v); });
$('cmpSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; setCompare(b.dataset.k === '1'); });
function setTab(t) { document.body.dataset.tab = t; document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t)); dirty = true; }
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTab(b.dataset.tab); });

/* ---------- Grössenvergleich: Umriss einer A321neo (44,51 m lang, 35,80 m Spannweite) am selben Stand ---------- */
const CMP = (function () {
  const g = new T.Group(), y = GY + 3.82, m = new T.MeshBasicMaterial({ color: 0xffb224, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide });
  const L = [];
  L.push(lathe([[0.001, 0], [0.9, 0.8], [1.6, 2.2], [1.97, 4.5], [1.98, 33], [1.6, 39], [0.9, 43], [0.3, 44.51]], 28, 'x').translate(0, y, 0));
  const wing = (sp, x0, c0, x1, c1, dy, th) => { const sh = new T.Shape(); sh.moveTo(x0, 0); sh.lineTo(x0 + c0, 0); sh.lineTo(x1 + c1, sp); sh.lineTo(x1, sp); sh.closePath(); const ge = new T.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); ge.rotateX(PI / 2); ge.translate(0, dy, 0); return ge; };
  SIDES.forEach(s => { const w = wing(17.9, 17.1, 6.1, 26.2, 1.5, y - 1.1, 0.25); if (s < 0) w.scale(1, 1, -1); L.push(w); const h = wing(6.2, 38.4, 3.9, 42.5, 1.2, y + 1.0, 0.12); if (s < 0) h.scale(1, 1, -1); L.push(h); });
  const v = wing(5.9, 36.6, 5.3, 41.8, 1.3, 0, 0.15); v.rotateX(PI / 2); v.translate(0, y + 1.9, 0); L.push(v);
  SIDES.forEach(s => L.push(cyl(1.0, 1.0, 3.6, 'x', 16.25, y - 2.05, 5.75 * s, 20)));
  const me = new T.Mesh(merge(L), m); me.renderOrder = 5; g.add(me);
  const lm = new T.LineBasicMaterial({ color: 0xffb224, transparent: true, opacity: 0.9 });
  const ed = new T.LineSegments(new T.EdgesGeometry(me.geometry, 35), lm); g.add(ed);
  g.visible = false; scene.add(g); return g;
})();
function setCompare(on) { S.cmp = on; CMP.visible = on; syncBar(); dirty = true; }

/* ---------- Flugzeugzustand ---------- */
/* 777: Klappenhebel UP, 1, 5, 15, 20, 25, 30; Vorflügel ab 1 abgedichtet (Start), ab 25 mit Spalt (Landung) */
const CONF = [[0, 0, 'UP'], [20, 0, '1'], [20, 5, '5'], [20, 15, '15'], [20, 20, '20'], [27, 25, '25'], [27, 30, '30']];
const A = {
  gear: 1, gearCmd: 1, conf: 0, slat: 0, flap: 0, sb: 0, sbCmd: 0, gs: 0, gsCmd: 0,
  roll: 0, rollCmd: 0, pitch: 0, pitchCmd: 0, yaw: 0, yawCmd: 0, ths: 2, thsCmd: 2,
  fold: 1, foldCmd: 1, flex: 0, door: 0, doorCmd: 0, eng: [false, false], thr: 0, n1: [0, 0], n2: [0, 0], ang1: [0, 0], ang2: [0, 0], rev: 0, revCmd: 0,
  apu: false, apuN: 0, apuFlap: 0, ext: false, dem: false, ratCmd: false, rat: 0, ratAng: 0, fuel: 60,
  lights: false, air: false, ias: 0, iasCmd: 0, hp: [0, 0, 0], ai: false, t: 0
};
const toward = (x, t, r) => x < t ? Math.min(t, x + r) : Math.max(t, x - r);
const run = k => A.n2[k] > 0.5;
const FS = {};
function systems(dt) {
  const any = run(0) || run(1), gen = any || A.apuN > 0.95 || A.ext, bleed = any || A.apuN > 0.95;
  const ratOn = A.rat > 0.95 && A.air;
  const tgt = [run(0) || (A.dem && gen) ? 3000 : 0, (A.dem && (gen || bleed)) || any ? 3000 : ratOn ? 2800 : 0, run(1) || (A.dem && gen) ? 3000 : 0];
  A.hp = A.hp.map((p, i) => toward(p, tgt[i], dt * (tgt[i] > p ? 2600 : 700)));
  FS.fuel = A.n2[0] > 0.05 || A.n2[1] > 0.05 || A.apuN > 0.1;
  FS.hyd_l = A.hp[0] > 1500; FS.hyd_c = A.hp[1] > 1500; FS.hyd_r = A.hp[2] > 1500;
  FS.elec = gen; FS.bleed = bleed; FS.pack = bleed; FS.wai = A.ai && any;
  if (A.air && !gen && !A.ratCmd && !A.eng[0] && !A.eng[1]) { A.ratCmd = true; syncCtl(); }
}
function poseSum() { return A.gear + A.slat + A.flap + A.sb + A.gs + A.roll + A.pitch + A.yaw + A.ths + A.fold + A.flex + A.door + A.rev + A.rat + A.apuFlap; }
function step(dt) {
  A.t += dt;
  const before = poseSum();
  A.gear = toward(A.gear, A.gearCmd, dt / 8);
  A.slat = toward(A.slat, CONF[A.conf][0], dt * 8); A.flap = toward(A.flap, CONF[A.conf][1], dt * 5);
  A.sb = toward(A.sb, A.sbCmd, dt * 1.5); A.gs = toward(A.gs, A.gsCmd, dt * 1.5);
  A.roll = toward(A.roll, A.rollCmd, dt * 2.5); A.pitch = toward(A.pitch, A.pitchCmd, dt * 2.5); A.yaw = toward(A.yaw, A.yawCmd, dt * 2.5);
  A.ths = toward(A.ths, A.thsCmd, dt * 2.5);
  if (A.air) A.foldCmd = 0;                                  // im Flug bleiben die Spitzen verriegelt
  A.fold = toward(A.fold, A.foldCmd, dt / 9);
  /* Flügelbiegung folgt dem Auftrieb: im Flug voll, im Startlauf wächst sie mit dem Quadrat der Fahrt */
  A.flex = toward(A.flex, A.air ? 1 : 0.8 * Math.pow(clamp(A.ias / 170, 0, 1), 2), dt * 0.6);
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
    A.ang1[k] = (A.ang1[k] + A.n1[k] * 3.6 * dt) % TAU; A.ang2[k] = (A.ang2[k] + A.n2[k] * 9.0 * dt) % TAU;
  }
  if (A.rat > 0.9 && A.air) A.ratAng = (A.ratAng + dt * 24) % TAU;
  A.ias = toward(A.ias, A.iasCmd, dt * 25);
  systems(dt);
  const moved = Math.abs(before - poseSum()) > 1e-7;
  applyAnim();
  const flowing = Object.keys(FS).some(k => FS[k]);
  return { moved, active: moved || A.n1[0] > 0.001 || A.n1[1] > 0.001 || A.n2[0] > 0.001 || A.n2[1] > 0.001 || A.apuN > 0.001 || A.lights || A.eng[0] || A.eng[1] || flowing || (A.rat > 0.9 && A.air) };
}
let flowT = 0;
function applyAnim() {
  ANIM.slats.forEach(p => { const k = A.slat / 27, ch = W.ch(Math.abs(p.A.z)), gap = sstep(20, 27, A.slat); setPivot(p, A.slat * D2R * p.side, V(-(0.045 + 0.02 * gap) * ch * k, -0.03 * ch * k, 0)); });
  ANIM.flaps.forEach(p => { const k = A.flap / 30; setPivot(p, -A.flap * D2R * p.side, V(0.55 * p.cf * k, -0.08 * p.cf * k, 0)); });
  const hiSpd = A.air && A.ias > 240 && A.flap < 1;
  ANIM.flaperon.forEach(p => { const down = (p.side > 0 ? A.roll : -A.roll) * 18 + Math.min(A.flap, 30) * 0.4; setPivot(p, -down * D2R * p.side); });
  ANIM.ail.forEach(p => { const down = (hiSpd ? 0 : (p.side > 0 ? A.roll : -A.roll) * 22) + Math.min(A.flap, 30) * 0.15; setPivot(p, -down * D2R * p.side); });
  const droop = 6 * Math.min(1, A.flap / 20);
  ANIM.spoil.forEach(p => {
    const up = p.side < 0 ? Math.max(0, A.roll) : Math.max(0, -A.roll); let a = 0;
    if (p.n >= 3) a = Math.max(a, up * 35); a = Math.max(a, A.sb * 30, A.gs * 60);
    setPivot(p, (a > 0.5 ? a : -droop) * D2R * p.side);
  });
  ANIM.ths.forEach(p => setPivot(p, A.ths * D2R));
  ANIM.elev.forEach(p => { const up = A.pitch > 0 ? A.pitch * 28 : A.pitch * 20; setPivot(p, up * D2R * p.side); });
  ANIM.rud.forEach(p => setPivot(p, A.yaw * 27 * D2R));
  poseGear(A.gear); poseFold(A.fold); FLEX.u.value = A.flex;
  const k1 = sstep(0, 0.3, A.door), k2 = sstep(0.25, 1, A.door);
  ANIM.doors.forEach(d => d.g.position.set(-(d.w + 0.15) * k2, 0.06 * k1, d.side * 0.35 * k1));
  ANIM.cargo.forEach(p => setPivot(p, -1.9 * sstep(0.1, 1, A.door)));
  if (RAT.g) { setPivot(RAT.g, -(1 - sstep(0, 1, A.rat)) * PI / 2); RAT.blades.rotation.x = A.ratAng; }
  if (APU.flap) setPivot(APU.flap, -0.5 * sstep(0, 1, A.apuFlap));
  ENG.forEach(E => {
    const k = E.no - 1;
    E.SPIN.forEach(o => { o.g.rotation.x = -(o.spool === 1 ? A.ang1[k] : A.ang2[k]); });
    E.setReverser(sstep(0, 1, A.rev) * (A.eng[k] || A.n2[k] > 0.3 ? 1 : 0));
  });
  RADAR.rotation.y = A.eng[0] || A.eng[1] ? Math.sin(A.t * 1.3) * 1.0 : RADAR.rotation.y * 0.9;
  const ph = A.t % 1, strobe = A.lights && (ph < 0.05 || (ph > 0.13 && ph < 0.18)), beacon = (A.lights || A.eng[0] || A.eng[1] || A.n2[0] > 0.05 || A.n2[1] > 0.05) && ((A.t * 1.1) % 1) < 0.14;
  LIGHTS.forEach(l => {
    const on = l.kind === 'strobe' ? strobe : l.kind === 'beacon' ? beacon : A.lights;
    if (l.y0 == null) l.y0 = l.sp.position.y; l.sp.position.y = l.y0 + A.flex * flexAt(l.sp.position.x, l.sp.position.z);
    l.m.emissiveIntensity = on ? 3 : 0.15; l.sp.visible = on; l.sp.material.opacity = on ? 0.9 : 0;
  });
  FLOWMATS.forEach(m => { const on = !!FS[m.userData.flowKey]; m.emissiveIntensity = on ? 1.7 : 0; });
  const gv = !A.air && !A.eng[0] && !A.eng[1], pv = A.ext && !A.air;
  if (ENV.gse.visible !== gv || ENV.gpu.visible !== pv) { ENV.gse.visible = gv; ENV.gpu.visible = pv; shadowDirty = true; }
  if (ENV.g.visible === A.air) { setAir(A.air); shadowDirty = true; }
}

/* ---------- Bedienfeld ---------- */
const PH = {
  park: { foldCmd: 1, gearCmd: 1, conf: 0, sbCmd: 0, gsCmd: 0, eng: [false, false], thr: 0, revCmd: 0, doorCmd: 0, lights: false, apu: true, dem: false, ratCmd: false, air: false, iasCmd: 0, thsCmd: 2 },
  taxi: { foldCmd: 1, gearCmd: 1, conf: 3, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.05, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 15, thsCmd: 4 },
  to: { foldCmd: 0, gearCmd: 1, conf: 3, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 1, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 160, thsCmd: 4 },
  cruise: { foldCmd: 0, gearCmd: 0, conf: 0, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.75, revCmd: 0, doorCmd: 0, lights: false, apu: false, dem: false, ratCmd: false, air: true, iasCmd: 290, thsCmd: 1 },
  ldg: { foldCmd: 0, gearCmd: 1, conf: 6, sbCmd: 0, gsCmd: 0, eng: [true, true], thr: 0.3, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: true, iasCmd: 150, thsCmd: 3 },
  roll: { foldCmd: 0, gearCmd: 1, conf: 6, sbCmd: 0, gsCmd: 1, eng: [true, true], thr: 0, revCmd: 1, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 70, thsCmd: 3 }
};
let phase = 'park';
function setPhase(p) {
  phase = p; const o = PH[p]; Object.keys(o).forEach(k => { A[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; }); A.rollCmd = A.pitchCmd = A.yawCmd = 0;
  /* im Flug laufen die Triebwerke schon: keine Anlaufphase, sonst fiele kurz der Strom aus */
  if (A.air) for (let k = 0; k < 2; k++) if (A.eng[k]) { A.n1[k] = 0.2 + 0.72 * A.thr; A.n2[k] = 0.6 + 0.4 * A.n1[k]; }
  if (A.air) { A.hp = [3000, 3000, 3000]; A.ratCmd = false; A.fold = 0; A.flex = 1; }
  syncCtl();
}
$('phases').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPhase(b.dataset.p); });
const ctl = { gear: $('gearBtn'), fold: $('foldBtn'), door: $('doorBtn'), gs: $('gsBtn'), rev: $('revBtn'), light: $('lightBtn') };
const anyCmd = () => { phase = null; syncCtl(); };
ctl.gear.addEventListener('click', () => { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) { A.air = true; A.doorCmd = 0; } anyCmd(); });
/* Flügelspitzen: nur am Boden klappbar. Der Knopf zeigt die Spitze, wenn sie nicht im Bild ist. */
ctl.fold.addEventListener('click', () => { if (A.air) return; A.foldCmd = A.foldCmd ? 0 : 1; anyCmd(); const c = byId.fluegelspitze; if (!c.vis) { c.vis = true; S.preset = null; applyVis(); } const q = V(W.le(FOLD) + 1.5, W.yr(FOLD) + 1.2, FOLD).project(camera); if (S.inside || q.z > 1 || Math.abs(q.x) > 0.9 || Math.abs(q.y) > 0.85 || camera.position.distanceTo(V(W.le(FOLD), 2, FOLD)) > 90) goView('tip'); });
ctl.door.addEventListener('click', () => { A.doorCmd = A.doorCmd ? 0 : 1; anyCmd(); });
ctl.gs.addEventListener('click', () => { A.gsCmd = A.gsCmd ? 0 : 1; anyCmd(); });
ctl.rev.addEventListener('click', () => { A.revCmd = A.revCmd ? 0 : 1; if (A.revCmd) A.thr = 0; anyCmd(); });
ctl.light.addEventListener('click', () => { A.lights = !A.lights; anyCmd(); });
$('engBtns').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b) return; const k = +b.dataset.e; A.eng[k] = !A.eng[k]; if (!A.eng[0] && !A.eng[1]) { A.thr = 0; A.revCmd = 0; } anyCmd(); });
$('sysBtns').addEventListener('click', e => {
  const b = e.target.closest('[data-s]'); if (!b) return; const s = b.dataset.s;
  if (s === 'apu') A.apu = !A.apu; if (s === 'ext') A.ext = !A.ext; if (s === 'dem') A.dem = !A.dem; if (s === 'rat') A.ratCmd = !A.ratCmd; if (s === 'ai') A.ai = !A.ai;
  anyCmd();
});
$('flapSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A.conf = +b.dataset.f; anyCmd(); });
$('sbS').addEventListener('input', e => { A.sbCmd = e.target.value / 100; anyCmd(); });
$('thrS').addEventListener('input', e => { A.thr = e.target.value / 100; if (A.thr > 0 && !A.eng[0] && !A.eng[1]) A.eng = [true, true]; if (A.thr > 0) A.revCmd = 0; anyCmd(); });
$('thsS').addEventListener('input', e => { A.thsCmd = e.target.value / 10; anyCmd(); });
$('fuelS').addEventListener('input', e => { A.fuel = +e.target.value; setFuel(); anyCmd(); });
[['rollS', 'rollCmd'], ['pitchS', 'pitchCmd'], ['yawS', 'yawCmd']].forEach(q => $(q[0]).addEventListener('input', e => { A[q[1]] = e.target.value / 100; anyCmd(); }));
$('ctrNeutral').addEventListener('click', () => { A.rollCmd = A.pitchCmd = A.yawCmd = 0; anyCmd(); });
/* Füllstand: Ebene so legen, dass der sichtbare Anteil ungefähr dem Füllgrad entspricht (Flügel mit V-Stellung) */
function setFuel() { FUEL.plane.constant = lerp(-3.05, 0.6, Math.pow(A.fuel / 100, 0.8)); shadowDirty = true; dirty = true; }
const thrName = t => t < 0.02 ? 'IDLE' : t < 0.6 ? 'Part' : t < 0.8 ? 'CLB' : t < 0.97 ? 'CON' : 'TO';
function syncCtl() {
  document.querySelectorAll('#phases button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === phase));
  document.querySelectorAll('#flapSeg button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === A.conf));
  document.querySelectorAll('#engBtns [data-e]').forEach(b => b.setAttribute('aria-pressed', !!A.eng[+b.dataset.e]));
  const sv = { apu: A.apu, ext: A.ext, dem: A.dem, rat: A.ratCmd, ai: A.ai };
  document.querySelectorAll('#sysBtns [data-s]').forEach(b => b.setAttribute('aria-pressed', !!sv[b.dataset.s]));
  ctl.gear.textContent = A.gearCmd ? 'Retract gear' : 'Extend gear';
  ctl.fold.textContent = A.foldCmd ? 'Extend wingtips' : 'Fold wingtips'; ctl.fold.disabled = !!A.air; ctl.fold.setAttribute('aria-pressed', !!A.foldCmd);
  ctl.door.textContent = A.doorCmd ? 'Close doors' : 'Open doors'; ctl.door.setAttribute('aria-pressed', !!A.doorCmd);
  ctl.gs.setAttribute('aria-pressed', !!A.gsCmd); ctl.gs.textContent = A.gsCmd ? 'Retract ground spoilers' : 'Extend ground spoilers';
  ctl.rev.setAttribute('aria-pressed', !!A.revCmd); ctl.light.setAttribute('aria-pressed', A.lights); ctl.light.textContent = A.lights ? 'Lights off' : 'Lights on';
  $('sbS').value = Math.round(A.sbCmd * 100); $('sbOut').textContent = Math.round(A.sbCmd * 100) + ' %';
  $('thrS').value = Math.round(A.thr * 100); $('thrOut').textContent = A.revCmd ? 'REV' : thrName(A.thr);
  $('thsS').value = Math.round(A.thsCmd * 10); $('thsOut').textContent = nf(A.thsCmd, 1) + ' Unit';
  $('fuelS').value = Math.round(A.fuel); $('fuelOut').textContent = Math.round(A.fuel) + ' %';
  [['rollS', 'rollCmd', 'rollOut'], ['pitchS', 'pitchCmd', 'pitchOut'], ['yawS', 'yawCmd', 'yawOut']].forEach(q => { $(q[0]).value = Math.round(A[q[1]] * 100); $(q[2]).textContent = Math.round(A[q[1]] * 100); });
  lastLive = ''; dirty = true;
}
let lastLive = '';
function syncLive(force) {
  const g = A.gear >= 0.999 ? 'down' : A.gear <= 0.001 ? 'up' : A.gearCmd ? 'extending …' : 'retracting …';
  const f = 'Flaps ' + CONF[A.conf][2] + ' | Slats ' + (A.slat < 1 ? 'retracted' : A.slat < 21 ? 'Take-off' : 'Landing');
  const n = 'N1 ' + Math.round(A.n1[0] * 100) + ' | ' + Math.round(A.n1[1] * 100) + ' %';
  const src = [run(0) || run(1) ? 'Engines' : '', A.apuN > 0.95 ? 'APU' : A.apu ? 'APU starting' : '', A.ext ? 'External power' : '', A.rat > 0.95 && A.air ? 'RAT' : ''].filter(Boolean);
  const sys = src.length ? src.join(', ') : 'battery only';
  const hp = A.hp.map(p => Math.round(p / 50) * 50);
  const chips = [['Navigation lights', A.lights], ['Strobe', A.lights], ['Beacon', A.lights || A.eng[0] || A.eng[1]], ['Thrust reverser', A.rev > 0.5], ['Ground spoilers', A.gs > 0.5], ['Ailerons locked', A.air && A.ias > 240 && A.flap < 1]];
  const live = S.sel && FLOWHINT[S.sel.id] ? liveText(S.sel.id, hp) : '';
  const fo = A.air ? 'locked in flight' : A.fold >= 0.999 ? 'folded, 64.85 m' : A.fold <= 0.001 ? 'extended, 71.75 m' : A.foldCmd ? 'folding …' : 'extending …';
  const key = g + fo + f + n + sys + hp.join() + chips.map(x => x[1] ? 1 : 0).join('') + live;
  if (key === lastLive && !force) return; lastLive = key;
  $('gearOut').textContent = g; $('foldOut').textContent = fo; $('flapOut').textContent = f; $('n1Out').textContent = n; $('sysOut').textContent = sys;
  $('hydOut').innerHTML = [['L', 0x3fbf5f], ['C', 0x4d7dff], ['R', 0xffd23f]].map((h, i) => '<span class="' + (hp[i] > 1500 ? 'on' : '') + '" style="--c:' + hex(h[1]) + '"><b>' + h[0] + '</b>' + hp[i] + ' psi</span>').join('');
  $('stat').innerHTML = chips.map(x => '<span class="' + (x[1] ? 'on' : '') + '">' + x[0] + '</span>').join('');
  const ls = $('liveStat'); if (ls) ls.textContent = live;
  syncLegend();
}
function liveText(id, hp) {
  const on = FS[FLOWHINT[id]];
  if (id.indexOf('hyd_') === 0) { const i = ['hyd_l', 'hyd_c', 'hyd_r'].indexOf(id); return 'Now: ' + hp[i] + ' psi' + (hp[i] > 1500 ? '.' : ', no pressure. Pressure comes with an engine running or the demand pumps (Controls › Systems).'); }
  if (id === 'kraftstoff') return 'Now: ' + Math.round(A.fuel) + ' % full, ' + (on ? 'pumps feed.' : 'no user in operation.');
  if (id === 'elektrik') return on ? 'Now: network supplied by ' + [run(0) ? 'IDG left' : '', run(1) ? 'IDG right' : '', A.apuN > 0.95 ? 'APU generator' : '', A.ext ? 'External power' : ''].filter(Boolean).join(', ') + '.' : 'Now: battery only. Switch on the APU or external power under Controls › Systems.';
  return on ? 'Now: bleed air from ' + [run(0) ? 'Left engine' : '', run(1) ? 'Right engine' : '', A.apuN > 0.95 && !(run(0) || run(1)) ? 'the APU' : ''].filter(Boolean).join(', ') + '.' : 'Now: no bleed air. Start the APU or an engine.';
}
const LEG = [['kraftstoff', 'fuel', 'Fuel'], ['hyd_l', 'hyd_l', 'Hydraulics L'], ['hyd_c', 'hyd_c', 'Hydraulics C'], ['hyd_r', 'hyd_r', 'Hydraulics R'], ['elektrik', 'elec', 'Electrics'], ['zapfluft', 'bleed', 'Bleed air'], ['klima', 'pack', 'Conditioned air']];
let legKey = '';
function syncLegend() {
  const rows = LEG.filter(l => byId[l[0]].vis && !byId[l[0]].ghost);
  const key = rows.map(l => l[0] + (FS[l[1]] ? 1 : 0)).join() + S.preset;
  if (key === legKey) return; legKey = key;
  $('legend').innerHTML = rows.length >= 2 || (rows.length && S.preset !== 'aussen') ? rows.map(l => '<span class="' + (FS[l[1]] ? '' : 'off') + '" style="--c:' + hex(byId[l[0]].color) + '"><i></i>' + l[2] + ' <em>' + (FS[l[1]] ? 'flowing' : 'stopped') + '</em></span>').join('') : '';
}

/* ---------- Beschriftung ---------- */
const labelsEl = $('labels');
const PRIO = ['rumpf', 'fluegel', 'fluegelspitze', 'triebwerk', 'seitenleitwerk', 'hoehenleitwerk', 'hauptfahrwerk', 'bugfahrwerk', 'cockpit', 'kabine', 'fracht', 'kraftstoff', 'hyd_l', 'hyd_c', 'hyd_r', 'zapfluft', 'klima', 'elektrik', 'apu'];
const prio = c => { const i = PRIO.indexOf(c.id); return i < 0 ? 50 + comps.indexOf(c) : i; };
const LBL = comps.filter(c => c.label).sort((a, b) => prio(a) - prio(b)).map(c => { const el = document.createElement('div'); el.className = 'lbl'; el.textContent = c.short || c.name; el.style.setProperty('--c', hex(c.color)); labelsEl.appendChild(el); return { c, el, p: V(c.anchor[0], c.anchor[1], c.anchor[2]), w: 0, h: 0 }; });
const _v = V();
function drawLabels(W2, H2) {
  const show = (S.labels || (S.mode === 'sys' && !!S.lblOnly)) && !S.inside, placed = [];
  const order = S.sel ? LBL.slice().sort((a, b) => (b.c === S.sel) - (a.c === S.sel)) : LBL;
  order.forEach(l => {
    let vis = show && l.c.vis && (!S.lblOnly || S.lblOnly.indexOf(l.c.id) >= 0);
    if (vis) { _v.copy(l.p); _v.y += A.flex * flexAt(_v.x, _v.z); _v.project(camera); vis = _v.z < 1 && Math.abs(_v.x) < 1.05 && Math.abs(_v.y) < 1.05; }
    if (vis) {
      if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
      const x = (_v.x + 1) / 2 * W2, y = (1 - _v.y) / 2 * H2, r = [x - l.w / 2 - 3, y - l.h / 2 - 2, x + l.w / 2 + 3, y + l.h / 2 + 2];
      if (r[0] < 2 || r[2] > W2 - 2 || r[1] < 2 || r[3] > H2 - 2 || placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) vis = false;
      else { placed.push(r); l.el.style.transform = 'translate(' + Math.round(x - l.w / 2) + 'px,' + Math.round(y - l.h / 2) + 'px)'; }
    }
    l.el.style.visibility = vis ? 'visible' : 'hidden';
    l.el.classList.toggle('sel', l.c === S.sel);
  });
}

/* ---------- Anklicken ---------- */
const ray = new T.Raycaster(), ndc = new T.Vector2();
/* Im Flug ist der Aussenflügel im Bild nach oben gebogen, die Geometrie aber nicht. Aussen (|z| > FZ) zählen darum nur Treffer eines
   zweiten Strahls, der Stück für Stück um die Biegung nach unten versetzt durch den ungebogenen Flügel läuft. */
const FZ = 13, ray2 = new T.Raycaster();
function flexHits(hits, targets) {
  const out = hits.filter(h => Math.abs(h.point.z) < FZ || h.point.x > 61), o = ray.ray.origin, d = ray.ray.direction, ms = [];
  targets.forEach(g => g.traverse(m => { if (!m.isMesh) return; if (m.userData.fz == null) { const b = new T.Box3().setFromObject(m); m.userData.fz = Math.max(Math.abs(b.min.z), Math.abs(b.max.z)) > FZ && b.min.x < 61; } if (m.userData.fz) ms.push(m); }));
  const un = t => { const p = o.clone().addScaledVector(d, t); p.y -= A.flex * flexAt(p.x, p.z); return p; };
  let prev = null, found = null;
  for (let t = Math.max(camera.near, 0.5); t < 420 && !found; t += 1.0) {
    const p = o.clone().addScaledVector(d, t), inBox = Math.abs(p.z) > FZ - 1.5 && Math.abs(p.z) < TIP + 2 && p.x > 22 && p.x < 60 && p.y > -8 && p.y < 12;
    if (!inBox) { prev = null; continue; }
    const q = un(t); if (prev) { const dir = q.clone().sub(prev.q), len = dir.length(); ray2.set(prev.q, dir.normalize()); ray2.near = 0; ray2.far = len + 1e-3; const hs = ray2.intersectObjects(ms, false).filter(h => Math.abs(h.point.z) >= FZ); if (hs.length) { found = hs; hs.forEach(h => { h.distance += prev.t; }); } }
    prev = { q, t };
  }
  return found ? out.concat(found).sort((a, b) => a.distance - b.distance) : out;
}
function pick(ev) {
  const r = cv.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); ray.near = camera.near;
  const targets = comps.filter(c => c.vis && !c.ghost).map(c => c.g);
  let hits = ray.intersectObjects(targets, true); const pl = CUTS[S.cut];
  if (A.flex > 0.03) hits = flexHits(hits, targets);
  for (const h of hits) {
    let o = h.object, ok = true; while (o && o !== root) { if (!o.visible) { ok = false; break; } o = o.parent; }
    if (!ok) continue;
    const c = h.object.userData.c; if (!c || c.ghost) continue;
    if (c.clip && pl.some(p => p.distanceToPoint(h.point) < 0)) continue;
    const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material;
    if (m.userData && m.userData.fuel && FUEL.plane.distanceToPoint(h.point) < 0) continue;
    if (m.alphaTest && h.uv && h.object.userData.sub === 'Outer skin') { /* Fenster sind Löcher: trotzdem Rumpf */ }
    return { c, sub: h.object.userData.sub || '' };
  }
  return null;
}
let down = null;
cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; $('hint').classList.add('gone'); });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down = null; return; }
  down = null; const h = pick(e);
  if (S.mode === 'model') select(h ? h.c : null, h ? h.sub : '');
});
cv.addEventListener('dblclick', e => { const h = pick(e); if (!h) return; if (S.mode === 'model') select(h.c, h.sub); focusComp(h.c); });
controls.addEventListener('change', () => { dirty = true; });
controls.addEventListener('start', () => { camAnim = null; if (S.view) { S.view = null; syncBar(); } });
/* ====================== RUNDGANG: DIE BESONDERHEITEN DER 777-9 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'The longest airliner', tag: 'Dimensions', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'At 76.73 m long, the 777-9 replaces the 747-8 as the longest airliner. The orange outline shows an A321neo at the same stop position for comparison.',
    html: '<p>The 777X is the third generation of the 777: a stretched 777-300ER fuselage with a new wing, new engines and a 787-style cabin. Boeing is developing two versions, the 777-9 for passengers and the 777-8F as a freighter.</p><dl class="facts"><div><dt>Length</dt><dd>76.73 m</dd></div><div><dt>Wingspan</dt><dd>71.75 m (64.85 m folded)</dd></div><div><dt>Height</dt><dd>19.53 m</dd></div><div><dt>Maximum take-off mass</dt><dd>351.5 t</dd></div><div><dt>Maximum landing mass</dt><dd>266.3 t</dd></div><div><dt>Fuel</dt><dd>197,356 L</dd></div><div><dt>Range</dt><dd>approx. 13,500 km</dd></div><div><dt>Seats</dt><dd>426 typical in 2 classes</dd></div></dl><p class="fine">As of December 2026: certification is under way; Boeing expects the first delivery in 2027.</p>' },
  { name: 'Folding wingtips', tag: '57', view: 'tip', preset: 'aussen', set: { phase: 'park' }, act: 'fold',
    kurz: 'The outer 3.45 m of each wing fold up on the ground. In flight the 777-9 has the span of a code F aircraft, at the gate that of a 777-300ER.',
    html: '<p>A long, slender wing has little induced drag, but 71.75 m of span would not fit the gates and taxiways built for the 777 (ICAO code E: span below 65 m). Boeing therefore hinges the raked tips: folded, the span is 64.85 m.</p><ol class="steps"><li>Parked and taxiing, the tips stand up. Tap the button to move them.</li><li>Before take-off the crew extends them; pins lock the hinge. If the tips are not extended and locked, the take-off configuration warning sounds.</li><li>In flight they cannot fold: the mechanism is locked and without power.</li><li>After landing the tips fold again once the aircraft has slowed down.</li></ol><ul class="exam"><li>More span at the same wing area ⇒ higher aspect ratio ⇒ lower induced drag, most of all in the climb and at high mass.</li><li>The tips are raked (swept back more strongly) instead of carrying winglets, as on the 787 and 777-300ER.</li><li>There is no fuel, no slat and no control surface in the folding part, so nothing but the hinge, actuator and locks crosses the fold.</li></ol>' },
  { name: 'The CFRP wing', tag: '57', view: 'top', preset: 'struktur', set: { phase: 'park', foldCmd: 0 },
    kurz: 'The wing is built of carbon-fibre-reinforced plastic, longer and thinner than on the 777 and with a higher aspect ratio.',
    html: '<p>CFRP allows a more slender shape with the same strength; spars and skins are cured in autoclaves in a purpose-built hall in Everett. The leading edge is swept about 33°, the trailing edge almost straight inboard (Yehudi) so that the landing gear has room and the inboard flaps are large.</p><ul class="exam"><li>Higher aspect ratio ⇒ lower induced drag ⇒ less fuel burn in climb and cruise.</li><li>Thinner aerofoil ⇒ higher critical Mach number possible, but less tank volume per metre.</li><li>A long wing twists more: that is why the most important aileron (flaperon) is inboard.</li></ul>' },
  { name: 'GE9X: the largest engine', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'The fan measures 3.40 m. Only 16 CFRP blades with steel edges, an overall pressure ratio above 60:1 and ceramic matrix composite parts make the GE9X about 10% more efficient than the GE90-115B.',
    html: '<p>The nacelle is transparent here: you can see the spinner, fan, outlet guide vanes, the booster stages, the 11-stage high-pressure compressor, the combustor with CMC liner and the turbines. The fan turns with the low-pressure shaft (N1), the compressor with the high-pressure shaft (N2).</p><dl class="facts"><div><dt>Thrust 777-9</dt><dd>approx. 105,000 lbf</dd></div><div><dt>Certification</dt><dd>up to 134,300 lbf</dd></div><div><dt>Bypass ratio</dt><dd>approx. 10:1</dd></div><div><dt>Compressor</dt><dd>1 fan, 3 booster, 11 HP</dd></div><div><dt>Turbine</dt><dd>2 HP, 6 LP</dd></div></dl><p>Few, wide blades mean less weight and a slower, quieter fan. The large nacelle needs ground clearance: that is why the engine sits far forward and high on the wing.</p>' },
  { name: 'High lift: flaps, slats, drooped spoilers', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true }, ghost: [],
    kurz: 'For landing (flaps 30) seven slats extend with a slot, the flaps move aft and down, flaperons and ailerons droop with them, and the spoilers lower onto the flaps.',
    html: '<p>The 777X uses single-slotted flaps. The spoilers shape the clean slot between wing and flap: they tilt slightly downwards with the flaps (drooped spoilers). This saves weight and mechanisms compared with double-slotted flaps.</p><ul class="exam"><li>Slats: sealed for take-off (little drag), slotted for landing (high maximum lift coefficient).</li><li>Flaperon: aileron and flap at the same time, behind the engine.</li><li>Outboard ailerons: locked in cruise, otherwise aileron reversal on the flexible wing.</li></ul>' },
  { name: 'Six-wheel main gear', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Two bogies with six wheels each spread 351 t over 12 main gear wheels. The rearmost axle steers so that the tyres do not scrub in tight turns.',
    html: '<p>More wheels mean less load per wheel and so a lower runway loading (ACR/PCR). This allows the 777-9 to land on the same runways as the 777. The legs retract inwards; the nose gear retracts forward.</p><dl class="facts"><div><dt>Track</dt><dd>10.82 m</dd></div><div><dt>Wheelbase</dt><dd>32.33 m</dd></div><div><dt>Main tyres</dt><dd>52 × 21.0R22, 15.4 bar</dd></div><div><dt>Nose tyres</dt><dd>43 × 17.5R17</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit: fly-by-wire with control column', tag: '22 / 27', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Boeing sticks with the control column, even though the 777 has flown fly-by-wire since 1995. Both pilots\' columns are coupled and move with the autopilot.',
    html: '<p>The flight control computers (on the 777X from BAE Systems) work in three levels: Normal, Secondary and Direct. In normal mode, envelope functions protect against stall, overspeed and excessive bank. Unlike Airbus, the pilot can override these limits with a large force on the column (soft limits).</p><ul class="exam"><li>Pitch control C*U: the column commands pitch rate and load factor, the trim holds the speed.</li><li>TAC: automatic rudder deflection on engine failure.</li><li>New: touchscreens and larger displays modelled on the 787.</li></ul>' },
  { name: 'Cabin and cargo', tag: '25', view: 'top', preset: 'kabine', set: { phase: 'park' },
    kurz: 'Cut open at the top: business suites 1-2-1 at the front, behind them economy 3-4-3 with ten seats per row. Under the floor, LD3 containers stand in the forward and aft cargo holds.',
    html: '<p>The thinner cabin walls give about 10 cm more width: with 10 seats per row every centimetre counts. Add larger, higher windows, a cabin pressure equivalent to 6,000 ft and more humidity, which reduces fatigue on long-haul flights.</p><p>With the cross-section (Fuselage cut › Cross) you can see how cabin, cargo hold and wing box lie on top of each other.</p>' },
  { name: 'Systems overview', tag: '21–36', view: 'home', preset: 'roentgen', set: { phase: 'to' },
    kurz: 'Three hydraulic systems (L, C, R) at 3,000 psi, bleed air from the GE9X for air conditioning and anti-icing, two generators and the APU. The stripes show where something is flowing.',
    html: '<p>Unlike the 787, the 777X is not a "more electric aircraft": it uses bleed air like the 777. New are a more powerful electrical network (ELMS from GE, about 30% more power) and stronger backup generators.</p><ul class="exam"><li>Hydraulics L and R: engine pump plus electric pump.</li><li>Hydraulics C: two electric pumps, two air-driven pumps, emergency supply by the RAT.</li><li>Fuel: two main tanks, centre tank, crossfeed, jettison.</li></ul><p>In "Model" mode every system can be shown individually and clicked.</p>' }
];
const MODE_TABS = { model: ['Parts', 'Info', 'Controls', 'View'], sys: ['Stations', 'Explanation', 'Controls', 'View'] };
const sysListEl = $('sysList'), docEl = $('doc');
TOUR.forEach((d, i) => {
  const li = document.createElement('li');
  li.innerHTML = '<button type="button" data-i="' + i + '"><span class="ata"><i style="--c:#ffb224"></i>Nr. ' + (i + 1) + '</span><b>' + esc(d.name) + '</b></button>';
  sysListEl.appendChild(li); d.btn = li.firstChild;
});
sysListEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; showStop(TOUR[+b.dataset.i]); if (PHONE.matches) setTab('info'); });
function setMode(m) {
  if (m === S.mode || !MODE_TABS[m]) return;
  S.mode = m; document.body.dataset.mode = m; document.body.dataset.rp = '';
  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS[m][i]; });
  if (m === 'model') { S.lblOnly = null; select(null); setCompare(false); runPreset(PRESETS[0]); }
  if (m === 'sys') { select(null); showStop(S.stop || TOUR[0]); }
  setTab('teile'); lastLive = ''; syncLive(true); dirty = true; nextBar();
}
$('modes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m); });
document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS.model[i]; });
const STOP_ACTS = {
  gear: () => '<button type="button" class="btn prim" data-a="gear">' + (A.gearCmd ? 'Retract gear' : 'Extend gear') + '</button>',
  fold: () => '<button type="button" class="btn prim" data-a="fold">' + (A.foldCmd ? 'Extend wingtips' : 'Fold wingtips') + '</button>'
};
/* Weiter-Leiste (Dejans Regel: «Weiter» ist immer sichtbar und bedienbar): steht während des Rundgangs fest unten im Menü, am Handy über
   der Reiterleiste. Im Reiter Tour blättert sie die Stationen; in Controls und Info führt sie zur offenen Station zurück. Wie crj900/. */
const NX = document.createElement('div'); NX.className = 'rl-away b777-next'; NX.hidden = true;
(document.querySelector('.ar-side') || document.body).appendChild(NX);
const arTab = () => { const at = document.querySelector('.ar-tab[aria-selected=true]'); return at ? at.dataset.tab : ''; };
function nextBar() {
  const tab = arTab(), i = TOUR.indexOf(S.stop), on = S.mode === 'sys' && i >= 0;
  /* Controls aus dem Rundgang: Bedienfeld einblenden (sonst bliebe der Reiter leer); zurück im Reiter Tour wieder die Erklärung */
  if (on && tab === 'controls' && document.body.dataset.rp !== 'ctl') document.body.dataset.rp = 'ctl';
  if (on && tab === 'systems' && document.body.dataset.rp === 'ctl') document.body.dataset.rp = '';
  NX.hidden = !on; document.body.classList.toggle('rl-away-on', on); if (!on) return;
  const here = tab === 'systems', p = TOUR[i - 1], n = TOUR[i + 1];
  const l = here ? (p ? [i - 1, '‹ Station ' + i, p.name] : null) : [i, '‹ Back to station ' + (i + 1), TOUR[i].name];
  NX.innerHTML = (l ? '<button type="button" class="rl-aw-l" data-g="' + l[0] + '"><small>' + l[1] + '</small><b>' + esc(l[2]) + '</b></button>' : '<span class="rl-aw-l"><small>Station 1 of ' + TOUR.length + '</small><b>' + esc(TOUR[i].name) + '</b></span>') +
    '<button type="button" class="rl-btn p" data-g="' + (n ? i + 1 : 0) + '" title="' + esc((n || TOUR[0]).name) + '">' + (n ? 'Next ›' : 'Start again') + '</button>';
}
NX.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  const k = +b.dataset.g, back = k === TOUR.indexOf(S.stop);
  if (arTab() !== 'systems' && window.Rahmen) window.Rahmen.show('systems');
  if (document.body.dataset.rp === 'ctl') document.body.dataset.rp = '';
  if (!back) showStop(TOUR[k]);
  nextBar();
  /* Anfang der Erklärung zeigen; am Handy unter das stehende Bild rollen */
  const pn = document.querySelector('[data-panel=systems]');
  if (PHONE.matches) window.scrollBy({ top: docEl.getBoundingClientRect().top - stage.getBoundingClientRect().bottom - 8, behavior: REDUCED ? 'auto' : 'smooth' });
  else if (pn) pn.scrollTop = Math.max(0, docEl.getBoundingClientRect().top - pn.getBoundingClientRect().top + pn.scrollTop - 12);
});
document.querySelectorAll('.ar-tab').forEach(b => new MutationObserver(nextBar).observe(b, { attributes: true, attributeFilter: ['aria-selected'] }));
function showStop(d) {
  S.stop = d;
  const p = PRESETS.filter(q => q.id === d.preset)[0];
  if (d.set.phase) setPhase(d.set.phase);
  Object.keys(d.set).forEach(k => { if (k !== 'phase') A[k] = Array.isArray(d.set[k]) ? d.set[k].slice() : d.set[k]; });
  syncCtl();
  comps.forEach(c => { c.vis = p.vis.indexOf(c.id) >= 0; const g = p.ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
  S.preset = p.id; S.cut = p.cut; applyCut(); applyVis(); setCompare(!!d.cmp);
  goView(d.view);
  TOUR.forEach(x => x.btn.setAttribute('aria-current', x === d));
  renderStop(); dirty = true;
}
function renderStop() {
  const d = S.stop, i = TOUR.indexOf(d);
  docEl.innerHTML = '<div class="dh"><div><p class="ata" style="--c:#ffb224"><i></i>Station ' + (i + 1) + ' of ' + TOUR.length + ' · ' + esc(d.tag) + '</p><h2>' + esc(d.name) + '</h2></div></div>' +
    '<p class="kurz">' + esc(d.kurz) + '</p>' + (d.act ? '<div class="demo">' + STOP_ACTS[d.act]() + '</div>' : '') + d.html +
    /* Zurück und Weiter stehen in der festen Leiste unten (nextBar), nicht mehr am Ende des Textes */
    '<button type="button" class="btn" data-a="ctl" style="width:100%">Open controls</button>';
  docEl.scrollTop = 0; nextBar();
}
docEl.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, i = TOUR.indexOf(S.stop);
  if (a === 'next' && i < TOUR.length - 1) showStop(TOUR[i + 1]);
  if (a === 'prev' && i > 0) showStop(TOUR[i - 1]);
  if (a === 'fold') { A.air = false; A.foldCmd = A.foldCmd ? 0 : 1; anyCmd(); renderStop(); }
  if (a === 'gear') { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) A.air = true; anyCmd(); renderStop(); }
  if (a === 'ctl') { document.body.dataset.rp = 'ctl'; if (PHONE.matches) setTab('bed'); }
});
$('rpBack').addEventListener('click', () => { document.body.dataset.rp = ''; });

/* ---------- Bildaufbau ---------- */
let CW = 1, CH = 1;
function resize() {
  const r = stage.getBoundingClientRect(); CW = Math.max(1, r.width); CH = Math.max(1, r.height);
  renderer.setSize(CW, CH, false); camera.aspect = CW / CH; camera.updateProjectionMatrix(); dirty = true;
}
const ro = new ResizeObserver(resize); ro.observe(stage); resize();
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  const st = step(dt), cam = stepCam(dt);
  controls.update();
  if (st.active) syncLive();
  if (st.moved) shadowDirty = true;
  if (Object.keys(FS).some(k => FS[k])) { flowT += dt; FLOW.offset.x = -flowT * 0.9; }
  if (dirty || st.active || cam) {
    /* Nahebene mit dem Abstand mitführen: feinere Tiefenauflösung aus der Ferne, kein Flimmern an Schrift und Fenstern */
    if (!S.inside) { const n = clamp(camera.position.distanceTo(controls.target) * 0.012, 0.1, 0.6); if (Math.abs(n - camera.near) > 0.02) { camera.near = n; camera.updateProjectionMatrix(); } }
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera); drawLabels(CW, CH); dirty = false;
  }
}
/* ====================== START ====================== */
flexPatch();   // auch Kabine, Systeme und Lichter biegen mit
setFuel();
runPreset(PRESETS[0], 0);
setPhase('park');
syncBar(); syncLive(true); renderInfo(); applyAnim();
A.door = 0; A.apuFlap = 1; A.apuN = 1; systems(0); applyAnim();
$('load').classList.add('done');
window.B777 = {
  camera, controls, scene, renderer, comps, byId, A, S, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, poseGear, setMode, showStop, TOUR, setCompare, flyView,
  touch: () => { shadowDirty = true; dirty = true; }
};
requestAnimationFrame(frame);
window.B777.dbg = { fpt, tOf, tOfZ, halfW, FT, FB, FW, NU, CWIN, s3, W, HT, VT, gnd, root, ENV, foilPt };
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
var fl = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 40px "Barlow Condensed"'), document.fonts.load('700 40px "Montserrat"'), document.fonts.load('600 40px "Montserrat"')]) : Promise.resolve();
Promise.race([fl, new Promise(function (r) { setTimeout(r, 1800); })]).then(function () { requestAnimationFrame(function () { setTimeout(start, 30); }); }, function () { setTimeout(start, 30); });
})();
