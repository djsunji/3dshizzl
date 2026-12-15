/* ====================== GRUNDLAGEN ====================== */
const T = window.THREE, PI = Math.PI, TAU = PI * 2, D2R = PI / 180;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const hex = n => '#' + ('00000' + n.toString(16)).slice(-6);
const nf = (v, d) => v.toFixed(d || 0).replace('.', ',');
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
