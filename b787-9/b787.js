/* Boeing 787-9 Dreamliner, interaktives Lehrmodell */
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
/* Bodenlage nach Boeing (D6-58333, Bild 2.3.2): Das Flugzeug steht leicht kopflastig. Die Bodenlinie der Zeichnung liegt an der Nase
   4,59 m und am Heck 5,43 m unter der Rumpfachse. Das Vorfeld wird darum um GPITCH gegen das Flugzeug geneigt (siehe 01b-env). */
const GY = -4.592, GPITCH = 0.01358;
const gnd = x => GY - GPITCH * x;        // Bodenhöhe unter der Station x, im Flugzeugsystem
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(30, 1, 0.1, 2400);
camera.position.set(-19, 7.5, 33);
const controls = new T.OrbitControls(camera, cv);
controls.target.set(27, -0.6, 0);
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
   Achsen: x nach hinten (0 = Radomspitze), y nach oben (0 = Rumpfachse), z nach links (Backbord).
   Boeing 787-9: Rumpf 62,00 m lang (Seitenansicht Bild 2.2.2), Gesamtlänge 62,81 m bis zu den Spitzen des Höhenleitwerks;
   Querschnitt leicht oval, 5,77 m breit und 5,94 m hoch. */
const LEN = 62.00, LOA = 62.81;
/* Umriss aus den Boeing-Zeichnungen (D6-58333 Rev Q) abgegriffen: Oberkante FT und Unterkante FB aus der Seitenansicht Bild 2.3.2
   (30,49 px/m, an den vier Türmassen geeicht), halbe Breite FW aus der Draufsicht 1:500 (Bild 9.2.2).
   Die Nasenspitze liegt tief, 1,35 m unter der Rumpfachse; das Heck endet in der runden Auslassöffnung der APU.
   Bug bis x = 3 (Runde 5, Dez. 2026): gemeinsamer Ausgleich aus sechs Fotos (zwei genau von vorn: Radomnaht rundum, Radompol,
   Fensterecken) und der Boeing-Seiten- und Draufsicht. Von vorn ist die Radomnaht fast kreisrund (Breite/Höhe 0,95). Die Spitze ist eine
   runde Kappe (oben, unten und seitlich gleicher Radius 0,36 m) und geht bis x = 0,4 in die Ausgleichsform über; die Tabellen bis x = 3
   sind ein glattes Polynom in Wurzel(x), damit die Haut ohne Wellen und ohne Knick an der Spitze spiegelt. */
const RH = 2.97, RW = 2.885;
/* Im Bug wird über u = Wurzel(x) interpoliert: so ist die Radomspitze rund statt spitz */
const sqTab = pts => { const f = pchip(pts.map(p => [Math.sqrt(p[0]), p[1]])); return x => f(Math.sqrt(Math.max(0, x))); };
const FT_N = sqTab([[0, -1.3504], [0.01, -1.2621], [0.03, -1.2058], [0.06, -1.137], [0.1, -1.0525], [0.15, -0.9558], [0.21, -0.8519], [0.28, -0.745], [0.36, -0.638], [0.45, -0.5314], [0.56, -0.4142], [0.68, -0.2958], [0.81, -0.1734], [0.95, -0.0447], [1.1, 0.0912], [1.26, 0.2344], [1.43, 0.3839], [1.61, 0.5387], [1.8, 0.698], [2, 0.8615], [2.21, 1.0292], [2.43, 1.201], [2.66, 1.3738], [2.9, 1.5388], [3, 1.5991], [3.28, 1.75], [3.77, 1.96], [4.26, 2.14], [4.75, 2.29], [5.28, 2.42], [5.77, 2.52], [6.26, 2.615], [6.76, 2.7], [7.28, 2.77], [8, 2.85], [8.7, 2.91], [9.5, 2.95], [10.5, RH], [11.5, RH]]);
const FB_N = sqTab([[0, -1.3504], [0.01, -1.4312], [0.03, -1.4987], [0.06, -1.5634], [0.1, -1.6235], [0.15, -1.6788], [0.21, -1.7306], [0.28, -1.7803], [0.36, -1.8295], [0.45, -1.8792], [0.56, -1.9349], [0.68, -1.9913], [0.81, -2.0478], [0.95, -2.1038], [1.1, -2.1584], [1.26, -2.2109], [1.43, -2.261], [1.61, -2.3087], [1.8, -2.3547], [2, -2.3997], [2.21, -2.4449], [2.43, -2.4909], [2.66, -2.5371], [2.9, -2.5812], [3, -2.5973], [3.5, -2.66], [4.2, -2.74], [5, -2.82], [5.8, -2.88], [6.6, -2.925], [7.4, -2.955], [8.4, -2.97], [9.5, -RH], [11.5, -RH]]);
const FW_N = sqTab([[0, 0], [0.01, 0.0839], [0.03, 0.1468], [0.06, 0.2085], [0.1, 0.2696], [0.15, 0.3304], [0.21, 0.3916], [0.28, 0.4544], [0.36, 0.52], [0.45, 0.5894], [0.56, 0.6707], [0.68, 0.7561], [0.81, 0.8453], [0.95, 0.9368], [1.1, 1.0291], [1.26, 1.1203], [1.43, 1.2087], [1.61, 1.293], [1.8, 1.373], [2, 1.449], [2.21, 1.5223], [2.43, 1.5944], [2.66, 1.6665], [2.9, 1.7377], [3, 1.7653], [3.42, 1.8704], [4.06, 2.0639], [4.71, 2.2707], [5.35, 2.4421], [6, 2.58], [6.65, 2.69], [7.29, 2.77], [7.94, 2.83], [8.6, 2.865], [9.4, 2.88], [10.5, RW], [11.5, RW]]);
const FT_T = pchip([[11, RH], [46.8, RH], [48.0, 2.925], [49.1, 2.887], [50.3, 2.81], [51.56, 2.735], [52.55, 2.655], [53.5, 2.56], [54.5, 2.43], [55.5, 2.29], [56.5, 2.125], [57.5, 1.965], [58.45, 1.775], [59.4, 1.585], [60.3, 1.40], [61.21, 1.205], [62.0, 0.99]]);
const FB_T = pchip([[11, -RH], [45.6, -RH], [46.5, -2.91], [47.6, -2.79], [48.6, -2.625], [49.6, -2.46], [50.6, -2.30], [51.56, -2.10], [52.55, -1.92], [53.5, -1.72], [54.5, -1.51], [55.5, -1.28], [56.5, -1.05], [57.5, -0.79], [58.5, -0.525], [59.44, -0.23], [60.42, 0.066], [61.4, 0.361], [62.0, 0.53]]);
const FW_T = pchip([[11, RW], [46.2, RW], [47.0, 2.835], [48.0, 2.75], [49.0, 2.645], [50.0, 2.52], [51.0, 2.375], [52.0, 2.205], [53.0, 2.01], [54.0, 1.80], [55.0, 1.595], [56.0, 1.415], [57.0, 1.27], [58.0, 1.13], [59.0, 0.96], [60.0, 0.74], [61.0, 0.48], [62.0, 0.235]]);
const noseMix = (fn, ft) => x => x >= 11.4 ? ft(x) : x <= 10.8 ? fn(x) : lerp(fn(x), ft(x), sstep(10.8, 11.4, x));
const FT = noseMix(FT_N, FT_T), FB = noseMix(FB_N, FB_T), FW = noseMix(FW_N, FW_T);
/* Exponent der Superellipse: 2 = Ellipse. Über dem Cockpit ist der Querschnitt wegen der ebenen Scheiben schlanker (aus den Fensterecken ermittelt). */
const NU = pchip([[0, 2.262], [0.5, 2.262], [1.5, 1.767], [3, 2.216], [5, 2.64], [8, 2], [62, 2]]);
const NL = pchip([[0, 1.911], [0.5, 1.911], [1.5, 2.111], [3, 2.401], [5, 2.518], [8, 2], [62, 2]]);   // Mehrbild-Ausgleich an Fotos
/* Im Bug liegt die breiteste Stelle tiefer als die Mitte zwischen Ober- und Unterkante (Fotos von vorn: breites, rundes Radom unten,
   schmaler Cockpitaufbau oben). YK = Anteil der halben Höhe, um den die Breitenlinie nach unten rückt. */
const YK = pchip([[0, 0.018], [0.5, 0.018], [1.5, -0.087], [3, -0.348], [5, -0.185], [7.5, 0], [62, 0]]);
function sec(x) { const t = FT(x), b = FB(x), yc = (t + b) / 2, hh = Math.max(1e-4, (t - b) / 2), ym = yc + YK(x) * hh; return { w: Math.max(1e-4, FW(x)), yc, hh, ym, hu: Math.max(1e-4, t - ym), hl: Math.max(1e-4, ym - b), nu: NU(x), nl: NL(x) }; }
/* Punkt auf der Rumpfhaut: t = Umfangswinkel (0 = links, PI/2 = oben, PI = rechts, -PI/2 = unten), off = Abstand nach aussen */
function fpt(x, t, off) {
  const s = sec(x), st = Math.sin(t), ct = Math.cos(t), n = st >= 0 ? s.nu : s.nl, e = 2 / n, a = spow(ct, e), b = spow(st, e);
  const hv = st >= 0 ? s.hu : s.hl; let y = s.ym + hv * b, z = s.w * a;
  if (off) { const nz = spow(a, n - 1) / s.w, ny = spow(b, n - 1) / hv, l = Math.hypot(nz, ny) || 1; y += off * ny / l; z += off * nz / l; }
  return [x, y, z];
}
/* Flächennormale der Rumpfhaut aus der Formel: keine sichtbaren Kanten an den Stössen getrennter Netze */
function fnrm(x, t) {
  const e = 2e-3, a = fpt(x, t + e), b = fpt(x, t - e), c = fpt(Math.min(LEN, x + e), t), d = fpt(Math.max(1e-4, x - e), t);
  const ux = c[0] - d[0], uy = c[1] - d[1], uz = c[2] - d[2], vy = a[1] - b[1], vz = a[2] - b[2];
  const nx = uy * vz - uz * vy, ny = -ux * vz, nz = ux * vy, l = Math.hypot(nx, ny, nz) || 1;
  return [nx / l, ny / l, nz / l];
}
const fv3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
function halfW(x, y, inset) { const s = sec(x), q = (y - s.ym) / (y >= s.ym ? s.hu : s.hl), n = q >= 0 ? s.nu : s.nl, aq = Math.abs(q); return aq >= 1 ? 0 : Math.max(0, s.w * Math.pow(1 - Math.pow(aq, n), 1 / n) - (inset || 0)); }
function yOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, q = Math.min(1, Math.abs(z) / s.w), h = (up ? s.hu : s.hl) * Math.pow(1 - Math.pow(q, n), 1 / n); return up ? s.ym + h : s.ym - h; }
function tOf(x, y, side) { const s = sec(x), q = clamp((y - s.ym) / (y >= s.ym ? s.hu : s.hl), -1, 1), n = q >= 0 ? s.nu : s.nl, a = Math.asin(spow(q, n / 2)); return side > 0 ? a : PI - a; }
function tOfZ(x, z, up) { const s = sec(x), n = up ? s.nu : s.nl, a = Math.acos(spow(clamp(z / s.w, -1, 1), n / 2)); return up ? a : (-a < -PI / 2 ? TAU - a : -a); }
function tOfP(x, y, z) { const s = sec(x), a = (y - s.ym) / (y >= s.ym ? s.hu : s.hl), b = z / s.w, n = a >= 0 ? s.nu : s.nl; let t = Math.atan2(spow(a, n / 2), spow(b, n / 2)); if (t < -PI / 2) t += TAU; return t; }
const NT = LOW ? 112 : 160;
const TS = range(-PI / 2, 3 * PI / 2, NT);
const FLOOR = -0.38;                      // Oberkante Kabinenboden (Hauptdeck); Türschwelle in der Zeichnung 0,36 m unter der Achse
const CFLOOR = -2.25;                     // Frachtraumboden (Schwelle der vorderen Frachttür 2,34 bis 2,82 m über Grund)
/* Radomnaht als Ebene x = SEAM_A + SEAM_B * y (aus sechs Fotos gemeinsam ausgeglichen, davon zwei genau von vorn, Dez. 2026) */
const SEAM_A = 1.037, SEAM_B = -0.131;
const XN = 9.0;                           // Stoss zwischen Bugsektion (eigene, feinere Textur) und Rumpf
const skinUV = (xx, t) => [(xx - XN) / (LEN - XN), (t + PI / 2) / TAU];
const noseUV = (xx, t) => [xx / XN, (t + PI / 2) / TAU];
const GEARX = { nose: 5.41, main: 31.24 };   // Bugrad 5,41 m hinter der Nase, Radstand 25,83 m (Bild 2.2.2)
/* ====================== UMGEBUNG: STANDPLATZ AM FLUGHAFEN ZÜRICH ======================
   Klarer Tag. Aussenstandplatz auf dem Vorfeld: Betonplatten, gelbe Rollführungslinie mit Haltemarke, rote Geräte-Sperrlinie,
   Servicestrasse. Dahinter ein Dock, der Tower, Hangars, bewaldete Hügel und am Horizont die Alpen im Dunst.
   Die Umgebung bleibt gedämpft und ruhig, damit das Flugzeug im Vordergrund steht. */
const ENV = { g: new T.Group(), gse: new T.Group(), gpu: new T.Group() };
scene.add(ENV.g); ENV.g.add(ENV.gse, ENV.gpu);
ENV.g.rotation.z = -GPITCH;                // das Flugzeug steht leicht kopflastig: das Vorfeld ist im Flugzeugsystem um 0,78° geneigt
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
  [[31, 0, 70, 15], [31, 0, 22, 62]].forEach(r => { const m = new T.Mesh(new T.PlaneGeometry(r[2], r[3]), mS); m.rotation.x = -PI / 2; m.position.set(r[0], GY + 0.002, r[1]); m.renderOrder = -5; ENV.g.add(m); ENV.contact.push(m); });
})();

/* ---------- Standmarkierung (eine transparente Textur über dem Beton) ----------
   Gelb: Rollführungslinie mit Bogen vom Rollweg, Haltemarke am Bugrad mit Typ, Standnummer. Rot: Geräte-Sperrlinie.
   Weiss: Servicestrasse vor der Nase und Abstellflächen für Bodengeräte. */
const STAND = { name: 'D14', x0: -40, x1: 260, z0: -70, z1: 70, stopX: GEARX.nose };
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
  txt('B787', STAND.stopX - 1.3, -3.2, 0.9, YEL, -PI / 2);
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
  [4.90, -4.90].forEach(z => [-1.80, 1.80].forEach(dx => ch.push(box(0.3, 0.22, 1.9, GEARX.main + dx - 0.05, GY + 0.11, z))));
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
   Gondeln, Bauchverkleidung und Flügelspitzen nachtblau; Ring mit AR-Monogramm auf Leitwerk und Gondeln. */
const LIV = { navy: '#081446', sky: '#0868e2', night: '#0b1a47', tail: '#0b1a47', white: '#f6f7f8' }, NIGHT = 0x0b1a47;
/* Oberkante des dunklen Rumpfbodens in der Seitenansicht (x, y); hinter dem Flügel steigt sie mit der Pfeilung der Seitenflosse an */
const HZ = pchip([[1.6, -2.2], [3.3, -2.06], [6, -1.85], [9, -1.70], [14, -1.62], [22, -1.58], [30, -1.55], [36.5, -1.50], [41.5, -1.30], [45.0, -0.62], [47.5, 0.40], [49.0, 1.55], [50.4, 2.95], [51.5, 4.0], [63, 4.2]]);
const HZW = x => 0.12 + 0.66 * sstep(25, 48, x);                   // Höhe des hellblauen Bands darüber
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
/* Türen nach dem Boeing-Flughafenhandbuch (D6-58333, Bild 2.7.1): Mitte x ab Nase, Breite, Höhe. Vier Türpaare (Typ A). */
const DOORS = [{ n: 1, x: 6.30, w: 1.07, h: 1.87 }, { n: 2, x: 18.36, w: 1.07, h: 1.87 }, { n: 3, x: 35.43, w: 1.07, h: 1.87 }, { n: 4, x: 49.66, w: 1.07, h: 1.87 }];
DOORS.forEach(d => { d.y0 = FLOOR + 0.02; d.y1 = d.y0 + d.h; });
/* Frachttüren: vorn und hinten rechts je 2,69 m breit, die Bulk-Tür sitzt bei der 787 links (Bild 2.7.1); side +1 = links */
const CARGO = [{ x0: 9.655, x1: 12.345, y0: CFLOOR + 0.02, y1: CFLOOR + 1.72, side: -1, nm: 'Forward cargo door' }, { x0: 41.965, x1: 44.655, y0: CFLOOR + 0.02, y1: CFLOOR + 1.72, side: -1, nm: 'Aft cargo door' }, { x0: 47.27, x1: 48.23, y0: CFLOOR + 0.10, y1: CFLOOR + 1.24, side: 1, nm: 'Bulk cargo door' }];
/* Kabinenfenster der 787: die grössten im Linienverkehr, 0,27 × 0,47 m, elektrisch abdunkelbar. Teilung 0,61 m (24 Zoll);
   Gruppen in der Boeing-Seitenansicht (Bild 2.3.2) ausgemessen. Jeweils [x des ersten Fensters, Anzahl, Teilung]; über dem Flügel
   verdeckt die Zeichnung einige Fenster, dort läuft die Teilung durch. */
const WIN = { y0: FLOOR + 0.91, y1: FLOOR + 1.36, w: 0.27 }, WINX = [];
[[8.26, 9, 0.6075], [14.35, 5, 0.6075], [19.83, 24, 0.6115], [36.52, 14, 0.6075], [46.09, 4, 0.643]].forEach(g => { for (let i = 0; i < g[1]; i++) WINX.push(g[0] + i * g[2]); });
/* Cockpitfenster der linken Seite: die 787 hat nur vier Scheiben, je Seite eine grosse Frontscheibe und ein Seitenfenster mit spitzem
   hinterem Ende. Ecken = Schnittpunkte der geraden Glaskanten, gemeinsam aus sechs Fotos (EVA, Jetstar, Thai schräg vorn, Scoot seitlich,
   Thomson und KLM genau von vorn) mit Bugform und Kameraposen ausgeglichen (Dez. 2026): Brüstung 0,39 bis 0,48 m über der Rumpfachse,
   Oberkante 1,04 bis 1,08 m. Ecken als x mit Höhe y oder Abstand z von der Mitte; daraus wird ein Umriss mit stark gerundeten Ecken auf der Haut (= Glaskante). */
const CW_DEF = [
  { n: 'Windshield', p: [{ x: 1.479, z: 0.06 }, { x: 2.046, y: 0.462 }, { x: 2.689, y: 1.08 }, { x: 2.189, z: 0.06 }] },
  { n: 'Side window', p: [{ x: 2.159, y: 0.465 }, { x: 3.099, y: 0.39 }, { x: 3.461, y: 0.583 }, { x: 3.299, y: 1.041 }, { x: 2.774, y: 1.075 }] }   // gleicher Umlaufsinn wie die Frontscheibe; spitzes hinteres Ende wie auf den Fotos
];
const s3 = (x, t, off) => { const p = fpt(x, t, off); return V(p[0], p[1], p[2]); };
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
const CWIN = CW_DEF.map(d => outline(d, 0.12));   // Ecken stark gerundet wie die echten Scheiben (Tangentenlänge 0,12 m)
const NLG_BAY = { x0: 3.0, x1: 6.1, hz: 0.55 }, MLG_BAY = { x0: GEARX.main - 2.4, x1: GEARX.main + 2.4 };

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
  [XN, 17.0, 27.5, 38.5, 46.5, 53.5].forEach(x => C.fillRect(PX(x) - K, 0, 2 * K, TH));
  C.fillStyle = 'rgba(92,104,118,.20)';
  for (let x = 4.6; x < 58; x += 2.4) C.fillRect(PX(x) - K * 0.5, 0, K, TH);
  [0.20, 1.05, -0.42, -1.12].forEach(t => [t, PI - t].forEach(q => C.fillRect(PX(4.4), PY(q) - K * 0.7, PX(58) - PX(4.4), 1.4 * K)));
  SIDES.forEach(side => {
    DOORS.forEach(d => {
      const x0 = d.x - d.w / 2, x1 = d.x + d.w / 2; if (!inX(x0, x1)) return;
      stroke(C, rr(x0 - 0.016, x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.13, side), '#6c7682', 3.2);
      /* schmales Türfenster in der Türmitte, auf Höhe der Kabinenfenster */
      fill(C, rr(d.x - 0.10, d.x + 0.10, d.y0 + 0.92, d.y0 + 1.34, 0.08, side), '#9aa3ad'); fill(C, rr(d.x - 0.078, d.x + 0.078, d.y0 + 0.942, d.y0 + 1.318, 0.07, side), '#101820');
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
    if (inX(1.4, 4)) CWIN.forEach(W => { const P = W.P.map(p => [PX(p[0]), PY(side > 0 ? p[1] : PI - p[1])]); stroke(C, P, '#2a3038', 4); fill(A, P, '#000'); });
    /* statische Druckabnehmer und Markierungen am Bug */
    if (inX(3, 6)) [[4.75, -0.75], [4.95, -0.75], [4.85, -1.0]].forEach(q => { const o = xy(q[0], q[1], side); C.fillStyle = '#9098a0'; C.beginPath(); C.arc(o[0], o[1], 3.2 * K, 0, TAU); C.fill(); });
  });
  CARGO.forEach(d => { if (!inX(d.x0, d.x1)) return; stroke(C, rr(d.x0 - 0.016, d.x1 + 0.016, d.y0 - 0.016, d.y1 + 0.016, 0.09, d.side), '#6c7682', 3.2); fill(A, rr(d.x0, d.x1, d.y0, d.y1, 0.08, d.side), '#000'); });
  if (inX(NLG_BAY.x0, NLG_BAY.x1)) under(NLG_BAY.x0, NLG_BAY.x1, NLG_BAY.hz).forEach(P => fill(A, P, '#000'));
  [[13.0, 14.2], [38.4, 39.4], [51.0, 51.9]].forEach(q => { if (inX(q[0], q[1])) under(q[0], q[1], 0.5).forEach(P => stroke(C, P, 'rgba(92,104,118,.6)', 2.2)); });
  const tex = new T.CanvasTexture(C.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = MAXANI;
  const aTex = new T.CanvasTexture(A.canvas); aTex.anisotropy = Math.min(8, MAXANI);
  return { tex, aTex };
}
const SKIN_N = makeSkin(0, XN, LOW ? 1024 : 2048, LOW ? 2048 : 4096), SKIN = makeSkin(XN, LEN, LOW ? 4096 : 8192, LOW ? 1024 : 2048);

/* Schriftzug eben in (x, y) gezeichnet und über die Höhe y auf die Haut gelegt; kleinere Zeile „787-9“ vor Tür 4 */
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
const TITLE = decal([['ATPL', LIV.navy, '700'], ['Ready', LIV.sky, '600']], 8.5, FLOOR + 1.66, 1.0);
const TYPE = decal([['787-9', LIV.navy, '700']], 45.6, FLOOR + 1.62, 0.44);

let c;
c = comp({
  id: 'rumpf', name: 'Fuselage skin', short: 'Fuselage', cat: 'Structure', ata: '53', color: 0xf0f2f4, clip: true, cast: true, recv: true, anchor: [20, 3.2, 1.0],
  text: 'The 787 is the first airliner with a fuselage made of carbon-fibre-reinforced plastic (CFRP). Instead of many sheet metal panels it consists of a few barrel sections, each wound in one piece on a mandrel and baked in an autoclave; this saves thousands of rivets and joints. CFRP hardly fatigues or corrodes: that is why the cabin may be kept at a cabin altitude of 6,000 ft instead of 8,000 ft, with higher humidity, and the windows are the largest in airline service.',
  facts: [['Overall length', '62.81 m (fuselage alone 62.00 m)'], ['Fuselage cross-section', '5.77 m wide, 5.94 m high'], ['Cabin width', 'approx. 5.49 m'], ['Fenster', '0.27 × 0.47 m, electrically dimmable'], ['Material', 'CFRP barrel sections, about 50% of the structure']],
  parts: ['Outer skin', 'Cabin windows', 'Cockpit windows', 'Tail cone', 'Inside']
});
(function () {
  const mI = c.m(0xdcd8cf, { metal: 0, rough: 0.85, side: T.BackSide, glow: 0xdcd8cf, gi: 0.22 }); mI.userData.noHi = true;
  const skinMat = (S, alpha) => { const m = c.m(0xffffff, paint({ map: S.tex })); if (alpha) { m.alphaMap = S.aTex; m.alphaTest = 0.5; } return m; };
  const mN = skinMat(SKIN_N, true), mM = skinMat(SKIN, true), mIN = mI.clone(), mIM = mI.clone(); c.mats.push(mIN, mIM);
  mIN.alphaMap = SKIN_N.aTex; mIM.alphaMap = SKIN.aTex; mIN.alphaTest = mIM.alphaTest = 0.5;
  const gN = gridGeo(uniq(stepsBy(1.10, 4.2, 0.05).concat(stepsBy(4.2, XN, 0.2))), TS, (xx, t) => fpt(xx, t), { uv: noseUV, nrm: fnrm });
  const gM = gridGeo(uniq(stepsBy(XN, 45.6, 0.8).concat(stepsBy(45.6, LEN, 0.3))), TS, (xx, t) => fpt(xx, t), { uv: skinUV, nrm: fnrm });
  c.add(gN, mN, null, 'Outer skin, nose section'); c.add(gN, mIN, null, 'Inside of the skin', { cast: false, recv: false });
  c.add(gM, mM, null, 'Outer skin'); c.add(gM, mIM, null, 'Inside of the skin', { cast: false, recv: false });
  /* Heck: der Konus endet in der runden Auslassöffnung der APU (Rohr nach innen, dunkel) */
  { const yc = (FT(LEN) + FB(LEN)) / 2; c.add(gridGeo([0, 1, 2], TS, (k, t) => { const p = fpt(LEN, t); return k === 0 ? p : k === 1 ? [LEN - 0.02, lerp(p[1], yc, 0.12), p[2] * 0.88] : [LEN - 0.6, lerp(p[1], yc, 0.2), p[2] * 0.8]; }), c.m(0x2a2e33, { metal: 0.6, rough: 0.6, side: T.DoubleSide }), null, 'APU exhaust'); }
  [TITLE, TYPE].forEach((D, k) => {
    const xs = stepsBy(D.x0, D.x1, 0.1), xm = (D.x0 + D.x1) / 2, m = c.m(0xffffff, { map: D.tex, metal: 0, rough: 0.6, side: T.FrontSide, env: 0.3 });
    m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4;
    SIDES.forEach(side => {
      const ts = range(tOf(xm, D.yL, side), tOf(xm, D.yT, side), 24);
      c.add(gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.006), { flip: side < 0, uv: (xx, t) => { const u = (xx - D.x0) / (D.x1 - D.x0); return [side > 0 ? u : 1 - u, (fpt(xx, t)[1] - D.yL) / (D.yT - D.yL)]; } }), m, null, k ? 'Type designation 787-9' : 'ATPLReady lettering', { cast: false });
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
    /* Rahmen wie auf den Fotos: heller Streifen von rund 5 cm ausserhalb der Glaskante (Umriss = Glaskante) */
    const kk = i => 0.05 / (s3(W.P[i][0], W.P[i][1]).distanceTo(s3(W.c[0], W.c[1])) || 1);
    FR.push(gridGeo(idx, [0, 1, 2, 3], (i, j) => { const k = kk(i); return at(i, [1 + k * 1.0, 1 + k * 0.8, 1 + k * 0.08, 1 - k * 0.2][j], [0.001, 0.005, 0.005, -0.02][j]); }, { flip: side > 0 }));
    GC.push(gridGeo(idx, [0, 0.3, 0.6, 0.85, 1.02], (i, k) => at(i, Math.max(k, 0.001), -0.02), { flip: side > 0 }));
  }));
  const gCab = merge(G), gCk = merge(GC);
  c.add(gCab, mG1, null, 'Cabin windows', { cast: false, recv: false }); c.add(gCab, mG2, null, 'Cabin windows', { cast: false, recv: false });
  c.add(gCk, mG1, null, 'Cockpit windows', { cast: false, recv: false }); c.add(gCk, mG2, null, 'Cockpit windows', { cast: false, recv: false });
  c.add(merge(FR), c.m(0xd0d5da, { metal: 0.1, rough: 0.45, side: T.DoubleSide }), null, 'Cockpit window frames', { cast: false });
  /* Mittelpfosten und Scheibenwischer */
  const wip = [];
  SIDES.forEach(side => { const P = [1.47, 1.60, 1.73, 1.85].map(x => s3(x, tOfZ(x, 0.19 * side, true), 0.028)); wip.push(rod(P[0], P[1], 0.011, 6), rod(P[1], P[3], 0.007, 5), rod(P[1].clone().add(V(0, 0, 0.012 * side)), P[3].clone().add(V(0, 0, 0.012 * side)), 0.009, 5), sph(0.025, P[0].x, P[0].y, P[0].z)); });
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
  const xs = uniq([1e-6, 0.0003, 0.001, 0.003, 0.006, 0.01, 0.02, 0.035, 0.06, 0.08].concat(stepsBy(0.1, 1.10, 0.04)));   // endet genau am ersten Ring der Bugsektion
  c.add(gridGeo(xs, TS, (xx, t) => fpt(xx, t), { nrm: fnrm }), c.m(0xf6f7f8, paint()), null, 'Radome');
  /* Radomnaht: auf allen Fotos als feine Linie sichtbar, leicht nach vorn geneigt (oben x 1,05, unten x 1,33; an vier Fotos vermessen) */
  const sx = t => { let x = SEAM_A; for (let i = 0; i < 5; i++) x = SEAM_A + SEAM_B * fpt(x, t)[1]; return x; };
  const SX = TS.map(sx).concat([sx(TS[0])]), TT = TS.concat([TS[0] + TAU]);
  c.add(gridGeo([-1, 1], range(0, TT.length - 1, TT.length - 1), (j, i) => fpt(SX[i] + j * 0.007, TT[i], 0.004), { nrm: (j, i) => fnrm(SX[i], TT[i]) }), c.m(0x7d8792, { metal: 0, rough: 0.6, op: 0.7, side: T.FrontSide }), null, 'Radome joint', { cast: false, recv: false });
})();
const RADAR = new T.Group(); RADAR.position.set(0.95, -1.02, 0); byId.radom.g.add(RADAR);
RADAR.add(new T.Mesh(merge([cyl(0.34, 0.34, 0.05, 'x', 0, 0, 0, 30), cyl(0.05, 0.05, 0.30, 'x', 0.18, 0, 0, 10)]), byId.radom.m(0x7f8a95, { metal: 0.6, rough: 0.4 })));

c = comp({
  id: 'tueren', name: 'Doors', short: 'Doors', cat: 'Cabin and cargo', ata: '52', color: 0xe2e6ea, cast: true, anchor: [18.36, 0.6, 3.0],
  text: 'The 787-9 has four type A doors per side; passengers board on the left, servicing is on the right. The doors are plug doors: cabin pressure presses them into the frame. To open, they lift, swing outwards and slide forward along the fuselage; an electric drive assists. Low on the right are the large cargo doors for the forward and aft holds; the bulk door for loose baggage is at the rear on the left.',
  facts: [['Doors', '1.07 × 1.88 m, 4 per side (type A)'], ['Door sill', '4.2 to 4.8 m above ground'], ['Forward cargo door', '2.69 × 1.70 m, right'], ['Aft cargo door', '2.69 × 1.70 m, right'], ['Bulk door', 'rear left'], ['Escape slides', 'in every door, dual lane']],
  parts: ['Cabin doors 1–4', 'Cargo doors', 'Escape slide packs']
});
const ANIM = { doors: [], cargo: [], slats: [], kru: [], flaps: [], flaperon: [], ail: [], spoil: [], elev: [], ths: [], rud: [], fold: [] };
(function () {
  const mIn = c.m(0xd2ccc0, { rough: 0.7, side: T.BackSide }); FUS.doorMat = [SKIN_N, SKIN].map(S => c.m(0xffffff, paint({ map: S.tex })));
  SIDES.forEach(side => DOORS.forEach(d => {
    const g = new T.Group(); c.g.add(g);
    const ts = range(tOf(d.x, d.y0, side), tOf(d.x, d.y1, side), 14), xs = range(d.x - d.w / 2, d.x + d.w / 2, 6);
    const geo = gridGeo(xs, ts, (xx, t) => fpt(xx, t, 0.004), { flip: side < 0, uv: d.x < XN ? noseUV : skinUV });
    c.add(geo, FUS.doorMat[d.x < XN ? 0 : 1], g, 'Door ' + d.n + (side > 0 ? ' links' : ' rechts')); c.add(geo, mIn, g, 'Door ' + d.n);
    ANIM.doors.push({ g, w: d.w, side });
  }));
  const mC = FUS.doorMat[1];   // Frachttüren tragen die Hauttextur: Band und dunkler Bauch laufen über sie hinweg
  CARGO.forEach(d => {
    const sd = d.side, tTop = tOf((d.x0 + d.x1) / 2, d.y1, sd), A = fv3(d.x0, tTop, 0.01), B = fv3(d.x1, tTop, 0.01);
    const p = sd < 0 ? pivot(c.g, B, A) : pivot(c.g, A, B); const ts = range(tOf(d.x0, d.y0, sd), tTop, 10);
    c.add(gridGeo(range(d.x0, d.x1, 6), ts, (xx, t) => fpt(xx, t, 0.004), { flip: sd < 0, uv: skinUV }), mC, p.inner, d.nm);
    c.add(gridGeo(range(d.x0, d.x1, 6), ts, (xx, t) => fpt(xx, t, 0.004), { flip: sd < 0 }), mIn, p.inner, d.nm);
    ANIM.cargo.push(p);
  });
})();

c = comp({
  id: 'verkleidung', name: 'Wing-to-body fairing', short: 'Fairing', cat: 'Structure', ata: '53', color: 0xdfe3e7, cast: true, recv: true, clip: true, anchor: [28, -2.9, 2.6],
  text: 'The large belly fairing smooths the junction between wing and fuselage. Below it lie the centre wing box, the gear bays, the air conditioning packs and many lines. It is made of light composite panels and carries no loads.',
  facts: [['Length', 'approx. 19 m'], ['Material', 'Composite sandwich'], ['Below it', 'Centre wing box, main gear bay, packs']],
  parts: ['Belly fairing', 'Access panels']
});
(function () {
  /* Umriss aus der Boeing-Seitenansicht und Draufsicht: Bauch knapp unter dem Rumpf, hinten läuft die Verkleidung in eine Spitze aus */
  const yb = pchip([[19.3, -2.2], [20.5, -2.7], [22.5, -2.94], [25, -3.02], [33, -3.02], [35.5, -2.92], [37, -2.62], [38, -2.25]]);
  const yt = pchip([[19.3, -1.5], [21, -1.0], [24, -0.75], [33, -0.75], [36, -1.15], [38, -1.85]]);
  const wd = pchip([[19.3, 2.35], [21, 2.92], [23, 3.18], [33, 3.18], [35.5, 3.02], [37, 2.68], [38, 2.25]]);
  const secs = stepsBy(19.3, 38, 0.35).map(x => ({ x, y0: yb(x), y1: yt(x), w: wd(x) }));
  const g = loft(secs, 2.4, 48);
  c.add(g, c.m(NIGHT, paint()), null, 'Belly fairing');
  /* Lufteinlässe vorn an der Verkleidung (Fotos Paris 2013): je Seite ein rechteckiger Staulufteinlass für die Wärmetauscher der Klimaanlage
     und darunter die Hutze, durch die die elektrischen Kabinenluftverdichter ansaugen. Lage nach den Fotos geschätzt. */
  const e = 2 / 2.4, fp = (x, a, k) => { const y0 = yb(x), y1 = yt(x); return [x, (y0 + y1) / 2 + (y1 - y0) / 2 * k * spow(Math.sin(a), e), wd(x) * k * spow(Math.cos(a), e)]; };
  const mDark = c.m(0x0c0e11, { metal: 0.3, rough: 0.7, side: T.DoubleSide }), mRim = c.m(0xaeb5bc, { metal: 0.6, rough: 0.4, side: T.DoubleSide });
  const patch = (x0, x1, a0, a1, k) => gridGeo(range(x0, x1, 6), range(a0, a1, 4), (x, a) => fp(x, a, k));
  const rim = both(merge([patch(21.22, 22.38, -0.66, -0.63, 1.006), patch(21.22, 22.38, -0.37, -0.34, 1.006), patch(21.22, 21.27, -0.66, -0.34, 1.006), patch(22.33, 22.38, -0.66, -0.34, 1.006)]));
  c.add(both(patch(21.27, 22.33, -0.63, -0.37, 1.004)), mDark, null, 'Ram air inlet', { cast: false }); c.add(rim, mRim, null, 'Ram air inlet', { cast: false });
  { const q = fp(22.55, -0.92, 1), sc = sph(1, 0, 0, 0, 0.62, 0.15, 0.24, 16, 10), mouth = sph(1, -0.36, 0, 0, 0.3, 0.105, 0.17, 12, 8);
    const put = g2 => { g2.rotateX(0.55); g2.translate(q[0], q[1] - 0.02, q[2] + 0.02); return g2; };
    c.add(both(put(sc)), c.m(NIGHT, paint()), null, 'Cabin air compressor inlet'); c.add(both(put(mouth)), mDark, null, 'Cabin air compressor inlet', { cast: false }); }
})();

c = comp({
  id: 'antennen', name: 'Antennas', short: 'Antennas', cat: 'Avionics and lights', ata: '23 / 34', color: 0xd9dde2, cast: true, anchor: [17, 3.3, 0.2],
  text: 'Radio and navigation antennas sit on the top and bottom of the fuselage so that at least one always sees the ground station or the satellite. The swept blades are the VHF communication antennas, the small blades below are for DME and the transponder, the flat fairing on top covers the satellite antenna. Flush plates serve TCAS, GPS, the radio altimeters and the marker receiver. The positions in the model are approximate.',
  facts: [['VHF', '3 radios, blade antennas top and bottom'], ['SATCOM', 'flat antenna fairing on top'], ['Under the belly', 'DME, transponder, radio altimeters, marker'], ['In the fin', 'VOR and HF antennas'], ['In the radome', 'Weather radar, localizer and glide slope']],
  parts: ['VHF blade antennas', 'SATCOM fairing', 'DME and transponder blades', 'TCAS and GPS plates']
});
(function () {
  /* Schwertantenne: gepfeilte, zugespitzte Platte mit linsenförmigem Querschnitt; up = auf dem Rumpfrücken, sonst unter dem Bauch */
  function blade(x, up, h, ch) {
    const y0 = yOfZ(x, 0, up) + (up ? -0.02 : 0.02), sg = up ? 1 : -1, as = range(0, TAU, 10);
    return gridGeo(range(0, 1, 5), as, (k, a) => { const cc = ch * (1 - 0.5 * k), xc = x + 0.55 * h * k + cc / 2; return [xc - cc / 2 * Math.cos(a), y0 + sg * h * k, 0.022 * (1 - 0.4 * k) * Math.sin(a)]; }, { flip: !up });
  }
  const plate = (x, up, l, w) => { const y = yOfZ(x, 0, up); return sph(1, x, y, 0, l / 2, 0.035, w / 2, 14, 8); };
  const mW = c.m(0xf6f7f8, paint()), mN = c.m(NIGHT, paint()), mG = c.m(0xc9ced3, { metal: 0.2, rough: 0.5 });
  c.add(merge([blade(16.9, true, 0.42, 0.42), blade(52.2, true, 0.22, 0.26)]), mW, null, 'VHF blade antenna (top)');
  c.add(merge([blade(15.2, false, 0.40, 0.42), blade(41.6, false, 0.40, 0.42)]), mN, null, 'VHF blade antenna (bottom)');
  c.add(merge([blade(11.9, false, 0.12, 0.16), blade(13.1, false, 0.12, 0.16), blade(40.2, false, 0.12, 0.16)]), mN, null, 'DME and transponder blades');
  c.add(merge([sph(1, 36.4, RH - 0.02, 0, 1.25, 0.13, 0.42, 20, 10), plate(8.6, true, 0.42, 0.30), plate(12.6, true, 0.16, 0.13), plate(13.4, true, 0.16, 0.13)]), mW, null, 'SATCOM fairing, TCAS and GPS plates');
  c.add(merge([plate(9.3, false, 0.42, 0.30), plate(43.2, false, 0.2, 0.2), plate(44.0, false, 0.2, 0.2), plate(45.4, false, 0.2, 0.2), plate(46.2, false, 0.2, 0.2)]), mG, null, 'TCAS, radio altimeter and marker plates', { cast: false });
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
/* Statikentlader: dünne Stäbe an der Hinterkante, die die Reibungsladung an die Luft abgeben (L = Länge, in Strömungsrichtung nach hinten) */
function wicks(D, ss, L) { return merge(ss.map(s => { const a = fv(D, s, 0.995, 0), b = a.clone(); b.x += L || 0.26; return merge([rod(a, b, 0.007, 5), rod(a.clone().lerp(b, 0.82), b, 0.012, 5)]); })); }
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

/* ---------- Flügel der 787-9 (Station s = Abstand von der Rumpfmitte, linke Seite) ----------
   Grundriss aus der Boeing-Draufsicht 1:500 (Bild 9.2.2) abgegriffen: Spannweite 60,12 m, Vorderkante 34,8° gepfeilt, Hinterkante innen
   fast gerade und nach aussen ohne Knick zunehmend gepfeilt, ab s = 25,7 m die nach hinten gezogene Spitze (Raked Wingtip) bis x 43,4 m.
   Höhe über der Spannweite aus der Vorderansicht (Bild 2.2.2): Flügel am Boden, deutliche V-Stellung. */
const SB = 2.88, KINK = 10.5, RAKE = 25.7, FOLD = 26.7, TIP = 30.06;
const W_LET = pchip([[25.7, 37.786], [26.19, 38.13], [26.71, 38.52], [27.23, 38.93], [27.74, 39.48], [28.26, 40.06], [28.77, 40.74], [29.29, 41.54], [29.81, 42.55], [30.0, 43.05], [30.06, 43.25]]);
const W_TET = pchip([[2.88, 33.80], [4, 33.83], [6, 33.92], [8, 34.0], [9.68, 34.12], [10.71, 34.32], [11.74, 34.58], [12.77, 34.9], [13.81, 35.33], [15.35, 36.0], [16.39, 36.41], [17.42, 36.85], [18.45, 37.27], [19.48, 37.7], [20.52, 38.15], [21.55, 38.6], [22.58, 39.05], [23.61, 39.5], [24.65, 39.95], [25.68, 40.42], [26.71, 40.86], [27.74, 41.38], [28.26, 41.7], [28.77, 42.1], [29.29, 42.62], [29.81, 43.2], [30.06, 43.45]]);
const W_Y = pchip([[0, -1.10], [2.88, -0.95], [7, -0.62], [12, -0.03], [16, 0.52], [20, 1.07], [24, 1.53], [28, 2.07], [30.06, 2.42]]);
const W = {
  le: s => { s = Math.max(s, SB); return s > RAKE ? W_LET(s) : 19.944 + 0.694 * s - 0.8 * Math.pow(1 - clamp((s - SB) / 1.4, 0, 1), 2); },
  te: s => W_TET(Math.max(s, SB)),
  ch: s => W.te(s) - W.le(s),
  tc: s => s <= SB ? 0.15 : s <= KINK ? lerp(0.15, 0.115, (s - SB) / (KINK - SB)) : lerp(0.115, 0.09, (s - KINK) / (TIP - KINK)),
  yr: s => W_Y(s),
  tw: s => s <= SB ? 0.04 : lerp(0.04, -0.03, (s - SB) / (TIP - SB)),
  cam: 0.02,
  pt: (x, h, s) => [x, W.yr(s) + h, s]
};
/* Hinterkanten-Klappen: Innenklappe, Flaperon (hinter dem Triebwerk), Aussenklappe, Querruder */
const FLAP_S = [[SB + 0.05, 9.0], [12.0, 21.6]], FLPR_S = [9.05, 11.95], AIL_S = [21.7, 26.4];
/* Vorflügel: je Seite einer innen und fünf aussen (Boeing-Flughandbuch); zwischen dem inneren Vorflügel und der Gondel schliesst eine Krügerklappe die Lücke */
const SLAT_S = [[3.9, 8.0], [11.4, 14.42], [14.47, 17.46], [17.51, 20.5], [20.55, 23.54], [23.59, 26.6]], KRU_S = [8.08, 9.3];
const SPOIL_S = [[3.5, 5.3], [5.35, 7.15], [7.2, 8.95], [12.3, 14.2], [14.25, 16.15], [16.2, 18.1], [18.15, 20.05]];
const CFK = s => s <= FLAP_S[0][1] + 0.02 ? 0.28 : s < FLPR_S[1] + 0.05 ? 0.26 : s < AIL_S[0] - 0.05 ? 0.25 : 0.23;   // Klappentiefe als Anteil der Profiltiefe
const fFlap = s => 1 - CFK(s);
const inSlat = s => SLAT_S.some(r => s > r[0] && s < r[1]);
const inTE = s => FLAP_S.some(r => s > r[0] && s < r[1]) || (s > FLPR_S[0] && s < FLPR_S[1]) || (s > AIL_S[0] && s < AIL_S[1]);
const XE = 20.80, YE = -2.23, ZE = 9.91;                      // Triebwerk: Einlauflippe 20,80 m hinter der Nase, Achse 9,91 m neben der Mitte (Boeing Bild 2.2.2)
const WTEX = (function () {
  const N = LOW ? 1024 : 2048, cvs = document.createElement('canvas'); cvs.width = cvs.height = N;
  const x = cvs.getContext('2d'); x.fillStyle = '#b5bbc1'; x.fillRect(0, 0, N, N);
  const U = f => f * N, Vv = (s, up) => (1 - ((up ? 0.5 : 0) + 0.5 * s / 31)) * N;
  x.strokeStyle = 'rgba(70,80,92,.30)'; x.lineWidth = N / 1024 * 1.2;
  [true, false].forEach(up => {
    [0.13, 0.66].forEach(f => { x.beginPath(); x.moveTo(U(f), Vv(0, up)); x.lineTo(U(f), Vv(31, up)); x.stroke(); });
    for (let s = SB; s < FOLD; s += 0.66) { x.beginPath(); x.moveTo(U(0.12), Vv(s, up)); x.lineTo(U(0.67), Vv(s, up)); x.stroke(); }
  });
  x.strokeStyle = 'rgba(60,70,82,.5)'; x.fillStyle = 'rgba(140,148,156,.5)';
  for (let s = SB + 0.4; s < 25; s += 1.32) { x.beginPath(); x.ellipse(U(0.4), Vv(s, false), N * 0.03, N * 0.005, 0, 0, TAU); x.fill(); x.stroke(); }
  const t = new T.CanvasTexture(cvs); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
const wingUV = (s, f, side) => [f, (side > 0 ? 0.5 : 0) + 0.5 * s / 31];

/* Höhenleitwerk: Spannweite 19,81 m, Vorderkante 40° gepfeilt, Spitzen bei x 62,7 m (Draufsicht 1:500), V-Stellung 5,6° (Vorderansicht).
   Seitenleitwerk: Vorderkante 44° gepfeilt mit Rückenflosse, Oberkante 17,0 m über Grund (Bild 2.3.2). h = Höhe über VT.base. */
const HT = { le: s => 52.8 + 0.85 * s + 0.9 * Math.pow(Math.max(0, s - 9.3) / 0.6, 2.4), te: s => 59.20 + 0.338 * s, ch: s => HT.te(s) - HT.le(s), tc: () => 0.09, cam: 0, pt: (x, h, s) => [x, 0.80 + 0.098 * s + h, s], tw: () => 0 };
const HT_TIP = 9.905, HT_PIV = 57.4, HT_Y = 0.92;
const VT = {
  base: 1.6, H: 9.93, leL: h => 49.79 + 0.974 * h, te: h => 58.055 + 0.39 * h,
  le: h => VT.leL(h) - 5.5 * Math.pow(1 - clamp((h - 0.3) / 2.2, 0, 1), 2) + 0.8 * Math.pow(clamp((h - 9.36) / 0.57, 0, 1), 2.2),
  ch: h => VT.te(h) - VT.le(h), tc: h => 0.085 * (VT.te(h) - VT.leL(h)) / VT.ch(h), cam: 0, pt: (x, t, h) => [x, VT.base + h, t]
};
const fRud = h => (VT.te(h) - 0.31 * (VT.te(h) - VT.leL(h)) - VT.le(h)) / VT.ch(h);   // Drehachse des Seitenruders als Anteil der Profiltiefe
const VTL = { xc: 56.9, yc: VT.base + 4.9, span: 4.6 };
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
  id: 'fluegel', name: 'CFRP wing', short: 'Wing', cat: 'Structure', ata: '57', color: 0xc3c8cd, cast: true, recv: true, anchor: [32, 0.6, 16],
  text: 'The 787 wing is made of carbon-fibre-reinforced plastic (CFRP); Mitsubishi Heavy Industries builds the spars and skins in Nagoya, and they are baked in an autoclave. It is slender and very flexible: in cruise the tips bend clearly upwards, while on the ground you only see the basic dihedral. The raked wingtips replace winglets and lower induced drag. On the upper surface ahead of the flaps are the heater mats of the electric wing anti-ice.',
  facts: [['Wingspan', '60.12 m'], ['Wing area', 'approx. 377 m²'], ['Sweep', 'Leading edge approx. 35°'], ['Aspect ratio', 'approx. 9.6'], ['Material', 'CFRP spars and skins'], ['Anti-ice', 'electric heater mats, no bleed air']],
  parts: ['Wing box', 'Fixed leading edge', 'Trailing edge', 'Flap track fairings']
});
/* Verkleidung einer Klappenschiene: vorderer Teil fest am Flügel, hinterer Teil fährt mit der Klappe */
function canoe(s, part, k) {
  k = k || 1;
  const xa = W.le(s) + (1 - 0.5 * k) * W.ch(s), xb = W.te(s) + 1.5 * k, xs = W.le(s) + (fFlap(s) + 0.03) * W.ch(s), secs = [];
  const us = part === 0 ? range(0, (xs - xa) / (xb - xa), 10) : range((xs - xa) / (xb - xa), 1, 12);
  us.forEach(u => {
    const xx = lerp(xa, xb, u), f = Math.min(1, (xx - W.le(s)) / W.ch(s)), sh = Math.pow(Math.sin(PI * Math.pow(clamp(u, 0.001, 0.999), 0.75)), 0.7);
    const yl = foilPt(W, s, f, -1)[1] + (xx > W.te(s) ? -0.02 * (xx - W.te(s)) : 0);
    secs.push({ x: xx, y1: yl + 0.08 * clamp((1 - f) / 0.25, 0, 1), y0: yl - 0.62 * k * sh - 0.02, w: 0.04 + 0.22 * Math.sqrt(k) * sh, z: s });
  });
  return loft(secs, 2.3, 14);
}
/* Drei Verkleidungen je Seite, Lage aus der Boeing-Draufsicht (Bild 2.2.2): am Knick und zweimal an der Aussenklappe */
const CANOE_S = [8.96, 14.8, 19.2];
/* Dazu kleine Verkleidungen über den Lagern von Flaperon und Aussenklappe (Fotos von unten, 787-9 im Steigflug): [Station, Grösse] */
const CANOE_K = [[11.1, 0.42], [12.55, 0.42], [21.45, 0.36]];
(function () {
  const L = [], WB = uniq([1.0, SB, 3.3, 3.6].concat(...SLAT_S, FLAP_S[0], FLAP_S[1], FLPR_S, AIL_S, [KINK, FOLD]));
  for (let i = 0; i < WB.length - 1; i++) {
    const a = WB[i], b = WB[i + 1], m = (a + b) / 2;
    const f1 = m < SB ? 1 : inTE(m) ? (s => fFlap(s) + 0.035) : 1;
    L.push(foilGeo(W, stepsBy(a, b, 0.9), inSlat(m) ? 0.11 : 0, f1, { nF: 16, nose: inSlat(m) ? 0.03 : 0, uv: wingUV }));
  }
  c.add(both(merge(L)), c.m(0xffffff, paint({ map: WTEX, rough: 0.46, ccr: 0.12 })), null, 'Wing box and fixed edges');
  c.add(both(merge(CANOE_S.map(s => canoe(s, 0)).concat(CANOE_K.map(q => canoe(q[0], 0, q[1]))))), c.m(0xb3b9bf, paint({ rough: 0.46 })), null, 'Flap track fairing, fixed part');
})();

c = comp({
  id: 'klappspitze', name: 'Raked wingtips', short: 'Wing tip', cat: 'Structure', ata: '57-30', color: 0x6ad1ff, cast: true, recv: true, anchor: [41.5, 2.3, 28.6],
  text: 'Instead of winglets the 787 has rearward-swept, highly swept wingtips (raked wingtips). Outboard, the leading edge curves back more and more, and the chord tapers almost to zero. This extends the span and weakens the tip vortices, so it lowers induced drag without a vertical winglet adding bending load and weight. The tips are fixed, not folding; with a span of 60.12 m the 787-9 is an ICAO code E aircraft.',
  facts: [['Form', 'Raked wingtip, no winglet'], ['Start', 'approx. 25.7 m from the fuselage centre line'], ['Wingspan', '60.12 m'], ['Aerodrome code', 'E'], ['In the tip', 'Navigation lights and strobes']],
  parts: ['Left wing tip', 'Right wing tip']
});
(function () {
  const g = foilGeo(W, stepsBy(FOLD, TIP - 0.005, 0.2).concat([TIP]), 0, 1, { nF: 16, uv: wingUV }), m = c.m(NIGHT, paint({ rough: 0.42, ccr: 0.12 }));   // Lackierung «Horizont»: Spitzen nachtblau
  SIDES.forEach(side => c.add(sideGeo(g, side), m, null, side > 0 ? 'Left wing tip' : 'Right wing tip'));
  c.add(both(wicks(W, [27.2, 28.3, 29.3, 29.95])), c.m(0x22262b, { metal: 0.2, rough: 0.6 }), null, 'Static dischargers', { cast: false });
})();

c = comp({
  id: 'fluegelstruktur', name: 'Wing structure', cat: 'Structure', ata: '57-10', color: 0x8fa3b5, vis: false, anchor: [30, -0.3, 12],
  text: 'The CFRP front and rear spars form the load-carrying wing box with the upper and lower skins; it is also the tank. Ribs divide it into sections. In the middle of the fuselage the centre wing box joins both halves. The main landing gear hangs on the rear spar and an auxiliary spar.',
  facts: [['Spars', '2 of CFRP (approx. 13 % and 66 % chord)'], ['Spar length', 'about 27 m per side'], ['Centre box', 'below the cabin floor, also the centre tank'], ['Manufacture', 'Wing by Mitsubishi, centre box by Subaru']],
  parts: ['Front spar', 'Rear spar', 'Ribs', 'Centre wing box', 'Gear support beam']
});
(function () {
  const P = [], ss = uniq([0].concat(stepsBy(SB, 27.5, 0.66)));
  [0.13, 0.66].forEach(f => P.push(gridGeo(ss, [0, 1], (s, k) => foilPt(W, s, f, k ? 0.93 : -0.93))));
  ss.forEach(s => { if (s < 0.1) return; P.push(gridGeo(range(0.13, 0.66, 10), [0, 1], (f, k) => foilPt(W, s, f, k ? 0.93 : -0.93))); });
  c.add(both(merge(P)), c.m(0x5f6e7d, { metal: 0.3, rough: 0.55 }));
})();

/* ====================== FLUGSTEUERUNG ====================== */
c = comp({
  id: 'vorfluegel', name: 'Slats and Krueger flap', short: 'Slats', cat: 'Flight controls', ata: '27-80', color: 0xb9c6d2, cast: true, recv: true, anchor: [30, 0.3, 16],
  text: 'Per side, one inboard and five outboard slats run forward and down on curved tracks. In the take-off position they lie close to the wing nose (sealed); for landing they open a slot through which high-energy air flows onto the upper surface. Between the inboard slat and the engine pylon a Krueger flap folds out of the lower surface and closes the gap. They are driven via a torque shaft by a drive unit in the fuselage.',
  facts: [['Number', '6 slats per side (1 inboard, 5 outboard), plus one Krueger flap'], ['Settings', 'retracted, sealed (take-off), with gap (landing)'], ['Drive', 'central drive unit, torque shaft'], ['Backup', 'electric alternate drive']],
  parts: ['Slats 1 to 6', 'Krueger flap', 'Guide tracks', 'Torque shaft']
});
(function () {
  /* Vorflügel sind wie der Flügel grau lackiert, nicht blank */
  const m = c.m(0xc6ccd2, paint({ rough: 0.4, ccr: 0.14 }));
  /* Krügerklappe: liegt eingefahren bündig in der Unterseite der Flügelnase und klappt um ihre Vorderkante nach vorn unten aus */
  { const f0 = 0.012, f1 = 0.085, g = gridGeo(stepsBy(KRU_S[0], KRU_S[1], 0.4), [0, 1, 2, 3], (s, k) => { const p = foilPt(W, s, [f0, f0, f1, f1][k], -1); p[1] -= [0.004, 0.03, 0.03, 0.004][k]; return p; });
    SIDES.forEach(side => { const p = pivot(c.g, sideV(fv(W, KRU_S[0], f0, -1), side), sideV(fv(W, KRU_S[1], f0, -1), side), side); c.add(sideGeo(g, side), m, p.inner, 'Krueger flap'); ANIM.kru.push(p); }); }
  SLAT_S.forEach((r, i) => {
    const g = foilGeo(W, stepsBy(r[0] + 0.015, r[1] - 0.015, 0.8), 0, 0.115, { sc: 1.02, nF: 10 });
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], 0.11, 0), side), sideV(fv(W, r[1], 0.11, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, 'Slats ' + (i + 1)); ANIM.slats.push(p);
    });
  });
})();

c = comp({
  id: 'klappen', name: 'Flaps', short: 'Flaps', cat: 'Flight controls', ata: '27-50', color: 0xb9c6d2, cast: true, recv: true, anchor: [37, -0.1, 16],
  text: 'Per side, an inboard and an outboard flap move aft and down. The 787 uses single-slotted flaps on simple hinges; together with the spoilers that droop downwards (drooped spoilers) a cleanly shaped slot forms. In cruise the flight controls move the flaps by a few degrees (variable camber) and so adapt the wing camber to the weight.',
  facts: [['Number', '2 per side, single-slotted'], ['Settings', 'UP, 1, 5, 10, 15, 17, 18, 20, 25, 30 (in the model UP, 1, 5, 15, 20, 25, 30)'], ['Take-off', 'usually 5, 15 or 20'], ['Landing', '25 or 30'], ['Special feature', 'Variable camber in cruise']],
  parts: ['Inner flap', 'Outer flap', 'Flap track fairings', 'Torque shaft']
});
(function () {
  const m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  FLAP_S.forEach((r, i) => {
    const ss = stepsBy(r[0], r[1], 0.8), nm = i ? 'Outer flap' : 'Inner flap';
    const g = foilGeo(W, ss, fFlap, 1, { sc: 0.96, nF: 10, nose: 0.02 });
    const fair = merge(CANOE_S.filter(s => s > r[0] && s < r[1]).map(s => canoe(s, 1)).concat(CANOE_K.filter(q => q[0] > r[0] && q[0] < r[1]).map(q => canoe(q[0], 1, q[1]))));
    SIDES.forEach(side => {
      const p = pivot(c.g, sideV(fv(W, r[0], fFlap(r[0]) + 0.02, 0), side), sideV(fv(W, r[1], fFlap(r[1]) + 0.02, 0), side), side);
      c.add(sideGeo(g, side), m, p.inner, nm); c.add(sideGeo(fair, side), m, p.inner, 'Flap track fairing, moving part');
      p.cf = CFK((r[0] + r[1]) / 2) * W.ch((r[0] + r[1]) / 2); ANIM.flaps.push(p);
    });
  });
})();

c = comp({
  id: 'flaperon', name: 'Flaperons', short: 'Flaperon', cat: 'Flight controls', ata: '27-10', color: 0xf2c94c, cast: true, recv: true, anchor: [35.2, -0.2, 10.5],
  text: 'Between the inboard and outboard flap, directly behind the engine, sits a flaperon on each side. It works as an aileron at all speeds and also droops with the flaps. Because it is further inboard than the aileron, it twists the flexible wing less at high speed; that is why, together with the spoilers, it does most of the rolling in cruise.',
  facts: [['Position', 'behind the engine'], ['Functions', 'Roll at all speeds, flap function'], ['Droop', 'with the flaps'], ['Control', 'Fly-by-wire, 2 actuators']],
  parts: ['Left flaperon', 'Right flaperon']
});
(function () {
  const g = foilGeo(W, stepsBy(FLPR_S[0], FLPR_S[1], 0.6), fFlap, 1, { sc: 0.96, nF: 9, nose: 0.015 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 }));
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, FLPR_S[0], fFlap(FLPR_S[0]) + 0.015, 0), side), sideV(fv(W, FLPR_S[1], fFlap(FLPR_S[1]) + 0.015, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left flaperon' : 'Right flaperon'); ANIM.flaperon.push(p);
    c.add(sideGeo(merge(CANOE_K.filter(q => q[0] > FLPR_S[0] && q[0] < FLPR_S[1]).map(q => canoe(q[0], 1, q[1]))), side), m, p.inner, 'Hinge fairing');
  });
})();

c = comp({
  id: 'querruder', name: 'Aileron', cat: 'Flight controls', ata: '27-10', color: 0x9ccf6a, cast: true, recv: true, anchor: [39.4, 1.6, 24],
  text: 'The outboard ailerons act mainly at low speed. At high speed the flight controls strongly limit their deflection, because far out on the long, flexible wing they would twist it and weaken or reverse their effect (aileron reversal). With the flaps extended they droop slightly (aileron droop).',
  facts: [['Position', 'outboard, ahead of the wing tip'], ['Operation', 'full at low speed, strongly limited in cruise'], ['Reason', 'avoid aileron reversal on the flexible wing'], ['Control', 'Fly-by-Wire']],
  parts: ['Left aileron', 'Right aileron', 'Actuators']
});
(function () {
  const g = foilGeo(W, stepsBy(AIL_S[0], AIL_S[1], 0.6), fFlap, 1.0, { sc: 0.97, nF: 9, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 })), mW = c.m(0x22262b, { metal: 0.2, rough: 0.6 });
  SIDES.forEach(side => {
    const p = pivot(c.g, sideV(fv(W, AIL_S[0], fFlap(AIL_S[0]) + 0.012, 0), side), sideV(fv(W, AIL_S[1], fFlap(AIL_S[1]) + 0.012, 0), side), side);
    c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left aileron' : 'Right aileron'); ANIM.ail.push(p);
    c.add(sideGeo(wicks(W, [22.4, 23.8, 25.2, 26.2]), side), mW, p.inner, 'Static dischargers', { cast: false });
  });
})();

c = comp({
  id: 'spoiler', name: 'Spoilers', short: 'Spoiler', cat: 'Flight controls', ata: '27-60', color: 0xe08bd0, cast: true, recv: true, anchor: [35.5, 0.8, 15],
  text: 'Seven spoilers on each upper wing surface destroy lift. The outer ones help with roll and act as a speed brake in flight; after touchdown all of them extend fully as ground spoilers. With the flaps extended, the spoilers above the flaps tilt slightly downwards (drooped spoilers) and so shape the slot to the flap. On the 787 one pair of spoilers is moved by electric actuators instead of hydraulics.',
  facts: [['Number', '7 per side'], ['Roll', 'outer spoilers'], ['Speed brake', 'in flight up to approx. 45 %'], ['Ground spoilers', 'all, up to approx. 60°'], ['Special feature', 'Drooped spoilers, one pair electric']],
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
  id: 'hoehenleitwerk', name: 'Horizontal stabilizer (THS)', short: 'Horizontal stabilizer', cat: 'Structure', ata: '55-10', color: 0xc3c8cd, cast: true, recv: true, anchor: [58.6, 1.5, 6.5],
  text: 'The whole horizontal stabiliser is trimmable (stabiliser trim). It pivots on a bearing at the rear spar; at the front a screwjack, driven by electric motors on the 787, moves it. It is made of CFRP. In normal operation the fly-by-wire system trims automatically to the selected speed; the pilots still feel a speed-dependent force on the control column.',
  facts: [['Wingspan', '19.81 m'], ['Sweep', 'Leading edge approx. 40°'], ['Material', 'CFRP'], ['Drive', 'Screwjack with electric motors'], ['Trim', 'automatic in normal mode']],
  parts: ['Stabilizer', 'Trim screwjack', 'Pivot at the rear spar']
});
const THS = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(THS);
(function () {
  const L = [[0, 2.0, 1, 0.8], [2.0, 9.3, 0.71, 0.8], [9.3, HT_TIP, 1, 0.1]].map(r => foilGeo(HT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 12 }));
  c.add(both(merge(L)), c.m(0xb3b9bf, paint({ rough: 0.46 })), THS.inner, 'Stabilizer');
})();
c = comp({
  id: 'hoehenruder', name: 'Elevators', cat: 'Flight controls', ata: '27-30', color: 0x9ccf6a, cast: true, recv: true, anchor: [60.6, 1.5, 5.0],
  text: 'Two elevators control pitch. 787 pilots fly with control columns, not sidesticks; but the input goes electrically to the flight control computers, which command a pitch rate or load factor from it (C*U law) and move the elevators via actuators.',
  facts: [['Control', 'Fly-by-wire, control column'], ['Control law', 'C*U (pitch rate and speed)'], ['Actuators', '2 per surface, different hydraulic systems']], parts: ['Left elevator', 'Right elevator', 'Actuators']
});
(function () {
  const g = foilGeo(HT, stepsBy(2.0, 9.3, 0.8), 0.70, 1, { sc: 0.96, nF: 8, nose: 0.012 }), m = c.m(0xb3b9bf, paint({ rough: 0.46 })), mW = c.m(0x22262b, { metal: 0.2, rough: 0.6 });
  const T2 = pivot(c.g, V(HT_PIV, HT_Y, -1), V(HT_PIV, HT_Y, 1), 1); ANIM.ths.push(T2);
  SIDES.forEach(side => { const p = pivot(T2.inner, sideV(fv(HT, 2.0, 0.71, 0), side), sideV(fv(HT, 9.3, 0.71, 0), side), side); c.add(sideGeo(g, side), m, p.inner, side > 0 ? 'Left elevator' : 'Right elevator'); ANIM.elev.push(p); c.add(sideGeo(wicks(HT, [3.4, 5.2, 7.0, 8.6]), side), mW, p.inner, 'Static dischargers', { cast: false }); });
})();
c = comp({
  id: 'seitenleitwerk', name: 'Vertical tail', short: 'Fin', cat: 'Structure', ata: '55-30', color: 0x34508f, cast: true, recv: true, anchor: [57.5, 8.6, 0.4],
  text: 'The CFRP fin provides directional stability and must absorb the yawing moment when an engine fails. The dorsal fin ahead of the root improves behaviour at large sideslip angles. At about 17 m tall, the 787-9 is as high as a five-storey building.',
  facts: [['Height above ground', '17.02 m (16.8 to 17.1 m depending on loading)'], ['Height above fuselage', 'approx. 8.6 m'], ['Sweep', 'Leading edge approx. 44°'], ['Material', 'CFRP'], ['In the tip', 'VOR and radio antennas']], parts: ['Fin', 'Dorsal fin', 'Tip']
});
c.add(merge([[-0.6, 0.5, 1, 0.22], [0.5, 2.5, h => fRud(h) + 0.012, 0.2], [2.5, 8.9, h => fRud(h) + 0.012, 0.5], [8.9, VT.H - 0.6, h => fRud(h) + 0.012, 0.12], [VT.H - 0.6, VT.H, 1, 0.1]].map(r => foilGeo(VT, stepsBy(r[0], r[1], r[3]), 0, r[2], { nF: 16, inv: true, uv: vtUV }))), c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })));
c = comp({
  id: 'seitenruder', name: 'Rudder', cat: 'Flight controls', ata: '27-20', color: 0x9ccf6a, cast: true, recv: true, anchor: [60.2, 6, 0.4],
  text: 'The rudder controls yaw. Like the 777, the 787 has thrust asymmetry compensation (TAC): if an engine fails, the flight controls deflect the rudder themselves far enough that the aircraft flies almost straight. A yaw damper suppresses Dutch roll, and a limiter reduces the deflection at high speed.',
  facts: [['Control', 'Fly-by-wire, pedals'], ['Special feature', 'Thrust asymmetry compensation (TAC)'], ['Actuators', '3 parallel'], ['Limiter', 'depends on speed']], parts: ['Rudder surface', 'Actuators']
});
(function () {
  const g = foilGeo(VT, stepsBy(0.505, VT.H - 0.61, 0.4), fRud, 1, { sc: 0.96, nF: 9, nose: 0.012, inv: true, uv: vtUV });
  const p = pivot(c.g, fv(VT, 0.505, fRud(0.505) + 0.005, 0), fv(VT, VT.H - 0.61, fRud(VT.H - 0.61) + 0.005, 0), 1);
  c.add(g, c.m(0xffffff, paint({ map: VTEX, rough: 0.4, cc: 0.35, env: 0.4 })), p.inner); ANIM.rud.push(p);
  c.add(wicks(VT, [2.2, 4.2, 6.2, 8.2]), c.m(0x22262b, { metal: 0.2, rough: 0.6 }), p.inner, 'Static dischargers', { cast: false });
})();
/* ====================== FAHRWERK ====================== */
/* Hauptfahrwerk: je Seite ein Drehgestell mit 2 Achsen und 4 Rädern (54 × 21.0R23), Spurweite 9,80 m (Aussenkante Reifen 11,9 m),
   Radabstand quer 1,52 m, Achsabstand 1,51 m, Radstand 25,83 m (Boeing Bild 2.2.2 und 7.2).
   Bugfahrwerk: 2 Räder (40 × 16.0R16) mit 0,72 m Abstand, fährt nach vorn ein. */
const MG = { x: GEARX.main, z: 4.90, top: -1.45, R: 0.686, W: 0.533, ax: 0.755, dz: 0.76 }, NG = { x: GEARX.nose, xt: GEARX.nose + 0.30, top: -1.85, R: 0.508, W: 0.406, dz: 0.36 };
const GEAR = { main: [], nose: null, steer: [] };
function wheelGeo(R, W, x, y, z) {
  const h = W / 2, tire = lathe([[R * 0.60, -h * 0.92], [R * 0.80, -h], [R * 0.93, -h * 0.9], [R * 0.99, -h * 0.62], [R, -h * 0.3], [R, h * 0.3], [R * 0.99, h * 0.62], [R * 0.93, h * 0.9], [R * 0.80, h], [R * 0.60, h * 0.92]], 36, 'z');
  tire.translate(x, y, z);
  const face = sg => lathe([[0.001, h * 0.62 * sg], [R * 0.16, h * 0.62 * sg], [R * 0.2, h * 0.38 * sg], [R * 0.46, h * 0.46 * sg], [R * 0.56, h * 0.8 * sg], [R * 0.61, h * 0.9 * sg]], 28, 'z').translate(x, y, z);
  return { tire, hub: merge([face(1), face(-1)]) };
}
c = comp({
  id: 'hauptfahrwerk', name: 'Main landing gear', short: 'Main landing gear', cat: 'Landing gear', ata: '32-10', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.main, -3.8, 5.9],
  text: 'Two main gears, each with a two-axle, four-wheel bogie, carry about 90% of the mass. The legs retract inwards into the well under the belly fairing. New on the 787 are electric brakes: instead of hydraulic pistons, four electromechanical actuators per wheel press the carbon discs together. This saves lines and hydraulic fluid, and each actuator can be tested and replaced individually.',
  facts: [['Wheels', '8 (2 × 4)'], ['Tyres', '54 × 21.0R23, 229 psi (15.8 bar)'], ['Track', '9.80 m (outer tyre edge 11.9 m)'], ['Wheelbase', '25.83 m'], ['Brakes', 'Carbon, electrically actuated, 4 actuators per wheel'], ['Retraction', 'inwards']],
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
    [-1, 1].forEach(k => {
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
  id: 'bugfahrwerk', name: 'Nose landing gear', short: 'Nose landing gear', cat: 'Landing gear', ata: '32-20', color: 0xa1a8b0, cast: true, recv: true, anchor: [GEARX.nose, -3.9, 0.8],
  text: 'The two-wheel nose gear steers the aircraft on the ground: up to ±70° with the tiller, a few degrees with the pedals. It retracts forwards into the bay below the cockpit, so in an emergency the airflow pushes it into the lock. For towing, the steering is disconnected.',
  facts: [['Wheels', '2'], ['Tyres', '40 × 16.0R16, 182 psi (12.5 bar)'], ['Steering', 'Tiller ±70°, pedals ±7°'], ['Retraction', 'forwards']],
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
  /* Vier Scheinwerfer am Bein (Foto Paris 2013): unten innen zwei Rollscheinwerfer, darüber aussen zwei Landescheinwerfer */
  const lamp = [], lens = [];
  [[0.17, 0.15], [0.37, 0.30]].forEach(q => SIDES.forEach(e => { const lx = lerp(M.x, T0.x, q[1] / (T0.y - M.y)) - 0.16, ly = M.y + q[1]; lamp.push(cyl(0.105, 0.085, 0.16, 'x', lx, ly, q[0] * e, 14), box(0.06, 0.05, 0.2, lx + 0.09, ly, (q[0] - 0.1) * e)); lens.push(cyl(0.092, 0.092, 0.012, 'x', lx - 0.083, ly, q[0] * e, 14)); }));
  L.push(merge(lamp));
  const tires = [], hubs = [];
  SIDES.forEach(e => { const w = wheelGeo(NG.R, NG.W, NG.x, ya, e * NG.dz); tires.push(w.tire); hubs.push(w.hub); });
  c.add(merge(L), mL, p.inner, 'Shock strut with steering'); c.add(merge(CH), mC, p.inner, 'Piston rod'); c.add(merge(tires), mT, p.inner, 'Tyres'); c.add(merge(hubs), mH, p.inner, 'Rims');
  c.add(merge(lens), c.m(0xe8eef2, { metal: 0.2, rough: 0.15, glow: 0xdfe8f0, gi: 0.25 }), p.inner, 'Taxi and landing lights', { cast: false });
  GEAR.nose = p;
  /* Knickstreben nach hinten: oben fest am Schacht, unten am Federbein; sie folgen dem Bein beim Einfahren */
  GEAR.nbrace = SIDES.map(e => {
    const me = c.add(new T.CylinderGeometry(0.05, 0.05, 1, 8).translate(0, 0.5, 0), mL, null, 'Drag strut');
    return { me, H: V(NG.xt + 2.0, NG.top + 0.12, 0.34 * e), Q: V(M.x + 0.02, M.y + 0.45, 0.12 * e) };
  });
  /* Schachtklappen unter dem Bug: die vorderen schliessen nach dem Ausfahren wieder, die hinteren bleiben am Boden offen */
  const dm = c.m(0xffffff, paint({ map: SKIN_N.tex })), dmI = c.m(0xb9c0c8, { metal: 0.2, rough: 0.6, side: T.BackSide }), XS = 4.6;   // aussen die Rumpfhaut selbst (gleiche Textur), innen grau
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
/* ====================== TRIEBWERKE GEnx-1B ====================== */
/* Örtliche Achse x ab der Einlauflippe; Fan 2,82 m (111 in), 18 CFK-Schaufeln, Nebenstromverhältnis ca. 9:1.
   Gondel nach der Boeing-Seitenansicht (Bild 2.3.2): Lippe bei x 20,80 m, grösster Durchmesser 3,87 m, Fanhaube und Schubumkehr enden
   bei 5,6 bis 5,9 m in den gewellten Chevrons, die glatte Kerndüse endet bei 6,3 m, der Konus bei 7,85 m (in der Seitenansicht gemessen);
   Unterkante 0,69 bis 0,76 m über Grund. Nur die Fandüse hat Chevrons, die Kerndüse ist rund (Foto von hinten, Paris 2013). */
const EG = { fan: 1.0, Rf: 1.40 };
const ENG = [];
const eTr = (g, side) => { g.translate(XE, YE, ZE * side); return g; };
const latheX = pts => lathe(pts.map(p => [p[0], p[1]]), 48, 'x');
const NAC_OUT = [[1.70, 0.0], [1.79, 0.08], [1.855, 0.35], [1.905, 0.9], [1.935, 1.6], [1.935, 2.4], [1.91, 3.2], [1.865, 3.85], [1.83, 4.2]];
const NAC_SLV = [[1.82, 4.25], [1.745, 4.8], [1.665, 5.35], [1.61, 5.62]];
const NAC_END = 5.62, CHEV = 0.30;
const NAC_R = pchip(NAC_OUT.concat(NAC_SLV).map(p => [p[1], p[0]]));
const CORE_R = pchip([[1.75, 0.80], [2.2, 0.92], [3.0, 0.98], [4.4, 1.02], [5.2, 0.96], [5.62, 0.89], [6.0, 0.79], [6.3, 0.70]]);
const CORE_END = 6.3;
c = comp({
  id: 'gondel', name: 'Engine nacelle', short: 'Nacelle', cat: 'Engines', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [XE + 2.0, YE + 1.0, ZE + 1.7],
  text: 'The most striking feature of the 787 nacelle is the serrated trailing edges (chevrons) on the fan nozzle; the core nozzle behind it is plain. The serrations mix the fast exhaust jet more gently with the ambient air and make the engine noticeably quieter. At the front the inlet with its lip, the only part of the 787 still de-iced with bleed air, then the fan cowls, which hinge up for maintenance, at the rear the thrust reverser: a translating sleeve moves aft and uncovers cascades, blocker doors close the bypass duct.',
  facts: [['Outer diameter', 'approx. 3.9 m'], ['Length', 'approx. 5.9 m (7.9 m with cone)'], ['Fan diameter', '2.82 m (111 in)'], ['Chevrons', 'on the fan nozzle, against noise'], ['Thrust reverser', 'Translating sleeve with cascades, bypass flow only'], ['Ground clearance', '0.69 to 0.76 m']],
  parts: ['Intake', 'Fan cowls', 'Thrust reverser translating sleeve', 'Chevrons', 'Cascades', 'Core cowl', 'Core nozzle']
});
(function () {
  const mN = c.m(NIGHT, paint({ rough: 0.36 })), mIn = c.m(0x2a2e33, { metal: 0.35, rough: 0.6 }), mDuct = c.m(0x1d2024, { metal: 0.4, rough: 0.55 }), mLip = c.m(0xc8ccd0, { metal: 0.9, rough: 0.22 }), mC = c.m(0x9299a1, { metal: 0.85, rough: 0.36 }), mCas = c.m(0x2b3036, { metal: 0.5, rough: 0.6 });
  /* Logo auf den Fanhauben: weisser Ring mit AR, als Folie knapp über der Haut */
  const LOGO = (function () { const N = LOW ? 256 : 512, cv = document.createElement('canvas'); cv.width = cv.height = N; livMono(cv.getContext('2d'), N / 2, N / 2, N * 0.40, '#ffffff');
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t; })();
  const mLogo = c.m(0xffffff, { map: LOGO, metal: 0, rough: 0.5, side: T.DoubleSide, env: 0.3 });
  mLogo.transparent = true; mLogo.depthWrite = false; mLogo.polygonOffset = true; mLogo.polygonOffsetFactor = -4; mLogo.polygonOffsetUnits = -4;
  const logoGeo = far => { const X0 = 1.45, S = 1.7, PH = 0.43;
    return gridGeo(range(0, 1, 10), range(0, 1, 10), (u, v) => { const x = X0 + S * u, r = NAC_R(x) + 0.008, a = (v * 2 - 1) * PH; return [x, r * Math.sin(a), (far ? -1 : 1) * r * Math.cos(a)]; }, { uv: (u, v) => [far ? 1 - u : u, v] }); };
  SIDES.forEach((side, k) => {
    const E = { no: side > 0 ? 1 : 2, side, SPIN: [], sleeve: new T.Group() };
    [false, true].forEach(far => c.add(eTr(logoGeo(far), side), mLogo, null, 'Logo ATPLReady', { cast: false }));
    const inner = [[1.52, 5.62], [1.58, 4.6], [1.47, 2.2], [1.42, 1.2], [1.45, 0.6], [1.55, 0.22], [1.64, 0.06], [1.70, 0.0]];
    c.add(eTr(latheX(NAC_OUT), side), mN, null, 'Fan cowl'); c.add(eTr(latheX([[1.515, 0.34], [1.55, 0.22], [1.64, 0.06], [1.70, 0.0], [1.79, 0.08], [1.86, 0.36], [1.875, 0.5]].map(q => [q[0] + (q[1] > 0.02 ? (q[0] > 1.7 ? 0.004 : -0.004) : 0), q[1]])), side), mLip, null, 'Inlet lip (de-iced with bleed air)');
    c.add(eTr(latheX(inner.slice(2).reverse()), side), mIn, null, 'Intake duct');
    c.add(eTr(latheX([[1.47, 2.2], [1.58, 4.4]]), side), mDuct, null, 'Bypass duct');
    c.g.add(E.sleeve);
    c.add(eTr(latheX(NAC_SLV), side), mN, E.sleeve, 'Thrust reverser translating sleeve'); c.add(eTr(latheX([[1.52, 5.62], [1.58, 4.8], [1.62, 4.45], [1.81, 4.25]]), side), mDuct, E.sleeve, 'Thrust reverser, inside');
    /* Chevrons: 20 gerundete Wellen an der Fandüse (Foto von hinten), aussen nachtblau wie die Hülse; oben unterbricht sie der Pylon */
    { const nZ = 20, us = range(0, nZ * 2, nZ * 12), R0 = 1.61, R1 = 1.53;
      const zz = dr => (u, v) => { const ph = u / 2 - Math.floor(u / 2), tip = Math.pow(Math.abs(Math.sin(PI * ph)), 0.85), a = u / (nZ * 2) * TAU, L = CHEV * tip * v, r = lerp(R0, R1, L / CHEV) - dr; return [NAC_END + L, r * Math.sin(a), r * Math.cos(a)]; };
      c.add(eTr(gridGeo(us, [0, 0.5, 1], zz(0), {}), side), mN, E.sleeve, 'Fan nozzle chevrons'); c.add(eTr(gridGeo(us, [0, 0.5, 1], zz(0.012), {}), side), mDuct, E.sleeve, 'Fan nozzle chevrons'); }
    c.add(eTr(cyl(1.72, 1.72, 0.62, 'x', 4.55, 0, 0, 48, true), side), mCas, null, 'Cascades');
    const core = [];
    stepsBy(1.75, CORE_END, 0.25).forEach(x => core.push([CORE_R(x), x]));
    c.add(eTr(latheX(core), side), mC, null, 'Core cowl'); c.add(eTr(latheX([[0.70, CORE_END], [0.675, CORE_END - 0.02], [0.66, 6.0], [0.62, 5.6]]), side), mDuct, null, 'Core nozzle');
    /* Wirbelblech (Chine) innen oben an der Fanhaube: hält bei grossem Anstellwinkel die Strömung über dem Flügel an */
    [PI - 0.7].forEach(a => { const g = gridGeo([0, 0.5, 1], [0, 1], (u, v) => { const x = lerp(1.5, 3.0, u), r = NAC_R(x) - 0.012 + v * 0.26 * Math.sin(PI * Math.pow(u, 0.6)); return [x, r * Math.sin(a), r * Math.cos(a) * side]; }); c.add(eTr(g, side), mLip, null, 'Vortex strake (chine)'); });
    E.setReverser = v => { E.sleeve.position.x = 0.80 * v; };
    ENG.push(E);
  });
})();

c = comp({
  id: 'triebwerk', name: 'GEnx-1B engine', short: 'GEnx', cat: 'Engines', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [XE + 1.3, YE - 0.7, ZE - 1.1],
  text: 'The 787 flies with either the GEnx-1B from GE Aerospace or the Rolls-Royce Trent 1000; the model has the GEnx-1B. The fan has 18 wide, swept CFRP blades, and the fan case is also composite. Behind it follow 4 booster stages, a 10-stage high-pressure compressor, a lean annular combustor (TAPS) with low nitrogen oxide, 2 high-pressure and 7 low-pressure turbine stages. Because the 787 needs no bleed air, each engine drives two large starter-generators via the gearbox: with power from the ground or from the APU they start the engine, and afterwards they supply electricity.',
  facts: [['Thrust', 'approx. 74,000 lbf (330 kN) on the 787-9'], ['Fan', '2.82 m, 18 CFRP blades'], ['Compressor', '4 booster + 10 HP stages'], ['Turbine', '2 HD + 7 ND'], ['Bypass ratio', 'approx. 9:1'], ['Alternative', 'Rolls-Royce Trent 1000'], ['Special feature', 'no bleed air for the cabin, 2 starter-generators of 250 kVA each']],
  parts: ['Fan and spinner', 'Guide vanes', 'Booster', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Low-pressure turbine', 'Exhaust cone']
});
(function () {
  const mFan = c.m(0x14171b, { metal: 0.3, rough: 0.38 }), mEdge = c.m(0xc7ccd1, { metal: 0.95, rough: 0.2 }), mSp = c.m(0x1b1e22, { metal: 0.3, rough: 0.4 });
  const mDisk = c.m(0xa7aeb5, { metal: 0.85, rough: 0.3 }), mHot = c.m(0xb6774a, { metal: 0.7, rough: 0.4 }), mCmc = c.m(0xd2b48c, { metal: 0.1, rough: 0.6 }), mShaft = c.m(0x7b838b, { metal: 0.9, rough: 0.3 }), mPlug = c.m(0x2b2a29, { metal: 0.7, rough: 0.5 });
  /* Fanschaufel: breite, gepfeilte und verwundene Fläche (an der Nabe fast axial, an der Spitze stark angestellt); von vorn sichelförmig (erst in Drehrichtung vor, zur Spitze hin zurück) */
  const LEAN = u => -(0.42 * u * (1 - u) * (1.6 - 2.4 * u) - 0.10 * u * u);   // Drehsinn ist -th (von vorn gegen den Uhrzeiger)
  function blade(a0) {
    const us = range(0, 1, 14), vs = range(0, 1, 8);
    return gridGeo(us, vs, (u, v) => {
      const r = lerp(0.46, EG.Rf - 0.01, u), ch = lerp(0.50, 0.64, Math.sin(u * PI * 0.8)), tw = lerp(0.36, 1.05, u), sw = 0.16 * u * u;
      const s = (v - 0.5) * ch, xx = EG.fan + sw + s * Math.cos(tw), th = a0 + LEAN(u) + (s * Math.sin(tw)) / r;
      return [xx, r * Math.cos(th), r * Math.sin(th)];
    });
  }
  ENG.forEach(E => {
    const side = E.side, at = V(XE, YE, ZE * side);
    const fan = new T.Group(); fan.position.copy(at); c.g.add(fan); E.SPIN.push({ g: fan, spool: 1 });
    const hp = new T.Group(); hp.position.copy(at); c.g.add(hp); E.SPIN.push({ g: hp, spool: 2 });
    const B = [], ED = [];
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; B.push(blade(a)); }
    const fb = merge(B); c.add(fb, mFan, fan, 'Fan blades (18, CFRP)');
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; ED.push(gridGeo(range(0, 1, 14), [0, 1], (u, v) => { const r = lerp(0.46, EG.Rf - 0.01, u), ch = lerp(0.50, 0.64, Math.sin(u * PI * 0.8)), tw = lerp(0.36, 1.05, u), sw = 0.16 * u * u, s = -ch / 2 + v * 0.04; return [EG.fan + sw + s * Math.cos(tw), r * Math.cos(a + LEAN(u) + s * Math.sin(tw) / r), r * Math.sin(a + LEAN(u) + s * Math.sin(tw) / r)]; })); }
    c.add(merge(ED), mEdge, fan, 'Titanium leading edges of the fan blades');
    const sp = latheX([[0.001, 0.30], [0.17, 0.44], [0.31, 0.62], [0.42, 0.86], [0.47, 1.12], [0.48, 1.40]]);
    c.add(sp, mSp, fan, 'Spinner');
    /* Spirale auf dem Spinner (Drehanzeige für das Bodenpersonal) */
    c.add(gridGeo(range(0, 1, 20), [0, 1], (u, v) => { const x = lerp(0.38, 1.05, u), r = [[0.30, 0.001], [0.44, 0.17], [0.62, 0.31], [0.86, 0.42], [1.12, 0.47]].reduce((m, q, i, A) => i && x <= q[0] && x >= A[i - 1][0] ? lerp(A[i - 1][1], q[1], (x - A[i - 1][0]) / (q[0] - A[i - 1][0])) : m, 0.3) + 0.004, a = u * 3.6 + v * 0.35; return [x, r * Math.cos(a), r * Math.sin(a)]; }), c.m(0xeef0f2, { rough: 0.6 }), fan, 'Spinner spiral');
    /* Booster (4 Stufen) und ND-Turbine (7 Stufen) auf der Niederdruckwelle */
    const LP = [], HP = [];
    [1.85, 2.0, 2.15, 2.3].forEach((x, i) => LP.push(cyl(0.74 - i * 0.03, 0.74 - i * 0.03, 0.06, 'x', x, 0, 0, 40), cyl(0.5, 0.5, 0.10, 'x', x, 0, 0, 24)));
    for (let i = 0; i < 7; i++) { const x = 5.05 + i * 0.17, r = 0.5 + i * 0.025; LP.push(cyl(r, r, 0.07, 'x', x, 0, 0, 40)); }
    LP.push(cyl(0.10, 0.10, 5.2, 'x', 3.65, 0, 0, 16));
    c.add(merge(LP.slice(0, 8)), mDisk, fan, 'Booster, 4 stages'); c.add(merge(LP.slice(8, 15)), mHot, fan, 'Low-pressure turbine, 7 stages'); c.add(LP[15], mShaft, fan, 'Low-pressure shaft');
    for (let i = 0; i < 10; i++) { const x = 2.6 + i * 0.12, r = lerp(0.55, 0.35, i / 9); HP.push(cyl(r, r, 0.05, 'x', x, 0, 0, 36)); }
    HP.push(cyl(0.35, 0.55, 1.2, 'x', 3.15, 0, 0, 28, true));
    c.add(merge(HP), mDisk, hp, 'High-pressure compressor, 10 stages');
    c.add(merge([cyl(0.5, 0.5, 0.07, 'x', 4.55, 0, 0, 36), cyl(0.52, 0.52, 0.07, 'x', 4.72, 0, 0, 36), cyl(0.21, 0.21, 1.7, 'x', 3.85, 0, 0, 16)]), mHot, hp, 'High-pressure turbine, 2 stages');
    c.add(eTr(lathe([[0.40, 3.95], [0.52, 4.03], [0.55, 4.25], [0.48, 4.42], [0.42, 4.42], [0.38, 4.25], [0.40, 3.95]].map(p => [p[0], p[1]]), 36, 'x'), side), mCmc, null, 'Combustor (TAPS, lean)');
    c.add(eTr(latheX([[0.50, 6.16], [0.69, 6.16]]), side), mPlug, null, 'Turbine rear frame');
    c.add(eTr(latheX([[0.50, 5.7], [0.535, 6.1], [0.52, 6.4], [0.43, 6.85], [0.28, 7.35], [0.11, 7.74], [0.03, 7.84], [0.001, 7.85]]), side), mPlug, null, 'Exhaust cone');
    c.add(eTr(merge(range(0, 39, 39).map(i => { const a = i / 40 * TAU; return box(0.18, 0.56, 0.022, 1.75, 1.13 * Math.cos(a), 1.13 * Math.sin(a), { rx: a }); })), side), mDisk, null, 'Outlet guide vanes (OGV)');
  });
})();

c = comp({
  id: 'pylone', name: 'Engine mount (pylon)', short: 'Pylon', cat: 'Engines', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [XE + 4.6, YE + 2.3, ZE + 0.4],
  text: 'The pylon carries the engine of about 6 t ahead of and under the wing and transfers thrust, weight and gyroscopic forces into the wing box. Fuel and hydraulic lines as well as the thick power cables of the starter-generators run inside it; the 787 has no bleed air ducts to the cabin. So that the fan has enough ground clearance, the engine sits far forward and high; the top of the nacelle is almost level with the wing leading edge.',
  facts: [['Attachment', 'forward and aft fitting on the wing box'], ['Lines', 'Fuel, hydraulics, electricity'], ['Firewall', 'separates engine and wing']], parts: ['Pylon box', 'Aerodynamic fairing', 'Firewall']
});
(function () {
  /* Der Pylon läuft von der Gondeloberseite in die Flügelnase: das Triebwerk sitzt so weit vorn und oben, dass der Gondelscheitel
     etwa auf Höhe der Flügelvorderkante liegt. Unten folgt er der Kernverkleidung und läuft unter dem Flügel aus. */
  const xLE = W.le(ZE), fW = x => clamp((x - xLE) / W.ch(ZE), 0, 1), yTop = foilPt(W, ZE, 0.07, 1)[1] + 0.03, X0 = XE + 1.2, X1 = XE + 12.2;
  const yLow = x => x < XE + NAC_END - 0.1 ? YE + NAC_R(x - XE) - 0.3 : x < XE + CORE_END - 0.4 ? YE + CORE_R(x - XE) - 0.06 : lerp(YE + CORE_R(CORE_END - 0.4) - 0.06, foilPt(W, ZE, fW(X1), -1)[1] + 0.02, sstep(XE + CORE_END - 0.4, X1, x));
  const yUp = x => x < xLE + 0.65 ? lerp(YE + NAC_R(Math.min(x - XE, NAC_END)) + 0.05, yTop, sstep(XE + 2.8, xLE + 0.65, x)) : foilPt(W, ZE, fW(x), -1)[1] + 0.22;
  const xs = uniq(stepsBy(X0, X1, 0.2).concat([xLE + 0.64, xLE + 0.66])), secs = xs.map(x => { const u = (x - X0) / (X1 - X0), yl = yLow(x); return { x, y0: yl - 0.05, y1: Math.max(yl + 0.1, yUp(x)), w: 0.30 * Math.sin(PI * clamp(u * 3.2, 0.12, 1) / 2) * (1 - 0.7 * sstep(0.8, 1, u)) + 0.035 }; });
  const g = loft(secs, 3.2, 20);
  c.add(merge([g.clone().translate(0, 0, ZE), g.clone().translate(0, 0, -ZE)]), c.m(0xe6e9ec, paint()), null, 'Pylon');
})();
/* ====================== COCKPIT, KABINE, FRACHT ====================== */
/* Cockpit nach den Scheiben der Boeing-Zeichnung eingepasst: Brüstung 0,47 bis 0,50 m über der Rumpfachse, Auge rund 0,3 m darüber.
   Der Cockpitboden liegt 0,12 m unter dem Kabinenboden. */
const CK = { panelX: 1.78, eyeX: 2.62, eyeY: 0.82, eyeZ: 0.53, bulk: 4.6, fl: FLOOR - 0.12 };
/* Anzeigen: einfache Canvas-Bilder im Stil des 787-Cockpits (fünf grosse LCD, Mitte unten Multifunktion) */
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
  text: 'The 787 cockpit has five large LCD displays (15.1 inches each), two head-up displays as standard and built-in electronic flight bags for charts and performance data. It is flown with classic control columns; the inputs go electrically to the flight control computers (fly-by-wire). Because layout and operation are similar to the 777, both types can be flown with a common type rating (with differences training). Only four windows, but very large ones, give a wide view.',
  facts: [['Crew', '2 pilots, plus seats for observers'], ['Displays', '5 LCDs of 15.1 inches each, 2 HUDs'], ['Controls', 'Control column, fly-by-wire'], ['Windows', '4 (2 front, 2 side)'], ['Type rating', 'common with the 777']],
  parts: ['Main instrument panel', 'Glareshield with MCP', 'Centre pedestal with thrust levers', 'Overhead panel', 'Pilot seats', 'Control columns']
});
(function () {
  const mDark = c.m(0x30353b, { metal: 0.2, rough: 0.7 }), mPanel = c.m(0x4a5057, { metal: 0.2, rough: 0.65 }), mGrey = c.m(0x7b838b, { metal: 0.3, rough: 0.5 }), mSeat = c.m(0x3a4048, { metal: 0, rough: 0.85 }), mFleece = c.m(0x9a9488, { metal: 0, rough: 0.95 }), mFloor = c.m(0x3b3f44, { rough: 0.9 }), mWall = c.m(0xb9b4a8, { rough: 0.85 });
  const y0 = CK.fl, X = CK.panelX, E = CK.eyeX;
  c.add(gridGeo(stepsBy(1.45, CK.bulk, 0.15), [-1, 1], (x, u) => [x, y0, u * halfW(x, y0, 0.05)], { flip: true }), mFloor, null, 'Cockpit floor');
  /* Blendschutz: Haube von der Scheibenunterkante bis über die Instrumente, folgt der Rumpfwand */
  const GX0 = 1.56, gy = x => lerp(0.335, 0.365, (x - GX0) / (X + 0.24 - GX0)), mHood = c.m(0x1b1e22, { metal: 0, rough: 0.95 });
  const P = [gridGeo(stepsBy(GX0, X + 0.24, 0.06), range(-1, 1, 16), (x, u) => [x, gy(x), u * Math.min(1.5, halfW(x, gy(x), 0.05))], { flip: true })];
  P.push(gridGeo(stepsBy(GX0, X + 0.24, 0.06), range(-1, 1, 16), (x, u) => [x, gy(x) - 0.05, u * Math.min(1.5, halfW(x, gy(x), 0.05))]));
  P.push(gridGeo(range(-1, 1, 16), [0, 1], (u, v) => [X + 0.24, gy(X + 0.24) - 0.05 * v, u * Math.min(1.5, halfW(X + 0.24, gy(X + 0.24), 0.05))]));
  /* Dunkle Verkleidung von der Haube bis knapp über die Scheibenunterkante: wie im Original liegt unter den Scheiben kein helles Wandstück */
  const coamY = pchip([[1.45, 0.36], [1.85, 0.38], [2.2, 0.395], [2.45, 0.405], [3.05, 0.405], [3.35, 0.43]]);
  SIDES.forEach(e => P.push(gridGeo(stepsBy(1.50, 3.35, 0.05), range(0, 1, 6), (x, v) => {
    const ya = gy(Math.max(GX0, x)) - 0.06, yb = Math.max(ya, Math.min(coamY(x), FT(x) - 0.003)), q = fpt(x, tOf(x, lerp(ya, yb, v), e), -0.03); return q;
  }, { flip: e > 0 })));
  c.add(merge(P), mHood, null, 'Glareshield');
  /* Hauptinstrumententafel, leicht nach vorn geneigt */
  const PY0 = y0 + 0.28, PY1 = 0.33, px = y => X + 0.20 - (y - 0.01) * 0.10;
  c.add(gridGeo(range(-1, 1, 2), range(PY0, PY1, 8), (u, y) => [px(y), y, u * halfW(px(y), y, 0.04)]), mPanel, null, 'Main instrument panel');
  c.add(box(0.07, 0.085, 0.86, X + 0.235, 0.27, 0), mDark, null, 'Mode Control Panel (MCP)');
  { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 104; const q = cv.getContext('2d');
    q.fillStyle = '#3b4047'; q.fillRect(0, 0, 1024, 104); q.strokeStyle = '#20242a'; q.lineWidth = 3; q.strokeRect(2, 2, 1020, 100);
    [['IAS', '300', 150], ['HDG', '274', 400], ['V/S', '', 590], ['ALT', '35000', 790]].forEach(k => {
      q.fillStyle = '#0a0c0e'; q.fillRect(k[2] - 62, 12, 124, 34); q.fillStyle = '#ffb347'; q.font = '700 27px monospace'; q.textAlign = 'center'; q.fillText(k[1], k[2], 39);
      q.fillStyle = '#cfd5dc'; q.font = '600 13px sans-serif'; q.fillText(k[0], k[2] - 84, 34);
      q.fillStyle = '#15181c'; q.beginPath(); q.arc(k[2], 74, 17, 0, TAU); q.fill(); q.strokeStyle = '#8b939c'; q.lineWidth = 2; q.stroke(); });
    [40, 250, 300, 495, 690, 890, 940, 985].forEach((x, i) => { q.fillStyle = '#23272d'; q.fillRect(x - 17, 58, 34, 30); q.strokeStyle = '#8b939c'; q.lineWidth = 1.5; q.strokeRect(x - 17, 58, 34, 30); q.fillStyle = i % 3 === 0 ? '#36e05a' : '#4a5057'; q.fillRect(x - 11, 62, 22, 4); });
    const tx = new T.CanvasTexture(cv); tx.anisotropy = 8; const m = c.m(0xffffff, { map: tx, glow: 0xffffff, gi: 0.55, rough: 0.5, side: T.FrontSide }); m.emissiveMap = tx; m.userData.noHi = true;
    const g = new T.PlaneGeometry(0.84, 0.082); g.rotateY(PI / 2); g.translate(X + 0.2715, 0.27, 0); c.add(g, m, null, 'Mode Control Panel (MCP)'); }
  const kinds = [['pfd', 0.80], ['nd', 0.40], ['eicas', 0], ['nd', -0.40], ['pfd', -0.80]], DY = 0.035;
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
  const YS = y0 + 0.58, sc = [], cxs = stepsBy(X + 0.26, CK.bulk - 0.05, 0.12), cz = (x, k) => Math.max(0.3, halfW(x, YS, 0.03) - 0.30 * k);
  SIDES.forEach(s => {
    sc.push(gridGeo(cxs, [0, 1], (x, k) => [x, YS, cz(x, k) * s], { flip: s > 0 }), gridGeo(cxs, [0, 1], (x, k) => [x, lerp(YS, y0, k), cz(x, 1) * s], { flip: s > 0 }));
    sc.push(cyl(0.05, 0.05, 0.06, 'y', E - 0.42, YS + 0.04, (halfW(E - 0.42, YS, 0.04) - 0.16) * s, 14));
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
  c.add(gridGeo(range(-1, 1, 30), range(0, 1, 16), (u, v) => { const y = lerp(y0, FT(CK.bulk) - 0.06, v); return [CK.bulk, y, u * halfW(CK.bulk, y, 0.06)]; }), mWall, null, 'Partition');
  c.add(box(0.03, 1.9, 0.62, CK.bulk - 0.02, y0 + 0.96, 0), c.m(0x8d8a82, { rough: 0.8 }), null, 'Cockpit door');
})();

c = comp({
  id: 'kabine', name: 'Cabin', short: 'Cabin', cat: 'Cabin and cargo', ata: '25', color: 0x4f8fd8, clip: true, anchor: [34, 0.3, 1.8],
  text: 'Boeing quotes 290 seats in two classes (28 business, 262 economy), up to 420 according to the emergency exit certification. Economy usually has 9 seats abreast (3-3-3); business class here sits in 1-2-1 suites with direct aisle access. Typical of the 787 are the large, electrically dimmable windows without blinds, LED lighting with colour gradients, a cabin altitude of only 6,000 ft instead of 8,000 ft and higher humidity. The rest areas for pilots and cabin crew lie above the cabin.',
  facts: [['Seats', '290 typical (2 classes), up to 420'], ['Economy', '9 abreast, 3-3-3'], ['Cabin width', 'approx. 5.49 m'], ['Cabin altitude (pressure)', '6 000 ft'], ['In the model', '32 business suites, 270 economy seats']],
  parts: ['Business suites', 'Economy seats', 'Overhead bins', 'Galleys and toilets', 'Cabin floor']
});
(function () {
  const y0 = FLOOR, F = [], ECO = [], BUS = [], BIN = [], GAL = [];
  F.push(gridGeo(stepsBy(CK.bulk, 51.6, 0.5), [-1, 1], (x, u) => [x, y0, u * halfW(x, y0, 0.05)], { flip: true }), gridGeo(stepsBy(CK.bulk, 51.6, 0.5), [-1, 1], (x, u) => [x, y0 - 0.05, u * halfW(x, y0, 0.05)]));
  /* Business: 1-2-1 Suiten */
  let nb = 0, ne = 0;
  for (let x = 8.2; x < 16.9; x += 1.15) [[2.05, 0.62], [0.42, 0.55], [-0.42, 0.55], [-2.05, 0.62]].forEach(q => { const z = q[0]; if (Math.abs(z) > 1.9 && halfW(x, y0 + 0.6) < 2.6) return; BUS.push(rbox(0.95, 0.12, q[1], 0.04, x, y0 + 0.48, z), rbox(0.16, 0.7, q[1], 0.04, x + 0.42, y0 + 0.86, z), box(1.05, 1.05, 0.05, x - 0.05, y0 + 0.52, z + (z > 0 ? -1 : 1) * (q[1] / 2 + 0.03))); nb++; });
  /* Economy 3-4-3 */
  const EZ = [2.2, 1.74, 1.28, 0.46, 0, -0.46, -1.28, -1.74, -2.2];
  const HEAD = [], LEGS = [];
  const eco = (xa, xb) => { for (let x = xa; x < xb; x += 0.79) EZ.forEach(z => { if (halfW(x, y0 + 0.9) < Math.abs(z) + 0.3) return; ECO.push(rbox(0.46, 0.11, 0.42, 0.04, x, y0 + 0.44, z), rbox(0.09, 0.70, 0.42, 0.035, x + 0.25, y0 + 0.82, z, { rz: -0.12 })); HEAD.push(rbox(0.07, 0.17, 0.30, 0.025, x + 0.275, y0 + 1.08, z, { rz: -0.12, seg: 1 })); LEGS.push(box(0.05, 0.38, 0.05, x, y0 + 0.19, z)); ne++; }); };
  eco(20.1, 34.0); eco(37.1, 48.6);
  /* Gepäckfächer und Decke: Querschnitt als Linienzug (z, Höhe über Boden), entlang der Kabine gezogen */
  const XB0 = 7.9, XB1 = 48.9, ext = (prof, sgn, xa, xb) => gridGeo(stepsBy(xa == null ? XB0 : xa, xb == null ? XB1 : xb, 1.0), prof.map((_, i) => i), (x, i) => [x, y0 + prof[i][1], Math.min(Math.abs(prof[i][0]), halfW(x, y0 + prof[i][1], 0.06)) * Math.sign(prof[i][0]) * sgn], { flip: sgn < 0 });   /* an den Rumpfenden nie weiter aussen als die Haut */
  const PB = [[2.55, 1.60], [2.14, 1.60], [1.88, 1.66], [1.75, 1.82], [1.73, 2.04], [1.81, 2.17], [2.05, 2.22]], PC = [[0.74, 2.10], [0.82, 1.88], [0.72, 1.74], [0.40, 1.69], [0, 1.68], [-0.40, 1.69], [-0.72, 1.74], [-0.82, 1.88], [-0.74, 2.10]];
  const CEIL = [], LED = [];
  SIDES.forEach(sg => {
    BIN.push(ext(PB, sg));
    CEIL.push(ext(range(0, 1, 10).map(u => [lerp(1.81, 0.74, u), 2.17 + lerp(0, -0.07, u) + 0.13 * Math.sin(PI * u)]), sg));
    LED.push(box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.185, 1.80 * sg), box(XB1 - XB0, 0.025, 0.06, (XB0 + XB1) / 2, y0 + 2.115, 0.77 * sg));
  });
  BIN.push(ext(PC, 1));
  [XB0, XB1].forEach(x => { BIN.push(box(0.04, 0.44, 1.5, x, y0 + 1.90, 0)); SIDES.forEach(sg => { const zo = Math.min(2.54, halfW(x, y0 + 2.24, 0.25)), zi = Math.min(1.74, zo - 0.1); BIN.push(box(0.04, 0.6, zo - zi, x, y0 + 1.92, (zo + zi) / 2 * sg)); });   /* Abschlusswand der Gepäckfächer: endet innen an der Haut */ });
  /* Bordküchen und Toiletten an den Türen */
  [[7.35, 0.8], [17.3, 0.9], [19.45, 0.7], [34.35, 0.9], [36.5, 0.75], [50.9, 1.2]].forEach(q => GAL.push(box(q[1], 1.95, 2.2, q[0], y0 + 0.98, 0)));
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
  id: 'fracht', name: 'Cargo holds', short: 'Cargo', cat: 'Cabin and cargo', ata: '25-50', color: 0xc08a4e, clip: true, anchor: [15, -1.8, 1.0],
  text: 'Below the cabin floor are a forward and an aft cargo hold for containers and pallets and a bulk hold for loose baggage. The standard LD3 containers sit two abreast; roller tracks and drive rollers in the floor move them. The centre wing box and the gear bays lie between the holds.',
  facts: [['Forward cargo hold', '20 LD3'], ['Aft cargo hold', '16 LD3'], ['Bulk', '11.4 m³, door at rear left'], ['Total cargo hold', '172 m³'], ['Cargo doors', 'right, 2.69 m wide each']],
  parts: ['Forward cargo hold', 'Aft cargo hold', 'Bulk cargo hold', 'LD3-Container', 'Cargo floor']
});
(function () {
  const L = [], Fl = [];
  const ld3 = (x, z) => { const s = Math.sign(z), g = new T.BoxGeometry(1.53, 1.6, 1.56); g.translate(x, CFLOOR + 0.8, z); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < CFLOOR + 0.5 && Math.abs(p.getZ(i)) > Math.abs(z) + 0.5) p.setZ(i, z + s * 0.28); } g.computeVertexNormals(); return g; };
  for (let i = 0; i < 10; i++) [-0.82, 0.82].forEach(z => L.push(ld3(8.2 + i * 1.56, z)));
  for (let i = 0; i < 8; i++) [-0.82, 0.82].forEach(z => L.push(ld3(35.4 + i * 1.53, z)));
  /* Frachtraumboden folgt der Rumpfkontur (vorn und hinten wird der Rumpf schmaler) */
  [[7.4, 23.0], [34.9, 48.3]].forEach(r => Fl.push(gridGeo(stepsBy(r[0], r[1], 0.4), [-1, 1], (x, u) => [x, CFLOOR, u * halfW(x, CFLOOR, 0.06)], { flip: true }), gridGeo(stepsBy(r[0], r[1], 0.4), [-1, 1], (x, u) => [x, CFLOOR - 0.05, u * halfW(x, CFLOOR - 0.05, 0.06)])));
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
  id: 'kraftstoff', name: 'Fuel system', short: 'Fuel', cat: 'Systems', ata: '28', color: 0xff9c33, clip: true, vis: false, anchor: [29, -1.0, 12],
  text: 'The 787-9 holds about 126,400 litres of fuel in three tanks: one main tank in each wing and the centre tank in the centre wing box. Outboard are the surge tanks. Each main tank has two boost pumps, the centre tank two stronger override pumps that feed first. Via crossfeed valves any tank can supply any engine. A nitrogen inerting system fills the empty spaces in the tanks with oxygen-depleted air and so lowers the fire risk. A fuel jettison system dumps fuel in an emergency to get down to landing mass.',
  facts: [['Usable fuel', '126,429 L (101.5 t, Boeing)'], ['Tanks', '2 main tanks, centre tank, 2 surge tanks'], ['Pumps', '2 per main tank, 2 override pumps in the centre tank'], ['Inerting', 'nitrogen-enriched air in the tanks'], ['Refuelling', 'Pressure refuelling under the left wing']],
  parts: ['Main tanks', 'Centre tank', 'Vent tanks', 'Feed pumps', 'Crossfeed valves', 'Fuel jettison nozzles', 'APU line', 'Refuelling station']
});
const FUEL = { plane: new T.Plane(V(0, -1, 0), 0) };
(function () {
  const shell = c.m(0xffc070, { metal: 0.1, rough: 0.4, op: 0.12 }), mFuel = c.m(0xff9022, { metal: 0.1, rough: 0.35, op: 0.55, glow: 0x6a3000, gi: 0.35 });
  mFuel.clippingPlanes = [FUEL.plane]; mFuel.userData.fuel = true;
  [[0, 6.0, 'Centre tank'], [6.05, 22.5, 'Main tank'], [22.55, 24.6, 'Vent tank']].forEach((t, i) => {
    const gb = both(foilGeo(W, stepsBy(t[0], t[1], 0.9), 0.14, 0.64, { sc: 0.86, nF: 8 }));
    c.add(gb, shell, null, t[2] + (i ? ' (left and right)' : '')); if (i < 2) c.add(gb, mFuel, null, t[2] + ', fuel');
  });
  const mL = flowMat(c, 0xff9c33, 'fuel'), L = [], P = [];
  SIDES.forEach(side => {
    const pump = onW(6.8, 0.2, -0.6, side);
    L.push(tube([pump, onW(ZE - 0.5, 0.2, -0.6, side), onW(ZE, 0.15, -0.5, side), engP(6.2, 1.8, 0, side), engP(4.6, 1.4, 0.0, side), engP(3.6, 1.0, 0.25, side)], RT));
    P.push(cyl(0.12, 0.12, 0.35, 'x', pump.x, pump.y, pump.z, 12), cyl(0.12, 0.12, 0.35, 'x', pump.x + 0.5, pump.y, pump.z, 12));
    L.push(tube([onW(8.0, 0.62, -0.6, side), onW(23.8, 0.62, -0.6, side), onW(24.5, 0.85, -0.8, side)], RT * 0.7));   // Schnellablassleitung
    P.push(cyl(0.08, 0.04, 0.4, 'x', onW(24.5, 0.95, -0.9, side).x, onW(24.5, 0.95, -0.9, side).y, onW(24.5, 0.95, -0.9, side).z, 10));
  });
  L.push(tube([onW(6.8, 0.2, -0.6, 1), V(27.5, -2.2, 1.2), V(27.5, -2.2, -1.2), onW(6.8, 0.2, -0.6, -1)], RT));         // Querspeiseleitung
  L.push(tube([V(27.5, -2.2, 1.2), V(30, -2.3, 1.5), V(40, -2.2, 1.4), V(50, -1.5, 1.0), V(55, -0.6, 0.6), V(58.4, 0.55, 0.25)], RT * 0.7));   // APU-Leitung
  const rc = onW(13.5, 0.3, -1, 1);
  L.push(tube([rc, onW(11.5, 0.35, -0.5, 1), onW(3.6, 0.35, -0.5, 1), onW(3.6, 0.35, -0.5, -1), onW(13.5, 0.35, -0.5, -1)], RT * 0.8));
  c.add(merge(L), mL, null, 'Fuel lines');
  P.push(box(0.7, 0.12, 0.5, rc.x, rc.y - 0.05, rc.z), cyl(0.2, 0.2, 0.3, 'z', 27.5, -2.2, 0, 14));
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps, valves, refuelling station');
})();

/* ====================== HYDRAULIK: LINKS, MITTE, RECHTS ====================== */
const HYD = [
  { id: 'hyd_l', name: 'Left hydraulics', short: 'Hyd L', col: 0x3fbf5f, k: 0,
    text: 'The 787 works at 5,000 psi instead of the usual 3,000 psi: lines, actuators and fluid quantity become smaller and lighter. The left system has an engine-driven pump (EDP) on the left engine and an electric demand pump (EMP). It supplies flight control actuators and the left thrust reverser.',
    facts: [['Pressure', '5 000 psi (345 bar)'], ['Pumps', 'EDP left, EMP'], ['Users', 'Flight controls, left thrust reverser']], parts: ['Engine-driven pump', 'Electric pump', 'Reservoir', 'Lines'] },
  { id: 'hyd_c', name: 'Centre hydraulics', short: 'Hyd C', col: 0x4d7dff, k: 1,
    text: 'The centre system has two electric pumps (EMPs) and, as emergency supply, the ram air turbine (RAT) in the right wing-to-body fairing, which also generates electricity. There are no air-driven pumps as on the 777, because there is no bleed air. It operates the landing gear, nose wheel steering, slat and flap drive and flight control actuators. On the 787 braking is electric, not hydraulic.',
    facts: [['Pressure', '5 000 psi (345 bar)'], ['Pumps', '2 EMP, RAT'], ['Users', 'Landing gear, steering, slats, flaps, control surfaces'], ['Brakes', 'electric, not on the hydraulic system']], parts: ['Electric pumps', 'Ram air turbine (RAT)', 'Reservoir', 'Lines'] },
  { id: 'hyd_r', name: 'Right hydraulics', short: 'Hyd R', col: 0xffd23f, k: 2,
    text: 'The right system has an engine-driven pump on the right engine and an electric demand pump. It supplies flight control actuators and the right thrust reverser. Every control surface hangs on at least two systems; some spoilers and the stabiliser trim work electrically and so remain available even after a hydraulic failure.',
    facts: [['Pressure', '5 000 psi (345 bar)'], ['Pumps', 'EDP right, EMP'], ['Users', 'Flight controls, right thrust reverser']], parts: ['Engine-driven pump', 'Electric pump', 'Reservoir', 'Lines'] }
];
const RAT = {};
HYD.forEach(h => {
  c = comp({ id: h.id, name: h.name, short: h.short, cat: 'Systems', ata: '29', color: h.col, clip: true, vis: false, anchor: h.k === 0 ? [36, -0.6, 10] : h.k === 1 ? [33, -2.5, 1.6] : [36, -0.6, -10], text: h.text, facts: h.facts, parts: h.parts });
  const mL = flowMat(c, h.col, h.id), L = [], P = [], f = 0.70 + h.k * 0.025, dy = (h.k - 1) * 0.12;
  const wingRun = side => [onW(SB + 0.3, f, -0.3, side), onW(10, f, -0.3, side), onW(17, f + 0.01, -0.3, side), onW(25, f + 0.02, -0.3, side)];
  const trunk = [V(31.0, -2.1 + dy, 0.4 * (1 - h.k)), V(38, -2.25 + dy, 0.4 * (1 - h.k)), V(48, -1.6 + dy, 0.3 * (1 - h.k)), V(54.5, 0.2 + dy, 0.2 * (1 - h.k)), V(56.6, 0.9 + dy, 0)];
  L.push(tube(trunk, RT)); L.push(tube([V(56.6, 0.9 + dy, 0), V(57.2, 2.2, 0.1 * (h.k - 1)), fv(VT, 2.5 + h.k * 2.2, fRud(2.5 + h.k * 2.2) - 0.03, 0)], RT * 0.8));
  SIDES.forEach(s => L.push(tube([V(56.6, 0.9 + dy, 0), sideV(fv(HT, 2.2 + h.k * 2.0, 0.68, 0), s)], RT * 0.8)));
  if (h.k !== 1) {
    const side = h.k === 0 ? 1 : -1;
    L.push(tube([engP(2.6, -1.05, 0.2, side), engP(4.8, 1.5, 0.15, side), engP(7.6, 1.85, 0, side), onW(ZE, f, -0.3, side)].concat(wingRun(side).slice(2)), RT));
    L.push(tube([onW(ZE, f, -0.3, side), onW(5.5, f, -0.3, side), V(31.0, -2.1 + dy, 0.4 * (1 - h.k))], RT));
    SIDES.forEach(s => s !== side && L.push(tube(wingRun(s), RT * 0.8)));
    P.push(cyl(0.16, 0.16, 0.4, 'x', XE + 2.6, YE - 1.05, (ZE + 0.2) * side, 14));
    P.push(cyl(0.3, 0.3, 0.8, 'x', 30.0, -2.1, side * 1.4, 16));
  } else {
    SIDES.forEach(s => L.push(tube(wingRun(s).slice(0, 2).reverse().concat([V(31.0, -2.1 + dy, 0)]), RT)));
    SIDES.forEach(s => L.push(tube([V(31.0, -2.1 + dy, 0), V(MG.x, -1.9, (MG.z - 1.2) * s)], RT * 0.8)));
    L.push(tube([V(31.0, -2.1 + dy, 0), V(25, -2.5, 0), V(12, -2.6, 0.3), V(6.2, -2.2, 0.3), V(NG.xt, NG.top, 0.2)], RT * 0.8));
    SIDES.forEach(s => L.push(tube([V(28, -2.3, 0), onW(4, 0.08, -0.4, s), onW(24, 0.08, -0.4, s)], RT * 0.7)));
    P.push(cyl(0.3, 0.3, 0.8, 'x', 30.0, -2.3, 0, 16), cyl(0.2, 0.2, 0.5, 'x', 28.6, -2.4, 1.0, 12), cyl(0.2, 0.2, 0.5, 'x', 28.6, -2.4, -1.0, 12));
    /* Stauluftturbine im rechten Flügel-Rumpf-Übergang: liegt eingefahren nach vorn in der Verkleidung, klappt nach unten aus */
    const A0 = V(35.4, -2.55, -2.2), p = pivot(c.g, V(35.4, -2.55, -2.6), V(35.4, -2.55, -1.8), 1);
    const g = merge([rod(A0, V(35.4, -3.9, -2.2), 0.07, 10), cyl(0.16, 0.16, 0.36, 'x', 35.3, -4.0, -2.2, 14), sph(0.14, 35.07, -4.0, -2.2, 1.2, 1, 1)]);
    c.add(g, c.m(0x6b737b, { metal: 0.7, rough: 0.4 }), p.inner, 'Ram air turbine (RAT)');
    const bl = new T.Group(); bl.position.set(35.07, -4.0, -2.2); p.inner.add(bl);
    c.add(merge([box(0.04, 1.05, 0.15, 0, 0, 0), box(0.04, 0.15, 1.05, 0, 0, 0)]), c.m(0x30353a, { rough: 0.5 }), bl, 'RAT propeller');
    RAT.g = p; RAT.blades = bl;
  }
  c.add(merge(L), mL, null, 'Hydraulic lines');
  c.add(merge(P), c.m(0x5d6670, { metal: 0.6, rough: 0.4 }), null, 'Pumps and reservoirs');
});

/* ====================== ELEKTRIK ====================== */
c = comp({
  id: 'elektrik', name: 'Electrical system', short: 'Electrics', cat: 'Systems', ata: '24', color: 0x9b8cff, clip: true, vis: false, anchor: [8, -1.4, 1.6],
  text: 'The 787 is the "most electric" airliner: cabin air, wing anti-ice, brakes, engine starting and some actuators run on electricity instead of bleed air or hydraulics. Each engine drives two variable frequency starter-generators (VFSG, 250 kVA each, 235 V AC), and the APU two more (225 kVA each). Together about 1.45 MVA, roughly five times as much as on a 767. Large consumers run on ±270 V DC. Distribution is housed in a forward and an aft electronics bay; lithium-ion batteries and the ram air turbine secure the emergency supply.',
  facts: [['Main generators', '4 VFSGs of 250 kVA each (2 per engine)'], ['APU', '2 starter-generators of 225 kVA each'], ['Voltages', '235 V AC, 115 V AC, ±270 V DC, 28 V DC'], ['Emergency power', 'RAT generator, batteries'], ['Electronics bays', 'forward under the cockpit and aft in the cargo hold']],
  parts: ['Starter-generators', 'APU generators', 'Forward electronics bay', 'Aft electronics bay', 'Main lines', 'Batterie']
});
(function () {
  const mL = flowMat(c, 0x9b8cff, 'elec'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(cyl(0.26, 0.26, 0.5, 'x', XE + 2.9, YE - 1.12, (ZE - 0.32) * side, 16), cyl(0.26, 0.26, 0.5, 'x', XE + 3.5, YE - 1.1, (ZE - 0.38) * side, 16));
    L.push(tube([engP(3.2, -1.1, -0.35, side), engP(5.2, 1.4, -0.1, side), engP(8.0, 1.85, 0, side), onW(ZE, 0.12, -0.2, side), onW(4, 0.12, -0.2, side), V(33.5, -1.4, 0.9 * side)], RT * 0.8));
  });
  L.push(tube([V(33.5, -1.4, 0.9), V(25, -1.2, 1.6), V(12, -1.0, 1.6), V(8.5, -1.2, 1.2)], RT * 0.8), tube([V(33.5, -1.4, -0.9), V(25, -1.2, -1.6), V(12, -1.0, -1.6), V(8.5, -1.2, -1.2)], RT * 0.8));
  L.push(tube([V(58.6, 0.85, 0.3), V(55, 0.0, 1.0), V(45, -0.9, 1.6), V(36, -1.2, 1.2), V(33.5, -1.4, 0.9)], RT * 0.8));
  L.push(tube([V(8.5, -1.2, 0), V(8, -0.75, 0.5), V(4.4, -0.75, 0.7), V(3.0, -0.3, 0.6)], RT * 0.7));
  for (let i = 0; i < 6; i++) P.push(box(0.55, 1.1, 0.5, 7.0 + (i % 3) * 0.65, -1.35, i < 3 ? 0.62 : -0.62));
  for (let i = 0; i < 4; i++) P.push(box(0.55, 0.9, 0.45, 32.9 + (i % 2) * 0.65, -1.45, i < 2 ? 0.75 : -0.75));
  P.push(box(0.5, 0.3, 0.4, 6.4, -1.85, 0), cyl(0.18, 0.18, 0.35, 'x', 58.8, 0.85, 0.42, 14), cyl(0.18, 0.18, 0.35, 'x', 58.8, 0.85, -0.42, 14));
  c.add(merge(L), mL, null, 'Main lines'); c.add(merge(P), c.m(0x4a4f5a, { metal: 0.5, rough: 0.5 }), null, 'Generators and electronics bays');
})();

/* ====================== ZAPFLUFT, KLIMA, APU ====================== */
c = comp({
  id: 'zapfluft', name: 'Cabin air compressors and anti-icing', short: 'Compressor', cat: 'Systems', ata: '21 / 30', color: 0xf0663c, clip: true, vis: false, anchor: [22.5, -2.4, 2.6],
  text: 'The 787 takes no air from the engines for the cabin. Two air inlets at the front of the belly fairing lead outside air to four electrically driven compressors (cabin air compressors, two per side), which bring it up to cabin pressure and feed it to the air conditioning packs. This makes the engines run more efficiently, and no air that has passed through an engine enters the cabin. The wing is also de-iced electrically: heater mats in the slats. Only the engine inlet lips are still kept warm with bleed air.',
  facts: [['Source', 'Outside air via 2 inlets, 4 electric compressors'], ['Drive', 'Electricity from the starter-generators'], ['Wing anti-ice', 'electric heater mats in the slats'], ['Engine inlet', 'the only use of bleed air'], ['Unlike the 777', 'no bleed air system, no precoolers']],
  parts: ['Air inlets', 'Cabin air compressors', 'Ducts to the packs', 'Slat heater mats', 'Inlet anti-ice']
});
(function () {
  const mL = flowMat(c, 0xf0663c, 'bleed'), mW = flowMat(c, 0xff8d6a, 'wai'), L = [], A = [], P = [];
  SIDES.forEach(side => {
    L.push(tube([V(20.6, -2.75, 2.0 * side), V(22.3, -2.55, 1.9 * side), V(24.0, -2.45, 1.7 * side), V(25.4, -2.45, 1.6 * side)], RT * 1.3));
    [22.6, 23.6].forEach(x => P.push(cyl(0.32, 0.32, 0.6, 'x', x, -2.45, 1.85 * side, 18)));
    P.push(box(0.5, 0.08, 0.6, 20.6, -2.80, 2.0 * side));
    A.push(tube(stepsBy(11.4, 26.6, 1.9).map(z => onW(z, 0.02, 0.6, side)), RT * 0.8), tube([onW(3.9, 0.02, 0.6, side), onW(8.0, 0.02, 0.6, side)], RT * 0.8));
    L.push(tube([engP(3.4, 0.9, 0, side), engP(2.2, 1.45, 0, side), engP(0.5, 1.62, 0, side)], RT * 0.7));
  });
  c.add(merge(L), mL, null, 'Air ducts'); c.add(merge(A), mW, null, 'Electric slat heater mats'); c.add(merge(P), c.m(0x707880, { metal: 0.7, rough: 0.4 }), null, 'Cabin air compressors and inlets');
})();
c = comp({
  id: 'klima', name: 'Air conditioning and pressurisation', short: 'Air conditioning', cat: 'Systems', ata: '21', color: 0x56c2f0, clip: true, vis: false, anchor: [26, -2.6, -2.4],
  text: 'Two air conditioning packs under the belly fairing cool the compressed outside air from the electric compressors. In the mix manifold it is mixed with filtered cabin air and distributed via risers into the ceiling ducts. Because the CFRP fuselage hardly fatigues, the 787 keeps the cabin at a cabin altitude of 6,000 ft instead of 8,000 ft and humidifies the air more. A gas filter removes odours and irritants. Outflow valves control the pressure.',
  facts: [['Packs', '2 under the centre wing'], ['Air source', 'electric compressors, no bleed air'], ['Cabin pressure altitude', '6,000 ft (otherwise usually 8,000 ft)'], ['Filter', 'HEPA and gas filters'], ['Zones', 'several temperature zones']],
  parts: ['Air conditioning packs', 'Mixer unit', 'Risers', 'Ceiling ducts', 'Outflow valves']
});
(function () {
  const mL = flowMat(c, 0x56c2f0, 'pack'), L = [], P = [];
  SIDES.forEach(side => {
    P.push(rbox(2.6, 0.8, 1.2, 0.15, 26.3, -2.55, 1.6 * side));
    L.push(tube([V(25.4, -2.45, 1.6 * side), V(26.3, -2.45, 1.6 * side)], RT * 1.2));
    L.push(tube([V(26.3, -2.15, 1.6 * side), V(25.4, -1.45, 0.6 * side), V(24.8, -1.0, 0)], RT * 1.2));
    L.push(tube([V(24.8, -1.0, 0), V(24.6, -0.55, 2.5 * side), V(24.6, 1.7, 2.1 * side), V(24.6, 2.15, 1.1 * side), V(8, 2.15, 1.1 * side)], RT * 1.1));
    L.push(tube([V(24.6, 2.15, 1.1 * side), V(50.5, 2.15, 1.1 * side)], RT * 1.1));
  });
  P.push(box(1.0, 0.7, 1.1, 24.8, -1.1, 0));
  c.add(merge(L), mL, null, 'Air distribution'); c.add(merge(P), c.m(0x8aa1b0, { metal: 0.5, rough: 0.5 }), null, 'Packs and mixer unit');
})();
c = comp({
  id: 'apu', name: 'Auxiliary power unit (APU)', short: 'APU', cat: 'Systems', ata: '49', color: 0xc77dff, clip: true, anchor: [59.3, 1.0, 0.9],
  text: 'A small gas turbine (auxiliary power unit, APS 5000) sits in the tail cone. Unlike on other airliners it supplies no bleed air, only electricity: two starter-generators of 225 kVA each supply the network on the ground, the electric compressors of the air conditioning and electric engine starting. In flight it serves as a backup, also for ETOPS long-haul flights over water. The exhaust leaves the aircraft through the round opening at the end of the tail cone.',
  facts: [['Position', 'Tail cone, behind the pressure bulkhead'], ['Power', '2 × 225 kVA, no bleed air'], ['Exhaust', 'at the end of the tail cone'], ['ETOPS', 'Can be started in flight']],
  parts: ['Gas turbine', 'Starter-generators', 'Inlet flap', 'Exhaust pipe', 'Firewall']
});
const APU = {};
(function () {
  const m = c.m(0x8d949b, { metal: 0.8, rough: 0.35 });
  c.add(merge([cyl(0.38, 0.38, 1.2, 'x', 58.9, 0.80, 0, 20), cyl(0.24, 0.38, 0.45, 'x', 59.72, 0.80, 0, 18), tube([V(59.9, 0.80, 0), V(60.8, 0.78, 0), V(61.6, 0.76, 0), V(62.0, 0.76, 0)], 0.17, { rs: 12 })]), m, null, 'Gas turbine and exhaust pipe');
  { const XF = 57.6, q = sec(XF), sh = new T.Shape(), N = 24, ys = range(q.yc - q.hh + 0.06, q.yc + q.hh - 0.06, N);   // Brandschott folgt dem Heckquerschnitt
    ys.forEach((y, i) => { const z = halfW(XF, y, 0.05); if (i) sh.lineTo(z, y); else sh.moveTo(z, y); });
    ys.slice().reverse().forEach(y => sh.lineTo(-halfW(XF, y, 0.05), y));
    const g = new T.ShapeGeometry(sh); g.rotateY(-PI / 2); g.translate(XF, 0, 0);
    c.add(g, c.m(0x9a7b60, { rough: 0.6, side: T.DoubleSide }), null, 'Firewall'); }
  const xa = 58.0, xb = 58.9, tA = 0.62, p = pivot(c.g, fv3(xb, tA, 0.01), fv3(xb, tA + 0.32, 0.01), 1);
  c.add(gridGeo(range(xa, xb, 6), range(tA, tA + 0.32, 6), (x, t) => fpt(x, t, 0.012)), c.m(0xf6f7f8, paint()), p.inner, 'Inlet flap');
  APU.flap = p;
})();

/* ====================== LICHT UND SENSOREN ====================== */
c = comp({
  id: 'licht', name: 'Exterior lighting', short: 'Lights', cat: 'Avionics and lights', ata: '33', color: 0xffe066, anchor: [43.2, 2.4, 30],
  text: 'On the 787 the navigation lights (red left, green right, white aft) sit right at the back of the raked wingtips; all exterior lights are LED. In addition white strobes flash, and red beacons on the top and bottom of the fuselage show that engines are running or about to start. Landing and taxi lights sit in the wing root and on the nose gear.',
  facts: [['Navigation lights', 'red left, green right, white aft'], ['Beacons', 'top and bottom, red'], ['Strobes', 'Wing tips and tail, white'], ['Lights', 'Wing root, nose gear']],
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
    const tip = sideV(fv(W, TIP - 0.12, 0.4, 0), side);
    lamp(tip, side > 0 ? 0xff2a2a : 0x2aff5a, 'nav'); lamp(sideV(fv(W, TIP - 0.3, 0.8, 0), side), 0xffffff, 'strobe');
    lamp(sideV(fv(W, SB + 0.75, 0.012, 0), side).add(V(-0.03, 0, 0)), 0xfff3d0, 'land');
  });
  lamp(V(LEN - 0.15, 1.04, 0), 0xffffff, 'strobe'); lamp(V(33, 3.02, 0), 0xff2020, 'beacon'); lamp(V(30, -3.06, 0), 0xff2020, 'beacon');
  lamp(V(NG.x + 0.3, -3.0, 0), 0xfff3d0, 'land');
})();
c = comp({
  id: 'sensoren', name: 'Air data sensors', short: 'Sensors', cat: 'Avionics and lights', ata: '34', color: 0x7ee0c2, anchor: [3.3, -0.6, 2.2],
  text: 'At the nose, pitot probes measure total pressure, static ports the ambient pressure, and angle-of-attack sensors and temperature probes the state of the air. From these the air data computers calculate airspeed, altitude, Mach number and angle of attack for the displays and the fly-by-wire.',
  facts: [['Pitot probes', '3, heated'], ['Angle-of-attack sensors', '2'], ['Temperature probes', 'TAT-Sonde'], ['Computers', 'Air data and inertial reference system']],
  parts: ['Pitot probes', 'Angle-of-attack sensors', 'Static ports', 'TAT-Sonde']
});
(function () {
  const P = [], mS = c.m(0x9aa3ab, { metal: 0.9, rough: 0.25 });
  [[3.3, -0.45, 1], [3.3, -0.95, 1], [3.3, -0.45, -1], [3.3, -0.95, -1]].forEach(q => { const t = tOf(q[0], q[1], q[2]), a = fv3(q[0], t, 0), b = fv3(q[0], t, 0.22); P.push(rod(a, b, 0.025, 6), rod(b, b.clone().add(V(-0.25, 0, 0)), 0.018, 6)); });
  SIDES.forEach(side => { const t = tOf(4.2, -1.3, side), a = fv3(4.2, t, 0), b = fv3(4.2, t, 0.12); P.push(rod(a, b, 0.02, 6), box(0.16, 0.02, 0.06, b.x - 0.05, b.y, b.z)); });
  c.add(merge(P), mS, null, 'Pitot probes and angle-of-attack sensors');
})();

/* ====================== STRUKTUR (Spanten) ====================== */
c = comp({
  id: 'struktur', name: 'Fuselage structure', short: 'Frames', cat: 'Structure', ata: '53-10', color: 0x8fa3b5, vis: false, clip: true, anchor: [42, 2.2, 2.4],
  text: 'On the 787 the stringers are co-cured with the CFRP skin of the barrel sections; the frames, about 0.6 m apart, are fitted afterwards. The cabin floor rests on floor beams, with the cargo floor below. At the front the pressure bulkhead behind the radome, and at the rear a domed pressure bulkhead ahead of the tail cone, close off the pressurised area.',
  facts: [['Frame spacing', 'approx. 0.6 m'], ['Construction', 'CFRP barrel sections with integrated stringers'], ['Pressure bulkheads', 'flat at the front, domed at the rear'], ['Differential pressure', 'approx. 0.65 bar (cabin altitude 6,000 ft)']], parts: ['Frames', 'Stringers', 'Floor beams', 'Pressure bulkheads']
});
(function () {
  const F = [];
  for (let x = 2.4; x < 60; x += 1.2) F.push(gridGeo([0, 1], TS.filter((_, i) => i % 2 === 0), (k, t) => fpt(x + k * 0.05, t, -0.05)));
  [-PI / 2 + 0.4, -0.2, 0.3, 0.9, PI / 2, PI - 0.9, PI - 0.3, PI + 0.2].forEach(t => F.push(gridGeo(stepsBy(2.4, 54, 1.0), [0, 1], (x, k) => fpt(x, t + k * 0.02, -0.04))));
  F.push(lathe(range(0, 1, 10).map(u => [1.75 * Math.sin(u * PI / 2) + 0.01, 53.4 + 0.7 * Math.cos(u * PI / 2)]), 32, 'x').scale(1, 1.14, 1).translate(0, 0.45, 0));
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
const SKINS = ['rumpf', 'radom', 'verkleidung', 'tueren', 'fluegel', 'klappspitze', 'hoehenleitwerk', 'seitenleitwerk', 'gondel'];
const CTRL = ['vorfluegel', 'klappen', 'flaperon', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder'];
const SYS = ['kraftstoff', 'hyd_l', 'hyd_c', 'hyd_r', 'elektrik', 'zapfluft', 'klima', 'apu', 'struktur', 'fluegelstruktur'];
const GEARS = ['hauptfahrwerk', 'bugfahrwerk'], ENGS = ['triebwerk', 'pylone'];
const PRESETS = [
  { id: 'aussen', name: 'Exterior', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'aus', view: 'home' },
  { id: 'roentgen', name: 'X-ray', vis: without(ALL, ['struktur', 'fluegelstruktur', 'kabine']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'struktur', name: 'Structure', vis: ['rumpf', 'struktur', 'fluegelstruktur', 'fluegel', 'klappspitze', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung', 'gondel'].concat(CTRL, GEARS, ENGS), ghost: ['rumpf', 'fluegel', 'klappspitze', 'hoehenleitwerk', 'seitenleitwerk', 'verkleidung'], cut: 'aus', view: 'home' },
  { id: 'hydraulik', name: 'Hydraulics', vis: SKINS.concat(CTRL, GEARS, ['triebwerk', 'pylone', 'hyd_l', 'hyd_c', 'hyd_r']), ghost: SKINS, cut: 'aus', view: 'top' },
  { id: 'kraftstoff', name: 'Fuel', vis: SKINS.concat(['triebwerk', 'pylone', 'kraftstoff', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'luft', name: 'Air and electricity', vis: SKINS.concat(['triebwerk', 'pylone', 'zapfluft', 'klima', 'elektrik', 'apu']), ghost: SKINS, cut: 'aus', view: 'home' },
  { id: 'kabine', name: 'Cabin', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'oben', view: 'top' },
  { id: 'triebwerk', name: 'GEnx open', vis: without(ALL, SYS).concat(['apu']), ghost: ['gondel'], cut: 'aus', view: 'eng' },
  { id: 'spitze', name: 'Wing tip', vis: without(ALL, SYS).concat(['apu']), ghost: [], cut: 'aus', view: 'fold' }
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
  home: { dir: [-0.76, 0.17, 0.62], t: [30, 0.6, 0], span: 52, vspan: 22 }, side: { dir: [0, 0.03, 1], t: [31, 2.0, 0], span: 66, vspan: 25 },
  top: { dir: [0.0001, 1, 0.012], t: [31, 0, 0], span: 64 }, front: { dir: [-1, 0.1, 0.06], t: [25, 2.2, 0], span: 62, vspan: 25 },
  rear: { dir: [1, 0.22, 0.34], t: [33, 2.5, 0], span: 60, vspan: 28 }, eng: { dir: [-0.78, 0.12, 0.62], t: [XE + 3.2, YE + 0.2, ZE], span: 12.5 },
  fold: { dir: [-0.5, 0.45, 0.74], t: [W.le(FOLD) + 2.0, W.yr(FOLD) + 0.2, FOLD + 1.2], span: 14 }, gear: { dir: [0.74, 0.07, 0.67], t: [MG.x + 0.3, -3.3, MG.z], span: 8.5 }   /* von hinten aussen: von vorn verdeckt die Gondel das Fahrwerk */,
  hl: { dir: [0.72, 0.34, 0.6], t: [36.5, 0.6, 14], span: 22 },
  cockpit: { pos: [CK.bulk - 0.35, CK.eyeY + 0.15, -0.02], t: [CK.panelX - 0.5, CK.eyeY - 0.45, 0], fov: 70 }, pilot: { pos: [CK.eyeX, CK.eyeY, CK.eyeZ], t: [CK.eyeX - 3, CK.eyeY - 1.12, CK.eyeZ * 0.55], fov: 72 },
  cabin: { pos: [48.6, FLOOR + 1.62, 1.13], t: [16, FLOOR + 0.9, 1.0], fov: 66 }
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
const INTRO = '<div class="ih"><h2>Choose a part</h2></div><p class="txt" style="margin-top:8px">' + (TOUCH ? 'A tap' : 'A click') + ' on a part in the model or in the list shows its function, data and components. The tick box shows or hides a system, the half circle makes it transparent. The tour at the top leads through the special features of the 787.</p>';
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
    '<button type="button" class="btn" data-act="ghost" aria-pressed="' + c.ghost + '">' + (c.ghost ? 'Show opaque' : 'Transparent') + '</button><button type="button" class="btn" data-act="hide">' + (c.vis ? 'Hide' : 'Show') + '</button></div>';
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
/* 787: Klappenhebel UP, 1, 5, 15, 20, 25, 30; Vorflügel ab 1 abgedichtet (Start), ab 25 mit Spalt (Landung) */
const CONF = [[0, 0, 'UP'], [20, 0, '1'], [20, 5, '5'], [20, 15, '15'], [20, 20, '20'], [27, 25, '25'], [27, 30, '30']];
const A = {
  gear: 1, gearCmd: 1, conf: 0, slat: 0, flap: 0, sb: 0, sbCmd: 0, gs: 0, gsCmd: 0, fold: 0, foldCmd: 0,
  roll: 0, rollCmd: 0, pitch: 0, pitchCmd: 0, yaw: 0, yawCmd: 0, ths: 2, thsCmd: 2,
  door: 0, doorCmd: 0, eng: [false, false], thr: 0, n1: [0, 0], n2: [0, 0], ang1: [0, 0], ang2: [0, 0], rev: 0, revCmd: 0,
  apu: false, apuN: 0, apuFlap: 0, ext: false, dem: false, ratCmd: false, rat: 0, ratAng: 0, fuel: 60,
  lights: false, air: false, ias: 0, iasCmd: 0, hp: [0, 0, 0], ai: false, t: 0
};
const toward = (x, t, r) => x < t ? Math.min(t, x + r) : Math.max(t, x - r);
const run = k => A.n2[k] > 0.5;
const FS = {};
function systems(dt) {
  const any = run(0) || run(1), gen = any || A.apuN > 0.95 || A.ext, bleed = gen;   // 787: Kabinenluft aus elektrischen Verdichtern
  const ratOn = A.rat > 0.95 && A.air;
  const tgt = [run(0) || (A.dem && gen) ? 5000 : 0, A.dem && gen ? 5000 : ratOn ? 4600 : 0, run(1) || (A.dem && gen) ? 5000 : 0];
  A.hp = A.hp.map((p, i) => toward(p, tgt[i], dt * (tgt[i] > p ? 4300 : 1100)));
  FS.fuel = A.n2[0] > 0.05 || A.n2[1] > 0.05 || A.apuN > 0.1;
  FS.hyd_l = A.hp[0] > 2500; FS.hyd_c = A.hp[1] > 2500; FS.hyd_r = A.hp[2] > 2500;
  FS.elec = gen; FS.bleed = bleed; FS.pack = bleed; FS.wai = A.ai && gen;
  if (A.air && !gen && !A.ratCmd && !A.eng[0] && !A.eng[1]) { A.ratCmd = true; syncCtl(); }
}
function poseSum() { return A.gear + A.slat + A.flap + A.sb + A.gs + A.roll + A.pitch + A.yaw + A.ths + A.door + A.rev + A.rat + A.apuFlap + A.fold; }
function step(dt) {
  A.t += dt;
  const before = poseSum();
  A.gear = toward(A.gear, A.gearCmd, dt / 8);
  A.slat = toward(A.slat, CONF[A.conf][0], dt * 8); A.flap = toward(A.flap, CONF[A.conf][1], dt * 5);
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
  ANIM.kru.forEach(p => setPivot(p, -2.1 * sstep(2, 20, A.slat) * p.side));
  ANIM.flaps.forEach(p => { const k = A.flap / 30; setPivot(p, -A.flap * D2R * p.side, V(0.55 * p.cf * k, -0.08 * p.cf * k, 0)); });
  const hiSpd = A.air && A.ias > 240 && A.flap < 1;   // 787: Querruder bei hoher Fahrt nur noch mit kleinem Ausschlag
  ANIM.flaperon.forEach(p => { const down = (p.side > 0 ? A.roll : -A.roll) * 18 + Math.min(A.flap, 30) * 0.4; setPivot(p, -down * D2R * p.side); });
  ANIM.ail.forEach(p => { const down = (p.side > 0 ? A.roll : -A.roll) * (hiSpd ? 7 : 22) + Math.min(A.flap, 30) * 0.15; setPivot(p, -down * D2R * p.side); });
  const droop = 6 * Math.min(1, A.flap / 20);
  ANIM.spoil.forEach(p => {
    const up = p.side < 0 ? Math.max(0, A.roll) : Math.max(0, -A.roll); let a = 0;
    if (p.n >= 3) a = Math.max(a, up * 35); a = Math.max(a, A.sb * 30, A.gs * 60);
    setPivot(p, (a > 0.5 ? a : -droop) * D2R * p.side);
  });
  ANIM.ths.forEach(p => setPivot(p, A.ths * D2R));
  ANIM.elev.forEach(p => { const up = A.pitch > 0 ? A.pitch * 28 : A.pitch * 20; setPivot(p, up * D2R * p.side); });
  ANIM.rud.forEach(p => setPivot(p, A.yaw * 27 * D2R));
  poseGear(A.gear);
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
    l.m.emissiveIntensity = on ? 3 : 0.15; l.sp.visible = on; l.sp.material.opacity = on ? 0.9 : 0;
  });
  FLOWMATS.forEach(m => { const on = !!FS[m.userData.flowKey]; m.emissiveIntensity = on ? 1.7 : 0; });
  const gv = !A.air && !A.eng[0] && !A.eng[1], pv = A.ext && !A.air;
  if (ENV.gse.visible !== gv || ENV.gpu.visible !== pv) { ENV.gse.visible = gv; ENV.gpu.visible = pv; shadowDirty = true; }
  if (ENV.g.visible === A.air) { setAir(A.air); shadowDirty = true; }
}

/* ---------- Bedienfeld ---------- */
const PH = {
  park: { gearCmd: 1, conf: 0, sbCmd: 0, gsCmd: 0, foldCmd: 0, eng: [false, false], thr: 0, revCmd: 0, doorCmd: 0, lights: false, apu: true, dem: false, ratCmd: false, air: false, iasCmd: 0, thsCmd: 2 },
  taxi: { gearCmd: 1, conf: 3, sbCmd: 0, gsCmd: 0, foldCmd: 0, eng: [true, true], thr: 0.05, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 15, thsCmd: 4 },
  to: { gearCmd: 1, conf: 3, sbCmd: 0, gsCmd: 0, foldCmd: 0, eng: [true, true], thr: 1, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 160, thsCmd: 4 },
  cruise: { gearCmd: 0, conf: 0, sbCmd: 0, gsCmd: 0, foldCmd: 0, eng: [true, true], thr: 0.75, revCmd: 0, doorCmd: 0, lights: false, apu: false, dem: false, ratCmd: false, air: true, iasCmd: 290, thsCmd: 1 },
  ldg: { gearCmd: 1, conf: 6, sbCmd: 0, gsCmd: 0, foldCmd: 0, eng: [true, true], thr: 0.3, revCmd: 0, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: true, iasCmd: 150, thsCmd: 3 },
  roll: { gearCmd: 1, conf: 6, sbCmd: 0, gsCmd: 1, foldCmd: 0, eng: [true, true], thr: 0, revCmd: 1, doorCmd: 0, lights: true, apu: false, dem: true, ratCmd: false, air: false, iasCmd: 70, thsCmd: 3 }
};
let phase = 'park';
function setPhase(p) {
  phase = p; const o = PH[p]; Object.keys(o).forEach(k => { A[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; }); A.rollCmd = A.pitchCmd = A.yawCmd = 0;
  /* im Flug laufen die Triebwerke schon: keine Anlaufphase, sonst fiele kurz der Strom aus */
  if (A.air) for (let k = 0; k < 2; k++) if (A.eng[k]) { A.n1[k] = 0.2 + 0.72 * A.thr; A.n2[k] = 0.6 + 0.4 * A.n1[k]; }
  if (A.air) { A.hp = [5000, 5000, 5000]; A.ratCmd = false; }
  syncCtl();
}
$('phases').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPhase(b.dataset.p); });
const ctl = { gear: $('gearBtn'), door: $('doorBtn'), gs: $('gsBtn'), rev: $('revBtn'), light: $('lightBtn') };
const anyCmd = () => { phase = null; syncCtl(); };
ctl.gear.addEventListener('click', () => { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) { A.air = true; A.doorCmd = 0; } anyCmd(); });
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
  const fo = A.air && A.ias > 200 ? 'bend upwards in flight' : 'Wingspan 60.12 m';
  const f = 'Flaps ' + CONF[A.conf][2] + ' | Slats ' + (A.slat < 1 ? 'retracted' : A.slat < 21 ? 'Take-off' : 'Landing');
  const n = 'N1 ' + Math.round(A.n1[0] * 100) + ' | ' + Math.round(A.n1[1] * 100) + ' %';
  const src = [run(0) || run(1) ? 'Engines' : '', A.apuN > 0.95 ? 'APU' : A.apu ? 'APU starting' : '', A.ext ? 'External power' : '', A.rat > 0.95 && A.air ? 'RAT' : ''].filter(Boolean);
  const sys = src.length ? src.join(', ') : 'battery only';
  const hp = A.hp.map(p => Math.round(p / 50) * 50);
  const chips = [['Navigation lights', A.lights], ['Strobe', A.lights], ['Beacon', A.lights || A.eng[0] || A.eng[1]], ['Thrust reverser', A.rev > 0.5], ['Ground spoilers', A.gs > 0.5], ['Ailerons limited', A.air && A.ias > 240 && A.flap < 1]];
  const live = S.sel && FLOWHINT[S.sel.id] ? liveText(S.sel.id, hp) : '';
  const key = g + fo + f + n + sys + hp.join() + chips.map(x => x[1] ? 1 : 0).join('') + live;
  if (key === lastLive && !force) return; lastLive = key;
  $('gearOut').textContent = g; $('foldOut').textContent = fo; $('flapOut').textContent = f; $('n1Out').textContent = n; $('sysOut').textContent = sys;
  $('hydOut').innerHTML = [['L', 0x3fbf5f], ['C', 0x4d7dff], ['R', 0xffd23f]].map((h, i) => '<span class="' + (hp[i] > 2500 ? 'on' : '') + '" style="--c:' + hex(h[1]) + '"><b>' + h[0] + '</b>' + hp[i] + ' psi</span>').join('');
  $('stat').innerHTML = chips.map(x => '<span class="' + (x[1] ? 'on' : '') + '">' + x[0] + '</span>').join('');
  const ls = $('liveStat'); if (ls) ls.textContent = live;
  syncLegend();
}
function liveText(id, hp) {
  const on = FS[FLOWHINT[id]];
  if (id.indexOf('hyd_') === 0) { const i = ['hyd_l', 'hyd_c', 'hyd_r'].indexOf(id); return 'Now: ' + hp[i] + ' psi' + (hp[i] > 2500 ? '.' : ', unpressurised. Pressure comes with an engine running or the electric demand pumps (Controls › Systems, needs electricity).'); }
  if (id === 'kraftstoff') return 'Now: ' + Math.round(A.fuel) + ' % full, ' + (on ? 'pumps feed.' : 'no user in operation.');
  if (id === 'elektrik') return on ? 'Now: network supplied by ' + [run(0) ? '2 VFSGs left' : '', run(1) ? '2 VFSGs right' : '', A.apuN > 0.95 ? '2 APU generators' : '', A.ext ? 'External power' : ''].filter(Boolean).join(', ') + '.' : 'Now: battery only. Switch on the APU or external power under Controls › Systems.';
  return on ? 'Now: electric cabin air compressors running' + (A.ai ? ', wing heater mats ' + (A.air ? 'heizen' : 'ready (inhibited on the ground)') : '') + '. On the 787 bleed air is only used for the engine inlets.' : 'Now: compressors stopped. They need electricity from an engine, the APU or ground power.';
}
const LEG = [['kraftstoff', 'fuel', 'Fuel'], ['hyd_l', 'hyd_l', 'Hydraulics L'], ['hyd_c', 'hyd_c', 'Hydraulics C'], ['hyd_r', 'hyd_r', 'Hydraulics R'], ['elektrik', 'elec', 'Electrics'], ['zapfluft', 'bleed', 'Compressor air'], ['klima', 'pack', 'Conditioned air']];
let legKey = '';
function syncLegend() {
  const rows = LEG.filter(l => byId[l[0]].vis && !byId[l[0]].ghost);
  const key = rows.map(l => l[0] + (FS[l[1]] ? 1 : 0)).join() + S.preset;
  if (key === legKey) return; legKey = key;
  $('legend').innerHTML = rows.length >= 2 || (rows.length && S.preset !== 'aussen') ? rows.map(l => '<span class="' + (FS[l[1]] ? '' : 'off') + '" style="--c:' + hex(byId[l[0]].color) + '"><i></i>' + l[2] + ' <em>' + (FS[l[1]] ? 'flowing' : 'stopped') + '</em></span>').join('') : '';
}

/* ---------- Beschriftung ---------- */
const labelsEl = $('labels');
const PRIO = ['rumpf', 'fluegel', 'klappspitze', 'triebwerk', 'seitenleitwerk', 'hoehenleitwerk', 'hauptfahrwerk', 'bugfahrwerk', 'cockpit', 'kabine', 'fracht', 'kraftstoff', 'hyd_l', 'hyd_c', 'hyd_r', 'zapfluft', 'klima', 'elektrik', 'apu'];
const prio = c => { const i = PRIO.indexOf(c.id); return i < 0 ? 50 + comps.indexOf(c) : i; };
const LBL = comps.filter(c => c.label).sort((a, b) => prio(a) - prio(b)).map(c => { const el = document.createElement('div'); el.className = 'lbl'; el.textContent = c.short || c.name; el.style.setProperty('--c', hex(c.color)); labelsEl.appendChild(el); return { c, el, p: V(c.anchor[0], c.anchor[1], c.anchor[2]), w: 0, h: 0 }; });
const _v = V();
function drawLabels(W2, H2) {
  const show = (S.labels || (S.mode === 'sys' && !!S.lblOnly)) && !S.inside, placed = [];
  const order = S.sel ? LBL.slice().sort((a, b) => (b.c === S.sel) - (a.c === S.sel)) : LBL;
  order.forEach(l => {
    let vis = show && l.c.vis && (!S.lblOnly || S.lblOnly.indexOf(l.c.id) >= 0);
    if (vis) { _v.copy(l.p).project(camera); vis = _v.z < 1 && Math.abs(_v.x) < 1.05 && Math.abs(_v.y) < 1.05; }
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
function pick(ev) {
  const r = cv.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); ray.near = camera.near;
  const targets = comps.filter(c => c.vis && !c.ghost).map(c => c.g);
  const hits = ray.intersectObjects(targets, true), pl = CUTS[S.cut];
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
/* ====================== RUNDGANG: DIE BESONDERHEITEN DER 787-9 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'The Dreamliner', tag: 'Dimensions', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'The 787-9 is 62.81 m long and flies up to about 14,000 km with two engines. The orange outline shows an A321neo at the same stop position for comparison.',
    html: '<p>In 2011 the 787 was the first airliner whose fuselage and wing are mostly made of carbon-fibre-reinforced plastic (CFRP), and the first large Boeing type without bleed air for the cabin. The family includes the 787-8, the 787-9 shown here, stretched by 6 m, and the 787-10.</p><dl class="facts"><div><dt>Length</dt><dd>62.81 m</dd></div><div><dt>Wingspan</dt><dd>60.12 m</dd></div><div><dt>Height</dt><dd>17.02 m</dd></div><div><dt>Fuselage</dt><dd>5.77 m wide, 5.94 m high</dd></div><div><dt>Maximum take-off mass</dt><dd>254 t</dd></div><div><dt>Maximum landing mass</dt><dd>192.8 t</dd></div><div><dt>Fuel</dt><dd>126,372 L</dd></div><div><dt>Range</dt><dd>approx. 14,000 km</dd></div><div><dt>Seats</dt><dd>approx. 290 in 2 classes</dd></div></dl><p class="fine">Dimensions from Boeing, Airport Planning Document D6-58333 Rev. Q (2025).</p>' },
  { name: 'CFRP barrel fuselage', tag: '53', view: 'home', preset: 'struktur', set: { phase: 'park' },
    kurz: 'The fuselage consists of a few CFRP barrels, each wound in one piece, instead of thousands of riveted aluminium sheets. About 50% of the structural mass is composite.',
    html: '<p>For each fuselage section, robots lay carbon fibre tapes onto a rotating mandrel; then the whole barrel cures in the autoclave. Frames and longitudinal stringers are bonded or riveted in, and the sections are joined in Everett or Charleston.</p><ul class="exam"><li>CFRP does not corrode and hardly fatigues: higher cabin humidity and a cabin altitude of only 6,000 ft are possible.</li><li>Larger window cut-outs weaken the structure less than with aluminium.</li><li>Drawback: lightning protection must be built in (copper mesh in the skin), and damage is harder to see from outside.</li></ul><p class="fine">Material shares by mass: approx. 50% CFRP, 20% aluminium, 15% titanium, 10% steel.</p>' },
  { name: 'Flexible wing with raked tips', tag: '57', view: 'fold', preset: 'aussen', set: { phase: 'park' },
    kurz: 'The CFRP wing is long and slender and ends in a strongly swept-back tip (raked wingtip) instead of a winglet. In flight it visibly bends upwards.',
    html: '<p>The swept-back tip increases the span and so lowers induced drag without heavily loading the tip. The wing is swept about 32° at the quarter-chord line and bends by several metres in cruise; in the ultimate load test Boeing bent the tips up by 7.6 m.</p><ul class="exam"><li>Higher aspect ratio ⇒ lower induced drag ⇒ less fuel burn.</li><li>Variable camber: flaps and flaperons move a few degrees in cruise to adapt the aerofoil camber to the weight.</li><li>On the ground the tip hangs lower than in flight: watch the clearance from obstacles.</li></ul>' },
  { name: 'GEnx-1B with chevrons', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'The fan measures 2.82 m. 18 CFRP blades, a bypass ratio of about 9:1 and serrated nozzle edges (chevrons) make the GEnx economical and quiet. The alternative is the Rolls-Royce Trent 1000.',
    html: '<p>The nacelle is transparent here: you can see the spinner, fan, the four booster stages, the 10-stage high-pressure compressor, the combustor and the turbines. The fan turns with the low-pressure shaft (N1), the compressor with the high-pressure shaft (N2).</p><dl class="facts"><div><dt>Thrust</dt><dd>up to 76,100 lbf</dd></div><div><dt>Bypass ratio</dt><dd>approx. 9:1</dd></div><div><dt>Compressor</dt><dd>1 fan, 4 booster, 10 HP</dd></div><div><dt>Turbine</dt><dd>2 HP, 7 LP</dd></div></dl><p>The chevrons on the trailing edge of the nacelle mix the bypass flow more gently with the ambient air; the core nozzle behind them is plain: this lowers jet noise. On the 787 the engine supplies no bleed air for the cabin, only hot air for its own inlet.</p>' },
  { name: 'No bleed air: the electric aircraft', tag: '21 / 24 / 30', view: 'home', preset: 'luft', set: { phase: 'to' },
    kurz: 'Cabin air, wing anti-ice, engine starting and brakes run electrically. Each engine drives two starter-generators (VFSG) of 250 kVA each.',
    html: '<p>On the 787 no bleed air flows through the fuselage and wings. Four electric cabin air compressors (CAC) draw in outside air through their own ram air inlets on the belly and feed the two air conditioning packs. Heater mats instead of hot air heat the wing leading edges.</p><dl class="facts"><div><dt>Generators</dt><dd>4 × 250 kVA VFSG, 2 × 225 kVA APU</dd></div><div><dt>Network</dt><dd>235 V AC, ±270 V DC, 115 V AC, 28 V DC</dd></div><div><dt>Hydraulics</dt><dd>L, C, R at 5,000 psi</dd></div></dl><ul class="exam"><li>Advantage: the compressor works only as much as needed, and the engine loses no compressor air ⇒ about 3% less fuel burn.</li><li>The APU (APS 5000) supplies only electricity, no air; the engines start electrically via the VFSGs.</li><li>Hydraulics C: two electric pumps, emergency supply by the RAT.</li></ul>' },
  { name: 'High lift: flaps, slats, drooped spoilers', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true }, ghost: [],
    kurz: 'For landing (flaps 30) the slats extend with a slot, the single-slotted flaps move aft and down, and the spoilers lower onto the flaps.',
    html: '<p>Like the 777X, the 787 uses single-slotted flaps. The spoilers shape the clean slot between wing and flap: they tilt slightly downwards with the flaps (drooped spoilers). This saves weight and mechanisms compared with double-slotted flaps.</p><ul class="exam"><li>Slats: sealed for take-off (little drag), slotted for landing (high maximum lift coefficient). A Krueger flap sits directly inboard of the engine.</li><li>Flaperon: aileron and flap at the same time, behind the engine.</li><li>Outboard ailerons: only small deflection at high speed, otherwise the flexible wing twists (aileron reversal).</li></ul>' },
  { name: 'Landing gear with electric brakes', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Two bogies with four wheels each carry the 787-9. Braking is electric: instead of hydraulic pistons, four electric motors per wheel press the carbon discs together.',
    html: '<p>Electric brakes need no hydraulic lines down to the wheels. Each actuator can be replaced and monitored individually, and the aircraft may continue flying with one failed actuator. The legs retract inwards into the fuselage; the nose gear retracts forward.</p><dl class="facts"><div><dt>Track</dt><dd>9.80 m</dd></div><div><dt>Wheelbase</dt><dd>25.83 m</dd></div><div><dt>Main tyres</dt><dd>54 × 21.0R23</dd></div><div><dt>Nose tyres</dt><dd>40 × 16.0R16</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit: fly-by-wire, HUD and five large displays', tag: '22 / 27 / 31', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Five 15-inch displays, two head-up displays as standard, and control columns. From outside you recognise the 787 by its only four cockpit windows.',
    html: '<p>The flight control computers work in three levels: Normal, Secondary and Direct. In normal mode, envelope functions protect against stall, overspeed and excessive bank. As on the 777, the pilot can override these limits with a large force on the column (soft limits).</p><ul class="exam"><li>Pitch control C*U: the column commands pitch rate and load factor, the trim holds the speed.</li><li>Common type rating with the 777: a few days of differences training.</li><li>HUD: flight path, energy and runway in the field of view, also for landings in poor visibility.</li></ul>' },
  { name: 'Cabin and cargo', tag: '25', view: 'top', preset: 'kabine', set: { phase: 'park' },
    kurz: 'Cut open at the top: business 1-2-1 at the front, behind it economy 3-3-3 with nine seats per row. Under the floor, LD3 containers stand in the forward and aft cargo holds.',
    html: '<p>The windows are the largest of any airliner (about 27 × 47 cm) and have no blinds: passengers dim them electrochromically. The cabin pressure corresponds to 6,000 ft instead of 8,000 ft, and the air is more humid, which reduces fatigue on long-haul flights.</p><p>With the cross-section (Fuselage cut › Cross) you can see how cabin, cargo hold and wing box lie on top of each other.</p>' }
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
  setTab('teile'); lastLive = ''; syncLive(true); dirty = true;
}
$('modes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m); });
document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS.model[i]; });
/* Weiter-Leiste (Projektregel: der Weiter-Knopf ist immer sichtbar und bedienbar): liegt fest unten im Menü, am Handy über der
   Reiterleiste. Im Reiter Tour blättert sie die Stationen; in den anderen Reitern führt sie zur offenen Station zurück. */
const NX = document.createElement('div'); NX.className = 'rl-away b787-next'; NX.hidden = true;
(document.querySelector('.ar-side') || document.body).appendChild(NX);
function nextBar() {
  const at = document.querySelector('.ar-tab[aria-selected=true]'), tab = at ? at.dataset.tab : '', i = TOUR.indexOf(S.stop), on = i >= 0;
  if (tab === 'controls' && S.mode === 'sys' && document.body.dataset.rp !== 'ctl') document.body.dataset.rp = 'ctl';   // sonst bliebe der Reiter leer
  NX.hidden = !on; document.body.classList.toggle('rl-away-on', on); if (!on) return;
  const here = tab === 'systems', p = TOUR[i - 1], n = TOUR[i + 1], no = k => 'Station ' + (k + 1);
  const l = here ? (p ? [i - 1, '‹ ' + no(i - 1), p.name] : null) : [i, '‹ Back to ' + no(i).toLowerCase(), TOUR[i].name];
  NX.innerHTML = (l ? '<button type="button" class="rl-aw-l" data-g="' + l[0] + '"><small>' + l[1] + '</small><b>' + esc(l[2]) + '</b></button>' : '<span class="rl-aw-l"><small>' + no(i) + ' of ' + TOUR.length + '</small><b>' + esc(TOUR[i].name) + '</b></span>') +
    '<button type="button" class="rl-btn p" data-g="' + (n ? i + 1 : 0) + '" title="' + esc((n || TOUR[0]).name) + '">' + (n ? 'Next ›' : 'Start again') + '</button>';
}
NX.addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return;
  const k = +b.dataset.g, back = k === TOUR.indexOf(S.stop), at = document.querySelector('.ar-tab[aria-selected=true]');
  if (!at || at.dataset.tab !== 'systems') Rahmen.show('systems');
  if (S.mode !== 'sys') setMode('sys');
  if (!back) showStop(TOUR[k]);
  nextBar();
  const pn = document.querySelector('[data-panel=systems]');
  if (PHONE.matches) window.scrollBy({ top: docEl.getBoundingClientRect().top - stage.getBoundingClientRect().bottom - 8, behavior: REDUCED ? 'auto' : 'smooth' }); else if (pn) pn.scrollTop = 0;
});
document.querySelectorAll('.ar-tab').forEach(b => new MutationObserver(nextBar).observe(b, { attributes: true, attributeFilter: ['aria-selected'] }));
const STOP_ACTS = {
  gear: () => '<button type="button" class="btn prim" data-a="gear">' + (A.gearCmd ? 'Retract gear' : 'Extend gear') + '</button>'
};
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
    '<button type="button" class="btn" data-a="ctl" style="width:100%">Open controls</button>';
  docEl.scrollTop = 0; nextBar();
}
docEl.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, i = TOUR.indexOf(S.stop);
  if (a === 'next' && i < TOUR.length - 1) showStop(TOUR[i + 1]);
  if (a === 'prev' && i > 0) showStop(TOUR[i - 1]);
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
setFuel();
runPreset(PRESETS[0], 0);
setPhase('park');
syncBar(); syncLive(true); renderInfo(); applyAnim();
A.door = 0; A.apuFlap = 1; A.apuN = 1; A.fold = 0; systems(0); applyAnim();
$('load').classList.add('done');
window.B787 = {
  camera, controls, scene, renderer, comps, byId, A, S, ANIM, goView, runPreset, setPhase, select, focusComp, PRESETS, poseGear, setMode, showStop, TOUR, setCompare, flyView,
  touch: () => { shadowDirty = true; dirty = true; }
};
requestAnimationFrame(frame);
window.B787.dbg = { fpt, tOf, tOfZ, halfW, FT, FB, FW, NU, CWIN, s3, W, HT, VT, gnd, root, ENV, foilPt };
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
